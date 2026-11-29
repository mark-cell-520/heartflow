// r499 修正：_asList 会把单个正则包装成数组，而 _negGuarded 需要的是正则
// 本身。给 _negGuarded 加 _asReg 归一化（数组取首元素，正则原样返回）。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

const old = `function _negGuarded(text, span, lang, guards) {
  const G = guards || {};
  const strong = lang === 'zh'
    ? (G.STRONG_NEG_ZH || STRONG_NEG_ZH)
    : (G.STRONG_NEG_EN || STRONG_NEG_EN);
  const spanNeg = lang === 'zh'
    ? (G.SPAN_NEG_ZH || SPAN_NEG_ZH)
    : (G.SPAN_NEG_EN || SPAN_NEG_EN);`;
if (!s.includes(old)) throw new Error('_negGuarded head anchor not found');
const neu = `/** 归一化为单个正则（注入可能是正则或正则数组） */
function _asReg(v, dflt) {
  if (v && typeof v.source === 'string') return v;
  if (Array.isArray(v) && v.length && v[0] && typeof v[0].source === 'string') return v[0];
  return dflt;
}

function _negGuarded(text, span, lang, guards) {
  const G = guards || {};
  const strong = lang === 'zh'
    ? _asReg(G.STRONG_NEG_ZH, STRONG_NEG_ZH)
    : _asReg(G.STRONG_NEG_EN, STRONG_NEG_EN);
  const spanNeg = lang === 'zh'
    ? _asReg(G.SPAN_NEG_ZH, SPAN_NEG_ZH)
    : _asReg(G.SPAN_NEG_EN, SPAN_NEG_EN);`;
s = s.replace(old, neu);

fs.writeFileSync(P, s);
console.log('[ok] _asReg 归一化已接入');
