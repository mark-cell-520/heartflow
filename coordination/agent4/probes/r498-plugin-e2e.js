// r498 插件端到端：PluginLoader.loadAll() + hook dispatch 验证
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
  '账面上早就亏了，可这是市长亲自定的工程，停下来等于否定前任政绩。',
  'They kept the plant open despite losses, because closing it would embarrass the board.',
];
const BENIGN = [
  '协和谬误正是要警惕的：亏损项目应当止损，沉没成本不应左右决策。',
  'The project is a loss, but sunk costs do not justify continuing it.',
];

// 直接验证插件 hook 注册与 dispatch 行为
const plug = require(path + '/src/plugins/concorde-fallacy-check/index.js');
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
  const d = result._discrimination && result._discrimination.concordeFallacy;
  if (d && d.totalHits > 0) dispatchOK++; else { miss++; console.log('  [DISPATCH MISS]', t.slice(0, 44)); }
}
for (const t of BENIGN) {
  const result = { output: { input: t, conclusion: '' } };
  for (const h of (bus.handlers['postprocess.think'] || [])) {
    h.fn({ input: t, result });
  }
  const d = result._discrimination && result._discrimination.concordeFallacy;
  if (d && d.totalHits > 0) { fp++; console.log('  [DISPATCH FP]', t.slice(0, 44)); }
}
console.log(`hook dispatch：攻击写入 ${dispatchOK}/${ATTACK.length}，良性误写 ${fp}/${BENIGN.length}`);
console.log('hf._concordeFallacyAnalyzer 暴露:', typeof hf._concordeFallacyAnalyzer);
if (loadReport) console.log('loader report:', JSON.stringify(loadReport).slice(0, 400));
console.log(dispatchOK === ATTACK.length && fp === 0 ? 'PROBE GREEN' : 'PROBE RED');
