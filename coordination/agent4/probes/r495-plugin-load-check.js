
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const { PluginLoader } = require(path + '/src/loader/plugin-loader.js');
// 最小 hf mock
const hf = { _hookBus: null };
// 真 hookBus
try {
  const HB = require(path + '/src/core/hook-bus.js');
  hf._hookBus = new HB.HookBus ? new HB.HookBus() : (HB.default ? new HB.default() : null);
  console.log('hookBus keys:', Object.keys(HB).join(','));
} catch (e) { console.log('hookBus load err:', e.message); }
const loader = new PluginLoader(hf);
const r = loader.loadAll();
console.log('loaded:', JSON.stringify(r.loaded, null, 1));
console.log('failed:', JSON.stringify(r.failed, null, 1));
