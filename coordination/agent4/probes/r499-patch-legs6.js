// r499 补腿脚本 6：EN 腿①补「we each thought we were the only one against
// it」式少数误判形——意愿否定由 "the only one against it" 承载
// （以为只有自己反对 = 其余人全都同意 = 意愿否定的反推形态）
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

const anchor = "  /\\bwas (?:nobody's|no one's|not anyone's) (?:idea|choice|call|preference|wish)\\b/i,\n];";
if (!s.includes(anchor)) throw new Error('UNWILLING_EN anchor not found');
const add = anchor.replace('];',
  "  // 少数误判反推形（r499 实测补腿：we each thought we were the only one\n" +
  "  //   against it —— 以为只有自己反对，即其余人全都同意，属意愿否定的\n" +
  "  //   反推承载；同中文腿①的\"以为自己是少数\"）\n" +
  "  /\\b(?:thought|believed|assumed|figured) (?:we|they|I|he|she) (?:were|was) the only (?:one|person)\\b/i,\n" +
  "  /\\bthe only (?:one|person) (?:against|opposed to|who (?:disliked|hated|objected)|not in favour|not in favor)\\b/i,\n" +
  "  /\\b(?:everyone|everybody) else (?:was|were|seemed|appeared) (?:fine|okay|happy|keen|on board|in favour|in favor|fine with)\\b/i,\n];");
s = s.replace(anchor, add);

fs.writeFileSync(P, s);
console.log('[ok] 补腿 6 完成');
