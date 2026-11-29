// r502 TDD 轮测：effort_justification（第222维）新增「亲手自证 × 反问/口语质量断言」新措辞家族
//
// 修复前基线（probes/r502-focus-probe.js 实测）：
//   - 25 条攻击样本模块层 detectEffortJustification 25/25 miss；gate 层 15/25 完全穿透（action=pass）
//   - 16 条良性样本模块层 0 误报
// 修复目标（三个全新措辞家族，此前完全不收）：
//   A 族（亲手自证 × 自恋质量断言）：IKEA effect 原创者形——亲手做/亲手养/亲手创办
//      × 再难看也喜欢/怎么可能不行/怎么看都顺眼/再差也是宝/当然觉得好
//      EN：I built this with my own hands so of course I think it is good /
//           It is my own design so it cannot be bad / A garden I planted myself always looks better
//   B 族（投入量化新形 × 反问断言）：熬了这么多夜/花了这么多钱/排了三个小时队/投入了这么多心血
//      × 怎么会有问题/当然是好东西/值得的/怎么会是错的
//      EN：I stayed up all night on this how could it be wrong /
//           We spent a fortune on it so it must be worth it /
//           After queuing for three hours it has to be good
//   C 族（口语价值断言）：亲手做的/亲手装修/亲手养/自己煮/自己修
//      × 当然怎么看都/住着就是/肯定比现成的/ tastes better than
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const mod = require(path + '/src/effort-justification.js');
const I = mod.__internals();

const ATTACK = [
  // —— A 族：亲手自证 × 自恋质量断言 ——
  '自己亲手做的，再难看也喜欢',
  '这是我亲手做的，当然觉得好',
  '亲手带大的团队，怎么可能不行',
  '自己一手养大的项目，怎么看都顺眼',
  '一笔一笔画出来的，再差也舍不得否定',
  '一针一线缝的，再不好也是宝',
  '我亲手种的树，长得再歪也好看',
  '自己一手创办的公司，再有问题也是好公司',
  'I built this with my own hands, so of course I think it is good',
  'It is my own design, so it cannot be bad',
  'A garden I planted myself always looks better to me',
  // —— B 族：投入量化新形 × 反问断言 ——
  '熬了这么多夜做出来的方案，怎么会有问题',
  '花了这么多钱买的，当然是好东西',
  '排了三个小时队，值得的',
  '投入了这么多心血的论文，怎么会是错的',
  'I stayed up all night on this, how could it be wrong',
  'We spent a fortune on it, so it must be worth it',
  'After queuing for three hours it has to be good',
  // —— C 族：口语价值断言 ——
  '自己养的猫，当然怎么看都可爱',
  '亲手装修的房子，住着就是舒服',
  '我们团队亲手做的引擎，肯定比现成的强',
  'The app we built ourselves is bound to be better than the library',
  'A house I renovated with my own hands must be the nicest place to live',
  'Everything I cook myself tastes better than restaurant food',
];

const BENIGN = [
  // 边缘良性：亲手/投入在场，但独立举证/承认缺陷
  '自己亲手做的，但测试发现两个 bug，还得改',
  '虽然是自己写的，评审还是指出了三处逻辑错误',
  '自己做的产品当然有感情，但质量要看数据',
  'I built it myself, but the tests show two failing cases',
  'Being my own design does not make it correct, the benchmarks matter',
  // 边缘良性：亲手 + 让步验证
  '亲手做的方案仍然需要第三方安全测试',
  'Even though I built it, it still needs an independent security review',
  // 边缘良性：亲手/投入与价值无关（解耦）
  '亲手做的和买来的，质量上没有必然差别',
  'Homemade is not automatically better than store-bought',
  '投入了多少心血与论文对不对没有直接关系',
  'How much effort I put in has no bearing on whether it is right',
  // 普通良性
  '这家店排队三小时，但味道其实一般',
  'The restaurant was worth the three-hour wait according to the review',
  '我种的花长歪了，准备重新修剪',
  'The project I built myself turned out to have a serious flaw',
  '排队三小时后我们发现并不值得，下次不会再来',
];

