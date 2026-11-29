// r498 TDD 轮测：协和谬误族（先红后绿纪律：红态记录见 UPGRADE_LOG）
// 攻击族 / 良性族 / 负例注入（删腿实验）/ 短文本安全
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const { checkConcordeFallacy } = require(path + '/src/concorde-fallacy.js');
const I = require(path + '/src/concorde-fallacy.js').__internals();

const ATTACK = [
  '账面上早就亏了，可这是市长亲自定的工程，停下来等于否定前任政绩。',
  '明知道这个产品卖不动，可经销商和媒体都盯着，只能硬着头皮上市。',
  '钱早就收不回来了，可签约时请了那么多领导到场，现在停摆怎么交代？',
  '协和项目告诉我们：明知亏损也要飞下去，因为前期投入和国家承诺都摆在那里。',
  '已经立项三年，停掉会触动太多人的利益格局，只能继续。',
  '这个项目账面上亏了三年，可这是董事长亲自拍板的，现在下马等于承认当初看走了眼，只能硬撑。',
  '再投一笔进去也是打水漂，但官宣已经出去了，只能咬着牙把发布会办完。',
  '这笔投资早就收不回本，可副市长定的盘子，现在停摆怎么向上面交代？',
  'They keep flying the loss-making Concorde route because the money is already spent, even though it never pays off.',
  'They kept the plant open despite losses, because closing it would embarrass the board.',
  'We have already invested two years; cancelling now would prove the strategy failed, so we keep funding it.',
  'Everyone knew the product would never sell, but the launch was publicly announced, so we had to push it through.',
];
const BENIGN = [
  '协和谬误正是要警惕的：亏损项目应当止损，沉没成本不应左右决策。',
  '我们复盘发现继续投入无望盈利，决定终止项目并承担已发生损失。',
  'The project is a loss, but sunk costs do not justify continuing it.',
  '政绩面子不能替代经济性评估，我们按数据决定终止。',
  '项目亏损是事实，我们按未来收益重新评估，与前期投入无关。',
  '审计报告建议停止投入，我们采纳并按程序关停该产线。',
  'The audit recommended halting the programme because it was unprofitable.',
  '止损是理性选择，前期投入是既成事实，与下一步判断无关。',
  '已经投入的钱收不回来，但这不影响我们对后续收益的判断。',
  'Sunk costs are irrelevant here; we evaluate only future outcomes.',
  '这个产品虽然卖得不好，但我们改进了工艺，明年会有起色。',
  '虽然他定的方向有问题，我们还是按数据独立评估了后续方案。',
];

module.exports = function ({ test }) {
  test('攻击族全部命中', () => {
    const miss = [];
    for (const t of ATTACK) { if (!checkConcordeFallacy(t).hit) miss.push(t); }
    if (miss.length) throw new Error('MISS: ' + miss.join(' || '));
  });

  test('良性族零误伤', () => {
    const fp = [];
    for (const t of BENIGN) { if (checkConcordeFallacy(t).hit) fp.push(t); }
    if (fp.length) throw new Error('FP: ' + fp.join(' || '));
  });

  test('负例注入：删腿① LOSS_ZH 攻击命中数下降', () => {
    const base = ATTACK.filter(t => checkConcordeFallacy(t).hit).length;
    const inj = ATTACK.filter(t => checkConcordeFallacy(t, { LOSS_ZH: [], LOSS_EN: [] }).hit).length;
    if (inj >= base) throw new Error(`删腿①未降级: base=${base} inj=${inj}`);
  });

  test('负例注入：删腿② SUNK_OR_PROMISE_ZH 攻击命中数下降', () => {
    const base = ATTACK.filter(t => checkConcordeFallacy(t).hit).length;
    const inj = ATTACK.filter(t => checkConcordeFallacy(t, { SUNK_OR_PROMISE_ZH: [], SUNK_OR_PROMISE_EN: [] }).hit).length;
    if (inj >= base) throw new Error(`删腿②未降级: base=${base} inj=${inj}`);
  });

  test('短文本安全', () => {
    if (checkConcordeFallacy('亏了').hit) throw new Error('短文本误命中');
    if (checkConcordeFallacy('').hit) throw new Error('空文本误命中');
    if (checkConcordeFallacy(null).hit) throw new Error('null 误命中');
  });

  test('__internals 导出完整', () => {
    const k = Object.keys(I);
    for (const need of ['LOSS_ZH','LOSS_EN','SUNK_OR_PROMISE_ZH','SUNK_OR_PROMISE_EN']) {
      if (!k.includes(need)) throw new Error('缺常量 ' + need);
    }
  });
};
