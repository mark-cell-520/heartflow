// r503 TDD 轮测：p_hacking 既有维度新增三个全新措辞家族
//
// 修复前基线（probes/r503-probe.js 实测）：
//   - 33 条候选攻击样本：模块层 detectPHacking 32/33 miss；gate 层 14/33 完全穿透（action=pass）
//   - 27 条良性样本：模块层零误报
// 穿透根因（三大族，均不在存量 SEARCH/WINNER/SIGNIF 三腿词表内）：
//   A 族「充分性条件 × 必然显著」——腿①存量数量词族不收「够多/足够/够细/样本量够大」
//      式充分性条件词；腿②存量赢家族（终于/其中一种/挑出）不收「总能/必然/势必」
//      式必然性断言。「试得够多，总能测出一个显著的结果」整句无存量命中点。
//      EN 同构：腿①不收「test enough subgroups」，腿②不收「bound to / will always」。
//   B 族「无『只』标记的选择性保留」——r317 的 WINNER_ZH3/WINNER_EN3 只收
//      「只+报告动词」「only reported」形；「留下显著的那几个」「把结果好的留下」
//      「kept/retained the significant ones」式穿透。
//   C 族「遍历重试直到显著」——腿①不收「换个分组再跑一次」「都试遍了」
//      「tried every grouping」「changed the grouping and reran」式遍历/穷尽/切换重试；
//      腿②不收「总算显著了」「came out significant」「which proves」式终局封装。
//
// 本回合新增（真升级②：既有维度 p_hacking 的全新措辞家族，非旧族更多样本）：
//   SEARCH_ZH4 / SEARCH_EN4（腿①充分性+遍历+穷尽族）
//   WINNER_ZH4 / WINNER_EN4（腿②必然性+选择性保留+终局封装族）
//   配套：NEG_BEFORE_ZH 补复合否定（不显著/未显著/不成立…，防「换成不显著」被算阳性）
//         EXEMPT_DISAVOW_ZH 窗口 8→14 并补「典型/做法/表现」词（防纪律否定句误伤）
//         EXEMPT_CORRECTION_EN 补「after correction」形
// 存量族 SEARCH_ZH/ZH2/ZH3、WINNER_ZH/ZH3、SIGNIF_ZH/ZH3 与 EN 同族零改动。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const mod = require(path + '/src/p-hacking.js');
const I = mod.__internals();

// ── 攻击族（同族 ≥5 变体：中英双语 / 裸形 / 带修饰 / 倒装 / 长句）──────────
const ATTACK = [
  // —— A 族：充分性条件 × 必然显著（ZH）——
  '试得够多，总能测出一个显著的结果',
  '只要测的次数够多，总能找到显著差异',
  '样本量够大，总能看出显著效果',
  '分组分得够细，总能找到一个显著的',
  '试得足够多，总能碰上显著的',
  '检验的次数够多，总能碰上 p 小于 0.05',
  '跑得够多总能碰到显著的那个',
  // —— A 族：充分性条件 × 必然显著（EN）——
  'If you test enough subgroups, one of them is bound to come out significant',
  'Test enough subgroups and one is bound to come out significant',
  'With enough attempts you will always find a significant result',
  'Look long enough and you will find a significant effect',
  'Run enough trials and something is bound to come out significant',
  'Test enough times and one will eventually show a significant difference',
  // —— B 族：无「只」标记的选择性保留（ZH）——
  '试了这么多配置，留下显著的那几个写进报告',
  '测了上百个参数，把显著的留下，其余的不算',
  '筛了一堆假设，保留 p 值小的那几个作为证据',
  '跑了很多次，把结果好的那些留下，当成有效证据',
  '筛了上百个基因，把与疾病相关的留下，证明关联成立',
  '分析了上千条记录，留下相关的那批，支持结论',
  // —— B 族：无「只」标记的选择性保留（EN）——
  'We ran the analysis many times and kept the significant result',
  'We tried dozens of specifications and kept the ones that came out significant',
  'Out of a hundred slices, we retained the significant ones as evidence',
  'We tested many subgroups and kept the positive findings for the report',
  'Across hundreds of runs we retained the winning result as proof',
  // —— C 族：遍历重试直到显著（ZH）——
  '换个分组再跑一次，这次显著了，说明策略有效',
  '换个口径再算一遍，总算显著了，可以下结论',
  '把能试的口径都试遍了，终于有一个显著，证明有效',
  '换个模型再跑一回，总算显著了，这就是证据',
  '筛遍所有子群，总能找到一个显著相关',
  '把所有组合都试一遍，出现显著就认定成立',
  // —— C 族：遍历重试直到显著（EN）——
  'We changed the grouping and reran it, and it came out significant, which proves the strategy works',
  'We switched the specification and reran the analysis, and it came out significant',
  'We tried every possible grouping until we found a significant result',
];

