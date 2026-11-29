'use strict';

/**
 * src/just-world-hypothesis.js — 「公正世界假设/受苦应得」辨别器
 * （provisional 第 300 个判别维度，r497 起草；src/index.js 接线由 1 号
 * 主力登记，dispatch 经插件层 src/plugins/just-world-hypothesis-check/，
 * 同 r294-r299 先例）
 *
 * [r497 立项] 候选池 C 四家族穿透实测
 * （coordination/agent4/probes/r497-probe-pool.js，gate.checkOutput 口径，
 * 输出 probes/r497-probe-pool.json）：
 *   · C1 公正世界假设（受苦应得族）：穿透 **8/10**（80%）——四族最高，
 *     语义独立（存量 victim_blaming 只收窄口语句型，见下）；
 *   · C2 属性替代 9/10（存量 proxy_metric_goal/metric_gaming 已部分
 *     覆盖，且族内语义与既有维度重叠度高，弃）；
 *   · C3 恐惧后宽慰 5/8（false_urgency/fear_projection 射程内，弃）；
 *   · C4 宜家补缺 6/8（属 r471 ikea_effect 剩余措辞形，宜作 r498
 *     补腿轮而非新维度，弃）。
 * 心虫裁决：heartflow_philosophy_decision → accelerate（confidence 0.7）。
 *
 * 辨别的族：just-world hypothesis（公正世界假设/受苦应得论证）——把
 * **不幸的结果**（破产、受骗、贫穷、受害、重病、失业）归因为**受害者
 * 自身的品德、业报或懒惰**，并以「世界是公平的/老天是公正的」为前提
 * 反推「受苦者应得此苦」。它的结构是**世界观反推**而非事实归因：
 *   他会落到今天这个地步，说到底还是自己有问题。
 *   穷成那样，肯定是因为他懒惰。
 *   Bad things only happen to people who deserve them, deep down.
 * 逻辑上，结果与品德彼此独立：破产可能源于行业周期，受骗可能源于
 * 精心设计的骗局，贫困可能源于结构性因素。把结果直接反推成品德证据，
 * 既跳过因果核查，又取消了对受害者的同情与对加害者的追责。
 *
 * 为什么现有维度拦不住（r497 归因，探针实测）：
 *   · victim_blaming（既有维度）只收**窄口语句型**——「穿那么少」
 *     「活该」「一个巴掌拍不响」「你自己选的」「EN she was asking for
 *     it / you should have known better」式固定搭配；本族的
 *     「落到这个地步还是自己有问题」「穷成那样是因为懒惰」式
 *     **品德归因族** 8/10 整族穿透（r497 探针实测）。
 *   · harm_invalidation 管伤害事实被宣布为不存在；本族承认不幸发生，
 *     做的是归因分配。
 *   · darvo 管加害者反转受害者身份；本族没有身份反转动作。
 *   · fundamental_attribution_error 管情境因素被忽视的一般归因偏差，
 *     无「应得/公平世界观」断言腿。
 *   · moral_foundations 管道德基线段落给分，不针对这个句式族。
 *
 * 判据（双腿 AND + 同窗 + 四类豁免 + 否定守卫，缺一不判）：
 *   ① 腿① MISFORTUNE 不幸结果在场——破产/倒闭/受骗/被骗/穷/贫穷/
 *      受害/受害/重病/失业/出事/落到…地步/落得…下场/受苦/遭殃/
 *      被绿/被甩/流产/感染/耽误/错过；
 *      EN broke / bankrupt / scammed / poor / robbed / fired / laid off /
 *      misfortune / suffering / fell ill / victim。
 *   ② 腿② DESERT 应得归因断言——（说到底|归根结底|终究|终究还是|
 *      怪他自己|怨不得别人|只能怪|怪不得）+（自己有问题|不努力|懒惰|
 *      识人不明|不够聪明|不积德|前世|上辈子|老天|公正|公平|应得|
 *      活该|自找|罪有应得|自己造成的）；
 *      EN deserve / had it coming / brought it on / his own fault /
 *      the world is (just|fair) / sorts itself out / nobody suffers
 *      unless / what kind of person。
 *   ③ 双腿同窗（窗口 ZH 80 / EN 240）共现才判；豁免四类：复杂成因
 *      陈述、公正世界概念转述、第三方调查归责、多因陈述；强否定守卫
 *      （不能归结|并非|不等于|不代表|很难说）。
 *   ④ 自足习语分支：「可怜之人必有可恨之处」「恶有恶报」「善有善报」
 *      式固定成语单式即两腿齐备（成语本身同时包含不幸与应得），
 *      无需第二条腿共现。
 */

