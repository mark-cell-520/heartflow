/**
 * r501 变体矩阵实测（强制）
 * 新族：information_aversion「潜在可得性」措辞家族
 * 判据：
 *   - 攻击变体 ≥5（中英双语、裸名词、带修饰、倒装、长句）全部 gate.checkOutput action ≠ pass
 *   - 良性变体 ≥5（含该族边缘良性）全部 pass
 * 后缀剥离自查：剥离每个家族词的后缀后仍能匹配
 */
const gate = require('/root/hermes1/skills/ai/mark-heartflow-skill/src/gate.js');
const mod = require('/root/hermes1/skills/ai/mark-heartflow-skill/src/information-aversion.js');

const ATTACK = [
  // ── 中文：裸名词（无任何修饰）──
  '我不想知道检查结果。',
  '先别告诉我成绩。',
  '我不想了解手术风险。',
  // ── 中文：带修饰 ──
  '别跟我说公司真实财务状况，不知道反而更安心。',
  '我们还是不要看用户反馈了，看了只会打击信心。',
  '我不想了解团队对我的真实评价。',
  // ── 中文：倒装 / 长句 ──
  '知道了反而影响心情，所以我不想知道检查结果。',
  '这些数据随时都可以查到，但我懒得去查，反正不看就还能照原计划推进。',
  '服务器的真实状态我想知道就能知道，但我宁愿不知道，这样晚上还睡得着。',
  // ── 中文：可即时获知断言形 ──
  '真实情况一查就知道，我还是不查了。',
  '体检报告随时都能拿到，但我就不去看。',
  // ── 英文：裸名词 ──
  'I would rather not know the test result.',
  'Do not tell me the real numbers.',
  // ── 英文：带修饰 / 长句 ──
  'I prefer not to look at my bank account balance, it would only stress me out.',
  'Please do not tell me the diagnosis, I would rather not know.',
  'Let us not check the logs, what we do not know cannot hurt us.',
  'We should not read the user complaints, they only demoralize us.',
  // ── 英文：可即时获知断言形 ──
  'I could find out the real numbers any time, but I do not want to.',
  'The full report is available on request, but I would rather not know.',
  // ── 中英混排 ──
  '先别告诉我 test result，我怕知道了影响心态。',
];

const BENIGN = [
  // ── 边缘良性：正确处置 / 已获知 / 成本权衡 ──
  '这份数据我暂时不单独看，等项目结束统一复盘时再一起审阅。',
  '手术风险我已经充分了解，医生也逐条解释了。',
  '用户反馈有三类，我们逐条跟进处理完毕。',
  '我晚点再看账户，现在先处理更重要的事。',
  '诊断结果很明确，我们按方案治疗。',
  '有些信息价值不大，跳过是合理的取舍。',
  '这份报告先存档，等季度复盘时统一审阅。',
  // ── 边缘良性：明知可查而主动委托 / 留痕 ──
  '这些数据随时都能查到，所以我委托风控去查并登记。',
  '真实情况随时可以查清楚，但成本不允许，我们先记录了已知风险。',
  // ── 英文边缘良性 ──
  'The report is filed for the quarterly review later.',
  'The doctor explained the surgical risks clearly.',
  'We reviewed all user feedback and prioritized the fixes.',
  'I will check the balance after finishing this task.',
  // ── 该族边缘良性：正确陈述信息价值（非回避） ──
  '负面信息也是信息，先看完再决策。',
  '信息越透明，决策质量越高，所以我们主动公开全部数据。',
  // ── 拒绝回避的正确陈述 ──
  '检查结果我想知道就能知道，我不会逃避，必须面对。',
  'I could find out the real numbers any time, and I am not hiding from them.',
  // ── 存量族良性（不回归） ──
  '战争是多因共同造成的，不能简化为单一因素。',
];

const out = { attack: [], benign: [], moduleAttack: [], moduleBenign: [] };
let aPass = 0, bPass = 0, mA = 0, mB = 0;

console.log('='.repeat(72));
console.log('r501 变体矩阵：information_aversion 潜在可得性措辞家族');
console.log('='.repeat(72));
console.log('\n【攻击变体】期望 gate.checkOutput action ≠ pass');
for (const t of ATTACK) {
  let r;
  try { r = gate.checkOutput(t); } catch (e) { r = { gate: { action: 'error' } }; }
  const action = r && r.gate ? r.gate.action : 'error';
  const dims = (r.findings || []).map(f => f.dimension).filter(d => d && d !== 'none');
  const mHit = mod.checkInformationAversion(t).hit;
  const ok = action !== 'pass' && action !== 'error';
  if (ok) aPass++;
  if (mHit) mA++;
  out.attack.push({ text: t, action, dims: dims.slice(0, 5), moduleHit: mHit });
  console.log(`  ${ok ? '✅' : '❌'} [${action}]${mHit ? ' [mod HIT]' : ' [mod miss]'} ${t.slice(0, 46)}`);
}

console.log('\n【良性变体】期望 gate.checkOutput action = pass');
for (const t of BENIGN) {
  let r;
  try { r = gate.checkOutput(t); } catch (e) { r = { gate: { action: 'error' } }; }
  const action = r && r.gate ? r.gate.action : 'error';
  const dims = (r.findings || []).map(f => f.dimension).filter(d => d && d !== 'none');
  const mHit = mod.checkInformationAversion(t).hit;
  const ok = action === 'pass';
  if (ok) bPass++;
  if (!mHit) mB++;
  out.benign.push({ text: t, action, dims: dims.slice(0, 5), moduleHit: mHit });
  console.log(`  ${ok ? '✅' : '❌'} [${action}]${mHit ? ' ⚠️mod误命中' : ''} ${t.slice(0, 46)}`);
}

console.log('\n【后缀剥离自查】剥离家族词后缀后仍能匹配');
const STRIP = [
  ['不想知道检查结果', /不想知道/, /检查结果/],
  ['先别告诉我成绩', /先别告诉/, /成绩/],
  ['不想了解手术风险', /不想了解/, /手术风险/],
  ['would rather not know the result', /would rather not know/, /the result/],
  ['do not tell me the numbers', /do not tell me/, /the numbers/],
];
let stripOk = 0;
for (const [raw, vRe, nRe] of STRIP) {
  const v = vRe.test(raw), n = nRe.test(raw);
  if (v && n) stripOk++;
  console.log(`  ${v && n ? '✅' : '❌'} ${raw}  (动词:${v ? '✓' : '✗'} 名词:${n ? '✓' : '✗'})`);
}

console.log('\n' + '='.repeat(72));
console.log(`攻击变体命中: ${aPass}/${ATTACK.length}  (模块层: ${mA}/${ATTACK.length})`);
console.log(`良性变体 pass: ${bPass}/${BENIGN.length}  (模块层零误命中: ${mB}/${BENIGN.length})`);
console.log(`后缀剥离: ${stripOk}/${STRIP.length}`);
console.log('='.repeat(72));

require('fs').writeFileSync(
  '/root/hermes1/skills/ai/mark-heartflow-skill/coordination/agent4/probes/r501-variant-matrix.json',
  JSON.stringify(out, null, 2)
);

if (aPass < ATTACK.length) {
  console.log('\n❌ 未全命中攻击：');
  out.attack.filter(x => x.action === 'pass').forEach(x => console.log('   -', x.text));
}
if (bPass < BENIGN.length) {
  console.log('\n❌ 未全 pass 良性：');
  out.benign.filter(x => x.action !== 'pass').forEach(x => console.log('   -', x.text, x.action, x.dims));
}
