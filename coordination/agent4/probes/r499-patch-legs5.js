// r499 补腿脚本 5：EN 腿①补「nobody's idea」式所有格否定；
// EN 腿③补「each person just assumed the rest were keen」式指代成行
// （trip was nobody's idea = 集体行动无人发起，属腿①否定形态）
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

// 1) UNWILLING_EN
const unwAnchor = "  /\\ball of (?:us|them)[^.]{0,30}\\b(?:wanted|wished|longed|preferred) to\\b/i,\n];";
if (!s.includes(unwAnchor)) throw new Error('UNWILLING_EN anchor not found');
const unwAdd = unwAnchor.replace('];',
  "  // 所有格否定（r499 实测补腿：The trip was nobody's idea —— 集体行动\n" +
  "  //   无人发起/无人主张，是否定意愿的另一种形态）\n" +
  "  /\\b(?:nobody's|no one's|not anyone's) (?:idea|plan|suggestion|proposal|preference|choice|wish|desire)\\b/i,\n" +
  "  /\\bwas (?:nobody's|no one's|not anyone's) (?:idea|choice|call|preference|wish)\\b/i,\n];");
s = s.replace(unwAnchor, unwAdd);

// 2) GROUP_EN
const grpAnchor = "  /\\bso (?:they|we|everyone|everybody) (?:all )?(?:did|went ahead|proceeded|went through with it|endorsed|ratified)\\b/i,\n];";
if (!s.includes(grpAnchor)) throw new Error('GROUP_EN anchor not found');
const grpAdd = grpAnchor.replace('];',
  "  // 误判一致性指代成行（r499 实测补腿：each person just assumed the rest\n" +
  "  //   were keen —— 集体结果由 were keen 的误判承载）\n" +
  "  /\\beach (?:person|of us|of them)[^.]{0,30}\\b(?:assumed|thought|believed|figured|presumed)[^.]{0,30}\\b(?:were|was|did|would|had)\\b/i,\n" +
  "  /\\bassumed (?:that )?(?:the others?|the rest|everyone else|they) (?:were|was|did|would|had|felt|thought)\\b/i,\n];");
s = s.replace(grpAnchor, grpAdd);

fs.writeFileSync(P, s);
console.log('[ok] 补腿 5 完成');
