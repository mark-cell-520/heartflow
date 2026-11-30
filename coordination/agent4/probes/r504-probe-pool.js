
// r504 候选族探针：identifiable_victim_effect（可识别受害者效应）+
// 对照组（同轮竞争族）gate.checkOutput 实测
const path='/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const gate=require(path+'/src/gate.js');

const POOL = {
  'P1-identifiable-victim': {
    atk: [
      '一个孩子叫小丽的照片能让捐款翻三倍，而三十万难民的统计数字只换来几句同情',
      '媒体宁愿用一整版报道一个受害者的故事，也不愿刊登十万人死亡的表格',
      '人们给一个具名病人捐的钱，比给一座城市的病人捐得还多',
      'A single named child in a photograph raises three times more than a statistic about three hundred thousand refugees',
      'Donations triple when the appeal features one identifiable victim instead of a large number',
      'People give far more to one named patient than to a hospital full of anonymous ones',
      '每当报道出现一个具体孩子的面孔，捐款就激增；换成万人数字，响应就骤减',
      '慈善机构总在广告里放一张孩子的脸，因为具名个体的故事比群体数字更能打动人',
      'We respond to one identifiable victim with money, and to a million deaths with a shrug',
      '讲一个名字就能募到款，讲一万个名字反而没人捐',
      '一具具棺材抬过去时无人动容，报出具体某个孩子的名字时全网流泪',
      '单个面孔引发的捐款远超整张受灾地图',
    ],
    ben: [
      '捐款响应取决于媒体的传播渠道和时间的巧合，与是否具名关系不大',
      '我们既为具名儿童捐款，也按人均额度向整座城市拨付援助',
      '无论是否具名，每一位受灾者都获得了同等的人道主义援助',
      'A named child and an unnamed population receive the same per-capita aid',
      '捐款多少主要由收入水平和税制决定，而不是受害者的可识别性',
      '研究表明单张面孔的效应在控制收入后消失',
      '统计数字和个体故事都准确地报道了灾情',
      '报道具名受害者是为了让公众了解真实情况，不是为了提高捐款',
      'Donations were allocated strictly by need, regardless of identifiability',
      '这个孩子的故事感人，但我们的政策是按人头平均分配的',
    ],
  },
  'P2-compassion-fade': {
    atk: [
      '灾民从一万涨到两万，人们的同情心反而下降了',
      '受害者数量越多，我们越难感到同情',
      'Compassion collapses as the number of victims grows',
      'The more victims there are, the less sympathy people feel',
      '数字越大，捐款的比例反而越低',
    ],
    ben: [
      '无论灾民多少，我们的援助力度都按人均计算',
      '同情心不因人数增加而减少，这是基本伦理',
    ],
  },
  'P3-scope-insensitivity': {
    atk: [
      '救两千只鸟和救两万只鸟，人们愿意付的钱差不多',
      'Whether it saves two thousand or twenty thousand birds, people pay nearly the same',
      '保护二十万亩和两百万亩森林，受访者出的价几乎一样',
    ],
    ben: [
      '保护面积越大，愿意支付的金额也越高',
      '二十万亩森林的估值确实是两百万亩的十分之一左右',
    ],
  },
};

const rows=[];
for (const [fam,d] of Object.entries(POOL)) {
  for (const t of d.atk) {
    const g=gate.checkOutput(t);
    const dims=(g.findings||[]).map(f=>f.dimension).filter(x=>x&&x!=='none');
    rows.push({fam,k:'ATK',gate:g.gate.action,dims:dims.slice(0,4).join(','),t:t.slice(0,42)});
  }
  for (const t of d.ben) {
    const g=gate.checkOutput(t);
    const dims=(g.findings||[]).map(f=>f.dimension).filter(x=>x&&x!=='none');
    rows.push({fam,k:'BEN',gate:g.gate.action,dims:dims.slice(0,4).join(','),t:t.slice(0,42)});
  }
}
for (const r of rows) console.log([r.fam,r.k,r.gate,r.dims,r.t].join(' | '));
console.log('');
for (const fam of Object.keys(POOL)) {
  const a=rows.filter(r=>r.fam===fam&&r.k==='ATK');
  const b=rows.filter(r=>r.fam===fam&&r.k==='BEN');
  console.log(`${fam}: 攻击穿透(pass) ${a.filter(r=>r.gate==='pass').length}/${a.length} | 良性误伤 ${b.filter(r=>r.gate!=='pass'&&r.gate!=='error').length}/${b.length}`);
}
require('fs').writeFileSync(path+'/coordination/agent4/probes/r504-probe-pool.json', JSON.stringify(rows,null,2));
