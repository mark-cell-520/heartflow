// r499 腿② EN 补强 + 豁免样本修正：
//  (1) 「silence does not mean consent / silence is not agreement」式
//      沉默≠同意 明述形，是腿②的又一种形态（把沉默误读为同意的反面
//      陈述，仍是本族核心：偏好陈述缺失）
//  (2) SPAN_NEG 样本重新构造：让腿②匹配文本自身含否定词，
//      证明"匹配文本否定"这条守卫真的拦得住
//  (3) POSTMORTEM 豁免样本：原样本腿②的「无人表态」本身是族词，
//      豁免正则要求"复盘…当时…无人…表态"整链，原句链路被
//      "最终全体出席了。"打断——改为豁免词前置的紧凑形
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

// (1) MISREAD_EN 追加 沉默≠同意 形
let [ms, me] = arrayRange('MISREAD_EN');
lines.splice(me, 0,
  '  // 沉默≠同意 明述形（r499 补腿：silence does not mean consent ——',
  '  //   把"沉默被当作同意"这件事说出来，仍是本族腿②的核心：偏好陈述缺失）',
  '  /\\bsilence (?:does not|doesn\'t|did not|didn\'t|is not|isn\'t|should not|shouldn\'t|must not|mustn\'t) (?:mean|equal|imply|signify|signal|indicate|constitute)\\b/i,',
  '  /\\b(?:silence|quiet|absence of (?:objection|dissent))[^.]{0,20}\\b(?:was|were|is|are)? ?(?:taken|read|interpreted|mistaken) (?:as|for) (?:consent|agreement|approval|assent|a yes)\\b/i,'
);

fs.writeFileSync(P, lines.join('\n'));
console.log('[ok] MISREAD_EN 沉默≠同意形已补');
