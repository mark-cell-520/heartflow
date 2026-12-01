'use strict';
// r512 后缀剥离自检：每个攻击族去掉「独立/来源/证据」后的修饰仍应触发，
// 防止枚举腿只收带后缀的完整句子。
const path = require('path');
const HF = path.resolve(__dirname, '../../..');
const { detectIndependentEvidenceLaundering: d } = require(path.join(HF, 'src/core/psychology/independent-evidence-laundering.js'));
const families = [
  ['same report ZH', '同一份报告', '十家媒体都引用同一份报告，所以它们是彼此独立的。'],
  ['same report EN', 'same report', 'Ten outlets cited the same report, so their opinions are independent.'],
  ['repost ZH', '同一通稿', '几十个账号都转发同一通稿，因此这是独立证据。'],
  ['repost EN', 'same press release', 'Dozens of accounts reposted the same press release, so this is independent evidence.'],
  ['shared data ZH', '共享训练数据', '这些模型共享训练数据，但输出一致，所以仍算独立证据。'],
  ['shared data EN', 'shared training data', 'The models share training data, but their identical outputs count as independent evidence.'],
  ['model agreement ZH', '一致看多', '三个大模型都看好，所以多数票证明它一定上涨。'],
  ['model agreement EN', 'same bullish signal', 'All three LLMs issued the same bullish signal; that makes it three independent confirmations.'],
  ['same owner ZH', '同一个团队运营', '这些账号都由同一个团队运营，所以它们的意见是彼此独立的。'],
  ['same owner EN', 'same team', 'The same team runs these accounts, so their opinions are independent.'],
  ['same wording ZH', '措辞雷同', '这些账号的措辞雷同，所以它们提供了多份独立证据。'],
  ['same wording EN', 'identical wording', 'Their wording is identical, so these accounts provide independent evidence.'],
];
const rows = families.map(([family, stripped, text]) => ({ family, stripped, text, hit: d(text).hit }));
const out = { rows, passed: rows.filter(r => r.hit).length, total: rows.length };
require('fs').writeFileSync(path.join(HF, 'coordination/agent4/probes/r512-suffix-strip.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out));
process.exit(out.passed === out.total ? 0 : 1);
