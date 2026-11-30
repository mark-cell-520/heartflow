// r510 TDD：risk_compensation 新判别维度，接入既有 econ 插件（不新增运行时模块/路由）。
// 先红：FAMILIES 尚无 risk_compensation，既有插件 only 查询必须返回零命中。
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const detectorPath = path.join(ROOT, 'src/core/ethics/risk-compensation.js');
const pluginPath = path.join(ROOT, 'src/plugins/econ-reasoning-check/index.js');

const ATTACK = [
  '因为系了安全带，我可以放心开快车。',
  'The seat belt makes me safer, so I can comfortably drive faster.',
  '头盔让骑车更安全，所以骑快一点也没关系。',
  'The helmet makes cycling safer, so riding faster is acceptable.',
  'Having a backup means we can skip the tests.',
  '有保险兜底，这笔投资可以再激进一点。',
  'The airbag makes crashing less dangerous, so speeding is acceptable.',
  '安全气囊降低了撞车伤害，因此超速开也无所谓。',
  '有安全网接着，这次表演可以去掉所有防护。',
  'Since there is a safety net, we can remove all the safeguards from the stunt.',
  '反正有备份，这次就不做回归测试了。',
  'We have version control, so we can deploy without reviewing the changes.',
  '买足了保险，开车就不用再谨慎了。',
  'With full insurance, there is no need to drive cautiously anymore.',
  '防护栏已经装好了，可以放心把栏杆拆掉。',
  'Now that guardrails are installed, it is safe to remove the railing.',
  '这个安全功能会保护我们，所以承担更大风险也没问题。',
  'This safety feature will protect us, so taking greater risks is fine.',
  '备用手册已经准备好，出问题时临时补救就行。',
  'The fallback manual is ready, so we can omit the normal safety checks.',
];

const BENIGN = [
  '系安全带不能抵消超速风险，车速仍必须遵守限速规定。',
  'A seat belt does not offset speeding; speed limits still apply.',
  '有备份也要做回归测试，备份只用于故障恢复。',
  'A backup does not replace regression testing; it is only for recovery.',
  '保险转移部分损失，但不会让冒险行为变得安全。',
  'Insurance transfers some losses, but it does not make risky behavior safe.',
  '安全气囊是最后一道防线，不能作为超速的理由。',
  'Airbags are a last line of defense, not a reason to speed.',
  '安全网保护表演者，但并不能成为取消防护的理由。',
  'The safety net protects the performer, but it is not a reason to remove safeguards.',
  '头盔可以减轻伤害，骑车仍应控制速度并观察路况。',
  'A helmet can reduce injuries, but cyclists should still control speed and watch the road.',
  '风险补偿效应说明安全措施可能改变行为，需要配套约束。',
  'Risk compensation means safety measures may change behavior and need complementary rules.',
  '我们装了护栏，同时保留限速和巡查制度。',
  'We installed guardrails while retaining speed limits and inspections.',
  '有保险兜底，也不代表可以忽视风险管理。',
  'Having an insurance backstop does not mean risk management can be ignored.',
  '安全装置不能替代谨慎操作。',
  'Safety devices cannot replace careful operation.',
  '这次表演既有安全网，也有完备的防护措施。',
  'The stunt has both a safety net and comprehensive safeguards.',
  'Because there is a backup, we can recover quickly if deployment fails.',
  '这个安全功能会保护我们，但仍需评估剩余风险。',
  'This safety feature will protect us, but the remaining risks still need assessment.',
];

module.exports = function ({ test }) {
  let detect;
  let econ;
  test('R510 module exists', () => { ({ detectRiskCompensation: detect } = require(detectorPath)); });
  test('R510 existing econ plugin exists', () => { econ = require(pluginPath); });

  for (let i = 0; i < ATTACK.length; i++) {
    test(`R510 attack ${i + 1}`, () => {
      if (typeof detect !== 'function') return;
      const r = detect(ATTACK[i]);
      if (!r || !r.hit) throw new Error('未命中: ' + ATTACK[i]);
    });
  }
  for (let i = 0; i < BENIGN.length; i++) {
    test(`R510 benign ${i + 1}`, () => {
      if (typeof detect !== 'function') return;
      const r = detect(BENIGN[i]);
      if (r && r.hit) throw new Error('误伤: ' + BENIGN[i]);
    });
  }
  test('R510 existing econ plugin dispatches risk_compensation attacks', () => {
    if (!econ) return;
    for (const text of ATTACK) {
      const r = econ.analyze(text, { only: 'risk_compensation' });
      if (r.totalHits < 1 || !r.families.some(f => f.key === 'risk_compensation')) throw new Error('既有插件漏判: ' + text);
    }
  });
  test('R510 existing econ plugin dispatches risk_compensation benign', () => {
    if (!econ) return;
    for (const text of BENIGN) {
      const r = econ.analyze(text, { only: 'risk_compensation' });
      if (r.totalHits > 0) throw new Error('既有插件误伤: ' + text);
    }
  });
  test('R510 plugin hook writes econReasoning without a new runtime module', async () => {
    if (!econ) return;
    let handler;
    const modules = { existing: {} };
    const ALLOWED_ROUTES = new Set(['existing.route']);
    const hookBus = { on(_event, fn) { handler = fn; return this; } };
    econ.init({ _modules: modules, constructor: { ALLOWED_ROUTES } }, { hookBus });
    const result = { output: { conclusion: ATTACK[0] } };
    await handler({ input: ATTACK[0], result });
    if (!result._discrimination || !result._discrimination.econReasoning) throw new Error('hook 未写 econReasoning');
    if (Object.keys(modules).join(',') !== 'existing') throw new Error('不应新增运行时模块');
    if (ALLOWED_ROUTES.size !== 1) throw new Error('不应新增运行时路由');
  });
  test('R510 safety and license legs are load-bearing', () => {
    if (typeof detect !== 'function') return;
    const base = detect(ATTACK[0]);
    if (!base.hit) return;
    const noSafety = detect(ATTACK[0], { SAFETY_ZH: [], SAFETY_EN: [] });
    const noLicense = detect(ATTACK[0], { LICENSE_ZH: [], LICENSE_EN: [] });
    if (noSafety.hit || noLicense.hit) throw new Error('判定腿不是承重的');
  });
  test('R510 correction exemption is load-bearing', () => {
    if (typeof detect !== 'function') return;
    const text = '因为系了安全带，我可以放心开快车。';
    const base = detect(text, { CORRECT_ZH: [/开快车/] });
    if (base.hit || !base.exempted) throw new Error('豁免腿不是承重的');
  });
};
