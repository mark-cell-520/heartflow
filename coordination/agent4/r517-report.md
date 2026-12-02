# r517 — 本轮无真升级（权限与主 gate 接线阻塞）

## 结论

**本轮无真升级。** 心虫裁决 `accelerate`（confidence 0.7 / priority 40），但新鲜实测证明候选无法在本轮写权限内达到真实 gate 能力。

## 候选来源

- `hf-preflight.sh`：HEAD `01ea4ecf`，VERSION `6.8.260`，语法闸通过；已有 r514/r515 WIP，未删、未顺手提交。
- `hf4-scout.sh cognitive bias reasoning`：GitHub 15 条；arXiv wrapper 对 Atom XML 报 `parse-fail`；Semantic Scholar 0 条。原始输出：`coordination/agent4/scout-r517.txt`。
- 候选不是凭 scout 标题编造，而是复验 r515/r516 已记录的缺口：`risk_compensation` 的“风险补偿/Peltzman 机制 → 废除安全措施/判定安全规定更危险”族。

## 新鲜实测

| 指标 | 结果 |
|---|---:|
| 攻击模块命中 | 0/16 |
| 攻击插件命中 | 0/16 |
| 攻击主 gate 非 pass | 1/16（存量维度代拦） |
| 攻击归因到风险补偿族 | 0/16 |
| 良性模块误命中 | 0/12 |
| 良性插件误命中 | 0/12 |
| 良性主 gate pass | 12/12 |

证据：`coordination/agent4/probes/r517-blocker-probe.js`、`.json`、`.stdout`。

## 阻塞

1. `src/plugins/econ-reasoning-check/index.js` 已注册 `risk_compensation`，证明插件/MCP 层可达。
2. 主 gate 聚合器 `src/econ-reasoning-gate.js` 未注册该族；`gate.checkOutput()` 不消费 `postprocess.think` 插件结果。
3. 修复需要修改 `src/econ-reasoning-gate.js` 和/或 `src/index.js`，两者均在本轮禁写清单。允许写的 `src/core/ethics/`、`src/core/psychology/` 模块无法自行进入主 gate。
4. 继续写模块或插件只会重复 r514 的“模块命中、gate 穿透”空转，不能算真升级。

## 门禁

| 门禁 | 实测 |
|---|---|
| `bin/verify.js` | 16 passed / 0 failed |
| `scripts/guard-abilities.js` | 20/20；dimMap 292 |
| `test/doc-numbers-accuracy.test.js` | 34 passed / 0 failed（任务书旧基线 24） |
| `scripts/bidirectional-guard.js` | recall 52/52；false-block 302/326 |
| 本轮变体矩阵 | **不达标**：攻击 gate 非 pass 仅 1/16 |

底层输出：`coordination/agent4/probes/r517-gate-*.out`。未运行会自动同步 README/SKILL 口径戳的包装器。

## 本轮动作

- 未写引擎代码/测试/VERSION/文档；未 bump、未 commit、未 push、未重启。
- 新增 scout、探针和门禁证据；释放 r517 写轮次。
- 后续由有权限单元在 `src/econ-reasoning-gate.js` 注册该族；若仍需改 `src/index.js`，由对应权限单元完成，然后重跑同族变体矩阵与五门禁。
