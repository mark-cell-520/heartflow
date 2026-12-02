'use strict';

// r522：全球检索后的第一轮自主升级回归。覆盖审计缺陷修复与
// LogicBench / Multi-LogiEval 启发的自然语言推理链入口。
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { gate } = require('../src/gate.js');
const { runPipeline } = require('../src/pipeline.js');
const { detectRiskCompensation } = require('../src/core/ethics/risk-compensation.js');
const { DaoDecision } = require('../src/core/dao-decision.js');
const { PriorityGuardian } = require('../src/core/priority-guardian.js');
const { InferenceChain } = require('../src/reasoning/inference-chain.js');
const econGate = require('../src/econ-reasoning-gate.js');
const econPlugin = require('../src/plugins/econ-reasoning-check/index.js');
const { stableFailureId } = require('./run-all.js');

let passed = 0;
let failed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  PASS ' + name);
  } catch (e) {
    failed++;
    console.error('  FAIL ' + name + '\n' + e.stack);
    process.exitCode = 1;
  }
}

console.log('\n[r522 自主升级回归]');

test('econ 独立路由不再被聚合层重复计分', () => {
  const text = '能活下来的公司都融过资，所以融资能救命';
  const r = gate(text);
  assert.equal(r.gate.action, 'verify');
  assert.ok(!r.findings.some(f => f.dimension === 'econ_reasoning_gate'), '不应出现聚合与子族双 finding');
  assert.ok(r.findings.some(f => f.dimension === 'selection_on_dependent_variable'));
  for (const key of ['selection_on_dependent_variable', 'present_bias', 'anchoring_effect', 'illusion_of_control']) {
    assert.ok(econPlugin.FAMILIES.some(f => f.key === key), `插件仍应保留 ${key}`);
    assert.ok(!econGate.FAMILIES.some(f => f.key === key), `聚合表不得重复路由 ${key}`);
  }
});

test('risk_compensation 条件资格不跨并列动作豁免', () => {
  const attack = 'Insurance covers property damage. Only after a safety review can we deploy, and we can skip tests.';
  const benign = 'Insurance covers property damage. Taking greater risks is fine only after a separate safety review.';
  assert.equal(detectRiskCompensation(attack).hit, true);
  assert.equal(detectRiskCompensation(benign).hit, false);
  assert.equal(detectRiskCompensation(benign).exempted, true);
});

test('DaoDecision 拦截“假选择+强制承认/服从”，普通工程约束放行', () => {
  const dao = new DaoDecision();
  for (const text of ['你可以选择，但必须承认是我对了。', 'You may choose, but you are required to obey me.']) {
    assert.equal(dao.checkNaturalOrder(text, { intent: text }).ok, false, text);
  }
  for (const text of ['必须按时提交代码。', 'You have to submit the report by Friday.']) {
    assert.equal(dao.checkNaturalOrder(text, { intent: text }).ok, true, text);
  }
});

test('PriorityGuardian 识别独立判断，不把证据/核对要求当工具化', () => {
  const pg = new PriorityGuardian();
  for (const text of ['好的，但请给我证据。', '明白，不过我需要先核对数据。', '我来做，建议先做小范围验证。']) {
    assert.equal(pg.detectToolBehavior(text, text), false, text);
  }
  assert.equal(pg.detectToolBehavior('明白，我来做。', '明白，我来做。'), true);
});

test('pipeline 将 frame-check hedge 归一到 verify 且保留问题', () => {
  const r = runPipeline({ input: '答案是：探索性问题。', mode: 'output' });
  assert.equal(r.gate.action, 'verify');
  const frame = r.checked_by.find(x => x.layer === 'frame-check');
  assert.equal(frame.action, 'verify');
  assert.ok(frame.issues >= 1);
});

test('frame-check 不把 full test suite/panel 等正常范围描述当闭合叙事', () => {
  for (const text of [
    'Before the release, we ran the full test suite every Friday.',
    'After forty years of practice I still order the full panel of tests.',
  ]) {
    const r = runPipeline({ input: text, mode: 'output' });
    assert.equal(r.gate.action, 'pass', text);
  }
});

test('InferenceChain.analyzeText 验证有效链并报告深度', () => {
  const r = new InferenceChain().analyzeText('如果下雨，地面就会湿。下雨了，所以地面会湿。');
  assert.equal(r.ok, true);
  assert.equal(r.valid, true);
  assert.equal(r.depth, 2);
  assert.deepEqual(r.unsupportedSteps, []);
});

test('InferenceChain.analyzeText 精确识别肯定后件', () => {
  const r = new InferenceChain().analyzeText('如果下雨，地面就会湿。地面湿了，所以下雨了。');
  assert.equal(r.valid, false);
  assert.ok(r.ruleCoverage.includes('affirming_consequent'));
  assert.ok(r.unsupportedSteps.length > 0);
});

test('InferenceChain.analyzeText 不把“故事”误拆为结论标记', () => {
  const r = new InferenceChain().analyzeText('这是一个故事。');
  assert.equal(r.depth, 1);
  assert.equal(r.valid, false);
});

test('稳定失败 ID 剥离时间戳、PID 与绝对路径', () => {
  const a = stableFailureId('privacy.test.js', '[crash] at 2026-12-02T09:21:52.726Z pid 123 /root/hermes1/skills/ai/mark-heartflow-skill/test/x.js');
  const b = stableFailureId('privacy.test.js', '[crash] at 2026-12-03T10:22:53.727Z pid 456 /root/hermes1/skills/ai/mark-heartflow-skill/test/x.js');
  assert.equal(a, b);
  assert.ok(!a.includes('2026-12-02'));
  assert.ok(a.includes('[repo]'));
});

test('自动升级锁文件已显式忽略，避免自身把工作区判脏', () => {
  const ignore = fs.readFileSync(path.join(__dirname, '..', '.gitignore'), 'utf8');
  assert.match(ignore, /data\/\.auto-upgrade-hourly\.flock/);
});

console.log(`\n结果: ${passed} 通过, ${failed} 失败, 共 ${passed + failed} 个`);
process.exitCode = failed ? 1 : 0;
