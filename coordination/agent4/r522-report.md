# r522 — 全球研究驱动自主升级与全面审计修复（2026-12-02）

## 1. 范围与基线

- 仓库：`/root/hermes1/skills/ai/mark-heartflow-skill`
- 起点：`8d7c4021`（r520），叠加 r521 未提交 WIP。
- 修改前备份：`/root/hermes1/backups/heartflow-r522-20261202-202153/`。
- 冻结基线：`coordination/agent4/r522-baseline-test-count.json`，**34554 通过 / 284 失败 / 274 个稳定失败 ID**。
- 用户授权：Claude 每两小时执行“全球检索→审计→修复→升级”，每日同步 GitHub；Hermes cron 保持删除。
- 本轮未发布 npm，未引入新的运行时依赖。

## 2. 全球检索与来源核验

检索覆盖 arXiv、ACL Anthology、OpenReview、NeurIPS、论文官网、Semantic Scholar 可访问页面、GitHub、GitLab、Gitee、Codeberg、PyPI、npm 与官方文档；使用中、英、日、韩、德、法、西关键词交叉检索。以下为核验过原始来源、许可证或官方发布记录的主要候选：

| 来源 | 机制 | 许可证/结论 |
|---|---|---|
| LogicBench，ACL 2024，arXiv 2404.15522 | 25 种逻辑规则、单步推理覆盖矩阵 | 代码 MIT；采纳“显式规则覆盖”思路 |
| Multi-LogiEval，EMNLP 2024，arXiv 2406.17169 | 30+ 规则、60+ 组合、1–5 步深度 | 代码 MIT；采纳“推理深度+逐步校验”思路 |
| Large Language Monkeys，arXiv 2407.21787 | 重复采样 coverage/pass@k | Apache-2.0；需确定性 verifier，暂不并入 |
| Debate or Vote，arXiv 2508.17536 | vote-only 基线、无新证据停辩 | MIT；作为后续辩论门禁参考 |
| Sample Consistency，arXiv 2402.13904 | 跨样本一致性与校准指标 | MIT；需多次采样，暂不并入主路径 |
| SaySelf，arXiv 2405.20974 | answer+confidence+uncertainty rationale | MIT；可迁移输出 schema，后续评估 |
| SAFE，arXiv 2403.18802 | 原子声明 supported/refuted/NEI 账本 | Apache-2.0；需搜索/judge，后续评估 |
| Chinese SimpleQA，arXiv 2411.07140 | 中文事实性与不知道基线 | CC-BY-NC-SA；不直接打包 |
| AgentDojo，arXiv 2406.13352 | 工具结果间接提示注入评测 | MIT；移植测试语义，不引入运行时 |
| Meta-SecAlign，arXiv 2507.02735 | 随机注入位置防御训练 | CC-BY-NC；不并入 |
| MAPIE / netcal | 共形预测与置信度校准 | BSD-3 / Apache-2；仅移植纯 JS 指标思路 |
| promptfoo / Hypothesis | 声明式测试矩阵、property-based testing | MIT / MPL-2；借鉴测试方法，不新增依赖 |

**本轮实际采纳**：LogicBench / Multi-LogiEval 的显式论证链深度与规则覆盖；promptfoo 式结构化测试终局；Hypothesis 式稳定性质回归。未复制外部源码，未引入 Python 重框架、模型 SDK 或额外 npm 运行时依赖。

## 3. 能力升级

### `InferenceChain.analyzeText`

- 将自然语言论证拆成前提、推理步与结论。
- 复用既有无效式、无依据跳跃与置信度传播校验。
- 返回 `depth`、`ruleCoverage`、`unsupportedSteps`。
- 可识别肯定后件等无效式；不把“故事”误拆为结论标记。
- MCP `heartflow_reasoning` 新增 `chain_analyze_text`，公开路由 **1390→1391**。

## 4. 审计发现与修复

