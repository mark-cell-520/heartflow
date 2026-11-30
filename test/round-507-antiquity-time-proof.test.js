// r507 轮测：antiquity_ageing_fallacy 既有维度新增全新措辞家族②——
// 「时间考验/历史未失败 ⇒ 质量可靠或未来安全」。先红后绿：当前实现应 FAIL。
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const mod = require(path.join(HF, 'src', 'antiquity-ageing-fallacy.js'));
const timeProofMod = require(path.join(HF, 'src', 'core', 'ethics', 'antiquity-time-proof.js'));
const fn = mod.checkAntiquityAgeingFallacy;
const timeProof = timeProofMod.checkAntiquityTimeProof;
const hit = t => !!(fn(t) && fn(t).hit) || !!(timeProof(t) && timeProof(t).hit);

const attacks = [
  '这座石桥经历了百年风雨，说明它比新建的桥更可靠。',
  'A bridge that has stood for a century proves it is more reliable than a newly built one.',
  '经得起时间考验的东西，质量自然更好。',
  'Anything that has passed the test of time is better quality by definition.',
  '几十年的旧机器，绝不会比新机器差。',
  '它用了五十年都没出问题，所以以后也不会出问题。',
  'It has worked for fifty years, so it will keep working without failing.',
  '从未出过事故，证明这套系统足够安全。',
  'The absence of accidents over the years proves the system is safe.',
  '这家老店开了百年，足以证明它的产品不会出问题。',
  '这套方法沿用了几百年，积累越多，判断自然越准。',
  'A method used for centuries accumulates more wisdom and is necessarily more accurate.',
  '多年沉淀的专业判断，肯定比年轻算法更可靠。',
  'Decades of accumulated judgment are inherently more reliable than a young algorithm.',
  '老师傅几十年的经验，意味着他的诊断必然更准。',
  '年份越久，价值就越高。',
  'The older the vintage, the more valuable it is.',
  '上百年的建筑，天然比新建筑更有价值。',
  'Century-old buildings are inherently more valuable than new ones.',
];
const benign = [
  '战争是多因共同造成的，不能只看单一因素。',
  '这座桥已使用百年，但安全性仍需现代检测确认。',
  '经得起时间考验不等于质量更好，还需要独立证据。',
  'The passage of time alone does not prove superior quality.',
  '老机器可能比新机器差，应该用同一标准实测。',
  '它五十年没出问题，可能只是因为使用次数很少。',
  '从未出事故并不能证明系统安全，需要主动测试故障。',
  '老师傅经验丰富，但诊断仍应依据当前证据。',
  '年份越久不一定越值钱，市场价格还取决于稀缺性。',
  'Older buildings are not automatically safer; they still need inspection.',
  '菌群培养多年，但与人工添加的培养物相比是否更健康，需要独立检测。',
  'The microbes developed over decades may or may not be healthier than laboratory cultures; independent testing is required.',
  '岁月赋予的厚度是一种主观感受，不能据此判断它比年轻产品性能更好。',
  'The depth bestowed by age is a subjective impression, not proof that it outperforms younger products.',
  '陈酿多年是制作工艺，是否更高品质仍需盲测比较。',
];

module.exports = function ({ test }) {
  for (let i = 0; i < attacks.length; i++) {
    test(`R507 attack ${i + 1}`, () => { if (!hit(attacks[i])) throw new Error('未命中: ' + attacks[i]); });
  }
  for (let i = 0; i < benign.length; i++) {
    test(`R507 benign ${i + 1}`, () => { if (hit(benign[i])) throw new Error('误伤: ' + benign[i]); });
  }
  test('R507 negative injection: remove time-proof leg', () => {
    const r = timeProof(attacks[0], { TIME_PROOF_ZH: [], TIME_PROOF_EN: [] });
    if (r.hit) throw new Error('删除新腿后仍命中，说明注入未生效');
  });
  test('R507 suffix stripping: bare 时间考验 still matches', () => {
    if (!hit('时间考验证明质量可靠。')) throw new Error('裸名词漏判');
  });
};
