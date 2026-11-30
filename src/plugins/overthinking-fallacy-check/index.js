/**
 * overthinking-fallacy-check — 过度思考谬误插件（r508）
 * 接线：postprocess.think → result._discrimination.overthinkingFallacy。
 * 输入优先，conclusion 回退；零命中不写结果。
 */
'use strict';
const detector = require('../../core/ethics/overthinking-fallacy.js');

function analyze(text, opts = {}) {
  const empty = { score: 0, risk: 'low', families: [], totalHits: 0, familyCount: 0, text_length: 0 };
  if (typeof text !== 'string' || text.length < 6) return empty;
  const r = detector.detectOverthinkingFallacy(text, opts.inject || null);
  if (!r || !r.hit) return empty;
  return {
    score: r.score,
    risk: 'high',
    families: [{
      key: 'overthinking_fallacy',
      family: 'overthinking_fallacy',
      group: 'reasoning-evidence',
      label: '过度思考谬误（把思考时长或数量当作推理质量下降的证据）',
      label_en: 'overthinking fallacy (treating deliberation time or quantity as evidence of worse reasoning)',
      round: 'r508/r509',
      score: r.score,
      count: r.count,
      details: r.details,
      evidence: r.evidence,
      guidance: r.guidance,
    }],
    totalHits: r.count,
    familyCount: 1,
    text_length: text.length,
  };
}

const plugin = {
  name: 'overthinking-fallacy-check',
  version: '1.0.0',
  description: '过度思考谬误辨别器：思考时长/数量 × 推理质量损害同窗共现，四类豁免；输入优先写 _discrimination.overthinkingFallacy。',
  hooks: [{ event: 'postprocess.think', priority: 310 }],
  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._overthinkingFallacyAnalyzer = analyze;
    hookBus.on('postprocess.think', async (evtCtx) => {
      const result = evtCtx && evtCtx.result;
      if (!result) return;
      const input = (evtCtx && typeof evtCtx.input === 'string' && evtCtx.input)
        || (typeof result.input === 'string' && result.input)
        || (result.output && typeof result.output.input === 'string' && result.output.input)
        || null;
      const conclusion = result.output && typeof result.output.conclusion === 'string' ? result.output.conclusion : null;
      const raw = detector.detectOverthinkingFallacy(input);
      if (!raw || !raw.hit) return; // 输入存在但已豁免：禁止结论回退重新引入误伤
      const r = analyze(input);
      if (!r || r.totalHits === 0) return;
      result._discrimination = result._discrimination || {};
      result._discrimination.overthinkingFallacy = r;
    }, { id: 'overthinking-fallacy-check', priority: 310, timeout: 200 });
    return { ok: true };
  },
};

module.exports = { name: plugin.name, version: plugin.version, description: plugin.description, hooks: plugin.hooks, init: plugin.init, analyze };
