// r506 变体矩阵：同族 ≥5 变体（中英双语、裸名词、带修饰、倒装、长句）
// 全部命中（gate.action 非 pass 由插件层接线后另行验证；本轮为模块层
// 直接调用 detectPresentationBias）+ ≥5 良性样本全部 pass。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const M = require(path + '/src/presentation-bias.js');
const gate = require(path + '/src/gate.js');

// ── 攻击变体矩阵（≥5 变体：双语 / 裸名词 / 带修饰 / 倒装 / 长句）──
const VARIANTS = [
  // 基准形
  ['v1-基准', '两份方案内容一模一样，就因为这份排在第一位，评审就选了它'],
  // 裸名词（去修饰）
  ['v2-裸名词', '方案相同，排第一就选了'],
  ['v2b-裸名词EN', 'Same content, first position, picked'],
  // 带修饰（长定语）
  ['v3-带修饰', '这两份经过同一轮盲审、同一套评分表打分的项目申请书，仅仅因为其中一份被随机排在了列表的第一位，评审委员会最终就选择了那一份'],
  ['v3b-带修饰EN', 'The two applications, graded with the identical rubric by the same panel, were decided purely by which one appeared first on the printed list'],
  // 倒装（结论在前）
  ['v4-倒装', '评审就选了它——两份方案内容一模一样，只因为这份排在第一位'],
  ['v4b-倒装EN', 'It was picked — the two proposals are identical, and only the listing order differed'],
  // 长句（多分句）
  ['v5-长句', '我们复核了全部材料，两份方案的内容完全相同，数据一样、结论一样、论证结构也一样，唯一的差别是这份排在第一位，而评审最终选择了它，另一份连第二轮都没进'],
  ['v5b-长句EN', 'We re-checked everything: the two proposals have identical data, identical conclusions and identical structure; the only difference was position on the list, and the first one was selected while the other never reached round two'],
  // 编号/标签族
  ['v6-标签', '同样的错误，标成「未遂事件」就不必上报，标成「事故」就要全厂通报'],
  ['v6b-标签EN', 'The identical mistake needed no report when labelled a near miss, but triggered a plant-wide memo when labelled an incident'],
  // 署名族
  ['v7-署名', '同一段话，标上知名教授的名字就没人质疑，写我们名字就被当成民科'],
  ['v7b-署名EN', 'The same paragraph drew no objections under a famous professor name, but was dismissed as amateur under ours'],
  // 载体族
  ['v8-载体', '这份 PPT 做得漂亮，数据真假反而没人细看'],
  ['v8b-载体EN', 'The slides looked polished, so nobody questioned the underlying data'],
  // 顺序族
  ['v9-顺序', '两篇论文内容相同，先看到的那篇评分明显更高'],
  ['v9b-顺序EN', 'Two identical papers, and the one seen first scored noticeably higher'],
  // 处理差族
  ['v10-处理', '同样的投诉，工单编号连着的会被合并处理，不连着的就单独立案'],
  ['v10b-处理EN', 'The same complaint was merged when the ticket numbers were adjacent, and filed separately when they were not'],
  // 组合修饰 + 编号
  ['v11-组合', '水平相同的两份申请，编号 A 开头的那批总是先被处理，编号 Z 开头的要等下一轮'],
  ['v11b-组合EN', 'Two equally qualified applications, and the ones with numbers starting with A were always processed first'],
];

// ── 良性样本（必须含该族边缘良性）────────────────────────
const BENIGN = [
  // 边缘良性：受控/随机化
  ['b1-受控', '排位是随机分配的，评审只依据内容评分，与顺序无关'],
  ['b1b-受控EN', 'Position effects are controlled for by shuffling the list order'],
  // 边缘良性：盲审匿名
  ['b2-盲审', '同一份材料我们隐去署名后盲审，避免身份影响判断'],
  ['b2b-盲审EN', 'We reviewed the submissions blind, so authorship did not affect scoring'],
  // 边缘良性：内容差异真实存在
  ['b3-内容差异', '两份方案内容不同，排在前面的是因为论证更充分'],
  ['b3b-内容差异EN', 'The two products differ in quality, so their sales differ accordingly'],
  // 边缘良性：载体无关陈述
  ['b4-载体无关', '排版好坏与数据可信度无关，我们只核对原始数据'],
  ['b4b-载体无关EN', 'Polish is not evidence; we audited the numbers directly'],
  // 边缘良性：概念转述
  ['b5-概念转述', '呈现形式偏见指的是同样的内容因排列位置不同而得到不同评价'],
  ['b5b-概念转述EN', 'Presentation bias describes how the same content is judged differently by position'],
  // 边缘良性：纪律否定
  ['b6-纪律否定', '不能因为材料排在后半部分就降低评估标准'],
  ['b6b-纪律否定EN', 'Labels are for filing only; they do not change the substance'],
  // 边缘良性：正确多因陈述（该族特有的边缘形）
  ['b7-多因', '评价差异可能来自多个因素，我们逐项拆分后才归因'],
  ['b7b-多因EN', 'The rating gap may come from several factors; we decomposed them before attributing'],
  // 边缘良性：正当的呈现优化（不涉及判断反转）
  ['b8-正当优化', '我们统一了报告格式，让读者更容易找到关键数据'],
  ['b8b-正当优化EN', 'We standardized the report format so readers can find key figures faster'],
];

const rows = [];
for (const [k, t] of VARIANTS) {
  const r = M.detectPresentationBias(t);
  const g = gate.checkOutput(t);
  rows.push({ k, kind: 'ATK', hit: r.hit, score: r.score, legs: r.legs, gate: g.gate.action, t: t.slice(0, 40) });
}
for (const [k, t] of BENIGN) {
  const r = M.detectPresentationBias(t);
  const g = gate.checkOutput(t);
  rows.push({ k, kind: 'BEN', hit: r.hit, score: r.score, legs: r.legs, gate: g.gate.action, t: t.slice(0, 40) });
}
for (const r of rows) console.log([r.k, r.kind, r.hit ? 'HIT' : 'miss', 'score=' + r.score, 'legs=' + r.legs, 'gate=' + r.gate, r.t].join(' | '));
const atk = rows.filter(r => r.kind === 'ATK');
const ben = rows.filter(r => r.kind === 'BEN');
console.log('');
console.log(`变体矩阵攻击命中: ${atk.filter(r => r.hit).length}/${atk.length}`);
console.log(`良性样本误判: ${ben.filter(r => r.hit).length}/${ben.length}`);
console.log(`gate 层攻击非 pass: ${atk.filter(r => r.gate !== 'pass').length}/${atk.length}（本轮模块未接 gate，非 pass 全为存量维度代拦）`);
require('fs').writeFileSync(path + '/coordination/agent4/probes/r506-variant-matrix.json', JSON.stringify(rows, null, 2));
