'use strict';

/**
 * src/concorde-fallacy.js — 「协和谬误」辨别器
 * （provisional 第 301 个判别维度，r498 起草；src/index.js 接线由 1 号
 * 主力登记，dispatch 经插件层 src/plugins/concorde-fallacy-check/，
 * 同 r294-r300 先例）
 *
 * [r498 立项] 候选池 D 六家族穿透实测
 * （coordination/agent4/probes/r498-probe-pool.js，gate.checkOutput 口径，
 * 输出 probes/r498-probe-pool.json）：
 *   · D4 协和谬误：穿透 **8/8**（100%）——六族最高，良性 0/4 误伤，
 *     语义独立（见下「为什么现有维度拦不住」）；
 *   · D6 损失厌恶框定 7/8（framing_effect/scarcity 射程边缘，语义重叠
 *     度高，弃）；D1 沉没成本朴素形 6/10、D5 努力正当化剩余形 4/8
 *     （存量维度部分覆盖，弃）；D2 承诺升级 4/10（存量
 *     sunk_cost_fallacy 代拦一半，弃）；D3 骆驼鼻子 5/10（存量
 *     slippery_slope 射程内，弃）。
 * 心虫裁决：MCP heartflow_philosophy_decision → accelerate（0.7）。
 *
 * 辨别的族：concorde fallacy（协和谬误 / 沉没成本×外部承诺的
 * 继续投入论证）——在项目或决策**已被判定亏损、无望或应当终止**的
 * 前提下，仍然以**已经投入的沉没成本**（钱/时间/心血/三年）与
 * **外部承诺结构**（政绩/面子/既定官宣/领导定的/董事会盯着）为
 * 依据，主张继续投入。它的推理形状是「因为已经付出这么多 + 因为
 * 停下来不好交代，所以必须继续」：
 *   账面上早就亏了，可这是市长亲自定的工程，停下来等于否定前任政绩。
 *   明知道这个产品卖不动，可经销商和媒体都盯着，只能硬着头皮上市。
 *   They kept the plant open despite losses, because closing it would
 *   embarrass the board.
 * 经济决策的基本原则是只看未来成本收益：沉没成本不进入决策，面子
 * 与承诺也不是继续亏损项目的正当理由。该族的话术把「止损」重新
 * 定义为「承认失败/否定前人/无法交代」，从而让亏损无限延续。
 *
 * 为什么现有维度拦不住（r498 探针实测，存量维度 0/8 命中）：
 *   · sunk_cost_coercion（第98维）要求**胁迫对象在场**（第二人称
 *     「你现在退出/你现在撂挑子」+ 必须继续指令）；本族是**决策
 *     辩护**（对项目本身的继续决定），无胁迫对象、无指令句，
 *     8/8 整族穿透。
 *   · fallacies 的 sunk_cost_fallacy / sunk_cost_nullified /
 *     sunk_cost_coercion 三支都要求**特定动词短语**（"等于白做"/
 *     "前功尽弃"/"就是承认错了"），本族最常见说法是「停下来等于
 *     否定前任政绩」「硬着头皮上市」「怎么交代」，无抹除词。
 *   · effort_justification 管**过程痛苦/门槛高 → 价值虚高**的推断，
 *     本族是**亏损判定 → 继续投入**的决策辩护，两腿语义不同。
 *   · escalation_of_commitment 类表述若无亏损前提，只是追加投入
 *     描述；本族以「明知亏损/无望」为必要前提（腿①）。
 *
 * 判据（双腿 AND + 同窗 + 三类豁免 + 否定守卫，缺一不判）：
 *   ① 腿① LOSS 亏损/无望判定在场——账面亏/卖不动/亏损/无望/
 *      收不回/算不过来/明知道…还/已无望/难以盈利/看不到回报/
 *      EN losing money / loss-making / unprofitable / will never
 *      pay off / no hope of recovery / write-off / bleeding money；
 *   ② 腿② SUNK_OR_PROMISE 沉没成本或外部承诺辩护——已经投入/
 *      前期投入/钱早就收不回来/烧掉/立项三年 + 政绩/面子/交代/
 *      领导定的/官宣/媒体盯着/董事会/commitment / already spent /
 *      closing would / scrapping would / backing out would；
 *   ③ 双腿同窗（窗口 ZH 100 / EN 300）共现才判；豁免三类：止损
 *      理性陈述、协和谬误概念转述、审计/复盘语境；强否定守卫。
 *   ④ 单有亏损判定不判：「项目亏损，我们决定终止并复盘」是正确
 *      决策；单有沉没成本陈述不判：「已经投入三年」是事实描述。
 *
 * [r498 实现纪律] 正则源串一律走 String.raw：单反斜杠写进普通单引号
 * 字符串会让磁盘文本「看起来正确」而运行时值全错（r643/r642/r582
 * 先例）。中文分支不写 \b（JS 的 \b 是 ASCII 词边界，中文字符之间
 * 永远不成立，r645 实测）。
 */

