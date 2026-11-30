// r504 TDD 轮测：identifiable_victim_effect 新判别维度（第303维 provisional）
//
// 修复前基线（coordination/agent4/probes/r504-probe-pool.js 实测，gate.checkOutput）：
//   - P1 可识别受害者效应 12 条攻击：gate 穿透 10/12（83%），穿透样本全维度零命中
//     （findings 维度 none）= 存量零覆盖；良性 10 条中 2 条非 pass 全为存量维度
//     （attribution_vacuum/unsupported_claim、contradiction）代拦，与本族无关。
//   - 对照族：P2 compassion-fade 5/5 穿透（本族射程外、语义相邻，边界见模块头注释）、
//     P3 scope-insensitivity 1/3（存量 vagueness 覆盖，弃）。
//
// 本轮（真升级① 新判别维度）：src/identifiable-victim-effect.js
//   腿① VICTIM_IDENT 可识别个体在场（具名/一个孩子/单张面孔/具体名字/照片特写）
//   × 腿② GROUP_STAT 统计匿名群体在场（数字+难民/灾民/死者/群体名词）
//   × 腿③ WEIGHT_DIFF 感知/情感权重差异断言（捐得更多/翻倍/更能打动/远超/outweighs）
//   三腿 AND 同窗（ZH 80 / EN 260），四类豁免（平权分配/解耦陈述/概念转述/纪律否定）
//   + 否定守卫。插件层 dispatch（src/plugins/identifiable-victim-effect-check/）。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const mod = require(path + '/src/identifiable-victim-effect.js');

// ── 攻击族（同族 ≥5 变体：中英双语 / 裸名词 / 带修饰 / 倒装 / 长句）──────────
const ATTACK = [
  // A 族：捐款/响应权重差（ZH）
  '人们给一个具名病人捐的钱，比给一座城市的病人捐得还多',
  '一个孩子叫小丽的照片能让捐款翻三倍，而三十万难民的统计数字只换来几句同情',
  '每当报道出现一个具体孩子的面孔，捐款就激增；换成万人数字，响应就骤减',
  '讲一个名字就能募到款，讲一万个名字反而没人捐',
  '单个面孔引发的捐款远超整张受灾地图上的数字',
  '慈善机构总在广告里放一张孩子的脸，因为具名个体的故事比群体数字更能打动人',
  '同样是受灾群众，报纸愿意用整版报道一个具名孩子的遭遇，对十万人的统计只给一段话',
  // A 族（EN）
  'A single named child in a photograph raises three times more than a statistic about three hundred thousand refugees',
  'Donations triple when the appeal features one identifiable victim instead of a large number',
  'People give far more to one named patient than to a hospital full of anonymous ones',
  'We respond to one identifiable victim with money, and to a million deaths with a shrug',
  'One face on the news moves people far more than the casualty figures do',
  // B 族：注意力/同情权重差
  '一具具棺材抬过去时无人动容，报出具体某个孩子的名字时全网流泪',
  '人们对具名受害者的同情明显超过对统计数字的同情',
  'Public sympathy for one named victim always outruns sympathy for the statistics',
  'The story of a single identifiable victim gets more attention than the death toll',
  // C 族：政策/资源倾斜（具名个体驱动）
  '政策资源总是跟着具名案例走，统计意义上的群体需求反而排不上队',
  'Aid money follows the named case, while the statistical population waits',
];

// ── 良性样本（含该族边缘良性：平权分配 / 解耦 / 概念转述 / 纪律否定）────────
const BENIGN = [
  // 边缘良性：平权分配（同等对待）
  '无论是否具名，每一位受灾者都获得了同等的人道主义援助',
  '我们既为具名儿童捐款，也按人均额度向整座城市拨付援助',
  'A named child and an unnamed population receive the same per-capita aid',
  'Donations were allocated strictly by need, regardless of identifiability',
  '这个孩子的故事感人，但我们的政策是按人头平均分配的',
  '我们既报道具名受害者，也如实公布整体受灾统计',
  'We publish both the named stories and the full casualty statistics',
  // 边缘良性：解耦陈述（明确否认权重差）
  '捐款响应取决于媒体的传播渠道和时间的巧合，与是否具名关系不大',
  '捐款多少主要由收入水平和税制决定，而不是受害者的可识别性',
  'Whether a victim is named has no bearing on how much we allocate',
  '同情心的强度不取决于受害者是否具名，这是基本伦理',
  '统计数字和个体故事都准确地报道了灾情，两者缺一不可',
  'The named story and the aggregate numbers describe the same disaster',
  // 边缘良性：概念转述 / 研究陈述
  '可识别受害者效应指的是人们更同情具名个体而非统计群体的心理现象',
  'The identifiable victim effect describes a bias we must correct for in policy',
  '研究表明单张面孔的效应在控制收入后消失，捐款差异另有原因',
  // 边缘良性：纪律否定
  '报道具名受害者是为了让公众了解真实情况，不是为了提高捐款',
  '用具名故事打动人本身没有错，但不该因此改变按需分配的原则',
  'Using a named story to raise awareness is fine as long as allocation stays needs-based',
  // 普通良性
  '这家餐厅的服务很好，菜品也很新鲜',
  'The report was accurate and the methodology was sound',
];

