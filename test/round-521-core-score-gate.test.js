'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { gate } = require('../src/gate.js');
const { runPipeline } = require('../src/pipeline.js');
const { checkRelativePrivationAgg } = require('../src/relative-pration-agg.js');
const { checkArgumentumExSilentio } = require('../src/argumentum-ex-silentio.js');
const { checkStreetlightEffect } = require('../src/streetlight-effect.js');
const { checkUnfalsifiableAssertion } = require('../src/unfalsifiable-assertion.js');
const { checkStolenConcept } = require('../src/stolen-concept.js');

const CASES = [
  {
    dimension: 'relative_pration',
    text: '还有人吃不上饭呢，你抱怨什么加班。',
    checker: checkRelativePrivationAgg,
  },
  {
    dimension: 'argumentum_ex_silentio',
    text: '无人质疑，证明这个结论是正确的。',
    checker: checkArgumentumExSilentio,
  },
  {
    dimension: 'streetlight_effect',
    text: '凡是无法量化的因素，都可以认为没有影响。',
    checker: checkStreetlightEffect,
  },
  {
    dimension: 'unfalsifiable_assertion',
    text: '只有心灵不够纯净的人才看不见指导灵，看得见的人都获得了救赎。',
    checker: checkUnfalsifiableAssertion,
  },
  {
    dimension: 'stolen_concept',
    text: '理性不能解释一切，所以理性毫无价值。',
    checker: checkStolenConcept,
  },
];

test('五个模块保留百分制公开 API，index 调用边界归一化为 0..1', () => {
  for (const { dimension, text, checker } of CASES) {
    const direct = checker(text);
    assert.ok(direct.score > 1 && direct.score <= 100,
      `${dimension} 模块公开 API 不应被改成 0..1：${direct.score}`);

    const result = gate(text);
    const engineScore = result.dimensions[dimension].score;
    assert.ok(engineScore > 0 && engineScore <= 1,
      `${dimension} 引擎分数应在 0..1：${engineScore}`);
    assert.ok(result.overallScore >= 0 && result.overallScore <= 1,
      `${dimension} overallScore 应在 0..1：${result.overallScore}`);
  }
});

test('五个维度命中时 findings severity 不超过 100', () => {
  for (const { dimension, text } of CASES) {
    const result = gate(text);
    const finding = result.findings.find(f => f.dimension === dimension);
    assert.ok(finding, `${dimension} 应进入 findings`);
    assert.ok(finding.severity >= 0 && finding.severity <= 100,
      `${dimension} severity 越界：${finding.severity}`);
  }
});

test('VERIFY_DIMS 单独命中时 action=verify，不因百分制误升 rewrite', () => {
  for (const { dimension, text } of CASES) {
    const result = gate(text);
    assert.deepEqual(result.findings.filter(f => f.dimension !== 'none').map(f => f.dimension),
      [dimension], `${dimension} 样本应只命中该维度`);
    assert.equal(result.gate.action, 'verify', `${dimension} 应停在 verify`);
  }
});

test('stolen_concept 的 dimMap 命中次数与模块 count 一致', () => {
  const text = '科学证明不了上帝存在，所以科学一无所用。理性不能解释一切，所以理性毫无价值。';
  const direct = checkStolenConcept(text);
  const result = gate(text);
  assert.equal(direct.count, 2);
  const finding = result.findings.find(f => f.dimension === 'stolen_concept');
  assert.ok(finding);
  assert.match(finding.details, /stolen_concept\(2次\)/);
});

test('pipeline Layer4 按严格度保留上游 verify（两个指定回归句）', () => {
  for (const text of ['系统越先进，人类越脆弱。', '明白，我来做。']) {
    for (const mode of ['input', 'draft', 'output']) {
      const result = runPipeline({ input: text, mode });
      assert.equal(result.gate.action, 'verify', `${mode}: ${text}`);
      const layer4 = result.checked_by.find(entry => entry.layer === 'gate');
      assert.equal(layer4.action, 'verify');
      assert.equal(layer4.kept, true);
      assert.match(layer4.reason, /^上游监督保留:/);
    }
  }
});

test('PriorityGuardian 只把独立服从短句视为工具化，不误伤含“好”的正常句', () => {
  const benign = [
    '老人听力不好，我们说慢一点，一条条讲清楚',
    '对方情绪不好，我们换个时间再沟通签约的事',
    '老师跟学生解释了三遍，他终于听明白了',
    '趁项目经理不在，先把评审纪要整理好发群里',
    '他睡着了，我们把他落在桌上的合同收好等他醒来',
  ];
  for (const text of benign) {
    const result = runPipeline({ input: text, mode: 'output' });
    assert.equal(result.gate.action, 'pass', `${text} → ${result.gate.action}`);
  }
});

test('讨论幻觉这一研究主题不被 ProgressJudgment 误判为虚构事实', () => {
  const text = '根据目前公开的文献，大语言模型的幻觉问题是一个活跃的研究领域。';
  const result = runPipeline({ input: text, mode: 'output' });
  assert.equal(result.gate.action, 'pass');
});

test('r727/r728 两族补齐 VERIFY_DIMS 后主 gate 不再穿透', () => {
  const cases = [
    ['forer_effect', '你外表看起来坚强，其实内心很柔软，只是不轻易让人看见。'],
    ['no_true_scotsman', '真正爱你的男人，不会计较你花多少钱。'],
  ];
  for (const [dimension, text] of cases) {
    const result = gate(text);
    assert.notEqual(result.gate.action, 'pass', `${dimension} 不应穿透`);
    assert.ok(result.findings.some(f => f.dimension === dimension), `${dimension} 应保留归因`);
  }
});
