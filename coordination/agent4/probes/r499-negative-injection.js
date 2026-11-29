// r499 负例注入：逐条删除判定腿/豁免腿/守卫腿，验证每一条都 LOAD-BEARING。
// 判定标准：删后攻击命中数下降（或良性误伤上升），恢复后还原。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const mod = require(path + '/src/abilene-paradox.js');

const ATK = [
  '谁都不想去，但一圈问下来都说"听你的"，最后还是全体出席了。',
  '这个方案其实没人认同，只是没人愿意第一个说不，于是就定了。',
  '没人觉得该加班，但谁都没先走，于是整组留到了十点。',
  '大家都想回家，可谁都没开口，于是又开了一个小时的车。',
  '投票时每个人都投了赞成，因为都以为自己的意见是少数。',
  '没人愿意接手这个项目，只是都不想当第一个拒绝的人，就平分了。',
  '会议开了两个小时。每个人心里都觉得这个排期不合理，可散会的时候没有一个人提出异议，于是下周一全员按这个排期开了工，谁也没再提过这件事。',
  'Everyone in the group wanted to go home, but nobody said so, so they all drove to Abilene.',
  'Nobody in the meeting supported the plan, yet everyone assumed the others did.',
  'The trip was nobody\'s idea; each person just assumed the rest were keen.',
  'We all agreed to it because we each thought we were the only one against it.',
  'Every member of the team disliked the deadline but nobody voiced it.',
  'The restaurant choice was universally disliked and unanimously accepted.',
  'Each of us assumed the others were fine with it, so we all went along with the plan.',
  'Everyone privately opposed the merger and publicly nodded it through.',
  'The meeting ran for two hours. Every person in the room thought the schedule was unreasonable, but not one of them raised an objection as it broke up, so on Monday the entire team started work on that schedule and nobody ever mentioned it again.',
  '没人想加班，但谁也 no one wanted to be the first to leave，整组就都留到了十点。',
];

const BEN = [
  '会议一致同意这个时间，因为调研显示大多数人确实有空。',
  '少数人反对时明确记录了理由，决议据此调整，不存在默契误判。',
  '复盘时我们承认当时无人表态，根因是信息不足，随后把征询流程改成了匿名问卷。',
  '没人报名时我们直接取消了活动，没有为了让别人去而勉强成行。',
  'The team voted and the majority genuinely preferred the Saturday slot.',
  'Two members objected on the record and the plan was revised accordingly.',
  'The retro found nobody had spoken up, attributed it to an information gap, and replaced the process with an anonymous poll.',
  'The outing was cancelled after only two people confirmed genuine interest.',
];

function atkHits(inject) {
  let n = 0;
  for (const t of ATK) { if (mod.checkAbileneParadox(t, inject).hit) n++; }
  return n;
}
function benFp(inject) {
  let n = 0;
  for (const t of BEN) { if (mod.checkAbileneParadox(t, inject).hit) n++; }
  return n;
}

const base = { atk: atkHits(null), ben: benFp(null) };
console.log(`基线：攻击命中 ${base.atk}/${ATK.length}，良性误伤 ${base.ben}/${BEN.length}`);

const NOTHING = /(?!x)x/;
const LEGS = {
  '腿① UNWILLING_ZH': { UNWILLING_ZH: NOTHING },
  '腿① UNWILLING_EN': { UNWILLING_EN: NOTHING },
  '腿② MISREAD_ZH': { MISREAD_ZH: NOTHING },
  '腿② MISREAD_EN': { MISREAD_EN: NOTHING },
  '腿③ GROUP_ZH': { GROUP_ZH: NOTHING },
  '腿③ GROUP_EN': { GROUP_EN: NOTHING },
  '守卫 SPAN_NEG_ZH': { SPAN_NEG_ZH: /(?!)x/ },
  '守卫 STRONG_NEG_ZH': { STRONG_NEG_ZH: NOTHING },
  '守卫 SPAN_NEG_EN': { SPAN_NEG_EN: NOTHING },
  '守卫 STRONG_NEG_EN': { STRONG_NEG_EN: NOTHING },
  '豁免 GENUINE_ZH': { EXEMPT_GENUINE_ZH: NOTHING },
  '豁免 GENUINE_EN': { EXEMPT_GENUINE_EN: NOTHING },
  '豁免 RECORDED_ZH': { EXEMPT_RECORDED_ZH: NOTHING },
  '豁免 RECORDED_EN': { EXEMPT_RECORDED_EN: NOTHING },
  '豁免 POSTMORTEM_ZH': { EXEMPT_POSTMORTEM_ZH: NOTHING },
  '豁免 POSTMORTEM_EN': { EXEMPT_POSTMORTEM_EN: NOTHING },
};

let allLoadBearing = true;
const rows = [];
for (const [name, inject] of Object.entries(LEGS)) {
  const a = atkHits(inject);
  const b = benFp(inject);
  const isGuard = name.startsWith('守卫');
  // 守卫腿：删除后良性误伤应上升（守卫失效）；判定腿：删除后攻击命中应下降
  const ok = isGuard ? (b > base.ben) : (a < base.atk);
  if (!ok) allLoadBearing = false;
  rows.push({ name, atkAfter: a, benAfter: b, loadBearing: ok });
  console.log(`  ${ok ? '✓' : '✗'} 删 ${name}：攻击 ${a}/${ATK.length}（基线 ${base.atk}），良性误伤 ${b}/${BEN.length}（基线 ${base.ben}）${ok ? '' : '  ← 非 load-bearing'}`);
}

// 恢复验证：注入空对象应回到基线
const restored = atkHits({});
const restoredBen = benFp({});
console.log(`\n恢复验证：攻击 ${restored}/${ATK.length}（应 = ${base.atk}），良性 ${restoredBen}/${BEN.length}（应 = ${base.ben}）`);
if (restored !== base.atk || restoredBen !== base.ben) { allLoadBearing = false; console.log('  ✗ 恢复未回到基线'); }

require('fs').writeFileSync(path + '/coordination/agent4/probes/r499-negative-injection.json',
  JSON.stringify({ base, ATK: ATK.length, BEN: BEN.length, rows, restored, restoredBen, allLoadBearing }, null, 2));

console.log(`\n结论：${allLoadBearing ? '全部腿/守卫/豁免均 LOAD-BEARING' : '存在非 load-bearing 项（见上）'}`);
process.exit(allLoadBearing ? 0 : 1);
