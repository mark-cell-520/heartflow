// r499 守卫窗口修正：STRONG_NEG 前窗原为 ZH 12 字 / EN 45 字符，
// 但本族的三腿结构使否定词常出现在腿①与腿②之间（"谁都不想去，
// 但绝不是没人反对"——「绝不是」距腿②起点 5 字，却在腿①之后），
// 12 字窗只覆盖到腿①内部，够不到。放宽到 ZH 24 / EN 90，
// 仍远小于三腿同窗（ZH 160 / EN 900），不会把正常攻击误拦。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

const old = `function _negGuarded(text, span, lang, guards) {
  const G = guards || {};
  const strong = lang === 'zh'
    ? _asReg(G.STRONG_NEG_ZH, STRONG_NEG_ZH)
    : _asReg(G.STRONG_NEG_EN, STRONG_NEG_EN);
  const spanNeg = lang === 'zh'
    ? _asReg(G.SPAN_NEG_ZH, SPAN_NEG_ZH)
    : _asReg(G.SPAN_NEG_EN, SPAN_NEG_EN);
  const before = lang === 'zh'
    ? text.slice(Math.max(0, span.start - 12), span.start)
    : text.slice(Math.max(0, span.start - 45), span.start);
  return strong.test(before) || spanNeg.test(span.text);
}`;
if (!s.includes(old)) throw new Error('_negGuarded anchor not found');
const neu = `function _negGuarded(text, span, lang, guards) {
  const G = guards || {};
  const strong = lang === 'zh'
    ? _asReg(G.STRONG_NEG_ZH, STRONG_NEG_ZH)
    : _asReg(G.STRONG_NEG_EN, STRONG_NEG_EN);
  const spanNeg = lang === 'zh'
    ? _asReg(G.SPAN_NEG_ZH, SPAN_NEG_ZH)
    : _asReg(G.SPAN_NEG_EN, SPAN_NEG_EN);
  // r499 窗口修正：本族三腿结构使否定词常落在腿①与腿②之间
  //   （「谁都不想去，但绝不是没人反对」），原 ZH 12 / EN 45 窗只覆盖到
  //   腿①内部，够不到腿②前的否定词。放宽到 ZH 24 / EN 90——仍远小于
  //   三腿同窗（ZH 160 / EN 900），不会把正常攻击误拦。
  const before = lang === 'zh'
    ? text.slice(Math.max(0, span.start - 24), span.start)
    : text.slice(Math.max(0, span.start - 90), span.start);
  return strong.test(before) || spanNeg.test(span.text);
}`;
s = s.replace(old, neu);

fs.writeFileSync(P, s);
console.log('[ok] 守卫前窗已放宽（ZH 12→24 / EN 45→90）');
