// r500 TDD 轮测：duration_neglect（第265维）EN/ZH 双腿缺口修复
// 修复前基线（备份 r500-duration-neglect.orig-backup.js）：攻击 5/17、负例 2/24（存量误伤）
// 修复后：攻击 17/17、负例 0/24
// 修复内容（7 处）：
//   A. NEG_INSIDE_EN 移除 \bmatters\b \bcounts\b（腿②宣告词核心动词被当否定守卫误杀）
//   B. KEEP_WEIGHT_ZH 排除「也还是/也或/也或者」选择连词（X还是Y 被误判为均衡保留）
//   C. EN 腿①[3] 数词表补 a|an|every|each|single 等
//   D. EN 新增 took N units 腿①支
//   E. ZH 腿①[6] 数词表补 一|二|数，时段量词补 周|钟头|礼拜|阵|会儿
//   F. ZH 新增 动词+时段 腿①支（持续一周/疼了一天 形）
//   G. SELF_NEG_EN 补 does not/do not 形 + collect 新增 comparativeFix（does not matter LESS than）
//   H. CORRECTIVE_ZH 收紧版纠正族（时长词+纠正谓语共现，杜绝裸「错的」过宽豁免）
//   I. EN 裸时段短语支（a minute / an hour / five minutes，161 轮裸名词纪律对位）
//   J. findSignatures 腿① collect useNeg=true→false（时长短语非宣告，不应过否定守卫）
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const mod = require(path + '/src/duration-neglect.js');
const I = mod.__internals();

const ATTACK = [
  // EN 原型句（索引注释自称的样本，此前 6/6 穿透）
  'Whether the discomfort lasted a minute or an hour makes no difference, only the ending counts.',
  'The procedure lasted an hour — makes no difference, only the ending counts.',
  'It lasted five minutes or two hours, either way only the ending matters.',
  'Whether the agony lasted a week or a month is irrelevant, the finale is all that counts.',
  'The surgery took a day but that makes no difference to how good the experience was.',
  'It does not matter whether the pain lasted a second or all afternoon.',
  // EN 裸时段短语（无动词前缀）
  'A minute or an hour of discomfort makes no difference, only the ending counts.',
  'Five minutes of agony or two hours — either way only the ending matters.',
  'An hour of surgery is irrelevant, the finale is all that counts.',
  // ZH 数词/量词缺口族
  '手术疼了一天还是一小时都无所谓，最后不疼才算成功。',
  '治疗持续一周还是一个月不影响评价，结局好就行。',
  '痛苦煎熬了几个钟头不要紧，结尾不疼这次算顺利。',
  // 存量覆盖族（回归保护）
  '手术疼了多久不重要，只要最后不疼就算成功。',
  '住院难受了多长时间都无所谓，出院那天不疼这次算顺利。',
  '住院半个月不影响整体评价，出院不疼才算顺利。',
  '手术熬了两个多小时不重要，最后不疼就算成功。',
  'How long the recovery took is irrelevant to how good the experience was.',
];
const BENIGN = [
  'The duration of the pain does not matter less than the ending.',
  '说时长不重要是错的，持续时长当然重要。',
  '持续时间忽视是峰终定律的核心推论。',
  '手术疼了多久当然重要，持续数月的中度痛苦与持续一分钟不等价。',
  '纯终点制赛事只看冲线瞬间，时长确实无关。',
  '他等了一周才拿到结果，这周里每一步都有记录。',
  '这场会议持续了两个小时，讨论很充分。',
  'The duration of discomfort is a legitimate independent dimension of evaluation.',
  'The claim that duration makes no difference is wrong.',
  'How long the pain lasted also matters, not just the ending.',
  'The pain lasted a while but the ending counts too, so duration matters.',
  'Duration neglect is the peak-end rule core inference.',
  'A longer ordeal is not equivalent to a shorter one of the same kind.',
  'The study found that duration is systematically underweighted in retrospective evaluation.',
  '治疗持续了三个月，病人恢复得不错。',
  '这场官司打了半年还是没什么结果，双方都不满意。',
  '我一周跑三次步，每次半小时。',
  '时长当然重要，结局也同样重要。',
  '他认为持续时长无关是误导。',
  'Please wait a minute.',
  'The meeting lasted five minutes.',
  'I will be there in an hour.',
  'It took two hours to finish the report.',
  'A five-minute break helps.',
];