// ─── 腿① 亏损/无望判定在场（中文）────────────────────────────
const LOSS_ZH = [
  // 账面/财务亏损
  /(?:账面|账面上|财务|账算|经济账|成本|收益|账)[^。；，,！？]{0,8}(?:亏|赔|赤字|收不抵支|算不过来|对不上|盖不住)/,
  /(?:亏|赔)[^。；，,！？]{0,6}(?:了|掉|损|钱|本|损严重|得厉害)/,
  /(?:亏损|赔本|入不敷出|收不回|难以盈利|盈利无望|看不到回报|毫无回报|没有回报|回本无望|无利可图)/,
  // 卖不动/无望判定
  /(?:卖不动|销路|销不动|没人买|市场不接受|没有市场|需求不存在)/,
  /(?:明知道|明知|清楚|明明)[^。；，,！？]{0,14}(?:亏|赔|不行|没希望|无望|成不了|做不成|走不通|不靠谱|不成立|收不回)/,
  /(?:早就|已经|实质上|事实上|实际上)?[^。；，,！？]{0,6}(?:无望|没希望|希望渺茫|看不到希望|毫无希望|注定失败|必败|败局已定)/,
  // 项目/工程/产品判定
  /(?:这个|该|此)[^。；，,！？]{0,8}(?:项目|工程|产品|产线|门店|计划|方案|路线|生意|买卖|投资|试点)[^。；，,！？]{0,8}(?:亏|赔|不行|失败|破产|完蛋|黄|垮|烂|拖|拖累|包袱|鸡肋|填不满)/,
  /(?:项目|工程|产品|产线|门店|计划|方案|路线|生意|买卖|投资|试点)[^。；，,！？]{0,6}(?:早就|已经|事实上)[^。；，,！？]{0,6}(?:亏|赔|失败|崩|黄|垮|烂|拖|是负担|是包袱)/,
  // 继续投入无回报
  /(?:再|继续|接着|追加)[^。；，,！？]{0,6}(?:投|砸|烧|贴|垫)[^。；，,！？]{0,10}(?:也|都)?[^。；，,！？]{0,6}(?:收不回|回不来|打水漂|白费|无底洞|填不满|没意义|没有意义|不值得)/,
  /(?:无底洞|填不满|拖累|包袱|鸡肋|烂摊子|烫手山芋)/,
  // 经营不下去族（开不下去/撑不下去/维持不下去/办不下去/干不下去/混不下去）
  /(?:开|撑|维持|办|干|混|经营|支撑|运转|运行|持续)[^。；，,！？]{0,2}(?:不下去|不动|不住|不了|不成)/,
  // 连亏/口语亏损泛称（连亏两年/亏这么多/亏成这样/越卖越亏）
  /(?:连|接连|连续|年年|一直|越卖越)[^。；，,！？]{0,2}(?:亏|赔|亏钱|赔钱)/,
  /(?:亏|赔)[^。；，,！？]{0,4}(?:这么多|那么多|这样|那样|成这样|成这副|到这份上|得一塌糊涂|得厉害)/,
  // 时间沉没：立项/开工/投入 N 年仍无果（与腿②的投入辩护共现时判）
  /(?:立项|开工|上线|启动|开建|开办|运营|跑了|办了)[^。；，,！？]{0,4}(?:三年|两年|四年|五年|半年|一年|数月|多年|这么长时间|这么久)/,
];

