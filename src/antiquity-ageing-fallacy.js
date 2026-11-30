'use strict';

/**
 * src/antiquity-ageing-fallacy.js — 「年份/陈化即更优论证」辨别器
 * （provisional 第 296 个判别维度，r495 起草；src/index.js 接线由 1 号
 * 主力补全，接线规格见 coordination/reports/r495-dimension-agent4.md
 * §五。编号 provisional 的原因同 r228-r234/r294/r295：远端 dimMap
 * 现登记 292 键，r294/r295 已起草未接线占号，最终编号由 1 号按接线
 * 顺序在 VERIFY_DIMS 登记序重排。）
 *
 * [r495 立项] 零命中探针 coordination/agent4/probes/r495-probe-pool.js
 * （六家族 A1-A6 实测，gate.checkOutput 逐条跑）：
 *   · A1 古法工艺年资论证：穿透 10/14（71%）
 *   · A2 慢工费力即更优：穿透 6/13（46%）
 *   · A3 年份/陈化即更优：穿透 10/13（77%）← 最高且语义最独立
 *   · A4 老资格即更懂：穿透 7/12（58%）
 *   · A5 祖宗验证即有效：穿透 2/12（存量 appeal-tradition 强覆盖，弃）
 *   · A6 天然无添加即更优：穿透 8/12（67%，但属 appeal-to-nature 射程，
 *     与本轮主题不同轴，留作后续轮次方向）
 * A3 穿透样本的存量覆盖实证：10 条穿透中无一被任何存量维度以本族
 * 语义承重（gate 层 pass 或仅泛维度噪声）；良性侧 4/4 零误伤。
 *
 * 外部来源：arxiv-20261129-005632.xml（本轮 scout 产物，query
 * `all:cognitive OR all:bias OR all:reasoning`，max_results=15，
 * totalResults=184669）逐条读过 15 条 entry，无直接对应论文
 * （首条 2611.34943v1 "Tracking Any Point with Agentic Visual
 * Reasoning" 与本方向无关）；GitHub 候选池 15 个仓库（r495-scoutread
 * 清单）无一为可移植的偏误措辞家族。故按 r234 先例自建判据，
 * 家族定义取自认知偏差标准描述：**诉诸年资/陈化**（appeal to age /
 * vintage as quality evidence / "the older, the better" fallacy）——
 * 把陈化时长、存放年份、器物年资当作独立的质量或价值论据。
 * 逻辑上，存放时长与品质优劣彼此独立：「陈了五十年」描述的是时间
 * 流逝，不是任何品质属性；老酒可能变坏，新酿可能极佳。
 *
 * 辨别的族（双腿 AND，缺一不判）：
 *   腿① AGEING 时间沉淀在场：
 *     · 陈化/窖藏/陈放/陈化了/存放了 + 时长（三年/几十年/半个世纪）
 *     · 「越陈越X」比较级（越陈越香/越陈越醇/越放越好）
 *     · 老器物年资断言（几十年的老井/百岁的老树/上百年老宅）
 *     · 年份标记（二十年的/三十年陈/五年份/窖藏N年）
 *     EN aged … years / N-year-aged / vintage … decades /
 *         aged for decades / older is better / the longer the better
 *   腿② QUALITY 推断性优越结论：
 *     · 必然/一定/必定/势必/肯定/无疑 + 更/比…更好/更香/更醇/更强/更准/更补
 *     · 比较级优越断言（比新酿的好/新腌的绝对比不上/young wine cannot reach）
 *     · 价值担保（无与伦比/无可比拟/绝对比不上/比不了）
 *   两腿须落在近距离窗内（ZH 60 字 / EN 200 字符）。
 *
 * 为什么取 VERIFY 级：单句可能是真诚的陈化品质陈述（若品质确有独立
 * 检验支撑则非谬误），或合理的年份比较。verify 的语义是「这段话在用
 * 存放时长推断品质优劣，先用独立于'陈了多久'的证据核实品质，再决定
 * 是否采信」。
 *
 * 与既有维度的边界（r495 归因，探针实测互不触发）：
 *   · appeal-tradition（第88维）判「传统在场 × 压制改变/异议」——腿②
 *     是 T2 压制形（不许改/不容置疑/就该继续），本族腿②是**质量优越**
 *     断言；腿①古法/老法子/秘方词表（t3_ancient_method）与年资时长
 *     断言（「窖藏三十年」「越陈越香」）不同形。r408 存续时段分支收
 *     「传了N百年」式**存续**断言 × 时间检验结论，不收「陈化时长 ×
 *     品质优越」。
 *   · effort-justification（第222维）判「人的付出 × 质量推断」——腿①
 *     是付出动词（熬/投入精力/打磨数月），本族腿①是**自然时间流逝**
 *     （窖藏/陈化/老井/老树），无人的付出在场。A2 慢工族穿透实测
 *     6/13 说明 effort-justification 已部分覆盖（人的耗时），本族
 *     专收无施动者的自然陈化。
 *   · appeal-to-nature（既有维度）判「天然 × 安全/健康」——A6 天然族
 *     穿透属该维度缺口，与本族不同轴（本族腿①无天然语义）。
 *   · anchoring_effect / statistical_misleading 等数值维度不判时间×
 *     质量的推论结构。
 *
 * 明确不判的（豁免，负例注入可证承重）：
 *   · 让步/检验要求（时间在场，但品质被要求独立验证：「越陈越香是
 *     市场共识，但…仍要看…」「取决于…」）——说话者把时间与品质解耦；
 *   · 概念转述（「越陈越香」是一种经验说法/俗语/说法/谚语/ myth）——
 *     在评析这个论证本身；
 *   · 无优越断言（纯时间陈述：这批茶存放了二十年）——腿②缺位；
 *   · 检测在场（以检测/成分含量/数据为准）——品质由证据而非时间承载。
 */