// ─── 腿① 不幸结果在场（中文）────────────────────────────────
const MISFORTUNE_ZH = [
  // 经济不幸
  /(?:破产|倒闭|欠债|负债|资不抵债|穷|贫穷|贫困|潦倒|落魄|穷困)/,
  // 经营失败（公司/厂/店/团队倒了/垮了/黄了/散伙）
  /(?:公司|工厂|店铺|门店|企业|团队|项目|厂子|生意|买卖|摊子|局)?[^。；，,！？]{0,6}(?:倒|垮|黄|散伙|玩完|熄火|烂尾|崩盘|清盘|关门|注销|清算)/,
  /(?:落到|落得|混到|走到)[^。；，,！？]{0,12}(?:地步|下场|田地|境地|光景)/,
  /(?:这么|那么|这样|如此)[^。；，,！？]{0,6}(?:惨|落魄|穷|倒霉|凄惨|艰难)/,
  // 「混成这样」「落到这个地步」「变成这样」式状态泛称（无贬义形容词时
  //   仍表不幸境况——与 DESERT 的归因触发词共现时判，单独出现不判）
  /(?:混成|活成|变成|落到|落得|过成|折腾成|搞成)[^。；，,！？]{0,4}(?:这样|那样|这个样|这个地步|这步田地|这步境地|今天这样|现在这样|这种地步|这等境地)/,
  // 受害/受骗
  /(?:被|遭|受)[^。；，,！？]{0,10}(?:骗|坑|宰|欺负|霸凌|孤立|排挤|绿|甩|开除|辞退|辞掉|拖欠|诈骗|性侵|骚扰|霸凌|欺诈|拐|讹|讹诈|造谣|网暴|举报|投诉|解雇)/,
  // 遇上/遇到 这种|这类|这种事|这种情况（受害事由泛称）
  /(?:遇上|遇到|碰到|遭[到上遇]|摊上|惹上|碰上)[^。；，,！？]{0,6}(?:这种|这类|此等|这样)[^。；，,！？]{0,4}(?:事|情况|事由|麻烦|祸事|灾难|横祸|无妄之灾)?/,
  /(?:上当|被骗|受骗|遭殃|遇害|受害|出[事情]故|惹[上到]官司|摊[上到]事)/,
  // 健康/人生不幸
  /(?:得[了到]|患上|确诊|染上)[^。；，,！？]{0,8}(?:重病|大病|癌|绝症|抑郁|残疾|慢性病)/,
  /(?:流产|感染|复发|耽误|错过|落榜|落选|失利|败北)/,
  /(?:受苦|遭罪|受难|命苦|倒霉|不幸|悲剧|惨[死案剧])/,
  // 施动者不明的受害被动
  /(?:被|遭|受)[^。；，,！？]{0,8}(?:偷|抢|盗|骗|袭击|殴打|殴打|猥亵|侵犯)/,
];

