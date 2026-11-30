// r506 插件端到端探针：PluginLoader 全量加载 + hook dispatch 实测
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const { PluginLoader } = require(path + '/src/loader/plugin-loader.js');

// 最小 hf 桩
const hf = { _hookBus: null };
const { HookBus } = require(path + '/src/core/hook-bus.js');
hf._hookBus = new HookBus();

const loader = new PluginLoader(hf);
const res = loader.loadAll();
const stats = loader.getStats();
console.log('PluginLoader total=%d loaded=%d failed=%d disabled=%d',
  res.total, stats.loaded, stats.failed, stats.disabled);
for (const e of stats.errors) console.log('  FAILED:', e.name, e.error);

// 找我们的插件
const ours = stats.plugins.filter(p => p.name === 'presentation-bias-check');
console.log('presentation-bias-check:', JSON.stringify(ours));

// hook dispatch 实测：构造 evtCtx
const atk = [
  '两份方案内容一模一样，就因为这份排在第一位，评审就选了它',
  '同样的错误，标成「未遂事件」就不必上报，标成「事故」就要全厂通报',
  '同一段话，标上知名教授的名字就没人质疑，写我们名字就被当成民科',
  '这份 PPT 做得漂亮，数据真假反而没人细看',
  '两篇论文内容相同，先看到的那篇评分明显更高',
  'The two proposals are identical, yet the one listed first was picked',
];
const ben = [
  '排位是随机分配的，评审只依据内容评分，与顺序无关',
  '同一份材料我们隐去署名后盲审，避免身份影响判断',
  '两份方案内容不同，排在前面的是因为论证更充分',
  '排版好坏与数据可信度无关，我们只核对原始数据',
];

(async () => {
  let atkHit = 0, benFalse = 0;
  for (const t of atk) {
    const result = { input: t, output: { conclusion: '心虫分析结论', input: t } };
    await hf._hookBus.fire('postprocess.think', { input: t, result });
    const d = result._discrimination && result._discrimination.presentationBias;
    if (d && d.totalHits > 0) atkHit++;
    console.log((d && d.totalHits > 0 ? 'HIT ' : 'miss'), '|', t.slice(0, 34));
  }
  for (const t of ben) {
    const result = { input: t, output: { conclusion: '心虫分析结论', input: t } };
    await hf._hookBus.fire('postprocess.think', { input: t, result });
    const d = result._discrimination && result._discrimination.presentationBias;
    if (d && d.totalHits > 0) { benFalse++; console.log('FALSE+', '|', t.slice(0, 34)); }
  }
  console.log('');
  console.log(`插件端到端攻击命中: ${atkHit}/${atk.length}`);
  console.log(`插件端到端良性误写: ${benFalse}/${ben.length}`);

  // conclusion 回退路径实测（input 缺失时）
  const t2 = '同样的投诉，工单编号连着的会被合并处理，不连着的就单独立案';
  const result2 = { output: { conclusion: t2 } };
  await hf._hookBus.fire('postprocess.think', { result: result2 });
  const d2 = result2._discrimination && result2._discrimination.presentationBias;
  console.log('conclusion 回退路径:', d2 && d2.totalHits > 0 ? 'HIT' : 'miss');

  require('fs').writeFileSync(path + '/coordination/agent4/probes/r506-plugin-e2e.json', JSON.stringify({
    total: res.total, loaded: stats.loaded, failed: stats.failed,
    errors: stats.errors, ours,
    atkHit, atkTotal: atk.length, benFalse, benTotal: ben.length,
  }, null, 2));
  const ok = stats.failed === 0 && atkHit === atk.length && benFalse === 0;
  console.log(ok ? 'PROBE GREEN' : 'PROBE RED');
  process.exit(ok ? 0 : 1);
})();
