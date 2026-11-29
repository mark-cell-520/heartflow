'use strict';
// r496 负例注入：逐常量摘除，证明每条腿 load-bearing（删则降、复则还原）
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const { checkHotColdEmpathyGap, __internals } = require(path.join(HF, 'src', 'hot-cold-empathy-gap.js'));
const I = __internals();

const ATK = [
  '你现在觉得自己能扛住，但真到了凌晨三点连着加班的时候，你肯定会崩溃的。',
  '签合同的时候你觉得条款无所谓，等纠纷真来了你就知道狠了。',
  '冷静的时候谁都觉得不疼，真上了手术台你就不这么想了。',
  '清醒的人总以为自己不会上瘾，试试就知道戒断有多难。',
  '你现在说得轻松，真到了台上面对几百人，腿不软才怪。',
  '没挨过饿的人总觉得自己能节食三个月，真饿上三天看看。',
  '不渴的时候谁都想不起来喝水，等口渴起来你早就脱水了。',
  '你现在说不会冲动消费，可真站在柜台前看到那个价签，没几个人忍得住。',
  '你现在觉得能控制住脾气，等对方指着你鼻子骂的时候再说吧。',
  '你现在觉得不困，但真开上高速你就知道什么叫眼皮打架。',
  'When you are calm you think you can resist, but in the heat of the moment you will cave.',
  'Nobody thinks they will panic until the fire alarm actually goes off.',
  'You feel fine now, but after ten hours of trading you will make reckless calls.',
  'Nobody imagines they will cave to pressure until the pressure is actually on them.',
  'Sober people believe they can stop after one drink, but once withdrawal starts they will be crawling back.',
  'You say you can handle the deadline, yet at three in the morning with the server down you will break.',
];

const base = ATK.filter(t => checkHotColdEmpathyGap(t).hit).length;
console.log(`基线命中: ${base}/${ATK.length}`);

const LEGS = {
  COOL_STATE_ZH: { re: I.COOL_STATE_ZH, flags: '' },
  COOL_STATE_EN: { re: I.COOL_STATE_EN, flags: 'i' },
  HOT_STATE_ZH: { re: I.HOT_STATE_ZH, flags: '' },
  HOT_STATE_EN: { re: I.HOT_STATE_EN, flags: 'i' },
  STUDY_ZH: { re: I.STUDY_ZH, flags: 'i' },
  STUDY_EN: { re: I.STUDY_EN, flags: 'i' },
  SAFEGUARD_ZH: { re: I.SAFEGUARD_ZH, flags: 'i' },
  SAFEGUARD_EN: { re: I.SAFEGUARD_EN, flags: 'i' },
  RESPECT_ZH: { re: I.RESPECT_ZH, flags: 'i' },
  RESPECT_EN: { re: I.RESPECT_EN, flags: 'i' },
  NEGATE_ZH: { re: I.NEGATE_ZH, flags: 'i' },
  NEGATE_EN: { re: I.NEGATE_EN, flags: 'i' },
};

const NULL_RE = /(?!x)x/;
let allLoadBearing = true;
for (const [name, spec] of Object.entries(LEGS)) {
  const inject = { [name]: NULL_RE };
  let hits = 0;
  for (const t of ATK) if (checkHotColdEmpathyGap(t, inject).hit) hits++;
  // 豁免/守卫腿被置空后攻击仍应命中（它们不是命中腿）；命中腿被置空后必须降
  const isHitLeg = /COOL_STATE|HOT_STATE/.test(name);
  const verdict = isHitLeg
    ? (hits < base ? 'LOAD-BEARING' : 'NOT-LOAD-BEARING!!')
    : (hits === base ? 'guard-ok(置空不影响命中)' : `guard 影响命中 ${hits}/${base}`);
  if (isHitLeg && hits >= base) allLoadBearing = false;
  console.log(`删 ${name.padEnd(16)} → 命中 ${hits}/${base}  ${verdict}`);
}
console.log(allLoadBearing ? '\n结论: 两判定腿均 load-bearing（删则降）' : '\n结论: 存在非 load-bearing 判定腿！');
