#!/usr/bin/env bash
# hf4-commit.sh — 4 号提交（commit 落盘 + claims 状态推进）
# 用法:
#   hf4-commit.sh <round> <type> <message>
#     type: dimension | fix | research | claim | release
# 规则:
#   - 只 add 与心虫相关的路径（白名单），绝不 add 未跟踪的探针垃圾
#   - commit message 必须含 round + type + VERSION
#   - 提交前跑隐私闸（staged）
#   - research 类型允许零引擎改动（只产 coordination/ 报告），此时走 --allow-empty
#   - [r278 修] 工作区可能有 1 号（人工/主会话）的未提交修复：add 前显式 stash 保住，
#     commit 完立即 pop 回来。绝不用 `git add <目录>` 静默吞掉他人未提交改动——
#     那会让他人的修复在「无人认领的 r277」里消失，且工作区显示干净无法察觉。
set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/hf4-common.sh"
need_repo

round="${1:?用法: hf4-commit.sh <round> <type> <message>}"
ctype="${2:?type: dimension|fix|research}"
msg="${3:-}"

# 白名单：4 号允许写的路径（src/index.js 全局接入点单独治理，见下）
ALLOW_PATHS=(
  "coordination/"
  "UPGRADE_LOG.md"
  "VERSION"
  "package.json"
  "SKILL.md"
  "AGENTS.md"
  "README.md"
  "CHANGELOG.md"
  "data/"
  "test/"
  "scripts/round-"
  "docs/"
)

# 4 号写引擎模块的白名单：子目录模块 + 顶层 src/ 模块（禁全局接入点，见下）
# 子目录模块不冲突：src/core/ethics/、consciousness/ 等各 agent 可分片认领
# 顶层 src/*.js（如 src/sorites-fallacy.js）：r227 起授权，动 src/index.js 前须 hf4-claim.sh scan
ENGINE_DIRS=(
  "src/core/ethics/"
  "src/core/psychology/"
  "consciousness/"
  "src/plugins/"
  "src/tools/"
  "src/"
)

# [r493 修] 版本戳必须在 stash 前读：stash 会把工作区 VERSION 一并收走，
# 之后 `cat VERSION` 读到的是 HEAD 的旧值，commit message 版本戳因此比实际
# bump 落后一个版本（r489/r493 两轮都戳成 v6.8.243）。故此处提前到 stash 前读。
ver_pre=$(cat VERSION 2>/dev/null || echo '?')

# ===== [r493 修] 保护 1 号未提交改动 =====
# 本机（hermes1）上 4 号与 1 号共用同一工作区。1 号正在修 bug 时 4 号若直接
# git add src/，会把 1 号未提交的修复卷进 4 号的 commit——修复「消失」在别人的
# 轮次里，1 号工作区显示干净，下一轮误判修复丢失（r267/完美错误/post-hoc 曾踩坑）。
# 修法：commit 前 stash（带时间戳），commit 后立即 pop。pop 失败 = 本轮失败并
# 明确告知 stash 位置，绝不静默继续。
#
# [r493 缺陷修复] 原实现把工作区全部已跟踪改动一律当"他人改动"stash，导致本轮
# 自己的核心产能（src/ 新维度模块、UPGRADE_LOG、VERSION、package.json、
# claims.jsonl）被一起 stash 掉，commit 只剩未跟踪的新文件——r489 的
# hook-bus.js 修复本体就是这样丢的（commit 0493ba9b 只有测试没有实现）。
# 修法：stash 前先记录本轮自己的产出集（下面 build_own_paths 生成），
# stash 只针对"本轮产出集之外"的他人改动；若无他人改动则完全不 stash。
# 判定：git stash push -- <排除本轮产出的 pathspec>。
FOREIGN_STASH=0
FOREIGN_STASH_REF=""

# 本轮自己的产出路径（相对仓库根）。调用方（升级轮）在跑本脚本前用环境变量
# HF_OWN_PATHS 传入，逗号分隔；未提供时退化为「只保护新文件，不 stash 任何
# 已跟踪改动」的保守策略（宁可漏保护，不可吞自己产能）。
OWN_PATHS="${HF_OWN_PATHS:-}"

# 把 OWN_PATHS 转成 pathspec 排除参数：':(exclude)<path>' 每条一个
EXCLUDE_ARGS=()
if [ -n "$OWN_PATHS" ]; then
  IFS=',' read -ra _own <<< "$OWN_PATHS"
  for p in "${_own[@]}"; do
    p="${p// /}"
    [ -z "$p" ] && continue
    EXCLUDE_ARGS+=(":(exclude)$p")
  done
fi

