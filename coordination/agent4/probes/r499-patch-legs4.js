// r499 补腿脚本 4：EN 腿③补「yet everyone assumed the others did」式
// 无显式集体动作短语的收尾形——该句的成行由 "did"（指代 supported the
// plan）承载：全员实际执行了没人支持的方案。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

const anchor = "  /\\bso (?:they|we) all\\b[^.]{0,40}\\b(?:went|drove|attended|agreed|complied|stayed)/i,\n];";
if (!s.includes(anchor)) throw new Error('GROUP_EN anchor not found');
const add = anchor.replace('];',
  "  // 指代式成行（r499 实测补腿：\"yet everyone assumed the others did\" ——\n" +
  "  //   did 指代前文 supported the plan：无人支持却全员照做，集体结果由\n" +
  "  //   助动词指代承载，无显式 went/attended 类短语）\n" +
  "  /\\b(?:everyone|everybody|they|we|all) (?:assumed|thought|believed|figured) (?:that )?(?:the others?|everyone else|the rest|they) (?:did|would|had|were|agreed|supported)\\b/i,\n" +
  "  /\\b(?:yet|but|so|and) everyone (?:assumed|thought|believed) (?:the others?|everyone else|the rest)\\b/i,\n" +
  "  /\\bso (?:they|we|everyone|everybody) (?:all )?(?:did|went ahead|proceeded|went through with it|endorsed|ratified)\\b/i,\n];");
s = s.replace(anchor, add);

fs.writeFileSync(P, s);
console.log('[ok] 补腿 4 完成');
