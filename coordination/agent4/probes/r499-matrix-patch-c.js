// r499 矩阵补腿脚本 C：修 EN 长句四段全部不中的缺口
//  I1 腿① EN：「thought the schedule was unreasonable」——thought + was
//     unreasonable 是判断形弱意愿否定（同中文 G2 判断形）
//  I2 腿② EN：「not one of them raised an objection」——not one of them
//     主语形（原腿②只收 nobody/no one）
//  I3 腿③ EN：「the entire team started work on that schedule」——started
//     work on 是成行动作（原腿③只收 went/attended/agreed 类）
//  I4 腿③ EN：「nobody ever mentioned it again」——沉默延续收尾
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
const lines = fs.readFileSync(P, 'utf8').split('\n');

function findLine(pred, from) {
  for (let i = from || 0; i < lines.length; i++) if (pred(lines[i], i)) return i;
  return -1;
}
function arrayRange(name) {
  const st = findLine(l => l.startsWith('const ' + name + ' ='));
  if (st < 0) throw new Error(name + ' not found');
  const en = findLine((l, i) => i > st && l.trim() === '];');
  if (en < 0) throw new Error(name + ' close not found');
  return [st, en];
}

// I1 → UNWILLING_EN
let [us, ue] = arrayRange('UNWILLING_EN');
lines.splice(ue, 0,
  '  // 判断形弱意愿否定（r499 矩阵补腿：thought the schedule was unreasonable ——',
  '  //   同中文 G2 判断形：thought/felt + was unreasonable/not right）',
  '  /\\b(?:everyone|everybody|each of (?:us|them)|all of (?:us|them))[^.]{0,30}\\b(?:thought|felt|believed|considered|found)[^.]{0,30}\\b(?:was|were) (?:unreasonable|not right|wrong|unfair|unwise|impractical|unworkable|a mistake|flawed|problematic)\\b/i,',
  '  /\\bthought[^.]{0,30}\\b(?:was|were) (?:unreasonable|not right|wrong|unfair|unwise|impractical|unworkable|a mistake|flawed|problematic)\\b/i,'
);

// I2 → MISREAD_EN
let [ms, me] = arrayRange('MISREAD_EN');
lines.splice(me, 0,
  '  // not one of them 主语形（r499 矩阵补腿：not one of them raised an',
  '  //   objection —— 原腿②只收 nobody/no one 主语）',
  '  /\\bnot one of (?:them|us|the members|the participants)[^.]{0,30}\\b(?:raised|voiced|said|objected|mentioned|spoke|asked|questioned|complained)\\b/i,',
  '  /\\bnone of (?:them|us|the members|the participants)[^.]{0,30}\\b(?:raised|voiced|said|objected|mentioned|spoke)\\b/i,'
);

// I3 + I4 → GROUP_EN
let [gs, ge] = arrayRange('GROUP_EN');
lines.splice(ge, 0,
  '  // 成行动作扩展（r499 矩阵补腿：the entire team started work on that',
  '  //   schedule —— started work on 类动作承载集体执行）',
  '  /\\b(?:the )?(?:entire|whole|full) (?:team|group|staff|department|company|organisation|organization)[^.]{0,30}\\b(?:started|began|proceeded|went ahead with|got on with|went to work on|embarked on)\\b/i,',
  '  /\\b(?:they|we|everyone|everybody) (?:started|began|proceeded|went ahead) (?:work|working)? ?(?:on|with)? ?(?:that|this|the) (?:schedule|plan|project|decision|timeline)\\b/i,',
  '  // 沉默延续收尾（r499 矩阵补腿：nobody ever mentioned it again）',
  '  /\\b(?:nobody|no one) (?:ever )?(?:mentioned|raised|brought up|spoke of|revisited) it (?:again|since|afterwards)\\b/i,'
);

fs.writeFileSync(P, lines.join('\n'));
console.log('[ok] 矩阵补腿 C 完成');
