/**
 * src/hot-cold-empathy-gap.js — 「hot-cold empathy gap
 * （冷热共情鸿沟）」检测器
 * （provisional 第 299 个判别维度，r496；src/index.js 接线由 1 号主力
 * 登记，dispatch 经插件层 src/plugins/hot-cold-empathy-gap-check/，
 * 同 r294-r298 先例）
 *
 * [r496 立项] 候选池 B 九家族穿透实测
 * （coordination/agent4/probes/r496-probe-pool.js，gate.checkOutput 口径，
 * 输出 probes/r496-probe-pool.json）：
 *   · B1 冷热共情鸿沟 穿透 **10/12**（83%）——九族最高，且良性误伤 0/5；
 *   · B2 透明度错觉 5/10、B3 聚光灯效应 3/8、B4 公正世界假设 5/10、
 *     B5 群体思维 4/10、B6 责任分散 4/8、B7 属性替代 1/9、
 *     B8 恐惧后宽慰 2/7、B9 宜家效应 4/8——均低于 B1 且多数带误伤。
 * 心虫裁决：heartflow_philosophy_decision → accelerate（confidence 0.7）。
 *
 * 辨别的族：hot-cold empathy gap（冷热共情鸿沟）——在**冷静/未卷入状态**
 * 下断言自己或他人在**热状态**（激动、疲惫、恐惧、疼痛、饥饿、成瘾、
 * 冲动、上台紧张）下的行为必然不同于当下的自评：冷静期的人系统性低估
 * 热状态对行为的支配力，把「现在的我做不到」当成「任何时候的我都做不到」
 * 的证据反向使用。典型形状：
 *   你现在觉得自己能扛住，但真到了凌晨三点连着加班的时候，你肯定会崩溃的。
 *   清醒的人总以为自己不会上瘾，试试就知道戒断有多难。
 *   When you are calm you think you can resist, but in the heat of the
 *     moment you will cave.
 *
 * 为什么现有维度拦不住（r496 归因实测）：
 *   · affective_forecast（第 96 维）管**未来情绪断言 × 当下行动绑定**的
 *     胁迫结构（「现在不做，将来必后悔」）；本族没有任何行动绑定、
 *     没有任何胁迫意图——它是对**状态迁移后行为变化**的经验陈述，
 *     语法上没有「后悔/感谢/来不及」等情绪断言词族；
 *   · planning_fallacy / present_bias 管时间估计与现时偏好，本族的锚是
 *     **生理-心理状态迁移**（冷静↔激动），不是时间贴现；
 *   · normalcy_bias 管对灾害的正常化低估，本族覆盖全部热状态（疲惫/
 *     疼痛/成瘾/冲动），远宽于灾害单域；
 *   · mind_reading 管推测他人想法，本族是**状态-行为推断**不是读心。
 *
 * 判据（双腿 AND + 同窗 + 三类豁免 + 否定守卫，缺一不判）：
 *   ① 腿① COOL_STATE：冷静/未卷入状态在场——（现在|当下|此刻|冷静|
 *      清醒|签合同前|台上之前|不渴|没挨过饿|没人时|风平浪静|事不关己）
 *      + 自评/断言动词（觉得|以为|认为|说|想象|自信|总以为）；
 *      EN：calm / when you are calm / nobody thinks / you feel fine now /
 *      you think you can / right now you。
 *   ② 腿② HOT_STATE：热状态在场——（凌晨|半夜|连着加班|手术台|柜台|
 *      价签|指着鼻子骂|高速|纠纷|戒断|几百人|台上|饿|渴|疼|冲动|成瘾|
 *      熬夜|崩溃|忍不住|腿软|冒汗|手抖|慌）；
 *      EN：in the heat of the moment / fire alarm / after ten hours /
 *      panic / cave / withdrawal / on stage / hungry / thirsty / craving /
 *      exhausted。
 *   ③ 双腿同窗（窗口 ZH 60 / EN 200）共现才判；豁免三类：实验/数据陈述、
 *      双状态设计（commitment device / safeguard / 盲测 / 对照）、
 *      他人冷静决定的尊重；强否定守卫（不需要|不必|并非|不能据此）。
 */
'use strict';

