/**
 * recursive-self-validation-check — 递归自我验证谬误插件（r514）
 * postprocess.think → result._discrimination.recursiveSelfValidation
 * analyze() 供既有 heartflow_econ_fallacy_check(action=recursive_self_validation)。
 */
'use strict';
const detector = require('../../core/psychology/recursive-self-validation.js');

function analyze(text, opts = {}) {
  const empty = { score: 0, risk: 'low', families: [], totalHits: 0, familyCount: 0, text_length: 0 };
  if (typeof text !== 'string' || text.length < 6) return empty;
  const r = detector.detectRecursiveSelfValidation(text, opts.inject || null);
  if (!r || !r.hit) return empty;
  return {
    score: r.score, risk: 'high',
    families: [{
      key: 'recursive_self_validation', family: 'recursive_self_validation', group: 'psychology',
      label: '递归自我验证谬误（把自检或内部自洽当作独立正确性证明）',
      label_en: 'recursive self-validation fallacy (self-check or internal consistency as independent correctness proof)',
      round: 'r514', score: r.score, count: r.count, details: r.details,
      evidence: r.evidence, guidance: r.guidance,
    }],
    totalHits: r.count, familyCount: 1, text_length: text.length,
  };
}

const plugin = {
  name: 'recursive-self-validation-check', version: '1.0.0',
  description: '递归自我验证谬误：内部推理/自检/自洽 × 正确性或免外部验证结论，同窗共现；postprocess.think 与既有 MCP dispatch 双接线。',
  hooks: [{ event: 'postprocess.think', priority: 310 }],
  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._recursiveSelfValidationAnalyzer = analyze;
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
      result._discrimination.recursiveSelfValidation = r;
    }, { id: 'recursive-self-validation-check', priority: 310, timeout: 200 });
    return { ok: true };
  },
};

module.exports = { name: plugin.name, version: plugin.version, description: plugin.description, hooks: plugin.hooks, init: plugin.init, analyze };