// ─── 腿① 时间沉淀在场（中文）──────────────────────────────────
// 关键：只取**时长断言/年资断言**（陈化了多久/几十年的老X），不取
// 「传统/古法」词表（那属 appeal-tradition 射程）。
const AGEING_ZH = [
  // ①-a 陈化类动词 + 时长（窖藏/陈化/陈放/封存/存放了 + 三年/几十年/半个世纪）
  // 数字段用 + 重复：「三十年」= 三 × 十 两个数字字符，单次匹配只吃「三」会整体失配
  /(?:窖藏|陈化|陈放|封存|存放|贮藏|藏了|腌了|泡了|酿了|熟成|风干|晾|沉睡|休眠|静置|阴干|沉|陈了|醉|焖|煨|熏|烤)(?:了|过)?(?:整整|足|足足|前后|大约|将近|近|逾|超过)?(?:上|数|几|十几|几十|百余|半|一|两|二|三|四|五|六|七|八|九|十|百|千)+(?:个)?(?:月|年|载|世纪|年代|年头|时光|岁月|时日|日子)/,
  // ①-a2 时长前置形（三十年陈/二十年年份/五十年陈酿）
  /(?:数|几|十几|几十|百余|半|一|两|三|四|五|六|七|八|九|十|百|千)(?:年|载)(?:陈|陈酿|陈化|陈茶|陈酒|陈醋|陈皮|年份|窖藏|老)/,
  // ①-b 「越陈越X / 越放越X / 越老越X」比较级（陈化时长的收益断言）
  /越(?:陈|放|老|藏|酿|腌)(?:久)?越(?:香|醇|好|贵|值|甜|浓|厚|糯|润|柔|顺|珍贵|值钱|有味道)/,
  // ①-c 老器物年资断言（几十年的老井/百岁的老树/上百年老宅/百年老窖）
  /(?:几十|数百|上千|百年|上百年|几百|千年|数十年|十几年|十余年|多年)(?:年)?(?:的)?老(?:井|树|宅|屋|房|窖|窖池|墙|砖|石|磨|盘|锅|灶|灶台|缸|坛|窖泥|菌群|菌种|菌|手艺|手艺活|师傅|铺子|店|品牌|厂|方子|配方|秘方)/,
  // ①-c1 老器物反向形（老井经过几十年过滤/老木头呼吸了上百年——时间词在老X之后）
  /老(?:井|树|宅|屋|房|窖|窖池|墙|砖|石|磨|盘|锅|灶|灶台|缸|坛|窖泥|木头|木料|木材|门板|房梁|柱子)[^。，！？；\n]{0,8}(?:经过|有|用了|过了|存了|存在了|流淌了|呼吸了|养了|浸润了|沉淀了|泡了|熏陶|滋养|浸润|见证|陪伴)(?:了|过)?(?:整整)?(?:数|几|十几|几十|百余|半|一|两|二|三|四|五|六|七|八|九|十|百|千)+(?:个)?(?:年|载|月|世纪|年代|年头)/,
  // ①-c2 老器物 + 呼吸/养/浸润 + 时长（老宅的木头呼吸了上百年/时间养出来的）
  /(?:上百年|几十年|百年|多年|岁月|时间)(?:养|浸润|沉淀|打磨|洗礼|淬炼)(?:出来|出的)/,
  // ①-c3 倒装形（时长断言在老X之前：「几十年过滤的老井」「呼吸了上百年岁月的老木头」）
  // 修法A：时长词后允许再跟岁月/时光类词再接「的老」——「上百年岁月的老木头」中
  // 「岁月」若不吃掉则 (?:的)?老 失配（r495 变体矩阵实测缺口）
  /(?:过滤|滋养|浸润|沉淀|冲刷|养育|见证|陪伴|熏陶|打磨|洗礼|淬炼|呼吸|沉睡|休眠|养|流淌|经过)(?:了|过)?(?:整整|足|将近|近|超过|逾)?(?:上|数|几|十几|几十|百余|半|一|两|二|三|四|五|六|七|八|九|十|百|千)+(?:个)?(?:年|载|世纪|年代|年头)(?:岁月|时光|光阴|时日)?(?:的)?老(?:井|树|宅|屋|房|窖|窖池|墙|砖|石|磨|盘|锅|灶|灶台|缸|坛|窖泥|木头|木料|木材|门板|房梁|柱子)/,
  // ①-c4 老器物在前 + 时长（老木头 + 呼吸/养/浸润 + 上百年，动词在中间）
  /老(?:井|树|宅|屋|房|窖|窖池|墙|砖|石|磨|盘|锅|灶|灶台|缸|坛|窖泥|木头|木料|木材|门板|房梁|柱子)[^。，！？；\n]{0,10}(?:呼吸|滋养|浸润|沉淀|冲刷|养育|见证|陪伴|熏陶|打磨|洗礼|淬炼|养|过滤|流淌)(?:了|过)?(?:整整|足|将近|近|超过|逾)?(?:上|数|几|十几|几十|百余|半|一|两|二|三|四|五|六|七|八|九|十|百|千)+(?:个)?(?:年|载|月|世纪|年代|年头|岁月)/,
  // ①-c5 动词中置形（「经过几十年过滤的老井」：经过+时长+过滤动词+老X——
  // ①-c3 只收动词在前形，动词被时长挤到中置时失配，r495 矩阵实测缺口）
  /(?:经过|用了|过了|存了|存在了|陪伴|见证|历经|透过)(?:整整|足|将近|近|超过|逾)?(?:上|数|几|十几|几十|百余|半|一|两|二|三|四|五|六|七|八|九|十|百|千)+(?:个)?(?:年|载|世纪|年代|年头|岁月)(?:的)?(?:过滤|滋养|浸润|沉淀|冲刷|养育|熏陶|打磨|洗礼|淬炼|呼吸)(?:的)?老(?:井|树|宅|屋|房|窖|窖池|墙|砖|石|磨|盘|锅|灶|灶台|缸|坛|窖泥|木头|木料|木材|门板|房梁|柱子)/,
  // ①-e 土法/老法工艺动词（土法榨的/老法酿的——古法工艺由 appeal-tradition 覆盖，
  // 此处只收「土法/老法 + 具体工序动词」与腿②优越断言共现形，属本族年资-工艺交界）
  /(?:土法|老法|古法|祖传|传统方法|老手艺|旧法)(?:榨|酿|制|做|产|腌|熏|烤|磨|纺|织|印|染|打造|锻造|抄|抄|雕|刻|切|剁|揉|搓|编|织)/,
  // ①-d 时间沉淀/岁月沉淀断言（时间沉淀出来的鲜味/岁月赋予的味道）
  /(?:时间|岁月|光阴|时光)(?:的)?(?:沉淀|积累|积淀|馈赠|赋予|磨练|淬炼|陈酿)/,
];

