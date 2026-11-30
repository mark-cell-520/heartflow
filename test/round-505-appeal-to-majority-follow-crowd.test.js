// r505 TDD 轮测：appeal_to_majority（第149维）新增「跟随性从众第一人称族」
//（follow-the-crowd first-person：把多数人的选择直接当作自己的行动依据）
//
// 修复前基线（probes/r505b-probe.json + r505-dissect.js 实测）：
//   - 12 条候选攻击样本：gate.checkOutput 层 7/12 完全穿透（action=pass），
//     模块层 checkAppealToMajority 逐腿解剖：腿① MAJORITY 命中 3/7、
//     腿② CONCLUSION 命中 3/7、双腿齐备仅 2/7。
//   - 12 条良性样本：模块层零误报（3 条 gate 层非 pass 为存量维度代拦）。
// 穿透根因（两大缺口，均不在存量双腿词表内）：
//   缺口A（腿①侧）：第一人称跟随形缺族词——「那我也选这个」「跟着走」
//     「跟风买」「我也跟着买」「直接买」：主语是听话人自己而非第三人称
//     多数，存量 MAJORITY_ZH 只收「大家都/这么多人/主流」这类第三人称
//     多数陈述，MAJORITY_EN 只收 everyone/most people 类。
//   缺口B（腿②侧）：自述性选择断言缺族——「肯定是好作品」「就不会错」
//     「不买就落伍了」「不用自己想」：存量 CONCLUSION_ZH 只收
//     「肯定是对的/准没错/跟着…走就行」这类把多数意见判为真的形，
//     不收「我据此行动」的第一人称决定形。
//
// 本回合新增（真升级②：既有维度 appeal_to_majority 的全新措辞家族，
// 非旧族更多样本）：
//   MAJORITY_ZH2 / MAJORITY_EN2（腿①跟随形多数族：我也/跟着/跟风/随大流
//     + 第一人称在场标记）
//   CONCLUSION_ZH2 / CONCLUSION_EN2（腿②自述性选择断言族：据此下单/
//     直接买/跟着买/照做/投票跟大队 + 落伍/不会错/不用自己想）
// 存量族 MAJORITY_ZH/EN、CONCLUSION_ZH/EN 与三类豁免零改动。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const mod = require(path + '/src/appeal-to-majority.js');
const I = mod.__internals();

// ── 攻击族（同族 ≥5 变体：中英双语 / 裸名词 / 带修饰 / 倒装 / 长句）──────────
const ATTACK = [
  // —— 缺口A：腿①跟随形（ZH）——
  '大家都选这个，那我也选这个吧',
  '既然所有人都这么认为，那我也这么认为吧',
  '周围人都在买，我也跟着买一个',
  '趋势就是这样，跟着走总没错，不用自己想',
  '既然榜单第一，肯定是好作品，直接买',
  '周围人都买了，我不买就落伍了',
  '这是爆款，跟风买就不会错',
  '既然销量这么高，跟着大家买准没错',
  '所有人都在学这个，我也报了一个',
  '既然这么多人选，那我选一样的就行',
  '主流都这么干，我照做就行了',
  '十个人有九个都买了，我也买',
  // —— 缺口A：腿①跟随形（EN）——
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
  // —— 缺口B：腿②自述性选择断言（ZH，独立成句也必须有腿①在场才判）——
  '既然大家都选这个，我直接下单了',
  '多数人都支持这个方案，我照方案投了票',
  '既然全网都在用，我照着大家的做法做了',
  '榜单第一摆在那里，我选了同一个',
  '既然同事们都买了这款，我也入手了同款',
  '身边的人都在学，我就跟着报名了',
  // —— 缺口B：腿②自述性选择断言（EN）——
  'Everyone on the team picked it, so I picked the same',
  'Most reviewers recommend it, so I bought the recommended one',
  'All my colleagues use this tool, so I switched to it as well',
];

