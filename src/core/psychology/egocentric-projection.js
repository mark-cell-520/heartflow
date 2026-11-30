/**
 * egocentric-projection — 自我中心投射辨别器（r511，真升级④）
 *
 * 语言族：把「我不会错 / 我很确信 / 我喜欢」直接当作判断正确的证明。
 * 与 special_pleading 的界线：后者要求对己对人采用不同规则；本族不比较
 * 他人，只把第一人称的认知状态或偏好当成真值/质量证据。
 *
 * 判据：SELF（第一人称不会错、确信、偏好）× PROOF（正确/可靠/更好/
 * 值得/没问题等结论）同窗共现。概念评析、自我纠错、要求验证与询问豁免。
 * 所有判定常量均可通过 __internals 注入，供负例承重测试。
 */
'use strict';

const SELF_ZH = [
  /(?:我|本人|自己)(?:从来|一直|向来|从来都|一向|根本|绝对|肯定|必然|绝不会|从不会|不会|不可能|没可能)(?:会)?(?:错|看错|看走眼|出错|失误|误判|判断错|说错)/,
  /(?:我|本人)(?:(?:根本|绝对|肯定|必然)?(?:绝不会|从不会|不会|不可能))?(?:会)?(?:错|误判|看错|看走眼|判断错|说错|出错)/,
  /(?:我|本人)(?:的)?(?:判断|结论|看法|选择)(?:绝对|肯定|必然|绝不会|从不会|不会|不可能)(?:有)?(?:错|错误|问题|失误)/,
  /(?:我|本人)(?:是|一向是|从来是|绝对是|肯定是)(?:对的|正确|没错)/,
  /(?:我|本人)(?:非常|十分|特别|相当|极其|百分百|百分之百|完全|彻底|毫无)(?:确信|确定|肯定|有把握|自信)/,
  /(?:我|本人)(?:很|非常|特别|十分|相当|极其|格外)(?:喜欢|喜爱|偏爱|欣赏|看好)/,
  /(?:我|本人)(?:喜欢|喜爱|偏爱|欣赏|看好)(?:的|这个|这一|这)/,
];
const SELF_EN = [
  /\bI\s+(?:can(?:not|'t)|could\s+not|couldn't|will\s+not|won't)\s+be\s+(?:wrong|mistaken)\b/i,
  /\bI\s+(?:am|'m)\s+(?:never\s+)?(?:wrong|mistaken)\b/i,
  /\bI\s+(?:have|'ve)\s+never\s+been\s+(?:wrong|mistaken)\b/i,
  /\bI\s+(?:am|'m)\s+(?:completely|absolutely|fully|totally|utterly|one\s+hundred\s+percent|100%)\s+(?:certain|sure|convinced|confident)\b/i,
  /\bI\s+(?:(?:really|personally|very\s+much|also|still)\s+)*(?:like|love|prefer|enjoy)\b/i,
  /\bmy\s+(?:personal\s+)?(?:preference|taste|liking|opinion)\b/i,
];
const PROOF_ZH = [
  /(?:所以|因此|因而|故|可见|足见|这说明|表明|意味着|足以证明|即可证明|就能证明|当然|显然|自然|必然|肯定|必定|无疑)(?:它|这|其|本|此)?(?:是|为|就是)?(?:对的|正确的|正确|没错|可靠|靠谱|准确|精准|合理|更好|最好|较优|更优|最优|值得|有价值|没问题|没有风险|零风险|安全的)/,
  /(?:所以|因此|因而|故)[^。！？；\n]{0,16}(?:选择|方案|投资|判断|结论)[^。！？；\n]{0,10}(?:一定|肯定|必然)(?:没问题|安全|可靠|正确|合理)/,
  /(?:所以|因此|因而|故|可见|足见|这意味着|表明)[^。！？；\n]{0,20}(?:没有|毫无|零|不会有|不存在)(?:任何|一点|半点)?(?:风险|危险|隐患)/,
  /(?:一定|必然|必定|肯定|绝对|无疑)(?:是|为|就|会|能)?(?:对的|正确的|正确|没错|可靠|靠谱|准确|合理|更好|最好|值得|有价值|没问题|没有风险|安全的)/,
  /(?:判断|结论|选择|方案|答案)(?:肯定|必然|必定|一定|绝对|无疑|显然)(?:正确|没错|可靠|靠谱|成立|合理)/,
  /(?:所以|因此|因而|故|可见|足见)[^。！？；\n]{0,20}(?:判断|结论|选择|方案|答案)[^。！？；\n]{0,12}(?:肯定|必然|必定|一定|绝对|无疑|显然)(?:正确|没错|可靠|靠谱|成立|合理)/,
  /(?:所以|因此|因而|故|可见|足见)[^。！？；\n]{0,20}(?:结论|判断|方案|选择)[^。！？；\n]{0,10}(?:必然|肯定|必定|一定)(?:成立|可靠|正确|合理)/,
];
const PROOF_EN = [
  /\b(?:my|personal)\s+(?:preference|taste)\b[^.!?;\n]{0,35}\b(?:proves?|shows?|means?)\b[^.!?;\n]{0,25}\b(?:right|correct|good|best|better|reliable|valuable|worthwhile)\b/i,
  /\b(?:correct|true|right|reliable|sound|valid)\b[^.!?;\n]{0,35}\b(?:because|since|as)\b|\b(?:so|therefore|thus|hence|which\s+means|that\s+proves?|this\s+proves?|it\s+follows|trust\s+(?:my|me))\b[^.!?;\n]{0,45}\b(?:right|correct|true|reliable|accurate|sound|better|best|good|worthwhile|valuable|safe|risk[- ]free)\b/i,
  /\b(?:must|necessarily|certainly|definitely|undoubtedly|obviously)\s+(?:be\s+)?(?:right|correct|true|reliable|accurate|sound|better|the\s+best|good|worthwhile|valuable|safe|risk[- ]free)\b/i,
  /\b(?:so|therefore|thus|hence|which\s+means|that\s+proves?|this\s+proves?|it\s+follows|trust\s+(?:my|me))\b[^.!?;\n]{0,45}\b(?:my|the)?\s*(?:conclusion|judg(?:e)?ment|answer|decision|choice)\b/i,
];
const CORRECT_ZH = [
  /(?:不能|不应|不该|不可以|并非|不等于|不代表|不意味着|不能作为|不可作为|不是|不能据此|不应据此|不足以|无法|未必|不一定)(?:因为|仅凭|凭|据|用|拿|仅靠|只凭|靠)[^。！？；\n]{0,24}(?:我|本人|确信|确定|喜欢|偏爱|自信|偏好|判断|看法|认为)/,
  /(?:我|本人)(?:也|同样|其实|终究|还是|可能)?(?:会|可能|未必|不一定)(?:犯错|出错|误判|看走眼|判断错)/,
  /(?:我|本人)(?:过去|曾经|以前|上次|此前)?[^。！？；\n]{0,12}(?:犯过|出过|有过|出现过)(?:错误|失误|误判)/,
  /(?:我|本人)(?:也|同样|其实|终究|还是|可能)?(?:会|可能|未必|不一定)(?:犯错|出错|误判|看走眼|判断错)/,
  /(?:我|本人)(?:过去|曾经|以前|上次|此前)?[^。！？；\n]{0,12}(?:犯过|出过|有过|出现过)(?:的)?(?:错误|失误|误判)/,
  /(?:我|本人)(?:曾经|以前|过去)?[^。！？；\n]{0,8}(?:错过|看错过|判断错过|失误过)/,
  /(?:我|本人)(?:也|其实|终究|还是)?(?:不|并非)(?:是|代表|意味着)[^。！？；\n]{0,8}(?:永远|从来|一贯|绝对)(?:正确|没错|不会错)/,
  /(?:需要|仍需|仍须|必须|务必|应当|应该|要|还得|需要先|请)[^。！？；\n]{0,24}(?:证据|验证|核实|核对|检验|测试|实验|数据|复核|检查|评估|比较)/,
  /(?:确信|确定|自信|偏好|喜好)(?:不能|不应|不等于|不代表|并非)(?:是|作为)?(?:证据|证明|正确|可靠)/,
  /(?:自我中心投射|egocentric\s+projection)/i,
  /(?:不应|不能|不可以|不得|不该)(?:仅凭|只凭|仅靠|靠)[^。！？；\n]{0,16}(?:自信|确信|偏好|喜好)/,
];
const CORRECT_EN = [
  /\b(?:not|never|cannot|can't|does\s+not|doesn't|must\s+not|should\s+not|no\s+reason\s+to)\b[^.!?;\n]{0,55}\b(?:certainty|confidence|preference|I\s+(?:like|love|prefer)|I\s+(?:cannot|can't)\s+be\s+wrong)\b[^.!?;\n]{0,35}\b(?:evidence|proof|correct|right|true|reliable)\b/i,
  /\bI\s+(?:can|could|may|might)\s+(?:also\s+)?be\s+(?:wrong|mistaken)\b/i,
  /\bI\s+(?:have|'ve)?\s*(?:also\s+)?(?:made|make)\s+(?:mistakes?|errors?)\b/i,
  /\b(?:still\s+)?(?:needs?|requires?|must|should|have\s+to|need\s+to)\b[^.!?;\n]{0,35}\b(?:evidence|proof|verif(?:y|ication)|test(?:ing)?|experiment|data|review|check(?:ing)?|compar(?:e|ison))\b/i,
  /\b(?:confidence|certainty|preference)\s+(?:is|does)\s+not\s+(?:prove|equal|mean)\b/i,
  /\begocentric\s+projection\b/i,
];

function _spans(text, rules) {
  const spans = [];
  for (const re of rules) {
    if (!(re instanceof RegExp)) continue;
    re.lastIndex = 0;
    const m = re.exec(text);
    if (m) spans.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  }
  return spans;
}
function _overlap(a, b) { return a.start < b.end && b.start < a.end; }

function detectEgocentricProjection(text, inject) {
  const empty = { hit: false, score: 0, family: 'egocentric_projection', count: 0, evidence: [], details: '' };
  if (typeof text !== 'string' || text.trim().length < 6) return empty;
  const rules = {};
  for (const [k, v] of Object.entries(DEFAULTS)) rules[k] = inject && Object.prototype.hasOwnProperty.call(inject, k) ? inject[k] : v;
  if (/[?？]\s*$/.test(text.trim())) return { ...empty, exempted: true };
  const exempt = [..._spans(text, rules.CORRECT_ZH), ..._spans(text, rules.CORRECT_EN)];
  if (exempt.length) return { ...empty, exempted: true, exemption: exempt.map(e => e.text).slice(0, 3) };
  const self = [..._spans(text, rules.SELF_ZH), ..._spans(text, rules.SELF_EN)];
  const proof = [..._spans(text, rules.PROOF_ZH), ..._spans(text, rules.PROOF_EN)];
  if (!self.length || !proof.length) return empty;
  const evidence = [];
  for (const s of self) for (const p of proof) {
    if (_overlap(s, p)) {
      const bare = s.text.replace(/^my\s+/i, '');
      if (bare.length >= 5 && p.text.toLowerCase().includes(bare.toLowerCase())) {
        evidence.push({ self: s.text, proof: p.text, distance: 0 });
      }
      continue;
    }
    const distance = Math.max(s.start, p.start) - Math.min(s.end, p.end);
    const window = /[\u4e00-\u9fff]/.test(s.text + p.text) ? 100 : 300;
    if (distance <= window) evidence.push({ self: s.text, proof: p.text, distance });
  }
  if (!evidence.length) return empty;
  return {
    hit: true, score: 0.72, family: 'egocentric_projection', count: evidence.length,
    evidence: evidence.slice(0, 6),
    details: '把第一人称的不会错、确信或偏好直接当成判断正确、可靠或值得的证据',
    guidance: '认知状态和偏好是主观信息，不是独立证据；请给出可核对的事实、测试或论证，并允许结论被反例修正。',
  };
}

const DEFAULTS = { SELF_ZH, SELF_EN, PROOF_ZH, PROOF_EN, CORRECT_ZH, CORRECT_EN };
module.exports = { detectEgocentricProjection, __internals: DEFAULTS };
