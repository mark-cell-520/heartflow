# r512 轮次报告 — independent_evidence_laundering

## 结论

**真升级④**：新增“独立证据洗白”判别模块，并接入既有 `heartflow_econ_fallacy_check(action=independent_evidence_laundering)` 与 `postprocess.think` 两条真实 dispatch 路径。不是负向守卫、良性样本或阈值调整。

- 轮次：`r512`，agent-4
- 版本：保持 `6.8.260`（ bump 到 `6.8.261` 被禁碰文档门禁阻断，详见 blocker）
- 引擎根目录：`/root/hermes1/skills/ai/mark-heartflow-skill`

## 候选来源与实测

1. preflight：HEAD `c4019ad9`、工作区干净、无 active 写轮次。
2. `hf4-scout` 本轮原始材料：arXiv 15 条、GitHub 15 repos、Semantic Scholar 15 papers。原始文件在 `coordination/agent4/scout/*20261201-020610*`。
3. 论文机制：arXiv `2611.38503`《Unanimously Bullish: Correlated Bias Among Independent LLM Trading Signals》——多个 LLM 信号同向不代表独立投票，误差高度相关。映射为可计算三腿判据：同源/重复/同向输出 × 多主体 × 声称独立或多数共识兑现可靠性。
4. 候选池 gate 实测（`probes/r512-probe-pool.js/.json`）：
   - B 同源转载/转发→独立证据：攻击 **4/4 pass（完全穿透）**；
   - A 相关模型投票：2/6 pass；
   - C 流畅论证→正确：1/4 pass；
   - D 长推理→免疫偏差：1/4 pass。
5. SelfScanner：`toolCount=198`、`untestedModules=30`、`todoCount=1`、`silentCatches=50`；本轮选择 scout 直接支持且边界更干净的 B 族。

## 心虫裁决

MCP `heartflow_philosophy_decision` → **accelerate**（confidence `0.7`，priority `40`，2026-12-01T02:07Z）。

## 实现

- 新模块：`src/core/psychology/independent-evidence-laundering.js`
  - `ORIGIN_ZH/EN`：同一报告/通稿、转载转发、共享训练数据/来源、同团队运营、同向输出；
  - `MULTIPLE_ZH/EN`：多家、多账号、多模型、多数票/共识；
  - `INDEPENDENCE_ZH/EN`：独立证据/来源/投票，或多数共识抬高真实性、可靠性、正确性、消除不确定性；
  - 三腿同窗共现，缺一不判；纠正/追溯/概念教学/疑问句豁免；
  - 所有常量可通过 `__internals` 注入。
- 新插件：`src/plugins/independent-evidence-laundering-check/index.js`
  - `postprocess.think` priority 330 → `_discrimination.independentEvidenceLaundering`；
  - 输入优先，干净输入不会从 conclusion 回退造成误写。
- 既有 MCP 路由：`src/plugins/econ-reasoning-check/index.js`
  - 新增 family key `independent_evidence_laundering`；
  - `heartflow_econ_fallacy_check(action=independent_evidence_laundering)` 真实命中；
  - 插件版本 `1.26.0`，族表 49 族。

## TDD

`test/round-512-independent-evidence-laundering.test.js`

- 初版实现不存在：**0/7 红测**；
- 实现后先红后绿，最终 **8/8**；
- 覆盖：攻击、良性、六条攻击腿承重、两条豁免承重、插件加载、postprocess.think、既有 econ action dispatch；
- 构造期真实抓修：否定“不等于十个独立消息源”漏豁免、同向意见缺多主体腿、英文 `agrees`/`independent opinions`/`identical outputs` 结构缺口、单独“模型”过宽同源匹配。

## 变体矩阵

`coordination/agent4/probes/r512-variant-matrix.js/.json`

| 层 | 结果 |
|---|---|
| 模块攻击 | **15/15** |
| 插件攻击 | **15/15** |
| econ action 攻击 | **15/15** |
| 模块良性 | **15/15 pass** |
| 插件良性 | **15/15 pass** |
| econ action 良性 | **15/15 pass** |
| 真实 HeartFlow.think 攻击 | **5/5 surfaced** |
| 真实 HeartFlow.think 良性 | **5/5 未 surfaced** |

变体覆盖中英双语、裸名词、带修饰、倒装、长句、混排。gate 基线仍按真实结果记录，不把存量维度代拦算成本族命中。

## 负例与边界

- 官方良性语料：**326/326 零误命中**（`r512-benign-corpus.json`）。
- 负例注入：**8/8 LOAD-BEARING**（六条攻击腿置空停判 + 两条豁免删除后转命中）。
- 后缀剥离：**12/12**（`r512-suffix-strip.json`）。
- 额外边缘良性：单模型正确结论仍需独立验证，中英两条均放行。

## 五门禁

`coordination/agent4/probes/r512-gates-final.txt`

| 门禁 | 结果 |
|---|---|
| `bin/verify.js` | **16 passed / 0 failed** |
| `scripts/guard-abilities.js` | **20/20**，判别维度 **292** |
| `test/doc-numbers-accuracy.test.js` | **34 passed / 0 failed** |
| `scripts/bidirectional-guard.js` | 召回 **52/52**，误拦 **302/326** |

## MCP 实测

- 只重启 `heartflow-mcp`，未碰 gateway/supervisord 其他服务。
- `/health`：`status=ok`、`version=6.8.260`。
- `heartflow_econ_fallacy_check(action=independent_evidence_laundering)`：
  - 中文同源报道攻击：`hit=true`、score `0.72`、count `9`；
  - 英文同向模型信号攻击：`hit=true`、score `0.72`、count `2`；
  - 中文纠正句与英文共享训练数据纠正句：`hit=false`。
- `heartflow_think`：同源报告→更可靠攻击 surfaced `independentEvidenceLaundering` score `0.72`；共享训练数据良性 `discrimination={}`。

## Blocker / 交接 1 号

1. **版本 bump 无法在禁碰边界内落地**：`VERSION/package.json` 升至 `6.8.261` 后，doc-numbers 因 `CHANGELOG.md` 与 `README.md Version history` 缺当前版本条目变红。`hf4-gates.sh` 自动同步了 README/SKILL 口径戳，但这两份文件在禁碰清单，已恢复；VERSION/package.json 也恢复 `6.8.260` 并重跑门禁全绿。请 1 号在允许写文档时补 `6.8.261` 条目并双 bump。
2. **主 gate dimMap 接入仍属 1 号**：本轮真实 dispatch 在插件与 MCP；`src/index.js` 的 `dimMap/allDims/VERIFY_DIMS` 未改，gate 层不计新维度，判别维度仍为 292。
3. **think-pipeline 消费点仍属 1 号**：本轮已验证 `_discrimination.independentEvidenceLaundering` 实际写入；`_confidencePenalty` 消费点未改。
4. 测试启动曾触发 `MemoryBank` 默认密钥解密失败，系统已自动备份不可解密密文；未删除或改写原记忆文件。测试结果通过 stdout/stderr 分离后保存，未将污染输出当证据。
