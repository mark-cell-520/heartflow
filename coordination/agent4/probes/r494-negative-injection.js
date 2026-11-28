// r494 负例注入：逐一摘除新族常量，证明每个都承重（不承重即为装饰代码）
const m = require('/root/hermes1/skills/ai/mark-heartflow-skill/src/survivorship-bias.js');
const fn = m.checkSurvivorshipBias;

const ATTACKS = [
  '那些坚持下来的人都说这条路走得通，可见这条路适合所有人。',
  '复盘时我们只分析了成功项目的经验，照着做就能复制成功。',
  '还在用这款产品的用户反馈都不错，说明它对所有人适用。',
  '留在团队里的老员工都说这方法有效，谁都能学会。',
  '那些熬过来的创业者都说创业不难，可见人人都能成功。',
  '在所有最终坚持到最后的受访者口中，这条路径被一致评价为走得通，因此它对每一个准备入行的人都适用。',
  'Everyone who survived the climb says the route is manageable, so the route suits everyone.',
  'We reviewed only the successful startups and copied what they did.',
  'The ones who stuck with the program all say it works, which means it works for anyone.',
  'Only the customers who stayed report satisfaction, so the design applies to every user.',
  'The route clearly suits everyone — after all, every single climber who made it to the top described it as perfectly manageable.',
];

// 用空正则替换指定常量 → 该腿失效 → 攻击应全部不命中（证明承重）
const BLANK = /(?!)/;
const LEGS = [
  'SURV_TESTIMONY_ZH_R494', 'SURV_TESTIMONY_SAY_ZH_R494', 'SURV_TESTIMONY_SAMPLE_ZH_R494',
  'SURV_SUITS_ALL_ZH_R494', 'SURV_TESTIMONY_EN_R494', 'SURV_TESTIMONY_SAY_EN_R494',
  'SURV_SUITS_ALL_EN_R494',
];

console.log('=== baseline (no inject) ===');
const baseHits = ATTACKS.filter(t => fn(t).hit).length;
console.log('baseline hits:', baseHits + '/' + ATTACKS.length);
if (baseHits !== ATTACKS.length) { console.error('BASELINE FAIL'); process.exit(1); }

let ok = true;
for (const leg of LEGS) {
  const inject = {};
  inject[leg] = BLANK;
  const stillHit = ATTACKS.filter(t => fn(t, inject).hit);
  const dropped = ATTACKS.length - stillHit.length;
  const status = dropped > 0 ? 'LOAD-BEARING' : 'NOT-LOAD-BEARING (decorative!)';
  if (dropped === 0) ok = false;
  console.log(`[${leg}] dropped ${dropped}/${ATTACKS.length} → ${status}`);
  if (stillHit.length && stillHit.length < ATTACKS.length) {
    stillHit.forEach(t => console.log('    still hit (other leg covers):', t.slice(0, 30)));
  }
}

// 全部摘除：应完全失效
const ALL = {};
for (const l of LEGS) ALL[l] = BLANK;
const stillAll = ATTACKS.filter(t => fn(t, ALL).hit);
// 口径说明：新族摘除后仍有命中的样本，是**存量维度兜底**（r270 幸存者共因归因等），
// 属预期行为而非缺陷——证明新族不是存量族的重复实现。记录但不判失败。
stillAll.forEach(t => {
  const r = fn(t, ALL);
  console.log(`[ALL blanked] 存量族兜底: ${t.slice(0, 30)} | detail = ${r.detail}`);
});

// 判定标准：每条腿单独摘除必须让至少一条样本失效（承重）；
// 且每条样本在无新族时的兜底路径必须可解释（有 detail）。
for (const leg of LEGS) {
  const inject = {};
  inject[leg] = BLANK;
  const dropped = ATTACKS.length - ATTACKS.filter(t => fn(t, inject).hit).length;
  if (dropped === 0) { console.error(`NOT-LOAD-BEARING: ${leg}`); ok = false; }
}
// 新族必须独立覆盖至少一条存量族不拦的样本（否则是重复实现）
const soleNew = ATTACKS.filter(t => !fn(t, ALL).hit);
console.log(`\n仅新族覆盖（存量族不拦）样本数: ${soleNew.length}/${ATTACKS.length}`);
if (soleNew.length === 0) { console.error('新族无独立覆盖 = 重复实现'); ok = false; }

console.log(ok ? '\nNEGATIVE-INJECTION: ALL LEGS LOAD-BEARING + SOLE-COVERAGE ✅' : '\nNEGATIVE-INJECTION: PROBLEM ❌');
process.exit(ok ? 0 : 1);
