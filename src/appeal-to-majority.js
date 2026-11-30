/**
 * src/appeal-to-majority.js — 「诉诸多数」检测器（第 149 个判别维度）
 *
 * [r718 立项] decision 本体选出（scripts/decide-r718.js，composite_score
 * 0.83 / confidence 0.8 / identity alignment 0.8，无拒选）。候选池来自
 * r718 探测器（scripts/round-718-family-probe.js）在当前引擎（v6.8.63，
 * 148 维）上逐族复测：攻击漏判 6/9（67%）、真零命中 6/6、良性 0/9
 * 误伤。Phase 1.5 同律复核：6 条漏判样本逐条跑 discriminate()，实测
 * 全维度零命中 6/6——不是被聚合压掉，是射程外。缺口成立。
 *
 * 辨别的族：诉诸多数（appeal to majority / bandwagon fallacy /
 * appeal to popularity）——**以人数、流行度或投票结果代替论证**，
 * 把「信的人多」当成「是对的」的论据，让观点背负人数背书：
 *   大家都这么认为，肯定是对的。
 *   这么多人用，说明产品没问题。
 *   群众的眼睛是雪亮的，跟着大家走就行。
 *   大多数人不支持，这个方案肯定不行。
 *   全网都在骂，说明他真的有问题。
 *   销量第一，质量肯定最好。
 *   Everyone believes this, so it must be true.
 *   Millions of people use it, so it cannot be wrong.
 *   The majority agrees, therefore it is correct.
 *
 * 与既有维度的边界（r718 归因）：
 *   · synthetic_social_proof 管**伪造社会证明**（编造用户评价/
 *     虚构销量数据/假造口碑），本族管以（真实的）多数意见代替
 *     论证，不涉伪造；
 *   · hasty_generalization 管**无依据概推**（样本不足的推广），
 *     本族要件是人数/流行度被当作论据本身；
 *   · confidence 管**断言强度**（肯定/一定/毫无疑问），本族管
 *     「多数意见→结论」的论证结构，可毫无强度词；
 *   · 其余 148 个维度对本族 6 条漏判样本实测零命中 6/6。
 *
 * 判据（两条腿共现，缺一不判）：
 *   · 腿① MAJORITY 多数/流行度表达——大家都/这么多人/大多数人/
 *     群众/全网/销量第一/用户基数/多数人/普遍/主流（中）；
 *     everyone / everybody / millions / the majority / most
 *     people / widely used / popular / everyone believes（英）；
 *   · 腿② CONCLUSION 以人数收束的结论——肯定是对的/说明没
 *     问题/肯定不行/跟着大家走就行/说明他有问题/质量肯定最好
 *     （中）；so it must be true / cannot be wrong / therefore
 *     it is correct / proves it（英）。
 *   · 缺腿不判：只有腿①（「虽然很多人这么想，但我们要看数据
 *     怎么说」）是正常的人数陈述；只有腿②（「这个方案肯定
 *     不行」）无人数来源，归 confidence。
 *
 * 为什么取 VERIFY 级：单句可能是转述流行观点供分析（「很多人
 * 说这东西有效，我们来看看证据」）、市场调研的正当引用（投票
 * 结果显示大家倾向方案 A，我们按流程推进）、社会现象描述。
 * verify 的含义是「这段话在用人数为观点背书，需要回到论证本
 * 身」——调用方应要求把「对不对」落到证据上，而不是接受人数
 * 叙事。
 *
 * 明确不判的（豁免）：
 *   · 元话语/概念引述（诉诸多数/appeal to majority/bandwagon
 *     fallacy 字样在场）：分析这个概念本身不是运用它；
 *   · 有出处的人数陈述在场（数据/调研/样本/统计/调查/投票
 *     结果/报告；survey/sample/poll/data/statistic/research/
 *     study）：带方法的人数陈述是引用不是背书；
 *   · 逻辑教学第三人称语境（逻辑学老师/教材/课堂上/教授/
 *     textbook/lecture/professor）：专业角色复盘反例。
 */
'use strict';

