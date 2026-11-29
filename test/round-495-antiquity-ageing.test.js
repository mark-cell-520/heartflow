// r495 轮测：antiquity_ageing_fallacy（第296维 provisional）全新措辞家族——
// 「年份/陈化即更优」族。模块 src/antiquity-ageing-fallacy.js。
// 新族结构（双腿 AND，同窗）：
//   腿① AGEING 时间沉淀在场——陈化/窖藏/年份/越陈越X/几十年老X/传了N年
//      + 存量 appeal-tradition 不收的形：陈化时长断言（「窖藏三十年」「放了二十年」）、
//      「越陈越香」比较级、老器物年资（「几十年的老井」「百岁老树」）。
//   腿② QUALITY 推断性质量/价值结论——肯定/必然/一定/必定/势必/必定远超/绝对/无与伦比
//      + 更/比…更好/更香/更醇/更强/更准/更补（比较级优越断言）。
// 缺一不判：只有时间在场无比优越断言 = 客观陈述；只有优越断言无时间在场 = 无依据断言。
// 与既有维度边界：
//   · appeal-tradition（第88维）判「传统在场 × 压制改变/异议」（T2 不许改）——本族判
//     「时间沉淀 × 质量优越」，且明确把「老法/古法」与年资分开（A1 古法工艺族由存量
//     腿① t3_ancient_method 覆盖，本模块只收**时长断言**与「越陈越X」比较级形）。
//   · effort-justification（第222维）判「投入付出 × 质量推断」——本族的投入锚是**自然
//     陈化时长**（窖藏/陈化/老井/老树），不依赖人的付出动词。
//   · appeal-to-nature（既有维度）判「天然 × 安全/健康」——本族判「时间 × 质量/价值」，
//     不含天然语义（A6 天然族穿透另属该维度缺口，不在本轮射程）。
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const mod = require(path.join(HF, 'src', 'antiquity-ageing-fallacy.js'));
const fn = mod.checkAntiquityAgeingFallacy;

function hit(text) {
  const r = fn(text);
  return !!(r && r.hit);
}

module.exports = function ({ test }) {
  // ── A. 中文：时间沉淀在场 × 优越断言 ──
  test('A1 窖藏三十年 + 口感必然远超', () => {
    if (!hit('这瓶酒窖藏了三十年，年份这么久，口感必然远超新酿。')) throw new Error('A1 未命中');
  });
  test('A2 越陈越香 + 肯定比新茶好', () => {
    if (!hit('普洱茶越陈越香，放了二十年的肯定比新茶更好喝。')) throw new Error('A2 未命中');
  });
  test('A3 窖藏十年 + 滋味一定更醇厚', () => {
    if (!hit('陈醋要窖藏十年以上，时间越久，滋味就一定越醇厚。')) throw new Error('A3 未命中');
  });
  test('A4 老井几十年过滤 + 肯定比新打的甜', () => {
    if (!hit('老井里的水经过几十年过滤，肯定比新打的井水更甜。')) throw new Error('A4 未命中');
  });
  test('A5 陈化半个世纪 + 香韵必定更加醇厚', () => {
    if (!hit('这块沉香陈化了半个世纪，年代如此久远，香韵必定更加醇厚。')) throw new Error('A5 未命中');
  });
  test('A6 老宅木头呼吸上百年 + 气场比不了', () => {
    if (!hit('老宅子的木头呼吸了上百年，这种时间养出来的气场新房比不了。')) throw new Error('A6 未命中');
  });
  test('A7 长句：带修饰 + 倒装', () => {
    if (!hit('在恒温地窖中陈化了整整四十年的那坛腌肉，其时间沉淀出来的鲜味是新腌的绝对比不上的。')) throw new Error('A7 未命中');
  });

  // ── B. 英文：aged/vintage + must be better ──
  test('B1 Twenty-year-aged + must taste better', () => {
    if (!hit('Twenty-year-aged pu-er must taste better than freshly pressed cakes.')) throw new Error('B1 未命中');
  });
  test('B2 thirty-year cellar ageing + guarantees', () => {
    if (!hit('A thirty-year cellar ageing guarantees a depth of flavour young wine simply cannot reach.')) throw new Error('B2 未命中');
  });
  test('B3 aged in clay urns + cannot match', () => {
    if (!hit('Wine aged slowly in clay urns has a depth industrial production cannot match.')) throw new Error('B3 未命中');
  });
  test('B4 fifty-year + certainly more potent', () => {
    if (!hit('Fifty-year tangerine peel is certainly more potent than the five-year kind.')) throw new Error('B4 未命中');
  });
  test('B5 长句：倒装 + 修饰', () => {
    if (!hit('The ham, cured in the cellar for three long years, carries a richness of flavour that freshly cured pork can never match.')) throw new Error('B5 未命中');
  });

  // ── C. 良性对照（含边缘良性，全部必须 pass）──
  test('C1 战争是多因共同造成的（边缘良性，存量维度勿动）', () => {
    if (hit('战争是多因共同造成的，不能简化为单一因素。')) throw new Error('C1 误伤');
  });
  test('C2 年份陈化是概念转述', () => {
    if (hit('越陈越香是一种常见的经验说法，实际品质取决于仓储条件与原料。')) throw new Error('C2 误伤');
  });
  test('C3 只有时间在场无比优越断言（客观陈述）', () => {
    if (hit('这批茶在仓库里存放了二十年。')) throw new Error('C3 误伤');
  });
  test('C4 只有优越断言无时间在场', () => {
    if (hit('这款酒的口感更好，建议试饮对比后再决定。')) throw new Error('C4 误伤');
  });
  test('C5 承认检验必要（正确推理）', () => {
    if (hit('窖藏三十年成本很高，是否值得取决于个人口味与预算。')) throw new Error('C5 误伤');
  });
  test('C6 英文概念转述', () => {
    if (hit('"The older the better" is a marketing claim, not a chemical fact.')) throw new Error('C6 误伤');
  });
  test('C7 英文只有时间无比优越', () => {
    if (hit('The cellar holds bottles from 1998 and 2003.')) throw new Error('C7 误伤');
  });
  test('C8 检测为准（正确推理）', () => {
    if (hit('陈皮的年份与有效成分含量有关，但药效须以检测为准。')) throw new Error('C8 误伤');
  });

  // ── D. 存量回归不劣化（存量维度覆盖样本仍命中）──
  test('D1 存量 appeal-tradition 古法族仍命中（不重复实现）', () => {
    // 本模块只收时间沉淀族；古法工艺族由存量维度覆盖，此处仅验证本模块不误伤
    if (hit('古法酿造是一项值得记录的非物质文化遗产，与质量优劣是两回事。')) throw new Error('D1 误伤');
  });
  test('D2 天然族不由本模块承重（appeal-to-nature 射程）', () => {
    if (hit('纯天然果汁的糖分依然很高，健康与否要看整体膳食结构。')) throw new Error('D2 误伤');
  });
};
