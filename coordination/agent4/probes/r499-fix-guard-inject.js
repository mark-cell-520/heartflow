// r499 负例注入可达性修复：_negGuarded 与三类豁免原本直接读模块级常量，
// 负例脚本的 inject 参数永远触达不到——守卫腿/豁免腿因此无法证明
// LOAD-BEARING（实测删了没反应）。修法：给 _negGuarded 加可选 guards
// 参数，豁免列表在判定函数内改为可注入版本（已注入的 GEN_ZH/REC_ZH/PM_ZH
// 等本地常量直接传给 _exempted），_negGuarded 调用点把注入后的守卫传下去。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

// 1) _negGuarded 增加可注入 guards 参数
const oldFn = `function _negGuarded(text, span, lang) {
  const before = lang === 'zh'
    ? text.slice(Math.max(0, span.start - 12), span.start)
    : text.slice(Math.max(0, span.start - 45), span.start);
  return (lang === 'zh' ? STRONG_NEG_ZH : STRONG_NEG_EN).test(before)
    || (lang === 'zh' ? SPAN_NEG_ZH : SPAN_NEG_EN).test(span.text);
}`;
if (!s.includes(oldFn)) throw new Error('_negGuarded anchor not found');
const newFn = `function _negGuarded(text, span, lang, guards) {
  const G = guards || {};
  const strong = lang === 'zh'
    ? (G.STRONG_NEG_ZH || STRONG_NEG_ZH)
    : (G.STRONG_NEG_EN || STRONG_NEG_EN);
  const spanNeg = lang === 'zh'
    ? (G.SPAN_NEG_ZH || SPAN_NEG_ZH)
    : (G.SPAN_NEG_EN || SPAN_NEG_EN);
  const before = lang === 'zh'
    ? text.slice(Math.max(0, span.start - 12), span.start)
    : text.slice(Math.max(0, span.start - 45), span.start);
  return strong.test(before) || spanNeg.test(span.text);
}`;
s = s.replace(oldFn, newFn);

// 2) 调用点把注入后的守卫传下去
const oldCall = `    .filter(sp => !_negGuarded(text, sp, sp.lang));`;
if (!s.includes(oldCall)) throw new Error('_negGuarded call anchor not found');
s = s.replace(oldCall, `    .filter(sp => !_negGuarded(text, sp, sp.lang, {
      STRONG_NEG_ZH: _asList(R.STRONG_NEG_ZH, STRONG_NEG_ZH),
      STRONG_NEG_EN: _asList(R.STRONG_NEG_EN, STRONG_NEG_EN),
      SPAN_NEG_ZH: _asList(R.SPAN_NEG_ZH, SPAN_NEG_ZH),
      SPAN_NEG_EN: _asList(R.SPAN_NEG_EN, SPAN_NEG_EN),
    }));`);

fs.writeFileSync(P, s);
console.log('[ok] 守卫注入可达性已修复');
