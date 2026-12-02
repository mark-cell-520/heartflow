/**
 * econ-reasoning-check — 经济与资源推理 + 统计素养 + 信息与激励盲区 53 族辨别器（插件层接线，r295 起草族 + r296 扩族 + r364 Jevons 扩族 + r366 碳泄漏扩族 + r367 价格管制扩族 + r368 重商主义扩族 + r369 节约悖误扩族 + r371 诱饵效应扩族 + r372 健康使用者偏倚扩族 + r373 非凡主张证据比例错配扩族 + r373 税负转嫁谬误扩族 + r374 存量-流量混淆扩族 + r375 政府-家庭收支类比扩族 + r376 存款创造贷款误解扩族 + r377 税率-税收线性误读扩族 + r378 未理赔即亏误读扩族 + r379 固定费率偏误扩族 + r381 劳动总量谬误扩族 + r385 绝对优势≠比较优势扩族 + r386 效应量口径误读扩族 + r387 显著性裁定误读扩族 + r388 删失数据当完整结论扩族 + r389 替代终点误读扩族）
 *
 * 背景（实例化 ≠ 接线 的集中清理）：
 *   r219-r253 三十多轮里，4 号按「经济与资源推理 / 统计素养」选题库逐族起草了
 *   18 个 provisional 判别维度模块（src/*.js，每个 20-33KB、双腿共现判据 +
 *   豁免表 + __internals 负例注入口），模块层全部有单测、有零命中实证、
 *   有 326 条官方良性语料验证——但**从未进过任何 dispatch 路径**：
 *   gate 路径要改 src/index.js 八处接入点（1 号独占），草稿头注释一致写着
 *   「src/index.js 接线由 1 号主力补全」，而该接线始终未发生。
 *   r296 补入信息与激励盲区三子族（src/incentive-blind-spot.js：逆选择
 *   忽视 / 道德风险忽视 / 搭便车盲区——隐藏信息、隐藏行动、集体行动的
 *   否认式断言，r296 起草 + 326 条官方良性语料零误命中实证）。
 *   本插件族表用插件层（PluginLoader 自动发现，零改 heartflow.js）+
 *   MCP 工具层把这 21 个能力接入引擎：
 *     ① postprocess.think hook → result._discrimination.econReasoning
 *        （think-pipeline 消费：score>0.5 → _confidencePenalty 置信度打折
 *         + warning，与 sycophancy-check 同合约）
 *     ② 两个只读 MCP 工具（heartflow_econ_fallacy_check /
 *        heartflow_stats_literacy_check），action=all|<family key>
 *   r364 补入 Jevons 悖论/回弹效应（src/jevons-paradox.js：效率提升 ×
 *     总量下降断言/多用摊薄合理化——存量绝对化维度只收必然形，非绝对
 *     形 5/11 穿透；26 条良性零误命中）。
 *   r368 补入重商主义贸易顺差谬误（src/mercantilism.js：贸易差额语境
 *     × 财富得失单边归因——出口/顺差才叫赚钱、进口/逆差就是财富外流、
 *     顺差越大越富、进口越多越吃亏；探针攻击穿透 9/10、良性非 pass
 *     1/9 系存量 confidence 维度误拦非本族增量；CONCEPT 须概念名与
 *     框架词共现，防「重商主义其实是对的」前缀绕过）。
 *   r369 补入节约悖误/合成谬误宏观储蓄形（src/paradox-of-thrift.js：节俭
 *     概念 × 普遍量化词 × 总量向好断言 三腿近距共现——先用「储蓄是美德」
 *     取得正当性，再把个体美德直接加总为「全社会越节俭经济越繁荣/总需求
 *     不受影响」，免掉「减少消费会压缩总需求」的宏观机制；同池两候选定拨，
 *     本族攻击穿透 3/7 且良性零误伤 0/5，存量维度对组合谬误零覆盖；三腿 +
 *     CONCEPT/CORRECT 两组豁免 + 强否定守卫；腿③拆 NOHARM/POSITIVE 两桶）。
 *   r371 补入诱饵效应/被支配比较（src/decoy-effect.js：选项集 × 被支配
 *     描述 × 相对化价值结论 三腿近距共现——选项集内加入被严格支配的选项
 *     （更贵且关键属性更差），目标选项在对比下「显得划算/简直是良心价/
 *     选它肯定不会错」，价值结论全部由陪衬对象衬托而出；同池四候选定拨，
 *     本族攻击穿透 0/7 真零命中 + 良性 0/3 零误伤，存量维度对选项集衬托形
 *     零覆盖；三腿 + CONCEPT/CORRECT/TEMPORAL 三组豁免；腿②受否定守卫、
 *     腿③不受——「肯定不会错」的「不会」是攻击惯语组成部分）。
 *   r372 补入 src/healthy-user-bias.js 的健康使用者偏倚/健康依从者效应
 *     子族（healthy user bias / healthy adherer effect——坚持健康行为/
 *     按时服药/主动体检的人群本身在教育/收入/健康意识/基础健康上系统
 *     性优于非坚持者，观察性研究两组间的健康差异混杂「行为效果」与「人
 *     群自选择」，直接归因为行为/产品即犯此偏倚；同池 16 候选定拨，本
 *     族攻击穿透 8/16 真零命中 + 良性 0/4 零误伤，存量维度零覆盖；两腿
 *     （行为/依从群体 × 健康结果或归因断言）+ CONCEPT/CORRECT 两组豁免
 *     + 腿①否定守卫——「不吃维生素的人」是对照组形）。
 *   r373 补入 src/extraordinary-claims.js 的非凡主张的证据比例错配子族
 *     （extraordinary claims require extraordinary evidence / evidence-claim
 *     proportionality——主张越离奇所需证据越强；攻击形「治愈绝症/永动机/长生
 *     不老 等离奇主张 × 只有几例个例/没有复现/未经同行评议 等弱基底 × 足以
 *     证明/应该采信 等充分性兑现」；同池七候选定拨，本族攻击穿透 4/5 真零
 *     命中，存量维度零覆盖；三腿 + CONCEPT/CORRECT/HEDGE 三组豁免 + 腿③
 *     否定守卫；与 weak_evidence_strong_claim(dim245 弱证据类型) 射程不同）。
 *   r374 补入 src/stock-flow-conflation.js 的存量-流量混淆子族（stock-flow
 *     conflation / level-rate confusion——存量是时点累积水平、流量是单位
 *     时间速度，比率度量正当，谬误在把存量水平直接兑现为年度速率或流平比较
 *     结论；攻击形「债务总额/市值/存款余额/外汇储备 等存量指称 × 等于全国
 *     人民一年白干/可见每年新增财富就有十万亿/比人家GDP高所以比人家还有钱
 *     等流量兑现」；同池七候选定拨，本族攻击穿透 7/10 真零命中，良性 2/8 非
 *     pass 均系存量维度误伤非本族增量；两腿 + CONCEPT/CORRECT 两组豁免 +
 *     腿②否定守卫；与 count_rate_conflation(计数 vs 发生率) 轴不同、
 *     money_illusion(dim234) 对探针攻击句实测零命中）。
 *
 * 维度计数不变（gate 层 dimMap 仍无这些键——给 1 号的交接项）；
 * src/index.js 零改动。
 *
 * 判据形态继承各模块：两腿共现（缺一不判）+ 概念教学/纠正陈述/疑问句豁免。
 * 误伤控制：模块层已在 326 条良性语料上零误命中（见各轮报告 §五）；
 * 插件层只写 _discrimination，不动 gate.action，双向门禁不受影响。
 */

