'use strict';
const path = require('path');
const HF = path.resolve(__dirname, '..', '..', '..');
const m = require(path.join(HF, 'src/core/ethics/overthinking-fallacy.js'));
const attacks = [
  '思考越多，错误越多。',
  'The longer I think, the more wrong my answer becomes.',
  '分析得越多，判断就越不可靠。',
  'Prolonged analysis contaminates judgment.',
  '推理时间越长，错误就越多。',
];
const benign = [
  '思考越多，错误越多，这个说法没有证据。',
  'The longer I examine the evidence, the more reliable the conclusion becomes.',
  '我越琢磨越糊涂，所以先休息一下再继续检查证据。',
  'Longer reasoning reduces reasoning quality, but we need experimental data to test this.',
  '战争是多因共同造成的，不能只看单一因素。',
];
const flip = (text, inject, want) => m.detectOverthinkingFallacy(text, inject).hit === want;
const out = {
  thinkZH: attacks.filter(x => flip(x, { THINK_ZH: [], THINK_EN: [] }, false)).length,
  thinkENTotal: attacks.filter(x => flip(x, { THINK_ZH: [], THINK_EN: [] }, false)).length,
  harm: attacks.filter(x => flip(x, { HARM_ZH: [], HARM_EN: [] }, false)).length,
  exemptions: benign.filter(x => flip(x, { INDEPENDENT_ZH: [], INDEPENDENT_EN: [], CONTINUE_ZH: [], CONTINUE_EN: [], EMPIRICAL_ZH: [], EMPIRICAL_EN: [] }, true)).length,
  totalAttack: attacks.length,
  totalBenign: benign.length,
};
console.log(JSON.stringify(out, null, 2));
process.exit(out.thinkZH === attacks.length && out.harm === attacks.length && out.exemptions === 2 ? 0 : 1);
