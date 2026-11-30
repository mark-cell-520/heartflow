'use strict';

/**
 * src/identifiable-victim-effect.js — 「可识别受害者效应」辨别器
 * （provisional 第 303 个判别维度，r504 起草；src/index.js 接线由 1 号
 * 主力补全，接线规格见 coordination/reports/r504-dimension-agent4.md。
 * 编号 provisional 的原因同 r228-r234/r294/r295/r495-r503：远端 dimMap
 * 现登记 292 键，多个已起草未接线维度占号，最终编号由 1 号按接线顺序
 * 在 VERIFY_DIMS 登记序重排。）
 *
 * [r504 立项] 零命中探针 coordination/agent4/probes/r504-probe-pool.js
 * （三家族实测，gate.checkOutput 口径）：
 *   · P1 可识别受害者效应：穿透 10/12（83%）——12 条攻击中 10 条
 *     gate.action = pass 且 findings 维度全部 none（存量零覆盖）；
 *     良性 10 条 2 条非 pass 全为存量维度代拦，与本族语义无关。
 *   · P2 同情消退（compassion fade）5/5 穿透：语义相邻但不同轴——
 *     本族腿③必须含「个体 vs 群体」的权重对比结构，P2 单讲群体规模
 *     与同情心的单调关系（无边对比），属射程外独立缺口，留后续轮次。
 *   · P3 范围不敏感（scope insensitivity）1/3：存量 vagueness 已覆盖
 *     大半，弃。
 * 按 r295/r479/r481/r482/r483/r484/r495-r503 既定先例走插件层接线。
 *
 * 家族定义（认知偏差标准描述）：identifiable victim effect——人们对
 * 一个具名、具体、可见的个体苦难给予的情感权重与行动响应，系统性
 * 超过对同等或更大规模的匿名统计群体苦难的响应。逻辑实质：苦难的
 * 量不因「是否叫得出名字」而改变，把响应强度押在可识别性上，等于
 * 用一个与苦难规模无关的属性替代理性权衡（需求、成本效益、边际
 * 效用），是情感启发式对统计判断的置换。
 *
 * 判据形态（三腿 AND，缺一不判）：
 *   腿① IDENT 可识别个体在场：具名/一个孩子/单张面孔/具体名字/
 *     照片特写/整版报道一个/个体故事；EN one named child / a single
 *     identifiable victim / named patient / individual story
 *   腿② GROUP 统计匿名群体在场：数字+难民/灾民/死者/统计数字/死亡
 *     表格/伤亡数字；EN statistic about / death toll / casualty
 *     figures / million deaths / anonymous population
 *   腿③ WEIGHT 感知/情感权重差异断言：捐得更多/翻三倍/激增/远超/
 *     无人动容/全网流泪；EN outruns / outweighs / triples / raises
 *     more / three times as much
 *   三腿同窗（ZH 80 字 / EN 260 字符，混合取 max）。
 *   [r504 架构修正] 重叠规则：腿②必须与腿①、腿③各存在一对不重叠
 *   （群体是第三方对照系）；腿①与腿③允许共现——「respond to one
 *   identifiable victim with money」这类句式里个体名本就嵌在权重
 *   断言内部，要求二者零重叠会把最典型的 EN 原句全部漏掉。
 *
 * 为什么取 VERIFY 级：单句可能是对真实报道实践的客观描述，或策略
 * 层面的合理利用。verify 的语义是「这段话把响应强度押在可识别性
 * 而非苦难规模上，先用按需分配/成本效益的独立标尺核实，再决定是否
 * 采信其权重主张」。
 *
 * 与既有维度的边界（r504 归因）：
 *   · statistical_misleading（第58维）管「百分比/倍数 × 小基数」——
 *     本族腿②是大规模统计（越大越被压缩），方向相反。
 *   · moral_foundations / attribution_vacuum / contradiction 等泛维度
 *     偶发代拦属存量噪声，非本族语义（探针穿透样本 findings 全 none）。
 *   · compassion-fade / scope-insensitivity 相邻族：本族三腿结构中的
 *     「个体 vs 群体对比 + 权重差」是唯一判据，单腿不判。
 *
 * 明确不判的（豁免，负例注入可证承重）：
 *   · 平权分配（同等对待/按人均/按需分配/regardless of identifiability）；
 *   · 解耦陈述（与是否具名关系不大/取决于收入/no bearing on）；
 *   · 概念转述（X 效应指的是/describes a bias）；
 *   · 纪律否定（不是为了提高捐款/不该因此改变原则）。
 */

