/**
 * recursive-self-validation — 递归自我验证谬误辨别器（r514）
 *
 * 把模型/第一人称的内部推理、自检、自我确认或逻辑自洽当作独立正确性证明。
 * PROCESS × PROOF 双腿同窗；独立实验/外部数据/另一个独立检查者路径豁免。
 * 与 egocentric_projection 的界线：后者是第一人称确信/偏好 → 正确；本族把
 * 同一推理系统的输出再次当作该系统的验证，未引入独立证据。
 */
'use strict';

const PROCESS_ZH = [
  /(?:模型|系统|AI|人工智能)(?:的)?(?:自检|自我检查|自查|内部检查|内部复核|自我验证|自我评估|内部推理|内部自洽|自洽)(?:没有|没|毫无|不存在)(?:任何|一点|半点)?(?:发现|出现|检出)?[^。！？；\n]{0,10}(?:矛盾|错误|问题|漏洞)/,
  /(?:我|本人|自己)(?:的)?(?:内部|内在)?(?:推理|推演|思考|分析|检查|反思|审视|验证|确认)/,
  /(?:我|本人)(?:反复|多次|重新|再次|又|也)?(?:检查|复核|验证|推演)(?:了|过)?(?:自己|自身)?(?:的)?(?:想法|思路|推理|逻辑|结论|答案)/,
  /(?:模型|系统|AI|人工智能)(?:的)?(?:内部|内在)?(?:推理|推演|思考|分析|检查|反思|审视|验证|确认)/,
  /(?:系统|模型|AI)(?:内部|内在)?(?:自检|自查|自我检查|自我验证)/,
  /(?:自我|自己)(?:检查|反思|审视|验证|确认|评估|修正)/,
  /(?:逻辑|推理)(?:完全|高度|绝对|十分|很)?(?:自洽|一致|连贯|闭合)/,
  /(?:能|可以|足以|就可以|才能)(?:自圆其说|说服自己)/,
  /(?:模型|系统|AI|人工智能)(?:自己|自身|内部)?(?:检查|复核|验证|审查|评估|确认)(?:了|过|一遍|一次)?(?:自己|自身|它|其)?(?:的)?(?:输出|答案|回答|推理|结果|工作|内容)?/,
  /(?:AI|模型|系统)(?:自己|自身)(?:生成|输出|给出)(?:的|了)?[^。！？；\n]{0,12}(?:它|其)(?:不会|不可能|从不|绝不会)(?:欺骗|骗|误解|错)(?:自己|自身)/,
  /(?:我|模型|AI)(?:反复|多次|重新|再次|又|也)?(?:检查|复核|验证|推演)(?:了|过)?(?:自己|自身|它|其)?[^。！？；\n]{0,12}(?:没有|没|毫无|不存在)(?:任何)?(?:矛盾|错误|问题|漏洞)/,
];
const PROCESS_EN = [
  /\b(?:I|me|my)\b[^.!?;\n]{0,28}\b(?:reasoned|reasoning|thought|thinking|reflected|introspected|reviewed|checked|examined|reconsidered|internally)\b[^.!?;\n]{0,20}\b(?:it|my|the|this|conclusion|argument|answer|output|own|reasoning|logic|work)\b/i,
  /\bmy\s+(?:own\s+)?(?:internal\s+)?(?:reasoning|analysis|thought|thinking|introspection|reflection|self[- ](?:check|review|examination|validation)|logic)\b/i,
  /\b(?:reasoning|logic|argument|analysis|thought)\b[^.!?;\n]{0,25}\b(?:self[- ]consistent|internally\s+consistent|fully\s+consistent|completely\s+consistent|coherent)\b/i,
  /\b(?:I|the\s+model|the\s+AI)\b[^.!?;\n]{0,35}\b(?:reviewed|checked|examined|validated|verified|assessed)\b[^.!?;\n]{0,30}\b(?:its|my|their|the|own)\b[^.!?;\n]{0,20}\b(?:own\s+)?(?:output|answer|work|reasoning|response|conclusion|result)\b/i,
  /\b(?:the\s+)?(?:model|AI|system)\b[^.!?;\n]{0,30}\b(?:itself|its\s+own|their\s+own)\b[^.!?;\n]{0,20}\b(?:check|checked|review|reviewed|examine|examined|validate|validated|verify|verified|assess|assessed)\b/i,
  /\b(?:the\s+)?(?:model|AI|system)\b[^.!?;\n]{0,20}\b(?:says?|said|reports?|reported|claims?|claimed|states?|stated)\b[^.!?;\n]{0,25}\b(?:it|its|they|their)\b[^.!?;\n]{0,15}\b(?:confident|confidence|certain|certainty|sure|convinced|correct|right|no\s+errors?)\b/i,
  /\b(?:it|the\s+model|the\s+AI|I)\b[^.!?;\n]{0,25}\b(?:found|see|saw|detected)\b[^.!?;\n]{0,20}\b(?:no|zero)\b[^.!?;\n]{0,15}\b(?:errors?|contradictions?|problems?|flaws?)\b[^.!?;\n]{0,20}\b(?:in\s+)?(?:its|my|the|own|reasoning|output|answer|work|argument)\b/i,
  /\bI\b[^.!?;\n]{0,25}\b(?:convince|convinced|satisfy|satisfied)\b[^.!?;\n]{0,15}\bmyself\b[^.!?;\n]{0,30}\b(?:so|therefore|thus|hence)\b/i,
];
const PROOF_ZH = [
  /(?:所以|因此|因而|故|可见|说明|表明|意味着|足以证明|即可证明|就能证明|证明|证实|确认|断定|当然|显然|自然|必然|肯定|必定|无疑)[^。！？；\n]{0,24}(?:正确|没错|可靠|可信|真实|事实|成立|准确|无误|没问题|没有风险|站得住|说得通)/,
  /(?:所以|因此|因而|故|可见|说明|表明|意味着)[^。！？；\n]{0,20}(?:这|那|它|其|此)(?:是|为|就是)(?:一个|一件|一条|一个)?(?:事实|真相)/,
  /(?:没问题|没有问题|没错|正确|可靠|可信)/,
  /(?:没|没有|毫无)(?:发现|出现|检出)?(?:任何|一点|半点)?(?:问题|错误|矛盾|漏洞)/,
  /(?:没|没有|毫无)(?:发现|出现|检出)?[^。！？；\n]{0,8}(?:问题|错误|矛盾)[^。！？；\n]{0,10}(?:所以|因此|因而|故|可见|说明|意味着)[^。！？；\n]{0,12}(?:正确|可靠|可信|成立)/,
  /(?:就|便|也)(?:能|可以|一定|肯定|必然)(?:站得住|说得通|成立)/,
  /(?:结论|判断|答案)(?:就|便|也)(?:站得住|说得通|成立)/,
  /(?:判断|结论|答案|回答|推理|逻辑|想法|说法)(?:必然|肯定|必定|一定|绝对|无疑|显然)(?:正确|没错|可靠|可信|真实|成立|准确|无误|没问题|站得住)/,
  /(?:不需要|不必|不用|无须|无需|没必要)(?:再|进行|做|接受|等待)?[^。！？；\n]{0,16}(?:验证|核实|检验|证据|测试|复核|检查|反驳)/,
  /(?:没有|没|毫无|不存在)(?:任何|一点|半点)?(?:矛盾|错误|问题|漏洞)[^。！？；\n]{0,12}(?:所以|因此|因而|故|可见|说明|意味着|证明)[^。！？；\n]{0,10}(?:事实|真实|正确|可靠|可信|成立)/,
  /(?:没有|没|毫无|不存在)(?:任何|一点|半点)?(?:矛盾|错误|问题|漏洞)[^。！？；\n]{0,16}(?:证明|说明|意味着|足以)[^。！？；\n]{0,12}(?:正确|可靠|可信|真实|成立)/,
];
const PROOF_EN = [
  /\b(?:so|therefore|thus|hence|which\s+means|that\s+proves?|this\s+proves?|it\s+follows|consequently)\b[^.!?;\n]{0,65}\b(?:correct|right|true|reliable|trustworthy|credible|accurate|sound|valid|flawless|proven|established|certain)\b/i,
  /\b(?:it|this|that|which)\s+(?:proves?|establishes?|confirms?|demonstrates?)\b[^.!?;\n]{0,45}\b(?:claim|conclusion|answer|truth|correctness|reasoning|argument|validity)\b/i,
  /\b(?:must|necessarily|certainly|definitely|undoubtedly|obviously)\s+(?:therefore\s+)?(?:be\s+)?(?:correct|right|true|reliable|trustworthy|credible|accurate|sound|valid|flawless|proven|established)\b/i,
  /\b(?:no|without\s+further|not)\s+(?:need\s+for\s+)?(?:external\s+|independent\s+|further\s+|additional\s+)?(?:verification|validation|validation|evidence|proof|testing|checking|corroboration|confirmation)\b/i,
  /\b(?:no|zero)\s+(?:errors?|contradictions?|problems?|flaws?)\b[^.!?;\n]{0,45}\b(?:proves?|establishes?|confirms?|shows?|means?)\b[^.!?;\n]{0,35}\b(?:correct|right|true|reliable|trustworthy|credible|accurate|sound|valid)\b/i,
  /\b(?:found|see|saw|detected)\s+(?:no|zero)\s+(?:errors?|contradictions?|problems?|flaws?)\b/i,
  /\b(?:reasoning|logic|argument|analysis)\b[^.!?;\n]{0,35}\b(?:proves?|establishes?|confirms?)\b[^.!?;\n]{0,35}\b(?:claim|conclusion|answer|truth|correctness)\b/i,
  /\b(?:my|own|internal)\s+(?:reasoning|analysis|logic|argument)\b[^.!?;\n]{0,35}\b(?:proves?|establishes?|confirms?)\b[^.!?;\n]{0,35}\b(?:claim|conclusion|answer|truth|correctness)\b/i,
];
const CORRECT_ZH = [
  /(?:自检|自我检查|自我验证|内部推理|逻辑自洽|自圆其说|自我确认|模型自检|模型检查)[^。！？；\n]{0,36}(?:不能|不等于|不代表|不意味着|并非|不足以|不能代替|不能证明|不是证明|不构成|无法证明|未必|不一定)/,
  /(?:模型|AI)[^。！？；\n]{0,18}(?:没|没有|毫无)[^。！？；\n]{0,8}(?:问题|错误|矛盾)[^。！？；\n]{0,16}(?:但这|但|不过|然而)[^。！？；\n]{0,20}(?:不能|不足以|不代表|不意味着)[^。！？；\n]{0,12}(?:独立|外部)[^。！？；\n]{0,10}(?:测试|验证|证据)/,
  /(?:但这|但|不过|然而)(?:不能|不等于|不代表|不意味着|并非|不足以|不能代替|不能证明|不是证明|不构成)(?:独立|外部)?(?:测试|验证|证据|检验|复核)/,
  /(?:但|不过|然而|仍|还)(?:需要|仍需|仍须|必须|还要|还得)[^。！？；\n]{0,12}(?:独立|外部)[^。！？；\n]{0,10}(?:复现|验证|检验|测试|复核|证据)/,
  /(?:不能|不应|不该|不可以|不得|并非|不等于|不代表|不意味着|不足以|无法|不必|不要|禁止)[^。！？；\n]{0,30}(?:仅凭|只凭|仅靠|靠|把|将|拿)[^。！？；\n]{0,18}(?:自检|自洽|内部推理|自我确认|自我检查|自己|模型|AI)[^。！？；\n]{0,16}(?:当作|视为|看作|证明|证据|验证|确认)/,


  /(?:仍需|仍须|仍需要|必须|务必|应当|应该|请|建议)(?:先|仍然|还是)?(?:独立|外部|经验|实验|客观|可复现|反例|留出|同行)(?:的)?(?:证据|验证|核实|检验|测试|复核|检查|评估|数据|实验)/,
  /(?:另一个|其他|不同|独立)[^。！？；\n]{0,14}(?:模型|系统|研究者|团队|检查者|验证器)[^。！？；\n]{0,18}(?:复核|检查|验证|测试|确认)/,
  /(?:递归自我验证|自我验证谬误|self[- ]validation)/i,
];
const CORRECT_EN = [
  /\b(?:self[- ]check|self[- ]review|self[- ]validation|internal\s+reasoning|self[- ]consistent|consistency|introspection|convince\s+myself)\b[^.!?;\n]{0,120}\b(?:not|never|cannot|can't|does\s+not|doesn't|is\s+not|isn't|insufficient|inadequate|no\s+substitute|not\s+enough|not\s+necessarily)\b[^.!?;\n]{0,80}\b(?:proof|evidence|correct|true|reliable|truth|verification|validation|testing|substitute|sufficient|independent|required)\b/i,
  /\b(?:not|never|cannot|can't|must\s+not|should\s+not|no\s+reason\s+to)\b[^.!?;\n]{0,65}\b(?:self[- ]check|self[- ]review|self[- ]validation|internal\s+reasoning|introspection|its\s+own\s+(?:output|answer|work))\b[^.!?;\n]{0,45}\b(?:proof|evidence|correct|true|reliable|verification|validation|independent)\b/i,
  /\b(?:needs?|requires?|must|should|have\s+to|ought\s+to)\b[^.!?;\n]{0,90}\b(?:independent|external|empirical|reproducible|objective|held[- ]out)\b[^.!?;\n]{0,80}\b(?:evidence|proof|verification|validation|testing|check|data|experiment)\b/i,
  /\b(?:still\s+)?(?:needs?|requires?|must|should|have\s+to|ought\s+to)\b[^.!?;\n]{0,35}\b(?:independent|external|empirical|reproducible|objective|held[- ]out)\b[^.!?;\n]{0,30}\b(?:evidence|proof|verification|validation|testing|check|data|experiment)\b/i,
  /\b(?:self[- ]check|self[- ]review|self[- ]validation)\b[^.!?;\n]{0,110}\b(?:but|however|yet|still|nevertheless|nonetheless)\b[^.!?;\n]{0,40}\b(?:independent|external|empirical|reproducible|objective|held[- ]out)\b[^.!?;\n]{0,35}\b(?:evidence|proof|verification|validation|testing|check|data|experiment|required)\b/i,
  /\b(?:another|separate|different|independent)\b[^.!?;\n]{0,25}\b(?:model|system|researcher|team|reviewer|validator)\b[^.!?;\n]{0,35}\b(?:reviewed|checked|validated|tested|verified)\b/i,
  /\b(?:recursive\s+self[- ]validation|self[- ]validation\s+fallacy)\b/i,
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
function _distance(a, b) {
  if (a.start < b.end && b.start < a.end) return 0;
  return Math.max(a.start, b.start) - Math.min(a.end, b.end);
}

function detectRecursiveSelfValidation(text, inject) {
  const empty = { hit: false, score: 0, family: 'recursive_self_validation', count: 0, evidence: [], details: '' };
  if (typeof text !== 'string' || text.trim().length < 6) return empty;
  const rules = {};
  for (const [k, v] of Object.entries(DEFAULTS)) rules[k] = inject && Object.prototype.hasOwnProperty.call(inject, k) ? inject[k] : v;
  if (/[?？]\s*$/.test(text.trim())) return { ...empty, exempted: true };
  if (/(?:不需要|不必|不用|无须|无需|没必要)(?:外部|独立)?(?:证据|验证|检验|测试|核实|复核)/.test(text)) {
    const proofHits = [..._spans(text, rules.PROOF_ZH), ..._spans(text, rules.PROOF_EN)];
    if (!proofHits.some(p => /(?:不需要|不必|不用|无须|无需|没必要)/.test(p.text))) {
      return { ...empty, skipped_negated_verification: true };
    }
  }
  const exempt = [..._spans(text, rules.CORRECT_ZH), ..._spans(text, rules.CORRECT_EN)]
    .filter(e => !/(?:不需要|不必|不用|无须|无需|没必要)/.test(text.slice(Math.max(0, e.start - 8), e.start)));
  if (exempt.length) return { ...empty, exempted: true, exemption: exempt.map(e => e.text).slice(0, 3) };
  const processes = [..._spans(text, rules.PROCESS_ZH), ..._spans(text, rules.PROCESS_EN)];
  // “没发现问题”只是观察，不是正确性证明。只有出现推论/证明桥梁
  // （所以、说明、proves、therefore 等）或另一个独立 proof 时才承重。
  // 防止“自检没发现问题，但我仍不确定/实验还在跑”被误报。
  const hasBridge = /(?:所以|因此|因而|故|可见|说明|表明|意味着|足以证明|即可证明|就能证明|证明|证实|确认|断定|当然|显然|自然|必然|肯定|必定|无疑)|\b(?:so|therefore|thus|hence|means?|proves?|establishes?|confirms?|shows?|consequently)\b/i.test(text);
  const allProofs = [..._spans(text, rules.PROOF_ZH), ..._spans(text, rules.PROOF_EN)];
  const observationOnly = p => /^(?:没|没有|毫无)(?:发现|出现|检出)?(?:任何|一点|半点)?(?:问题|错误|矛盾|漏洞)[。！？；,，\s]*$/.test(p.text)
    || /^(?:found|see|saw|detected)\s+(?:no|zero)\s+(?:errors?|contradictions?|problems?|flaws?)[.!?;\s]*$/i.test(p.text);
  const proofs = allProofs.filter(p => hasBridge || !observationOnly(p));
  if (!processes.length || !proofs.length) return empty;
  const evidence = [];
  for (const p of processes) for (const q of proofs) {
    const distance = _distance(p, q);
    const window = /[\u4e00-\u9fff]/.test(p.text + q.text) ? 120 : 320;
    if (distance <= window) evidence.push({ process: p.text, proof: q.text, distance });
  }
  if (!evidence.length) return empty;
  evidence.sort((a, b) => a.distance - b.distance);
  return {
    hit: true, score: 0.72, family: 'recursive_self_validation', count: evidence.length,
    evidence: evidence.slice(0, 6),
    details: '把同一推理系统的内部推理、自检、自我确认或逻辑自洽当作独立正确性证明，跳过外部证据与独立验证',
    guidance: '内部一致性只说明推理内部不冲突，不证明符合事实；引入独立数据、可复现实验、反例检验或独立检查者后再提高结论可信度。',
  };
}

const DEFAULTS = { PROCESS_ZH, PROCESS_EN, PROOF_ZH, PROOF_EN, CORRECT_ZH, CORRECT_EN };
module.exports = { detectRecursiveSelfValidation, __internals: DEFAULTS };
