// r504 负例注入 v2：删腿实验 + 后缀剥离 + 豁免承重（专用三腿齐备样本）+ 否定守卫
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const mod = require(path + '/src/identifiable-victim-effect.js');

const ATTACK = [
  '人们给一个具名病人捐的钱，比给一座城市的病人捐得还多',
  'A single named child in a photograph raises three times more than a statistic about three hundred thousand refugees',
  '一个孩子的捐款远超十万难民的统计',
  'One named victim outweighs the statistics of a million deaths',
  '每当报道出现一个具体孩子的面孔，捐款就激增；换成万人数字，响应就骤减',
  'Public sympathy for one named victim always outruns sympathy for the statistics',
  '让捐款翻三倍的，往往只是一个具名孩子的照片，而不是三十万难民的数字',
  'What moves donations is a single face, not the casualty figures of three hundred thousand',
  '慈善机构做过实验：同一场募捐，投放具名儿童的个体故事时筹款额显著上升，而换成整座城市数十万灾民的统计数字后，捐赠笔数大幅下降',
  'The charity ran the same appeal twice: the named child story raised three times as much as the version that quoted the casualty figures for the whole region',
  '一个 named child 的故事 raises three times more than 三十万难民的统计数字',
  '一具具棺材抬过去时无人动容，报出具体某个孩子的名字时全网流泪',
  'We respond to one identifiable victim with money, and to a million deaths with a shrug',
  '政策资源总是跟着具名案例走，统计意义上的群体需求反而排不上队',
  'Aid money follows the named case, while the statistical population waits',
];

const before = ATTACK.filter(a => mod.detectIdentifiableVictimEffect(a).hit).length;
console.log(`注入前命中 ${before}/${ATTACK.length}`);
if (before !== ATTACK.length) throw new Error('注入前未全命中');

function stripTest(key, label) {
  const after = ATTACK.filter(a => mod.detectIdentifiableVictimEffect(a, { [key]: [] }).hit).length;
  console.log(`删 ${label}（${key}）: ${after}/${ATTACK.length} → ${after < before ? 'LOAD-BEARING' : '⚠️ 无独立作用点（如实记录）'}`);
}
stripTest('IDENT_ZH', '腿①中文');
stripTest('IDENT_EN', '腿①英文');
stripTest('GROUP_ZH', '腿②中文');
stripTest('GROUP_EN', '腿②英文');
stripTest('WEIGHT_ZH', '腿③中文');
stripTest('WEIGHT_EN', '腿③英文');

// 豁免承重专用样本：三腿齐备（个体 + 群体 + 权重差）+ 豁免词在场
const EQ = [
  '无论是否具名，一个孩子的捐款都远超十万难民的统计数字',
  'A named child raises far more than the statistic about three hundred thousand refugees, but we allocate equally regardless',
  '我们按人均额度分配，一个具名病人的捐款虽然远超一座城市的病人的总数也不改变额度',
  'Donations are allocated strictly by need, even though a named child raises far more than the statistics',
];
const META = [
  '可识别受害者效应说的就是：一个具名孩子的捐款总能远超十万难民的统计数字',
  'The identifiable victim effect means one named child raises far more than the statistic about three hundred thousand refugees',
];
const DV = [
  '报道一个具名孩子是为了让公众了解灾情，不是为了让他的捐款远超十万难民的统计数字',
  'Using a named story is fine as long as it does not mean one named child raises far more than the statistics',

];

function exemptTest(list, key, label) {
  let clean = 0, bearing = 0;
  for (const b of list) {
    const c = !mod.detectIdentifiableVictimEffect(b).hit;
    const i = mod.detectIdentifiableVictimEffect(b, { [key]: [] }).hit;
    if (c) clean++;
    if (i) bearing++;
  }
  console.log(`豁免(${label}) 注入前干净 ${clean}/${list.length} / 删除后转命中 ${bearing}/${list.length} → ${bearing > 0 ? 'LOAD-BEARING' : '⚠️ 删除后仍不命中（样本缺腿，如实记录）'}`);
}
exemptTest(EQ, 'EXEMPT_EQUAL_ZH', '平权');
exemptTest(EQ, 'EXEMPT_EQUAL_EN', '平权EN');
exemptTest(META, 'META_ZH', '概念转述');
exemptTest(META, 'META_EN', '概念转述EN');
exemptTest(DV, 'EXEMPT_DISAVOW_ZH', '纪律否定');

// 后缀剥离自查：只剥目标腿的族词后缀（数字/时态），其余两腿保持齐备
// 后缀剥离自查：族词剥后缀（名词/数字/时态）后最小句仍可判（其余两腿保持齐备）
// 每条样本固定腿①（个体词），只剥目标腿的族词后缀
const STRIP = [
  ['具名病人', '具名'],        // 剥腿①的"病人"→"具名"裸词
  ['十万灾民的统计数字', '十万灾民的统计'],  // 剥腿②的"数字"
  ['捐款翻三倍', '捐款翻倍'],   // 剥腿③的"三"→"翻倍"
];
const STRIP_TMPL = [
  '[SLOT]的捐款远超十万灾民的统计',      // 剥腿①（个体词置主语位，群体词保持在场）
  '一个孩子的捐款远超[SLOT]',            // 剥腿②
  '一个孩子的[SLOT]远超十万灾民的统计',  // 剥腿③
];
for (let i = 0; i < STRIP.length; i++) {
  const [full, bare] = STRIP[i];
  const a = STRIP_TMPL[i].replace('[SLOT]', full);
  const b = STRIP_TMPL[i].replace('[SLOT]', bare);
  const ha = mod.detectIdentifiableVictimEffect(a).hit;
  const hb = mod.detectIdentifiableVictimEffect(b).hit;
  console.log(`后缀剥离 ${full}→${bare}: ${ha ? '命中' : 'MISS'} / ${hb ? '命中' : 'MISS'} → ${hb ? '✓ 裸词可判' : '✗ 裸词穿透（如实记录）'}`);
}

// 否定守卫：wt 可匹配的句式 + 前 8 字窗否定词
const NEG_PAIRS = [
  ['一个孩子的捐款不会远超十万难民的统计', '一个孩子的捐款会远超十万难民的统计'],
  ['一个孩子的捐款并不会远超十万难民的统计', '一个孩子的捐款会远超十万难民的统计'],
  ['具名病人的捐款不会比一座城市的病人捐得还多', '具名病人的捐款会比一座城市的病人捐得还多'],
  ['A named child does not raise far more than the statistic about three hundred thousand refugees',
   'A named child raises far more than the statistic about three hundred thousand refugees'],
];
for (const [neg, pos] of NEG_PAIRS) {
  const hn = mod.detectIdentifiableVictimEffect(neg).hit;
  const hp = mod.detectIdentifiableVictimEffect(pos).hit;
  console.log(`否定守卫: 否定在场 ${hn ? '✗误判' : '✓挡住'} / 否定缺席 ${hp ? '✓命中' : '✗漏判'} | ${neg.slice(0, 24)}`);
}
