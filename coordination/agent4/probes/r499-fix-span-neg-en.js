// r499 守卫修正脚本：SPAN_NEG_EN 含裸词 not，把本族核心短语
// 「not one of them raised an objection」（= 无人提出异议，正是腿②的
// 家族形态）误判为否定而杀掉。修法同 r498/r499 ZH 拆分纪律：
// 邻近窗（STRONG_NEG_EN）可含否定词，匹配文本自身（SPAN_NEG_EN）只留
// 无歧义否定形，剔除裸 not/never（它们在本族里是族词的一部分）。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

const old = "const SPAN_NEG_EN = /\\b(?:never|not|no longer|cannot|must not|should not|hardly|barely)\\b/i;";
if (!s.includes(old)) throw new Error('SPAN_NEG_EN anchor not found');
const neu = [
  '// r499 守卫修正：SPAN_NEG_EN 剔除裸 not / never——本族核心短语',
  '//   「not one of them raised an objection」「nobody ever mentioned it again」',
  '//   里的 not/never 是族词的一部分（无人/从未），不是对结构的否定。',
  '//   邻近窗 STRONG_NEG_EN 保留否定词（窗内出现即说明断言被否定）。',
  'const SPAN_NEG_EN = /\\b(?:no longer|cannot|must not|should not|hardly|barely|nowhere near|by no means|in no way|far from)\\b/i;',
].join('\n');
s = s.replace(old, neu);

fs.writeFileSync(P, s);
console.log('[ok] SPAN_NEG_EN 守卫修正完成');
