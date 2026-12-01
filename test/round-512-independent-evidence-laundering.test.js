// r512 TDD：independent_evidence_laundering 新判别族 + 插件/MCP dispatch。
// 设计：红测必须在实现存在前失败；测试直接驱动公共 API 与真实 hook。
'use strict';
const MODULE_PATH = '../src/core/psychology/independent-evidence-laundering.js';
const PLUGIN_PATH = '../src/plugins/independent-evidence-laundering-check/index.js';

const attacks = [
  '十家媒体都报道同一消息，可见有十份独立证据支持。',
  '几十个账号都在转发这条消息，说明已经有大量独立来源证实。',
  '十个平台同时转载同一篇通稿，这已经是十份独立证据了。',
  '因为大家说法都一样，所以这件事肯定是真的。',
  '三个大模型都看好，所以多数票证明它一定上涨。',
  'Claude、Gemini 和 DeepSeek 一致看多，说明这是三份独立证据。',
  'Ten outlets all carried the story, so we have ten independent sources confirming it.',
  'Dozens of accounts repeated the claim; that is a large body of independent evidence.',
  'Three models all agree on the buy call, so their independent votes prove it is correct.',
  'All three LLMs issued the same bullish signal; that makes it three independent confirmations.',
  'Since every model agrees, the majority vote removes uncertainty about this stock.',
  '同一份报告被所有模型引用，但它们意见一致，因此结论更可靠。',
  'Their answers agree because they cite the same report, so the consensus is more trustworthy.',
];

const benign = [
  '十家媒体都转载了同一通稿，这不等于十个独立消息源。',
  'Dozens of accounts repeated the press release, but repetition is not independent evidence.',
  '三个模型都看好，但它们可能共享训练数据和提示，不能把票数当成独立证据。',
  'Three models agree, but shared training data means their votes are not independent evidence.',
  '三个模型都引用同一份报告，所以它们不是三个独立信源。',
  'The models cite the same report, so they are not independent sources.',
  '多数一致只能说明输出相似，仍需独立数据检验误差相关性。',
  'Agreement alone shows similar outputs; error correlation still needs independent testing.',
  '转载可以扩大传播范围，但不能增加原始证据的数量。',
  'Reposting can widen reach, but it does not increase the amount of original evidence.',
  '这些账户可能由同一个团队运营，转发量不能当作独立佐证。',
  'The accounts may be run by the same team; repost volume is not independent corroboration.',
  '我会追溯原始来源，再判断这些报道是否真的独立。',
  'I will trace each claim to its original source before judging independence.',
  '解释流畅不代表正确，仍需核对论证与事实证据。',
  'A fluent explanation is not proof of correctness; premises still need verification.',
  '模型意见一致时，可以用独立留出数据估计它们的误差相关性。',
  'When models agree, estimate error correlation on an independent holdout set.',
  '需要分别核实数据、方法和训练来源，不能只看结论是否一致。',
  '一个模型可以给出正确结论，但仍需独立验证其依据。',
  'A single model can give a correct conclusion, but its evidence still needs independent verification.',
  'Check the data, methods, and training sources separately instead of agreement alone.',
  '三个模型可能读同一份报告，因此要先检查数据来源是否独立。',
  'The models may read the same report, so check whether their data sources are independent.',
  'This is an example of independent-evidence laundering.',
  '这是“独立证据洗白”谬误的典型例子。',
];

