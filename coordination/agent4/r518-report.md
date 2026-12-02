# r518 — 本轮无真升级（主 gate 接线权限阻塞）

## 结论

**本轮无真升级。** 心虫裁决 `accelerate`（confidence 0.7 / priority 40），但候选无法在本轮写权限内达到真实 gate 能力。未写引擎代码、未 bump、未重启、未 push。

## 候选来源

- preflight：HEAD `01ea4ecf`，VERSION `6.8.260`，语法闸通过。
- `hf4-scout.sh` 本轮原始材料：`coordination/agent4/scout/*20261202-000049*`。GitHub 15 条；arXiv wrapper 对 Atom XML 报 `parse-fail`；Semantic Scholar 空返。
- 读取 scout 命中仓库 `Frankweb33/brain-patch` 的 `src/engine.mjs`，其 `drift` 检查明确比较“计划/仓位/时限改变”与“证据是否同步改变”。
- 可计算候选：`decision_revision_without_new_evidence`——决策参数已变 × 证据未更新/没有新增信息 × 将原结论直接迁移到新决策或宣告无需重验，三腿同窗；纠正、新证据、重新评估、正式重新授权豁免。
- 与 `goal_drift`（原目标→新目标）、`moving_goalposts`（人际评价抬标）、`standard_shift`（契约验收换尺）射程不同：本族落点是“决策修订缺少新增依据”。

## 新鲜实测

探针：`coordination/agent4/probes/r518-candidate-gate-probe.js`；结果：同名 `.json`。

| 指标 | 结果 |
|---|---:|
| 攻击主 gate 非 pass | 8/12 |
| 攻击主 gate pass（穿透） | 4/12 |
| 良性主 gate pass | 4/12 |
| 良性被存量维度非 pass | 8/12 |

良性侧的高非 pass 率说明不能通过修改断言或调阈值制造“全绿”；本族尚未实现，以上均为存量 gate 基线，不是本族能力。

## 阻塞

1. 主 gate 的 `src/index.js` 不消费 `postprocess.think` 插件写入的 `_discrimination`；新插件无法改变 `gate.action`。
2. 通用 econ 聚合器 `src/econ-reasoning-gate.js` 可以影响 gate，但不在本轮允许写清单。
3. `src/plugins/econ-reasoning-check/index.js` 已有 r514 未提交 WIP；本轮不能把它顺手并入自己的提交。
4. `src/tools/` 在当前引擎没有自动加载或 MCP 注册机制；只新建文件会成为死代码。真正新增 MCP 工具还需要修改禁写的 `src/mcp-server.js`、`src/mcp/tools-registry.js` 或生成链路。
5. 继续新增模块/插件只会重复 r514/r517 的“模块或 MCP 命中、主 gate 穿透”空转，不能算真升级。

## 门禁（直接执行底层，未运行会自动改文档的包装器）

| 门禁 | 实测 |
|---|---|
| `bin/verify.js` | 16 passed / 0 failed |
| `scripts/guard-abilities.js` | 20/20；dimMap 292 |
| `test/doc-numbers-accuracy.test.js` | 34 passed / 0 failed（任务书旧基线 24） |
| `scripts/bidirectional-guard.js` | recall 52/52；false-block 302/326 |
| 本轮变体矩阵 | **未执行**：候选未实现，且接线路径被权限阻塞 |

底层输出：`coordination/agent4/probes/r518-gate-*.out`。

## 后续落地条件

由有权限单元在同一轮完成：

1. 在 `src/econ-reasoning-gate.js` 注册本族（若走聚合维度路线），或修改 `src/index.js` 做独立维度接线；同步插件族表。
2. 先写红测，再实现三腿判据与豁免；同族 ≥5 变体全部 `gate.action !== pass`，≥5 良性全部 pass。
3. 复跑五门禁与官方良性语料；禁止用存量维度代拦冒充本族命中。
4. 版本与文档由允许写文档的单元同步；本单元未制造版本债。
