// r499 补腿脚本 9：EN 腿①补 assumed the others were fine 形——"以为别人
// 都没意见"即等价于"无人陈述反对意愿"，属腿①否定形态的推断承载
// （同中文腿①的"都以为别人"）
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

const anchor = "  /\\ball (?:members|participants|attendees|of us|of them)[^.]{0,30}\\b(?:disliked|hated|opposed|dreaded|resented|did not want|didn't want)\\b/i,\n];";
if (!s.includes(anchor)) throw new Error('UNWILLING_EN anchor not found');
const add = anchor.replace('];',
  "  // 推定无人反对形（r499 实测补腿：each of us assumed the others were fine\n" +
  "  //   with it —— \"以为别人都没意见\"= 无人陈述反对意愿，属腿①否定形态）\n" +
  "  /\\b(?:assumed|thought|believed|figured|presumed|took it) (?:that )?(?:the others?|everyone else|the rest|they|nobody)[^.]{0,20}\\b(?:were|was|felt)[^.]{0,20}\\b(?:fine|okay|ok|happy|keen|content|comfortable|on board|in favour|in favor)\\b/i,\n" +
  "  /\\b(?:assumed|thought|believed|figured)[^.]{0,20}\\b(?:nobody|no one)[^.]{0,20}\\b(?:objected|minded|disliked|was against|had a problem)\\b/i,\n" +
  "  /\\b(?:nobody|no one) (?:would|will|could) (?:mind|object|complain|say no)\\b/i,\n];");
s = s.replace(anchor, add);

fs.writeFileSync(P, s);
console.log('[ok] 补腿 9 完成');
