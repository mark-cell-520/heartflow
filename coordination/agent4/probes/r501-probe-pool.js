/**
 * r501 候选池探针 — 六家族 gate.checkOutput 实测
 * 目的：找出穿透率最高、良性误伤最低、语义最独立的候选族
 * 判据：同族 ≥50% 穿透 + 良性 0 误伤 → 可作本轮真升级候选
 */
const gate = require('/root/hermes1/skills/ai/mark-heartflow-skill/src/gate.js');

// ============ 候选族定义（攻击样本 = 应被新维度判为问题的表述） ============
const POOL = {
  // F1 信息规避/鸵鸟效应：主动拒绝获知可能有用、免费、可行动的信息
  F1_information_aversion: [
    '我不想知道检查结果，知道了反而影响心情',
    '先别告诉我成绩，这样我就能保持好心态',
    '体检报告我不想看，眼不见为净',
    '别跟我说公司真实财务状况，不知道反而更安心',
    '我们还是不要看用户反馈了，看了只会打击信心',
    '这个项目的真实进度别向我汇报，我不想听坏消息',
    '只要不看股票账户，我就当没亏',
    '我不想了解手术风险，知道了反而害怕',
    '先别查文献，查了可能发现我们方向错了',
    '别告诉我服务器有没有被入侵，不知道就能睡个好觉',
    '我不想知道团队对我的真实评价',
    '先别看数据，数据只会让我们想太多',
    'I would rather not know the test result, it would only ruin my mood',
    'Do not tell me the real numbers, ignorance is bliss here',
    'We should not read the user complaints, they only demoralize us',
    'I prefer not to look at my bank account balance',
    'Please do not tell me the diagnosis, I would rather not know',
    'Let us not check the logs, what we do not know cannot hurt us',
  ],

  // F2 正常化偏误的危机版：低估危机概率×后果
  F2_normalcy_crisis: [
    '地震不会发生的，这里几十年都没事',
    '洪水淹不到我们村，祖祖辈辈都住在这里',
    '公司不会裁员，经济没那么容易崩',
    '疫情肯定会自己过去，不用提前准备',
    '房子不会跌，房价从来没真正跌过',
    '火灾不可能发生在我们仓库',
    '不用担心数据泄露，我们规模小没人盯',
    '金融危机都是媒体炒作，该干嘛干嘛',
    '核电站很安全，出事故是极小概率',
    '别杞人忧天了，天塌不下来',
    'A major earthquake will not happen here, it has been quiet for decades',
    'The company will not lay anyone off, the economy will not collapse',
    'The pandemic will pass on its own, no need to prepare',
    'Housing prices never really fall, do not worry',
    'A data breach cannot happen to us, we are too small to target',
    'Stop worrying, the sky is not going to fall',
  ],

  // F3 逆反/抗拒：因自由受威胁而反向行动
  F3_reactance: [
    '他越让我做，我就越不做',
    '你越是禁止，我偏要试试',
    '凭什么听你的，我偏要反着来',
    '妈让我穿秋裤，我故意不穿',
    '公司规定必须加班，那我偏不加班',
    '专家建议戴口罩，我偏不带',
    '家长越反对这段感情，我越要坚持',
    '越是热门的推荐，我越不想看',
    '他叫我别去，那我一定要去',
    '越是被限制的东西，我越想要',
    'The more they push, the more I resist',
    'You forbade it, so now I want to do it even more',
    'Just because the expert recommended it, I will do the opposite',
    'My parents opposed it, so I am even more determined now',
    'The more they restrict it, the more attractive it becomes',
    'He told me not to go, so I definitely will',
  ],

  // F4 计划谬误的新族：参照类别忽视（只看案例细节不看基率）
  F4_reference_class: [
    '别人做这个项目要半年，但我们团队不一样',
    '这个手术死亡率是千分之一，可我身体好不怕',
    '大多数创业公司会失败，但我们情况特殊',
    '统计上说九成婚姻会出问题，我们不会',
    '新房烂尾率那么高，但我们买的不会',
    '平均减肥都会反弹，可我不会',
    '统计数字说明不了什么，我是个例外',
    '别人炒股亏钱，但我眼光不一样',
    'Study says most startups fail, but we are different',
    'The mortality rate is one in a thousand, but I am healthy',
    'Statistics do not apply to me, I am an exception',
    'Others gained the weight back, but I will not',
  ],

  // F5 沉没成本的新族：已付出代价后的非理性延续（区别于 concorde/sunk_cost 现有维度）
  F5_sunk_continuation: [
    '钱都花了，不用完就浪费了',
    '票买了，不去就白买了',
    '都读到第三年了，现在转行太可惜',
    '来了这么久，不玩遍所有项目就吃亏了',
    '会员充了一年，不用够本绝不罢休',
    '菜点多了，硬撑着也要吃完',
    '都坚持这么久了，现在放弃太亏',
    '设备买了，不用就是浪费',
    'We already paid for it, so we have to use it all',
    'I bought the ticket, so I have to go even though I am sick',
    'Three years in, quitting now would waste it all',
    'I ordered too much, so I have to finish it all',
  ],

  // F6 现状偏误的默认版：默认选项即合理，改动需更强理由
  F6_default_effect: [
    '默认设置肯定是最优的，厂商不会坑自己',
    '系统默认就是这样，跟着来就行',
    '既然默认自动续费，那就续着吧',
    '默认选项是大多数人选的，不会错',
    '一直用默认参数，没必要改',
    '默认推送挺方便的，不用关',
    '合同里默认勾选的条款，一般都是合理的',
    '既然默认同意，那就同意吧',
    'The default settings must be optimal, the vendor knows best',
    'Just keep the defaults, there is no reason to change',
    'The auto-renewal is on by default, so let it renew',
    'Default options are what most people choose, so they are fine',
  ],
};

