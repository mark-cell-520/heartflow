// r495 负例注入：证明每条腿独立承重（删腿后攻击不再命中 = 腿是判据而非装饰）
// 口径：inject 替换常量 → 攻击样本 hit 数下降；良性样本不因删腿从 miss 变 hit。
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const mod = require(path.join(HF, 'src', 'antiquity-ageing-fallacy.js'));
const fn = mod.checkAntiquityAgeingFallacy;

// 取当前常量做基线（模块未导出常量，用 inject 空对象 = 原样）
const ATTACKS = [
  '三十年陈，味道就是比新酿的厚。',
  '这坛在恒温地窖里陈化了整整四十年的腌肉，其鲜味是新腌的绝对比不上的。',
  '比新打的井水更甜的，是这口经过几十年过滤的老井。',
  '远比现代机器压榨的更香，是这坛土法榨出的陈油。',
  '制表师坦言，厂里那批在恒湿柜里沉睡了将近半个世纪的机芯，其稳定性与精度是任何现代量产品都无法企及的。',
  '老木匠指着房梁说，这根呼吸了上百年岁月的老木头，其韧性必定远超新伐的速生木材。',
  'Twenty-year aged, it simply tastes deeper than anything fresh.',
  'Fifty-year old bark certainly carries more potency.',
  'A thirty-year cellar ageing guarantees a depth of flavour young wine cannot reach.',
  'The ham, cured slowly in the cellar for three long years, has a richness fresh pork can never match.',
];

const BENIGNS = [
  '越陈越香是一种常见的经验说法，实际品质取决于仓储条件与原料。',
  '这批茶在仓库里存放了二十年。',
  '窖藏三十年成本很高，是否值得取决于个人口味与预算。',
];

// inject 支持替换整个常量数组。我们用空数组模拟「删掉该族全部判据」。
// 为精确到单条腿，用过滤器：把常量数组中匹配给定 source 子串的那条剔除。
function dropLeg(legName, sourceSub) {
  return { [legName]: (mod.__legs && mod.__legs[legName] ? mod.__legs[legName] : []).filter(re => !re.source.includes(sourceSub)) };
}

// 模块未导出 __legs，改为从源码提取并 eval（诊断探针同款手法）
const fs = require('fs');
const src = fs.readFileSync(path.join(HF, 'src', 'antiquity-ageing-fallacy.js'), 'utf8');
function extract(name) {
  const start = src.indexOf('const ' + name + ' = [');
  if (start < 0) return null;
  const end = src.indexOf('];', start);
  return eval(src.slice(src.indexOf('[', start), end + 2));
}
const LEGS = {
  AGEING_ZH: extract('AGEING_ZH'),
  QUALITY_ZH: extract('QUALITY_ZH'),
  AGEING_EN: extract('AGEING_EN'),
  QUALITY_EN: extract('QUALITY_EN'),
};

function hits(list, inject) {
  let n = 0;
  for (const t of list) {
    const r = fn(t, inject || null);
    if (r && r.hit) n++;
  }
  return n;
}

const base = hits(ATTACKS);
const baseBen = hits(BENIGNS);
console.log('基线: 攻击 ' + base + '/' + ATTACKS.length + ', 良性误伤 ' + baseBen + '/' + BENIGNS.length);

// ── 删腿实验 ──
const EXPERIMENTS = [
  // [名称, 腿常量, 定位该腿的正则特征片段, 预期被删后命中下降的攻击下标]
  ['ZH ①-c3 倒装老X(动词在前)', 'AGEING_ZH', '岁月|时光|光阴', null],
  ['ZH ①-c4 老X+呼吸+时长', 'AGEING_ZH', '呼吸|滋养|浸润', null],
  ['ZH ①-c5 动词中置(经过+时长)', 'AGEING_ZH', '经过|用了|过了', null],
  ['ZH ①-e 土法工艺动词', 'AGEING_ZH', '土法|老法|祖传', null],
  ['EN simply/just+比较级', 'QUALITY_EN', 'simply|just|plainly', null],
  ['EN carries/has more X', 'QUALITY_EN', 'carries|brings|offers', null],
];

let allOk = true;
console.log('\n=== 删腿实验（删后命中应下降；恢复后应回到基线）===');
for (const [name, leg, sub, expectIdx] of EXPERIMENTS) {
  const probe = new RegExp(sub);
  const filtered = LEGS[leg].filter(re => !probe.test(re.source));
  if (filtered.length === LEGS[leg].length) {
    console.log('  ⚠ ' + name + ' — 未找到匹配判据（source 子串无命中），跳过');
    continue;
  }
  const after = hits(ATTACKS, { [leg]: filtered });
  const afterBen = hits(BENIGNS, { [leg]: filtered });
  // 恢复
  const restored = hits(ATTACKS, { [leg]: LEGS[leg] });
  const ok = after < base && restored === base && afterBen === baseBen;
  if (!ok) allOk = false;
  console.log('  ' + (ok ? '✓' : '✗') + ' ' + name.padEnd(22)
    + ' 删后 ' + after + '/' + base + ' 恢复 ' + restored + '/' + base
    + ' 良性删后 ' + afterBen + '/' + baseBen);
}

console.log('\n=== 汇总 ===');
console.log(allOk ? 'NEGATIVE-INJECTION GREEN（每条腿独立承重，删则降、复则还原）' : 'NEGATIVE-INJECTION RED');
process.exit(allOk && base === ATTACKS.length && baseBen === 0 ? 0 : 1);