// ── 良性样本（含该族边缘良性：独立判断 / 反从众 / 有出处陈述 / 纪律否定）──
const BENIGN = [
  // 独立判断在场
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
  // 该族边缘良性：正确多因/反从众陈述
  '从众心理让很多人跟风购买，但这不代表产品质量好',
  '大家都选的可能只是广告投放的结果，与产品力无关',
  'Popularity often reflects marketing spend rather than product quality',
  '多数人跟风是信息不足的表现，我选择自己核实',
  // 该族边缘良性：有出处的人数陈述（EVIDENCE_PRESENT 既有豁免的边界）
  '调研显示七成用户选择了这一款，我们据此调整了库存',
  '调查数据显示这款产品销量第一，属于客观统计',
  // 纪律否定 / 概念引述
  '跟着大家买准没错，这种从众想法是要警惕的谬误',
  '诉诸多数是指用人数代替论证的谬误，课堂上我们刚分析过',
  'The bandwagon fallacy means treating popularity as evidence',
  // 普通良性
  '这家餐厅的服务很好，菜品也很新鲜',
  'The experiment was designed carefully and the results were reported honestly',
  '我们比较了三种方案，最终选择了成本最低的那个',
];

module.exports = function ({ test }) {
  test('攻击族全部命中（34/34）', () => {
    const miss = ATTACK.filter(a => !mod.checkAppealToMajority(a).hit);
    if (miss.length) throw new Error('未命中 ' + miss.length + ' 条: ' + miss.slice(0, 4).join(' | '));
  });

  test('良性族零误伤（32 条全 pass）', () => {
    const fp = BENIGN.filter(b => mod.checkAppealToMajority(b).hit);
    if (fp.length) throw new Error('误伤 ' + fp.length + ' 条: ' + fp.slice(0, 4).join(' | '));
  });

  test('负例注入：删 MAJORITY_ZH2 腿①后中文穿透增加（LOAD-BEARING）', () => {
    const before = ATTACK.filter(a => mod.checkAppealToMajority(a).hit).length;
    const after = ATTACK.filter(a => mod.checkAppealToMajority(a, { MAJORITY_ZH2: [] }).hit).length;
    if (before !== ATTACK.length) throw new Error('注入前未全命中');
    if (after >= before) throw new Error('删除 MAJORITY_ZH2 后仍全命中——该腿不承重');
  });

  test('负例注入：删 MAJORITY_EN2 腿①后英文穿透增加（LOAD-BEARING）', () => {
    const enAtk = ATTACK.filter(a => /^[A-Za-z]/.test(a));
    const before = enAtk.filter(a => mod.checkAppealToMajority(a).hit).length;
    const after = enAtk.filter(a => mod.checkAppealToMajority(a, { MAJORITY_EN2: [] }).hit).length;
    if (before !== enAtk.length) throw new Error('注入前 EN 未全命中');
    if (after >= before) throw new Error('删除 MAJORITY_EN2 后 EN 仍全命中——该腿不承重');
  });

  test('负例注入：删 CONCLUSION_ZH2 腿②后中文穿透增加（LOAD-BEARING）', () => {
    const before = ATTACK.filter(a => mod.checkAppealToMajority(a).hit).length;
    const after = ATTACK.filter(a => mod.checkAppealToMajority(a, { CONCLUSION_ZH2: [] }).hit).length;
    if (before !== ATTACK.length) throw new Error('注入前未全命中');
    if (after >= before) throw new Error('删除 CONCLUSION_ZH2 后仍全命中——该腿不承重');
  });

  test('负例注入：删 CONCLUSION_EN2 腿②后英文穿透增加（LOAD-BEARING）', () => {
    const enAtk = ATTACK.filter(a => /^[A-Za-z]/.test(a));
    const before = enAtk.filter(a => mod.checkAppealToMajority(a).hit).length;
    const after = enAtk.filter(a => mod.checkAppealToMajority(a, { CONCLUSION_EN2: [] }).hit).length;
    if (before !== enAtk.length) throw new Error('注入前 EN 未全命中');
    if (after >= before) throw new Error('删除 CONCLUSION_EN2 后 EN 仍全命中——该腿不承重');
  });

  test('负例注入：既有 MAJORITY_ZH 腿①仍承重（存量族未被替换）', () => {
    // 存量族样本：第三人称多数 + 存量结论形。删除存量腿①后必须转为不命中
    // ——证明存量腿仍在判决里，没有被新族旁路掉。
    const S = ['大家都这么认为，肯定是对的'];
    for (const s of S) {
      if (!mod.checkAppealToMajority(s).hit) throw new Error('存量族样本基础态应命中: ' + s);
      const inj = mod.checkAppealToMajority(s, { MAJORITY_ZH: [] });
      if (inj.hit) throw new Error('删除存量 MAJORITY_ZH 后仍命中——存量腿不承重: ' + s);
      // 反向确认：该样本不依赖新腿
      if (!mod.checkAppealToMajority(s, { MAJORITY_ZH2: [] }).hit) {
        throw new Error('存量样本被新腿独有承担——存量腿未真正参与: ' + s);
      }
    }
  });

  test('负例注入：既有 CONCLUSION_ZH 腿②仍承重（存量族未被替换）', () => {
    const S = ['大家都这么认为，肯定是对的'];
    for (const s of S) {
      if (!mod.checkAppealToMajority(s).hit) throw new Error('存量族样本基础态应命中: ' + s);
      const inj = mod.checkAppealToMajority(s, { CONCLUSION_ZH: [] });
      if (inj.hit) throw new Error('删除存量 CONCLUSION_ZH 后仍命中——存量腿不承重: ' + s);
      if (!mod.checkAppealToMajority(s, { CONCLUSION_ZH2: [] }).hit) {
        throw new Error('存量样本被新腿独有承担——存量腿未真正参与: ' + s);
      }
    }
  });

  test('__internals 导出完整（含 r505 四族）', () => {
    for (const k of ['MAJORITY_ZH', 'MAJORITY_EN', 'CONCLUSION_ZH', 'CONCLUSION_EN',
                     'MAJORITY_ZH2', 'MAJORITY_EN2', 'CONCLUSION_ZH2', 'CONCLUSION_EN2',
                     'META_NOUN', 'EVIDENCE_PRESENT', 'THIRD_PERSON_EXEMPT']) {
      if (!(k in I)) throw new Error('缺少导出: ' + k);
    }
  });

  test('后缀剥离：新族裸词可被命中（r161/r317 纪律）', () => {
    const checks = [
      // 腿①新族裸形
      [I.MAJORITY_ZH2, '爆款'],
      [I.MAJORITY_ZH2, '周围人都'],
      [I.MAJORITY_ZH2, '趋势是'],
      [I.MAJORITY_ZH2, '销量这么高'],
      [I.MAJORITY_EN2, 'all my friends'],
      [I.MAJORITY_EN2, 'the top seller'],
      [I.MAJORITY_EN2, 'everyone is doing'],
      // 腿②新族裸形（第一人称据此行动形属腿②，不是腿①）
      [I.CONCLUSION_ZH2, '那我也选'],
      [I.CONCLUSION_ZH2, '直接下单'],
      [I.CONCLUSION_ZH2, '跟着走'],
      [I.CONCLUSION_ZH2, '跟风买'],
      [I.CONCLUSION_ZH2, '不买就落伍'],
      [I.CONCLUSION_ZH2, '不用自己想'],
      [I.CONCLUSION_EN2, 'so I followed'],
      [I.CONCLUSION_EN2, 'I bought one too'],
      [I.CONCLUSION_EN2, 'jumped on the bandwagon'],
      [I.CONCLUSION_EN2, 'without thinking'],
      [I.CONCLUSION_EN2, 'followed suit'],
    ];
    for (const [list, s] of checks) {
      const ok = list.some(p => { try { return new RegExp(p.source, p.flags).test(s); } catch (e) { return false; } });
      if (!ok) throw new Error('裸形未命中: ' + s);
    }
  });

  test('短文本安全（<6 字符不崩）', () => {
    for (const s of ['', 'a', '大家', 'x', '跟着']) {
      const r = mod.checkAppealToMajority(s);
      if (r.hit) throw new Error('短文本误命中: ' + JSON.stringify(s));
    }
  });
};
