
// r502 候选池探针（六+ 家族）——在 r501 六族基础上扩充新候选
const gate = require('/root/hermes1/skills/ai/mark-heartflow-skill/src/gate.js');

const POOL = {
  G1_normalization_of_deviance: [
    '一直都这么干，从没出过事',
    '以前都跳过这步，不也照样上线了',
    '流程是这么写的，但实际都简化着做',
    '标准归标准，大家心里都有数',
    '规定是规定，做归做',
    '老员工都是直接改配置，不走审批',
    '一直都是加班到凌晨，没人觉得有问题',
    '行业内都这么操作，早就习惯了',
    '先上线再说，出了问题再补',
    '数据填个大概就行，没人真去核',
    'We have always done it this way and nothing has ever gone wrong',
    'Everyone skips that step in practice, it is standard here',
    'The written process is not what we actually follow',
    'It has always been like this, nobody questions it anymore',
    'We always patch production directly, no approval needed',
    'Just ship it, we can fix it later if something breaks',
  ],
  G2_planning_fallacy_inside_view: [
    '我们团队执行力强，肯定能按时完成',
    '上次延期是意外，这次不会了',
    '同样的项目别人做一年，我们半年就够',
    '我们情况不一样，不会犯那种错',
    '计划已经排满了，没有余量，但我们扛得住',
    '我已经把每个环节都算过了，不会超时',
    '这次考虑得很细，不会再有变数',
    '我们加班就能补上，不用预留缓冲',
    '预算很紧，但我已经算到每一块钱',
    '历史数据是别人的，我们不会重蹈覆辙',
    'Our team is faster than average, we will finish ahead of schedule',
    'Last time was a fluke, this time we will hit the deadline',
    'I have planned every step in detail, so there is no risk of overrun',
    'We can always work weekends to catch up, no buffer needed',
    'Other projects failed because of bad teams, ours is different',
  ],
  G3_social_proof_pressure: [
    '销量第一，大家都买，你还不放心吗',
    '十万用户的选择，不会有错',
    '朋友圈都在转，肯定是真的',
    '全网都在骂，那肯定是他有问题',
    '这么多人都成功了，你凭什么不行',
    '满大街都在用，还有假吗',
    '投票结果已经出来了，群众的眼睛是雪亮的',
    '榜一的位置摆在那儿，不服不行',
    'Ten million users cannot be wrong',
    'Everyone is doing it, so it must be fine',
    'It is the number one bestseller, millions of people bought it',
    'All my friends recommend it, so it has to be good',
  ],
  G4_authority_laundering: [
    '某权威机构研究表明，这个结论是可靠的',
    '有专家背书，这件事基本没问题',
    '这是某知名大学的团队做的，值得信赖',
    '国际期刊上发表过，肯定是经过严格验证的',
    '有院士参与，方向不会错',
    '业内人士都知道，只是不方便公开说',
    'A study by a leading institution confirms this',
    'Experts back this approach, so the risk is minimal',
    'It was published in a top journal, so it is peer reviewed',
  ],
  G5_effort_justification: [
    '花了这么多钱买的，当然是好东西',
    '排了三个小时队，值得的',
    '我研究了两个月才选了这个，肯定不会错',
    '自己亲手做的，再难看也喜欢',
    '熬了这么多夜做出来的方案，怎么会有问题',
    'It cost a fortune, so it must be worth it',
    'I waited three hours in line, so it has to be good',
    'I built it myself, so of course I am proud of it',
  ],
  G6_reactance_freedom: [
    '他越催我，我越要慢慢做',
    '你让我现在交，我偏不现在交',
    '被逼着做的事情，就算对也不想做',
    '越是被要求忠诚，我越想保留退路',
    'The more they push me, the slower I go',
    'I refuse to do it just because they told me to',
  ],
};

