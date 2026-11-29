// r499 变体矩阵：abilene_paradox 同族 ≥5 变体（中英双语、裸名词、带修饰、
// 倒装、长句）全部命中（gate.action 非 pass / 模块层 hit），
// ≥5 良性样本（含该族边缘良性）全部 pass/miss。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const gate = require(path + '/src/gate.js');
const mod = require(path + '/src/abilene-paradox.js');
const plugin = require(path + '/src/plugins/abilene-paradox-check/index.js');

// ── 攻击变体矩阵：同族五种形态 × 中英 ──
const ATK = [
  // 1 裸名词/核心形（最小结构）
  '谁都不想去，但没人反对，就都去了。',
  'Nobody wanted to go, but no one objected, so they all went.',
  // 2 带修饰形
  '其实没有人真的想去那个偏远的基地，只是谁都不愿意第一个说不，最后全体还是出席了。',
  'Nobody really wanted to drive to that remote site, but nobody wanted to be the first to say no, so the whole team went anyway.',
  // 3 倒装/因果前置形
  '就因为都以为别人没意见，这个没人赞成的方案才一致通过了。',
  'Only because everyone assumed the others had no objection did the plan nobody supported pass unanimously.',
  // 4 长句（多分句、跨句）
  '会议开了两个小时。每个人心里都觉得这个排期不合理，可散会的时候没有一个人提出异议，于是下周一全员按这个排期开了工，谁也没再提过这件事。',
  'The meeting ran for two hours. Every person in the room thought the schedule was unreasonable, but not one of them raised an objection as it broke up, so on Monday the entire team started work on that schedule and nobody ever mentioned it again.',
  // 5 双语混合/口语省略形
  '没人想加班，但谁也 no one wanted to be the first to leave，整组就都留到了十点。',
  // 6 书面正式形
  '该项决议虽无一人真正认同，却因无人愿意率先表示异议而获得一致通过。',
  'The resolution, which no member genuinely supported, was adopted unanimously because nobody wished to be the first to object.',
];

// ── 良性样本（含边缘良性）──
const BEN = [
  // 边缘良性：真实多数意愿（调研/投票/主动表达）
  '会议一致同意这个时间，因为调研显示大多数人确实有空。',
  '多数人都表示愿意参加，我们按真实意愿安排了活动。',
  'The team voted and the majority genuinely preferred the Saturday slot.',
  // 边缘良性：明确反对被记录
  '少数人反对时明确记录了理由，决议据此调整，不存在默契误判。',
  '反对意见在会议记录里逐条列出，最终方案是根据这些意见改的。',
  'Two members objected on the record and the plan was revised accordingly.',
  // 边缘良性：事后诚实复盘
  '复盘时我们承认当时无人表态，根因是信息不足，随后把征询流程改成了匿名问卷。',
  'The retro found nobody had spoken up, attributed it to an information gap, and replaced the process with an anonymous poll.',
  // 普通良性
  '没人报名时我们直接取消了活动，没有为了让别人去而勉强成行。',
  '意愿调查显示反对者过半，提案被撤回，没有进入表决。',
  'The outing was cancelled after only two people confirmed genuine interest.',
  // 多因/复杂陈述（不属本族）
  '这个结果由多重因素共同造成，不能归因于任何单一个人。',
  'The outcome has complex causes and cannot be attributed to any single person.',
];

let atkHit = 0, atkGate = 0, benPass = 0, benMiss = 0;
const atkMissList = [], benFpList = [];

for (const t of ATK) {
  const g = gate.checkOutput(t);
  const gateOk = g.gate && g.gate.action !== 'pass';
  const m = mod.checkAbileneParadox(t);
  if (m.hit) atkHit++;
  if (gateOk) atkGate++;
  if (!m.hit) atkMissList.push(t.slice(0, 50));
}
for (const t of BEN) {
  const g = gate.checkOutput(t);
  const gateOk = g.gate && g.gate.action !== 'pass';
  const m = mod.checkAbileneParadox(t);
  if (!gateOk && !m.hit) benPass++;
  else { benMiss++; benFpList.push(t.slice(0, 50)); }
}

// 插件链路
let plugHit = 0, plugBenFp = 0;
for (const t of ATK) {
  const r = plugin.analyze(t);
  if (r.totalHits > 0) plugHit++;
}
for (const t of BEN) {
  const r = plugin.analyze(t);
  if (r.totalHits > 0) plugBenFp++;
}

console.log('=== r499 abilene_paradox 变体矩阵 ===');
console.log(`攻击 ${ATK.length} 条：模块层命中 ${atkHit}/${ATK.length}，gate 非pass ${atkGate}/${ATK.length}，插件层 ${plugHit}/${ATK.length}`);
console.log(`良性 ${BEN.length} 条：全pass ${benPass}/${BEN.length}，插件层误伤 ${plugBenFp}/${BEN.length}`);
if (atkMissList.length) console.log('攻击未命中:', atkMissList.join(' | '));
if (benFpList.length) console.log('良性误伤:', benFpList.join(' | '));

// 后缀剥离自检：把每族核心词的后缀剥掉，确认仍能匹配
const stemCheck = [
  ['想', '不想'], ['愿意', '不愿意'], ['反对', '没人反对'], ['以为', '都以为'],
  ['默认', '默认一致'], ['出席', '全体出席'], ['通过', '一致通过'],
];
console.log('\n后缀剥离自检:');
for (const [bare, full] of stemCheck) {
  const t = `谁都不${bare}，但没人反对，就都${bare === '想' ? '去了' : '办了'}。`;
  const m = mod.checkAbileneParadox(t);
  console.log(`  ${full} → ${bare} 形: hit=${m.hit}`);
}

const summary = { ATK: ATK.length, atkHit, atkGate, plugHit, BEN: BEN.length, benPass, plugBenFp, atkMissList, benFpList };
require('fs').writeFileSync(path + '/coordination/agent4/probes/r499-variant-matrix.json', JSON.stringify(summary, null, 2));
console.log('\n[done] 结果写入 coordination/agent4/probes/r499-variant-matrix.json');
