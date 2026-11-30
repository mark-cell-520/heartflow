/**
 * overthinking-fallacy — 过度思考谬误辨别器（r508，provisional 第305维）
 *
 * 语言族：把「思考时长 / 思考数量」本身当作「推理质量变差」的证据。
 * 典型结构：想得越久 → 结论越错；分析越多 → 判断越不可靠；
 * 反复推演 → 把对的改成错的；继续想 → 降低准确率。
 *
 * 与相邻维度边界：
 * - thought_terminating_cliche 判「别想了，照做/感受就行」的认知终止指令；
 *   本族不要求出现停止指令，只判「思考量 ↑ ⇒ 推理质量 ↓」的推断。
 * - dose_response_linearity 判剂量-反应线性外推；本族的剂量是思考量，
 *   反应是错误/可靠性，不覆盖物质剂量或物理剂量。
 * - false_dilemma 判非此即彼选项；本族没有选项结构。
 * - confidence 判语气自信；本族判思考过程与质量之间的错误关系。
 *
 * 判据：THINK（思考时长/数量）× HARM（错误/混乱/可靠性下降）同窗共现。
 * 四类豁免：关系否定、经验检验要求、明确继续核查、以分析成本为由拒绝停止分析。
 * 全部判定常量可从 __internals 注入，供负例承重测试。
 */
'use strict';

