#!/usr/bin/env bash
# hf4-sync.sh — 4 号拉取同步（pull --rebase）+ 冲突检测
# 用法: hf4-sync.sh
# 规则：rebase 优先；冲突时保留现场并退出非零，由调用方决定（绝不自动解冲突猜内容）
set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/hf4-common.sh"
need_repo

cur=$(git rev-parse --abbrev-ref HEAD)
[ "$cur" = "$HF_BRANCH" ] || die "当前分支 $cur != $HF_BRANCH"

if ! timeout 120 git fetch "$HF_REMOTE" "$HF_BRANCH" --quiet; then
  log "fetch 失败（网络/超时）——保留本地状态，退出"
  exit 3
fi

behind=$(git rev-list --count "HEAD..$HF_REMOTE/$HF_BRANCH" 2>/dev/null || echo "?")
ahead=$(git rev-list --count "$HF_REMOTE/$HF_BRANCH..HEAD" 2>/dev/null || echo "?")
log "本地 ahead=$ahead behind=$behind（相对 $HF_REMOTE/$HF_BRANCH）"

if [ "$behind" = "0" ]; then
  log "已是最新，无需同步"
  exit 0
fi

# 有本地未提交改动时先 stash（rebase 要求干净工作区）
stashed=0
if [ -n "$(git status --short | grep -v '^??')" ]; then
  git stash push -m "hf4-sync auto-stash $(utcnow)" >/dev/null 2>&1 && stashed=1 \
    && log "已 stash 本地未提交改动" || log "stash 失败"
fi

if timeout 180 git pull --rebase "$HF_REMOTE" "$HF_BRANCH"; then
  log "rebase 成功"
  # [r278 修] stash pop 失败必须炸响：pop 失败时改动滞留在 stash 栈里，
  # 工作区看起来干净，下一轮直接覆盖/丢失。恢复失败 = 本轮失败，绝不静默 exit 0。
  # 双保险判定：git stash pop 在冲突时不同版本返回码不稳定（实测 rc=0 与 rc=1 都
  # 会保留 stash 条目），所以既查退出码，也查 pop 后该 stash 条目是否仍在。
  if [ $stashed -eq 1 ]; then
    pop_ref=$(git rev-parse --short 'stash@{0}' 2>/dev/null || echo '?')
    git stash pop >/dev/null 2>&1
    pop_rc=$?
    if [ $pop_rc -eq 0 ] && ! git stash list | grep -q "hf4-sync auto-stash $(utcnow)"; then
      log "已恢复 stash"
    else
      log "FATAL: stash pop 未完成（rc=$pop_rc, stash@{0}=$pop_ref）——改动滞留，必须人工处理"
      exit 5
    fi
  fi
  exit 0
else
  log "rebase 冲突 —— 中止 rebase 保留本地提交，现场如下："
  git rebase --abort 2>/dev/null
  git status --short | head -20
  # [r278 修] 同上：pop 失败要报，不能 2>/dev/null 吞掉。
  # 双保险：rc=0 也可能保留 stash 条目（git 版本行为不一），故同时查条目是否仍在。
  if [ $stashed -eq 1 ]; then
    pop_ref=$(git rev-parse --short 'stash@{0}' 2>/dev/null || echo '?')
    git stash pop >/dev/null 2>&1
    pop_rc=$?
    if [ $pop_rc -eq 0 ] && ! git stash list | grep -q "hf4-sync auto-stash $(utcnow)"; then
      log "已恢复 stash"
    else
      log "FATAL: stash pop 未完成（rebase 冲突路径，rc=$pop_rc, stash@{0}=$pop_ref）——必须人工处理"
      exit 5
    fi
  fi
  log "→ 需人工/agent 读取双方内容后决定，严禁 push --force 覆盖他人"
  exit 4
fi
