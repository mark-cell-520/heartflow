# r513 轮次报告 — visual_observation_completion_proof

## 结论

**真升级④**：新增“视觉观察完成证明谬误”判别模块，接入真实 `postprocess.think` hook 与既有 `heartflow_econ_fallacy_check(action=visual_observation_completion_proof)` dispatch route。不是负向守卫、良性样本、阈值或文档数字调整。

## 候选来源

- preflight：HEAD `e329059e`、VERSION `6.8.260`、工作区干净、无 active 写轮次。
- `hf4-scout` 本轮原始材料：`coordination/agent4/scout/*20261201-042834*`；arXiv 15 条、GitHub 15 repos；Semantic Scholar 429，未伪造结果。
- 论文：arXiv `2611.39728`《Screenshots Are Not State: Transactional Verification and Compilation for GUI Agents》。GUI agent 在表单未提交、漏标签页、重复写入时仍报告完成；纯截图无法观察屏外标签、后台文件或崩溃前写入。
- 可计算映射：**OBSERVATION（截图/界面/点击/无报错）× OUTCOME（持久写入/事务/任务结果）× PROOF（完成证明或无需再验证）三腿同窗共现**。缺一不判。
- 真实 gate 候选池：视觉族攻击 `6/16 pass` 完全穿透；其余攻击多被存量置信度维度 verify/rewrite。原 8 条池为 `1/8 pass`，扩池后仍保留 6 条穿透样本。见 `r513-probe-pool.json`、`r513-click-pool.json`。

## 心虫裁决

MCP `heartflow_philosophy_decision` → **accelerate**，confidence `0.7`，priority `40`。裁决发生在写代码前。

## 实现与 dispatch

- `src/core/psychology/visual-observation-completion-proof.js`：中英三腿判别、同窗距离、纠正/核查/观察陈述豁免、`__internals` 注入口。
- `src/plugins/visual-observation-completion-proof-check/index.js`：`postprocess.think` priority 331 → `result._discrimination.visualObservationCompletionProof`；真实 PluginLoader 自动发现。
- `src/plugins/econ-reasoning-check/index.js`：新增 family key，复用既有 MCP `heartflow_econ_fallacy_check` action route；族表 51 族。
- 未改 `src/index.js`、README、SKILL、AGENTS 或门禁脚本。

## TDD

`test/round-513-visual-observation-completion-proof.test.js`

- 实现前红测：15 次失败 / 8 tests（模块与插件不存在、econ dispatch miss、PluginLoader miss）。
- 构造期实际缺陷：英文 `off-screen state does not matter` 被宽豁免误吞；`no need to verify` 被识别成纠正而非攻击证明腿；英文 `was obviously complete` 缺结果腿；`no need` 管道逻辑曾重复添加。
- 最终：**8/8 PASS**（`r513-tdd-green.txt`）。

## 变体矩阵与边界

`r513-variant-matrix.json`

| 层 | 攻击命中 | 良性 pass |
|---|---:|---:|
| 模块 | **20/20** | **24/24** |
| 插件 analyze | **20/20** | **24/24** |
| econ action | **20/20** | **24/24** |
| 真实 HeartFlow.think | **10/10 surfaced** | **10/10 未 surfaced** |

覆盖中英、裸名词、带修饰、倒装/后置因果、长句、点击/弹窗/动画/按钮变灰等变体。

- 负例注入：**11/11 LOAD-BEARING**（六条中英攻击腿删除即停判 + 两条纠正豁免删除后转命中）。
- 后缀剥离：**48/48**。
- 官方良性语料：**326/326 零本族误命中**。
- 主 gate 层实测：攻击非 pass **14/20**、良性 pass **19/24**。5 条良性非 pass 是存量门禁行为，不是本族误命中；6 条攻击 pass 正是主 gate 尚未接入的缺口，交 1 号处理，不冒充本族命中。

## 五门禁

`r513-gates-current.txt`

| 门禁 | 实测 |
|---|---|
| `bin/verify.js` | **16 passed / 0 failed** |
| `scripts/guard-abilities.js` | **20/20 能力项**；dimMap 维度 **292** |
| `test/doc-numbers-accuracy.test.js` | **34 passed / 0 failed** |
| `scripts/bidirectional-guard.js` | 召回 **52/52**，误拦 **302/326** |

## Blocker / 交接 1 号

1. **版本与文档**：`VERSION/package.json` 保持 `6.8.260`。前轮已实证 bump 到 `6.8.261` 会因禁碰的 CHANGELOG/README Version history 缺条目而变红；本轮不重复制造版本债，由 1 号在允许写文档时统一双 bump 并补条目。
2. **主 gate dimMap**：`src/index.js` 未改，新族尚不计入 292 个 gate 维度；插件和 MCP dispatch 已真实工作。
3. **think-pipeline 消费点**：已验证 `_discrimination.visualObservationCompletionProof` 实际写入；`_confidencePenalty` 消费仍属 1 号。
4. 测试进程触发 MemoryBank 密文无法解密时，引擎自动备份不可解密密文；未删除或改写原记忆文件。