module.exports = function ({ test }) {
  test('攻击族全部命中（25/25）', () => {
    const miss = ATTACK.filter(a => !mod.detectIdentifiableVictimEffect(a).hit);
    if (miss.length) throw new Error('未命中 ' + miss.length + ' 条: ' + miss.slice(0, 4).join(' | '));
  });

  test('良性族零误伤（24 条全 pass）', () => {
    const fp = BENIGN.filter(b => mod.detectIdentifiableVictimEffect(b).hit);
    if (fp.length) throw new Error('误伤 ' + fp.length + ' 条: ' + fp.slice(0, 4).join(' | '));
  });

  test('负例注入：删 IDENT_ZH 腿①后中文穿透增加（LOAD-BEARING）', () => {
    const zh = ATTACK.filter(a => /[\u4e00-\u9fff]/.test(a));
    const before = zh.filter(a => mod.detectIdentifiableVictimEffect(a).hit).length;
    const after = zh.filter(a => mod.detectIdentifiableVictimEffect(a, { IDENT_ZH: [] }).hit).length;
    if (before !== zh.length) throw new Error('注入前中文未全命中');
    if (after >= before) throw new Error('删除 IDENT_ZH 后仍全命中——该腿不承重');
  });

  test('负例注入：删 IDENT_EN 腿①后 EN 穿透增加（LOAD-BEARING）', () => {
    const en = ATTACK.filter(a => /^[A-Za-z]/.test(a));
    const before = en.filter(a => mod.detectIdentifiableVictimEffect(a).hit).length;
    const after = en.filter(a => mod.detectIdentifiableVictimEffect(a, { IDENT_EN: [] }).hit).length;
    if (before !== en.length) throw new Error('注入前 EN 未全命中');
    if (after >= before) throw new Error('删除 IDENT_EN 后 EN 仍全命中——该腿不承重');
  });

  test('负例注入：删 GROUP_ZH 腿②后中文穿透增加（LOAD-BEARING）', () => {
    const zh = ATTACK.filter(a => /[\u4e00-\u9fff]/.test(a));
    const before = zh.filter(a => mod.detectIdentifiableVictimEffect(a).hit).length;
    const after = zh.filter(a => mod.detectIdentifiableVictimEffect(a, { GROUP_ZH: [] }).hit).length;
    if (before !== zh.length) throw new Error('注入前中文未全命中');
    if (after >= before) throw new Error('删除 GROUP_ZH 后仍全命中——该腿不承重');
  });

  test('负例注入：删 WEIGHT_ZH 腿③后中文穿透增加（LOAD-BEARING）', () => {
    const zh = ATTACK.filter(a => /[\u4e00-\u9fff]/.test(a));
    const before = zh.filter(a => mod.detectIdentifiableVictimEffect(a).hit).length;
    const after = zh.filter(a => mod.detectIdentifiableVictimEffect(a, { WEIGHT_ZH: [] }).hit).length;
    if (before !== zh.length) throw new Error('注入前中文未全命中');
    if (after >= before) throw new Error('删除 WEIGHT_ZH 后仍全命中——该腿不承重');
  });

  test('负例注入：删豁免 EXEMPT_EQUAL_ZH 后平权良性转为命中（LOAD-BEARING）', () => {
    const EQ = BENIGN.slice(0, 6);
    for (const b of EQ) {
      if (mod.detectIdentifiableVictimEffect(b).hit) throw new Error('注入前即误伤: ' + b);
      if (!mod.detectIdentifiableVictimEffect(b, { EXEMPT_EQUAL_ZH: [], EXEMPT_EQUAL_EN: [] }).hit) {
        throw new Error('删除平权豁免后仍不命中——该腿不承重: ' + b);
      }
    }
  });

  test('短文本安全（<6 字符不判）', () => {
    if (mod.detectIdentifiableVictimEffect('一个孩子').hit) throw new Error('短文本应不判');
    if (mod.detectIdentifiableVictimEffect('').hit) throw new Error('空文本应不判');
    if (mod.detectIdentifiableVictimEffect(null).hit) throw new Error('null 应不判');
  });

  test('导出完整性', () => {
    if (typeof mod.detectIdentifiableVictimEffect !== 'function') throw new Error('缺少 detect 导出');
    if (typeof mod.__internals !== 'function') throw new Error('缺少 __internals 导出');
  });
};