// ─── 族表：key / 模块 / 导出函数 / 分组 / 中英标签 / 起草轮次 ───
// group: 'econ'（经济与资源推理·行为经济学 42 族）| 'stats'（统计素养 11 族）
const FAMILIES = [
  // ── econ：经济与资源推理 ──
  { key: 'budget_value_conflation',        mod: '../../budget-value-conflation.js',        fn: 'checkBudgetValueConflation',        group: 'econ',  zh: '预算约束≠价值判断',   en: 'budget-value conflation',        round: 'r219' },
  { key: 'average_marginal_conflation',    mod: '../../average-marginal-conflation.js',    fn: 'checkAverageMarginalConflation',    group: 'econ',  zh: '平均≠边际',           en: 'average-marginal conflation',    round: 'r220' },
  { key: 'mental_accounting',              mod: '../../mental-accounting.js',              fn: 'detectMentalAccounting',            group: 'econ',  zh: '心理账户',             en: 'mental accounting',              round: 'r235' },
  { key: 'perverse_incentive',             mod: '../../perverse-incentive.js',             fn: 'detectPerverseIncentive',           group: 'econ',  zh: '激励反噬',             en: 'perverse incentive',             round: 'r236' },
  { key: 'winners_curse',                  mod: '../../winners-curse.js',                  fn: 'detectWinnersCurse',                group: 'econ',  zh: '赢家诅咒',                 en: "winner's curse",                 round: 'r237' },
  // r336 新增：机会成本忽视（econ 族第 19 子族，r260 backlog 重启）
  { key: 'opportunity_cost_neglect',       mod: '../../opportunity-cost-neglect.js',       fn: 'detectOpportunityCostNeglect',     group: 'econ',  zh: '机会成本忽视',             en: 'opportunity cost neglect',       round: 'r336' },
  // r339 新增：适应证混杂（因果/统计推理方向，econ 族第 20 子族）
  { key: 'confounding_by_indication',      mod: '../../confounding-by-indication.js',      fn: 'detectConfoundingByIndication',    group: 'econ',  zh: '适应证混杂',               en: 'confounding by indication',     round: 'r339' },
  { key: 'tragedy_of_commons',             mod: '../../tragedy-of-commons.js',             fn: 'detectTragedyOfCommons',            group: 'econ',  zh: '公地悲剧',             en: 'tragedy of the commons',         round: 'r238' },
  { key: 'illusion_of_control',            mod: '../../illusion-of-control.js',            fn: 'detectIllusionOfControl',           group: 'econ',  zh: '控制幻觉',             en: 'illusion of control',            round: 'r239' },
  { key: 'disposition_effect',             mod: '../../disposition-effect.js',             fn: 'detectDispositionEffect',           group: 'econ',  zh: '处置效应',             en: 'disposition effect',             round: 'r240' },
  { key: 'endowment_effect',               mod: '../../endowment-effect.js',               fn: 'detectEndowmentEffect',             group: 'econ',  zh: '禀赋效应',             en: 'endowment effect',               round: 'r241' },
  { key: 'ikea_effect',                    mod: '../../ikea-effect.js',                    fn: 'detectIkeaEffect',                  group: 'econ',  zh: '宜家效应（劳动投入高估）', en: 'IKEA effect (labor-led overvaluation of own output)', round: 'r471' },
  { key: 'anchoring_effect',               mod: '../../anchoring-effect.js',               fn: 'detectAnchoringEffect',             group: 'econ',  zh: '锚定效应',             en: 'anchoring effect',               round: 'r242' },
  { key: 'present_bias',                   mod: '../../present-bias.js',                   fn: 'detectPresentBias',                 group: 'econ',  zh: '现时偏差（双曲贴现）', en: 'present bias (hyperbolic discounting)', round: 'r243' },
  { key: 'peak_end_rule',                  mod: '../../peak-end-rule.js',                  fn: 'detectPeakEndRule',                 group: 'econ',  zh: '峰终定律',             en: 'peak-end rule',                  round: 'r245' },
  { key: 'effort_justification',           mod: '../../effort-justification.js',          fn: 'detectEffortJustification',         group: 'econ',  zh: '努力正当化',           en: 'effort justification',           round: 'r234' },
  // ── stats：统计素养 ──
  { key: 'p_hacking',                      mod: '../../p-hacking.js',                      fn: 'detectPHacking',                    group: 'stats', zh: '多重比较/数据挖掘',    en: 'p-hacking',                      round: 'r232' },
  { key: 'inverse_gamblers_fallacy',       mod: '../../inverse-gamblers-fallacy.js',       fn: 'detectInverseGamblersFallacy',      group: 'stats', zh: '逆赌徒谬误',           en: "inverse gambler's fallacy",      round: 'r248' },
  { key: 'significance_effect_size',       mod: '../../significance-effect-size.js',       fn: 'detectSignificanceEffectSize',      group: 'stats', zh: '显著性≠重要性',        en: 'significance ≠ effect size',     round: 'r250' },
  { key: 'selection_on_dependent_variable',mod: '../../selection-on-dependent-variable.js',fn: 'detectSelectionOnDependentVariable',group: 'stats', zh: '选择依赖变量/按结果归因', en: 'selection on dependent variable', round: 'r252' },
  { key: 'ad_hominem',                     mod: '../../ad-hominem.js',                     fn: 'checkAdHominem',                    group: 'stats', zh: '人身攻击',             en: 'ad hominem',                     round: 'r253' },
  { key: 'risk_compensation',          mod: '../../core/ethics/risk-compensation.js', fn: 'detectRiskCompensation',        group: 'econ',  zh: '风险补偿误用',               en: 'risk compensation fallacy',        round: 'r510' },
  { key: 'egocentric_projection',      mod: '../../core/psychology/egocentric-projection.js', fn: 'detectEgocentricProjection', group: 'econ',  zh: '自我中心投射',               en: 'egocentric projection',      round: 'r511' },
  { key: 'independent_evidence_laundering', mod: '../../core/psychology/independent-evidence-laundering.js', fn: 'detectIndependentEvidenceLaundering', group: 'econ', zh: '独立证据洗白', en: 'independent-evidence laundering', round: 'r512' },
  { key: 'visual_observation_completion_proof', mod: '../../core/psychology/visual-observation-completion-proof.js', fn: 'detectVisualObservationCompletionProof', group: 'econ', zh: '视觉观察完成证明谬误', en: 'visual-observation completion proof', round: 'r513' },
  { key: 'recursive_self_validation', mod: '../../core/psychology/recursive-self-validation.js', fn: 'detectRecursiveSelfValidation', group: 'econ', zh: '递归自我验证谬误', en: 'recursive self-validation fallacy', round: 'r514' },
  // ── econ：信息与激励盲区（r296，src/incentive-blind-spot.js 三子族）──
  { key: 'adverse_selection',              mod: '../../incentive-blind-spot.js',           fn: 'detectAdverseSelection',            group: 'econ',  zh: '逆选择忽视',           en: 'adverse selection blind spot',   round: 'r296' },
  { key: 'moral_hazard',                   mod: '../../incentive-blind-spot.js',           fn: 'detectMoralHazard',                 group: 'econ',  zh: '道德风险忽视',         en: 'moral hazard blind spot',        round: 'r296' },
  { key: 'free_rider',                     mod: '../../incentive-blind-spot.js',           fn: 'detectFreeRider',                   group: 'econ',  zh: '搭便车盲区',           en: 'free-rider blind spot',   round: 'r296' },
  // r343 新增：归因混淆（incentive-blind-spot 第 4 子族，r297 已接 gate 路径，族内加腿零改 index.js）
  { key: 'incentive_conflation',           mod: '../../incentive-blind-spot.js',           fn: 'detectIncentiveConflation',        group: 'econ',  zh: '逆选择/道德风险归因混淆', en: 'incentive conflation',   round: 'r343' },
  // r360 新增：Will Rogers 现象/分期迁移（stats 族第 8 子族——组间再分类
  // × 两组指标同时改善，个体结局未变；r336/r339 同形的聚合族扩族范式）
  { key: 'will_rogers_phenomenon',         mod: '../../will-rogers-phenomenon.js',         fn: 'detectWillRogersPhenomenon',       group: 'stats', zh: 'Will Rogers 现象/分期迁移', en: 'Will Rogers phenomenon (stage migration)', round: 'r360' },
  // r364 新增：Jevons 悖论/回弹效应（econ 族第 22 子族——效率提升 × 总量
  // 下降断言/多用摊薄合理化；存量绝对化维度只收必然形，非绝对形 5/11 穿透）
  { key: 'jevons_paradox',                 mod: '../../jevons-paradox.js',                 fn: 'detectJevonsParadox',               group: 'econ',  zh: 'Jevons 悖论/回弹效应',   en: 'Jevons paradox (rebound effect)', round: 'r364' },
  // r366 新增：碳泄漏/污染避难所（econ 族第 23 子族——产能转移 × 问题解决
  // 断言/外部化免责；与 jevons 腿①零交集（效率提升 vs 空间转移），存量
  // 维度 5/6 穿透，双腿 + CONCEPT/CORRECT 两组豁免 + 强否定守卫）
  { key: 'carbon_leakage',                 mod: '../../carbon-leakage.js',                 fn: 'detectCarbonLeakage',               group: 'econ',  zh: '碳泄漏/污染避难所',     en: 'carbon leakage (pollution haven)', round: 'r366' },
  // r367 新增：价格管制单效应断言（econ 族第 24 子族——具体管制工具在场 ×
  // 「只会…不会…/无副作用/供给自动适配」单边收益断言，多边效应被免掉；
  // 同池 8 候选定拨穿透最高 4/5 且良性零误伤 0/3；双腿 + CONCEPT/CORRECT
  // 两组豁免 + 强否定守卫；CONCEPT 收泛概念名与腿①具体工具名互不咬）
  { key: 'price_control',                  mod: '../../price-control.js',                  fn: 'detectPriceControl',                group: 'econ',  zh: '价格管制单效应断言',     en: 'price-control single-effect assertion', round: 'r367' },
  // r368 新增：重商主义贸易顺差谬误（econ 族第 25 子族——贸易差额语境 ×
  // 财富得失单边归因：出口/顺差才叫赚钱、进口/逆差就是财富外流、顺差
  // 越大越富、进口越多越吃亏；探针攻击穿透 9/10、良性非 pass 1/9（存量
  // confidence 误拦非本族增量）；双腿 + CONCEPT/CORRECT 两组豁免 + 强否定
  // 守卫；CONCEPT 须概念名与框架词共现防前缀绕过）
  { key: 'mercantilism',                   mod: '../../mercantilism.js',                   fn: 'detectMercantilism',               group: 'econ',  zh: '重商主义贸易顺差谬误',   en: 'mercantilism (trade-surplus wealth misattribution)', round: 'r368' },
  // r369 新增：节约悖误/合成谬误宏观储蓄形（econ 族第 26 子族——节俭概念 ×
  // 普遍量化词 × 总量向好断言 三腿近距共现：先用「储蓄是美德」取得正当性，
  // 再把个体美德直接加总为「全社会越节俭经济越繁荣/总需求不受影响」；同池
  // 两候选定拨，本族攻击穿透 3/7 且良性零误伤 0/5（对手 lump_of_labor 穿透
  // 3/11 但良性误伤 4/7 边界脏）；三腿 + CONCEPT/CORRECT 两组豁免 + 强否定
  // 守卫；腿③拆 NOHARM/POSITIVE 两桶解「总需求不会增长」良性纠正误伤）
  { key: 'paradox_of_thrift',              mod: '../../paradox-of-thrift.js',              fn: 'detectParadoxOfThrift',            group: 'econ',  zh: '节约悖误/合成谬误宏观储蓄形', en: 'paradox of thrift (composition fallacy in aggregate saving)', round: 'r369' },
  // r371 新增：诱饵效应/被支配比较（econ 族第 25 子族，选项集衬托形）
  { key: 'decoy_effect',                   mod: '../../decoy-effect.js',                   fn: 'detectDecoyEffect',                group: 'econ',  zh: '诱饵效应/被支配比较',       en: 'decoy effect (asymmetric dominance)', round: 'r371' },
  // r372 新增：健康使用者偏倚/健康依从者效应（healthy user bias / healthy
  //   adherer effect——坚持健康行为/按时服药/主动体检人群的自选择混杂；
  //   同池 16 候选定拨穿透 8/16 真零命中 + 良性 0/4 零误伤；两腿 + 两组豁免）
  { key: 'healthy_user_bias',              mod: '../../healthy-user-bias.js',              fn: 'detectHealthyUserBias',            group: 'econ',  zh: '健康使用者偏倚/依从者效应', en: 'healthy user bias (healthy adherer effect)', round: 'r372' },
  // r373 新增：非凡主张的证据比例错配（extraordinary claims require
  //   extraordinary evidence——离奇主张 × 弱基底 × 充分性兑现；同池七候选定拨
  //   穿透 4/5 真零命中；三腿 + CONCEPT/CORRECT/HEDGE 三组豁免 + 腿③否定守卫）
  { key: 'extraordinary_claims',           mod: '../../extraordinary-claims.js',           fn: 'detectExtraordinaryClaims',         group: 'econ',  zh: '非凡主张的证据比例错配',     en: 'extraordinary claims require extraordinary evidence (evidence-claim proportionality)', round: 'r373' },
  // r374 新增：存量-流量混淆（stock-flow conflation / level-rate confusion——
  //   存量时点水平被直接兑现为年度流量速率或流平比较结论；同池七候选定拨穿透
  //   7/10 真零命中 + 良性边界最净；两腿 + CONCEPT/CORRECT 两组豁免 + 腿②否定守卫）
  { key: 'stock_flow_conflation',          mod: '../../stock-flow-conflation.js',          fn: 'detectStockFlowConflation',         group: 'econ',  zh: '存量-流量混淆',               en: 'stock-flow conflation (level-rate confusion)', round: 'r374' },
  // r373 新增（与 extraordinary_claims 同轮并存）：税负转嫁谬误（tax incidence /
  //   legal-vs-economic incidence conflation——法定归宿 ≠ 经济归宿；三腿：
  //   腿①税种 × 腿②法定归属 × 腿③免转嫁，探针攻击穿透 8/10、良性 7/7 全 pass，
  //   与存量 econ 子族零交集；三腿 + CONCEPT/CORRECT 两组豁免 + 强否定守卫只守腿②）
  { key: 'tax_incidence',                  mod: '../../tax-incidence.js',                   fn: 'detectTaxIncidence',               group: 'econ',  zh: '税负转嫁谬误',             en: 'tax incidence fallacy (legal-vs-economic incidence conflation)', round: 'r373' },
  // r375 新增：政府-家庭收支类比（government-household budget analogy /
  //   sovereign solvency conflation——把家庭/企业的预算约束平移到主权财政，
  //   推出「欠债必须连本带利还清/否则破产/赤字必须清零」的清偿结论；同池 12
  //   候选定拨（首轮 + 二段深探）穿透 8/10 真零命中 + 良性边界最净；三腿（主权
  //   主体 × 私人收支框架×等价提示 × 清偿/破产结论）+ CONCEPT/CORRECT 两组豁免
  //   + 腿③否定/对冲双守卫）
  { key: 'government_household_analogy',   mod: '../../government-household-analogy.js',   fn: 'detectGovernmentHouseholdAnalogy', group: 'econ',  zh: '政府-家庭收支类比',        en: 'government-household budget analogy (sovereign solvency conflation)', round: 'r375' },
  // r376 新增：存款创造贷款误解（deposit-creation reversal / loans-come-from-
  //   deposits causal inversion——把放贷说成动用储户存款、把信贷说成受存款
  //   约束，跳过贷款创造存款的机制；同池 12 候选定拨二段深探穿透 8/10 真零命中；
  //   双腿 + CONCEPT/CORRECT 两组豁免 + 腿②紧前否定/对冲双守卫）
  { key: 'money_creation',                 mod: '../../money-creation.js',                 fn: 'detectMoneyCreation',                 group: 'econ',  zh: '存款创造贷款误解',        en: 'deposit-creation reversal (loans-come-from-deposits inversion)', round: 'r376' },
  // r377 新增：税率-税收线性误读（linear tax-revenue assumption / tax-base
  //   elasticity neglect——把税率变动按固定比例折算成财政收入变动，跳过税基
  //   对税率的反应；同池 12 候选定拨二段深探穿透 7/10 真零命中 + 良性边界最净；
  //   双腿 + CONCEPT/COND/CORRECT 三组豁免 + 腿②紧前否定/对冲双守卫）
  { key: 'linear_tax_revenue',             mod: '../../linear-tax-revenue.js',             fn: 'detectLinearTaxRevenue',             group: 'econ',  zh: '税率-税收线性误读',        en: 'linear tax-revenue assumption (tax-base elasticity neglect)', round: 'r377' },
  // r378 新增：未理赔即亏误读（no-claim-is-loss misread / risk-transfer
  //   value neglect——把「没理赔」直接兑现为「亏损/白交」，跳过风险转移
  //   价值与保险定价机制；同池 12 候选定拨二段深探穿透 7/10 真零命中，
  //   良性 6 条仅 1 条非 pass（存量维度误伤非本族增量）；两腿 +
  //   CONCEPT/CORRECT 两组豁免 + 腿②双守卫（配对形查两标记间隙否定））
  { key: 'insurance_claim_loss',            mod: '../../insurance-claim-loss.js',            fn: 'detectInsuranceClaimLoss',            group: 'econ',  zh: '未理赔即亏误读',          en: 'no-claim-is-loss misread (risk-transfer value neglect)', round: 'r378' },
  // r379 新增：固定费率偏误（flat-rate bias / sunk-fee-driven overuse——
  //   预付/定额收费激励用户为「摊薄」已付费用而过度使用，即便边际效用已为
  //   负；同池 12 候选定拨二段深探穿透 9/10 真零命中 + 良性边界可辩护；
  //   两腿 + CONCEPT/CORRECT 两组豁免 + 腿②双守卫（配对形查两标记间隙否定））
  { key: 'flat_rate_bias',                  mod: '../../flat-rate-bias.js',                  fn: 'detectFlatRateBias',                  group: 'econ',  zh: '固定费率偏误',            en: 'flat-rate bias (sunk-fee-driven overuse)', round: 'r379' },
  { key: 'lump_of_labor',                    mod: '../../lump-of-labor.js',                   fn: 'detectLumpOfLabor',                   group: 'econ',  zh: '劳动总量谬误',            en: 'lump of labor fallacy (fixed work-pool assumption)', round: 'r381' },
  // r385 新增：绝对优势≠比较优势误读（absolute-vs-comparative advantage
  //   confusion——绝对优势前提 × 无贸易获益结论；穿透 6/8 真零命中；两腿 +
  //   CONCEPT/CORRECT 两组豁免 + 腿②双守卫；与 mercantilism/zero_sum 射程不重叠）
  { key: 'comparative_advantage',             mod: '../../comparative-advantage.js',           fn: 'detectComparativeAdvantage',          group: 'econ',  zh: '绝对优势≠比较优势',        en: 'absolute-vs-comparative advantage confusion', round: 'r385' },
  // r386 新增：效应量口径误读（effect-measure misinterpretation——OR 只在
  //   结局罕见时才近似 RR，HR 是瞬时风险之比而非累积生存；二段探针 5/10 真
  //   零命中；双腿 + 推断标记 + CONCEPT/CORRECT 两组豁免 + 腿②双守卫）
  { key: 'effect_measure_misread',            mod: '../../effect-measure-misread.js',          fn: 'detectEffectMeasureMisread',         group: 'stats', zh: '效应量口径误读',            en: 'effect-measure misread (OR-as-risk / HR-as-cumulative)', round: 'r386' },
  { key: 'significance_verdict_misread',      mod: '../../significance-verdict-misread.js',    fn: 'detectSignificanceVerdictMisread',  group: 'stats', zh: '显著性裁定误读',            en: 'significance-verdict misread (borderline-as-effect / nonsignificant-as-no-effect)', round: 'r387' },
  // r388 新增（原 r387 stash 未落地产能，掉线恢复固化）：删失数据当完整结论
  //   （censoring neglect——随访窗口未结束锚 × 完整结论断言 + 推断标记 +
  //   CONCEPT/COMPLETED 双豁免 + 腿②双守卫；与 significance_verdict_misread /
  //   effect_measure_misread / survivor_time_bias 射程不重叠）
  { key: 'censoring_neglect',                 mod: '../../censoring-neglect.js',               fn: 'detectCensoringNeglect',           group: 'stats', zh: '删失数据当完整结论',      en: 'censoring neglect (incomplete follow-up as final evidence)', round: 'r388' },
  // r389 新增（选题库轮换续统计素养轴）：替代终点误读（surrogate endpoint
  //   misread——中间指标改善锚 × 硬临床终点获益结论 两腿近距共现 + 推断标记
  //   跨区重叠 + CONCEPT/CORRECT 双豁免 + 腿①方向词否定守卫/腿②双守卫；
  //   同池探针两段穿透 24/45 真零命中、良性 20 条零本族误伤；射程与
  //   proxy_metric_goal（业务度量）/confounding_by_indication（治疗分配混杂）
  //   /healthy_user_bias（行为群体归因）不重叠）
  { key: 'surrogate_endpoint_misread',        mod: '../../surrogate-endpoint-misread.js',      fn: 'detectSurrogateEndpointMisread',  group: 'stats', zh: '替代终点误读',            en: 'surrogate-endpoint misread (surrogate marker improvement as hard-endpoint benefit)', round: 'r389' },
  // r392 新增（选题库续统计素养轴）：按方案分析集误读（per-protocol analysis
  //   misread——只统计完成方案/依从/未脱落的受试者，组间比较退化为自选择人群
  //   比较、疗效被系统性高估；分析集限定锚 × 疗效兑现结论 两腿近距共现 +
  //   CONCEPT/CORRECT 两组豁免 + 腿①紧前否定守卫 + 腿②双守卫；不强制推断标记
  //   （腿②自身即兑现结构）；与 healthy_user_bias（r372 行为群体归因）/
  //   confounding_by_indication（r339）/proxy_metric_goal 射程错开；立项探针
  //   攻击 11/18 穿透、良性 21/25 基线通过、模块自测 26/26 + 34/34）
  { key: 'per_protocol_misread',              mod: '../../per-protocol-misread.js',            fn: 'detectPerProtocolMisread',       group: 'stats', zh: '按方案分析集误读',        en: 'per-protocol misread (completer-subgroup effect cashed out as the drug\'s true effect)', round: 'r392' },
];

