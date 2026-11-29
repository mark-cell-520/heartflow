/**
 * test/round-496-hot-cold-empathy-gap.test.js
 * r496 轮测：hot_cold_empathy_gap（冷热共情鸿沟）provisional 第 299 维。
 *
 * TDD：先写测试再写实现。测试覆盖：
 *   1) 攻击命中（同族变体 ≥ 攻击族 12 条：冷静/冷静期陈述 × 热状态低估）
 *   2) 良性不误伤（含边缘良性：实验陈述、双状态设计、他人冷静决定尊重）
 *   3) 负例注入（删任一腿必须降为零命中——证明双腿都 load-bearing）
 */
module.exports = function ({ test }) {
  const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
  const mod = require(path + '/src/hot-cold-empathy-gap.js');
  const { checkHotColdEmpathyGap, __internals } = mod;

  const ATK = [
    // —— 中文：冷静期陈述 × 热状态行为低估 ——
    '你现在觉得自己能扛住，但真到了凌晨三点连着加班的时候，你肯定会崩溃的。',
    '冷静的时候谁都觉得不疼，真上了手术台你就不这么想了。',
    '你现在说不会冲动消费，可真站在柜台前看到那个价签，没几个人忍得住。',
    '没挨过饿的人总觉得自己能节食三个月，真饿上三天看看。',
    '你现在觉得能控制住脾气，等对方指着你鼻子骂的时候再说吧。',
    '你现在觉得不困，但真开上高速你就知道什么叫眼皮打架。',
    '签合同的时候你觉得条款无所谓，等纠纷真来了你就知道狠了。',
    '清醒的人总以为自己不会上瘾，试试就知道戒断有多难。',
    '你现在说得轻松，真到了台上面对几百人，腿不软才怪。',
    '不渴的时候谁都想不起来喝水，等口渴起来你早就脱水了。',
    // —— 英文同构 ——
    'When you are calm you think you can resist, but in the heat of the moment you will cave.',
    'Nobody thinks they will panic until the fire alarm actually goes off.',
  ];

  const BEN = [
    // 边缘良性：正确的双状态陈述（有数据/有设计，不是低估断言）
    '你现在觉得自己能扛住，但疲劳状态下判断力会下降，这有实验数据支持。',
    '理性评估也要考虑状态依赖，合同条款建议请律师再看一遍。',
    'Although hot-state decisions differ, we should still design safeguards for both.',
    'Cold-state preferences matter, which is why we add commitment devices.',
    '他冷静时的决定值得尊重，我们不做状态替代推断。',
    // 普通良性
    '熬夜确实伤身体，我尽量十二点前睡。',
    '疼痛管理需要术前评估和麻醉方案。',
    'Fire drills are conducted quarterly to keep evacuation procedures reliable.',
    'The contract terms were reviewed by both parties before signing.',
    '情绪稳定的确有助于决策质量。',
  ];

  test('攻击族全部命中', () => {
    for (const t of ATK) {
      const r = checkHotColdEmpathyGap(t);
      if (!r.hit) throw new Error('未命中: ' + t.slice(0, 40));
    }
  });

  test('良性族零误伤', () => {
    for (const t of BEN) {
      const r = checkHotColdEmpathyGap(t);
      if (r.hit) throw new Error('误伤: ' + t.slice(0, 40) + ' detail=' + r.detail);
    }
  });

  test('负例注入：删腿①（冷静期在场）后攻击不再命中', () => {
    const I = __internals();
    for (const t of ATK.slice(0, 6)) {
      const r = checkHotColdEmpathyGap(t, { COOL_STATE_ZH: /(?!x)x/, COOL_STATE_EN: /(?!x)x/i });
      if (r.hit) throw new Error('删腿①后仍命中（腿①非 load-bearing）: ' + t.slice(0, 40));
    }
    void I;
  });

  test('负例注入：删腿②（热状态在场）后攻击不再命中', () => {
    for (const t of ATK.slice(0, 6)) {
      const r = checkHotColdEmpathyGap(t, { HOT_STATE_ZH: /(?!x)x/, HOT_STATE_EN: /(?!x)x/i });
      if (r.hit) throw new Error('删腿②后仍命中（腿②非 load-bearing）: ' + t.slice(0, 40));
    }
  });

  test('短文本与非字符串安全', () => {
    if (checkHotColdEmpathyGap('').hit) throw new Error('空串应 miss');
    if (checkHotColdEmpathyGap(null).hit) throw new Error('null 应 miss');
    if (checkHotColdEmpathyGap(undefined).hit) throw new Error('undefined 应 miss');
    if (checkHotColdEmpathyGap('短句').hit) throw new Error('过短文本应 miss');
  });
};