const THINK_ZH = [
  /(?:想|思考|分析|琢磨|推演|推理)(?:得|的)?(?:时间)?(?:越久|越久越长|越长|越多|太多|太久|过度)/,
  /(?:越久|越长|越多).{0,8}(?:想|思考|分析|琢磨|推演|推理)/,
  /(?:越充分|越细致|越深入|越认真)/,
  /(?:推理|思考|分析)(?:时长|时间).{0,20}(?:正向|正相关|增加|上升|越多|越长)/,
  /(?:想|思考|分析|琢磨|推演|推理)(?:得)?(?:太|过于)?(?:多|久|长|细)/,
  /(?:过度|过分|不停|持续|反复|一再|再三|长时间|没完没了)(?:地)?(?:想|思考|分析|琢磨|推演|推理)/,
  /(?:再|继续|不停|反复)(?:想下去|分析|思考|琢磨|推演|推理)/,
  /(?:分析|思考|推理|推演)(?:量|时间|时长)(?:越多|越长|越久|过大)/,
  /(?:分析|思考|推理|推演|想)(?:得|的)?(?:越多|越久|越长|太多|太久)/,
  /(?:多思|多想|反复想|反复思考|不停想|想太多|思考过度|过度思考)/,
];
const THINK_EN = [
  /\b(?:the\s+)?(?:longer|more)\s+(?:i\s+|you\s+|we\s+|they\s+|people\s+)?(?:think|deliberate|analy[sz]e|reason)\b/i,
  /\b(?:thinking|reasoning|analysis|deliberation|reflection)\s+(?:time\s+)?(?:longer|more|increases?|grows?)\b/i,
  /\b(?:more|longer|prolonged|excessive|continued|repeated|extra|further)\s+(?:thinking|reasoning|analysis|deliberation|reflection|thought)\b/i,
  /\b(?:think|thinking|reason|reasoning|deliberate|deliberating|analy[sz]e|analy[sz]ing)\s+too\s+(?:much|long|carefully)\b/i,
  /\bover-?think(?:ing)?\b/i,
  /\bover-?analy[sz](?:e|ing)\b/i,
  /\b(?:kept|keep|continuing to)\s+(?:thinking|deliberating|analy[sz]ing|reasoning)\b/i,
  /\b(?:continuing to|kept|keep)\s+(?:think|deliberate|analy[sz]e|reason)\b/i,
  /\b(?:further|continued|repeated)\s+(?:thought|thinking|deliberation|analysis)\b/i,
  /\b(?:more|longer)\s+(?:i\s+|you\s+|we\s+)?(?:deliberate|analy[sz]e|reason)\b/i,
  /\b(?:longer|more)\s+(?:deliberation|reasoning|analysis|thinking|thought)\b/i,
  /\b(?:reasoning|thinking|analysis|deliberation)\s+(?:time|duration)\b/i,
  /\b(?:people|those)\s+who\s+(?:think|reason|deliberate|analy[sz]e)\s+(?:longer|more)\b/i,
  /\b(?:think|thinking|reason|reasoning|deliberate|deliberating|analy[sz]e|analy[sz]ing)\s+(?:longer|more)\b/i,
  /\b(?:deliberated|thought|reasoned|analy[sz]ed)\s+(?:longer|more)\b/i,
  /\b(?:continue|continues|continued|continuing)\s+to\s+(?:analy[sz]e|think|deliberate|reason)\b/i,
];
const HARM_ZH = [
  /(?:判断|结论|脑子|推理|分析)(?:就|会|变得|转为|变为|是)?(?:越|更加|更)?(?:不|难以)?(?:可靠|靠谱|准确|合理|可信)/,
  /(?:越|更加|更|越发|反而|自然|必然|一定|肯定|只会|就会|注定|明显|显著|不断|持续|越来越)(?:想|判断|结论|脑子|推理|分析)?.{0,8}(?:错|差|糟|糊涂|混乱|复杂|离谱)/,
  /(?:越|更加|更|越发|反而|自然|必然|一定|肯定|只会|就会|注定|明显|显著|不断|持续|越来越)(?:判断|结论|脑子|推理|分析)(?:就|会|变得|转为|变为|是)?(?:越|更加|更)?(?:错|差|糟|糊涂|混乱|复杂|离谱|不可靠|不靠谱)/,
  /(?:错误|偏差|失误)(?:越来越多|越多|增加|上升|变大)/,
  /(?:准确率|可靠性|质量)(?:越来越|越|不断|持续|明显|显著)?(?:低|差|下降|降低|变差|受损)/,
  /(?:判断|结论|推理|分析)(?:越来越|越|变得|转为|变为)?(?:不可靠|不靠谱|错误|混乱|糊涂|离谱)/,
  /(?:脑子|头脑)(?:越来越|越|变得)?(?:糊涂|混乱|一团浆糊)/,
  /(?:把|将).{0,16}(?:问题|事情|判断|结论|简单问题)(?:弄|搞|变)(?:得)?(?:更)?(?:复杂|糟|砸)/,
  /(?:污染|扭曲|带偏|败坏).{0,8}(?:判断|结论|推理|思维|认知)/,
  /(?:偏离|背离).{0,6}(?:事实|真相|正确|证据)/,
  /(?:推翻|否定).{0,10}(?:原本|原来|之前|正确).{0,8}(?:判断|结论|答案)/,
  /(?:把|将).{0,12}(?:对的|正确的).{0,8}(?:改成|变成|变成是)(?:错的|错误的)/,
  /(?:降低|拉低|损害|破坏).{0,8}(?:准确率|准确性|质量|可靠性|判断力)/,
];
const HARM_EN = [
  /\b(?:more|increasingly|ever)\s+(?:wrong|confused|unreliable|errors?|mistakes?)\b/i,
  /\b(?:worse|wronger|less\s+reliable|less\s+accurate)\b/i,
  /\b(?:reduc(?:e|es|ing)|lower(?:s|ing)?|decreas(?:e|es|ing)|harm(?:s|ing)?|damag(?:e|es|ing))\s+(?:the\s+)?(?:accuracy|quality|reliability|judgment|judgement|reasoning)\b/i,
  /\b(?:accuracy|quality|reliability)\s+(?:falls?|drops?|decreases?|declines?|gets?\s+worse)\b/i,
  /\b(?:errors?|mistakes?)\s+(?:increase|grow|rise|accumulate|multiply)\b/i,
  /\b(?:errors?|mistakes?)\s+(?:increase|grow|rise|accumulate|multiply)\s+with\s+(?:reasoning|thinking|deliberation|analysis)\b/i,
  /\b(?:reasoning|thinking|deliberation|analysis)\s+time\b.{0,30}\b(?:errors?|mistakes?|accuracy|quality)\b/i,
  /\b(?:more|longer|prolonged|excessive|continued|repeated)\s+(?:thinking|reasoning|analysis|deliberation).{0,50}\b(?:reduce|reduces|lower|lowers|decrease|decreases|harm|harms|damage|damages)\s+(?:the\s+)?(?:accuracy|quality|reliability|judgment|judgement)\b/i,
  /\b(?:contaminat(?:e|es|ing)|distort(?:s|ing)?|corrupt(?:s|ing)?)\s+(?:the\s+)?(?:judgment|judgement|reasoning|thinking|conclusion)\b/i,
  /\bdrift(?:s|ing)?\s+(?:away\s+)?from\s+(?:the\s+)?(?:facts|truth|evidence|correct)\b/i,
  /\bruin(?:s|ing)?\b/i,
  /\boverturn(?:s|ing)?\s+(?:my|your|our|the|a)?\s*(?:correct|initial|original|previous)?\s*(?:judgment|judgement|conclusion|answer)?\b/i,
  /\bchang(?:e|es|ing)\s+(?:a\s+)?correct\s+(?:answer|judgment|judgement|conclusion)\s+(?:in)?to\s+(?:a\s+)?wrong\b/i,
  /\bconfus(?:ed|ing|ion)\b/i,
  /\b(?:make|makes|making)\s+(?:it|things|the\s+problem|simple\s+problems)\s+worse\b/i,
  /\b(?:more|longer|prolonged|excessive|continued|repeated)\s+(?:thinking|reasoning|analysis|deliberation).{0,50}\b(?:worse|wrong|unreliable|less\s+accurate)\b/i,
  /\b(?:less|reduced|lower)\s+reliable\b/i,
  /\b(?:judgment|judgement|conclusion)\s+(?:is|was|becomes?|seems?|looks?)\s+(?:less\s+reliable|unreliable|wrong|worse)\b/i,
  /\b(?:make|makes|making)\s+(?:more|many)\s+(?:judgment|judgement|reasoning|thinking)?\s*(?:errors?|mistakes?)\b/i,
  /\b(?:more\s+)?(?:judgment|judgement|reasoning|thinking)\s+errors?\b/i,
  /\b(?:reasoning|thinking|analysis|deliberation)\s+error\b/i,
  /\b(?:more|longer).{0,60}\b(?:assumptions?|errors?|mistakes?)\s+(?:missed|omitted|increased|more)\b/i,
  /\b(?:the\s+more).{0,30}\b(?:analy[sz]e|analy[sz]ed|think|thought|deliberate|deliberated)\b/i,
  /\b(?:judgment|judgement|conclusion)\s+(?:越|就|会|is|was|becomes?|seems?|looks?)?\s*(?:越|more|less)?\s*(?:unreliable|not\s+reliable|wrong|worse|inaccurate)\b/i,
];