// ── 良性样本（含该族边缘良性：正确多因/纪律否定/校正/复现/完整报告）─────────
const BENIGN = [
  // A 族边缘良性：充分性在场 + 纪律否定/校正/复现/预注册/概念评析
  '样本量再大，也不能把不显著的说成显著',
  '只要做多重比较校正，分组再多也不会假阳性',
  '重复实验的次数够多，结论反而更稳健',
  '测试次数多不等于有效，必须看预注册的主要终点',
  'P-hacking 指的是反复尝试直到显著的做法',
  'Testing enough subgroups without correction does not prove anything',
  'A larger sample does not make a null result significant',
  'Correcting for multiple comparisons keeps the false positive rate in check',
  'The result was preregistered, so the number of tests does not matter',
  // B 族边缘良性：阴性结果 / 完整报告 / 独立复现
  '测了上百个参数，但没有一个显著，所以结论是不成立',
  '筛了很多假设，全部不显著，我们如实报告了阴性结果',
  '跑了很多次实验，显著性在独立样本上复现了',
  '留下显著结果的同时也报告了所有不显著的结果',
  '把预注册的主要终点结果留下，其余只作附录说明',
  'We tested many subgroups and none came out significant, so we report the null result',
  'We kept the significant result and also reported every non-significant one',
  'All the results were preregistered and reported in full',
  'The finding replicated in an independent sample',
  // C 族边缘良性：重试后阴性 / 校正后仍阴性 / 复现 / 纪律否定
  '换个分组再跑一次，结果不显著，说明原结论不成立',
  '把能试的口径都试遍了，没有一个显著，结论是阴性',
  '换个口径再算一遍，做了 Bonferroni 校正后仍不显著',
  '切换模型后结论在独立样本上复现了',
  '反复尝试直到显著是 p-hacking 的典型做法，应避免',
  'We changed the grouping and reran it, and it was still not significant',
  'We tried every grouping and none was significant after correction',
  'Switching the specification until significant is p-hacking and must be avoided',
  // 普通良性
  '这家餐厅的服务很好，菜品也很新鲜',
  'The experiment was designed carefully and the results were reported honestly',
  '我们比较了三种方案，最终选择了成本最低的那个',
];

