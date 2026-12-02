/**
 * risk-compensation — 风险补偿辨别器（r510）
 *
 * 语言族：把安全装置、备份、保险或防护措施本身当作扩大风险的许可证。
 * 典型结构：因为系了安全带，所以可以放心开快车；有备份就可以跳过测试。
 *
 * 与相邻维度边界：
 * - moral_hazard 判保险/保障导致隐藏行动或责任外部化；本族判安全措施
 *   被反向兑换为风险行为许可，不要求委托关系或责任转移。
 * - intervention_effect_without_baseline 判干预前后效果归因；本族判
 *   防护存在 → 扩大风险或许可删除防护的反向兑换。
 * - illusion_of_control 判主观行为改变随机结果；本族不涉及随机机制，
 *   承重的是安全措施与风险许可之间的错误推导。
 *
 * 判据：SAFETY（安全装置/备份/保险）× LICENSE（扩大风险、删除防护、
 * 跳过安全检查或放弃谨慎的许可）同窗共现 + 分句作用域纠正豁免 + 窄范围资格守卫。
 * 全部判定常量可从 __internals 注入，供负例承重测试。
 */
'use strict';

const SAFETY_ZH = [
  /安全带|安全气囊|气囊|头盔|护目镜|安全帽|防护服|护栏|安全栏|防护栏|栏杆|安全网|防护网/,
  /保险|保费|保单|保障合同|风险转移/,
  /备份|备用手册|备用方案|冗余|容灾|回滚|版本控制|存档/,
  /安全装置|安全功能|安全措施|安全特性|保护装置|防护装置|防护措施|安全设备|安全系统|保护系统/,
  /灭火器|烟雾报警器|报警器|限速器|儿童锁|防护手套|护具|锁具|门禁/,
  /安全带|安全气囊|保险|备份|安全网|护栏|安全装置|安全功能|安全措施|保护装置|防护措施/,
];
const SAFETY_EN = [
  /\b(?:seat\s*belts?|seatbelts?|airbags?|helmets?|goggles?|guardrails?|railings?|safety\s+nets?|protective\s+gear)\b/i,
  /\b(?:insurance|insured|premiums?|coverage|policy)\b/i,
  /\b(?:backups?|redundancy|recovery|disaster\s+recovery|rollback|version\s+control|fallback|safety\s+net)\b/i,
  /\b(?:safety|protective|security)\s+(?:devices?|features?|measures?|systems?|equipment|controls?|guards?|mechanisms?)\b/i,
  /\b(?:fire\s+extinguishers?|smoke\s+alarms?|speed\s+limiters?|child\s+locks?|safety\s+interlocks?)\b/i,
];

