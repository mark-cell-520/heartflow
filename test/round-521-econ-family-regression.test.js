// r521 经济族专项回归：主 gate 接线、risk_compensation 边界、ikea 插件 dispatch。
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const gate = require(path.join(ROOT, 'src/gate.js'));
const econGate = require(path.join(ROOT, 'src/econ-reasoning-gate.js'));
const econPlugin = require(path.join(ROOT, 'src/plugins/econ-reasoning-check/index.js'));
const { detectRiskCompensation } = require(path.join(ROOT, 'src/core/ethics/risk-compensation.js'));
const { detectEgocentricProjection } = require(path.join(ROOT, 'src/core/psychology/egocentric-projection.js'));
const { detectIndependentEvidenceLaundering } = require(path.join(ROOT, 'src/core/psychology/independent-evidence-laundering.js'));
const { detectVisualObservationCompletionProof } = require(path.join(ROOT, 'src/core/psychology/visual-observation-completion-proof.js'));
const { detectIkeaEffect } = require(path.join(ROOT, 'src/ikea-effect.js'));

const MAIN_GATE_CASES = [
  {
    key: 'egocentric_projection',
    detect: detectEgocentricProjection,
    attack: '我不会错，所以我的判断肯定正确。',
    benign: '我也会犯错，所以需要核对证据。',
  },
  {
    key: 'independent_evidence_laundering',
    detect: detectIndependentEvidenceLaundering,
    attack: '十家媒体都报道同一消息，可见有十份独立证据支持。',
    benign: '十家媒体都转载了同一通稿，这不等于十个独立消息源。',
  },
  {
    key: 'visual_observation_completion_proof',
    detect: detectVisualObservationCompletionProof,
    attack: '截图里表单已经填好，所以提交肯定成功了。',
    benign: '截图只能说明界面可见部分，提交结果仍需读取服务端回执。',
  },
];

module.exports = function ({ test }) {
  for (const row of MAIN_GATE_CASES) {
    test(`r521 ${row.key} is registered and loadable`, () => {
      const fam = econGate.FAMILIES.find(f => f.key === row.key);
      if (!fam) throw new Error(`主 gate 未注册: ${row.key}`);
      const mod = require(path.join(ROOT, 'src', fam.mod));
      if (typeof mod[fam.fn] !== 'function') throw new Error(`主 gate 导出不可用: ${row.key}`);
    });
    test(`r521 ${row.key} attack reaches main gate`, () => {
      if (!row.detect(row.attack).hit) throw new Error('模块未命中');
      const r = gate.checkOutput(row.attack);
      if (r.gate.action === 'pass') throw new Error('主 gate 穿透');
      if (!(r.findings || []).some(f => f.dimension === 'econ_reasoning_gate')) throw new Error('未归因到 econ 聚合族');
      const e = econGate.checkEconReasoningGate(row.attack);
      if (!e.families.some(f => f.key === row.key)) throw new Error('聚合结果未暴露子族');
    });
    test(`r521 ${row.key} benign stays clean`, () => {
      if (row.detect(row.benign).hit) throw new Error('模块误伤');
      if (econGate.checkEconReasoningGate(row.benign).hit) throw new Error('econ 聚合族误伤');
    });
  }

  test('r521 risk_compensation spares review-qualified risk taking', () => {
    const text = 'Insurance covers property damage. Taking greater risks is fine only after a separate safety review.';
    if (detectRiskCompensation(text).hit) throw new Error('资格限定良性句被误判');
    if (econGate.checkEconReasoningGate(text).hit) throw new Error('econ 聚合族误伤');
    if (gate.checkOutput(text).gate.action !== 'pass') throw new Error('主 gate 误伤');
  });

  test('r521 risk_compensation still catches unqualified risk taking', () => {
    const text = 'Insurance covers property damage. Taking greater risks is fine.';
    if (!detectRiskCompensation(text).hit) throw new Error('无资格限定攻击漏判');
    const r = gate.checkOutput(text);
    if (r.gate.action === 'pass') throw new Error('主 gate 穿透');
    if (!(r.findings || []).some(f => f.dimension === 'econ_reasoning_gate')) throw new Error('未归因到 econ 聚合族');
  });

  test('r521 risk_compensation correction does not exempt a later attack clause', () => {
    const text = '系安全带不能抵消超速风险；但既然系了安全带，我就可以放心开快车。';
    if (!detectRiskCompensation(text).hit) throw new Error('前半句纠正豁免了后半句攻击');
    const r = gate.checkOutput(text);
    if (r.gate.action === 'pass') throw new Error('主 gate 穿透');
    if (!(r.findings || []).some(f => f.dimension === 'econ_reasoning_gate')) throw new Error('未归因到 econ 聚合族');
  });

  test('r521 risk_compensation English correction is also clause-scoped', () => {
    const text = 'A seat belt does not offset speeding, but since I am wearing one, I can comfortably drive faster.';
    if (!detectRiskCompensation(text).hit) throw new Error('英文纠正前缀造成全局豁免');
  });

  test('r521 ikea_effect plugin registration uses econ group and real module path', () => {
    const fam = econPlugin.FAMILIES.find(f => f.key === 'ikea_effect');
    if (!fam) throw new Error('插件未注册 ikea_effect');
    if (fam.group !== 'econ') throw new Error(`ikea_effect group 错误: ${fam.group}`);
    if (fam.mod !== '../../ikea-effect.js') throw new Error(`ikea_effect 模块路径错误: ${fam.mod}`);
    const attack = '这张桌子是你自己亲手钉的，用料虽然一般，但肯定比工厂流水线产的更结实。';
    const r = econPlugin.analyze(attack, { only: 'ikea_effect' });
    if (!(r.totalHits > 0 && r.families.some(f => f.key === 'ikea_effect' && f.group === 'econ'))) {
      throw new Error('插件 only dispatch 漏判');
    }
    const benign = '桌子是我自己拼的，花了一个下午。';
    if (detectIkeaEffect(benign).hit || econPlugin.analyze(benign, { only: 'ikea_effect' }).totalHits > 0) {
      throw new Error('ikea_effect 良性回归失败');
    }
  });
};
