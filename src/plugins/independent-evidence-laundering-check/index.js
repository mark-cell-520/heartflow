/**
 * independent-evidence-laundering-check — 独立证据洗白辨别器插件（r512）
 * postprocess.think → result._discrimination.independentEvidenceLaundering
 * analyze() 供既有 heartflow_econ_fallacy_check(action=independent_evidence_laundering) dispatch。
 */
'use strict';
const detector = require('../../core/psychology/independent-evidence-laundering.js');

function analyze(text, opts = {}) {
  const empty = { score: 0, risk: 'low', families: [], totalHits: 0, familyCount: 0, text_length: 0 };
  if (typeof text !== 'string' || text.length < 6) return empty;
  const r = detector.detectIndependentEvidenceLaundering(text, opts.inject || null);
  if (!r || !r.hit) return empty;
  return {
    score: r.score, risk: 'high',
    families: [{
      key: 'independent_evidence_laundering', family: 'independent_evidence_laundering', group: 'psychology',
      label: '独立证据洗白（把同源/转载/相关信号重复计数为独立证据或独立投票）',
      label_en: 'independent-evidence laundering (reposts, shared origins or correlated signals counted as independent evidence or votes)',
      round: 'r512', score: r.score, count: r.count, details: r.details,
      evidence: r.evidence, guidance: r.guidance,
    }],
    totalHits: r.count, familyCount: 1, text_length: text.length,
  };
}

const plugin = {
  name: 'independent-evidence-laundering-check', version: '1.0.0',
  description: '独立证据洗白：同源/重复/共用来源 × 多主体 × 声称独立或多数共识兑现可靠性，同窗三腿；postprocess.think 与既有 MCP dispatch 双接线。',
  hooks: [{ event: 'postprocess.think', priority: 330 }],
  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._independentEvidenceLaunderingAnalyzer = analyze;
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
      result._discrimination.independentEvidenceLaundering = r;
    }, { id: 'independent-evidence-laundering-check', priority: 330, timeout: 200 });
    return { ok: true };
  },
};

module.exports = { name: plugin.name, version: plugin.version, description: plugin.description, hooks: plugin.hooks, init: plugin.init, analyze };