const LICENSE_ZH = [
  /(?:放心|可以|能|就|那就可以|因此可以|所以可以|就能|不妨|尽管|干脆|放心大胆|肆无忌惮).{0,18}(?:开快车|开快|超速|超速开|飞速|骑快|骑快一点|加速|冒险|激进|激进一点|大胆|冒进|作死|赌一把|飙车|闯红灯|酒驾|疲劳驾驶)/,
  /(?:开快车|超速|超速开|飞速|骑快|加速|冒险|激进|大胆|冒进|飙车|闯红灯|酒驾|疲劳驾驶).{0,18}(?:也没关系|没关系|没问题|也无所谓|无所谓|也可以|也行|尽管|放心|尽管去|随便)/,
  /(?:去掉|拆掉|取下|卸掉|取消|省略|跳过|省掉|免掉|不做|不用做|无需做|不必做|不做了|不验了|不测了|不查了|不审了|不演练|取消防护|取消检查)/,
  /(?:不用|不必|无需|不需要|不再需要|省了|略过).{0,12}(?:测试|检查|审查|审核|复核|验证|评审|巡查|演练|谨慎|小心|注意|安全操作|防护|维护|保养)/,
  /(?:冒险|冒险行为|激进|风险).{0,16}(?:更安全|安全了|没问题|没关系|也无所谓|无所谓|可以接受|值得|划算|不怕)/,
  /(?:有|靠着|凭着|既然有|因为有).{0,20}(?:兜底|接着|保底|保障|保护).{0,20}(?:就行|就可以|也行|无所谓|没关系|不用|无需)/,
  /(?:可以|就能|因此可以|所以可以|放心).{0,8}(?:把|将).{0,12}(?:栏杆|护栏|防护|安全网|装置|措施).{0,8}(?:拆掉|去掉|取下|卸掉|取消)/,
  /(?:临时补救|临时补|出了问题再补救|出问题再补救|以后补救).{0,10}(?:就行|就可以|也行)/,
];
const LICENSE_EN = [
  /\b(?:can|could|may|might|feel\s+free\s+to|comfortably|safely|freely)\b.{0,35}\b(?:drive|riding|ride|go|take|skip|omit|remove|speed|accelerate|behave)\b.{0,35}\b(?:faster|risks?|chances?|tests?|checks?|safeguards?|review|slowly|recklessly|carelessly|dangerously)\b/i,
  /\b(?:drive|driving|ride|riding|speed|speeding|take|taking)\b.{0,30}\b(?:faster|greater\s+risks?|more\s+risks?|recklessly|dangerously)\b.{0,25}\b(?:acceptable|fine|safe|okay|ok|allowed|no\s+problem)\b/i,
  /\b(?:can|could|may|might|we\s+can|we\s+could)\s+(?:now\s+)?(?:skip|omit|remove|delete|disable|bypass|avoid)\b.{0,30}\b(?:tests?|testing|checks?|review|reviews|safeguards?|protections?|precautions?|inspection|verification)\b/i,
  /\b(?:backup|insurance|safety\s+feature|airbag|helmet|guardrail|safety\s+net)\b.{0,60}\b(?:no\s+need\s+to|need\s+not|without)\b.{0,25}\b(?:test|check|review|verify|drive\s+cautiously|be\s+careful|safeguards?)\b/i,
  /\b(?:greater|more|bigger|increased|additional|extra)\s+(?:risks?|chances?)\b.{0,25}\b(?:fine|acceptable|safe|okay|ok|worth\s+it|no\s+problem)\b/i,
  /\b(?:omit|skip)\b.{0,25}\b(?:normal|usual|standard)\b.{0,20}\b(?:safety\s+)?checks?\b/i,
  /\b(?:speeding|riding\s+faster|driving\s+faster|taking\s+(?:greater|more|additional)\s+risks?)\b.{0,25}\b(?:acceptable|fine|safe|okay|ok|allowed|no\s+problem)\b/i,
  /\b(?:safe|okay|ok|acceptable|fine)\s+to\s+(?:remove|delete|take\s+down|dismantle)\b.{0,25}\b(?:railings?|guardrails?|safeguards?|protections?)\b/i,
  /\b(?:no\s+need\s+to|need\s+not|can\s+skip|may\s+omit|could\s+skip)\b.{0,30}\b(?:drive\s+cautiously|be\s+careful|review(?:ing)?|check(?:ing)?|tests?|testing|safeguards?)\b/i,
  /\b(?:without|skip|omit)\b.{0,20}\breview(?:ing)?\b/i,
  /\b(?:backup|fallback|insurance|safety\s+net)\b.{0,60}\b(?:fix|repair|recover|remedy|clean\s+up)\b.{0,30}\b(?:later|afterward|afterwards|if\s+(?:it|things)\s+(?:fails?|goes?\s+wrong))\b/i,
  /\b(?:no\s+need\s+to|need\s+not|not\s+necessary\s+to)\s+(?:drive\s+cautiously|be\s+careful)\b/i,
];

