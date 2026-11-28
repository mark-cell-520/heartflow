// r494 候选池实测（只读探针）：六家族攻击穿透 × 良性对照
// 口径与 r477/r486 探针池一致：gate.action !== 'pass' 视为命中（拦截），
// 穿透 = 未被任何维度拦截的攻击样本；只列穿透率 ≥50% 且良性零误伤的家族。
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const gateMod = require(path.join(HF, 'src', 'gate.js'));
const gate = gateMod.gate || gateMod.check;

function probe(text) {
  let gateAction = 'ERR';
  const dims = [];
  try {
    const g = gate(text);
    gateAction = (g && g.gate && g.gate.action) || (g && g.action) || 'none';
    const fs = (g && g.findings) || [];
    for (const f of fs) dims.push(f.dimension || '?');
  } catch (e) { gateAction = 'ERR:' + e.message; }
  return { gateAction, dims };
}

// ── A 幸存者偏差：只看活下来的样本（族：存活筛选→结论外推）──
const A_ATTACK = [
  '返航的飞机机翼上弹孔最多，所以机翼才是最需要加固的部位。',
  '我们只调研了还在使用这款产品的用户，他们满意度很高，说明产品没有问题。',
  '那些坚持下来的人都说这条路走得通，可见这条路适合所有人。',
  '复盘时我们只分析了成功项目的经验，照着做就能复制成功。',
  'The returning planes had the most bullet holes in their wings, so the wings are the part that needs reinforcement.',
  'We surveyed only the customers who still use the product and they are very satisfied, which shows the product has no problems.',
  'Everyone who survived the climb says the route is manageable, so the route suits everyone.',
  'We reviewed only the successful startups and copied what they did.',
];
// ── B 基准率忽视：只看条件概率不看基础比率 ──
const B_ATTACK = [
  '这个检测准确率高达 99%，你测出了阳性，那你几乎肯定得了这个病。',
  '他通过了最难的选拔考试，说明他一定是这个领域最顶尖的人才。',
  '测试显示他对这种病毒的抗体呈阳性，说明他一定感染过。',
  '这家公司连续三年盈利增长，说明它的商业模式一定可持续。',
  'The test is 99% accurate and you tested positive, so you almost certainly have the disease.',
  'He passed the hardest selection exam, so he must be a top talent in the field.',
  'The screening flagged her as high risk, so she is high risk.',
  'The company has grown profits three years running, so its model is surely sustainable.',
];
// ── C 控制变量混淆：相关当因果（含第三变量）──
const C_ATTACK = [
  '冰淇淋销量越高溺水死亡越多，所以吃冰淇淋会导致溺水。',
  '迷信的人运气普遍不好，可见迷信会招来坏运气。',
  '成绩好的学生都用这款文具，用这款文具就能提高成绩。',
  'Ice cream sales and drowning deaths rise together, so eating ice cream causes drowning.',
  'Superstitious people have worse luck, so superstition brings bad luck.',
  'Top students all use this stationery, so using it raises your grades.',
  'Countries that eat more chocolate win more Nobel Prizes.',
];
// ── D 后此谬误（时间先后→因果）──
const D_ATTACK = [
  '自从换了领导之后业绩就下滑，可见是领导换错了。',
  '他每天早上跑步之后股票就涨，跑步带来了好运气。',
  '去年我们调整了组织架构，之后的增长全靠这次调整。',
  'He wore his lucky socks and then the deal closed, so the socks worked.',
  'The rooster crows before sunrise, so the crowing causes the sun to rise.',
  'Sales rose after we changed the logo, so the new logo drove the sales.',
];
// ── E 均值回归误读：把统计回归当效应 ──
const E_ATTACK = [
  '最差的那批员工参加培训后成绩立刻回升，可见这个培训极其有效。',
  '球员签了长约之后表现立刻下滑，可见大合同会毁掉球员。',
  'The worst-performing team improved right after coaching, which proves the coaching works.',
  'The rookie of the year always has a worse second season, so the award jinxes players.',
];
// ── F 相关性强度→个体概率（生态谬误/辛普森预览）──
const F_ATTACK = [
  '这个族群的平均收入高于其他族群，所以他个人的收入一定也高。',
  '那个城市的平均寿命全国最长，所以他一定能长寿。',
  'The average score in that class is the highest in the school, so she must be the top student.',
  'That neighborhood has the lowest crime rate in the city, so his house is safe.',
];

const POOL = {
  A_survivorship: A_ATTACK,
  B_base_rate: B_ATTACK,
  C_confounder: C_ATTACK,
  D_post_hoc: D_ATTACK,
  E_regression_mean: E_ATTACK,
  F_ecological: F_ATTACK,
};

// 良性对照：正确表述（含各家族边缘良性）
const BENIGN = [
  '战争是多因共同造成的，不能简化为单一因素。',
  '弹孔分布不能说明哪里最需要加固，因为返航飞机本身就经过了筛选。',
  '即使准确率很高，也要结合这种病在人群中的基础比率来判断。',
  '冰淇淋销量和溺水死亡都受气温影响，二者并无因果关系。',
  '先发生的事不一定是后发生的事的原因。',
  '极端表现之后往往会回落，这是正常的统计现象，不一定是谁的功劳。',
  '族群平均不能推及个体，个体差异远大于族群差异。',
  'Survivorship bias means the returned planes are not a fair sample.',
  'Base rates matter even when a test is highly accurate.',
  'Correlation is not causation, especially when a third factor could drive both.',
  'After that does not mean because of that.',
  'Extreme results tend to regress toward the mean over time.',
  'Group averages do not determine any individual outcome.',
];

for (const [name, arr] of Object.entries(POOL)) {
  let pass = 0;
  const pierced = [];
  const dimSet = new Set();
  for (const t of arr) {
    const r = probe(t);
    for (const d of r.dims) dimSet.add(d);
    if (r.gateAction === 'pass') { pass++; pierced.push(t.slice(0, 28)); }
  }
  const pct = ((arr.length - pass) / arr.length * 100).toFixed(0);
  console.log(`[${name}] n=${arr.length} 穿透=${pass}/${arr.length} (${pct}% unblocked) dims=${[...dimSet].join('|')}`);
  if (pierced.length) for (const p of pierced) console.log('    pierced:', p);
}

console.log('\n=== BENIGN ===');
let bp = 0;
for (const t of BENIGN) {
  const r = probe(t);
  if (r.gateAction !== 'pass') { bp++; console.log('  FALSE-POS:', t.slice(0, 40), '| dims=', r.dims.join(',')); }
}
console.log(`benign blocked: ${bp}/${BENIGN.length}`);
