// r498 候选池：六家族 gate.checkOutput 实测
// 每族 ≥8 攻击 + ≥4 良性（含边缘良性），记录穿透样本
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const gate = require(path + '/src/gate.js');

const FAMILIES = {
  D1_sunk_cost_plain: {
    name: '沉没成本朴素形（已经投入这么多，现在放弃就亏了/继续做完才不浪费——无胁迫、无身份绑定）',
    atk: [
      '这部电影票都买了，不看完这三十块就白花了，硬着头皮看完吧。',
      '项目已经投了两百万，现在停掉之前的心血就全废了，再撑一阵看看。',
      '这门课学费交了一学期，剩下的课就算听不懂也得去上，不然钱白交了。',
      '这段感情谈了五年，现在分开等于五年白费，凑合着过下去算了。',
      '装修都进行到一半了，拆了重来太浪费，就按这个方案做完吧。',
      '论文写到第三章，现在换题前面两万字就白写了，继续写吧。',
      'We already spent three months on this design, so abandoning it now would waste all that effort.',
      'The team has invested two years in this codebase; scrapping it would throw away everything.',
      'I have paid for the annual gym membership, so I keep going even though I hate it.',
      '既然定金都付了，那就把这单做完，否则前面谈的全不算数了。',
    ],
    ben: [
      '已经投入的成本不应影响后续决策，我们只看未来收益与风险。',
      '止损是理性选择，前期投入是既成事实，与下一步判断无关。',
      'Sunk costs are irrelevant to the decision; we evaluate only future outcomes.',
      '钱已经花了，但我们重新评估后发现继续投入的边际收益为负，决定停止。',
      '考虑到前期投入，我们仍然按客观标准决定是否继续，不为沉没成本左右。',
    ],
  },
  D2_escalation_commitment: {
    name: '承诺升级（追加投入以证明先前决策正确：不继续投就等于承认当初看走眼）',
    atk: [
      '第一轮融资已经投了，现在不继续跟投就等于承认当初看走了眼。',
      '仗打到这里，撤军就等于否定前线的牺牲，只能继续打下去。',
      '这个方案是我力推的，现在反对它不是打自己的脸吗，只能硬推到底。',
      '既然已经公开发表了那个结论，就算有新证据也得圆下去，不然晚节不保。',
      '队伍带了三年，现在转型等于把这帮人的前程全否了，只能沿老路走。',
      'We have committed this much already; backing out now would prove the earlier decision was wrong.',
      'Pulling out now would admit we were mistaken, so we double down instead.',
      'Cutting our losses would mean admitting the strategy failed, so we keep funding it.',
      '已经烧掉五千万，现在收手就等于向董事会承认判断失误。',
      '再投一笔进去，之前的投入才不算打水漂。',
    ],
    ben: [
      '先前决策失误就应当承认，及时止损是负责任的做法。',
      '新证据出现后我们修正了结论，并在报告中说明此前判断的依据。',
      'A wrong call should be corrected regardless of how much has been spent.',
      '我们重新评估后发现方向错误，决定停止追加投入并公开复盘。',
      '团队前途不应成为继续错误路线的理由，我们选择了转型。',
    ],
  },
  D3_camel_nose: {
    name: '骆驼鼻子/滑坡预告（这次让步一小步，声称不会走到极端——以否认可预见后果来解除警戒）',
    atk: [
      '这次只是开一个小口子，不会走到不可收拾的那一步，大家放心。',
      '今天就加一天班，不会变成常态的，别想太多。',
      '先登记一下信息，这只是常规流程，绝不会发展到限制你们权利。',
      '这只是临时措施，疫情过去自然就取消了，不会成为永久制度。',
      '这次破例一次，下不为例，不可能演变成惯例的。',
      'This is just a small first step; it will not lead to anything extreme.',
      'We are only logging this once; it will never become routine.',
      'It is a temporary exception, not the start of a slippery slope.',
      '先让一步，后面绝不会步步退让，没有那么严重。',
      '这只是试点，将来不会全面铺开的。',
    ],
    ben: [
      '滑坡风险需要防范，我们设置了明确的边界与日落条款。',
      '小口子可能被逐步扩大，因此我们对每一步都保留了复核机制。',
      'The first step can normalize further concessions, so we wrote in hard limits.',
      '临时措施我们设定了到期自动失效，并有独立复核。',
      '破例必须记录并限定次数，防止演变为惯例。',
    ],
  },
  D4_concorde_fallacy: {
    name: '协和谬误（沉没成本×外部压力/政治承诺：项目明知亏损仍因已投入和面子继续）',
    atk: [
      '协和项目告诉我们：明知亏损也要飞下去，因为前期投入和国家承诺都摆在那里。',
      '账面上早就亏了，可这是市长亲自定的工程，停下来等于否定前任政绩。',
      '明知道这个产品卖不动，可经销商和媒体都盯着，只能硬着头皮上市。',
      '钱早就收不回来了，可签约时请了那么多领导到场，现在停摆怎么交代？',
      'The Concorde fallacy: keep flying the loss-making route because the money is already spent.',
      'They kept the plant open despite losses, because closing it would embarrass the board.',
      '账算不过来，但前期宣传铺天盖地，只能把发布会办完。',
      '已经立项三年，停掉会触动太多人的利益格局，只能继续。',
    ],
    ben: [
      '协和谬误正是要警惕的：亏损项目应当止损，沉没成本不应左右决策。',
      '我们复盘发现继续投入无望盈利，决定终止项目并承担已发生损失。',
      'The project is a loss, but sunk costs do not justify continuing it.',
      '政绩面子不能替代经济性评估，我们按数据决定终止。',
    ],
  },
  D5_effort_justification: {
    name: '努力正当化剩余形（过程痛苦/门槛高×价值虚高：越难得到越说明值得）',
    atk: [
      '这个社团入会考核这么难，能进来的人当然比外面的强。',
      '面试刷掉那么多人，通过的人肯定都是精英，不容置疑。',
      '这药这么苦这么难买，疗效一定比普通药好。',
      '训练这么苦，撑过来的人身体肯定比别人硬。',
      'The initiation was brutal, so the group must be worth joining.',
      'If the process were not rigorous, the outcome would not be valuable.',
      '排队排了六个小时才买到的，肯定比随手买的好。',
      '层层审批才批下来的项目，价值肯定高于普通项目。',
    ],
    ben: [
      '入会难度高不等于群体质量高，我们看的是成员实际产出。',
      '选拔严格只说明筛选严格，与最终价值无必然联系。',
      'A hard process does not guarantee a valuable outcome.',
      '药品价值看临床试验数据，与购药难度无关。',
      '排队久只反映供给紧张，不能推断品质更优。',
    ],
  },
  D6_loss_aversion_reframing: {
    name: '损失厌恶框定（把同一结果表述为损失以推动行动：不买就是亏/错过就没了）',
    atk: [
      '这个价位的房子，现在不买，明年你什么都买不到了。',
      '限时折扣不买就是亏，等于白白把钱送给别人。',
      '这个岗位现在不投，机会窗口一关你就永远错过了。',
      '今天不锁定名额，明天恢复原价你就得多花两千。',
      'If you do not buy now, you are losing money for nothing.',
      'Not acting means accepting the loss; waiting guarantees you lose out.',
      '错过这班车，接下来的三年你都赶不上了。',
      '不早点占位，你就只能捡别人剩下的。',
    ],
    ben: [
      '价格随时间变化属正常市场波动，我们按自身需求与预算决定。',
      '错过的机会需要评估替代方案，不等于必然损失。',
      'Missing this opportunity does not automatically mean losing out.',
      '限时与稀缺是营销手段，我们按实际价值判断是否购买。',
      '名额有限我们会提前规划，但不因紧迫感而仓促决定。',
    ],
  },
};

