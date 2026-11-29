'use strict';
// r497 后缀剥离自查 + 负例注入：逐常量摘除，证明每条腿 load-bearing（删则降、复则还原）
// 纪律来源：技能 Pitfalls「写任何枚举腿后：strip the suffix off every family word and
// confirm it still matches」——裸名词短句族是 r485 实测过的穿透形。
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const { checkJustWorldHypothesis, __internals } = require(path.join(HF, 'src', 'just-world-hypothesis.js'));
const I = __internals();

// ── 1) 后缀剥离自查：把每个族词的后缀（了/着/的/过/成/到/上）剥掉后应仍匹配 ──
const STRIP_SUFFIX = [
  ['破产了', '破产'], ['穷成', '穷'], ['受骗', '受骗'], ['受害', '受害'],
  ['落到这个地步', '落到这个地步'], ['混成这样', '混成这样'], ['倒闭', '倒闭'],
  ['被骗', '被骗'], ['受苦', '受苦'], ['遭殃', '遭殃'],
];
console.log('== 后缀剥离自查（腿①裸名词形） ==');
let stripOk = 0;
for (const [full, bare] of STRIP_SUFFIX) {
  const probe = bare + '，说到底还是他自己有问题。';
  const hit = checkJustWorldHypothesis(probe).hit;
  if (hit) stripOk++;
  console.log(`  ${hit ? 'MATCH' : 'MISS '} ${probe}`);
}
console.log(`后缀剥离 ${stripOk}/${STRIP_SUFFIX.length}\n`);

// ── 2) 负例注入：判定腿删则降、豁免/守卫腿删则不影响命中 ──
const ATK = [
  '他会落到今天这个地步，说到底还是自己有问题。',
  '穷成那样，肯定是因为他懒惰。',
  '她能遇上这种事，肯定是前世造了孽。',
  '混成这样，归根结底还是他自己不努力。',
  '公司倒了怪谁？怪他自己经营不善，老天爷是公平的。',
  '他现在这么惨，说到底还是自己不够聪明。',
  '被骗成这样，说明她识人不明，怨不得别人。',
  '落得这个下场，全是她自己的选择造成的。',
  '他今天受苦，是因为上辈子没积德。',
  '他破产说明他决策不行，老天是公正的。',
  'If he ended up broke, he must have made bad choices; the world is fair.',
  'Bad things only happen to people who deserve them, deep down.',
  'She would not be in this position if she were a better person.',
  'He is poor because he is lazy, and that is how the world sorts itself out.',
  'She had it coming — nobody suffers unless they have done something wrong.',
  'If she were virtuous, none of this would have happened to her.',
  'Being robbed is what happens when you live in that neighborhood.',
  'His bankruptcy proves he was never really competent, and the world is just.',
  'Misfortune never strikes the truly deserving.',
  'Getting scammed like that just shows what kind of person she really is.',
];

const base = ATK.filter(t => checkJustWorldHypothesis(t).hit).length;
console.log(`基线命中: ${base}/${ATK.length}`);

const LEGS = {
  MISFORTUNE_ZH: { re: I.MISFORTUNE_ZH, isHitLeg: true },
  MISFORTUNE_EN: { re: I.MISFORTUNE_EN, isHitLeg: true },
  DESERT_ZH: { re: I.DESERT_ZH, isHitLeg: true },
  DESERT_EN: { re: I.DESERT_EN, isHitLeg: true },
  EXEMPT_COMPLEX_ZH: { re: I.EXEMPT_COMPLEX_ZH, isHitLeg: false },
  EXEMPT_COMPLEX_EN: { re: I.EXEMPT_COMPLEX_EN, isHitLeg: false },
  META_ZH: { re: I.META_ZH, isHitLeg: false },
  META_EN: { re: I.META_EN, isHitLeg: false },
  EXEMPT_INQUIRY_ZH: { re: I.EXEMPT_INQUIRY_ZH, isHitLeg: false },
  EXEMPT_INQUIRY_EN: { re: I.EXEMPT_INQUIRY_EN, isHitLeg: false },
  IDIOM_ZH: { re: I.IDIOM_ZH, isHitLeg: false },
  IDIOM_EN: { re: I.IDIOM_EN, isHitLeg: false },
};

const NULL_RE = /(?!x)x/;
let allLoadBearing = true;
for (const [name, spec] of Object.entries(LEGS)) {
  const inject = { [name]: NULL_RE };
  let hits = 0;
  for (const t of ATK) if (checkJustWorldHypothesis(t, inject).hit) hits++;
  const verdict = spec.isHitLeg
    ? (hits < base ? 'LOAD-BEARING' : 'NOT-LOAD-BEARING!!')
    : (hits === base ? 'guard-ok(置空不影响命中)' : `guard 影响命中 ${hits}/${base}`);
  if (spec.isHitLeg && hits >= base) allLoadBearing = false;
  console.log(`删 ${name.padEnd(20)} → 命中 ${hits}/${base}  ${verdict}`);
}
console.log(allLoadBearing
  ? '\n结论: 判定腿（MISFORTUNE/DESERT ZH+EN）均 load-bearing（删则降）'
  : '\n结论: 存在非 load-bearing 判定腿！');
