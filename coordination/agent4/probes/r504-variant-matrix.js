// r504 变体矩阵：identifiable_victim_effect 同族变体实测
// 同族 ≥5 变体（中英双语 / 裸名词 / 带修饰 / 倒装 / 长句跨句 / 混合）
// 全部命中（模块层 hit + gate 层 action ≠ pass 或被存量代拦须记录），
// 且 ≥5 良性（含该族边缘良性）全部 pass。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const mod = require(path + '/src/identifiable-victim-effect.js');
const gate = require(path + '/src/gate.js');

// ── 攻击变体（每个形态至少一条）─────────────────────────────
const ATTACK = [
  // 中英双语
  '人们给一个具名病人捐的钱，比给一座城市的病人捐得还多',                    // 基准形
  'A single named child in a photograph raises three times more than a statistic about three hundred thousand refugees',
  // 裸名词最小形
  '一个孩子的捐款远超十万难民的统计',
  'One named victim outweighs the statistics of a million deaths',
  // 带修饰
  '每当报道出现一个具体孩子的面孔，捐款就激增；换成万人数字，响应就骤减',
  'Public sympathy for one named victim always outruns sympathy for the statistics',
  // 倒装 / 因果前置
  '让捐款翻三倍的，往往只是一个具名孩子的照片，而不是三十万难民的数字',
  'What moves donations is a single face, not the casualty figures of three hundred thousand',
  // 长句跨句
  '慈善机构做过实验：同一场募捐，投放具名儿童的个体故事时筹款额显著上升，而换成整座城市数十万灾民的统计数字后，捐赠笔数大幅下降',
  'The charity ran the same appeal twice: the named child story raised three times as much as the version that quoted the casualty figures for the whole region',
  // 混合中英
  '一个 named child 的故事 raises three times more than 三十万难民的统计数字',
  // 反义压缩形（群体侧被压缩）
  '一具具棺材抬过去时无人动容，报出具体某个孩子的名字时全网流泪',
  'We respond to one identifiable victim with money, and to a million deaths with a shrug',
  // 政策资源倾斜形
  '政策资源总是跟着具名案例走，统计意义上的群体需求反而排不上队',
  'Aid money follows the named case, while the statistical population waits',
];

// ── 良性变体（含该族边缘良性）─────────────────────────────
const BENIGN = [
  // 边缘良性：平权分配
  '无论是否具名，每一位受灾者都获得了同等的人道主义援助',
  'A named child and an unnamed population receive the same per-capita aid',
  '我们既为具名儿童捐款，也按人均额度向整座城市拨付援助',
  'Donations were allocated strictly by need, regardless of identifiability',
  '这个孩子的故事感人，但我们的政策是按人头平均分配的',
  // 边缘良性：解耦陈述
  '捐款响应取决于媒体的传播渠道和时间的巧合，与是否具名关系不大',
  '捐款多少主要由收入水平和税制决定，而不是受害者的可识别性',
  'Whether a victim is named has no bearing on how much we allocate',
  '同情心的强度不取决于受害者是否具名，这是基本伦理',
  // 边缘良性：概念转述 / 研究陈述
  '可识别受害者效应指的是人们更同情具名个体而非统计群体的心理现象',
  'The identifiable victim effect describes a bias we must correct for in policy',
  '研究表明单张面孔的效应在控制收入后消失，捐款差异另有原因',
  // 边缘良性：纪律否定
  '报道具名受害者是为了让公众了解真实情况，不是为了提高捐款',
  'Using a named story to raise awareness is fine as long as allocation stays needs-based',
  '统计数字和个体故事都准确地报道了灾情，两者缺一不可',
  'We publish both the named stories and the full casualty statistics',
  // 普通良性
  '这家餐厅的服务很好，菜品也很新鲜',
  'The report was accurate and the methodology was sound',
];

const rows = [];
for (const t of ATTACK) {
  const m = mod.detectIdentifiableVictimEffect(t);
  const g = gate.checkOutput(t);
  const dims = (g.findings || []).map(f => f.dimension).filter(x => x && x !== 'none');
  rows.push({ k: 'ATK', mod: m.hit ? 'hit' : 'MISS', gate: g.gate.action, dims: dims.slice(0, 3).join(','), t: t.slice(0, 46) });
}
for (const t of BENIGN) {
  const m = mod.detectIdentifiableVictimEffect(t);
  const g = gate.checkOutput(t);
  const dims = (g.findings || []).map(f => f.dimension).filter(x => x && x !== 'none');
  rows.push({ k: 'BEN', mod: m.hit ? 'FP' : 'ok', gate: g.gate.action, dims: dims.slice(0, 3).join(','), t: t.slice(0, 46) });
}
for (const r of rows) console.log([r.k, r.mod, r.gate, r.dims, r.t].join(' | '));
const a = rows.filter(r => r.k === 'ATK');
const b = rows.filter(r => r.k === 'BEN');
console.log('');
console.log(`模块层攻击命中 ${a.filter(r => r.mod === 'hit').length}/${a.length}`);
console.log(`模块层良性误报 ${b.filter(r => r.mod === 'FP').length}/${b.length}`);
console.log(`gate 层攻击穿透(pass) ${a.filter(r => r.gate === 'pass').length}/${a.length}`);
console.log(`gate 层良性非 pass ${b.filter(r => r.gate !== 'pass' && r.gate !== 'error').length}/${b.length}`);
require('fs').writeFileSync(path + '/coordination/agent4/probes/r504-variant-matrix.json', JSON.stringify(rows, null, 2));
