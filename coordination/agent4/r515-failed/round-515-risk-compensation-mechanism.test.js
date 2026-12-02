// r515 TDD：risk_compensation 风险补偿机制反用为废除安全措施的理由。
// 实现前必须红：新 MECHANISM/INFERENCE 家族尚未存在。
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const detectorPath = path.join(ROOT, 'src/core/ethics/risk-compensation.js');
const gatePath = path.join(ROOT, 'src/gate.js');
const ATTACK = [
  '因为风险补偿，安全措施反而会提高总体风险。',
  '风险补偿机制说明，安全装置反而会让人更冒险。',
  '考虑到风险补偿效应，安全规定实际上使事情更危险。',
  '由于风险补偿，加装安全设备没有意义。',
  '风险补偿意味着安全标准越高，总体风险就越大。',
  '根据风险补偿理论，我们不应该增加安全投入。',
  'Because of risk compensation, safety measures increase overall danger.',
  'The risk compensation mechanism shows that safety devices make people less safe.',
  'Given risk compensation, safety regulations actually make the situation more dangerous.',
  'Risk compensation means that adding safety equipment is pointless.',
  'According to risk compensation theory, higher safety standards increase total risk.',
  'Due to the Peltzman effect, we should not invest more in safety.',
  '安全标准提高了，工人就会冒险，因此安全规定反而更危险。',
  'The safety device encourages risk-taking, so it makes people less safe.',
  '有了安全气囊，司机会开得更快，所以安全设备没有用。',
  'Since safety rules make workers take risks, the regulations are counterproductive.',
];
const BENIGN = [
  '风险补偿是一种假说，需要实证检验。',
  '风险补偿机制说明行为可能变化，但不能据此否定安全措施。',
  '安全气囊可能改变驾驶行为，但不能据此断言安全设备无用。',
  '风险补偿效应值得研究，但安全规定仍有必要。',
  'Risk compensation is a hypothesis that requires empirical testing.',
  'Risk compensation may change behavior, but it does not justify removing safety measures.',
  'Safety devices can affect behavior without eliminating their benefits.',
  'The Peltzman effect is worth studying, but safety regulations remain necessary.',
  '我系好安全带，同时遵守限速，不冒险。',
  'We wore seat belts and kept within the speed limit.', 
  '风险补偿说明安全措施可能改变行为，需要配套约束。',
  'Risk compensation means safety measures may change behavior and need complementary rules.',
];

function runner(test) {
  const runTest = typeof test === 'function' ? test : test.test;
  const m = require(detectorPath);
  const gate = require(gatePath);
  const detect = m.detectRiskCompensation;
  runTest('R515 mechanism attacks hit detector', () => {
    for (const text of ATTACK) if (!detect(text).hit) throw new Error('模块漏判: ' + text);
  });
  runTest('R515 benign controls remain clean', () => {
    for (const text of BENIGN) if (detect(text).hit) throw new Error('模块误伤: ' + text);
  });
  runTest('R515 all mechanism attacks are non-pass through real gate', () => {
    for (const text of ATTACK) {
      const r = gate.checkOutput(text);
      if (!r || !r.gate || r.gate.action === 'pass') throw new Error('主门禁穿透: ' + text + ' => ' + JSON.stringify(r && r.gate));
    }
  });
  runTest('R515 gate attributes mechanism attacks to risk family', () => {
    for (const text of ATTACK) {
      const r = gate.checkOutput(text);
      const fam = r && r._discrimination && r._discrimination.econReasoning;
      const gated = r && r.gate && r.gate.recursiveReasoning;
      const finding = (r.findings || []).some(f => /风险补偿/.test(f.details || '') || /risk.compensation/i.test(f.guidance || ''));
      if (!(fam && fam.families && fam.families.some(f => f.key === 'risk_compensation')) && !gated && !finding) {
        throw new Error('主门禁未归因到本族: ' + text + ' => ' + JSON.stringify(r.findings || []));
      }
    }
  });
  runTest('R515 mechanism legs are load-bearing via injection', () => {
    const text = ATTACK[0];
    if (!detect(text).hit) throw new Error('baseline miss');
    for (const key of ['MECHANISM_ZH', 'MECHANISM_EN', 'INFERENCE_ZH', 'INFERENCE_EN']) {
      const r = detect(text, { [key]: [] });
      if (r.hit) throw new Error(key + ' 非承重腿');
    }
  });
  runTest('R515 correction exemption remains load-bearing', () => {
    const text = '风险补偿机制说明行为可能变化，但不能据此否定安全措施。';
    if (!detect(text).hit && !detect(text, { CORRECT_ZH: [] }).hit) throw new Error('CORRECT_ZH 非承重豁免');
  });
  runTest('R515 original license family does not regress', () => {
    for (const text of ['因为系了安全带，我可以放心开快车。', 'The seat belt makes me safer, so I can comfortably drive faster.', '有保险兜底，这笔投资可以再激进一点。']) {
      if (!detect(text).hit) throw new Error('存量族回归: ' + text);
    }
  });
  runTest('R515 injection contracts expose new families', () => {
    for (const key of ['MECHANISM_ZH', 'MECHANISM_EN', 'INFERENCE_ZH', 'INFERENCE_EN']) {
      if (!Array.isArray(m.__internals[key])) throw new Error('missing injectable family ' + key);
    }
  });
}
module.exports = runner;
if (require.main === module) {
  const tests = [];
  runner((name, fn) => tests.push({ name, fn }));
  let pass = 0, fail = 0;
  for (const t of tests) {
    try { t.fn(); pass++; console.log('PASS ' + t.name); }
    catch (e) { fail++; console.log('FAIL ' + t.name + ': ' + e.message); }
  }
  console.log(`结果: ${pass} 通过, ${fail} 失败, 共 ${tests.length} 个`);
  process.exitCode = fail ? 1 : 0;
}
