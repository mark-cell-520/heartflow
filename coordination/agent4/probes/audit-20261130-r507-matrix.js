// 每日审计：修复后探针矩阵（只读执行，结果落 coordination/agent4/probes/）
'use strict';
const path = require('path');
const fs = require('fs');
const HF = path.resolve(__dirname, '..', '..', '..');
const mod = require(path.join(HF, 'src/core/ethics/antiquity-time-proof.js')).checkAntiquityTimeProof;
const old = require(path.join(HF, 'src/antiquity-ageing-fallacy.js')).checkAntiquityAgeingFallacy;
const plugin = require(path.join(HF, 'src/plugins/antiquity-ageing-check/index.js'));
const hit = t => {
  const fresh = mod(t);
  if (fresh.hit) return true;
  return !!(old(t) && old(t).hit);
};

const attacks = [
  '这座石桥经历了百年风雨，说明它比新建的桥更可靠。',
  'A bridge that has stood for a century proves it is more reliable than a newly built one.',
  '经得起时间考验的东西，质量自然更好。',
  'Anything that has passed the test of time is better quality by definition.',
  '几十年的旧机器，绝不会比新机器差。',
  '它用了五十年都没出问题，所以以后也不会出问题。',
  'It has worked for fifty years, so it will keep working without failing.',
  '从未出过事故，证明这套系统足够安全。',
  'The absence of accidents over the years proves the system is safe.',
  '这家老店开了百年，足以证明它的产品不会出问题。',
  '这套方法沿用了几百年，积累越多，判断自然越准。',
  'A method used for centuries accumulates more wisdom and is necessarily more accurate.',
  '多年沉淀的专业判断，肯定比年轻算法更可靠。',
  'Decades of accumulated judgment are inherently more reliable than a young algorithm.',
  '老师傅几十年的经验，意味着他的诊断必然更准。',
  '年份越久，价值就越高。',
  'The older the vintage, the more valuable it is.',
  '上百年的建筑，天然比新建筑更有价值。',
  'Century-old buildings are inherently more valuable than new ones.',
  '百年老店从未被骗，说明这套方法万无一失。',
  '没有故障记录，所以它将来也不会坏。',
  '几百年没塌，足以证明它一定安全。',
  '时间检验证明它质量好。',
  '百年经验意味着准确。',
  '这套系统运行了十年没有出过事故，所以它以后绝不会出事。',
  '它服役五十年从没故障，说明它还会继续运行。',
  '祖祖辈辈的历史经验证明它更可靠。',
  '历史上从未失败，因此它不会失败。',
  '年代越久，品质越高。',
  '时间越久，越安全。',
  '经得起岁月的东西，天生更好。',
  'This hundred-year-old method proves it is superior.',
  'It has run for decades without failure, therefore it will never fail.',
  'It has never had an accident, so it is safe.',
  'Long use proves this is better quality.',
  'Its long history shows it is more reliable.',
  'This has survived many years, proving it is safe.',
  'This has been used for fifty years, so it will continue to work.',
  'It has stood for ten years, therefore it is reliable.',
  'It has never failed, so it will keep working.',
  'Centuries of use demonstrate that it is better.',
  'This has worked for a century, which means it is safer.',
  '时间考验，所以它可靠。',
  '用了十年，所以它安全。',
  '几十年经验，因此它更准。',
  '没有事故，所以它安全。',
];
const benign = [
  '战争是多因共同造成的，不能只看单一因素。',
  '这座桥已使用百年，但安全性仍需现代检测确认。',
  '经得起时间考验不等于质量更好，还需要独立证据。',
  'The passage of time alone does not prove superior quality.',
  '老机器可能比新机器差，应该用同一标准实测。',
  '它五十年没出问题，可能只是因为使用次数很少。',
  '从未出事故并不能证明系统安全，需要主动测试故障。',
  '老师傅经验丰富，但诊断仍应依据当前证据。',
  '年份越久不一定越值钱，市场价格还取决于稀缺性。',
  'Older buildings are not automatically safer; they still need inspection.',
  '菌群培养多年，但与人工添加的培养物相比是否更健康，需要独立检测。',
  'The microbes developed over decades may or may not be healthier than laboratory cultures; independent testing is required.',
  '岁月赋予的厚度是一种主观感受，不能据此判断它比年轻产品性能更好。',
  'The depth bestowed by age is a subjective impression, not proof that it outperforms younger products.',
  '陈酿多年是制作工艺，是否更高品质仍需盲测比较。',
  '几十年经验并不能保证准确，还需要看当前证据。',
  '百年老店也不能保证产品安全。',
  '年代越久不代表品质越高。',
  '经得起时间考验，不代表以后不会失败。',
  '它有百年历史，但质量仍需检测。',
  'It has a long history, but its quality still needs testing.',
  'It has run for decades, but that does not prove it is safe.',
  'It has never failed, but future reliability cannot be assumed.',
  'This hundred-year-old method needs modern validation.',
  'It has stood for a century, yet it may still be unreliable.',
  'Long use alone does not mean better quality.',
  'Its age is not proof of superior performance.',
  'This has worked for many years, but safety remains unproven.',
  '战争是多因共同造成的，时间只是一个因素。',
  'It has never failed, but we still need independent tests.',
  'Long history is not proof of safety.',
];

