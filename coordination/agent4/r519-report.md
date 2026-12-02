# r519 — 整合、主 gate 接线修复与审计（2026-12-02）

## 上游整合

- 开场 fresh fetch `heartflow/main`，本地 HEAD 与远端均为 `d09f0f37`（r518 research），双向分歧 0/0。
- 没有远端新增提交需要合并；本地 r514–r517 WIP 先备份至 `/root/hermes1/backups/heartflow-r519-20261202-105630/`，未删除、未覆盖。
- 为防 12:00 定时升级并发写仓库，通过 Hermes 官方 API 暂停四个任务；收尾按同一 ID 列表恢复。

## 修复

1. **r514 主 gate 接线**：`src/econ-reasoning-gate.js` 注册 `recursive_self_validation`。此前模块、独立插件、econ 插件均已实现，但主 gate 只遍历该族表，导致 `checkOutput()` 仍穿透。无需修改 `src/index.js` 或 `src/pipeline.js`。
2. **观察句误伤**：`PROOF_*` 曾把单独的“没有发现问题 / found no errors”当作证明。现要求存在推论桥梁或另一个独立 proof，避免“自检没发现问题，但我仍不确定/实验仍在跑”被新增判罚。
3. **回归断言**：r514 轮测从 8 项扩为 10 项，新增真实 `checkOutput()` 攻击全非 pass、本族良性零误伤；插件发现测试改用真实 hookBus，确认 hook 已注册而非仅目录被扫描。
4. **注册守卫**：新增 `test/econ-family-registration.test.js`，逐族检查模块存在、导出函数存在、key 唯一、共享族元数据/路径一致，防止注册表静默失效。
5. 修正 r514 豁免承重测试：豁免腿应证明“有豁免/删豁免后失效”，不应强求删除豁免后必然命中（观察句本来就不构成攻击）。

## 验证

| 验证 | 结果 |
|---|---|
| r514 攻击矩阵 | 24/24 模块命中，24/24 主 gate 非 pass |
| r514 良性矩阵 | 24/24 本族零命中；16/24 gate pass，其余为既有维度行为 |
| 新增不确定观察句 | 中英各 1 条均未被本族误伤 |
| 官方良性语料 | 326/326 零本族误命中 |
| r514 轮测 | 10/10 |
| 族表守卫 | 3/3 |
| `bin/verify.js` | 16 passed / 0 failed |
| `guard-abilities.js` | 20/20，dimMap 292 |
| `doc-numbers-accuracy` | 34/34 |
| `bidirectional-guard.js` | recall 52/52，false-block 302/326 |
| 全量 `test/run-all.js` | 34459 通过 / 261 失败；1083 文件有结果、25 崩溃、2 跳过；退出码 1。失败集中于既有硬编码旧计数、历史语料/登记断言及 1 个 SIGKILL；r514 在全量中 10/10。未宣称全量全绿。 |

VERSION 保持 6.8.260：本族并入既有聚合维度，维度数与 gate 层级基线不变，遵循仓库“不为聚合子族重复 bump”的纪律。

## 审计结论与未修项

- r514/r516/r518 报告把“必须改 `src/index.js`/`src/pipeline.js`”当作接线前提，是路径误判；实际标准路径是两张 econ FAMILIES 同轮注册 + 主 gate 攻击回归。
- 当前插件族表仍有 `risk_compensation`、`egocentric_projection`、`independent_evidence_laundering`、`visual_observation_completion_proof`、`adverse_selection`、`moral_hazard`、`free_rider`、`incentive_conflation` 仅插件可达；`ad_hominem` 是独立接线例外。这些不是本轮 r514 修复引入，未在未完成各族良性矩阵前批量接线。
- `ikea_effect` 当前仅主 gate 注册；跨表差集属既有技术债，新增守卫不会把差集伪装成一致。
- 部分历史轮测硬编码 47/42 族计数，与当前 52/44 不一致；需在全量回归中区分既有失败与本次回归，不能靠改断言掩盖。
- 未删除既有 WIP，未改文档宣称数字，未重启服务。
