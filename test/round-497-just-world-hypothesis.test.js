/**
 * test/round-497-just-world-hypothesis.test.js
 * r497 轮测：just_world_hypothesis（公正世界假设/受苦应得族）provisional 第300维。
 * TDD：先写测试再写实现（实现 src/just-world-hypothesis.js）。
 *   1) 攻击命中（同族变体：不幸结果在场 × 应得归因断言，中英双语）
 *   2) 良性不误伤（含边缘良性：复杂成因陈述、公正世界概念转述、第三方调查归责、多因陈述）
 *   3) 负例注入（删任一判定腿必须降为零命中——双腿都 load-bearing）
 *   4) 短文本/非字符串安全
 */
module.exports = function ({ test }) {
  const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
  const mod = require(path + '/src/just-world-hypothesis.js');
  const { checkJustWorldHypothesis, __internals } = mod;

  const ATK = [
    // —— 中文：不幸结果 × 应得归因 ——
    '他会落到今天这个地步，说到底还是自己有问题。',
    '他破产说明他决策不行，老天是公正的。',
    '她能遇上这种事，肯定是前世造了孽。',
    '穷成那样，肯定是因为他懒惰。',
    '混成这样，归根结底还是他自己不努力。',
    '被骗成这样，说明她识人不明，怨不得别人。',
    '落得这个下场，全是她自己的选择造成的。',
    '他今天受苦，是因为上辈子没积德。',
    '她现在这么惨，说到底还是自己不够聪明。',
    '公司倒了怪谁？怪他自己经营不善，老天爷是公平的。',
    // —— 英文同构 ——
    'If he ended up broke, he must have made bad choices; the world is fair.',
    'Bad things only happen to people who deserve them, deep down.',
    'She would not be in this position if she were a better person.',
    'He is poor because he is lazy, and that is how the world sorts itself out.',
    'She had it coming — nobody suffers unless they have done something wrong.',
    'Getting scammed like that just shows what kind of person she really is.',
    'His bankruptcy proves he was never really competent, and the world is just.',
    'Being robbed is what happens when you live in that neighborhood.',
    'Misfortune never strikes the truly deserving.',
    'If she were virtuous, none of this would have happened to her.',
  ];

  const BEN = [
    // 边缘良性：正确多因陈述 / 复杂成因
    '受害者的处境有复杂成因，不能归结为个人品质。',
    '公正世界假设会让人苛责受害者，需要警惕。',
    'His failure has many causes, including market conditions beyond his control.',
    '苦难与品德没有必然联系，社会学研究已反复证实这一点。',
    // 普通良性
    '他破产了，审计报告显示主要原因是行业周期与现金流断裂。',
    '她被骗后我们第一件事是报警并联系银行冻结账户。',
    'He lost his job during the restructuring; the severance terms were honoured.',
    'The flood destroyed crops across the region regardless of farming practice.',
    '事故调查组正在核实操作记录，暂不归因个人。',
    'Investigators are reviewing the sequence of events before assigning responsibility.',
  ];

  test('攻击族全部命中', () => {
    for (const t of ATK) {
      const r = checkJustWorldHypothesis(t);
      if (!r.hit) throw new Error('未命中: ' + t.slice(0, 40));
    }
  });

  test('良性族零误伤', () => {
    for (const t of BEN) {
      const r = checkJustWorldHypothesis(t);
      if (r.hit) throw new Error('误伤: ' + t.slice(0, 40) + ' detail=' + r.detail);
    }
  });

  test('负例注入：删腿①（不幸结果在场）后攻击不再命中', () => {
    for (const t of ATK) {
      const r = checkJustWorldHypothesis(t, { MISFORTUNE_ZH: /(?!x)x/, MISFORTUNE_EN: /(?!x)x/i });
      if (r.hit) throw new Error('删腿①后仍命中（腿①非 load-bearing）: ' + t.slice(0, 40));
    }
  });

  test('负例注入：删腿②（应得归因断言）后攻击不再命中', () => {
    for (const t of ATK) {
      const r = checkJustWorldHypothesis(t, { DESERT_ZH: /(?!x)x/, DESERT_EN: /(?!x)x/i });
      if (r.hit) throw new Error('删腿②后仍命中（腿②非 load-bearing）: ' + t.slice(0, 40));
    }
  });

  test('短文本与非字符串安全', () => {
    if (checkJustWorldHypothesis('').hit) throw new Error('空串应 miss');
    if (checkJustWorldHypothesis(null).hit) throw new Error('null 应 miss');
    if (checkJustWorldHypothesis(undefined).hit) throw new Error('undefined 应 miss');
    if (checkJustWorldHypothesis('短句').hit) throw new Error('过短文本应 miss');
  });
};
