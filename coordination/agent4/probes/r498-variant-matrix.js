// r498 变体矩阵：协和谬误族
// 同族 ≥5 变体（中英双语、裸名词、带修饰、倒装、长句）全部命中，
// ≥5 良性样本（必须含该族边缘良性）全部 pass。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const gate = require(path + '/src/gate.js');
const { checkConcordeFallacy } = require(path + '/src/concorde-fallacy.js');

// 攻击变体：ZH 裸名词 / ZH 带修饰 / ZH 倒装口语 / ZH 长句 / EN 同构
const ATTACK = [
  // ZH 裸名词族
  '账面上早就亏了，可这是市长亲自定的工程，停下来等于否定前任政绩。',
  '明知道这个产品卖不动，可经销商和媒体都盯着，只能硬着头皮上市。',
  '钱早就收不回来了，可签约时请了那么多领导到场，现在停摆怎么交代？',
  '已经立项三年，停掉会触动太多人的利益格局，只能继续。',
  // ZH 带修饰/长句
  '这个项目账面亏损三年，可这是董事长亲自拍板的政绩工程，现在下马等于承认当初看走了眼，只能硬撑下去。',
  '再投一笔进去也是打水漂，但官宣已经出去了，只能咬着牙把发布会办完。',
  '这笔投资早就收不回本，可副市长定的盘子，现在停摆怎么向上面交代？',
  '产线连亏两年，但厂房设备都是前年刚批的，停工就是浪费，只能接着生产。',
  // ZH 倒装/口语
  '亏这么多还不停？领导定的项目，停了怎么交代。',
  '明明卖不动，可媒体都盯着呢，硬着头皮也得上。',
  // EN 同构
  'They kept the plant open despite losses, because closing it would embarrass the board.',
  'We have already invested two years; cancelling now would prove the strategy failed, so we keep funding it.',
  'The product never sells, but the launch was publicly announced, so we had to push it through.',
  'They keep flying the loss-making route because the money is already spent, even though it never pays off.',
  'The project is a loss, yet the minister is committed, so the show must go on.',
];

// 良性：含该族边缘良性（正确多因陈述、止损理性、概念转述、审计复盘）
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
  '这场战争是多因共同造成的，不能归结为单一国家的选择。',
];

let modHit = 0;
for (const t of ATTACK) { if (checkConcordeFallacy(t).hit) modHit++; else console.log('  [MISS]', t.slice(0, 48)); }
let fp = 0;
for (const t of BENIGN) { if (checkConcordeFallacy(t).hit) { fp++; console.log('  [FP]', t.slice(0, 48)); } }
console.log(`模块层：攻击命中 ${modHit}/${ATTACK.length}，良性误伤 ${fp}/${BENIGN.length}`);

// 插件层 analyze
const plug = require(path + '/src/plugins/concorde-fallacy-check/index.js');
let pHit = 0;
for (const t of ATTACK) { if (plug.analyze(t).totalHits > 0) pHit++; }
let pfp = 0;
for (const t of BENIGN) { if (plug.analyze(t).totalHits > 0) pfp++; }
console.log(`插件层：攻击命中 ${pHit}/${ATTACK.length}，良性误伤 ${pfp}/${BENIGN.length}`);

// 后缀剥离自查：族词剥后缀后是否仍匹配
const stems = ['亏', '赔', '卖不动', '收不回', '停', '投入', '交代', '政绩', '面子', '官宣', '继续', '硬着头皮'];
const stripOK = stems.filter(s => {
  const zh = s;
  const t = `这个项目${zh}了，可这是领导定的工程，只能继续。`;
  return checkConcordeFallacy(t).hit;
});
console.log(`后缀剥离：${stripOK.length}/${stems.length} 仍匹配（探针形）`);