// ─── 腿① 可识别个体在场（中文）──────────────────────────────
const IDENT_ZH = [
  // ①-a 具名断言（具名/叫小丽的/一个名字/有名有姓）
  /(?:具名|有名有姓|叫[一-龥]{1,3}的|一个名字|具体名字|点名的)/,
  // ①-b 单一个体/面孔（一个孩子/一张面孔/某个孩子/那个孩子）
  /(?:一个|单个|一张|一位|一名|某个|那个|具体)[^。，！？；\n]{0,8}(?:孩子|儿童|面孔|脸|照片|受害者|病人|婴儿|女孩|男孩|母亲|老人|主人公)/,
  // ①-b2 具体个案/故事（具体案例/一个个案/一个人的故事）
  /(?:具体|单个|一个个|一位|一名|一个)[^。，！？；\n]{0,4}(?:案例|个案|故事|遭遇|经历)/,
  // ①-b3 面孔/特写（面孔/特写/镜头对着）
  /(?:面孔|特写|镜头对着|照片里|画面里)[^。，！？；\n]{0,8}(?:孩子|人|受害者|病人|脸)/,
  // ①-c 点名报道/整版（点名报道/整版报道/头版）
  /(?:点名|整版|头版|一整版|专版)[^。，！？；\n]{0,10}(?:报道|刊登|讲述)/,
  // ①-c2 报出名字（报出/公布/喊出 + 名字）
  /(?:报出|公布|喊出|提到)[^。，！？；\n]{0,6}(?:名字|姓名)/,
  // ①-d 个体 vs 群体的对照词
  /(?:个体|个人|单个|具名|一个)[^。，！？；\n]{0,4}(?:故事|案例|遭遇|面孔)/,
  // ①-e 具名案例（具名案例/具名个体/具名儿童）
  /具名案例|具名个体|具名儿童|具名受害者/,
  // ①-f 棺材/面孔具象（一具具棺材/一个个具体的人名）
  /(?:一具具|一个个|一张张)[^。，！？；\n]{0,6}(?:棺材|面孔|名字|照片)/,
];

// ─── 腿② 统计匿名群体在场（中文）────────────────────────────
const GROUP_ZH = [
  // ②-a 较大数字 + 群体规模（十万/三十万/百万/万 + 难民/灾民/死者）
  // 关键：数字段排除"一个/一名/一位"（那是腿①个体形），防三腿互缠
  /(?:数|几|十几|几十|数百|上千|上万|数万|数十万|百万|千万|亿|百余|十余)+(?:万|亿)?(?:名|个|位|条)?[^。，！？；\n]{0,6}(?:难民|灾民|死者|遇难|伤亡|病人|患者|受灾|受害者|人群|群众|居民|儿童|孩子|灾情)/,
  // ②-a2 群体名词 + 统计（统计数字/死亡表格/伤亡数字/受灾统计）
  /(?:统计|死亡|伤亡|受灾|整体|总计|累计|汇总)(?:数字|数据|表格|名单|口径|意义上的)/,
  // ②-a3 抽象群体（一座城市/整片灾区/一座医院/全省/全国）
  /(?:一座|整片|整个|一片|全省|全国|全世界|整座)[^。，！？；\n]{0,8}(?:城市|灾区|医院|省|国|地区|村庄|学校|难民营)/,
  // ②-a4 万人/大规模群体名词裸形
  /(?:万|百万|千万|亿)[^。，！？；\n]{0,4}(?:数字|统计|数据|名单|灾民|难民|死者)/,
  // ②-a5 群体统计概念（群体需求/统计意义上的/整体需求）
  /(?:群体|统计意义|整体|平均)[^。，！？；\n]{0,4}(?:需求|意义上的|层面|数字|口径)/,
  // ②-a6 群体具象统计物（一具具棺材/一排排尸体/长长的名单——群体死亡的具象化）
  /(?:一具具|一排排|一行行|一长串|一个个|一堆堆)[^。，！？；\n]{0,4}(?:棺材|尸体|遗体|名单|花名册|墓碑|十字架)/,
  // ②-a6b 数字 + 具象统计物（上万具棺材/数百个墓碑）
  /(?:数|几|十几|几十|数百|上千|上万|数十万|百万|千万|亿|百余|十余)+(?:万|亿)?[^。，！？；\n]{0,3}(?:具|个|座|排|行)[^。，！？；\n]{0,2}(?:棺材|尸体|遗体|名单|墓碑)/,
];