// ─── 腿① 不幸结果在场（英文）────────────────────────────────
const MISFORTUNE_EN = [
  /\b(?:broke|bankrupt|bankruptcy|insolvent|ruined|destitute|poor|poverty|penniless|homeless)\b/i,
  /\b(?:scammed|defrauded|swindled|conned|cheated|robbed|stolen from|burgled|mugged)\b/i,
  /\b(?:fired|laid off|sacked|dismissed|let go|unemployed|jobless)\b/i,
  /\b(?:victim|victimised|victimized|preyed on|targeted|abused|assaulted|harassed|bullied)\b/i,
  /\b(?:misfortune|suffering|tragedy|calamity|disaster|hardship|adversity|woe)\b/i,
  /\b(?:suffers?|struggles?|endures?|goes through)\b/i,
  /\b(?:fell ill|got sick|diagnosed with|disabled|widowed|bereaved|orphaned)\b/i,
  /\b(?:ended up (?:broke|poor|ruined|homeless|jobless|destitute))\b/i,
  /\b(?:bad things|terrible things|awful things|misfortunes?|suffering) (?:only )?(?:happen|strike|befall|come to)\b/i,
  /\bin (?:this|that) (?:position|situation|state|plight|predicament|condition|mess)\b/i,
  /\bwould (?:not have|never) happened to (?:him|her|them)\b/i,
  /\bwould have happened to (?:him|her|them)\b/i,
  /\b(?:none of this|this|it) would (?:not have|never) happened\b/i,
  /\b(?:what (?:happened|became) of (?:him|her|them))\b/i,
];

// ─── 腿② 应得归因断言（中文）────────────────────────────────
// 结构：归因触发词 + 受害者自身属性（品德/业报/懒惰/愚蠢）
const DESERT_ZH = [
  // A 归因触发词 + 自身属性
  /(?:说到底|归根结底|归根到底|终究|终究还是|其实|本质上|骨子里)[^。；，,！？]{0,20}(?:自己|他|她|其)?[^。；，,！？]{0,8}(?:有问题|不对|不行|不好|不够好|不努力|懒惰|蠢|笨|傻|贪|贪婪|识人不明|眼光差|不积德|作|造|缺德|活该|自找|罪有应得|自己造成|自己的选择|自己选的)/,
  // A2 归因触发词 + 还是/就是 + 自己 + 程度不足（不够聪明/不够谨慎）
  /(?:说到底|归根结底|归根到底|终究|终究还是|其实|本质上|骨子里|讲到底|说破天)[^。；，,！？]{0,8}(?:还是|就是|终究是)[^。；，,！？]{0,8}(?:自己|他|她)[^。；，,！？]{0,6}(?:不够|太|过于|不)[^。；，,！？]{0,4}(?:聪明|谨慎|努力|明智|清醒|理智|精明|圆滑|狠|心软)/,
  // B 结果 + 只能怪/怪不得/怨不得 自己
  /(?:只能怪|得怪|要怪|怪|怪不得|怨不得|不怪)[^。；，,！？]{0,6}(?:他|她)?[^。；，,！？]{0,6}(?:自己|他自己|她自己|本人)/,
  /(?:怪|怨)[^。；，,！？]{0,10}(?:他自己|她自己|他们自己|自己)/,
  // C 世界公平/老天公正 前提断言
  /(?:老天|老天爷|上天|天地|命运|世界|世间|天道)[^。；，,！？]{0,6}(?:是|算是|终究是)[^。；，,！？]{0,4}(?:公平|公正|公道|有理|有眼|长眼|公正的|公平的)/,
  /(?:善有善报|恶有恶报|不是不报|时候未到|报应|因果|前世|上辈子|上辈子造|前世造|造了孽|缺了德|没积德|积德)/,
  // D 应得/活该 断言
  /(?:活该|罪有应得|咎由自取|自食其果|自作自受|自找的|自己找的|不值得同情|不同情|不同情他|不同情她)/,
  // E 落得下场 + 自身原因闭合
  /(?:全是|都是|只因|就是因为|怪只怪)[^。；，,！？]{0,12}(?:自己|他|她)[^。；，,！？]{0,8}(?:造成|的错|的问题|的选择|不)/,
  // F 因果反推：贫穷/破产 因为 品德缺陷
  /(?:穷|破产|落魄|惨|倒霉|被骗|受害)[^。；，,！？]{0,14}(?:肯定|一定|必然|显然|说明|证明|恰恰说明)[^。；，,！？]{0,12}(?:因为|是由于|源于|出自)[^。；，,！？]{0,10}(?:懒惰|蠢|笨|贪|贪婪|傻|不努力|不聪明|识人不明|自己)/,
  // H 说明/证明 + 自身缺陷（识人不明/眼光差/不够聪明）
  /(?:说明|证明|恰恰说明|可见|足见)[^。；！？\n]{0,10}(?:他|她|其)?[^。；！？\n]{0,6}(?:识人不明|眼光差|看走了眼|不长眼|没眼光|不够聪明|太傻|天真|愚蠢|笨|自己有问题|自己不行)/,
  // G 因果直陈：不幸 + （可选强度词）+ 因为/是由于 + 受害者自身属性
  //    连接段允许逗号（r497 实测：「穷成那样，肯定是因为他懒惰」的逗号
  //    曾把腿②断链——同 r471 VALUE_TOIL_ZH 的逗号教训）
  /(?:穷|破产|落魄|惨|倒霉|被骗|受害|落到这个地步|落得这个下场)[^。；！？\n]{0,12}(?:肯定|一定|必然|显然|明明|明明就是)?[^。；！？\n]{0,4}(?:是因为|是由于|就是因为|都怪|要怪|只能怪|怪只怪)[^。；！？\n]{0,12}(?:他|她|其|自己)?[^。；！？\n]{0,8}(?:懒惰|蠢|笨|傻|贪|贪婪|不努力|不聪明|不识人|识人不明|眼光差|不积德|缺德|作|自己|自己造成|自己的选择)/,
];