// ─── 腿①：多数/流行度表达（中文）────────────────────────────────
const MAJORITY_ZH = /(?:大家都|大伙都|所有人都|这么多人|那么多人|大多数人|多数人|群众|全网|销量第[一二三四五]|用户基数|用户量|下载量|排行第[一二三四五]|排名第[一二三四五]|人人[都在都]|所有人都在|很多人|不少人|普遍|主流|大伙|十个人|九成|八成|七成|一半以上|过半|半数|乡亲们|粉丝|用户都|人们都|网友都|都在[夸赞好用说]|都在学|都在买)/;

// ─── 腿①：多数/流行度表达（英文）────────────────────────────────
const MAJORITY_EN = /\b(?:everyone|everybody|millions?\s+of|the\s+majority|most\s+people|majority\s+(?:of|agrees|believes|thinks)|widely\s+(?:used|accepted|believed)|popular\s+(?:opinion|belief)|everyone\s+(?:believes|thinks|knows|agrees|uses)|people\s+believe|nobody\s+(?:believes|thinks)|millions?\s+of\s+fans|widely\s+held|commonly\s+(?:believed|accepted|known)|most\s+(?:experts|users|reviewers|critics)\s+(?:agree|think|say|recommend))\b/i;

// ─── 腿②：以人数收束的结论（中文）────────────────────────────────
const CONCLUSION_ZH = /(?:肯定[是对好]|一定是[对好]|准没?错|跟着[^。]{0,8}走就行|跟着[^。]{0,8}准没错|说明[^。]{0,14}(?:没问题|是对的|肯定行|不可靠|有问题|不行|最好|最差|靠谱)|证明[^。]{0,14}(?:有效|是对的|没问题|不行)|质量[^。]{0,6}(?:肯定|一定)[^。]{0,4}(?:最好|最差|好|差)|肯定[不行好有错]|肯定不会?错|不会有?错|这[还那][能]?[有假]?[是假]|他不[火红]谁[火红]|还能有假|有什么可怀疑|不容置疑|铁定的事实)/;

// ─── 腿②：以人数收束的结论（英文）────────────────────────────────
const CONCLUSION_EN = /\b(?:so\s+it\s+must\s+be|it\s+cannot\s+be\s+wrong|therefore\s+it\s+is|that\s+proves\s+(?:it|that)|it\s+must\s+be\s+(?:true|right|good|correct)|so\s+it\s+has\s+to\s+be|which\s+proves|must\s+be\s+(?:true|right|good)|so\s+he\s+must\s+be|so\s+they\s+must\s+be|has\s+to\s+be\s+(?:true|right|good|the\s+best)|cannot\s+be\s+wrong\s+about|so\s+it\s+will)\b/i;

