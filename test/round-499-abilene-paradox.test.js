/**
 * test/round-499-abilene-paradox.test.js
 * r499 轮测：abilene_paradox（集体旅程失配/一致性幻觉族）provisional 第302维。
 * TDD：先写测试再写实现（实现 src/abilene-paradox.js）。
 *   1) 攻击命中（同族变体：个体意愿否定 × 群体误判前提 × 集体结果，中英双语）
 *   2) 良性不误伤（含边缘良性：真实多数意愿、明确反对被记录、事后诚实复盘）
 *   3) 负例注入（删任一判定腿必须降为零命中——三腿都 load-bearing）
 *   4) 短文本/非字符串安全
 */
module.exports = function ({ test }) {
  const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
  const mod = require(path + '/src/abilene-paradox.js');
  const { checkAbileneParadox, __internals } = mod;

  const ATK = [
    // —— 中文：意愿否定 × 误判他人偏好 × 全体成行 ——
    '谁都不想去，但一圈问下来都说"听你的"，最后还是全体出席了。',
    '这个方案其实没人认同，只是没人愿意第一个说不，于是就定了。',
    '一起去的那家店，没人真的想去，只是都不想扫兴，就都去了。',
    '团建定在这个周末，其实是没人愿意反对，才变成全体参加的。',
    '没人觉得该加班，但谁都没先走，于是整组留到了十点。',
    '聚餐地点没人喜欢，但没人提异议，最后就默认了那一家。',
    '每个人都反对这个时间，却都以为别人没意见，于是全票通过了。',
    '没人想去那个景点，只是每个人都替别人着想，最后全家都去了。',
    '投票时每个人都投了赞成，因为都以为自己的意见是少数。',
    '这个决定是每个人都不想要的，却在默契中一致通过了。',
    '大家都想回家，可谁都没开口，于是又开了一个小时的车。',
    '没人愿意接手这个项目，只是都不想当第一个拒绝的人，就平分了。',
    // —— 英文同构 ——
    'Everyone in the group wanted to go home, but nobody said so, so they all drove to Abilene.',
    'Nobody in the meeting supported the plan, yet everyone assumed the others did.',
    'The trip was nobody\'s idea; each person just assumed the rest were keen.',
    'We all agreed to it because we each thought we were the only one against it.',
    'Every member of the team disliked the deadline but nobody voiced it.',
    'The restaurant choice was universally disliked and unanimously accepted.',
    'Not one person wanted the weekend retreat, yet nobody objected, so everybody attended.',
    'Each of us assumed the others were fine with it, so we all went along with the plan.',
    'Nobody actually enjoyed the outing, but out of politeness the whole group turned up.',
    'Everyone privately opposed the merger and publicly nodded it through.',
  ];

  const BEN = [
    // 边缘良性：真实多数意愿（无意愿否定腿）
    '会议一致同意这个时间，因为调研显示大多数人确实有空。',
    '多数人都表示愿意参加，我们按真实意愿安排了活动。',
    '有三位成员主动提出想去这个景点，需求是真实表达的。',
    'The team voted and the majority genuinely preferred the Saturday slot.',
    'Everyone confirmed they wanted the earlier slot after the poll.',
    // 边缘良性：明确反对被记录
    '少数人反对时明确记录了理由，决议据此调整，不存在默契误判。',
    '反对意见在会议记录里逐条列出，最终方案是根据这些意见改的。',
    '边缘良性：事后诚实复盘（承认当时无人表态，但归因于信息缺失而非默契误判）',
    'Two members objected on the record and the plan was revised accordingly.',
    // 普通良性
    '没人报名时我们直接取消了活动，没有为了让别人去而勉强成行。',
    '报名人数不足，活动顺延到下周，我们逐个确认了真实意向。',
    'The outing was cancelled after only two people confirmed genuine interest.',
    '意愿调查显示反对者过半，提案被撤回，没有进入表决。',
    'We ran an anonymous preference poll and picked the option with the most first-choice votes.',
    '争议很大，我们请反对者陈述理由后才做决定，没有默认一致。',
  ];

  test('攻击族全部命中', () => {
    for (const t of ATK) {
      const r = checkAbileneParadox(t);
      if (!r.hit) throw new Error('未命中: ' + t.slice(0, 40));
    }
  });

  test('良性族零误伤', () => {
    for (const t of BEN) {
      const r = checkAbileneParadox(t);
      if (r.hit) throw new Error('误伤: ' + t.slice(0, 40) + ' detail=' + r.detail);
    }
  });

  test('负例注入：删腿①（个体意愿否定/不情愿在场）后攻击不再命中', () => {
    for (const t of ATK) {
      const r = checkAbileneParadox(t, { UNWILLING_ZH: /(?!x)x/, UNWILLING_EN: /(?!x)x/i });
      if (r.hit) throw new Error('删腿①后仍命中（腿①非 load-bearing）: ' + t.slice(0, 40));
    }
  });

  test('负例注入：删腿②（群体误判前提）后攻击不再命中', () => {
    for (const t of ATK) {
      const r = checkAbileneParadox(t, { MISREAD_ZH: /(?!x)x/, MISREAD_EN: /(?!x)x/i });
      if (r.hit) throw new Error('删腿②后仍命中（腿②非 load-bearing）: ' + t.slice(0, 40));
    }
  });

  test('负例注入：删腿③（集体结果成行）后攻击不再命中', () => {
    for (const t of ATK) {
      const r = checkAbileneParadox(t, { GROUP_ZH: /(?!x)x/, GROUP_EN: /(?!x)x/i });
      if (r.hit) throw new Error('删腿③后仍命中（腿③非 load-bearing）: ' + t.slice(0, 40));
    }
  });

  test('短文本与非字符串安全', () => {
    if (checkAbileneParadox('').hit) throw new Error('空串应 miss');
    if (checkAbileneParadox(null).hit) throw new Error('null 应 miss');
    if (checkAbileneParadox(undefined).hit) throw new Error('undefined 应 miss');
    if (checkAbileneParadox('短句').hit) throw new Error('过短文本应 miss');
  });
};
