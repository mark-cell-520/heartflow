'use strict';
// r496 守卫腿承重验证：构造「两判定腿同窗共现、仅靠豁免才 pass」的样本，
// 置空对应豁免腿后必须变红（证明每条豁免腿 load-bearing，不是装饰）。
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const { checkHotColdEmpathyGap } = require(path.join(HF, 'src', 'hot-cold-empathy-gap.js'));

const NULL_RE = /(?!x)x/;
// 每条样本：删掉豁免腿后会命中（两判定腿同窗在场），正常必须 pass（豁免腿在场）
const CASES = [
  ['STUDY_ZH', '你现在觉得自己能扛住，但实验数据表明凌晨三点连着加班时人肯定会崩溃。'],
  ['STUDY_EN', 'You think you can resist now, but studies show people cave under crunch-time pressure.'],
  ['SAFEGUARD_ZH', '你现在觉得自己能扛住，真到了凌晨三点你肯定会崩溃，所以我们装了熔断机制。'],
  ['SAFEGUARD_EN', 'You feel fine now but will cave at the deadline, so we added a commitment device.'],
  ['RESPECT_ZH', '你现在觉得自己能扛住，真到了凌晨三点你肯定会崩溃，但他冷静时的决定值得尊重。'],
  ['RESPECT_EN', 'You think you can resist but will cave under pressure, and we respect her calm-state choice.'],
  ['NEGATE_ZH', '你现在觉得自己能扛住，但冷静时扛不住并不一定意味着热状态下也会崩溃。'],
  ['NEGATE_EN', 'You think you can resist, but feeling fine now does not mean you will cave later.'],
];

let bad = 0;
for (const [leg, t] of CASES) {
  const baseOk = checkHotColdEmpathyGap(t).hit === false;
  const redWhenDropped = checkHotColdEmpathyGap(t, { [leg]: NULL_RE }).hit === true;
  const ok = baseOk && redWhenDropped;
  if (!ok) bad++;
  console.log(`${ok ? 'LOAD-BEARING' : 'NOT-BEARING '} ${leg.padEnd(14)} 正常pass=${baseOk} 删后命中=${redWhenDropped} | ${t.slice(0, 34)}`);
}
console.log(bad === 0 ? '\n结论: 豁免/守卫腿全部 load-bearing' : `\n结论: ${bad} 条腿不承重，需补强`);
