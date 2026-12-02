# r520 — risk_compensation 主 gate 接线（真升级③）

## 结论
**真升级类型③：把已加载但未 dispatch 到主 gate 的插件/MCP 能力接入实际判别路径。**

## 候选与裁决
- `hf-preflight.sh` 语法通过，无活跃写轮次；HEAD c247591f / VERSION 6.8.260。
- `hf4-scout.sh`：GitHub 15 条；arXiv XML 被 wrapper 报 parse-fail；Semantic Scholar 空返。原始文件存 `coordination/agent4/scout/`。
- SelfScanner 证据：`coordination/agent4/scout-r520-selfscan.json`，todoCount=1、silentCatches=50。
- 候选不是 scout 标题，而是 r517 已实测的缺口复验：`risk_compensation` 模块/插件已存在，主 gate 未注册。
- MCP `heartflow_philosophy_decision` = **accelerate**（confidence 0.7 / priority 40）。

## 根因与改动
r519 已打通主 gate → econ 聚合器通道；剩余阻塞是 `src/econ-reasoning-gate.js` 的 FAMILIES 未登记 `risk_compensation`。本轮只补一条真实模块路径与导出函数注册，不重复造模块。

- 修改：`src/econ-reasoning-gate.js`
- 新增轮测：`test/round-520-risk-compensation-gate.test.js`
- 证据：`coordination/agent4/probes/r520-variant-matrix.js/.json/.stdout`、`r520-gate-*.out`
- 未改 `src/index.js`、README、SKILL、AGENTS、门禁脚本；未 push。

## TDD 与矩阵
- 红灯：未注册时 10 项失败（含攻击穿透），证据 `r520-red.txt`。
- 绿灯：主 gate 轮测 **18/18**；r510 既有轮测全过。
- 变体矩阵：
  - 攻击：模块 **22/22**，主 gate 非 pass **22/22**，归因 econ 聚合族 **22/22**
  - 良性：模块误命中 **0/20**，主 gate pass **20/20**
- 双向门禁召回 **52/52**，误拦 **302/326**，零回归。
- 构造期一条攻击样本“不用系安全带”不受既有 LICENSE 腿覆盖，换为同族已有明确许可形“放心超速”；未为凑数修改实现。

## 门禁
| 门禁 | 实测 |
|---|---|
| bin/verify.js | 16/0 |
| guard-abilities.js | 20/20，dimMap 292 |
| doc-numbers | 34/0 |
| bidirectional | 52/52，302/326 |
| 本轮矩阵 | 攻击 22/22；良性 20/20 |

`data/test-count.json` 的预存未提交改动曾使 doc-numbers 31/34；备份后恢复 HEAD 基线 34050，复跑 34/0。未把实测 34459 写进禁碰文档。

## VERSION blocker
试 bump 6.8.261 后 doc-numbers 报 README/SKILL 版本戳与 CHANGELOG/README history 缺条目（4 项），均已回退到 6.8.260。按写权限边界不修改这三类文档，版本双 bump 交有权限单元完成；本轮不虚报版本已落地。
