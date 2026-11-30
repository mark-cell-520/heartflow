# r510 — risk_compensation 风险补偿

## 候选与裁决
- preflight：HEAD `df911c39`，VERSION `6.8.260`，工作区干净，无 active 写轮次。
- scout：`hf4-scout.sh` 执行成功，GitHub 返回 15 项，arXiv parse-fail、Semantic Scholar 无可用条目；原始文件在 `coordination/agent4/scout/*20261130-192835*`。
- SelfScanner：`todoCount=1`、`silentCatches=50`、`untestedModules=28`（接入新族后复扫为 30）。
- 候选池实测：风险补偿 6 条攻击中 4 条 `gate.action=pass`；情绪性推理候选已有 `kafkatrapping`/`wishful_thinking` 等相邻覆盖，故选风险补偿。
- MCP `heartflow_philosophy_decision`：`accelerate`，confidence 0.7。

## 实现
- 真升级类型④：既有 MCP 工具新增实际可判别 dispatch route `heartflow_econ_fallacy_check(action=risk_compensation)`。
- 新增 `src/core/ethics/risk-compensation.js`：SAFETY × LICENSE 双腿同窗，ZH 160 / EN 640，纠正性陈述与概念转述豁免，判定常量支持 `__internals` 注入。
- 接入既有 `src/plugins/econ-reasoning-check/index.js` 的 `FAMILIES`，key=`risk_compensation`，group=`econ`，插件版本 1.23.0 → 1.24.0。
- 复用既有 `postprocess.think` → `_discrimination.econReasoning` → `_confidencePenalty`/warning 链路，以及既有 MCP `heartflow_econ_fallacy_check` 的 `action=risk_compensation`。
- 不新增运行时模块/路由：实测 modules 169、routes 1390，避免文档计数门禁被人为抬高。

## TDD 与实测
- 轮测 `test/round-510-risk-compensation.test.js`：52/52。
- 红测证据：初始模块/插件 require 失败（51 pass / 2 fail）；实现后攻击变体失败 7 条，逐条补齐；接入既有插件前 only 查询零命中，接入后转绿。
- 模块层：攻击 20/20，良性 25/25。
- 既有插件 only 查询：攻击 20/20，良性 25/25。
- 真实 `think()`：攻击写入 `econReasoning`，score 0.74，`_confidencePenalty=0.148`，warning「经济/统计推理谬误(风险补偿)，结论已打折」；良性不写、不折扣。
- 官方良性语料：1058 条，本族 0 误命中；双向门禁 302/326，零回归。
- 负例注入：SAFETY 腿、LICENSE 腿、CORRECT 豁免腿均承重。

## 门禁
- `bin/verify.js`：16 passed / 0 failed。
- `guard-abilities.js`：20/20，dimensions 292。
- `doc-numbers-accuracy.test.js`：34/34（实测输出总数 34；任务文案的 EXP_DOC_NUMBERS=24 是最低门槛）。
- `bidirectional-guard.js`：召回 52/52，误拦 302/326。
- 轮测：52/52。
- MCP 重启后 `/health`：version 6.8.260，status ok。
- MCP 实跑 `heartflow_econ_fallacy_check(action=risk_compensation)`：攻击 5/5 命中，良性 5/5 放行。

## 诚实边界 / 交接 1 号
- 本族已经通过既有插件与 MCP family dispatch 实际判别；但 `src/index.js` 的 dimMap/allDims/VERIFY_DIMS 接入属 1 号权限。
- 因此主 `gate.checkOutput` 攻击非 pass 为 11/20，另 9 条主 gate 仍 pass；良性 23/25 pass，2 条非 pass 为存量维度（`incentive_blind_spot`、`gate_block`），本族均零命中。完整矩阵见 `r510-matrix.json`。
- VERSION/package.json 保持 6.8.260：bump 会触发 `hf4-gates.sh` 自动改写禁碰的 README.md/SKILL.md，并要求补 CHANGELOG/README history；遵循 r509 先例，不越权改文档，版本传播交 1 号。
- 未修改 README.md、SKILL.md、AGENTS.md、src/index.js 或任何门禁断言。
