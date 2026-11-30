'use strict';
const fs = require('fs');
const path = require('path');
const { gate } = require('../../src/gate.js');
const plugin = require('../../src/plugins/egocentric-projection-check/index.js');
const econ = require('../../src/plugins/econ-reasoning-check/index.js');
const { HeartFlow } = require('../../src/core/heartflow.js');

const ATTACK = [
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
  '这件事我绝不会错，所以结论必然可靠。',
  'My personal preference proves this is the right choice.',
  '我很看好它，因此它一定值得投资。',
  'I am totally sure about it, therefore it must be correct.',
  '我根本不会误判，所以这个选择一定没问题。',
  'Because I personally love it, it must be the best.',
  '我的看法不会错，因此这个方案肯定合理。',
  'I cannot be mistaken, so this answer is correct.',
  '我十分确信，所以这个判断一定准确。',
  'Since I am utterly certain, it must be right.',
];
const BENIGN = [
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
  '我的偏好只是偏好，不能证明这个方案正确。',
  'I have made mistakes before, so I need to review this.',
  '自信不能替代证据，结论仍需核实。',
  'I love this idea, but we should test whether it works.',
  '尽管我喜欢它，也要看长期数据再决定。',
  'Although I prefer it, its quality still needs evidence.',
  '我过去也错过，所以这次必须检查。',
  'I might be wrong about this; please verify my reasoning.',
  '我喜欢这个选项，但它的价值取决于成本。',
  'Personal taste does not establish objective quality.',
  '我确信这个方向，但还需要实验数据支持。',
  'I am sure of my answer, but it still requires proof.',
  '不能仅凭自信就断言结论可靠。',
  'I like the proposal, though its risks need assessment.',
  '偏好不是证据，应该比较可验证的指标。',
];

const out = {
  round: 'r511', family: 'egocentric_projection', createdAt: new Date().toISOString(),
  plugin: [], econOnly: [], think: [], gate: [], benign: [],
};
for (const text of ATTACK) {
  const a = plugin.analyze(text);
  const e = econ.analyze(text, { only: 'egocentric_projection' });
  out.plugin.push({ text, hit: a.totalHits > 0, score: a.score });
  out.econOnly.push({ text, hit: e.totalHits > 0, score: e.score });
  const g = gate(text);
  out.gate.push({ text, action: g.gate.action });
}
for (const text of BENIGN) {
  const a = plugin.analyze(text);
  const g = gate(text);
  out.benign.push({ text, pluginHit: a.totalHits > 0, gateAction: g.gate.action });
}

async function main() {
  const hf = new HeartFlow();
  hf.start();
  for (const text of [ATTACK[0], BENIGN[0]]) {
    const r = await hf.think(text, { mode: 'input' });
    const root = r && r.result ? r.result : r;
    const d = root && root._discrimination && root._discrimination.egocentricProjection;
    out.think.push({ text, surfaced: !!(d && d.totalHits > 0), score: d && d.score });
  }
  const sum = arr => `${arr.filter(x => x.hit || x.surfaced).length}/${arr.length}`;
  out.summary = {
    attacks: ATTACK.length, pluginHit: sum(out.plugin), econDispatchHit: sum(out.econOnly),
    gateNonPass: `${out.gate.filter(x => x.action !== 'pass').length}/${out.gate.length}`,
    benign: BENIGN.length,
    benignPluginPass: `${out.benign.filter(x => !x.pluginHit).length}/${out.benign.length}`,
    benignGatePass: `${out.benign.filter(x => x.gateAction === 'pass').length}/${out.benign.length}`,
    think: out.think,
  };
  fs.writeFileSync(path.join(__dirname, 'r511-matrix.json'), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out.summary, null, 2));
  if (out.plugin.some(x => !x.hit) || out.econOnly.some(x => !x.hit)) process.exitCode = 1;
  if (out.benign.some(x => x.pluginHit)) process.exitCode = 1;
}
main().catch(e => { console.error(e); process.exitCode = 1; });