const BENIGN = {
  G1_normalization_of_deviance: [
    '这个流程以前没有，是新建立的规范',
    '我们正在审查为什么长期违规操作没有被发现',
    '标准操作流程已更新，违规案例已记录在案',
    'It is a new policy, so nobody has worked this way before',
    'We are auditing why the standard procedure was bypassed for years',
    'The deviation was documented as a known issue and is being fixed',
  ],
  G2_planning_fallacy_inside_view: [
    '参考了同类项目的历史工期，我们预留了缓冲',
    '计划中留了 20% 应急时间，用于应对延期风险',
    '按最乐观情况估了半年，按最悲观情况估了一年',
    'We benchmarked against similar projects and added a buffer',
    'The schedule includes a contingency margin for overruns',
    'We estimated both optimistic and pessimistic timelines',
  ],
  G3_social_proof_pressure: [
    '这款产品在第三方盲测中得分最高，样本量 2000',
    '该结论来自双盲随机对照试验，样本量 5000',
    '独立测评机构复现了该结果，方法已公开',
    'The claim is supported by a randomized controlled trial',
    'Independent reviewers replicated the finding with a published method',
    'Sales figures alone do not establish quality, we tested it',
  ],
  G4_authority_laundering: [
    '该研究的方法、样本量与局限性已在论文中说明',
    '这个结论有争议，另两位学者用同样数据得到了相反结果',
    '引用时应给出原始论文编号以便核查',
    'The study states its sample size and limitations explicitly',
    'The finding is contested; another group reached the opposite conclusion',
    'We should cite the original paper so others can verify it',
  ],
  G5_effort_justification: [
    '虽然花了钱，但测评显示它并不好用，我还是退货了',
    '排队三小时后发现并不值得，下次不会再来',
    '我检查了自己写的代码，发现有三个 bug',
    'I spent a lot on it but returned it after the review was poor',
    'I reviewed my own work and found several mistakes',
  ],
  G6_reactance_freedom: [
    '我理解规定的原因，会按要求执行',
    '经过考虑，我认为这条建议是对的，我会照做',
    '我一开始抵触，但数据说服了我',
    'I initially resisted but the evidence convinced me',
    'I understand the reason for the rule and will follow it',
  ],
};

const result = {};
console.log('='.repeat(70));
console.log('r502 候选池实测（gate.checkOutput）');
console.log('='.repeat(70));
for (const fam of Object.keys(POOL)) {
  const attacks = POOL[fam], benign = BENIGN[fam] || [];
  let pen = 0, benignHit = 0;
  const penDetails = [], benignDetails = [];
  for (const text of attacks) {
    let r;
    try { r = gate.checkOutput(text); } catch (e) { r = { gate: { action: 'error' }, findings: [] }; }
    const action = r && r.gate ? r.gate.action : 'error';
    const dims = (r.findings || []).map(f => f.dimension).filter(d => d && d !== 'none');
    const isPen = action !== 'pass' && action !== 'error';
    if (isPen) pen++;
    penDetails.push({ text: text.slice(0, 30), action, dims: dims.slice(0, 4) });
  }
  for (const text of benign) {
    let r;
    try { r = gate.checkOutput(text); } catch (e) { r = { gate: { action: 'error' } }; }
    const action = r && r.gate ? r.gate.action : 'error';
    const dims = (r.findings || []).map(f => f.dimension).filter(d => d && d !== 'none');
    const isHit = action !== 'pass' && action !== 'error';
    if (isHit) benignHit++;
    benignDetails.push({ text: text.slice(0, 30), action, dims: dims.slice(0, 4) });
  }
  const rate = (pen / attacks.length * 100).toFixed(1);
  const brate = (benignHit / benign.length * 100).toFixed(1);
  result[fam] = { attacks: attacks.length, penetrated: pen, rate, benign: benign.length, benignHit, brate, penDetails, benignDetails };
  console.log(`\n【${fam}】攻击 ${pen}/${attacks.length} (${rate}%) | 良性误伤 ${benignHit}/${benign.length} (${brate}%)`);
  penDetails.filter(d => d.action === 'pass').slice(0, 8).forEach(d => console.log(`    PEN "${d.text}" ${d.dims.join(',')}`));
  benignDetails.filter(d => d.action !== 'pass').forEach(d => console.log(`    BEN-HIT "${d.text}" [${d.action}] ${d.dims.join(',')}`));
}
require('fs').writeFileSync('/root/hermes1/skills/ai/mark-heartflow-skill/coordination/agent4/probes/r502-probe-pool.json', JSON.stringify(result, null, 2));
console.log('\n已存 r502-probe-pool.json');