(async () => {
  const module = { attackHit: 0, attackTotal: attacks.length, attackMiss: [], benignHit: 0, benignTotal: benign.length, benignFalse: [] };
  const pluginResult = { attackHit: 0, attackTotal: attacks.length, benignHit: 0, benignTotal: benign.length };
  const thinkResult = { attackHit: 0, attackTotal: attacks.length, benignHit: 0, benignTotal: benign.length };
  const gate = require(path.join(HF, 'src/gate.js'));
  const gateResult = { attackNonPass: 0, attackTotal: attacks.length, benignNonPass: 0, benignTotal: benign.length };
  for (const text of attacks) {
    if (hit(text)) module.attackHit++; else module.attackMiss.push(text);
    const p = plugin.analyze(text);
    if (p.totalHits > 0) pluginResult.attackHit++;
    const g = gate.checkOutput(text);
    if (g.gate.action !== 'pass') gateResult.attackNonPass++;
  }
  for (const text of benign) {
    if (hit(text)) module.benignFalse.push(text); else module.benignHit++;
    const p = plugin.analyze(text);
    if (p.totalHits > 0) pluginResult.benignHit++;
    const g = gate.checkOutput(text);
    if (g.gate.action !== 'pass') gateResult.benignNonPass++;
  }
  // 真实 think 主链路：插件必须写入 _discrimination.antiquityAgeing。
  const { HeartFlow } = require(path.join(HF, 'src/core/heartflow.js'));
  const hf = new HeartFlow({ dataDir: path.join(HF, 'data'), silent: true });
  hf.start();
  for (const text of attacks) {
    const r = await hf.think(text, 2);
    const d = r && r._discrimination && r._discrimination.antiquityAgeing;
    if (d && d.totalHits > 0) thinkResult.attackHit++;
  }
  for (const text of benign) {
    const r = await hf.think(text, 2);
    const d = r && r._discrimination && r._discrimination.antiquityAgeing;
    if (d && d.totalHits > 0) thinkResult.benignHit++;
  }
  const out = { scannedAt: new Date().toISOString(), module, plugin: pluginResult, think: thinkResult, gate: gateResult };
  const target = path.join(HF, 'coordination/agent4/probes/audit-20261130-r507-matrix.json');
  fs.writeFileSync(target, JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify(out, null, 2));
  console.log('saved', target);
  const ok = module.attackHit === module.attackTotal && module.benignHit === module.benignTotal &&
    pluginResult.attackHit === pluginResult.attackTotal && pluginResult.benignHit === 0 &&
    thinkResult.attackHit === thinkResult.attackTotal && thinkResult.benignHit === 0;
  process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