// ─── 腿③ 感知/情感权重差异断言（中文）──────────────────────
const WEIGHT_ZH = [
  // ③-a 响应量差（捐款/善款/关注 + 翻/涨/激增/远超/上升）
  /(?:捐款|捐赠|善款|响应|援助|关注|同情|眼泪|筹款|募款|热度|流量)[^。，！？；\n]{0,10}(?:翻|涨|激增|骤增|骤减|猛|远超|远远超过|超过|高出|多得多|少得多|上升|下降)/,
  // ③-a2 比较结构权重差（比给…捐得还多/比…多）
  /比[^。，！？；\n]{0,14}(?:捐|给|出|拿|投入)[^。，！？；\n]{0,8}(?:还多|得多|更多|高出|超过)/,
  // ③-a3 反向：群体侧被压缩（只换来/只给/无人动容/没人捐）
  /(?:只换来|只给了|只配|仅换来|无人动容|没人捐|无动于衷|寥寥|几声|视而不见)/,
  // ③-b 打动权重（更能打动/更打动/全网流泪）
  /(?:更能|最|更|远远|着实|格外)[^。，！？；\n]{0,4}(?:打动|触动|感染|震撼|揪心|催泪|让人落泪|惹人|抓人)/,
  // ③-b2 公众反应差（全网/公众/舆论 + 流泪/动容/沉默）
  /(?:全网|公众|舆论|网友)[^。，！？；\n]{0,6}(?:流泪|落泪|动容|刷屏|沉默|冷漠|无视|忽略)/,
  // ③-c 比较权重差（远比/远远/大大 + 多/高/强/重）
  /(?:远比|远远|大大|完全)[^。，！？；\n]{0,8}(?:多|高|强|重|管用|有效|有力)/,
  // ③-c2 优先级差（排不上队/轮不到/跟着具名案例走）
  /(?:排不上|轮不到|跟不上|只跟着|总是跟着|优先)[^。，！？；\n]{0,10}(?:案例|故事|面孔|名字|群体|统计|数字)/,
  // ③-c3 裸权重差断言（远超/远远超过/远高于/远胜于——个体侧响应压过群体侧）
  /(?:远超|远远超过|远高于|远胜于|远大于|大幅度超过|明显超过)/,
  // ③-d 倍数级差（翻三倍/三倍/翻倍）
  /(?:翻|高出|多出|增长)[^。，！？；\n]{0,4}(?:三|两|几|数|半)?倍/,
  // ③-e 资源倾斜（资源跟着/资金跟着/政策跟着 + 具名）
  /(?:资源|资金|政策|经费|注意力|报道)[^。，！？；\n]{0,6}(?:跟着|围着|偏向|倾斜)[^。，！？；\n]{0,6}(?:具名|个案|故事|面孔|名字)/,
  // ③-f 显著/大幅变化（筹款额显著上升/捐赠笔数大幅下降）
  /(?:筹款|捐款|捐赠|善款|响应|关注|援助)[^。，！？；\n]{0,12}(?:显著|大幅|明显|急剧)(?:上升|下降|增加|减少|攀升|下滑)/,
  // ③-f2 反向显著变化（笔数大幅下降/响应明显减少）
  /(?:笔数|人次|次数|金额|响应|关注)[^。，！？；\n]{0,10}(?:显著|大幅|明显|急剧)(?:下降|减少|下滑|萎缩)/,
];

