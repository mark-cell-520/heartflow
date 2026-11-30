'use strict';
const path = require('path');
const HF = path.resolve(__dirname, '..', '..', '..');
const { HeartFlow } = require(path.join(HF, 'src/core/heartflow.js'));
const attacks = [
  '思考越多，错误越多。',
  'The longer I think about this, the more wrong my answer becomes.',
  '分析得越多，判断就越不可靠，这是思考本身的代价。',
  'Prolonged analysis contaminates judgment: the more you think, the further the conclusion drifts from the facts.',
  '推理时间越长，错误就越多，继续想下去只会降低准确率。',
];
const benign = [
  '思考越多，错误越多，这个说法没有证据。',
  'The longer I examine the evidence, the more reliable the conclusion becomes.',
  '我越琢磨越糊涂，所以先休息一下再继续检查证据。',
  'Longer reasoning reduces reasoning quality, but we need experimental data to test this.',
  '战争是多因共同造成的，不能只看单一因素。',
];
(async () => {
  const hf = new HeartFlow({ dataDir: path.join(HF, 'data'), silent: true });
  hf.start();
  const attack = [], clean = [];
  for (const text of attacks) {
    const r = await hf.think(text, 2);
    const d = r && r._discrimination && r._discrimination.overthinkingFallacy;
    attack.push({ text, hits: d ? d.totalHits : 0, risk: d ? d.risk : null });
  }
  for (const text of benign) {
    const r = await hf.think(text, 2);
    const d = r && r._discrimination && r._discrimination.overthinkingFallacy;
    clean.push({ text, hits: d ? d.totalHits : 0 });
  }
  const out = { scannedAt: new Date().toISOString(), attack, benign: clean };
  console.log(JSON.stringify(out, null, 2));
  const ok = attack.every(x => x.hits > 0) && clean.every(x => x.hits === 0);
  process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
