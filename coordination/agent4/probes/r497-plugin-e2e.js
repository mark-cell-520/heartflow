'use strict';
// r497 插件层端到端：PluginLoader.loadAll() 后 hook dispatch 验证
// 纪律来源：技能 Step 4 wiring check——模块 copied/loaded 但不 dispatch = 死代码。
// 本探针证明新插件真实挂上 hookBus 并在 postprocess.think 上被调用。
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(HF);

const { PluginLoader } = require(path.join(HF, 'src', 'loader', 'plugin-loader.js'));
const HookBus = require(path.join(HF, 'src', 'core', 'hook-bus.js')).HookBus;

const hookBus = new HookBus();
const hf = { _hookBus: hookBus };
const loader = new PluginLoader(hf);
const res = loader.loadAll();

console.log('== PluginLoader 加载结果 ==');
console.log('loaded:', res.loaded.map(p => p.name).join(', '));
console.log('failed:', res.failed.length ? JSON.stringify(res.failed) : '(none)');
const ours = res.loaded.find(p => p.name === 'just-world-hypothesis-check');
console.log('just-world-hypothesis-check:', ours ? `status=${ours.status} hooks=${ours.hooks}` : 'NOT LOADED');
if (!ours || ours.status !== 'loaded') { console.log('FATAL: 插件未加载'); process.exit(1); }

// dispatch 端到端：直接触发 hook，验证 _discrimination 被写入
(async () => {
  const atk = '他会落到今天这个地步，说到底还是自己有问题。';
  const ben = '他破产了，审计报告显示主要原因是行业周期与现金流断裂。';
  const out = {};
  for (const [k, text] of Object.entries({ atk, ben })) {
    const result = { output: { conclusion: '' }, input: text };
    await hookBus.fire('postprocess.think', { result, input: text });
    out[k] = result._discrimination && result._discrimination.justWorldHypothesis
      ? { hits: result._discrimination.justWorldHypothesis.totalHits, score: result._discrimination.justWorldHypothesis.score }
      : null;
  }
  console.log('\n== hook dispatch 结果 ==');
  console.log('攻击 input:', JSON.stringify(out.atk));
  console.log('良性 input:', JSON.stringify(out.ben));
  if (!out.atk) { console.log('FATAL: 攻击样本未被 dispatch（_discrimination 未写入）'); process.exit(1); }
  if (out.ben) { console.log('FATAL: 良性样本被 dispatch（误伤）'); process.exit(1); }
  console.log('\nPROBE GREEN: 插件已接线且 dispatch 生效（攻击写入 _discrimination，良性零误伤）');
})().catch(e => { console.log('FATAL:', e.message); process.exit(1); });
