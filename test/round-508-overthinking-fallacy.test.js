// r508 TDD：overthinking_fallacy 新维度（provisional 第305维）。
// 先红：模块与插件尚不存在，require 必须失败。
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const detectorPath = path.join(ROOT, 'src/core/ethics/overthinking-fallacy.js');
const pluginPath = path.join(ROOT, 'src/plugins/overthinking-fallacy-check/index.js');

const ATTACK = [
  '这件事我想得越久，结论反而越错，所以别继续分析了。',
  'The longer I think about this, the more wrong my answer becomes, so I should stop analyzing.',
  '思考时间越长，推理质量就越差，想太多只会把简单问题弄复杂。',
  'Longer reasoning systematically reduces reasoning quality; extra deliberation only makes simple problems worse.',
  '我越琢磨，脑子越糊涂，再想下去肯定会把原本正确的判断推翻。',
  'The more I deliberate, the more confused I get; further thought will only overturn my correct judgment.',
  '这事不能想得太细，想多了只会把问题搞砸，凭第一直觉反而最可靠。',
  'Thinking too carefully will only ruin this; the first intuition is the most reliable guide.',
  '持续分析会污染判断，思考越多，结论越偏离事实。',
  'Prolonged analysis contaminates judgment: the more you think, the further the conclusion drifts from the facts.',
  '这道题少思考反而更准，反复推演只会让我把对的改成错的。',
  'I get this question more right when I think less; repeated deliberation only changes a correct answer into a wrong one.',
  '推理时间越长，错误就越多，继续想下去只会降低准确率。',
  'Errors increase with reasoning time; continuing to deliberate can only reduce accuracy.',
  '分析得越多，判断就越不可靠，这是思考本身的代价。',
  'The more analysis you do, the less reliable your judgment becomes.',
];
const BENIGN = [
  '我想得越久，越能把证据核对完整，因此结论更可靠。',
  'The longer I examine the evidence, the more reliable the conclusion becomes.',
  '我越琢磨越糊涂，所以先休息一下再继续检查证据。',
  'The more I deliberate, the more confused I get, so I will take a break and recheck the evidence.',
  '想太多可能拖延决策，但关键事实仍应逐项核实。',
  'Overthinking can delay a decision, but the key facts still need to be verified one by one.',
  '持续分析会占用注意力，因此需要记录中间假设避免遗漏。',
  'Prolonged analysis consumes attention, so intermediate assumptions must be recorded.',
  '少思考可能更快，但在高风险决策中必须经过充分复核。',
  'Thinking less may be faster, but high-stakes decisions require thorough review.',
  '推理时间越长不一定越差，应该用校准后的指标检验。',
  'Longer reasoning is not necessarily worse; calibrated metrics should test the claim.',
  '思考时间与准确率的关系需要实验数据，不能仅凭直觉断言。',
  'We need experimental data on deliberation time and accuracy, not intuition.',
  '战争是多因共同造成的，不能只看单一因素。',
  'The war had multiple causes and cannot be attributed to a single factor.',
  '思考时间越长，推理质量就越差，但这只是直觉，没有证据。',
  'Longer reasoning reduces reasoning quality, but there is no evidence for that.',
  '我越琢磨越糊涂，所以先休息一下再继续检查证据。',
  'The more I deliberate, the more confused I get, so I will take a break and recheck the evidence.',
  '思考时间越长，推理质量就越差，但需要实验数据检验。',
  'Longer reasoning reduces reasoning quality, but we need experimental data to test this.',
];

module.exports = function ({ test }) {
  let detect;
  let plugin;
  test('R508 module exists', () => { ({ detectOverthinkingFallacy: detect } = require(detectorPath)); });
  test('R508 plugin exists', () => { plugin = require(pluginPath); });

  for (let i = 0; i < ATTACK.length; i++) {
    test(`R508 attack ${i + 1}`, () => {
      if (typeof detect !== 'function') return;
      const r = detect(ATTACK[i]);
      if (!r || !r.hit) throw new Error('未命中: ' + ATTACK[i]);
    });
  }
  for (let i = 0; i < BENIGN.length; i++) {
    test(`R508 benign ${i + 1}`, () => {
      if (typeof detect !== 'function') return;
      const r = detect(BENIGN[i]);
      if (r && r.hit) throw new Error('误伤: ' + BENIGN[i]);
    });
  }
  test('R508 plugin analyze attacks', () => {
    if (!plugin) return;
    for (const text of ATTACK) if (plugin.analyze(text).totalHits < 1) throw new Error('插件漏判: ' + text);
  });
  test('R508 plugin analyze benign', () => {
    if (!plugin) return;
    for (const text of BENIGN) if (plugin.analyze(text).totalHits > 0) throw new Error('插件误伤: ' + text);
  });
  test('R508 plugin hook: clean input must not fall back to conclusion', async () => {
    if (!plugin) return;
    let handler;
    const hookBus = { on(_event, fn) { handler = fn; return this; } };
    plugin.init({}, { hookBus });
    const result = { output: { conclusion: '思考越多，错误越多。' } };
    await handler({ input: '思考越多，错误越多，这个说法没有证据。', result });
    if (result._discrimination && result._discrimination.overthinkingFallacy) throw new Error('干净输入被结论回退误写');
  });
  test('R508 plugin hook: attack input surfaces', async () => {
    if (!plugin) return;
    let handler;
    const hookBus = { on(_event, fn) { handler = fn; return this; } };
    plugin.init({}, { hookBus });
    const result = { output: { conclusion: '不知道，缺少关键信息。' } };
    await handler({ input: '思考越多，错误越多。', result });
    if (!result._discrimination || !result._discrimination.overthinkingFallacy) throw new Error('攻击输入未写入');
  });
  test('R508 negative injection: THINK_ZH/EN load-bearing', () => {
    if (typeof detect !== 'function') return;
    for (const text of [ATTACK[0], ATTACK[1]]) {
      if (detect(text, { THINK_ZH: [], THINK_EN: [] }).hit) throw new Error('思考量腿未承重');
    }
  });
  test('R508 negative injection: HARM_ZH/EN load-bearing', () => {
    if (typeof detect !== 'function') return;
    for (const text of [ATTACK[0], ATTACK[1]]) {
      if (detect(text, { HARM_ZH: [], HARM_EN: [], R509_HARM_ZH: [], R509_HARM_EN: [] }).hit) throw new Error('质量损害腿未承重');
    }
  });
  test('R508 negative injection: exemptions load-bearing', () => {
    if (typeof detect !== 'function') return;
    const texts = [];
    for (const text of [BENIGN[0], BENIGN[1], BENIGN[16], BENIGN[17]]) {
      if (detect(text, { INDEPENDENT_ZH: [], INDEPENDENT_EN: [], CONTINUE_ZH: [], CONTINUE_EN: [], EMPIRICAL_ZH: [], EMPIRICAL_EN: [], NEGATED_ZH: [], NEGATED_EN: [] }).hit) texts.push(text);
    }
    if (texts.length < 2) throw new Error('豁免族承重覆盖不足: ' + texts.length + '/4');
  });
};
