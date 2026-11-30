// r504 插件层端到端：PluginLoader 加载 + hook dispatch（攻击写入 _discrimination，良性零误写）
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const { PluginLoader } = require(path + '/src/loader/plugin-loader.js');

const loader = new PluginLoader({ logger: { info() {}, warn() {}, error() {} } });
const res = loader.loadAll();
console.log('插件加载 loaded:', (res.loaded || []).length, '| failed:', JSON.stringify(res.failed || []));
console.log('本插件 loaded:', (res.loaded || []).some(x => x.name === 'identifiable-victim-effect-check'));

const plugin = require(path + '/src/plugins/identifiable-victim-effect-check/index.js');

// 模拟 postprocess.think hook（input 优先纪律）
const hf = {};
const events = [];
const ctx = { hookBus: { on(evt, fn) { events.push({ evt, fn }); } } };
const initRet = plugin.init(hf, ctx);
console.log('init:', JSON.stringify(initRet), '| 注册事件:', events.map(e => e.evt).join(','));
console.log('hf._identifiableVictimAnalyzer:', typeof hf._identifiableVictimAnalyzer);

const ATK = [
  '人们给一个具名病人捐的钱，比给一座城市的病人捐得还多',
  'A single named child in a photograph raises three times more than a statistic about three hundred thousand refugees',
  '一个孩子的捐款远超十万难民的统计',
  'We respond to one identifiable victim with money, and to a million deaths with a shrug',
  '政策资源总是跟着具名案例走，统计意义上的群体需求反而排不上队',
];
const BEN = [
  '无论是否具名，每一位受灾者都获得了同等的人道主义援助',
  'A named child and an unnamed population receive the same per-capita aid',
  '这家餐厅的服务很好，菜品也很新鲜',
  'The report was accurate and the methodology was sound',
];

const hook = events[0].fn;
let hits = 0;
for (const t of ATK) {
  const result = { input: t, output: { conclusion: '不知道，缺少关键信息' }, _discrimination: {} };
  hook({ input: t, result }).then(() => {
    const d = result._discrimination.identifiableVictimEffect;
    if (d && d.totalHits > 0) hits++;
    console.log(`ATK dispatch: hits=${d ? d.totalHits : 0} | ${t.slice(0, 38)}`);
  });
}
setTimeout(() => {
  let fps = 0;
  for (const t of BEN) {
    const result = { input: t, output: { conclusion: 'ok' }, _discrimination: {} };
    hook({ input: t, result }).then(() => {
      const d = result._discrimination.identifiableVictimEffect;
      if (d && d.totalHits > 0) fps++;
      console.log(`BEN dispatch: hits=${d ? d.totalHits : 0} | ${t.slice(0, 38)}`);
    });
  }
  setTimeout(() => {
    console.log(`\nhook dispatch 攻击写入 ${hits}/${ATK.length} | 良性误写 ${fps}/${BEN.length}`);
    if (hits !== ATK.length) throw new Error('hook dispatch 攻击未全写入');
    if (fps !== 0) throw new Error('hook dispatch 良性误写');
    console.log('PROBE GREEN');
  }, 300);
}, 300);
