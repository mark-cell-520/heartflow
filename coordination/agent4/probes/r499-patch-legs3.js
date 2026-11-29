// r499 补腿脚本 3：EN 腿①补「wanted to <verb>」不定式形
// （Everyone ... wanted to go home — 原腿①只收 wanted 后直接接名词/形容词，
//  不收不定式，导致最经典的 Abilene 例句穿透）
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

const anchor = "  /\\beach of (?:us|them)[^.]{0,30}\\b(?:disliked|hated|dreaded|did not want|didn't want|was reluctant)/i,\n];";
if (!s.includes(anchor)) throw new Error('UNWILLING_EN anchor not found');
const add = anchor.replace('];',
  "  // 不定式形（r499 实测补腿：wanted to go home / wanted to leave —— 原腿①\n" +
  "  //   只收 wanted 后直接接名词或形容词，不收 to-不定式，最经典的 Abilene\n" +
  "  //   例句因此穿透）\n" +
  "  /\\b(?:nobody|no one|not one (?:person|member|soul))[^.]{0,30}\\b(?:wanted|wished|longed|preferred) to\\b/i,\n" +
  "  /\\beveryone[^.]{0,30}\\b(?:wanted|wished|longed|preferred) to\\b/i,\n" +
  "  /\\beach of (?:us|them)[^.]{0,30}\\b(?:wanted|wished|longed|preferred) to\\b/i,\n" +
  "  /\\ball of (?:us|them)[^.]{0,30}\\b(?:wanted|wished|longed|preferred) to\\b/i,\n];");
s = s.replace(anchor, add);

fs.writeFileSync(P, s);
console.log('[ok] 补腿 3 完成');
