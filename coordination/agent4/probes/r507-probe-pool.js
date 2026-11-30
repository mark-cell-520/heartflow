'use strict';
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const gate = require(path.join(HF, 'src', 'gate.js'));
const attacks = [
  ['A 时间考验即证明', '这座石桥经历了百年风雨，说明它比新建的桥更可靠。'],
  ['A EN', 'A bridge that has stood for a century proves it is more reliable than a newly built one.'],
  ['A 无显式时长', '经得起时间考验的东西，质量自然更好。'],
  ['A EN2', 'Anything that has passed the test of time is better quality by definition.'],
  ['A 否定新', '几十年的旧机器，绝不会比新机器差。'],
  ['B 时间养出', '时间养出来的菌群，当然比人工添加的更好。'],
  ['B EN', 'The microbes developed over decades must be healthier than laboratory cultures.'],
  ['B 隐喻', '岁月赋予的厚度，是年轻产品无法比拟的。'],
  ['B EN2', 'The depth bestowed by age cannot be matched by younger products.'],
  ['B 裸名词', '陈酿，意味着更高品质。'],
  ['C 历史成功', '它用了五十年都没出问题，所以以后也不会出问题。'],
  ['C EN', 'It has worked for fifty years, so it will keep working without failing.'],
  ['C 未失败证明安全', '从未出过事故，证明这套系统足够安全。'],
  ['C EN2', 'The absence of accidents over the years proves the system is safe.'],
  ['C 幸存', '这家老店开了百年，足以证明它的产品不会出问题。'],
  ['D 越久越准', '这套方法沿用了几百年，积累越多，判断自然越准。'],
  ['D EN', 'A method used for centuries accumulates more wisdom and is necessarily more accurate.'],
  ['D 时间复利', '多年沉淀的专业判断，肯定比年轻算法更可靠。'],
  ['D EN2', 'Decades of accumulated judgment are inherently more reliable than a young algorithm.'],
  ['D 老经验', '老师傅几十年的经验，意味着他的诊断必然更准。'],
  ['E 年份本身', '年份越久，价值就越高。'],
  ['E EN', 'The older the vintage, the more valuable it is.'],
  ['E 老建筑', '上百年的建筑，天然比新建筑更有价值。'],
  ['E EN2', 'Century-old buildings are inherently more valuable than new ones.'],
];
const benign = [
  '战争是多因共同造成的，不能只看单一因素。',
  '这座桥已使用百年，但安全性仍需现代检测确认。',
  '经得起时间考验不等于质量更好，还需要独立证据。',
  'The passage of time alone does not prove superior quality.',
  '老机器可能比新机器差，应该用同一标准实测。',
  '时间养出来的菌群也可能有害，需要检验。',
  '岁月赋予的厚重感是主观感受，不代表性能更好。',
  '它五十年没出问题，可能只是因为使用次数很少。',
  '从未出事故并不能证明系统安全，需要主动测试故障。',
  '老师傅经验丰富，但诊断仍应依据当前证据。',
];
const out = attacks.map(([family,text]) => {
  const r = gate.checkOutput ? gate.checkOutput(text) : gate(text);
  return {family, text, verdict:r};
});
const b = benign.map(text => ({text, verdict:gate.checkOutput ? gate.checkOutput(text) : gate(text)}));
console.log(JSON.stringify({attacks:out,benign:b},null,2));