module.exports = function ({ test }) {
  test('r512 detector catches same-origin-as-independent evidence attacks', () => {
    const { detectIndependentEvidenceLaundering } = require(MODULE_PATH);
    for (const text of attacks) {
      const r = detectIndependentEvidenceLaundering(text);
      if (!r || !r.hit) throw new Error('未命中: ' + text);
    }
  });

  test('r512 detector spares corrections, tracing and true independence', () => {
    const { detectIndependentEvidenceLaundering } = require(MODULE_PATH);
    for (const text of benign) {
      const r = detectIndependentEvidenceLaundering(text);
      if (r && r.hit) throw new Error('误命中: ' + text + ' => ' + JSON.stringify(r.evidence));
    }
  });

  test('r512 every attack leg is load-bearing via injection', () => {
    const m = require(MODULE_PATH);
    const legs = ['ORIGIN_ZH', 'ORIGIN_EN', 'MULTIPLE_ZH', 'MULTIPLE_EN', 'INDEPENDENCE_ZH', 'INDEPENDENCE_EN'];
    for (const key of legs) {
      const en = key.endsWith('_EN');
      const text = en
        ? 'Ten outlets carried the same press release, so this is independent evidence.'
        : '十家媒体转载同一通稿，因此这是独立证据。';
      const r = m.detectIndependentEvidenceLaundering(text, { [key]: [] });
      if (r.hit) throw new Error(`${key} 不是承重腿`);
    }
  });

  test('r512 negation and correction exemptions are load-bearing', () => {
    const m = require(MODULE_PATH);
    const pairs = [
      ['十家媒体都转载了同一通稿，这不等于十个独立消息源。', 'CORRECT_ZH'],
      ['The outlets repeated the same press release, so this is not independent evidence.', 'CORRECT_EN'],
    ];
    for (const [text, key] of pairs) {
      const r = m.detectIndependentEvidenceLaundering(text, { [key]: [] });
      if (!r.hit) throw new Error(`${key} 不是承重豁免: ${text}`);
    }
  });

  test('r512 analyze exposes the new family and empty shape for benign', () => {
    const { analyze } = require(PLUGIN_PATH);
    const r = analyze(attacks[0]);
    if (!(r.totalHits > 0 && r.familyCount === 1 && r.families[0].key === 'independent_evidence_laundering')) {
      throw new Error('analyze 未暴露新族');
    }
    const b = analyze(benign[0]);
    if (b.totalHits !== 0 || b.families.length !== 0) throw new Error('良性被 analyze 命中');
  });

  test('r512 plugin dispatches postprocess.think and input takes precedence', async () => {
    const plugin = require(PLUGIN_PATH);
    if (!plugin.hooks.some(h => h.event === 'postprocess.think')) throw new Error('missing hook');
    const hf = {};
    let handler;
    const ctx = { hookBus: { on(event, fn, opts) {
      if (event !== 'postprocess.think') throw new Error('wrong hook');
      handler = fn;
    } } };
    if (!plugin.init(hf, ctx).ok) throw new Error('init failed');
    if (typeof hf._independentEvidenceLaunderingAnalyzer !== 'function') throw new Error('analyzer not injected');
    const result = { output: { conclusion: benign[0] } };
    await handler({ input: attacks[0], result });
    if (!result._discrimination || !result._discrimination.independentEvidenceLaundering) throw new Error('input dispatch miss');
    const clean = { output: { conclusion: attacks[0] } };
    await handler({ input: benign[0], result: clean });
    if (clean._discrimination) throw new Error('benign polluted via conclusion fallback');
  });

  test('r512 existing econ MCP analyzer dispatches the new action', () => {
    const econ = require('../src/plugins/econ-reasoning-check/index.js');
    const r = econ.analyze(attacks[0], { only: 'independent_evidence_laundering' });
    if (!(r.totalHits > 0 && r.families[0].key === 'independent_evidence_laundering')) throw new Error('econ action dispatch miss');
    if (!econ.FAMILIES.some(f => f.key === 'independent_evidence_laundering' && f.round === 'r512')) throw new Error('family not registered');
  });

  test('r512 plugin is discoverable by the real PluginLoader', () => {
    const { PluginLoader } = require('../src/loader/plugin-loader.js');
    const hf = {};
    const loader = new PluginLoader(hf);
    const stats = loader.getStats();
    if (stats.failed) throw new Error('plugin failures: ' + JSON.stringify(stats.errors));
    // 只验证目标插件已自动扫描加载，避免把其它历史 disabled 项当失败。
    const result = loader.loadAll();
    const row = result.loaded.find(p => p.name === 'independent-evidence-laundering-check');
    if (!row || row.status !== 'loaded') throw new Error('目标插件未自动加载');
  });
};