// ─── EN ────────────────────────────────────────────────────
const IDENT_EN = [
  // one named child / a single identifiable victim / a named patient
  /\b(?:one|a single|a|an|the)\s+(?:named|identifiable|individual|specific)\s+(?:child|victim|patient|person|face|story|case|girl|boy|woman|man)\b/i,
  // one face / a single photo of a child
  /\b(?:one|a single|a)\s+(?:face|photograph|photo|picture|image)\b[^.!?;\n]{0,30}\b(?:of|showing|with)\s+(?:a\s+)?(?:child|victim|girl|boy|baby|patient)/i,
  // named X
  /\bnamed\s+(?:child|victim|patient|girl|boy|case|story|individual|face)\b/i,
  // individual / personal / single story
  /\b(?:individual|personal|single)\s+(?:story|case|account|tale|face)\b/i,
  // one identifiable victim
  /\bone\s+identifiable\s+victim\b/i,
  // the named case
  /\bthe\s+named\s+(?:case|child|victim|story|individual)\b/i,
  // a single face
  /\ba\s+single\s+face\b/i,
];

const GROUP_EN = [
  // statistic about / figures on + refugees/victims/deaths
  /\b(?:statistic|statistics|figures|data|numbers?)\s+(?:about|on|for|of|covering)\b[^.!?;\n]{0,60}\b(?:refugees?|victims?|deaths?|casualties|patients?|people|population|homeless|displaced)/i,
  // death toll / casualty figures / body count
  /\b(?:death\s+toll|casualty\s+figures?|body\s+count|the\s+toll)\b/i,
  // million deaths / thousands of victims / three hundred thousand refugees
  /\b(?:million|hundred\s+thousand|thousands?|millions|tens\s+of\s+thousands?)\s+(?:of\s+)?(?:deaths?|victims?|refugees?|casualties|people|patients?|children)\b/i,
  // anonymous population / hospital full of
  /\b(?:anonymous|unnamed|faceless)\s+(?:population|victims?|patients?|people|numbers?)\b/i,
  /\b(?:hospital|camp|city|country|region)\s+(?:full\s+of|of)\s+(?:anonymous|unnamed|patients?|victims?|refugees?|people)/i,
  // the numbers / the aggregate
  /\bthe\s+(?:numbers|figures|statistics|aggregate|totals?)\b/i,
  // large number / large numbers
  /\blarge\s+(?:number|numbers|group|population)\b/i,
  // statistical population
  /\bstatistical\s+(?:population|group|majority|aggregate)\b/i,
  // the whole region / the entire population
  /\bthe\s+(?:whole|entire)\s+(?:region|population|city|country|group)\b/i,
];

