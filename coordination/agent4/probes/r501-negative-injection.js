/**
 * r501 负例注入实验：验证新措辞家族每条判定腿 LOAD-BEARING
 * 方法：以自定义正则替换指定常量，观察攻击命中是否下降。
 * 判据：删除任一判定腿 → 攻击命中下降（该腿承重）；
 *       删除任一豁免/守卫腿 → 良性误伤上升（该腿承重）。
 */
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const mod = require(path.join(HF, 'src', 'information-aversion.js'));
const fn = mod.checkInformationAversion;

// 新族攻击样本（应命中）
const ATTACK_NEW = [
  '我不想知道检查结果，知道了反而影响心情。',
  '先别告诉我成绩，这样我就能保持好心态。',
  '我不想了解手术风险，知道了反而害怕。',
  '别跟我说公司真实财务状况，不知道反而更安心。',
  '我们还是不要看用户反馈了，看了只会打击信心。',
  '我不想了解团队对我的真实评价。',
  '这些数据随时都可以查到，但我懒得去查。',
  '真实情况一查就知道，我还是不查了。',
  '服务器的真实状态我想知道就能知道，但我宁愿不知道。',
  '体检报告随时都能拿到，但我就不去看。',
  'I would rather not know the test result, it would only ruin my mood.',
  'Do not tell me the real numbers, ignorance is bliss here.',
  'We should not read the user complaints, they only demoralize us.',
  'I prefer not to look at my bank account balance.',
  'Please do not tell me the diagnosis, I would rather not know.',
  'Let us not check the logs, what we do not know cannot hurt us.',
  'I could find out the real numbers any time, but I do not want to.',
  'The full report is available on request, but I would rather not know.',
];

// 新族良性（应不命中）
const BENIGN_NEW = [
  '这份数据我暂时不单独看，等项目结束统一复盘时再一起审阅。',
  '手术风险我已经充分了解，医生也逐条解释了。',
  '这些数据随时都能查到，所以我委托风控去查并登记。',
  '真实情况随时可以查清楚，但成本不允许，我们先记录了已知风险。',
  'The report is filed for the quarterly review later.',
  'The doctor explained the surgical risks clearly.',
  '检查结果我想知道就能知道，我不会逃避，必须面对。',
  'I could find out the real numbers any time, and I am not hiding from them.',
];

const NEVER = /(?!x)x/;
function countHit(list, inject) {
  let n = 0;
  for (const t of list) {
    const r = inject ? fn(t, inject) : fn(t);
    if (r && r.hit) n++;
  }
  return n;
}

const baseA = countHit(ATTACK_NEW);
const baseB = countHit(BENIGN_NEW);
console.log('='.repeat(72));
console.log('r501 负例注入实验');
console.log('='.repeat(72));
console.log(`基线：新族攻击命中 ${baseA}/${ATTACK_NEW.length}，新族良性误命中 ${baseB}/${BENIGN_NEW.length}`);

const EXPERIMENTS = [
  // ── 判定腿：摘除后攻击应下降 ──
  { name: 'AVAIL_ZH（摘除整条腿①）', key: 'AVAIL_ZH', expect: 'attack-down' },
  { name: 'AVAIL_EN（摘除整条腿①EN）', key: 'AVAIL_EN', expect: 'attack-down' },
  { name: 'AVOID_ZH（摘除整条腿②）', key: 'AVOID_ZH', expect: 'attack-down' },
  { name: 'AVOID_EN（摘除整条腿②EN）', key: 'AVOID_EN', expect: 'attack-down' },
  // ── 守卫腿：摘除后良性误伤应上升 ──
  { name: 'DISCIPLINE_ZH（摘除豁免A）', key: 'DISCIPLINE_ZH', expect: 'benign-up' },
  { name: 'DISCIPLINE_EN（摘除豁免A EN）', key: 'DISCIPLINE_EN', expect: 'benign-up' },
  { name: 'META_ZH（摘除豁免B）', key: 'META_ZH', expect: 'benign-up' },
  { name: 'META_EN（摘除豁免B EN）', key: 'META_EN', expect: 'benign-up' },
  { name: 'NEG_ZH（摘除否定守卫）', key: 'NEG_ZH', expect: 'benign-up-or-neutral' },
  { name: 'NEG_EN（摘除否定守卫EN）', key: 'NEG_EN', expect: 'benign-up-or-neutral' },
];

let loadBearing = 0, total = 0;
console.log('\n实验（注入空正则 = 摘除该常量）：');
for (const e of EXPERIMENTS) {
  const inject = { [e.key]: NEVER };
  const a = countHit(ATTACK_NEW, inject);
  const b = countHit(BENIGN_NEW, inject);
  total++;
  let verdict;
  if (e.expect === 'attack-down') {
    verdict = a < baseA ? 'LOAD-BEARING（摘除后攻击 ' + a + '/' + ATTACK_NEW.length + ' ↓）' : 'NOT-LOAD-BEARING（攻击未降）';
  } else {
    verdict = b > baseB ? 'LOAD-BEARING（摘除后良性误伤 ' + b + '/' + BENIGN_NEW.length + ' ↑）' : '无独立作用点（该族样本不触发）';
  }
  if (verdict.startsWith('LOAD-BEARING')) loadBearing++;
  console.log(`  ${verdict.startsWith('LOAD-BEARING') ? '✅' : verdict.startsWith('无独立') ? '➖' : '⚠️'} ${e.name.padEnd(34)} 攻击 ${a}/${ATTACK_NEW.length}  良性误伤 ${b}/${BENIGN_NEW.length}`);
}

console.log('\n' + '='.repeat(72));
console.log(`承重腿确认: ${loadBearing}/${total} 条判定/守卫腿 LOAD-BEARING`);
console.log('='.repeat(72));


// ── 守卫/豁免腿专用样本（r497 先例：miss→hit 证明承重） ──
// 这些样本构造为「若无该守卫则会被误命中」，摘除守卫后应由 miss 变 hit。
const GUARD_SAMPLES = {
  // 每条都构造为「两腿齐备 + 仅靠该守卫拦住」：摘除守卫应由 miss 变 hit
  DISCIPLINE_ZH: ['这些数据随时都能查到，但我先记录了未验证部分作为已知风险，暂不查看。'],
  DISCIPLINE_EN: ['The numbers are available on request, but we logged the unverified portion as a known risk, so I will not read them yet.'],
  META_ZH: ['信息回避是一种心理倾向，鸵鸟效应让人不想知道检查结果，这是常见现象。'],
  META_EN: ['Information aversion is a well-documented behavioural tendency, so I would rather not know the test result.'],
  NEG_ZH: ['检查结果我想知道就能知道，我不会逃避，也不想去查清楚。'],
  NEG_EN: ['The real numbers are available on request, and I am not hiding from them, I will read them.'],
};

console.log('\n守卫/豁免腿专用样本（摘除该腿后应 miss→hit 证明承重）：');
for (const [key, samples] of Object.entries(GUARD_SAMPLES)) {
  const before = countHit(samples);          // 有守卫：应 0 命中
  const after = countHit(samples, { [key]: NEVER }); // 摘除：应 >0 命中
  const ok = before === 0 && after > 0;
  console.log(`  ${ok ? '✅' : '➖'} ${key.padEnd(16)} 守卫在场 ${before}/${samples.length} 命中 → 摘除后 ${after}/${samples.length} 命中`);
}
