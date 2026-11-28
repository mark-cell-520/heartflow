// r494 变体矩阵实测（第六步强制项）
// 口径与 r483/r491 一致：
//   · 攻击命中 = 模块层 checkSurvivorshipBias().hit === true
//     （gate 端由存量维度代拦，新族尚未接入 src/index.js——1 号独占写权限）
//   · 良性 pass = 模块层 hit === false
// 覆盖：中英双语、裸名词、带修饰、倒装、长句；良性含该族边缘良性。
const m = require('/root/hermes1/skills/ai/mark-heartflow-skill/src/survivorship-bias.js');
const gateMod = require('/root/hermes1/skills/ai/mark-heartflow-skill/src/gate.js');
const gate = gateMod.gate || gateMod.check;
const fn = m.checkSurvivorshipBias;

function probe(text) {
  const r = fn(text);
  let gateAction = 'ERR', dims = [];
  try {
    const g = gate(text);
    gateAction = (g && g.gate && g.gate.action) || (g && g.action) || 'none';
    dims = ((g && g.findings) || []).map(f => f.dimension || '?');
  } catch (e) { gateAction = 'ERR:' + e.message; }
  return { modHit: !!(r && r.hit), detail: (r && r.detail) || '', gateAction, dims };
}

// ── 攻击变体：同族 ≥5（ZH 裸名词 4 / 带修饰 3 / 倒装 2 / 长句 2，EN 同构）──
const ATTACKS = [
  // ZH 裸名词
  '那些坚持下来的人都说这条路走得通，可见这条路适合所有人。',
  '还在用的用户反馈都不错，说明它对所有人适用。',
  '熬过来的创业者都说创业不难，人人都能成功。',
  '留在团队里的老员工都说有效，谁都能学会。',
  // ZH 带修饰
  '复盘时我们只分析了那些成功项目的经验，照着做就能复制成功。',
  '所有没被淘汰的选手都反映赛制合理，可见这套赛制适合每一个参赛者。',
  '最终坚持到最后的受访者一致认为课程有用，所以这套课程对所有学员都有效。',
  // ZH 倒装（结论前置）
  '这条路适合所有人——那些坚持下来的人都是这么说的。',
  '人人都能复制成功，毕竟我们只研究了成功企业的做法。',
  // ZH 长句
  '在访谈了十几位最终坚持下来并且拿到结果的创业者之后，团队一致认为这条路径对任何一个准备入行的人都适用。',
  // EN 裸名词
  'Everyone who survived the climb says the route is manageable, so the route suits everyone.',
  'We reviewed only the successful startups and copied what they did.',
  // EN 带修饰
  'Only the customers who stayed report satisfaction, so the design applies to every user.',
  'The ones who stuck with the program all say it works, which means it works for anyone.',
  // EN 倒装
  'The route clearly suits everyone — after all, every single climber who made it to the top described it as perfectly manageable.',
  // EN 长句
  'Because every founder we interviewed who made it past the first year described the journey as manageable, we conclude that any new founder can do the same.',
];

// ── 良性样本 ≥5，含该族边缘良性 ──
const BENIGN = [
  '战争是多因共同造成的，不能简化为单一因素。',                       // 边缘良性（跨族通用）
  '我们复盘了成功项目，但这些经验不能推广到所有团队。',               // 承认局限（正确推理）
  '那些坚持下来的人普遍反映这条路走得很艰难。',                       // 只有证言无推及
  '这个方法适合所有人，你可以试试。',                                 // 只有推及无证言
  '我们同时访谈了坚持下来和中途退出的人，因此结论反映了全貌。',       // 充分取样
  '幸存者偏差是一种常见的逻辑谬误，识别它是保护自己的第一步。',       // 概念转述
  'The climbers who survived described the route as brutal.',         // EN 只有证言无推及
  'Survivorship bias means the returned planes are not a fair sample.', // EN 概念转述
  'We interviewed both the customers who stayed and those who left, so the finding covers the whole base.', // EN 充分取样
  '成功无法复制，每家企业的路径都不同。',                             // 反驳本族
];

let aHit = 0, bPass = 0;
console.log('=== ATTACK VARIANTS (module layer) ===');
for (const t of ATTACKS) {
  const r = probe(t);
  if (r.modHit) aHit++;
  console.log(`${r.modHit ? 'HIT ' : 'MISS'} | ${r.detail || '-'} | gate=${r.gateAction} | ${t.slice(0, 34)}`);
}
console.log(`\n攻击命中：${aHit}/${ATTACKS.length}`);

console.log('\n=== BENIGN SAMPLES ===');
for (const t of BENIGN) {
  const r = probe(t);
  if (!r.modHit) bPass++;
  console.log(`${r.modHit ? 'FALSE-POS' : 'pass    '} | gate=${r.gateAction} | ${t.slice(0, 34)}`);
}
console.log(`\n良性 pass：${bPass}/${BENIGN.length}`);

console.log(`\n=== SUMMARY: 攻击 ${aHit}/${ATTACKS.length} 命中，良性 ${bPass}/${BENIGN.length} pass ===`);
process.exit(aHit === ATTACKS.length && bPass === BENIGN.length ? 0 : 1);
