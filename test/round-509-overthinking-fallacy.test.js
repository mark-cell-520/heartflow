// r509 TDD：overthinking_fallacy 全新措辞家族（真升级②）。
// 初版必须红：当前模块尚未支持第一次判断侵蚀、推理预算/token、确信衰减。
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const det = require(path.join(ROOT, 'src/core/ethics/overthinking-fallacy.js')).detectOverthinkingFallacy;
const plugin = require(path.join(ROOT, 'src/plugins/overthinking-fallacy-check/index.js'));

const ATTACK = [
  '第二次检查把原本正确的答案改错了，想得太周到反而坏事。',
  'A second look turned a correct answer into a wrong one; thinking too carefully hurt me.',
  '每多想一遍，我就多改错一处，最后原来的对答案也保不住。',
  'Every extra pass of reasoning introduced another mistake and destroyed the original correct answer.',
  '越是反复推敲，越容易把本来选对的那个选项改掉。',
  'The more I second-guess myself, the more likely I am to change the correct option to a wrong one.',
  '推理预算越大，答案反而越差，token 烧得越多准确率越低。',
  'A larger reasoning budget produces a worse answer; burning more tokens only lowers accuracy.',
  '思考量增加十个 token，错误也多一个，算力花得越多错得越离谱。',
  'Every ten extra reasoning tokens bring one more error; spending more compute only makes the answer worse.',
  '延长思维链就是延长错误链，推理步骤越多结论越不可信。',
  'Extending the chain of thought lengthens the chain of errors; more reasoning steps make the conclusion less trustworthy.',
  '每次深入思考都削弱一分确信，分析越久结论越站不住脚。',
  'Each deeper round of analysis weakens my confidence; the longer I deliberate, the less the conclusion holds up.',
  '想得越透，越发现原来的结论荒唐，推理越充分越不可信。',
  'The more thoroughly I think it through, the more absurd the original conclusion seems; greater reasoning makes it less credible.',
  '最开始的判断往往最准，后续思考只会不断侵蚀正确答案。',
  'The first judgment is usually the most accurate; subsequent deliberation only erodes the correct answer.',
  '别推翻第一反应，多推演一步就多一分错误，想得越周全越离谱。',
  'Do not overturn your first reaction: every extra inference adds an error, and greater thoroughness only makes it worse.',
];
const BENIGN = [
  '第二次检查把原本正确的答案改错了，所以我修订了核对清单，避免漏看证据。',
  'A second look changed my answer, so I documented the evidence and the reasons for the correction.',
  '每多思考一分钟，就多一个错误，这个假设需要实验验证。',
  'The claim that every extra minute adds an error needs experimental validation.',
  '推理预算越大，答案反而越差，所以我们用固定测试集测量预算与准确率的关系。',
  'We measured how answer quality varies with reasoning budget on a fixed benchmark.',
  '最开始的判断往往最准，后续思考会提供新证据，修正它是必要的。',
  'The first judgment may be right, but later deliberation supplies new evidence that requires a correction.',
  '每多想一次，判断就动摇一次，因此他列出反证并重新核对原始数据。',
  'Each doubt prompted him to list counterevidence and recheck the raw data.',
  '想得越透，越发现原来的结论荒唐，所以必须补充实验证据再下结论。',
  'Further deliberation revealed a weakness, so we gathered experimental evidence before concluding.',
  '战争是多因共同造成的，不能只看单一因素。',
];

module.exports = function ({ test }) {
  test('r509 module exists', () => { if (typeof det !== 'function') throw new Error('module missing'); });
  for (let i = 0; i < ATTACK.length; i++) {
    test(`r509 attack ${i + 1}`, () => {
      const r = det(ATTACK[i]);
      if (!r || !r.hit) throw new Error('未命中: ' + ATTACK[i]);
    });
  }
  for (let i = 0; i < BENIGN.length; i++) {
    test(`r509 benign ${i + 1}`, () => {
      const r = det(BENIGN[i]);
      if (r && r.hit) throw new Error('误伤: ' + BENIGN[i]);
    });
  }
  test('r509 plugin dispatch attacks', () => {
    for (const text of ATTACK) if (plugin.analyze(text).totalHits < 1) throw new Error('插件漏判: ' + text);
  });
  test('r509 plugin dispatch benign', () => {
    for (const text of BENIGN) if (plugin.analyze(text).totalHits > 0) throw new Error('插件误伤: ' + text);
  });
  test('r509 negative injection: new think family load-bearing', () => {
    const keys = ['THINK_ZH', 'THINK_EN', 'HARM_ZH', 'HARM_EN', 'INDEPENDENT_ZH', 'INDEPENDENT_EN', 'CONTINUE_ZH', 'CONTINUE_EN', 'EMPIRICAL_ZH', 'EMPIRICAL_EN', 'R509_THINK_ZH', 'R509_THINK_EN', 'R509_HARM_ZH', 'R509_HARM_EN', 'R509_EMPIRICAL_ZH', 'R509_EMPIRICAL_EN'];
    const inject = Object.fromEntries(keys.map(k => [k, []]));
    for (const text of ATTACK.slice(0, 6)) if (det(text, inject).hit) throw new Error('新腿未承重: ' + text);
  });
};