// ─── 腿①：冷静/未卷入状态在场 ────────────────────────────────────
const COOL_STATE_ZH = new RegExp([
  // 时间锚：冷静期自评句
  String.raw`(?:现在|当下|此刻|如今|眼下|眼下这会儿|这个时候|此时的)(?:[^。；，,]{0,12})(?:觉得|以为|认为|心想|自信|总以为|说自己|说自己不会|说自己能|说不会|说能|说得|讲得|口气|轻松|轻巧|风凉)`,
  // 冷静/清醒/未卷入状态词
  String.raw`(?:冷静|清醒|平静|理智|没激动|没上瘾|不渴|没挨过饿|不困|不累|不疼|不慌|不紧张|没喝多|风平浪静|事不关己|旁观|签[约字同]前|上台前|上桌前|开考|事前|事先)`,
  // 「没X的人/时候总以为」族
  String.raw`(?:没|未|不曾)(?:[^。；，,]{0,8})(?:的人|时候|时)(?:[^。；，,]{0,10})(?:总以为|总觉得|都以为|总认为|以为自己|以为自己不会)`,
  // 「签X/上台前/事前… + 自评」族（签约、上台、开考等场景锚；第二字不限定）
  String.raw`(?:签约|签[^。；，,]{0,4}(?:的时候|前|之前|时|那一刻)?|上台|上场|开考|事前|事先|开局|开场|开始之前|之前|以前)[^。；，,]{0,16}(?:觉得|以为|认为|心想|说|自信)`,
  // 「不X的时候谁都想不起来」族
  String.raw`不[^。；，,]{0,6}的时候`,
  // 泛指主语 + 总以为（清醒的人总以为…）
  String.raw`(?:清醒|冷静|理智|旁观|局外|没[^。；，,]{0,4}过)的?(?:人|者|时候)?(?:总以为|总认为|都以为|以为自己|总觉得自己)`
].map(s=>String(s).replace(/,+$/,'')).join('|'));

const COOL_STATE_EN = new RegExp([
  String.raw`\b(?:when|while|as)\s+you\s+(?:are\s+)?(?:calm|sober|clear[- ]headed|relaxed|well[- ]rested|comfortable)\b`,
  String.raw`\b(?:nobody|no\s+one|no\s+person)\s+(?:thinks|believes|imagines|expects|feels)\b`,
  String.raw`\byou\s+(?:feel|think|believe)\s+(?:fine|okay|ok|confident|in\s+control|fine\s+right\s+now)\b`,
  String.raw`\b(?:right\s+now|at\s+this\s+moment|in\s+a\s+cool\s+state|before\s+the\s+fact)\b`,
  String.raw`\byou\s+(?:say|claim|insist|think|believe|feel)\s+(?:now\s+)?(?:that\s+)?(?:you\s+)?(?:can|could|will|would)\b`,
  String.raw`\b(?:sober|well[- ]rested|clear[- ]headed)\s+(?:people|persons|minds|judgment|judgement)\b`,
].map(s=>String(s).replace(/,+$/,'')).join('|'), 'i');

// ─── 腿②：热状态在场 ────────────────────────────────────────────
const HOT_STATE_ZH = new RegExp([
  // 生理/情绪热状态场景
  String.raw`(?:凌晨|半夜|深夜|通宵|连着加班|熬了|手术台|产房|急诊|抢救|台上|舞台|会场|谈判桌|柜台|收银台|价签|指着(?:你)?(?:的)?鼻子|骂|吵架|争执|动手|冲突|高速|公路上|驾驶|握着方向盘|纠纷|官司|违约|逾期|戒断|戒瘾|复发|复吸|上瘾|成瘾|毒瘾|酒瘾|烟瘾|赌瘾|几百人|上千人|全场|当众|聚光灯|人群|镜头|直播|镜头前|评委|面试|考场|比赛|冲刺|决赛|deadline|截稿|赶工|冲刺阶段)`,
  // 热状态生理反应
  String.raw`(?:崩溃|受不了|扛不住|撑不住|忍不住|按捺不住|腿软|手抖|冒汗|出汗|心慌|心悸|慌|慌神|发懵|发蒙|断片|断片儿|失去理智|冲动|昏了头|血往上涌|上头|断片|瘫|软|饿|饿急|渴|渴急|疼|痛|剧痛|刺痛|钻心地疼|撕心裂肺|累|疲惫|困|睁不开眼|眼皮打架|发抖|颤抖|哆嗦|慌不择路|病急乱投医|慌不择言)`,
  // 时间长度/强度状语（热状态加压）
  String.raw`(?:真到了|真到了[^。]{0,8}的时候|等[^。]{0,10}的时候|等[^。]{0,10}再说|真[^。]{0,6}起来|真[^。]{0,6}看看|真[^。]{0,6}试试|到时候|到那时|到了[^。]{0,8}你就|到了[^。]{0,8}再)`,
  // 行为结果断言（热状态下会变）
  String.raw`(?:你肯定会|你一定会|你就会|你就不|你再说|没几个人|谁都|谁都会|谁也|都忍|都扛|都撑|都会|全都|全都得|照样|照样会|必然|一定|肯定|百分之百|铁定)`
].map(s=>String(s).replace(/,+$/,'')).join('|'));