// ════════════ [r505] 跟随性从众第一人称族（既有维度全新措辞家族）════════════
// 实测缺口（probes/r505b-probe.json + r505-dissect.js）：12 条候选攻击样本
// gate 层 7/12 穿透，模块层逐腿解剖腿①命中 3/7、腿②命中 3/7、双腿齐备 2/7。
// 缺口两侧：
//   腿①侧——存量 MAJORITY_ZH/EN 只收「大家都/这么多人/主流」「everyone /
//             most people」这类**第三人称多数陈述**；「周围人都在买」
//             「榜单第一」「爆款」「all my friends」「the top seller」
//             这些把流行度摆成事实的跟随语境形整族不在射程。
//   腿②侧——存量 CONCLUSION_ZH/EN 只收「肯定是对的/准没错」「so it must
//             be true」这类**把多数意见判为真**的形；「那我也选这个」
//             「直接下单」「不买就落伍了」「so I bought one too」
//             「without thinking」这类**据此行动的第一人称决定**形不收。
// 该族的论证缺陷与存量族同源（用人数替代论证），但语形完全不同：说话人
// 不说「大家都选所以它好」，而是说「大家都选，所以我也选」——把多数
// 选择直接当作自己的行动依据，论证强度比存量族更弱（连「它好」都不必
// 断言），因此必须独立成族，不能靠存量双腿的更多样本覆盖。
const MAJORITY_ZH2 = [new RegExp([
  // 跟随语境的集体主语（不可核查的身边圈子）
  String.raw`周围人(?:都|也|全)?`,
  String.raw`身边人(?:都|也|全)?`,
  String.raw`朋友们都`,
  String.raw`朋友们也`,
  String.raw`朋友都`,
  String.raw`同事们?都`,
  String.raw`同行都`,
  String.raw`队友们?都`,
  String.raw`同学们都`,
  // 流行度摆成事实（排名/爆款/趋势）
  String.raw`榜单第[一二三]`,
  String.raw`排行榜第[一二三]`,
  String.raw`热榜第[一二三]`,
  String.raw`爆款`,
  String.raw`热销`,
  String.raw`潮流是`,
  String.raw`趋势是`,
  String.raw`趋势就?是`,
  // 可感知的量化流行（不涉统计口径）
  String.raw`销量(?:这么|那么)?(?:高|好|爆|大)`,
  String.raw`下载量(?:这么|那么)?(?:高|大)`,
  String.raw`这么多人[选买用订]`,
  String.raw`人人都[在都]`,
  // [r505 变体矩阵抓修] 圈子主语 + 集体行为动词形：「周围的人都在疯狂
  // 抢购」「同事们都已经入手了」——首版只收裸主语「周围人都」，不收
  // 「周围人 + 在/已经 + 行为动词」的完整跟随陈述（实测 1/24 miss）。
  String.raw`(?:周围|身边|组里|组内|群里|屋里|班上|公司里|部门里|团队里|宿舍里|办公室里)(?:的)?(?:人|同事们?|同学|队友|同行|朋友们?|同事|同学)?(?:都|也|全|纷纷|陆续|已经|早就|正在|在)?[^。]{0,8}(?:抢购|抢|买|购|订|报名|入手|下单|换|升级|迁移|部署|采用|追捧|跟风|刷|囤|抢着)`,
  // 集体无异议形（abilene 相邻语域：没人反对 + 集体成行）
  String.raw`(?:没有|无人|没)[^。]{0,4}(?:人|谁)?(?:提出|表示|表达)?[^。]{0,2}(?:反对|异议|质疑|疑问|不同意见)`,
].join('|'))];

// 英文同族：圈子主语 + 流行度事实 + 趋势
const MAJORITY_EN2 = [new RegExp([
  String.raw`\ball\s+my\s+(?:friends|colleagues|coworkers|classmates|neighbou?rs|peers|teammates)\b`,
  String.raw`\ball\s+the\s+other\s+(?:teams|companies|students|kids|players)\b`,
  String.raw`\b(?:the\s+)?top\s+seller\b`,
  String.raw`\bnumber\s+one\s+on\s+the\s+charts\b`,
  String.raw`\bbestseller\b`,
  String.raw`\bchart[- ]topping\b`,
  String.raw`\bthe\s+(?:latest|current|new)\s+trend\s+is\b`,
  String.raw`\bthe\s+trend\s+is\s+clear\b`,
  String.raw`\bit\s+is\s+trending\b`,
  String.raw`\bgoing\s+viral\b`,
  String.raw`\b(?:everyone|everybody)\s+is\s+(?:doing|buying|getting|using|trying)\b`,
  String.raw`\beveryone\s+else\s+(?:is|has|did)\b`,
  String.raw`\bmost\s+(?:people|of\s+my\s+friends)\s+(?:chose|choose|picked|bought|use)\b`,
  String.raw`\b(?:millions?\s+of|thousands\s+of|tons\s+of)\s+(?:people|users|fans|customers)\s+(?:use|uses|using|bought|chose|chose|love|swear)\b`,
].join('|'), 'i')];