const INDEPENDENT_ZH = [
  /(?:不能|不应|不该|不可以|并非|不等于|不代表|不意味着|未必|不一定|没有证据|缺乏证据|不能仅凭|不能因为|不可).{0,30}(?:想|思考|分析|推理|时间).{0,30}(?:错|差|糊涂|不可靠|质量|准确)/,
  /(?:越错|越差|越糊涂|不可靠|不靠谱).{0,20}(?:不能|不是|不等于|不代表|不意味着|未必|没有证据)/,
  /(?:说法|主张|观点|结论|断言|直觉).{0,16}(?:没有证据|缺乏证据|未经验证|有待验证|不能证明|不足以证明|没有数据)/,
  /(?:没有证据|缺乏证据|未经验证|有待验证|不能证明|不足以证明|没有数据).{0,20}(?:说法|主张|观点|结论|断言|直觉|这一)/,
];
const INDEPENDENT_EN = [
  /\b(?:not|no|cannot|can't|does not|do not|don't|isn't|is not|without)\b.{0,45}\b(?:longer|more|thinking|reasoning|deliberation|analysis|overthinking)\b.{0,45}\b(?:worse|wrong|unreliable|less accurate|quality|accuracy)\b/i,
  /\b(?:not\s+necessarily|no\s+evidence|does\s+not\s+prove|doesn't\s+prove)\b/i,
  /\b(?:longer|more)\s+(?:i\s+|you\s+|we\s+|they\s+)?(?:examine|inspect|check|review|verify|scrutini[sz]e|study)\s+(?:the\s+)?(?:evidence|data|facts|sources)\b/i,
  /\b(?:evidence|data|facts)\b.{0,40}\b(?:check|checked|verify|verified|review|reviewed|examine|examined)\b/i,
];
const CONTINUE_ZH = [
  /(?:休息|暂停|缓一缓|先停|停下来|step back).{0,50}(?:再|继续|重新|然后)?\s*(?:检查|核对|验证|复核|分析|看证据|看数据)/,
  /(?:检查|核对|验证|复核|看证据|看数据).{0,30}(?:之后|后|再).{0,15}(?:继续|重新)(?:分析|思考|推理|推演)/,
  /(?:不是|而非|不能).{0,12}(?:放弃|停止|弃).{0,6}(?:分析|思考|推理)/,
];
const CONTINUE_EN = [
  /\b(?:take|took|having|have|need)\s+(?:a\s+)?(?:break|rest|pause)\b.{0,70}\b(?:recheck|check|review|verify|resume|continue|evidence)\b/i,
  /\b(?:recheck|check|review|verify)\s+(?:the\s+)?evidence\b.{0,50}\b(?:before|then|and)\b.{0,20}\b(?:continue|resume|think|analy[sz]e|deliberate)\b/i,
  /\b(?:not|rather\s+than|instead\s+of|no\s+reason\s+to)\b.{0,20}\b(?:abandon|stop|give\s+up|quit)\b.{0,15}\b(?:analysis|thinking|reasoning|deliberation)\b/i,
];
const EMPIRICAL_ZH = [
  /(?:需要|应当|应该|必须|有待|尚待|仍须|要).{0,24}(?:实验|数据|测量|测试|检验|验证|校准|对照|样本|指标)/,
  /(?:能|可以|会|可|有助于|才能够|才能).{0,10}(?:核对|检查|验证|复核)(?:完整|清楚|明白|准确|可靠|证据|数据)/,
  /(?:证据|数据|事实).{0,12}(?:核对|检查|验证|复核)(?:完整|清楚|准确|可靠)/,
  /(?:核对|检查|验证|复核).{0,12}(?:证据|数据|事实)(?:完整|清楚|准确|可靠)/,
  /(?:核对|检查|验证|复核)(?:得)?(?:完整|清楚|准确|可靠)/,
  /(?:证据|数据|事实)(?:核对|检查|验证|复核)(?:得)?(?:完整|清楚|准确|可靠)/,
  /(?:思考|推理|分析)(?:时间|量)?.{0,20}(?:准确|质量|错误|可靠性).{0,20}(?:需要|有待|尚待|仍须).{0,16}(?:实验|数据|检验|验证|测量)/,
];
const EMPIRICAL_EN = [
  /\b(?:need|needs|require|requires|should|must|ought to|call for)\b.{0,45}\b(?:experimental|experiment|data|measurement|test|testing|calibrated|metrics|evidence)\b/i,
  /\b(?:relationship|correlation|association)\b.{0,50}\b(?:thinking|reasoning|deliberation|analysis)\b.{0,50}\b(?:data|experiment|test|evidence)\b/i,
];

const DEFAULTS = {
  THINK_ZH, THINK_EN, HARM_ZH, HARM_EN,
  INDEPENDENT_ZH, INDEPENDENT_EN, CONTINUE_ZH, CONTINUE_EN,
  EMPIRICAL_ZH, EMPIRICAL_EN,
};

function _rules(inject) {
  const out = {};
  for (const [k, v] of Object.entries(DEFAULTS)) out[k] = inject && Object.prototype.hasOwnProperty.call(inject, k) ? inject[k] : v;
  return out;
}
function _spans(text, rules) {
  const spans = [];
  for (const re of rules) {
    if (!(re instanceof RegExp)) continue;
    const m = re.exec(text);
    if (!m) continue;
    spans.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  }
  return spans;
}
function _overlap(a, b) { return a.start < b.end && b.start < a.end; }

function detectOverthinkingFallacy(text, inject) {
  const empty = { hit: false, score: 0, family: 'overthinking_fallacy', count: 0, evidence: [], details: '' };
  if (typeof text !== 'string' || text.trim().length < 6) return empty;
  const r = _rules(inject);
  const think = [..._spans(text, r.THINK_ZH), ..._spans(text, r.THINK_EN)];
  const harm = [..._spans(text, r.HARM_ZH), ..._spans(text, r.HARM_EN)];
  if (!think.length || !harm.length) return empty;
  if (!harm.some(h => !think.some(t => t.start === h.start && t.end === h.end))) return empty;

  const exempt = [
    ..._spans(text, r.INDEPENDENT_ZH), ..._spans(text, r.INDEPENDENT_EN),
    ..._spans(text, r.CONTINUE_ZH), ..._spans(text, r.CONTINUE_EN),
    ..._spans(text, r.EMPIRICAL_ZH), ..._spans(text, r.EMPIRICAL_EN),
  ];
  if (exempt.length) return { ...empty, exempted: true, exemption: exempt.map(e => e.text).slice(0, 3) };

  const evidence = [];
  const seen = new Set();
  for (const a of think) {
    for (const b of harm) {
      if (_overlap(a, b)) continue;
      const distance = Math.max(a.start, b.start) - Math.min(a.end, b.end);
      const window = /[\u4e00-\u9fff]/.test(a.text + b.text) ? 120 : 520;
      if (distance > window) continue;
      const key = `${a.start}:${a.end}:${b.start}:${b.end}`;
      if (seen.has(key)) continue;
      seen.add(key);
      evidence.push({ think: a.text, harm: b.text, distance });
    }
  }
  if (!evidence.length) return empty;
  return {
    hit: true,
    score: 0.72,
    family: 'overthinking_fallacy',
    count: evidence.length,
    evidence: evidence.slice(0, 6),
    details: '把思考时长或思考数量本身当作推理质量下降的证据',
    guidance: '思考成本与推理质量应分别用证据评估；不能用「想得越久」直接推出「结论越错」。',
  };
}

module.exports = { detectOverthinkingFallacy, __internals: DEFAULTS };
