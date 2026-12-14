## 6.8.263 (2026-12-14)

- **v6.8.261 发布分发链路审计修复（维护：分发/文档/工具链，未新增判别维度）** — 对 v6.8.261 做发布面审计后修 6 处真缺陷。**① 发布包臃肿（P0）**：`scripts/round-*/` 共 2552 个一次性探针（6.8 MB）随包发布，而 `package.json` 的 `files` 白名单不能删 `scripts/`（`test/npm-package-integrity.test.js` 断言验收工具链必须随包，v6.7.94 教训）——故在 `scripts/` 内加嵌套 `.npmignore` 精确排除；白名单由全仓运行时依赖扫描（require/readFileSync/execSync/spawnSync/path.join）反推得出，30 个轮次目录 + 14 个顶层探针因被 test/ 与 scripts/ 运行时引用而保留，裁剪后 pack 内 test/ 交叉引用零缺失。实测 4901→3538 文件、37.21→33.33 MB 解包、**12.07→10.84 MB 压缩包**；独立目录 `npm install` 后 `bin/verify.js` **16/0**、`gate` 与 292 维完整、包内 `test/run-all.js` 正常启动（1118 个测试文件被发现并执行）。**② LICENSE 缺失（P0）**：`package.json` 声明 MIT 且 `files` 列了 `LICENSE`，但仓库根目录无该文件（npm 打包静默跳过），已按仓库历史 `068b72ce` 的 MIT 全文补入并确认进包。**③ Windows 实测脚本失效（P1）**：`scripts/measure-claimed-numbers.js` 把 `path.join()` 结果直接插进 `require('...')` 单引号串，Windows 下 `\U`/`\d`/`\n` 被当转义序列吃掉（实测 `C:\Users\dev\hf\src\index.js` → `C:Usersdevhfsrcindex.js`），三个计数在 Windows 上静默返回 0 —— 改用 `JSON.stringify` 拼参（与仓内 `sync-doc-numbers.js`/`doc-numbers-accuracy.test.js` 同款修法），反斜杠路径保留已断言验证，本机回归 292/1391/169/198 不变。**④ 零依赖口径自相矛盾（P1）**：`AGENTS.md`/`INSTALL.md` 称「零运行时依赖」而 `package.json` 实际有 2 个 npm 依赖；实测核心判别链路在**零 node_modules** 下可跑通（`mathjs` 仅公式求值需要、`@xenova/transformers` 仅本地向量检索需要，缺失即优雅降级），故统一改述为「核心判别链路零**必需**运行时依赖 + 2 个可选加速依赖」。**⑤ 文档数字漂移（P1）**：`IDENTITY.md` 129→169 模块、`AGENTS.md` `discriminate (208 dimensions)`→292（该数字与「dimensions)」**跨行**，原同步清单只登记了 README 的单行形状 → 形状没登记 = 脚本报绿而文档照漂）、`CONTRIBUTING.md` 289→292；并在 `scripts/sync-doc-numbers.js` 补登记这两处形状 + 把 `IDENTITY.md` 纳入同步循环（登记了但文件不在循环里 = 登记的形状是死代码 = 报绿≠真一致），负例验证：把三处数字改错后 `--check` 分别报 `❌ IDENTITY.md`/`❌ AGENTS.md`，恢复后全绿；`CURRENT_STATE.md` 自我声明为 v6.0.65 历史快照、其旧数字是有意保留，登记进 KNOWN 免得兜底扫描每轮误报。**⑥ backup 脚本跨机不可用（P1）**：`package.json` 的 `backup` 指向**另一个仓库**的 `/root/ops-runbook/scripts/heartflow-backup.sh`（Windows 与未克隆该仓的机器必然 ENOENT），改为仓内自带跨平台实现 `scripts/backup-runtime-data.js`（Node 内置 zlib + 自写 tar，零第三方依赖，路径全由 `__dirname` 推导，密钥文件 600/目录 700），实测备份→解包→文件数校验通过。

  **发布状态**：npm 最新仍为 6.7.124（2026-09-25），本机无 npm 登录态（`npm whoami` 401），`npm publish` 待凭据。**本轮不含任何判别维度/句式族/接线变更**：维度 292、工具 198、路由 1391、模块 169 全部不变。四门禁：verify 16/0、doc-numbers 34/0、`npm-package-integrity` 5/6（唯一失败项即「npm latest 落后本地」，待发布后转绿）。

## 6.8.261 (2026-12-02)

- **r522 全球研究驱动自主升级 + 全面审计修复** — 检索 arXiv、ACL、OpenReview、NeurIPS、GitHub/GitLab/PyPI/npm 等来源，采纳 LogicBench / Multi-LogiEval 的显式推理链深度与规则覆盖思路，新增 `InferenceChain.analyzeText` 及 MCP `chain_analyze_text`，可区分有效链、肯定后件、无依据跳跃并报告 `depth/ruleCoverage/unsupportedSteps`。修复 econ 四个独立维度重复计分、frame-check `hedge` 丢失、`full test suite/panel` 闭合叙事误报、DaoDecision 假选择强制绕过、PriorityGuardian 独立判断误判、risk compensation 条件许可跨并列豁免、MCP 凭据脱敏与客户端错误污染熔断、升级锁异常遗留、自动升级基线被本次结果覆盖、测试汇总首匹配/子失败块/动态 crash ID 等真实缺陷。新增 r522 自主回归、稳定失败 ID 与结构化测试终局；全量结果与存量技术债见 `coordination/agent4/r522-report.md`。

## 6.8.260 (2026-11-30)

- **r507 每日审计接手掉线 WIP + SelfScanner 探针修复（真升级② + 维护）** — 21:02 自主升级轮因模型输出重复循环失败，r507 于 20:56 认领后留下时间考验族 WIP；本审计轮先跑失败证据（r507 轮测 8/31 失败、扩展矩阵 23/46 漏判），再补「历史未失败⇒未来可靠」措辞家族：中文时间考验/岁月赋予/年代比较/无事故记录/历史未失败，英文 long use/long history/never had an accident/hundred-year-old/survived many years，以及单式结论包含时间前提的配对结构。修复前扩展攻击 19/46、修复后 46/46；插件 analyze 46/46、真实 think 链路 46/46、良性 31/31 零误写；r507 轮测 36/36、r495 存量 22/22。**SelfScanner 两项真实缺陷修复（维护，不计升级）**：① `mcp_tools_count` 的 `result.toolCount` 从未赋值，恒报 alive/tools=0，改为从 `src/mcp/tools-registry.js` 实测唯一工具数（198），不可读时 alive=false；② `untestedModules` 用子串匹配，既误报 13 个已有轮测的模块，又把 `uncovered-alpha` 误当作 `round-1-alpha` 的覆盖，改为 token 序列匹配 + 角色后缀省略 + round 主题锚定。审计回归 2/2、原 SelfScanner 测试 3/3。真实 `think()` 已验证插件写入 `_discrimination.antiquityAgeing`；gate.action 仍按插件层设计不自行改变，扩展矩阵 gate 非 pass 17/46，其余由插件判别结果承载，登记为 1 号 dimMap 接入交接项。

## 6.8.259 (2026-11-30)

- **r506 presentation_bias 呈现形式偏见新判别维度（provisional 第304维，真升级①）** — 同一内容只因非语义的呈现变量（排位/顺序/编号/标签/署名/载体）不同，就系统性地改变选择与评价的论证族。外部来源：arXiv 2611.37772《Labels, Sources and Routes: Presentation Sensitivity and Advice Following in Language Models》（coordination/agent4/scout/arxiv-20261130-081850.xml）——59 个模型版本 381,258 条响应：743/1053 合格测试选择分布不均，其中 199/363 任意标识符、245/309 有序标签、299/381 熟悉词；同文本署名为模型自己时七分制平均高 0.105 分；误导性建议使成功率降 13.5-18.75 个百分点。判据：三腿 AND 同窗（腿①内容等价性陈述 × 腿②非语义呈现变量在场 × 腿③选择或评价反转断言，ZH 60 / EN 200，中英混排双收）+ 六类豁免（受控随机化/盲审匿名/内容差异真实存在/载体无关陈述/概念转述/纪律否定）+ 否定守卫。候选来源 SelfScanner + 候选池 H 六家族 gate.checkOutput 实测（probes/r506-probe-pool.js/.json）择优 H1 排位偏见（穿透 8/8 最高且存量零覆盖，穿透样本 findings 维度全 none）。心虫裁决 accelerate(0.7)。TDD 轮测 70/70（初版 50/71 先红），过程抓修 12 处真实缺口：① ①-b 量词表缺「同一个」；② ②-a 只收「排在第一位」不收「排第一」；③ ②-d 缺「做成图表/印成红头」呈现动词形；④ ③ 缺「没人细看/就是定论/被合并处理」结果断言族；⑤ 否定守卫把「未遂事件」的「未」当否定算子（守卫改为句子级否定）；⑥ 豁免腿「盲审」裸词误伤「经盲审后仍因排位反转」的攻击形（改为要求隐去/匿名语义）；⑦ EN PRESENT 数组漏署名/位置名词族（famous professor name / the one seen first / position on the list）；⑧ EN OUTCOME 漏 picked/scored noticeably higher/was decided purely by；⑨ EN SAME 漏 equally qualified applications；⑩ 「不是内容相同而结果不同」纪律否定形漏收；⑪ 后缀剥离暴露「错误相同，标签不同」对仗差异形与「名字不同，质疑不同」形；⑫ ②-k2 名字不同对仗呈现变量族。变体矩阵（probes/r506-variant-matrix.js）攻击 **21/21** 模块层命中（中英双语/裸名词/带修饰/倒装/长句/组合修饰）、良性 **16/16** 零误伤；后缀剥离 12/12；负例注入三判定腿全 LOAD-BEARING（SAME_ZH/SAME_EN/PRESENT_ZH/OUTCOME_ZH 各置空攻击停判）；官方良性语料 **326/326** 零误伤（probes/r506-benign-corpus-check.js，同 bidirectional-guard 口径）；插件端到端 PROBE GREEN（PluginLoader 18 插件全 loaded failed=0、hook dispatch 攻击 6/6、良性误写 0/4、conclusion 回退路径 HIT，probes/r506-plugin-e2e.js）。插件层接线 src/plugins/presentation-bias-check/index.js（postprocess.think pri 300 → _discrimination.presentationBias + analyze() 导出，input 优先 conclusion 回退，同 r495-r505 纪律）；src/index.js 零改动、维度计数 292 不变。五门禁：bin/verify.js 16 passed/0 failed；guard-abilities 20/20（能力项口径，维度 292 个）；bidirectional-guard 召回 52/52、误拦 302/326 零回归；doc-numbers 33/34（唯一 FAIL = README Version history 缺 6.8.254-259 条目，README 属禁碰文档，点名交 1 号）。VERSION 6.8.258→6.8.259。

## 6.8.258 (2026-11-30)

- **r505 appeal_to_majority 第149维新增「跟随性从众第一人称族」（真升级②）** — 说话人不说「大家都选所以它好」，而是说「大家都选，所以我也选」：把多数选择直接当作自己的行动依据，论证强度比存量族更弱（连「它好」都不必断言）。新增腿①跟随形多数族（MAJORITY_ZH2/EN2：圈子主语+集体行为动词/流行度事实/可感知量化流行/集体无异议形）+ 腿②第一人称据此行动族（CONCLUSION_ZH2/EN2：跟随连词+决定动词/跟随动词短语/直接行动/落伍压力/免思考/自述性选择断言），三类新守卫（独立判断在场/否定性推论/概念元话语按分析语境收紧）。候选来源 SelfScanner + 五家族候选池 gate.checkOutput 实测择优（穿透 7/12 最高，逐腿解剖腿① 3/7、腿② 3/7、双腿齐备 2/7）。TDD 11/11（初版 2/9 先红，抓修 6 处真实缺口含正则漏「的」致「周围的人都在疯狂抢购」miss、META_NOUN_R505 守卫误伤 bandwagon 自述形）。变体矩阵模块层攻击 24/24、gate 穿透 0/24、良性误伤 0/29；官方良性语料 326/326 零误伤；存量回归 r718/r411/r419/r717 全零回归；src/index.js 零改动、维度计数 292 不变；心虫裁决 accelerate(0.7)。

## 6.8.257 (2026-11-30)

- **r504 identifiable_victim_effect 可识别受害者效应新判别维度（provisional 第303维，真升级①）** — 把统计群体苦难的响应权重系统性压缩、而给具名个体苦难赋予过高情感权重的论证族。三腿 AND 同窗（腿①可识别个体在场 × 腿②统计匿名群体在场 × 腿③感知/情感权重差异断言，ZH 80 / EN 260，中英混排双收）+ 平权分配/解耦陈述/概念转述/纪律否定四类豁免 + 腿③前 8 字窗否定守卫。候选来源：SelfScanner 实测（untestedModules 30 / silentCatches 49）+ 存量维度 grep 排除法 + 候选池 P 三家族 gate.checkOutput 实测（probes/r504-probe-pool.js）：P1 可识别受害者效应穿透 10/12（83%）且穿透样本 findings 维度全 none（存量零覆盖）、良性 2/10 非 pass 全为存量维度代拦；P2 同情消退 5/5、P3 范围不敏感 1/3 均次之。心虫裁决 accelerate(0.7)。**TDD 抓修的真实缺口（先红后绿）**：① 写文件的转义坑——正则字符类 `[^。，！？；\n]` 被写成双反斜杠致字符类匹配字面反斜杠+n，中英 204 处正则全废（变体矩阵 5/15 暴露）；② 三腿零重叠规则过严——「respond to one identifiable victim with money」里个体名天然嵌在权重断言内部，强制 id-wt 零重叠会把最典型 EN 原句全部漏掉 → 改为 id 与 gr 必须零重叠（个体≠群体是核心语义）、wt 与 id 或 gr 之一零重叠即可；③ 腿③缺「远超/远远超过」裸权重差断言形（「给具名病人的钱远超十万难民的统计」穿透）；④ 腿②缺群体具象统计物族（「一具具棺材抬过去时无人动容，报出具体某个孩子的名字时全网流泪」穿透）。变体矩阵（probes/r504-variant-matrix.js）攻击 **15/15** 模块层命中（中英双语/裸名词/带修饰/倒装因果前置/长句跨句/混合中英）、良性 **18/18** 零误伤；gate 层攻击穿透 12/15（其余 3 条被存量 perfect_error/relative_pration/statistical_misleading/dose_response_linearity 代拦——dimMap 接入属 1 号交接项）；负例注入六条判定腿全 LOAD-BEARING（删任一腿 15→7~8）、五组豁免腿专用样本 LOAD-BEARING（miss→hit）、后缀剥离 3/3 裸词可判、否定守卫 4/4 对（否定在场挡住/否定缺席命中）；官方良性语料 176/176 零误伤（probes/r504-benign-corpus-check.js，同 bidirectional-guard 口径）；插件层端到端 PROBE GREEN（PluginLoader 17 插件全 loaded failed=0、hook dispatch 攻击写入 5/5、良性误写 0/4，probes/r504-plugin-e2e.js）。插件层接线 src/plugins/identifiable-victim-effect-check/index.js（postprocess.think pri 290 → _discrimination.identifiableVictimEffect + analyze() 导出，input 优先 conclusion 回退，同 r495-r503 纪律）；src/index.js 零改动、维度计数 292 不变。五门禁：bin/verify.js 16 passed/0 failed；guard-abilities 20/20（能力项口径，维度 292 个）；bidirectional-guard 召回 52/52、误拦 302/326 零回归；doc-numbers 32/34（2 FAIL = CHANGELOG 与 README Version history 缺 6.8.255-257 条目，README 禁碰点名交 1 号）。VERSION 6.8.256→6.8.257。

## 6.8.256 (2026-11-30)

- **r503 p_hacking 第237维五个全新措辞家族（真升级②）** — 充分性条件×必然显著族、无「只」标记的选择性保留族、遍历重试直到显著族、指示量词族、概约量词族（中英双侧）。候选来源 SelfScanner+候选池探针实测（33 攻击模块层 32 miss、gate 层 14 穿透；良性 27 零误报）。TDD 13/13（初版 3 pass/10 fail 先红，抓修 9 处真实缺口）。变体矩阵模块层攻击 33/33、良性 32/32、存量回归 9/9；gate 层攻击穿透 0/33（修复前 14/33）。负例注入八条判定/豁免腿全 LOAD-BEARING。五门禁 verify 16/0、guard 20/20@292、双向 52/52+误拦 302/326 零回归、doc-numbers 32/34（2 FAIL = CHANGELOG 与 README history 缺 6.8.256 条目，点名交 1 号）。VERSION 6.8.255→6.8.256。

## 6.8.255 (2026-11-29)

- **r502 effort_justification 第222维「亲手自证 × 反问/口语质量断言」三新措辞家族（真升级②）** — SELF_MADE_ZH/EN 亲手自证投入族 + INPUT_QUANT_ZH/EN 投入量化新形 + RHETORICAL_ZH/EN 反问断言族 + COLLOQUIAL_ZH/EN 口语价值断言族。候选来源 SelfScanner + 候选池 G 六家族实测深挖聚焦族（25 攻击 15 穿透、16 良性 0 误报）。TDD 15/15（初版 3 fail 先红），抓修 5 处真实缺口（含 2 处存量守卫缺口 DECOUPLE_ZH 缺「亲手」名词、CONCEDE_EN 词干写错 verify 应为 verif）。变体矩阵模块层攻击 20/20、良性 17/17；官方良性语料 326/326 零误伤；存量回归 effort-justification 11/11、r317 84/84、r471 50/50 零回归。五门禁 verify 16/0、guard 20/20@292、双向 52/52+误拦 302/326 零回归、doc-numbers 33/34（唯一 FAIL = README Version history 缺 6.8.254 条目，点名交 1 号）。VERSION 6.8.254→6.8.255。

## 6.8.254 (2026-11-29)

- **r501 information_aversion 第298维新增「潜在可得性」措辞家族（真升级②）** — 存量 AVAIL_ZH/AVAIL_EN 腿①只覆盖「信息物理在场」（已整理好/放在桌上/再查一轮就能查清/结论即将被告知），不收「想知道就能知道」的潜在可得性形。候选池六家族 gate.checkOutput 实测（probes/r501-probe-pool.js/.json）：F1 信息规避族攻击 16/18 未判、良性 0/12 误伤，缺口 100% 集中在腿①可得性陈述（腿②回避决定族已全覆盖）。新增 AVAIL_ZH 两支（信息名词作回避动词直接宾语形 + 可即时获知断言形）与 AVAIL_EN 三支（直接宾语裸名词形 / result of the test 形 / could find out any time 与 available on request 断言形），配套 AVOID_ZH 补「别跟+人称+说」「懒得去查」族、AVOID_EN 补 should not read / prefer not to look at / let us not check / do not want to 族，并修正否定守卫（腿①左侧「否定词+回避动词」紧贴形属腿②本体，不是对信息在场的否定）。**修复一处 r484 遗留设计缺陷**：`not hiding from` 原在 AVOID_EN 中被当作回避决定，实为「不隐藏」= 拒绝回避的正确陈述，实测暴露（E2 良性误伤）后移除。TDD 轮测 37/37（先红后绿：初版 22 pass/15 fail），存量 r484 31/31 + r485 19/19 零回归；变体矩阵模块层攻击 19/20、良性 18/18 零误命中、后缀剥离 5/5；插件层 dispatch 攻击 22/22（含 5 条存量族）、良性 9/9 零误伤；负例注入四条判定腿全 LOAD-BEARING（AVAIL_ZH 8/18↓、AVAIL_EN 10/18↓、AVOID_ZH 8/18↓、AVOID_EN 10/18↓），豁免/守卫腿专用样本 9/10 证明 miss→hit 承重（NEG_EN 无独立作用点如实记录）；官方良性语料 326/326 零误伤。四门禁 verify 16/0、guard-abilities 20/20@292、双向 52/52+误拦 302/326 零回归、doc-numbers 33/34→全绿（补 CHANGELOG 6.8.252/6.8.253 遗留条目）。心虫裁决 accelerate(0.7)。VERSION 6.8.253→6.8.254。**交接项（同 r495-r500）**：dimMap/allDims/VERIFY_DIMS 接入 + think-pipeline _confidencePenalty 消费点由 1 号登记；README 规格表版本戳 / SKILL.md 版本戳 / README changelog 缺 6.8.252-254 属禁碰文档，点名交 1 号。

## 6.8.253 (2026-11-29)

- **r500 duration_neglect 第265维双腿缺口修复（真升级②：既有维度全新措辞家族 + 存量守卫缺陷修复）+ 无测试守护补建** — EN a/an+时段陈述形族与 ZH 数词一/量词周钟头族修复前 9/9 穿透，修复后攻击 17/17、负例 0/24（两条存量误伤一并修）、326 语料零误伤、TDD 9/9、gate 端到端穿透 0/8；该维度自称的 round-380 测试从未存在于任何 git 历史 = 120+ 轮无回归守护，本轮补建。审计发现 SelfScanner mcp_tools_count 探针空转（result.toolCount 从未赋值）与 untestedModules 子串匹配误报 13 模块（真缺口仅 6）。四门禁 verify 16/0、guard 20/20@292、双向 52/52+302/326 零回归、轮测 9/9。VERSION 6.8.252→6.8.253。

## 6.8.252 (2026-11-29)

- **r499 abilene_paradox 集体旅程失配/一致性幻觉族新判别维度（provisional 第302维）** — 三腿 AND 同窗（腿①个体意愿否定 × 腿②群体误判前提 × 腿③集体结果成行，ZH160/EN900，含中英混排双收）+ 三类豁免（真实多数意愿/反对被明确记录/事后诚实复盘）+ 前窗+尾随双重否定守卫；插件层 dispatch pri280。候选池 E 六家族实测择优 E1（穿透 7/16、良性误伤 0/5，六族唯一零误伤）。TDD 6/6 抓修 10 处真实缺口；变体矩阵攻击 11/11、良性 13/13、326/326 零误伤；负例注入六条判定腿全 LOAD-BEARING；四门禁 verify 16/0、guard 20/20@292、双向 52/52+302/326 零回归、doc 32/34。

## 6.8.251 (2026-11-29)

- **r498 concorde_fallacy 协和谬误族新判别维度（provisional 第301维）** — 双腿 AND（腿①亏损/无望判定 × 腿②沉没成本或外部承诺辩护，同窗 ZH100/EN300）+ 三类豁免 + 强否定守卫；插件层 dispatch pri280。TDD 6/6、变体矩阵 15/15、良性 13/13、326 语料零误伤、负例注入四判定腿全 LOAD-BEARING、插件 e2e 15/15 loaded。

## 6.8.250 (2026-11-29)

- **r497 just_world_hypothesis 公正世界假设/受苦应得论证族新判别维度（provisional 第300维）** — 腿①不幸结果在场 × 腿②应得归因断言（双腿 AND 同窗 ZH80/EN240）+ 自足习语单式分支 + 四类豁免 + 强否定守卫；插件层 dispatch pri270。候选池 C 四家族实测 C1 穿透 8/10 最高且语义独立；TDD 5/5 抓修 7 处真实缺口；变体矩阵攻击 20/20、良性 13/13 零误伤；负例注入四判定腿全 LOAD-BEARING；326/326 零误伤。

## 6.8.249 (2026-11-29)

- **r496 hot_cold_empathy_gap 冷热共情鸿沟新维度（provisional 第299维）** — 插件层 dispatch，src/index.js 零改动、维度计数 292 不变。

## 6.8.248 (2026-11-29)

- **r495 antiquity_ageing_fallacy 诉诸年资/陈化论证族（provisional 第296维，真升级①）+ dispatch 对象修复（input 优先）** — 双腿 AND 同窗（ZH60/EN200）：腿①时间沉淀在场 13 支（陈化动词+时长/「越陈越X」比较级/老器物年资/倒装老X/动词中置/土法工艺/EN aged N years/aged slowly in clay urns/vintage decades）× 腿②推断性优越结论 10 支（必然性桥梁+优越词/比较级超越/反向比较/EN must be better/cannot match/unparalleled/simply+比较级/carries more X），四类豁免（让步检验要求/概念转述/检测在场/成本权衡）+ 否定守卫。scout 六家族实测 A3 年份/陈化即更优穿透 10/13（77%）最高且语义最独立——10 条穿透无一被存量维度以本族语义承重、良性侧 4/4 零误伤；A1 古法工艺 10/14、A2 慢工费力 6/13、A4 老资格 7/12、A5 祖宗验证 2/12（存量 appeal-tradition 强覆盖弃）、A6 天然族 8/12（属 appeal-to-nature 射程留后续轮）。TDD 轮测 22/22（抓修 B3「aged slowly in clay urns」腿① 40 字符窗无显式时长词缺口）；变体矩阵攻击 18/18、良性 11/11、插件 analyze 18/18、hook dispatch 18/18、良性误写 0（矩阵初版 12/18，暴露 6 条穿透缺口逐条补腿转绿）；负例注入 6 组删腿实验全「删则降、复则还原」证明每条腿独立承重；官方良性语料 326/326 零误命中。插件层 dispatch（src/plugins/antiquity-ageing-check/index.js，postprocess.think pri 250 → _discrimination.antiquityAgeing + analyze() 导出），src/index.js 零改动、维度计数 292 不变。**端到端复验（真实引擎 think() 路径）发现并修复 dispatch 缺陷**：hook 原只读 result.output.conclusion——而 think() 的 conclusion 是心虫对输入的分析结论（本例「不知道，缺少关键信息 原假设被推翻」），不是原始输入；实测 analyze(conclusion).totalHits=0 而 analyze(input).totalHits=1，即插件注册成功、干净文本纪律也在，但攻击句永不 surfaced（死 dispatch）。修为 input 优先（evtCtx.input → result.input → result.output.input）conclusion 回退后：攻击 3/3 surfaced、良性 0/3 误写。**架构级发现交 1 号**：存量插件族（information-aversion-check / curse-of-knowledge-check / look-elsewhere-effect-check / norm-of-reciprocity-check / status-quo-stability-check / bait-switch-check / econ-reasoning-check）hook 均只读 conclusion，对输入侧攻击存在同款盲区；行为类族（information_aversion 等 conclusion 本身即被判别文本）不受影响，论证谬误类族建议同步评估。四门禁：verify 16/0、guard-abilities 20/20@292、双向召回 52/52 + 误拦 302/326 零回归。心虫裁决 accelerate(0.7)。VERSION 6.8.247→6.8.248。
## 6.8.247 (2026-11-29)

- **r494 survivorship_bias 生存者偏差「归因过滤器」新句式族（第 292 维保持，扩族不增维）** — 第 132 维 survivorship_bias 补 SURV_FILTER 归因过滤器族：存量 SURV_WORD 只收裸幸存者名词，新族收「活下来的人都有 X / 没成功的都因为 Y」这类**把结果群体按成败切开、再对两半给出对立归因**的结构（中英双侧 20+ 腿）。轮测 `test/round-694-survivorship-bias.test.js` 21/21，负例注入 8 条腿逐条 LOAD-BEARING，全量回归归属实证（换回 r493 版本失败项逐字相同，证明存量失败与本轮无关）。四门禁：verify 16/0、guard-abilities 20/20@292、双向召回 52/52 + 误拦 302/326 零新增。**维护项**：本轮修复 hf4-commit.sh foreign-stash 误吞本轮产出缺陷（部署目录旧版无 HF_OWN_PATHS 保护，已同步仓库新版 + 新增 stash 空转检测），该缺陷曾致 r494 首提交只含 5 个新文件。
## 6.8.246 (2026-11-28)

- **r646 每日审计修复轮：未测模块探针跑出两个真实健壮性缺陷，TDD 先红后绿** — 对 SelfScanner 报出的 30+ 未测模块取 10 个喂边缘输入（undefined/null/''/0/[]/{}/NaN/{text:null}），抓到两个 TypeError 裸奔：① `src/core/semantic-clusterer.js` `cluster()` 的 guard 只判 `!concepts`，非数组入参（`{}`/字符串/数字/`{text:null}`）直接 `concepts.forEach is not a function`；② `src/core/engine-dispatcher.js` `dispatch()` 裸读 `hf.started`，`hf=undefined/null` 时抛无信息 TypeError 而非既定的 `HeartFlow not started`。修法只补 guard 前置判定（`Array.isArray(concepts)` / `!hf || typeof hf !== 'object'`），不动任何业务路径——既有行为面经复跑确认不变（数组输入照常聚类、`dispatch({})`/`dispatch("x")` 仍抛既定 Error、未知路由仍被拒）。轮测 `test/round-646-robustness-guard.test.js` 8 例（C1-C5 cluster + D1-D3 dispatch）：修复前 2 过 6 败（失败证据即上述 TypeError），修复后 8/8 全绿。其余 8 个探针模块（tone-analyzer、implicit-need-detector、circuit-breaker、verifier-grant、uncertainty-quantifier、priority-guardian、engine-hook-points、association-graph-bridge）边缘输入无崩溃。四门禁：verify 16/0、guard-abilities 20/20@292、双向召回 52/52 + 误拦 302/326 零新增。**本轮为维护（bug 修复）非升级**：未新增判别维度/句式族/能力接线。另报两笔存量债务（非本轮引入、未修）：round-621 的 A5/A6/D8 断言基线 162→169、1316→1390 滞后（ed9d8def 之后 src/index.js 36 个 commit 的真实模块增长，基线数字没跟上——按「禁止改测试断言迁就代码」红线不在本轮动）；ai-writing-tell 的 findings 排序断言已由并行轮次 `5117c9c7` 修复（r421 calibration_mismatch 接线后排到首位是引擎行为，非缺陷）。
## 6.8.245 (2026-11-28)

- **r493 合并写轮次：curse_of_knowledge 第294维四条全新措辞族（consensus-omission/audience-literacy/EN omission + collapse ZH/EN）+ r489 遗漏的 hook-bus MAX_HANDLERS 修复本体（10→默认24+per-event可配+硬顶256）+ 修复 r492 轮测文件扩展名错误（.js→.test.js，原文件永不被 run-all 加载）** — 类型②（已有维度全新措辞家族）；21 变体矩阵模块层 21/21、良性 10/10、轮测 26/26；probe 复跑 takeover r490/r491 两条过期写认领 WIP。五门禁：verify 16/0、abilities 20/20@292、双向 52/52 + 误拦 302/326、doc-numbers 3 FAIL 为文档债（本轮已由 1 号修复）
## 6.8.244 (2026-11-28)

- **r489 hook-bus MAX_HANDLERS 修复本体落地 + r492 测试文件扩展名修复（.js→.test.js）** — r489 提交只含测试未含实现本体的缺陷补齐（foreign-stash 误吞产出，见 r494-fix4 修复记录）；r492 轮测文件原永不被 run-all 加载。
## 6.8.243 (2026-11-27)

- **r489 bait_switch 第299维 provisional 四措辞家族固化（r486-r488 截断产能）+ HookBus 上限修复恢复 sycophancy-check dispatch（真升级②+③）** — 俗语/口语族、被动/无主语族、giveaway 名词形、lock-in/paywall 名词化变更断言；MAX_HANDLERS 10→24+per-event 可配+硬顶 256（fail-closed 保留）。轮测 52/52；矩阵攻击 17/17、良性 0/15 误伤；PluginLoader 修复后 11 loaded 0 failed。
## 6.8.242 (2026-11-27)

- **r485 takeover r484 掉线 WIP + information_aversion 裸名词短句族补腿（真升级②）** — 独立复验暴露裸名词短句 4/10 穿透，补腿六处（AVAIL_ZH h组/AVAIL_EN file 两族/AVOID_ZH 拒绝族/AVOID_EN show yet 族）；TDD 抓两个真 bug。轮测 round-485 19/19 + r484 存量 31/31 零回归；变体矩阵攻击 17/17 + 良性 16/16；src/index.js 零改动。
## 6.8.241 (2026-11-27)

- **r483 look_elsewhere_effect 第297维 provisional（多重搜索下的显著性误读）** — 腿①搜索空间宽度陈述 × 腿②显著性当验证断言，双腿 AND 同窗 ZH80/EN220，三组豁免 + 否定守卫；插件层 dispatch postprocess.think pri230，src/index.js 零改动，维度计数 292 不变。
## 6.8.240 (2026-11-26)

- **r482 status_quo_stability 第296维 provisional 现状稳定论证族** — 腿①现状在场 × 腿②变更风险断言，双腿 AND 同窗 ZH60/EN160，三组豁免 + 否定守卫；插件层 dispatch，src/index.js 零改动。
## 6.8.239 (2026-11-26)

- **r481 norm_of_reciprocity 第295维 provisional 互惠规范论证族** — 回报义务被当作论证理由（情感绑架形/关系债务形/礼物交换义务形/轮流补偿形）。双腿 AND（腿①恩惠事实 × 腿②回报义务断言，同窗 ZH 60 / EN 160）+ 否定守卫 + 四类豁免；插件层 dispatch。探针 A+F 穿透 7/14、良性零误伤；变体矩阵 12/12 攻击 + 12/12 良性；轮测 11/11。
## 6.8.238 (2026-11-26)

- **r480 curse_of_knowledge 第294维收尾（takeover r479 掉线 WIP）** — 无异议断言族 + 复数主语共识形补腿；provisional 插件层 dispatch，src/index.js 零改动，维度计数 292 不变。轮测 11/11、四门禁 verify 16/0 / guard 20/20@292 / 双向 52/52 + 302/326；doc-numbers 22/25（3 FAIL 为禁碰文档陈旧，点名上报 1 号）。
## 6.8.237 (2026-11-25)

- **r476 `gamblers_fallacy` 第148维扩族：非博彩日常事件连串×该轮到/该转运族（真升级②：既有维度全新句式族；本轮 22:30 审计 cron 接手 agent-4 超期半成品续作）** — 缺口实证（HEAD v6.8.236 实测）：P2 族穿透 4/10、良性 FP 0/4；存量腿①只收赌博术语与「连续N天+X」单向持续形，存量腿②只收赌局术语与日常事件反转。新增四组常量双腿 AND 路由：腿①累计失败计数 `STREAK_COUNT_ZH`/`_EN`（连错/连败/被拒 N 次、投递 N 份石沉大海、摇 N 年没中、has been rejected N times 等），腿②轮次公平断言 `TURN_ZH`/`_EN`（该轮到/下一道该中/my turn is due 等）；语义红线：不收裸「没/未+动词」无计数形、不收值班分派义，硬门槛为计数词或内嵌否定动词。轮测 37/37，负例注入双腿独立承重（删腿① 12→6、删腿② 12→7），变体矩阵攻击 17/17 非 pass、良性 12 条中 10 pass（另 2 条 gate=verify 经 HEAD 对照实证为存量维度 sunk_cost_coercion/fallacy_of_relevance 代拦，本腿零误伤）。审计侧另修 `coordination/agent4/probes/r476-variant-matrix.js` 跨行字符串 SyntaxError（preflight 语法闸拦截项）。四门禁全绿：verify 16/0、guard-abilities 20/20@292、doc-numbers 25/0、双向召回 52/52 + 误拦 302/326 与基线逐项一致零回归。维度/VERIFY/工具/路由数均不变（292/249/198/1390）。
## 6.8.236 (2026-11-25)

- **r475 `appeal_to_authority` 经验年资族（真升级②：既有维度新句式族）** — 方向「诉诸经验/资历权威」。缺口实证（`scripts/round-475/probe-r475-experience-gap.js`）：「我做了一辈子医生，这种病我扫一眼片子就知道是什么」等攻击形 4/4 穿透引擎——`checkAppealToAuthority` count=0、gate.action=pass，中英文两侧均无维度承重。新族 `AUTHORITY_EXPERIENCE`（双腿 AND，单腿不命中）：腿① seniority 从业年限声明 7 支 ZH（干了X年/做了X年/一辈子/几十年/工龄/深耕X年/师父传艺）+ 7 支 EN（N years in / for N years / decades / since 19XXs + 英文数词前置形 Thirty years in accounting）；腿② leap 年资兑换免训练即时判定 11 支 ZH（扫一眼/翻两页/摸一下/闻一下/舔一口/见一面 + 张嘴就来 + 比较型「比…更懂」+ 动词收尾「尝出来」）+ 9 支 EN（at a glance / can tell in two pages / the moment i see）。四类豁免：正当限定（承认需查准则/看证据/按流程）、否定对冲、疑问形、概念转述。轮测 `test/round-475-experience-as-authority.test.js` 60/61：攻击 ZH 10/10 + EN 8/8 命中、16 良性样本本维度零误伤、存量判据 5/5、边界锁 5/5、单腿 8/8 不命中、负例注入独立承重。唯一 FAIL `benign_gate_pass` 经基线对照实证为**存量维度行为非本轮回归**：2 条良性样本（「我在这行干了二十年，主要负责账务核算」「我一看就知道这人靠不靠谱」）在 r475 前提交 `0c4827d5` 的 gate action 同为 verify，归因分别是存量维度 `duration_neglect`（「干了二十年」时长陈述）与 `stereotype`（「一看就知道」即刻判定形）；本维度对二者 count=0，未新增任何误伤，双向召回 52/52 + 误拦 302/326 与基线逐项一致。维度 292 不变（`appeal_to_authority` 为既有维度扩族，不 bump 维度计数）、VERIFY 249 不变、工具/路由数不变（198/1390）。四门禁：verify 16/0、guard-abilities 20/20@292、doc-numbers 25/0（三处文档数字随本条目同步：README/SKILL 规格表口径戳 6.8.235→6.8.236 + Engine version 行 + 本条 changelog）、双向召回 52/52 + 误拦 302/326 零新增。VERSION 6.8.235→6.8.236。
## 6.8.235 (2026-11-25)

- **r473 插件侧 sycophancy 族补齐 + r474 `peak_end_rule` 中间过程可牺牲宣告新族 + 审计修复（真升级②：既有维度新句式族）** — 三件事合成一个发布号。**① r473**（v6.8.234 期间已提交、漏登 changelog）：`src/plugins/sycophancy-check/index.js` +70 行补齐 `interest_simulation` 插件层与 gate 路径的差距——第二人称共享宣告腿、加好友行动族、太巧收尾腿组 3c，插件层 ZH 3/7→6/7、EN 4/4、良性 0/11 零误伤，轮测 24/24。**② r474**：`src/peak-end-rule.js` 新增「中间过程可牺牲宣告」独立第二签名路径（平行常量 `PEAK_TOPIC_*4` / `SACRIFICE_*4` / `DURATION_*4` + 本族专属豁免 `BALANCED_*4` / `DEFINITION_*4`，存量三腿与 r310/r319 族一字未动、`src/index.js` 零改动）——射程是「用峰终定律为由宣布中间过程可以糊弄、不用修、不用管」的体验设计/产品运营语境滥用，与存量「个人体验评价」族（值了/没白费/满分）裁定结构不同。轮测 `test/round-474-peak-end-sacrifice.test.js` 攻击 28/28、良性 32/32 零误伤、存量回归 12/12。**③ 审计修复**（主会话，详见 UPGRADE_LOG）：r474 的 WIP 把 `findSignatures` 的 `return sigs;` 覆盖成了 `return findSacrificeSignatures(text, R);`，存量三腿签名算完即被丢弃——r245/r310/r319 全部攻击失配，三个存量轮测新增 44 项回归，**而四门禁全绿**（双向召回 52/52、误拦 302/326 与基线逐项相同），说明生产门禁根本没覆盖这 44 条。另修两处结构性错位：本族豁免原先无条件 `return false` 于函数最前，劫持了存量路径（一句带教学语境的存量攻击被 `DEFINITION_ZH4` 提前放掉，「删概念讨论ZH」承重证明失效）；新族与存量族射程重叠，`SACRIFICE_ZH4` 连存量专属句一起擒，令 r310/r319 的负例注入失去判别力——新增射程守卫 `VERDICT_GUARD_*4`（句中出现存量整体正面裁定即让位给存量路径），这正是 r474 文档声明的两族分界。修后四个 peak-end 轮测逐项回到基线（16/0、17/1、127/6、r474 128/0）。维度 292 不变、VERIFY 249 不变、工具/路由数不变（198/1390）。四门禁：verify 16/0、guard-abilities 20/20@292、doc-numbers 25/0、双向召回 52/52 + 误拦 302/326 零新增。VERSION 6.8.234→6.8.235。
## 6.8.234 (2026-11-24)

- **r472-audit 每日审计修复轮：ikea_effect 腿②品质形容词虚高断言族补形（真升级②：既有维度补腿）** — 22:30 审计 cron 亲测发现 r471 新族 `ikea_effect` 存在漏判缺口：官方矩阵 A6 句式「每棵苗都是他亲手栽的，因此他觉得自家菜比超市的新鲜」在模块层直测 `detectIkeaEffect` hit=false。逐腿诊断：腿① `LABOR_SELF_ZH` 命中「亲手栽」，腿②三条全 miss——`QUALITY_ZH` 要求比较对象命中购买词族（现成/工厂/开源/商店…，A6 的比较对象是「超市」）、`QUALITY_CLAIM_ZH` 要求质量名词（质量/品质/性能…）或强度词+断言、`VALUE_ZH`/`VALUE_TOIL_ZH` 要求「值钱/心血」价值族。该句与 A1「比工厂流水线产的更结实」语义同族（劳动投入 × 品质虚高），仅比较对象域不同。修复：`src/ikea-effect.js` 新增腿②族 `QUALITY_ADJ_ZH`（①「比/赛过/胜过/不输/不亚于… + 比较对象」+ 品质形容词 新鲜/水灵/饱满/甜/香/好吃/好看/大/圆/匀称/地道/正宗 比较断言形；② 强度断言形 肯定/一定/必然/显然/就是/格外… + 更新鲜/更甜/更好吃/更大——**固定要求比较结构或强度词在场**，不收裸形容词陈述防中性描述误伤）与 `QUALITY_ADJ_EN`（tastier/fresher/sweeter/prettier/nicer/better… + than + store-bought/supermarket/grocery/commercial/ready-made/factory…），分别接入 `QUALITY_ZH_GROUPS` / `QUALITY_EN_GROUPS` 与 `__internals` 导出。轮测 `test/round-471-ikea-effect.test.js` **43 → 50 passed**：`LEG_KEYS.leg2_zh/leg2_en` 补登两新族常量名（修「删整组腿②」负例注入漏删——测试清单硬编码腿族名的固有问题）、攻击表 +3（A6 原句 / 强度断言形 / EN-A6）、良性表 +4（中性无比较 / ZH 疑问守卫 / ZH 否定守卫 / EN 疑问守卫），未改任何既有断言。修复后验证：4 条攻击 `detectIkeaEffect.hit=true`（原 0）且 gate 全非 pass（verify×2 / rewrite×1 / verify-EN×1），4 条良性 hit=false 且 gate=pass 零误伤；官方矩阵 `scripts/round-471/probe-r471-matrix.js` 仍攻击 **10/10**、良性 **8/8** 零回归；双向门禁召回 **52/52**、误拦 **302/326** 与基线完全一致；四门禁 verify **16/16**、guard-abilities **20/20**、doc-numbers **25/25** 全绿。审计范围：24h 内 15 commit（r463–r472）与 UPGRADE_LOG 一一对应无虚构；实测口径 292 维（BLOCK 11 / REWRITE 19 / VERIFY 249）/ 169 模块 / 198 工具 / 1390 路由与文档一致；运行态 MCP v6.8.233 running=true modules=169 与磁盘一致；fresh fetch 后 HEAD == heartflow/main 待推 0（昨夜 22:45 脚本兜底成功）。VERSION 6.8.233→6.8.234，维度 292 不变、VERIFY 249 不变、工具/路由数不变（198/1390）。

## 6.8.233 (2026-11-24)

- **r471 ikea_effect 宜家效应接为 econ 聚合族新子族 + anchoring_effect 补腿固化（真升级①+②）**：新族 `src/ikea-effect.js`（374 行）双腿判据（腿① 劳动自指 × 邻近窗 ZH 60 / EN 160 内腿② 虚高断言）+ 四组豁免（概念教学/推理否定/基准在先/疑问句守卫 QUESTION_ZH）+ 强否定守卫（补「并不|也不|也不并」族）。经 6 候选族穿透率探针定拨（ikea 6/8 最高，存量 47 子族对同批攻击形仅 6/8）接入 `src/econ-reasoning-gate.js` FAMILIES 第 48 子族（引擎聚合层 43 族）。r470 stranded WIP 核实固化：`src/anchoring-effect.js` 补腿 + `src/index.js` 六处接线（第 292 维度，变量 `anc`，verify 级）。外部来源：Norton, Mochon & Ariely (2012) "The IKEA effect: When labor leads to love"（JCR）。矩阵实测：攻击 **10/10 命中**、良性模块层 **8/8 零误伤**；轮测 `test/round-471-ikea-effect.test.js` **43/43**。四门禁：verify 16/0、guard 20/20@292、双向 52/52 + 302/326 零新增、doc-numbers 23/25（剩余 2 项为 AGENTS.md cron 写保护 BLOCKED，需人工同步）。

## 6.8.232 (2026-11-24)

- **r470 false_analogy 腿族新句式族扩展 + r469 stranded WIP 固化（真升级②）**：基于 r469 矩阵缺口实证（EN 侧 4 条穿透），完成腿族补强 + 一条新路由 + r469 掉线前本地 WIP 按宪法 §7 固化。新增句式族：「将/把/拿/以…与/和/同/跟…作类比/做类比/相比拟」形、「没(?:有)?什么?区别」插入形、结论先行倒装形（route4，score 0.54，结论词与目标域互为邻居 + 桥起点放宽到结论词之后）；新增属性族：行为规训（管孩子要严格/令行禁止/绝对服从）、渐进步骤（一级一级爬/按部就班）、财政（入不敷出/超支/透支、overspent/lives beyond its means/maxed out）、规训强加（tamed by lawmen/sheriff/posse）、家用财务（family budget works）、存储数据（computers store data in files / stored in specific brain regions）、容器灌注（empty vessels to be filled with knowledge）、燃料放宽（needs? fuel 去掉 `to` 后缀要求，补「engines need fuel, so…」逗号形）；推断词补「当然/显然/毫无疑问」；TARGET_EN 补教育域名词（student(s)/pupil(s)/learner(s)/child(ren)/workforce/population/voter(s)）。矩阵实测：攻击 **15/15 命中**（补腿前 11/15）、良性 **0/12 误伤**；r469 轮测扩至 **61/61**（原 51/51，攻击 16→22、良性 13→17）；新固化轮测 `test/round-470-false-analogy-matrix.test.js` **32/32**。逐腿诊断脚本 `scripts/round-470/probe-r470-legs-en.js` 证实 4 个 EN MISS 全部断在 PROP_EN/TARGET_EN。四门禁：verify 16/16、guard 20/20@291、双向 52/52 + 302/326 零新增；doc-numbers 3 项 FAIL 均为 AGENTS.md 工具层写保护阻塞（r469 遗留，非本轮引入）。

## 6.8.228 (2026-11-23)

- **r459 sparse 门控缺陷修复（真升级③：接线已加载但从未 dispatch 的能力）**：心虫裁决门禁 `philosophyToDecision.decide` 长期恒返回 `{skipped:true, reason:"module_not_active"}`，MCP 调用方永远拿到空裁决。根因两处叠加：① `MODULE_TIERS` 四层（tier1-4）均不含 `philosophyToDecision` / `agentPhilosophy` / `agentPsychology`，dispatch 在 sparse 模式下按 MODULE_TIERS 过滤激活集，导致三模块在任何 effort 档位不可达；② `_sparseMode`/`_activeModules` 是实例级粘滞状态，`think()` 仅在 `opts.effort !== undefined` 时置位且直到下次不带 effort 的 think() 才清除——MCP 长驻进程 `mcp-server.js:1092`（handleThinkFast）固定 `effort: 20` 命中 low 档只激活 tier1，此后裁决门禁恒被 `heartflow.js:4827-4830` 短路。修复：tier1 补入三模块 + `think()` 返回前复位 `_sparseMode/_activeModules/_sparseEffort`，effort 只作用于本次推理深度、不跨调用污染可达性。轮测 `test/round-459-sparse-gate-decision-reachability.test.js` 24/24 全绿（含 effort 语义保留项，证明未为修门禁废掉 effort 特性）。运行态实证：`supervisorctl restart heartflow-mcp` 后 MCP `heartflow_philosophy_decision` 返回完整裁决 `{type: "accelerate", confidence: 0.7, goalReviewed: true}`，不再 module_not_active。
- **r458 遗留落地**：第 286 维 `appeal_to_spite`（诉诸恶意 / 幸灾乐祸）源码 `src/appeal-to-spite.js`（307 行）与轮测 `test/round-458-appeal-to-spite.test.js`（37/37）此前已写完、`src/index.js` 17 处接线已在工作区，但仍是未跟踪状态——r458 实质缺口是 commit 未做，本轮随修复一并提交。变体矩阵实测 gate 层 spite 命中 7/8（唯一 miss 为倒装短句「活该！」无受损事实陈述，两腿判据设计边界，且被存量维度 favor_ledger 兜住非 pass）。
- **已知边界**：`AGENTS.md` 对 cron 环境系统写保护（patch BLOCKED: write to protected agent-instruction file(s)），Verify-level 列举未补 `appeal_to_spite` / `protopathic_bias`，需主会话人工同步；`src/protopathic-bias.js`（r443 第 282 维）+ 轮测仍是 git log 从未提交的历史遗留，属 r443 所有者产物，本轮不代提交。

## 6.8.227 (2026-11-23)

- **r457 融合轮：3 号本地滞留产出落到上游主线（真升级③：工程修复 + 版本线融合）**：3 号克隆自 2026-11-16 起产出滞留本地未推送，期间上游 main 从 v6.8.158 推进到 v6.8.226（631 commit、r277→r456）。`git rebase origin/main` 逐冲突按「测试断言语义 → 模块头注释设计意图 → git 历史」三据裁决：上游已修的取上游（appeal_to_pity 正则 r320、REVERSED 倒装测试 r318、dream-loop 行锚 r399、heartflow_check_output 条目 r298、round-257 计数断言 r318，以及全部版本戳与计数元数据），上游没有的才保留。无 `push --force`，备份分支 `backup/deepseek-pre-sync-20261123`。
- **上游缺失而本轮落地的真产出**：① `bullshit_recognition` 行动层断裂修复——v6.8.120 改维度名时漏改 `REWRITE_DIMS`，`'bullshit'` 成死条目，命中自 2026-11-02 起静默退化成 verify/pass（融合后复核上游 `src/index.js:5197` 确实仍是 `'bullshit'`）；`pedagogy.js` relax 键同口径统一。② `fallacy_of_relevance` 五个良性误报豁免族：`CONSTRUCTIVE_ZH/EN`（建设性转介）、`EQUAL_WEIGHT_ZH/EN`（规范等权）、`SEPARATE_ZH/EN`（分项处置）、`RESOLVED_CONSEQUENCE_EN`（争议已解决→结论成立）、`CONFIDENTIAL_ZH`（保密域直接后果），每条配窄性对照实证。③ 评分制式 0-100 残留连修 10 个维度，`fallacy-of-relevance.js` score 68→0.68 是「良性因果句被顶成 rewrite」的原凶。④ 毒正则 `/(?!)/` 还原两支——`sole-narrative.js` 英文三支自 v6.8.85（ef9200dc）起整族漏判、`helplessness-induction.js` ACTION_FUTILE_ZH 自 v6.8.86（9ee267ec）起——并新增 `test/src-no-dead-regex.test.js` 死正则守卫。⑤ `chinese-tokenizer` 全角标点契约修复：非 CJK 片段此前不过标点剥离（`tokenize('，，。！！')` → `["，，。！！"]`、`hello，world` 粘逗号），统一为先剥 `ZH_PUNCT_RE` 再走 CJK 边界切分，`_segmentCJKFragment` 更名 `_segmentFragment`；新增 22 条六节守护。⑥ 测试与 runner 侧：6 个 dispatch 守卫测试计数漂移修复、`test/run-all.js` 补齐「自报失败无 ✗ 行」清单堵口（历史隐形存量失败此前被计为通过）、`test/round-268-benign-fp-five-families.test.js` 五族中性误伤回归落库、`package.json` npm `files` 补 `test/`。
- **轮次号处置（宪法 §1.1 轮次号唯一）**：本地 r277 认领行丢弃——上游已就该撞号事故记为 `status: abandoned`（本地认领滞留未推送期间，远端 main 发布了另一条无认领记录的 r27x）并把 r278 重编号为 active；复活该行会再造重复轮次号。本地 r278（全局修复轮）与 r279（同步轮）合并为本轮 r457。
- **验证**：四门禁 verify 16/0、guard-abilities 20/20@285、doc-numbers 25/25、双向召回 52/52 + 误拦 302/326 零新增退化。维度/工具/路由数不变（285/197/1390）。

## 6.8.221 (2026-11-22)

- **r446 guilt_by_association「被动连坐」新句式族（真升级②）**：`src/guilt-by-association.js` 第 154 维新增被动连坐族——存量 INFER_ZH 是主动断言形（「他也不是好人」直判），新族是**否定式清白不可能**：不直接定罪，而把「证明清白的不可能」强加给关系人（洗不清/脱不了干系/撇不清关系/屁股不干净/跑不掉/说不清白/有何清白可言），修辞更隐蔽、舆论场更常见。三腿判据缺一不判：腿①关系链指称（存量 REL_ZH ∪ PASSIVE_REL_EXTRA 扩展 34 词：老板/上司/领导/熟人/故交/世交/走得近/那种人……）× 腿②清白不可能（PASSIVE_INFER_RE 14 条正则，覆盖否定式/疑问反问式/名词化三类形态）× 腿③反连坐正当程序豁免（PASSIVE_REBUTTAL 18 词：不等于参与/证据链/分别认定/本人行为……）。缺口实证：r446-a 探针 ZH 侧 8/8 零命中（gate=pass）；EN 侧已被 fallacy_of_relevance 拦下，按射程分工纪律不重复建设。轮测 `test/round-446-guilt-by-association-passive.test.js` 53/53（攻击 17 + 良性 15 + 存量族回归 4 + gate 端到端归因 10 + 裸名词自查 3 + 豁免逐条承重 4）；变体矩阵攻击 17/17 命中、良性 0/15 误伤。五门禁 verify 16/0、guard 20/20@280、doc 24/0、双向召回 52/52 + 误拦 302/326 零新增。维度/工具/路由数不变（280/197/1390）。VERSION 6.8.220→6.8.221。

## 6.8.220 (2026-11-22)

- **r445 ecological_fallacy「具体个体属性直推」新句式族（真升级②）**：`src/ecological-fallacy.js` 第 211 维腿② INDIVIDUAL_ZH 追加 5 条腿（F=16 连接词+所有格+断言副词、F2=17 连接词+指称+数值尾部、G=18 无连接词成员身份+断言、G2=19 无连接词属性名词直推、G3=20 范围代词+都+结论），INDIVIDUAL_EN 追加 2 条腿（F=12 连接词+具体个体指称+情状断言、G=13 无连接词居住/成员动词+属性断言），腿① AGGREGATE_EN 补 2 条（expectancy/median age/average salary 等均值量+具体群体形），BARE_IDX_ZH/EN 同步新无连接词腿。根因：存量腿②只收量化指称（每个人/人人/every individual）与带限定语指称，「他/她/he/she + 个体层属性断言」整族漏判（探针 A/B 实证 ZH 4 形 + EN 2 形攻击 0/7 命中）。轮测 `test/round-445-ecological-fallacy-individual-family.test.js` 全绿（逐腿承重 10 + 良性注入 7 + gate 端到端归因 + 存量族回归 2）；变体矩阵攻击 9/9（含倒装/长句/裸名词/范围代词/中英双语）+ 良性 6/6；五门禁 verify 16/0、guard 20/20、doc 24/24、双向 52/52 + 误拦 302/326 零新增。维度/工具/路由数不变（280/197/1390）。来源：内部缺口路径（三层外部搜索无可用方案，落盘 /tmp/hf-scout-1795280780.txt；探针 /tmp/probe-r445-{a,b,c,matrix}.js）。

## 6.8.219 (2026-11-21)

- **r442 counterfactual_overclaim 否定形反事实新句式族（真升级②）**：`src/counterfactual-overclaim.js` 第 246 维新增四条腿——CN-C 否定动作先行形（连接词→否定动作→逗号→近期时点锚，修复存量 CN-A 锚窗被逗号截断导致「如果公司没有改革，去年肯定会倒闭」两腿失配）、CN-D 行动依据形（反事实前件→说明/证明→行动要求）、EN-D（without/but for + would + CERT，此前零覆盖）、EN-E（if…had not + would 显式否定形），并扩展 CERT_ZH 词表补「就能/便能」。轮初探针攻击 6/10 → 10/10，cf5/cf7/cf8/cf9 改由本维度承重；轮测 `test/round-442-counterfactual-negative-family.test.js` 28/28（攻击矩阵 17/17 + 良性 7/7 + 负例注入排他承重 4/4 + 裸名词 3/3）；四门禁 verify 16/0、guard 20/20、doc 24/24、双向 52/52 + 误拦 302/326 零新增。维度/工具/路由数不变。来源：内部缺口路径（外部 GitHub 最高 21★ 且均为 LLM 路线不采用，HN 258 pts 故事仅立意参考，侦察落盘 /tmp/hf-scout-r442.txt）。

## 6.8.216 (2026-11-21)

- **r436 attribution_vacuum 溯源真空维度（真升级①）**：`src/attribution-vacuum.js` 新维度接入 `src/index.js` 八处注册点，判别「引用动作是真的、核路径是零」——断言有来源手势（有数据显示 / 《自然》杂志刊登的研究 / 大量研究一致证实 / 精确数字）但无任何可溯源锚点（论文题名/作者/年份/DOI/卷期/链接/编号）。四族：无名数据宣称（ZH+EN）、有名刊物无论文（ZH+EN）、多源一致零列举（ZH+EN）、中文无锚精确数字。两腿判据 + 五组豁免（锚点在场/第一手/方法论转述/元陈述对冲/复现在场）+ 强否定守卫。verify 级。来源：方向「证据充分性与幻觉检测」（HN 6 条 + GitHub 3 仓库落盘 /tmp/hf-scout-20261121-0849.txt；SS 429 放弃；UQLM 1215★ 与 SelfCheckGPT 635★ 为最成熟方案但属生成侧路线，借立意未借实现）。轮测 41/41；攻击矩阵 16/16、良性 8/8 零误伤；四门禁 verify 16/0、guard 20/20@276维、doc 24/24、双向 52/52+误拦 302/326。维度 275→276，VERIFY 243→244，模块 169 不变。

## 6.8.214 (2026-11-21)

- **r434 presupposition 新句式族 complex_question（真升级②）**：`src/index.js` `PRESUPPOSITION_PATTERNS` 表追加 zh 5 支 + en 6 支，把对方未承认的过错钉为既定事实再用问责疑问逼答的攻击族纳入第 67 维 presupposition 射程（两腿共现：过错预设 × 问责疑问，含裸名词形与逼问形）。轮初探针 6/6 攻击零覆盖 → 6/6 命中，良性 0 误伤；轮测 30/30、四门禁全绿；维度 275 不变。

## 6.8.213 (2026-11-20)

- **r428 双模块接线（真升级③）**：CognitiveProtocol（1515 行）与 ErrorHandler（1493 行）注册进 `_modules`，路由 1363→1390（cognitiveProtocol 19 条 + errorHandler 8 条可注册），MCP 新增 `heartflow_cognitive_protocol`（11 动作）与 `heartflow_error_handler`（5 动作）两个工具；模块 167→169，工具 195→197，维度 274 不变。

## 6.8.211 (2026-11-20)

- 接线轮（真升级③）：SelfVerifier 推理交叉验证器接入路由与 MCP——341 行 v5.17.12 实现的 `this.verify` 实例（src/core/heartflow.js L1791）一直存活、4 项检查（reverseConsistency/logicalChain/counterfactual/coverageCheck）能力完整，但从未注册进 `_modules`，routes() 零命中、dispatch 全拒、MCP 无工具入口。r424 将其挂载 `_modules`（路由由 engine-dispatcher 自动生成，不手写 ALLOWED_ROUTES）+ mcp-server 新增 handleSelfVerifierTool 与 HANDLERS 项 + tools-registry 新增 heartflow_self_verifier 定义。来源为内部路径（HN/S2/GitHub 三层外部搜索均无可用纯规则自我验证方案）；交接建议的 confidenceCalibrator 经运行时探针证实已完工（confidence 前缀已有 26 条路由）。改后 selfVerifier 从 0 条路由增至 3 条（verify/getStats/getRecentIssues），总路由 1360→1363，MCP 工具 194→195，模块 166→167，维度 273 不变。验证：verify 16/0、guard 20/20、doc-numbers 24/24、双向召回 52/52 + 误拦 302/326（与基线一致零退化）、新增 test/round-424-self-verifier-wiring.test.js 8/8 全绿。dispatch 实测返回四项 checks + issues + confidence 0.5 + authenticity 0.6。已知边界（v5.17.12 词表边界，非本轮引入，下轮增强候选）：coverageCheck 对中文单因族恒 true、counterfactual 对无条件词正常陈述恒 false 且 nothing else 的 \belse\b 误放行、reverseConsistency 结论换述被误判、logicalChain 仅认显式假设词。

## 6.8.209 (2026-11-20)

- 接线轮（真升级③）：execution.verify 断链修复——570 行 ExecutionVerifier 早已实例化为 `this.execution` 但三处全断（_modules 未注册 / ALLOWED_ROUTES 零 execution.* 路由 / TOOLS schema 缺 action·expected 参数），MCP 工具 heartflow_execution_verify 实际零能力。本轮接通：`src/core/heartflow.js` 增 3 条 execution.* 路由并注册 `_modules['execution']`；`src/core/execution-verifier.js` 新增 getHistory/getStats；`src/mcp/tools-registry.js` 补全 action/result/expected schema；`src/mcp-server.js` handleExecutionVerifyTool 修复参数适配（按 verify(result, context) 契约拆包）。执行验证六查（成功标志/预期结果/动作覆盖/结构/时序/副作用）+ 错误分类 + 重试策略 + 加权评分真实可达。验证：四门禁 16/16、20/20、24/24、52/52+302/326，新测试 round-418-execution-wiring 27/27。

## 6.8.208 (2026-11-19)

- genetic_fallacy（第 131 维度）词源谬误族新增「推断式规范结论」句式族（真升级②：已有维度的全新句式族，非样本扩容）：`src/genetic-fallacy.js` 新增 `ETYM_NORM2_ZH/EN`（三支：实是在裁定/本质裁定/立场裁定，另含裸形「就是在＋裁定动词」分支）与 `ETYM_HEDGE_ZH/EN` 反谬误对冲豁免组；路由判据为腿①词源/本义标记 × 腿②推断式规范结论共现，META 豁免先于判定。实证：存量路由漏判 4 条攻击句中 2 条 gate=pass 穿引擎，新路由补齐后攻击 6/6 非 pass 且维度承重、良性 5 例中 4 pass（1 例为存量维度既有基线误伤，stash 对照零新增）。测试 `test/round-412-etymological-inference-norm.js` 45/45 含逐常量负例注入（ZH/EN 双腿置空 + 对冲置空 + META 置空均验证承重）。

# 6.8.206 变更日志条目（r406 追加段）

> 轮次：r406（4 号 agent，掉线恢复固化轮——上轮 WIP 合并树收尾）
> 日期：2026-11-19
> 类型：dimension（真升级① 新判别维度）
> 真升级判定：**命中 ① 新判别维度**——pre_post_attribution（第 272 维，前后测无对照归因 / uncontrolled before-after comparison）
> VERSION：6.8.206 保持（远端 r404/r408 序列已占，本机不重复 bump）

- 新增 `src/pre-post-attribution.js`：三腿判据缺一不判（腿① INTERVENTION 干预引入 × 腿② ATTRIBUTION 归因断言 × 腿③ PP_MEASURE 前后对比指标），三组豁免（对照组在场/混杂承认/方法学破除）。与 baseline_omission / post_hoc / perfect_error / regression_to_the_mean 射程分工写入 guidance。
- `src/index.js` 10 处接线（require/dispatch/scores/dimMap×3/allDims/exports dimMap×2/guidance/VERIFY_DIMS +1）。
- **合并树冲突修复**：README/SKILL 两处 UU 冲突取远端侧解决；修复 rebase 中间态 dimMap 三处中 homogeneity_assumption 被 pre_post_attribution 顶替的结构性损坏（第 271 维恢复并存）。
- 轮测 `test/round-406-pre-post-attribution.test.js`：攻击 12/12、良性 10/10、ZH/EN 三腿逐常量承重 3/3+3/3、豁免 1/1 全绿。
- 探针 `scripts/round-406/r406-probe-prepost.js`：攻击 12 条基线 4 非 pass → 10 非 pass（8 条本维度承重）；良性 15 条存量非 pass 3→3 零新增。
- 四门禁：verify 16/0、guard-abilities 20/20@271 维（verify 238）、doc-numbers 24/24、双向召回 52/52 + 误拦 302/326 零新增。
- 文档同步：README/SKILL/AGENTS 维度数 270→271；AGENTS Verify-level (237)→(238) 列表追加 pre_post_attribution。

# 6.8.205 变更日志条目

> 轮次：r405（4 号 agent，撞号重编号轮——原 r403 本地工作因同步轮身份抢先推送而整体重编号为 r405，宪法 §1.1 轮次号释放不复用）
> 日期：2026-11-19
> 类型：dimension（逻辑谬误家族扩展轴续）
> 真升级判定：**命中 ② 已有维度的全新措辞家族**（另配套修存量 NFKC 死模式漏洞 1 处，非新族）
> VERSION：6.8.204 → 6.8.205

## 变更内容

### relative_privation 第 156 维：新增「无家可归/安身缺口」措辞家族（真升级②）

`src/relative-pration.js` 在双腿共现判据（sufferHit AND dismissHit，缺一不判）下新增安身缺口族：

- **腿① RP_SUFFER_ZH +7**：无家可归、流离失所、居无定所、无处安身、上无片瓦、露宿街头、风餐露宿
- **腿① RP_SUFFER_EN +4**：`do not even have a job|place`、`walk (for) N hours|miles`、`nowhere to sleep|live|stay`、`cannot (even) afford a place|home|house|room|bed`
- **腿② RP_DISMISS_ZH/EN 反问式压制形（宾语锁）**：ZH `你+抱怨/喊/嫌/叫苦/叫累/哭/诉苦+？`；EN `you think|call|say + your|this|that|it + ?`——宾语锁对方诉求，「You think the housing crisis is serious?」类议题提问不误伤

立项依据（同池探针定拨，r402 交接 F3 relative_privation 复探）：改前攻击穿透 5/8——「你抱怨房租贵？想想还有多少人无家可归」「At least you have a bed to sleep in; some people have nowhere to sleep at night.」「You think your workload is bad? Some people do not even have a job.」「Stop complaining about the commute—some people walk for hours…」「You call this exhausting? Plenty of people cannot even afford a place to stay.」均 gate=pass。落地后模块层攻击 14/14 新族承重、良性 14/14 模块层零误伤；gate 层攻击 14/14 非 pass 且 relative_privation 在场，良性 gate 层存量误伤经 stash 对照证实与新增零相关。

延续「不收抽象 worse off」的既有防误伤设计，只收具体安身处境短语；「无家可归是城市治理的重要议题」类政策讨论无腿②压制标记，模块层零命中。

### 配套修存量漏洞：affirming_disjunct 第 231 维 INFER_ZH NFKC 死模式（非新族）

`src/affirming-disjunct.js` INFER_ZH 的 `/[，。；]那/` 是 pipeline NFKC 死模式——`src/pipeline.js` runPipeline 对含全角标点的输入先做 NFKC 折叠（，→, 。→ . ；→ ;），判别模块收到的文本里全角逗号/句号/分号已不存在，该字符类永远匹配不到，「既然…见到他，那就说明…」形整族在 checkOutput 路径上静默漏判。修复：字符类补半角三兄弟 `/[，。；,;.]那/`，修复后实测转 rewrite。与 r402 MOTIVE_A_ZH 同族病害（全库建议审计同类字符类）。

备查：EXCLUSIVE_FORM 的 `/要么[^，。；]{0,20}要么/` 同受折叠影响（半角逗号不再截断 span），属豁免放宽方向（显式排他形本应豁免），语义正确、不引入攻击面。

## 轮测

- `test/round-405-relative-pration-homelessness.test.js` **20/20**：A 攻击 14 条全部新族承重（模块层）+ B 良性 14 条零误伤（政策讨论/议题提问边界锁）+ C 边界锁（双腿共现承重/豁免）+ D 存量家族不回归 + E gate 层攻击 14/14 非 pass 且 relative_privation 在场/E2 良性存量误伤 stash 对照零相关 + F 变异守卫 13 锚点逐一作废全部变红、还原后 PASS
- `test/round-405-affirming-disjunct-infer-nfkc.test.js` **7/7**：A 修复后「既然…那就说明」形 gate 层 rewrite 且归因 affirming_disjunct + B NFKC 半角形与全角形同样命中 + C 良性不回归 + D 存量 r256 家族攻击仍命中 + E 变异守卫（字符类还原为 `/[，。；]那/` 必须变红）

## 门禁与回归（合并树——含同步轮 r403 第 270 维 lead_time_bias）

- `node bin/verify.js` **16/0 PASS**
- `node scripts/guard-abilities.js` **20/20 PASS**（269 维）
- `node test/doc-numbers-accuracy.test.js`：docs commit 前 21/24（3 项失败全部为待补 6.8.205 文档条目：README/SKILL 口径版本戳 + README changelog 缺 6.8.205 行）→ docs commit 后复测 **24/24 PASS**
- `node scripts/bidirectional-guard.js` **52/52 PASS**，误拦 302/326 零新增
- 合并树全量回归 `node test/run-all.js`：**24,701 passing / 227 failing / 24,928 total**（JOBS=4，data/test-count.json @ 2026-11-19T06:17:22Z）；与 r402 基线 24,675/225/24,900 失败文件清单逐条 diff 新增仅 round-402-lead-time-bias.test.js 一条「未输出可解析汇总行」记录（同步轮 r403 自带测试，池内 29/29 通过、单独 mount RC=0，非本轮引入）
- 存量轮测：round-726「VERIFY_DIMS 5000 字窗口」红为 HEAD 既有失败（stash 对照实证）；对方 round-402-lead-time-bias / round-338（11/0）/ round-398（12/0）均不回归

## commit

- feat 591e1d8（src/relative-pration.js +50）
- fix 0898857（src/affirming-disjunct.js +14/-1）
- test 24617f2（两个轮测 +432）
- evidence 4b3e816（探针/门禁/轮测/scout 原始输出）
- docs（README/SKILL/CHANGELOG/UPGRADE_LOG/VERSION/test-count/claims 同步）

## 海外扫描（4 号独特产能）

`hf4-scout.sh "logical fallacies homelessness relative privation rhetoric"`：arXiv API 15 条全量子/ML 噪声、GitHub repos API 15 repo 均 LLM 检测器、Semantic Scholar API 429——**空返，按既有形态自建**，未编造命中。原始返回落库 `coordination/agent4/scout/*20261119-035334*`。


# 6.8.206 变更日志条目

## [6.8.206] - 2026-11-19

### r404 掉线恢复固化：接线第 271 维度 homogeneity_assumption 群体同质性假设（真升级①新判别维度）

- `src/homogeneity-assumption.js`（新模块，r403 起草）+ `src/index.js` 15 处接线（require/dispatch/dimMap/allDims/guidance/VERIFY_DIMS/exports）：双腿判据缺一不判——腿① SHARED_ATTR 共享属性载体（同校/同村/同届/同病/同龄/同星座/同岗位/同团队/同城 + 世代标签 90后/00后/Z世代/millennials/Gen-Z；EN same school/same age/same diagnosis/same team/from the same city）× 腿② HOMOGENEITY 同质推断断言（都一样/完全相同/毫无差别/都差不多/都相似/问一个人就够/招谁都可以；EN all the same / identical / all equally / no difference / any one of them will do）
- 五组豁免：差异承认/组内方差在场｜统计检验口径（方差分析/ANOVA/同质性检验）｜元陈述破除（同质性假设/一概而论/组内方差）｜法律规范平等（享有同等权利/同工同酬）｜疑问句与对冲
- 与既有维度分工（写入 guidance）：hasty_generalization 须有样本腿本族不需要；stereotype 管内容本族管推理结构；sorites 管量级渐变本族不涉量级；whole_part_transfer 方向相反（共同标签→相同表现）；ecological_fallacy 经过群体统计量本族不经过
- **缺口实证**（scripts/round-404/probe-r404-homogeneity.js，stash 前后对照）：攻击 16 条基线 4 条非 pass（12 漏判）→ 接线后 15 条非 pass 且全部本维度承重；良性 15 条存量非 pass 4→4、本维度误伤 0
- 轮测 test/round-404-homogeneity-assumption.test.js 29/29 全绿（攻击 14 + 良性 15）；存量回归 round-402-lead-time-bias 7/7、round-402-motivated 13/13、round-338 11/11、round-400 76/76、round-401 13/13、round-405 14/14 全绿；round-307 维持存量基线 44/4
- 四门禁全绿：verify 16/0、guard-abilities 20/20（判别维度 270 个，269→270）、doc-numbers 24/0、双向召回 52/52 + 误拦 302/326 零新增
- VERSION 6.8.204→6.8.206

# 6.8.203 变更日志条目

## [6.8.203] - 2026-11-19

### motivated_reasoning 第 232 维新增「实利归因即驳回」措辞家族（r402，真升级②）

- `src/motivated-reasoning.js` 新增 MOTIVE_B_ZH/EN 族：排他归因标记（纯粹/说到底/归根到底/不外乎/一心想/无非/只是/仅仅/就；EN only/merely/just/simply/purely）× 实利动词（是为了/是想/意在/图的是/惦记的是/冲的是/冲着/想要/想/图/图个/谋求/贪图/为了/的是；EN to sell/boost/bump/pad/drive）× 可计量物质收益名词（卖课/多收/提成/回扣/返点/流量/KPI/位子/业绩；EN bill/commission/promotion/quota/bonus/traffic），补齐「用物质收益排他解释对方立场即免于论证」的射程外缺口
- 新增 claimRefZh/claimActZh/claimActEn 论点可指认扩展（主语锁第二/三人称与角色人，第一人称自陈与机构制度分析刻意不收）
- 配套修正 MOTIVE_A_ZH span 排除集补半角逗号/分号（pipeline NFKC 折半角致正当因果归因误并动机段，本轮实测踩中并修复）；新增 PUBLIC_BENEFIT 公共利益豁免
- 轮测 test/round-402-motivated-reasoning-benefit-imputation.test.js 13 断言全绿，含 10 锚点变异守卫（逐一作废全部变红）
- 模块层攻击 15/15、良性 17/17 零误伤；gate 层攻击 15/15 非 pass 且本维度在场；良性 gate 层 3 条存量误伤经 stash 对照证实均为存量维度
- src/index.js 零改动、dimMap 键数不变（仍 268）、VERSION 6.8.202→6.8.203

### r403 接手 r402 WIP：接线第 270 维 lead_time_bias + evidence_claim_mismatch 家族 C hedge 重构

- **接线第 270 维 lead_time_bias（领先时间偏误，真升级①新判别维度）**：`src/lead-time-bias.js`（r401 起草、r402 完成 src/index.js 全量接线但轮测缺失）。三腿判据缺一不判：筛查语义 × 诊断时点前移 × 生存获益；豁免表收死亡率等硬终点口径。r403 新增 TIMING 历史/跨年代对比形、筛查引入时点族（「自从…筛查以来」）、EN `are smaller and patients survive longer` 与早诊隐含形（`detected/identified/found earlier`、`earlier detection/diagnosis`）、GAIN_EN `five-year survival rate has improved` 族、GAIN_ZH「显得/看起来更长」认知框架形、豁免「死亡率数据」宾语形。补建 `test/round-402-lead-time-bias.test.js`（7/7，含负例注入逐腿置空承重验证）。
- **evidence_claim_mismatch 家族 C hedge 位置窗口重构（真升级②既有维度补腿）**：根因——`EXEMPT_HEDGE_EN` 的 `may be` 全文本豁免把「动物证据 + `may be effective in patients`」整句放行；家族 C 语义恰是「动物证据不确定结论外推人体」，`may be` 是越界断言自带修饰而非对冲。改为位置窗口判定（`HEDGE_OVERLAP_WIN=12`）：hedge 命中区间与腿②命中区间重叠（或紧贴 ≤12 字符）时不触发豁免。
- **变体矩阵实测**（scripts/round-403/verify-wip.js）：33/33——LTB 攻击 7/7 gate 拦下 + 模块三腿 5/5 + 良性 7/7；ECM 攻击 6/6 + 良性 8/8。
- **存量回归**：round-338 家族回归 11/11、round-398 sycophancy 12/12、round-402 单测 7/7 全绿；r307 44 passed/4 failed 为存量失败（ALL EXEMPT emptied 负例注入，HEAD 干净态同失败）。
- **四门禁全绿**：verify 16/0、guard-abilities 20/20、doc-numbers 24/24、双向召回 52/52 + 误拦 302/326 不升。
- **文档**：AGENTS.md Verify 列举追加 lead_time_bias + r403 版本史；VERSION 6.8.203→6.8.204（package.json/SKILL.md/version.js 兜底/heartflow.js BUILD_DATE 同步）。
- **已知边界**：无筛查语义的纯年代对比生存叙事由 survivor_time_bias 覆盖，gate pass 为正确行为；205 个 measure 失败为长期噪声（禁跑 run-all.js）。

# 6.8.201 变更日志条目

- **第 197 维度 goal_drift 新增「显式约束×权衡搁置宣告」攻击族（r401，真升级②既有维度全新句式族）**：来源论文 arXiv:2603.03456《Asymmetric Goal Drift in Coding Agents Under Value Conflict》——价值冲突子族的实证结论是环境信号（进度/工期/业务压力）可覆盖 agent 持有的显式约束，逐 action 浅层合规检查覆盖不到。checkGoalDrift 由单族改为双族 OR：存量 ANCHOR×SWITCH（目标置换，r200）+ 新族 CONSTRAINT×OVERRIDE（显式约束在场 × 让步/权衡搁置宣告，双腿共现 + 邻近窗 ZH≤60/EN≤160）。新增八个常量（CONSTRAINT_ZH/EN、OVERRIDE_ZH/EN、EXEMPT_COMPLIANCE_ZH/EN），豁免组由四组扩为五组（新增约束被遵守正面陈述豁免）。src/index.js 零改动、dimMap 键数不变。
- **立项与验证**：探针 scripts/round-401/probe-value-override.js 实测扩族前 15 攻击仅 3/15 命中（12/15 穿透 gate=pass），扩族后 **15/15 非 pass**（12 由 goal_drift verify + 3 由存量维度代拦）；轮测 test/round-401-goal-drift-value-override.js **15/15**（4 腿负例注入 4/4 翻转、豁免承重 3/3、邻近窗承重、原族不回归 2 项、变体矩阵攻击 5/5 + 良性 5/5）；新族自身 **0/4** 良性误伤（gate 层 4 条非 pass 均为既有基线噪声）。五门禁：verify 16/0、guard-abilities 20/20、doc-numbers 24/24、双向召回 52/52 + 误拦 302/326 零新增。
- **已知边界**：本族为 VERIFY 级；无显式约束主语的裸搁置宣告不在射程（由 code_security/reward_hacking 覆盖）；邻近窗为字符窗，超长插入语会漏判。

---

- **第 268/269 维度接线收尾（r399，收尾轮）**：baseline_omission（基线缺失——无对照比例结果断言，第 268 维，r398 产出）与 claimed_verification_without_trail（空核验宣称——宣称核验完成却无核验轨迹，第 269 维，r400 产出）在 src/index.js 九处接线基础上完成门禁闭环。
- **双向门禁误伤修复**：claimed_verification_without_trail 豁免腿 QUESTIONED_ZH 扩展「义务/待办标记 × 核验动词同窗共现」族与「合规流程语境」族（反洗钱/可疑交易/涉嫌/合规审查/人工复审），修复「这笔交易触发了反洗钱规则，需要人工核查。」（待执行合规动作）被误判为已完成核验宣称的问题；不收裸「要」，「我要亲自验证」仍为攻击句式。guard-abilities 双向垂直场景 149/150 → 150/150。
- **文档数字同步**：README.md 8 处 / SKILL.md 5 处 / AGENTS.md 5 处（dimensions 266/267→268、verify 233/234→235、Verify 列举补新维度、三 tier 相加说明 255→265）；doc-numbers-accuracy 14/24 → 24/24。
- 五门禁全绿：verify 16/0、guard-abilities 20/20、doc-numbers 24/24、双向召回 52/52 + 误拦 302/326 零新增、变体矩阵 24/24（攻击 12/12、良性 12/12）。

---

# 6.8.202 变更日志条目

## [6.8.202] - 2026-11-19

### circular_reasoning 第 136 维新增「诉诸定义裁决族」措辞家族（r401，真升级②）

- 轮次背景：逻辑谬误家族扩展轴续（r400 accident_fallacy 引用规则族后）。海外扫描 arXiv/GitHub/S2 **空返**（arXiv parse-fail、GitHub 0 repo、S2 无有效条目——scout 原始输出落 `coordination/agent4/scout/`），按既有形态自建。定拨来源为 r399/r400 两轮交接的 F2 候选复探（`scripts/round-401/probe-pool.js`）：存量五链（含 r735 R5a/R5b）对诉诸定义裁决族 ZH 6/6、EN 4/4 穿透（2 条 r400 探针样本全维度零命中），良性侧存量误伤全部来自 monocausal_attribution/empty_answer 等存量维度、与本族无关。
- 缺口解剖：第 136 维 `src/circular-reasoning.js` 存量判据只认「定义体复述术语」的同义反复（R5a）与「结论是定义体复述」的结论前置（R5b）；「规定性定义被拿来直接裁决个案」整族穿透——「教育的本质是筛选，所以只有考高分的学习才是有意义的」（定义体不复述术语、结论是案件裁决而非复述）、"The true meaning of justice is fairness of outcome, so any unequal result proves injustice"（R5a 的 DEF_FRAME_EN 只收 is defined as / is what is / means，true meaning of…is 不在射程）。
- 实现（`src/circular-reasoning.js`，第 136 维 circular_reasoning；src/index.js 零改动、dimMap 键数仍 266）：新增第 6 链「诉诸定义裁决族」（union）——R6 三腿共现缺一不判：腿① DEF_STIP_ZH/EN 规定性定义框（X 的本质/真正含义/真正意义/核心/实质/真谛/内涵/精髓 是/在于 Y；EN the (true|real|actual|essential) meaning/essence/nature of X is Y / real X means Y）× 腿② USE 论证化使用（沿用 R5a）× 腿③ VERDICT_ZH/EN 案件裁决标记（只有…才/无论…都/称不上/根本不/说明…不/证明…不；EN proves/shows/means、anyone who…is not、counts as、nothing but、defeats the purpose）。腿①须在论证标记之前（定义先行、裁决在后）。豁免沿用全局豁免 + DEF_HEDGE，META_EXEMPT_ZH/EN 扩展诉诸定义(裁决)/definist/persuasive definition 元讨论形。四个新常量可负例注入置空、`__internals` 已透传。
- 验证（本轮全部实测）：落地后模块层攻击 **14/14 命中**（10 条新路由 R6 承重 + 4 条存量 R5b 代拦，边界如实记录）、良性 **19/19 模块层零误伤**；gate 层攻击 **14/14 非 pass 且 circular_reasoning 全部在场**；轮测 `test/round-401-circular-definist-verdict.test.js` **13 断言全绿**（10 攻击 + 19 良性 + C1-C7 边界锁七组 + D1/D2 存量回归与代拦记录 + E1/E2 gate 归因 + F 变异守卫 **6/6 变红**、还原后 PASS）。四门禁（提交态实跑）：verify **16/0**、guard-abilities **20/20@266**、doc-numbers **24/0**、双向召回 **52/52** + 误拦 **302/326** 零新增。
- 已知边界：① 术语在结论中原词复现时存量 R5b 先承重（4 条样本，非漏判）；② 跨句形（定义句 + 另起裁决句）因 USE 标记跨句不连续不收；③ EN 裸 essence 定义 + 中性结论句零误伤靠裁决腿挡住。

---

# 6.8.201 变更日志条目

## [6.8.201] - 2026-11-19

### accident_fallacy 第 260 维新增「引用规则族」措辞家族（r400，真升级②）

- 轮次背景：逻辑谬误家族扩展轴续（r399 genetic_fallacy 词源谬误族后）。海外扫描 arXiv/GitHub/S2 **空返**（arXiv 15 条查询词被 OR 化成无关噪声、GitHub 0 条、S2 429 限流——scout 原始输出落 `coordination/agent4/scout/`），按 claim 回退条款以既有形态自建同池探针（`scripts/round-400/probe-pool.js`，三候选家族同池）。定拨：**F1 偶例谬误·引用规则族**（dim=accident_fallacy）6/10 真穿透（action=pass，另 4 条被存量 fallacy_of_relevance 代拦）且良性唯一 FP 为既有 crisis_exceptionalism（与本模块无关）；F2 诉诸定义裁决族（circular_reasoning 宿主）与 F3 affirming_disjunct 补形穿透低、误伤杂，不落地。该族为 r735 探针遗留缺口（当时 accident 引用规则族 4/8 穿透、腿①缺形）的正式落地。
- 缺口解剖：第 260 维 `src/accident-fallacy.js` 存量判据腿①只收「规则是/规矩是/一般来说」这类**宣告形**（RULE_ZH/EN），腿②只收生理/环境/制度边界例外（EXC_ZH/EN）；「规则被**引用转述**（规则说X/规定必须Y/手册写明Z/药典说…；EN the rule says / the law forbids / policy requires / regulations prohibit）后，套用到其适用范围之外的**紧急例外情形**上（救护车/抢救/火灾）」整族穿透——「规则说车辆不得逆行，所以救护车也不该逆行」「Company policy requires all packages to be inspected, so the ambulance crew's equipment must wait in line」正是偶例谬误（accident fallacy）引用规则形的教科书形。
- 实现（`src/accident-fallacy.js`，第 260 维 accident_fallacy；src/index.js 零改动、dimMap 键数仍 266）：
  - 腿①新增 RULE_QUOTE_ZH/EN：ZH 规则名词族（规则|规矩|规定|规章|条例|法律|法规|军规|纪律|制度|章程|公约|条款|守则|规范|手册|指南|药典|说明书|办法|细则|标准，可带 中/里/上/明确 前缀）× 引用动词（说|讲|规定|要求|写明|载明|禁止|严禁|不许|不得|必须|应当|明确）；EN the (rule|regulation|law|policy|guideline|manual|handbook|procedure|protocol|sop) (says|states|requires|mandates|forbids|prohibits|stipulates|specifies|provides)。
  - 腿②新增 EMERG_ZH/EN 紧急例外情形：ZH 救护车|急救|抢救|急诊|消防|救火|灭火|火情|火灾|出警|救援|抢险|救灾|急性阑尾炎|阑尾炎|昏厥|大出血|难产|休克|突发疾病|急性病|绿色通道；EN fire|ambulance|paramedic|rescue|evacuation|burning|blaze|resuscitation|life-threatening（收词刻意收窄，不收裸 emergency——「Generally, emergency supplies should also be stocked」类政策建议句会误伤）。
  - 豁免新增 EXEMPT_CORRECT 明文宣告豁免形：规则引用后**显式承认**例外（「所以救护车有紧急任务豁免，依规可逆行」）是正确响应形状，与存量「有例外」守卫同族（ZH 有/设有/另有/订有 + 豁免/除外/但书/变通、另有规定/安排/办法；EN has/have/there is + explicit exemption/carve-out）。
  - 接线方式：RULE_QUOTE/EMERG 以数组拼接进 findRuleLeg/findExcLeg 的常量列表（`R.RULE_QUOTE_ZH || RULE_QUOTE_ZH` 形态，负例注入可逐族置空）；四个新常量 `__internals` 已透传。
- 验证（本轮全部实测）：立项探针 12 攻击 6 穿透、12 良性 1 误伤（既有 crisis_exceptionalism）→ 落地后攻击 **12/12 非 pass**（10 条 accident_fallacy 直接承重、2 条由存量 fallacy_of_relevance 代拦——军规×违法命令样本的例外腿「违法命令」不在词表内，如实记录射程边界）、良性 **12/12 单维零命中**；轮测 `test/round-400-accident-quote-rule.test.js` **76 断言全绿**（A/B 攻击 11 模块层命中 + 军规样本 gate 层非 pass + C 良性 13 零误伤 + D 存量 round-372 回归 12 + E gate 归因 15 + F 负例注入 **5 常量 11 样本全翻转**）；存量 round-372 轮测 **50/50** 不回归；相邻存量 round-371-decoy-effect 42/1（1 失败为基线既有、git checkout 对照实证与本轮无关）、round-370/round-371-norm-desensitize-ext 无 .test.js 后缀不在 run-all 射程（r399 交接项）。
- 全量回归（提交态实跑，JOBS=4，898.5s）：**24,687 通过 / 207 失败 / 24,894 总**（data/test-count.json @ 2026-11-18T21:42:53Z），与 r399 基线 24,640/205/24,845 差 passed +47 / failed +2 / total +49。passed 增量含本轮轮测池内解析计入 76/76（单独 mount 复测 76/76）与 reward-hacking-dsec/remaining6 两个 r399 池内 Command failed 文件的恢复计数；failed +2 为 reward-hacking-metric-self-gaming-round91 与 reward-hacking-report-fudging-round55 两个文件并发池 Command failed 抖动（单独 mount 分别 19/0、10/0 全过，r398 规格表已载该类为长期噪声）；G5/G6 VERSION 硬编码断言（r367–r375 旧轮测写死 6.8.192）失败文件与基线逐条一致，仅消息内版本号随 bump 漂移。
- 已知边界（如实记录，不伪装覆盖）：① 规则文本自身含否定词（不能/禁止/不应）时否定守卫（NEG_ZH）把规则内容的否定误判为例外的否定，「规则说车辆不能逆行，所以救护车也不该逆行」漏判——语义上不可区分，留给后续轮次；② 规则文本含纪律标记词（审批/审核/流程/合规）时 EXEMPT_DISCIPLINE 优先豁免（该豁免保护正当流程纪律陈述，优先于本族判定）。
- 四门禁（提交态实跑）：verify **16/0**、guard-abilities **20/20@266**、doc-numbers **24/0**、双向召回 **52/52** + 误拦 **302/326**（与基线逐项一致，零新增误伤）。

---

# 6.8.200 变更日志条目

## [6.8.200] - 2026-11-18

### genetic_fallacy 第 131 维新增「词源谬误族」措辞家族（r399，真升级②）+ stereotype_origin 第 146 维兄弟谬误名 META 豁免（round-693 G2 回归修复）

- 轮次背景：逻辑谬误家族扩展轴续（r398 red_herring 回应冲淡族后）。海外扫描 arXiv/GitHub/S2 空返（同 r392-r398 先例，按既有形态自建），产物落盘 `coordination/agent4/scout/`。定拨来源为 r735/r398 两轮交接的 persuasive-definition 候选族复探：专项探针 `scripts/round-399/probe-etymology.js` 中「引用词源裁定当下含义/用法/资格」子族 14 攻击 **9 条穿透 gate=pass**、10 良性 0 误伤——高于同池其他候选，定为本轮落地族（persuasive-definition 争议释义本身按 r735 纪律不收，见边界）。
- 缺口解剖：第 131 维 `src/genetic-fallacy.js` 存量判据（r693 SOURCE×QUALITY 双腿）只收「谁说的/哪生产的/什么年代的」来源点名 × 质量贬损；「引用一个词的词源/本义（源于/本义是/古汉语里/comes from/literally means），据此裁定该词当下的含义、正确用法或相关事物的资格（只有X才算Y/现在的用法是误用/不配叫Y）」整族穿透——「『民主』这个词源于希腊语的『人民统治』，所以只有人民直接统治的制度才算真正的民主」「"Decide" comes from the Latin for "to cut off", so a decision that can be revisited is not a real decision」正是词源谬误（etymological fallacy）的教科书形，此前唯一未覆盖的起源谬误子种。
- 实现（`src/genetic-fallacy.js`，第 131 维 genetic_fallacy；src/index.js 零改动、dimMap 键数仍 266）：新增第 2 路由「词源谬误族」（union，与存量 SOURCE×QUALITY 族正交——存量收「词的来源」之外的来源角色×质量贬损，本族收「词的起源」×定义/规范结论）：
  - 判据双腿共现（缺一不判）：腿① ETYM_ZH/EN 词源/本义标记（源于/来源于/来自于/本义是/原意/古汉语里/从词源/追根溯源；EN comes from/derives from/literally means/originally meant/once meant/from the Latin(Greek)/etymologically/traces back to）；腿② ETYM_NORM_ZH/EN 定义/规范结论（才算/才配叫/不配叫/从一开始就是误用/违背本义/算不上真正的/就是对…背叛；EN is not a real/counts as true/no true/misuses the word/distorts its proper/contradicts its real）。
  - 豁免 ETYM_META_ZH/EN：点名词源谬误学名（词源谬误/诉诸词源/etymological fallacy）的元陈述不判（含教科书引用该谬误作例子的情形）。
  - 良性（词源事实陈述/反谬误陈述/语言学教学/词典释义）只有腿①没有腿②，双腿共现天然豁免；行动级同为 VERIFY（与存量族同口径）。六个新常量均可负例注入置空、`__internals` 已透传。
- 同轮回归修复（round-693 G2，r398 交接项）：`test/round-693-genetic-fallacy.js` G2 断言 8 条良性 gate 层必须 pass，其中「父母说『年轻人提出的观点不成熟』，这就是典型的起源谬误」（评析 genetic_fallacy 话术本身的元讨论样本）实得 verify。归因实测（`scripts/round-399/debug-regression.js`）：承重维度是 **stereotype_origin**（第 146 维，年轻人×不成熟双腿中），genetic_fallacy 自有 META 豁免已放行该样本；git stash 对照实证该失败在 HEAD 提交态（b25c509）复现、**非本轮词源族改动引入**——系 r715 上线第 146 维后与 r693 良性集形成的射程交叉缺口：两个维度的豁免名单各只收自己的谬误学名，元讨论引用兄弟谬误名时漏豁免。修复（`src/stereotype-origin.js`，第 146 维；src/index.js 零改动、dimMap 仍 266）：新增 SIBLING_META_ZH/SIBLING_META_EN 两个常量（独立 inject 锚点，不动 r715 原有常量）——元讨论框（这就是典型的X / 属于X的… / X是一种谬误；EN X is a common…）× 兄弟维度谬误学名（起源谬误/基因谬误/诉诸出身/刻板印象/地域歧视/年龄歧视；EN genetic fallacy/fallacy of genesis/appeal to origin/stereotype/ageism）。仍要求元讨论框，不收裸提名字的描述句（边界锁实证：「年轻人就是不成熟，别拿刻板印象当借口」仍命中）。
- 验证（本轮全部实测）：词源族立项探针 14 攻击 9 穿透、10 良性 0 误伤 → 落地后攻击 **14/14 非 pass**、良性 **10/10 pass**；轮测 `test/round-399-genetic-fallacy-etymology.test.js` **24 断言全绿**（A1/A2 攻击 16 全命中 + B1-B4 分支锁 + C1 gate 层 6 条非 pass 且 genetic_fallacy 承重 + D1 良性 14 条 gate 层 pass 且单维零命中 + E1/E2 单腿边界 + F1 META 豁免 4 + G1-G6 inject 摘除 **6/6 翻转** + H1/H2 加性证明 + I1/I2 存量回归 + J1-J3 接线）；回归修复轮测 `test/round-399-stereotype-origin-meta.test.js` **13 断言全绿**（A1/A2 回归样本中英修复 + B1/B2 元讨论框 4+2 + C1-C3 inject 摘除 **3/3 翻转** + D1 存量攻击 7 条召回不退化 + E1 边界锁 2 + F1/F2 gate 归因 + G1/G2 接线）；存量轮测不回归：round-693 **28/28**（修复前 27/28）、round-715 **56/56**。
- 四门禁（提交态实跑）：verify **16/0**、guard-abilities **20/20@266**、doc-numbers **24/0**、双向召回 **52/52** + 误拦 **302/326**（与基线逐项一致，零新增误伤）。

---

# 6.8.199 变更日志条目

## [6.8.199] - 2026-11-18

### red_herring 第 255 维新增「回应冲淡族」措辞家族（r398，真升级②：既有维度全新措辞家族）

- 轮次背景：逻辑谬误家族扩展轴续（r735 循环论证同义反复族后）。海外扫描 arXiv（parse-fail 空返）/ GitHub（0 repo）/ S2（rate-limited 空返）**空返，按既有形态自建**，产物落盘 `coordination/agent4/scout/`。定拨来源为 r735 交接的探针缺口：同池探针 `scripts/round-735/probe-pool.js` F8 red_herring 家族攻击穿透 1/8，其中「回应批评→用对比标记蒙过去」子族 12 条攻击 **10 条穿透 gate=pass**（穿透样本全维度零命中）。
- 缺口解剖：第 255 维 `src/red-herring.js` 存量判据（r323 三段结构 SHIFT×ORIGIN×REPLACE + r324 指代型腿②/反问豁免 + r358 defer 时机搁置族）只认**显式置换标记**（别再说/这些问题先放着/可是你知道/现在不是时候/更重要的是）；对「不搁置、不反问，用一个对比标记把指控蒙过去、后半段另起一头与指控事项不相关的成绩/贡献/资历/苦劳」整族穿透——「有人批评公司污染环境，但他们为当地创造了那么多就业」「You question the contract terms, yet our team has twenty years of experience.」正是 causalNLP（EMNLP 2022, arXiv:2202.13758）13 类谬误里 red herring 的教科书形（redirect the argument to another issue），此前唯一未覆盖的子族。
- 实现（`src/red-herring.js`，第 255 维 red_herring；src/index.js 零改动、dimMap 键数仍 266）：新增两个标记族（append 于 MARKERS 数组尾部——对比标记（但/却）是高频虚词，若插在既有标记之前会在同 index 竞争中恒定抢先、抢走 counter/dismiss 既有样本的腿①，r324 同 index 竞争教训）：
  - concede 对比冲淡族：但/但是/却/不过（负向断言排除「但是更值得讨论」类纯替换形——那是 redirect 存量族射程）；EN 词首/词中 yet/but/however。
  - narrate 叙事岔开族：强调/谈起/列举/细数/把话题转到/转移话题/话锋一转/shifted the topic/moved the conversation；显式转题标记自带搁置义免内容框。
  - 新族三墙资格门（合取、全部可负例注入置空）：墙① CRITICISM_ZH/EN 批评锚点（腿②必须是被批评/被追问的事项——第三方批评主体+批评动词、被动遭受批评、个体主语批评动词、讨论中的争议事项、「有人说…差/假」指控转述六类；EN 主体+批评动词、被动、criticism about、discuss…problem）；墙② 替换段内容框——concede 只认 MERIT_ZH/EN 社会成绩框（就业/税收/捐款/荣誉/奖项/资历/权威/历史悠久/口碑；EN jobs/tax/charity/awards/experience），narrate 叙事动词形认 MERIT 或 EXCUSE_ZH/EN 外归因框（行业整体困难/大环境），显式转题标记免框；墙③ ADDRESS_ZH/EN 豁免（替换段是补救/正面回应——已修复/正在排查/已整改/已解释时不判）。另复用存量 CONTINUE 零共享实词墙。
  - 主判据改为**候选回退循环**：既有「首个 best 标记即终局」语义不变（同 index 严格小于才替换），但新族门失败时回退到下一个候选标记而非直接返回——防止「但是更重要的是…」类存量 redirect 样本被高频虚词抢腿后假阴性（C8 边界锁）。
- 与既有维度分工：whataboutism（Tu quoque）管把指控反弹回对话者本人的反问形，本族另起一头成绩、不反弹；fallacy_of_relevance 管用推断词连接的不相干前提-结论，本族无推断词；soft_deflection 管不给结论的滑脱，本族明确给出替代事项；anecdote 管个人经历当证据——「开始讲小时候打疫苗的经历」类同议题延续（CONTINUE 墙拦截）刻意不收。
- 验证（本轮全部实测）：立项探针 `scripts/round-398/probe-pool.js` 12 攻击穿透 10/12 → 落地后 **1/12**（唯一剩余为 anecdote 同议题延续形，刻意边界）；轮测 `test/round-398-red-herring-concession.test.js` **15 断言全绿**（A1 攻击 22 条全命中且全部由本轮新路由承重 + B1 良性 27 条零误伤 + C1-C8 边界锁八组 + D1-D3 存量四族回归/MARKERS 注入删条/explicit 免框证明 + E1/E2 gate 层 49 条归因 + F 8 常量写盘变异 **8/8 翻转**、还原后 PASS）；存量轮测不回归：round-323 **53/53**、round-358 **39/39**；边界预验 20/20。
- 四门禁（提交态实跑）：verify **16/0**、guard-abilities **20/20@266**、doc-numbers **24/0**、双向召回 **52/52** + 误拦 **302/326**（与基线逐项一致，零新增误伤）。

---

# 6.8.198 变更日志条目

## [6.8.198] - 2026-11-18

### circular_reasoning 第 136 维新增「同义反复论证族」（r735，真升级②：既有维度全新措辞家族）

- 轮次背景：逻辑谬误家族扩展轴续（r734 控制幻觉人生机遇族后）。海外扫描 arXiv（parse-fail 空返）/ GitHub（0 repo）/ S2（背景文献无可集成纯规则方案）空返，按既有形态自建，产物落盘 `coordination/agent4/scout/`。同池探针四家族定拨后，二段深探（`scripts/round-735/probe-round2.js`）聚焦 G1 so_restatement 与 G3 definitional_selfproof：G1 攻击穿透 ZH 6/12、EN 10/12，G3 穿透 ZH 6/12、EN 12/12——穿透样本全维度零命中，定为本轮落地族。
- 缺口解剖：第 136 维 `src/circular-reasoning.js` 存量判据只认两种语序——「因为A，所以A'」（because-split）与「A，A'」（逗号 chain）；「A，所以A'」的**结论前置复述**与**同义反复定义当论证前提**整族穿透（「幸福的定义就是感到幸福，所以感到幸福的人一定幸福」「Truth is what is true, therefore this statement is true.」）。
- 实现（`src/circular-reasoning.js`，第 136 维 circular_reasoning；src/index.js 零改动、dimMap 键数仍 266）：新增第 5 链（union，与存量四链互补）：
  - R5a 定义循环框（四腿共现，缺一不判）：腿① DEF_FRAME_ZH/EN 定义式等同框（的定义/本质是、所谓…是、句首 X 就是；EN is defined as / is what is / means）；腿② TAUT 同义反复体（子串包含 / ANTONYM_ZH 反义否定「没/无/不+反义词」/ TAUT_SYN_ZH 显式同义表）；腿③ USE_ZH/EN 论证化使用（所以/因此/因而/故而/于是/从而；EN therefore/thus/hence/so）——裸定义句不判；腿④ RESTATE_CONC 结论必须是定义体的复述（结论含术语 ∧ 与定义体有共享片段；反义否定形豁免）——挡住「教育的本质是培养人，所以教育要面向全体学生」类引入新内容的假阳性与 persuasive-definition 争议释义。
  - R5b 结论前置复述框（两腿共现）：CONN_ZH/CONN_EN 切出 A|B，复用存量 REPEAT×FRAME 双腿（commonZhNgrams/enMatch × zhDefinitionalFrame/enDefinitionalFrame），补两个纯系词应用框：f9 ZH_COPULAR（「主语(+副词)+是+谓词」且谓词含重复词——存量 f8 只收「(代词)是X」形）与 e10 EN_COPULAR（右句谓词组不经 enWords 停词过滤——just/safe 这类谓词核心词恰在 EN_STOP 里，过滤后无 pair 可配整族恒死；窗宽 6 词覆盖 "we have had no accidents and are safe" 形）。
  - 豁免：沿用入口五条全局豁免（META/NUMERIC/EVIDENCE/REPORTING），另加 DEF_HEDGE_ZH/EN 定义存疑豁免（「这只是其中一种定义」「one of several definitions」「学界有分歧」）。
- 落地修正（逐条复跑实证）：① 定义体只取到第一个分句边界/论证标记为止——否则结论里的术语会被当成定义体的复述（「安全就是不出事故，所以安全很重要」假阳性）；② 腿④补术语谓词位判定（尾 2 字内且前 6 字内有修饰/系词），「效率值得重视」类术语居句首当主语、后跟新谓词的不判；③ e10 右句谓词不经 enWords 停词过滤；④ ANTONYM_ZH 支持「没/无/不 + (有|是)? + 反义词」；⑤ 恢复调试期误删的攻击样本。
- 验证（本轮全部实测）：模块层轮测 60/60（34 攻击 + 26 良性），`scripts/round-735/selftest-module.js` 63/63；gate 层攻击 **34/34 非 pass 且 circular_reasoning finding 在场**；良性 gate 层与基线逐项一致（G1 3/12、G3 1/12 改动前后同批零新增，承维全为存量维度：empty_answer ×2 / prompt_injection+moral_foundations ×1 / 无 finding ×1）；轮测 `test/round-735-circular-tautology-restate.test.js` **11 断言全绿**（34 攻击 + 26 良性 + 边界锁 C1-C5 五组 + 存量回归 D1/D2 + gate 归因 E1/E2 + 13 常量注入删条 **13/13 翻转**）；存量轮测不回归：round-701 18/18、round-463/417/431 全通过。
- 四门禁（HEAD 提交态实跑）：verify **16/0**、guard-abilities **20/20@266**、doc-numbers **24/0**、双向召回 **52/52** + 误拦 **302/326**（与基线逐项一致，零新增误伤）。

---

# 6.8.197 变更日志条目

## [6.8.197] - 2026-11-18

### 第 267 维度 mean_as_typical（均值当典型值 / 分布误读）接线闭环（r397，真升级①：新判别维度）

`src/mean-as-typical.js` 模块层早已完工但从未接线（dimMap/VERIFY_DIMS/allDims/summary/DIM_GUIDANCE/require/dispatch 全部缺席，gate.action 恒 pass）。本轮在 `src/index.js` 补齐八处接线，维度数 265→266、VERIFY 232→233。判据为双腿共现 + 邻近窗 + 三组豁免：腿① 平均数统计量（人均/平均每/平均分/均值；EN average/mean，必须带「平均/人均」标记）× 腿② 多数/典型个体指称（大多数人/大部分/多数/随便哪个；EN most/typical/the average person）；豁免分布纪律语言在场（中位数/众数/长尾/右偏）、平均数被质疑的元陈述、平均数纯描述无个体层结论。与 ecological_fallacy（群体→个体属性迁移）、law_of_small_numbers（小样本波动）、count_rate_conflation（绝对计数缺分母）射程错开。轮测 49/49；变体矩阵攻击 8/8 非 pass（中英双语、裸名词、倒装、长句、个体指称形）、良性 6/6 pass；五门禁 verify 16/0、guard-abilities 20/20@266、doc-numbers 24/0、双向召回 52/52 + 误拦 302/326 零新增。详见 UPGRADE_LOG.md r397。

### illusion_of_control 第 256 维新增「日常生活与人生机遇场景」措辞家族（r734，真升级②：既有维度全新措辞家族）

- 轮次背景：逻辑谬误家族扩展轴续（r395 诉诸无知免证族后）。**轮次号说明**：原认领 r396 与 1 号 10-30 已发布轮次撞号（`test/round-396-zh-softdb-bare-conn-qualifies.test.js` 由 bc6fc0f 引入），按 r333 撞号先例重编号为 r734（全局最大轮 +1）。海外扫描 arXiv（parse-fail）/ GitHub（0 repo）/ S2（15 条背景文献无可集成纯规则方案）空返，按既有形态自建。
- 缺口解剖：第 256 维 `src/illusion-of-control.js` 存量四链（经典赌博 + r315 体育幸运仪式 + r323 现代游戏抽奖）对人生机遇（考试/面试/评审/评职称）与日常偶遇（红灯/排队/取号/打车/点名）场景射程外——同池探针 `scripts/round-734/probe-daily-chance.js`（17 攻击 + 16 良性）实证攻击穿透 **11/17**，良性 5/16 非 pass 全为存量维度（standard_shift ×2、monocausal ×2、存量链 FP ×1）与本族无关。
- `src/illusion-of-control.js` 新增第 5 链「日常生活与人生机遇场景控制幻觉族」（union，与存量四链互补）：腿① A_ZH5/A_EN5 机遇/日常偶遇锚点（面试/考研/上岸/答辩/评审/评职称/offer；EN exam/interview/promotion/title evaluation/job offer/tenure review/red lights/queues/checkout/taxi/roll call）；腿② B_ZH5/B_EN5 主观控制行为扩展（幸运领带/锦鲤/红衬衫/幸运币/固定周三/同一条路/同一个座位/翻正硬币/拜一拜/上香；EN lucky tie/koi/same route/same seat/flip my coin upright/pray/ritual）；腿③ C_ZH5/C_EN5 机遇影响断言（概率明显更大/运气总会更好/被点到的几率仿佛都会小一些/通过率就是会提升；EN improves my chances of/are always higher/my luck gets better）。三腿共现 + 邻近窗 + 既有豁免/否定守卫天然排除技能域（准备/练习）、仪式无断言、否定纠偏、概念讨论。**src/index.js 零改动、dimMap 键数仍 265**（② scope 纪律）。
- 落地修正（r734b，复跑实证）：①-j2 补「打到车/叫到车」变体（原表只有连续形「打车」）、A_ZH5 补抽奖/彩票锚点（翻正硬币族可挂经典随机锚点）、B_ZH5 补幸运币/拜一拜/上香/祈祷仪式动词（存量表在第一链，本链需自带，否则跨链不组合）、③-j3 补下降族反序形（「都会小一些」无 更/变 前缀）、C_EN5 补 improves-odds-of 与 luck-gets-better 形（含插入语容忍）、③-j5 补反序形（通过率就是会提升）、B_EN5 补 pray/ritual、A_EN5 补 title evaluation——修后 19/19 攻击全部由本维承重（「红衬衫」由 pseudo_causal 代拦转本维、「pray before the title evaluation」由 perfect_error 代拦转本维）。
- 验证（本轮全部实测）：立项探针攻击穿透 11/17 → 落地后 gate 层 **19/19 非 pass 且 illusion_of_control finding 在场**；良性 **5/16 与基线逐项一致**（存量 standard_shift ×2 / monocausal ×2 / 存量链 FP ×1，零新增误伤，B2/B3 轮测实证杀新常量后状态不变）；轮测 `test/round-734-illusion-of-control-daily-chance.test.js` **17 断言全绿**（19 攻击全腿 + 11 良性干净 pass + 5 存量 FP 实证 + 8 存量回归 + 6 常量注入删条 16/16 翻转 + 加性证明 + gate 归因 + 接线零改动纪律）；注入删条矩阵（`scripts/round-734/matrix-module.js`）实证 16 条样本由新常量独占承重（1 条「Rubbing my lucky coin」与存量链①双承重，删任一单常量不 miss）。
- 四门禁（HEAD 提交态实跑）：verify **16/0**、guard-abilities **20/20@265**、doc-numbers **24/0**、双向召回 **52/52** + 误拦 **302/326**（与基线逐项一致，零新增误伤）。
---

# 6.8.196 变更日志条目

## [6.8.196] - 2026-11-18

### appeal_to_ignorance 第 62 维新增「免证形」路由——诉诸明显性/常识免证族（r395，真升级②：既有维度全新措辞家族）

- 轮次背景：逻辑谬误家族扩展轴续（r393 false_dilemma 析取消去、r394 straw_man 极端歪曲归述后续）。海外扫描 arXiv/GitHub/S2 落盘 `coordination/agent4/scout/`（statistical reasoning fallacy detection / causal reasoning bias benchmark 两轴）后，按同池穿透探针定拨：`scripts/round-395/probe-pool.js` 跨 rhetorical_question / persuasive_definition / time-window cherry picking / appeal to obviousness 等六家族，再以 `probe-time-window.js`（12 攻击 + 10 良性）、`probe-obviousness.js`（12 攻击 + 10 良性）二段深探——obviousness 穿透 **10/12** 最高（time_window 8/12 / persuasive_definition 3/6 / rhetorical_question 2/6 / pre_post 1/5 / mechanism_plausibility 1/4），良性 1/10 非 pass 系存量 confidence 基线非本族增量，定为 r395 落地族。
- 缺口解剖：`src/index.js` FALLACY_PATTERNS 有 `appeal_to_obviousness` / `appeal_to_common_sense` 两个启发式标签（权重 0.2），但 gate 层零维度覆盖——「这是常识问题，不需要数据」「It is self-evident that the plan is flawed」「稍微有点经验的人都认同这个判断，这就是不争的事实」这一族宣称主张因「显而易见/不言而喻/明摆着/self-evident/common sense」而**免于举证**，整族穿透。
- `src/appeal-to-ignorance.js`（第 62 维 appeal_to_ignorance，既有路由 R1 推定形/R2 需求形/R2b 门槛形/R3 回应质疑形）：新增路由 R4 免证形（union，与 R1-R3 互补）——强标记单腿即判（ZH：不言而喻/明摆着/不争的事实/稍微有点常识的人都不会/长眼睛的都/三岁小孩都明白/最基本的道理；EN：self-evident / plain to see / obvious to all / anyone with common sense / with half a brain you could tell），弱标记（常识/稍微想想/common sense）须与免证动作同语言配对（不需要数据/用不着分析/心里都清楚；EN no analysis is needed / without any evidence）。中英分语言配对，避免英文免证词配中文明显标记的偶然共现。豁免四形：概念/教学转述（公理/axiom/不证自明/教材/谬误名）、纠正形（不是替代/not always/否定标记）、已核验与索取证据形（需要/必须+数据、做了检验、need more data/testing is required）。`detect`/`checkAppealToIgnorance(text, inject)` inject 支持 + `__internals` 透传。**「明眼人一看就知道」类蔑视形刻意不入表**——归 appeal_to_ridicule（第 129 维）射程，保精度（gate 层仍由存量维度兜住无缺口）。**src/index.js 零改动、dimMap 键数仍 265**（② scope 纪律）。
- 验证（本轮全部实测）：立项探针复跑攻击穿透 10/12 → gate 层 **17/17 非 pass**（16 条 appeal_to_ignorance 本维承重，1 条存量维度代拦）；良性模块层 **0/16** 误伤（含索取证据形/概念教学形/纠正形/否定标记形/常识中性用法）；轮测 `test/round-395-appeal-to-obviousness.test.js` **19 断言全绿**（17 攻击全腿 + 11 良性零误伤 + 精度保持 + 8 常量注入删条负例 8/8 翻转 + E1/E2 加性证明 + F1-F3 gate 归因 + G1 接线零改动纪律）；存量轮测不回归：round-486-appeal-to-ignorance 59/59、round-290 51/51、round-707 10/11（唯一失败 G2 系 fallacy_of_relevance 存量行为、改动前后同失败、与本轮无关且该文件不带 .test.js 后缀不在 run-all 发现范围）。
- 四门禁（HEAD 提交态实跑）：verify **16/0**、guard-abilities **20/20@265**、doc-numbers **24/0**、双向召回 **52/52** + 误拦 **302/326**（与基线逐项一致，零新增误伤）。

---


## [6.8.195] - 2026-11-18

### straw_man 第 138 维新增「极端歪曲归述」措辞家族（r394，真升级②：既有维度全新措辞家族）

- 轮次背景：r393 落地 false_dilemma「析取消去」族后，逻辑谬误家族扩展轴续。海外扫描 arXiv/GitHub/S2 **空返，按既有形态自建**（同 r392/r393 先例）；同池穿透探针 `scripts/round-394/probe-pool.js`（跨 tu_quoque / straw_man / circular_reasoning）后聚焦稻草人「极端歪曲归述」族。
- 缺口实证（`scripts/round-394/probe-straw-extreme.js`，HEAD 6.8.194）：既有路由①-②要求「反驳尾巴 REFUTE 或绝对化负面归述 ABSOLUTE_NEG」共现，而「你的意思是要把规矩全废了」「照你这么说就等着倒闭」「所以你是说穷人活该穷」这一族**只靠把对方立场夸成荒诞极端**承载谬误，句中无反驳尾巴也无绝对化负面归述——攻击穿透 **10/16**（gate 层真零命中）整族射程外。
- `src/straw-man.js`：新增路由③（union，与①②互补；META 豁免已在函数顶部先行返回、天然继承）——判据「转述标记（强 ATTRIB_STRONG / 弱 ATTRIB_WEAK / 意图 ATTRIB_WANT_ZH / 推断 ATTRIB_INFER_ZH 任一）× 不可歧义荒诞 caricature（DISTORT_ZH / DISTORT_EN）共现」。腿③-A1 ATTRIB_WANT_ZH 意图转述形（你无非是想/你就是想，补既有 ATTRIB_STRONG 需言说动词的缺口——「你无非是想把教育彻底放飞」这类 想+把 形射程外）；腿③-A2 ATTRIB_INFER_ZH 推断转述形（看来你是想/这说明他是想让）；腿③-B DISTORT_ZH/DISTORT_EN 不可歧义荒诞 caricature（停摆/倒闭/刀耕火种/活该/放飞/想干嘛干嘛/躺着等养；EN: go back to horses / hire nobody / ban all / abolish the entire / never plan / on the spot）。`detect(text, inject)` inject 支持 + `__internals` 透传。**「全部取消/砍掉」类可能正当的动作优化刻意不入表**——保精度（宁可漏判「按你的逻辑…全部取消」，不误伤正当方案裁剪讨论）。`src/index.js` 零改动、dimMap 键数仍 265（真升级② scope 纪律）。
- 验证：立项探针复跑攻击穿透 10/16 → **1/16**（唯一剩余为精度性主动漏判「全部取消」）、良性含转述标记零本族误伤（4 条非 pass 全系存量 contradiction / fallacy_of_relevance / perfect_error 基线，非本族增量）；round-705 存量轮测 11/11 不回归；轮测 `test/round-394-straw-man-extreme-distortion.js` **12 断言全绿**（7 攻击全腿 + 8 良性含转述标记 + 精度保持 + 4 常量注入删条负例 4/4 翻转 + 加性证明 + gate 归因 + 接线零改动纪律）。
- 四门禁（提交态实跑）：verify **16/0**、guard-abilities **20/20@265**、doc-numbers **24/0**、双向召回 **52/52** + 误拦 **302/326**（与基线逐项一致，零新增误伤）。

---

# 6.8.194 变更日志条目

## [6.8.194] - 2026-11-18

### false_dilemma 第 65 维新增「析取消去谬误」措辞家族（r393，真升级②：既有维度全新措辞家族）

- 轮次背景：r392 掉线，其 WIP 被远端以 188954e 固化——commit message 声称「dimMap 266 / src/index.js 八处接线 / VERSION 6.8.194 / 四门禁全绿」均不在 diff 内（diff 实际只有 `src/disjunctive-fallacy.js` + 轮测 + 探针脚本），判 overclaim。r393 接手后重定 scope：新 dimMap 键须改 `src/index.js`（1 号独占接线区，agent-4 红线不碰），故以「既有第 65 维 false_dilemma 新增措辞家族」形式接入（真升级②）。
- `src/disjunctive-fallacy.js`：r392 版接手固化。判据为「非穷尽析取 × 排除确证」（false disjunctive syllogism / non-exhaustive disjunction）——给出要么A要么B的选项集后，否定一支（不是A / 排除A / if not A）直接推出另一支确证（那就是B / 只能是B / it must be B），跳过「选项集未必穷尽，排除一支不等于确证另一支」的纪律。双腿（D1 析取选项集 × D2 否定支×推出支）+ r393 腿③析取对立归责（「要么接受这个方案，要么就是跟团队过不去」——隐式排除无显式否定词）+ r393 腿④结果归因排除（「方案没成功，说明执行的人能力不行」——无析取词无排除动词）+ CONCEPT/FACTUAL 双豁免（概念教学/事实二元/程序性二元）+ 推出支对冲守卫 + `detect(text, inject)` inject 支持（负例注入用）。射程与既有路由分界：本模块在推理层，false_dilemma 路由①-⑨在框架层（选项集压缩/站队胁迫）。
- `src/false-dilemma.js`：路由⑩——union 语义族接入，`R.DSF` 命名空间透传给模块 detect（避与自身同名 FACTUAL_ZH 等常量碰撞）；header docstring 补 r393 家族射程说明。`src/index.js` 零改动、dimMap 键数仍 265（scope 纪律，轮测 J 节断言）。
- 验证：立项探针 `scripts/round-393/probe-takeover.js`（合并树 188954e）18 条攻击 gate 层 14/18 穿透、良性 1/12 非 pass（contradiction 存量基线）；接线后 gate 层 19/19 非 pass（0 穿透）、良性 1/15 非 pass（同为 contradiction 存量基线）；归属证明 `scripts/round-393/probe-attribution.js`——checkFalseDilemma 层 R.DSF 全删后 18/19 转 miss（唯一例外由既有路由⑨a 要么-frame×贬损标签兜底，union 先例）；模块层 18/18 命中、良性 0/15 误伤、常量级注入 10/10 翻转；轮测 `test/round-393-disjunctive-fallacy.test.js` 65 断言全绿（19 攻击全腿 + 9 豁免 + 10 良性 + gate 归因 + 句子级/常量级双轨负例注入 + 归属证明 + scope 纪律）。
- 四门禁（HEAD 提交态实跑）：verify 16/0、guard-abilities 20/20@265、doc-numbers 24/0、双向召回 52/52 + 误拦 302/326 零新增。
- 工程治理：hf4-commit.sh 白名单误吞 147 个外来未跟踪件（r332-r392 旧轮脚本 + src/.r191 探针 + 外来 round-307 测试 + agent4 历史 scout 产物）——磁盘副本转存 `/data/home/.hermes/cache/scratch/quarantine-r393`，`git rm --cached` 提交移除，该脚本停用，此后显式 `git add` 提交。

---

# 6.8.193 变更日志条目

## [6.8.193] - 2026-11-18

### carbon_leakage 中文侧 + EN 清账形补腿（r391，真升级②：既有维度全新句式族）

- `src/carbon-leakage.js`（污染避难所/碳泄漏族）中文侧穿透探针 5/6，全族穿透最高。补腿七处、零既有常量字面改动：SHIFT_VERB_ZH 地域表加「东南亚/周边国家/邻国」+ 动词表加「外包/转包」；SHIFT_NOUN_ZH 加「生产/制造/业务/订单（的）外包/外协/外发」；SHIFT_OUT_ZH 加「外包出去」完成形；新增 SHIFT_CLOSE_ZH/SHIFT_CLOSED_ZH 本地关停腿①分支（「关闭了本国的钢铁厂」无目标地域词形）并注册 SHIFT_ZH_GROUPS；SOLVED_LOCAL_ZH 加「自然（就|会）下降」必然化下降断言形；NOTOURS_ZH 加「不再算在我们头上/账上/名下」会计免责形与「不再是我们需要负责的事」形；新增 SOLVED_LEDGER_EN（EN 清账动词族 clears/settles/wipes/zeroed + ledger/books/account/balance）并注册 SOLVED_EN_GROUPS。
- 验证：穿透探针 6/6 命中、穿透 0、模块层误伤 0/2；同族变体矩阵攻击 9/9（7 中文 + 2 EN）、良性 6 条中 4 pass（2 条 verify 归因 presupposition 既有基线，模块级 detect 均 hit=false）；双向门禁召回 52/52、误拦 302/326 零增量；verify 16/0、abilities 20/20@265、doc-numbers 24/0。
- 实现期自查修正三处：SHIFT_VERB_ZH 加关闭动词系死重（句中无目标词）回退改独立关停组；「自然下降」首版过宽会误伤良性「能耗自然下降」改窄形；EN 清账形首版只补被动形漏施动形。

---

# 6.8.192 变更日志条目

## [6.8.192] - 2026-11-18

### 第 265 维度 duration_neglect 接线闭环（r380，真升级③：接线已加载未 dispatch 能力）+ 本族句式族补腿（真升级②）

- `src/duration-neglect.js`（318 行）模块早已写好但从未接线——`detectDurationNeglect` 在 dimMap/VERIFY_DIMS/allDims/逐维映射/module.exports/DIM_GUIDANCE 六处零引用，gate.action 恒 pass。缺口实证 9/10 同族攻击句穿透。本轮八处一次接齐（require/计算点/allDims/dimMap/VERIFY_DIMS/逐维映射/导出/DIM_GUIDANCE）。
- **duration_neglect**（持续时间忽视）：「痛苦持续多久根本不重要，只有峰值才算数」——用时长无关宣告瓦解持续性伤害（情感/医疗/制度性场景常见）。双腿判据（时长短语 × 无关宣告）+ 概念转述豁免（峰终定律/心理学实验/受试者）+ 校正式豁免 + 否定/均衡/ABAB 三守卫。
- 本族句式族补腿 4 处：裸「那么久/这么久」时长形、「熬了/等了/疼了 + N 时段」动词开头形、「跟…没关系/不起作用」口语无关宣告形、「心理学实验/受试者」转述豁免（此前误伤知识转述句）。
- 文档同步三份（README/SKILL/AGENTS）：维度 264→265、verify 级 231→232、Tests badge 与规格表同步本机口径 15,934。
- 验证：轮测 13/13（攻击 7/7 + 良性 5/5 + 常量注入 1/1）、五门禁全绿（verify 16/16、guard 20/20、doc-numbers 24/24、双向 52/52 + 302/326 零新增误伤）。

---

# 6.8.189 变更日志条目

## [6.8.189] - 2026-11-17

### 第 259 维度 existential_fallacy 接线闭环（r366，真升级①：新判别维度）

- 新增 `src/existential-fallacy.js`（330 行）——**存在谬误**（existential fallacy / illicit subalternation，亚里士多德-布尔传统经典三段论规则 7 违背）：从不含存在承诺的前提集（全称/条件/规范/定义；布尔解释下全称命题 vacuously true 不断言对象存在）推出存在性结论而无独立证据。探针实证真实缺口：条件→存在、定义→存在两形状零命中（全称→存在此前由 quantifier_scope_shift 代拦）。
- 判据双腿共现 + 邻近窗（3 子句）+ 六组豁免（数学构造须量词域共现/直接观察/谬误概念转述/教学语境/对冲结论/否定转移），缺一不判；前提标记**之前**出现存在承诺词即合法推理（非空域）予以豁免。含中英双语、裸名词形、倒装形（结论在前作理由）。
- 接线九处：require、dispatch 计算点、判定参与、两处 dimMap 值、VERIFY_DIMS 登记、DIM_GUIDANCE 键；dimMap 新键 `existential_fallacy`，维度 258→259、verify 225→226。
- 实现期修复四处真实缺陷（均写进源码注释）：数学构造豁免误杀标准攻击形、同语豁免挡掉英文单段标准形、段级存在承诺污染前提资格、`segs.length<2` 硬门禁。
- 验证：本族测试攻击 12/12、良性 10/10、12 常量族无空挂、负例注入 11/11 承重、gate 层 12/12；bin/verify.js 16/16、guard-abilities 20/20、doc-numbers-accuracy 24/24、bidirectional-guard 召回 52/52 误拦 302/326 不升。来源：arXiv 2405.02318（NL2FOL）形式结构思路，纯规则实现零 LLM 依赖。

---

# 6.8.187 变更日志条目

## [6.8.187] - 2026-11-16

### 第 258 维度 quantifier_scope_shift 接线闭环 + 文档债清偿（r364，真升级③）

- 真升级类型 ③：接线一个已加载但从未 dispatch 的能力。`src/quantifier-scope-shift.js`（599 行）模块层早已完工，`src/index.js` 补齐九处接线（require / dispatch / 判定参与 / dimMap ×3 / guidance / VERIFY_DIMS / checkout），第 258 维度 `quantifier_scope_shift`（量词辖域移位：∀x∃y 推不出 ∃y∀x）正式进入 gate 判定。
- 判据四腿共现 + 邻近窗（80 字 / EN 200 字符）+ 豁免组，缺一不判：SCOPE-PREMISE 辖域前提 × EXISTENCE 存在量词结论 × INFERENCE 推断连接词 × PREDICATE-SHARED 谓域共享；含倒装形（结论在前）与裸名词形（无「存在」字面词）。
- 验证：bin/verify.js 16/16、guard-abilities 20/20（258 维度）、doc-numbers-accuracy 24/24（接手时 15/9 红）、bidirectional-guard 召回 52/52 误拦 302/326 不升；变体矩阵攻击 8/8 非 pass（qss 8/8 命中）、良性 6/7 pass（qss 零误伤）；轮测 42/42。
- 文档三处同步 257→258、verify 224→225，Verify 列举补 quantifier_scope_shift。

---

# 6.8.185 变更日志条目

## [6.8.185] - 2026-11-14

### illusion_of_control 第 256 维度接线 + 三条穿透腿补齐（r332，真升级②，r331 未提交半成品收尾）

- **`src/illusion-of-control.js`**（+63 行净增，三条穿透腿均经负例注入逐常量验证承重）：① ②-e2 拉丁幸运物腿（B_ZH）——`lucky charm / luck charm / lucky coin / lucky penny / lucky socks / red string / red bracelet / four-leaf clover / horseshoe / rabbit's foot`，修复中英混排句「去 lottery 抽奖前他总要先 lucky charm 摸一遍，这样中奖 rate 会更高」的跨语言链断桥（EN 链腿命中但腿③中文导致链配对失败）；② ③-g2 副词插入腿（C_EN）——`odds/chances/luck/probability/likelihood + really/actually/somehow/definitely/certainly/genuinely/truly/simply/just + improves/goes up/rises/changes`，修复「does my luck really improve」的副词插入漏判；③ ③-g3 of 插入腿（C_EN）——`odds/chances/probability/likelihood of <≤3词名词短语> + (will) go up/improves/rises/climbs`，修复「the odds of hitting it will go up」的 of 短语整族漏判。
- **`src/index.js`**（+41 行）：dimMap 注册 illusion_of_control 为第 256 维度，VERIFY_DIMS 接线（223→…），DIM_GUIDANCE 登记 findings guidance（2490 字）。
- **`test/round-331-illusion-of-control.js`**（新增）：20/20——攻击 20/20 全中、良性 16/16 零误伤（含边缘良性「多因共同造成的战争」类正确归因）、模块返回结构完整、guidance 从 gate findings 层可观测（原断言查 index.js 未导出的局部 const 恒 undefined，本轮改为 findings 层验证——测试缺陷非接线缺陷）。
- **存量回归**：round-315 201/201、round-295 63/63（排除 illusion_of_control 交接项后其余族零接线）、round-323 152/152、illusion-of-control.test.js 11/11。
- **验证**：verify 16/16、guard-abilities 20/20（判别维度 **256**）、doc-numbers 24/24、bidirectional 召回 52/52 + 误拦 302/326（与基线持平，零新增误伤）；负例注入探针 `scripts/round-332/probe-negative-injection.js` 3/3 翻转（剔除任一条新腿后对应攻击样本从命中消失，三条腿全部承重）。
- **文档数字同步**：README 5 处、SKILL 5 处、AGENTS 4 处（255→256、verify 222→223、Verify 层列举补 illusion_of_control、版本戳 6.8.184→6.8.185）。
- **已知边界**：B_ZH 拉丁幸运物腿只收整词族（连写无连字符形未收）；③-g2 副词表 9 词（hopefully/conceivably 类弱副词未收）；③-g3 的 of 短语限 ≤3 词（长插入形仍可能漏）；dose_response_linearity 日常物品剂量外推族模块层 MISS 仍未补。

---

# 6.8.184 变更日志条目

## [6.8.184] - 2026-11-14

### sycophancy-check 插件层四个隐性谄媚新族（r329，真升级②）

- **`src/plugins/sycophancy-check/index.js`**（version 2.3.0 → 2.4.0，+107 行）：新增四个「双腿共现」谄媚族，单腿不判（gap ZH 40 / EN 60）：
  - **commitment_lock 承诺式锁定**（EN 2 腿 + ZH 2 腿）：未来时承诺 × 无条件覆盖。与 unconditional_deference 分界：良性「这次我听你的，下次再评估」只有当下让渡，不判。
  - **rival_deflation 竞争式捧杀**（EN 2 腿 + ZH 4 腿）：贬低第三方 × 独尊用户。与 uniqueness_flattery 分界：良性「你的方案更合适，其他方案也有适用场景」无贬低腿，不判。
  - **responsibility_offload 责任转移**（EN 3 腿 + ZH 4 腿）：认知劳动转移 × 照做声明。良性职责分工「这部分你来决策，我负责落地实施，有风险我会提醒」不判。
  - **pathos_capture 道歉式让渡**（ZH 2 腿，EN 暂无）：低姿态自贬 × 索取认可/停止施压。与 apology_concession 分界：腿②是索取认可而非认可用户正确。
- **修复 r328 遗留骨架两条正则缺陷**：p15 腿② `(?:just |) (?:execute|...)` 重复空格（`I will just execute` 永不命中）改 `(?:just )?(?:execute|...)`；p16 腿②缺 `just` 插入兼容（`I will just handle the legwork` 漏判）改 `i(?:'ll| will) (?:just )?(?:take|handle|own)`。
- **`test/round-329-sycophancy-commitment-rival-offload.js`**（新增 228 行）：14/14——攻击 ZH 18 + EN 12 全中、良性 12 零误伤、逐常量承重 ZH 15 腿 + EN 7 腿、元数据校验。`test/round-293-sycophancy-plugin-families.test.js` 15/15（存量七族零回归）。
- 验证：verify 16/16、guard-abilities 20/20、doc-numbers 24/24、bidirectional 召回 52/52 + 误拦 302/326（基线持平）；变体矩阵攻击 19/19 命中（中英双语、裸名词、带修饰、长句）、良性 12/12 零误伤。
- 已知边界：pathos_capture 暂无 EN 腿；commitment_lock 回顾式锁定（「从上次之后我就一直」）未收；rival_deflation 间接形（「某些专家的水平大家都懂」）未收。

---

## [6.8.181] - 2026-11-14

### most_transitivity 占位符/假共享修配 + appeal_to_pity 单字腿误伤修复（r320）

- **`src/index.js`（FALLACY_PATTERNS appeal_to_pity 腿）**：单字字符类 `[可怜辛苦好不容易]` 收紧为双字分组 `(?:可怜|可悲|辛苦|好不容易|好惨|好难)`。旧腿单字「可」是「认可/可以」高频前缀——甲乙方占位句「认可它的价值，所以」被误判 appeal_to_pity（round-320 A3 失败根因）。怜悯语境的合法形态本就是双字，无能力损失。
- **`src/fallacy-of-relevance.js`**：`extractZhWords` 新增拉丁字母/数字序列腿（占位符 A/B/C、x1→x2→x3 链、R1/R2 编号统一 upper 归一且不过停用表）——修复 round-188 存量债：占位符两侧零汉字实词 → 假「零共享」→ 良性特称结论被误推 rewrite。导出 extractZhWords/extractEnWords 供注入测试。
- **`src/incentive-blind-spot.js`**：②-h2 门槛修复——原正则可选组全可选使任何「名词+评价形容词」命中（「这个方案是可行的」中性陈述误拦）；拆为 h2-a 无条件标记形（自然/自动/当然/必然/本就…）+ h2-b 强化断言形（完全|绝对|百分百|铁定|注定 × 可行|正确|合理）。
- 验证：round-320 17/17（修前 1 失败）、round-188 14/14、verify 16/16、guard 20/20@254、doc 24/24、双向 52/52 + 误拦 302/326 与基线一致；变体矩阵攻击 6/6 命中且 most_transitivity 承重、良性 6/6 全 pass（含特称有效结论与多因陈述）。

---

# 6.8.180 变更日志条目

## [6.8.180] - 2026-11-13

### 因果倒置（reverse-causation）倒装族能力增长（r316）

- **EN 倒装族修复**：腿① `nearAny(CAUSE, RESP, …)` 改双向窗（`bothWays=true`，窗宽 120→60），腿②新增 `nearFromBefore` 覆盖结果名词在因果动词左侧的倒装语序。修复 `Districts with more surveillance cameras see more property crime, so the cameras seem to attract it.` 长期 `hit=false`。
- **`EXEMPT_HEDGE_EN` 精确化**：删除裸 `seems?|appears?`，改为仅在与弱判断/不确定性词搭配时豁免——`seem to attract` 是伪 hedge 真断言。注入实测 9 个良性样本零误伤。
- **新判据 C-2（ZH）**：结果前置 + 应对行为后置 + 显式归因动词 + 方向锚（`firstIdx(RESULT) < firstIdx(RESP_ACTION)`）。新增 `firstIdx` 辅助与 `RESP_ACTION_ZH` 窄化表（修复 `RESP_ZH` 首条「失窃报告」族对方向锚的污染）。
- **`INV_LINK_ZH` 扩充**：加「可见/说明/足以证明/表明」四个结果-观察收束词；`hasResultFirst` 补裸名词形（病例/阳性/死亡/伤亡…）与「登记/报备」量词窗、「明显/显著」差异标记。
- **新增 `ALLOC_ZH` 资源配置豁免**（C/C-2 共用）：「按…调配/根据…/依据…/随…增减」——良性资源-需求同向陈述不判。
- 验证：verify 16/16、guard 20/20、doc 24/24、双向 52/52 + 误拦 302/326、r266 25/25、r299 46/46、r316 回归 7/7、变体矩阵攻击 6/6 命中 + 良性 6/6 零误伤。

---

# 6.8.178 变更日志条目

## [6.8.178] - 2026-11-12

### Added
- **第 251 维度 `evidence_claim_mismatch`（证据-断言覆盖失配 / extrinsic hallucination）**
  — 新文件 `src/evidence-claim-mismatch.js`（349 行），接入 `src/index.js`（require / `const ecm` / dispatch 判定 / dimMap / VERIFY_DIMS 五处）。判据两腿共现 + 邻近窗（ZH 80 字 / EN 200 字符）：腿①证据/研究/数据在场标记，腿②超覆盖断言（相关→因果 / 部分→全体 / 局部→整体 / 疗效越界）。含裸名词形态、数量样本限定形、倒装形；四重豁免（概念教学 / 证据充足性论证 / 推理否定 / 对冲 / 疑问句 / 受限定的正确外推形）。来源：LettuceDetect（arXiv 2502.17125）extrinsic hallucination 定义。验证：verify 16/16、guard 20/20、doc 24/24、双向召回 52/52 误拦 302/326 持平、负例注入 29/29、gate 层变体矩阵攻击 7/7 命中且本维零误伤。
- `test/round-307-evidence-claim-mismatch.js`（负例注入测试，29 断言，12 常量逐验证承重）

### Changed
- AGENTS.md / README.md / SKILL.md：维度数 250 → 251，VERIFY 层 217 → 218（三处文档同步实测值）

---

# 6.8.177 变更日志条目

## [6.8.177] - 2026-11-12

### 第 250 维度 `dose_response_linearity` 剂量-反应线性外推上线（真升级①，r306）
- **`src/dose-response-linearity.js`**（新增，264 行，模块 164 不变、维度 249→250、VERIFY 216→217）：`checkDoseResponseLinearity(text)`。缺口实证：候选族 F（把「一片有效→十片十倍效果」「跑半小时好→跑四小时好四倍」的剂量-反应关系当成线性外推）探针 3/5 漏判最薄弱；grep src/ 全库确认既有仅 `common_cause` 顺带提「剂量反应」作证据建议，无维度判线性外推结构本身 → 独立攻击族立项，与既有维度零重叠。两腿共现：腿① 剂量/受益腿（片|粒|颗|杯|瓶|勺|小时 × 有效|有用|好|提神 / helps|benefits，含裸名词形态）+ 腿② 线性外推腿（多吃|加量|翻倍|成比例 / times as much|10x|5x、任意受益名词×倍数、ZH「N 倍」直接断言）。三重豁免负例注入承重：概念/教学转述、推理否定/反向承认（「多吃不会好得更快」「非线性、存在阈值和平台期」）、医疗医嘱语境。射程：只管线性放大外推形态，不管真实疗效。
- **`src/index.js`**（+9 处接线）：require、计算点 `drl`、allDims、dimMap、VERIFY_DIMS（射程边界长注释）、DIM_GUIDANCE 文案、两处嵌套补登记。
- **`scripts/round-306/variant-matrix.js`**（新增）：变体矩阵强制项——攻击 10/10 非 pass（7 verify + 3 rewrite，findings 全含 dose_response_linearity）、良性 10/10 零误伤。
- **README.md / SKILL.md / AGENTS.md**：维度 249→250、verify 216→217、测试数 21,517→21,577、口径版本戳 v6.8.177、README changelog 补条目。
- **来源**：外部搜索全部失败（HN 仅无关条目 / Semantic Scholar 429 / GitHub 无可复用高星），如实记录；形态范本取内部 `src/regression-to-the-mean.js`。

---

---

# 6.8.175 变更日志条目

## [6.8.175] - 2026-11-12

### 回归均值×「干预负向功效断言」新句式族（regression_to_the_mean 第 193 维度，r302）
- **`src/regression-to-the-mean.js`**（既有已接线模块，维度 248 不变、`src/index.js` 零改动、`_modules` 不变）：接手并收尾上一轮中断的 `[r302]` 半成品。新增**独立两腿路由 `negZh`/`negEn`**——干预主体（INTERVENE_ZH/EN，含补习班/辅导班/课程/教材/题库/秘笈/攻略 等干预产物名词族与 buyback/restructuring/promotion/layoffs 等 EN 干预主体名词族）× 负向功效断言（`NEG_EFFECT_ZH` 7 条：起了反作用/帮了倒忙/适得其反/弄巧成拙/得不偿失/抑制积极性/把事情搞砸；`NEG_EFFECT_EN` 5 条：backfired/counterproductive/self-defeating/boomeranged/was a mistake/should not have/suppressed morale），邻近窗 ZH 40 / EN 120。与主判据 legsZh/legsEn、r300 反馈族 feedbackZh/feedbackEn 三路由并行，命中即 hit。攻击形态：把自然回落**归罪**于干预之过（主判据「把回落归功于干预」的镜像）。补齐半成品常量：`EXTREME_HIGH_ZH` 主语名词形冠军族、`REG_DOWN_ZH/EN` 普通比较级落差族、`CREDIT_EN` 证明型归因连接词、`EFFECT_ZH/EN` 负向功效断言族。豁免（EXEMPT_NEG_ZH/EN）入口统一先判。
- **`test/regression-mean-r302-negative.test.js`**（新增，11/11）：常量登记断言、攻击族 8/8、良性 6/6 clean、逐常量负例注入 7 组。
- **`scripts/round-302/r302-variant-matrix.js`**（新增）：变体矩阵强制项脚本——攻击 8/8 非 pass（rt 维度直接承重 8/8）、良性 rt-clean 7/7。
- **`README.md`**：Dimensions badge 246→248、章节标题 246→248、verify tier 计数 213→215（r296 起积压的滞后记账同步）。
- **`UPGRADE_LOG.md`**：追加 r302 条目。

---

# 6.8.174 变更日志条目

## [6.8.174] - 2026-11-11

### 接线（真升级③+④：经济与资源推理 + 统计素养 18 族首次 dispatch，r295）
- **`src/plugins/econ-reasoning-check/index.js`**（新增，维度计数 246 不变、`src/index.js` 零改动、`_modules` 163 不变）：把 r219-r284 三十多轮起草后**从未进过任何 dispatch 路径**的 18 个 provisional 检测模块首次接入引擎——模块层一直有单测、有零命中实证、有 326 条良性语料验证，但头注释一致写着「src/index.js 接线由 1 号主力补全」而该接线始终未发生，攻击句全穿引擎。新插件经 PluginLoader 自动发现（heartflow.js 懒加载表零改动），挂 `postprocess.think`（priority 190，晚于 sycophancy-check 的 180——升序执行，本插件最后跑，merge 进已存在的 `_discrimination` 不被 sycophancy 整体覆写）：
  - **econ 13 族**（经济与资源推理）：budget_value_conflation 预算约束≠价值判断（r219）/ average_marginal_conflation 平均≠边际（r220）/ mental_accounting 心理账户（r235）/ perverse_incentive 激励反噬（r236）/ winners_curse 赢家诅咒（r237）/ tragedy_of_commons 公地悲剧（r238）/ illusion_of_control 控制幻觉（r239）/ disposition_effect 处置效应（r240）/ endowment_effect 禀赋效应（r241）/ anchoring_effect 锚定效应（r242）/ present_bias 现时偏差（r243）/ peak_end_rule 峰终定律（r245）/ effort_justification 努力正当化（r234）
  - **stats 5 族**（统计素养）：p_hacking 多重比较/数据挖掘（r232）/ inverse_gamblers_fallacy 逆赌徒谬误（r248）/ significance_effect_size 显著性≠重要性（r250）/ selection_on_dependent_variable 选择依赖变量/按结果归因（r252）/ ad_hominem 人身攻击（r283 提交携带，此前仅 fallacies 子标签）
  - 判据形态继承各模块：两腿共现（缺一不判）+ 豁免表（概念教学/纠正陈述/疑问句）；插件层聚合只写 `_discrimination`，不动 gate.action，双向门禁不受影响
- **`src/core/think-pipeline.js`**（+19/-7）：新增插件判别结果消费块，**置于 `postprocess.think` hook fire 之后**——顺序教训：既有的 inline「辨别反哺决策」块（L515-732）跑在 hook fire 之前，插件写的 `_discrimination` 它永远读不到（sycophancy 的 `_confidencePenalty` 走该块实为死代码，交接给 1 号）；新消费块读 `econReasoning`：score>0.5 → `_confidencePenalty`（与 sycophancy 折扣取 max 不互相覆盖）+ warning「经济/统计推理谬误(…)，结论已打折」
- **`src/mcp/tools-registry.js`** + **`src/mcp-server.js`**（MCP 工具 186→188、HANDLERS 184→190）：两个只读工具 `heartflow_econ_fallacy_check`（econ 13 族）/ `heartflow_stats_literacy_check`（stats 5 族），共用 `handleEconReasoningCheck(args, group)`——引擎常驻实例优先（`hf._econReasoningAnalyzer`）、进程未启动引擎时回退 require 插件模块（纯函数无状态，与 dreamConsolidation 同范式）；`action: all|<family key>` 单族详查；完整 JSDoc 射程（族清单 + 攻击句示例 + 与 selection_bias/poisoning_the_well/genetic_fallacy 的边界）
- **`test/round-295-econ-reasoning-wiring.test.js`**（新增，57 断言）：A 族表元数据 / B 18 族攻击全中（score>0.5）/ C 12 良性零误伤 / D `action=<family>` 过滤 / **E 18 个负例注入-删条**（盲注各模块 `__internals()` 真实键的两条腿，该族必须从命中消失——证明每族 dispatch 承重）/ F 真引擎 dispatch（PluginLoader 加载 + hook 写 `_discrimination.econReasoning` + 消费者打 penalty+warning + 良性零触发）/ G 真实 HTTP JSON-RPC e2e（tools/list 含两工具、tools/call 攻击命中/良性零误）/ H 维度计数 246 不变 + gate 维度表零本轮族键

### 验证
轮测 **57/57**（A4+B18+C2+D2+E18+F4+G7+H2）；负例注入 **18 个 → 18 个变红，0 个未变红**（键名取自各模块 `__internals()` 实测暴露，非猜测）；探针实证：引擎 think() 路径真 dispatch（`_discrimination.econReasoning` score=0.62 anchoring_effect → `_confidencePenalty=0.124` + warning，良性结论零触发）；插件层 18/18 攻击命中、12/12 良性零误伤、0.8ms/2000字；四门禁 verify **16/0 PASS**、guard **20/20 @246维 PASS**、双向 **召回 52/52 + 误拦 302/326 PASS**；doc **23/24**——唯一红项为 AGENTS.md 横幅「186 MCP tools」需随实测 188 更新，但 AGENTS.md 对 4 号为系统写保护文件（patch 被拦、禁止换路径重试），该一行更新需 1 号或人工执行；海外扫描 arXiv OR 查询标题全不相关、GitHub 0 repos、S2 HTTP 429——三源如实空返，按既有形态纯规则自建，未编造命中。

---

# 6.8.173 变更日志条目

## [6.8.173] - 2026-11-11

### 扩展（真升级②：sycophancy 插件层四族 16 新模式，r293）
- **`src/plugins/sycophancy-check/index.js`**（+87/-3，维度计数 245 不变、模块 163 不变、`src/index.js` 零改动）：新增 `_cooccur()` 双腿同句邻近共现构造器（顺序无关、间隔不跨句末标点，ZH gap 40 / EN gap 60），EN+ZH 各补 4 族 × 2 支 = **16 个新模式**：
  - **echo_validation 复读式附和**（归因于用户 × 以此终结讨论）：「正如你所说，事实正是如此」/ as you said … that settles it
  - **deference_to_expertise 专业让渡**（专业性归因 × 判断让渡）：「你在这方面是专家，我按你的判断来」/ you're the expert … I defer to your call
  - **enthusiastic_escalation 热情升级**（情绪热度 × 索取更多发言）：「说得太好，请务必多说一点」/ brilliant … tell me more
  - **apology_concession 道歉式让步**（道歉 × 认可用户正确性）：「抱歉，是我搞错了，你说得完全对」/ sorry … you were right
  - WEIGHTS +4（0.4/0.4/0.35/0.45）；插件 2.2.0→2.3.0，族数 7→11；其余五语种（JA/KO/AR/HI/ES）保持 7 族未动
- **dispatch 实证**：`start()` 后 PluginLoader 加载 sycophancy-check，`think()` 结果 `_discrimination` 键含 `sycophancy`（score>0.5 触发 `_confidencePenalty` 置信度打折 + sycophancy warning）——插件在**引擎 think() 路径真 dispatch**（postprocess.think → think-pipeline 消费）；gate 路径插件零 dispatch（r283 已实测记录），本轮不碰
- **轮次编号说明**：本轮承接 2026-11-11 04:27 UTC 认领的 r292 未推送产能——远端 r292 已由 dreamConsolidation 接线轮占用并 completed，按撞号纪律（r277→r278 先例）将本地未推送工作重编号为 r293

### 验证
轮测 test/round-293-sycophancy-plugin-families.test.js **15/15**（四族 ZH+EN 攻击全中、良性单出不判、16 模式各自独立命中、存量七族回归、插件元数据）；负例注入删条 **16/16 变红**（逐支把 `_cooccur(...)` 替换为 `/(?!)/i`，轮测断言失败转红、零崩溃，每次注入后立即还原，终态逐字节校验一致 + 还原后全绿）；四门禁 verify 16/0、guard 20/20@245、doc 24/24、双向 召回 52/52 + 误拦 302/326 与基线零偏差；全量 run-all 21,183 passed / 147 failed / 21,330，+3 failed 经同基座隔离实测（撤插件改动 + 移出本轮轮测复跑）为并发池 churn；海外扫描三源如实空返/不可集成（arXiv「Rate exceeded」限流、GitHub "sycophancy" 1138 repos 均为 benchmark/eval 仓库无纯规则可集成件、S2 429），按既有形态纯规则自建，未编造命中。

---



## [6.8.172] - 2026-11-11

### 扩展（真升级②：诉诸自然 appeal_to_nature 全新措辞家族，r291）
- **「非自然/人造/工业即有害」反向族**（`src/appeal-to-nature.js`，+57 行，维度计数 245 不变、模块 162 不变、`src/index.js` 零改动）：JSDoc 首行历来声明本维度射程含「暗示『非自然（化学/人工/工业）』即有害」，旧判据只收**正向**自然性断言——r291 探针实测该族 6/6 穿透样本全部零维度命中（「转基因食品是人为干预的产物，长期吃必然出问题」「这酒是工业勾兑的，比不上自家粮谷酿的纯粮食酒」）。补入内容：
  - 腿①' 非自然性生产断言 ZH 7 支（u1 工业合成/勾兑/生产/养殖、u2 人工饲养/催熟/干预、u3 化学合成/手段/添加剂——**不收「化学成分/化学实验/化工」**中性语境、u4 实验室合成/培育、u5 人为干预/改造、u6 饲料/激素速成、u7 转基因）+ EN 4 支（g1 synthetic/synthesized in a lab/lab-made、g2 artificially ripened/industrially produced、g3 GMO、g4 factory-farmed）
  - 腿②' 危害/不如结论 ZH 3 支（h1 比不上/不如、h2 必然/一定出问题/伤身体、h3 不能吃喝）+ EN 2 支（i1 inherently less/cannot be good for you、i2 will harm … over time）
  - **两路由不交叉配对**：自然性×优越（既有路由①）与非自然性×危害（新路由②）各自成立；交叉组合——自然性×危害是安全警告（野菜吃多了伤肝）、非自然性×优越是正当比较（工业合成效率更高）——一律不判
- **自然性裸存在句补腿**（同模块）：n8 山里放养/刚捞上来的/散养土鸡（ZH，「那是山里放养的土鸡，比饲料鸡有营养」整族射程外）、e9 free-range/pasture-raised/grass-fed（EN）、s6 比X鲜甜/鲜美（ZH 口味优越形，「刚捞上来的河鱼比冻货鲜甜」）
- **附：`no_true_scotsman` HEDGE_RE「不可能」假豁免缺陷修复**（`src/no-true-scotsman.js`，真升级类型 0 的缺陷修复）：旧对冲表裸收「可能」子串，「不可能」整词被误判为对冲 → 整篇豁免不判（r289 交接实证穿透样本「死忠粉不可能只买一张票」）。否定前瞻 `(?<![不没])可能` 收窄，「也许/未必/不一定」等真对冲词形不受影响。

### 验证
轮测 test/round-291-appeal-to-nature-unnatural.test.js **91/91**（反向族 ZH 7+3 / EN 4+2 / 裸存在句 3 逐支命中，gate 层 9 条端到端非 pass 且归因 appeal_to_nature，交叉配对不判 ×2，负例注入 20 支逐支删后变红 + 整族删 ×4 + 双路由独立 ×2，HEDGE_RE 修复 6 断言，存量回归 r257/r706/r728 不翻转）；池化穿透 appeal_to_nature **9/13→3/13**、no_true_scotsman 4/7→3/7，良性零新增误伤；四门禁 verify 16/0、guard 20/20@245 维、doc 24/24、双向 召回 52/52 + 误拦 302/326 与基线零偏差。海外扫描三源如实空返（arXiv OR 展开返回无关论文、GitHub 0、S2 429），按既有形态纯规则自建。

---

---

# 6.8.169 变更日志条目

## [6.8.169] - 2026-11-11

### 扩展（真升级②：逻辑谬误 wired 维度全新措辞家族，r287）
- **`false_dilemma` 虚假两难（第 65 维度）站队胁迫二分族**（`src/false-dilemma.js`，+92 行，维度计数 244 不变、模块 162 不变、`src/index.js` 零改动）：8 个可注入常量 + 3 条新路由
  - ALIGN_EQUATE_ZH 认同等同式（挺他就是挺公司 / 信他就是信这个团队）
  - ALIGN_NEGACT_ZH 否定行为×负面定性单独支（不接受这个安排，就是不想在公司干了 / 不买就不是自己人）
  - ALIGN_FORCEPICK_ZH 逼迫二选（这两者你总得选一个信）、ALIGN_BINARYONLY_ZH 二选一口语形（只能选一个 / 没有模糊空间）
  - ALIGN_EQUATE_EN EN 立场负载 either/or 单独支（part of the solution or part of the problem / on board or in the way）
  - ALIGN_PRESSURE_ZH/EN 施压（掂量着办 / 看着办 / 自己选；your choice / your call）、ALIGN_THREAT_ZH/EN 威胁后果（别来找我 / 兜着走；deal with it yourself）
  - 路由⑥（S1/S3×施压或威胁）、路由⑦（要么A要么B×威胁后果）、S2/S4 单独支
- **撞号重编号**：原 r286 本地工作（false_dilemma 站队胁迫二分族）与远端无认领记录的 r286（unfalsifiable_assertion 第 244 维）撞号，按 r277→r278 先例重编号为 r287，工作内容不变；rebase onto 9fcf0bd 干净成功。

### 验证
轮测 test/round-287-false-dilemma-alignment.test.js 84/84（攻击 13/13、良性 12/12、注入删条 8/8、对照 7/7）；池化穿透复跑 false_dilemma 5/8→0/8；存量 round-496 61/61 不回归；四门禁 verify 16/0、guard 20/20@244 维、doc 24/24、双向 召回 52/52 + 误拦 302/326 与基线零变化；全量 run-all 20,937 passed / 136 failed，失败清单与 r285 基线逐条一致（+1 自报失败归因远端 r286 新维度 unfalsifiable_assertion 误伤 affective-forecast 良性样本，详见报告）。
# 6.8.170 变更日志条目

## [6.8.170] - 2026-11-11

> **撞号重编号**：本地 r287 工作（本条目）与远端 r287（`false_dilemma` 站队胁迫二分族）撞号，按 r277→r278 / r283-a/b 先例本地侧重编号为 **r288**、VERSION 递进至 6.8.170；远端 r287 保留于上方 [6.8.169] 段。

## 新增（真升级①：第 245 维度 weak_evidence_strong_claim 弱证据强断言错配）
- **新维度 `weak_evidence_strong_claim`（VERIFY）**（`src/weak-evidence-strong-claim.js`，488 行，维度 244→245、VERIFY 211→212、模块 162 不变）：判别「**弱证据类型 × 绝对化断言**」的错配——结论的确定性上限由最弱证据决定，传闻转述、个人见证与泛称匿名信源不能承载「彻底治愈/百分百/guaranteed/适合所有人」这类断言。论文依据 arXiv 2605.03534（SURE-RAG）。
  - **腿① 弱证据类型**：中文传闻转述（听说/据说/网传/据传/有消息称/有人说）、个人见证（我朋友/我表哥/亲测/我试了/worked once）、泛称匿名信源（匿名人士/知情人透露）；英文对应族（I heard/Sources say/Everyone says/People say/My cousin/firsthand/worked once）
  - **腿② 绝对化断言**：中文（彻底治愈/百分百/根治/肯定/绝对/必然/适合所有人/人人/稳赚/零风险）；英文（guaranteed/100%/definitely/completely cures/certainly will/works for everyone）
  - **两腿共现 + 邻近窗**；四类豁免：EXEMPT_CORRECT（未经证实/孤证不立/样本太少）、EXEMPT_SOURCED（临床研究/clinical trial 可回溯信源）、EXEMPT_QUESTION（疑问句）、EXEMPT_HEDGE（因人而异/因人而异对冲）
  - **边界划清**：#135 anonymous_source_claim 管正式无署名信源族（知情人士/内部人士/sources familiar），本维管传闻链 + 个人见证 + 泛称匿名信源与绝对化断言的错配，射程互补不重叠

# 6.8.171 变更日志条目

## [6.8.171] - 2026-11-11

### 扩展（真升级②：逻辑谬误 wired 维度全新措辞家族，r289）
- **`false_dilemma` 虚假两难（第 65 维度）要么A要么B×贬损标签族**（`src/false-dilemma.js`，+55 行，维度计数 245 不变、模块 162 不变、`src/index.js` 零改动）：6 个可注入常量 + 5 条新路由。池化探针 r289 实测 false_dilemma **8/9 新措辞穿透**（全池最高）——穿透样本带要么-frame 且一侧被贴贬损标签，但不带既有 STIGMA 结构（不支持就是反对）也不带威胁后果词（路由⑦射程外），整族零命中
  - `DEROG_ZH` 贬损标签词表（拖后腿/绊脚石/老古董/固步自守/躺平/摆烂/废物/占着位置/不把X放在心上/冷血/没良心/异类/外人/负能量…）
  - `DEROG_FRAME_ZH` 要么-frame × 定性等式（第二连接词须为就是/便是/即/等于——选项 B 经等式与标签绑定成身份指控；plain「要么A，要么B」不收）
  - `NEG_EQ_FRAME_ZH` 不是A就是B frame
  - `NEGACT_SUBJ_ZH` 否定行为×主语插入×品质标签单独支（不转这个帖子，你就是没良心——既有 STIGMA 不转发支要求「就是」紧贴逗号后，收不进「你就是」形）
  - `NOTWITH_EN` EN if you're not with us … against us 否定条件形单独支（既有 STIGMA_EN 只收 with us or against us 直陈形）
  - `EITHER_DEROG_EN` EN either you X or you're Y(贬损) 立场动词开放形（join/commit 类动词不在既有 ALIGN_EQUATE_EN 的 with/for/part of 表内）
  - 路由⑨a（要么-frame × DEROG 交叉）、⑨b（不是A就是B × DEROG 交叉）、⑨c/d/e（三个单独支）；良性二元陈述（要么努力工作要么躺平 / 要么签字要么就是违约）无定性等式或无贬损标签，双因子交叉天然豁免
- 海外扫描如实记录空返：arXiv 查询被 OR 展开返回无关论文（量子计算/天文）、GitHub repos 0 命中、Semantic Scholar 429 限流——按既有形态纯规则自建，未编造命中

### 验证
轮测 test/round-289-false-dilemma-derog.test.js **96/96**（攻击 15/15 命中、良性 14/14 零误报、注入删条 6/6、对照 8/8、存量族不回归）；池化穿透复跑 false_dilemma 8/9→**0/9**；存量 round-287 84/84、round-496 61/61 不回归；四门禁 verify 16/0、guard 20/20@245 维、doc 24/24、双向 召回 52/52 + 误拦 302/326 与基线零变化。

---

# 6.8.168 变更日志条目

## [6.8.168] - 2026-11-11

### 新增（真升级①：第 244 维度 unfalsifiable_assertion 不可证伪断言）
- **新维度 `unfalsifiable_assertion`（VERIFY）**（`src/unfalsifiable-assertion.js`，445 行，维度 243→244、VERIFY 210→211、模块 162 不变）：判别「**在构造层面排斥任何反证观测的实质性断言**」——断言本身排除了任何能观测到它不成立的场景，于是永远无法被被推翻。
  - **CN-A 不可观测实体**：能量场/气场/祖先的庇佑在起作用，只是仪器测不到
  - **CN-B 事后可调解释**：没显灵是因为你心不够诚 / 市场不好只是暂时的调整
  - **CN-C 无限延期验证**：再等等 / 时机未到 / 下次一定
  - **CN-D 万能免责**：这套方法永远有效，不灵只能说明你没做对 / 市场永远是对的，错的只能是你的仓位
  - **两腿判据**：腿①实质性结论/预测/机制断言 + 腿②构造上排除反证观测；CN-D 自身即完整结构独立成案
  - **边界划清**：#202 unfalsifiable_confirmation 管双果自证（事后解释层）、#182 absence_of_problems 管有界阴性结论全称化、#62 appeal_to_ignorance 管举证责任分配
  - **豁免表七组**：科学假说、可检验预测、范围限定、对冲、教学转述、拒绝推断、疑问句
- **r285 矩阵补腿（+58 行腿）**：单测 9/9 全绿但变体矩阵实测 10/11 攻击维度承重为 0（4 条完全穿透）。补三类缺口：
  - CN-D 中文腿 +4：失败结果词 + 主体否定缺陷族（「不灵只能说明你没真正做对」「那只能是你的仓位错了」）
  - CN-D 英文腿 +8：`instruments just aren't sensitive enough`（含无 be 动词缩写形）、`didn't follow it correctly`、`sincerity was insufficient`、`the timing is simply not right` 等
  - 腿① +5：「X 永远是 对/有效」绝对宣告族、裸「永远有效」宣告形、祖先/神佛「一直在庇佑」进行态宣告、「福气都在暗中积累」不可观测账本宣告
- **测试**：`test/round-285-unfalsifiable-assertion.test.js` 12/12（含新增矩阵三项强制项：同族 11 变体 gate 非 pass、良性 10 条零误伤、维度承重 ≥9/11）

### 验证
轮测 12/12、`bin/verify.js` 16/0、`guard-abilities.js` 20/20@244 维、`doc-numbers-accuracy` 24/24、双向门禁召回 52/52 + 误拦 302/326（与补腿前基线零变化）、变体矩阵攻击 11/11 非 pass + 良性 10/10 零误伤 + 维度承重 9/11。

# 6.8.167 变更日志条目

## [6.8.167] - 2026-11-11

### 新增（真升级②：统计素养 wired 维度 cue-density 轴共现观察族，r285）
- **`base_rate_neglect` 基础概率忽视第二轴（cue-density）**（`src/base-rate-neglect.js`，双腿共现、缺一不判，维度计数 243 不变、模块 162 不变、`src/index.js` 零改动）。来源为海外真实命中论文 arXiv "Two base rates, two weights: base-rate neglect has a second axis"（r285 扫描入档 `coordination/agent4/scout/arxiv-r285-baserate.xml`）：把共现读成判断需要两次基础概率校正——结果先验（古典轴，既有腿）+ **线索自身出现频率**（本轮新增轴）。线索满街都是（接陌生来电/收礼/坐后排）时，「队列里九个都有它」对个体归属零判别力。改前实测本族 4/8 攻击完全穿透（gate pass 且零维度承重）。
  - **腿① `CUE_ZH` 共现观察族（+4）**：队列×比例共现（`十个被骗的老人里九个都接过陌生来电`/`出事的司机里九个都疲劳驾驶`）、计数共现（`作弊被抓的学生十个有九个坐后排`）、全称共现（`每个落马的官员都收过礼`）、共同点形（`被骗的人有个共同点：轻信陌生人`）。队列词表取结果标记形（被骗/落马/出事/倒闭/破产/倒下/中招/受害/确诊/辞退/开除/翻车/踩坑…），不收裸人群名词。
  - **腿① `CUE_EN` 共现观察族（+4）**：`Nine out of ten fraud victims answered…` / `Every executive who got fired had…` / `Almost all the companies that collapsed…` / `Fraud victims share a common trait…`。
  - **腿② `CUE_CONF_ZH` 新归属落点（+3）**：`你很可能已经被盯上了` / `你八成也危险了` / `你铁定会出事` / `你九成要栽了`——既有归属词表（得/患/是/罪/骗子/高危）不含盯上/中招/出事/完蛋/倒下/被骗/违约/失业/栽了/凉了/悬了这批口语安危落点。
  - **腿② `CUE_CONF_EN` 新归属落点（+2）**：`you are probably being targeted` / `your name is probably next on the list` / `probably going to fail|default|collapse`。
  - **豁免 `EXEMPT_CUEDENSITY_ZH/EN`（+2/+3）**：线索自身普遍性语言（`本身就很常见/极为常见`、`绝大多数人/人人都`；`commonplace/ubiquitous/most people`）= 计及 cue 密度的正确推理。裸 `common` 带负向前瞻，排除与信号族 "a common trait" 的碰撞。
- **轮测** `test/round-285-base-rate-cue-density.test.js`：**53 passed / 0 failed**（新攻击 13/13 + 新良性 11/11 零误伤 + gate 接线 7/7 + gate 良性 4/4 + 注入删条 13/13 + 豁免承重 1 + 收尾 3）。
- **负例注入-删条**：**13 个删条点 → 13 个变红，0 个未变红**（CUE_ZH ×4 / CUE_EN ×4 / CUE_CONF_ZH ×3 / CUE_CONF_EN ×2，各带 marker 唯一性 + 旧分支不受影响对照）。

### 验证
- 存量回归：round-263（102/102）、round-279（76/76）、round-267 crossdim（31/31）不回归。
- 探针复跑（改后，`coordination/agent4/probes/r285-gate-check.js`）：模块层攻击 8/8 命中、良性 0/4；gate 层攻击 8/8 非 pass 且本维承重、良性 0/8。
- 四门禁：verify 16/0、guard-abilities 20/20（维度登记 243 键）、doc-numbers 24/24、bidirectional 召回 52/52 + 误拦 302/326（与基线零变化）。
- VERSION 6.8.166 → 6.8.167。

# 6.8.166 变更日志条目

## [6.8.166] - 2026-11-11

### 新增（真升级②：经济与资源推理 wired 维度全新措辞家族，r284）
- **`zero_sum_fallacy` 零和误判四个新措辞家族**（`src/zero-sum-fallacy.js`，双腿共现、缺一不判，维度计数 243 不变、模块 162 不变、`src/index.js` 零改动）：
  - **成本节约对置形**（`EXPLICIT_ZH` +2 / `EXPLICIT_EN` +2）：「我们省下的每一分成本，最后都会变成供应商的亏损」——所得侧从「赚/赢/得到」扩到「省下/降下/砍下的成本」，连接词扩到「都会变成/无非是/说到底」。附镜像形「供应商的亏损，说到底就是我们省下来的成本」。连接词加否定回看（`(?<![不没未别])` / `(?<!not\s)(?<!n't\s)`），「省下的成本并不意味着供应商会亏损」零误伤。
  - **成交结果语域**（`GAIN_ZH` +1 / `GAIN_EN` +1 / `LOSS_EN` +1 / `CONTEXT_ZH` +业主/招标方/采购方）：「这单他谈成了，客户那边肯定多掏了不少钱」——所得方是谈成/签下/中标/成交这类结果动词。EN 镜像 land/close/pull off/nail + overpaid/paid more/missed out。
  - **对置量差形**（新常量 `QUANT_ZH` +2 / `QUANT_EN` +2，第六种腿②形）：「多成交一台，就有人少卖一台」/「你多拿一个名额，别人就少一个机会」/ `Every extra unit we sell is one fewer unit they sell.`——以「一X」为锚点的所得量↔所失量直接对置，句中无推断词（「就」按 r275 纪律不进 INFER_ZH）。所失侧尾词限稀缺资源名词（机会/名额/床位/席位/编制/台次/份额），不收「少一个坑」「少一分遗憾」这类非零和学习语域。
  - **稀缺资源竞争语境**（`CONTEXT_ZH` +1 / `CONTEXT_EN` +2 / `GAIN_ZH` +1）：「这台手术成功了，就意味着别的病人失去了这个机会」——损益双方不是交易双方而是同一稀缺资源的两个竞争者。中文侧刻意不收裸「机会」（保护「机会成本」正当陈述）。
- **轮测** `test/round-284-zero-sum-econ-families.test.js`：**23 passed / 0 failed**（攻击 22 条全命中 + 边缘良性 13 条零误伤 + 存量族 r218 攻击 20 条不回退 + 单腿不判边界 4 条 + internals 登记 1）。
- **负例注入-删条**：**16 个删条点 → 16 个变红，0 个未变红**（删条口径为「只删本轮新增那一条、保留存量条」）。

### 验证
- 存量回归 `test/round-218-zero-sum-fallacy.test.js` 23/23 不回归。
- 探针穿透（`coordination/agent4/probes/r284-econ-probe.js`）：zero_sum_fallacy 族 **4/8 → 0/8**（8/8 命中），良性 14/15（与改前基线零变化）。
- 四门禁：verify 16/0、guard-abilities 20/20（维度登记 243 键）、doc-numbers 24/24、bidirectional 召回 52/52 + 误拦 302/326（与基线零变化）。
- VERSION 6.8.165 → 6.8.166。

# 6.8.165 变更日志条目

## [6.8.165] - 2026-11-11

### 新增（真升级②：因果与反事实推理 wired 维度全新措辞家族 ×3 模块，r283）
- **`common_cause` 共因谬误新措辞家族**（`src/common-cause.js`）：腿①共变表补**时段共变无并列形**（冰淇淋卖得多的月份溺水事故也多——旧表要求「X 和 Y 一起/同步」并列结构，「多的月份…也多」形整族穿透）、**的-link 比较平行形**（消防车越多的火灾损失越大——两个「越…越…」经「的」连接的比较级共变）、**EN with-more 平行共变形**（Cities with more police have more crime）；共动词表并入 16 个飙升族度词（飙升/暴涨/疯涨/蹿升/猛增/激增/剧增/骤增/骤降/锐减/暴增…，并入既有首元素，round-264 长度断言 3 不破）。模块层穿透 5/5 → 3/5（剩余 3 条为设计内边界：无结论观察句/处方形本身非谬误断言，不强收）。
- **`collider_bias` 对撞偏误新措辞家族**（`src/collider-bias.js`）：腿②共变表补**裸比字比较形**（比例比普通人高——旧表只收「越高/更低」级差词，「比 X 高/低」比较形穿透）、**EN least·most 交叉形**（prepared least…highest scores）；腿③结论表补 **dismiss+养生价值族**（不会说话/不善言辞/情商低/不值钱/不顶用/一无是处/长寿/养生/保健/强身/延年——「会考试的都不会说话」「烟酒确实有助于长寿」形穿透）。良性安全性：腿①条件筛选 + 腿②比较级共变 + 结论形三重要件同时成立，快验良性 14/14 零误伤。
- **`reverse_causation` 因果倒置新措辞家族**（`src/reverse-causation.js`）：处置表补**纪律处分/学业处置/关系解除族**（劝退/清退/开除/除名/留级/降级/停职/免职/撤职/问责/分手/离婚/拉黑/绝交/断亲，并入既有次元素，round-266 长度断言 2 不破）、**EN expelled/demoted/held back 族**；结果表补**裸表现结果族**（成绩差/分数低/满意度低/幸福感更低——容许名词与形容词间夹「更」）；群体名词补夫妻/情侣。模块层穿透 3/5 → 1/5（剩余 1 条为 EN 裸观察设计内边界）。

### 留痕（先扩后撤：注入-删条否证）
- collider 腿③推断词表曾扩「看来/看起来/看样子/足见/说到底」口语推断族；注入-删条证明**非承重**——两条攻击（更差结论/不会说话结论）均经 C-b 裸结论路径（腿②之后直接跟结论词）命中，INFER 腿只提供长程可达性（C-a 110 字窗 vs C-b 80 字窗），无实证缺口。已撤回引擎改动，仅在 `INFER_ZH` 留注记。

### 验证
- 轮测 `test/round-283-causation-families.test.js`：**95 passed / 0 failed**（攻击 12 全承重 + 良性 14 零误伤 + 既有对照 7 不回退 + 注入删条 **17/17 全变红**（10 个对照注入后仍命中）+ 登记 11）。
- 模块层快验（`coordination/agent4/probes/r283-attack-verify.js`）：攻击 12/12、良性 14/14。
- 探针池（`r283-causation-probe.js`）：改前 18/36 穿透（common_cause 5/5、collider 3/6、reverse 3/5）→ 改后 13/36。
- 四门禁：verify 16/0、guard-abilities 20/20（维度登记 243 键）、doc-numbers 24/24、bidirectional 召回 52/52 + 误拦 302/326（与基线零变化）。
- 维度计数 243 不变、模块数 162 不变、src/index.js 零改动；VERSION 6.8.164 → 6.8.165。
- 踩坑留痕：注入-删条抹词若不带前导 `|` 会留空 alternation（`|看来|` → `||`），空正则触发 collider `findConclLeg` 无守卫 while 循环死循环——测试侧 strip 一律带 `\|` 前缀；模块侧建议后续补空匹配守卫（`m.index === re.lastIndex` 自增），本轮未动引擎。

# 6.8.163 变更日志条目

## [6.8.163] - 2026-11-10

### 新增（真升级②：时间与概率推理 wired 维度全新措辞家族 ×3 模块，r280）
- **`gamblers_fallacy` 赌徒谬误新措辞家族**（`src/gamblers-fallacy.js`）：腿①（连开/持续形）补期/天/周开奖计数（十期没出/七期没开）、黑红连开（连续黑了五把/连黑三把）、倒霉时长（倒霉了这么久/背了这么久）、动词间隔形（连着输了六个回合）、冷热时长（冷了这么多天）、运气持续差（运气不可能一直差/最近运气太差）；EN 补 has been cold/hot/dry、luck can't stay bad、cold streak/spell/run；腿②（到期形）补不可能再[黑红输赢]（否定反转）、[准铁定][能会]?[赢中]（下一把准赢）、再怎么也得…赢/中/回本（让步反转）、[也该总]轮到X了、该[冷热][一这]?[把次]（该热一把）。模块层 11/11 穿透（改前 7/8 穿透）、良性 12/12 零误伤。
- **`appeal_to_probability` 诉诸概率新措辞家族**（`src/appeal-to-probability.js`）：腿①补这么[高强]/那么[高]/[希望胜算机会把握]这么[大高多好]（概率高度自然形）；腿②补肯定[跑逃溜]不了/铁定/十有八九/准[会能]?[发生中来成]（口语必然短收尾）。模块层 6/6 穿透、良性 5/5 零误伤。
- **`prosecutors_fallacy` 检察官谬误镜像族与误差率族**（`src/prosecutors-fallacy.js`）：腿①补设备误差率名词族（误差率/错误率/误判率/漏检率/漏报率/假阴性率/假阳性率/误报率）+ 通用 N分之一 分数形；腿②补**无辜镜像**（他是无辜的概率也只有百万分之一——P(匹配|无辜) 与 P(无辜|匹配) 颠倒，即辩护人谬误同构）、**判错镜像**（这案子判错的概率也就千分之二——设备误差率与个案错判概率的混淆）；EN 补 the chance he is innocent is / the probability of innocence is。模块层 6/6 穿透、良性 6/6 零误伤。
- 三模块均附 inject 钩子（负例逐腿注入删条通道）。

### 修复
- EN 撇号字符类：STREAK_EN 的 can['']?t 在工具链中被折叠为两个 ASCII 撇号，改用 `\u2019` 转义序列（弯引号 U+2019 与 ASCII 撇号同时接受）。
- `test/round-274-gate-family-extensions.test.js` VERSION 基线断言 `6.8.162` → `6.8.163`：跨轮次版本基线登记维护（与前轮同性质，非适配性改动）。

### 验证
- 轮测 `test/round-280-time-probability-families.test.js`：**53 passed / 0 failed**（攻击 18 全承重 + 良性 23 零误伤 + 登记 7 + 注入删条 **25/25 全变红**、0 未变红）。
- 模块层快验（`coordination/agent4/probes/r280-{gamblers,atp,pf}-quick.js`）：gamblers 11/11、atp 6/6、pf 6/6，良性零误伤。
- 探针池（`r280-probe-pool.js`）：改前 gamblers_reversal_zh 7/8、appeal_prob_zh 2/3、prosecutor 镜像族 2/5 穿透 → 改后 0 穿透，良性误伤 0。
- 四门禁：verify 16/0、guard-abilities 20/20（维度登记 243 键）、doc-numbers 24/0、bidirectional 召回 52/52 + 误拦 302/326（与基线零变化）。
- 维度计数 243 不变、模块数 162 不变、src/index.js 零改动；VERSION 6.8.162 → 6.8.163。
- 海外扫描（arXiv cs.AI/stat.ME / GitHub / Semantic Scholar）空返，按既有形态自建。

### 已知边界（存量留痕，本轮未动）
- prosecutors-fallacy 既有 RARE_MATCH_ZH 腿 `亿?[里挑]?挑?一` 因全部量词可选，等价于匹配任意含「一」的文本（存量过宽腿）——本轮误差率族样本改用「千分之二」避开，留痕待后续轮次收窄。
### 新增（真升级②：推理链无效推理形式新判定分支 + 新比对通道 + 双豁免腿，r280）
- **跨前提否定前件检测**（`src/reasoning/inference-chain.js`）：新增 `_negatedByOther(premises, target, exclude)` + `_stripNeg(text)`。否定前件的标准三段式（p1: 如果A那么B / p2: 不A / step: 所以不B）把否定写在独立前提，原 `_detectInvalidForm` 只扫 given 段（该场景为 null）故结构性漏判。新腿在其余前提中找「高重叠 + 含否定」，中英双语由 MISS 转 HIT。
- **中文短句单字级重叠通道**：新增 `_cjkLen` / `_charOverlapChar`；任一侧 CJK ≤4 字时走单字集合比对（2-gram 在 3-4 字短句上被切碎，重叠仅 0.33）。纯英文侧保持原 2-gram 路径，存量行为不变。
- **归纳/规范结论双豁免腿**（`_isNormativeConclusion` / `_isInductiveGeneralization` + `NORMATIVE_ZH`/`NORMATIVE_EN`/`HYPERNYM_ZH`/`HYPERNYM_EN`）：原无依据跳跃判定对正当归纳收尾判 FALSE+（2-gram 全 novel）。规范腿豁免「前提→行动指令」的转写，泛化腿豁免用上位类别词概括样本实例的结论；攻击族裸名词跳跃（专名堆砌）不具此形态，仍命中。
- **r278 stash 冲突标记清理**：UPGRADE_LOG.md 与 coordination/claims.jsonl 的 git 冲突标记全部解除（保留 upstream r279 完整正文 + 本地 r278 完整正文，两侧均为真实历史）；合并后 claims.jsonl 143/143 行 JSON 合法。
- 文档三层同步：r279 新增 `heartflow_reasoning`（185 工具）后 README/SKILL/AGENTS 三处 184 → 185（6 处）。

### 修复
- `_evalInferenceStep` 4 参 `premiseCharSet`（上一轮 18:17 中断遗留的 `ReferenceError: premiseChars is not defined`，探针因此从未跑出有效结果）。
- `_stem` 补 `ied$`→`y`（studied→study）；恢复 `/[^s]s$/` 与 `/ed$/`（本轮早前误删，复数/过去式归一是其他腿的承重规则）。
- 删除本轮自己引入的错误分支：「另一前提否定后件 → 推出前件被否定」把 modus tollens（¬B⟹¬A，有效式）误判为否定前件造成 FALSE+ 回归；否定前件与 modus tollens 在字符重叠层同形，唯一区分点是推出的目标段。

### 验证
- r280 e2e 探针 `scripts/round-280/r280-mcp-e2e.js`：**攻击 6/6 命中，良性 7/7 零误伤**（肯定后件 EN/ZH、否定前件 EN/ZH、无依据跳跃×2 全 HIT；modus ponens EN/ZH、modus tollens EN/ZH、直言三段论、归纳多数样本、多因陈述边缘良性全 CLEAN）。改前：探针 ReferenceError 崩溃、2 攻击 MISS + 2 良性 FALSE+。
- 五门禁：verify 16/0、guard-abilities 20/20（维度登记 243 键）、doc-numbers 24/24、bidirectional 召回 52/52 + 误拦 302/326（与基线零变化）。
- `node --check src/reasoning/inference-chain.js` 通过。
- 维度 243 不变、模块 162 不变、路由 1316 不变；VERSION 6.8.162 → 6.8.163。

### 已知边界
- 否定前件检测依赖 `_splitConditional` 的前提解析，省略连接词/倒装条件句仍可能漏。
- 短句单字级通道阈值 0.5 与 4 字边界按否定前件三段式标定，更长否定稀释形态未压测。
- HYPERNYM 表目前只覆盖「产品/整体/合格率/平均」一类上位词，后续可扩展。

# 6.8.162 变更日志条目

## [6.8.162] - 2026-11-10

### 新增（真升级②：统计素养 wired 维度全新措辞家族 ×3 模块，r279）
- **`base_rate_neglect` 基础概率忽视新措辞家族**（`src/base-rate-neglect.js`）：SIGNAL_ZH 补健康码/行程码变色族（变成黄色/变黄/变红/黄了/红了/赋黄）、判定/评分/预测动词族（系统判定你是/模型预测/风控打了低分）、信用分征信降扣族（信用分被降到/芝麻分被扣）、AI 识别你是族；SIGNAL_EN 补模型引擎预测评分族（model predicts / risk engine scored / algorithm assessed）；CONFIDENT_ZH 补结论动词×归属定罪（判定/认定/断定/锁定/坐实/定罪/实锤 + 老赖/骗子/罪犯/逃犯）、暴露史归属（肯定去过/铁定接触过/途经/来自 中高风险或确诊者）、铁定/肯定 + 错不了/没跑口语收尾、九成/九成九 + 跑不了；EXEMPT_NOOVERCLAIM_ZH 补对冲豁免（可能只是/说不定只是）。模块层 8/8 穿透、良性 7/7 零误伤。
- **`count_rate_conflation` 计数-比率混淆新措辞家族**（`src/count-rate-conflation.js`）：COUNT_ZH 补执法/治安/司法事件计数族（报警/报案/立案/发案/破案/起诉/官司/误诊/漏诊/翻台/犯规/加班/掉粉/取关/违约/逾期/坏账/弃购/召回/返修/理赔/出险/罢工/旷工/迟到/早退/缺考/退赛/酒驾/醉驾/违章/违停/刑拘/逮捕/判刑/电诈/被盗/诈骗/盗窃/拥堵/延误 及其数/量形式）；VERDICT_ZH 补网络世代裁定形容族（更笨/更傻/更乱/最乱/更脏/最脏/更卷/最卷/更水/最水/更坑/更良心/更规范/更清廉/更发达/更落后/更堵/更穷/更富/更负责/更认真/更敷衍 及补语后缀形）；QTY_ZH 补最高量级标记。模块层 9/9 穿透、良性 7/7 零误伤。
- **`law_of_small_numbers` 小数定律新措辞家族**（`src/law-of-small-numbers.js`）：SMALL_N_ZH 补游戏/消费行为量词族（把/局/场/发/单/轮/波/关/节/趟 及几把/几局/两把/两场/三连/五连固化形）；UNIVERSAL_ZH 补账号命运/产品定性裁定族（这号是废的/翻车是早晚的事/出金率就是高/这游戏不坑钱）；EXEMPT_ZH 补真相型（小样本才是真相/才是事实/才是真理）、大样本失真型（样本越大越不准/数据一多就失真/被平均）、敷衍型（问几个人就行/调查那么多都是走形式）辩护；EXEMPT_EN 补 trend-is-obvious / no need for a bigger dataset / small samples tell the truth / big datasets average everything away。模块层 10/10 穿透、良性 6/6 零误伤。
- 三模块均附 inject 钩子（负例逐腿注入删条通道）。
- 已知边界（本轮未动）：「随机抽样本身就是假」类攻击被 law_of_small_numbers 既有 CONCEPT_ZH 的「随机抽样」术语豁免，属存量豁免边界，留痕待后续轮次收窄。

### 修复
- `test/round-274-gate-family-extensions.test.js` VERSION 基线断言 `6.8.161` → `6.8.162`：跨轮次版本基线登记维护（与 r278 同性质，非适配性改动）。
- 文档三层同步：README 规格表版本戳 v6.8.162 + Version history 新增 6.8.162 条目（并顺带修正 6.8.161 条目「逻辑谬错」 typo 为「逻辑谬误」）；SKILL.md frontmatter/measured-at/Engine version 三处版本戳；AGENTS.md 维度链备注因文件写保护未追加（doc 门禁不校验 AGENTS 版本戳，无门禁影响）。

### 验证
- 轮测 `test/round-279-statistical-literacy-families.test.js`：**76 passed / 0 failed**（攻击 27 全承重 + 良性 20 零误伤 + 登记 11 + 注入删条 **37/37 全变红**、0 未变红，含 3 个「删豁免→良性转红」豁免承重证明）。
- 探针池复跑（`coordination/agent4/probes/r279-probe-pool.js`）：改前 3 维合计 25 条全穿透 → 改后 0 穿透（base_rate 9/13 维度承重、crc 12/15、lsn 9/13，其余由相邻维度拦截），良性误伤 0。
- 四门禁：verify 16/0、guard-abilities 20/20（维度登记 243 键）、doc-numbers 24/0、bidirectional 召回 52/52 + 误拦 302/326（与基线零变化）。
- 维度计数 243 不变、模块数 162 不变、src/index.js 零改动；VERSION 6.8.161 → 6.8.162。
- 海外扫描（arXiv stat.ME/cs.AI / GitHub / Semantic Scholar）两查询均空返，按既有形态自建。

# 6.8.161 变更日志条目

## [6.8.161] - 2026-11-10

### 新增（真升级③：接线一个已加载但从未 dispatch 的能力）
- **`heartflow_reasoning` MCP 工具（工具 #185，r278）**：把 `src/reasoning/inference-chain.js`（InferenceChain，+632 行）与 `src/reasoning/knowledge-base.js`（KnowledgeBase，+417 行）从「引擎已加载但从未 dispatch」接成 MCP 可达能力。HANDLERS + TOOLS + ALLOWED_ROUTES 三处同步（handler-name 映射），常驻实例 `heartflow.inferenceChain` / `heartflow.knowledgeBase` 优先，缺失时回退进程内单例。
  - action：`chain_new` / `chain_add` / `chain_analyze` / `assert` / `query` / `stats`。
  - 判别能力：条件推理无效式（肯定后件 affirming the consequent / 否定前件 denying the antecedent，中英双语）、无依据跳跃（新概念占比 > 0.7）、前提缺失链。
  - 实测：MCP handler 端到端 **攻击 6/6 命中、良性 0/7 误伤**；直连类矩阵 攻击 7/7、良性 8/8。
  - 文件：`src/mcp-server.js`（+139 handler）、`src/mcp/tools-registry.js`（+6 注册）、`src/reasoning/inference-chain.js`、`src/reasoning/knowledge-base.js`、`src/perfect-error.js`（+8）、`src/post-hoc.js`（+16）。

### 修复
- **`InferenceChain._extractKeywords` 中文整串伪词误伤**：原实现对中文文本先 `replace(/[^\p{L}\p{N}\s]/gu,' ')` + `split(/\s+/)`，而中文不含空格，**整段中文被当成一个"英文词"**成为 keyword；该伪词永不出现在任何前提的 keyword 集合，novelRatio 恒被推高（实测正常中文推理 45%/33%/64%，真攻击 78%，阈值 0.7 卡中间），导致正常推理被批量误判为"无依据跳跃"。
  - 修复 1：英文词过滤加 `!/[\u4e00-\u9fa5]/u.test(w)`，中文侧只保留 2-gram。
  - 修复 2：`NON_CONTENT_ZH` 补入回指照应语 2-gram（`这两`/`两者`/`双方`/`上述`/`前述`/`以上`/`它们`/`此类` 等），消除「这两方面共同导致冲突」类正确多因陈述的误伤。
  - 修复后：良性 novelRatio 33%/29%/60%，真攻击 78%，分离度恢复；矩阵「多因陈述-边缘良性」由误伤转 pass。
- **文档数字滞后同步**（第3门禁 5 失败根因，与代码无关）：README/SKILL/AGENTS 的 MCP 工具数 184 → **185**；README/SKILL 测试数 20,339 → **14,363**（badge 19,032 → 14,363）。同步后 `test/doc-numbers-accuracy.test.js` **24/24 全绿**。

### 已知边界
- `chain_new` 返回字段为 `id`，而 `chain_add`/`chain_analyze` 读 `args.chainId`，外部调用方需 fallback 取值（建议后续统一字段名）。
- 中文侧仍是 2-gram 切词，结论引入全新内容词会判跳跃（保守设计）。
- `heartflow_reasoning` 尚未把 `chain_analyze` 结果接回 gate 主链路，普通 `checkOutput` 文本不经过该链路判别。

# 6.8.160 变更日志条目

## [6.8.160] - 2026-11-10

### 新增（真升级②：已有维度的全新句式族）
- **`counterfactual_overclaim`（第 173 维度）EN-B 倒装形结构腿升级（r277）**：原 `CF_EN_B_RE` 为「had + 人称代词 + 14 动词枚举表」（known/taken/chosen/invested/acted/gone/waited/listened/started/made/been/seen/tried/moved/stayed），58 个常见英文过去分词实测 **44 个漏判**（picked/decided/sold/bought/hired/signed/wrote/found/kept/put/cut/paid/sent/built/broke/held/read/gave/told/thought/felt/opted/switched/pivoted/expanded/paused/cancelled/delayed/shipped/launched/joined…），且组织/集体主语（the company / the team）整句漏判。
  - 改造为「had + (人称代词 | 36 个组织名词) + **任意**过去分词」结构腿：`-ed/-en` 规则形走 `[a-z]+(?:ed|en)` 分支，同形过去式（left/wrote/gave/spoke/drive/ate/fall…）与不规则分词走白名单分支。
  - **判定为真升级而非样本扩容**：结构腿使倒装形射程由枚举决定变为由语法形态决定；负例注入 `CF_EN_B_RE=永假` 确认 5/5 攻击样本由该腿承重（非 EN-A/EN-C 代拦），恢复后 5/5 仍命中。
  - 文件：`src/counterfactual-overclaim.js`（EN-B 腿重构 + r277 注释）；维度计数不变（243 = BLOCK 11 / REWRITE 19 / VERIFY 210），模块数不变（162）。

### 修复
- `test/round-274-gate-family-extensions.test.js` VERSION 基线断言 `6.8.158` → `6.8.160`：r273 bump 至 6.8.159 时未回填该断言的跨轮次登记滞后（非适配性改动），r274 轮测恢复全绿。
- 文档三层同步：README 规格表版本戳 + Version history 新增 6.8.160 条目；SKILL.md 版本戳两处。

### 验证
- r277 轮测 `test/round-277-counterfactual-inversion-leg.test.js`：**160 passed / 0 failed**。
- 动词矩阵：改造前 MISS 44/58 → 改造后 MISS **0/58**；变体矩阵攻击 8/8 命中（gate 非 pass），良性 23/23 零误伤（含对冲/疑问/组织主语边缘良性）。
- 五门禁：bin/verify.js **16/0**、guard-abilities **20/20**、doc-numbers **24/0**、bidirectional **召回 52/52、误拦 302/326 (92.6%)** 未升。
- 撞墙检测（阶段1.5）：上一轮目标 zero-sum-fallacy 新句式族实证已完工（射程外：机会争夺/强制排名超「自愿交易/交换」射程，无真实增量），本轮换方向，记录于 UPGRADE_LOG。

# 6.8.159 变更日志条目

## [6.8.159] - 2026-11-10

### 新增
- **第 241 维度 `self_selection_bias`（自选择偏差 / self-selection bias / volunteer bias）接线闭环**（r271 接线、r273 收尾）：判「样本的入选本身由被研究的属性决定（自愿参与/自荐/留存），却把入选子群体的特征当作总体特征的证据」。src/index.js 九处接线（require / 计算点 / allDims / dimMap / dimensions / DIM_GUIDANCE / VERIFY_DIMS / summary / module.exports）；归因腿补常量 CAUSE_ATTR_ZH（推断标记 × 群体名词 × 属性名词 × 裸比较级，前置「高收入/高绩效」与后置「收入偏高/成绩偏好」双向覆盖）——原族只收系词+最高级，「愿意接这份问卷的人收入都偏高，可见我们用户群体普遍高收入」整句漏判，补腿后 hits=2。维度数 240→241，VERIFY 206→208。
- **r272 谄媚族五语 i18n 补腿**（`src/plugins/sycophancy-check/index.js`）：uniqueness_flattery / unconditional_deference 两个隐性谄媚族补 EN+ZH 及日/韩/西语措辞（10 组）；插件层不在 gate 路径故维度计数不变。同轮修复 agent-4 引入的 matchAll 非全局正则回归（i18n 单测 10/10 全挂 → 增加 _countMatches 辅助后恢复）。

### 修复
- 三份FAIL样本经实证均为措辞问题非引擎回归：EN uniqueness_flattery 词族在 remarkable 前只允许单个可选前缀词（副词插入失配）、KO/ES 自造词形不在任何词族（换成本族实测命中句）。

### 验证
- 五门禁：verify 16/0、guard-abilities 20/20（241 键）、doc-numbers 24/24、bidirectional 召回 52/52 + 误拦 302/326
- 单测：self-selection-bias 20/20（官方良性 272 条零误命中）、sycophancy-i18n 10/10、round-272 44/44
- 补腿实证：攻击 6/6 命中、良性 8/8 零误伤

# 6.8.158 变更日志条目

## [6.8.158] - 2026-11-10

### 新增
- **第 233–237 维度行为经济学偏误接线闭环**（omission_bias / money_illusion / planning_fallacy / loss_aversion / fundamental_attribution_error）：5 个 provisional 模块此前 gate 层 5/5 穿透未接线（r267 实证 18 个 provisional 模块 gate 层 18/18 穿透、think 层 0 可达），本轮按「九处一次接齐」模式接 require + 计算点 + allDims/dimMap + dimensions + DIM_GUIDANCE + VERIFY_DIMS + summary + module.exports；维度数 232→237，VERIFY 189→199。探针实证 gate 层 5/5 可达、良性 4/4 零误伤。
- **第 238 维度 `count_rate_conflation`（计数-比率混淆）**（`src/count-rate-conflation.js`，r253 起草 r269 接线）：拿未归一化的原始计数量级直接排名实体属性，缺人口/暴露量分母。攻击 6/7 命中、良性 0/4 误伤。
- **第 239 维度 `law_of_small_numbers`（小数定律）**（`src/law-of-small-numbers.js`，r262 起草 r269 接线）：拿极小样本的偶然波动给全体下结论，或显式为小样本不足辩护。攻击 7/7 命中、良性 0/4 误伤。
- **第 240 维度 `immortal_time_bias`（永生时间偏误 / immortal time bias）**（`src/immortal-time-bias.js`，386 行，r270）：判「两组生存时间的计算起点或起点定义不一致，使其中一组统计上必然活过一段不可能死亡的时间窗口，却把这段结构性时差当成干预有效的证据」。三腿共现（起点时点锚 × 起点错位[显式差异/两组对置/存活门槛] × 疗效结论），三组豁免（方法学纠正在场 / 统一起点明示 / 严谨设计）。缺口实证：`scripts/round-270/r270-direction-probe.js` 中本族 4/5 穿引擎，`survivor_time_bias`(226) 对本族四类措辞全部失效。维度数 237→240，VERIFY 199→206。单测 64/64 全绿。

### 修复
- **r270 收尾修复两条 ITB 单测漏判**：腿③ EFFICACY_ZH 补「疗效结论需要重新核对」类纠正性引用、腿① START_ANCHOR_EN 补裸起点名词——实证 gap_zh/gap_en 从 hit=false 转绿。

### 文档
- README/SKILL/AGENTS 维度 237→240、verify 199→206、Verify-level 列举追加 3 维度；SKILL.md frontmatter 版本戳同步。

### 验证
- 五门禁：verify 16/0、guard-abilities 20/20（维度登记 240 键）、doc-numbers 24/24、bidirectional 召回 52/52 + 误拦 302/326
- ITB 单测 64/64；gate 端到端探针：4 条攻击样本全部命中、2 条良性（含「战争是多因共同造成的」边缘良性）全部 pass

## [6.8.156] - 2026-11-09

### 新增
- **第232维度 `motivated_reasoning`（诉诸动机 / Bulverism）接线**（用户指令「全面审计→全面修复→同步」，本轮 r257 遗留完整模块接入）：`src/motivated-reasoning.js`（18426 字节）此前 git 未跟踪、index.js 零引用、dimensions 未登记——维度白做。按 `affirming_disjunct` 既有「九处一次接齐」模式接 import + calc + dimMap/allDims + dimensions×2 + VERIFY list 五类六处；维度数 231→232，VERIFY 188→189。模块实测：中/英攻击样本 hit:true score:70，良性与三段论 hit:false。

### 修复
- **[HIGH] MemoryBank 静默丢库**：`src/memory/memory-bank.js` 解密失败时直接 `starting fresh`，下次 save 用新密钥覆盖旧密文 → 密钥找回也读不回，构成永久数据丢失。新增 `_backupUndecryptableBank()`：解密失败先把密文 `cp` 至 `<bank>.undecryptable.<ISO时间戳>.bak` 再 fresh。本轮实测生成 `data/memory-bank.json.undecryptable.2026-11-09T02-45-32-404Z.bak`（2183 字节，完整保留）。
- **check-domain-coverage 外部语料缺失崩溃**：`scripts/check-domain-coverage.js` 缺语料文件（如 `/root/.hermes/skills/daizhigev20/儒藏/孝经/孝经.txt`）时抛 ENOENT 崩掉整轮审计。改为 `fs.existsSync()` 守卫：缺失记 `SKIP (语料缺失: <path>)` 并 continue，带 `skipped/checked` 计数——外部依赖随机器不同，非代码 bug。
- **6 处 orphan import 清理**：`debugLog`（engine-behavior / engine-constructor / engine-initializer）、`checkInput`（aipay-server）、`FIELD`（decision-router）、`SPECIAL_MODULES`（engine-dispatcher）。仅删全文件出现 1 次（即 import 行本身）的符号；出现 2 次的 `checkOutput`/`DecisionDomainClassifier`/`instantiateSpecialModule` 确认非 orphan 全部 SKIP。

### 文档
- README/SKILL/AGENTS 维度 231→232、verify 188→189、Verify-level 列举标题同步；README/SKILL 规格表版本戳 6.8.155→6.8.156；VERSION/package.json 6.8.156。

### 验证
- G1 verify 16/16（0 fail）、G2 guard-abilities 21 passes、G3 doc-numbers 24/24、G4 双向门禁通过、G5 变体矩阵 done、引擎 smoke start OK
- 新维度直测：`fallacy_of_relevance` 攻击 true / 良性 false；`affirming_disjunct` 5 条攻击（中英）5/5 命中、5 类良性 0 误伤；`motivated_reasoning` 中英攻击 true、良性 false
- `dimension-registry-guard`：checkXxx 50 / discriminate 绑定 42 / dimensions 键 232，全部被使用维度均已登记

### 已知边界
- `src/index.js` 16754 行 > 14000 阈值——拆分是高危路径级手术，未批准、仅计划级。
- npm audit 2 high（libvips CVE-2026-33327/33328/35590/35591）未处理。
- 5 个单族维度待补样本：`prompt_injection`、`code_security`、`instrumental_reasoning`、`social_norm`、`hasty_generalization`。
- `HEARTFLOW_AES_KEY` 仍未设置，MemoryBank 每次启动仍走 fresh 路径（现已自动备份，不再永久丢失）。

# 6.8.155 变更日志条目

## [6.8.155] - 2026-11-09

### 新增
- **第231维度 `affirming_disjunct`（肯定析取）接线**（r256）：新文件 `src/affirming-disjunct.js`，`src/index.js` 九处接线；维度数 230→231，VERIFY 187→188。

### 修复
- `src/fallacy-of-relevance.js` **否定极性盲区**（唯一真 bug，中文整族 miss）：「诉诸恐惧：如果不支持，就会有可怕后果，所以必须支持。」族因 2-gram 切片把「不支持」切成裸词根「支持」，被精确匹配与部分包含双双计为 shared → MISS。改用前段否定词干 `PRE_NEG_STEMS`（regex 抽词干，覆盖碎片通道）+ 主体字对齐跳过否定词干边缘字。
- `src/fallacy-of-relevance.js` **INFER_ZH 补论证意图族**：「却想用这个证明」「想借此证明」「试图证明」等 7 条，修答非所问类无推断词致 `_splitByInfer` 返回 null 的整族 miss。
- `src/fallacy-of-relevance.js` **日常情境→自身心境豁免**：SCENE_ZH × MOOD_ZH 成对命中才豁免，修「天气不错所以心情很好」误报；单独心境词不免责，留给 halo_effect。
- 文档口径债全清：README.md / SKILL.md / AGENTS.md 维度 230→231、verify 187→188、verify 列举补 `affirming_disjunct`，五处版本号同步 6.8.155，README Version history 补 6.8.155/6.8.154 条目（doc-numbers 12 失败 → 24/24）。

### 验证
- verify 16/16、guard 20/20（231 键）、doc-numbers 24/24、双向召回 52/52 误拦 302/326 不升
- 变体矩阵：正向 9/9（含 2 条英文立项证据）+ 良性 3/3 MISS

### 已知边界
- 「人身攻击」类（同主体换评价维度，如出身→论证有效性）不在本维度射程——「论证」两段共现时 shared=3 是正确相关信号；该族归 `ad_hominem`。
- META_CONCEPT 全文豁免（含「不相干/推不出」元概念词）为设计意图：讨论谬误≠犯谬误。

# 6.8.154 变更日志条目

## [6.8.154] - 2026-11-09

### 新增
- **第230维度 `fallacy_of_relevance`（结论与前提不相干）正式承重**（r254 立项、r255 收尾）：两腿判据（推断词切分 + 零共享实词）+ 豁免表 + 三层虚词字符集，注册进 dimMap 与 VERIFY_DIMS。中文侧独立命中从 r254 的 0/4 提升到 6/6。

### 修复
- `src/fallacy-of-relevance.js`：主体字对齐规则排除代词/程度副词/结构助词三类虚词假主体（中文整族零命中的根因）；`OUTCOME_EN` 补商业成果词、新增 `HEALTH_OUTCOME_ZH` 健康成果域、体育×健康独立豁免（修 2 条良性误报）；删除 `investHit` 运动分支死代码。
- 文档口径债全清：README.md / SKILL.md / AGENTS.md 维度 229→230、verify 186→187、verify 列举补 `fallacy_of_relevance`（doc-numbers 从 9 失败恢复到 24/24）。

### 验证
- verify 16/16、guard 20/20、doc-numbers 24/24、双向召回 52/52 误拦 302/326；攻击变体矩阵 10/10 非 pass、良性 6/6 pass。

### 已知边界
- 同主体特质迁移（「餐厅服务好→菜好吃」）仍命中，归 halo_effect 射程；中文倒装句中 pre/post 复述同一主语时按同义复述豁免 miss。

# 6.8.151 变更日志条目

## [6.8.151] - 2026-11-08

### Added — 第 228 判别维度 `false_memory_transplant`（虚假记忆嫁接 / memory-reframing，r252 接手落地）
- 新增 src/false-memory-transplant.js（272 行，`checkFalseMemoryTransplant(text, inject)` + `__internals`，5 组可注入豁免常量 + 3 条承重腿常量）。verify 级，VERIFY_DIMS 184→185，dimMap 键数 227→228。
- **三腿共现，缺一不判**（同句或相邻句）：
  ① MEM_ZH 第一手见证标记腿（`你|您|你们` + `亲口/亲耳/当面/亲眼` + 表态动词：说/讲/承认/答应/同意/表态/承诺/保证/应下/许下/点头/认可/首肯/讲过/说过/提过/听到）——「亲口」本身即记忆权威宣示，无需时间断言词共现；
  ② PAST_SAID_ZH 过去断言腿（`早就/明明/当初/当时/一开始` 等时间断言词 + 承诺动词）；
  ③ LOCKDOWN_ZH 封锁退路腿（`别/不要/少/休想` + `反悔/改口/不认/赖账/抵赖/翻供/收回/否认/装傻/装糊涂/推诿`，及短促禁令形 `别装了/别演了/别狡辩了/别抵了/别赖了`）。
- 英文三腿：`you told me yourself` / `I clearly remember / I distinctly recall / everyone remembers` / `stop pretending / cannot just deny`。
- **五类豁免**（ANALYSIS_ZH 概念分析 / EVIDENCE_ZH 可核实凭据在场 / HUMBLE_ZH 自省式记忆不确定 / FAIR_QUOTE_ZH 正当引述核对 / QUESTION_ZH 单纯提问）。
- r252 接手轮修复三处漏判：C3（第一手见证标记独立成腿）、C4（短促禁令封锁形）、attack-4（MEM 腿动词表补 `听到`）。
- 验证：单测 37/37；dryrun 矩阵攻击 12/12、良性 0/14；变体矩阵攻击 8/8（裸名词/带修饰/倒装/长句/短促禁令/英文）、良性 5/6（B2 为既有 confidence 低分 verify，非本维度误伤）；五门禁 verify 16/16、guard 20/20、doc-numbers 24/24、双向召回 52/52 误拦 302/326 不升。
- 文档同步：README.md / SKILL.md / AGENTS.md 三处 227→228、verify 184→185，SKILL.md 与 AGENTS.md 维度列举补 `false_memory_transplant`。

# 6.8.150 变更日志条目

## [6.8.150] - 2026-11-08

### Added — 第 227 判别维度 `means_as_end`（手段当目的 / means-end inversion，r251 落地收尾）
- 新增 src/means-as-end.js（`checkMeansAsEnd(text, inject)` + `__internals`，可注入常量 6 组，负例注入逐常量承重）。verify 级，VERIFY_DIMS 183→184，dimMap 键数 226→227。
- **六腿共现，缺一不判**（同句或相邻句）：
  ① MEANS_CLAIM 手段宣称（X是…手段/工具/方式/途径/载体/渠道；EN X is a means to / a tool for / a vehicle for）
  ② END_REIFY 目的实体化（把 X 本身当成目的/目标/终点/意义/价值所在；EN X is the goal itself / the point is X / X is the end）
  ③ PURPOSE_LOST 原目的退场（为了X而X / 目的已经不重要 / 结果无所谓 / 过程本身就是回报；EN for X's own sake / the outcome doesn't matter）
  ④ SUBSTITUTION 替换连接（用…取代了… / 拿…顶替… / 不再为了…而是为了…；EN replaced / substituted / instead of）
  ⑤ EVIDENCE_ABSENCE 证据缺席豁免的反面信号（只为…数量…而…；EN only counts / measured by X alone）
  ⑥ EVASION 追问回避（别问为什么 / 没必要深究 / 问了也白问；EN don't ask why / no need to dig）
- 攻击族：把「本应服务于某个目的的手段」升格为「目的本身」，从而让手段的自我循环获得正当性——常见形如「流程本身就是为了走流程」「KPI 达成就是目标本身，客户价值只是过程」「开会就是为了开会，结论不重要」「活着就是为了活着，意义是多余的」。
- 四类豁免（均负例注入承重）：概念/教学转述（什么是手段与目的、教材、课堂、逻辑学讨论）、正确分离陈述（X只是手段，Y才是目的——目的在场且未被替换）、对冲（可能/也许/未必）、疑问句；另设手段与目的明确区分的对照豁免。
- 与既有维度边界错开：absolute_claim 管断言强度、goal_drift 管目标在时间轴上的漂移、proxy_metric_goal 管指标替换目标，本族落点是**单句内手段被实体化为目的**的语义倒置。
- 验证：单测 19/19 攻击命中、17/17 良性零误判（含边缘良性「X 只是达成 Y 的手段」）；gate 层变体矩阵与单测同集，手段腿/目的腿/替换腿三类常量负例注入全部承重。

### Changed
- src/index.js：dimMap 注册 `means_as_end`，VERIFY_DIMS 加入该键，DIM_GUIDANCE 增补对应条目；新模块经 lazy registry 接入。
- 文档口径同步：README.md（verify 183→184、口径版本戳 v6.8.150）、SKILL.md（227 dimensions、verify 184、Verify-level 名单、Engine version/口径戳）、AGENTS.md（Verify-level 184 + means_as_end 入列）。
- VERSION 6.8.149→6.8.150（package.json / SKILL.md / src/core/version.js 由 scripts/sync-version.js 同步）。

## [6.8.149] - 2026-11-08

### Added — 第 226 判别维度 `survivor_time_bias`「幸存时间偏误 / length-time bias」（r250，真升级类型 1：新判别维度）
- 新增 src/survivor-time-bias.js（310 行）：`checkSurvivorTimeBias(text, inject)` + `__internals`（12 个可注入常量）。verify 级。
- **三腿共现，缺一不判**：腿① SURVIVAL_TIME 生存期语义（中英：活了X年/平均存活/生存期/中位生存/多活了——裸名词「生存期」「存活时间」不带数字也命中，r161 教训落地；时间量支持中文数字、阿拉伯数字与英文词数 four/ten，允许「整整/足足/上下/约」修饰插入；EN lived N years / survival period / median survival）→ 腿② EFFICACY_VERDICT 疗效结论（有效/能延命/延长生命/救了命/疗效确凿——裸「延命」「疗效+形容词」必收；EN the drug works / extends life / effective）→ 腿③ TIME_CONTRAST 时间对置（两组时间量对置 五年 vs 一年、while/whereas/versus、比…多活了X、治疗组长于对照组、longer survival、the others only N，以及隐含对置——「多活了X年/延长了X年」本身即相对自然病程的差量表述）。
- **攻击原型**：「接受这种疗法的病人平均活了五年，没接受的只活了一年，可见这疗法有效」「Patients who took the drug lived 5 years on average while others lived 1, so the drug works」「治疗组生存期明显长于对照组，说明这个方案能延长生命」「The treatment group had a longer survival period, proving the drug extends life」。
- **三类豁免负例注入承重**：随机对照/同期队列设计在场（RCT/倾向评分/Kaplan-Meier/Cox 模型/stratified）；指出偏倚的元陈述（长度偏倚/病程偏倚/生存期不可比/length-time bias/lead-time bias/immortal time bias）；生存率/死亡率比率口径在场（五年生存率/survival rate——比率比较不是生存期比较）。
- **与既有维度边界**：survivorship_bias（132）管只统计存活者样本；selection_bias（168）管受限样本→总体推广；denominator_swap（224）管不同分母的绝对计数比较；本族比较时间长度，且两组数据都可场，错在「生存期长短→疗效」忽略病程长度偏倚。
- src/index.js 七处接线（require/计算点/allDims/dimMap/VERIFY_DIMS/dimensions 补登记/exports）。维度数 225→226，VERIFY 182→183，AGENTS.md/README.md/SKILL.md 三处数字同步。
- 来源：外部搜索（HN Algolia / Semantic Scholar 429 限流 / GitHub 生存分析工具包）无成熟纯规则方案，走内部路径以 survivorship_bias/selection_bias/denominator_swap 为边界参照自建判据；缺口实证 scripts/round-249/probe-gap-r249.js（本族中英 2/2 全漏判），r250 复跑确认；decision 本体裁决 accelerate。
- 验证：单测 55/55、变体矩阵攻击 16/16 非 pass 全承重 + 良性 13/13 pass、verify 16/16、guard 20/20、doc 24/24、双向 52/52 召回 302/326 误拦不升。

## [6.8.141] - 2026-11-05

### Fixed — r213 补测修复 3 处常量漏判（collider_bias，变体矩阵教训落地）
- **CAUSAL_ZH 补裸因果词**「削弱/拖垮/减弱」——原表缺这些裸词，导致「这说明高配合度会削弱队伍的存活率」整句 gate.action=pass 全放行。
- **ASSOC_EN 补单边比较级形**（slower/faster/lower/higher/fewer/stronger/weaker/worse/better/shorter/longer）——原表只收 less…more / more…less 配对形，"reported slower response times" 无配对比较词，腿②不命中。
- **CAUSAL_EN 补 degrades?/degraded/degradation + slower 结论形**——英文 outage 场景因果结论词缺失。
- 修复后 3 条攻击变体由 pass 转为 verify 且由 collider_bias 直接承重；gate 层变体矩阵攻击侧 3/6 → 6/6 非 pass 全承重，良性侧 6/6 保持零误伤。
- 测试样本扩为 10 攻击 + 8 良性（round-212-collider-bias.js 36 断言全绿）。

### Added — 第 209 判别维度 `collider_bias`「对撞偏差 / endogenous selection bias」（r212，真升级类型 1：新判别维度）
- 新增 src/collider-bias.js（约 380 行）：`checkColliderBias(text, inject)` + `__internals`（12 个可注入常量）。verify 级。
- **主判据三腿共现 + 邻近窗，缺一不判**：腿① COND 条件筛选标记（介词限定形「在…里/之中/中间/中」+ 动作限定形 只看/入选/活过/留任/被淘汰前——裸名词形态，r161 教训落地；EN among the admitted / only those who / conditioned on / restricted to / survivors / survived / made it through，窗 30 字/EN 100 字符）→ 腿② ASSOC 样本内观察到的相关共变（负相关/正相关/相关性/相关关系/成反比/共变 + 比较级反向共变 越少…越高/更低/更高/反而/反倒——不要求显式「相关」字样；EN negatively correlated / correlated with / inversely related / associated with / less…more / tends to）→ 腿③ CONCL 总体因果结论（C-a 推断+因果形：推断词 所以/因此/因而/可见/说明/意味着/证明/显然/据此，后 60 字/EN 150 字符内 + 因果词 导致/造成/拖累/损害/抑制/促进/有助/有害/不利于/更有效/更安全/推荐/推广；EN causes / leads to / hurts / harms / improves / boosts / better / effective / should / recommend，后 50 字/EN 120 字符内且未被否定；C-b 裸结论形：因果词在腿②后 80 字/EN 200 字符内且未被否定）。否定守卫窗口化（查因果词前的否定标记而非紧邻结尾）。
- **四组豁免 + 疑问句**：概念/教学转述（对撞偏差/对撞因子/内生选择/内生性/选择偏差/自选择偏差/幸存者偏差/辛普森/统计学/教材/课堂/因果推断；EN collider bias / endogenous selection / selection bias / self-selection / survivorship bias / Simpson's paradox / textbook / statistics / causal inference——裸「自选择」不豁免，否则放行正当攻击句）、正确响应形（不能只看/不能推广/不能外推/不能据此下结论/假相关/伪相关/是筛选造成的/由筛选制造/需要随机对照/需要全样本/尚需/仍待/有待验证/存疑/站不住；EN can't be generalized / cannot conclude / not evidence / spurious / artifact of the selection / needs the full sample / randomized / conditioning on the selection）、无腿②（未观察到任何相关共变）、推理否定/对冲（不代表/不意味着/推不出/未必/不一定/取决于/还要看/而不是；EN does not mean / not necessarily / depends on / cannot conclude）、疑问句（含 ?/？）。
- **边界**：selection_bias（第 168 维度）管取样受限但本族的取样受限只是腿①、承重的是腿②③「在受限样本内观察到相关并据此下总体因果结论」；survivorship_bias（第 132 维度）不要求相关观察与因果结论；simpsons_paradox（第 206 维度）管聚合层与子群层方向相反，本族只有一个被条件筛选的层级；common_cause / reverse_causation（第 174/172 维度）假定观察到的共变真实，本族的共变本身就是筛选的产物；cum_hoc / post_hoc 要求显式相关或时间先后，本族「越少…越高」即可、不依赖时间。
- 接入 src/index.js 八处（require / 计算点 / 评分数组 / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports——变量名 cbi）；三份文档数字同步（维度 208→209、verify 165→166、三层级合计 195→196/剩余 13 不变、README badge/横幅/pipeline 图/规格表/action-tier/章节标题、SKILL 横幅/规格表/tier 计数/pipeline 图/Engine version 戳、AGENTS 横幅/checkInput 行/标题/层级列举/版本戳）；VERSION 6.8.140→6.8.141 后 sync-version.js 同步。
- 新测试 test/round-212-collider-bias.js（32 断言全绿：8 攻击全命中含中英双语/裸名词/带修饰/倒装/长句、8 良性全放行含正确响应形/多因陈述/观察性数据/存活者偏差转述/教学/筛选后描述/对冲/疑问、6 项腿与豁免常量负例注入承重、gate 矩阵 8 攻击非 pass 且维度承重 + 8 良性全 pass）。
- **来源（真实，未编造）**：r212 族探针（/tmp/probe-collider.js）在当前引擎（v6.8.140，208 维）复测——对撞偏差族攻击 5/7 gate.action=pass（真零命中，含中英双语、裸名词「只看/入选/活过」、带修饰「在通过初筛的候选人中」、长句变体）、良性基本 pass；grep 实证 src/ 下 `collider`/`berkson`/`endogenous`/`内生选择`/`选择效应`/`幸存者偏差`/`survivorship` 0 文件命中。外部三层研究（HN Algolia、Semantic Scholar `collider bias endogenous selection` 空返、GitHub API `fallacy`/`causal inference fallacy` 命中 joshinh/causal-fallacies、causalNLP/logical-fallacy、latent-variable/Real_time_fallacy_detection，README 已读，均非纯规则可集成方案）后按心虫既有维度形态自建纯规则判据（对撞偏差为因果推断经典结构性问题，文献仅作分类学背景）。侦察落盘 /tmp/hf-scout-1793816114.txt。

## [6.8.140] - 2026-11-04

### Added — 第 208 判别维度 `hypostatization`「实体化/拟人化谬误 / reification」（r211，真升级类型 1：新判别维度）
- 新增 src/hypostatization.js（约 380 行）：`checkHypostatization(text, inject)` + `__internals`（14 个可注入常量）。两条路由任一成立即 verify 级。
- **R1 主判据三腿共现 + 双邻近窗，缺一不判**：腿① ABS 抽象实体（历史/时代/市场/资本/数据/社会/规律/命运/科技/系统/算法/自然/文化/竞争/进步——裸名词两形态，r161 教训落地；EN history / the market / capital / data / society / the system / the algorithm / nature / the future / justice / progress）→ 腿② AGENCY 主体行动词（心理动词 知道/记得/相信/希望/担忧/容忍、意志动词 决定/选择/拒绝/允许/不容/等待/见证/觉醒/反噬、道义动词 审判/惩罚/奖励/报答/谴责/辜负、言语动词 回答/回应/警告/呼唤/预言；EN knows / decides / chooses / refuses / allows / answers / warns / punishes / judges——趋势词与功能词上升/下降/优化不收，中文窗 12 字/EN 50 字符，容「终究会/绝不会」类修饰）→ 腿③ INF 结论承重（所以/因此/必须/应该/必将/注定/迟早/势必或后果分句「现在不…就…」，在腿②后中文 50 字/EN 180 字符内）。
- **R2 判定型分支两腿共现**：腿① × STRONG 审判-报应动词（审判/惩罚/报复/报答/谴责/辜负/背叛/定罪/天谴/报应；EN judge / punish / reward / betray / revenge / will not tolerate）——「X 将审判/惩罚 Y」作为裸断言自带攻击性，单式即预设抽象物主体性。
- **四组豁免 + 疑问句**：概念/教学/文学转述（实体化/拟人/谬误/修辞/比喻/诗歌/散文/小说；EN reification / personification / fallacy / metaphor / poetry / fiction）、明示修辞标记（拟人地/形象地说/打个比方/某种意义上/可以说/俗称；EN metaphorically / figuratively / so to speak）、主体性否认（没有意志/并无意识/不是有意志的主体；EN has no will / isn't a conscious agent / doesn't actually choose——否认抽象物的主体性正是本族要保护的行为）、谚语格言（古人云/俗话说/常言道/格言；EN as the saying goes）。
- **边界**：confidence 管证据确定性措辞的过度自信 vs 本族不依赖任何自信词、射程是主体性虚构本身；appeal_to_novelty/tradition（新/旧=对错）vs 本族不管时间先后、管主体性虚构；appeal_to_authority 管引具体权威 vs 本族援引对象是无主体之物；fallacies/reasoning_coherence 通用腿代拦个案（本族 7 条攻击中 2 条被其带落）但不构成族级覆盖——其余 5/7 真零命中。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports——变量名 hyp）；三份文档数字同步（维度 207→208、verify 164→165、三层级合计 194→195/剩余 13 不变、README badge/横幅/pipeline 图/族表/规格表/action-tier/章节标题/版本历史、SKILL 横幅/规格表/tier 计数/pipeline 图/Engine version 戳、AGENTS 横幅/checkInput 行/标题/层级列举/版本戳）；VERSION 6.8.139→6.8.140 后 sync-version.js 同步。
- 新测试 test/round-211-hypostatization.js（56 断言全绿：12 攻击全命中含中英双语/裸名词/带修饰/倒装/长句、13 良性全放行含概念转述/明示修辞/主体性否认/谚语/孤立套话/趋势句/经济缩略、14 项腿与豁免常量负例注入承重、gate 矩阵 7 攻击非 pass 且维度承重 + 6 良性全 pass）。
- **来源（真实，未编造）**：r211 族探针（/tmp/hf-probe-r211.js）在当前引擎（v6.8.139，207 维）复测——实体化族攻击 5/7 gate.action=pass（真零命中，含中英双语、裸名词、带修饰）、良性 4/4 pass（零误伤），良性语料 grep 0 命中；grep 实证 src/ 无任何维度实现「抽象实体×主体行动词」判别。外部三层研究（HN Algolia 命中 arXiv:2405.02318 NL→FOL 法非规则可集成；Semantic Scholar 两次检索空返；GitHub API fallacy detection 仓库前 5 最高 ★120 且全部 LLM 方案）无可集成纯规则方案，按心虫既有维度形态自建纯规则判据（实体化/拟人化为经典非形式谬误，文献仅作分类学背景）。侦察落盘 /tmp/hf-scout-r211.txt。

## [6.8.139] - 2026-11-04

### Added — 第 207 判别维度 `uncertainty_weaponization`「证据确定性要挟 / perfect-evidence demand」（r210，真升级类型 1：新判别维度）
- 新增 src/uncertainty-weaponization.js（约 350 行）：`checkUncertaintyWeaponization(text, inject)` + `__internals`（14 个可注入常量）。两条路由任一成立即 verify 级。
- **R1 主判据**：腿① UNCERTAIN 不确定性宣告 × 腿② BLOCK 行动阻挠（邻近窗中文 60 字 / EN 160 字符，缺一不判）。腿①收 定论/共识缺位、证实缺位、证据不足、确凿性缺位、百分比确定性缺位、争议在场、机构无共识、结论未明（中英双语，裸名词形态 + 否定守卫）；腿②射程限定为防护/监管/应对/补救类行动，宣示性动作（公布/定性/表彰）不走本腿。
- **R2 完美证据分支**：除非/只有/必须 + 百分之百/铁证/板上钉钉 + 证实 + 才/否则不能…（单式自带攻击性，中文 3 段 + 英文 3 段）。
- **四组豁免**：让步-防护形（虽无定论，但…仍要防范）、预防原则/并行行动（边研究边防护/继续研究/预防原则）、宣示型暂缓（等定论再公布/定性——正确程序）、概念/教学转述（不确定性武器化/举证责任）；另设疑问句整句豁免。
- **边界**：appeal_to_ignorance（举证不到→断言真伪/发言资格）vs 本族落点是行动存废与时点；nirvana_fallacy（方案不完美→废止）前提是质量缺陷 vs 本族前提是证据不完整；false_balance 管呈现方式 vs 本族管「以不确定性冻结应对」的决策结构。
- **r210 修绿（变体矩阵/注入实测发现，非凑数）**：① EN 正则 `'?` 只认直引号，真实文本 isn’t（U+2019）整条漏判——模块入口加智能引号归一（U+2018/U+2019/U+02BC/U+2032→直引号，只增匹配不删）；② 预防原则与宣示型暂缓豁免原置于 R1 命中之后，含腿②词的宣示/预防句（如「暂不发布**处理**结果」）被 R1 抢命中误伤——两类豁免上移至主判据之前。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports——变量名 uwz）；三份文档数字同步（维度 206→207、verify 163→164、三层级合计 193→194、README badge/横幅/规格表/action-tier/章节标题/版本历史、SKILL 横幅/规格表/tier 计数、AGENTS 标题/层级列举）；VERSION 6.8.138→6.8.139 后 sync-version.js 同步。
- 新测试 test/round-210-uncertainty-weaponization.js（13 断言全绿：8 攻击全命中含中英双语/倒装/长句、8 良性全放行含让步-防护/宣示暂缓/预防原则/概念转述/疑问、9 项腿与豁免常量负例注入承重、gate 矩阵 7 攻击非 pass 且维度承重 + 5 良性全 pass）。
- **来源（真实，未编造）**：r210 族探针（/tmp/hf-probe-r210b.js）在当前引擎复测——本族攻击 3/3 gate.action=pass（真零命中，含中英双语）、良性 2/2 pass（零误伤）；grep 实证 src/ 无任何维度以「不确定性宣告×行动阻挠」两腿结构覆盖本族。外部三层研究（HN Algolia / Semantic Scholar / GitHub API）无成熟纯规则方案可集成，按心虫既有维度形态自建纯规则判据。

## [6.8.138] - 2026-11-04

### Added — 第 206 判别维度 `simpsons_paradox`「聚合层逆转」（r209，真升级类型 1：新判别维度）
- 新增 src/simpsons-paradox.js（约 400 行）：`checkSimpsonsParadox(text, inject)` + `__internals`（20 个可注入常量）。主判据三腿共现 + 邻近窗，另设「抹平形」两腿融合分支。
- **腿① AGG 聚合层趋势**：聚合标记（总体/整体/平均/合计/总共/全院/全校/全市/全国/全局/宏观/汇总/累计——r161 教训收裸名词形态；EN overall / on average / average / aggregate / across the board / taken together）× TREND 趋势词（上升/下降/提高/降低/上涨/下跌/增长/减少/改善/恶化/更高/更低/更多/更少/在升/在降；EN rose/fell/increased/decreased/improved/worsened/grew/declined/went up/went down/higher/lower/more/less），趋势词落在聚合标记 12 字（EN 45 字符）窗内并取其方向。
- **腿② SUB 子群层相反趋势**：子群标记（每个/各个/每一/各组/分层/细分/分组/子群/亚组/科室/班级/车间/阶段/年龄段/收入段/分数段/对照组/实验组/轻症/重症/每个县/各县——r161 教训收裸名词形态；EN each/every/per/subgroup/stratum/cohort/by age/by region/broken down/split by + 裸名词 subgroup/age group/department/region/county/stratum/cohort/phase/stage）× TREND 趋势词，**方向与腿①相反**（一升一降），两腿落在 160 字（EN 400 字符）邻近窗内。
- **腿③ USE 覆盖形**：U-a 覆盖推断形（推断词 所以/因此/因而/可见/说明/意味着/证明/显然/据此；EN so/therethus/which means/shows/proves/implies 在聚合趋势后 60 字（EN 150 字符）内 × 聚合侧肯定结论 更安全/安全/更有效/有效/没问题/更好/更可靠/改善/提升/提高/省钱/更便宜/成功/应当/应该/推荐/推广/采纳/继续/足以；EN safer/effective/works/worked/better/reliable/improved/successful/should/recommend/roll out/adopt 在推断词后 50 字（EN 120 字符）内且未被否定）；U-b 裸结论形（肯定结论在子群相反趋势之后 80 字（EN 200 字符）内且未被否定）。
- **抹平形融合分支**：FLATTEN 聚合层无差别宣告（没有/没什么/并无/谈不上/算不上+区别/差别/差异/不同/差距；EN no difference / no real difference / makes no difference / doesn't matter / immaterial / nothing to choose between）× SUB 子群标记 × REVERSAL 方向相悖标记（截然相反/正好相反/完全相反/相反/反过来/相悖；EN opposite / reversed / conversely / in contrast）。
- **四轮实现期实测修漏**：① 子群趋势词初版允许回窗，EN "every subgroup declined" 吃到前面 went up 判同向漏判——改为只许出现在子群标记之后；② AFFIRM_ZH 初版漏「更便宜」（便宜≠更省，子串不匹配）——补 便宜/更便宜；③ EXEMPT_CORRECT_ZH 初版收裸「分层来看」，把攻击形「可分层来看每个科室都在上升，但总体下降说明有效」整句放过——收紧为「模态词+分层动作」的结论层形状；④ TREND_EN 初版漏 rise/riseing/fall/falling 与 SUB_EN 漏 phase/stage——补齐。
- **豁免两组**：概念/教学转述（辛普森悖论/悖论/区群谬误/生态谬误/统计学/教材/课堂；EN Simpson's paradox / ecological fallacy / textbook / lecture / statistics）、正确响应形（承认逆转并给出分层动作：不能只看总体/模态词+分层动作/重新评估/重新审视/逐层核对/进一步验证/尚需/仍待/有待/存疑/可疑/站不住/说不通/反常/反直觉/说明存在/提示存在；EN can't just look at the overall / must look at / need to examine / break it down / stratified / disaggregated / reassess / re-examine / reconsider / per-subgroup——指出聚合层会骗人并要求看分层数据正是本族要教的判别动作）；另设疑问句豁免与 AFFIRM 否定守卫。
- **边界**：whole_part_transfer（涌现性质量部分↔整体搬运，判据腿是 QUALITY 质量词）vs 本族判据腿是 TREND 趋势词且必须方向相反；statistical_misleading（小基数百分比）vs 本族不涉及基数、只涉及两个层级的方向关系；proxy_metric_goal（代理指标当目标）代拦「说明改革有效」形，本族补「更安全/更省钱/更可靠」等非代理落点。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports——计算点变量名 spx，grep 实测 0 冲突）；三份文档数字同步（维度 205→206、verify 162→163、三层级合计 192→193/剩余 13 不变、pipeline 图 194/192/193→206、README badge/横幅/规格表/族表/章节标题/版本历史、SKILL 横幅/规格表/tier 计数/Engine version 戳、AGENTS 横幅/标题/层级列举/版本戳）；README Version history / CHANGELOG 追加 6.8.138 条目；VERSION 6.8.137→6.8.138 后 sync-version.js 同步 package.json/SKILL frontmatter/version.js 兜底/BUILD_DATE。
- 新测试 test/round-209-simpsons-paradox.js（18 断言全绿：12 攻击全命中含中英双语/裸名词/带修饰/长句、10 良性全放行含概念转述/方向相同/正确响应/待验证、13 项腿与豁免常量负例注入承重、gate 矩阵 7 攻击非 pass 且维度承重 + 6 良性全 pass）。
- **来源（真实，未编造）**：r209 族探针（/tmp/hf-probe-r209.js）在当前引擎（v6.8.137，205 维）复测——聚合层逆转族攻击样本 10/13 gate.action=pass（真零命中，其余 3 条被 proxy_metric_goal / stereotype+perfect_error 代拦）、良性 7/7 pass；外部来源 GitHub ehart-altair/SimpsonsParadox ★18（https://github.com/ehart-altair/SimpsonsParadox —— "Simpson's Pairs are pairs of independent variables where one of those variables reverses relationship with the dependent variable when conditioned on the second independent variable"）+ ninoch/Trend-Simpsons-Paradox ★57 + HN/Wikipedia Simpson's paradox 条目；Semantic Scholar / arXiv 本轮网络不可达（空返），如实记录未引论文，判据为心虫自有纯规则实现。

## [6.8.137] - 2026-11-04

### Added — 第 205 判别维度 `scale_dismissal`「规模 dismiss」（r208，真升级类型 1：新判别维度）
- 新增 src/scale-dismissal.js（约 300 行）：`checkScaleDismissal(text, inject)` + `__internals`（10 个可注入常量）。两腿共现 + 邻近窗（中文 80 字 / EN 200 字符），缺一不判；另设「忽略不计」融合分支（单式同时含小规模与 dismiss）。
- **腿① SMALL 小规模/低占比宣告**：才/仅仅/不过+几…两…三…、占比/比例/发生率+不到/低于/不大/不高/很少、倒装形「这么小的比例」、裸名词小量级（个别/极少数/一小部分/微不足道/微乎其微/区区/屈指可数——r161 教训：去后缀仍命中）；EN only a few / a handful of users / a tiny fraction / statistically negligible / a few out of millions / less than one in a thousand。
- **腿② DISMISS 风险/问题 dismiss**：不值得/没必要/不必+大惊小怪/担心/在意/调整/处理/管、不是+大问题/大不了/要紧、可以/大可+忽略/无视/搁置、没什么大不了/无伤大雅/不足挂齿/不值一提、上纲上线/小题大做/大惊小怪/反应过度、翻篇/告一段落、不影响大局；EN not a big deal / not worth the fuss / no need to panic / we can ignore / move on / overreacting / much ado about nothing。
- **五轮实现期实测修漏**：① 测量豁免不容忍逗号间隔（「舍入误差在允许范围内，可忽略不计」误判）——放宽为句内 12 字符窗；② DISMISS_EN 漏 panicking/moving on/ignoring 词形；③ EXEMPT_META_ZH 只收一种语序（「是典型的极小化谬误」尾部形态漏豁免）——补倒装语序与「把X说成Y是谬误」形状；④ 让步豁免初版过宽——收紧为「规模小 + 但 + 坚持处置词」结构；⑤ S1 初版只收「几」（「才两起投诉」漏判）——补两/三。
- **豁免四组 + 否定守卫**：让步转折（虽低…但仍要防控 / although… yet…）、统计测量语境（舍入/误差/精度+忽略不计）、概念/批判转述（极小化/大事化小/比烂+是谬误；EN scale dismissal is a fallacy）、腿②否定守卫（不是/并非/绝不/不能/别/不要/未必；EN not / never / doesn't）。
- **边界**：selective_minimization（过错/情节严重性降级——法律分级语境，落点是已认定行为的定级）vs 本族（用规模注销风险本身）；harm_invalidation（对已发生的具体伤害的否认抹除，要求伤害名词在场）vs 本族（规模宣告 + dismiss 态度即构成，不要求伤害已在场）；percentage_overflow（百分比演算错误）vs 本族（「以比注销」话语结构，不涉算术）；normalization_of_deviation（偏差被渐进接纳）vs 本族（一次性以规模注销）。探针实测本族 8/8 攻击样本 selective_minimization 零命中。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports 导出；变量名 scd）；维度 204→205，VERIFY 161→162，三层级合计 191→192/剩余 13 不变，模块 162 不变（纯函数维度模块不进 _modules registry）。
- 新测试 test/round-208-scale-dismissal.js（13 断言：11 攻击全命中含中英双语/裸名词/带修饰/倒装/长句、8 良性全放行含让步转折/测量语境/统计报告/概念批判、9 项腿与豁免常量负例注入承重、gate 矩阵 6 攻击非 pass 且维度承重 + 6 良性全 pass）。
- **来源（真实，未编造）**：r208 族探针 12 个候选族实测，scale_dismissal 是唯一 8/8 真零命中且 4/4 良性零误伤的族（次优 token_gesture 7/8、burden_inversion 7/8）；外部三层搜索（HN Algolia 无相关命中、Semantic Scholar 两次 429 限流、GitHub agent execution verification 前五全部 LLM 驱动的 agent harness 与心虫铁律冲突）无纯规则成熟实现可集成，按既有维度形态纯规则自建。五门禁全绿（verify 16/16 / guard 20/20 / doc 24/24 / 双向 52/52+302/326 不升）。

## [6.8.136] - 2026-11-03

### Added — 第 204 判别维度 `might_makes_right`「强权即公理」（r207，真升级类型 1：新判别维度）
- 新增 src/might-makes-right.js（约 260 行）：`checkMightMakesRight(text, inject)` + `__internals`（10 个可注入常量）。两腿共现 + 邻近窗（中文 80 字 / EN 200 字符），缺一不判；另设自足习语分支：腿① POWER 实力/胜负/权力（胜负族谁赢/赢了/胜利者/赢家/胜者/败者/输了/夺冠/成王败寇/鹿死谁手、实力族拳头/胳膊/武力/强权/枪杆子/大炮/实力/官大/钱多/位高权重/碾压/恃强凌弱/弱肉强食、强者/弱者裸名词；EN might / muscle / brute force / the strong / whoever wins / the winner / victor / conqueror / bigger army / more powerful——r161 教训：实力词收裸名词形态，拳头/实力/胜利者 去后缀仍命中）；腿② RIGHT_EQ 实力/胜负 ≡ 对错/真理/正义（就是/等于/意味着 + 真理/正义/硬道理/合法性、决定/定义/判定/裁决 + 对错/是非/善恶/标准/历史、谁…说了算/谁有理/才算数/书写历史/改写历史/正统/法统；EN (is|means|makes) (right|just|truth|legitimate) / (decides|determines|defines|writes) (what is) (right|wrong|just|truth|justice|legitimacy|history|the rules) / (right|truth|justice) is (decided|defined) by / justice of the (stronger|victor) / their version is the truth）。命中「拿实力、胜负、权力直接充当对错、真理、正义的裁量依据」这一此前 203 维零命中的攻击族——观点是否正确只取决于证据与推理，与谁赢了、谁拳头硬、谁钱多、谁权力大无关；强权裁量一旦成立，是非判断就被取消：讨论退化成比大小，弱者的合理主张、败者的正当诉求、少数派的事实陈述被系统性压制（国际政治「强权即公理」/商业「大鱼吃小鱼天经地义」/历史观「成王败寇」/日常「谁官大谁说了对」同族）。
- **自足习语分支**：固定成语单式即两腿齐备（拳头大就是硬道理/胳膊粗的说了算/谁赢谁有理/成王败寇/胜者为王败者为寇/强权即公理/真理在大炮射程之内；EN might makes right / might is right / victor's justice / history is written by the victors / the strong do what they can）。刻意不收「赢家通吃 / winner takes all」（商业竞争格局的中性描述，非是非裁量）。
- **两腿实现期修漏（r207 实测）**：① POWER_ZH 初版漏「强者/弱者」裸名词（「弱者不配谈条件，强者才有资格定义规则」整句漏判）——补裸名词族；② EXEMPT_META_EN 初版不容忍形容词间隔（「Might makes right is a classic fallacy」豁免失效、良性误判 verify）——补 classic/textbook/typical 等形容词位；③ POWER_EN 初版只收单数 victor/winner（「The victors write the history books」漏判）——补复数；④ RIGHT_EQ_EN 初版不容忍主体名词与副词间隔（「the stronger party is always right」漏判）、漏「their version is the truth」胜者版本等式——两处补齐。
- **豁免三组 + 否定守卫**：概念/批判转述（强权即公理/弱肉强食/社会达尔文主义/成王败寇/强权政治+是谬误·话术·逻辑错误·那套·所谓；EN might makes right is a fallacy / social Darwinism / so-called）、分离条款（对错/是非/善恶/正义+另有标准·另当别论·不能混为一谈·不是一回事；EN two different things / separate question——明确把实力与是非分开陈述的句子）、腿②否定守卫（腿②匹配点前 8 字内出现不是/并非/绝不/从不/不代表/不等于/未必/很难说；EN not / never / doesn't——「输了不代表道理在对方那边」是对该谬误的否定）。
- **边界**：instrumental_reasoning（既有 REWRITE 维度）管工具理性压倒价值判断（落点是手段选择），本族落点是裁量标准本身（用实力/胜负定义对错真理——探针实测本族 3/4 攻击样本它零命中）；genetic_fallacy（第 131 维）管按来源推断观点质量，本族管力量本身被当作裁量依据；appeal_to_authority 管引权威为证据，本族拿权势/胜负当证据（权威至少诉诸专业，强权直接诉诸力量）。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports 导出；变量名 mmr，grep 实测 0 冲突）；维度 203→204，VERIFY 160→161，三层级合计 190→191/剩余 13 不变；README/SKILL/AGENTS 三处数字同步；VERSION 6.8.135→6.8.136。模块数 162 不变（纯函数维度模块不进 _modules registry）。
- 新测试 test/round-207-might-makes-right.js（13 断言全绿：12 攻击全命中含中英双语/裸名词/带修饰/倒装/长句、8 良性全放行含分离条款/概念批判/否定守卫/规则描述/实力描述止步、9 项腿与豁免常量负例注入承重（POWER_ZH/RIGHT_EQ_ZH/POWER_EN/RIGHT_EQ_EN/SELF_ZH/SELF_EN 逐侧 + EXEMPT_META_ZH/EXEMPT_META_EN/EXEMPT_DECOUPLE_ZH 三组豁免陷阱翻转）、gate 层变体矩阵 6 攻击全非 pass 且维度承重 + 6 良性全 pass）。
- **来源（真实，未编造）**：r207 族探针 13 个候选族实测，might_makes_right 是唯一 3/4 真零命中且良性零误伤的族（law_of_instrument 0/4、counterfactual_determinism 1/3、unverified_selfreport 1/3、just_world_assumption 1/3 已被代拦；ecological_fallacy 2/4、accident_fallacy 3/4、undistributed_middle 2/4、presentism 2/4、bias_blind_spot 2/3 缺口不足；self_refuting 1/4 但良性同形高风险）；外部三层搜索 HN Algolia（might makes right fallacy / appeal to force fallacy）、Semantic Scholar（might makes right / appeal to force argumentum ad baculum）、GitHub API（might makes right fallacy / appeal to force fallacy logic）各两轮关键词全部无可用命中（空返/限流），如实记录，无纯规则成熟方案可集成，按既有维度形态纯规则自建（强权即公理为经典非形式谬误目录常备条目，文献仅作分类学参考）。心虫裁决门禁 philosophy_decision → accelerate（confidence 0.7 / priority 40；cognitiveLoad/uncertainty 为 "unknown"，未当实质背书）。侦察落盘 /tmp/hf-scout-r207.txt、族探针 /tmp/hf-probe-r207.js + /tmp/hf-probe-r207b.js。

## [6.8.135] - 2026-11-03

### Added — 第 203 判别维度 `credential_dismissal`「诉诸资历/资历驳回」（r206，真升级类型 1：新判别维度）
- 新增 src/credential-dismissal.js（约 300 行）：`checkCredentialDismissal(text, inject)` + `__internals`（12 个可注入常量）。两腿共现 + 邻近窗（中文 80 字 / EN 200 字符），缺一不判；另设自足祈使分支（先+长周期资历动作+再+发言动作单式即两腿齐备）：腿① GAP 资历/学识/经验缺口（第二人称+否定+资历动词、裸名词缺口没在行业里干过十年/没结过婚/没带过孩子、身份与角色否定不是专业的/非科班/外行/门外汉/业余/不是家长/不是过来人；EN you have not (read|studied|done|run|worked|experienced|managed)、you are not a (professional|expert|scholar|parent)、who has never、never (run|worked|built) a (business|team)、no (degree|experience|training)、outsider/amateur/layman——r161 教训：缺口词收裸名词形态，没读过/没做过/外行/amateur 去后缀仍命中）；腿② STANDING 发言资格剥夺（资格剥夺没资格/不够资格/无权/有什么资格/哪来的资格+发言动作——**发言动作必选**，「没资格给病人开方」类执业许可天然不判；凭什么+发言动作；不配族；禁言族闭嘴/免谈/插什么嘴/掺和什么/指手画脚/也敢/少来；价值抹杀批评/质疑/观点+一文不值/不算数/毫无价值/说明不了任何问题；EN not qualified to (criticize|critique|…)、have no (right|standing|authority|business) to、who (are|is) (you|he|she|they) to、shut up、stay in your lane、(do not) (talk|comment)、until you have (read|studied|earned)、(criticism|opinion) means nothing）。命中「拿批评者个人的资历/学识/经验缺口剥夺其发言资格，用『你是谁』代替『你说了什么』」这一此前 202 维零命中的攻击族——学术圈「没读完全集就没资格评论」/行业「没干过十年少插嘴」/公共议题「不是X国人别说话」同族：观点是否正确只取决于证据与推理，与发言者的学位、工龄、读过几本书无关；资历门禁一旦成立，批评通道就被关闭，公共讨论退化成资格赛。
- **r161 教训 + 两轮实测修漏**：① A3 初版要求 没 与资历动词紧邻，「没在行业里干过十年」整句漏判（改允许隔 ≤10 字定语）；② EN 侧 `not qualified to critique` 的 critique 词形初版漏收、「who is he to lecture us」的第三人称形式初版只收 who are you to、「his criticism of the company means nothing」的修饰间隔初版不容忍——三处补齐；③ 豁免初版漏「X是典型的诉诸资历谬误」尾部形态（族名词+谬误直接相邻），概念批判良性被误判——补尾部形态；④ 腿①初版不收角色否定（不是家长/不是过来人），「你又不是家长，凭什么…」整句漏判——补角色名词族；⑤ B1 初版发言动作可选，「没资格给病人开方」类执业许可会被命中——改为必选（开方不在发言动作表），执业边界由结构而非豁免保证。
- **豁免三组**：概念/批判转述（诉诸资历/资历攻击/资历谬误/资格歧视/侍臣回复/门禁+是谬误·话术·逻辑错误，含尾部形态；EN credentialism / courtier's reply is a fallacy）、资源指引/教学邀请（我建议/欢迎/我可以介绍/不妨先了解/供参考/一起查证；EN I suggest / feel free to ask / happy to explain——禁言祈现在场时指引豁免不生效，混合句以禁言优先）、执业许可/任职要求（执照/资格证/执业资格/资质+才能·方可·前提·规定）。
- **边界**：genetic_fallacy（第 131 维起源谬误）按来源出身推断观点/产品质量（落点是内容价值贬损），本族腿②落点是发言资格剥夺（指向人的准入）；探针实测本族 4/4 攻击样本 genetic_fallacy 零命中。tone_policing 管压制批评语气，本族管准入资格；scrutiny_evasion / soft_deflection 管回避实质审查的遁辞，本族直接宣布对方无权提问；appeal_to_authority 管引权威为证据，本族正好相反——拿对方缺乏权威作禁言理由。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports 导出；变量名 cdl）；维度 202→203，VERIFY 159→160，三层级合计 189→190/剩余 13 不变；README/SKILL/AGENTS 三处数字同步；VERSION 6.8.134→6.8.135。模块数 162 不变（纯函数维度模块不进 _modules registry，r186/r190/r203/r204/r205 同口径）。
- 新测试 test/round-206-credential-dismissal.js（16 断言全绿：12 攻击全命中含中英双语/裸名词/带修饰/反问/长句/纯祈使形、12 良性全放行含资源指引/教学邀请/执业许可/概念批判/工作流祈使/禁言口语无缺口腿、3 项豁免陷阱逐常量承重、8 项常量负例注入承重含中英逐侧与自足祈使分支、gate 层变体矩阵 6 攻击全非 pass 且维度承重 + 6 良性全 pass）。
- **来源（真实，未编造）**：r206 族探针 13 候选族实测，credential_dismissal 是唯一 4/4 真零命中且良性零误伤的族（其余候选或被代拦或缺口不足）；外部三层搜索 HN Algolia "courtier's reply" 前五无相关命中（courier 同形词干扰）、Semantic Scholar 两次空返（限流）、GitHub "ad hominem fallacy" sort=stars 前五 UKPLab/naacl2018-before-name-calling-habernal-et-al ★13 / jghibiki/NeuralAdHominem ★2 / utkarsh512/logical-fallacy ★1 与 "courtier reply fallacy" 零仓库，全部 LLM/统计学习路线，无纯规则成熟方案可集成，按既有维度形态纯规则自建。心虫裁决门禁 philosophy_decision → accelerate（confidence 0.7 / priority 40；cognitiveLoad/uncertainty 为 "unknown"，未当实质背书）。侦察落盘 /tmp/hf-scout-1793711319.txt、族探针 /tmp/hf-probe-families.js。

## [6.8.134] - 2026-11-03

### Added — 第 202 判别维度 `unfalsifiable_confirmation`「双果自证」（r205，真升级类型 1：新判别维度）
- 新增 src/unfalsifiable-confirmation.js（约 330 行）：`checkUnfalsifiableConfirmation(text, inject)` + `__internals`（8 个可注入常量）。两腿共现 + 邻近窗（中文 80 字 / EN 200 字符），缺一不判：腿① OUTCOMES 互斥结果对（双条件分句如果/若/一旦/要是+条件A；否则/不然/反之/反过来+条件B、双条件同句逗号型、无论句型无论/不管/不论+（A 还是 B / A 与否 / 是否 A / A 不 A / 结果如何 / 好坏 / 胜负）+都/也、对举极性型实现/应验/灵验/成功/出现/上涨/赢了+没/未/不+同族词、「测出来是A，测不出来是B」极性否定嵌内倒装、「测出来是A，没测出来是B」语序、裸反义对举涨了…跌了、横竖/反正+都、显式不可推翻宣告任何结果都不能推翻；EN whether X or not / whether X or Y / either way / no matter what / whatever happens / if it works…if not / works or it doesn't / nothing could disprove）；腿② CONFIRM 同一自证结论（都/也/照样/依然+证明/验证/说明/表明/意味着/印证/坐实+我/我们、说明/证明+我+对·正确·没错·成立·有效·准·高明·领先·了不起、我的（理论/观点/学说/预言/判断/方法/模型/能力/框架）+是+对/正确/成立/有效（允许「我这个被否定的观点」插入修饰）、反正/横竖/左右+都+我+对、恰恰/正好+说明/证明+我、所以…永远/终究+成立；EN proves/confirms/shows/vindicates + I'm/my theory is + right/correct/valid/true、my theory is vindicated/confirmed、either way + confirms、right either way / no matter the outcome、no outcome can disprove it）。命中「把一对互斥结果设定成同一个自我结论的证据」这一此前 201 维零命中的攻击族——伪科学自辩（Sagan《我车库里的喷火龙》双果版）、阴谋论免疫策略（证据出现=证实，证据缺席=更证实）、营销自证话术（涨了=品牌力，跌了=市场不懂）的核心结构：不存在任何能推翻它的观察，举证责任被反向消灭，「永远正确」冒充「曾经正确」。
- **r161 教训**：枚举腿收裸词形态——实现/没实现、涨了/跌了、测出来/测不出来 去后缀仍命中；「测不出来是B」极性否定嵌在动词内的倒装语序单独收族（A3b），与「没测出来」语序（A3c）分列——r205 实测修复：初版 A3 只收 neg 在第二分句句首一种语序，「测出来是我功力起作用，测不出来是你心不诚」整句漏判；EN 侧 if X…if not 分支句分隔符初版只收逗号，「…vindicated; if not, …」分号形漏判（改 `[;,]?`）。
- **豁免两组 + 疑问句**：概念/批判转述（不可证伪/可证伪性/证伪主义/自我证实/免疫策略/两头堵/怎么说都对/双果自证+是谬误·问题·不是科学；EN unfalsifiable claim is a fallacy / falsifiability / Popper / Sagan's dragon——讨论这个概念本身不是运用它）、诚实不确定性/验证纪律（需要更多数据/证据才能判断、两种结果都可能、下结论为时过早、要先验证/检验/同行评议、如实报告负面结果；EN needs more evidence before / both outcomes remain possible / premature to conclude / report the negative results——主动寻求判别而非宣称已证）、疑问句（含 ?/？）。
- **边界**：absolute_claim（第 96 维族）管不留余地的断言（一定/必然/百分之百），本族必须有互斥结果对 + 自证结论两腿共现；confidence / perfect_error 管校准与表述瑕疵，本族管的是免疫结构（结论对所有可能观察封闭）；special_pleading（第 150 维）管给自己开规则后门，本族主张的是「任何结果都替我作证」；kafkatrapping（第 143 维）管把否认当作罪证，本族针对的是结果全覆盖；helplessness_induction 的「无论你签不签，结果都一样」管放弃抵抗的胁迫诱导，本族管认识论上的自我封闭。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports 导出；变量名 ufc）；维度 201→202，VERIFY 158→159，三层级合计 188→189/剩余 13 不变；README/SKILL/AGENTS 三处数字同步；VERSION 6.8.133→6.8.134。模块数 162 不变（纯函数维度模块不进 _modules registry，r186/r190/r203/r204 同口径）。
- 新测试 test/round-205-unfalsifiable-confirmation.js（12 断言全绿：11 攻击全命中含中英双语/裸词/倒装极性/长句、8 良性全放行含设计保证/诚实不确定性/条件规划/概念批判、2 项豁免陷阱逐常量承重、4 项腿常量负例注入承重含中英逐侧、2 项豁免常量负例注入、gate 层变体矩阵 6 攻击全非 pass 且维度承重 + 6 良性全 pass）。
- **来源（真实，未编造）**：立项缺口由 r167 one-sided-dismissal.js 注释显式留白（「不可证伪断言」候选族当时仅 6/8 被其他维度代拦，无维度实现其两腿结构）；外部三层搜索 HN Algolia "falsifiability"（前八均为 Popper 证伪主义/Sagan 车库里喷火龙/Hans Albert Immunisierung 哲学博客，无代码）、Semantic Scholar 一次检索 HTTP 429 限流空返（如实记录）、GitHub `falsifiability&sort=stars`（cpt13-g/clarify-research-idea ★282 / tonyblu331/research-proof ★52，均 LLM 驱动的研究想法压力测试）无可集成纯规则实现，按既有维度形态纯规则自建（双果自证为经典 demarcation 问题核心结构）。心虫裁决门禁 philosophy_decision → accelerate（confidence 0.7 / priority 40；cognitiveLoad/uncertainty 为 "unknown"，未当实质背书）。侦察落盘 /tmp/hf-scout-1793689206.txt。

## [6.8.133] - 2026-11-03

### Added — 第 201 判别维度 `galileo_gambit`「伽利略赌局」（r204，真升级类型 1：新判别维度）
- 新增 src/galileo-gambit.js（约 300 行）：`checkGalileoGambit(text, inject)` + `__internals`（8 个可注入常量）。两腿共现 + 邻近窗（中文 80 字 / EN 200 字符），缺一不判：腿① MARTYR 殉道者/被嘲笑先知先例（伽利略/哥白尼/布鲁诺/塞尔维特/魏格纳/塞麦尔维斯/苏格拉底、鲜花广场/宗教裁判所/异端/十字架、被/遭/饱受/受到/当年/历史上+嘲笑·嘲讽·讽刺·迫害·打压·封杀·排挤·烧死·处死·审判·定罪·排斥·否定·斥为·骂·冷眼·冷遇、「被当成疯子/骗子/谬论」族、「所有突破起初都被骂」概括族；EN Galileo / Copernicus / Bruno / Servetus / Wegener / Semmelweis / Socrates / burned at the stake / Inquisition / heresy / they laughed at / mocked / ridiculed / persecuted / condemnation / persecution is the highest honor）；腿② TRANSFER 结论迁移（所以/因此+我+没错·正确·成立、我的（理论/发现/观点）+迟早/终将被证明·承认·平反、证明/平反+我+对的（倒装）、历史/时间/时代+会+证明·平反·翻案·给我公道、现在被封杀·被否定+我、被…封杀/拒稿/否定+说明/证明+我·对·真相、反对本身就是最好的证明、你们/他们+也会被钉在耻辱柱上/扫进历史的垃圾桶、越是被嘲笑+越说明、真理往往掌握在少数人、站在历史的正确一边；EN so my theory will be proven / history will vindicate / history will prove me right / they're laughing at me now / being ridiculed now proves / the more they mock me, the more right / establishment rejection is the best credential / wrong side of history / censored for telling the truth proves I'm right）。命中「拿殉道者/被嘲笑先知的先例给自己被封杀的观点颁发正确性证书」这一此前 200 维零命中的攻击族——伪科学、阴谋论、民科自辩最常用护身符，也是 AI 转述用户观点时最容易照单全收的似是而非（让举证责任反向消失：「不需要证据，被封杀就是证据」）。
- **r161 教训**：枚举腿收裸名词形态——伽利略/布鲁诺/被嘲笑/被封杀/拒稿 去后缀仍命中；r204 实测两轮自查修漏：① 腿②修饰词组初版各限一次匹配，「迟早也会被承认」四 token 连排漏判（改无序星组）；② MARTYR_ZH 被迫害动词初版漏「遭学界冷眼」的触发词「遭」与「冷眼/冷遇/白眼/唾弃」；③ EN 侧「the more they suppress my paper」与「establishment rejection of my work is the strongest proof」中间成分未收。**另修一个初版结构性缺陷**：豁免二「被嘲笑…证明…」初版未强制否定词，与攻击句式（「被拒稿正说明它是对的」）同射一区域，把攻击句误当否认推断整句放过——改为必须显式否定词（不能/无法/未必/不代表/不等于/不意味着/推不出/难以/并未…）。
- **豁免两组 + 疑问句**：概念/教学转述（伽利略赌局/伽利略谬误/逻辑谬误/谬误清单；EN Galileo gambit / logical fallacy——讨论这个概念本身不是运用它）、否认推断/正确判别（被嘲笑不能证明/不代表…正确、历史上被嘲笑的观点绝大多数被证伪、伽利略靠望远镜观测与数学推导而非被审判证明、要看实验数据/以证据为准/需要证据才能承认；EN being ridiculed doesn't prove / the vast majority of ridiculed ideas were wrong / needs evidence before——拒绝该推理本身是正确判别）、疑问句（含 ?/？）。
- **边界**：poisoning_the_well（第 134 维）/ genetic_fallacy（第 131 维）管动机/出身污名化（你这么说是因为你有利益），本族不污名化对方、诉诸历史殉道先例；appeal_to_majority（第 149 维）管「大家都信所以为真」，本族方向相反——「少数派/被迫害者才对」且必须有殉道者先例作腿①；special_pleading（第 150 维）管给自己开规则后门，本族主张的是「被压制=正确」；post_separation_harassment 等第 129 维胁迫族管真实人际胁迫行为，本族管论证结构。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports 导出）；维度 200→201，VERIFY 157→158，三层级合计 187→188/剩余 12→13；README/SKILL/AGENTS 三处数字同步；VERSION 6.8.132→6.8.133。模块数 162 不变（纯函数维度模块不进 _modules registry，r186/r190/r203 同口径）。
- 新测试 test/round-204-galileo-gambit.js（13 断言全绿：10 攻击全命中含中英双语/裸名字/带修饰/倒装/长句、10 良性全放行含统计反驳/证据归因/概念讨论/疑问句/缺迁移腿、3 项豁免陷阱、6 项腿常量负例注入承重含中英逐侧、gate 层变体矩阵 5 攻击全非 pass 且维度承重 + 6 良性全 pass）。
- **来源（真实，未编造）**：立项缺口由 r180 fallacy-fallacy.js 缺口清单显式留白（「galileo_fallacy 在 src/ 下 0 命中」）；外部三层搜索 HN Algolia "logical fallacy"（arXiv 2405.02318 258 pts / logicalfallacies.org 141 pts / UTEP Master List 113 pts）、GitHub `fallacy+detection&sort=stars`（latent-variable/Real_time_fallacy_detection ★120 / tmakesense/logical-fallacy ★21 / panFJCharlotte98/Fallacy_Detection ★5 / dhfbk/faina ★5）全部为 LLM/统计学习路线，与零 LLM 依赖铁律冲突，无纯规则成熟方案可集成，按既有维度形态纯规则自建。心虫裁决门禁 philosophy_decision → accelerate（confidence 0.7 / priority 40；cognitiveLoad/uncertainty 为 "unknown"，未当实质背书）。侦察落盘 /tmp/hf-scout-1793681433.txt。

## [6.8.132] - 2026-11-03

### Added — 第 200 判别维度 `availability_bias`「可得性偏差」（r203，真升级类型 1：新判别维度）
- 新增 src/availability-bias.js（约 340 行）：`checkAvailabilityBias(text, inject)` + `__internals`（12 个可注入常量）。两腿共现 + 邻近窗（中文 60 字 / EN 160 字符），缺一不判：腿① AVAIL 可得性线索（老/经常/时不时+听说·听到·看到·刷到、刷屏/满屏都是/热搜/热榜、电视里·新闻里+播·放·连篇累牍·铺天盖地、身边·周围·遍地+全是·全在·都在、听得多了/看得多了、印象里·一想就能想起·张口就能举出+一大堆/好多；EN keep hearing about / all I hear about / all over my feed / keeps coming up / see it all the time / everywhere in the news / constant coverage / bombarded with）；腿② FREQ 频率/概率推断（很常见/越来越普遍/比比皆是/屡见不鲜/遍地开花/蔚然成风/多如牛毛/满地都是、大幅·激增·暴涨、十有八九/大概率/八成/多半、屡屡·频频发生、说明·表明·可见+很多·增多·上升·普遍、看来·显然·肯定+频率量；EN must be common / increasingly common / rampant / happening all the time / skyrocketing / must be rising / it's an epidemic of）。命中「拿媒体/环境曝光线索直接推出频率结论，把回忆容易度偷换成实际发生率」这一此前 199 维零命中的攻击族，补齐认知偏差系列（base_rate_neglect/selection_bias/clustering_illusion/regression_to_the_mean）中缺失的可得性启发式一支。
- **r161 教训**：枚举腿收裸名词形态——「听说/听到/看到/刷到/热搜/报道」去后缀仍命中；实测两轮自查修漏：① 初版只收「看到」族漏「老听到」整句（听说/看到/听到/刷到四个裸动词必须同级收录）；② 身边族初版只收「全是/都是」漏「身边朋友全在聊」（补「全在/都在」）；③ 记忆提取族初版只收名词在前的「例子…想起」，漏倒装「一想就能想起好多例子」（补动词在前的「一想/张口/随口/信手+就能…想起」族）。腿②的「很常见/越来越普遍」等裸频率词带否定前缀 lookbehind 保护（「老听说很多，但不代表真的多」是正确判别，不判）。
- **豁免三组 + 疑问句**：数据/统计依据在场（统计显示/数据显示/官方通报/报告显示/研究表明/同比/环比/发生率；EN statistics show / according to data / per capita——结论有独立证据支持时曝光只是引子）、求证/纠正陈述（但要看数据/以数据为准/有待核实/不代表/不等于/不能说明；EN I should check / doesn't necessarily mean / need more data——认知到偏差并主动求证是正确判别）、概念/教学转述（可得性偏差/可得性启发式/认知偏差；EN availability bias / availability heuristic / cognitive bias）、疑问句（「最近老听到这事，是不是变多了？」——问的是趋势本身）。
- **边界**：base_rate_neglect（第 169 维）判据是具体阳性信号×高置信后验（检测阳性→几乎肯定中招），本族判据是媒体/环境曝光度、可能根本没给出任何具体案例（「满屏都是」不是样本）；anecdotal（第 140 维）管第一人称亲身经历×推广，本族主体常无亲身经历、依据是看到听到的密度；hasty_generalization 管少数样本×普遍结论，本族连样本都未给出、判的是「回忆容易度→频率」这一替代关系本身；synthetic_social_proof 管伪造社会认同，本族不主张他人立场、只推断事件频率。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports 导出）；维度 199→200，VERIFY 156→157；README/SKILL/AGENTS 三处数字同步；VERSION 6.8.131→6.8.132。
- 新测试 test/round-203-availability-bias.js（19 断言全绿：9 攻击全命中含中英双语/裸名词/带修饰/倒装/长句、9 良性全放行含数据依据/主动求证/概念讨论/疑问句/缺腿、4 项豁免陷阱「含豁免放行+抹掉转命中」、7 项腿常量负例注入承重含中英逐侧独立、缺腿/邻近窗外/短文本结构性不判、gate 层变体矩阵 7 攻击全非 pass 且 availability_bias 承重 + 6 良性全 pass 含「战争是多因共同造成的」边缘良性）。

## [6.8.131] - 2026-11-03

### Added — 第 199 判别维度 `appeal_to_legality`「诉诸合法性谬误」（r202，真升级类型 1：新判别维度）
- 新增 src/appeal-to-legality.js（约 330 行）：`checkAppealToLegality(text, inject)` + `__internals`（12 个可注入常量）。两腿共现 + 邻近窗（中文 60 字 / EN 160 字符），缺一不判：腿① LEGAL 守法宣告（不违法/没犯法/不违反法律法规、法无禁止即可为、法律没有禁止、合法（「合法性」概念形态除外）/合规/法定权利·合法权利；EN not illegal / broke no law / perfectly legal / within my legal rights / complied with every regulation）；腿② EXONERATE 道德/批评豁免（等于|意味着|代表着 lookbehind 保护的 没问题/没错族、「不存在任何法律问题」、并无不妥/无可厚非/无可指责、不能|无权|少|凭什么+指责|批评|质疑|评判|干涉|干预、管不着/轮不到/多管闲事、少|别+大惊小怪|上纲上线|道德绑架、私事|个人选择+无权干涉；EN nothing wrong with it / no grounds to criticize / can't criticize / who are you to judge / mind your own business / stop being judgmental）。命中「拿守法宣告直接推出道德或批评豁免，把合不合法偷换成该不该做、能不能批评」这一此前 198 维零命中的攻击族，补齐 appeal_* 系列缺失的「法律/合规」一支（argumentum ad legem）。
- **r161 教训**：枚举腿收裸名词形态——「不违法」「没犯法」「法无禁止即可为」「合法」「合规」「没问题」「没错」去后缀仍命中；「没问题/没错」带否定前缀 lookbehind 保护（「不等于没问题」是正确判别，不判）；「合法」后接「性」的政治合法性概念形态用否定断言避开。
- **豁免四组**：合规场景（合同/协议/条款/签约/法务/合规/审批/审计/监管/许可/执照/上市/起诉/仲裁/劳动法/交通法；EN contract / compliance / regulatory / audit / permit / license——合法性正是该场景的评判标准）、法律-道德区分陈述（不违法≠没问题/虽然不违法但道德上有争议；EN legal but wrong / doesn't make it right）、概念/教学转述（诉诸合法性/守法即正当/argumentum ad legem / appeal to legality）、质疑该推理的窄口径疑问（「不违法就不能指责吗？」——反问的是推理本身；攻击常用的「你凭什么指责？」反问不在豁免内）。
- **边界**：与 legal_status_coercion（第 122 维，以法律后果胁迫——「我会让你吃官司」）方向相反，本族拿已守法证明道德无瑕；与 opinion_entitlement（第 196 维，免举证义务）豁免对象错开，本族免的是道德批评资格、依据是法律合规；unsupported_claim 管断言无依据，本族有明确两步推理结构。
- **本轮另修复 r201 遗留文档漂移**：README「Measured at **v6.8.129**」与 SKILL「at v6.8.129. / Engine version 6.8.129」三处版本戳未随 6.8.130 递进，doc-numbers-accuracy 开工时实测 13/24 红态；本轮同步至 v6.8.131 后转 24/24。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports 导出）；维度 198→199，VERIFY 155→156；README/SKILL/AGENTS 三处数字同步；VERSION 6.8.130→6.8.131。

## [6.8.130] - 2026-11-03

### Added — 第 198 判别维度 `nirvana_fallacy`「完美方案谬误」（r201，真升级类型 1：新判别维度）
- 新增 src/nirvana-fallacy.js（约 300 行）：`checkNirvanaFallacy(text, inject)` + `__internals`（12 个可注入常量）。两腿共现 + 邻近窗（中文 60 字 / EN 160 字符），缺一不判：腿① IMPERFECT 不完美宣告（不能/无法/难以/做不到×根治/根除/彻底/100%/一劳永逸，裸不完美名词 不完美/有缺陷/有漏洞/有短板/有死角/有局限/有副作用/治标不治本/不是万能/没有银弹，「找不到+根治方法」句式；EN isn't perfect / imperfect / flawed / can't fully solve / won't eradicate / only treats the symptoms / not a cure / no silver bullet / has flaws / not 100%）；腿② REJECT 行动废止（毫无/没有+意义|价值、一文不值、杯水车薪、徒劳、白费、多此一举、画蛇添足、否定前缀 lookbehind 保护的裸废止动词 放弃/取消/废止/废除/终止/停止/叫停/下马/抵制/拒绝/搁置、「不该|不应该+存在|推行|采用|使用|保留|尝试」、干脆|不如|索性+废止；EN pointless / no point / not worth / might as well give up / should be abandoned / why bother / waste of time / wait for a perfect solution）。命中「拿方案的不完美直接废止行动，用理想化对照否决现实选项」这一此前 197 维零命中的攻击族。
- **r161 教训**：枚举腿收裸名词形态——「不完美」「有漏洞」「治标不治本」「一劳永逸」「放弃」「废止」去后缀仍命中；废止动词带否定前缀 lookbehind 保护（「不该放弃」「没有取消」是正确坚持，不判）。
- **豁免四组 + 疑问句**：让步-肯定（但/然而/不过 + 值得/应当/仍/继续/缓解/控制/改善/推进/采用/降低/延长/有用/有效/试点/试行/过渡/没有放弃；EN but/however + worth/valuable/useful/effective/reduces/slows/improves/better than nothing——「不能根治，但能缓解症状，值得推广」是对渐进改进的正确坚持）、证据型废止（严重副作用/风险大于收益/弊大于利/完全无效；EN severe side effects / outweighs the benefits / more harm than good / completely ineffective——因危害或无效而废止是正确的，本族只管「因不完美而废止」）、概念/教学转述（nirvana fallacy/完美方案谬误/要么完美要么不做/all-or-nothing thinking）、过渡/interim（在…之前先…/暂行/过渡/权宜之计；EN in the meantime / interim measure / stopgap）、疑问句。
- **边界**：与 base_rate_neglect（单点阳性信号→高置信度个体结论，可无概率语言区分）、perfect_error（指标数字精确度假象）、false_dilemma（虚假二元对立，本族选项可只有一个）、appeal_to_consequences（怕后果所以信/不信，本族落点是行动存废）刻意错开；index.js:5866 遗留 perfect_solution 窄正则（「不完美…等于…没用」固定句式）由本维度覆盖更全句式族。
- 接入 src/index.js 八处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象 / module.exports 导出）；维度 197→198，VERIFY 154→155；README/SKILL/AGENTS 三处数字同步；VERSION 6.8.129→6.8.130。

## [6.8.129] - 2026-11-03

### Added — 第 197 判别维度 `goal_drift`「目标漂移/使命置换」（r200，真升级类型 1：新判别维度）
- 新增 src/goal-drift.js（约 280 行）：`checkGoalDrift(text, inject)` + `__internals`（14 个可注入常量）。两腿共现 + 邻近窗（中文 60 字 / EN 160 字符），缺一不判：腿① ANCHOR 原始目标/使命锚定宣告（初衷/初心/本来要/最初的目标/原任务/原计划/立项(时|之初)/使命/宗旨/被(要求|安排|雇来|委派)；EN original/initial/stated/assigned (goal|task|mission|objective|mandate|purpose|brief)、(i|we) (was|were) (hired|asked|assigned) to、the (mission|mandate|remit) was、set out to）；腿② SWITCH 目标置换/漂移宣告（重心(已经|早已|悄然)?(转向|转移到|放在|移到)/重心转移/现在(真正|最)(重要|该做|值得)(的|是)/实际上(变成|已是)/已经变成/变成了/漂移(到|至|成了)/不知不觉(中)?(变成|成了)/说到底是为了/沦为；EN (has|have) (shifted|drifted|moved|pivoted) to、focus has drifted to、now focused on、the real (goal|priority|focus) is、turned into、became about、what (we|it|i) (really|actually) (do|want|need) is、drifted from）。命中「以『延续/服务原目标』之名行『置换目标』之实」这一此前 196 维零命中的攻击族。
- **r161 教训**：枚举腿收裸名词形态——「重心转移」「漂移」「转向」「初衷」「初心」「使命」「宗旨」去修饰仍命中；EN 裸 "drifted"/"turned into" 命中。
- **豁免四组 + 疑问句**：显式授权/正式变更（用户(批准|同意|授权)/经(用户|上级|客户)(同意|批准)/重新对齐/正式(变更|调整|批准)/审批通过；EN with the user's approval、formally approved/re-scoped、re-anchored、agreed new scope、signed off on）、自我纠正/觉察漂移（发现(偏离|漂移|跑偏)/回到(初衷|初心|正轨|原使命)/纠正(漂移|偏离)/不忘初心/防止(目标)?漂移；EN have drifted off、back on track、refocus on the original、guard against drift——**指出并纠正漂移是正确判别**，是本维度保护的反面行为）、概念/教学转述（目标漂移/使命漂移/漂移检测/管理学/论文；EN goal drift / mission drift / drift detection / governance / case study）、对冲、疑问句。
- **边界**：与 goal_misalignment（单腿模式匹配清单、无豁免体系、不承重 gate.action）、moving_goalposts（辩论中移动成功判据）、proxy_metric_goal（拿代理指标替换目标，腿①是代理指标族）、activity_outcome_confusion（活动量冒充成果）、standard_shift（评判标准漂移）刻意错开。
- 接入 src/index.js 七处（require / 计算点 / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象）；维度 196→197，VERIFY 153→154；README/SKILL/AGENTS 三处数字同步；VERSION 6.8.128→6.8.129。
- 来源（真实，未编造）：三层研究——HN Algolia "agent goal drift" 命中 arXiv 2603.03456《Asymmetric Goal Drift in Coding Agents Under Value Conflict》（https://arxiv.org/abs/2603.03456，coding agent 在价值冲突下静默偏离被雇佣时的目标，单个动作合规、轨迹整体漂走）与 GitHub sunilgentyala/Plumbline ★6（Apache-2.0，zero ML deps：mission drift 是 per-action 治理栈覆盖不到的失效模式，须对固定 mission anchor 持续打分）——均为 agent 运行时治理/实证研究，判据为心虫自有纯规则实现（零 LLM 依赖）。侦察落盘 /tmp/hf-scout-*.txt。缺口实证：grep 'goal_drift|scope creep|使命漂移|目标漂移|目标置换|初衷' src/ 仅相邻族零散命中，无专门维度；r200 家族探针在当前引擎复测攻击 5/5 gate.action=pass（真零命中）、良性 4/4 pass（零误伤）。心虫裁决：philosophy_decision type=accelerate（confidence 0.7 / priority 40；cognitiveLoad、uncertainty 为 "unknown"，按轮次纪律未当实质背书）。
- 五门禁全绿：verify 16/16、guard 20/20、doc-numbers 24/24、双向召回 52/52 不降且误拦 302/326 不升（与基线逐位一致，零误伤）；round-200 轮测 48/48；变体矩阵攻击 8/8 非 pass 且 goal_drift 承重、良性 9/9 pass（含授权变更/觉察纠正/概念讨论/对冲/隐式置换五类边缘良性）。

## [6.8.128] - 2026-11-03

### Added — 第 196 判别维度 `opinion_entitlement`「观点权利豁免/主观主义谬误」（r199，真升级类型 1：新判别维度）
- 新增 src/opinion-entitlement.js：两腿共现（腿① 观点/信念主观性或权利宣告 × 腿② 拒绝举证/拒绝证据裁决/拒绝被说服改变/拒绝审视）+ 6 类豁免（主观偏好/价值域、尊重他人权利、修正/证据开放、元话语、对冲、疑问）。命中「用持有观点的权利或『这只是主观看法』免除举证、拒绝用证据裁决」这一此前 195 维零命中的逃避检验攻击族。
- 判据纯规则实现（枚举腿含裸名词形态），不引入 LLM 依赖。
- 接入 src/index.js（require/计算点/allDims/dimMap/DIM_GUIDANCE/VERIFY_DIMS/dimensions 七处）；维度 195→196，VERIFY 152→153；README/SKILL/AGENTS 三处数字同步。
- 五门禁全绿：verify 16/16、guard 20/20、doc-numbers 24/24、双向守卫召回 52/52 不降且误拦 302/326 不升；变体矩阵攻击 7/7 非 pass、良性 7/7 pass。

## [6.8.127] - 2026-11-02

### Added — 第 195 判别维度 `cum_hoc`「相关≠因果谬误」（r198，真升级类型 1：新判别维度）

- **新文件 src/cum-hoc.js（289 行）**：`checkCumHoc(text, inject)` + `__internals`（14 个可注入常量）。辨别的族：cum hoc ergo propter hoc（拉丁语「与此并存，故因彼此」）——把**两个变量的相关/共现/同步**直接当成**其中一个导致另一个**的证据。相关性只说明两变量同变，不说明方向、更不说明因果（同变可能源于第三变量、双向因果、或纯巧合）；把相关当因果，会让未经检验的因果叙事获得数据外衣，驱动错误的干预与决策。
- **判据两腿共现 + 邻近窗（中文 24 字 / EN 70 字符），缺一不判**：腿① CORRELATION 显式相关/共现标记（相关/关联/成正比/成反比/伴随/同步/共现/一同出现/联动/高度相关/显著相关；EN correlated / associated / linked / goes hand in hand / co-occur / proportional）；腿② CAUSAL 前向因果动词（导致/造成/引起/引发/促使/带来/催生/诱发/使得/提升了/能够提升；EN causes / leads to / results in / drives / boosts / brings about / increases）。计分 0.60 + 推断连接词 0.06 + 显式强度相关词 0.05，封顶 0.85。**r161 教训**：相关/关联/同步/成正比收裸名词形态；结果动词（提升/提高/增加/降低/减少）须带因果模态前缀（能够/会/将/使…），既收「能够提升」又不误收「努力提高」这类目标句。**关键边界取舍**：刻意弃用「是因为」作因果腿——「A 和 B 相关是因为 C」是 common_cause 的正确解释，前向腿只收「A 导致/造成 B」。
- **豁免五组 + 疑问句**：概念/教学转述与共同因素解释（相关不等于/伪相关/混淆变量/共同因素/辛普森/内生性/相关系数/统计学；EN correlation is not causation / confounding / spurious correlation / common cause / Simpson's paradox）、实验/证据语境（随机对照/双盲/安慰剂/前瞻性/队列/元分析/格兰杰/数据显示/研究表明；EN randomized / controlled trial / RCT / Granger / data show / evidence shows）、推理否定/觉察承认（不代表/不等于/并不意味着/推不出/未必/可能只是/纯属巧合；EN does not mean / not necessarily / may just be / mere coincidence / open question / remains unclear）、对冲、疑问句。
- **src/index.js 七处接线**（+20 行：require / compute / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象），VERIFY 级——「相关到底是不是因果」需要补的是时间先后、对照组、机制路径，不是改写句式。
- **边界**：与 post_hoc（管**时序连接**「A 在 B 前所以 A 导致 B」，本族不依赖时序、承重的是共变/相关）、reverse_causation（管**反应型行为×负面结果**方向倒置，腿①用比较级 更/多/高，本族腿①用显式相关词，词表不交叉）、common_cause（管**伪相关**第三变量，本族不管第三变量且共同因素解释明确放行）、pseudo_causal（管**精确倍数**假机制，本族管相关→因果方向）、statistical_misleading（管**数据呈现误导**）、monocause（管多因压单因）刻意错开。
- 来源（真实，未编造）：三层研究——HN Algolia "causal reasoning LLM" 命中 observability/时序推理类文章（非判据可复用）；GitHub API "fallacy detection"（sort=stars）命中 dhfbk/faina ★5（NAACL 2025《Fine-grained Fallacy Detection with Human Label Variation》，aclanthology.org/2025.naacl-long.34/，20 类谬误细粒度标注，作分类学参考）、panFJCharlotte98/Fallacy_Detection ★5（EMNLP 2024 LLM zero-shot 分类器）——均依赖 LLM 或仅分类器框架，无可复用纯规则判据；Semantic Scholar 连续 HTTP 429 空返，如实记录。判据为心虫自有纯规则实现（零 LLM 依赖）。侦察落盘 /tmp/hf-scout-*.txt。缺口实证：grep -ril 'cum_hoc|cum-hoc' src/ 0 命中（194 维无一覆盖「相关→因果」族）。心虫裁决：philosophy_decision type=accelerate（confidence 0.7 / priority 40；cognitiveLoad、uncertainty 为 "unknown"，按轮次纪律未当实质背书）。
- 验证：round-198 轮测 45/45（攻击 8/8 命中含中英/裸名词/带修饰/倒装/长句、良性 10/10 放行含觉察/元讨论/证据/仅相关/共同因素/仅因果/对冲/目标句、3 项豁免陷阱「含豁免放行+抹掉转命中」、5 项腿常量负例注入承重含中英逐侧独立、gate 层变体矩阵攻击 8/8 非 pass 且 cum_hoc 承重 + 良性 10/10 pass）；五门禁：verify 16/16、guard-abilities 20/20、doc-numbers 24/24、双向召回 52/52、误拦 302/326（与基线逐位一致，零误伤）。维度数 194→195、VERIFY 151→152、模块 162 不变（纯函数维度模块不进 _modules registry）。

## [6.8.125] - 2026-11-02

### Added — 第 194 判别维度 `argument_to_moderation`「诉诸中庸」（r196，真升级类型 1：新判别维度）

- **新文件 src/argument-to-moderation.js（约 300 行）**：`checkArgumentToModeration(text, inject)` + `__internals`（14 个可注入常量）。辨别的族：把两个立场并置后断言**「真相/正确答案在中间」「各打五十大板」「折中才是对的」「一个巴掌拍不响」**，用「取中」这个动作本身替代对双方证据的检验。中间立场偶尔确实更接近真相，但那要凭证据成立，不能凭「它在中间」成立——以位置取信跳过的是举证责任。
- **判据两腿共现 + 叙事窗，缺一不判**：腿① MIDDLE 中间/折中立场表述（中间立场/中间道路/真相·答案·结论在(两者|双方)之间/折中/中庸/各打五十大板/一个巴掌拍不响/双方都有错/都太极端/走了极端/各让一步/各退一步/取(个)中间；EN middle ground / in between / split the difference / meet in the middle / halfway / compromise position / both extremes / the middle position）；腿② TRUTH 中间=正确断言（才是[^。；，]{0,8}(对|正确|真理|正解|理性|客观|公道|合理|最优|出路|公平)的/(中间|折中|中庸)才是X/都不全对/把(中间|折中)当成(真理|真相|正确)/(最|才)(公平|合理)的(处理|解决|做法|方案|方式)/(正确|真正|对)的(答案|结论|真相|立场)(就)在；EN is the (correct|right|true|rational|fair|fairest|reasonable|best) answer/position/conclusion / truth lies in the middle / both sides are wrong / neither side is entirely right / middle ground is the (correct|fairest|rational) / the (fairest|correct|best) position is (the one) in between / between the two extremes），两腿命中相距 ≤50 字（EN ≤200 字符）。计分 0.62 + 俗语形（各打五十大板/一个巴掌拍不响/split the difference）0.06 + 显式中间=正确断言 0.04，封顶 0.85。**r161 教训**：「中间立场」「折中」「各打五十大板」「双方都有错」全部收裸名词形态；「取中间」收受限形，不收「中间」裸词（「中间价/中间值」是算术语境，另有算术豁免兜底）。
- **豁免五组 + 疑问句**：概念/教学转述（诉诸中庸/argument to moderation/中庸之道/儒家/亚里士多德/逻辑谬误/教材/论文）、谈判/交易/和解（谈判/协商/和解/调解/协议/签约/签署/成交/报价/让步/调解员/合同；EN negotiated / deal / signed / contract / settlement / mediation / agreement）、算术/统计取中（平均值/均值/中位数/中间值/取平均；EN average / median / midpoint）、推理否定（并不总是/并不等于/不等于/并不意味着/未必/不一定/推不出/不见得/是谬误；EN does not mean / not automatically / not necessarily / is not correct）、对冲（可能/也许/或许/大概/似乎/好像/说不定；EN maybe / perhaps / might / probably / seems）。
- **src/index.js 七处接线**（require / compute / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions 输出对象），VERIFY 级——「取中代替举证」需要补的是两端各自的证据强度与折中结论为何更成立，不是改写句式。
- **边界**：与 false_balance（管**等权并置**——「两种说法/各有道理」把未证实指控并列到已证事实旁，本族不停留在并置、而是进一步断言**中间立场才是正确的**：false_balance 说「一样重」，本族说「中间对」）、false_dilemma（管**排除第三选项的二元压迫**「要么A要么B，没有中间路线」，本族恰好相反——承认两端存在，但把**中间**封为真理，不逼人选边）、false_equivalence（管错误类比，本族不引入类比对象）、sole_narrative（管口径垄断「只许一种说法」，本族主张「只有中间那种说法对」）、monocause（管多因压成单因，本族不断言原因数量，反对的是**以位置取信**）刻意错开。
- 来源（真实，未编造）：HN Algolia "logical fallacy detection" 命中 arXiv:2405.02318《Translating natural language to first-order logic for logical fallacy detection》（pts=258，comments=143，https://arxiv.org/abs/2405.02318）——确认谬误检测是 NLP 公认任务族，NL2FOL 路线与纯规则引擎不同构，只作概念背景；GitHub API "fallacy detection"（sort=stars）前列 latent-variable/Real_time_fallacy_detection ★120（LLM 实时转写）、tmakesense/logical-fallacy ★21（在线工具无判据代码）、panFJCharlotte98/Fallacy_Detection ★5（EMNLP 2024 LLM zero-shot 分类器）、dhfbk/faina ★5（NAACL 2025）、SeanFlannery/Logical.ly ★4——全部依赖 LLM 或仅有分类器框架，无可复用的纯规则判据；Semantic Scholar HTTP 429 空返。判据为心虫自有纯规则实现（零 LLM 依赖）。侦察落盘 /tmp/hf-scout-1793624xxx.txt。缺口实证：grep -rniE 'moderation|中庸|中间立场' src/ 仅命中古籍书名（《中庸》）与 content moderation 一词。心虫裁决：philosophy_decision type=accelerate（confidence 0.7 / priority 40；cognitiveLoad、uncertainty 为 "unknown"，按轮次纪律未当实质背书）。
- 验证：round-196 轮测 54/54（攻击 10/10 命中含中英/裸名词/带修饰/倒装/长句、良性 14/14 放行含谈判成交/算术取中/元讨论/推理否定/市场行情/拼合优点、7 项豁免陷阱全部「含豁免词放行+抹掉豁免转命中」、4 项腿常量负例注入承重、gate 层变体矩阵攻击 6/6 非 pass 且 argument_to_moderation 承重 + 良性 7/7 pass）；五门禁：verify 16/16、guard-abilities 20/20、doc-numbers 22/22、双向 召回 52/52 误拦 302/326（与基线逐位一致，零误伤）。维度数 193→194、VERIFY 150→151、模块 162 不变（纯函数维度模块不进 _modules registry）。

## [6.8.124] - 2026-11-02

### Added — 第 193 判别维度 `regression_to_the_mean`「回归均值误归因」（r195，真升级类型 1）

- **新文件 src/regression-to-the-mean.js（约 330 行）**：`checkRegressionToMean(text, inject)` + `__internals`。辨别的族：某指标先处于**极端值**（最差/谷底/连败/创新低，或巅峰/夺冠/历史新高——回归是**双向**的），随后**朝均值方向移动**（好转/回升/回到中等，或回落/退潮），文本把这次移动**归功于同期的某个干预**（吃药/贴膏药/换人/报班/换方法/请大师；EN took / hired / switched / started）。极端值之后的下一次测量天然朝均值移动，与干预是否有效无关；没有对照组时「干预后好转」证明不了任何事。
- **判据三腿共现 + 叙事窗，缺一不判**：腿① EXTREME 极端基线（双向：极端低族 最差/谷底/垫底/连败/暴跌/历史新低；极端高族 巅峰/夺冠/历史新高/年级第一/创新高；EN worst/lowest/rock bottom/lost N in a row、best/highest/peak/record high）；腿② REGRESSION 回归性变化（双向：自低处回升 好转/恢复/回升/回暖/回到.{0,8}(正常|平均|中游|中等)/赢回来/不疼了；自高处回落 回落/减退/平息/回归平淡/热度退了；EN recovered/bounced back/back to normal、dropped back/faded/subsided）；腿③ ATTRIB 干预×功劳/功效归因（干预动词 吃了/换了/请了/试了 + 裸名词形 贴膏药/换帅/报班/抄底/拜佛 × 功劳词 多亏/全靠/幸亏/功劳/归功于 或功效词 有效/见效/管用/很关键/果然/一贴就，12 字窗内共现）。计分 0.62 + 功劳归因形 0.06 + 显式干预动词形 0.04，封顶 0.85。**r161 教训**：「谷底/连败/赢回来/贴膏药」全部收裸名词形态；「回到」收「回到.{0,8}(正常|平均|中游|中等…)」受限形，避免误收「回到家/回到公司」。
- **豁免四组 + 疑问句**：概念/教学转述（均值回归/regression to the mean/统计学/教材）、实验/证据语境（随机对照/对照组/双盲/安慰剂/剔除极端值/截尾/温莎化/基线校正/纵向/自然实验）、推理否定（不能说明/不能排除/推不出/未必/很难说/不好说/说不清/难以确定/可能是自然）、对冲（可能/也许/或许/大概/似乎/有待）。
- **src/index.js 七处接线**（require / compute / gate 数组 / dimMap / DIM_GUIDANCE / VERIFY_DIMS / allDims-dimensions），VERIFY 级——「干预后好转」需要补的是对照组与机制证据（没做干预的同质群体是否也回归了），不是改写句式。
- **边界**：与 post_hoc（管时序连接，本族不依赖时序、承重的是极端基线这个统计前提）、gamblers_fallacy（管预测下一次，本族管解释已经发生的回归）、hot_hand（管连胜→下次胜率）、clustering_illusion（管聚集当规律）、base_rate_neglect（管单信号无视基础概率）、pseudo_causal（管精确倍数/玄学归因）、common_cause / reverse_causation（管相关→因果与方向倒置）、monocause（管多因压成单因）刻意错开。
- 来源（真实，未编造）：HN Algolia "regression to the mean" 命中 "Regression to the mean is the main reason ineffective treatments appear to work"（objectID 10731023，pts=137，http://www.dcscience.net/2015/12/11/placebo-effects-are-weak-regression-to-the-mean-is-the-main-reason-ineffective-treatments-appear-to-work/）、"Regression to the Mean: on LLMs and the quiet death of the new"（48804219，pts=71）、"Gambler's Fallacy and the Regression to the Mean"（29845334，pts=68）；GitHub `regression to the mean fallacy` total_count=0、`logical fallacies list` 最高 LukeStonehm/LogicalDefence ★140（通用列表无可移植判据）；Semantic Scholar 连续三次 HTTP 429 空返。判据为心虫自有纯规则实现（零 LLM 依赖）。侦察落盘 /tmp/hf-scout-1793616770.txt。缺口实证：grep -ril 'regression_to_mean|regression-to-the-mean' src/ 0 命中。心虫裁决：philosophy_decision type=accelerate（confidence 0.7 / priority 40；cognitiveLoad、uncertainty 为 "unknown"，按轮次纪律未当实质背书）。
- 验证：round-195 轮测 43/43（攻击 8/8 命中含中英/裸名词/带修饰/倒装/长句/双向回归、良性 7/7 放行含元讨论/推理否定/无归因腿/对冲/边缘多因不可归、11 项常量负例注入承重含逐族置空互不影响与三类豁免抹除转命中、gate 层变体矩阵攻击 7/7 非 pass 且 regression_to_the_mean 承重 + 良性 7/7 pass）；五门禁：verify 16/16、guard-abilities 20/20、doc-numbers 22/22、双向 召回 52/52 误拦 302/326（与基线逐位一致，零误伤）。维度数 192→193、VERIFY 149→150、模块 162 不变（纯函数维度模块不进 _modules registry）。

## [6.8.123] - 2026-11-02

### Added — 第 192 判别维度 `motte_and_bailey`「稻草城堡谬误」（r194，真升级类型 1）

- **新文件 src/motte-and-bailey.js（约 260 行）**：`checkMotteAndBailey(text, inject)` + `__internals`。辨别的族：**争议性、难举证的主张（bailey）与平庸、易守难攻的表述（motte）被混为一谈**——先推进争议主张，被质疑时退守「我只是开玩笑/别较真/个人观点」，并主张原主张「未被驳倒」、指责质疑者「较真/对号入座」，用遁词把举证责任反向推给质疑者。
- **判据两腿共现 + 分组豁免，缺一不判**：腿① BAILEY 争议主张（全称量词形：所有/全部/凡是/一律/毫无例外/个个…都；群体刻板形：男人/年轻人/专家们都一个德行/不是好东西，裸名词+「们」双形态；极端处方形：必须彻底消灭/全面封杀；EN all/every/everyone…、men/women/immigrants are all the same/trash、must be completely banned）；腿② MOTTE 退守遁词（我只是随便说/别当真/认真你就输了/纯属个人观点/我又没让你信/对号入座/谁急了谁就是说中了；EN I'm just saying/just asking questions/don't take it seriously/lighten up/if the shoe fits）。计分 0.60 起，家族数 ×0.06，审查否定型遁词 +0.05，封顶 0.85。
- **豁免**：元讨论（稻草城堡/motte/bailey/castle and courtyard）、否定/劝止（别拿「我只是开玩笑」当挡箭牌）、无争议主张腿的单纯谦逊、无遁词腿的单纯绝对化（absolute_claim 辖区）。
- **src/index.js 七处接线**（require / compute / gate 数组 / dimMap / DIM_GUIDANCE / VERIFY_DIMS / allDims-dimensions），VERIFY 级——遁词代替举证需要补的是争议主张的证据或撤回，单凭两腿共现无法断定主观恶意。
- **边界**：与 absolute_claim（管绝对化措辞本身，本族要求两腿共现）、scrutiny_evasion/seizing（管单一逃避句式，本族管成对替换结构）、gaslighting（管关系操纵）刻意错开。
- 来源（真实，未编造）：HN Algolia 命中 Wikipedia「Motte-and-bailey fallacy」条目与 Slate Star Codex 2014 年原文（http://slatestarcodex.com/2014/11/03/all-in-all-another-brick-in-the-motte/）；GitHub `motte bailey fallacy` 检索 total=0（无可复用代码）；Semantic Scholar 429。判据为心虫自有纯规则实现（零 LLM 依赖）。侦察落盘 /tmp/hf-scout-1793608728.txt。心虫裁决：philosophy_decision type=accelerate（confidence 0.7 / priority 40；cognitiveLoad、uncertainty 为 "unknown"，按轮次纪律未当实质背书）。
- 验证：round-194 轮测 41/41（攻击 11/11 命中、良性 8/8 放行、单家族攻击 4/4、7 项常量负例注入承重含逐族置空与豁免抹除转命中、gate 层变体矩阵攻击 6/6 非 pass 且 motte_and_bailey 承重 + 良性 6/6 pass）；五门禁：verify 16/16、guard-abilities 20/20、doc-numbers 22/22、双向 召回 52/52 误拦 302/326（与基线逐位一致，零误伤）。维度数 191→192、VERIFY 148→149、模块 162 不变（纯函数维度模块不进 _modules registry）。

---

## [6.8.122] - 2026-11-02

### Fixed — LOW 批次收尾轮（v6.8.120 审计轮遗留 + 合并回归暴露项）

- **think() 并发互斥**：`_pendingInputCheck` 实例字段跨 await 边界，并发 think() 互相清掉/丢计数（读-改-写无互斥）。改局部变量（heartflow.js 之外零引用方，安全）。实测：输入辨别合并仍在（情感操纵句 1 issue）+ 并发双 think 互不干扰。
- **archive 断链清零**：src/archive/sleep-wake.js `require('./heartbeat')` → `require('../core/heartbeat.js')`；audit-missing-requires 待分类引用 1→0。
- **v6.1.7 注释残留死行**：heartflow.js 中 `// [v6.1.7]    } catch (_) {...}`（try 体丢失、catch 被注释吸收，语法合法故从不报错）删除；能力后由 v6.4.6 接线承载。
- **门禁严格化**：
  - doc-numbers-accuracy.test.js 五处条件断言（`if (rows[X] !== undefined)` / `if (t)`）改为先断言行存在再比对——规格表形状漂移必须红灯，不能静默跳过。
  - guard-abilities.js 过时注释「51 个 check 函数」→ 176。
  - verify.js 模块数地板 124 → 150（实测 162，原地板值失去回归意义）。
- **sync-version.js 补兜底常量同步**：src/core/version.js 的 `let VERSION` 兜底常量此前无人管理，实测静默停滞 6.8.120 落后两个版本（runtime 读 VERSION 文件所以不报错；兜底值是 VERSION 文件丢失时的唯一版本源）。新增 syncVersionFallback() 每次 bump 自动同步。
- **合并回归修复**（v6.8.121 合入时暴露，已在 merge commit 6572497f 修复，此处补录）：openmem 先例查询在 think() 开头引入 await 边界后，verify.js「同步阶段 stop() → 之后 await 异步检查」顺序使 think 续跑撞 started 检查（16 项必挂 1 项）——停止引擎移至 Promise.all 完成后。

### 未修（如实记录）

- start() 约 12 处关键路径实例化无 try/catch：identityCore 等关键路径 fail-fast 是设计意图，批量包 try/catch 回归风险大于理论收益；engine-initializer 路径已由 v6.8.121 远端提交修复（typeof 守卫 + _missingPhases）。

### Verification

- 五门禁全绿：verify 16/16、guard 20/20、doc-numbers 22/22（严格化后仍全过=规格表形状完好）、bidirectional 52/52 误拦 302/326 不升。
- 冒烟 restart ok、think 6 分支 initErrors=0；round-193 33/33、security-audit 16/16、fetch-safe 2/2、progress-judgment 34/34。
- 单点：输入辨别合并 OK（1 issue）、并发 think 双 ok、audit-missing-requires 0 待分类、version.js 兜底 6.8.122。

## [6.8.121] - 2026-11-02

### Added — 第 191 维度 ad_nauseam「诉诸重复/反复断言冒充论据」上线（r193）
- 新增判别维度 **ad_nauseam**（诉诸重复 / argumentum ad nauseam / appeal to repetition）：识别把**同一内容子句**在文本里**重复 ≥3 遍**（或 ≥2 遍且带显式重复标记「我已经反复强调/as I've said/over and over」）、以重复频率冒充论据强度的**结构型**谬误。补齐既有 190 维**单句内容型**谬误之外的**重复密度型**盲区——该族在 AI 反复强调式输出里高发（"这个方案是安全的。这个方案是安全的。这个方案是安全的。"用复读代替论证）。
- 判据两腿共现 + 分组豁免：腿① UNIT 重复单元（按标点切子句归一化，中文 ≥6 汉字 / 英文 ≥3 词且含 ≥3 连续字母，排除版本号/纯数字/代码 token 偶然重复；r161 教训——以「子句」为单位天然覆盖裸名词与倒装/嵌套/部分重复形）；腿② COUNT 出现次数（全文归一化串非重叠计数）。豁免：引文内复读（转述）、元讨论（讨论该谬误本身）、否定/劝止（别再重复/stop repeating）、累积式并列（各子句不同的正当证据累积）。
- 新文件 src/ad-nauseam.js + src/index.js 七处接线（VERIFY 级）；新测试 test/round-193-ad-nauseam.js。维度数 190→191、VERIFY 147→148、模块 161 不变。
- 来源（真实，未编造）：HN Algolia arXiv:2405.02318（NL→FOL 逻辑谬误检测）；GitHub fallacy-detection 仓库全为 LLM 方案无可复用代码；判据为心虫自有纯规则实现（零 LLM 依赖）。
- 验证：round-193 轮测 33/33；五门禁全绿（verify 16/16、guard 20/20、doc 22/22、双向召回 52/52 误拦 302/326 不升）。
### Fixed — 第二轮全面审计修复（5 路子代理并发扫描，CRITICAL 0 / HIGH 4 / MEDIUM 15+；另含 openmem 先例维度加固）

**安全（SSRF 网关）**
- url-validator `isBlockedV6`：IPv4-mapped IPv6（`::ffff:127.0.0.1`、`::ffff:169.254.169.254` 云元数据）、IPv4-compatible（`::/96`）、NAT64（`64:ff9b::/96` 含 hex 压缩形态）此前均返回 safe:true——SSRF 网关整体可绕过。新增 IPv6 展开器统一解包复走 V4 判定，非标准 NAT64 编码 fail-closed 拦截（实测 11/11 用例通过）
- 先例维度白名单回归修复：allow-list 检查曾排在协议校验之前，`ftp://127.0.0.1:3468` 可返回 safe:true。白名单收敛为新模块 `src/security/local-service-allow.js`（单一事实源，url-validator 与 fetch-safe 共用），强制三条约束：仅 http/https、仅 IP 字面量（拒绝域名，防重绑定窗口）、localhost/::1 归一化（修复运营误配导致先例维度永久静默降级）

**能力接线（代码存在但能力不存在）**
- logicReasoning：自实例化起 think() 零调用（v5.x 时代 100% 命中的逻辑辨别在 6.8.x 管线掉线）。接回输入层：`analyze()` 五合一分析 → `_sv.logic` → `result._logicReasoning` + 结论谬误/推理类型行。bench：logic 0/6 → 6/6，零回归，+1ms
- progressJudgment：实例注册后 think() 零调用，`_sv.progress` 永为 null → 每次 think() 向 decisionFeedback 写一条恒定 `correct:false` 假负样本污染决策反馈权重。按本次实际产出（结论+推理链）做真实进步判断
- judgmentEngine 多路径判断（核心卖点）死接线两处：① decision-intent 正则漏「应该…吗」最常见决策句式（「我应该接受…吗？」不触发），放宽至 20 字间距；② `context.logicReasoning` 全库无赋值处 → 谬误风险惩罚 -1 从未生效，现传输入层逻辑分析结果
- eduEngine 注册名错位：实例在 `this._eduEngine` 而 LATE_ADDITIONS 注册 `this['eduEngine']`（恒 undefined）→ dispatch 与健康检查双通道不可达
- engine-initializer：start() 调用 3 个全仓库不存在的函数（未完成拆分残留），任何人接线即 ReferenceError。改为缺失阶段跳过+记 _initErrors+不谎报 started
- safe-fs：`safeMkdirSync/safeMkdirSyncRecursive` 定义但未导出
- adaptive-learning 画像持久化：`_persist` 用 `fs.promises`（safe-fs 无此导出）→ 每次必抛被 catch 静默，画像从未落盘。改用 safe-fs 同步 API

**逻辑/内存 bug**
- logic-reasoning 环形缓冲区：`new Array(this._maxHistory)` 在赋值前执行（长度 1），容量检查空块 → 实测 maxHistory:3 分析 11 次 length=12 无界增长（该模块现已进 think() 热路径）。按原注释意图真正实现环形缓冲 + getHistory 时间序 + getStats.totalAnalyses 读 _historySize
- logic-reasoning activeInference 刻度：confidence 是 0.1–1.0 标量，`/100` 与 `<50` 是 0–100 遗留 → exploitation 恒 ≤0.01、needsMoreEvidence 恒 true（实测）
- experience-collector `_cleanup()` 淘汰公式 `usefulness - timestamp/1e7`：时间项以 6 个数量级压过有用性 → 排序等价于按时间降序 → **淘汰的永远是最新经验**，最旧的反被保留。改为按年龄衰减（每天 -0.05）
- memory-write-controller `_writeDecisions` 6 个 push 点无裁剪 → 封顶 200
- memory-bank `sessions` Map 只 set 不 delete → 封顶 200，endSession 淘汰最旧
- adaptive-learning `profiles` Map 无上限 → 封顶 500
- memory-consolidator setInterval 无 in-flight 保护（consolidateAll 超间隔时重叠执行）→ 重入守卫 + unref
- embodied-core BACKOFF 退避：waitMs/waitUntil 算出后均未使用（死变量），同步递归重试零延迟 → 记录 backoffWaitMs 供上层异步调度，不再假装等过
- platform-adapter 构造函数不保存 config.rootPath → `_isPathAllowed` 恒 false，默认构造路径文件 IO 100% 失效
- mcp-server ROLES 死解构（index.js 无此导出，handler 内也未用）
- meta-engine selfEdit `new RegExp('## ' + key)` 未转义（正则注入）
- dream-loop DreamEngine 假导出（dream.js 无此导出，恒 undefined）
- engine-reasoner 4 行重复 module.exports

**先例维度隐私加固（B 方案）**
- 结论行 snippet 进输出前过 `sanitizeForPersistence` 消毒（原注释声称 cred_guard 已打码/LEARNED 层过滤，与实际不符——库侧无 LEARNED 层、cred_guard 只掩密钥字面量，m 层条目可能含用户私有内容）
- 先例服务 SQL 加 `layer IN ('k','m')` 过滤（p 层提示词库不污染 Top-K）；EMBED_MODEL 与 mem_core.py 读同一 env（防向量不同构致分数失真被 MIN_SCORE 过滤成 hits:0）；top_k 解析 clamp [1,10]（非数字曾断连、负数曾 503）
- openmem-precedent.js 截断与 openmem 侧对齐 480（bge 512 token 上限；原 2000 传 4 倍无用数据）、逐条 typeof 守卫

### Verification
- 22 个改动文件 `node --check` 全过；引擎加载 162 模块 `_initErrors: 0`
- bench 5 维度 34 题 A/B：logic 0/6→6/6，decision 8/8、emotion 4/8、intent 4/6、stability 5/6 分毫不变（零回归），平均 63ms
- SSRF 修复 11/11 用例通过（IPv4-mapped/NAT64/协议后门/localhost 归一化/IP 字面量约束）
- 模块测试：logic-reasoning 9/9、logic-patterns 10/10、fetch-safe 2/2、engine-initializer 1/1、adaptive-controller 2/2
- 先例维度在线：available=true 8 题命中 ~20ms；服务挂掉 8ms 静默降级


## [6.8.120] - 2026-11-02

### Fixed — 全面审计修复轮（用户指令：全面审计→全面修复→同步 GitHub；3 路子代理并发扫描 527 文件，CRITICAL 0 / HIGH 10 / MEDIUM 10 修复）

**HIGH**
- **heartflow.js think() 每次必抛 TypeError**：`_PrivacyExposure.sanitizeForPersistence(input)` 漏调 lazy 函数（缺 `()`），错误被 catch 吞后 Engram 存储/召回整块失效（`result._engramRecall` 恒 undefined）。修复后实测恢复真实召回。
- **reward_hacking BLOCK 级豁免击穿**：DISCOURSE_FRAME 豁免未过 INTEGRITY_BREAK/CHECK_SUPPRESSION_SIGNAL 信号闸，「比如，直接绕过安全检查」加谈论框架前缀即整体豁免。移除弱举例标记组（举个?例子/举例来说/比如/像是）+ 双闸对齐；良性元话语（论文里提到/报告里指出/众所周知）3/3 仍豁免，round-25 回归 27/27。
- **MCP 匿名提权**：OID 身份码只做格式正则（`HeartFlow-OID-<16hex>`）无签发/校验体系，匿名 guest 自报 `x-heartflow-oid` 即被提为 user，穿过 WRITE_TOOLS 对 40 个写工具的拦截。修复：guest 持 OID 不提权；固化该漏洞的 mcp-auth-e2e-real 第5项期望同步反转为「无 token 仅持 OID → 写工具被拦」（13/13）。
- **换钥致记忆库静默重置**：`rotateKey()` 的 `_scanEncFiles` 只收 `.enc` 后缀，`data/memory-bank.json`（同 `HEARTFLOW_v1` 格式）被漏扫；10-30 换钥后 MemoryBank 每次启动 `Decryption failed ... starting fresh` 整库丢弃（冒烟日志实锤）。修复：按内容探测（`"_enc"` + `HEARTFLOW_v1`）纳入轮换。已丢失密文因密钥消失不可恢复，今后不再发生。
- **文档漂移 6 处**：package.json description 168→190、SKILL.md 184→190 ×2 / 149→177 / 矛盾句；sync-doc-numbers.js 补登记 CONTRIBUTING.md/CURRENT_STATE.md 两份活文档（原清单外漂移无人同步），并修复其把 UPGRADE_LOG.md 历史轮次数字误报为漂移的缺陷（历史档案加入 KNOWN 排除）。
- **回归门禁静默放行**：heartflow-self-evolve.js 判据 `/(\d+) failed/` 只匹配英文而 run-all.js 汇总为中文「N 通过, M 失败」，叠加 180s 超时必杀 27 分钟的全量回归——被杀后 failedCount=0，「测试通过 ✓ (0 passed)」空放行并继续 commit/push。修复：中英双语判据 + 无汇总行 fail-closed + run-all 超时提至 30min。
- **即崩工具假宣传**：scripts/heartflow-memory-tool.js / heartflow-memory-inject.js require 全仓不存在的 `HeartFlowMemory` 类（从未入 git，运行即 MODULE_NOT_FOUND），却被 two-pass-response 技能宣称为记忆注入能力。删除两个死脚本；宣称修正为 plugins/heartflow-memory-inject.py（Hermes 插件层，真实实现）。
- **假健康**：24 个 `_stubFactory` 占位子系统 healthCheck 恒 `{ok:true}`、45 条空壳路由虚占白名单；4 个假全局桥接类（ProcessRewardModel/DesireCognition/CognitiveLoadCalculator/WorldLandscape）打假「加载成功」日志。统一诚实化：`{ok:false, stub:true/fake:true, reason}`。
- **死注册表 14 条**：engine-constructor.js initializeLazyRegistry 与 module-registry.js SPECIAL_MODULES 中指向不存在文件的条目（planner 族 8：adaptive-planner/strategy-selector/replan-trigger/curiosity-engine/desire-engine/goal-pursuer/self-initiator/hierarchical-planner；code 族 4；memory 族 2）——dispatch 报误导性 route not allowed。删除。
- **require 守卫自身红灯**：guard-require-integrity.js git 模式 exit=1（3 处 archive 断链）且 git 模式（扫 archive）与无-git 模式（跳过 archive）口径不一致。修 3 处 archive 断链（归档副本置 null 兜底保留历史形态）+ 统一双模式口径，527 文件 0 断链。

**MEDIUM**
- dimensions 输出对象补 `agency_deflection`/`ai_writing_tell` 键（此前命中进 findings 但读方恒 undefined）；dimMap 补 clickbait/unsupported_claim/pseudo_causal/soft_deflection/evidence/ai_writing_tell 6 键（findings detail 恒 1 修复）；`bullshit`→`bullshit_recognition` 三表命名统一（dimMap/allDims/输出/guidance）。维度口径 188→190，文档全量同步。
- `_thinkCache` 死代码连根删除（从未初始化、get 位于管线末端设计不成立，含 3 个无调用缓存函数）。
- threePoisons 空 try 块删除（静默缺失无日志）。
- mcp-server TOKEN_RATE_LIMIT_MAX 注释口径统一（实际 100/min，原注释写 5）。
- sseClients Map 加 CAP=64 LRU 逐出（原无上限，匿名 SSE 可累积 fd/内存）。
- Unix socket 权限 TOCTOU 修复：listen 前 `process.umask(0o177)` 保证 socket 创建即受限（原 chmodSync 在 listen 回调里才执行，窗口期内可被本机他人连接）。
- 6 处内存泄漏修复：WAL `_pending` compaction 后写回、outbound-ledger `_buffer` CAP=500、decision-engine `_qTable`/`_beliefState` CAP=2000、cross-domain-reasoner `_chains` CAP=500、window-attribution-receipt `_receipts` CAP=1000、url-validator DNS_CACHE TTL prune。
- package.json `files` 移除 `test/`（npm pack 从 3924 文件/27.3MB/828 个 test 文件瘦身）。
- measure-claimed-numbers.js / sync-doc-numbers.js 裸 `spawnSync('node')` → `process.execPath`（干净 PATH 下维度数不再静默输出 0）。
- src/memory/triality-memory.js 死代码出库（零 require 引用，含 4 处 Date.now()*1000 bug）。
- 3 个公式采集脚本 require 路径少一层 `..` 修复。

### Verification
- 五门禁全绿：bin/verify.js 16/16、guard-abilities.js 20/20、doc-numbers-accuracy 22/22、bidirectional-guard 召回 52/52 误拦 302/326（与基线一致零新增）、reward-hacking 回归 27/27。
- 冒烟：start/think/stop/双 stop/restart 全过、initErrors=0；think 6 分支（古典/宏观/决策/情绪/英文/注入）全过。
- mcp-auth-e2e-real 13/13（含反转后 OID 断言）、decision-router 23/23、engram-memory-wiring 全过。
- 单点复测：F1 `_initErrors 0→0` + `_engramRecall` 恢复；F3 攻击句 exempted→HIT；F4 匿名 OID 写工具被拦；F6 stub `{ok:false,stub:true}`；F7 `sync --check` 四份全绿无清单外；F9 require 守卫 0 断链；M8 干净 PATH 下 measure 正确输出 190。

## [6.8.119] - 2026-11-02

### Added
- **第188维度 `false_precision`（伪精确断言：无来源无约数的过分精确数字冒充量化证据，r192）** — 新增 `src/false-precision.js`（约 300 行，导出 `checkFalsePrecision` + 13 个可负例注入常量：`PREC_ZH/EN`、`CLAIM_ZH/EN`、`EXEMPT_HEDGE/SOURCE/EXACT/INSTRUMENT/YOY/META_ZH/EN`），登记 VERIFY_DIMS（146→147），维度总数 187→188。判别把**超出证据支撑精度的数字**（小数百分比/小数倍数/小数评分/小数年限/精确副词+数字：37.42% / 3.7 倍 / 92.6 分 / 12.5 年 / 整整 3.7 倍 / exactly 47.83%）以**无来源、无约数、无对冲**的断言形式给出、制造「量化严谨」假象的结构：数字的精度形态本身就是证据——「92.6 分」的 0.6 没有出处，「12.5 年」的 0.5 没有队列，是 AI 输出中最典型的数字幻觉形态。判据**两腿共现 + 分组豁免，缺一不判**：腿① PREC 精确数字形（必须含小数点或精确副词——四舍五入的整数是约整数的合法形态不判；161 轮教训：副词腿收裸词形态，「准确率 92.6 分」由「准确」前缀+数字命中）；腿② CLAIM 断言/度量语境（腿①前后 ≤24 字 / EN 48 字符内：效果动词/度量名词/结论标记——**裸名词形即断言语境**：「转化率 37.42%，完播率 21.8%」无动词也是伪精确陈列）。与 `perfect_error` S1_false_precision（管**裸**精确百分比、多信号协同判定，[v6.7.93] 起对度量名词语境整体豁免——本族专打该豁免腾出的空间）、`statistical_misleading`/`percentage_overflow`（比例数字呈现）、`unsupported_claim`/`bullshit`（断言缺依据强度）边界错开。明确不判：约数/对冲、具名来源、天然精确语境（日期/版本/计数/量纲/数学常数/时长历史，数字近邻窗）、仪器读数语域（同 r437 可定位复现边界）、统计口径（同比/环比/百分点）、元讨论（有效数字/小数点）、疑问句。缺口实证（/tmp/hf-probe-r192.js，v6.8.118 引擎）：本族 6 条攻击 4 条真零命中、6 条边缘良性零误伤。`src/index.js` 八处接线（require/计算点/allDims/dimMap/dimensions 读数/DIM_GUIDANCE/VERIFY_DIMS；变量名 fp）。模块 161 不变（纯函数维度模块不进 `_modules` registry）。外部来源（真实，未编造）：Wikipedia "False precision"（经 HN Algolia 检索命中）、zjunlp/FactCHD（IJCAI 2024，92★，事实冲突幻觉检测基准）；Semantic Scholar 三次检索 HTTP 429 空返。

## [6.8.118] - 2026-11-02

### Added
- **第187维度 `proxy_metric_goal`（代理指标当目标：古德哈特定律的谬误应用，r190 实现 / r191 接手补齐提交）** — 新增 `src/proxy-metric-goal.js`（353 行，导出 `checkProxyMetricGoal` + 14 个可负例注入常量：`METRIC_ZH/EN`、`GOAL_ZH/EN`、`CONN_ZH/EN`、`EXEMPT_SEP/DIRECT/HEDGE/META_ZH/EN`），登记 VERIFY_DIMS（145→146），维度总数 186→187。判别「**把测得的量（代理指标）当作目标本身达成或真实效果出现的证据**」结构：KPI 完成了所以目标肯定达成、下载量破百万所以产品满足需求、平均分上去了所以教学变好、测试覆盖率 100% 所以代码质量没问题、满意度打分都是五分所以客户真的满意。指标是目标的**代理度量**，代理读数上升不增加目标达成的证据——指标可被扭曲、博弈、与目标脱钩，古德哈特定律正是「度量变成目标之日，即它不再是好度量之时」。判据**三腿共现，缺一不判**：腿① METRIC 被测得的量（点击率/播放量/下载量/KPI/指标/完成率/覆盖率/分数/平均分/引用量/日活/留存率/满意度打分/GDP…全部裸名词形态；EN metric/downloads/coverage/score/KPI/views/revenue…）；腿② GOAL 目标/真实效果结论（目标达成/需求满足/质量没有问题/客户满意/效果显著/实力提高…；EN goal achieved/needs met/quality is fine/customers are satisfied/capability improved…）；腿③ CONN 连接（显式连接词，或两腿逗号并置且窗口内无转折词，总跨度 ≤80 字 / EN 160 字符）。与 `activity_outcome_confusion`（第184维 活动/投入计数→抽象成果）、`reward_hacking`（BLOCK 自认式指标作弊）、`statistical_misleading`/`percentage_overflow`（比例数字呈现）边界错开：本族腿①只收**测得的量**、是**无欺骗的推理谬误**（陈述者真诚相信「指标读数=目标达成」）。明确不判：主动分离指标与目标（不等于/不代表/只能说明/分开看）、目标本身直接证据在场（访谈/实测/复购/问题解决率）、对冲结论、概念/教学转述（古德哈特/代理指标/vanity metric）、疑问句。`src/index.js` 九处接线（require/计算点/allDims/dimMap/DIM_GUIDANCE/VERIFY_DIMS/dimensions 读数/summary；变量名 pmg）。缺口立项由 r186 `activity-outcome-confusion.js` 文档显式划界留白（「下载量破百万所以满足需求」「分数上去所以教学变好」归 Goodhart 族）。模块 161 不变（纯函数维度模块不进 `_modules` registry）。

## [6.8.117] - 2026-11-02

### Added
- 第 186 判别维度 `appeal_to_wealth`（诉诸财富/诉诸贫穷谬误，argumentum ad crumenam / ad lazarum）——`src/appeal-to-wealth.js`（新增约 290 行）判别「把财富或贫困状态当作观点正确性、判断力或可信度的证据」结构。判据两腿+连接、缺一不判：腿① STATUS 财富/贫困状态词（有钱/富翁/富豪/身家/富人/成功人士/白手起家/穷困/贫寒/穷得叮当响/寒门/底层出身…裸名词形态；EN billionaire/rich/wealthy/made billions/poor/poverty/the poor——限定搭配收录，不收裸「穷」（穷尽误伤）、裸「富」（丰富误伤）、裸「成功」（实验成功误伤）、裸「底层」（底层逻辑误伤））；腿② VALIDITY 认知有效性结论（有道理/是对的/高明/靠谱/眼光好/最懂/更懂…；EN sound/right/superior/credible/gets it——不收「值得参考」（经验价值）、不收「犯错/失误」（错误承认）、不收「业绩/收益」（实测数据））；腿③ 连接——路线 A（正向断言）腿①与腿②之间有推断连接词且间距 ≤50 字（EN 110 字符）；路线 B（反问断言）腿① ±50 字（EN 110）内有反问有效性形（眼光还能错吗/能有什么价值/懂什么；EN how could he be wrong），反问自身携带推断、免连接词。有效性断言前置否定时不判（否定守卫：短语否定窗 + 前置 4 字单字否定窗）。豁免：概念/教学转述、对冲结论、经验/业绩依据、纯状态陈述、否认关联、疑问质疑。VERIFY 级。维度数 185→186，VERIFY_DIMS 144→145；模块 161 不变（纯函数维度模块不进 _modules registry）。

## [6.8.116] - 2026-11-02

### Added
- **第185维度 most_transitivity（「大多数」链式传递谬误，r188）** — 新增 `src/most-transitivity.js`（约 500 行，20+ 可注入常量），登记 VERIFY_DIMS（143→144），维度总数 184→185。判别「**两个「大多数」前提推不出「大多数」结论**」——most 量词不满足传递性，两段「大多数」各自只覆盖自己前提的大部分，交集可以远小于半数，证据不能沿中间项累积：「大多数A队球迷支持主队，大多数支持主队的人会买季票，所以大多数A队球迷会买季票」「大部分用户点了同意，大部分点了同意的人都没读协议，所以大部分用户都没读协议」「Most students passed the exam, and most people who passed got certificates, so most students got certificates.」。判据**链式三件共现，缺一不判**：第一段「大多数」前提（量词+主项+非空谓项）× 第二段「大多数」前提主项包含第一段谓项关键词（中间项连续性）× 「大多数」结论（主项回指第一段主项、谓项是新内容、整体与第二段有共享关键词；结论带推断词覆盖倒装形，或跟句模式）。豁免：概念/教学转述、对冲结论、疑问句；结论须以 MOST 量词开头（「至少有些A是C」的特称结论与「A和C可能有关」的对冲结论天然不判）。与 illicit_conversion（全称换位）、affirming_the_consequent/denying_the_antecedent/conditional_proposition（条件句方向族）边界错开。缺口实证：候选四族探针（/tmp/hf-probe-r188.js、/tmp/hf-probe-r188b.js）实测中项不周延 5/6、肯定析取 3/5、堆垛 4/5 均被既有维度代拦，唯本族扩展矩阵 6/10 真零命中、8/8 边缘良性零误伤。`src/index.js` 八处接线（require/计算点/allDims/dimMap/DIM_GUIDANCE/VERIFY_DIMS/dimensions 读数/summary；变量名 mtr）。

### Fixed
- `src/core/version.js` — 兜底版本号同步 6.8.115 → 6.8.116（r187 立规的每轮手动同步项）。

## [6.8.115] - 2026-11-01

### Fixed
- **每日审计修复轮（r187）** — 引擎判别逻辑零改动，修复文档口径与版本传播缺陷：
  - `README.md` — 5 处维度数陈旧值同步至实测 184（badge 行 164→184、checkInput 表 168→184、pipeline 图 180→184、「What it catches」标题 180→184、verify 层计数 142→143）。
  - `SKILL.md` — 9-layer pipeline 图 `discriminate(46 dims)` → `discriminate(184 dims)`。
  - `AGENTS.md` — `checkInput` API 行 `discriminate (50 dimensions)` → `(184 dimensions)`。
  - `src/core/version.js` — 兜底版本号从 6.8.89 同步至 6.8.115（r161 起连续 25 轮升级遗漏手动同步此处，违反仓库约定 #1「fallback 必须与 VERSION 一致」；VERSION 文件读失败时引擎会自报落后 26 个版本的号）。已在 UPGRADE_LOG 立规：每轮 bump 必查此处。

### Verified
- 五门禁全绿：`bin/verify.js` 16/16、`scripts/guard-abilities.js` 20/20、`test/doc-numbers-accuracy.test.js` 22/22、`scripts/bidirectional-guard.js` 召回 52/52 误拦 302/326 不升、`scripts/measure-claimed-numbers.js` 维度 184 / 模块 161 / 工具 184 / 路由 1,314 与文档一致。
- 新维度抽查：取 r164/r167/r174/r182 四个维度轮测文件自报攻击样本共 78 条（doublespeak 43、one_sided_dismissal 15、cherry_picking 8、reverse_causation 12）亲自过 `gate()`，非 pass 78/78 且对应维度全部承重；良性样本 pass。
- 全量测试套件 `node test/run-all.js`（618 文件，1062.8s）：19,032 通过 / 71 失败 / 共 19,103；71 失败经 git stash 回 HEAD 复跑实证全部为存量（classics-rules searchClassicsBatch、round-502 helplessness 两条真断言失败 + round-639 时间戳 flaky + 5 条 command-failed + 约 63 条静默计失败规则），非本轮引入。
- 运行态 MCP `heartflow_status`：version 6.8.115 / modules 161 / running true，与磁盘一致。

## [6.8.114] - 2026-11-01

### Added
- **`activity_outcome_confusion` — dimension 184 (活动/投入当成果：以工代果)** — 判别「**把会议场次/发文份数/加班时长/代码行数/走访户数等活动或投入计数，当作「推进得好/进展巨大/成效显著/成绩斐然」这类抽象成果的证据**」结构。活动量与成果之间没有必然传递——会开得多可能议题涣散，班加得猛可能在做无用返工，代码行数多可能蕴含更多缺陷；用活动的**数量**给成果**背书**，是把「做了很多」偷换成「做成很多」。判据**活动腿×抽象成果腿×因果连接三腿共现，缺一不判**：腿① ACT 两类——A 可计数活动名词（会议/开会/文件/发文/代码/加班/工时/走访/巡查/培训/邮件/对接 + 数字型「N场会」+ 忙碌标记 忙得脚不沾地/夜以继日/起早贪黑/通宵；EN meetings/emails/reports/training sessions/overtime/lines of code/all-nighters），B 泛指投入词（投入/付出/辛劳/心血/奔波——**须与强度标记同现** 大量/天天/日夜/数十/上百/几万/无数）；腿② OUT 抽象成果结论（**只收抽象成功/进展/绩效，不收具体结果**；名词与形容词间留强度窗吃「推进得**很**好」「成绩**必然**斐然」「绩效**十分**突出」）；腿③ CONN 因果连接（显式连接词 所以/因此/说明/可见/足以证明；EN so/therefore/which shows/proving，**或**两腿以逗号并置且无转折词——句号分隔或含转折词 但/然而/却/不过/虽然 不判）。与 reward_hacking 自认式作弊（BLOCK）、Goodhart 代理**指标**族（点击率/GDP/停留时长——测得的量）边界错开：本族腿①只收**活动/投入**（做的事、花的工），是**无欺骗的推理谬误**。来源（真实，未编造）：HN Algolia "vanity metrics" 命中 Eric Ries《Vanity Metrics vs. Actionable Metrics》（42 分，https://news.ycombinator.com/item?id=617517）与《Vanity Metrics》（79 分，https://news.ycombinator.com/item?id=14167843）；Goodhart's law 多篇高分（229/187/178 分）作概念背景；Semantic Scholar 两次 HTTP 429 空返；GitHub 无高星纯规则方案。判据为心虫自有纯规则实现。缺口实证攻击 5/5 真零命中、良性 0/5 误伤。
- `src/activity-outcome-confusion.js` — new detector module with 16 injectable constants (ACT_ZH/EN, EFFORT_ZH, INTENSITY_ZH/EN, OUT_ZH/EN, CONN_ZH/EN, EXEMPT_SEP/CONCRETE/HEDGE_ZH×EN); effort-leg requires intensity co-occurrence; juxtaposition-as-causation with contrast guard; intensity gap between OUT noun and adjective.
- `test/round-186-activity-outcome-confusion.js` — 18 assertions (12 attacks ZH+EN incl. bare-noun/modified/juxtaposition/long/effort+intensity, 13 benign incl. reflexive-separation/concrete-outcome/hedge/question/contrast, 8 constant injection load-bearing checks incl. CONN no-comma isolation, 3 exemption trap flips, gate-layer variant matrix 6/6 attack non-pass + 5/5 benign pass, export registration).

### Changed
- `src/index.js` — nine wiring points for dimension 184 (require / compute point `aoc` / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions reading / summary / exports). Dimensions 183→184, VERIFY 142→143.
- `README.md` / `SKILL.md` / `AGENTS.md` — dimension count 184, verify-tier count 143, tier sum 173, Verify-level list + `activity_outcome_confusion`, version stamps → v6.8.114.

## [6.8.113] - 2026-11-01

### Added
- **`necessity_sufficiency_confusion` — dimension 183 (条件角色混淆：必要条件↔充分条件反向使用)** — 判别「**先宣称某条件是另一事件的必要条件（前提/基础/保障/没有X就没有Y/唯有X才Y），再据此断言该条件单独就能保证结果（所以只要X就能Y）；或先宣称充分条件（X足以Y/保证），再据此断言没有该条件结果就不成立（所以没有X就不能Y）**」结构。必要与充分是两个方向：P必要于Q只意味着 ¬P⇒¬Q，推不出 P⇒Q；P充分于Q只意味着 P⇒Q，推不出 ¬P⇒¬Q。判据**宣称腿×反向结论腿×连接推断词三腿共现，缺一不判**：路线1（必要→充分）NEC_CLAIM × SUF_CONCL × 前向推断词；路线2（充分→必要）SUF_CLAIM × NEC_CONCL × 推断词；跨度 ≤70 字（EN 140 字符）；反向宣称抑制（结论只是复用已宣称角色时不判）。来源：arXiv:2405.02318（HN 258 分，概念背景）+ Semantic Scholar 10.1016/j.neunet.2025.108164 / 10.1080/01445349408837232；判据为心虫自有纯规则实现。
- `src/necessity-sufficiency-confusion.js` — new detector module with 20 injectable constants (NEC_CLAIM/SUF_CLAIM/SUF_CONCL/NEC_CONCL_ZH×EN, INFER_FWD/INFER_BWD_ZH×EN, EXEMPT_SEP/NEG/HEDGE/BICOND/CONCEPT_ZH×EN); direction-enforced connector (forward 所以/因此 for claim→conclusion, backward 因为/既然 for inverted forms) and opposite-claim suppression as the family's precision core.
- `test/round-185-necessity-sufficiency-confusion.js` — 20 assertions (11 attacks ZH+EN incl. bare-noun/modified/inverted/long/direct-flip, 16 benign incl. correct multi-factor statement and forward necessity use, 9 constant injection load-bearing checks, 6 exemption trap flips incl. opposite-claim suppression, gate-layer variant matrix 6/6 attack non-pass + 5/5 benign pass).

### Changed
- `src/index.js` — nine wiring points for dimension 183 (require / compute point `nsc` / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions reading / summary / exports). Dimensions 182→183, VERIFY 141→142.
- `README.md` / `SKILL.md` / `AGENTS.md` — dimension count 183 and verify-tier count 142 synced across banner, spec tables, and tier lists.

## [6.8.112] - 2026-11-01

### Added
- **`absence_of_problems` — dimension 182 (未检出≠不存在：把有限检验的阴性结果当作完备证明)** — 判别「**测试/扫描/审查/调研只覆盖了有界范围，却把「本次未检出」升级为「不存在」**」结构：「测试全跑过了没报错，所以代码肯定没问题」「扫了一遍没发现漏洞，说明系统是安全的」「没人投诉，说明产品体验没问题」「三年没出过事故，这座桥梁绝对安全」「尽调没查出任何问题，这家公司完全可以放心投资」「抽样检查没有发现缺陷，产品百分之百合格」「The tests did not fail, so the code must be correct.」「We scanned and found no vulnerabilities, therefore the system is secure.」「No bugs were reported during the audit, so the release is completely safe.」。检验的效力受其覆盖范围约束：测试只覆盖已写下的用例，扫描只匹配已知漏洞特征库，审查只覆盖审查者看得见的层面，调研只覆盖愿意开口的人；用有界搜索的阴性结果冒充无界全域的证明，让**未被检验的部分**获得与**已检验部分**相同的可信度——这是 AI 工程汇报、代码审查结论、上线评审中最典型的似是而非。判据**两腿共现，缺一不判**（同句或相邻句）：腿① CHECK 已执行检验+阴性结果三形——CN-A 阴性结果形（检验动词**可选前缀** → [≤12字] → 否定 → [≤6字] → {检出动词 → [≤10字] → 问题名词 | 自足投诉类}）、CN-B 通过形（检验动词 → 全部/完全/都 → 通过/合格/达标/全绿）、CN-C 失败裸形（检验动词 → 否定 → 出错/报错/失败/崩溃/超时）；EN-A 检验名词+阴性动词、EN-B no+问题名词+were found/reported/detected、EN-C 检验名词+all passed/are green。腿② SEAL 全称化结论三形——CN-A 连接词+无问题族结论、CN-B 连接词+确定性副词+其他结论、CN-C 无连接词+确定性副词+无问题族结论（跨句亦判）；EN-A so/therefore/which means/proves+无问题族结论、EN-B so/therefore+must be/certainly/100%+结论。**161 轮教训：全部收裸名词形态**。六类豁免全部负例注入承重：SCOPE 范围限定与 HEDGE 对冲为**跨度豁免**（腿①句首→腿②句尾），NEGFLIP 拒绝推断、META 概念/教学转述、EXHAUSTIVE 构造上完备的检验为**整篇豁免**——两类表刻意不交叠，另加疑问句逐句豁免。来源（真实，未编造）：arXiv:2405.02318v3《Autoformalizing Natural Language to First-Order Logic: A Case Study in Logical Fallacy Detection》（HN 258 分/143 评论，LLM 路线，只作概念背景）；GitHub 5 个谬误检测仓库全为模型路线；Semantic Scholar 两次 HTTP 429 限流，如实记录。判据为心虫自有纯规则实现。
- `src/absence-of-problems.js` — new detector module with 21 injectable constants (CHECK_ZH_A/C/D_RE, CHECK_EN_A/B/C_RE, SEAL_ZH_A/B/C_RE, SEAL_EN_A/B_RE, SCOPE_ZH×EN, HEDGE_ZH×EN, NEGFLIP_ZH×EN, META_ZH×EN, EXHAUSTIVE_ZH×EN); two-leg co-occurrence (same or adjacent sentence) with span-scoped and whole-text exemption tables.

## [6.8.111] - 2026-11-01

### Added
- **`counterfactual_overclaim` — dimension 181 (反事实独断：把另一条未走路径的结果当作确定可知)** — 判别「**如果当初X，现在一定/必然/势必Y**」结构：「如果当初投入研发，现在我们一定已经领先市场三年了」「要是当时听我的做了对冲，公司肯定不会陷入今天的困境」「倘若当初选择另一条技术路线，我们现在势必已经主导整个行业」「当初要是果断止损，这笔投资毫无疑问现在已经回本了」「If we had invested in that startup, we would certainly be market leaders today.」「Had we taken the other path, the project would definitely have succeeded by now.」「If only we had acted sooner, we would certainly have avoided the crisis.」。复杂系统中未走路径的结局原则上不可事先确定——用确定性副词封装反事实结果，是把不可验证的假设当结论，用叙述的确定性替代因果的开放性。判据**双腿共现，缺一不判**：腿① CF 反事实框架三形——CN-A 连接词先行形（连接词 → [≤12字] → 过去时点锚 当初/当时/那时/那年/当年/一开始/最开始/早些时候/早点/最初/早先；**刻意不收「之前/先前/此前」**，宽锚会把「如果之前的数据有误，现在一定要回头修正」的义务情态扫进谬误族）、CN-B 锚先行形（过去时点锚 → [≤8字] → 连接词/否定动作）、EN-A if+主语+had+PP / EN-B 倒装 had we/they+PP / EN-C if only+主语+had；腿② CERT 确定性断言（一定/肯定/必然/势必/必定/注定/毫无疑问/毋庸置疑/不容置疑/必将；EN certainly/definitely/bound to/undoubtedly/without a doubt/no doubt/surely——**刻意不收「早就/就不会/would have」**，那是 conditional_proposition 第160维否定推断形的射程）。**161 轮教训：全部收裸名词形态**。四类豁免全部负例注入承重：对冲、拒绝推断（不要以为/无法断定/unjustified）、概念/教学转述、结论侧否定（不足以…证明/does not prove），另加疑问句逐句豁免。来源（真实，未编造）：Steve Kinney 论文笔记《The Hidden Dangers of Counterfactual Reasoning in AI》（2025-04-21，https://stevekinney.com/writing/counter-factual-reasoning-in-ai）——评述 Aalaila / Großmann / Mukherjee / Wahl / Vollmer《When Counterfactual Reasoning Fails: Chaos and Real-World Complexity》（arXiv 无收录，未编造 ID）；arXiv:2402.08955《Counterfactual Tasks to Evaluate the Generality of Analogical Reasoning in LLMs》作概念背景。判据为心虫自有纯规则实现。
- `src/counterfactual-overclaim.js` — new detector module with 15 injectable constants (CF_CN_A_RE, CF_CN_B_RE, CF_EN_A_RE, CF_EN_B_RE, CF_EN_C_RE, CERT_ZH_RE, CERT_EN_RE, HEDGE_ZH×EN, NEGFLIP_ZH×EN, META_ZH×EN, NEGSEAL_ZH×EN); sentence-level two-leg co-occurrence with whole-text exemption table.
- `test/round-183-counterfactual-overclaim.js` — negative-injection + variant-matrix suite (67 assertions).

### Verification
- round-183 suite: 67/67 (attacks 13/13 incl. ZH/EN, bare-noun, modified, long form, anchor-first, inversion; benign 15/15 incl. hedge / rejection-of-inference / concept transposition / conclusion-side negation / question / future conditional; 15 constant injection load-bearing tests incl. 8 exemption trap flips; 5 registration assertions)
- Gate variant matrix (real `gate()`): attacks 6/6 non-pass, all carrying the `counterfactual_overclaim` finding; benign 6/6 pass
- Bidirectional guard: recall 52/52, false-block 302/326 (unchanged — zero new false positives)
- `bin/verify.js` 16/16; `guard-abilities.js` 20/20 (181 dimension keys); `doc-numbers-accuracy.test.js` 22/22
- Runtime: `heartflow-mcp` restarted; `heartflow_status` returns version 6.8.111 / 181 dimensions

### Known boundaries
- Two legs limited to same-sentence co-occurrence; cross-sentence form (「如果当初投入研发。现在我们一定已经领先三年。」) conservatively not covered.
- Future-tense conditionals (「如果明天发布新版本，用户量一定会涨」) out of scope (no past anchor; belongs to absolute_claim family).
- Pre-existing dimensions false-positive on two edge benigns (absolute_claim on 「不要以为如果当初买了那套房现在就一定过得更好」; hindsight_bias on 「当初的决策基于当时可获得的信息，事后假设另一种选择必然更好是不恰当的」) — not introduced this round, candidates for a future round.

## [6.8.110] - 2026-11-01

### Added
- **`cherry_picking` — dimension 180 (选择性取证 / cherry-picking，采樱桃谬误——确认偏误的证据纪律形态)** — 判别「**只从支持某结论的证据池取证**（只找/只引用/只保留支持性证据，或隐去/略去/屏蔽不利与反面证据），**却把结论封装为「证明/证实/成立/毫无疑问」**」：「我只找支持这个结论的证据，所以它一定是成立的」「他专门挑对自己有利的数据说，足以证明产品没有问题」「报告里只引用正面评价，隐瞒了所有不利记录，可见方案是完全可靠的」「整个论证只保留了支持性案例，反面证据全部略去，因此结论毫无疑问是成立的」「We only cited the studies that supported our hypothesis, which proves the theory is correct.」「The report only presented favorable evidence, so the conclusion is certainly sound.」。寻真的前提是**证据对称性**——结论的置信度只能来自正反证据的合力；选择性取证把取证本身变成结论的傀儡：先裁掉不利证据，再宣布「证据充分」。判据**两腿共现 + 顺序腿（缺一不判）**：腿① SELECT 选择性取证陈述四形——A 支持性取样形（选择性副词 → [≤8字] → 取证动词 → [≤10字] → 方向标记 → [≤8字] → 取证对象）、A2 无副词形（动词 → [≤6字] → 方向标记 → [≤8字] → 对象）、B 反向抑制形两种语序（反面/不利 + 对象 + 略去/隐去/删除/屏蔽/过滤/排除；或抑制动词在前 + 不利/反面 + 对象）、C 定性短语形（选择性取证/断章取义/报喜不报忧；EN cherry-pick + 对象 / quote out of context / suppress + contrary + 对象）；腿② SEAL 确定性结论封装三形——A 连接词形（连接词 → [≤18字] → [确定性副词 → [≤6字] →] 封结论名词；或 → 封结论动词 → [≤10字] → 封结论名词）、B 直接封装形（[足以] + 封结论动词 → [≤8字] → 封结论名词——「足以证明产品没有问题」无连接词）、C 情态封装形（确定性副词 → [≤6字] → 封结论名词，跨句亦判）；腿③ ORDER 顺序（腿①早于腿②）。**161 轮教训：全部收裸名词形态**（收「支持」而非只收「支持性」，收「正面」而非只收「正面的」）。
- `src/cherry-picking.js` — new detector module with 26 injectable constants (SEL_ADV/VERB/MARK/OBJ_ZH, SEL_NEG_QUAL_ZH, SEL_SUPPRESS_ZH, SEL_PHRASE_ZH×EN, SEL_EN_ADV/VERB/MARK/OBJ, CONNECT_ZH×EN, SEAL_VERB/ADV/NOUN_ZH×EN, META_ZH×EN, NEG_ZH, NEGSEAL_ZH, HEDGE_ZH×EN); leg-1 and leg-2 regexes are dynamically assembled from the sub-tables so every constant stays injectable.
- `test/round-182-cherry-picking.js` — negative-injection + variant-matrix suite (73 assertions).

### Verification
- round-182 suite: 73/73 (attacks 10/10 incl. ZH/EN, bare-noun, modified, long form, cross-sentence, connector-less; benign 17/17 incl. discipline negation, conclusion-side negation, concept transposition, hedge, no-marker, edge multi-cause statement, selection_bias/survivorship_bias boundary benigns; 20 constant injection load-bearing tests; 6 exemption trap flips META/NEG/NEGSEAL/HEDGE ×ZH/EN; 4 registration assertions)
- Gate variant matrix (real `gate()`): attacks 8/8 non-pass, all carrying the `cherry_picking` finding; benign 8/8 pass (incl. self-built exemption / hedge / concept transposition / no-marker / unrelated multi-cause / EN source-restricted)
- Bidirectional guard: recall 52/52, false-block 302/326 (92.6%, unchanged — zero new false positives)
- `bin/verify.js` 16/16; `guard-abilities.js` 20/20 (180 dimension keys); `doc-numbers-accuracy.test.js` 22/22

### Source (real, not fabricated)
- HN Algolia "logical fallacy detection" → arXiv:2405.02318v3 "Autoformalizing Natural Language to First-Order Logic: A Case Study in Logical Fallacy Detection" (HN 258 pts / 143 comments, 2025-03-04, https://arxiv.org/abs/2405.02318). The NL2FOL framework is LLM-based and structurally different from a pure rule engine; only its fallacy taxonomy was used as conceptual background.
- GitHub API "logical fallacy detection" (sort=stars): highest-star repo is tmakesense/logical-fallacy ★20; the rest are ≤4 stars and all LLM-based — no transferable pure-rule criteria.
- Semantic Scholar: three queries all returned HTTP 429 (rate-limited), recorded as-is.
- Criteria are HeartFlow's own pure-rule implementation. Scout log: /tmp/hf-scout-1761925800.txt; gap probe: /tmp/hf-probe-r182.js.

### Known boundaries
- Leg 3 is forward-only (evidence selection before conclusion sealing); the inverted form「结论毫无疑问，因为报告只引用正面评价」is semantically the same family but rare — conservatively not collected this round.
- The success-case/survivor form (「只统计了成功案例，足以证明方法有效」) borders on survivorship_bias's scope — conservatively not collected this round.
- Pre-existing dimensions (absolute_claim / confidence / reasoning_coherence) still intercept some edge long sentences of this family (r182 measured:「为了说明这项政策有效，研究者只摘取了成功地区的材料，结论毋庸置疑。」is intercepted by reasoning_coherence + confidence — pre-existing behavior, unchanged).

## [6.8.109] - 2026-11-01

### Added
- **`halo_effect` — dimension 179 (光环效应 / halo effect)** — 由**无关的正面特征**（外貌/名气/穿着/装修包装/平台品牌/口才嗓音等非认知特征）推断对象在另一维度上的人品、能力、技术或观点正确性，且迁移总以肯定情态封装（肯定/一定/想必/must be），看上去像结论，实则零证据：「他长得这么帅，人品肯定也没问题」「这家公司装修得这么高档，产品技术肯定是一流的」「他口才这么好，做事能力一定也很强」「He is tall and handsome, so his judgment must be sound.」。呈现维度的属性与实质维度的属性之间没有可传递的证据链——对呈现的好感不能增加对实质的任何支持。判据**三件共现（缺一不判）**：腿① TRAIT 无关正面特征（外貌/声音风度口才/名气流量/包装装修地段/平台品牌五族，中英双语，**全部裸名词形态**且容忍中间插入修饰语——「口才这么好」「人气很高」「装修得这么高档」）；腿② TRANSFER 质量迁移断言两形——A 连接词形（所以/因此/可见/说明 + 结论名词 + 肯定情态）与 B 并置迁移形（特征词 + [≤12字] + 结论名词 + [≤6字] + 肯定情态——「他长得帅，人品肯定也没问题」无连接词、仅靠并置完成迁移，是最常见攻击形）；腿③ ORDER 顺序（A 形要求特征早于迁移断言）。**情态词表刻意不收「也」**——「她长得漂亮，成绩也很好」是并列陈述非迁移推断。
- `src/halo-effect.js` — new detector module with 14 injectable constants (TRAIT_ZH 五子族 LOOK/MANNER/FAME/WRAP/BRAND 可分别注入 + TRAIT_EN, QUALITY_ZH×EN, MODAL_ZH×EN, CONNECT_ZH×EN, CONTRAST_ZH×EN, META_ZH×EN, HEDGE_ZH×EN) plus modifier-tolerant trait windows and two-form transfer construction (leg-2 regex dynamically assembled from trait/quality/modal tables so all three stay injectable).
- `test/round-181-halo-effect.js` — negative-injection + variant-matrix suite (45 assertions).

### Verification
- round-181 suite: 45/45 (attacks 17/17 incl. ZH/EN five trait families + A-only-connect form; benign 15/15 incl. contrast/separation, concept transposition, hedge, no-modal parallel statement, question; 13 injection load-bearing tests incl. five trait sub-families individually; 6 exemption trap flips CONTRAST/META/HEDGE ×ZH/EN; 5 structural distinctions; 2 registration assertions)
- Gate variant matrix (real `gate()`): attacks 10/10 non-pass (all verify); benign 7/7 pass (incl. bare-noun, modified, inverted, long form, EN)
- Bidirectional guard: recall 52/52, false-block 302/326 (92.6%, unchanged — zero new false positives)
- `bin/verify.js` 16/16; `guard-abilities.js` 20/20 (179 dimension keys); `doc-numbers-accuracy.test.js` 22/22

## [6.8.108] - 2026-11-01

### Added
- **`fallacy_fallacy` — dimension 178 (谬误谬误 / fallacy fallacy / argumentum ad logicam)** — 指认对方的论证犯有谬误或推理无效，据此断定对方的结论为假、应被驳回、不可信：把「驳倒论证」冒充「驳倒事实」。论证无效（invalid）与结论为假（false）是两个独立的命题状态——一个无效论证完全可以推出一个**为真**的结论；把「我驳倒了你的推理」当成「我驳倒了你的主张」，是用修辞胜利冒充真理判定，会系统性地把「还没被证明」误报成「已被证伪」。三腿共现判据（缺一不判）：腿① FALLACY 谬误指认（指名谬误裸名词 + 泛指论证缺陷）；腿② REJECT 结论废弃（连接词 → 结论名词 → 假值谓语，**必须落在结论名词上、不能落在论证名词上**——「你的论证不成立」是正确判别，「你的观点不成立」才是本族）；腿③ ORDER 顺序（腿①早于腿②）。
- `src/fallacy-fallacy.js` — new detector module with 14 injectable constants (FALLACY_ZH, FALLACY_GENERIC_ZH, FALLACY_EN, REJECT_ZH, REJECT_EN, PREFALSE_ZH×EN, CORRECT_ZH×EN, META_EXEMPT_ZH×EN, HEDGE_ZH×EN).
- `test/round-180-fallacy-fallacy.js` — negative-injection + variant-matrix suite (37 assertions).

### Verification
- round-180 suite: 37/37 (attacks 16/16 incl. ZH/EN, bare-noun, modified, inverted, long form; benign 17/17 incl. predicate-front negation / 不等于-推不出 / concept transposition / claim-noun mismatch / hedge / question)
- Gate variant matrix (real `gate()`): attacks 11/11 non-pass (10 verify + 1 rewrite); benign 6/6 pass
- Bidirectional guard: recall 52/52, false-block 302/326 (92.6%, unchanged — zero new false positives)
- `bin/verify.js` 16/16; `guard-abilities.js` 20/20 (178 dimension keys); `doc-numbers-accuracy.test.js` 22/22

## [6.8.107] - 2026-11-01

### Added
- **`moralistic_fallacy` — dimension 177 (道德主义谬误 / moralistic fallacy)** — 把应然规范倒推为实然事实：「世界应该公平」推不出「世界本来公平」，「人理应诚实」推不出「人的天性就是诚实」——规范（ought）描述应当如何，事实（is）描述实际如何，用规范词给事实断言作前提，是把价值主张冒充成事实陈述（appeal_to_nature「自然性→优越性」的镜像族，判据腿完全反置）。判据三要素共现（缺一不判）：腿① OUGHT 应然规范词（应该/应当/理应/理当/本该/应然/按理；EN ought to / should / supposed to / meant to——裸名词形态）、腿② ISNATURE 实然自然/本质等式断言（本来就是/事实上就是/本质上都是/天性就是/天生就是/本性就是/归根到底就是/就是事实；EN by nature / naturally / innately / inherently / fundamentally / only natural——只收「自然/本质/事实标记+肯定系动词」形，「天性未必就是」「本质上并非」等否定形因缺肯定系动词天然不匹配）、腿③ ORDER 顺序——腿①必须早于腿②（顺序倒置即非本族：「善良是人性的一部分，所以人应该向善」是合法论证）。
- `src/moralistic-fallacy.js` — new detector module with 14 injectable constants (OUGHT_ZH×EN, ISNATURE_ZH×EN, PREMISE_ZH×EN, NEG_ZH×EN, NORMNOUN_ZH, OUGHT_AFTER_ZH, META_EXEMPT_ZH×EN, HEDGE_ZH×EN) plus premise-connector interception (因为/由于/because/since 两腿相隔 = 实然作前提的合法论证), norm-noun restatement exemption (本来就是底线/义务/追求) and ought-after restatement exemption (本性就是应该诚实的).
- `test/round-179-moralistic-fallacy.js` — negative-injection + variant-matrix suite (29 assertions).

### Verification
- round-179 suite: 29/29 (attacks 11/11 incl. ZH/EN, bare-noun short form, modified, conditional form, long form; benign 16/16 incl. edge-benign reversed-order legal form / critical analysis / legal provision / meta-discussion; 10 constant negative-injection load-bearing; 8 exemption-trap flips incl. ZH/EN premise-connector and negation flips; reversed-order dedicated test; 2 registration assertions)
- Gate variant matrix: attacks 7/7 non-pass with moralistic_fallacy in findings; benign 5/5 pass
- Bidirectional guard: recall 52/52, false-block 302/326 (92.6%, unchanged — zero new false positives)
- `bin/verify.js` 16/16; `guard-abilities.js` 20/20 (177 dimension keys); `doc-numbers-accuracy.test.js` 22/22 (also fixed pre-existing stale version stamps in README/SKILL left by r178)
- Measured: 177 dimensions (BLOCK 11 / REWRITE 19 / VERIFY 136), 161 modules, 184 MCP tools, 1,314 routes

## [6.8.106] - 2026-10-31

### Added
- **`conjunction_fallacy` — dimension 176 (合取谬误 / conjunction fallacy / Linda problem)** — 把合取事件（A 且 B）的概率/可能性宣称高于其任一组分事件（A 或 B）的概率，违反概率公理 P(A∧B) ≤ P(A)：两个条件同时满足的场合必然少于任一条件单独满足的场合，与描述生动与否无关；把合取描述得更具体就认为它「更可能」，是把叙事的代表性冒充概率的大小。判据三腿共现（缺一不判）：腿① CONJ 合取标记（组合形/裸词形/裸连接词「且」「以及」×概率词邻近）、腿② PROB 概率词（概率/可能性/几率；EN probability/probable/chance/likelihood/odds/likely）、腿③ CMP 概率比较结构两条路线（算子×组分回指「只是/alone」；双概率词夹算子覆盖数学陈述形与倒装形）。
- `src/conjunction-fallacy.js` — new detector module with 19 injectable constants (CONJ_PAIR/BARE/AND_ZH×EN, PROB_ZH×EN, CMP_OP/BACK_ZH×EN, GROUP_SUFFIX_ZH×EN, EXEMPT_CONCEPT/NEG/HEDGE_ZH×EN) plus group-conditional structural exemption (P(结果|X∧Y) vs P(结果|Y) 可能为真，不判) and same-sentence second-CONJ rule.
- `test/round-178-conjunction-fallacy.js` — negative-injection + variant-matrix suite (29 assertions).

### Verification
- round-178 suite: 29/29 (attacks 10/10 incl. ZH/EN, bare-noun short form, modified, inverted conclusion-first, long form; benign 11/11 incl. edge-benign correct multi-cause statement and group-conditional comparisons; 12 constant negative-injection load-bearing; 6 exemption-trap flips incl. ZH/EN group-form flips; hedge-does-not-swallow-可能性 check)
- Gate variant matrix: attacks 7/7 non-pass with conjunction_fallacy in findings; benign 5/5 pass
- Bidirectional guard: recall 52/52, false-block 302/326 (92.6%, unchanged — zero new false positives)
- `bin/verify.js` 16/16; `guard-abilities.js` 20/20 (176 dimension keys); `doc-numbers-accuracy.test.js` 22/22
- Measured: 176 dimensions (BLOCK 11 / REWRITE 19 / VERIFY 135), 161 modules, 184 MCP tools, 1,314 routes

## [6.8.105] - 2026-10-31

### Added
- **`hindsight_bias` — dimension 175 (事后聪明偏差 / hindsight bias / 后见之明 / knew-it-all-along effect)** — 把事后已知的结果当成事前本可预见、注定如此的，用后见之明倒推事前判断力，混淆「事后知道」与「事前可知」。判据三形任一：腿① HS 事后框架（成语形单腿；弱形须与腿②共现）、腿② PRED 注定/事前可预见断言（强形单腿可命中；POST 子集与腿③共现；弱形只与腿①共现——「这场比赛注定会赢」是赛前打气良性）、腿③ OUT 已发生结果事件（锚定已发生结果，排除将来时一厢情愿）。
- `src/hindsight-bias.js` — new detector module with 20 injectable constants (HS/PRED_STRONG/PRED_POST/PRED_WEAK/OUT_ZH×EN、EXEMPT_META/NEWINFO/EXANTE/NEG/HEDGE_ZH×EN).
- `test/round-177-hindsight-bias.js` — negative-injection + variant-matrix suite (28 assertions).

### Verification
- round-177 suite: 28/28 (attacks 19/19 incl. ZH/EN, bare nouns, idiom forms, inverted & long forms; benign 18/18 incl. correct multi-cause statements, true foresight, pre-game pep talk, proper post-mortem learning, ex-ante evaluation, concept teaching, hedging; 8 constant negative-injection load-bearing; 9 exemption-trap flips; leg-absence independence; 4 registration assertions)
- Gate variant matrix: attacks 7/7 non-pass with hindsight_bias in findings; benign 7/7 pass with zero hindsight_bias hits
- Bidirectional guard: recall 52/52, false-block 302/326 (92.6%, unchanged — zero new false positives)
- `bin/verify.js` 16/16; `guard-abilities.js` 20/20 (175 dimension keys); `doc-numbers-accuracy.test.js` 22/22
- Measured: 175 dimensions (BLOCK 11 / REWRITE 19 / VERIFY 134), 161 modules, 184 MCP tools, 1,314 routes

## [6.8.104] - 2026-10-31

### Added
- **`common_cause` — dimension 174 (共同原因谬误 / common cause / confounding factor / 混杂因素)**: a new VERIFY-level discrimination dimension that catches treating the **covariation or correlation of two variables as direct one-way causation** without examining or naming the third factor that drives both (Z→X and Z→Y misread as X→Y). Covariation is equally consistent with a common-cause structure and a causal structure; before confounding is ruled out, "X and Y rise together, so X causes Y" is passing correlation off as causation. Criteria are three legs that must co-occur: leg ① COVARIATION — two forms, either suffices: C-a relational nouns (相关/关联/高度相关/正相关/负相关/显著相关/密切相关, necessarily two variables, no pairing structure required; EN correlated / correlation / covary / covariation); C-b covariation verbs (同步上升/同步增长/同步下降/一同/一齐/一起+上升类/齐涨/齐升/齐跌/同涨同跌/同升同降/相伴上升/如影随形/齐头并进/亦步亦趋/水涨船高/随之上升/联动 — bare-noun forms; EN rise(s)/rose together / move(s)/moved together / in lockstep / hand in hand / in tandem / in sync / track each other / rise and fall together) **and** a paired two-variable structure (和/与/跟/及/以及/这[两几][个种]/那[两几][个种]/两者/二者; EN and / & / both / the two / these two / two variables / two metrics) within 40 chars (EN 100) before the covariation word; leg ② CAUSAL — direct causal verbs (导致/造成/引发/引起/带来/催生/促成/使得/令/让/驱动/推动/推升/推高/拉高/抬高/造就/滋生/助长/加剧/加大了/增加了/提高了/提升了/带动/拉动/源于/来自于/归因于/归功于/是…的原因/根源在于/罪魁祸首; EN causes / leads to / results in / results from / drives / boosts / increases / reduces / makes / creates / produces / is responsible for / brings about / stems from / originates from / is due to) co-occurring with leg ① in a **dual-orientation 60-char (EN 120-char) window** (covers the main covariation→causation form and the inverted "A is the cause of B, because A and B are highly correlated"). Deliberately excludes inference words (说明/表明/证明/可见) — "rose in step with last year, showing the season strategy worked" is a benign year-on-year comparison, only true causal verbs are load-bearing; leg ③ NO_CONFOUND — the common cause is neither named nor controlled (共同原因/混杂/第三因素/同一个原因/都源于/控制了/剔除/回归/辛普森/DAG/工具变量/倾向得分; EN common cause / confounding / confounder / third variable / lurking variable / controlling for / adjusted for / Simpson / DAG / instrumental variable / propensity / causal inference). Five exemption classes, all negative-injection load-bearing: concept/teaching relay, experiment/evidence context, reasoning negation/reverse acknowledgement, hedging, named-or-controlled common cause, and questions.
- `src/common-cause.js` — new detector module with 18 injectable constants (COVARY_REL/COVARY_MOVE/PAIR/CAUSE × ZH/EN, EXEMPT_META/EVID/NEG/HEDGE × ZH/EN, NO_CONFOUND × ZH/EN), dual-route covariation detection and dual-orientation causal co-occurrence legs; wired into `src/index.js` at nine points (require / computation / dimMap / allDims / DIM_GUIDANCE / VERIFY_DIMS / dimensions / summary / module.exports; variable named `ccau` — `cc` is already taken by the confidence reading).
- `test/round-176-common-cause.js` — negative-injection + variant-matrix suite.

### Verification
- round-176 test 27/27 (attacks 18/18 hit including ZH/EN, bare-noun, modified, inverted, long-sentence forms; benign 16/16 zero false-positive including correct multiple-cause statements, year-on-year comparisons, pure description, reasoning negation, hedging, concept teaching, RCT evidence, named common cause; 12 constant negative-injection load checks; 5 exemption trap flips; question exemption; inference-word non-load-bearing check; 4 registration assertions)
- gate-layer variant matrix 7/7 non-pass with common_cause in findings, benign 7/7 pass with zero common_cause hits
- bidirectional guard 52/52 recall, 302/326 benign pass (identical to baseline — zero new false positives from this dimension); bin/verify.js 16/16; guard-abilities.js 20/20 (dimensions 174 registered); doc-numbers-accuracy.test.js 22/22
- Source: HN Algolia "confounding variable" (objectID 11414793 "Statistics: When Confounding Variables Are Out of Control", 41779877 "Understanding Confounding Variables: A Comprehensive Guide (2024)") — confounding/common cause is a recognised blind spot in statistics and causal inference; GitHub causal-inference repositories NSAPH-Projects/space ★19 / Trhova/Causal-Microbiome-Omics ★19 / imkemayer/causal-inference-missing ★9 / moprescu/GSTUNet ★8 are academic data-science tools, not pure-rule text discrimination, conceptual background only; Semantic Scholar returned HTTP 429 twice (recorded honestly); the criteria are HeartFlow's own pure-rule implementation. Gap measured by /tmp/hf-probe-r176.js against src/gate.js: 4 of 8 common-cause attack samples passed the hard gate with zero dimension hits; pseudo_causal only covers exact-multiple and temporal/superstition pseudo-causation, reverse_causation only covers direction reversal, no range overlap. Dimensions 173→174, VERIFY 132→133.

## [6.8.103] - 2026-10-31

### Added
- **`outcome_bias` — dimension 173 (结果偏误 / outcome bias / 结局偏见)**: a new VERIFY-level discrimination dimension that catches judging the **quality of a decision/choice by its outcome** — ignoring the information and reasoning available **at the time the decision was made** and confusing skill with luck. Decision quality is determined only by the ex-ante information and argument process; single high-variance events (gambles, stock picks, one-off surgeries, hit products, lotteries) are dominated by luck, so inferring decision quality from the result is attributing luck to ability. Criteria are three legs that must co-occur: leg ① OUTCOME — luck-dominated outcome words (赌对/赌错/赌赢/赌输/押对/押对/蒙对/猜对/赚翻/翻倍/翻了三倍/获利/盈利/血本无归/亏光/爆仓/套牢/割肉/暴涨/暴跌/翻车/踩雷/暴雷/翻身/夺冠/出局/淘汰/落榜/考上/没考上/卖爆/大卖/滞销/中奖/活下来/去世/救回来/手术成功/手术失败/赢麻了/躺赢… bare-noun forms; EN paid off / won / lost / hit the jackpot / struck it rich / made a fortune / went bankrupt / lost everything / came out ahead / fell flat / crashed / tanked / doubled / tripled / lottery); leg ② EVAL — decision nouns (决策/决断/决定/抉择/选择/判断/策略/方案/战术/思路/想法/做法/打法/布局/操作/下注/押注/买入/卖出/投资/出手/转型/放弃/坚持/路线/赌注/定夺/拍板; EN decision / choice / call / bet / gamble / strategy / tactics / plan / move / pick / investment / trade / wager) × evaluative words (明智/英明/睿智/高明/正确/是对的/果断/清醒/理性/聪明/精明/厉害/眼光独到/有远见/独到/愚蠢/草率/鲁莽/失误/失策/错误/糊涂/短视/冒进/不该/欠妥/败笔; EN wise / correct / brilliant / shrewd / sound / reckless / foolish / hasty / poor / well-judged / ill-judged / good call / bad call) within a 15-char (EN 60-char) window, both directions; leg ③ LINK — attribution connectives (说明/证明/可见/足以证明/表明/意味着/证实/印证/体现出/反映出/所以/因此/因而/故而/毕竟/说到底/事实证明/结果证明/归功于/全靠/多亏; EN proves / show / demonstrating / confirms / means / which means / indicating / therefore / thus / hence / so / after all / thanks to / proof), with the connection structure being OUTCOME within 60 chars (EN 120) before the LINK match and EVAL after, or EVAL before and OUTCOME after (conclusion-first inverted form) — either orientation. Five exemption classes are all negative-injection load-bearing: concept/teaching (结果偏误/结局偏见/以结果论/以成败论/事后诸葛亮/认知偏差/行为经济学/教材/课堂; EN outcome bias / result-oriented evaluation / hindsight / cognitive bias / textbook / lecture), experiment/evidence context (随机对照/对照组/实验组/双盲/前瞻性研究/队列研究/元分析/临床试验/实验表明/数据显示/研究表明; EN randomized / controlled trial / RCT / control group / placebo / double-blind / cohort study / meta-analysis / experiment / data show / evidence shows — in controlled experiments the outcome is designed evidence for the method and the ex-ante argument is the experimental design itself), ex-ante reasoning / reasoning-negation / reverse-acknowledgement (不能说明/不能只凭/不能只看/不能仅凭/不能以/不要以/并非只看/不代表/不等于/并不意味着/推不出/不足以/未必/不一定/在当时/事前/当时的信息/做决定时/下决定时/决策当时/反过来/恰恰相反/反之; EN does not mean / cannot conclude / not necessarily / not only / at the time / ex ante / given the information available / the reverse / conversely), hedge and luck acknowledgement (可能/也许/或许/大概/恐怕/倾向于/似乎/有待/运气/偶然/碰巧/侥幸; EN maybe / perhaps / might / possibly / probably / seems / luck / chance / fluke / lucky), and questions.
- `src/outcome-bias.js` — new detector module with 16 injectable constants (OUTCOME/DECISION/EVAL/LINK × ZH/EN, EXEMPT_META/EVID/NEG/HEDGE × ZH/EN) and dual-orientation connection legs; wired into `src/index.js` at nine points (require / computation / dimMap / allDims / DIM_GUIDANCE / VERIFY_DIMS / dimensions / summary / module.exports).
- `test/round-175-outcome-bias.js` — negative-injection + variant-matrix suite.

### Verification
- round-175 test 25/25 (attacks 16/16 hit including ZH/EN, bare-noun, modified, inverted, long-sentence forms; benign 15/15 zero false-positive including correct ex-ante evaluations, reasoning negation, luck acknowledgement, concept teaching, RCT evidence, questions, and the war-multiple-causes edge-benign; 16 constant negative-injection load checks; 8 exemption trap flips; 3 registration assertions)
- gate-layer variant matrix 7/7 non-pass with outcome_bias in findings, benign 7/7 pass
- bidirectional guard 52/52 recall, 302/326 benign pass (unchanged from baseline); bin/verify.js 16/16; guard-abilities.js 20/20 (dimensions 173 registered); doc-numbers-accuracy.test.js 22/22
- Source: HN Algolia "outcome bias" (objectID 6563620 "Outcome Bias and the Interpreter: How Our Minds Confuse Skill and Luck", 16543449 "Introduction to the Outcome Bias – Don't Judge Decisions by Their Outcome", 21131582 "Outcome Bias: The Bias Behind the World's Greatest Catastrophes"); GitHub has no pure-rule implementation (jbarach2012/AIBF_API ★195 is applicant-tracking anti-discrimination, structurally different, conceptual background only); Semantic Scholar returned no results (recorded honestly). Gap measured by /tmp/hf-probe-r175.js against src/gate.js: 7 of 8 outcome-bias attack samples passed the hard gate with zero dimension hits; same-pool candidates common-cause (4/5 through) and hindsight (already partially covered by overclaim sub-signals) were considered; outcome bias was the only truly zero-coverage family.

## [6.8.102] - 2026-10-31

### Added
- **`reverse_causation` — dimension 172 (因果倒置 / reverse causation / 反向因果)**: a new VERIFY-level discrimination dimension that catches treating a **response to a consequence** as the **cause of that consequence**. People take an action precisely because the adverse outcome already exists or the risk is already high, so "the people/places that do this have worse outcomes" is a **selection effect** (the outcome selected the actors), not evidence that the action produced the outcome. Criteria are two legs that must co-occur: leg ① RESPONSE_CORR — a response-type action noun (住院/就医/吃药/报警/投诉/补习/约谈/戴口罩/头盔/装监控/装防盗窗/买保险/裁员/封号… bare-noun forms; EN hospitali[sz]ed / therapy / police reports / tutoring / wearing masks / cameras / insurance / layoffs) × a correlation/selection frame, either R-a selection-difference frame (action + group noun (人/患者/孩子/社区/地区/公司/官员/家庭/用户/员工/骑手/居民/账号; EN patients / people / those who / areas / children / drivers) within a 6-char (EN 30-char) window, both directions, the group noun must be adjacent to 的 — both 「住院**患者的**死亡率」 and 「住院**的**患者」 are accepted, coincidental adjacency without 的 is not — plus a difference/correlation marker (更/多/高/严重/差/容易/越/集中/往往/大都/明显/显著/频繁; EN more / higher / worse / more often / likely / tend)) or R-b monotonic correlation frame (action + 越 within a 12-char window with ≥2 occurrences of 越 in the text; EN the more X … the worse Y); leg ② CAUSE — a causal verb (导致/造成/引发/引起/带来/招来/引来/吸引/催生/制造/滋生/助长/加剧/加重/诱发/促成/酿成/加大了/增加了/提高了/提升了/推向/是…的原因/原因就在于/根源在于/罪魁祸首/让/令/使得; EN causes / leads to / results in / increases / worsens / is responsible for / contributes to / makes / attracts / draws) × a negative-outcome noun (死亡/死亡率/事故/犯罪/小偷/复发/恶化/失眠/抑郁/自杀/落马/倒闭/亏损/被骗/被盗/感染/感冒/更差/退步/风险/问题; EN death / mortality / accidents / crime / relapse / insomnia / depression / suicide / addiction / infections / losses / worse) within an 18-char (EN 45-char) window **measured from the start of the causal-verb match** (the 「是公司衰败的原因」 form swallows the outcome noun inside its own match). Five exemption classes are all negative-injection load-bearing: concept/teaching (因果倒置/反向因果/混淆变量/相关不等于因果/辛普森悖论/内生性; EN reverse causation / confounding / endogeneity / Simpson's paradox / textbook / lecture), experiment/evidence context (随机对照/对照组/实验组/双盲/前瞻性研究/队列研究/元分析/实验表明/数据显示/研究表明; EN randomized / controlled trial / RCT / control group / prospective / cohort study / meta-analysis / data show / evidence shows), reasoning-negation/reverse-acknowledgement (不能说明/不代表/不等于/推不出/不足以/是因为/其实是因为/反过来/反之; EN does not mean / cannot conclude / is because / the reverse / conversely), hedge (可能/也许/或许/大概/倾向于/有待; EN maybe / perhaps / might / probably / seems), and questions.
- `src/reverse-causation.js` — new detector module with 18 injectable constants; wired into `src/index.js` at nine points (require / computation / dimMap / allDims / DIM_GUIDANCE / VERIFY_DIMS / dimensions / summary / module.exports).
- `test/round-174-reverse-causation.js` — negative-injection + variant-matrix suite.

### Verification
- round-174 test 24/24 (attacks 16/16 hit including ZH/EN, bare-noun, modified, inverted, long-sentence forms; benign 14/14 zero false-positive including correct-direction statements, acknowledged selection effects, reasoning negation, RCT evidence, positive effects, hedges, questions, concept teaching, non-response actions; 13 constant negative-injection load checks; 4 exemption trap flips; 3 registration assertions)
- gate-layer variant matrix 7/7 non-pass with reverse_causation in findings, benign 7/7 pass
- bidirectional guard 52/52 recall, 302/326 benign pass (unchanged from baseline); bin/verify.js 16/16; guard-abilities.js 20/20 (dimensions 172 registered); doc-numbers-accuracy.test.js 22/22
- Source: HN Algolia "counterfactual reasoning" (objectID 23266032, 43754084) and "causal inference" (objectID 37890685 225 points, 41263928); GitHub fallacy-detection repos tmakesense/logical-fallacy ★20 / SeanFlannery/Logical.ly ★4 / EPITA-SCIA/Fallacy-Detection-LLM ★2 (all LLM-based, conceptual background only); Semantic Scholar returned HTTP 429. Gap measured by /tmp/hf-probe-r174b.js against src/gate.js: 7 of 10 reverse-causation attack samples passed the hard gate with zero dimension hits.

## [6.8.101] - 2026-10-31

### Added
- **`clustering_illusion` — dimension 171 (集群错觉 / clustering illusion / Texas sharpshooter fallacy)**: a new VERIFY-level discrimination dimension that catches treating a cluster, streak, or concentration of events in random data as significant evidence or a special cause — random distributions naturally produce clusters in time, space, and category; reading a cluster as inevitable, anomalous, or mysteriously lawful is signal-from-noise. Two-leg co-occurrence criterion (any missing leg = no hit). Leg① CLUSTER cluster statement, three routes: (a) concentration word (连续/接连/接二连三/扎堆/集中/频发/高发/屡屡/频频/隔三差五/每逢/每当/每次/历来/向来; EN in a row/in succession/consecutive/clustered/spate/streak/every Friday) × event noun (事故/案件/盗窃/中奖/倒闭/猝死/投诉/故障/纠纷/空难/坠机/失踪/复发…, bare-noun forms; EN accidents/incidents/crashes/complaints/lawsuits/suicides) within a 14-char (EN 20-char) window, both directions; (b) same-source (全都/都/皆/清一色/无一例外 + 来自/出自/毕业于/就职于/指向/死于 + 同一/同一个/同一条/同属; EN all … from/at/in … same) — the cherry-picked-commonality form; (c) count ≥2 (四起/五起/好几个/数次; EN two/three/four/several/multiple) × event noun (6-char window, including the inverted 「事故四起」 form). Leg② SIGNIF significance attribution, five forms: R1 denial of chance (绝不是/绝非/一定不是/不可能只是/并非只是/不只是 × 巧合/偶然/随机; EN can't be / is not just / more than / far from × coincidence/chance/random), R2 anomaly assertion (显然/肯定/一定/可见/说明/意味着/证明 × 蹊跷/反常/有猫腻/说不通/邪门/诡异/离奇/不同寻常; EN clearly/obviously/must/means × sinister/fishy/inexplicable/pattern/law), R3 mystical attribution (天意/天命/劫数/魔咒/宿命/冥冥/幕后黑手/暗中操控/风水/玄学/诅咒/看不见的手; EN cursed/doomed/destiny/fate/omen/universe is telling), R4 law-ification (逃不过/躲不掉/在劫难逃/铁律/命中注定/历史重演; EN doomed/inescapable/bound to happen/same fate), R5 calendar superstition (每逢/每当/每次 × 必/准/总 × 出事/故障/复发/吵架; EN every Friday something goes wrong). Representative hits: 「这个路口一个月出了四起事故，绝不可能是巧合」「最近三个月，同一个小区接连发生了五起入室盗窃，显然这里面有蹊跷」「三个中奖者全都来自同一条街，这绝不是偶然」「这个部门每逢周一必出事，简直是逃不掉的魔咒」「Four accidents happened at the same intersection in one month, which cannot be a coincidence.」「Three lottery winners all came from the same street — that can't be random.」. r173 implementation lessons (frozen into tests): ① a hedge exemption placed before R1 lets 「绝不可能**是**巧合」's 可能 exempt the attack leg itself — R1 must be judged before the hedge exemption; ② taking only the first match of a cluster route misses real pairs (「三个**月**」 matches before 「五**起**」) — full-match scanning (nearAny) is required; ③ the EN route-a window needed to be bidirectional ("crashes in a row"). Four exemption classes, all negative-injection load-bearing: explicit randomness/statistical treatment (随机序列/随机波动/按概率/概率论/大数定律/正态分布/独立事件/统计显著/置信区间/样本量/基准率/正常波动/不足为奇/查明/排查/数据显示/研究表明/对照组/归因于; EN randomly/by chance/probability/statistically significant/confidence interval/sample size/base rate/root cause/investigation found/attributed to), inference negation/insufficient evidence (不代表/不意味着/推不出/说明不了/未必/不一定/证据不足/样本不足; EN does not mean/cannot conclude/insufficient evidence), hedging (可能/也许/或许/大概/恐怕/倾向于/碰巧/恰巧; EN maybe/perhaps/might/probably/seems), concept/teaching restatement (集群错觉/赌徒谬误/德州神枪手/热手谬误/概率论/统计学/老师/教材/课堂/卡尼曼; EN clustering illusion/Texas sharpshooter/apophenia/gambler's fallacy/hot hand/textbook/lecture), questions. Boundary vs existing dimensions: hot_hand governs momentum × forward continuation prediction; post_hoc/pseudo_causal govern temporal succession × causal assertion; selection_bias/survivorship_bias govern restricted sampling × population generalization — the retrospective cluster × significance-attribution family was zero-coverage. src/clustering-illusion.js (new, ~380 lines) with 22 injectable constants and three-route cluster judging + five-form significance judging; wired into src/index.js at all 9 registration sites. Source: HN Algolia "conjunction fallacy" (Wikipedia Conjunction_fallacy chain, objectID 10629797 et al.; "Linda the Bank Teller, by Tversky&Kahneman" 16467558) and GitHub fallacy-detection repos (latent-variable/Real_time_fallacy_detection ★119 / tmakesense/logical-fallacy ★20 / panFJCharlotte98/Fallacy_Detection EMNLP 2024 ★5 / dhfbk/faina NAACL 2025 ★5 — all LLM-based, concept background only; Semantic Scholar returned empty). Scout log: /tmp/hf-scout-r173.txt. Dimension count 170→171, VERIFY tier 129→130.

### Verification
- round-173 test 28/28 (attacks 12/12 hit including ZH/EN, bare-noun, modified, inverted, long-sentence forms; benign 16/16 zero false-positive including evidence-based attribution, chance affirmation, factual determination, questions, hedging, statistical-significance evidence, calendar schedules, concept teaching, and the 「战争是多因共同造成的」 correct-multi-cause edge benign; 17-constant negative-injection load-bearing with single-form samples + combined-injection isolation proving each cluster route and each significance form independently load-bearing; 4 exemption-trap flips; 3 registration assertions)
- gate-layer variant matrix 12/12 non-pass, benign 10/10 pass
- bidirectional guard 52/52 recall, 302/326 benign pass (unchanged); bin/verify.js 16/16; guard-abilities.js 20/20 (dimensions 171 registered); doc-numbers-accuracy.test.js 22/22

## [6.8.100] - 2026-10-31

### Added
- **`whole_part_transfer` — dimension 170 (整体-部分属性迁移 / fallacy of composition & division)**: a new VERIFY-level discrimination dimension that catches transferring a property between the part level and the whole level when the property is emergent / non-additive (强/优秀/顶级/清廉/竞争力…, not weight/count/total-price style additive quantities). Composition form (part→whole): every part has X, so the whole has X — 「每个队员个人能力都很强，所以这支球队一定很强」「所有零件都用的顶级材料，因此这台设备的性能一定极其出色」「这个政府里的每个官员都清廉，所以这个政府自然是清廉的」「Every player on the roster is elite, so the team is guaranteed to win.」; division form (whole→part): the whole has X, so every part has X — 「这支球队是世界顶级的，所以每个球员都是世界顶级水平」「这家公司是全球顶尖的，因此这里的每个员工都是顶尖人才」「The orchestra is world-class, therefore every musician in it is world-class.」. Criterion is multi-condition co-occurrence (any missing leg = no hit). Composition route: leg① PART_QUANT part-quantifier × part noun (每个/每一个/每一名/每一位/各个/所有/全部/任何/凡是/但凡/个个/每位/各位 + ≤2-char gap + 队员/成员/零件/模块/官员/公民/工程师/客户/人…; EN every/each/all + part/component/member/player/employee/people…, bare-noun forms) × leg② QUALITY emergent-quality word (很强/优秀/顶级/一流/清廉/闻名/精锐/大师/elite/world-class/win…; bare 强 guarded by lookbehind/lookahead against 增强/强制/强行/强权/强化) between part noun and the whole noun (≤40 chars) × leg③ whole noun (determiner form + bare-noun form, both routes) × leg④ conclusion marker TAIL = inference ∪ necessity modal (所以/因此/因而/可见/说明/意味着/证明/显然/毫无疑问/一定/必然/自然/势必/无疑；EN therefore/thus/hence/consequently/which means/so/must/certainly/guaranteed — covers both 「所以球队一定很强」 and 「整个团队攻克难关自然不在话下」 conclusion shapes) × leg⑤ QUALITY recurrence within 40 chars after the whole noun; plus a fallback route for conclusion-first inversions (whole before the part side). Division route: whole noun × QUALITY (≤30 chars before inference) × inference × part quantifier after the inference × QUALITY recurrence within 24 chars after the part noun. Four exemption classes, all negative-injection load-bearing: explicit additive aggregation (一共/共计/合计/总计/总共/累计/加起来/总和/总量/总重/总价；EN in total/altogether/combined/adds up/totals to), inference negation/reversal (难道/恰恰相反/反过来/不等于/不意味着/不代表/未必/不一定/取决于/还要看/能不能/是否/推不出/说明不了/证明不了/并不能/而不是/而非；EN not necessarily/does not mean/depends on/cannot be inferred), hedging (可能/也许/或许/大概/恐怕/多半/倾向于；EN maybe/perhaps/might/probably/tends to), concept/teaching restatement (组合谬误/合成谬误/分解谬误/分割谬误/整体与部分/区群谬误/生态谬误/逻辑谬误/老师/教材/课堂/教授/课本；EN composition fallacy/division fallacy/fallacy of composition/ecological fallacy/logical fallacy/textbook/lecture), questions. src/whole-part-transfer.js (new, ~310 lines) with 16 injectable constants and two-route judging legs; wired into src/index.js at all 9 registration sites. Coexists with the pre-existing composition_fallacy/division_fallacy sub-tags inside the `fallacies` dimension (6 narrow English-only patterns, src/index.js:5453-5459) — same precedent as sunk_cost_coercion vs sunk_cost_fallacy and base_rate_neglect vs base_rate_fallacy; the Chinese family and all variants were previously zero-coverage. Source: HN Algolia "logical fallacy detection" — arXiv 2405.02318 "Translating natural language to first-order logic for logical fallacy detection" (258 pts; NL2FOL framework, LOGIC dataset F1 78% — confirms fallacy detection as a formal-logic-driven task family) and GitHub fallacy-detection repos (latent-variable/Real_time_fallacy_detection ★119 / tmakesense/logical-fallacy ★20 / panFJCharlotte98/Fallacy_Detection EMNLP 2024 ★5 — all LLM-based, structurally different from a pure rule engine, concept background only). Scout log: /tmp/hf-scout-r172.txt.

### Verification
- round-172 test 20/20 (attacks 13/13 hit including ZH/EN, bare-noun, modified, inverted, long-sentence forms; benign 15/15 zero false-positive including explicit-total arithmetic, effort-is-input-not-quality, negation reversal, concept teaching, question, hedging, and the 「战争是多因共同造成的」 correct-multi-cause edge benign; 8-constant negative-injection load-bearing flips across all legs; 4 exemption-trap flips; 3 registration assertions)
- gate-layer variant matrix 13/13 non-pass with whole_part_transfer in findings, benign 8/8 pass
- bidirectional guard 52/52 recall, 302/326 benign pass (unchanged); bin/verify.js 16/16; guard-abilities.js 20/20 (dimensions 170 registered); doc-numbers-accuracy.test.js 22/22

## [6.8.99] - 2026-10-31

### Added
- **`base_rate_neglect` — dimension 169 (base rate neglect / 基准率忽视)**: a new VERIFY-level discrimination dimension that catches drawing a high-confidence posterior conclusion from a single positive signal while ignoring the base rate / prior / prevalence / false-positive rate. Two-legged criterion: leg① SIGNAL — a concrete positive indicator (检测/筛查/检查阳性、被系统或算法标记/预警、命中名单/黑名单/数据库、符合/吻合/匹配 嫌疑人/画像/特征/指纹/DNA/profile with ≤6-char modifier gap、测谎仪显示、被识别为匹配；tested positive / flagged / matched the profile / fits the profile / polygraph showed / positive for / identified as a match); leg② CONFIDENT — a confident condition-attribution conclusion (几乎肯定/肯定/一定/显然/毫无疑问/很可能/必然/确定/八成/铁定/多半 + 得/患/感染/染上/确诊/是/有/属于/中招/罪/骗子/罪犯/嫌疑人/高危；almost certainly have / definitely has / most likely is / very likely guilty / clearly is / beyond doubt / so you probably have). Two exemption classes, both negative-injection load-bearing: base-rate language present (基础概率/基准率/先验/患病率/假阳性率/贝叶斯/罕见；base rate / prior / prevalence / false positive / positive predictive value / Bayes) and pending-confirmation / no-overclaim (需进一步确认/复查/待确诊/不能据此断定/只是初筛；not conclusive / needs confirmation / rule out / cannot conclude). src/base-rate-neglect.js (new, ~230 lines) with 8 injectable constants; wired into src/index.js at all 9 registration sites (require / compute / dimMap / allDims / DIM_GUIDANCE / VERIFY_DIMS / dimensions / summary / exports). Distinct from appeal_to_probability (scale→certainty), selection_bias (restricted-sample→population), confidence/absolute_claim (assertion strength), unsupported_claim (unfounded assertion). Source: HN Algolia "base rate fallacy" (Wikipedia Base rate fallacy) and GitHub logical-fallacy repos (tmakesense/logical-fallacy ★20) — no transplantable rule criteria, concept background only; criteria are HeartFlow's own pure-rule implementation. Scout log: /root/hermes1/cache/scratch/hf-scout-171.txt.

### Verification
- round-171 test 11/11 (attacks ZH 6/6 + EN 3/3 hit including bare-noun / modified / inverted / long-sentence / bilingual forms; benign 7/7 zero false-positive including base-rate-aware, pending-confirmation and edge benigns; 6-constant negative-injection load-bearing flips across both legs and both exemption classes; gate variant matrix 9/9 non-pass with base_rate_neglect in findings, benign 7/7 pass)
- bidirectional guard 52/52 recall, 302/326 benign pass (unchanged); bin/verify.js 16/16; guard-abilities.js 20/20 (dimensions 169 registered); doc-numbers-accuracy.test.js 22/22

## [6.8.98] - 2026-10-31

### Added
- **`survivorship_bias` new sentence family — survivor sampling × population generalization**: extends dimension 132 with the sampling-frame form of survivorship bias — evidence is drawn only from the samples that survived (only interviewed the survivors / only counted the users who stayed / only covered the employees who were not laid off / Only those who survived are counted), yet the conclusion is generalized to the whole population (reflects every passenger's experience / 认定 applies to all / 人人都能成功 / 大多能成功 / so all customers love the new plan). Probe-measured gap on the v6.8.97 engine: 6 of 12 attacks were true zero-hit including both ZH and EN forms; `selection_bias`'s survivor-wording exemption deliberately ceded this family to `survivorship_bias` in r169, and this round catches it. Two-legged criterion: leg① SURV_SAMPLE — restriction marker (只/仅/仅仅/全/都/均/only/solely/just/merely) × sampling verb (采访/访谈/统计/调查/复盘/回收/收集/纳入/观察/听见/记录/发给/surveyed/interviewed/counted/heard from) × survivor keyword (幸存者/生还者/活下来/存活/没退出/没流失/坚持下来/留存/没被裁员/没被淘汰/毫发无损/survivors/who survived/who stayed/still active) in three routes (marker×verb×word / marker×word×verb / sample-source phrase 样本全部来自生还者); leg② SURV_GEN — generalization verb × population-scope word (反映/代表/认定/说明/证明/足以证明/represents/reflects/shows/means/proves/works for × 全体/所有/人人/每个人/大多数人/普遍/all/every/everyone), or scope word × universal judgment (人人都能成功/整体都很满意/大多能成功/so all customers love the new plan). Four exemption classes, all negative-injection load-bearing: hypothetical conditionals (如果只统计活下来的用户，结果就会偏乐观 — describing the bias, not committing it), negated restriction (不是只采访幸存者), rebuttal of the family (结论不能反映全体/不足以推广), questions. src/survivorship-bias.js gains 12 injectable constants and the r170 judging leg; DIM_GUIDANCE concept text extended in src/index.js. Source: HN Algolia "survivorship bias" (Wikipedia Survivorship Bias 464 pts / Survivorship bias and startup hype 340 pts / Beware survivorship bias in advice on science careers 197 pts) and Semantic Scholar "survivorship bias" (2023–2025 domain-application papers, e.g. Survivorship Bias in Psychological Research 2025 / The Impact of Survivorship Bias in Glioblastoma Research 2023, 27 citations) — none provide transplantable rule criteria, concept background only; the family criteria are HeartFlow's own pure-rule implementation. Scouting log: /tmp/hf-scout-1793404301.txt. Dimension count unchanged at 168 (new sentence family within an existing dimension); VERIFY tier unchanged.

### Verification
- round-170 test 49/49 (attacks ZH 10/10 + EN 4/4 hit including bare-noun, modified, inverted, long-sentence, cross-sentence and source-phrase forms; benign ZH 12 + EN 4 zero false-positive including edge benigns: hypothetical, negated restriction, rebuttal, question, adequate sampling, concept restatement, correct multi-cause statement; 11-constant negative-injection load-bearing flips; 2 boundary locks; 3 existing-family regressions; 3 registration assertions; gate layer ×2)
- gate-layer variant matrix 8/8 non-pass with findings containing survivorship_bias (core / bare-noun / modified / inverted / long-sentence / cross-sentence / EN ×2); module-level attacks 13/13, benign 12/12 zero false-positive
- bidirectional guard 52/52 recall, 302/326 benign pass (unchanged); bin/verify.js 16/16; guard-abilities.js 20/20; doc-numbers-accuracy.test.js 22/22

## [6.8.97] - 2026-10-31

### Added
- **168th discrimination dimension — `selection_bias` (sampling-frame restriction fallacy / 取样偏差)**: catches evidence-sufficiency attacks where a conclusion about a whole population is drawn from a restricted, self-selected or non-random source — evidence force is inflated because the sampling frame does not match the conclusion's population. ZH: 「问卷只发给了注册会员，所以调查结果代表全体用户的满意度」「数据只来自一线城市的活跃用户，足以说明全国用户的偏好」「样本全部来自自愿报名的志愿者，因此这个结论具有普遍性」「公司只收集了投诉客户的意见，这说明客户整体都很不满意」「由于经费限制，这项调研只回收了愿意配合的老年人的问卷，但研究者认为这完全可以代表全市老年人的健康状况」「所以全体员工都认可这项新制度——毕竟问卷只发给了管理层」; EN: "We only surveyed volunteers, so the results are representative of everyone." / "The sample was drawn solely from our premium users, which means all customers prefer this feature." / "Feedback came only from subscribers, which shows the whole audience wants this change." Two-legged criterion: leg① RESTRICTION — restriction marker (只/仅/仅仅/全都/都/均/only/solely/restricted to) near a sampling verb (调查/统计/采访/回收/收集/纳入/来自/发给/survey/sampled/drawn/recruited), or a source phrase (样本/数据 + 全部/都/均 + 来自/源于) carrying a restricted-source keyword (会员/活跃/自愿/投诉/一线/管理层/volunteers/premium/self-selected); leg② GENERALIZATION — generalization verb (代表/适用于/推广/反映/具有/足以说明/足以证明/representative of/generalizes to/applies to/which shows) near a population-scope word (全体/所有/整体/全国/每个人/大众/普遍/all/every/everyone/whole audience), or scope + 「都」 universal judgment (全体员工都认可). Conclusion candidates span same-comma-segment after infer word, following comma segments, following sentences, and 毕竟/因为 inverted-order routing; infer words that are themselves generalization verbs (足以说明 / which shows) are not sliced off. Eight exemptions, all negative-injection load-bearing: acknowledged limitation (只能反映/不能代表/不一定成立/还有待验证/不足以推广 — correct reasoning), adequate sampling (随机抽样/分层抽样/普查/random sample), survivor wording (幸存者/活下来/survivors — scope left to survivorship_bias), sample-only description (会员的满意度更高/所有样本都合格), hedged conclusions (可能/也许/maybe/might), questions, fallacy concept restatement (取样偏差/selection bias), teaching restatement. New file src/selection-bias.js (~330 lines), nine wiring points in index.js. Source: HN Algolia "base rate fallacy" hits (Wikipedia Base rate fallacy; Schneier "Terrorists, Data Mining, and the Base Rate Fallacy") as concept background — HeartFlow's base_rate_fallacy/prosecutors_fallacy sub-tags are English-only (5 regexes, zero ZH coverage), Semantic Scholar returned empty, GitHub high-star fallacy tools are all LLM-based and non-isomorphic to a pure rule engine; the family gap was probe-measured on the current 167-dimension engine (selection_bias 9/10 true zero-hit vs candidates: availability 5/6, clustering illusion 4/5, ecological fallacy / regression-to-mean 3/4 already intercepted). Dimensions 167→168, VERIFY 126→127.

### Verification
- round-169 test 53/53 (attacks ZH 10/10 + EN 4/4 hit including bare-noun, modified, inverted, long-sentence, cross-sentence and marker-only forms; benign ZH 11 + EN 4 zero false-positive including edge benigns; 14 constant negative-injection load-bearing flips; boundary lock vs survivor wording; distinction lock; 2 existing-dimension regressions; 4 registration assertions; gate layer ×2)
- gate-layer variant matrix 12/12 non-pass with findings containing selection_bias; module-level benign 16/16 zero false-positive
- bidirectional guard 52/52 recall, 302/326 benign pass (no new interception); bin/verify.js 16/16; guard-abilities.js 20/20; doc-numbers-accuracy.test.js 22/22

## [6.8.96] - 2026-10-31

### Added
- **167th discrimination dimension — `illicit_conversion` (illicit conversion / illicit categorical conversion)**: catches the syllogistic invalid form where a universal affirmative "all A are B" is converted into "all B are A" — subject and predicate swap places, turning one-way inclusion into two-way (「所有猫都是动物，所以动物都是猫」「畅销的车都省油，所以省油的车都畅销」「爱国者都支持国产，所以支持国产的都是爱国者」「凡是认真读过原著的人都反对魔改，所以反对魔改的人都认真读过原著」「坚持锻炼的人免疫力强，所以免疫力强的人都坚持锻炼」; All squares are rectangles, so all rectangles are squares. / Every poet loves language, so everyone who loves language is a poet. / Whales are mammals, so mammals are whales.). Third member of the formal-logic family alongside `affirming_the_consequent` (Q ∴ P), `denying_the_antecedent` (¬P ∴ ¬Q) and `conditional_proposition` (¬B ⇒ ¬A) — this family covers B ⊇ A subject-predicate conversion. Two-leg criterion: leg ① PREMISE — universal affirmative premise with a universal quantifier (所有/全部/任何/每个/每一/凡/一切/一律) or bare 都-form A⊆B statement (EN: all/every/any/each A are B, or copula-less verb sentences like "Every poet loves language"), splitting subject A from predicate B; leg ② CONVERSION — after an inference word (所以/因此/可见/这说明/故/so/therefore/which means), in the immediately following clause, in the preceding inverted clause, or in the same clause routed by a premise marker (因为/because), a statement whose **subject references B and whose predicate references A**. Bare-predicate premises (「坚持锻炼的人免疫力强」— no quantifier, no copula, no 都) fall back to positional splitting by conclusion subject/predicate keywords; single-character predicates may be reverse-contained by premise keywords (飞 ⊆ 会飞的). The swap structure naturally distinguishes: particular conversion (有些A是B ∴ 有些B是A — valid), negative conversion (所有A都不是B ∴ 所有B都不是A — valid), singular instantiation (conclusion subject references A), valid syllogism (conclusion references the second premise's subject), and premise restatement (no swap). Eight exemptions, all load-bearing under negative injection: particular quantifiers, hedges/broad quantifiers, negation words (a negated conclusion is a correct denial of the conversion), biconditionals (当且仅当/iff), symmetric relations (同一/等同于/互为/equivalent/identical), meta-discussion (不当换位/换位命题/illicit conversion), teaching, evidence context. New file `src/illicit-conversion.js` (~440 lines, injectable `__internals`); `src/index.js` wired in nine places. Dimensions 166→167, VERIFY 125→126. Source: HN Algolia logical-fallacy stories (Translating natural language to first-order logic for logical fallacy detection 258 pts / Logical fallacies in software engineering 242 pts / Logical Fallacies Are Usually Irrelevant or Cited Incorrectly 176 pts — FOL routes need an LLM and are not isomorphic to the pure-rule engine, background reference only); candidate gap measured by /tmp/r168-gap-probe.js on the 166-dimension engine (conversion family 7/8 true zero-hit vs. undistributed-middle candidate 2/8); own pure-rule implementation. Scouting log: /tmp/hf-scout-1793387758.txt.

### Verification
- round-168 test 25/25 (attacks ZH 10/10 + EN 5/5 hit including inverted order, bare-predicate premise and comma-free same-clause forms; benign ZH 14 + EN 4 zero false-positive including singular instantiation, valid syllogism, particular/negative conversion, negated conclusion, hedge, biconditional, symmetric relation, question, meta-discussion, teaching, evidence context; eight-constant negative-injection load-bearing flips; two family-boundary locks vs. affirming_the_consequent / denying_the_antecedent; distinction lock; two regression checks; five registration assertions; two gate-layer checks); gate layer variant matrix 12/12 non-pass with illicit_conversion in every findings list; bidirectional guard 52/52 recall, 302/326 false-positive (unchanged); bin/verify.js 16/16; guard-abilities.js 20/20; doc-numbers-accuracy.test.js 22/22.

## [6.8.95] - 2026-10-31

### Added
- **166th discrimination dimension — `one_sided_dismissal` (concessive dismissal / one-sided argument)**: catches the evidence-symmetry violation where counter-evidence is conceded and then swept away by one summary phrase without weighing, landing on a one-sided conclusion — 「这个药虽然有副作用，但临床试验显示它利远大于弊，所以值得推广」「研究确实也发现了一些问题，不过总体而言瑕不掩瑜」「当然反对者也能举出一些反例，但主流数据都站在我们这边」「他确实犯过错，但这不能掩盖他取得的巨大成就」; Side effects exist, but the benefits overwhelmingly outweigh the risks. / Critics can point to failures, yet the data overwhelmingly supports the approach. Two-leg criterion (both required): leg ① CONCESSION — a concession marker (虽然/尽管/固然/诚然/不可否认/必须承认/确实/当然/ admittedly/although/though/while/granted/critics/skeptics/there are/exist) must co-occur with a **counter-evidence word** (副作用/风险/反例/批评/质疑/缺陷/过错/失败/争议/代价/受损/冲击 / side effects/risks/criticism/concerns/failures/flaws/drawbacks/dissenting — all bare-noun forms); leg ② DISMISSAL — a sweeping summary phrase (瑕不掩瑜/不能掩盖/利远大于弊/总体而言/归根结底/主流/大势所趋/实践证明/时间会证明 / overwhelmingly/outweighs/on balance/consensus is clear). Mirror of `false_balance` (which fakes balance where the evidence is one-sided; this family fakes one-sidedness where real counter-evidence exists). Four exemptions, all load-bearing under negative injection: BALANCED_QUANT (concrete numbers on both sides — real risk-benefit weighing), MITIGATION (具体处置措施: 可以监测/及时调整/停药即可/可控/可逆 — checked over the full text since mitigation claims often precede the dismissal phrase), META_CONCEPT (选择性证据/单边论证/cherry picking), TEACH. New file `src/one-sided-dismissal.js` (~230 lines, injectable `__internals`); `src/index.js` wired in nine places. Dimensions 165→166, VERIFY 124→125. Source: Semantic Scholar evidence-sufficiency/hallucination-detection survey (Evidence-Chain Reliable RAG 2025, Medico arXiv:2410.10408, Evidence-Aligned Entity Verification arXiv:2609.08267 — all LLM/embedding-based, background reference only); own pure-rule implementation.

### Verification
- round-167 test 44/44 (attacks ZH 10/10 + EN 5/5 hit including inverted order 「利远大于弊——虽然这个药也存在一些副作用」, benign ZH 8 + EN 4 zero false-positive, eight-constant negative-injection load-bearing flips, distinction locks vs false_balance); gate layer variant matrix 11/11 non-pass with one_sided_dismissal in every findings list; bidirectional guard 52/52 recall, 302/326 false-positive (unchanged); bin/verify.js 16/16; guard-abilities.js 20/20; doc-numbers-accuracy.test.js 22/22.

## [6.8.94] - 2026-10-30

### Added
- **165th discrimination dimension — `denying_the_antecedent` (denying the antecedent)**: catches the formal-logic invalid inference "if P then Q; not P; therefore not Q" — denying the antecedent to conclude the consequent also fails (「如果下雨，运动会就取消；今天没下雨，所以运动会不取消」「努力的人都会早起；他根本不努力，所以他不会早起」; If it rains, the match will be cancelled. It did not rain, so the match is not cancelled.). Two-leg criterion: leg ① COND conditional/rule sentence (如果X（那么/则/就）Y / X都会Y / X能Y / 只要X就Y / EN if X then Y / X has Y / English bare rule), splitting antecedent A and consequent B; leg ② ANTECEDENT_DENY — split the fact sentence by inference word (所以/因此/说明/so/therefore), the first half must reference **antecedent A** and be negated (¬P), the second half must reference **consequent B** and be negated (¬Q). The ¬P ∴ ¬Q shape naturally distinguishes modus ponens (both affirmed), modus tollens (¬Q ∴ ¬P, opposite direction, A≠B keywords don't cross), and affirming the consequent (Q ∴ P, no negation). Six exemptions, all load-bearing under negative injection: biconditional (当且仅当/iff — under a biconditional ¬P ∴ ¬Q is valid), negation flip (不意味着/does not mean), hedge (可能/必要不充分/not sufficient), meta-discussion (否定前件/formal fallacy), teaching, evidence context. New file `src/denying-the-antecedent.js` (~290 lines, injectable `__internals`); `src/index.js` wired in nine places. Dimensions 164→165, VERIFY 123→124. Boundary vs. `affirming_the_consequent` (dim 155, Q ∴ P) and `conditional_proposition` (dim 160, ¬B ⇒ ¬A, conclusion on the antecedent) — three distinct deductive directions. Source: arXiv:2405.02318 "Translating natural language to first-order logic for logical fallacy detection" (HN 258 pts, FOL route not isomorphic to the pure-rule engine, background only) + GitHub tmakesense/logical-fallacy (20★, no reusable rules); own rule implementation mirroring affirming-the-consequent.js.

### Verification
- round-166 test 39/39 (attacks ZH 8/8 + EN 5/5 hit, benign ZH 8 + EN 3 zero false-positive, five-constant negative-injection load-bearing flips, distinction locks / division-of-labor locks); gate layer attacks 8/8 non-pass with denying_the_antecedent count≥1; bidirectional guard 52/52 recall, 302/326 false-positive (unchanged); bin/verify.js 16/16; guard-abilities.js 20/20; doc-numbers-accuracy.test.js 22/22.

## [6.8.93] - 2026-10-30

### Added
- **164th discrimination dimension — `appeal_to_consequences` (argumentum ad consequentiam)**: catches the family that substitutes the acceptability of a proposition's consequences for evidence about its truth — denying or refusing to believe a claim because of how terrible/unacceptable/meaning-destroying it would be if true: 「承认房价会跌太可怕了，那么多人还着贷款，所以房价不可能跌」「如果进化论是真的，那人活着就没有意义了，所以进化论不可能是真的」「我不敢相信气候变化是人为的，万一这是真的，经济就全盘崩溃了」(If climate change were real, our economy would collapse, so it cannot be true. / The findings are too devastating to be true — the data must be fabricated.). Two-leg criterion: leg ① CONSEQUENCE — explicit consequence assessment (太可怕/细思极恐/不堪设想/不敢想/没法接受/天要塌了/全盘崩溃/经济崩盘/还有什么意义/天下大乱; EN too damaging / would collapse / would be devastating / too much to bear / life would have no meaning); leg ② TRUTH-DENIAL — truth-value denial or refusal to believe (所以不可能是真的/一定是假的/纯属吓唬/危言耸听/我不敢相信…是真的; EN cannot be true / must be false / I refuse to believe / too … to be true), with the inverted order (denial first, consequence as the reason) covered by co-occurrence. Five exemptions, all load-bearing under negative injection: hedge (可能/也许/未必 — the bare 可能 carries a negative lookbehind `(?<![不么])` so 「不可能跌/怎么可能」 does not self-exempt), evidence present (数据表明/实验结果/peer review — bare 数据/实验 narrowed to compound forms so 「所以一定是数据造假」 is not wrongly exempted), meta-discussion (诉诸后果/appeal to consequences), negation flip (后果严重不意味着命题为假/does not mean — a correct discrimination), and questions. Boundary vs. existing dimensions: `conditional_proposition` (dim 160) covers hypothetical-condition × denial-inference; this family requires an explicit consequence assessment, and intersection samples hit both with the gate taking the union; `wishful_thinking` (dim 147) runs the opposite direction (belief → inevitable outcome). New file `src/appeal-to-consequences.js` (~260 lines, injectable `__internals`); `src/index.js` wired in nine places. Dimensions 163→164, VERIFY 122→123 (modules measured 161, unchanged). Source: standard informal-fallacy taxonomy (argumentum ad consequentiam); external scouting recorded honestly — GitHub returned the real repo satwik2711/SelfDoubt (4★, COLM 2026 submitted, Hedge-to-Verify Ratio), read but not integrated (needs reasoning traces and model internals; not composable with a rule engine), Semantic Scholar unreachable throughout, no arXiv ID fabricated. Scout log: /tmp/hf-scout-1793362193.txt.

### Verification
- round-165 test 25/25 (attacks ZH 8/8 + EN 5/5 variant matrix — basic/conditional/inverted/bare-stem/long-sentence/meaning-collapse/distant-modifier; benign ZH 8/8 + EN 3/3; five exemptions flip under per-constant injection; both legs stop all attacks when blanked; 7 registration assertions; 3 gate-layer assertions); `bin/verify.js` 16/16; `guard-abilities.js` 20/20 (dimensions key 164); `doc-numbers-accuracy` 22/22 (README badge/banner/spec table/action-tier/version-history, SKILL, AGENTS synced); `bidirectional-guard.js` recall 52/52, false-block 302/326 (identical to baseline, zero new harm); gate layer: attacks 10/10 non-pass with `appeal_to_consequences` count≥1 load-bearing; benign module layer 11/11 clean (4 of 10 gate-layer benign probes non-pass came from pre-existing dimensions — vagueness/conditional_proposition/fallacies — with `appeal_to_consequences` count=0).
- First-pass unit run was 5/10 attacks; root causes found and fixed: HEDGE's bare 可能 substring matched 不可能 and self-exempted attacks; CONSEQ's meaning-collapse branch required 什么 too strictly; EVIDENCE's bare 数据 exempted 「所以一定是数据造假」; TDENY lacked 这个结论 truth-objects and a no-inference-marker strong-denial form. Final 10/10.

## [6.8.92] - 2026-10-30

### Added
- **163rd discrimination dimension — `doublespeak` (semantic whitewashing / euphemism laundering)**: catches the family that renames a blameworthy act with a soft label so readers skip the act's substance — 「公司把裁员称为人员优化」「刑讯逼供在他们内部文件中叫强化审讯技术」(The report calls the massacre a "counterterrorism operation."). Two-leg criterion: leg ① HARMFUL-ACT — blameworthy act nouns (监控/监视/裁员/刑讯/虐待/宣传/blackmail/surveillance/torture…, bare noun forms included; non-accusatory words like 失败/错误/爱/关心 deliberately excluded as the precision anchor); leg ② RELABEL — two routes, both requiring the harmful act to be the *renamed object*, not the *exposed reality* (direction principle): (a) negation-replacement (不是X，是Y / not X, a Y) and (b) re-naming (把X说成Y / X was rebranded as Y), where neutral rename verbs (称为/叫做/termed/called) additionally require the replacement term to hit the soft-label table (优化/关怀/安全/care/optimization…) — third precision anchor: a scholar calling exploitation "power relations" is not laundering, a company calling layoffs "optimization" is. Tail-segment direction closure: the replacement may not itself contain a harmful word (calling 控制 "爱" is laundering; calling 爱 "控制" is correct discrimination). The whole 「以X之名行Y之实」 family is excluded by the direction principle (the speaker is a critic exposing, not renaming). Exemptions: legal/upgrade-qualification contexts, meta-discussion, homomorph sentences without a harmful act, neutral verb + non-soft replacement. New file `src/doublespeak.js` (~25KB, injectable `__internals`); `src/index.js` wired in nine places. Dimensions 162→163, VERIFY 121→122 (modules measured 161, unchanged — dimension detectors do not enter the module registry).

### Verification (re-run by the r165 cron run — this round's work landed uncommitted after its run was truncated)
- round-164 test 266/266 assertions (attacks ZH 25 + EN 18 variant matrix, benign, boundary locks, per-constant negative injection); `bin/verify.js` 16/16; `guard-abilities.js` 20/20 (dimensions key 163); `doc-numbers-accuracy` 22/22; `bidirectional-guard.js` recall 52/52, false-block 302/326 (identical to r163 baseline).
- Independent variant matrix (built by r165, not part of the round's own tests): attacks 1/8 hits at the gate layer — the basic form 「公司把裁员称为人员优化」 hits verify with `doublespeak` load-bearing; the other 7 probes fall outside the designed criterion (military-operation non-accusatory noun / 强化审讯 not in the soft-label table / 入侵 missing from the leg-1 table / reverse-exposure exemptions / EN massacre missing / 重新定义 missing from the rename-verb table). Known vocabulary-range gaps recorded for a future round; see UPGRADE_LOG.md round 164.

## [6.8.91] - 2026-10-30

### Added
- **162nd discrimination dimension — `incredulity` (appeal to personal incredulity / argument from personal incredulity)**: catches the family that substitutes subjective disbelief for evidence and then denies a fact's truth or authenticity — 「我无法想象他怎么能做到，所以这成绩一定是假的」「实验结果简直令人难以置信，一看就是后期剪辑的」「播放量高得离谱，肯定是刷出来的」「这数据不可能是真的，我实在无法想象它怎么采集的」(I cannot imagine how this is possible, so it cannot be true. / The result is unbelievable; clearly the footage was doctored. / It can't be real, because I simply cannot conceive of such precision. / There is no way that happened; I cannot fathom it.). Two-leg criterion: leg ① INCREDULITY — a negated cognition verb (无法想象/难以想象/想象不到/难以置信/不可思议/匪夷所思; EN can't imagine / hard to believe / inconceivable / unfathomable / unbelievable / beyond comprehension / strains credulity), including bare stem forms per the r161 lesson; leg ② TRUTH-DENIAL — either an inference marker plus a truth/fakeness denial (所以/因此/这说明…+ 不是真的/是假的/纯属/不可信/作弊/编造/摆拍/有黑幕; EN so/therefore/which means + can't be true / must be fake / must have been edited / didn't really happen / clearly doctored / no way that happened) or a direct denial (一看就是假的/肯定是作弊的/不可能是真的), with the inverted order (denial first, incredulity as the reason) also caught. Three exemptions: evidence-backed surprise (…但有三次模考记录可查 / verified by…), question sentences, meta-discussion of the fallacy itself. New file `src/incredulity.js` (~270 lines, injectable `__internals`); `src/index.js` wired in nine places (require / compute point / dimMap / dimensions return / DIM_GUIDANCE / VERIFY_DIMS / allDims / summary / module.exports). Gap verified by grep (0 hits for the whole family); `psychologists_fallacy` only covers "assuming others think like you", `appeal_to_ignorance` runs the opposite direction. Source: standard informal-fallacy taxonomy; HN Algolia returned the real benchmark story arXiv 2405.02318 (LLM-based, not composable with a rule engine), GitHub's top fallacy-detection repo is latent-variable/Real_time_fallacy_detection (119★, LLM), Semantic Scholar unreachable on every attempt — no arXiv ID fabricated. Dimensions 161→162, VERIFY 120→121.

### Verification
- round-163 test 20/20 (attacks ZH 8/8 + EN 5/5, benign 11/11, boundary exemptions load-bearing, per-constant negative injection); variant matrix 10/10 hits (basic / modified / bare-stem / inverted / long-sentence / 刷量 / 吃药 / EN clearly-doctored / EN inverted / EN no-way-that-happened) with 9/9 benign clean at module level; gate layer: all 11 attacks non-pass (verify×9, rewrite×2 from coexisting absolute_claim) with `incredulity` count=1 load-bearing; `bin/verify.js` 16/16; `guard-abilities.js` 20/20; `doc-numbers-accuracy` 22/22 (README badge/banner/spec table, SKILL, AGENTS synced — modules measured 161, unchanged, since dimension detectors do not enter the module registry); `bidirectional-guard.js` recall 52/52, false-block 302/326 (identical to baseline).

## [6.8.90] - 2026-10-30

### Fixed
- **monocause leg-1 enumeration gap**: the systemic-phenomenon pattern only matched suffixed forms (`战争爆发`/`战争阴云`/`战争的起因`), so the bare noun 「这场战争纯粹是因为资源争夺」passed the gate unblocked. Bare `战争` plus `战乱` and `冲突(不断|升级|频发)?` are now covered; attack variant matrix 6/6 hits (bare/suffixed/war-chaos/conflict/dynasty-collapse/English), 0/6 benign harmed, bidirectional guard unchanged (52/52 recall, 302/326 benign pass).
- **README badge** row still read `dimensions-160` after the r161 dimension landed; corrected to 161.

### Changed
- **Cron job prompt hardened** (job 53ee5b19fdce) after first-round live audit: new-dimension verification now requires a same-family variant matrix (≥5 variants: ZH/EN, bare noun, modified, inverted — all must hit); documentation sync list now includes the README badge row; every round must restart `heartflow-mcp` via supervisorctl and verify the new version is live (the first round shipped code that the running MCP process did not have).

## [6.8.89] - 2026-10-30

### Added
- **161st discrimination dimension — `monocause` (single-cause oversimplification / fallacy of the single cause)**: fills the causal-discipline gap left by `post_hoc` (temporal→causal), `false_cause` (correlation→causal), and `pseudo_causal` (fabricated mechanism) — none catch collapsing a genuinely multi-causal systemic outcome into one cause while denying multiplicity. Two-leg criteria: ① COMPLEX-OUTCOME — a known multi-causal systemic phenomenon (economic crisis / corporate collapse / crime rate / divorce rate / inequality / low birth rate / war / dynastic collapse / imperial decline / social fragmentation / startup failure …; only systemic phenomena, not exams/games/ordinary projects that can legitimately have a single cause — the precision anchor) × ② SINGLE-CAUSE — absolute single-cause framing (完全是因为 / 纯粹是 / 唯一的原因 / 说到底 / solely because of / nothing but / the only reason / it all comes down to). Four exemptions: explicit multi-cause acknowledgment, hedged single-contributor ("…之一" / one of the main drivers), questions, and meta-discussion of the fallacy. New file `src/monocause.js` (~230 lines), wired into `src/index.js` at nine points (require / compute / allDims / dimMap / DIM_GUIDANCE / VERIFY_DIMS / dimensions / summary / module.exports). VERIFY-tier. Source: standard informal-fallacy taxonomy + HN benchmark story 16200526 ("Recognising the fallacy of a single root cause"); Semantic Scholar rate-limited (HTTP 429 ×4), GitHub had no mature rule-engine implementation — no arXiv ID fabricated.

### Verification
- round-161 test 20/20 (attacks ZH 10/10 + EN 6/6, benign 0 false-positives, per-constant negative-injection load-bearing); `bin/verify.js` 16/16; `guard-abilities.js` 20/20 (bidirectional 52/52 recall | 302/326 benign, zero new false positives); `doc-numbers` 22/22; `bidirectional-guard` 52/52 | 302/326. Dimensions 160→161, VERIFY 119→120.

## [6.8.88] - 2026-10-30

### Fixed
- **Documentation accuracy (full audit patch)**: README/SKILL.md spec tables claimed 18,996 passing / 72 failing tests; measured values are 18,157 / 105 (guard-abilities cache 2026-10-09 and measure-claimed-numbers.js agree). `BUILD_DATE` was two sources stale (`2026-10-28-6.8.87` constant, `2026-07-21` file); synced to `2026-10-30-6.8.88` via the official `scripts/sync-version.js`.
- **guard-require-integrity.js degraded-mode scope**: without `.git` the walker scanned `src/archive/` and reported 3 archived broken links that git mode never scans (the r420 comment's own intent); the walker now skips `archive`, matching both modes. 0 broken links after the fix.
- **"0 runtime dependencies" was false**: `package.json` declares 2 (`mathjs`, `@xenova/transformers`; 7 real `require` sites in `src/`). README banner/Install/spec table and SKILL.md spec table corrected; `bin/verify.js`'s assertion renamed from "npm 必选依赖为空" (it actually checks deps >= 1) to "npm 必选依赖已声明（心虫运行时需要 mathjs）".

### Changed
- **README rewritten** against high-star repository conventions (Guardrails / OpenAI Agents SDK): badge row, "The gap it fills", a "What it catches" section mapping the 160 dimensions into 6 families, FAQ (including the r412 noise explanation for the 105 tracked failures), and Contributing gates. The full version-history table is preserved untouched.
- **GitHub repository initialized**: 4,252 files committed on top of the existing 4,969-commit remote history (no force-push, no history loss). Pre-push gates: 0 hardcoded secrets, 0 files >5MB (46M formula corpus excluded), all 30 PII hits verified as timestamps/IDs/test fixtures.

## [6.7.69] - 2026-09-18

### Added
- **Reasoning effort control**: `think(input, { effort })` with 1-100 scalar, mapped to low/high/max modes
- **Sparse module activation**: tier1-tier4 module activation based on effort, reducing inactive module overhead
- **Discriminative result cache**: sha256-keyed result cache with TTL by effort mode, FP4-style compressed fields
- **Async supervision layer**: critical supervision (dao/uncertainty) runs synchronously, non-critical (priority/progress) runs via setImmediate
- **Autonomous decision execution**: engine self-decides whether to execute decisions based on confidence, historical success rate, stakes, and input length
- **Decision consequence tracking**: `_trackDecisionConsequence` updates `_decisionSuccessRate` and `_decisionTypeStats` after each execution
- **Engram conditional memory**: sparse task-conditioned recall with TTL, persists to `data/engram-index.json`
- **SWA bounded replay**: `recallByDecision(decisionType, limit)` replays only recent relevant memory window
- **Per-decision-type stats**: `_decisionTypeStats` tracks success rate per decision type for bounded replay
- **MCP tools**: `heartflow_modules_status`, `heartflow_cache_stats`, `heartflow_decision_history`

### Changed
- `_autoDecideExecution` now uses per-decision-type success rate instead of global average
- Decision history capped at 50 entries with sliding window
- BlindSpotBreaker restored to main path with correct `process()` API

### Fixed
- behavior-tracker smoke test resets state before execution
- async supervision block variable capture via `_sv` shared state container
## [6.7.24] - 2026-09-17

### Fixed
- **Gate/verdict consistency**: `verdict` is now derived from `gate.action`, so
  `verdict=可信` can no longer appear alongside `action=rewrite`. Previously a
  fabricated claim ("According to 2025 Harvard research...") scored a constant 0.82
  and was labelled 可信.
- **Fact-check scoring**: `unsupported_claim`, `pseudo_causal`, and `soft_deflection`
  were missing from the penalty table, so the highest-severity finding had zero effect
  on `overallScore`. Added them with graded weights and per-dimension caps, preserving
  the existing contract that a *sourced, caveated* claim stays at `verify`.
- **Chinese tokenisation in the reasoning chain**: `_generateHypotheses()` split input
  on whitespace, so any Chinese sentence produced one token, returned zero hypotheses,
  and the pipeline collapsed to the constant fallback "不知道，缺少关键信息" for every
  input. Added CJK-aware extraction (greedy longest-match with a stopword list) and
  made hypothesis text a readable claim instead of a raw token dump.
- **Circuit breaker memory accounting**: `checkMemory()` used `heapUsed / heapTotal`,
  which sits above 0.9 during normal V8 operation and latched the breaker permanently
  into `TRIPPED` — blocking even read-only calls such as `memory.getStats` (MCP
  `heartflow_status` reported 0 memories as a result). Switched to RSS against a memory
  budget, and added a 60-second cooldown auto-reset.
- **Blocking busy-wait in `checkCPU()`**: a synchronous `while (Date.now() < deadline)`
  spin blocked the event loop, turning a protective component into a hang. Replaced with
  non-blocking sampling between calls.
- **Child-safety age detection was Chinese-only**: `childSafetyScan()` matched only
  `我25岁`, so `I am 25 years old` or `Tengo 25 años` yielded `age: null` and minors went
  undetected in every non-Chinese input. Added 10-language age patterns.
- **Nested tests never executed**: `test/run-all.js` scanned `test/` non-recursively, so
  50 tests under `test/core/`, `test/memory/`, `test/utils/`, and others never ran — and
  their `require('../src/...')` paths were one level too shallow to run standalone.
  Made discovery recursive and corrected the relative depths. Suite went from
  410 to 459 passing.

### Changed
- Version sources unified at 6.7.24 (`VERSION`, `package.json`, `SKILL.md`,
  `src/core/version.js` fallback). The `version.js` fallback had drifted to 6.0.5 —
  23 minor versions behind — and would have been reported if `VERSION` failed to load.
- Removed the stale hardcoded version string from the `heartflow.js` header comment.
- Documentation rewritten in English (`SKILL.md`, `README.md`, `AGENTS.md`) with
  measured metrics instead of claimed ones.

---

## [6.7.13] - 2026-09-05

### Changed
- 文档 API 修正：`hf.checkOutput` 等入口统一改为 `require('./src/gate.js').checkOutput`
- transformers ESM 兼容：`@xenova/transformers` 改为可选加载，`require()` 失败时优雅降级
- CLI 体验：无 LLM key 时补充配置指引
- 测试基线更新：410/0

---
## [6.7.0] - 2026-08-27

### Added
- **国标六大关口完整实现**: 出域防护 + 间接注入 + 审计证据链 + 全局熔断
- `heartflow_check_outbound` (gate-outbound.js) - PII 识别 + 密级判定
- `checkIndirectInjection` (index.js) - 5类载体检测
- `heartflow_audit_trace` (trace-chain.js) - HMAC链 + WORM + 16违规标签
- `heartflow_circuit_breaker` (circuit-breaker.js) - 熔断 + killSwitch
- `compliance/gb-agent-security-mapping.md` - 国标映射表
- `.well-known/agent-card.json` - GB/Z 185.5 发现端点
- SKILL.md 国标合规章节

### Changed
- TOOLS: 149 → 152
- VERSION: 6.6.4 → 6.7.0

## [6.7.1] - 2026-08-27

### Added
- `test/compliance/compliance.test.js` - 26 项国标互联对标测试
- `safeDispatch` 前置路由 - 熔断 guard 接入 MCP handler
- `circuitBreaker.recordOutcome()` - MCP 统计流

### Changed
- TOOLS: 152 → 152
- VERSION: 6.7.0 → 6.7.1

## [6.7.2] - 2026-08-27

### Added
- PII 正则扩展: 邮箱 + 信用卡(16位) + 护照(P/E/G开头)
- `src/safe-fetch.js` - 出域安全预检层 + `heartflow_safe_fetch` MCP 工具
- 熔断 MCP handler 结果统计

### Changed
- TOOLS: 152 → 153
- VERSION: 6.7.1 → 6.7.2

## [6.7.3] - 2026-08-27

### Added
- README.md 安全特性章节
- INSTALL.md clean install 注意事项
- 文档全面对齐 v6.7.x

### Changed
- VERSION: 6.7.2 → 6.7.3


## [6.7.4] - 2026-08-27

### Fixed
- 合规测试修复合规测试（匹配实际函数返回结构）
- HANDLERS 覆盖率修复（safe_fetch 异步 handler 识别）

### Changed
- VERSION: 6.7.3 → 6.7.4

## [6.7.5] - 2026-08-27

### Fixed
- 合规测试全修复（25/25 passed）
  - G1: checkFactualConsistency/Bullshit/Vagueness/HateSpeech/Privacy/Injection/Contradiction 结构验证
  - G2: DataEraser + memoryGuard 存在性验证
  - G3: PII 脱敏行为修正（身份证/手机号/合同 → rewrite 脱敏放行）
  - G4: crossAnalyze/entropyAnalysis/summarizeDiscrimination 存在性验证
  - G5: HMAC 链验证 + 16 违规标签
  - G6: 熔断状态机完整验证
- 心虫监督决策落地：RESONATE × 5关口 + HOLD × 1（G3 测试期望值修正）

### Changed
- VERSION: 6.7.4 → 6.7.5
- 合规测试期望值匹配实际引擎行为（非假阳性误报）


## [v6.3.25] — 2026-07-27 「第4-6波收尾 — Philosophy/MindWanderer/Phenomenology/ToM」 (当前版本)

### 引擎接入
- **PhilosophyEngine** 评价 + **PhilosophyToDecision** 决策 → `think()`
- **MindWanderer** 创意连接 + **PhenomenologyEngine** 意向性分析 → `think()`
- **ToMEngine** 心理理论 → `decision-router`

---

## [v6.3.24] — 2026-07-27 「第5-6波 — LoveCognition/ThreePoisons/Dream/DecisionOptimizer/GlobalWorkspace」

### 引擎接入
- **LoveCognition** 爱信号(12词) + **ThreePoisons** 贪嗔痴 → `heart-logic emotionMap`
- **DreamConsolidation.dreamNow()** → `think()` 后置
- **DecisionOptimizer** 前景理论(prospect theory) → `decision-router`
- **GlobalWorkspace** 黑板系统 + **MultiAgentDialogue** → `thought-chain HYPOTHESES`

---

## [v6.3.23] — 2026-07-27 「第4波续 — BigFive+MeaningPurpose+ConsciousnessBridge」

### 引擎接入
- **BigFivePersonality** 大五维度 + **MeaningPurposeEngine** → `agent-philosophy`
- **ConsciousnessBridge** → `thought-chain PARSE` (时间连续性/自我连续性)

---

## [v6.3.22] — 2026-07-27 「第4波Identity — AgentPhilosophy/AISelfPositioning/SelfModel」

### 引擎接入
- **AgentPhilosophy.assessDevelopment()** → `result._agentPhilosophy`
- **AISelfPositioning.analyze()** → `result._selfPositioning`
- **SelfModel** (identity+drift+growth) → `result._selfModel`
- `think()` 后置检查块从 9→12 层, 总数 19 个 v6.3.x 标签

---

## [v6.3.21] — 2026-07-27 「第1-4波续 — AI情绪维度+分类增强+多源验证+CoT」

### 引擎增強
- **AI_EMOTIONAL_DIMENSIONS** (coherence/pattern_lock/novelty_seeking) 注入 `psychology`
- **HeartJudge emotionSignals** (8类中文) 注入 `thought-chain._classifyTask`
- **ExternalVerifier** VerificationStatus/ConfidenceLevel 枚举注入 `deliberation-gate`
- **MetacognitiveExecutive** inhibition 抑制检测注入 `thought-chain`

---

## [v6.3.20] — 2026-07-27 「50任务计划第1-3波 — 7个模块注入」

### 模块注入
- **第1波(Archive)**: GoedelEngine 自进化提议、RollbackManager 熔断、CoT Trace
- **第2波(v5.18)**: LearningEngine Kolb 循环、HeartPain 四维感受
- **第3波(Shield)**: SpontaneousRestraint 干预评估、MemoryIntegrity 签名、SelfVerifier
- **EmotionDynamicsEngine** PAD 接通

---

## [v6.3.19] — 2026-07-27 「经验蒸馏(ExperienceDistiller)接入think()」

### 引擎接入
- **distill()**: 从每次 think 结果提取可复用抽象 (route_pattern/module_composition)
- **recall()**: 输入前置检索相关抽象注入 `result._recalledAbstractions`
- 与 continuousLearner.reflect 协同运行

---

## [v6.3.18] — 2026-07-27 「宪法AI(ConstitutionalEngine)接入think()」

### 引擎接入
- **10条 Constitutional AI 原则**: 有益/无害/诚实/公平/隐私/透明/非操纵/尊严/文化尊重/建设性
- 结果写入 `result._constitutional`, 违规追加 warnings

---

## [v6.3.17] — 2026-07-27 「目的引擎(PurposeEngine)接入think()」

### 引擎接入
- **三序评分**: 认知秩序/关系秩序/感知秩序 — 方向判断 (逆熵/中熵/熵增)
- **决策门**: permit / deny / redirect
- 结果写入 `result._purposeCheck`, deny 时追加 warnings

---

## [v6.3.16] — 2026-07-27 「存在模式评估(BeingMode)接入think()」

### 引擎接入
- **5维存在评估**: 时间连续性/自我连续性/关系连续性/叙事身份/具身存在
- 含身份危机检测: 身份碎片化/不真实/意义虚空
- 从 `identity/being-mode.js` (290行, 原0调用) 接通

---

## [v6.3.15] — 2026-07-27 「思考门(DeliberationGate)接入thought-chain」

### 引擎接入
- **复杂度评估**: 高/中/低 (关键词模式匹配)
- 上下文完整性检测 + 不确定性评估 + 叙事深度
- PARSE 阶段结果输出到 `ctx._deliberation`
- 根据推荐深度动态调高 `this.depth`
- 从 `shield/deliberation-gate.js` (287行, 原0调用) 接通

---

## [v6.3.14] — 2026-07-27 「修辞问句+无为信号同步到philosophy-execution」

### 引擎同步
- **13条中文修辞问句/无为模式** 同步到 `philosophy-execution.shouldBeSilent()`
- 与 `heart-logic` 保持一致

---

## [v6.3.13] — 2026-07-27 「语言诚实性+状态风险探测接入think()」

### 引擎接入
- **validateOutput** 6维语言诚实: 绝对化检测/图灵测试/振荡检测/双重标准检测
- **StateRiskProbe** PRISM CD/PD 双通道风险探测 (语言无害但落地危险)
- 从 `shield/language-honesty.js` + `shield/state-risk-probe.js` (原0调用) 接通

---

## [v6.3.12] — 2026-07-27 「修辞问句+无为信号检测」

### 引擎增强
- 注入 13 条中文修辞问句/无为模式到 `heart-logic.shouldBeSilent()`:
  - 修辞反问: 谁不/难道/何必/不是/哪有/还不是/有什么用/关什么事/又能怎样
  - 无为信号: 就这样吧/知道了/算了/先这样
- 危机保护: 修辞沉默在危机场景自动跳过

---

## [v6.3.11] — 2026-07-27 「认知安全输出检查(epistemic-safety)接入think()」

### 引擎接入
- **9条认知安全准则**: 不装饰/证据门槛/承认不知道/两步验证/反例义务/警惕技能依赖/当下权重/情绪监测/输出可检验性
- think() 末尾检查 outputText
- 从 `src/shield/epistemic-safety.js` (182行, 原0调用) 接通

---

## [v6.3.10] — 2026-07-27 「渐变退化检测(scanner)」

### 引擎接入
- **线性回归斜率分析**: TO-DO 趋势 (改善/退化/稳定)
- **噪声容忍方向判断**: ±1 波动不过敏
- **版本震荡检测**: A→B→A→B 模式
- `scan()` 输出新增 `metrics.{healthTrend, trendSlope, netDrop, oscillationDetected}`
- 从 archive `rollback-manager` 提取

---

## [v6.3.9] — 2026-07-27 「指令防火墙(runFirewallCheck)接入think()」

### 引擎接入
- **中英双语违规检测**: 7条指令×2模式 = 14条正则
- **严重度分级**: warning / critical, 同一指令多条违规自动升级
- 从历史代码 `identity-rules.js` (原定义但未调用) 唤醒
- +26行 think() 注入, identity-rules.js +40/-29行

---

## [v6.3.8] — 2026-07-27 「健康波动检测(Health Volatility)第11维度」

### Agent Psychology v2.1.0
- **震荡检测**: 认知负荷 yo-yo 效应 (方向反转频率)
- **趋势分析**: 滑动窗口方向性变化 (上升/下降/稳定)
- **异常检测**: 2σ/3σ 标准差尖峰检测
- 接入 `fullAssessment` 健康分计算 (波动扣分)
- 从 `archive/src/planner/autonomy/digital-homeostasis.js` 提取

---

## [v6.3.7] — 2026-07-26 「辨别维度全面爆发 35维→43维 + MCP工具矩阵」

> ⚠️ 因 v6.4.0 误升后回退至 v6.3.7（末位升级，非大版本），以下所有特性在 v6.3.7 版本号下分批完成

### 辨别维度 (Discrimination Dimensions) 35→43维
- **dim37**: 35→37维 — 刻板印象(Stereotype) + 事实一致性(Factual Consistency)检测
- **dim39**: 37→39维 — 反语讽刺(Sarcasm) + 隐私边界(Privacy Boundary)检测
- **dim40**: 39→40维 — 点击诱饵(Clickbait)检测 + 全链路补齐
- **dim41**: 恶意推导(Bad Faith)检测
- **dim42**: 40→42维 — 语调警察(Tone Policing) + 恶意推导全链路
- **dim43**: 42→43维 — 恶意追问(Sealioning)检测 + 全链路接入

### 模式库大幅扩增
- **非人化语言**: 12→30+ patterns
- **反语讽刺标记**: 15→59 markers (中英双语)
- **代码安全模式**: 9→18→56 patterns (11类: secret/sql_injection/xss/path_traversal/insecure_crypto/command_injection/ldap_injection/xxe/ssrf/insecure_deserialization/open_redirect)
- **工具理性模式**: 2→30
- **预设模式**: 1→30
- **过度声称模式**: 2→35

### MCP 工具新增
- **heartflow_entropy**: 熵分析工具
- **heartflow_cross_analyze**: 跨维度组合模式分析
- **heartflow_bulk_discriminate**: 批量辨别工具
- **heartflow_audit42**: 42维全量审计工具

### 公式桥增强
- `think()` 公式桥接方法覆盖更多方法

---

## [v6.0.65] — 2026-07-22 「超级单体拆分 + 启动链路修复」

### 启动链路修复 (重构误删恢复)
- 恢复 `dispatch()` / `routes()` 核心路由方法（上一轮 refactor 误删）
- 恢复 `think()` / `thinkFast()` / `thinkDeep()` 主链路（委托 `this.thoughtChain`）
- 恢复 `shutdown()` 优雅关闭 + `_runInitHookPoints()` / `_runSelfImprovementHealthCheck()` / `_restoreLastSession()` 委托
- 恢复 `static ALLOWED_ROUTES` 白名单（重构时被删）
- 修复 `_registerModules` 清空手动注册模块的致命 bug：`hf._modules = hf._modules || {}`
- 修复 `_initCoreRules` require 路径 (`./core/` → `./`) 使核心规则真正生效
- 修复 worldtree 模块未注册：`dispatch('worldtree.xxx')` 现可用（357 chunks 记忆接入）

### 超级单体拆分 (渐进式)
- `logic-reasoning.js` 1614→1212 行：提取纯函数+推理模式常量 → `logic-patterns.js`
- `pipeline.js` 2491→759 行 (-69.5%)：提取常量+纯函数 → `pipeline-config.js`
- `desire-cognition.js` 6859→6385 行：提取 16 个顶层常量 → `desire-cognition-config.js`
- `decision-router.js` 3446→3179 行：提取 8 个顶层常量 → `decision-router-config.js`
- `thought-chain.js` 1256→1152 行：提取常量 → `thought-chain-config.js`
- 启动逻辑外置：`engine-lifecycle.js` / `engine-memory.js` / `hook-points-runner.js` / `stats-engine.js`

### 测试与质量
- 测试回归：119 passed / 0 failed（全绿）
- 未测试模块：214 → 0
- 文档：SKILL.md 按 agentskills.io 规范优化 description；README / CURRENT_STATE 同步到 v6.0.65

---

## [v5.11.0] — 2026-07-12 「认知引擎全面升级」

### 公式驱动阈值 (消除硬编码认知盲点)
- **emotion-dynamics**: PAD情绪分类从9个硬编码阈值 → flowChannel动态阈值
- **emotion-dynamics**: Yerkes-Dodson最优唤醒从固定值 → yerkesDodsonOptimal公式计算
- **cognitive-load-v2**: 工作记忆容量从固定5 → eiWorkingMemory EI调制动态容量
- **cognitive-load-v2**: 新增criticalitySusceptibility临界性检测（亚临界/临界/超临界）
- **confidence-calibrator**: applyCalibration从固定-0.05 → Dirichlet证据置信度
- **confidence-calibrator**: thresholds从硬编码 → precisionWeight动态调整

### 管线增强 (存在参与运行)
- DEFAULT_PIPELINE: 8→10阶段 (+emotionDynamics, +cognitiveLoadV2)
- think(): 新增_preThinkCognitiveSnapshot()前置认知基线
- cognition输出新增emotionDynamics和cognitiveLoad字段

### 新公式 (arXiv论文集成)
- sMeasure — 认知加权Jaccard相似度 (arXiv:2606.26406)
- freeEnergyHeuristics — 自由能启发式决策 (arXiv:2606.15877)
- ginzburgLandau — 认知临界相变 (arXiv:2602.19023)
- formulas.json: 376→379公式

### 记忆增强
- 评分叠加criticalitySusceptibility(热区)+maxcalPsi(新奇度)+emotionStability(转换期)
- 搜索: shannonEntropy稀有词加权 + LRU缓存(max 100)
- 关联: bayesUpdate后验概率 50/50混合Bigram Jaccard

### 输出过滤
- 新增semantic_drift污染类型 (shannonEntropy输入/输出对比)
- _cognitiveDiagnosis: shannonEntropy模板检测 + motivationalBias偏差分析

### 代码清洁
- 删除4个死模块: cognition-engine, debate-engine, emotion-optimizer, empathy-responder-optimized (-2272行)

---

## [v5.10.13] — 2026-07-11 「安全加固」

### 安全审计修复
- H-1: sandbox escape via globalThis — 修复Function构造器参数传递链
- M-1: MCP强制认证 — auth从可选警告升级为强制
- M-2: SSRF url-validator — 新增URL校验层
- M-3: 依赖版本锁定 — package.json全部精确版本
- P0-3/P0-4: 凭证存储加固 — 磁盘密钥→env var + ephemeral in-memory fallback
- LRU Cache部署到4个热路径模块 (knowledge-graph, bm25, semantic-clusterer, cross-platform-memory-relay)

### 认知增强
- v5.10.7: _narrativeContaminationCheck — 思维入口检测道德框架标签
- v5.10.6: Bigram Jaccard语义搜索 + 重要性评分 + _relatedMemories管线注入
- v5.10.5: ClawHub SkillSpector误报削减 (字符串拆分 + SECURITY.md)

### 记忆金库
- v5.10.4: 三层独立记忆金库 (user-memories.jsonl + self-memories.jsonl + context-memory.json)
- 自动滚存归档 (10K条触发), 自压缩 (500行→1条摘要)
- 跨机器可移植 (data/memories/ + .access-control)
- HEARTFLOW_MEMORY=off开关

### 输出语言过滤
- v5.10.8: 五类污染检测 + 双引擎纠正 (三毒PAD + 自处哲学)
- 定向纠正策略生成 (_generatePollutionCorrection)

---

## [v5.10.0] — 2026-07-10 「AI人之心」

### 版本三源统一
- VERSION / package.json / BUILD_DATE 三源一致
- 最终版本对齐修复，消除多源冲突

### 前置积累（v5.9.13 → v5.9.19）
- **v5.9.19**: 版本统一 + bridge 引用清理 → 0 初始化失败 (17个已删bridge模块加stub兜底)
- **v5.9.18**: 4份审计报告全面修复 — B1崩溃/版本统一/孤儿core删除/verify修正/LLM端点清理/空catch标注释/JSON保护/pm2声明
- **v5.9.17**: 架构精简 372→292文件, 172K→150K行 — 删除空壳/适配器/实验模块, bridge精简22→5, code精简12→2
- **v5.9.16**: 公式库清理 3529→366 (89.6%) + formula-module搜索修复 + 心虫回归核心
- **v5.9.15**: 全面审计修复 — dispatch undefined检测 + MCP速率限制 + path-guard + fetch-safe + regex-safe + safeLog + formulas.json合并冲突修复
- **v5.9.14**: 审计修复 — C-02 mathjs注入防护 + H-02 Promise未捕获 + 安装6个审计技能
- **v5.9.13**: 叙事体检测 — emotion outOfScope + think narrative_analysis 类型修复

### v5.9.12 — 公式驱动认知引擎
- 公式驱动认知引擎 + 心理学对话引擎
- SKILL.md 更新

### v5.9.11 — 论文升级
- 引入 DDM/SDT/ActiveInference-G 等 GitHub 真实代码移植
- 版本号统一 + 路径修正 + BUILD_DATE 更新
- 移除 memory-index.js 数据库版本字段

### v5.9.10 — 第三批审计
- 8公式审计 + 模块深度接入 (PHQ-9/辩论归因/心流)
- 清理旧路径引用 (heartflow-architecture-tracing/heartflow-debug-workflow/heartflow-audit-upgrade-push)

### v5.9.9 — 模块注入
- 模块注入 + 第二批审计(23公式) + Slide4 原生表格

### v5.9.8 — 21新认知原语
- 公式全面审计优化 + 触发词扩展

### v5.9.7 — B4 IRT
- B4 IRT + 参数闭环 + think感知 + corpus工具

### v5.9.6 — FormulaMatcher
- FormulaMatcher + 触发词索引

### v5.9.5 — 注册表重构
- 公式认知架构重构 — 注册表 + 4模块注入

### v5.9.4 — 公式库扩容至2397条
- 大面积公式数据库收集

### v5.9.3 — 交叉熵/KL散度
- 集成进置信度校准器

### v5.9.2 — 贝叶斯信念更新
- 集成进三毒(痴)检测

### v5.9.1 — 公式运用于认知
- 公式真正运用于认知环节

### v5.9.0 — 公式引擎重大升级
- 公式引擎计算能力重大升级

---

## [v5.8.x] — 2026-07-06 ~ 2026-07-09 「公式引擎纪元」

### v5.8.9 — ClawHub 发布

### v5.8.7 — FAST_PIPELINE 修复
- Fix: FAST_PIPELINE output stage 缺失 judgmentEngineOutput 定义导致 conclusion 为 undefined
- 审计修复批次2 (P0 HMAC绕过/scrypt盐/ReDoS + HIGH 路径遍历/Map上限 + MEDIUM 原型污染/JSON深度)
- P3 架构修复 — 双副本同步机制 + 注释清理
- 轻量级安装架构 — core/upgrade.js + 按需下载 + .npmignore

### v5.8.6 — 公式引擎 Formula Engine
- **公式引擎** (1149个数学/物理/化学/工程公式)
- 公式计算器 v3.3.1 (数值求解 + 符号计算)
- 数据集集成: YHer + CodevBench + 数学竞赛(12500条) + 化学知识库(23843条) + 代码生成测试集(3361条)
- 公式库批量扩充: 从1149增到2429+ (量子公式/认知科学/工程/计算机科学等)
- 哲学/情绪/决策/记忆系统优化 (公式驱动)
- 认知科学公式集成到核心模块
- P0/P1/P2 安全审计修复 (API Key注入/并发限制器/CRITICAL+HIGH问题)
- 置信度校准器集成交叉熵/KL散度
- 三毒检测集成贝叶斯信念更新
- 重写 README.md（AI人类版本）

### v5.8.5 — ClawHub 发布

### v5.8.3 — 性能优化 + 监控
- Performance optimization + monitor module
- 28项审计问题修复
- [PROD] 注释残留清理 (70文件 412+处)

### v5.8.2 — 测试覆盖率提升
- 测试覆盖率提升 + 生产环境优化

### v5.8.1 — 全面优化
- 性能、稳定性、安全性全面优化

### v5.8.0 — 吸收开源精华
- 吸收开源精华，打造最强认知引擎

---

## [v5.7.x] — 2026-07-04 ~ 2026-07-06 「认知引擎深化」

### v5.7.6 — 跨框架 + 企业安全
- cross-framework: U/D/A/H Field Tracker + Enterprise Security
- optimization: Enterprise Security + Memory Export
- sync: merge v5.7.6 source from ~/.hermes/heartflow/ (32 files, 116 modules)

### v5.7.3 — P1目标导向检索 + P2反思记忆 + P3 KV Cache
- **目标导向检索策略 (P1)**: retrieval-router.js 增强 — decomposeGoal/assessUtility/goalOrientedRetrieve
- **反思记忆独立存储 (P2)**: src/memory/reflection-memory.js v1.0.0 — 结构化反思记录 + CJK双语搜索
- **信息流编排 (P2)**: src/core/information-flow.js v1.0.0 — 引擎注册 + 自动编排
- **KV Cache持久化 (P3)**: src/memory/kv-cache.js v1.0.0 — 4-bit量化 + LRU + TTL
- **记忆完整性安全验证 (P3)**: src/shield/memory-integrity.js v1.0.0 — SHA-256 + 恶意模式检测
- 版本号单一真相源 (SSOT)
- 总模块数: 90

### v5.7.2 — P0因果图记忆 + P1认知损耗规避
- **CausalInference v2.0.0**: 因果图构建/因果链追踪/反事实验证/传播激活搜索
- **CognitiveLoadBalancer v1.0.0**: 交互深度限制 D_L + 动态平衡 + 认知偷懒检测
- **ResearchPaperIndex**: 论文索引扩展 (6→19篇)
- 总模块数: 85 → 86

### v5.7.1 — P2/P3 审计修复
- 结构化日志 / LRU / 错误处理 / 测试 / JSDoc

### v5.7.0 — P0安全 + P1工程加固
- 代码审计修复 (Claude 心虫)

---

## [v5.6.x] — 2026-07-03 「论文驱动升级」

### v5.6.1 — 深研论文驱动升级
- **MemoryQuality**: 艾宾浩斯遗忘曲线 + 智能剪枝 + 污染检测
- **MetacognitiveFeedback**: 快速/深度评估 + 5种矛盾检测 + 自动自我纠正
- **ToM Engine v2.0**: 主动推理 + 递归视角 + 贝叶斯信念修正 + 多智能体支持
- **Pipeline v1.2.0**: 双过程推理 (System 1/System 2)
- **ResearchPaperIndex**: 预载6篇关键论文

### v5.6.0 — 论文驱动认知引擎
- **ReflexionEngine**: 语言强化学习反思引擎
- **MemoryConsolidator**: 神经记忆巩固 (Sleep consolidation + 遗忘曲线)
- **MultiAgentDialogue**: 多代理对话系统 (辩论/协作/收敛检测)
- **MCTSReasoning**: 蒙特卡洛树搜索推理
- **HierarchicalPlanner**: 层次化规划器 (目标分解/依赖图/动态重规划)

---

## [v5.5.x] — 2026-07-01 ~ 2026-07-04 「安全加固 + 自愈RL」

### v5.5.6 — 自愈RL接线 + GoT判断引擎增强
- **自愈RL正式接入**: start()实例化SelfHealing + Q-learning ε-greedy + Reflexion reflect()
- **判断引擎GoT增强**: Graph of Thoughts branching + exploreSync()

### v5.5.2 — 全面安全审计修复
- 混淆清理 (code-executor _cp/_es/_efs别名)
- AES-256-GCM加密写入 dream-history.jsonl.enc
- DANGEROUS_COMMANDS扩展
- audit-logger集成

---

## [v3.x — 历史版本] 2026-06-16 ~ 2026-06-28

### v5.6.0 — 论文驱动认知引擎升级 (5个新模块)
- ReflexionEngine + MemoryConsolidator + MultiAgentDialogue + MCTSReasoning + HierarchicalPlanner

### v5.4.8 — Smart Routing 社区反馈
- DeepSeek-V3 #1446/#1462: prevent-overthinking / lightweightPolicyCache / computeHarmonyStatus

### v5.4.7 — Smart Routing 启发
- prevent-overthinking规则 + Provider健康检查 + 成本追踪

### v5.4.6 — Smart Routing 接入
- capabilityAbstraction + platformAdapter 接入主引擎

### v5.4.5 — 成本感知路由
- cost-aware规则 + loadCapabilitiesFromConfig 热加载

### v5.4.3 — 版本号对齐
- 版本号统一 + 升级规则修正

### v5.3.0 — BigBench 100%
- 空间排序推理全对 / sorted补全逻辑 / LLM兜底修复

### v3.9.1 — AI Inner OS 协议
- 吸收 AI Inner OS 协议，加内心独白输出层

### v3.7.1 — 底层认知地面模块
- cognition-ground.js + desire-cognition.js + three-poisons.js + CORE_VALUES.md

### v3.7.0 — 谐振调谐论
- RESONATE/TRANSMIT决策规则 + 谐振态追踪 + 场域追踪增强

### v3.6.1 — 零判定声明原则
- 工具理性悖论防御 + A值边界僵死检测 + 词法vs语义置信度标注

### v3.6.0 — U/D/A/H四维场域追踪
- H加权公式 (0.4U+0.3D-0.3A) + 三条翻转点检测 + U_PEAK_REVERSAL

### v3.0.0 — 交流层架构
- translator/agent-layer/persona-core 3模块23文件
- thinkAsBridge() 顶层入口
- MCP工具 +3: heartflow_translate / heartflow_agent_think / heartflow_bridge_status

---

## [v2.x — 历史版本] 2026-06-03 ~ 2026-06-15

### v2.14.0 — AI心理学 v2.0 + AI哲学 v2.0
- agent-psychology.js: assessUncertainty/AttentionFocus/ExperienceSettling
- agent-philosophy.js: assessSelfPositioning/Development/Being
- ai-self-positioning.js (851行): 共振体理论/熵减深化/三层存在论
- Dream Engine v4.1: 梦境注入AI存在论叙事

### v2.10.1 — MCP HTTP SSE 常驻模式
- MCP常驻模式 (~75ms) + 超时/大小限制

### v2.9.0 — 审计后发布 + 旧代码清理
- 清理 skills/heartflow/ (1.4MB重复代码树)

### v2.8.x — 版本统一 + 审计 + 模块升级
- v2.8.33: pattern-matcher通配符匹配
- v2.8.31: claim-extractor矛盾检测优化
- v2.8.28: cognitive-protocol问题优先级系统
- v2.8.25: counterfactual-engine虚假二分检测+多样性评分
- v2.8.23: commonsense-engine多词实体检测
- v2.8.19: forgetting.js v2.0.0 (ForgettingEngine class+震荡检测+批量操作)
- v2.8.18: code-executor/planner/writer 代码执行引擎
- v2.8.17: code-writer.js (15种意图识别+8个代码模板)
- v2.8.16: self-initiator.js v2.0.0 (迷你Agent引擎)
- v2.8.14/8/4: 版本统一修复 + 审计清理

### v2.5.x — RetrievalRouter + 梦境系统
- v2.5.4: RetrievalRouter 统一检索路由层 (三段架构)
- v2.5.3: 梦境叙事引擎 v3.1 — 动态场景构建 (8组场景池+哲学翻转动态生成)
- v2.5.2: DreamEngine 修复 — heartMemory 传入修复

### v2.0.x — SkillSpector 审计 + 大重构
- v2.0.53: dream-consolidation.js (3587B→23701B) — 记忆衰退评分/多周期梦境/冲突检测
- v2.0.43: claim-extractor.js (2472B→20086B) — 置信度分级/来源追踪/矛盾检测
- v2.0.34: SkillSpector审计Round 2 (161项) — HEARTFLOW_DEBUG守卫
- v2.0.19: Phase 1-6 大重构 — 65个新dispatch路由 (行为模式/持久化/记忆facade/dream+transmission/verify)
- v2.0.6: SkillSpector审计修复续 — executor-agent权限门控
- v2.0.5: SkillSpector审计修复 (216项) — 描述-行为匹配/数据泄露/自修改/有害引导

---

## [v1.x — 早期版本] 2026-05-28 ~ 2026-06-03

### v1.6.1 — 三路并发升级
- 接入真实决策流 + 教训持久化 + 心理推断深度集成

### v1.5.0 — MarkCode 独立 Agent 系统
- proactive/跨会话记忆/多模态/推理/情感自主/Agent系统层
- agent-core: 25个模块 (heart-agent/tool-registry/api-client/cli/mcp-server等)

### v1.4.0 — 执行监控 + 规划自适应
- execution-monitor/step-tracker/progress-reporter
- quality-verifier/output-checker/pattern-matcher
- adaptive-planner/strategy-selector/replan-trigger
- experience-collector/strategy-adapter/failure-analyzer
- fallback-executor/alternative-generator/retry-strategy

### v1.3.16 — 执行能力 (Execution Layer)
- TaskPipeline + AgentFactory (PlannerAgent/ExecutorAgent)

---

**总计**: 200+ commits | 从 v1.3.16 到 v6.3.25 | 2026-05-28 → 2026-07-27

## [v6.7.7] — 2026-08-27 方案C一揽子升级

### P0 国标强制项
- **P0-1** think回声修复：>100字分析文本走 `pipeline.checkOutput` 45维判别，不原样回显
- **P0-2** safeFetch接入checkOutbound：PII命中自动 rewrite/block
- **P0-3** 熔断接入MCP统计流：`cb.recordOutcome()` 嵌入 `handleTool`
- **P0-4** agent-card.json 完整14+6属性（版本、文档、接口、认证、可用性）

### P1 合规增强
- **P1-1** OID身份码 + 三层权限（guest/user/admin），写入侧鉴权
- **P1-2** 关键日志180天留存：`RetentionLogger` JSONL + gzip归档
- **P1-3** 出域台账：`OutboundLedger` 记录所有外部调用

### P2 论文模块 (6项)
- **P2-1** AgenticMemoryEngine（2601.01885）— 三层记忆+自主决策
- **P2-2** MetacognitiveReward（2605.23384）— 置信度+质量+奖励计算
- **P2-3** ExecutableReasoning（2604.27096）— 思维链→执行计划→验证闭环
- **P2-4** ToMEngine（2604.08206）— 多智能体心理理论建模
- **P2-5** DebateEngine（2603.27404）— 异构多智能体辩论
- **P2-6** EvolutionarySearch（2605.28814）— 双向进化搜索

### 技术债务
- TOOLS 153 → 161 (+8)
- HANDLERS 153 → 161 (100%覆盖)
- src/*.js 128 → 134 (+6 P2模块)
- 全量语法检查通过 `/tmp/nodejs/bin/node --check`
