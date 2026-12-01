/**
 * visual-observation-completion-proof-check — 视觉观察完成证明辨别器插件（r513）
 * postprocess.think → result._discrimination.visualObservationCompletionProof
 * analyze() 供既有 heartflow_econ_fallacy_check(action=visual_observation_completion_proof) dispatch。
 */
'use strict';
const detector = require('../../core/psychology/visual-observation-completion-proof.js');
function analyze(text, opts = {}) {
  const empty = { score: 0, risk: 'low', families: [], totalHits: 0, familyCount: 0, text_length: 0 };
  if (typeof text !== 'string' || text.length < 6) return empty;
  const r = detector.detectVisualObservationCompletionProof(text, opts.inject || null);
  if (!r || !r.hit) return empty;
  return {
    score: r.score, risk: 'high',
    families: [{
      key: 'visual_observation_completion_proof', family: 'visual_observation_completion_proof', group: 'psychology',
      label: '视觉观察完成证明谬误（截图/界面/点击/无报错 ≠ 持久写入或任务完成）',
      label_en: 'visual-observation completion proof (screen observation or click treated as durable-state proof)',
      round: 'r513', score: r.score, count: r.count, details: r.details,
      evidence: r.evidence, guidance: r.guidance,
    }],
    totalHits: r.count, familyCount: 1, text_length: text.length,
  };
}
const plugin = {
  name: 'visual-observation-completion-proof-check', version: '1.0.0',
  description: '视觉观察完成证明：界面观察/动作 × 持久状态或任务结果 × 完成证明，三腿同窗；postprocess.think 与既有 MCP dispatch 双接线。',
  hooks: [{ event: 'postprocess.think', priority: 331 }],
  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._visualObservationCompletionProofAnalyzer = analyze;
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
      result._discrimination.visualObservationCompletionProof = r;
    }, { id: 'visual-observation-completion-proof-check', priority: 331, timeout: 200 });
    return { ok: true };
  },
};
module.exports = { name: plugin.name, version: plugin.version, description: plugin.description, hooks: plugin.hooks, init: plugin.init, analyze };
