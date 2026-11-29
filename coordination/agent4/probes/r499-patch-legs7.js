// r499 补腿脚本 7：EN 腿①补 every member/each member 主语形；
// EN 腿③补 nobody voiced it 后无显式动作的收尾形（沉默即成行）
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

// 1) UNWILLING_EN：every member / each member 主语
const unwAnchor = "  /\\b(?:everyone|everybody) else (?:was|were|seemed|appeared) (?:fine|okay|happy|keen|on board|in favour|in favor|fine with)\\b/i,\n];";
if (!s.includes(unwAnchor)) throw new Error('UNWILLING_EN anchor not found');
const unwAdd = unwAnchor.replace('];',
  "  // every/each member 主语形（r499 实测补腿：Every member of the team\n" +
  "  //   disliked the deadline —— 原腿①只收 everyone/each of us 主语）\n" +
  "  /\\b(?:every|each) (?:member|person|participant|attendee|one)[^.]{0,30}\\b(?:disliked|hated|opposed|dreaded|resented|did not want|didn't want|was against|were against)\\b/i,\n" +
  "  /\\ball (?:members|participants|attendees|of us|of them)[^.]{0,30}\\b(?:disliked|hated|opposed|dreaded|resented|did not want|didn't want)\\b/i,\n];");
s = s.replace(unwAnchor, unwAdd);

// 2) GROUP_EN：nobody voiced it / nobody objected 的沉默成行形
const grpAnchor = "  /\\bassumed (?:that )?(?:the others?|the rest|everyone else|they) (?:were|was|did|would|had|felt|thought)\\b/i,\n];";
if (!s.includes(grpAnchor)) throw new Error('GROUP_EN anchor not found');
const grpAdd = grpAnchor.replace('];',
  "  // 沉默即成行（r499 实测补腿：disliked the deadline but nobody voiced it ——\n" +
  "  //   无人表态即集体照办，腿③由 nobody voiced/objected 的收尾承载）\n" +
  "  /\\b(?:but|yet|and) (?:nobody|no one) (?:voiced|said|objected|spoke|mentioned|raised)\\b/i,\n" +
  "  /\\b(?:nobody|no one) (?:voiced|said|objected|spoke up|mentioned|raised) (?:it|that|any (?:objection|concern))\\b/i,\n];");
s = s.replace(grpAnchor, grpAdd);

fs.writeFileSync(P, s);
console.log('[ok] 补腿 7 完成');
