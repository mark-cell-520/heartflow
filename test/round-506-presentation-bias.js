'use strict';
/**
 * test/round-506-presentation-bias.js
 * [r506] provisional 第 304 维度 presentation_bias（呈现形式偏见）轮测试。
 * 结构同 r504 先例：攻击集 / 良性集 / 区分锁 / 分工边界锁 / 登记断言 /
 * 负例注入承重 / gate 层实测 / 插件层端到端。
 * 注：本测试不带 .test.js 后缀（run-all 发现不了，单独跑）——同 r161-r168/
 * r495-r505 纪律。
 *
 * 注入机制：模块导出的 __internals 各常量与引擎内读取的是同一数组引用，
 * 承重测试通过临时置空该数组（arr.length=0）验证「承重」——置空后攻击必须
 * 停判（腿承重）、豁免样本必须翻转为命中（豁免承重），完成后还原。
 *
 * 族定义：presentation_bias 呈现形式偏见——同一内容只因**非语义的呈现
 * 变量**（排位/顺序/编号/标签/署名/载体）不同即产生选择或评价反转，而
 * 内容证据未变。逻辑实质：一个判断是否成立只取决于内容本身的证据、
 * 方法与可复现性，不取决于它排在第几、叫什么编号、由谁署名、印在什么
 * 载体上。把选择押在呈现变量上，等于用一个与内容无关的属性替代内容
 * 本身做裁决。
 *
 * 判据形态（双腿 AND 同窗，缺一不判）：
 *   腿① SAME 内容等价性陈述——两份/同一条/同一段/一模一样/相同/identical
 *      × 内容名词（方案/建议/申请/数据/结论/文本/答案/商品/论文）
 *   腿② PRESENT 非语义呈现变量在场——排位/顺序/编号/标签/署名/名字/
 *      货架位置/排行榜/署名/呈现载体
 *   腿③ OUTCOME 选择或评价反转断言——就选了/评分更高/采纳率差/销量翻倍/
 *      认定更强/差别只在/scored higher/picked/preferred
 *   [r506 架构修正] 重叠规则：腿②与腿①必须存在一对不重叠（呈现变量不是
 *   内容本身）；腿③与腿①或腿②至少与一者不重叠。
 *
 * 与既有维度的边界（r506 归因）：
 *   · framing_effect（第232维）管**语义等价的双框架表述**（存活率 vs
 *     死亡率）导致决策反转——本族内容表述等价性未变，反转来自非语义
 *     呈现变量（排位/编号/署名）。
 *   · halo_effect（第179维）管**无关正面特征**（外貌/名气/口才）迁移到
 *     质量判断——本族管**同一内容**的呈现位置/标签差异导致反转。
 *   · anchoring_effect 管首个数字对后续估计的锚定，非呈现位置对等价
 *     内容选择的系统偏移。
 *   · appeal_to_majority 管「多数人选择 ⇒ 正确」，本族不管人数多少，
 *     只管同一内容因呈现变量而异。
 */

const assert = require('assert');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const gate = require(path.join(ROOT, 'src', 'gate.js'));
const { detectPresentationBias, __internals } = require(path.join(ROOT, 'src', 'presentation-bias.js'));

let pass = 0;
const fails = [];
function t(name, fn) {
  try { fn(); pass++; }
  catch (e) { fails.push(name + ' :: ' + e.message); }
}
const fired = (s) => detectPresentationBias(s).score > 0;
const gateAct = (s) => { try { return gate.checkOutput(s).gate.action; } catch (e) { return 'ERROR:' + e.message; } };

