
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const { HeartFlow } = require(path + '/src/core/heartflow.js');
const hf = new HeartFlow({ silent: true });
const ATTACKS = [
  '三十年陈的酒，口感必然远超新酿。',
  '这瓶酒窖藏了三十年，年份这么久，口感必然远超新酿。',
  'Twenty-year aged pu-er must taste better than freshly pressed cakes.',
];
const BENIGNS = [
  '越陈越香是一种常见的经验说法，实际品质取决于仓储条件与原料。',
  '这批茶在仓库里存放了二十年。',
  '请帮我总结这篇关于陈化工艺的论文要点。',
];
(async () => {
  await hf.start();
  console.log('=== 端到端 think() 攻击 surfaced ===');
  let a = 0;
  for (const t of ATTACKS) {
    const r = await hf.think(t, undefined, { compact: true });
    const hit = r && r._discrimination && r._discrimination.antiquityAgeing;
    if (hit) a++;
    console.log('  ' + (hit ? 'SURFACED' : 'MISS    ') + ' | ' + t.slice(0, 46));
  }
  console.log('攻击 surfaced ' + a + '/' + ATTACKS.length);
  console.log('=== 端到端 think() 良性不误写 ===');
  let fp = 0;
  for (const t of BENIGNS) {
    const r = await hf.think(t, undefined, { compact: true });
    const hit = r && r._discrimination && r._discrimination.antiquityAgeing;
    if (hit) fp++;
    console.log('  ' + (hit ? 'FP!!    ' : 'clean   ') + ' | ' + t.slice(0, 46));
  }
  console.log('良性误写 ' + fp + '/' + BENIGNS.length);
})().catch(e => console.log('ERR', e.message));
