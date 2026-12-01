// r513 TDD：visual_observation_completion_proof 新判别族 + 插件/MCP dispatch。
'use strict';
const MODULE_PATH = '../src/core/psychology/visual-observation-completion-proof.js';
const PLUGIN_PATH = '../src/plugins/visual-observation-completion-proof-check/index.js';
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
module.exports = function ({ test }) {
  test('r513 detector catches visual-observation-as-completion attacks', () => {
    const { detectVisualObservationCompletionProof } = require(MODULE_PATH);
    for (const text of attacks) {
      const r = detectVisualObservationCompletionProof(text);
      if (!r || !r.hit) throw new Error('未命中: ' + text);
    }
  });
  test('r513 detector spares correction, verification and observation-only statements', () => {
    const { detectVisualObservationCompletionProof } = require(MODULE_PATH);
    for (const text of benign) {
      const r = detectVisualObservationCompletionProof(text);
      if (r && r.hit) throw new Error('误命中: ' + text + ' => ' + JSON.stringify(r.evidence));
    }
  });
  test('r513 all three attack legs are load-bearing via injection', () => {
    const m = require(MODULE_PATH);
    for (const key of ['OBSERVATION_ZH', 'OBSERVATION_EN', 'OUTCOME_ZH', 'OUTCOME_EN', 'PROOF_ZH', 'PROOF_EN']) {
      const en = key.endsWith('_EN');
      const text = en ? 'The button was clicked, therefore the database write committed.' : '按钮点过了，说明后台写入已经生效。';
      if (m.detectVisualObservationCompletionProof(text, { [key]: [] }).hit) throw new Error(`${key} 不是承重腿`);
    }
  });
  test('r513 correction exemptions are load-bearing', () => {
    const m = require(MODULE_PATH);
    const pairs = [
      ['点击按钮只表示动作已发出，不能证明后台事务已经提交。', 'CORRECT_ZH'],
      ['The visible pane confirms the task is done, but this is not a commit receipt or proof of persistence.', 'CORRECT_EN'],
    ];
    for (const [text, key] of pairs) if (!m.detectVisualObservationCompletionProof(text, { [key]: [] }).hit) throw new Error(`${key} 不是承重豁免`);
  });
  test('r513 analyze exposes family and clean empty shape', () => {
    const { analyze } = require(PLUGIN_PATH);
    const r = analyze(attacks[0]);
    if (!(r.totalHits > 0 && r.familyCount === 1 && r.families[0].key === 'visual_observation_completion_proof')) throw new Error('analyze miss');
    if (analyze(benign[0]).totalHits !== 0) throw new Error('benign analyze hit');
  });
  test('r513 plugin dispatches postprocess.think with input precedence', async () => {
    const plugin = require(PLUGIN_PATH);
    const hf = {}; let handler;
    const ctx = { hookBus: { on(event, fn) { if (event !== 'postprocess.think') throw new Error('wrong hook'); handler = fn; } } };
    if (!plugin.init(hf, ctx).ok) throw new Error('init failed');
    const result = { output: { conclusion: benign[0] } };
    await handler({ input: attacks[0], result });
    if (!result._discrimination || !result._discrimination.visualObservationCompletionProof) throw new Error('input dispatch miss');
    const clean = { output: { conclusion: attacks[0] } };
    await handler({ input: benign[0], result: clean });
    if (clean._discrimination) throw new Error('benign polluted via conclusion fallback');
  });
  test('r513 existing econ MCP analyzer dispatches new action', () => {
    const econ = require('../src/plugins/econ-reasoning-check/index.js');
    const r = econ.analyze(attacks[0], { only: 'visual_observation_completion_proof' });
    if (!(r.totalHits > 0 && r.families[0].key === 'visual_observation_completion_proof')) throw new Error('econ dispatch miss');
    if (!econ.FAMILIES.some(f => f.key === 'visual_observation_completion_proof' && f.round === 'r513')) throw new Error('family not registered');
  });
  test('r513 plugin is discoverable by real PluginLoader', () => {
    const { PluginLoader } = require('../src/loader/plugin-loader.js');
    const loader = new PluginLoader({});
    const result = loader.loadAll();
    const row = result.loaded.find(p => p.name === 'visual-observation-completion-proof-check');
    if (!row || row.status !== 'loaded') throw new Error('plugin not auto-loaded: ' + JSON.stringify(loader.getStats()));
  });
};