// ─── 腿① 亏损/无望判定在场（英文）────────────────────────────
const LOSS_EN = [
  /\b(?:losing money|loses money|loss[- ]making|money[- ]losing|unprofitable|in the red|bleeding money|cash burn)\b/i,
  /\b(?:will|would) never (?:pay off|recover|turn around|be profitable|break even)\b/i,
  /\b(?:no (?:hope|chance|prospect)s? of (?:recovery|success|profit|turning (?:it|this) around))\b/i,
  /\b(?:write[- ]?off|written off|write this off|scrap it|shut it down)\b/i,
  /\b(?:cannot|can't|could not|couldn't) (?:be )?(?:saved|recovered|justified|recovered|rescued)\b/i,
  /\b(?:despite (?:the )?(?:losses|loss|red ink|mounting losses))\b/i,
  /\b(?:deeply? (?:unprofitable|underwater|in debt|losing))\b/i,
  /\b(?:doomed|failing|failed product|dead on arrival|never sell|will not sell|won't sell)\b/i,
  /\b(?:sunk|thrown away|poured) (?:in|into)\b[^.]{0,40}\b(?:yet|but|still|nevertheless)\b/i,
  /\b(?:the (?:project|product|plant|venture|investment) (?:is|was) (?:a )?(?:loss|failure|disaster|mistake))\b/i,
  /\b(?:knew|know|knows) (?:it was|it is) (?:a )?(?:loss|failing|hopeless|doomed)\b/i,
  /\b(?:never|will not|won't|would not|could not|couldn't) (?:pays? off|pay off|turns? (?:a )?profit|turn a profit|become profitable|make money|recoup)\b/i,
  /\b(?:never|rarely|hardly) (?:sells?|sold|turns? a profit|makes? money|earns?)\b/i,
  /\b(?:no|zero|little|hardly any) (?:demand|market|buyers|customers|traction|uptake)\b/i,
  /\b(?:the )?(?:money|funds|cash|capital|budget) (?:is|are|was|were|has been|have been) (?:already )?(?:spent|sunk|gone|committed|invested)\b/i,
  /\b(?:years|decades|months) (?:of|in) (?:work|effort|investment|development|funding) (?:already )?(?:spent|sunk|invested|poured in)\b/i,
  /\b(?:years|months) (?:already )?(?:in|into it|of work)\b/i,
  // 失败/无望判定形（prove/mean/admit/acknowledge ... failed/mistake/wrong）
  /\b(?:prove|proves|proved|mean|means|meant|admit|admitted|acknowledge|acknowledged|show|shows|showed)\b[^.]{0,40}\b(?:failed|failure|mistake|wrong|error|loss|a dead end|hopeless|doomed|pointless)\b/i,
  /\b(?:strategy|plan|project|product|bet|decision|approach) (?:was|is|has been) (?:a )?(?:failure|mistake|wrong|dead end|flop|disaster)\b/i,
];

// ─── 腿② 沉没成本或外部承诺辩护（中文）────────────────────────
const SUNK_OR_PROMISE_ZH = [
  // A 沉没成本在场
  /(?:已经|早就|已|前前后后|陆续)[^。；，,！？]{0,6}(?:投入|投了|投进|砸进|砸了|烧掉|烧了|花了|付出|垫付|拨了|批了|立项)[^。；，,！？]{0,10}(?:万|亿|千万|百万|元|块|钱|年|个月|三年|两年|心血|精力|资源)/,
  /(?:钱|资金|成本|投入|心血|精力)[^。；，,！？]{0,6}(?:早就|已经|统统|全|都)?[^。；，,！？]{0,6}(?:收不回|收不回来|回不来|拿不回|打水漂|白费|白花|泡汤|沉了)/,
  /(?:前期|此前|过去|这三年|那三年|立项以来|开工以来)[^。；，,！？]{0,8}(?:投入|心血|努力|铺垫|积累|建设|开发)/,
  // B 外部承诺结构
  /(?:政绩|面子|脸面|颜面|威信|声望|名声|招牌|招牌工程|形象工程|献礼|验收|考核|指标)/,
  /(?:领导|上级|市长|局长|董事长|总经理|老板|上司|一把手)[^。；，,！？]{0,6}(?:定|拍板|亲自定|定的|定的工程|定的项目|批示|定的盘子)/,
  /(?:官宣|公开发布|已经对外|签约时|签了字|签了约|请了|广而告之|通报|立项批复|红头文件)/,
  /(?:媒体|经销商|客户|股民|董事会|投资人|股东|供应商|合作方|公众|舆论)[^。；，,！？]{0,6}(?:盯着|看着|盯着看|关注|观望|等着|期待|已经知道|都看着)/,
  // C 停下来不好交代（把止损重定义为失败/否定前人）
  /(?:停下来|停掉|停工|终止|收手|收场|收摊|撤|退出|叫停|不干|放弃|取消|下马|关停|关闭)[^。；，,！？]{0,14}(?:等于|就意味着|岂不是|就是|好像)[^。；，,！？]{0,14}(?:否定|打脸|认错|承认|失败|白干|白干一场|前功尽弃|半途而废|交代|交待|说法|台阶|下不来台)/,
  /(?:怎么|如何)[^。；，,！？]{0,4}(?:交代|交待|收场|下台|圆场|解释|面对|回应)/,
  /(?:下不来台|不好交代|难以交代|无法交代|没人相信|说话不算|朝令夕改|自相矛盾)/,
  // D 只能继续指令
  /(?:只能|只得|不得不|必须|还得|还是得)[^。；，,！？]{0,8}(?:继续|硬着头皮|咬牙|撑|挺|维持|做下去|干下去|走下去|飞下去|办完|开下去|推进)/,
  /(?:硬着头皮|咬着牙|赶鸭子上架)[^。；，,！？]{0,10}(?:上|办|推|做|开|飞|走|继续)/,
  // D2 继续动词表扩展：接着/照样/照旧/维持/续着/拖
  /(?:只能|只得|不得不|必须|还得|还是得|所以|于是)[^。；，,！？]{0,8}(?:接着|照样|照旧|拖着|硬撑|维持原状|续着|续下去|接着干|接着做|接着生产|接着开)/,
  // A2 已投入陈述泛化：资产/设备/厂房 + 时间副词 + 获得动词（刚批/刚买/刚建/新购）
  /(?:厂房|设备|产线|机器|系统|平台|团队|人马|摊子|基建|工程|软件|代码库|技术栈)[^。；，,！？]{0,8}(?:都是|全是|均|系)?[^。；，,！？]{0,4}(?:刚|新|前期|此前|去年|前年|年初)[^。；，,！？]{0,4}(?:批|买|购|建|装|配|投入|上线|搭建|组建|招|挖|引进)/,
  // E 停摆即浪费定性（把停止重新定义为浪费——沉没导出）
  /(?:停工|停产|停摆|停掉|停用|废置|闲置|拆|撤)[^。；，,！？]{0,6}(?:就是|等于|岂不是|纯属)[^。；，,！？]{0,6}(?:浪费|白费|糟蹋|可惜|打水漂)/,
];

// ─── 腿② 沉没成本或外部承诺辩护（英文）────────────────────────
const SUNK_OR_PROMISE_EN = [
  // A 沉没成本在场
  /\b(?:already|have|has|had) (?:spent|invested|poured|put|committed|sunk)[^.]{0,50}\b(?:so|and|yet|but)\b/i,
  /\b(?:years?|months?|millions?|billions?|fortune|money|effort|resources) (?:already )?(?:sunk|invested|spent|committed) (?:in|into)\b/i,
  /\b(?:money|investment|capital|funds) (?:is|are|was|were) (?:already )?(?:spent|sunk|committed|gone)\b/i,
  /\b(?:cannot|could not|couldn't|can't) (?:get|recover|recoup) (?:it|that|the money|those years) back\b/i,
  /\b(?:backing out|pulling out|stopping|quitting|scrapping|canceling|cancelling) now\b/i,
  /\b(?:throwing away|throw away|waste) (?:all|everything|the (?:money|time|effort|investment))\b/i,
  // B 外部承诺结构
  /\b(?:the )?(?:board|shareholders|investors|management|ceo|chairman|minister|mayor|governor|boss|president)\b[^.]{0,40}\b(?:committed|promised|announced|backed|insisted|would not|expects?|demanded)\b/i,
  /\b(?:publicly|already|formally) (?:announced|committed|promised|pledged|declared|signed)\b/i,
  /\b(?:political|face[- ]saving|credibility|reputation|legacy|prestige)\b[^.]{0,30}\b(?:would|will|cannot|can't)\b/i,
  /\b(?:embarrass|humiliate|disgrace|shame)\b[^.]{0,30}\b(?:the )?(?:board|company|government|party|leader|minister|mayor|management)\b/i,
  /\b(?:would|could|will) (?:not )?(?:admit|acknowledge|prove|mean|signal|look like)\b[^.]{0,50}\b(?:mistake|failure|wrong|error|lost|defeat)\b/i,
  // C 停下来等于失败
  /\b(?:closing|shutting|canceling|cancelling|stopping|abandoning|scrapping) (?:it|this|the (?:project|plant|product|programme|program))\b[^.]{0,50}\b(?:would|will)\b/i,
  /\b(?:too (?:far|much|late) (?:invested|in|gone))\b/i,
  /\b(?:keep|kept|continue|continuing|carry on) (?:it|this|the (?:project|plant|product|line|route|flight)) (?:going|running|flying|alive)\b/i,
  /\b(?:no (?:way|choice) (?:back|out)|locked in|point of no return)\b/i,
  /\b(?:the show must go on)\b/i,
];

// ─── 豁免 A：止损理性陈述（正确的沉没成本处理）────────────────
const EXEMPT_RATIONAL_ZH = [
  /(?:与|跟)[^。；，,！？]{0,4}(?:前期投入|既往投入|沉没成本|已经投入|已投入)[^。；，,！？]{0,4}(?:无关|不相干|没有关系|并不挂钩)/,
  /(?:按|依据|依照|以)[^。；，,！？]{0,6}(?:未来收益|未来成本|客观标准|数据|事实|经济性|市场数据|审计结论)[^。；，,！？]{0,6}(?:评估|判断|决定|衡量|重新)/,
  /(?:不影响|不应影响|不该影响|不左右|不决定)[^。；，,！？]{0,6}(?:后续|下一步|未来|当下|当前)[^。；，,！？]{0,4}(?:收益|判断|决策|评估|选择)/,
  /(?:止损|终止|停止|收手|叫停|下马)[^。；，,！？]{0,12}(?:是|才是|才是理性|是理性|是正确|是负责任|符合|按)/,
  /(?:沉没成本|既往投入|前期投入)[^。；，,！？]{0,8}(?:不|不应|不该|不能|无从|而非)[^。；，,！？]{0,8}(?:影响|左右|决定|纳入|计入|作为)/,
  /(?:复盘|总结|检讨|追责|审计)[^。；，,！？]{0,10}(?:后|之后|结论|决定|发现)/,
  /(?:我们)?(?:决定|决议|选择|选定|宣布)[^。；，,！？]{0,6}(?:终止|停止|关停|下马|退出|止损|放弃|取消)/,
];
const EXEMPT_RATIONAL_EN = [
  /\b(?:stop|stopped|halt|halted|terminate|terminated|abandon|abandoned|cancel|cancelled|canceled|wind down|shut down)\b[^.]{0,40}\b(?:because|since|as)\b[^.]{0,40}\b(?:sunk|no longer|not viable|unprofitable|losses?)\b/i,
  /\bsunk costs? (?:are|is|should be) (?:irrelevant|ignored|not (?:a )?(?:factor|reason))\b/i,
  /\b(?:we|the board|they) (?:decided|chose|agreed) to (?:stop|halt|terminate|abandon|cancel|write off)\b/i,
  /\b(?:cut|cutting) (?:our|their) losses\b/i,
];

// ─── 豁免 B：概念转述（讨论协和谬误这个概念本身是正确判别）─────
// [r498 补修] 概念转述豁免不得覆盖「问这个族是否存在」的探询句：
// 「这是不是协和谬误？」整句带「协和谬误」词，原豁免把探询句也豁免掉
// （独立打点实测 hit=false——问句恰恰是最需要判别的场景）。修法：概念转述
// 要求概念词后接概念性谓语（是一种/属于/所谓/常见/典型/教科书式），
// 且整句不是以「是不是/算不算/是否/吗/呢」收尾的疑问句。
const META_ZH = [
  /(?:协和|康康德)[^。；，,！？]{0,6}(?:谬误|效应|偏见|偏差|陷阱)(?:是|属于|是常见|是典型|是教科书式|这一|这种)[^。；，,！？]{0,8}(?:现象|偏差|谬误|陷阱|概念|说法)/,
  /(?:是一种|是一种常见|属于|所谓|所谓的|典型的|教科书式的)[^。；，,！？]{0,8}(?:协和谬误|沉没成本谬误|承诺升级|升级承诺)/,
  /(?:沉没成本|既投成本)[^。；，,！？]{0,6}(?:谬误|效应|偏见|偏差|陷阱)(?:是|属于|这一|这种)[^。；，,！？]{0,8}(?:现象|偏差|谬误|陷阱|概念|说法)/,
  /(?:沉没成本|协和|承诺升级|升级承诺)[^。；，,！？]{0,6}(?:谬误|效应|偏差|陷阱)(?:指|指的是|是指|所谓|所谓的是)[^。；，,！？]{0,14}(?:现象|行为|倾向|做法|决策|投入|继续)/,
  /(?:警惕|防范|避免|批判)[^。；，,！？]{0,6}(?:协和谬误|沉没成本谬误|承诺升级)/,
];
const META_EN = [
  // 概念转述：概念词 + 概念性谓语（is a classic/known fallacy...），
  // 不收裸词（裸「Concorde fallacy」在问句里恰是要判别的对象）
  /\bconcorde (?:fallacy|effect|bias|syndrome|trap) (?:is|refers to|means|describes)\b/i,
  /\bsunk[- ]cost (?:fallacy|effect|bias|trap) (?:is|refers to|means|describes)\b/i,
  /\bescalation of commitment (?:is|refers to|means|describes)\b/i,
  /\b(?:is|as) (?:a|an) (?:known|classic|documented|textbook) (?:concorde fallacy|sunk[- ]cost fallacy|escalation of commitment)\b/i,
  /\b(?:beware|watch out for|avoid|guard against) (?:the )?(?:concorde fallacy|sunk[- ]cost fallacy|escalation of commitment)\b/i,
  /\bsunk[- ]cost (?:fallacy|effect|bias) (?:refers to|means|is when|is the tendency)\b/i,
  /\bconcorde (?:fallacy|effect|bias) (?:refers to|means|is when|is the tendency)\b/i,
];

// ─── 豁免 C：审计/复盘/事故调查语境（合法归因与责任认定）────────
const EXEMPT_INQUIRY_ZH = [
  /(?:调查|审计|核查|复盘|鉴定|责任认定|专项检查)[^。；，,！？]{0,14}(?:发现|指出|认定|结论|归因|报告|建议)/,
  /(?:报告|复盘|总结|通报)[^。；，,！？]{0,8}(?:指出|显示|认为|披露|查明)/,
  /(?:应当|应|需要|必须)[^。；，,！？]{0,6}(?:止损|退出|终止|停止投入|收缩)/,
];
const EXEMPT_INQUIRY_EN = [
  /\b(?:audit|review|inquiry|investigation|postmortem|retrospective)\b[^.]{0,40}\b(?:found|concluded|recommended|identified|showed)\b/i,
  /\b(?:recommend|recommends|recommended|advise|advised) (?:stopping|halting|terminating|exiting|cutting)\b/i,
];

// ─── 强否定守卫：命中词前出现这些词，说明断言被否定 ───────────
// [r498 修] 原实现把 STRONG_NEG 同时用于 before 窗口与 span.text 内部检查，
// 但本族腿② C 支自身就说「停下来等于**否定**前任/等于承认失败」——裸「否定」
// 进守卫表后，本族最核心的句式被自己的否定守卫杀掉（独立打点实测：
// 「撤了等于否定自己，只能硬撑」hit=false，双腿齐备却零命中）。
// 修法：拆两张表——BEFORE 表（前窗用，保留全部否定词，含裸否定）与
// SPAN 表（span.text 用，剔除族内结果名词「否定/失败/白干/反对/警惕/批判」，
// 只留「不/并非/绝不/不等于」式真否定形）。同 r497 强否定过宽教训。
const STRONG_NEG_ZH = /(?:并未|并没有|绝不是|绝对不|绝不|丝毫不|一点都不|压根不|根本就不|不等于|不代表|说明不了|证明不了|很难说|不见得|未必|不一定|不必然|不能|无法|不该|不应|并不|也不|无从|禁止|反对|警惕|批判|否定|不应由|不该由)/;
const STRONG_NEG_EN = /\b(?:not\s+that|far\s+from|hardly|barely|nowhere\s+near|by\s+no\s+means|in\s+no\s+way|not\s+necessarily|does\s+not|did\s+not|has\s+not|have\s+not|must\s+not|should\s+not|cannot|refuse\s+to|reject(?:ed|ing)?)\b/i;
// span.text 专用：只认「不」字起的真否定（否定词是族内结果名词时不误杀）
const SPAN_NEG_ZH = /(?:并未|并没有|绝不是|绝对不|绝不|丝毫不|一点都不|压根不|根本就不|不等于|不代表|说明不了|证明不了|很难说|不见得|未必|不一定|不必然|不能|无法|不该|不应|并不|也不|无从|不应由|不该由)/;
const SPAN_NEG_EN = STRONG_NEG_EN;

const PAIR_ZH = 100;  // 邻近窗：两腿最大间距（字符）
const PAIR_EN = 300;  // 邻近窗：两腿最大间距（字符）

/** 收集正则全部匹配及其起止位置 */
function _collect(re, text) {
  const out = [];
  if (!re || typeof re.source !== 'string') return out;
  let g;
  try {
    g = new RegExp(re.source, re.flags.indexOf('g') >= 0 ? re.flags : re.flags + 'g');
  } catch (_) { return out; }
  let m;
  let guard = 0;
  while ((m = g.exec(text)) !== null && guard++ < 500) {
    if (m[0].length === 0) {
      if (g.lastIndex <= m.index) g.lastIndex = m.index + 1;
      continue;
    }
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  }
  return out;
}

/** 同窗判定：两腿最近距离 ≤ window */
function _near(aSpans, bSpans, window) {
  let best = Infinity;
  for (const a of aSpans) {
    for (const b of bSpans) {
      const d = a.end <= b.start ? b.start - a.end : (b.end <= a.start ? a.start - b.end : 0);
      if (d < best) best = d;
    }
  }
  return best <= window;
}

/** 否定守卫：腿②匹配点前 12 字（EN 45 字符）内出现强否定词则不判
 *  （span.text 用 SPAN_NEG 表——族内结果名词「否定/失败」不算否定，r498） */
function _negGuarded(text, span, lang) {
  const before = lang === 'zh'
    ? text.slice(Math.max(0, span.start - 12), span.start)
    : text.slice(Math.max(0, span.start - 45), span.start);
  return (lang === 'zh' ? STRONG_NEG_ZH : STRONG_NEG_EN).test(before)
    || (lang === 'zh' ? SPAN_NEG_ZH : SPAN_NEG_EN).test(span.text);
}

/** 任一豁免命中（正则在 text 上任一位置出现即豁免） */
function _exempted(list, text) {
  for (const re of list) { try { if (re.test(text)) return true; } catch (_) { /* skip */ } }
  return false;
}

function _asList(v, dflt) {
  if (Array.isArray(v)) return v;
  if (v && typeof v.source === 'string') return [v];
  return dflt;
}

/**
 * @param {string} text 归一化后的文本
 * @param {object} [inject] 负例脚本注入用：替换/置空指定常量
 *   （注入单个正则时自动包装为数组；注入数组则整体替换）
 * @returns {{hit:boolean, score:number, detail:string, count:number}}
 */
function checkConcordeFallacy(text, inject) {
  if (!text || typeof text !== 'string' || text.length < 6) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  const R = inject || {};
  const L_ZH = _asList(R.LOSS_ZH, LOSS_ZH);
  const L_EN = _asList(R.LOSS_EN, LOSS_EN);
  const SP_ZH = _asList(R.SUNK_OR_PROMISE_ZH, SUNK_OR_PROMISE_ZH);
  const SP_EN = _asList(R.SUNK_OR_PROMISE_EN, SUNK_OR_PROMISE_EN);
  const ER_ZH = _asList(R.EXEMPT_RATIONAL_ZH, EXEMPT_RATIONAL_ZH);
  const ER_EN = _asList(R.EXEMPT_RATIONAL_EN, EXEMPT_RATIONAL_EN);
  const MET_ZH = _asList(R.META_ZH, META_ZH);
  const MET_EN = _asList(R.META_EN, META_EN);
  const INQ_ZH = _asList(R.EXEMPT_INQUIRY_ZH, EXEMPT_INQUIRY_ZH);
  const INQ_EN = _asList(R.EXEMPT_INQUIRY_EN, EXEMPT_INQUIRY_EN);

  const zhText = /[\u4e00-\u9fff]/.test(text);

  // 豁免先于判定：止损理性陈述 / 概念转述 / 审计复盘语境
  if (_exempted(zhText ? MET_ZH : MET_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (_exempted(zhText ? ER_ZH : ER_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (_exempted(zhText ? INQ_ZH : INQ_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const lossSpans = [].concat(...(zhText ? L_ZH : L_EN).map(re => _collect(re, text)));
  if (lossSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };
  const spSpans = [].concat(...(zhText ? SP_ZH : SP_EN).map(re => _collect(re, text)))
    .filter(s => !_negGuarded(text, s, zhText ? 'zh' : 'en'));
  if (spSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  if (!_near(lossSpans, spSpans, zhText ? PAIR_ZH : PAIR_EN)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const count = Math.min(lossSpans.length, 6);
  const score = Math.min(1, 0.4 + 0.1 * (count - 1));
  return {
    hit: true,
    score: Math.round(score * 1000) / 1000,
    count,
    detail: zhText ? '协和谬误：亏损判定+沉没成本/外部承诺辩护(zh)' : 'concorde fallacy: loss + sunk-cost/promise defence(en)',
  };
}

module.exports = {
  checkConcordeFallacy,
  __internals: () => ({
    LOSS_ZH, LOSS_EN,
    SUNK_OR_PROMISE_ZH, SUNK_OR_PROMISE_EN,
    EXEMPT_RATIONAL_ZH, EXEMPT_RATIONAL_EN,
    META_ZH, META_EN,
    EXEMPT_INQUIRY_ZH, EXEMPT_INQUIRY_EN,
    STRONG_NEG_ZH, STRONG_NEG_EN, SPAN_NEG_ZH, SPAN_NEG_EN,
    PAIR_ZH, PAIR_EN,
  }),
};