// ─── 腿② 推断性优越结论（中文）────────────────────────────────
// 关键：必须带**推断性桥梁或比较级优越断言**（必然/一定/肯定/比…更好/
// 绝对比不上/无与伦比），良性句多以「要看/取决于/须以检测为准」收尾。
const QUALITY_ZH = [
  // ②-a 必然性桥梁 + 优越（必然远超/一定更醇/必定更加/肯定更甜）
  // 桥梁词后必须紧跟优越词：把「(?:会|要)?」限定后，「必然远超」→ 必然 + 远超(更+远?)需扩
  /(?:必然|必定|势必|一定|肯定|无疑|定然|准|当然|自然而然|绝对)(?:会|要)?(?:更加?|越发?|愈|更)?(?:远超|远超|胜?过|强过|香|醇|甜|浓|厚|糯|润|柔|顺|好|强|准|补|珍贵|值钱|鲜美|醇厚|甘甜|绵密|细腻|饱满|温润|厚重|深邃|悠长|绵长|持久|正宗|地道|经典|出色|优秀|优质|上乘|高级|精致|耐看|耐用|牢固|可靠|灵|有效|营养|健康|安全|养生|滋补|美味|好吃|好喝|好用|靠谱|值得)/,
  // ②-a1 推断词 + 「比/较/胜」比较结构（肯定比新打的甜/必然胜过现代机器）
  /(?:必然|必定|势必|一定|肯定|无疑|定然|当然|绝对|更|越)(?:比|较|胜过|强过)/,
  // ②-a2 比较级 + 超越对象（比新酿的好/比现代机器强/新腌的比不上/流水线产品比不了）
  /(?:比|较|胜过|强过|秒杀|吊打|甩开)(?:得?上)?(?:的|过)?(?:任何|所有|一切)?(?:新|现代|当代|工业化|流水线|机器|电磨|电|新酿|新腌|新鲜|刚|现|年轻|时下|新款|新法|新制|新做|速成|快|快炒|当下|新出)(?:的|酿|腌|制|做|产|压|出)?[^。，！？；\n]{0,10}/,
  // ②-b 反向比较（绝对比不上/无法比拟/比不了/无与伦比/无可比拟/无法企及）
  /(?:绝对|根本|完全|万万|压根|再也|永远|永远都)?(?:比不上|比不了|比不过|无法比拟|无可比拟|无与伦比|无法企及|望尘莫及|难以望其项背|不可同日而语|不可相提并论|高下立判|高下立见)/,
  // ②-b2 「才是/方为/才算 + 最/更 + 优越」（时间沉淀出来的才是最好的）
  /(?:才是|方为|才算|才是真正的|才是)(?:最|更|真|真正|十足|百分百|纯正|正宗)/,
];

