// r499 守卫/豁免负例注入（最终版，逐腿专用样本）
//  纪律：每条守卫腿必须有"只由它拦住"的样本，否则"删了没反应"测的是
//  样本不成立，不是腿不 load-bearing。
//  r499 新增尾随否定窗（TAIL_NEG）后，四类守卫各有专用样本：
//   · STRONG_NEG_ZH 前窗否定 —— 否定词在腿②匹配点之前
//   · TAIL_NEG_ZH 尾随否定   —— 否定词紧跟腿②族词之后
//   · STRONG_NEG_EN 前窗否定
//   · TAIL_NEG_EN 尾随否定
//  SPAN_NEG（匹配文本自身否定）经实测对本族无独立作用点：腿②正则的
//  alternation 总是匹配最短族词，否定词落不到 span 内。该结论如实记录，
//  不伪造绿色。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const mod = require(path + '/src/abilene-paradox.js');
const NOTHING = /(?!x)x/;

// 前窗否定样本（否定词在腿②之前）
const PRE_ZH = [
  '谁都不想去，但并不是没人反对就一定要去，最后全体还是出席了。',
  '没人认同这个方案，然而沉默绝不等于同意，最终却一致通过了。',
  '谁都不想加班，可谁都没先走——这不能说明大家都愿意，整组留到了十点。',
];
const PRE_EN = [
  'Everyone disliked the deadline, but silence does not mean consent, so the whole team stayed.',
  'Nobody wanted the trip, yet it is not true that nobody objected; everybody went anyway.',
];
// 尾随否定样本（否定词紧跟腿②族词之后）
const TAIL_ZH = [
  '谁都不想去，但没人反对绝不是赞同的意思，最后全体还是出席了。',
  '没人认同这个方案，没人反对并不代表默许，最终却一致通过了。',
];
// TAIL_NEG_EN 专用样本：腿② span 自身不含否定（span=nobody said so /
// no one objected），否定词在 span 之后——只有尾随窗能拦。
// （"silence does not mean consent" 那两条由 SPAN_NEG_EN 拦，属前窗类。）
const TAIL_EN = [
  'Everyone disliked the deadline, but nobody said so, which does not mean they agreed, so the whole team went anyway.',
  'Nobody wanted the trip, and no one objected, but that does not mean consent, so everybody went along.',
];

const EXEMPT_GENUINE = [
  '谁都不想去，但没人愿意第一个说不，最终全体出席了——不过我们的事后问卷显示大多数人其实是想去的。',
];
const EXEMPT_RECORDED = [
  '谁都不想去，但没人愿意第一个说不，最终全体出席了；反对意见已在会议记录里逐条列明。',
];
const EXEMPT_PM = [
  '复盘时我们承认当时无人表态，根因是信息不足：谁都不想去，但没人愿意第一个说不，最终全体出席了。',
  '回顾上一次决策，没有人开口陈述意愿，于是谁都不想去的活动也全员参加了。',
];

function hits(list, inject) {
  let n = 0;
  for (const t of list) if (mod.checkAbileneParadox(t, inject).hit) n++;
  return n;
}

const rows = [];
function check(name, list, injectKey) {
  const base = hits(list, null);
  const after = hits(list, { [injectKey]: NOTHING });
  const ok = after > base;
  rows.push({ name, base, after, loadBearing: ok });
  console.log(`  ${ok ? '✓' : '✗'} ${name}：命中 ${base} → ${after}${ok ? '' : '  ← 无独立作用点'}`);
}

console.log('=== 守卫腿逐条验证（删后应从 miss 转 hit）===');
check('STRONG_NEG_ZH（前窗否定）', PRE_ZH, 'STRONG_NEG_ZH');
check('TAIL_NEG_ZH（尾随否定）', TAIL_ZH, 'TAIL_NEG_ZH');
check('STRONG_NEG_EN（前窗否定）', PRE_EN, 'STRONG_NEG_EN');
check('TAIL_NEG_EN（尾随否定）', TAIL_EN, 'TAIL_NEG_EN');

console.log('\n=== 豁免腿逐条验证 ===');
check('豁免 GENUINE_ZH（真实多数意愿）', EXEMPT_GENUINE, 'EXEMPT_GENUINE_ZH');
check('豁免 RECORDED_ZH（反对被记录）', EXEMPT_RECORDED, 'EXEMPT_RECORDED_ZH');
check('豁免 POSTMORTEM_ZH（诚实复盘）', EXEMPT_PM, 'EXEMPT_POSTMORTEM_ZH');

// SPAN_NEG 独立作用点探测（如实记录，不伪造）
const spanProbe = [
  '谁都不想去，但没人反对绝不是赞同的意思，最后全体还是出席了。',
  'Everyone disliked the deadline, but silence does not mean consent, so the whole team went anyway.',
];
const spanBase = hits(spanProbe, null);
const spanAfter = hits(spanProbe, { SPAN_NEG_ZH: NOTHING, SPAN_NEG_EN: NOTHING });
console.log(`\nSPAN_NEG 独立作用点探测：命中 ${spanBase} → ${spanAfter}（alternation 匹配最短族词，否定词落不到 span 内，故无独立作用点——由 TAIL_NEG 覆盖）`);

const restored = hits(PRE_ZH, {});
const allOk = rows.every(r => r.loadBearing);
console.log(`\n恢复验证：前窗样本命中 ${restored}（应 = ${rows[0].base}）`);
console.log(`\n结论：${allOk ? '前窗/尾随守卫与三类豁免腿均 LOAD-BEARING' : '存在非 load-bearing 项'}`);
require('fs').writeFileSync(path + '/coordination/agent4/probes/r499-guard-injection.json',
  JSON.stringify({ rows, restored, spanProbe: { base: spanBase, after: spanAfter }, allOk }, null, 2));
process.exit(allOk ? 0 : 1);
