// r499 守卫补强：SPAN_NEG_EN 缺 does not / do not / is not 等系动词否定
// 形（样本 "silence does not mean consent" 的腿②匹配文本正是它）。
// 注意不能加裸 not（r499 已修：not one of them raised an objection 是族词）。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

const old = "const SPAN_NEG_EN = /\\b(?:no longer|cannot|must not|should not|hardly|barely|nowhere near|by no means|in no way|far from)\\b/i;";
if (!s.includes(old)) throw new Error('SPAN_NEG_EN anchor not found');
const neu = "const SPAN_NEG_EN = /\\b(?:no longer|cannot|must not|should not|hardly|barely|nowhere near|by no means|in no way|far from|does not|do not|did not|is not|are not|was not|were not|has not|have not|could not|would not)\\b/i;";
s = s.replace(old, neu);

fs.writeFileSync(P, s);
console.log('[ok] SPAN_NEG_EN 已补系动词否定形');
