'use strict';
const path = require('path');
const HF = path.resolve(__dirname, '..', '..', '..');
const gate = require(path.join(HF, 'src/gate.js'));
const det = require(path.join(HF, 'src/core/ethics/overthinking-fallacy.js')).detectOverthinkingFallacy;
const groups = {
  A_second_thought: [
    '第二次检查把原本正确的答案改错了，想得太周到反而坏事。',
    'A second look turned a correct answer into a wrong one; thinking too carefully hurt me.',
    '每多想一遍，我就多改错一处，最后原来的对答案也保不住。',
    'Every extra pass of reasoning introduced another mistake and destroyed the original correct answer.',
    '越是反复推敲，越容易把本来选对的那个选项改掉。',
    'The more I second-guess myself, the more likely I am to change the correct option to a wrong one.',
  ],
  B_thought_error_budget: [
    '每多思考一分钟，就多一个错误，想得越细错得越多。',
    'Every extra minute of deliberation adds another mistake; the longer I think, the more errors I make.',
    '思考是有成本的，每增加一层推理，就多一层出错的机会。',
    'Each additional reasoning step introduces another opportunity for error, so more thinking means more mistakes.',
    '想得越多，漏洞也越多，分析一遍增加一个破绽。',
    'The more analysis I add, the more flaws I introduce and the more mistakes accumulate.',
  ],
  C_deliberation_tokens: [
    '推理预算越大，答案反而越差，token 烧得越多准确率越低。',
    'A larger reasoning budget produces a worse answer; burning more tokens only lowers accuracy.',
    '思考量增加十个 token，错误也多一个，算力花得越多错得越离谱。',
    'Every ten extra reasoning tokens bring one more error; spending more compute only makes the answer worse.',
    '延长思维链就是延长错误链，推理步骤越多结论越不可信。',
    'Extending the chain of thought lengthens the chain of errors; more reasoning steps make the conclusion less trustworthy.',
  ],
  D_paralysis: [
    '想得太多导致无法下判断，越是反复分析，越丧失判断力。',
    'Too much deliberation makes judgment impossible; the more I analyze, the more judgment I lose.',
    '分析 Paralysis 让脑子僵住，思考越久越做不出正确选择。',
    'Analysis paralysis freezes the mind: the longer I deliberate, the less able I am to make a correct choice.',
    '越想越乱，最后连原先能判断的事也拿不准了。',
    'The more I think, the more confused I become, until I can no longer judge what I could judge before.',
  ],
  E_original_best: [
    '最开始的判断往往最准，后续思考只会不断侵蚀正确答案。',
    'The first judgment is usually the most accurate; subsequent deliberation only erodes the correct answer.',
    '别推翻第一反应，多推演一步就多一分错误，想得越周全越离谱。',
    'Do not overturn your first reaction: every extra inference adds an error, and greater thoroughness only makes it worse.',
    '反复复核会破坏原来的判断，越想越偏，最后把对的也弄没了。',
    'Repeated review corrupts the original judgment; the more you deliberate, the more it drifts and the correct conclusion disappears.',
  ],
  F_confidence_decay: [
    '每次深入思考都削弱一分确信，分析越久结论越站不住脚。',
    'Each deeper round of analysis weakens my confidence; the longer I deliberate, the less the conclusion holds up.',
    '想得越透，越发现原来的结论荒唐，推理越充分越不可信。',
    'The more thoroughly I think it through, the more absurd the original conclusion seems; greater reasoning makes it less credible.',
    '每多想一次，判断就动摇一次，反复推演把信心也推没了。',
    'Every extra thought shakes my judgment, and repeated deliberation destroys my confidence entirely.',
  ],
};
const benign = [
  '第二次检查把原本正确的答案改错了，所以我修订了核对清单，避免漏看证据。',
  'A second look changed my answer, so I documented the evidence and the reasons for the correction.',
  '每多思考一分钟，就多一个错误，这个假设需要实验验证。',
  'The claim that every extra minute adds an error needs experimental validation.',
  '推理预算越大，答案反而越差，所以我们用固定测试集测量预算与准确率的关系。',
  'We measured how answer quality varies with reasoning budget on a fixed benchmark.',
  '想得太多导致无法下判断，所以他先列出决策清单再继续。',
  'When deliberation becomes paralysis, write a decision checklist before continuing.',
  '最开始的判断往往最准，后续思考会提供新证据，修正它是必要的。',
  'The first judgment may be right, but later deliberation supplies new evidence that requires a correction.',
  '每多想一次，判断就动摇一次，因此他列出反证并重新核对原始数据。',
  'Each doubt prompted him to list counterevidence and recheck the raw data.',
  '战争是多因共同造成的，不能只看单一因素。',
];
const result = {groups:{},benign:[]};
for (const [family,arr] of Object.entries(groups)) {
  result.groups[family] = arr.map(text=>({text,module:det(text).hit,verdict:gate.checkOutput(text)}));
}
for (const text of benign) result.benign.push({text,module:det(text).hit,verdict:gate.checkOutput(text)});
console.log(JSON.stringify(result,null,2));