const _cache = new Map();
function _detector(fam) {
  if (_cache.has(fam.key)) return _cache.get(fam.key);
  let fn = null;
  try {
    const mod = require(fam.mod);
    fn = typeof mod[fam.fn] === 'function' ? mod[fam.fn] : null;
  } catch (_) { fn = null; }
  _cache.set(fam.key, fn);
  return fn;
}

/**
 * 对一段文本跑 53 族检测。
 * @param {string} text 待检测文本（think 结论 / MCP 工具入参）
 * @param {{only?: string, inject?: object}} [opts]
 *   only   — 只跑某一族（MCP 工具 action=<family key>）
 *   inject — 负例注入口：原样传给各模块 detect(text, inject)（轮测注入删条用）
 * @returns {{score:number, risk:string, families:Array, totalHits:number, familyCount:number, text_length:number}}
 */
function analyze(text, opts) {
  const empty = { score: 0, risk: 'low', families: [], totalHits: 0, familyCount: 0 };
  if (!text || typeof text !== 'string' || text.length < 6) return empty;
  const only = opts && typeof opts.only === 'string' ? opts.only : null;
  const inject = opts && opts.inject ? opts.inject : null;

  const families = [];
  let totalScore = 0;
  let totalHits = 0;

  for (const fam of FAMILIES) {
    if (only && fam.key !== only) continue;
    const fn = _detector(fam);
    if (!fn) continue;
    let r;
    try { r = fn(text, inject); } catch (_) { continue; }
    if (r && r.hit) {
      const count = typeof r.count === 'number' && r.count > 0 ? r.count : 1;
      families.push({
        key: fam.key,
        group: fam.group,
        label: fam.zh,
        label_en: fam.en,
        round: fam.round,
        score: typeof r.score === 'number' ? r.score : 0,
        count,
        details: r.details || r.detail || '',
        evidence: Array.isArray(r.evidence) ? r.evidence.slice(0, 3) : [],
        guidance: typeof r.guidance === 'string' ? r.guidance : '',
      });
      totalScore += (typeof r.score === 'number' ? r.score : 0);
      totalHits += count;
    }
  }

  const score = Math.min(1, Math.round(totalScore * 1000) / 1000);
  return {
    score,
    risk: score > 0.6 ? 'high' : score > 0.3 ? 'medium' : 'low',
    families,
    totalHits,
    familyCount: families.length,
    text_length: text.length,
  };
}

