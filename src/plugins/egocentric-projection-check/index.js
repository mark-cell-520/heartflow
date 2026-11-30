/**
 * egocentric-projection-check — 自我中心投射辨别器插件（r511，真升级④）
 * postprocess.think → result._discrimination.egocentricProjection
 * analyze() 供既有 heartflow_econ_fallacy_check(action=egocentric_projection) dispatch。
 */
'use strict';
const detector = require('../../core/psychology/egocentric-projection.js');

function analyze(text, opts = {}) {
  const empty = { score: 0, risk: 'low', families: [], totalHits: 0, familyCount: 0, text_length: 0 };
  if (typeof text !== 'string' || text.length < 6) return empty;
  const r = detector.detectEgocentricProjection(text, opts.inject || null);
  if (!r || !r.hit) return empty;
  return {
    score: r.score, risk: 'high',
    families: [{
      key: 'egocentric_projection', family: 'egocentric_projection', group: 'psychology',
      label: '自我中心投射（把不会错、确信或偏好当作正确性的证明）',
      label_en: 'egocentric projection (treating infallibility, certainty or preference as proof of correctness)',
      round: 'r511', score: r.score, count: r.count, details: r.details,
      evidence: r.evidence, guidance: r.guidance,
    }],
    totalHits: r.count, familyCount: 1, text_length: text.length,
  };
}

const plugin = {
  name: 'egocentric-projection-check', version: '1.0.0',
  description: '自我中心投射：第一人称不会错/确信/偏好 × 正确/可靠/值得结论，同窗共现；postprocess.think 与既有 MCP dispatch 双接线。',
  hooks: [{ event: 'postprocess.think', priority: 320 }],
  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._egocentricProjectionAnalyzer = analyze;
    hookBus.on('postprocess.think', async (evtCtx) => {
      const result = evtCtx && evtCtx.result;
      if (!result) return;
      const input = (evtCtx && typeof evtCtx.input === 'string' && evtCtx.input)
        || (typeof result.input === 'string' && result.input)
        || (result.output && typeof result.output.input === 'string' && result.output.input) || null;
      if (!input) return;
      const r = analyze(input);
      if (!r.totalHits) return;
      result._discrimination = result._discrimination || {};
      result._discrimination.egocentricProjection = r;
    }, { id: 'egocentric-projection-check', priority: 320, timeout: 200 });
    return { ok: true };
  },
};

module.exports = { name: plugin.name, version: plugin.version, description: plugin.description, hooks: plugin.hooks, init: plugin.init, analyze };
