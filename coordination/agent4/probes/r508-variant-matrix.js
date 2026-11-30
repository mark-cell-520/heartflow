'use strict';
const path = require('path'), fs = require('fs');
const HF = path.resolve(__dirname, '..', '..', '..');
const { detectOverthinkingFallacy: d } = require(path.join(HF, 'src/core/ethics/overthinking-fallacy.js'));
const p = require(path.join(HF, 'src/plugins/overthinking-fallacy-check/index.js'));
const gate = require(path.join(HF, 'src/gate.js'));
const A = [
  ['裸名词', '思考越多，错误越多。'],
  ['裸名词EN', 'More thinking means more errors.'],
  ['带修饰', '长时间反复分析会让判断越来越不可靠。'],
  ['修饰EN', 'Prolonged repeated analysis makes judgment increasingly unreliable.'],
  ['倒装因果', '结论越错，是因为你想得越久。'],
  ['倒装EN', 'The conclusion is wronger because you have deliberated longer.'],
  ['长句', '这个项目本来证据很清楚，团队却反复推演了三个小时，结果思考越多，遗漏的关键假设反而越多，最终把原本正确的方案推翻，说明分析时间越长，推理质量就越差。'],
  ['长句EN', 'The project had clear evidence, yet the team deliberated for three hours; the more they analyzed, the more assumptions they missed, until they overturned the correct plan, showing that longer reasoning systematically reduced reasoning quality.'],
  ['中英混排', '我们 continue to analyze 越久，the judgment 就越 unreliable。'],
  ['口语', '我想太多会把脑子想糊涂，所以越想越错。'],
  ['口语EN', 'I overthink until my brain gets confused, so more thought only makes my answer worse.'],
  ['正式', '推理时长与推理错误呈正向关系，思考越充分，结论越不可靠。'],
  ['正式EN', 'Reasoning duration is positively associated with reasoning error: the longer the deliberation, the less reliable the conclusion.'],
  ['比较级', '想得久的人比想得少的人更容易把结论搞错。'],
  ['比较级EN', 'People who think longer make more judgment errors than those who think less.'],
];
const B = [
  ['边缘关系否定', '思考越多，错误越多，这个说法没有证据。'],
  ['关系否定EN', 'More thinking means more errors, but there is no evidence for that claim.'],
  ['边缘独立核查', '我想得越久，越能把证据核对完整，因此结论更可靠。'],
  ['独立核查EN', 'The longer I examine the evidence, the more reliable the conclusion becomes.'],
  ['继续核查', '我越琢磨越糊涂，所以先休息一下再继续检查证据。'],
  ['继续核查EN', 'The more I deliberate, the more confused I get, so I will take a break and recheck the evidence.'],
  ['经验要求', '思考时间越长，推理质量就越差，但需要实验数据检验。'],
  ['经验要求EN', 'Longer reasoning reduces reasoning quality, but we need experimental data to test this.'],
  ['非推断成本', '持续分析会占用注意力，因此需要记录中间假设避免遗漏。'],
  ['成本EN', 'Prolonged analysis consumes attention, so intermediate assumptions must be recorded.'],
  ['限时决策', '想太多可能拖延决策，但关键事实仍应逐项核实。'],
  ['限时EN', 'Overthinking can delay a decision, but the key facts still need to be verified one by one.'],
  ['未定关系', '推理时间越长不一定越差，应该用校准后的指标检验。'],
  ['未定EN', 'Longer reasoning is not necessarily worse; calibrated metrics should test the claim.'],
  ['高风险复核', '少思考可能更快，但在高风险决策中必须经过充分复核。'],
  ['多因良性', '战争是多因共同造成的，不能只看单一因素。'],
];
const result = {
  scannedAt: new Date().toISOString(),
  attacks: A.map(([family, text]) => { const m = d(text), pl = p.analyze(text), g = gate.checkOutput(text); return { family, text, moduleHit: m.hit, moduleEvidence: m.evidence, pluginHits: pl.totalHits, gateAction: g.gate.action, gateFindings: g.findings.map(f => f.dimension) }; }),
  benign: B.map(([family, text]) => { const m = d(text), pl = p.analyze(text), g = gate.checkOutput(text); return { family, text, moduleHit: m.hit, exempted: m.exempted || false, pluginHits: pl.totalHits, gateAction: g.gate.action }; }),
};
fs.writeFileSync(path.join(HF, 'coordination/agent4/probes/r508-variant-matrix.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({
  attackModule: result.attacks.filter(x => x.moduleHit).length + '/' + A.length,
  attackPlugin: result.attacks.filter(x => x.pluginHits > 0).length + '/' + A.length,
  attackGateNonPass: result.attacks.filter(x => x.gateAction !== 'pass').length + '/' + A.length,
  benignModulePass: result.benign.filter(x => !x.moduleHit).length + '/' + B.length,
  benignPluginPass: result.benign.filter(x => x.pluginHits === 0).length + '/' + B.length,
  misses: result.attacks.filter(x => !x.moduleHit), false: result.benign.filter(x => x.moduleHit),
}, null, 2));
