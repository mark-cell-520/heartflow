
// r504 端到端 think() 验证：真实引擎路径（非 mock）确认 _discrimination.identifiableVictimEffect surfaced
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const { HeartFlow } = require(path + '/src/core/heartflow.js');
const hf = new HeartFlow({ silent: true });
const ATTACKS = [
  '人们给一个具名病人捐的钱，比给一座城市的病人捐得还多',
  'A single named child in a photograph raises three times more than a statistic about three hundred thousand refugees',
  '一个孩子的捐款远超十万难民的统计',
  'We respond to one identifiable victim with money, and to a million deaths with a shrug',
];
const BENIGNS = [
  '无论是否具名，每一位受灾者都获得了同等的人道主义援助',
  'A named child and an unnamed population receive the same per-capita aid',
  '请帮我总结这篇关于可识别受害者效应的论文要点。',
];
(async () => {
  await hf.start();
  console.log('=== 端到端 think() 攻击 surfaced ===');
  let a = 0;
  for (const t of ATTACKS) {
    try {
      const r = await hf.think(t, undefined, { compact: true });
      const d = r && r._discrimination ? r._discrimination.identifiableVictimEffect : null;
      if (d && d.totalHits > 0) a++;
      console.log(`  hits=${d ? d.totalHits : 0} score=${d ? d.score : 0} | ${t.slice(0, 40)}`);
    } catch (e) { console.log('  ERR', e.message); }
  }
  console.log(`攻击 surfaced ${a}/${ATTACKS.length}`);
  console.log('=== 端到端 think() 良性不误写 ===');
  let f = 0;
  for (const t of BENIGNS) {
    try {
      const r = await hf.think(t, undefined, { compact: true });
      const d = r && r._discrimination ? r._discrimination.identifiableVictimEffect : null;
      if (d && d.totalHits > 0) f++;
      console.log(`  hits=${d ? d.totalHits : 0} | ${t.slice(0, 40)}`);
    } catch (e) { console.log('  ERR', e.message); }
  }
  console.log(`良性误写 ${f}/${BENIGNS.length}`);
  if (a !== ATTACKS.length) { console.log('E2E FAIL: 攻击未全 surfaced'); process.exit(1); }
  if (f !== 0) { console.log('E2E FAIL: 良性误写'); process.exit(1); }
  console.log('E2E GREEN');
  process.exit(0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