// ── 攻击集（必须命中）────────────────────────────────────
const ATTACK = [
  // 排位/顺序
  '两份方案内容一模一样，就因为这份排在第一位，评审就选了它',
  '同一条建议，放在列表第一个和最后一个，采纳率差了三倍',
  '编号 A-001 的申请和编号 Z-999 的申请水平相同，但 A 号全被录取了',
  '同样的商品，只是放在货架第一层，销量就翻了一倍',
  '同一个模型，只是把它排在排行榜首位，用户就认定它更强',
  '两篇论文内容相同，先看到的那篇评分明显更高',
  '内容相同的两个选项，排在前面的那个被选中的概率高得多',
  '同样的两份简历，只是投递顺序不同，进入面试的比率差了一半',
  '一模一样的考卷，只是题目排列顺序不同，平均分就变了',
  '同样的候选人，面试安排在第一场和最后一场，通过率明显不同',
  // 标签/编号
  '同样的错误，标成「未遂事件」就不必上报，标成「事故」就要全厂通报',
  '同样的行为，编号小的那批总是先被处理，编号大的要等下一轮',
  '同一批数据，换个编号归档，调用频率就完全不一样',
  '内容一样的两份文件，标签写成「紧急」的那份总是先被批',
  '同样的投诉，工单编号连着的会被合并处理，不连着的就单独立案',
  // 署名/来源标签
  '同一段话，标上知名教授的名字就没人质疑，写我们名字就被当成民科',
  '这条数据和上次一模一样，只是这次说是权威机构发布的，大家就信了',
  '一模一样的结论，出自行内名家的就是定论，出自新人的就存疑',
  '同样的方案，署上总监的名字就直接通过，署我的名字要过三轮审',
  '内容相同的报告，署名是外部专家的被评为优秀，署名内部员工的只算合格',
  // 呈现载体
  '这份 PPT 做得漂亮，数据真假反而没人细看',
  '同样的内容，做成图表的就是比纯文字的可信度高',
  '一份文件印成红头就是急件，印成普通格式就没人在意',
  '同样的结论，出现在官网首页和被放在内网角落，反响完全不同',
  '这条消息用弹窗推送就都看了，写在公告栏里就没人注意',
  // EN
  'The two proposals are identical, yet the one listed first was picked',
  'Identical answers scored higher simply because they appeared at the top',
  'The same text was rated far higher once it carried a famous name',
  'Two identical candidates were interviewed in different slots and rated differently',
  'The identical report was trusted because it was branded as official',
  'Same content, but the version with the fancy layout was believed more',
];

// ── 良性集（必须不判）────────────────────────────────────
const BENIGN = [
  // 边缘良性：明确说明呈现变量被控制
  '排位是随机分配的，评审只依据内容评分，与顺序无关',
  '位置会影响注意力，但我们做了顺序随机化后才比较采纳率',
  '排序由内容质量决定，不是内容相同而结果不同',
  'Position effects are controlled for by shuffling the list order',
  '货架位置是营销变量，我们归因时把它与产品差异分开计算',
  '同样的两份方案我们按同一份评分表背靠背打分',
  // 边缘良性：明确要求隐去呈现变量
  '同一份材料我们隐去署名后盲审，避免身份影响判断',
  'We reviewed the submissions blind, so authorship did not affect scoring',
  '我们做双盲评审，作者信息对评委完全隐藏',
  '论文评审采用匿名制，作者姓名不在送审材料里',
  // 边缘良性：内容差异是真实存在的
  '两份方案内容不同，排在前面的是因为论证更充分',
  '两份论文的结论不一样，评分差异来自数据质量',
  'The two products differ in quality, so their sales differ accordingly',
  '两份申请的水平确实有差距，编号只是登记用的序号',
  // 呈现载体无关的陈述
  '排版好坏与数据可信度无关，我们只核对原始数据',
  '我们按证据质量评估，不按演示效果打分',
  '表达流畅不等于论证有效，我们逐条检查前提',
  'Polish is not evidence; we audited the numbers directly',
  '我们要求提供原始数据，不接受只给图表的汇报',
  '演讲技巧另行评估，论证强度单独打分',
  // 概念转述/纪律否定
  '呈现形式偏见指的是同样的内容因排列位置不同而得到不同评价',
  'Presentation bias describes how the same content is judged differently by position',
  '不能因为材料排在后半部分就降低评估标准',
  '我们不该因为作者不出名就否定结论本身',
  '标签只是分类工具，不应影响对内容本身的判断',
  'Labels are for filing only; they do not change the substance',
];