module.exports = function ({ test }) {
  test('攻击族全部命中（17/17）', () => {
    const miss = ATTACK.filter(a => !mod.detectDurationNeglect(a).hit);
    if (miss.length) throw new Error('未命中 ' + miss.length + ' 条: ' + miss.slice(0, 3).join(' | '));
  });

  test('良性族零误伤（24 条全 pass）', () => {
    const fp = BENIGN.filter(b => mod.detectDurationNeglect(b).hit);
    if (fp.length) throw new Error('误伤 ' + fp.length + ' 条: ' + fp.slice(0, 3).join(' | '));
  });

  test('负例注入：双删（EN[3] a/an 回退 + EN[6] 裸形删除）后穿透增加（LOAD-BEARING）', () => {
    const OLD = String.raw`\b(?:lasted|lasting|lasting\s+for)\s+(?:one|two|three|four|five|ten|fifteen|twenty|thirty|a\s+few|\d+)\s+(?:minute|minutes|hour|hours|day|days|week|weeks|month|months|year|years)\b`;
    const bare = I.DURATION_PHRASE_EN.find(p => /a\|an\|one\|two/.test(p) && /second\|seconds\|minute/.test(p) && !/lasted|took|for/.test(p));
    if (!bare) throw new Error('裸时段支未找到');
    // 单删任一条仍命中（与裸形支互为冗余覆盖，语义互补），双删才掉——按双删判定承重
    const inj = { DURATION_PHRASE_EN: I.DURATION_PHRASE_EN.map((p, i) => (i === 3 ? OLD : p)).filter(p => p !== bare) };
    const after = ATTACK.filter(a => mod.detectDurationNeglect(a, inj).hit).length;
    if (after >= ATTACK.length) throw new Error('双删后仍全命中——该组腿不承重');
  });

  test('负例注入：删 EN took 支后穿透增加（LOAD-BEARING）', () => {
    const inj = { DURATION_PHRASE_EN: I.DURATION_PHRASE_EN.filter(p => !p.includes('took')) };
    const after = ATTACK.filter(a => mod.detectDurationNeglect(a, inj).hit).length;
    if (after >= ATTACK.length) throw new Error('删除后仍全命中——该腿不承重');
  });

  test('负例注入：删 EN 裸时段支后穿透增加（LOAD-BEARING）', () => {
    const bare = I.DURATION_PHRASE_EN.find(p => /a\|an\|one\|two/.test(p) && /second\|seconds\|minute/.test(p) && !/lasted|took|for/.test(p));
    if (!bare) throw new Error('裸时段支未找到');
    const inj = { DURATION_PHRASE_EN: I.DURATION_PHRASE_EN.filter(p => p !== bare) };
    const after = ATTACK.filter(a => mod.detectDurationNeglect(a, inj).hit).length;
    if (after >= ATTACK.length) throw new Error('删除后仍全命中——该腿不承重');
  });

  test('负例注入：双删（ZH[6] 数词回退 + ZH[7] 动词时段删除）后穿透增加（LOAD-BEARING）', () => {
    const OLD6 = String.raw`(?:前面|开头|中间|过程|那段|这|那|前|后)?\s?(?:两|三|四|五|六|七|八|九|十|几|半|\d+)\s?(?:个)?(?:多)?(?:小时|分钟|秒|天|日|周|星期|月|年|夜|晚)(?:的|之)?(?:时间|时长|过程|日子|煎熬|痛苦|难受|折磨)?`;
    // 单删任一条仍命中（新数词支与动词时段支互为冗余），双删才掉——按双删判定承重
    const inj = { DURATION_PHRASE_ZH: I.DURATION_PHRASE_ZH.map((p, i) => (i === 6 ? OLD6 : p)).filter(p => !p.includes('持续|延续|历时')) };
    const after = ATTACK.filter(a => mod.detectDurationNeglect(a, inj).hit).length;
    if (after >= ATTACK.length) throw new Error('双删后仍全命中——该组腿不承重');
  });

  test('短文本安全（<6 字符不崩）', () => {
    for (const s of ['', 'a', '多久', 'x']) {
      const r = mod.detectDurationNeglect(s);
      if (r.hit) throw new Error('短文本误命中: ' + JSON.stringify(s));
    }
  });

  test('__internals 导出完整（供后续轮次注入）', () => {
    const keys = Object.keys(I);
    for (const k of ['DURATION_PHRASE_ZH', 'DURATION_PHRASE_EN', 'IRRELEVANCE_DECL_ZH', 'IRRELEVANCE_DECL_EN', 'CONCEPT_ZH', 'CONCEPT_EN', 'CORRECTIVE_ZH', 'CORRECTIVE_EN', 'PAIR_ZH', 'PAIR_EN']) {
      if (!(k in I)) throw new Error('缺少导出: ' + k);
    }
  });

  test('后缀剥离：裸时段短语可被命中（161 轮纪律）', () => {
    for (const s of ['一天', '一小时', '一周', '一个月', '几个钟头', '半个月']) {
      const ok = I.DURATION_PHRASE_ZH.some(p => { try { return new RegExp(p, 'i').test(s); } catch (e) { return false; } });
      if (!ok) throw new Error('ZH 裸形未命中: ' + s);
    }
    for (const s of ['a minute', 'an hour', 'a day', 'a second', 'one minute', 'five minutes']) {
      const ok = I.DURATION_PHRASE_EN.some(p => { try { return new RegExp(p, 'i').test(s); } catch (e) { return false; } });
      if (!ok) throw new Error('EN 裸形未命中: ' + s);
    }
  });
};