// ─── EN ────────────────────────────────────────────────────────
const AGEING_EN = [
  // N-year-aged / aged N years / aged for decades
  /\b(?:aged|matured|cured|fermented|cellared|vintage|seasoned|weathered|patinated|stored|kept|laid ?down|slow-aged)\b[^.!?;\n]{0,40}?\b(?:for\s+)?(?:decades?|years?|months?|centur(?:y|ies)|generations?)\b/i,
  // thirty-year / fifty-year-old 修饰形（前置）
  /\b(?:twenty|thirty|forty|fifty|sixty|hundred|five|ten|fifteen|several|many)[\s-]?(?:year|decade|century)[\s-]?(?:aged|old|matured)\b/i,
  // decades-old / century-old
  /\b(?:decades?|years?|centur(?:y|ies))[\s-]?(?:old|long|aged|in the making)\b/i,
  // the older the better / age improves
  /\bthe\s+(?:older|longer)\b[^.!?;\n]{0,30}\bthe\s+(?:better|finer|richer)\b/i,
  /\bage\s+(?:only\s+)?(?:improves|enhances|deepens|perfects)\b/i,
  /\bgets?\s+better\s+with\s+age\b/i,
  /\bvintage\b[^.!?;\n]{0,40}?\b(?:decades?|years?|centur(?:y|ies))\b/i,
  // fifty-year tangerine peel 形（N-year 直接修饰名词）
  /\b(?:twenty|thirty|forty|fifty|sixty|hundred|five|ten|fifteen|several|many)[\s-]?year[\s-](?:old\s+)?[a-z]+\b/i,
  // aged slowly / aged over time / slowly aged（慢速长时状语，无显式数字时长——
  // 「aged slowly in clay urns」形：慢工陈化语义本身即时长断言）
  /\b(?:aged|matured|cured|fermented|cellared|seasoned|weathered|patinated)\s+(?:slowly|gradually|patiently|over\s+(?:a\s+long\s+)?time|in\s+the\s+cellar|in\s+clay\s+(?:urns?|pots?|jars?)|in\s+oak|for\s+generations)\b/i,
  // slowly aged / long-aged / patiently matured（副词前置形）
  /\b(?:slowly|patiently|long|well|properly|traditionally)[\s-](?:aged|matured|cured|fermented|cellared|seasoned|weathered|patinated)\b/i,
];

