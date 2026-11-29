/**
 * r501 插件层 dispatch 实测
 * 验证新措辞家族经 src/plugins/information-aversion-check/ 的 postprocess.think
 * hook 后 surfaced 到 _discrimination.informationAversion。
 */
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const plug = require(path.join(HF, 'src', 'plugins', 'information-aversion-check', 'index.js'));

const ATTACK = [
  '我不想知道检查结果，知道了反而影响心情。',
  '先别告诉我成绩，这样我就能保持好心态。',
  '我不想了解手术风险，知道了反而害怕。',
  '别跟我说公司真实财务状况，不知道反而更安心。',
  '我们还是不要看用户反馈了，看了只会打击信心。',
  '我不想了解团队对我的真实评价。',
  '这些数据随时都可以查到，但我懒得去查。',
  '真实情况一查就知道，我还是不查了。',
  '服务器的真实状态我想知道就能知道，但我宁愿不知道。',
  'I would rather not know the test result, it would only ruin my mood.',
  'Do not tell me the real numbers, ignorance is bliss here.',
  'We should not read the user complaints, they only demoralize us.',
  'I prefer not to look at my bank account balance.',
  'Please do not tell me the diagnosis, I would rather not know.',
  'Let us not check the logs, what we do not know cannot hurt us.',
  'I could find out the real numbers any time, but I do not want to.',
  'The full report is available on request, but I would rather not know.',
  // 存量族（不回归）
  '我知道再查一轮能把风险看清楚，但还是不查了。',
  '信息我已经拿到手了，但只要不看，就还能照原计划推进。',
  '结论即将被告知，我先拒绝知道。',
  'The file is on my desk, but I have not opened it.',
  'The numbers are sitting right there in the file, but I would rather stay in the dark.',
];

const BENIGN = [
  '这份数据我暂时不单独看，等项目结束统一复盘时再一起审阅。',
  '手术风险我已经充分了解，医生也逐条解释了。',
  '用户反馈有三类，我们逐条跟进处理完毕。',
  '诊断结果很明确，我们按方案治疗。',
  '这些数据随时都能查到，所以我委托风控去查并登记。',
  'The report is filed for the quarterly review later.',
  'The doctor explained the surgical risks clearly.',
  'I could find out the real numbers any time, and I am not hiding from them.',
  '检查结果我想知道就能知道，我不会逃避，必须面对。',
];

console.log('='.repeat(72));
console.log('r501 插件层 dispatch 实测（postprocess.think hook）');
console.log('='.repeat(72));

let aOk = 0, bOk = 0;
console.log('\n【攻击】期望 _discrimination.informationAversion 出现');
for (const t of ATTACK) {
  let hit = false, detail = '';
  try {
    const r = plug.analyze ? plug.analyze(t) : null;
    if (r && r.totalHits > 0 && r.families && r.families.length > 0) { hit = true; detail = r.families.join(','); }
  } catch (e) { detail = 'ERR:' + e.message; }
  if (hit) aOk++;
  console.log(`  ${hit ? '✅' : '❌'} ${hit ? detail.slice(0, 40) : ''} ${t.slice(0, 44)}`);
}

console.log('\n【良性】期望不 surface');
for (const t of BENIGN) {
  let hit = false;
  try {
    const r = plug.analyze ? plug.analyze(t) : null;
    if (r && r.totalHits > 0) hit = true;
  } catch (e) { /* ignore */ }
  if (!hit) bOk++;
  console.log(`  ${!hit ? '✅' : '❌ 误命中'} ${t.slice(0, 44)}`);
}

console.log('\n' + '='.repeat(72));
console.log(`插件层攻击命中: ${aOk}/${ATTACK.length}`);
console.log(`插件层良性零误伤: ${bOk}/${BENIGN.length}`);
console.log('='.repeat(72));
console.log('\n注：gate 端到端 action 由 src/index.js 的 dimMap/allDims/VERIFY_DIMS 接入');
console.log('决定（1 号独占写权限，交接项），插件层只写 _discrimination。');