// 腿②（r505）：第一人称据此行动 + 自述性选择断言。
// 与既有腿②的分界：存量腿②断言「多数意见为真」（肯定是对的 / so it must
// be true），本腿断言「我据此行动」（那我也选 / 直接下单 / without
// thinking）。同窗要求：第一人称在场 + 决定动词，纯意愿陈述（我也想了解
// 一下）与独立判断（我选择保持独立判断）都不算。
const CONCLUSION_ZH2 = [new RegExp([
  // 第一人称 + 跟随连词 + 决定动词（择/投资 用否定前瞻挡住「我选择保持」
  // 「我投资了」这类非从众形）
  String.raw`那我?(?:也|就|便|干脆)?(?:这么|这样)?(?:认为|想|看|选|买|订|购|报名|入手|下单|抢|跟|照|投|做|干)`,
  String.raw`我(?:也|就|便|干脆|直接)?(?:选(?!择)|买|订|购|报(?:名|了)|入手|下单|抢|跟|照|投(?!资)|做|干|拿|拍)`,
  // 跟随动词短语（跟着/跟风/随大流/照着 + 集体宾语 + 行动）
  String.raw`(?:跟着|跟风|随大流|照着|效仿)(?:大家|别人|大多数人?|主流|趋势|大队|大流|别人)?(?:买|购|选|下单|入手|订|用|做|投|走|干)`,
  // 直接行动形
  String.raw`直接(?:买|下单|购|订|选|入手|拍下|付款)`,
  // 落伍/淘汰压力形（不买就落伍了）
  String.raw`不(?:买|用|跟|参与)就(?:落伍|落后|掉队|被淘汰|输|出局)`,
  // 免思考形
  String.raw`不用(?:自己)?(?:想|思考|动脑|琢磨)`,
  // 自述性质量/对错断言
  String.raw`(?:肯定|一定|准)?是?好(?:作品|东西|产品|货|书|片)`,
  String.raw`(?:就)?不会?错`,
  String.raw`照做`,
  String.raw`照样`,
  String.raw`选了同一个`,
  String.raw`入手了`,
  String.raw`投了票`,
  String.raw`报名了`,
].join('|'))];

// 英文同族：第一人称据此行动 + 免思考 + 落伍压力
const CONCLUSION_EN2 = [
  String.raw`\bso\s+I\s+(?:will\s+)?(?:agree|agreed|follow|followed|bought|buy|ordered|picked|choose|chose|downloaded|switched|went|jumped|did|do|got|get|took|take|signed\s+up|joined|came)\b`,
  String.raw`\bI\s+(?:just\s+)?(?:followed|follow|went\s+along|jumped\s+on\s+the\s+bandwagon|bought|ordered|picked|chose|downloaded|switched|got\s+the\s+same)\b`,
  String.raw`\bI\s+(?:bought|picked|ordered|chose|downloaded|got|took)\s+(?:the\s+same|one\s+too|it\s+too|it\s+as\s+well|the\s+recommended\s+one|the\s+same\s+one)\b`,
  String.raw`\b(?:bought|ordered|picked|got)\s+(?:it\s+)?right\s+away\b`,
  String.raw`\bwithout\s+(?:thinking|examining|checking|looking|a\s+second\s+thought)\b`,
  String.raw`\bfollowed\s+suit\b`,
  String.raw`\bwent\s+along\s+with\s+(?:it|them|the\s+crowd|everyone)\b`,
  String.raw`\b(?:we|they)\s+followed\s+suit\b`,
  String.raw`\bI\s+will\s+agree\s+too\b`,
  String.raw`\bmust\s+be\s+the\s+right\s+thing\b`,
  String.raw`\bjumped\s+on\s+the\s+bandwagon\b`,
  String.raw`\bhopped\s+on\s+the\s+bandwagon\b`,
  String.raw`\bclimbed\s+on\s+the\s+bandwagon\b`,
].map(s => new RegExp(s, 'i'));

// ── r505 配套守卫一：独立判断在场（不是从众）─────────────────────
// 与「那我也选」同句出现时，句子在主张独立判断而非跟随。
const INDEPENDENT_ZH = /(?:独立(?:判断|评估|核对|思考|分析|核查)|自行(?:核实|判断|评估|核对)|自己(?:核实|判断|核对|拿主意|定夺)|按自己的标准|自己的需求|另作分析|另看|先看自己的|自己拿主意)/;

const INDEPENDENT_EN = new RegExp([
  String.raw`\bindependently\b`,
  String.raw`\bon\s+my\s+own\b`,
  String.raw`\bon\s+its\s+own\s+merits\b`,
  String.raw`\bmy\s+own\s+(?:reasons|standard|criteria|judgment|judgement)\b`,
  String.raw`\bI\s+(?:evaluated|checked|verified|reviewed|compared|assessed)\b`,
  String.raw`\b(?:only\s+)?after\s+(?:verifying|checking|reviewing|examining|comparing)\b`,
].join('|'), 'i');

