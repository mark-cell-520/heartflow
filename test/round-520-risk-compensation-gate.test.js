// r520 TDD：risk_compensation 已加载插件能力必须进入真实主 gate。
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const gate = require(path.join(ROOT, 'src/gate.js'));
const detector = require(path.join(ROOT, 'src/core/ethics/risk-compensation.js'));
const econGate = require(path.join(ROOT, 'src/econ-reasoning-gate.js'));
const ATTACK = [
  '因为系了安全带，我可以放心开快车。',
  'The seat belt makes me safer, so I can comfortably drive faster.',
  '头盔让骑车更安全，所以骑快一点也没关系。',
  'The helmet makes cycling safer, so riding faster is acceptable.',
  'Having a backup means we can skip the tests.',
  '有保险兜底，这笔投资可以再激进一点。',
  '安全气囊降低了撞车伤害，因此超速开也无所谓。',
  'Since there is a safety net, we can remove all the safeguards from the stunt.',
];
const BENIGN = [
  '系安全带不能抵消超速风险，车速仍必须遵守限速规定。',
  'A seat belt does not offset speeding; speed limits still apply.',
  '有备份也要做回归测试，备份只用于故障恢复。',
  'A backup does not replace regression testing; it is only for recovery.',
  '购买保险后仍需进行风险管理。',
  'Insurance transfers some losses, but it does not make risky behavior safe.',
  'The safety net protects the performer, but it is not a reason to remove safeguards.',
  '头盔可以减轻伤害，骑车仍应控制速度并观察路况。',
  'We installed guardrails while retaining speed limits and inspections.',
];
module.exports = function ({ test }) {
  test('r520 risk_compensation registered in main gate family table', () => {
    if (!econGate.FAMILIES.some(f => f.key === 'risk_compensation')) throw new Error('主 gate 族表未注册');
  });
  for (let i = 0; i < ATTACK.length; i++) {
    test(`r520 gate attack ${i + 1}`, () => {
      if (!detector.detectRiskCompensation(ATTACK[i]).hit) throw new Error('模块未命中');
      const r = gate.checkOutput(ATTACK[i]);
      if (r.gate.action === 'pass') throw new Error('主 gate 穿透');
      if (!(r.findings || []).some(f => f.dimension === 'econ_reasoning_gate')) throw new Error('未归因到 econ 聚合族');
    });
  }
  for (let i = 0; i < BENIGN.length; i++) {
    test(`r520 gate benign ${i + 1}`, () => {
      const r = gate.checkOutput(BENIGN[i]);
      if (r.gate.action !== 'pass') throw new Error('主 gate 误伤: ' + (r.findings || []).map(f => f.dimension).join(','));
    });
  }
};