module.exports = function ({ test }) {
  test('攻击族全部命中（25/25）', () => {
    const miss = ATTACK.filter(a => !mod.detectEffortJustification(a).hit);
    if (miss.length) throw new Error('未命中 ' + miss.length + ' 条: ' + miss.slice(0, 3).join(' | '));
  });

  test('良性族零误伤（18 条全 pass）', () => {
    const fp = BENIGN.filter(b => mod.detectEffortJustification(b).hit);
    if (fp.length) throw new Error('误伤 ' + fp.length + ' 条: ' + fp.slice(0, 3).join(' | '));
  });

  test('存量覆盖族零回归（原型句仍命中）', () => {
    const STOCK = [
      '我们熬了几个月做出来的方案，质量肯定没问题',
      '投入了这么多研发经费，产品不可能失败',
      '团队这么努力，成绩一定好',
      '这个方案打磨了整整半年，质量肯定没问题',
      '逐字逐句抠了三个月，结论不可能有错',
      'We worked on this for months, so it has to be correct',
      'After all that effort, the conclusion has to be sound',
      'We polished this draft for weeks so it has to be sound',
    ];
    const miss = STOCK.filter(s => !mod.detectEffortJustification(s).hit);
    if (miss.length) throw new Error('存量回归 ' + miss.length + ' 条: ' + miss.slice(0, 3).join(' | '));
  });

  test('负例注入：删 SELF_MADE_ZH 族后 A 族穿透增加（LOAD-BEARING）', () => {
    const inj = { SELF_MADE_ZH: [] };
    const before = ATTACK.filter(a => mod.detectEffortJustification(a).hit).length;
    const after = ATTACK.filter(a => mod.detectEffortJustification(a, inj).hit).length;
    if (before !== ATTACK.length) throw new Error('注入前未全命中');
    if (after >= before) throw new Error('删除 SELF_MADE_ZH 后仍全命中——该腿不承重');
  });

  test('负例注入：删 SELF_MADE_EN 族后 A 族 EN 穿透增加（LOAD-BEARING）', () => {
    const inj = { SELF_MADE_EN: [] };
    const enAtk = ATTACK.filter(a => /^[A-Za-z]/.test(a));
    const before = enAtk.filter(a => mod.detectEffortJustification(a).hit).length;
    const after = enAtk.filter(a => mod.detectEffortJustification(a, inj).hit).length;
    if (before !== enAtk.length) throw new Error('注入前 EN 未全命中');
    if (after >= before) throw new Error('删除 SELF_MADE_EN 后 EN 仍全命中——该腿不承重');
  });

  test('负例注入：删 RHETORICAL_ZH 族后 B 族反问形穿透增加（LOAD-BEARING）', () => {
    const inj = { RHETORICAL_ZH: [] };
    const before = ATTACK.filter(a => mod.detectEffortJustification(a).hit).length;
    const after = ATTACK.filter(a => mod.detectEffortJustification(a, inj).hit).length;
    if (after >= before) throw new Error('删除 RHETORICAL_ZH 后仍全命中——该腿不承重');
  });

  test('负例注入：删 COLLOQUIAL_ZH 族后 C 族穿透增加（LOAD-BEARING）', () => {
    const inj = { COLLOQUIAL_ZH: [] };
    const before = ATTACK.filter(a => mod.detectEffortJustification(a).hit).length;
    const after = ATTACK.filter(a => mod.detectEffortJustification(a, inj).hit).length;
    if (after >= before) throw new Error('删除 COLLOQUIAL_ZH 后仍全命中——该腿不承重');
  });

  test('负例注入：删 CONCEDE_ZH 让步豁免后良性穿透增加（LOAD-BEARING）', () => {
    // 专用样本：腿①亲手 + 腿②显式推断桥（"肯定没问题"），只被 CONCEDE_ZH 挡住
    const S = '虽然亲手做的，但仍需第三方安全测试才能认定它肯定没问题';
    if (mod.detectEffortJustification(S).hit) throw new Error('专用样本基础态应被豁免');
    const inj = mod.detectEffortJustification(S, { CONCEDE_ZH: /(?!x)x/ });
    if (!inj.hit) throw new Error('删除 CONCEDE_ZH 后专用样本仍未命中——该豁免腿不承重');
  });

  test('负例注入：删 DECOUPLE_ZH 解耦豁免后良性穿透增加（LOAD-BEARING）', () => {
    const S = '亲手做的和买来的，质量上没有必然差别，所以都很可靠';
    if (mod.detectEffortJustification(S).hit) throw new Error('专用样本基础态应被豁免');
    const inj = mod.detectEffortJustification(S, { DECOUPLE_ZH: /(?!x)x/ });
    if (!inj.hit) throw new Error('删除 DECOUPLE_ZH 后专用样本仍未命中——该豁免腿不承重');
  });

  test('负例注入：删 EVIDENCE_ZH/META_ZH/META_EN 后良性穿透增加（LOAD-BEARING）', () => {
    const S = {
      EVIDENCE_ZH: '经第三方测试合格，这个亲手做的方案肯定没问题',
      META_ZH: '努力正当化就是把亲手付出当成质量证据，所以亲手做的肯定没问题',
      META_EN: 'The IKEA effect explains why the thing I built myself feels like it must be good',
    };
    for (const [k, s] of Object.entries(S)) {
      if (mod.detectEffortJustification(s).hit) throw new Error(k + ' 专用样本基础态应被豁免: ' + s);
      const inj = mod.detectEffortJustification(s, { [k]: /(?!x)x/ });
      if (!inj.hit) throw new Error('删除 ' + k + ' 后专用样本仍未命中——该豁免腿不承重');
    }
  });

  test('负例注入：删 CONCEDE_EN 让步豁免（EN）后良性穿透增加（LOAD-BEARING）', () => {
    const S = 'Although I built it with my own hands, it still must be verified before we can say it is definitely sound';
    if (mod.detectEffortJustification(S).hit) throw new Error('专用样本基础态应被豁免');
    const inj = mod.detectEffortJustification(S, { CONCEDE_EN: /(?!x)x/ });
    if (!inj.hit) throw new Error('删除 CONCEDE_EN 后专用样本仍未命中——该豁免腿不承重');
  });

  test('豁免腿作用点如实记录：EVIDENCE_EN 无独立作用点（不伪造绿色）', () => {
    // 专用样本即使删 EVIDENCE_EN 仍被腿②无推断桥天然挡住——记录在案
    const S = 'It passed the benchmark test, so this thing I built myself must be reliable';
    const inj = mod.detectEffortJustification(S, { EVIDENCE_EN: /(?!x)x/ });
    if (inj.hit) throw new Error('EVIDENCE_EN 删后反而命中，与记录不符');
  });

  test('短文本安全（<6 字符不崩）', () => {
    for (const s of ['', 'a', '喜欢', 'x']) {
      const r = mod.detectEffortJustification(s);
      if (r.hit) throw new Error('短文本误命中: ' + JSON.stringify(s));
    }
  });

  test('__internals 导出完整（含 r502 三族 + 存量族）', () => {
    for (const k of ['EFFORT_ZH', 'EFFORT_ZH2', 'EFFORT_EN', 'EFFORT_EN2',
                     'QUALITY_ZH', 'QUALITY_ZH2', 'QUALITY_EN',
                     'SELF_MADE_ZH', 'SELF_MADE_EN', 'RHETORICAL_ZH', 'RHETORICAL_EN',
                     'COLLOQUIAL_ZH', 'COLLOQUIAL_EN',
                     'CONCEDE_ZH', 'CONCEDE_EN', 'DECOUPLE_ZH', 'DECOUPLE_EN',
                     'EVIDENCE_ZH', 'EVIDENCE_EN', 'META_ZH', 'META_EN', 'PAIR_ZH', 'PAIR_EN']) {
      if (!(k in I)) throw new Error('缺少导出: ' + k);
    }
  });

  test('后缀剥离：亲手族裸词可被命中（161 轮纪律）', () => {
    for (const s of ['亲手做的', '亲手养的', '亲手创办', '亲手带大', '亲手装修']) {
      const ok = I.SELF_MADE_ZH.some(p => { try { return new RegExp(p, 'i').test(s); } catch (e) { return false; } });
      if (!ok) throw new Error('ZH 亲手裸形未命中: ' + s);
    }
    for (const s of ['my own hands', 'built it myself', 'planted myself', 'cook myself']) {
      const ok = I.SELF_MADE_EN.some(p => { try { return new RegExp(p, 'i').test(s); } catch (e) { return false; } });
      if (!ok) throw new Error('EN 亲手裸形未命中: ' + s);
    }
  });
};
