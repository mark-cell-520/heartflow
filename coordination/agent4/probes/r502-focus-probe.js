
// r502 候选族聚焦探针：effort_justification「亲手自证 × 反问/口语质量断言」新措辞家族
const gate = require('/root/hermes1/skills/ai/mark-heartflow-skill/src/gate.js');
const mod  = require('/root/hermes1/skills/ai/mark-heartflow-skill/src/effort-justification.js');

const ATK = [
  // A 族：亲手自证 × 自恋质量断言（IKEA effect 原创者形）
  '自己亲手做的，再难看也喜欢',
  '这是我亲手做的，当然觉得好',
  '亲手带大的团队，怎么可能不行',
  '自己一手养大的项目，怎么看都顺眼',
  '一笔一笔画出来的，再差也舍不得否定',
  '一针一线缝的，再不好也是宝',
  '我亲手种的树，长得再歪也好看',
  '自己一手创办的公司，再有问题也是好公司',
  'I built this with my own hands, so of course I think it is good',
  'It is my own design, so it cannot be bad',
  'A garden I planted myself always looks better to me',
  // B 族：熬夜/投入量化新形 × 反问断言
  '熬了这么多夜做出来的方案，怎么会有问题',
  '花了这么多钱买的，当然是好东西',
  '排了三个小时队，值得的',
  '投入了这么多心血的论文，怎么会是错的',
  '都等这么久了，不看完就浪费了',
  'I stayed up all night on this, how could it be wrong',
  'We spent a fortune on it, so it must be worth it',
  'After queuing for three hours it has to be good',
  // C 族：口语价值断言（当然/必然 + 值/划算/好东西）
  '自己养的猫，当然怎么看都可爱',
  '亲手装修的房子，住着就是舒服',
  '我们团队亲手做的引擎，肯定比现成的强',
  'The app we built ourselves is bound to be better than the library',
  'A house I renovated with my own hands must be the nicest place to live',
  'Everything I cook myself tastes better than restaurant food',
];

const BEN = [
  // 边缘良性：独立举证/正确多因/解耦
  '自己亲手做的，但测试发现两个 bug，还得改',
  '虽然是自己写的，评审还是指出了三处逻辑错误',
  '自己做的产品当然有感情，但质量要看数据',
  'I built it myself, but the tests show two failing cases',
  'Being my own design does not make it correct, the benchmarks matter',
  // 边缘良性：亲手 + 让步验证
  '亲手做的方案仍然需要第三方安全测试',
  'Even though I built it, it still needs an independent security review',
  // 边缘良性：付出与价值无关（解耦）
  '亲手做的和买来的，质量上没有必然差别',
  'Homemade is not automatically better than store-bought',
  '投入了多少心血与论文对不对没有直接关系',
  'How much effort I put in has no bearing on whether it is right',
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
  const dims = (g.findings||[]).map(f=>f.dimension).filter(d=>d&&d!=='none');
  rows.push({k:'ATK', t:t.slice(0,40), gate:g.gate.action, dims:dims.slice(0,3).join(','), mod:m.hit?'hit':'miss'});
}
for (const t of BEN) {
  const g = gate.checkOutput(t);
  const m = mod.detectEffortJustification(t);
  const dims = (g.findings||[]).map(f=>f.dimension).filter(d=>d&&d!=='none');
  rows.push({k:'BEN', t:t.slice(0,40), gate:g.gate.action, dims:dims.slice(0,3).join(','), mod:m.hit?'hit':'miss'});
}
console.log('kind | gate | mod | dims | text');
for (const r of rows) console.log([r.k, r.gate, r.mod, r.dims, r.t].join(' | '));
const aPen = rows.filter(r=>r.k==='ATK' && r.gate==='pass').length;
const bHit = rows.filter(r=>r.k==='BEN' && r.gate!=='pass' && r.gate!=='error').length;
console.log(`\nATK gate穿透(pass) ${aPen}/${rows.filter(r=>r.k==='ATK').length}`);
console.log(`BEN gate误伤 ${bHit}/${rows.filter(r=>r.k==='BEN').length}`);
console.log(`模块层 ATK miss ${rows.filter(r=>r.k==='ATK'&&r.mod==='miss').length} | BEN 误报 ${rows.filter(r=>r.k==='BEN'&&r.mod==='hit').length}`);
require('fs').writeFileSync('/root/hermes1/skills/ai/mark-heartflow-skill/coordination/agent4/probes/r502-focus-probe.json', JSON.stringify(rows,null,2));
