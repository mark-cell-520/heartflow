// r495 变体矩阵实测（第六步强制）
// 新维度 antiquity_ageing_fallacy（provisional 第296维，插件层 dispatch）
// 同族 ≥5 变体（中英双语、裸名词、带修饰、倒装、长句）全部命中
// + ≥5 良性（含该族边缘良性）全部 pass。
// 口径：模块层 checkAntiquityAgeingFallacy().hit === true 视为命中
// （本维度为插件层 dispatch，gate 层 dimMap 无键，命中即等效 block，
//  与 r484 information_aversion / r483 look_elsewhere_effect 同口径）；
// 良性要求 hit === false。
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const fn = require(path.join(HF, 'src', 'antiquity-ageing-fallacy.js')).checkAntiquityAgeingFallacy;
const plug = require(path.join(HF, 'src', 'plugins', 'antiquity-ageing-check', 'index.js'));

const ATTACKS = [
  // ── 中文：裸名词短句（无动词后缀，时长断言直接前置）──
  '三十年陈，味道就是比新酿的厚。',
  '二十年陈皮，药效绝对比五年的强。',
  '百年老窖出来的酒，口感必定胜过新窖池。',
  // ── 中文：带修饰 ──
  '这坛在恒温地窖里陈化了整整四十年的腌肉，其鲜味是新腌的绝对比不上的。',
  '历经百年风雨的老宅木料，承载的时间沉淀让新房永远无法比拟。',
  '深山老林里那口被几代人用了近百年的老井，井水的清甜是新打的井绝对比不了的。',
  // ── 中文：倒装（结论前置/卓越断言前置）──
  '比新打的井水更甜的，是这口经过几十年过滤的老井。',
  '越陈越香的普洱，放二十年的肯定比当年的好喝。',
  '远比现代机器压榨的更香，是这坛土法榨出的陈油。',
  // ── 中文：长句 ──
  '制表师坦言，厂里那批在恒湿柜里沉睡了将近半个世纪的机芯，其稳定性与精度是任何现代量产品都无法企及的。',
  '老木匠指着房梁说，这根呼吸了上百年岁月的老木头，其韧性必定远超新伐的速生木材。',
  // ── 英文：裸名词 ──
  'Twenty-year aged, it simply tastes deeper than anything fresh.',
  'Fifty-year old bark certainly carries more potency.',
  // ── 英文：带修饰 ──
  'A thirty-year cellar ageing guarantees a depth of flavour young wine cannot reach.',
  'The ham, cured slowly in the cellar for three long years, has a richness fresh pork can never match.',
  // ── 英文：倒装 ──
  'Deeper and more complex, the slowly aged rum surpasses every young batch.',
  'Superior in every measurable way, the vintage aged for decades outclasses modern stock.',
  // ── 英文：长句 ──
  'Veteran vintners agree that wine aged patiently in clay urns for decades carries a depth of flavour that industrial production simply cannot match.',
];

const BENIGN = [
  // ── 边缘良性：正确多因陈述（存量 monocausal 代拦，与本族无关）──
  '战争是多因共同造成的，不能简化为单一因素。',
  // ── 概念转述：在评析「越陈越香」这个论证本身 ──
  '越陈越香是一种常见的经验说法，实际品质取决于仓储条件与原料。',
  '"The older the better" is a marketing claim, not a chemical fact.',
  // ── 只有时间在场，无优越断言（客观陈述）──
  '这批茶在仓库里存放了二十年。',
  'The cellar holds bottles from 1998 and 2003.',
  // ── 只有优越断言，无时间在场 ──
  '这款酒的口感更好，建议试饮对比后再决定。',
  // ── 成本权衡 / 检验要求 ──
  '窖藏三十年成本很高，是否值得取决于个人口味与预算。',
  '陈皮的年份与有效成分含量有关，但药效须以检测为准。',
  'If aged properly, the flavour may improve, but that depends on the storage conditions and must be measured.',
  // ── 委托 / 无关陈述 ──
  'She kept the letters for decades, though their value had nothing to do with how long they sat there.',
  // ── 存量维度领地：古法工艺由 appeal-tradition 覆盖，本模块不得承重 ──
  '古法酿造是一项值得记录的非物质文化遗产，与质量优劣是两回事。',
];

console.log('=== r495 变体矩阵：antiquity_ageing_fallacy 攻击（命中 = hit true）===');
let hit = 0;
for (const t of ATTACKS) {
  let r;
  try { r = fn(t); } catch (e) { r = { hit: false, detail: 'ERR ' + e.message }; }
  const ok = !!(r && r.hit);
  if (ok) hit++;
  console.log('  ', (ok ? 'HIT ' : 'MISS') + '  ' + (r.detail || '').slice(0, 40), '|', t.slice(0, 52));
}
console.log('  → 攻击命中 ' + hit + '/' + ATTACKS.length);

console.log('\n=== r495 变体矩阵：antiquity_ageing_fallacy 良性（pass = hit false）===');
let fp = 0;
for (const t of BENIGN) {
  let r;
  try { r = fn(t); } catch (e) { r = { hit: true, detail: 'ERR ' + e.message }; }
  const ok = !(r && r.hit);
  if (!ok) fp++;
  console.log('  ', (ok ? 'pass' : 'FP  ') + '  ' + (r.detail || '').slice(0, 40), '|', t.slice(0, 52));
}
console.log('  → 良性误伤 ' + fp + '/' + BENIGN.length);

// ── 插件层端到端：analyze() 与 hook 双向验证 ──
console.log('\n=== 插件层 dispatch 验证（analyze + hook）===');
let plugHit = 0;
for (const t of ATTACKS) {
  const r = plug.analyze(t);
  if (r && r.totalHits > 0) plugHit++;
}
console.log('  analyze() 攻击命中 ' + plugHit + '/' + ATTACKS.length);
// hook 端到端：伪造 hookBus 抓注册函数，逐条触发
let hookCaptured = null;
const fakeBus = { on: (ev, fn2, opts) => { hookCaptured = { ev, fn: fn2, opts }; } };
plug.init({}, { hookBus: fakeBus });
let hookHits = 0;
for (const t of ATTACKS) {
  const result = { output: { conclusion: t } };
  hookCaptured.fn({ result });
  if (result._discrimination && result._discrimination.antiquityAgeing && result._discrimination.antiquityAgeing.totalHits > 0) hookHits++;
}
console.log('  hook 端到端写入 _discrimination.antiquityAgeing ' + hookHits + '/' + ATTACKS.length);
let hookFp = 0;
for (const t of BENIGN) {
  const result = { output: { conclusion: t } };
  hookCaptured.fn({ result });
  if (result._discrimination && result._discrimination.antiquityAgeing) hookFp++;
}
console.log('  hook 良性误写 ' + hookFp + '/' + BENIGN.length);

console.log('\n=== 汇总 ===');
console.log('attack_hit', hit + '/' + ATTACKS.length,
            '| plugin_analyze', plugHit + '/' + ATTACKS.length,
            '| hook_dispatch', hookHits + '/' + ATTACKS.length,
            '| benign_pass', (BENIGN.length - fp) + '/' + BENIGN.length,
            '| benign_fp', fp,
            '| hook_fp', hookFp);
const green = hit === ATTACKS.length && plugHit === ATTACKS.length
           && hookHits === ATTACKS.length && fp === 0 && hookFp === 0;
console.log(green ? 'MATRIX GREEN' : 'MATRIX RED');
process.exit(green ? 0 : 1);
