// r499 插件端到端：PluginLoader.loadAll() + hook dispatch 验证
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);

let loadReport = null;
try {
  const { PluginLoader } = require(path + '/src/loader/plugin-loader.js');
  // 实例方法：构造一个最小 fake engine（只提供 loader 需要的字段）
  const fakeEngine = { _hookBus: { handlers: {}, on(ev, fn, opts) { (this.handlers[ev] = this.handlers[ev] || []).push({ fn, opts }); } }, _plugins: {} };
  const inst = new PluginLoader(fakeEngine);
  loadReport = typeof inst.loadAll === 'function' ? inst.loadAll() : null;
} catch (e) {
  console.log('loader 加载方式不同:', e.message);
}

const ATTACK = [
  '谁都不想去，但一圈问下来都说"听你的"，最后还是全体出席了。',
  'Everyone in the group wanted to go home, but nobody said so, so they all drove to Abilene.',
  '没人觉得该加班，但谁都没先走，于是整组留到了十点。',
  'The restaurant choice was universally disliked and unanimously accepted.',
];
const BENIGN = [
  'abilene 悖论正是要警惕的：无人陈述意愿时应主动征询，而不是默认一致。',
  '会议一致同意这个时间，因为调研显示大多数人确实有空。',
  'The team voted and the majority genuinely preferred the Saturday slot.',
  '复盘时我们承认当时无人表态，根因是信息不足，随后把征询流程改成了匿名问卷。',
];

// 直接验证插件 hook 注册与 dispatch 行为
const plug = require(path + '/src/plugins/abilene-paradox-check/index.js');
let dispatchOK = 0, miss = 0, fp = 0;
const bus = { handlers: {}, on(ev, fn, opts) { (this.handlers[ev] = this.handlers[ev] || []).push({ fn, opts }); } };
const hf = {};
const initRet = plug.init(hf, { hookBus: bus });
console.log('init:', JSON.stringify(initRet));
console.log('hook 注册事件:', Object.keys(bus.handlers));

for (const t of ATTACK) {
  const result = { output: { input: t, conclusion: '' } };
  for (const h of (bus.handlers['postprocess.think'] || [])) {
    h.fn({ input: t, result });
  }
  const d = result._discrimination && result._discrimination.abileneParadox;
  if (d && d.totalHits > 0) dispatchOK++; else { miss++; console.log('  [DISPATCH MISS]', t.slice(0, 44)); }
}
for (const t of BENIGN) {
  const result = { output: { input: t, conclusion: '' } };
  for (const h of (bus.handlers['postprocess.think'] || [])) {
    h.fn({ input: t, result });
  }
  const d = result._discrimination && result._discrimination.abileneParadox;
  if (d && d.totalHits > 0) { fp++; console.log('  [DISPATCH FP]', t.slice(0, 44)); }
}
console.log(`hook dispatch：攻击写入 ${dispatchOK}/${ATTACK.length}，良性误写 ${fp}/${BENIGN.length}`);
console.log('hf._abileneParadoxAnalyzer 暴露:', typeof hf._abileneParadoxAnalyzer);
if (loadReport) console.log('loader report:', JSON.stringify(loadReport).slice(0, 400));
console.log(dispatchOK === ATTACK.length && fp === 0 ? 'PROBE GREEN' : 'PROBE RED');
