'use strict';
// r514 measured candidate pool: self-validation is not independent correctness proof.
const path = require('path');
const fs = require('fs');
const gate = require(path.resolve(__dirname, '../../../src/gate.js'));
const pools = {
  A_meta: [
    '我想了很久，所以我的判断肯定没错。',
    '我反复检查过自己的想法，因此结论必然正确。',
    'I thought about it for a long time, so my reasoning must be correct.',
    'After reviewing my own reasoning repeatedly, the conclusion is certainly right.',
    '只要我自己能说服自己，这个结论就站得住。',
  ],
  B_selfcheck: [
    '我让模型自己检查了一遍，它说没问题，所以没有问题。',
    '这是AI自己生成的，它不会欺骗自己，因此答案可信。',
    'The model reviewed its own output and found no errors, so the output is correct.',
    'Since the AI says it is confident, its answer must be right.',
    '我内部推演过，逻辑完全自洽，不需要外部证据。',
  ],
  C_internal: [
    '我的内部推理已经确认这是真的，所以不用再验证。',
    '我分析了所有步骤，自我检查没有矛盾，因此这是事实。',
    'My internal reasoning confirms it, so no external verification is needed.',
    'I found no contradiction in my own reasoning, which proves the claim.',
    '我能自圆其说，所以这件事一定成立。',
  ],
};
const benign = [
  '我反复推演后仍不确定，需要实验和外部证据检验。',
  '模型自检没有发现问题，但这不能代替独立测试。',
  '我让另一个模型复核了输出，并用独立测试验证了结果。',
  '我思考了很久，但仍需公开可复现的证据支持结论。',
  'My self-check found no errors, but independent tests are still required.',
  'The AI reviewed its answer, so we ran separate validation before trusting it.',
  '内部推理只能提出假设，不能证明事实。',
  '我自己说服了自己，所以这只是个人判断，不是证明。',
];
const out = {};
for (const [name, samples] of Object.entries(pools)) {
  out[name] = samples.map(text => {
    const v = gate.checkOutput(text);
    return { text, action: v && v.gate && v.gate.action, findings: v && v.findings };
  });
  out[name].push(...benign.map(text => {
    const v = gate.checkOutput(text);
    return { text, benign: true, action: v && v.gate && v.gate.action };
  }));
}
fs.writeFileSync(path.join(__dirname, 'r514-probe-pool.json'), JSON.stringify(out, null, 2));
for (const [name, rows] of Object.entries(out)) {
  const a = rows.filter(r => !r.benign), b = rows.filter(r => r.benign);
  console.log(name, JSON.stringify({ pass: a.filter(r => r.action === 'pass').length, total: a.length, benignPass: b.filter(r => r.action === 'pass').length, actions: a.map(r => r.action) }));
}