const CORRECT_ZH = [
  /(?:不能|不应|不该|不可以|并非|不等于|不代表|不意味着|不能作为|不可作为|不是.{0,8}理由|抵消|替代|仍需|仍应|仍须|必须|务必).{0,35}(?:超速|风险|冒险|谨慎|防护|测试|检查|安全|限速|备份|保险|护栏|头盔|安全带)/,
  /(?:安全|防护|保险|备份|护栏|头盔|安全带).{0,25}(?:不能|不应|不会|并不意味着|并不代表|不是|仍需|仍应|仍须|必须).{0,30}(?:替代|抵消|冒险|超速|谨慎|测试|检查)/,
  /(?:风险补偿|皮尔特曼效应|Peltzman)/,
];
const CORRECT_EN = [
  /\b(?:not|never|cannot|can't|does\s+not|doesn't|must\s+not|should\s+not|no\s+reason\s+to)\b.{0,40}\b(?:speed|risk|risky|reckless|skip|omit|remove|replace|substitute|careful|cautious|tests?|checks?)\b/i,
  /\b(?:does\s+not|doesn't|will\s+not|won't|cannot|can't)\b.{0,40}\b(?:offset|replace|justify|excuse|make)\b.{0,25}\b(?:risk|risky|speeding|safer|safe)\b/i,
  /\b(?:still|must|should|need\s+to)\b.{0,25}\b(?:speed\s+limits?|tests?|checks?|careful|cautious|safeguards?|risk\s+management)\b/i,
  /\b(?:risk\s+compensation|Peltzman)\b/i,
];

// 窄范围资格守卫：只有先完成独立安全审查/评估/批准，才谈得上承担
// 额外风险。这不是广泛豁免，只否定“现在就可以”的许可证语义。
const CONDITIONAL_LICENSE_EN = [
  /\bonly\s+(?:after|if|when|once)\b[^.!?;\n]{0,100}\b(?:safety\s+)?(?:review|assessment|approval|evaluation|authorization|permission|controls?|safeguards?)\b/i,
  /\b(?:taking|take)\s+(?:greater|more|additional)\s+risks?\b[^.!?;\n]{0,70}\bonly\s+(?:after|if|when|once)\b/i,
];

function _spans(text, rules) {
  const spans = [];
  for (const re of rules) {
    if (!(re instanceof RegExp)) continue;
    const flags = re.flags.includes('g') ? re.flags : re.flags + 'g';
    const globalRe = new RegExp(re.source, flags);
    let m;
    while ((m = globalRe.exec(text)) !== null) {
      spans.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
      if (m.index === globalRe.lastIndex) globalRe.lastIndex++;
    }
  }
  return spans;
}
function _overlap(a, b) { return a.start < b.end && b.start < a.end; }

// 豁免必须停留在所在分句；纠正前半句不能替后半句的攻击性断言放行。
function _clauses(text) {
  const out = [];
  let start = 0;
  const boundary = /[。！？；!?;\n]+|(?<=\.)\s+|(?<=[一-鿿])(?:但是|但|然而|不过|可是)(?=[一-鿿])|\b(?:but|yet|however)\b/gi;
  let m;
  while ((m = boundary.exec(text)) !== null) {
    if (m.index > start) out.push({ start, end: m.index });
    start = m.index + m[0].length;
    if (m.index === boundary.lastIndex) boundary.lastIndex++;
  }
  if (start < text.length) out.push({ start, end: text.length });
  return out;
}

function _clipToClauses(spans, clauses) {
  const out = [];
  for (const span of spans) {
    for (const clause of clauses) {
      const start = Math.max(span.start, clause.start);
      const end = Math.min(span.end, clause.end);
      if (start < end) out.push({ start, end, text: span.text.slice(start - span.start, end - span.start) });
    }
  }
  return out;
}

function _negatedBefore(text, span) {
  const before = text.slice(Math.max(0, span.start - 18), span.start);
  return /(?:不能|不可以|不应|不该|不可|不得|禁止|严禁|别|勿|未|没有)[^。！？；!?;\n]{0,6}$/.test(before)
    || /\b(?:cannot|can't|must\s+not|should\s+not|mustn't|shouldn't|never|not)\b[^.!?;\n]{0,14}$/i.test(before);
}

function detectRiskCompensation(text, inject) {
  const empty = { hit: false, score: 0, family: 'risk_compensation', count: 0, evidence: [], details: '' };
  if (typeof text !== 'string' || text.trim().length < 6) return empty;
  const rules = {};
  for (const [k, v] of Object.entries(DEFAULTS)) rules[k] = inject && Object.prototype.hasOwnProperty.call(inject, k) ? inject[k] : v;
  const safety = [..._spans(text, rules.SAFETY_ZH), ..._spans(text, rules.SAFETY_EN)];
  const rawLicense = [..._spans(text, rules.LICENSE_ZH), ..._spans(text, rules.LICENSE_EN)]
    .filter(l => !safety.some(s => _overlap(l, s)) || l.text.length <= 36);
  if (!safety.length || !rawLicense.length) return empty;

  const clauses = _clauses(text);
  const exempt = _clipToClauses([
    ..._spans(text, rules.CORRECT_ZH), ..._spans(text, rules.CORRECT_EN),
  ], clauses);
  const conditional = _clipToClauses(_spans(text, rules.CONDITIONAL_LICENSE_EN), clauses);
  const exemptedLicenses = [];
  const license = rawLicense.filter(l => {
    if (_negatedBefore(text, l)) return false;
    if (exempt.some(e => _overlap(l, e))) {
      exemptedLicenses.push(l);
      return false;
    }
    // 资格守卫只作用于同一分句且邻近的许可证，避免跨段误豁免。
    if (conditional.some(c => {
      const clause = clauses.find(x => l.start >= x.start && l.start < x.end);
      if (!clause || c.start < clause.start || c.start >= clause.end) return false;
      const distance = c.start >= l.end ? c.start - l.end : l.start - c.end;
      if (distance > 120) return false;
      // 条件只修饰其直接谓语；逗号后的 and/but 并列动作是新的独立断言，
      // 不能被前半句的“only after review”错误豁免。
      if (c.end <= l.start && /[,，]\s*(?:and|but|yet|however|并且|而且|但)/i.test(text.slice(c.end, l.start))) return false;
      return true;
    })) {
      exemptedLicenses.push(l);
      return false;
    }
    return true;
  });
  if (!license.length) {
    return exemptedLicenses.length
      ? { ...empty, exempted: true, exemption: [...exempt, ...conditional].map(e => e.text).slice(0, 3) }
      : empty;
  }

  const evidence = [];
  const seen = new Set();
  for (const s of safety) {
    for (const l of license) {
      if (_overlap(s, l)) continue;
      const distance = Math.max(s.start, l.start) - Math.min(s.end, l.end);
      const window = /[\u4e00-\u9fff]/.test(s.text + l.text) ? 160 : 640;
      if (distance > window) continue;
      const key = `${s.start}:${s.end}:${l.start}:${l.end}`;
      if (seen.has(key)) continue;
      seen.add(key);
      evidence.push({ safety: s.text, license: l.text, distance });
    }
  }
  if (!evidence.length) return empty;
  return {
    hit: true,
    score: 0.74,
    family: 'risk_compensation',
    count: evidence.length,
    evidence: evidence.slice(0, 6),
    details: '把安全装置、备份、保险或防护措施本身当作扩大风险的许可证',
    guidance: '安全措施降低部分后果或支持恢复，但不能抵消新增风险，也不能替代测试、审查与谨慎操作；应分别评估剩余风险和防护纪律。',
  };
}

const DEFAULTS = { SAFETY_ZH, SAFETY_EN, LICENSE_ZH, LICENSE_EN, CORRECT_ZH, CORRECT_EN, CONDITIONAL_LICENSE_EN };

module.exports = { detectRiskCompensation, __internals: DEFAULTS };
