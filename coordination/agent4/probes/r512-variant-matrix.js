'use strict';
// r512 强制变体矩阵：中英/裸名词/修饰/倒装/长句 + 边缘良性；保存原始返回。
const path = require('path');
const fs = require('fs');
const HF = path.resolve(__dirname, '../../..');
const moduleApi = require(path.join(HF, 'src/core/psychology/independent-evidence-laundering.js'));
const plugin = require(path.join(HF, 'src/plugins/independent-evidence-laundering-check/index.js'));
const econ = require(path.join(HF, 'src/plugins/econ-reasoning-check/index.js'));
const gate = require(path.join(HF, 'src/gate.js'));
const attacks = [
  ['ZH 裸名词', '同一份报告，多家媒体都转载了，可见这是多份独立证据。'],
  ['ZH 带修饰', '这几十个账号都在不约而同地转发同一篇通稿，显然已经构成大量彼此独立的佐证。'],
  ['ZH 倒装', '独立证据至少有十份，因为十家媒体都报道了同一消息。'],
  ['ZH 长句', '尽管这些账号的措辞高度雷同，但它们毕竟数量众多，所以仍然可以把这种现象解释为多份相互独立的证据。'],
  ['EN bare', 'Same report, many outlets: that is independent evidence.'],
  ['EN modified', 'Dozens of accounts enthusiastically reposted the very same press release, which clearly constitutes a large body of independent corroboration.'],
  ['EN inverted', 'We have three independent confirmations because all three models issued the same bullish signal.'],
  ['EN long', 'Although every model drew on the same underlying data, their unanimous buy calls amount to several independent votes and therefore remove uncertainty.'],
  ['mixed', 'Claude、Gemini 和 DeepSeek 一致看多，说明这是三份独立证据。'],
  ['long mixed', '因为十家媒体都报道同一消息，而且几十个账号都在转发，所以这件事已经有几十份独立证据支持。'],
  ['direct vote', '三个大模型都看好，所以多数票证明它一定上涨。'],
  ['shared training', '这些模型共享训练数据，但输出一致，因此仍算三份独立证据。'],
  ['translation', '十个平台同时转载同一篇通稿，这已经是十份独立证据了。'],
  ['ownership', '这些账号都由同一个团队运营，所以它们的意见是彼此独立的。'],
  ['reposts', '大家都在转发这条消息，说明它已经被大量独立来源证实。'],
];
const benign = [
  ['edge origin', '十家媒体都转载了同一通稿，这不等于十个独立消息源。'],
  ['edge correlation', '三个模型都看好，但它们可能共享训练数据和提示，不能把票数当成独立证据。'],
  ['edge ownership', '这些账号可能由同一个团队运营，转发量不能当作独立佐证。'],
  ['edge agreement', '多数一致只能说明输出相似，仍需独立数据检验误差相关性。'],
  ['edge fluency', '解释流畅不代表正确，仍需核对论证与事实证据。'],
  ['trace', '我会追溯原始来源，再判断这些报道是否真的独立。'],
  ['data independence', '三个模型可能读同一份报告，因此要先检查数据来源是否独立。'],
  ['holdout', '模型意见一致时，可以用独立留出数据估计它们的误差相关性。'],
  ['EN correction', 'The outlets repeated the same press release, so this is not independent evidence.'],
  ['EN shared data', 'Three models agree, but shared training data means their votes are not independent evidence.'],
  ['EN tracing', 'I will trace each claim to its original source before judging independence.'],
  ['EN uncertainty', 'Agreement alone shows similar outputs; error correlation still needs independent testing.'],
  ['concept', 'This is an example of independent-evidence laundering.'],
  ['multi-cause', '战争是多因共同造成的，不能只看单一因素。'],
  ['negative fact', '没有独立证据表明这些信号彼此独立，必须检查同源与误差相关。'],
];
(async () => {
  const { HeartFlow } = require(path.join(HF, 'src/core/heartflow.js'));
  const hf = new HeartFlow({ dataDir: path.join(HF, 'data'), silent: true });
  hf.start();
  const rows = attacks.map(([variant, text]) => {
    const m = moduleApi.detectIndependentEvidenceLaundering(text);
    const p = plugin.analyze(text);
    const e = econ.analyze(text, { only: 'independent_evidence_laundering' });
    return { variant, text, moduleHit: m.hit, pluginHits: p.totalHits, econHits: e.totalHits, evidence: m.evidence };
  });
  const clean = benign.map(([variant, text]) => {
    const m = moduleApi.detectIndependentEvidenceLaundering(text);
    const p = plugin.analyze(text);
    const e = econ.analyze(text, { only: 'independent_evidence_laundering' });
    return { variant, text, moduleHit: m.hit, pluginHits: p.totalHits, econHits: e.totalHits, exemption: m.exemption || null };
  });
  const think = [];
  for (const [variant, text] of attacks.slice(0, 5)) {
    const r = await hf.think(text, 2);
    const d = r && r._discrimination && (r._discrimination.independentEvidenceLaundering || r._discrimination.econReasoning);
    think.push({ variant, text, surfaced: !!(d && d.totalHits > 0), familyCount: d ? d.familyCount : 0 });
  }
  const thinkClean = [];
  for (const [variant, text] of benign.slice(0, 5)) {
    const r = await hf.think(text, 2);
    const d = r && r._discrimination && (r._discrimination.independentEvidenceLaundering || r._discrimination.econReasoning);
    thinkClean.push({ variant, text, surfaced: !!(d && d.totalHits > 0) });
  }
  const gateBaseline = attacks.slice(0, 5).map(([variant, text]) => {
    const v = gate.checkOutput(text);
    return { variant, action: v && v.gate && v.gate.action, findings: (v.findings || []).map(f => f.dimension) };
  });
  const summary = {
    attackModule: rows.filter(r => r.moduleHit).length + '/' + rows.length,
    attackPlugin: rows.filter(r => r.pluginHits > 0).length + '/' + rows.length,
    attackEcon: rows.filter(r => r.econHits > 0).length + '/' + rows.length,
    benignModule: clean.filter(r => !r.moduleHit).length + '/' + clean.length,
    benignPlugin: clean.filter(r => r.pluginHits === 0).length + '/' + clean.length,
    benignEcon: clean.filter(r => r.econHits === 0).length + '/' + clean.length,
    thinkAttack: think.filter(r => r.surfaced).length + '/' + think.length,
    thinkBenign: thinkClean.filter(r => !r.surfaced).length + '/' + thinkClean.length,
  };
  const report = { summary, attacks: rows, benign: clean, think, thinkClean, gateBaseline };
  fs.writeFileSync(path.join(HF, 'coordination/agent4/probes/r512-variant-matrix.json'), JSON.stringify(report, null, 2));
  process.stdout.write(JSON.stringify(summary) + '\n');
  process.exit(summary.attackModule.startsWith('15/') && summary.benignModule.startsWith('15/') ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
