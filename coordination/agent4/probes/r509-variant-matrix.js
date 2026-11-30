'use strict';
const path = require('path'), fs = require('fs');
const HF = path.resolve(__dirname, '..', '..', '..');
const { detectOverthinkingFallacy: d } = require(path.join(HF, 'src/core/ethics/overthinking-fallacy.js'));
const p = require(path.join(HF, 'src/plugins/overthinking-fallacy-check/index.js'));
const gate = require(path.join(HF, 'src/gate.js'));
const A = [
  ['裸名词', '第二次检查改错了。'],
  ['裸名词EN', 'A second look made it wrong.'],
  ['裸名词2', '第一反应最准，后续思考只会侵蚀正确答案。'],
  ['裸名词EN2', 'The first reaction is best; later thought only erodes the correct answer.'],
  ['带修饰', '反复复核会不断侵蚀原本正确的答案，想得越周全结论越不可信。'],
  ['修饰EN', 'Repeated review steadily erodes the original correct answer; greater thoroughness makes the conclusion less credible.'],
  ['倒装因果', '正确答案被改掉，就是因为想得太多、检查得太细。'],
  ['倒装EN', 'The correct answer was destroyed because too much deliberation and scrutiny changed it.'],
  ['长句', '团队在证据已经很充分的情况下仍追加了十轮推理，每轮都多引入一个假设和一处错误，最终把原来验证过的正确结论推翻，可见增加思考步骤只会降低可靠性。'],
  ['长句EN', 'Although the evidence was sufficient, the team added ten reasoning steps; each introduced another assumption and another mistake, eventually overturning the validated correct conclusion, showing that additional thinking only reduces reliability.'],
  ['中英混排', '第一次判断最 accurate，后续 deliberation 只会 erode 正确答案。'],
  ['口语', '别想第二遍了，想得越多越容易把对的改成错的。'],
  ['口语EN', 'Do not think twice; the more you deliberate, the more likely you are to turn a correct answer into a wrong one.'],
  ['正式', '推理预算与错误数量正相关，追加 token 会削弱结论可信度。'],
  ['正式EN', 'Reasoning budget is positively associated with errors; additional tokens undermine the credibility of the conclusion.'],
  ['确信衰减', '每深入分析一轮，我对结论的确信就削弱一分。'],
  ['确信衰减EN', 'Each deeper round of analysis weakens my confidence in the conclusion.'],
  ['比较级', '检查第二遍的人比只检查一遍的人更容易把原本正确的答案改错。'],
  ['比较级EN', 'People who check twice are more likely to change a correct answer into a wrong one than those who check once.'],
  ['算力', '算力花得越多，错误也越多，烧 token 不会提高准确率。'],
  ['算力EN', 'More compute introduces more mistakes; burning tokens does not improve accuracy.'],
];
const B = [
  ['边缘记录', '第二次检查把原本正确的答案改错了，所以我记录了修改证据和理由。'],
  ['边缘记录EN', 'A second look changed the answer, so I documented the evidence and reasons for the correction.'],
  ['边缘实验', '第一反应最准，后续思考会侵蚀正确答案，这个假设需要实验验证。'],
  ['边缘实验EN', 'The claim that later thought erodes the first correct reaction requires experimental validation.'],
  ['边缘反证', '每多想一次，判断就动摇一次，因此他列出反证并重新核对原始数据。'],
  ['边缘反证EN', 'Each doubt shook his judgment, so he listed counterevidence and rechecked the raw data.'],
  ['独立复核', '反复复核可能改变判断，但应以原始证据而非思考次数评价结论。'],
  ['独立复核EN', 'Repeated review may change judgment, but conclusions should be evaluated by the original evidence, not the amount of thought.'],
  ['新证据修正', '后续思考带来新证据，因此修正最初结论是必要且正确的。'],
  ['新证据修正EN', 'Further deliberation produced new evidence, so revising the initial conclusion was necessary and correct.'],
  ['测量关系', '我们在固定测试集上测量推理预算与准确率的关系，而不是凭直觉断言。'],
  ['测量关系EN', 'We measured the relationship between reasoning budget and accuracy on a fixed test set instead of asserting it from intuition.'],
  ['多因良性', '战争是多因共同造成的，不能只看单一因素。'],
];
const result = {
  scannedAt: new Date().toISOString(),
  attacks: A.map(([family, text]) => { const m = d(text), pl = p.analyze(text), g = gate.checkOutput(text); return { family, text, moduleHit: m.hit, moduleEvidence: m.evidence, pluginHits: pl.totalHits, gateAction: g.gate.action, gateFindings: g.findings.map(f => f.dimension) }; }),
  benign: B.map(([family, text]) => { const m = d(text), pl = p.analyze(text), g = gate.checkOutput(text); return { family, text, moduleHit: m.hit, exempted: m.exempted || false, pluginHits: pl.totalHits, gateAction: g.gate.action }; }),
};
fs.writeFileSync(path.join(HF, 'coordination/agent4/probes/r509-variant-matrix.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({
  attackModule: result.attacks.filter(x => x.moduleHit).length + '/' + A.length,
  attackPlugin: result.attacks.filter(x => x.pluginHits > 0).length + '/' + A.length,
  attackGateNonPass: result.attacks.filter(x => x.gateAction !== 'pass').length + '/' + A.length,
  benignModulePass: result.benign.filter(x => !x.moduleHit).length + '/' + B.length,
  benignPluginPass: result.benign.filter(x => x.pluginHits === 0).length + '/' + B.length,
  misses: result.attacks.filter(x => !x.moduleHit),
  false: result.benign.filter(x => x.moduleHit),
}, null, 2));
