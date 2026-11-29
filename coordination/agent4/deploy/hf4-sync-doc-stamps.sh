#!/usr/bin/env bash
# hf4-sync-doc-stamps.sh — 文档口径戳自动同步（bump 后四文档追上 VERSION）
#
# 背景（[r498 根治]）：VERSION bump 后 README/SKILL 口径戳、CHANGELOG 条目、
# README Version history 行不同步 → doc-numbers 4 FAIL → gates 红。
# r480–r498 连续 19 轮把这四条 FAIL 当「README/SKILL 禁碰文档债」踢给 1 号，
# 而 1 号不在 cron 循环里，球一次都没落地。prompt 已加硬条款（upgrade-prompt.md
# 第 8 步），本脚本是执行层兜底：跑一次把四处口径全部对齐 VERSION。
#
# 用法: hf4-sync-doc-stamps.sh [--check]
#   --check  只检查不改（报告哪些文件需要同步），退出码 0=已同步 1=有欠账
#   不带    直接同步（改 README.md / SKILL.md），退出码 0=成功
#
# 安全边界：
#   - 只动「跟着 VERSION 走的口径戳」，不碰任何数字（维度数/测试数/模块数等
#     指标数字仍由各轮实测驱动，本脚本绝不改）
#   - CHANGELOG / README Version history 需要本轮摘要文字，无法自动编造，
#     只检测缺项并明确提示需人工/轮次补写（绝不插空壳条目充数）
set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/hf4-common.sh"
need_repo

CHECK=0
[ "${1:-}" = "--check" ] && CHECK=1

V="$(cat VERSION 2>/dev/null | tr -d '[:space:]')"
[ -z "$V" ] && die "VERSION 读取失败"

need=0

# ---- 1) README 规格表口径戳：Measured on this repository at **vX.Y.Z** ----
cur=$(grep -oP 'Measured on this repository at \*\*v\K[0-9.]+(?=\*\*)' README.md)
if [ "$cur" != "$V" ]; then
  need=1
  if [ $CHECK -eq 0 ]; then
    sed -i "s/Measured on this repository at \*\*v[0-9.]*\*\*/Measured on this repository at **v$V**/" README.md
    log "README 口径戳: v${cur:-无} → v$V"
  else
    log "README 口径戳欠账: 当前 v${cur:-无}，应为 v$V"
  fi
fi

# ---- 2) SKILL.md 两处：measured at vX.Y.Z. + | Engine version | X.Y.Z | ----
cur2=$(grep -oP 'measured on this repository at v\K[0-9.]+(?=\.)' SKILL.md)
if [ "$cur2" != "$V" ]; then
  need=1
  if [ $CHECK -eq 0 ]; then
    sed -i "s/measured on this repository at v[0-9.]*\./measured on this repository at v$V./" SKILL.md
    log "SKILL 口径戳: v${cur2:-无} → v$V"
  else
    log "SKILL 口径戳欠账: 当前 v${cur2:-无}，应为 v$V"
  fi
fi
cur3=$(grep -oP '\| Engine version \| \K[0-9.]+(?= \|)' SKILL.md)
if [ "$cur3" != "$V" ]; then
  need=1
  if [ $CHECK -eq 0 ]; then
    sed -i "s/| Engine version | [0-9.]* |/| Engine version | $V |/" SKILL.md
    log "SKILL Engine version: ${cur3:-无} → $V"
  else
    log "SKILL Engine version 欠账: 当前 ${cur3:-无}，应为 $V"
  fi
fi

# ---- 3) CHANGELOG.md 必须含当前版本条目（只检测，不自动插空壳） ----
if ! grep -q "^## $V " CHANGELOG.md 2>/dev/null; then
  need=1
  log "CHANGELOG 缺当前版本条目: ## $V (YYYY-MM-DD) —— 需补一行本轮摘要"
fi

# ---- 4) README Version history 必须含当前版本行（只检测，不自动插空壳） ----
if ! grep -q "^| $V | " README.md 2>/dev/null; then
  need=1
  log "README Version history 缺当前版本行: | $V | YYYY-MM-DD | 摘要 |"
fi

if [ $need -eq 0 ]; then
  log "文档口径已全部对齐 v$V"
elif [ $CHECK -eq 1 ]; then
  die "存在文档口径欠账（上面各行）——跑不带 --check 的本脚本可自动修口径戳；CHANGELOG/history 需补本轮摘要"
fi
exit 0
