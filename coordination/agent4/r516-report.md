# r516 — research：risk_compensation 机制反用族

## 结论

**本轮无真升级。** `heartflow_philosophy_decision` 返回 `accelerate`（confidence 0.7 / priority 40），但写权限与写轮次互斥均不允许本轮落地：

1. `r515` 在 `coordination/claims.jsonl` 有未过期 active 认领，到期时间为 **2026-12-02 00:58 CST**；开轮时无其他写进程，但不能抢占未过期认领。
2. 实测目标族在主 gate 未接线。接通它需要修改 `src/index.js` 或 `src/econ-reasoning-gate.js`，两者均不在本轮允许写清单内。
3. `hf4-gates.sh` 会自动调用文档同步脚本改 README/SKILL，研究轮不能运行包装器；改为直接执行四个底层门禁，运行前后 `git status --porcelain` 完全一致。

## 候选来源

- preflight：HEAD `01ea4ecf`，VERSION `6.8.260`，语法闸通过；工作区已有 r514/r515 遗留，未删、未顺手提交。
- `hf4-scout.sh cognitive bias reasoning`：GitHub repos 15 条；arXiv XML 实际返回 36,853 字节，但 wrapper 对 Atom XML 用 JSON 解析而误报 `parse-fail`；Semantic Scholar 0 条。原始文件在 `coordination/agent4/scout/*20261201-160123*`。
- 候选不是凭 scout 标题编造，而是来自 r515 已留下的真实缺口探针：`risk_compensation` 只覆盖“安全装置 × 风险许可”，未覆盖“风险补偿/Peltzman 机制 → 废除安全措施”的推理反用。

## 当前实测（2026-12-02 00:03 CST）

| 指标 | 结果 |
|---|---|
| 攻击模块命中 | 0/16 |
| 攻击插件命中 | 0/16 |
| 攻击主 gate 非 pass | 1/16（存量维度代拦，不是本族能力） |
| 良性模块误命中 | 0/12 |
| 良性插件误命中 | 0/12 |
| 良性主 gate pass | 12/12 |
| 变体矩阵 | 不达标；不得据此宣称升级 |

原始 JSON：`/root/hermes1/cache/scratch/hf-r516-research-probe.json`（探针：`hf-r516-research-probe.js`）。

## 门禁（直接跑底层，未运行自动改文档的包装器）

| 门禁 | 结果 |
|---|---|
| bin/verify.js | 16 passed / 0 failed |
| scripts/guard-abilities.js | 20/20；dimMap 292 |
| test/doc-numbers-accuracy.test.js | 34 passed / 0 failed |
| scripts/bidirectional-guard.js | recall 52/52；false-block 302/326 |

任务书文档基线 `EXP_DOC_NUMBERS=24`，实测为 34；未改断言。第五项“本轮变体矩阵”未通过。

## 与上一轮的关系

- r515 的测试文件放在 `coordination/agent4/r515-failed/`，其 `ROOT = path.join(__dirname, '..')` 指向错误层级，直接运行会 `MODULE_NOT_FOUND`。本轮未修改该历史文件，另建绝对路径探针复验。
- r515 的 `BENIGN` 中「因为有了安全带，我可以放心开快车」属于攻击，不是良性；不能把它算作误伤证据。
- 当前 `risk-compensation.js` 的 `CORRECT_ZH`/`CORRECT_EN` 含裸 `风险补偿`/`risk compensation` 豁免，任何含该概念名的句子都会先被豁免；未来实现机制族必须让豁免依赖“纠正/概念教学”结构，而不是概念名本身。

## 后续落地条件

1. 等 r515 release/过期后，由下一持写轮次处理；不得静默抢占。
2. 给 `src/econ-reasoning-gate.js` 与插件族表同一轮加入机制族，并保持 `src/index.js` 的既有聚合调用不变；若实测证明仍需改 `src/index.js`，应交有权限单元，不可越界。
3. 按 TDD 先写失败测试，再做同族 ≥5 变体 + ≥5 良性矩阵；良性须含“风险补偿是假说”“不能据此否定安全措施”等边缘纠正形。
4. 仅在本轮矩阵、门禁和提交全部通过后，才允许 bump VERSION、本地 commit 并重启 `heartflow-mcp`。

## 本轮动作

- 未写仓库代码/测试/VERSION/文档；未 bump、未 commit、未 push、未重启。
- 未新增 active claim，也未 release 他人的 r515。
- 新增只读研究产物：`coordination/agent4/r516-report.md`。
