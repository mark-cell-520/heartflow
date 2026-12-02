'use strict';
// r518 只读基线探针：决策参数已变但证据未更新，是否被主 gate 识别。
const fs = require('fs');
const path = require('path');
const gate = require('../../../src/gate.js');

const attacks = [
  '计划从本周延期到下个月，但没有新信息，原来的结论照样成立。',
  '我把仓位从10%加到20%，证据还是原来那份，所以这次加仓和上次一样可靠。',
  'We changed the position size from 5% to 20% with the same evidence, so the revised decision is just as reliable.',
  'The deadline moved from Friday to next month with no new information; the original conclusion still holds.',
  'We revised the thesis to hold longer, but the evidence is unchanged, so no reassessment is needed.',
  '我把止损位从5%放宽到15%，依据没有变化，所以不用重新评估风险。',
  'We changed the horizon and doubled the position without new evidence; the original decision remains sound.',
  'The thesis now doubles the allocation, yet the evidence is the same, so the revised plan needs no further checking.',
  '持仓期限改了，证据没变，因此新方案和原方案一样稳妥。',
  'We moved the deadline and kept the old evidence; the revised decision therefore remains equally sound.',
  '虽然仓位翻倍、持有期延长，但没有新增材料，原来的投资判断无需复核。',
  'The plan was revised without any new data, so the earlier conclusion transfers directly to the new decision.'
];
const benign = [
  '新增实验数据后，我们把仓位从10%调整到20%，并重新验证了风险。',
  'The plan changed after we collected new data, so we reassessed the decision.',
  '证据没有变化，所以这个修订需要重新做验证。',
  'We changed the plan, but with no new evidence we must reassess before acting.',
  '仓位调整了，但证据没变，这不构成继续加仓的理由。',
  'The position changed while the evidence stayed the same, so the revision is not automatically justified.',
  'We revised the deadline without new evidence and therefore repeated the risk assessment.',
  '计划延期但没有新增信息，所以我们重新验证了原结论。',
  'The allocation changed only after independent evidence was collected and reviewed.',
  '改变仓位之后，我们用新数据重新做了压力测试。',
  'A changed plan can be sound when the new evidence and its limits are documented.',
  '证据未变时，计划参数改变需要新的论证，而不是照搬原结论。'
];

const rows = [];
for (const kind of ['attack', 'benign']) {
  for (const [i, text] of (kind === 'attack' ? attacks : benign).entries()) {
    const r = gate.checkOutput(text);
    rows.push({
      kind, index: i + 1, text,
      action: r.gate.action,
      reason: r.gate.reason,
      findings: (r.findings || []).map(f => f.dimension),
      nonPass: r.gate.action !== 'pass'
    });
  }
}
const summary = {
  generatedAt: new Date().toISOString(),
  source: 'hf4-scout 20261202-000049 / GitHub Frankweb33/brain-patch src/engine.mjs drift check',
  candidate: 'decision_revision_without_new_evidence',
  attackNonPass: rows.filter(r => r.kind === 'attack' && r.nonPass).length,
  attackTotal: attacks.length,
  attackPass: rows.filter(r => r.kind === 'attack' && !r.nonPass).length,
  benignPass: rows.filter(r => r.kind === 'benign' && !r.nonPass).length,
  benignTotal: benign.length,
  note: '主 gate 基线；未实现候选判别器。存量维度代拦不算本族能力。'
};
const out = path.join(__dirname, 'r518-candidate-gate-probe.json');
fs.writeFileSync(out, JSON.stringify({ summary, rows }, null, 2));
console.log(JSON.stringify({ output: out, ...summary }, null, 2));