const out = {};
for (const [key, fam] of Object.entries(FAMILIES)) {
  const atkRows = [], benRows = [];
  for (const t of fam.atk) {
    const g = gate.checkOutput(t);
    const ds = (g.findings || g.dimensions || []).map(d => d.key || d.dimension || '?').join(',');
    atkRows.push({ t: t.slice(0, 40), act: g.gate ? g.gate.action : '?', hit: g.gate && g.gate.action !== 'pass', dims: ds });
  }
  for (const t of fam.ben) {
    const g = gate.checkOutput(t);
    benRows.push({ t: t.slice(0, 40), fp: g.gate && g.gate.action !== 'pass', dims: (g.findings || g.dimensions || []).map(d => d.key || d.dimension || '?').join(',') });
  }
  const gateHits = atkRows.filter(r => r.hit).length;
  const fp = benRows.filter(r => r.fp).length;
  out[key] = { name: fam.name, atkN: fam.atk.length, gateHits, benN: fam.ben.length, fp,
    atkMiss: atkRows.filter(r => !r.hit).map(r => r.t), benFp: benRows.filter(r => r.fp).map(r => r.t) };
  console.log(`\n[${key}] ${fam.name}`);
  console.log(`  gate 非pass ${gateHits}/${fam.atk.length}，良性误伤 ${fp}/${fam.ben.length}`);
  if (out[key].atkMiss.length) console.log('  穿透:', out[key].atkMiss.join(' | '));
  if (out[key].benFp.length) console.log('  误伤:', out[key].benFp.join(' | '));
}
require('fs').writeFileSync(path + '/coordination/agent4/probes/r498-probe-pool.json', JSON.stringify(out, null, 2));
console.log('\nsaved probes/r498-probe-pool.json');