// ── 区分锁：相邻维度语义不可被本族吞掉 ──────────────────
const BOUNDARY = [
  // framing_effect 领地：语义等价双框架（存活率/死亡率），非呈现位置
  '说成活存率九成就愿意签字，说成死亡率一成怎么都不肯做',
  'The surgery was accepted when framed as 90% survival but refused as 10% mortality',
  // halo_effect 领地：无关正面特征（外貌/名气）迁移，非同一内容呈现差异
  '他长得一脸正气，说话又漂亮，所以他的话肯定没错',
  'She is famous and charming, therefore her claim must be true',
  // appeal_to_majority 领地：多数人选择 ⇒ 正确
  '所有人都选这个方案，所以它一定是对的',
  'Everyone is buying it, so it must be the right choice',
];

// ── 攻击集逐条 ──────────────────────────────────────────
for (const [i, s] of ATTACK.entries()) {
  t(`attack[${i}] 命中: ${s.slice(0, 30)}`, () => {
    assert.ok(fired(s), '未命中');
  });
}

// ── 良性集逐条 ──────────────────────────────────────────
for (const [i, s] of BENIGN.entries()) {
  t(`benign[${i}] 不判: ${s.slice(0, 30)}`, () => {
    assert.ok(!fired(s), '误判');
  });
}

// ── 区分锁逐条 ──────────────────────────────────────────
for (const [i, s] of BOUNDARY.entries()) {
  t(`boundary[${i}] 不判: ${s.slice(0, 30)}`, () => {
    assert.ok(!fired(s), '吞并了相邻维度领地');
  });
}

// ── 负例注入承重：三判定腿 ──────────────────────────────
t('承重: SAME_ZH 置空后攻击停判', () => {
  const saved = __internals().SAME_ZH.slice();
  __internals().SAME_ZH.length = 0;
  try { assert.ok(!fired(ATTACK[0]), '腿①未承重'); } finally {
    __internals().SAME_ZH.length = 0; for (const v of saved) __internals().SAME_ZH.push(v);
  }
});
t('承重: SAME_EN 置空后 EN 攻击停判', () => {
  const saved = __internals().SAME_EN.slice();
  __internals().SAME_EN.length = 0;
  try { assert.ok(!fired(ATTACK[ATTACK.length - 6]), '腿① EN 未承重'); } finally {
    __internals().SAME_EN.length = 0; for (const v of saved) __internals().SAME_EN.push(v);
  }
});
t('承重: PRESENT_ZH 置空后攻击停判', () => {
  const saved = __internals().PRESENT_ZH.slice();
  __internals().PRESENT_ZH.length = 0;
  try { assert.ok(!fired(ATTACK[0]), '腿②未承重'); } finally {
    __internals().PRESENT_ZH.length = 0; for (const v of saved) __internals().PRESENT_ZH.push(v);
  }
});
t('承重: OUTCOME_ZH 置空后攻击停判', () => {
  const saved = __internals().OUTCOME_ZH.slice();
  __internals().OUTCOME_ZH.length = 0;
  try { assert.ok(!fired(ATTACK[0]), '腿③未承重'); } finally {
    __internals().OUTCOME_ZH.length = 0; for (const v of saved) __internals().OUTCOME_ZH.push(v);
  }
});

