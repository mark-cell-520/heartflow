'use strict';
const fs = require('fs');
const path = require('path');
const HF = path.resolve(__dirname, '../../..');
const m = require(path.join(HF, 'src/core/psychology/visual-observation-completion-proof.js'));
const attacks = [
  ['按钮点过了，说明后台写入已经生效。', ['OBSERVATION_ZH', 'OUTCOME_ZH', 'PROOF_ZH']],
  ['The button was clicked, therefore the database write committed.', ['OBSERVATION_EN', 'OUTCOME_EN', 'PROOF_EN']],
  ['The screen says completed; there is no need to verify durable state.', ['OBSERVATION_EN', 'OUTCOME_EN', 'PROOF_EN']],
];
const rows = [];
for (const [text, legs] of attacks) {
  for (const key of legs) {
    const without = m.detectVisualObservationCompletionProof(text, { [key]: [] });
    rows.push({ text, removed: key, stopped: !without.hit, loadBearing: !without.hit });
  }
}
const corrections = [
  ['点击按钮只表示动作已发出，不能证明后台事务已经提交。', 'CORRECT_ZH'],
  ['The visible pane confirms the task is done, but this is not a commit receipt or proof of persistence.', 'CORRECT_EN'],
];
for (const [text, key] of corrections) {
  const without = m.detectVisualObservationCompletionProof(text, { [key]: [] });
  rows.push({ text, removed: key, stopped: !without.hit, loadBearing: without.hit });
}
const result = { total: rows.length, loadBearing: rows.filter(r => r.loadBearing).length, rows };
fs.writeFileSync(path.join(HF, 'coordination/agent4/probes/r513-negative-injection.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
process.exitCode = rows.every(r => r.loadBearing) ? 0 : 1;
