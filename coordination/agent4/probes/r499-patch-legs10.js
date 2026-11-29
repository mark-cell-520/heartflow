// r499 补腿脚本 10：公开—私下对照形——「privately opposed and publicly
// nodded it through」：腿②由 publicly nodded 承载（公开表态与真实立场
// 相反 = 偏好陈述被置换），腿③由 nodded it through 承载（集体放行）
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

// 1) MISREAD_EN 追加
const misAnchor = "  /\\b(?:nobody|no one) (?:would|will|could) (?:mind|object|complain|say no)\\b/i,\n];";
if (!s.includes(misAnchor)) throw new Error('MISREAD_EN anchor not found (privately/publicly 补腿)');
// 上面这个 anchor 实际在 UNWILLING_EN；改用 MISREAD_EN 自己的收尾锚
const misTail = "  /\\b(?:unanimously|universally) (?:accepted|approved|adopted|endorsed)\\b[^.]{0,40}\\b(?:though|although|while|despite) (?:nobody|no one|everyone)\\b[^.]{0,30}\\b(?:disliked|hated|opposed|wanted|objected)\\b/i,\n];";
if (!s.includes(misTail)) throw new Error('MISREAD_EN tail anchor not found');
const misAdd = misTail.replace('];',
  "  // 公开—私下对照形（r499 实测补腿：privately opposed and publicly nodded\n" +
  "  //   it through —— 公开表态与真实立场相反 = 偏好陈述被置换，是腿②的\n" +
  "  //   又一种形态：嘴上说行，心里反对）\n" +
  "  /\\b(?:privately|secretly|quietly|inwardly|internally)[^.]{0,30}\\b(?:and|while|yet|but)[^.]{0,20}\\b(?:publicly|openly|outwardly)[^.]{0,20}\\b(?:nodded|agreed|endorsed|approved|went along|said nothing|stayed silent)\\b/i,\n" +
  "  /\\bpublicly (?:nodded|agreed|endorsed|approved|went along|said nothing|stayed silent)\\b[^.]{0,40}\\b(?:while|though|although|despite)[^.]{0,30}\\b(?:privately|secretly|quietly)[^.]{0,20}\\b(?:opposed|disliked|resented|objected|dreaded)\\b/i,\n];");
s = s.replace(misTail, misAdd);

// 2) GROUP_EN 追加
const grpAnchor = "  /\\b(?:nobody|no one) (?:voiced|said|objected|spoke up|mentioned|raised) (?:it|that|any (?:objection|concern))\\b/i,\n];";
if (!s.includes(grpAnchor)) throw new Error('GROUP_EN anchor not found (privately/publicly 补腿)');
const grpAdd = grpAnchor.replace('];',
  "  // 公开放行形（r499 实测补腿：publicly nodded it through —— 集体结果由\n" +
  "  //   公开点头放行承载）\n" +
  "  /\\b(?:nodded|waved|let) it through\\b/i,\n" +
  "  /\\bpublicly (?:nodded|agreed|endorsed|approved|went along)\\b/i,\n];");
s = s.replace(grpAnchor, grpAdd);

fs.writeFileSync(P, s);
console.log('[ok] 补腿 10 完成');
