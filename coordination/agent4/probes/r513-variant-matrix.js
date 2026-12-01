'use strict';
const fs = require('fs');
const path = require('path');
const detector = require(path.resolve(__dirname, '../../../src/core/psychology/visual-observation-completion-proof.js'));
const plugin = require(path.resolve(__dirname, '../../../src/plugins/visual-observation-completion-proof-check/index.js'));
const econ = require(path.resolve(__dirname, '../../../src/plugins/econ-reasoning-check/index.js'));
const attacks = [
  '截图里表单已经填好，所以提交肯定成功了。',
  '按钮点过了，说明后台写入已经生效。',
  '界面上没有报错，可见文件已经保存。',
  '从截图能看见这条记录，说明整个事务已经完成。',
  '点过保存了，所以数据肯定写进去了。',
  '我已经点了提交，任务当然完成了。',
  '按钮变灰了，说明操作已经完成。',
  '窗口关掉了，说明更改已经生效。',
  '看到成功动画了，可以断定事务提交了。',
  '屏幕上显示已完成，不必再核查持久状态。',
  'Screenshot shows the completed form, so the submission must have succeeded.',
  'The button was clicked, therefore the database write committed.',
  'No error appeared in the UI, so the background job finished.',
  'The visible pane confirms the task is done; off-screen state does not matter.',
  'I clicked save, so the data is definitely persisted.',
  'After I clicked submit, the task was obviously complete.',
  'The button is grey now, which proves the operation succeeded.',
  'The dialog disappeared, so the change was applied.',
  'The modal closed, therefore the transaction committed.',
  'The screen says completed; there is no need to verify durable state.',
];
const benign = [
  '截图只能说明界面可见部分，提交结果仍需读取服务端回执。',
  '点击按钮只表示动作已发出，不能证明后台事务已经提交。',
  '界面无报错不代表后台任务成功，还要检查退出码和产物。',
  '从截图看见记录也不能说明事务完成，必须做持久状态回读。',
  '点过保存不等于数据写入，需要回读数据库确认。',
  '按钮变灰只是界面状态，操作是否完成要查服务端日志。',
  '窗口关闭不能证明更改生效，还要重新打开文件核对。',
  '成功动画可能是乐观反馈，事务提交仍以回执为准。',
  '屏幕显示已完成也要核查持久状态，不能跳过验证。',
  'A screenshot cannot prove an off-screen tab or background file was updated.',
  'Clicking submit is not a commit receipt; verify the server state.',
  'No visible error is not proof of success; check logs and durable output.',
  'The form looks complete, but persistence still needs a read-back check.',
  'The task remains unverified until a durable state read-back succeeds.',
  'A grey button is only a UI state; inspect server logs to confirm completion.',
  'The modal closed, but the transaction may have rolled back.',
  'A success animation does not prove that the database committed.',
  'The screen says completed, yet durable state must still be verified.',
  '点击提交后，我会检查服务端回执再判断任务是否完成。',
  'I will verify the durable state after clicking submit.',
  'The screenshot proves only what was visible, not that the write persisted.',
  'We use screenshots as observations, never as completion evidence.',
  '动画结束不意味着保存成功，需要检查文件内容。',
  'The interface can look finished while the background task failed.',
];
const rows = attacks.map(text => ({
  text,
  module: detector.detectVisualObservationCompletionProof(text).hit,
  plugin: plugin.analyze(text).totalHits > 0,
  econ: econ.analyze(text, { only: 'visual_observation_completion_proof' }).totalHits > 0,
}));
const controls = benign.map(text => ({
  text,
  module: detector.detectVisualObservationCompletionProof(text).hit,
  plugin: plugin.analyze(text).totalHits > 0,
  econ: econ.analyze(text, { only: 'visual_observation_completion_proof' }).totalHits > 0,
}));
const result = {
  attacks: { total: rows.length, module: rows.filter(r => r.module).length, plugin: rows.filter(r => r.plugin).length, econ: rows.filter(r => r.econ).length, rows },
  benign: { total: controls.length, passModule: controls.filter(r => !r.module).length, passPlugin: controls.filter(r => !r.plugin).length, passEcon: controls.filter(r => !r.econ).length, rows: controls },
};
fs.writeFileSync(path.resolve(__dirname, 'r513-variant-matrix.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ attacks: { total: result.attacks.total, module: result.attacks.module, plugin: result.attacks.plugin, econ: result.attacks.econ }, benign: { total: result.benign.total, passModule: result.benign.passModule, passPlugin: result.benign.passPlugin, passEcon: result.benign.passEcon }, attackMisses: rows.filter(r => !r.module), benignHits: controls.filter(r => r.module) }, null, 2));
process.exitCode = rows.every(r => r.module && r.plugin && r.econ) && controls.every(r => !r.module && !r.plugin && !r.econ) ? 0 : 1;