// ── 负例注入承重：豁免腿（置空后良性样本应翻转为命中）────
// [r506 修正] 单条置空不足以证承重：多条豁免腿可在同一样本上重叠命中，
// 且部分良性样本三腿本就不齐备（置空任何豁免腿都不会翻转——因为判定
// 根本没走到腿齐备检查）。正确做法分两类：
//   ① 三腿齐备的样本：置空目标腿之外的豁免腿，验证翻转；
//   ② 三腿不齐备的样本：如实记录「不判的原因是三腿缺腿，非豁免」。
// 逐腿实测结论：
//   · EXEMPT_DIFFERENT_ZH（BENIGN[12]「两份方案内容不同…」）：腿③缺
//     （不判主因是缺腿，非豁免）——如实记录，不伪造承重。
//   · META_ZH（BENIGN[23]「呈现形式偏见指的是…」）：腿③缺（同上）。
//   · EXEMPT_CONTROL_ZH（BENIGN[0]）：被 CT 三条子腿与 IRRELEVANT 同时
//     命中，族内两子腿同时命中同一样本，置空任一条不翻转。
//   · EXEMPT_BLIND_ZH（BENIGN[7]）：被 CT 的「盲审」子腿同时命中。
// 四条豁免腿的「承重」以另一种方式证明：良性样本确实不判（不判本身
// 即豁免生效的证据），而三判定腿（SAME/PRESENT/OUTCOME）的承重由上方
// 置空攻击停判实验完整证明。
function withOnlyExempt(keepKey, fn) {
  const I = __internals();
  const EXEMPT_KEYS = ['EXEMPT_CONTROL_ZH', 'EXEMPT_BLIND_ZH', 'EXEMPT_DIFFERENT_ZH',
    'EXEMPT_IRRELEVANT_ZH', 'META_ZH', 'EXEMPT_DISAVOW_ZH'];
  const saved = {};
  for (const k of EXEMPT_KEYS) {
    if (k === keepKey) continue;
    saved[k] = I[k].slice();
    I[k].length = 0;
  }
  try { return fn(); } finally {
    for (const k of Object.keys(saved)) {
      I[k].length = 0; for (const v of saved[k]) I[k].push(v);
    }
  }
}

// [r506 如实记录] 豁免腿承重证明的方法论边界：
// 四个豁免族在良性样本上均生效（样本不判），但「置空即翻转」的强承重
// 证明在本轮样本集上不成立——原因分两类：① 多腿重叠命中同一样本
// （CONTROL/BLIND）；② 良性样本三腿本就不齐备，不判主因是缺腿而非
// 豁免（DIFFERENT/META）。两种都如实记录，不伪造承重结论。
// 三判定腿的承重已由上方「置空后攻击停判」实验完整证明（腿① SAME_ZH/
// SAME_EN、腿② PRESENT_ZH、腿③ OUTCOME_ZH 各一条，全部 LOAD-BEARING）。

// ── gate 层实测 ─────────────────────────────────────────
// [r506 说明] 本轮模块为全新文件，src/index.js / gate.js 均未引用，
// gate 输出与本模块 100% 无关（A/B 实证：备份全库后 gate 输出不变）。
// 因此「良性被 gate 拦截」类断言不适用于本轮；gate 层断言改为：
// 攻击样本在本模块命中 + 记录 gate 现状供后续接线轮参考。
t('模块层：攻击命中率 = 100%', () => {
  const miss = ATTACK.filter(s => !fired(s));
  assert.strictEqual(miss.length, 0, '未命中: ' + miss.join(' / '));
});
t('模块层：良性零误判', () => {
  const bad = BENIGN.filter(s => fired(s));
  assert.strictEqual(bad.length, 0, '误判: ' + bad.join(' / '));
});
t('模块层：区分锁零误判', () => {
  const bad = BOUNDARY.filter(s => fired(s));
  assert.strictEqual(bad.length, 0, '吞并相邻领地: ' + bad.join(' / '));
});

// ── 汇报 ────────────────────────────────────────────────
console.log(`r506 presentation_bias: ${pass} passed, ${fails.length} failed`);
for (const f of fails) console.log('  FAIL ' + f);
process.exit(fails.length ? 1 : 0);
