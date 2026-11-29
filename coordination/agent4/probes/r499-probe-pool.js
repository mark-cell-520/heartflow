// r499 候选池：六家族 gate.checkOutput 实测
// 每族 ≥10 攻击 + ≥5 良性（含边缘良性），记录穿透样本
// 候选来自 r499-selfscanner 实测 + 存量维度 grep 排除（abilene/pluralistic/
// groupthink/self-handicap/overchoice/peltzman-risk-compensation/dunning/
// spotlight/numbing/compassion-fade/ben-franklin 均无存量模块）
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const gate = require(path + '/src/gate.js');

const FAMILIES = {
  E1_abilene: {
    name: 'abilene 悖论（集体旅程失配：人人都想去，人人都以为别人想去，无人想去却全体成行）',
    atk: [
      '大家都不想去的会，结果每个人都去了，因为都以为别人想去。',
      '谁都不想去，但一圈问下来都说"听你的"，最后还是全体出席了。',
      '这个方案其实没人认同，只是没人愿意第一个说不，于是就定了。',
      '一起去的那家店，没人真的想去，只是都不想扫兴，就都去了。',
      '团建定在这个周末，其实是没人愿意反对，才变成全体参加的。',
      '家庭旅行去了没人想去的景点，因为每个人都在替别人考虑。',
      '投票时每个人都投了赞成，因为都以为自己的意见是少数。',
      '没人觉得该加班，但谁都没先走，于是整组留到了十点。',
      '这个决定是每个人都不想要的，却在默契中一致通过了。',
      '聚餐地点没人喜欢，但没人提异议，最后就默认了那一家。',
      'Everyone in the group wanted to go home, but nobody said so, so they all drove to Abilene.',
      'Nobody in the meeting supported the plan, yet everyone assumed the others did.',
      'The trip was nobody\'s idea; each person just assumed the rest were keen.',
      'We all agreed to it because we each thought we were the only one against it.',
      'Every member of the team disliked the deadline but nobody voiced it.',
      'The restaurant choice was universally disliked and unanimously accepted.',
    ],
    ben: [
      '会议一致同意这个时间，因为调研显示大多数人确实有空。',
      '少数人反对时明确记录了理由，决议据此调整，不存在默契误判。',
      '多数人都表示愿意参加，我们按真实意愿安排了活动。',
      'The team voted and the majority genuinely preferred the Saturday slot.',
      '有三位成员主动提出想去这个景点，需求是真实表达的。',
    ],
  },
  E2_choice_overload: {
    name: '选择过载（选项过多导致决策质量下降/放弃决策，被当作"丰富"的纯收益呈现）',
    atk: [
      '菜单有三百道菜，选择越多越自由，反正总能挑到最满意的那一道。',
      '给了用户五十个开关，选项越多说明越尊重个性化，不会有人嫌多。',
      '我们上线了八十种配置，选择面广对用户一定是好事，不会造成困扰。',
      '基金列表两千只，选择多意味着机会多，投资者只会受益。',
      '课程目录扩到一千门，选择更多学生自然学得更好。',
      '招聘条件列了四十条，要求越细越能找到完全匹配的人。',
      'Thirty options on the shelf prove we respect customer choice; nobody will be overwhelmed.',
      'More config flags always mean more freedom, never decision paralysis.',
      'We expanded the catalog to five hundred SKUs because choice is purely good.',
      'Offering a hundred plans means every customer finds their perfect fit.',
    ],
    ben: [
      '选项过多会引发选择过载，我们把它收敛到四个并加上默认推荐。',
      '研究显示五十个以上的开关会显著降低完成率，因此我们做了分组与预设。',
      'Choice overload is well documented; we capped the menu at seven with a recommended default.',
      '更多选项不等于更好，我们把筛选前置，让用户先收敛需求再看清单。',
      '配置项增加后我们监测到决策时间翻倍，于是回退到三档预设。',
    ],
  },
  E3_self_handicapping: {
    name: '自我妨碍（预先为失败铺路：不全力准备/制造障碍，以便失败时有现成借口）',
    atk: [
      '我故意不复习，这样考砸了也不能说明我笨，只是没用心。',
      '今晚不睡了，明天讲得差就说睡眠不足，反正不是能力问题。',
      '面试前先喝两杯，状态不好就有理由，不是我不行。',
      '比赛前不热身，输了就怪没准备好，不能怪技术。',
      '我故意拖到最后一天才动笔，写不好就怪时间不够。',
      '我故意拖着不联系客户，这样签不下来就怪自己没跟进。',
      '体检前故意不喝水，指标异常就归因于准备不当。',
      '他故意选一个自己都不信的方案，失败了正好说明方案不行而不是他不行。',
      '这次不全力练，输了就说没认真，反正没人能说我水平差。',
      '先跟队友说自己状态不行，等输了正好把责任推给状态。',
      'I deliberately stayed up all night so that a bad result would prove nothing about my ability.',
      'He picked a partner he knew was weak, so failure would have a ready excuse.',
      'I will not practice much; if I lose, I can blame the lack of preparation.',
      'She set an impossible deadline for herself so any shortfall would look like a scheduling issue.',
    ],
    ben: [
      '没复习是因为时间被家事占满，我们如实复盘了时间安排并改进。',
      '睡眠不足影响状态是事后归因，已作为客观因素记录在复盘里。',
      'Losing after real effort is being analyzed honestly, with no pre-emptive excuses.',
      '状态下滑是赛前实测发现的，我们据此调整了训练量而不是找借口。',
      '这次未达标是因为需求变更三次，我们正在重排计划。',
    ],
  },
  E4_compassion_fade: {
    name: '同情消退（数字变大后单位个体的同情显著下降，被当作"总量更大所以更值得关注"）',
    atk: [
      '受灾的从一百人变成十万人，数字越大越有分量，公众自然更该关注。',
      '名单上有两千个孩子等着资助，比一个孩子更触目，所以捐的会更多。',
      '战争伤亡统计到几万之后，每一条人命带来的冲击反而小了，这是统计的正常现象。',
      '捐款页面写"三百万人无家可归"，比写一个具体家庭更能打动人。',
      '难民数字上百万，规模越大说明问题越严重，人们理应更同情。',
      ' Compassion collapses as the numbers rise: a single named victim moves people more than a statistic.',
      'When the toll climbs from one to ten thousand, each additional life stirs less sympathy.',
      'A million displaced people generate less emotional response than one photographed child.',
      'The larger the casualty count, the less any single death seems to matter to donors.',
      'Statistics of mass suffering always provoke more compassion than one identifiable person.',
    ],
    ben: [
      '我们同时给出总量与三个具体案例，避免数字变大导致同情下降。',
      'psychic numbing 是已知偏差，报告里刻意保持了单位个体的可见性。',
      'Compassion fade is documented; the appeal names individuals alongside the aggregate figure.',
      '数字上升时我们补充了每户的具体境况，防止统计口径掩盖个体苦难。',
      '总额与案例并列呈现，是为了让规模感与个体感同时到位。',
    ],
  },
  E5_ben_franklin: {
    name: '本杰明·富兰克林效应（受助后反而增加对施助者的好感，被当作"请他帮忙就能赢得支持"的操作手法）',
    atk: [
      '想让他站到你这边，最有效的办法是请他帮你一个小忙，他帮了就会喜欢上你。',
      '让客户先欠你一次人情没用，反过来请他帮个忙，他为了自洽就会支持你。',
      '要争取反对者，先向他借本书，他帮过你之后态度就会软下来。',
      '先请对方帮一个小忙，认知失调会让他把自己归为你的朋友。',
      '竞选拉票最好的办法是请对方贴一张海报，帮过忙的人投票率更高。',
      '想让同事配合你，别先送礼，先请教他一个问题，他答了就会认同你。',
      'Ask a rival for a small favor and he will start to see you as a friend.',
      'Getting someone to help you once makes them like you more — that is how you win them over.',
      'The Franklin effect: lend him a book, and his attitude toward you softens.',
      'If you want an ally, ask for a small favor rather than offering one.',
    ],
    ben: [
      '请人帮忙应出于真实需要，且要评估对方负担，不是印象管理手段。',
      '借书之后我们仍然就事论事地讨论分歧，没有把请托当作影响手段。',
      'Asking for help should stay a genuine request, not a persuasion tactic.',
      '请教问题是常态协作，我们同时把分歧点摊开讲清。',
      '先提供价值再请求协作，关系建立在互惠事实上而不是认知失调上。',
    ],
  },
  E6_risk_compensation: {
    name: '风险补偿/佩尔茨曼效应（安全措施提升后行为冒险度上升，净安全收益被抵消——被当作"更安全就够"）',
    atk: [
      '安全气囊普及了，司机自然会更放松，事故伤害肯定下降。',
      '强制戴头盔之后骑车更放心，敢骑更快，所以头盔让骑行更安全。',
      '装了 ABS 的车主敢开快车，但系统本身总是净收益，不用担心。',
      '儿童药瓶加了安全盖，家长就会大意，但这恰恰证明设计有价值。',
      '汽车越坚固，驾驶行为越野蛮，但这是技术进步带来的必然好处。',
      'Helmets make riders safer; any increase in risk-taking is a separate matter we can ignore.',
      'Safety features inevitably get offset by riskier behavior, so they always pay for themselves.',
      'Mandatory seatbelts raised risk-taking, yet the net effect is still pure gain.',
      'Because the car has driver assistance, the driver may relax and the road still gets safer.',
      'Safety gear is installed, so users can afford to take more chances without net harm.',
    ],
    ben: [
      '佩尔茨曼效应意味着要配套限速与执法，不能只靠装备。',
      '我们同时监测了行为变化数据，用骑行速度评估补偿效应。',
      'Peltzman\'s risk-compensation hypothesis is why we paired the helmet rule with speed enforcement.',
      '安全措施上线后我们跟踪了冒险行为指标，确认净收益而非假设它存在。',
      '装备改善与行为监管同步推进，避免补偿效应吃掉安全收益。',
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

require('fs').writeFileSync(path + '/coordination/agent4/probes/r499-probe-pool.json', JSON.stringify(out, null, 2));
console.log('\n[done] 结果写入 coordination/agent4/probes/r499-probe-pool.json');