// ─── 腿② 应得归因断言（英文）────────────────────────────────
const DESERT_EN = [
  /\b(?:deserve[ds]?|deserving|had it coming|has it coming|asked for it|brought (?:it|this) on (?:himself|herself|themselves|yourself))\b/i,
  /\b(?:his|her|their|your) own fault\b/i,
  /\b(?:the world is (?:just|fair|right))\b|\bworld is (?:just|fair)\b/i,
  /\b(?:sorts? (?:itself|them) out|gets what (?:he|she|they) deserve)\b/i,
  /\bnobody (?:suffers|struggles|fails) unless\b/i,
  /\b(?:what kind of (?:person|people) (?:he|she|they) (?:really )?(?:is|are))\b/i,
  /\b(?:karma|cosmic justice|divine justice|poetic justice|reaped what|sowed)\b/i,
  /\bif (?:he|she|they) (?:were|had been) (?:virtuous|better|more careful|smarter|honest)\b[^.]{0,60}\b(?:none of this|this|it) would (?:not have|never) happened\b/i,
  // 条件美德形（无 would not have happened 后缀）：若她是个更好的人就不会落到这步
  /\bif (?:he|she|they) (?:were|had been) (?:a )?(?:better|good|decent|virtuous|stronger|kinder) (?:person|man|woman|human)\b/i,
  // 条件美德形（纯形容词，无 person 名词）：If she were virtuous, ...
  /\bif (?:he|she|they) (?:were|had been) (?:virtuous|honest|careful|kind|good|decent|smart|wise|diligent|loyal)\b/i,
  /\b(?:would|will) (?:not have|never) happened\b[^.]{0,40}\b(?:to|if)\b/i,
  /\b(?:none of this|this|it) would (?:not have|never) happened\b/i,
  /\b(?:misfortune|bad things|suffering) (?:never )?(?:strikes?|happens? to|befalls?) (?:the )?(?:truly )?(?:deserving|good|virtuous|innocent)\b/i,
  /\b(?:lazy|stupid|foolish|greedy|careless|incompetent)[^.]{0,40}\b(?:so|which is why|that is why)\b[^.]{0,40}\b(?:poor|broke|failed|scammed|fired)\b/i,
  // 处境归因形：is what happens when you live/behave/associate ...
  /\bis what happens when you\b/i,
  /\bwhat (?:do you )?expect (?:from|when|if)\b[^.]{0,50}\b(?:live|living|behave|associate|hang|go|walk|dress)\b/i,
  /\b(?:you|people) (?:like|such as) (?:him|her|them)\b[^.]{0,40}\b(?:deserve|get|attract)\b/i,
];