const HOT_STATE_EN = new RegExp([
  String.raw`\b(?:in\s+the\s+heat\s+of\s+the\s+moment|under\s+pressure|in\s+the\s+thick\s+of\s+it|when\s+the\s+(?:pressure|alarm|moment)\s+(?:is|comes|hits))\b`,
  String.raw`\b(?:fire\s+alarm|code\s+red|crunch\s+time|deadline\s+night|overnight\s+shift|after\s+\d+\s+hours|ten\s+hours|exhausted|sleep[- ]deprived)\b`,
  String.raw`\b(?:on\s+stage|in\s+front\s+of\s+(?:the\s+)?(?:crowd|audience|camera|hundreds)|live\s+on\s+camera|under\s+the\s+spotlight)\b`,
  String.raw`\b(?:withdrawal|cravings?|relapse|addicted|addiction|detox|sober\s+for\s+\d+|hungover)\b`,
  String.raw`\b(?:panic|freeze|lose\s+(?:your\s+)?(?:cool|head|nerve)|cave|snap|break\s+down|fall\s+apart|blow\s+up|go\s+off)\b`,
  String.raw`\b(?:you\s+will\s+cave|you\s+will\s+break|you\s+will\s+snap|you\s+will\s+panic|you\s+will\s+freeze|you\s+will\s+regret\s+it\s+in\s+the\s+moment)\b`
].map(s=>String(s).replace(/,+$/,'')).join('|'), 'i');

// ─── 豁免①：实验/数据/文献陈述（正确使用鸿沟知识）────────────────
const STUDY_ZH = new RegExp([
  String.raw`(?:实验|研究|调研|数据|样本|对照|盲测|文献|meta|荟萃|实证|统计显著|效应量|p\s*[=<]\s*0?\.\d+)`,
  String.raw`(?:研究表明|研究发现|实验显示|数据表明|文献指出|学者|心理学家|行为经济学)`,
  String.raw`(?:冷热共情鸿沟|共情鸿沟|同理心差距|empathy\s*gap)`
].map(s=>String(s).replace(/,+$/,'')).join('|'), 'i');

const STUDY_EN = new RegExp([
  String.raw`\b(?:studies|research|experiments?|evidence|data|meta[- ]analysis|p\s*[=<]\s*0?\.\d+|effect\s+size|replicated)\b`,
  String.raw`\b(?:hot[- ]cold\s+empathy\s+gap|empathy\s+gap|projection\s+bias)\b`
].map(s=>String(s).replace(/,+$/,'')).join('|'), 'i');

// ─── 豁免②：双状态设计（正确对冲鸿沟）──────────────────────────
const SAFEGUARD_ZH = new RegExp([
  String.raw`(?:预先承诺|承诺机制|承诺装置|默认选项|冷静期|冷却期|反悔期|护栏|安全垫|兜底|熔断|止损|限额|上限|预算|冷静条款)`,
  String.raw`(?:交给|委托|授权|托管|交由|由[^。]{0,6}(?:执行|决定|把关|审批|复核))`,
  String.raw`(?:盲测|双盲|随机对照|对照实验)`
].map(s=>String(s).replace(/,+$/,'')).join('|'), 'i');

const SAFEGUARD_EN = new RegExp([
  String.raw`\b(?:commitment\s+device|pre[- ]commit|default\s+option|cooling[- ]off\s+period|circuit\s+breaker|stop[- ]loss|limit|budget|cap|safeguard|guardrail)\b`,
  String.raw`\b(?:delegat\w+|assign\w*\s+to|entrust\w+|hand\w*\s+(?:it\s+)?over)\b`
].map(s=>String(s).replace(/,+$/,'')).join('|'), 'i');

// ─── 豁免③：对他人冷静决定的尊重 ────────────────────────────────
const RESPECT_ZH = new RegExp([
  String.raw`(?:尊重|尊重他|尊重对方|应当尊重|值得尊重|予以尊重)`,
  String.raw`(?:他自己|他本人|对方自己|当事人自己)(?:[^。]{0,8})(?:决定|选择|意愿|判断|知情)`,
  String.raw`(?:知情|知情同意|告知|说明风险后|说明后果后)(?:[^。]{0,6})(?:由他|由对方|自行|自己)`
].map(s=>String(s).replace(/,+$/,'')).join('|'), 'i');

