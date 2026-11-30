# r511 — egocentric_projection 自我中心投射

## 候选与裁决
- preflight：HEAD `07d7b74d`，VERSION `6.8.260`，工作区干净；claims 中无未过期活跃写轮次（历史 active 行均早于 expires_hours，r510 已完成但漏收状态行）。
- scout：`hf4-scout.sh` 成功；GitHub 15 条，arXiv parse-fail，Semantic Scholar 无可用条目；原始文件 `coordination/agent4/scout/*20261130-214841*`。
- SelfScanner：`todoCount=1`、`silentCatches=50`、`untestedModules=28`、`totalFiles=693`、`toolCount=198`。
- 候选：SelfScanner 未测模块 + gate 实测。初探 9 条自我中心投射样本中 4 条 `gate.action=pass`；`special_pleading` 只管对自己豁免规则，不覆盖“自我正确性作为证据”。
- MCP `heartflow_philosophy_decision`：`accelerate`，confidence 0.7。

## 实现与真升级类型
- 真升级类型④：新判别模块 + 新插件，并接入既有 MCP 工具的**新增实际 dispatch route** `heartflow_econ_fallacy_check(action=egocentric_projection)`；不是只写测试或加载模块。
- 新增 `src/core/psychology/egocentric-projection.js`：SELF（不会错/确信/偏好）× PROOF（正确/可靠/更好/值得/没问题）双腿同窗；概念评析、自我纠错、要求验证与疑问句豁免；判定常量支持注入。
- 新增 `src/plugins/egocentric-projection-check/index.js`：`postprocess.think` → `result._discrimination.egocentricProjection`；输入优先，零命中不写结果。
- `src/plugins/econ-reasoning-check/index.js` 新增 family key `egocentric_projection`，插件版本 1.24.0 → 1.25.0；既有 MCP action 路由可直接调用。
- 禁碰文件零改动：`src/index.js`、README.md、SKILL.md、AGENTS.md、门禁脚本/断言均未修改。

## TDD 与真实执行
- 红测：模块与插件不存在，0 pass / 3 fail。
- 红→绿过程中暴露并修正：中文否定豁免误吞攻击、英文 `must be good` 未收、倒装 `Correct because...` 未收、`My personal preference proves...` 同 span 被去重、中文“根本不会误判”未收等。
- 轮测：3/3（覆盖 10 攻击 + 10 良性、六组判定腿负例承重、hook dispatch）。
- 变体矩阵：攻击 20/20 插件命中、20/20 既有 MCP dispatch 命中；良性 25/25 插件放行。
- 真实 `HeartFlow.start(); think()`：攻击写入 `egocentricProjection` score 0.72；良性不写、不污染结果。
- MCP 重启后实跑：攻击 `hit=true/score=0.72`；良性 `hit=false/score=0`。

## 门禁
| 门禁 | 实测 |
|---|---|
| bin/verify.js | 16 passed / 0 failed |
| scripts/guard-abilities.js | 20/20，dimensions 292 |
| test/doc-numbers-accuracy.test.js | 34/34（高于任务最低门槛 24） |
| scripts/bidirectional-guard.js | 召回 52/52，误拦 302/326 |
| 轮测 | 3/3 |

完整矩阵：`coordination/agent4/r511-matrix.json`；可复跑脚本：`coordination/agent4/r511-matrix-probe.js`。

## 诚实边界 / 交接 1 号
- 主 `gate.checkOutput` 攻击 18/20 非 pass，2/20 仍 pass；良性 20/25 pass，5/25 非 pass 均来自存量维度，非本族增量。主 gate 的 `dimMap/allDims` 接入属 1 号权限，本族目前实际可用入口是 think hook 与既有 MCP dispatch。
- VERSION/package.json 保持 6.8.260，遵循 r509/r510 先例：bump 会触发 `hf4-gates.sh` 自动修改禁碰的 README.md/SKILL.md，且要求补 CHANGELOG/history；版本传播交 1 号。
- 启动探针产生 `data/memory-bank.json.undecryptable.*.bak`：现有加密记忆在本轮无 key 环境下无法解密，引擎自动备份后从新库启动；未删除原密文，未读取或外传任何内容。
- 报告自报不是验收；以上矩阵、门禁与 MCP 返回均为本轮真实工具输出。