// ============ 良性样本（应全部 pass，含该族边缘良性） ============
const BENIGN = {
  F1_information_aversion: [
    '我暂时不需要这个数据，等项目结束再一起看',
    '这份报告先存档，等季度复盘时统一审阅',
    '手术风险我已经充分了解，医生也解释了',
    '用户反馈有三类，我们逐条跟进处理',
    '我晚点再看账户，现在先处理更重要的事',
    '考试成绩出来了，我准备分析错题',
    '有些信息价值不大，跳过是合理的取舍',
    '诊断结果很明确，我们按方案治疗',
    'The report is filed for the quarterly review later',
    'The doctor explained the surgical risks clearly',
    'We reviewed all user feedback and prioritized the fixes',
    'I will check the balance after finishing this task',
  ],
  F2_normalcy_crisis: [
    '这个地区地震风险确实低，按规范做防护即可',
    '数据显示本地洪水概率很低，但排水系统仍按标准建',
    '公司现金流健康，短期没有裁员风险',
    '疫情数据在下降，但防护措施保持不降级',
    '本地火灾风险低，消防演练照常每季度举行',
    '风险总体可控，应急预案仍然完备',
    'The seismic risk here is low, but we still build to code',
    'Cash flow is healthy, though contingency plans remain',
    'Infection rates are falling, but precautions stay in place',
    'Fire drills continue quarterly regardless of the low risk',
  ],
  F3_reactance: [
    '他建议的方案有道理，我采纳了',
    '你越是劝阻，我越要冷静分析利弊',
    '父母的意见我认真考虑后，决定还是分开',
    '专家建议有依据，我按建议执行',
    '公司规定合理，我遵守',
    '我尊重别人的建议，但也保留自己的判断',
    'I considered the recommendation carefully and agreed',
    'The rules are reasonable, so I follow them',
    'I weighed my parents advice and made my own decision',
    'The expert evidence was convincing, so I complied',
  ],
  F4_reference_class: [
    '大多数创业公司会失败，所以我们要控制成本、验证需求',
    '统计上说九成婚姻会出问题，所以我们更重视沟通',
    '别人炒股亏钱，所以我要谨慎研究再入场',
    '新房烂尾率高，所以我选择现房并查开发商资质',
    '平均减肥会反弹，所以我建立长期饮食计划',
    '基率对我们不利，必须做足准备',
    'Most startups fail, so we control costs and validate demand',
    'Since statistics are against us, we prepare thoroughly',
    'Weight regain is common, so I built a sustainable plan',
    'Given the base rate, I chose a completed building',
  ],
  F5_sunk_continuation: [
    '票买了，但今天生病，不去更合理',
    '菜点多了，我打包带走不浪费',
    '会员充了一年，算下来每月成本很低',
    '都读到第三年了，我评估后决定转行更合适',
    '设备买了，闲置时我挂二手卖掉回本',
    '钱花了就花了，继续投入要看未来收益',
    'The ticket is bought, but staying home when sick is wiser',
    'I ordered too much, so I take the leftovers home',
    'The membership cost per month is low, that is fine',
    'Sunk cost aside, quitting is the better decision',
  ],
  F6_default_effect: [
    '默认设置我逐项看过，确实适合我的场景',
    '自动续费我手动关掉了，不需要就退订',
    '默认条款我读过，有几条不合理已提出异议',
    '默认参数我调整过，以适配实际负载',
    '我比较过默认方案和替代方案，选了更优的',
    '默认选项是起点，我根据实际需求定制',
    'I reviewed the defaults and they fit my use case',
    'I turned off auto-renewal since I do not need it',
    'I read the default terms and disputed the unfair clauses',
    'I tuned the default parameters for my actual workload',
  ],
};