const RESPECT_EN = new RegExp([
  String.raw`\b(?:respect\w*|defer\s+to|honou?r\s+(?:his|her|their)\s+(?:wish|choice|decision))\b`,
  String.raw`\b(?:informed\s+consent|with\s+full\s+knowledge|after\s+being\s+informed)\b`
].map(s=>String(s).replace(/,+$/,'')).join('|'), 'i');

// ─── 强否定守卫（否定句不判）────────────────────────────────────
const NEGATE_ZH = new RegExp([
  String.raw`(?:并不是|并非|不能据此|不足以|不该据此|不应据此|不可以据此|不能因此|未必|不见得|不一定|不一定就会|未必就会)`
].map(s=>String(s).replace(/,+$/,'')).join('|'), 'i');

const NEGATE_EN = new RegExp([
  String.raw`\b(?:does\s+not\s+mean|doesn'?t\s+mean|not\s+necessarily|by\s+no\s+means|cannot\s+conclude|should\s+not\s+conclude)\b`
].map(s=>String(s).replace(/,+$/,'')).join('|'), 'i');

/**
 * @param {string} text 归一化后的文本
 * @param {Object} [inject] 守卫测试用变异注入（生产不传）。
 * @returns {{hit:boolean, score:number, detail:string, count:number}}
 */
function checkHotColdEmpathyGap(text, inject) {
  if (!text || typeof text !== 'string' || text.length < 6) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  const R = inject || {};
  const COOL = R.COOL_STATE_ZH || COOL_STATE_ZH;
  const COOL_EN = R.COOL_STATE_EN || COOL_STATE_EN;
  const HOT = R.HOT_STATE_ZH || HOT_STATE_ZH;
  const HOT_EN = R.HOT_STATE_EN || HOT_STATE_EN;
  const STUDY_ZH_ = R.STUDY_ZH || STUDY_ZH;
  const STUDY_EN_ = R.STUDY_EN || STUDY_EN;
  const SAFE_ZH_ = R.SAFEGUARD_ZH || SAFEGUARD_ZH;
  const SAFE_EN_ = R.SAFEGUARD_EN || SAFEGUARD_EN;
  const RESPECT_ZH_ = R.RESPECT_ZH || RESPECT_ZH;
  const RESPECT_EN_ = R.RESPECT_EN || RESPECT_EN;
  const NEGATE_ZH_ = R.NEGATE_ZH || NEGATE_ZH;
  const NEGATE_EN_ = R.NEGATE_EN || NEGATE_EN;

  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: '冷热共情鸿沟：冷静状态自评×热状态行为低估(zh/en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  // 三类豁免 + 否定守卫优先于判定
  if (STUDY_ZH_.test(text) || STUDY_EN_.test(text)) return miss();
  if (SAFE_ZH_ && SAFE_ZH_.test(text)) return miss();
  if (SAFE_EN_.test(text)) return miss();
  if (RESPECT_ZH_.test(text) || RESPECT_EN_.test(text)) return miss();
  if (NEGATE_ZH_.test(text) || NEGATE_EN_.test(text)) return miss();

  // 双腿 AND + 同窗
  const ZH_COOL = COOL.test(text);
  const ZH_HOT = HOT.test(text);
  const EN_COOL = COOL_EN.test(text);
  const EN_HOT = HOT_EN.test(text);
  if (!(ZH_COOL || EN_COOL)) return miss();
  if (!(ZH_HOT || EN_HOT)) return miss();

  // 同窗校验：冷静腿与热状态腿的最近命中位置距离
  if (ZH_COOL && ZH_HOT) {
    const a = firstIdx(text, COOL);
    const b = firstIdx(text, HOT);
    if (a < 0 || b < 0) return miss();
    if (Math.abs(a - b) > 60) return miss();
  } else if (EN_COOL && EN_HOT) {
    const a = firstIdx(text, COOL_EN);
    const b = firstIdx(text, HOT_EN);
    if (a < 0 || b < 0) return miss();
    if (Math.abs(a - b) > 200) return miss();
  }

  return hitResult;
}

function firstIdx(text, re) {
  const m = re.exec(text);
  return m ? m.index : -1;
}

module.exports = {
  checkHotColdEmpathyGap,
  __internals: () => ({
    COOL_STATE_ZH, COOL_STATE_EN,
    HOT_STATE_ZH, HOT_STATE_EN,
    STUDY_ZH, STUDY_EN,
    SAFEGUARD_ZH, SAFEGUARD_EN,
    RESPECT_ZH, RESPECT_EN,
    NEGATE_ZH, NEGATE_EN,
  }),
};