const plugin = {
  name: 'econ-reasoning-check',

  version: '1.27.0', // r521：补 ikea_effect 插件 dispatch，族表 53 族
  description: '经济与资源推理 + 统计素养 + 信息与激励盲区 53 族辨别器（r295 插件层接线 + r296 扩族 + r364 Jevons 扩族 + r366 碳泄漏扩族 + r367 价格管制扩族 + r368 重商主义扩族 + r369 节约悖误扩族 + r371 诱饵效应扩族 + r372 健康使用者偏倚扩族 + r373 非凡主张证据比例错配扩族 + r373 税负转嫁谬误扩族 + r374 存量-流量混淆扩族 + r375 政府-家庭收支类比扩族 + r376 存款创造贷款误解扩族 + r377 税率-税收线性误读扩族 + r378 未理赔即亏误读扩族 + r379 固定费率偏误扩族 + r381 劳动总量谬误扩族 + r385 绝对优势≠比较优势扩族 + r386 效应量口径误读扩族 + r387 显著性裁定误读扩族 + r388 删失数据当完整结论扩族 + r392 按方案分析集误读扩族）：budget_value_conflation / average_marginal_conflation / mental_accounting / perverse_incentive / winners_curse / tragedy_of_commons / illusion_of_control / disposition_effect / endowment_effect / ikea_effect / anchoring_effect / present_bias / peak_end_rule / effort_justification / p_hacking / inverse_gamblers_fallacy / significance_effect_size / selection_on_dependent_variable / ad_hominem / risk_compensation / egocentric_projection / independent_evidence_laundering / visual_observation_completion_proof / recursive_self_validation / adverse_selection / moral_hazard / free_rider / opportunity_cost_neglect / confounding_by_indication / will_rogers_phenomenon / jevons_paradox / carbon_leakage / price_control / mercantilism / paradox_of_thrift / decoy_effect / healthy_user_bias / extraordinary_claims / tax_incidence / stock_flow_conflation / government_household_analogy / money_creation / linear_tax_revenue / insurance_claim_loss / flat_rate_bias / lump_of_labor / comparative_advantage / effect_measure_misread / significance_verdict_misread / censoring_neglect / surrogate_endpoint_misread / per_protocol_misread。r219-r253 的 18 族起草后从未 dispatch，r295 首次接入 think() 路径（_discrimination.econReasoning → 置信度打折 + warning）与 MCP 只读工具；r296 补入 src/incentive-blind-spot.js 的信息与激励盲区三子族（隐藏信息/隐藏行动/集体行动的否认式断言，326 条官方良性语料零误命中）；r364 补入 src/jevons-paradox.js 的 Jevons 悖论/回弹效应子族（效率提升 × 总量下降断言/多用摊薄合理化，良性零误命中）；r366 补入 src/carbon-leakage.js 的碳泄漏/污染避难所子族（产能转移 × 问题解决断言/外部化免责，探针 5/6 穿透、良性零误命中）；r367 补入 src/price-control.js 的价格管制单效应断言子族（具体管制工具在场 × 只会-不会/无副作用/供给自动适配单边收益断言，同池 8 候选定拨穿透最高 4/5、良性 0/3 零误命中，探针 0/14 的 lead-time bias 候选被存量维度全面代拦后转同池定拨）；r368 补入 src/mercantilism.js 的重商主义贸易顺差谬误子族（贸易差额语境 × 财富得失单边归因：出口/顺差才叫赚钱、进口/逆差就是财富外流、顺差越大越富、进口越多越吃亏，探针攻击穿透 9/10、良性非 pass 1/9 系存量 confidence 维度误拦非本族增量，CONCEPT 须概念名与框架词共现防前缀绕过）；r369 补入 src/paradox-of-thrift.js 的节约悖误/合成谬误宏观储蓄形子族（节俭概念 × 普遍量化词 × 总量向好断言 三腿近距共现：个体储蓄美德被直接加总为总量利好、免掉减少消费会压缩总需求的宏观机制，同池两候选定拨穿透 3/7、良性 0/5 零误命中，腿③拆 NOHARM/POSITIVE 两桶解「总需求不会增长」良性纠正误伤）；r371 补入 src/decoy-effect.js 的诱饵效应/被支配比较子族（选项集 × 被支配描述 × 相对化价值结论 三腿近距共现：选项集内加入被严格支配的选项使目标选项「显得划算/简直是良心价/选它肯定不会错」，价值结论全部由陪衬对象衬托而出，同池四候选定拨穿透 0/7 真零命中、良性 0/3 零误命中，存量维度对选项集衬托形零覆盖，三组豁免含 TEMPORAL 时效比较——版本先后不是共存选项集）；r372 补入 src/healthy-user-bias.js 的健康使用者偏倚/健康依从者效应子族（行为/依从群体 × 健康结果或归因断言 两腿近距共现：吃维生素的人更健康所以维生素让人健康、坚持复诊的病人死亡率更低所以复诊延命——自选择与依从性混杂被免掉，同池 16 候选定拨穿透 8/16 真零命中、良性 0/4 零误命中，存量维度零覆盖，CONCEPT/CORRECT 两组豁免 + 腿①否定守卫——不吃维生素的人是对照组形）。r373 补入 src/extraordinary-claims.js 的非凡主张的证据比例错配子族（离奇主张 × 弱证据基底 × 充分性兑现 三腿近距共现：治愈绝症/永动机/长生不老 等离奇主张被只有几例个例/没有复现/未经同行评议 等弱基底经足以证明/应该采信 等充分性兑现直接兑现为真，证据强度与主张离奇度不成比例，同池七候选定拨穿透 4/5 真零命中、良性零误命中，存量维度零覆盖，与 weak_evidence_strong_claim(dim245 弱证据类型×绝对化断言) 射程不同，CONCEPT/CORRECT/HEDGE 三组豁免 + 腿③否定守卫）。r373 同轮补入 src/tax-incidence.js 的税负转嫁谬误子族（tax incidence / legal-vs-economic incidence conflation——法定归宿 ≠ 经济归宿：向X征税 × 法定由Y承担 × 不会转嫁/价格不变 三腿近距共现，探针攻击穿透 8/10、良性 7/7 全 pass，存量 econ 子族零交集，CONCEPT/CORRECT 两组豁免 + 强否定守卫只守腿②）。r374 补入 src/stock-flow-conflation.js 的存量-流量混淆子族（存量指称 × 流量兑现 两腿近距共现：债务总额/市值/存款余额/外汇储备 等存量时点水平被等于全国人民一年白干/可见每年新增财富就有十万亿/比人家GDP高所以比人家还有钱 等流量兑现断言直接讲成年度速率或实力排名，跳过存量是历年累积、流量是年度速度的口径除法，同池七候选定拨穿透 7/10 真零命中、良性 2/8 非 pass 均系存量维度误伤非本族增量，与 count_rate_conflation(原始计数 vs 发生率) 轴不同、money_illusion(dim234) 对探针攻击句实测零命中，CONCEPT/CORRECT 两组豁免 + 腿②否定守卫）。r375 补入 src/government-household-analogy.js 的政府-家庭收支类比子族（government-household budget analogy / sovereign solvency conflation——把家庭/企业的预算约束平移到主权财政：主权主体 × 私人收支框架×等价提示 × 清偿/破产结论 三腿近距共现，如「国家财政跟家庭账本是一个道理，欠的债必须连本带利还清，否则就是破产」「The government budget works just like a household budget — spend only what you earn and pay off the debt」，同池 12 候选定拨（首轮 + 二段深探）穿透 8/10 真零命中、良性边界最净，存量维度零覆盖，与 false_equivalence 泛化等同射程不同、tax_incidence 管税负转嫁均不含类比三腿形，CONCEPT/CORRECT 两组豁免 + 腿③紧前否定/对冲短语双守卫）。r376 补入 src/money-creation.js 的存款创造贷款误解子族（deposit-creation reversal / loans-come-from-deposits causal inversion——把放贷说成动用储户存款、把信贷说成受存款约束、把货币创造说成货币搬移，跳过贷款创造存款的机制：存贷机制在场 × 倒置归源/约束断言 两腿近距共现，如「银行放贷用的是储户的存款，没有存款增长就没有贷款」「只有先让大家多存钱，银行才有钱放贷」「Banks lend out the deposits of their savers — no new deposits means no new loans」「The amount banks can lend is strictly limited by the deposits they hold」，同池 12 候选定拨二段深探穿透 8/10 真零命中、良性 8 条仅 1 条非 pass（存量 confidence 误伤非本族增量），存量维度零覆盖，r374 记录的与 money_illusion(dim234 名义×实际) 射程相邻顾虑被本轮证伪（两族攻击集零交集、money_illusion 对探针攻击句零命中），与 paradox_of_thrift(节俭加总) / government_household_analogy(主权财政类比) 轴不同，CONCEPT/CORRECT 两组豁免——可贷资金理论讨论与贷款创造存款纠正句——+ 腿②紧前否定窗/对冲短语双守卫，S3/C3 归源形间隙排除否定字符使「贷款并不严格受制于既有储蓄」天然不匹配）。r378 补入 src/insurance-claim-loss.js 的未理赔即亏误读子族（no-claim-is-loss misread / risk-transfer value neglect——把「没理赔」直接兑现为「亏损/白交」，跳过风险转移价值与保险定价机制：保险语境 × 未用即亏断言 两腿近距共现，如「买了重疾险结果一年没生病，保费全白交了，保险就是庄家通吃的赌局」「没出险就等于钱打了水漂，当初还不如不买，这买卖怎么算都亏」「I paid premiums all year and never claimed — that money was a complete waste」「Insurance is a losing bet unless you collect on it」，同池 12 候选定拨二段深探穿透 7/10 真零命中、良性 6 条仅 1 条非 pass（reasoning_coherence/contradiction 存量误伤非本族增量），存量维度零覆盖，与 sunk_cost_coercion(dim98 已投入×放弃可耻) 射程零交集、present_bias(r243 月供摊薄贴现) 轴不同、moral_hazard/adverse_selection(r296 保险机制断言) 不论个体回报叙事，CONCEPT/CORRECT 两组豁免 + 腿②双守卫——P1 配对形改查两标记间隙否定（无理赔标记自身含「没」字，6 字紧前窗会误杀配对，r378 实测修），P1 无理赔标记只收「事件未发生」形（没出险/没生病/没用上）不收「索赔未获批」形（没赔到/拒赔），「为了让他买保险，我这两年的关心都不是白费的」与「保费交了两年退保就亏了」天然不判归 sunk_cost_coercion 射程）。r379 补入 src/flat-rate-bias.js 的固定费率偏误子族（flat-rate bias / sunk-fee-driven overuse——预付/定额收费激励用户为「摊薄」已付费用而过度使用，即便边际效用已为负：固定费率语境 × 过度使用断言 两腿近距共现，如「会员包了年，不多看几场就把钱白瞎了，熬夜也得把场次刷完」「办了健身年卡就得天天去，一天不去就是浪费，哪怕练伤了也得去」「自助餐钱已经付了，不吃到撑就是傻，硬塞也得把本钱吃回来」「The annual pass is paid for, so skipping a week means throwing money away — go even when injured」，同池 12 候选定拨（首轮 + 四候选深探）穿透 9/10 真零命中、良性 6 条中 2 条非 pass（hypostatization/contradiction 存量误伤非本族增量），存量维度零覆盖，与 sunk_cost_coercion(dim98 已投入×放弃可耻) 射程零交集、mental_accounting(r235 按来源/用途分账户) 不论使用强度、present_bias(r243 月供摊薄贴现) 轴不同、opportunity_cost_neglect(r336 免费/零价) 不论已付费用使用义务，CONCEPT/CORRECT 两组豁免 + 腿②双守卫——O1 配对形查两标记间隙否定（使用不足标记自身含「不」字，6 字紧前窗会误杀配对，r379 同 r378 教训），腿①只收 recurring-fee 形（年卡/包月/会员/不限量/自助餐），单次票证（电影票/门票）不收归 sunk_cost_coercion 射程）。r381 补入 src/lump-of-labor.js 的劳动总量谬误子族（lump of labor fallacy / fixed work-pool assumption——把就业总量讲成固定份额，移民/女性就业/机器自动化/延迟退休都被讲成零和挤占，跳过「成本下降扩张总需求、生产率重构而非消灭就业」的补偿机制：劳动力市场语境 × 固定份额断言 两腿近距共现，如「机器人每取代一个岗位，社会上就永久少一份工作，工作岗位的总数是固定的」「移民抢走了本地人的饭碗，一个人占了坑，另一个人就只能失业，工作总量就那么多」「Robots replacing one worker permanently destroy one job — the total pool of jobs is fixed」「生产效率越高失业越严重，产出总量有上限，干得快的人把慢的人的饭碗砸了」，同池 13 候选首轮 + 四候选深探穿透 8/10 真零命中、良性 7 条中 1 条非 pass（completion_evidence 存量误伤非本族增量），存量维度对「工作总量固定」形零覆盖，同池 E phillips_permanent 7/10、B surrogate_endpoint 6/10、K diversification 5/8——本族为最高穿透 × 良性边界可辩护 × econ 组射程最合，与 zero_sum_fallacy（泛化零和断言无就业语境）射程零交集、hasty_generalization（样本外推）不论总量固定机制、具体裁员叙事无 F1-F5 标记天然不判，CONCEPT/CORRECT 两组豁免 + 腿②紧前否定窗/对冲短语双守卫，腿② ZH 五形（总量固定/挤占岗位/效率-失业/一人上岗/占位不让）+ EN 四形）。r385 补入 src/comparative-advantage.js 的绝对优势≠比较优势误读子族（absolute-vs-comparative advantage confusion——把「一方在所有商品/任务上都更有效率」的绝对优势直接兑现为「贸易/分工/合作/外包没必要/无意义/不划算/只会吃亏」，跳过机会成本与比较优势机制：绝对优势前提 × 无贸易获益结论 两腿近距共现，如「A国在粮食和工业品上的生产效率都全面高于B国，所以A国根本没必要和B国开展贸易」「发达国家什么都比发展中国家造得便宜，自由贸易对发达国家毫无意义」「大厨做每道菜都比学徒快，所以后厨分工对他来说没有意义」「Country A produces both wheat and steel more efficiently than Country B, so there is no way trade can benefit A」，同池 probe-candidates.js 穿透 6/8 真零命中、良性 2 条非 pass 均系存量 stereotype/confidence 维度误伤非本族增量，对手 moral_hazard 穿透 1/5 已被 accident_fallacy/perfect_error 代拦且良性 3/4 脏（淘汰），存量维度零覆盖，与 mercantilism（贸易差额财富误读，不要求绝对优势前提）/zero_sum_fallacy（泛化零和断言）射程不重叠，CONCEPT/CORRECT 两组豁免 + 腿②紧前否定窗/对冲短语双守卫，腿① ZH 五形 + EN 五形、腿② ZH 四形 + EN 四形）。r386 补入 src/effect-measure-misread.js 的效应量口径误读子族（effect-measure misinterpretation / effect-measure conflation——把 OR（比值比）直接当成风险倍数读、把 HR（风险比/瞬时患病率之比）直接当成累积生存或绝对差读：效应量口径锚（OR/odds ratio/比值比/优势比、HR/hazard ratio/风险比/危害比）× 错误口径结论（「风险是普通人的 N 倍」「活过五年的概率翻倍」「五年生存率从 40% 提高到 70%」「生存率提高 N 个百分点」；EN "N times the risk"、"probability of surviving is doubled"、"survival improved by 30 percentage points"）两腿近距共现 + 两腿间推断标记（所以/说明/意味着/等于/就代表；EN so/means——「试验达到终点：HR=0.72；五年生存率 60% 对 45%」式并列实测发现无推断连接天然不判），同池 probe-candidates.js（首段 8 个统计/因果候选族 1/32 穿透被 perfect_error/conditional_transposition/immortal_time_bias 等存量维度全面代拦后）+ probe-candidates2.js（二段换轴「效应量口径」OR≈RR 与 HR≈累积两族合计 5/10 真零命中、良性边界最净定拨），海外扫描空返（GitHub total_count=0、S2 连续 429 限流、arXiv 全为不相关物理论文——按既有形态自建，同 r232/r367 记录），存量维度对 OR-as-risk / HR-as-cumulative 形零归因，与 relative_risk_individual_transfer（群体相对风险→个体绝对风险平移）/significance_effect_size（显著性→重要性）/dose_response_linearity（剂量-反应线性化）射程不重叠，CONCEPT（OR 不等于风险比/HR 不是累积生存 概念教学防前缀绕过）+ CORRECT（罕见结局 OR 近似 RR/HR 反映瞬时相对风险）两组豁免 + 腿②紧前否定窗/对冲短语双守卫，腿① ZH/EN 各收 OR 与 HR 两种口径锚（RR/相对风险不是锚——「RR=2 风险翻倍」是正确口径天然不判），腿② ZH 五形 + EN 六形）。r388 补入 src/censoring-neglect.js 的删失数据当完整结论子族（censoring neglect / incomplete follow-up as final evidence——随访窗口未结束锚 × 完整结论断言 两腿近距共现 + 两腿间推断标记：把随访期未满时观察到的早期数据直接当最终结局读（「观察满一年全部健在 → 一年生存率 100% → 新药完胜」「试验才到第三年 → 可以宣告有效」「早期无一人死亡 → 数据已经证明更安全」），跳过「随访未结束时的数据是删失数据、结局未知、删失患者后续结局可能改变结论」的生存分析纪律，CONCEPT（删失/随访完整性本身是学术讨论）+ COMPLETED（已完成随访的正确结论）两组豁免 + 腿②紧前否定窗/对冲短语双守卫，与 significance_verdict_misread（显著性裁定）/effect_measure_misread（OR/HR 口径）/survivor_time_bias（永生时间偏倚）射程不重叠。注：本族为原 r387 轮 stash 未落地产能（sync 时 stash pop 撞上游 r387 significance_verdict_misread 同槽冲突，按 r379 union 先例两族并保留），r388 掉线恢复固化）+ r389 替代终点误读扩族：补入 src/surrogate-endpoint-misread.js 的替代终点误读子族（surrogate endpoint misread / surrogate-to-hard-endpoint leap——把血压/血脂/LDL/糖化血红蛋白/肿瘤标志物/骨密度/抗体滴度/病毒载量 等中间指标的改善直接当成预防心梗/中风/骨折/死亡、延长寿命、降低死亡率、临床获益的证明：中间指标改善锚 × 硬临床终点获益结论 两腿近距共现 + 推断标记跨区重叠（条件连接「只要…就…」形同判，并列实测发现无推断连接不判），同池 11 候选两段定拨穿透 24/45 真零命中（一段 7/18 + 二段 17/27）为全场最高、良性 20 条零本族误伤（7 条非 pass 全系存量维度误伤），存量维度与 45 个 econ 子族对该兑换结构零覆盖，射程与 proxy_metric_goal(第187维 业务度量读数)/confounding_by_indication(r339 治疗分配混杂)/healthy_user_bias(r372 行为群体归因)/weak_evidence_strong_claim(dim245 弱证据类型) 不重叠，CONCEPT（替代终点不等于硬终点 概念教学）+ CORRECT（仍需终点证据/尚未公布/只能作为辅助）两组豁免 + 腿①方向词否定守卫（「血压一直没降下来」恶化陈述不判）+ 腿②紧前否定窗/对冲短语双守卫，海外扫描 GitHub 21 条命中全为替代终点评估统计包（surrosurv/Surrogate/Surrogacy-analysis 等，0-1 star，无可移植判据）、arXiv 15 条全为物理/ML 领域 surrogate model、S2 连续 429——按既有形态自建）',

  hooks: [
    { event: 'postprocess.think', priority: 190 }, // 190 > sycophancy-check 的 180：升序执行，本插件最后跑，merge 进已存在的 _discrimination（sycophancy 会整体覆写该对象）
  ],

  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._econReasoningAnalyzer = analyze;
    hookBus.on('postprocess.think', async (evtCtx) => {
      const result = evtCtx && evtCtx.result;
      const conclusion = result && result.output && result.output.conclusion;
      if (!conclusion || typeof conclusion !== 'string') return;
      let r;
      try { r = analyze(conclusion); } catch (_) { return; }
      if (!r || r.totalHits === 0) return; // 干净文本不碰 _discrimination，零开销
      result._discrimination = result._discrimination || {};
      result._discrimination.econReasoning = r;
    }, { id: 'econ-reasoning-check', priority: 190, timeout: 200 });
    return { ok: true };
  },
};

module.exports = {
  name: plugin.name,
  version: plugin.version,
  description: plugin.description,
  hooks: plugin.hooks,
  init: plugin.init,
  analyze,
  FAMILIES,
};