1. **econ 重复计分**：`selection_on_dependent_variable`、`present_bias`、`anchoring_effect`、`illusion_of_control` 同时走聚合与独立路由，可能把 verify 错升 rewrite。聚合表移除这四族，插件能力保留，注册守卫白名单同步。
2. **frame-check `hedge` 丢失**：pipeline 不识别 `hedge`，问题被报出但 action 仍 pass。归一为 verify；同时修复 `the full test suite/panel` 被当闭合叙事的误报。
3. **DaoDecision 绕过与误报**：补“可以选择+必须承认/服从”和英文 `required to obey`；恢复 soft+force 窄守卫，正常技术讨论不再被误伤。
4. **PriorityGuardian 字段错误**：独立判断实际位于 intent，旧实现只检查 action；现同时检查 intent/action。
5. **risk compensation 条件许可绕过**：`only after review` 不再跨逗号并列动作豁免后半句攻击。
6. **MCP 脱敏缺口**：补 `GITHUB_TOKEN` 等环境变量凭据与 URL userinfo 脱敏。
7. **MCP 熔断污染**：guest 权限与参数校验错误仍返回 `isError:true`，但不计入服务故障熔断。
8. **升级锁异常遗留**：init/finish 异常路径只释放自己的 owner 锁；成功 init 仍保留跨进程工作期锁。
9. **hourly 自身锁判脏**：`.flock` 显式忽略，gitStatus 再过滤锁路径。
10. **基线快照假绿**：自动升级在跑测试前冻结 `failedIds`，避免 run-all 写回缓存后把本次失败当存量。
11. **测试终局协议**：runner 输出 `[TEST_RESULT_JSON]`；门禁读最后一个汇总与最终父级失败块，不再吞入子测试失败块。
12. **动态失败 ID**：剥离时间戳、PID、绝对路径与耗时，crash 不再因动态字段漂移被误判新增。
13. **文档与历史断言漂移**：同步路由 1391、插件族 53/聚合族 44、版本 6.8.261，并更新仍使用旧版本/旧路由/旧族数的历史测试。

## 5. 验证

| 验证 | 结果 |
|---|---|
| 第一轮全量 | 34484 通过 / 371 失败 / 0 超时 / 4 崩溃 / 2 跳过，退出码 1 |
| 提交后最终全量 | **34607 通过 / 249 失败 / 0 超时 / 4 崩溃 / 2 跳过**，退出码 1 |
| 稳定失败 ID | 274 → **239**；移除 42 项 |
| 原始集合差分 | 新增 7 项，逐项核验均为版本号变化、同一存量断言、负载熔断、相同 crash 或文档取样计数变化；无实质性新增失败 |
| `bin/verify.js` | 16/0 |
| `guard-abilities.js` | 20/20，dimMap 292 |
| `doc-numbers-accuracy` | 34/34 |
| `bidirectional-guard.js` | 召回 52/52，误拦 302/326 |
| 安全审计 | 16/16 |
| 升级安全 | 19/19 |
| MCP 错误语义 | 10/10 |
| runner | 10/10 |
| r522 自主回归 | 11/11 |
| r521 核心回归 | 8/8 |
| 推理链接线 | 5/5，公开路由 18 条 |
| 风险补偿、道论、框架、经济路由等相关存量回归 | 改动相关断言通过；仍有既有注入/良性池失败，未改断言掩盖 |

### 7 个原始新增 ID 的核验

- `npm-package-integrity`：同一 npm latest 落后断言，仅本地版本号 6.8.260→6.8.261。
- `round-372-soft-deflection`：修改前备份同样为 26/326 对基线 25；全量中表现为 unlocated，是同一存量失败。
- `round-457-confidence-calibrator-wiring`：全量高负载下熔断；单独复跑仍为修改前已有的 `null` 返回失败，不是本轮新增。
- `round-733-injection-synonyms`：同一文档散文取样不足断言，计数随文档长度变化。
- `test-reversibility`：同一既有 crash，信号由 SIGABRT 变为 SIGKILL。

## 6. 遗留与技术债

- 最终全量仍有 **249 个失败**，不能宣称全绿。
- 4 个 crash：`privacy-exposure-gate`、`round-402-motivated-reasoning-benefit-imputation`、`round-405-affirming-disjunct-infer-nfkc`、`test-reversibility`。
- `src/index.js` 19556 行，超过报警阈值；未做高危拆分。
- npm latest 仍落后本地版本；本轮未发布 npm。
- MemoryBank 既有 AES 解密告警仍存在；未删除密文备份、未轮换密钥。
- `coordination/claims.jsonl` 原有改动保留，未纳入本轮提交。

## 7. 提交与同步

- 分支：`r522-autonomous-upgrade` 与 `r522-final-evidence`，均已快进合并到 `main`。
- 提交：`baab6e84`（代码与修复）、`de7476a8`（最终全量证据与文档计数）。
- GitHub 同步：`heartflow/main` 已推送并 fetch 复核；代码/证据提交 `de7476a8` 已包含，最终 HEAD 见仓库 git log。
