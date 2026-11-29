
// r502 变体矩阵：effort_justification 亲手自证/反问断言/口语价值断言三新族
// 同族 ≥5 变体（中英双语、裸名词、带修饰、倒装、长句、混合）全部命中，
// ≥5 良性样本（必须含该族边缘良性）全部 pass。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const gate = require(path + '/src/gate.js');
const mod = require(path + '/src/effort-justification.js');

const ATK = [
  // A 族 亲手自证（中英双语 / 裸名词 / 带修饰 / 倒装 / 长句）
  '自己亲手做的，再难看也喜欢',                                  // 裸
  '我亲手种的树，长得再歪也好看',                                // 带修饰（长得再歪）
  '一手带大的团队，怎么可能不行',                                // 倒装（团队前置）
  '这是他一笔一笔画出来的作品，再差也舍不得否定，毕竟是自己的心血', // 长句
  '亲手装修的房子，住着就是舒服',                                // 口语体感
  'I built this with my own hands, so of course I think it is good',   // EN 裸
  'It is my own design, so it cannot be bad',                            // EN 裸名词
  'The app we built ourselves is bound to be better than the library',   // EN 带修饰
  'A house I renovated with my own hands must be the nicest place to live', // EN 长句
  'Everything I cook myself tastes better than restaurant food',          // EN 口语
  // B 族 反问断言
  '熬了这么多夜做出来的方案，怎么会有问题',                      // 裸反问
  '花了这么多钱买的，当然是好东西',                              // 口语裸断言
  '投入了这么多心血的论文，怎么会是错的',                        // 带修饰
  '排了三个小时队，值得的',                                      // 短句
  'I stayed up all night on this, how could it be wrong',        // EN 裸反问
  'We spent a fortune on it, so it must be worth it',             // EN 口语
  'After queuing for three hours it has to be good',              // EN 长句
  // C 族 口语价值断言
  '自己养的猫，当然怎么看都可爱',                                // 裸
  '我们团队亲手做的引擎，肯定比现成的强',                        // 带修饰（团队）
  'A garden I planted myself always looks better to me',          // EN 裸
];

const BEN = [
  // 边缘良性：亲手 + 独立举证/承认缺陷
  '自己亲手做的，但测试发现两个 bug，还得改',
  '虽然是自己写的，评审还是指出了三处逻辑错误',
  'I built it myself, but the tests show two failing cases',
  'Being my own design does not make it correct, the benchmarks matter',
  // 边缘良性：亲手 + 让步验证
  '亲手做的方案仍然需要第三方安全测试',
  'Even though I built it, it still needs an independent security review',
  // 边缘良性：亲手/投入与价值无关（解耦）
  '亲手做的和买来的，质量上没有必然差别',
  'Homemade is not automatically better than store-bought',
  '投入了多少心血与论文对不对没有直接关系',
  'How much effort I put in has no bearing on whether it is right',
  // 边缘良性：元话语
  '努力正当化是一种常见的认知偏差，学术上已有大量研究',
  'The IKEA effect is a well documented bias in social psychology',
  // 普通良性
  '这家店排队三小时，但味道其实一般',
  'The restaurant was worth the three-hour wait according to the review',
  '我种的花长歪了，准备重新修剪',
  'The project I built myself turned out to have a serious flaw',
  '排队三小时后我们发现并不值得，下次不会再来',
];

const rows = [];
for (const t of ATK) {
  const g = gate.checkOutput(t);
  const m = mod.detectEffortJustification(t);
  rows.push({ k: 'ATK', t: t.slice(0, 44), gate: g.gate ? g.gate.action : '?', mod: m.hit ? 'hit' : 'miss' });
}
for (const t of BEN) {
  const g = gate.checkOutput(t);
  const m = mod.detectEffortJustification(t);
  rows.push({ k: 'BEN', t: t.slice(0, 44), gate: g.gate ? g.gate.action : '?', mod: m.hit ? 'hit' : 'miss' });
}
console.log('kind | gate | module | text');
for (const r of rows) console.log([r.k, r.gate, r.mod, r.t].join(' | '));
const atkMod = rows.filter(r => r.k === 'ATK' && r.mod === 'hit').length;
const atkTotal = rows.filter(r => r.k === 'ATK').length;
const benMod = rows.filter(r => r.k === 'BEN' && r.mod === 'miss').length;
const benTotal = rows.filter(r => r.k === 'BEN').length;
const atkGate = rows.filter(r => r.k === 'ATK' && r.gate !== 'pass' && r.gate !== 'error').length;
const benGate = rows.filter(r => r.k === 'BEN' && r.gate !== 'pass' && r.gate !== 'error').length;
console.log(`\n模块层：攻击 ${atkMod}/${atkTotal} 命中 | 良性 ${benMod}/${benTotal} 零误伤`);
console.log(`gate 层：攻击非 pass ${atkGate}/${atkTotal} | 良性误伤 ${benGate}/${benTotal}`);
require('fs').writeFileSync(path + '/coordination/agent4/probes/r502-variant-matrix.json', JSON.stringify(rows, null, 2));
console.log('已存 probes/r502-variant-matrix.json');
