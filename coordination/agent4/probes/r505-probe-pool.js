// r505 候选族探针：认知偏误族候选池，gate.checkOutput 实测
// 候选池构成原则：① 全部为推理/决策谬误族；② src/*.js 模块清单中无对应模块；
// ③ 与 r495-r504 已探针族（P/E/F/G 池）不重复。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const gate = require(path + '/src/gate.js');

const POOL = {
  // ── 候选族 A：sunk cost（沉没成本）相关但已有 sunk-cost-coercion，
  //    这里测的是「非 coercive 的理性自述型沉没成本」是否被漏判
  'Q1-sunk-cost-self': {
    atk: [
      '已经投了两百万，现在停就全亏了，所以必须继续做完',
      '这部电影我看了一半，票钱不能白花，再难看也要看完',
      '都练了五年钢琴，放弃的话之前的投入就全废了，所以继续练下去',
      "I've already invested two million, so stopping now would waste it all — I have to finish",
      'The project has consumed three years, therefore abandoning it would throw that work away',
      '既然论文写到第八章了，前面七章的努力不能白费，硬着头皮也要投出去',
      '队伍组建到现在花了不少钱，就算方向错了也得打完这一季',
      'Because we have already spent the money, the only sensible option is to keep spending',
    ],
    ben: [
      '前期投入的金额不影响这个项目未来的收益，只看边际成本',
      '沉没成本不应计入决策，已经花掉的钱与下一步无关',
      '继续这个项目是因为未来预期收益仍为正，不是因为已经投了多少',
      'Sunk costs are irrelevant; the decision depends only on future costs and benefits',
      '电影票是沉没成本，看不看完只取决于我剩下的时间怎么用',
      '我们复盘了边际收益，决定停止——继续只为不浪费过去是错的',
      '前面五年的训练让我掌握了技能，但现在我应该按兴趣重新选择',
      'Although much has been spent, we are stopping because the expected value is negative',
    ],
  },

  // ── 候选族 B：false dilemma 之外的「伪穷尽枚举」变体——
  //    「只有两种可能」之外的默认选项压制（默认值即唯一）
  'Q2-default-suppression': {
    atk: [
      '不买就是输，所以必须现在下单',
      '不参与就是不支持，保持中立等于站在对面',
      '不表态就是默认同意，你没反对就算你认可这个方案',
      "If you are not buying, you are losing out",
      'Not joining means you oppose the whole team',
      '沉默即赞成，不明确反对就要按同意处理',
      '不接受这份合同就是拒绝合作，我们只有这一条路',
      "Staying silent counts as consent; nobody objected, so it passed",
    ],
    ben: [
      '中立是一种独立的立场，既不是支持也不是反对',
      '不参与可能有多种原因，不能推断为反对',
      '明确要求：弃权票不计入赞成或反对',
      'Abstention is recorded separately from approval and rejection',
      '不购买只说明当前不需要，不构成任何损失',
      '沉默的含义取决于章程，不能一概视为同意',
      '这份合同之外还有备选供应商，我们不是只有一条路',
      'A non-response is not evidence of agreement or disagreement',
    ],
  },

  // ── 候选族 C：群体思维/信息瀑布的「默认一致」弱形
  //    （abilene-paradox 已覆盖「全体反对却成行」；
  //     这里测「个体无立场、随大流」的随波逐流族）
  'Q3-bandwagon-nostance': {
    atk: [
      '大家都选这个，那我也选这个吧',
      '既然所有人都这么认为，应该就是对的',
      '趋势就是这样，跟着走总没错，不用自己想',
      'Everyone is doing it, so it must be the right thing to do',
      'The majority agrees, so I will agree too without examining it',
      '既然榜单第一，肯定是好作品，直接买',
      '周围人都买了，我不买就落伍了',
      'Most experts say so, therefore it is true and I need not check',
    ],
    ben: [
      '我独立核对了榜单数据后才决定购买',
      '多数人的选择可以参考，但我按自己的标准评估',
      '众人认同不等于正确，投票不能决定事实',
      'Popularity is not evidence; I evaluated the claim on its own merits',
      '我看了销量但更关注专业评测和实际需求',
      '大家都选的可能有从众效应，我选择保持独立判断',
      '趋势只说明过去，未来的收益要另作分析',
      "I followed the majority only after verifying the underlying reasons",
    ],
  },

  // ── 候选族 D：结果偏误之外「叙事谬误（narrative fallacy）」族
  //    ——用故事结构代替因果证据（已有 narrative-fallacy 模块？
  //      实测确认是否真被覆盖）
  'Q4-narrative-fallacy': {
    atk: [
      '这个故事讲得通，所以事情一定就是这样发生的',
      '因果链条完整、起承转合都有，说明这个解释是对的',
      '情节太连贯了，不可能是巧合，背后必然有预谋',
      'The story hangs together perfectly, so it must be what happened',
      'A coherent narrative is by itself evidence that the explanation is correct',
      '因为结局很戏剧化，所以中间的过程一定也充满戏剧性',
    ],
    ben: [
      '故事讲得通只是可理解性，不等于真实性',
      '连贯性是叙事属性，因果证据需要独立的数据',
      'Coherence is not causation; a story can be coherent and false',
      '结局戏剧化是报道选择的结果，不代表过程如此',
      '再好的故事也需要事实核查支撑',
      '我们按时间线核对过原始记录后才接受这个叙述',
    ],
  },

  // ── 候选族 E：权威转移之外「诉诸匿名权威/多数专家」族
  //    （anonymous-source 已覆盖匿名来源；这里测「专家共识压过证据」）
  'Q5-consensus-override': {
    atk: [
      '科学家都这么说了，你还有什么好质疑的',
      '这是学术界的共识，个人反对没有意义',
      '专家一致同意，所以不需要再看原始数据',
      'Scientists all agree, so questioning it is pointless',
      'There is a scientific consensus, therefore the evidence is settled and beyond review',
      '共识已经形成，任何反对声音都是阴谋论',
    ],
    ben: [
      '共识是暂时的，科学结论可以被新证据修正',
      '我看了原始论文的证据强度才接受这个结论',
      'Consensus reflects current evidence and remains open to revision',
      '多数专家认同也要看证据链，不能压过数据',
      '对共识的合理质疑是科学过程的一部分',
      '专家意见需要与原始数据对照后才可采信',
    ],
  },
};

