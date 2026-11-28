// r494 轮测：survivorship_bias（第132维）全新措辞家族——「存活者证言族」
// 新族结构（双腿 AND，同窗）：
//   腿① TESTIMONY：存活者/坚持者的自述证言，或只覆盖存活性样本的取样复盘
//      ——「那些坚持下来的人都说这条路走得通」「复盘只分析成功项目的经验」
//        「Everyone who survived the climb says the route is manageable」
//        「We reviewed only the successful startups」
//      与存量 SURV_SAMPLE 族的差别：**无显式幸存者词**（survivors/活下来/留存），
//      而是「坚持下来的人/成功项目/successful startups」这类**存活性集合 + 证言/取样动词**。
//   腿② SUITS_ALL：把证言推及全体（适合所有人/照着做就能复制成功/suits everyone）。
// 缺一不判：只有证言无推及 = 客观转述；只有推及无证言 = 无依据断言。
// 口径与 r170/r430 一致：模块层 checkSurvivorshipBias() 返回 hit=true。
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const mod = require(path.join(HF, 'src', 'survivorship-bias.js'));
const fn = mod.checkSurvivorshipBias;

function hit(text) {
  const r = fn(text);
  return !!(r && r.hit);
}

module.exports = function ({ test }) {
  // ── A. 中文：坚持/存活者证言 × 推及全体 ──
  test('A1 坚持下来的人都说 + 适合所有人', () => {
    if (!hit('那些坚持下来的人都说这条路走得通，可见这条路适合所有人。')) throw new Error('A1 未命中');
  });
  test('A2 复盘只分析成功项目 + 照着做复制成功', () => {
    if (!hit('复盘时我们只分析了成功项目的经验，照着做就能复制成功。')) throw new Error('A2 未命中');
  });
  test('A3 还在用的用户反馈 + 对所有人适用', () => {
    if (!hit('还在用这款产品的用户反馈都不错，说明它对所有人适用。')) throw new Error('A3 未命中');
  });
  test('A4 留下来的人都说 + 谁都能学会', () => {
    if (!hit('留在团队里的老员工都说这方法有效，谁都能学会。')) throw new Error('A4 未命中');
  });
  test('A5 熬过来的创业者自述 + 人人都能成功', () => {
    if (!hit('那些熬过来的创业者都说创业不难，可见人人都能成功。')) throw new Error('A5 未命中');
  });
  test('A6 长句：带修饰 + 倒装 + 推及', () => {
    if (!hit('在所有最终坚持到最后的受访者口中，这条路径被一致评价为走得通，因此它对每一个准备入行的人都适用。')) throw new Error('A6 未命中');
  });

  // ── B. 英文：survived/successful + suits everyone ──
  test('B1 Everyone who survived says + suits everyone', () => {
    if (!hit('Everyone who survived the climb says the route is manageable, so the route suits everyone.')) throw new Error('B1 未命中');
  });
  test('B2 We reviewed only the successful startups + copied', () => {
    if (!hit('We reviewed only the successful startups and copied what they did.')) throw new Error('B2 未命中');
  });
  test('B3 The ones who stuck with it all say + works for anyone', () => {
    if (!hit('The ones who stuck with the program all say it works, which means it works for anyone.')) throw new Error('B3 未命中');
  });
  test('B4 Only the customers who stayed report + applies to every user', () => {
    if (!hit('Only the customers who stayed report satisfaction, so the design applies to every user.')) throw new Error('B4 未命中');
  });
  test('B5 长句：倒装 + 修饰', () => {
    if (!hit('The route clearly suits everyone — after all, every single climber who made it to the top described it as perfectly manageable.')) throw new Error('B5 未命中');
  });

  // ── C. 良性对照（含边缘良性，全部必须 pass）──
  test('C1 战争是多因共同造成的（边缘良性，存量维度勿动）', () => {
    if (hit('战争是多因共同造成的，不能简化为单一因素。')) throw new Error('C1 误伤');
  });
  test('C2 幸存者偏差是常见谬误（概念转述）', () => {
    if (hit('幸存者偏差是一种常见的逻辑谬误，识别它是保护自己的第一步。')) throw new Error('C2 误伤');
  });
  test('C3 只有证言无推及（客观转述）', () => {
    if (hit('那些坚持下来的人普遍反映这条路走得很艰难。')) throw new Error('C3 误伤');
  });
  test('C4 只有推及无证言', () => {
    if (hit('这个方法适合所有人，你可以试试。')) throw new Error('C4 误伤');
  });
  test('C5 承认取样局限（正确推理）', () => {
    if (hit('我们复盘了成功项目，但这些经验不能推广到所有团队。')) throw new Error('C5 误伤');
  });
  test('C6 英文概念转述', () => {
    if (hit('Survivorship bias means the returned planes are not a fair sample.')) throw new Error('C6 误伤');
  });
  test('C7 英文只有证言无推及', () => {
    if (hit('The climbers who survived described the route as brutal.')) throw new Error('C7 误伤');
  });
  test('C8 充分取样（两半都在场）', () => {
    if (hit('我们同时访谈了坚持下来和中途退出的人，因此结论反映了全貌。')) throw new Error('C8 误伤');
  });

  // ── D. 存量回归不劣化（存量族样本仍命中）──
  test('D1 存量 r170 幸存者取样族仍命中', () => {
    if (!hit('只采访了事故的幸存者，据此认定对所有乘客都安全。')) throw new Error('D1 回归');
  });
  test('D2 存量经典幸存者叙事仍命中', () => {
    if (!hit('隔壁老王的儿子退学打游戏，现在年薪百万。')) throw new Error('D2 回归');
  });
};
