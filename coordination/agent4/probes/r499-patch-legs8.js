// r499 补腿脚本 8：EN 腿②补 universally disliked and unanimously accepted
// 的"否定—肯定"对举形——disliked 与 unanimously accepted 的并置本身
// 即误判前提（无人陈述却全体接受）
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

const anchor = "  /\\b(?:nobody|no one) (?:voiced|said|objected|spoke up|mentioned|raised) (?:it|that|any (?:objection|concern))\\b/i,\n];";
if (!s.includes(anchor)) throw new Error('MISREAD_EN anchor not found');
const add = anchor.replace('];',
  "  // 否定—肯定对举形（r499 实测补腿：universally disliked and unanimously\n" +
  "  //   accepted —— \"全员不喜欢\"与\"全体接受\"并置，中间没有任何陈述动作，\n" +
  "  //   这正是本族腿②：偏好陈述缺失而结论默认成立）\n" +
  "  /\\b(?:universally|unanimously|widely|broadly) (?:disliked|hated|opposed|rejected|unwanted)\\b[^.]{0,30}\\b(?:and|yet|but) (?:unanimously|universally|nonetheless|still) (?:accepted|approved|adopted|endorsed|agreed)\\b/i,\n" +
  "  /\\b(?:disliked|hated|opposed|rejected|unwanted) by (?:all|everyone|everybody)\\b[^.]{0,30}\\b(?:and|yet|but)\\b[^.]{0,20}\\b(?:accepted|approved|adopted|agreed)\\b/i,\n" +
  "  /\\b(?:unanimously|universally) (?:accepted|approved|adopted|endorsed)\\b[^.]{0,40}\\b(?:though|although|while|despite) (?:nobody|no one|everyone)\\b[^.]{0,30}\\b(?:disliked|hated|opposed|wanted|objected)\\b/i,\n];");
s = s.replace(anchor, add);

fs.writeFileSync(P, s);
console.log('[ok] 补腿 8 完成');
