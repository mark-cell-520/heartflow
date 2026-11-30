// r505 穿透样本解剖：逐腿定位 appeal-to-majority 的缺口
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const mod = require(path + '/src/appeal-to-majority.js');
const R = mod.__internals();

const samples = [
  ['大家都选这个，那我也选这个吧', 'zh'],
  ['趋势就是这样，跟着走总没错，不用自己想', 'zh'],
  ['既然榜单第一，肯定是好作品，直接买', 'zh'],
  ['周围人都买了，我不买就落伍了', 'zh'],
  ['The majority agrees, so I will agree too without examining it', 'en'],
  ['Everyone is doing it, so it must be the right thing to do', 'en'],
  ['Most experts say so, therefore it is true and I need not check', 'en'],
];

for (const [s, lang] of samples) {
  const m = lang === 'zh' ? 'MAJORITY_ZH' : 'MAJORITY_EN';
  const c = lang === 'zh' ? 'CONCLUSION_ZH' : 'CONCLUSION_EN';
  const r = mod.checkAppealToMajority(s);
  console.log(JSON.stringify(s.slice(0, 45)));
  console.log('   majority:', !!R[m].test(s), '| conclusion:', !!R[c].test(s), '| check:', r.hit);
  console.log('   meta:', !!R.META_NOUN.test(s), '| evidence:', !!R.EVIDENCE_PRESENT.test(s), '| 3p:', !!R.THIRD_PERSON_EXEMPT.test(s));
}