# 他人改动 = 已跟踪改动中排除本轮产出的部分。空 = 无需 stash。
FOREIGN_DIRTY=0
if [ ${#EXCLUDE_ARGS[@]} -gt 0 ]; then
  foreign=$(git status --porcelain | grep -v '^??' | while IFS= read -r f; do
    f="${f:3}"; f="${f##* -> }"
    own=0
    for p in "${_own[@]}"; do
      p="${p// /}"; [ -z "$p" ] && continue
      case "$f" in "$p"*) own=1; break ;; esac
    done
    [ $own -eq 1 ] || echo "$f"
  done)
  [ -n "$foreign" ] && FOREIGN_DIRTY=1
else
  # 未声明本轮产出：把所有已跟踪改动当他人改动（原行为），但这会让 commit 只剩
  # 新文件——调用方应始终传 HF_OWN_PATHS。
  [ -n "$(git status --porcelain | grep -v '^??')" ] && FOREIGN_DIRTY=1
fi

if [ "$FOREIGN_DIRTY" = "1" ]; then
  # [r493 修 2] pathspec 陷阱：当排除集覆盖了全部已跟踪改动时，
  # `git stash push -- ':(exclude)A' ':(exclude)B'` 会以
  # "fatal: empty string is not a valid pathspec" 失败——git 把
  # 纯排除 pathspec 视为空。修法：追加一个兜底 pathspec '.'，让
  # 「排除这些之后的所有」仍有匹配目标。注意 '.' 必须在排除项之后，
  # 否则顺序无关但可读性差。
  if [ "${#EXCLUDE_ARGS[@]}" -gt 0 ]; then
    STASH_BEFORE=$(git stash list | wc -l)
    if git stash push -m "hf4-commit foreign-work guard $(utcnow) round=$round" "${EXCLUDE_ARGS[@]}" . >/dev/null 2>&1 \
       && [ "$(git stash list | wc -l)" -gt "$STASH_BEFORE" ]; then
      FOREIGN_STASH=1
      FOREIGN_STASH_REF=$(git rev-parse --short 'stash@{0}')
      log "r278: 已 stash 他人未提交改动（$FOREIGN_STASH_REF），commit 后恢复"
    else
      die "r278: stash 失败或空转（无实际 stash 条目），为保护他人未提交改动，本轮拒绝提交（改动无损，现场保留）"
    fi
  else
    die "r278: 未声明 HF_OWN_PATHS，无法区分他人改动与本轮产出，本轮拒绝提交"
  fi
else
  log "r493: 无他人未提交改动（或已被 HF_OWN_PATHS 排除），跳过 stash 保护"
fi

restore_foreign() {
  if [ "${FOREIGN_STASH:-0}" = "1" ]; then
    # [r278 修] 双保险：git stash pop 冲突时 rc 可能为 0（版本行为不一），
    # 故同时查 pop 后该 stash 条目是否仍在；条目还在 = 恢复未完成。
    pop_ref=$(git rev-parse --short 'stash@{0}' 2>/dev/null || echo '?')
    git stash pop >/dev/null 2>&1
    pop_rc=$?
    if [ $pop_rc -eq 0 ] && ! git stash list | grep -q "hf4-commit foreign-work guard"; then
      log "r278: 已恢复 1 号/他人未提交改动"
    else
      log "FATAL: stash pop 未完成（rc=$pop_rc, stash@{0}=$pop_ref, guard-ref=$FOREIGN_STASH_REF）——改动在 stash 里，必须人工恢复"
      exit 5
    fi
  fi
}

to_add=()
untracked_out=()
while IFS= read -r f; do
  [ -z "$f" ] && continue
  case "$f" in
    \?\?*) # 未跟踪：白名单内允许（新维度模块/测试都是新文件），白名单外一律拒
      u="${f:3}"   # porcelain: '?? ' 占 3 字符
      ok=0
      for p in "${ALLOW_PATHS[@]}" "${ENGINE_DIRS[@]}"; do
        case "$u" in
          "$p"*) ok=1; break ;;
        esac
      done
      if [ $ok -eq 1 ]; then
        to_add+=("$u")
      else
        untracked_out+=("$u")
      fi
      continue ;;
  esac
  f="${f:3}"     # porcelain 格式固定为 XY + 空格 + path，直接切掉前 3 字符
  # 取 rename 后的路径
  f="${f##* -> }"
  ok=0
  for p in "${ALLOW_PATHS[@]}" "${ENGINE_DIRS[@]}"; do
    case "$f" in
      "$p"*) ok=1; break ;;
    esac
  done
  if [ $ok -eq 1 ]; then
    to_add+=("$f")
  else
    log "跳过（不在 4 号白名单）: $f"
  fi
done <<< "$(git status --porcelain)"

# 全局接入点硬拦截（src/index.js 需显式放行：HF_ALLOW_INDEX=1）
# r227 审计修的是引用指向与注释编号，非判别逻辑，属审计修复范畴
if [ "${HF_ALLOW_INDEX:-0}" != "1" ]; then
  for f in "${to_add[@]:-}"; do
    [ -z "$f" ] && continue
    case "$f" in
      src/index.js|bin/verify.js|scripts/guard-abilities.js|scripts/bidirectional-guard.js|test/doc-numbers-accuracy.test.js)
        restore_foreign
        die "拒绝提交全局接入点/门禁脚本: $f（1 号独占；确认是审计修复请设 HF_ALLOW_INDEX=1）" ;;
    esac
  done
else
  log "HF_ALLOW_INDEX=1 — 已显式放行 src/index.js（须为审计修复，非判别逻辑改动）"
fi

if [ ${#to_add[@]} -eq 0 ]; then
  if [ "$ctype" = "research" ]; then
    log "无白名单内改动（research 轮允许）→ 空提交仅记录轮次"
    git commit --allow-empty -m "$(printf '%s: %s by %s\n\n%s' "$round" "$ctype" "$HF_AGENT" "$msg")"
    rc=$?
    restore_foreign
    exit $rc
  fi
  restore_foreign
  die "无可提交内容（且非 research 轮）"
fi

git add -- "${to_add[@]}"

# 隐私闸（暂存区）
if ! privacy_scan staged; then
  git reset -q
  restore_foreign
  die "隐私闸命中，已 unstage，拒绝提交"
fi

ver="${ver_pre:-$(cat VERSION 2>/dev/null || echo '?')}"
full_msg=$(printf '%s: %s by %s (v%s)\n\n%s' "$round" "$ctype" "$HF_AGENT" "$ver" "$msg")
git commit -m "$full_msg"
rc=$?
restore_foreign
[ $rc -ne 0 ] && exit $rc
log "已提交 $round ($ctype, v$ver): $(git rev-parse --short HEAD)"