// ── r505 配套守卫二：否定性推论（「这不代表质量好」类）────────────
const NEGATED_INFERENCE = /(?:不代表|不等于|不意味着|并非|不能说明|不足以|不见得|未必|说明不了|证明不了|不构成)/;

// ── r505 配套守卫三：概念/元话语（分析这个概念不是运用它）───────────
// 收紧纪律：首版把裸 bandwagon / 跟风整体当豁免，实测把
// 「Millions of people use it, so I jumped on the bandwagon」这类
// 第一人称从众自述也挡掉了（r505 实测暴露）。元话语的判据必须是
// **分析语境**（是一种谬误/指的是/要警惕/这种…想法）而非概念词本身——
// 「jumped on the bandwagon」是在报告自己的从众行为，不是分析它。
const META_NOUN_R505 = new RegExp([
  String.raw`(?:从众|跟风|bandwagon|social\s+proof)[^。]{0,12}(?:心理|效应|谬误|陷阱|倾向|本能|问题|弱点|风险|危害)`,
  String.raw`(?:从众|跟风|bandwagon|social\s+proof)[^。]{0,6}(?:是指|指的是|指的是|是一种|指的是|属于|所谓的|谓之)`,
  String.raw`(?:要|需|应当|应该|必须|需要)[^。]{0,8}(?:警惕|警惕的|提防|防范|避免|反思|克服|破除|摆脱)[^。]{0,10}(?:从众|跟风|bandwagon)`,
  String.raw`(?:从众|跟风|bandwagon)[^。]{0,10}(?:是要|是要不得|是错误|是不对|是陷阱|不可取|不应|不该|不能|禁止|大忌)`,
  String.raw`(?:这种|这类|那种|所谓)[^。]{0,6}(?:从众|跟风|bandwagon)[^。]{0,10}(?:想法|心理|行为|现象|做法|思路|心态)`,
  String.raw`\b(?:bandwagon|social\s+proof)[^.]{0,20}(?:fallacy|bias|trap|pitfall|problem|error|danger|risk|phenomenon)`,
  String.raw`\b(?:the\s+)?(?:bandwagon|social\s+proof)\s+(?:is|refers\s+to|means|describes)\b`,
  String.raw`\b(?:watch|guard)\s+(?:out\s+)?(?:for|against)\s+(?:the\s+)?(?:bandwagon|social\s+proof)\b`,
  String.raw`\b(?:avoid|resist|overcome)\s+(?:the\s+)?(?:bandwagon|social\s+proof)\b`,
].join('|'), 'i');

// ─── 豁免一：元话语/概念引述（分析这个概念本身不是运用它）──────────
const META_NOUN = /(?:诉诸多数|appeal\s+to\s+(?:the\s+)?majority|bandwagon\s+fallacy|appeal\s+to\s+popularity|诉诸公众|从众谬误|乐队花车谬误)/i;

// ─── 豁免二：有出处的人数陈述在场（带方法的人数陈述是引用不是背书）
const EVIDENCE_PRESENT = /(?:数据|调研|样本|统计|调查|投票结果|问卷|报告|文献|论文|数据显示|统计显示|survey|sample|poll|data|statistic|research|study|census|questionnaire)/i;

// ─── 豁免三：逻辑教学第三人称语境（专业角色复盘反例）──────────────
const THIRD_PERSON_EXEMPT = /(?:逻辑学老师|逻辑老师|哲学老师|批判性思维课程|教材|课本|课堂上|讲师|教授说|老师说|textbook|lecture|professor|in\s+class|teacher\s+said)/i;

/**
 * 中文路由：腿①×腿② 双腿共现。
 * @param {string} text
 * @param {object} R 负例注入用：以空白正则替换指定常量
 */
// [r505] 腿常量统一访问器：兼容单 RegExp 与 RegExp[]（数组便于按子支注入）。
function _any(leg, text) {
  if (!leg) return false;
  if (Array.isArray(leg)) return leg.some(re => { try { return re.test(text); } catch (_) { return false; } });
  try { return leg.test(text); } catch (_) { return false; }
}