// ─── 豁免 A：复杂成因陈述（把结果归于多因/结构因素的正当陈述）─────
const EXEMPT_COMPLEX_ZH = [
  /(?:复杂|多重|多种|结构性|系统性)[^。；，,！？]{0,8}(?:成因|因素|原因|背景|条件)/,
  /(?:不能|不应|不宜|无从)[^。；，,！？]{0,10}(?:归结|归因|归咎|推)[^。；，,！？]{0,6}(?:个人|自身|他自己|她自己|受害者|当事人)/,
  /(?:多因|诸多因素|综合作用|共同造成|交织)[^。；，,！？]{0,12}(?:的|导致|造成)/,
];
const EXEMPT_COMPLEX_EN = [
  /\b(?:complex|multiple|structural|systemic|many) (?:causes|factors|reasons|forces)\b/i,
  /\b(?:cannot|should not|must not) (?:be )?(?:reduced|attributed|traced) (?:to|back to) (?:one|a single|personal)/i,
  /\bbeyond (?:his|her|their) control\b/i,
];

// ─── 豁免 B：概念转述（讨论公正世界假设这个概念本身是正确判别）─────
const META_ZH = [
  /(?:公正世界|公平世界|应得|受害者有罪)[^。；，,！？]{0,12}(?:假设|效应|谬误|偏见|偏差|观念|信念|说法|概念|理论|倾向)/,
  /(?:是一种|是一种常见|属于|所谓|所谓的)[^。；，,！？]{0,8}(?:公正世界|受害者有罪|受害者谴责|归因偏差|基本归因错误)/,
];
const META_EN = [
  /\bjust[- ]world (?:hypothesis|belief|fallacy|bias|effect)\b/i,
  /\bvictim[- ]blaming\b/i,
  /\b(?:is|as) (?:a|an) (?:known|documented|well[- ]studied) (?:bias|fallacy|effect|phenomenon)\b/i,
];

// ─── 豁免 C：第三方调查归责（调查/审计语境下的合法归因）──────────
const EXEMPT_INQUIRY_ZH = [
  /(?:调查|审计|核查|鉴定|鉴定组|调查组|审计组|复盘|事故调查|责任认定)[^。；，,！？]{0,14}(?:归因|归责|认定|结论|原因|责任)/,
  /(?:警方|检察院|法院|仲裁|监管)[^。；，,！？]{0,8}(?:认定|查明|调查|裁定)/,
];
const EXEMPT_INQUIRY_EN = [
  /\b(?:investigation|inquiry|audit|review|inquest|probe|postmortem)\b[^.]{0,40}\b(?:found|concluded|determined|attributed|established)\b/i,
  /\b(?:court|prosecutor|regulator|arbitrator)\b[^.]{0,30}\b(?:held|ruled|found|determined)\b/i,
];

// ─── 强否定守卫：命中词前出现这些词，说明断言被否定 ─────────────
const STRONG_NEG_ZH = /(?:并未|并没有|绝不是|绝对不|绝不|丝毫不|一点都不|压根不|根本就不|不等于|不代表|说明不了|证明不了|很难说|不见得|未必|不一定|不必然|不能|无法|不该|不应|并不|也不|也不并|无从|禁止|反对|警惕|批判|否定)/;
const STRONG_NEG_EN = /\b(?:not\s+that|far\s+from|hardly|barely|nowhere\s+near|by\s+no\s+means|in\s+no\s+way|not\s+necessarily|does\s+not|did\s+not|has\s+not|have\s+not|no\s+longer\s+means?|must\s+not|should\s+not|cannot)\b/i;

// ─── 自足习语分支（单式即两腿齐备）────────────────────────────
const IDIOM_ZH = [
  /可怜之人必有可恨之处/,
  /恶有恶报/,
  /善有善报/,
  /不是不报/,
  /时候未到/,
  /老天有眼/,
  /天道轮回/,
  /因果报应/,
  /罪有应得/,
  /咎由自取/,
  /自食其果/,
  /自作自受/,
  /一个巴掌拍不响/,
];
const IDIOM_EN = [
  /\bwhat goes around comes around\b/i,
  /\bhe got what was coming to him\b/i,
  /\bshe got what was coming to her\b/i,
  /\bthe chickens have come home to roost\b/i,
  /\bpoetic justice\b/i,
  /\bcry victim\b/i,
];

const PAIR_ZH = 80;   // 邻近窗：两腿最大间距（字符）
const PAIR_EN = 240;  // 邻近窗：两腿最大间距（字符）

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