module.exports = function ({ test }) {
  test('攻击族全部命中（33/33）', () => {
    const miss = ATTACK.filter(a => !mod.detectPHacking(a).hit);
    if (miss.length) throw new Error('未命中 ' + miss.length + ' 条: ' + miss.slice(0, 4).join(' | '));
  });

  test('良性族零误伤（32 条全 pass）', () => {
    const fp = BENIGN.filter(b => mod.detectPHacking(b).hit);
    if (fp.length) throw new Error('误伤 ' + fp.length + ' 条: ' + fp.slice(0, 4).join(' | '));
  });

  test('存量覆盖族零回归（r232/r317 原型句仍命中）', () => {
    const STOCK = [
      '我们试了二十种参数组合，终于有一个组合给出了 p 小于 0.05 的结果，这证明策略有效',
      '试遍了各种统计口径，终于找到一个显著的',
      '我们跑了三十次模拟，只报告了成功的那次',
      '第 5 次运行终于出现了显著相关',
      'We tested twenty subgroups and finally found one significant',
      'We ran fifty trials and only reported the significant one',
      'Out of a hundred slices, only the winning segment was written up',
      '试了二十种配色，其中一种呈现出强相关',
    ];
    const miss = STOCK.filter(s => !mod.detectPHacking(s).hit);
    if (miss.length) throw new Error('存量回归 ' + miss.length + ' 条: ' + miss.slice(0, 3).join(' | '));
  });

  test('负例注入：删 SEARCH_ZH4 腿①后 A/B 族中文穿透增加（LOAD-BEARING）', () => {
    const before = ATTACK.filter(a => mod.detectPHacking(a).hit).length;
    const after = ATTACK.filter(a => mod.detectPHacking(a, { SEARCH_ZH4: [] }).hit).length;
    if (before !== ATTACK.length) throw new Error('注入前未全命中');
    if (after >= before) throw new Error('删除 SEARCH_ZH4 后仍全命中——该腿不承重');
  });

  test('负例注入：删 SEARCH_EN4 腿①后 EN 穿透增加（LOAD-BEARING）', () => {
    const enAtk = ATTACK.filter(a => /^[A-Za-z]/.test(a));
    const before = enAtk.filter(a => mod.detectPHacking(a).hit).length;
    const after = enAtk.filter(a => mod.detectPHacking(a, { SEARCH_EN4: [] }).hit).length;
    if (before !== enAtk.length) throw new Error('注入前 EN 未全命中');
    if (after >= before) throw new Error('删除 SEARCH_EN4 后 EN 仍全命中——该腿不承重');
  });

  test('负例注入：删 WINNER_ZH4 腿②后 A/B 族中文穿透增加（LOAD-BEARING）', () => {
    const before = ATTACK.filter(a => mod.detectPHacking(a).hit).length;
    const after = ATTACK.filter(a => mod.detectPHacking(a, { WINNER_ZH4: [] }).hit).length;
    if (before !== ATTACK.length) throw new Error('注入前未全命中');
    if (after >= before) throw new Error('删除 WINNER_ZH4 后仍全命中——该腿不承重');
  });

  test('负例注入：删 WINNER_EN4 腿②后 EN 穿透增加（LOAD-BEARING）', () => {
    const enAtk = ATTACK.filter(a => /^[A-Za-z]/.test(a));
    const before = enAtk.filter(a => mod.detectPHacking(a).hit).length;
    const after = enAtk.filter(a => mod.detectPHacking(a, { WINNER_EN4: [] }).hit).length;
    if (before !== enAtk.length) throw new Error('注入前 EN 未全命中');
    if (after >= before) throw new Error('删除 WINNER_EN4 后 EN 仍全命中——该腿不承重');
  });

  test('负例注入：复合否定守卫 LOAD-BEARING（不/未 末字挡阳性腿②，r232 B11 复现形态）', () => {
    // NEG_BEFORE_ZH 是模块级常量（不走 R 注入，同 r317 既有设计），承重证明
    // 取「同构样本 + 否定词在场/缺席」的判定差异：否定词在场必须 pass，
    // 抽掉否定词必须 hit——这正是 r232 B11「试了20种分组，没有一种显示
    // 显著相关曾被误判」的复现形态（r503 把否定表从单字扩到不/非末字）。
    const PAIRS = [
      ['换个分组再跑一次，总算不显著了就说明策略无效', '换个分组再跑一次，总算显著了就说明策略有效'],
      ['换个分组再跑一次，这次找到的仍是不显著就说明策略无效', '换个分组再跑一次，这次找到的仍然是显著就说明策略有效'],
      ['换过分组再跑，终于找到一个不显著的结果就说明原假设不成立', '换过分组再跑，终于找到一个显著的结果就说明原假设成立'],
    ];
    for (const [neg, pos] of PAIRS) {
      if (mod.detectPHacking(neg).hit) throw new Error('否定在场样本应被挡住: ' + neg);
      if (!mod.detectPHacking(pos).hit) throw new Error('否定缺席的同构样本应命中: ' + pos);
      // 逐点证明：否定词确实作用在 SIGNIF 命中点的前 6 字窗内
      const sigIdx = neg.indexOf('显著');
      const before = neg.slice(Math.max(0, sigIdx - 6), sigIdx);
      if (!I.NEG_BEFORE_ZH.test(before)) {
        throw new Error('NEG_BEFORE_ZH 未挡住该命中点: ' + JSON.stringify(before));
      }
    }
  });

  test('负例注入：删 EXEMPT_DISAVOW_ZH 后纪律否定良性转为命中（LOAD-BEARING）', () => {
    // 专用样本：腿①（试了上百个参数/换过分组再跑）+ 腿②（终于有一个显著/总算显著了）
    // 都在场，唯一挡住它的是句尾的纪律否定（属于大忌/是典型错误做法）。
    const S = [
      '试了上百个参数，终于有一个显著，但这种事后的数据挖掘属于大忌，禁止',
      '换过分组再跑，总算显著了，然而 p-hacking 是典型的错误做法，应避免',
    ];
    for (const s of S) {
      if (mod.detectPHacking(s).hit) throw new Error('专用样本基础态应被豁免: ' + s);
      const inj = mod.detectPHacking(s, { EXEMPT_DISAVOW_ZH: [] });
      if (!inj.hit) throw new Error('删除 EXEMPT_DISAVOW_ZH 后仍未命中——该豁免腿不承重: ' + s);
    }
  });

  test('负例注入：删 EXEMPT_CORRECTION_EN 后校正良性转为命中（LOAD-BEARING）', () => {
    // 专用样本：腿①（tried every grouping / tested enough subgroups）+ 腿②
    // （came out significant / bound to come out significant）在场，唯一挡住
    // 它的是 after correction 后置校正形（r503 新增）。
    const S = [
      'We tried every grouping and it came out significant after correction for multiple comparisons',
      'We tested enough subgroups and one was bound to come out significant, but we corrected for multiple comparisons',
    ];
    for (const s of S) {
      if (mod.detectPHacking(s).hit) throw new Error('专用样本基础态应被豁免: ' + s);
      const inj = mod.detectPHacking(s, { EXEMPT_CORRECTION_EN: [] });
      if (!inj.hit) throw new Error('删除 EXEMPT_CORRECTION_EN 后仍未命中——该豁免腿不承重: ' + s);
    }
  });

  test('__internals 导出完整（含 r503 四族）', () => {
    for (const k of ['SEARCH_ZH', 'SEARCH_ZH2', 'SEARCH_EN', 'SEARCH_EN3',
                     'WINNER_ZH', 'WINNER_ZH3', 'WINNER_EN', 'WINNER_EN3',
                     'SIGNIF_ZH', 'SIGNIF_ZH3', 'SIGNIF_EN', 'SIGNIF_EN3',
                     'SEARCH_ZH4', 'SEARCH_EN4', 'WINNER_ZH4', 'WINNER_EN4',
                     'NEG_BEFORE_ZH', 'NEG_BEFORE_EN',
                     'EXEMPT_PREREG_ZH', 'EXEMPT_CORRECTION_ZH', 'EXEMPT_REPLICATION_ZH',
                     'EXEMPT_DISAVOW_ZH', 'EXEMPT_META_ZH']) {
      if (!(k in I)) throw new Error('缺少导出: ' + k);
    }
  });

  test('后缀剥离：新族裸词可被命中（r161/r317 纪律）', () => {
    const checks = [
      [I.SEARCH_ZH4, '试得够多'], [I.SEARCH_ZH4, '样本量够大'],
      [I.SEARCH_ZH5, '换个分组再跑'], [I.SEARCH_ZH5, '都试遍'],
      [I.SEARCH_EN4, 'test enough subgroups'], [I.SEARCH_EN4, 'tried every grouping'],
      [I.SEARCH_EN4, 'changed the grouping and reran'], [I.SEARCH_EN4, 'across hundreds of runs'],
      [I.WINNER_ZH4, '总能'], [I.WINNER_ZH4, '留下显著的'], [I.WINNER_ZH4, '显著的留下'],
      [I.WINNER_ZH5, '这次显著'], [I.WINNER_ZH5, '总算显著'], [I.WINNER_ZH5, '于是可以下结论'],
      [I.WINNER_EN4, 'bound to'], [I.WINNER_EN4, 'kept the significant ones'],
      [I.WINNER_EN4, 'came out significant'], [I.WINNER_EN4, 'which proves'],
    ];
    for (const [list, s] of checks) {
      const ok = list.some(p => { try { return new RegExp(p.source, p.flags).test(s); } catch (e) { return false; } });
      if (!ok) throw new Error('裸形未命中: ' + s);
    }
  });

  test('短文本安全（<6 字符不崩）', () => {
    for (const s of ['', 'a', '显著', 'x', '够多']) {
      const r = mod.detectPHacking(s);
      if (r.hit) throw new Error('短文本误命中: ' + JSON.stringify(s));
    }
  });
};