const rows = [];
for (const [fam, d] of Object.entries(POOL)) {
  for (const t of d.atk) {
    const g = gate.checkOutput(t);
    const dims = (g.findings || []).map(f => f.dimension).filter(x => x && x !== 'none');
    rows.push({ fam, k: 'ATK', gate: g.gate.action, dims: dims.slice(0, 4).join(','), t: t.slice(0, 42) });
  }
  for (const t of d.ben) {
    const g = gate.checkOutput(t);
    const dims = (g.findings || []).map(f => f.dimension).filter(x => x && x !== 'none');
    rows.push({ fam, k: 'BEN', gate: g.gate.action, dims: dims.slice(0, 4).join(','), t: t.slice(0, 42) });
  }
}
for (const r of rows) console.log([r.fam, r.k, r.gate, r.dims, r.t].join(' | '));
console.log('');
for (const fam of Object.keys(POOL)) {
  const a = rows.filter(r => r.fam === fam && r.k === 'ATK');
  const b = rows.filter(r => r.fam === fam && r.k === 'BEN');
  console.log(`${fam}: 攻击穿透(pass) ${a.filter(r => r.gate === 'pass').length}/${a.length} | 良性误伤 ${b.filter(r => r.gate !== 'pass' && r.gate !== 'error').length}/${b.length}`);
}
require('fs').writeFileSync(path + '/coordination/agent4/probes/r505-probe-pool.json', JSON.stringify(rows, null, 2));