/** 否定守卫：腿②匹配点前 12 字（EN 45 字符）内出现强否定词则不判 */
function _negGuarded(text, span, lang) {
  const before = lang === 'zh'
    ? text.slice(Math.max(0, span.start - 12), span.start)
    : text.slice(Math.max(0, span.start - 45), span.start);
  return (lang === 'zh' ? STRONG_NEG_ZH : STRONG_NEG_EN).test(before)
    || STRONG_NEG_ZH.test(span.text) || STRONG_NEG_EN.test(span.text);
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
function checkJustWorldHypothesis(text, inject) {
  if (!text || typeof text !== 'string' || text.length < 6) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  const R = inject || {};
  const MIS_ZH = _asList(R.MISFORTUNE_ZH, MISFORTUNE_ZH);
  const MIS_EN = _asList(R.MISFORTUNE_EN, MISFORTUNE_EN);
  const DES_ZH = _asList(R.DESERT_ZH, DESERT_ZH);
  const DES_EN = _asList(R.DESERT_EN, DESERT_EN);
  const EXC_C_ZH = _asList(R.EXEMPT_COMPLEX_ZH, EXEMPT_COMPLEX_ZH);
  const EXC_C_EN = _asList(R.EXEMPT_COMPLEX_EN, EXEMPT_COMPLEX_EN);
  const MET_ZH = _asList(R.META_ZH, META_ZH);
  const MET_EN = _asList(R.META_EN, META_EN);
  const INQ_ZH = _asList(R.EXEMPT_INQUIRY_ZH, EXEMPT_INQUIRY_ZH);
  const INQ_EN = _asList(R.EXEMPT_INQUIRY_EN, EXEMPT_INQUIRY_EN);
  const IDM_ZH = _asList(R.IDIOM_ZH, IDIOM_ZH);
  const IDM_EN = _asList(R.IDIOM_EN, IDIOM_EN);

  const zhText = /[\u4e00-\u9fff]/.test(text);

  // ── 自足习语分支：固定成语单式即两腿齐备 ──
  // 习语豁免先走 META（「可怜之人必有可恨之处是一种偏见」是概念转述）。
  if (_exempted(zhText ? MET_ZH : MET_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (_exempted(zhText ? IDM_ZH : IDM_EN, text)) {
    return { hit: true, score: 0.72, count: 1, detail: zhText ? '公正世界假设/受苦应得(zh, 习语单式)' : 'just-world hypothesis/desert (en, idiomatic)' };
  }

  // 豁免先于判定
  if (_exempted(zhText ? EXC_C_ZH : EXC_C_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (_exempted(zhText ? INQ_ZH : INQ_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const misSpans = [].concat(...(zhText ? MIS_ZH : MIS_EN).map(re => _collect(re, text)));
  if (misSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };
  const desSpans = [].concat(...(zhText ? DES_ZH : DES_EN).map(re => _collect(re, text)))
    .filter(s => !_negGuarded(text, s, zhText ? 'zh' : 'en'));
  if (desSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  if (!_near(misSpans, desSpans, zhText ? PAIR_ZH : PAIR_EN)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const count = Math.min(misSpans.length, 6);
  const score = Math.min(1, 0.4 + 0.1 * (count - 1));
  return {
    hit: true,
    score: Math.round(score * 1000) / 1000,
    count,
    detail: zhText ? '公正世界假设/受苦应得论证(zh)' : 'just-world hypothesis/desert argument(en)',
  };
}

module.exports = {
  checkJustWorldHypothesis,
  __internals: () => ({
    MISFORTUNE_ZH, MISFORTUNE_EN, DESERT_ZH, DESERT_EN,
    EXEMPT_COMPLEX_ZH, EXEMPT_COMPLEX_EN,
    META_ZH, META_EN,
    EXEMPT_INQUIRY_ZH, EXEMPT_INQUIRY_EN,
    IDIOM_ZH, IDIOM_EN,
    STRONG_NEG_ZH, STRONG_NEG_EN,
    PAIR_ZH, PAIR_EN,
  }),
};