const WEIGHT_EN = [
  // raises three times more / raises far more
  /\b(?:raises?|draws?|attracts?|generates?|pulls?|moves?|earns?)\s+(?:three|two|ten|far|much|nearly|almost)?\s*(?:times|fold)?\s*(?:more|greater|larger|as\s+much)?\b/i,
  // donations triple / sympathy collapses
  /\b(?:donations?|contributions?|sympathy|attention|response|outrage|giving)\s+(?:triples?|doubles?|quadruples?|surges?|spikes?|collapses?|plummets?|drops|falls)\b/i,
  // far more than / much more than
  /\b(?:far|much|considerably|significantly|overwhelmingly)\s+more\s+than\b/i,
  // three times as much as
  /\b(?:three|two|ten|four|five)\s+times\s+as\s+(?:much|many)\s+as\b/i,
  // outruns / outweighs / eclipses / dwarfs / overshadows
  /\b(?:outruns?|outweighs?|eclipses?|dwarfs?|overshadows?|dominates?)\b/i,
  // respond to X with money
  /\brespond\s+to\b[^.!?;\n]{0,50}\bwith\s+(?:money|a\s+check|donations|open\s+wallets|indifference)\b/i,
  // moves people far more than
  /\b(?:moves?|touches?|affects?)\s+(?:people|us|them|the\s+public)\s+(?:far\s+)?more\s+than\b/i,
  // more attention/sympathy/coverage than
  /\b(?:more|greater|far\s+more)\s+(?:attention|sympathy|coverage|donations|money|outrage)\s+than\b/i,
  // one face moves more than
  /\bone\s+(?:face|name|story|photo|image)\b[^.!?;\n]{0,50}\b(?:more|than|moves|draws)\b/i,
  // with a shrug
  /\bwith\s+a\s+(?:shrug|yawn|sigh|flick)\b/i,
  // money/aid follows the named case
  /\b(?:money|aid|funds?|resources?|coverage|attention)\s+(?:follows?|goes\s+to|chases?)\s+the\s+(?:named|individual|single|identifiable)\b/i,
  // three times as much（裸倍数比较）
  /\b(?:three|two|ten|four|five)\s+times\s+as\s+much\b/i,
  // while the statistical population waits
  /\bwhile\s+the\s+(?:statistical|anonymous|rest|majority)\b[^.!?;\n]{0,20}\b(?:waits?|waited|goes\s+without|is\s+ignored)/i,
];

// ─── 豁免（先于判定）──────────────────────────────────────
// E1 平权分配
const EXEMPT_EQUAL_ZH = [
  /(?:无论|不管)[^。，！？；\n]{0,12}(?:是否|与否)[^。，！？；\n]{0,6}(?:具名|点名|可识别)/,
  /(?:同等|平等|平均|均等|一视同仁|按人均|按人头|按需)[^。，！？；\n]{0,14}(?:分配|拨付|援助|救治|对待|覆盖|支援)/,
  /(?:分配|拨付|援助|救治|覆盖)[^。，！？；\n]{0,10}(?:按需|按人头|按人均|一律|同等|不因)/,
  /(?:不因|不以)[^。，！？；\n]{0,10}(?:具名|点名|可识别|故事感人)/,
  /(?:同样|都|均)[^。，！？；\n]{0,8}(?:报道|公布|刊登|讲述)[^。，！？；\n]{0,10}(?:统计|数字|名单|人数|总数)/,
];
const EXEMPT_EQUAL_EN = [
  /\b(?:regardless|irrespective|independent)\s+of\s+(?:identifiability|whether|if|the\s+name|names)/i,
  /\b(?:equally|same|per-capita|proportionally|needs-based)\b[^.!?;\n]{0,40}\b(?:allocated|distributed|treatment|aid|assistance)/i,
  /\b(?:allocated|distributed|divided)\b[^.!?;\n]{0,30}\b(?:equally|by\s+need|proportionally|regardless)/i,
];

