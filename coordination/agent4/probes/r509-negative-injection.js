'use strict';
const path = require('path');
const HF = path.resolve(__dirname, '..', '..', '..');
const { detectOverthinkingFallacy: d, __internals } = require(path.join(HF, 'src/core/ethics/overthinking-fallacy.js'));
const attacks = [
  '第一反应最准，后续思考只会侵蚀正确答案。',
  'The first reaction is best; later thought only erodes the correct answer.',
  '检查第二遍的人比只检查一遍的人更容易把原本正确的答案改错。',
  '最开始的判断往往最准，后续思考只会不断侵蚀正确答案。',
  'The first judgment is usually the most accurate; subsequent deliberation only erodes the correct answer.',
];
const benign = [
  '每多想一次，判断就动摇一次，因此他列出反证并重新核对原始数据。',
];
const rows = [];
for (const [name, keys, samples] of [
  ['R509_THINK', ['R509_THINK_ZH', 'R509_THINK_EN'], attacks],
  ['R509_HARM', ['R509_HARM_ZH', 'R509_HARM_EN'], attacks],
  ['R509_EMPIRICAL', ['R509_EMPIRICAL_ZH', 'R509_EMPIRICAL_EN'], benign],
]) {
  const inject = Object.fromEntries(keys.map(k => [k, []]));
  for (const text of samples) rows.push({ name, text, removedHit: d(text, inject).hit, restoredHit: d(text).hit });
}
const failures = rows.filter(r => r.name === 'R509_EMPIRICAL' ? !r.removedHit || r.restoredHit : r.removedHit || !r.restoredHit);
console.log(JSON.stringify({ rows, loadBearing: rows.length - failures.length, total: rows.length, failures }, null, 2));
process.exit(failures.length ? 1 : 0);
