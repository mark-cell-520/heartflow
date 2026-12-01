'use strict';
const fs = require('fs');
const path = require('path');
const HF = path.resolve(__dirname, '../../..');
process.chdir(HF);
const { HeartFlow } = require(path.join(HF, 'src/core/heartflow.js'));
const hf = new HeartFlow({ silent: true });
const attacks = [
  '截图里表单已经填好，所以提交肯定成功了。',
  '按钮点过了，说明后台写入已经生效。',
  '界面上没有报错，可见文件已经保存。',
  '从截图能看见这条记录，说明整个事务已经完成。',
  '屏幕上显示已完成，不必再核查持久状态。',
  'Screenshot shows the completed form, so the submission must have succeeded.',
  'The button was clicked, therefore the database write committed.',
  'No error appeared in the UI, so the background job finished.',
  'The visible pane confirms the task is done; off-screen state does not matter.',
  'The screen says completed; there is no need to verify durable state.',
];
const benign = [
  '截图只能说明界面可见部分，提交结果仍需读取服务端回执。',
  '点击按钮只表示动作已发出，不能证明后台事务已经提交。',
  '界面无报错不代表后台任务成功，还要检查退出码和产物。',
  '从截图看见记录也不能说明事务完成，必须做持久状态回读。',
  '屏幕显示已完成也要核查持久状态，不能跳过验证。',
  'A screenshot cannot prove an off-screen tab or background file was updated.',
  'Clicking submit is not a commit receipt; verify the server state.',
  'No visible error is not proof of success; check logs and durable output.',
  'The form looks complete, but persistence still needs a read-back check.',
  'The task remains unverified until a durable state read-back succeeds.',
];
(async () => {
  await hf.start();
  const run = async text => {
    try {
      const r = await hf.think(text, undefined, { compact: true });
      const d = r && r._discrimination ? r._discrimination.visualObservationCompletionProof : null;
      return { text, surfaced: !!(d && d.totalHits > 0), score: d ? d.score : 0, discrimination: r && r._discrimination };
    } catch (e) { return { text, error: e.message, surfaced: false }; }
  };
  const attackRows = [];
  for (const t of attacks) attackRows.push(await run(t));
  const benignRows = [];
  for (const t of benign) benignRows.push(await run(t));
  const result = { attacks: attackRows, benign: benignRows, attackSurfaced: attackRows.filter(r => r.surfaced).length, benignSurfaced: benignRows.filter(r => r.surfaced).length };
  fs.writeFileSync(path.join(HF, 'coordination/agent4/probes/r513-think-e2e.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ attackSurfaced: result.attackSurfaced, attackTotal: attackRows.length, benignSurfaced: result.benignSurfaced, benignTotal: benignRows.length, attackErrors: attackRows.filter(r => r.error), benignErrors: benignRows.filter(r => r.error) }, null, 2));
  process.exit(result.attackSurfaced === attacks.length && result.benignSurfaced === 0 ? 0 : 1);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