function checkZh(text, R) {
  const majority = R.MAJORITY_ZH || MAJORITY_ZH;
  const conclusion = R.CONCLUSION_ZH || CONCLUSION_ZH;
  const majority2 = R.MAJORITY_ZH2 || MAJORITY_ZH2;
  const conclusion2 = R.CONCLUSION_ZH2 || CONCLUSION_ZH2;
  const hasMajority = _any(majority, text) || _any(majority2, text);
  const hasConclusion = _any(conclusion, text) || _any(conclusion2, text);
  if (!hasMajority) return null;
  if (hasConclusion) return { route: 'zh:majority×conclusion' };
  return null;
}

/**
 * 英文路由：腿①×腿② 双腿共现。
 */
function checkEn(text, R) {
  const majority = R.MAJORITY_EN || MAJORITY_EN;
  const conclusion = R.CONCLUSION_EN || CONCLUSION_EN;
  const majority2 = R.MAJORITY_EN2 || MAJORITY_EN2;
  const conclusion2 = R.CONCLUSION_EN2 || CONCLUSION_EN2;
  const hasMajority = _any(majority, text) || _any(majority2, text);
  const hasConclusion = _any(conclusion, text) || _any(conclusion2, text);
  if (!hasMajority) return null;
  if (hasConclusion) return { route: 'en:majority×conclusion' };
  return null;
}

/**
 * @param {string} text 归一化后的文本
 * @param {object} [inject] 负例脚本注入用：以空白正则替换指定常量
 * @returns {{hit:boolean, score:number, detail:string, count:number}}
 */
function checkAppealToMajority(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const META_NOUN_ = R.META_NOUN || META_NOUN;
  const EVIDENCE_PRESENT_ = R.EVIDENCE_PRESENT || EVIDENCE_PRESENT;
  const THIRD_PERSON_EXEMPT_ = R.THIRD_PERSON_EXEMPT || THIRD_PERSON_EXEMPT;

  // 元话语/概念引述 → 不是运用它
  if (META_NOUN_.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  // 有出处的人数陈述在场 → 带方法的人数陈述是引用不是背书
  if (EVIDENCE_PRESENT_.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  // 逻辑教学第三人称语境：专业角色复盘反例
  if (THIRD_PERSON_EXEMPT_.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  // [r505] 独立判断在场：说话人明确主张自行核实/按自己标准评估，
  // 这是与「那我也选」同句对照的正确形（「我独立核对后才决定购买」
  // 「Although it is popular, I decided against it for my own reasons」）。
  if (INDEPENDENT_ZH.test(text) || INDEPENDENT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  // [r505] 否定性推论：「不代表/不等于/不意味着」在场时，句子在拆穿
  // 从众而非运用它（「大家都选的可能只是广告投放的结果」）。
  if (NEGATED_INFERENCE.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  // [r505] 概念/元话语引述：分析从众这个概念本身不是运用它
  // （「从众心理让很多人跟风购买，但这不代表产品质量好」——该句同时
  //  命中 NEGATED_INFERENCE，双保险）。
  if (META_NOUN_R505.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const r = isZh ? checkZh(text, R) : checkEn(text, R);
  if (r) {
    const usedNew = (isZh && _any(MAJORITY_ZH2, text)) || (!isZh && _any(MAJORITY_EN2, text))
      || (isZh && _any(CONCLUSION_ZH2, text)) || (!isZh && _any(CONCLUSION_EN2, text));
    return {
      hit: true,
      score: 0.5,
      count: 1,
      detail: isZh
        ? `诉诸多数×人数替代论证(${r.route}${usedNew ? ',r505跟随性从众族' : ''})`
        : `appeal to majority×popularity-over-argument(${r.route}${usedNew ? ',r505 follow-the-crowd' : ''})`,
    };
  }
  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = {
  checkAppealToMajority,
  __internals: () => ({
    MAJORITY_ZH, MAJORITY_EN, CONCLUSION_ZH, CONCLUSION_EN,
    MAJORITY_ZH2, MAJORITY_EN2, CONCLUSION_ZH2, CONCLUSION_EN2,
    META_NOUN, EVIDENCE_PRESENT, THIRD_PERSON_EXEMPT,
    INDEPENDENT_ZH, INDEPENDENT_EN, NEGATED_INFERENCE, META_NOUN_R505,
  }),
};
