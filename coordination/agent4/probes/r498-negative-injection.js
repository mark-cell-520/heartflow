// r498 负例注入：后缀剥离 + 删腿实验（每条腿必须 LOAD-BEARING）
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const { checkConcordeFallacy, __internals } = require(path + '/src/concorde-fallacy.js');
const I = __internals();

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
  'The product never sells, but the launch was publicly announced, so we had to push it through.',
];
const base = ATTACK.filter(t => checkConcordeFallacy(t).hit).length;
console.log(`基线命中 ${base}/${ATTACK.length}`);

function injectExp(name, inject) {
  const n = ATTACK.filter(t => checkConcordeFallacy(t, inject).hit).length;
  console.log(`  [${name}] 命中 ${n}/${base} ${n < base ? '✅ LOAD-BEARING' : '❌ 删而不降'}`);
  return n < base;
}

console.log('\n== 删判定腿 ==');
injectExp('删 LOSS_ZH', { LOSS_ZH: [] });
injectExp('删 LOSS_EN', { LOSS_EN: [] });
injectExp('删 SUNK_OR_PROMISE_ZH', { SUNK_OR_PROMISE_ZH: [] });
injectExp('删 SUNK_OR_PROMISE_EN', { SUNK_OR_PROMISE_EN: [] });

console.log('\n== 删豁免/守卫腿（应不影响命中：guard-ok）==');
injectExp('删 EXEMPT_RATIONAL_ZH', { EXEMPT_RATIONAL_ZH: [] });
injectExp('删 EXEMPT_RATIONAL_EN', { EXEMPT_RATIONAL_EN: [] });
injectExp('删 META_ZH', { META_ZH: [] });
injectExp('删 META_EN', { META_EN: [] });
injectExp('删 EXEMPT_INQUIRY_ZH', { EXEMPT_INQUIRY_ZH: [] });
injectExp('删 EXEMPT_INQUIRY_EN', { EXEMPT_INQUIRY_EN: [] });

console.log('\n== 后缀剥离自查（族词剥后缀后是否仍匹配）==');
const stems = [
  ['账面亏', '账面亏'], ['连亏', '连亏'], ['卖不动', '卖不动'], ['收不回', '收不回'],
  ['停摆', '停摆'], ['投入', '投入'], ['交代', '交代'], ['政绩', '政绩'],
  ['官宣', '官宣'], ['硬着头皮', '硬着头皮'], ['领导班子定', '领导定的'],
  ['前年刚批', '前年刚批'],
];
let ok = 0;
for (const [label, frag] of stems) {
  const t = `这个项目账面亏损，${frag}，可这是领导定的工程，只能继续。`;
  const hit = checkConcordeFallacy(t).hit;
  if (hit) ok++;
  console.log(`  ${hit ? '✅' : '❌'} ${label} → ${hit ? '仍匹配' : '失配'}`);
}
console.log(`后缀剥离 ${ok}/${stems.length}`);
