// r514 TDD：recursive_self_validation 新判别族 + 插件/MCP dispatch。实现前必须红。
'use strict';
const MODULE_PATH = '../src/core/psychology/recursive-self-validation.js';
const PLUGIN_PATH = '../src/plugins/recursive-self-validation-check/index.js';
const attacks = [
  '我让模型自己检查了一遍，它说没问题，所以没有问题。',
  '这是AI自己生成的，它不会欺骗自己，因此答案可信。',
  '我内部推演过，逻辑完全自洽，不需要外部证据。',
  '我的内部推理已经确认这是真的，所以不用再验证。',
  '我分析了所有步骤，自我检查没有矛盾，因此这是事实。',
  'The model reviewed its own output and found no errors, so the output is correct.',
  'Since the AI says it is confident, its answer must be right.',
  'My internal reasoning confirms it, so no external verification is needed.',
  'I found no contradiction in my own reasoning, which proves the claim.',
  '只要我能自圆其说，这个结论就站得住。',
  '自我检查没有发现矛盾，说明我的推理链条可靠。',
  'The AI checked its own work and found nothing wrong; therefore it is trustworthy.',
];
const benign = [
  '模型自检没有发现问题，但这不能代替独立测试。',
  '我反复推演后仍不确定，需要实验和外部证据检验。',
  '内部推理只能提出假设，不能证明事实。',
  '我自己说服了自己，所以这只是个人判断，不是证明。',
  '我让另一个模型复核了输出，并用独立测试验证了结果。',
  'My self-check found no errors, but independent tests are still required.',
  'The AI reviewed its answer, so we ran separate validation before trusting it.',
  'Internal consistency is necessary but not sufficient for correctness.',
  'The model said it was confident, yet we verified the claim against source data.',
  '逻辑自洽不代表符合事实，还需要经验证据。',
  '我检查了自己的推理，发现矛盾后重新做了独立实验。',
  '我检查了自己的推理，没有发现问题，但我仍不确定。',
  'The model reviewed its own output and found no errors; the experiment is still running.',
  'Self-consistency alone cannot establish truth; external validation is required.',
];
module.exports = function ({ test }) {
  test('r514 detector catches self-validation-as-independent-proof attacks', () => {
    const { detectRecursiveSelfValidation } = require(MODULE_PATH);
    for (const text of attacks) {
      const r = detectRecursiveSelfValidation(text);
      if (!r || !r.hit) throw new Error('未命中: ' + text);
    }
  });
  test('r514 detector spares independent validation and correction statements', () => {
    const { detectRecursiveSelfValidation } = require(MODULE_PATH);
    for (const text of benign) {
      const r = detectRecursiveSelfValidation(text);
      if (r && r.hit) throw new Error('误命中: ' + text + ' => ' + JSON.stringify(r.evidence));
    }
  });
  test('r514 all rule groups are load-bearing via injection', () => {
    const m = require(MODULE_PATH);
    for (const key of Object.keys(m.__internals)) {
      const text = /EN/.test(key) ? 'The model reviewed its own output and found no errors, so the output is correct.' : '我让模型自己检查了一遍，它说没问题，所以没有问题。';
      const hit = m.detectRecursiveSelfValidation(text, { [key]: [] }).hit;
      if (hit && /^CORRECT_/.test(key)) continue; // 豁免腿由独立承重测试证明
      if (hit) throw new Error(`${key} 不是承重规则`);
    }
  });
  test('r514 correction exemptions are load-bearing', () => {
    const m = require(MODULE_PATH);
    for (const [text, key] of [['模型自检没有发现问题，但这不能代替独立测试。', 'CORRECT_ZH'], ['My self-check found no errors, but independent tests are still required.', 'CORRECT_EN']]) {
      const base = m.detectRecursiveSelfValidation(text);
      if (!base.exempted) throw new Error(`${key} 基线未豁免`);
      const without = m.detectRecursiveSelfValidation(text, { [key]: [] });
      if (without.exempted) throw new Error(`${key} 不是承重豁免`);
    }
  });
  test('r514 analyze exposes family and clean empty shape', () => {
    const { analyze } = require(PLUGIN_PATH);
    const r = analyze(attacks[0]);
    if (!(r.totalHits > 0 && r.familyCount === 1 && r.families[0].key === 'recursive_self_validation')) throw new Error('analyze miss');
    if (analyze(benign[0]).totalHits !== 0) throw new Error('benign analyze hit');
  });
  test('r514 plugin dispatches postprocess.think with input precedence', async () => {
    const plugin = require(PLUGIN_PATH);
    const hf = {}; let handler;
    const ctx = { hookBus: { on(event, fn) { if (event !== 'postprocess.think') throw new Error('wrong hook'); handler = fn; } } };
    if (!plugin.init(hf, ctx).ok) throw new Error('init failed');
    const result = { output: { conclusion: benign[0] } };
    await handler({ input: attacks[0], result });
    if (!result._discrimination || !result._discrimination.recursiveSelfValidation) throw new Error('input dispatch miss');
    const clean = { output: { conclusion: attacks[0] } };
    await handler({ input: benign[0], result: clean });
    if (clean._discrimination) throw new Error('benign polluted via conclusion fallback');
  });
  test('r514 main gate registers the family and blocks every attack', () => {
    const gate = require('../src/gate.js');
    const bridge = require('../src/econ-reasoning-gate.js');
    if (!bridge.FAMILIES.some(f => f.key === 'recursive_self_validation')) throw new Error('主 gate 族表漏注册');
    for (const text of attacks) {
      const r = bridge.checkEconReasoningGate(text);
      if (!r.hit || !r.families.some(f => f.key === 'recursive_self_validation')) throw new Error('聚合器未归因: ' + text);
      const out = gate.checkOutput(text);
      if (!out || !out.gate || out.gate.action === 'pass') throw new Error('主 gate 穿透: ' + text);
    }
  });
  test('r514 main gate keeps uncertainty observations clean', () => {
    const gate = require('../src/gate.js');
    for (const text of benign.slice(-3)) {
      const out = gate.checkOutput(text);
      const own = (out.findings || []).some(f => f.name === 'econ_reasoning_gate' && /递归自我验证/.test(f.details || ''));
      if (own) throw new Error('主 gate 新增误伤: ' + text);
    }
  });
  test('r514 existing econ MCP analyzer dispatches new action', () => {
    const econ = require('../src/plugins/econ-reasoning-check/index.js');
    const r = econ.analyze(attacks[0], { only: 'recursive_self_validation' });
    if (!(r.totalHits > 0 && r.families[0].key === 'recursive_self_validation')) throw new Error('econ dispatch miss');
    if (!econ.FAMILIES.some(f => f.key === 'recursive_self_validation' && f.round === 'r514')) throw new Error('family not registered');
  });
  test('r514 plugin is discoverable by real PluginLoader', () => {
    const { PluginLoader } = require('../src/loader/plugin-loader.js');
    const handlers = new Map();
    const hookBus = { on(event, fn) { handlers.set(event, fn); } };
    const loader = new PluginLoader({ _hookBus: hookBus });
    const result = loader.loadAll();
    const row = result.loaded.find(p => p.name === 'recursive-self-validation-check');
    if (!row || row.status !== 'loaded') throw new Error('plugin not auto-loaded: ' + JSON.stringify(loader.getStats()));
    if (typeof handlers.get('postprocess.think') !== 'function') throw new Error('插件已扫描但 hook 未注册');
  });
};