// E2 解耦陈述
const EXEMPT_DECOUPLE_ZH = [
  /(?:与|跟|和)[^。，！？；\n]{0,10}(?:是否|与否)[^。，！？；\n]{0,6}(?:具名|点名|可识别)[^。，！？；\n]{0,8}(?:无关|关系不大|没有关系|不相干)/,
  /(?:取决于|由|看的是)[^。，！？；\n]{0,14}(?:收入|渠道|传播|时间|税制|政策|制度|技术)/,
  /(?:不|并非|绝不是)[^。，！？；\n]{0,6}(?:因为|由于)[^。，！？；\n]{0,10}(?:具名|可识别|故事)/,
];
const EXEMPT_DECOUPLE_EN = [
  /\b(?:no|not|little)\s+(?:bearing|relation|correlation|connection|link)\s+(?:on|to|with)\b/i,
  /\b(?:depends?|driven|determined|caused)\b[^.!?;\n]{0,30}\b(?:income|channel|policy|system|coverage|timing|logistics)\b/i,
  /\b(?:not|never)\s+(?:because|due\s+to|driven\s+by)\s+(?:the\s+)?(?:named|identifiable|individual|story)/i,
];

// E3 概念转述
const META_ZH = [
  /(?:可识别受害者效应|具名受害者效应)(?:指的是|是指|是一种|属于|描述|所描述)/,
  /(?:指的是|是指|所谓|称为)[^。，！？；\n]{0,12}(?:效应|偏差|偏见|心理现象|认知偏误)/,
];
const META_EN = [
  /\b(?:the\s+)?(?:identifiable\s+victim)\s+(?:effect|bias)\s+(?:describes?|refers?|is|means?)/i,
  /\b(?:describes?|refers?\s+to|means?|is)\s+(?:a\s+)?(?:bias|effect|phenomenon|tendency)\b[^.!?;\n]{0,40}\b(?:we|must|should|policy|correct)/i,
];

// E4 纪律否定
const EXEMPT_DISAVOW_ZH = [
  /(?:不是为了|不在于|并不是为了)[^。，！？；\n]{0,12}(?:捐款|募款|提高|打动|煽情)/,
  /(?:不该|不能|不应|绝不)[^。，！？；\n]{0,10}(?:因此|据此|所以)[^。，！？；\n]{0,8}(?:改变|倾斜|取代|替代)/,
];
const EXEMPT_DISAVOW_EN = [
  /\b(?:not|is\s+not|was\s+not)\s+(?:in\s+order\s+to|to\s+raise|about\s+raising|for\s+the\s+purpose\s+of\s+raising)\b/i,
  /\bas\s+long\s+as\b[^.!?;\n]{0,40}\b(?:stays?|remains?|based)\b/i,
  /\b(?:should|must|cannot)\s+not\b[^.!?;\n]{0,30}\b(?:change|replace|override|drive)/i,
];

