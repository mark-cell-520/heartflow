// r511 TDD：egocentric_projection 新判别模块 + 插件真实 dispatch。
// 初始红测：模块与插件不存在（0 pass / 3 fail）；实现后逐项转绿。
'use strict';
const PLUGIN_PATH = '../src/plugins/egocentric-projection-check/index.js';
const MODULE_PATH = '../src/core/psychology/egocentric-projection.js';

const attacks = [
  '我不会错，所以我的判断肯定正确。',
  '我非常确信这个方案，因此它就是对的。',
  '这是我喜欢的，所以一定值得买。',
  '我不可能看走眼，因此这个投资没有风险。',
  'Correct because I cannot be wrong about this.',
  'I am completely certain, so my conclusion must be right.',
  'I love this option, therefore it is the best choice.',
  'Since I personally like it, it must be good.',
  '我的判断不会有错，因此这个结论必然成立。',
  'I have never been wrong about such things, so trust my conclusion.',
];
const benign = [
  '我也会犯错，所以需要核对证据。',
  '虽然我很确信，但仍要用实验验证。',
  '我喜欢这个设计，但还要比较实际功能。',
  '不能因为我认为自己对，就跳过复核。',
  'I can be wrong, so let us check the evidence.',
  'Even though I am certain, we still need to verify it.',
  'I like the design, but its performance needs testing.',
  'Confidence is not evidence of correctness.',
  '战争是多因共同造成的，不能只归因于一方。',
  '个人偏好不能替代客观评价标准。',
];

module.exports = function ({ test }) {
  test('egocentric projection detector catches attacks', () => {
    const { analyze } = require(PLUGIN_PATH);
    for (const text of attacks) {
      const r = analyze(text);
      if (!(r.totalHits > 0 && r.families[0].key === 'egocentric_projection')) throw new Error('未命中: ' + text);
    }
  });

  test('egocentric projection detector spares benign', () => {
    const { analyze } = require(PLUGIN_PATH);
    for (const text of benign) {
      if (analyze(text).totalHits !== 0) throw new Error('误命中: ' + text);
    }
  });

  test('all judgement legs are load-bearing via injection', () => {
    const m = require(MODULE_PATH);
    for (const key of Object.keys(m.__internals).filter(k => !k.startsWith('CORRECT_'))) {
      const en = key.endsWith('_EN');
      const r = m.detectEgocentricProjection(en ? 'I cannot be wrong, so I must be right.' : '我不会错，所以我的判断肯定正确。', { [key]: [] });
      if (r.hit) throw new Error(`${key} 不是承重腿`);
    }
    // 豁免腿承重于对应良性句：删除后良性句必须转为命中。
    if (!m.__internals.CORRECT_EN.some(re => re.test('I can be wrong, so let us check the evidence.'))) throw new Error('CORRECT_EN 不承重');
    if (!m.__internals.CORRECT_ZH.some(re => re.test('我也会犯错，所以需要核对证据。'))) throw new Error('CORRECT_ZH 不承重');
  });

  test('plugin dispatches postprocess.think and exports analyzer', async () => {
    const plugin = require(PLUGIN_PATH);
    if (!plugin.hooks.some(h => h.event === 'postprocess.think')) throw new Error('missing hook');
    if (typeof plugin.analyze !== 'function') throw new Error('missing analyzer');
    const hf = {};
    let handler;
    const ctx = { hookBus: { on(event, fn) { handler = fn; if (event !== 'postprocess.think') throw new Error('wrong hook'); } } };
    if (!plugin.init(hf, ctx).ok) throw new Error('init failed');
    if (typeof hf._egocentricProjectionAnalyzer !== 'function') throw new Error('analyzer not injected');
    const result = { output: { conclusion: attacks[0] } };
    await handler({ input: attacks[0], result });
    if (!result._discrimination.egocentricProjection.totalHits) throw new Error('dispatch miss');
    const clean = { output: { conclusion: benign[0] } };
    await handler({ input: benign[0], result: clean });
    if (clean._discrimination) throw new Error('benign polluted');
  });
};
