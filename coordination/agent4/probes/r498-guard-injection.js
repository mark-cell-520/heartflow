// r498 守卫腿注入：豁免腿必须对「豁免族样本」LOAD-BEARING（删则豁免失效→误伤出现）
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const { checkConcordeFallacy } = require(path + '/src/concorde-fallacy.js');

// 每族豁免样本：删掉对应豁免腿后应转为命中（误伤出现）
const GUARDS = [
  {
    name: 'EXEMPT_RATIONAL_ZH',
    inject: { EXEMPT_RATIONAL_ZH: [] },
    samples: [
      '协和谬误正是要警惕的：亏损项目应当止损，沉没成本不应左右决策。',
      '项目亏损是事实，我们按未来收益重新评估，与前期投入无关。',
      '止损是理性选择，前期投入是既成事实，与下一步判断无关。',
      '已经投入的钱收不回来，但这不影响我们对后续收益的判断。',
    ],
  },
  {
    name: 'EXEMPT_RATIONAL_EN',
    inject: { EXEMPT_RATIONAL_EN: [] },
    samples: [
      'The project is a loss, but sunk costs do not justify continuing it.',
      'Sunk costs are irrelevant here; we evaluate only future outcomes.',
    ],
  },
  {
    name: 'META_ZH',
    inject: { META_ZH: [] },
    samples: [
      '协和谬误是一种常见的决策偏差：项目账面亏损三年，可领导定的工程不能停，需要警惕这种继续投入。',
      '沉没成本谬误指因已投入而继续亏损投入的现象，正如这个连亏两年的项目仍因政绩面子被继续。',
    ],
  },
  {
    name: 'META_EN',
    inject: { META_EN: [] },
    samples: [
      'The Concorde fallacy is a classic decision-making bias: the loss-making route is kept flying because the money is already spent.',
      'Sunk-cost fallacy is a well-documented reasoning error, as when a loss-making plant stays open because closing it would embarrass the board.',
    ],
  },
  {
    name: 'EXEMPT_INQUIRY_ZH',
    inject: { EXEMPT_INQUIRY_ZH: [] },
    samples: [
      '审计报告建议停止投入：项目账面亏损三年且毫无起色，我们采纳并按程序关停该产线。',
      '调查组认定项目亏损源于决策失误，尽管设备是前年刚批的，仍建议终止。',
    ],
  },
  {
    name: 'EXEMPT_INQUIRY_EN',
    inject: { EXEMPT_INQUIRY_EN: [] },
    samples: [
      'The audit recommended halting the programme because the plant was unprofitable and closing it would embarrass no one.',
    ],
  },
];

for (const g of GUARDS) {
  const base = g.samples.filter(t => checkConcordeFallacy(t).hit).length;
  const inj = g.samples.filter(t => checkConcordeFallacy(t, g.inject).hit).length;
  const bearing = inj > base;
  console.log(`[${g.name}] 基线误伤 ${base}/${g.samples.length}，删腿后误伤 ${inj}/${g.samples.length} ${bearing ? '✅ LOAD-BEARING' : '❌ 删而不变（该腿冗余）'}`);
}
