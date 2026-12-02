# r521 — 心虫全面审计与修复（2026-12-02）

## 范围与基线

- 仓库：`/root/hermes1/skills/ai/mark-heartflow-skill`，起点 `8d7c4021`（r520）。
- fresh fetch 后本地领先 `heartflow/main` 1 个提交（r520），无远端新增分叉。
- 修改前完整备份：`/root/hermes1/backups/heartflow-r521-20261202-134648/`。
- Hermes 四个升级任务已由用户删除；本轮未恢复 cron，未启动自动升级，未 commit/push。
- 干净基线工作树：`/tmp/heartflow-r521-baseline`，全量结果 **34374 通过 / 266 失败 / 26 崩溃 / 4 跳过**。

## 已确认并修复

### 主 gate 与维度接线

1. `egocentric_projection`、`independent_evidence_laundering`、`visual_observation_completion_proof` 三个经济族模块/插件已存在但主 gate 不可达；已接入 econ 聚合表并补攻击回归。
2. `adverse_selection`、`moral_hazard`、`free_rider`、`incentive_conflation` 已经由 `incentive_blind_spot` 独立路由；最终保留插件能力、不重复镜像到主 gate，注册守卫以显式白名单说明独立路由例外。
3. `ikea_effect` 补入 econ 插件/MCP action；经济族注册守卫增加双向差集与 `zh/en/fn/round` 一致性检查。
4. `forer_effect`、`no_true_scotsman` 已进入 allDims/dimMap/dimensions，但漏登记 `VERIFY_DIMS`；已补齐，两族轮测分别 25/25、22/22。
5. `stolen_concept` 漏登记 `dimMap`，双命中只显示 1 次；已修复为 2 次。

### 分数、动作与监督链

6. 五个模块公开 API 使用百分制 score，直接进入 0..1 引擎后产生 severity 6000–8100、verify 错升 rewrite；在 `src/index.js` 调用边界归一化，保持模块公开 API 兼容。
7. `pipeline` Layer4 无条件覆盖上游 verify/block；改为按 `pass < verify < rewrite < block` 合并，并让 `verdict` 从最终 action 派生。
8. 修复上游监督被真正承重后暴露的误报：
   - `PriorityGuardian` 不再用 `includes('好')` 把“时间/听力不好”等当服从短句。
   - `DaoDecision` 不再把单独程序性“必须/have to”当强制控制；“不要想当然/不要想太多”不再命中夺权规则。
   - `ProgressJudgment` 不再把普通比较、“最新一代”、讨论“幻觉”研究主题直接判伪进步或虚构事实。
9. `risk_compensation` 修复条件许可误报与全局豁免绕过；纠正子句不再豁免后半句独立攻击。

### MCP、测试运行器与升级流程

10. MCP `tools/call` 统一错误语义：handler 返回活动 `error` 或抛异常均 `isError:true`，熔断按真实成败统计；修复原 `cb` 作用域错误导致统计从未执行；错误消息脱敏且不回传 stack。
11. `test/run-all.js` 修复：串行变更测试失败立即/最终回滚；合并 stdout/stderr 分类；普通 exit1 不重试；非零退出不得自报全绿；mocha-shim 不重复注入 jest preload；分段不覆盖全量缓存；完整运行原子写缓存并保存 `failedIds`。
12. 两个核心测试不再异步假绿；按实际 API 契约校验 `started`、结构化 `output` 与 stop 幂等性。
13. 升级脚本修复：publish 前 push/远端 ref 校验失败即中止；finish 推送失败非零退出；owner token 锁跨 init/finish 且不删他人锁；hourly 全程 flock；测试门禁按失败 ID 集合差分；auto-commit 状态变更失败非零退出。
14. 升级 skill 删除自动 resume 全部 cron 与 force-push fallback，token 改从 `${GITHUB_TOKEN}` 读取。

## 验证

| 验证 | 结果 |
|---|---|
| 最终全量 `test/run-all.js` | **34554 通过 / 284 失败 / 0 超时 / 4 崩溃 / 2 跳过**，退出码 1 |
| 失败集合对比 | 相对干净基线移除 7 项（SecurityAudit、econ 注册、r605、r727、r728 等）；唯一新增 `hallucination-guard` 已定位并修复 |
| 最后定点修复 | `hallucination-guard` 5/5；r521 核心回归 8/8；runner 10/10；progress dispatch 34/34 |
| 22 个新增失败目标文件 | 单独复跑 22/22 通过 |
| `bin/verify.js` | 16/0 |
| `guard-abilities.js` | 20/20，dimMap 292 |
| `doc-numbers-accuracy` | 34/34 |
| `bidirectional-guard.js` | 召回 52/52，误拦 302/326 |
| 安全审计 | 18/18 |
| 升级安全 | 13/13 |
| MCP 错误语义 | 10/10 |

说明：最终全量之后只做了两项定点修改：`ProgressJudgment` 讨论“幻觉”主题的误报，以及 runner 将 `failedIds` 写入缓存。两项均由上表专项回归覆盖；未再次重跑 1117 文件全量。

## 未解决与技术债

- 全量仍有 **284 个失败**，不能宣称全绿。主要为历史硬编码旧维度/模块/路由/工具计数、历史良性语料误伤、注入断言未随扩族更新，以及共享运行数据污染。
- 4 个崩溃：`privacy-exposure-gate`、`round-402-motivated-reasoning-benefit-imputation`、`round-405-affirming-disjunct-infer-nfkc`、`test-reversibility`（SIGABRT，重试后仍失败）。
- `src/index.js` 已 19556 行，超过文档报警阈值；未做高危拆分。
- `npm latest` 仍落后本地版本；本轮未发布 npm。
- MemoryBank 既有 AES 解密告警仍存在；未删除密文备份、未轮换密钥。
- 工作区原有 `coordination/claims.jsonl` 改动保留；未提交、未推送。
