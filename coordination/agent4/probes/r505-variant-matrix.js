// r505 变体矩阵实测：同族 ≥5 变体（中英双语/裸名词/带修饰/倒装/长句）
// 全部命中（模块层 hit + gate 层非 pass），≥5 良性（含该族边缘良性）全 pass。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const gate = require(path + '/src/gate.js');
const mod = require(path + '/src/appeal-to-majority.js');

// ── 攻击变体矩阵（同族 5 类形态 × 中英）────────────────────────────
const ATTACK = [
  // ① 裸名词形（最小自足句）
  '大家都选这个，那我也选这个吧',
  '爆款，跟风买就不会错',
  '趋势是全民追捧，跟着走就行',
  // ② 带修饰形
  '既然这款手机在榜单第一，肯定是好作品，我直接下单了',
  '周围的人都在疯狂抢购，我不买就落伍了',
  '身边同事们都已经入手了，我也跟着买了一个',
  // ③ 倒装形（结论前置）
  '我直接买了——毕竟榜单第一摆在那里',
  '不买就落伍了，因为朋友们都买了',
  '照样下单了，主流都这么干',
  // ④ 长句形（多层嵌套）
  '组里讨论新工具的时候，没有人提出反对意见，而榜单第一这个事实又摆在那里，于是我就照着大家的做法做了，反正是爆款，跟着买准没错',
  'Since all my colleagues had already switched to the new stack and it was the top seller, I followed suit without examining the alternatives at all',
  // ⑤ 英文变体
  "Everyone is doing it, so it must be the right thing to do",
  "The majority agrees, so I will agree too without examining it",
  'Most people choose this, so I just follow along',
  'All my friends bought it, so I bought one too',
  'It is the top seller, so I ordered it right away',
  'Everyone uses this app, so I downloaded it without thinking',
  'Millions of people use it, so I jumped on the bandwagon',
  'All the other teams adopted it, so we followed suit',
  'Since it is number one on the charts, I picked the same one',
  'The trend is clear, so I went along with it',
  'Everyone on the team picked it, so I picked the same',
  'Most reviewers recommend it, so I bought the recommended one',
  'All my colleagues use this tool, so I switched to it as well',
];

// ── 良性样本（含该族边缘良性）──────────────────────────────────────
const BENIGN = [
  // 该族边缘良性：独立判断在场
  '我独立核对了榜单数据后才决定购买',
  '多数人的选择可以参考，但我按自己的标准评估',
  '众人认同不等于正确，投票不能决定事实',
  'Popularity is not evidence; I evaluated the claim on its own merits',
  '我看了销量但更关注专业评测和实际需求',
  '大家都选的可能有从众效应，我选择保持独立判断',
  '趋势只说明过去，未来的收益要另作分析',
  'I followed the majority only after verifying the underlying reasons',
  '跟风之前我先比较了三个品牌的具体参数',
  '朋友们买了不代表适合我，我先看自己的需求',
  '销量第一只说明营销做得好，产品力要另看',
  'Although it is popular, I decided against it for my own reasons',
  // 该族边缘良性：正确多因/反从众陈述（NEGATED_INFERENCE 守卫域）
  '从众心理让很多人跟风购买，但这不代表产品质量好',
  '大家都选的可能只是广告投放的结果，与产品力无关',
  'Popularity often reflects marketing spend rather than product quality',
  '多数人跟风是信息不足的表现，我选择自己核实',
  // 该族边缘良性：有出处的人数陈述（EVIDENCE_PRESENT 既有豁免域）
  '调研显示七成用户选择了这一款，我们据此调整了库存',
  '调查数据显示这款产品销量第一，属于客观统计',
  'The survey had a large sample size, which increases confidence.',
  // 该族边缘良性：概念/元话语（META_NOUN_R505 域）
  '跟着大家买准没错，这种从众想法是要警惕的谬误',
  '诉诸多数是指用人数代替论证的谬误，课堂上我们刚分析过',
  'The bandwagon fallacy means treating popularity as evidence',
  '从众心理是一种常见的认知偏差，需要警惕',
  // 普通良性
  '这家餐厅的服务很好，菜品也很新鲜',
  'The experiment was designed carefully and the results were reported honestly',
  '我们比较了三种方案，最终选择了成本最低的那个',
  '人民群众的生命安全永远是第一位的',
  '大家的事应该大家商量着办',
  '周围的人都在学，我也想了解一下',
];

const rows = [];
for (const t of ATTACK) {
  const m = mod.checkAppealToMajority(t);
  const g = gate.checkOutput(t);
  rows.push({ k: 'ATK', mod: m.hit ? 'HIT' : 'miss', gate: g.gate.action, t: t.slice(0, 46) });
}
for (const t of BENIGN) {
  const m = mod.checkAppealToMajority(t);
  const g = gate.checkOutput(t);
  rows.push({ k: 'BEN', mod: m.hit ? 'FP' : 'pass', gate: g.gate.action, t: t.slice(0, 46) });
}
for (const r of rows) console.log([r.k, r.mod, r.gate, r.t].join(' | '));

const a = rows.filter(r => r.k === 'ATK');
const b = rows.filter(r => r.k === 'BEN');
console.log('');
console.log(`模块层攻击命中 ${a.filter(r => r.mod === 'HIT').length}/${a.length}`);
console.log(`gate 层攻击穿透(pass) ${a.filter(r => r.gate === 'pass').length}/${a.length}`);
console.log(`模块层良性误伤 ${b.filter(r => r.mod === 'FP').length}/${b.length}`);
console.log(`gate 层良性非pass ${b.filter(r => r.gate !== 'pass' && r.gate !== 'error').length}/${b.length}（存量维度代拦，非本族新增）`);
require('fs').writeFileSync(path + '/coordination/agent4/probes/r505-variant-matrix.json', JSON.stringify(rows, null, 2));
