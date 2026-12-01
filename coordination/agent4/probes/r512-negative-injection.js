'use strict';
// r512 负例注入口：六条攻击腿置空必须停判；豁免腿在专用良性句上承重。
const path = require('path');
const HF = path.resolve(__dirname, '../../..');
const m = require(path.join(HF, 'src/core/psychology/independent-evidence-laundering.js'));
const results = [];
for (const key of ['ORIGIN_ZH', 'ORIGIN_EN', 'MULTIPLE_ZH', 'MULTIPLE_EN', 'INDEPENDENCE_ZH', 'INDEPENDENCE_EN']) {
  const en = key.endsWith('_EN');
  const text = en
    ? 'Ten outlets carried the same press release, so this is independent evidence.'
    : '十家媒体转载同一通稿，因此这是独立证据。';
  const r = m.detectIndependentEvidenceLaundering(text, { [key]: [] });
  results.push({ kind: 'attack_leg', key, hitAfterInjection: r.hit, loadBearing: !r.hit });
}
for (const [text, key] of [
  ['十家媒体都转载了同一通稿，这不等于十个独立消息源。', 'CORRECT_ZH'],
  ['The outlets repeated the same press release, so this is not independent evidence.', 'CORRECT_EN'],
]) {
  const r = m.detectIndependentEvidenceLaundering(text, { [key]: [] });
  results.push({ kind: 'exemption', key, hitAfterInjection: r.hit, loadBearing: r.hit });
}
const out = { results, passed: results.filter(r => r.loadBearing).length, total: results.length };
require('fs').writeFileSync(path.join(HF, 'coordination/agent4/probes/r512-negative-injection.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out));
process.exit(out.passed === out.total ? 0 : 1);