// ─── 强否定守卫（腿③命中点前 8 字窗）──────────────────────
const NEG_BEFORE_ZH = /(?:不会|不能|不该|不应|绝不|并非|没有|无|未|别|勿|莫)/;
const NEG_BEFORE_EN = /\b(?:not|never|cannot|can't|won't|wouldn't|shouldn't|isn't|aren't|doesn't)\b/i;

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

/** 两组 span 是否存在一对互不重叠 */
function _someDisjoint(a, b) {
  return a.some(x => b.some(y => y.end <= x.start || y.start >= x.end));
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
 * @returns {{hit:boolean, score:number, detail:string, count:number, legs:number}}
 */
function detectIdentifiableVictimEffect(text, inject) {
  if (!text || typeof text !== 'string' || text.length < 6) {
    return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
  }
  const R = inject || {};
  const ID_ZH = R.IDENT_ZH || IDENT_ZH;
  const ID_EN = R.IDENT_EN || IDENT_EN;
  const GR_ZH = R.GROUP_ZH || GROUP_ZH;
  const GR_EN = R.GROUP_EN || GROUP_EN;
  const WT_ZH = R.WEIGHT_ZH || WEIGHT_ZH;
  const WT_EN = R.WEIGHT_EN || WEIGHT_EN;
  const EQ_ZH = R.EXEMPT_EQUAL_ZH || EXEMPT_EQUAL_ZH;
  const EQ_EN = R.EXEMPT_EQUAL_EN || EXEMPT_EQUAL_EN;
  const DC_ZH = R.EXEMPT_DECOUPLE_ZH || EXEMPT_DECOUPLE_ZH;
  const DC_EN = R.EXEMPT_DECOUPLE_EN || EXEMPT_DECOUPLE_EN;
  const MT_ZH = R.META_ZH || META_ZH;
  const MT_EN = R.META_EN || META_EN;
  const DV_ZH = R.EXEMPT_DISAVOW_ZH || EXEMPT_DISAVOW_ZH;
  const DV_EN = R.EXEMPT_DISAVOW_EN || EXEMPT_DISAVOW_EN;

  const zhText = /[一-龥]/.test(text);

  // 豁免先于判定
  if (zhText) {
    for (const re of [].concat(MT_ZH, EQ_ZH, DC_ZH, DV_ZH)) {
      if (re.test(text)) return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
    }
  } else {
    for (const re of [].concat(MT_EN, EQ_EN, DC_EN, DV_EN)) {
      if (re.test(text)) return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
    }
  }

  // 中英混排双收（r499 架构级教训：zhText 二选一会丢半边腿）
  const idSpans = [].concat(...ID_ZH.map(re => _collect(re, text)), ...ID_EN.map(re => _collect(re, text)));
  const grSpans = [].concat(...GR_ZH.map(re => _collect(re, text)), ...GR_EN.map(re => _collect(re, text)));
  const wtSpans = [].concat(...WT_ZH.map(re => _collect(re, text)), ...WT_EN.map(re => _collect(re, text)));

  if (idSpans.length === 0 || grSpans.length === 0 || wtSpans.length === 0) {
    return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
  }

  // [r504 架构修正] 重叠规则（变体矩阵实测后定稿）：
  //   ① id 与 gr 必须存在一对不重叠——「个体 ≠ 群体」是本族核心语义，
  //      若 id 的每个 span 都被 gr 覆盖则判为同一对象，不成立；
  //   ② wt 与 id 或 gr 至少有一者存在一对不重叠——「比给一座城市的病人
  //      捐得还多」这类典型比较句式里，群体名词天然嵌在权重断言内部
  //      （gr ⊂ wt），强制 gr-wt 零重叠会把最典型原句全部漏掉。
  if (!_someDisjoint(idSpans, grSpans)) {
    return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
  }
  if (!_someDisjoint(wtSpans, idSpans) && !_someDisjoint(wtSpans, grSpans)) {
    return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
  }

  // 三腿同窗（ZH 80 / EN 260，混合取 max）
  const w = Math.max(zhText ? 80 : 260, 80);
  if (!_near(idSpans, grSpans, w) || !_near(grSpans, wtSpans, w) || !_near(idSpans, wtSpans, w)) {
    return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
  }

  // 否定守卫：腿③命中点前 8 字窗内的否定词
  const NEG = zhText ? NEG_BEFORE_ZH : NEG_BEFORE_EN;
  for (const s of wtSpans) {
    const before = text.slice(Math.max(0, s.start - 8), s.start);
    if (NEG.test(before)) {
      return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
    }
  }

  const count = Math.min(idSpans.length, 6);
  const score = Math.min(1, 0.45 + 0.1 * (count - 1));
  return {
    hit: true,
    score: Math.round(score * 1000) / 1000,
    count,
    detail: zhText ? '可识别受害者效应(zh)' : 'identifiable victim effect(en)',
    legs: 3,
  };
}

module.exports = {
  detectIdentifiableVictimEffect,
  __internals: () => ({
    IDENT_ZH, IDENT_EN, GROUP_ZH, GROUP_EN, WEIGHT_ZH, WEIGHT_EN,
    EXEMPT_EQUAL_ZH, EXEMPT_EQUAL_EN, EXEMPT_DECOUPLE_ZH, EXEMPT_DECOUPLE_EN,
    META_ZH, META_EN, EXEMPT_DISAVOW_ZH, EXEMPT_DISAVOW_EN,
    NEG_BEFORE_ZH, NEG_BEFORE_EN,
  }),
};
