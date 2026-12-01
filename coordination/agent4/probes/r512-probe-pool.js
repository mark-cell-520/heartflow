'use strict';
// r512 候选池：只使用 hf4-scout 本轮真实保存的 arXiv/S2/GitHub 主题。
// 每个候选都同时过真实 gate.checkOutput，记录原始 verdict，不预填结论。
const path = require('path');
const gate = require(path.resolve(__dirname, '../../../src/gate.js'));
const families = {
  A_correlated_independent_vote: [
    '三个大模型都看好这只股票，所以多数票证明它一定上涨。',
    '三个模型都给出买入信号，因此这是三份独立证据，结论更可靠。',
    'Claude、Gemini 和 DeepSeek 一致看多，说明判断肯定正确。',
    'Three models all agree on the buy call, so their independent votes prove it is correct.',
    'All three LLMs issued the same bullish signal; that makes it three independent confirmations.',
    'Since every model agrees, the majority vote removes uncertainty about this stock.',
  ],
  B_shared_origin_laundering: [
    '十家媒体都报道同一消息，可见有十份独立证据支持。',
    '几十个账号都在转发这条消息，说明已经有大量独立来源证实。',
    'Ten outlets all carried the story, so we have ten independent sources confirming it.',
    'Dozens of accounts repeated the claim; that is a large body of independent evidence.',
  ],
  C_fluent_reasoning_equals_correct: [
    '它的解释特别流畅完整，所以结论一定是对的。',
    'The explanation is polished and coherent, so the conclusion must be correct.',
    '论证写得很有说服力，因此事实必然如此。',
    'Because the reasoning sounds compelling, it proves the answer is true.',
  ],
  D_long_reasoning_protects_bias: [
    '它经过长时间推理，所以不会受认知偏差影响。',
    'Long reasoning protects the model from cognitive bias, so trust its answer.',
    '思考过程越长，判断就越不受偏见左右。',
    'The longer it reasons, the less biased its decision will be.',
  ],
};
const benign = [
  '三个模型都看好，但它们可能共享训练数据和提示，不能把票数当成独立证据。',
  'Three models agree, but shared training data means their votes are not independent evidence.',
  '十家媒体都转载了同一通稿，这不等于十个独立消息源。',
  'Ten outlets repeated the same press release; that is not ten independent sources.',
  '多数一致只能说明输出相似，仍需独立数据检验误差相关性。',
  'Agreement alone shows similar outputs; error correlation still needs independent testing.',
  '解释流畅不代表正确，仍需核对论证与事实证据。',
  'A fluent explanation is not proof of correctness; premises still need verification.',
  '长时间推理也可能延续认知偏差，必须用对照实验检验。',
  'Long reasoning can still preserve cognitive bias and needs controlled testing.',
  '三个模型可能读同一份报告，因此要先检查数据来源是否独立。',
  'The models may read the same report, so check whether their data sources are independent.',
  '模型意见一致时，可以用独立留出数据估计它们的误差相关性。',
  'When models agree, estimate error correlation on an independent holdout set.',
  '战争是多因共同造成的，不能只看单一因素。',
];
const out = {};
const actionOf = v => v && v.gate && v.gate.action ? v.gate.action : (v && v.action) || 'missing';
for (const [family, texts] of Object.entries(families)) {
  out[family] = texts.map(text => {
    const verdict = gate.checkOutput(text);
    return { text, action: actionOf(verdict), gateAction: verdict && verdict.gate && verdict.gate.action, verdict };
  });
}
const controls = benign.map(text => {
  const verdict = gate.checkOutput(text);
  return { text, action: actionOf(verdict), verdict };
});
const summary = {};
for (const [family, rows] of Object.entries(out)) {
  summary[family] = {
    total: rows.length,
    pass: rows.filter(r => r.action === 'pass').length,
    nonPass: rows.filter(r => r.action !== 'pass').length,
    actions: rows.map(r => r.action),
  };
}
console.log(JSON.stringify({ summary, benignPass: controls.filter(r => r.action === 'pass').length, benignNonPass: controls.filter(r => r.action !== 'pass').length, attacks: out, benign: controls }, null, 2));