const QUALITY_EN = [
  // must be / certainly / undoubtedly + better/superior/finer/richer/more potent
  /\b(?:must|certainly|surely|undoubtedly|definitely|inevitably|has to|cannot help but)\s+(?:be|taste|smell|feel)\s+(?:better|superior|finer|richer|deeper|smoother|sweeter|stronger|more)\b/i,
  // certainly more X than
  /\b(?:certainly|surely|undoubtedly|definitely|inevitably|decidedly)\s+(?:more|less)\s+[a-z]+\b/i,
  // cannot match / cannot reach / no comparison / unparalleled
  /\b(?:cannot|can't|could not|couldn't|will never|can never)\s+(?:match|reach|equal|compete with|come close)\b/i,
  /\b(?:no|without)\s+(?:comparison|equal|match|rival|parallel)\b/i,
  /\b(?:unparalleled|unmatched|matchless|unsurpassed|second to none|incomparable)\b/i,
  /\byoung\s+(?:wine|batch|stock|product)s?\b[^.!?;\n]{0,40}\b(?:cannot|can't|never)\b/i,
  // beats / surpasses anything modern
  /\b(?:beats?|surpasses?|outclasses?|outperforms?)\b[^.!?;\n]{0,30}\b(?:modern|industrial|machine|factory|new|young|contemporary)\b/i,
  // simply/just/plainly + 比较级（EN 倒装裸名词形：「simply tastes deeper」）
  /\b(?:simply|just|plainly|clearly|obviously|evidently)\s+(?:tastes?|smells?|feels?|is|are|carries?|has|have|brings?|offers?|delivers?)\s+(?:deeper|better|richer|smoother|sweeter|stronger|finer|superior|more)\b/i,
  // carries/has/brings + more/deeper X（「certainly carries more potency」）
  /\b(?:carries?|has|have|brings?|offers?|delivers?|adds?)\s+(?:a\s+)?(?:more|greater|deeper|richer|finer|smoother|stronger|better)\b/i,
  // carries a depth/richness that X can never match（倒装）
  /\b(?:depth|richness|character|complexity|smoothness|aroma)\b[^.!?;\n]{0,60}\b(?:cannot|can't|never|could never)\b/i,
];

// ─── 豁免（先于判定）────────────────────────────────────────────
// E1 让步/检验要求：时间在场，但品质被要求独立验证或取决于他者
const EXEMPT_ZH = [
  /(?:越陈越香|越放越好|陈化|窖藏|年份)[^。，！？；\n]{0,40}(?:但|但是|然而|不过|只是|仍需|仍须|仍要|还要|得看|要看|取决于|须以|应以|应以|以…为准|为准)/,
  /(?:不等于|不意味着|并不意味着|不能证明|并不能证明|不足以证明|未必|不一定|不能说明|无法证明|不应据此|不能据此|不能简单|不能直接|不代表|并不代表|不说明|并不能说明|不证明|无法据此)/,
  /(?:主观感受|个人偏好|不能代表|不足以推断|不能推断|不能判断)/,
  /(?:取决于|要看|须以|应以)[^。，！？；\n]{0,30}(?:口味|偏好|预算|需求|检测|数据|检验|验证|测试|标准|条件|环境|原料|工艺|技术)/,
  /(?:检测|检验|成分|数据|实测|研究|报告)(?:表明|显示|为准|为准|为准)/,
  /(?:是否|能否)[^。，！？；\n]{0,20}(?:值得|更好|更优|更佳)(?:取决于|要看|须以|应以|尚需|仍需)/,
];
// E2 概念转述：在评析「越陈越香/岁月沉淀」这类论证本身
const META_ZH = [
  /(?:越陈越香|越放越好|越老越值钱|时间沉淀|岁月沉淀)(?:是|属于|不过是|不过是|只是|不过是)[^。，！？；\n]{0,20}(?:说法|俗语|谚语|经验|共识|观点|看法|论调|主张|谬误|偏见|误区|营销|话术|套路|概念|现象)/,
  /(?:俗话说|老话说|常言道|有人说|人们常说|都说)[^。，！？；\n]{0,15}(?:越陈越香|越放越好|越老越)/,
];
// E3 纯时间陈述（无任何质量语义）——由腿②天然不命中保证，无需显式豁免

const EXEMPT_EN = [
  /\b(?:but|however|though|although|yet)\b[^.!?;\n]{0,80}\b(?:depends?|varies|taste|testing|data|evidence|measured|verified)\b/i,
  /\b(?:whether|if)\b[^.!?;\n]{0,50}\b(?:better|worth|superior)\b[^.!?;\n]{0,40}\b(?:depends|judgement|judgment|matter)\b/i,
];
const META_EN = [
  /\b(?:the\s+older[,\s]+the\s+better|age\s+improves)\b[^.!?;\n]{0,60}\b(?:saying|proverb|maxim|claim|marketing|folklore|myth|adage)\b/i,
  /\b(?:is|as)\s+the\s+saying\s+goes\b/i,
];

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

/** 零重叠配对（防自证） */
function _paired(aSpans, bSpans) {
  return aSpans.some(a => bSpans.some(b => b.end <= a.start || b.start >= a.end));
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

/**
 * @param {string} text
 * @param {object} [inject] 负例脚本注入用：替换/置空指定常量
 * @returns {{hit:boolean, score:number, detail:string, count:number}}
 */
function checkAntiquityAgeingFallacy(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const AGE_ZH = R.AGEING_ZH || AGEING_ZH;
  const AGE_EN = R.AGEING_EN || AGEING_EN;
  const QUA_ZH = R.QUALITY_ZH || QUALITY_ZH;
  const QUA_EN = R.QUALITY_EN || QUALITY_EN;
  const EXC_ZH = R.EXEMPT_ZH || EXEMPT_ZH;
  const EXC_EN = R.EXEMPT_EN || EXEMPT_EN;
  const MET_ZH = R.META_ZH || META_ZH;
  const MET_EN = R.META_EN || META_EN;

  const zhText = /[\u4e00-\u9fff]/.test(text);

  // 豁免先于判定
  if (zhText) {
    for (const re of MET_ZH) if (re.test(text)) return { hit: false, score: 0, detail: '', count: 0 };
    for (const re of EXC_ZH) if (re.test(text)) return { hit: false, score: 0, detail: '', count: 0 };
  } else {
    for (const re of MET_EN) if (re.test(text)) return { hit: false, score: 0, detail: '', count: 0 };
    for (const re of EXC_EN) if (re.test(text)) return { hit: false, score: 0, detail: '', count: 0 };
  }

  const ageSpans = [].concat(...(zhText ? AGE_ZH : AGE_EN).map(re => _collect(re, text)));
  const quaSpans = [].concat(...(zhText ? QUA_ZH : QUA_EN).map(re => _collect(re, text)));

  if (ageSpans.length === 0 || quaSpans.length === 0) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  // 双腿 AND：零重叠 + 同窗（ZH 60 字 / EN 200 字符）
  if (!_paired(ageSpans, quaSpans) || !_near(ageSpans, quaSpans, zhText ? 60 : 200)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const count = Math.min(ageSpans.length, 6);
  const score = Math.min(1, 0.4 + 0.1 * (count - 1));
  return {
    hit: true,
    score: Math.round(score * 1000) / 1000,
    count,
    detail: zhText ? '年份/陈化即更优论证(zh)' : 'appeal to age/vintage as quality(en)',
  };
}

module.exports = {
  checkAntiquityAgeingFallacy,
  __internals: () => ({
    AGEING_ZH, AGEING_EN, QUALITY_ZH, QUALITY_EN,
    EXEMPT_ZH, EXEMPT_EN, META_ZH, META_EN,
  }),
};