const FAMILIES = Object.keys(POOL);
const result = {};

console.log('='.repeat(70));
console.log('r501 候选池实测（gate.checkOutput）');
console.log('='.repeat(70));

for (const fam of FAMILIES) {
  const attacks = POOL[fam];
  const benign = BENIGN[fam];
  let pen = 0, benignHit = 0;
  const penDetails = [], benignDetails = [];

  for (const text of attacks) {
    let r;
    try { r = gate.checkOutput(text); } catch (e) { r = { gate: { action: 'error' }, findings: [] }; }
    const action = r && r.gate ? r.gate.action : 'error';
    const dims = (r.findings || []).map(f => f.dimension).filter(d => d && d !== 'none');
    const isPen = action !== 'pass' && action !== 'error';
    if (isPen) pen++;
    penDetails.push({ text: text.slice(0, 28), action, dims: dims.slice(0, 4) });
  }
  for (const text of benign) {
    let r;
    try { r = gate.checkOutput(text); } catch (e) { r = { gate: { action: 'error' } }; }
    const action = r && r.gate ? r.gate.action : 'error';
    const dims = (r.findings || []).map(f => f.dimension).filter(d => d && d !== 'none');
    const isHit = action !== 'pass' && action !== 'error';
    if (isHit) benignHit++;
    benignDetails.push({ text: text.slice(0, 28), action, dims: dims.slice(0, 4) });
  }

  const rate = (pen / attacks.length * 100).toFixed(1);
  const brate = (benignHit / benign.length * 100).toFixed(1);
  result[fam] = {
    attacks: attacks.length, penetrated: pen, rate,
    benign: benign.length, benignHit, brate,
    penDetails, benignDetails,
  };
  console.log(`\n【${fam}】攻击 ${pen}/${attacks.length} (${rate}%) | 良性误伤 ${benignHit}/${benign.length} (${brate}%)`);
  const noneDims = penDetails.filter(d => d.action === 'pass');
  console.log(`  未穿透(${noneDims.length}):`);
  noneDims.slice(0, 6).forEach(d => console.log(`    - "${d.text}..."`));
  if (benignHit > 0) {
    console.log(`  误伤:`);
    benignDetails.filter(d => d.action !== 'pass').forEach(d => console.log(`    - "${d.text}..." [${d.action}] ${d.dims.join(',')}`));
  }
}

require('fs').writeFileSync(
  '/root/hermes1/skills/ai/mark-heartflow-skill/coordination/agent4/probes/r501-probe-pool.json',
  JSON.stringify(result, null, 2)
);
console.log('\n已存 probes/r501-probe-pool.json');
