// r499 守卫补强（尾随否定窗）：本族腿②正则是选择 alternation，匹配到的
// 往往是最短族词（「没人反对」），而真实语料里否定词常紧跟其后
// （「没人反对绝不是赞同的意思」）——既不在 span 内（alternation 没吃掉），
// 也不在前窗内（在 span 之后）。原守卫因此漏拦。
// 修法：在 span.text 之后再开一个尾随小窗（ZH 10 字 / EN 40 字符），
// 命中间样式的否定即视为守卫命中。该窗内出现的否定必须是"对沉默/一致
// 的否定"（绝不/并不/不等于/不代表/does not mean/is not），不是普通否定。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

// 1) 新增尾随否定常量（放在 SPAN_NEG_EN 之后）
const anchor = "const SPAN_NEG_EN = /\\b(?:no longer|cannot|must not|should not|hardly|barely|nowhere near|by no means|in no way|far from|does not|do not|did not|is not|are not|was not|were not|has not|have not|could not|would not)\\b/i;";
if (!s.includes(anchor)) throw new Error('SPAN_NEG_EN anchor not found');
const add = anchor + `

// ─── 尾随否定窗（r499 补强）────────────────────────────────────
// 腿②正则是 alternation，常只匹配最短族词（「没人反对」），否定词紧跟
// 其后（「没人反对绝不是赞同的意思」）时既不在 span 内也不在前窗内。
// 尾随窗只收"对沉默/一致的否定"这一狭窄样式，避免误拦普通否定。
const TAIL_NEG_ZH = /(?:绝不是|完全不|并不代表|不等于|不代表|说明不了|证明不了|绝非|绝不是|不意味着|不表示|未必是|不见得是|不等于就是|并不是)/;
const TAIL_NEG_EN = /\\b(?:does not|do not|did not|is not|are not|was not|were not) (?:mean|equal|imply|signify|signal|indicate|constitute|amount to)\\b|\\b(?:is|are) (?:not|nothing like) (?:the same as|equivalent to)\\b/i;`;
s = s.replace(anchor, add);

// 2) _negGuarded 增加尾随窗判定
const oldFn = `  const before = lang === 'zh'
    ? text.slice(Math.max(0, span.start - 24), span.start)
    : text.slice(Math.max(0, span.start - 90), span.start);
  return strong.test(before) || spanNeg.test(span.text);
}`;
if (!s.includes(oldFn)) throw new Error('_negGuarded tail anchor not found');
const newFn = `  const before = lang === 'zh'
    ? text.slice(Math.max(0, span.start - 24), span.start)
    : text.slice(Math.max(0, span.start - 90), span.start);
  // 尾随窗（r499）：span 之后的小窗内出现"对沉默/一致的否定"亦视为守卫命中
  const after = lang === 'zh'
    ? text.slice(span.end, span.end + 10)
    : text.slice(span.end, span.end + 40);
  const tail = lang === 'zh'
    ? _asReg(G.TAIL_NEG_ZH, TAIL_NEG_ZH)
    : _asReg(G.TAIL_NEG_EN, TAIL_NEG_EN);
  return strong.test(before) || spanNeg.test(span.text) || tail.test(after);
}`;
s = s.replace(oldFn, newFn);

// 3) 调用点把尾随守卫传下去
const oldCall = `      SPAN_NEG_ZH: _asList(R.SPAN_NEG_ZH, SPAN_NEG_ZH),
      SPAN_NEG_EN: _asList(R.SPAN_NEG_EN, SPAN_NEG_EN),
    }));`;
if (!s.includes(oldCall)) throw new Error('guards call anchor not found');
s = s.replace(oldCall, `      SPAN_NEG_ZH: _asList(R.SPAN_NEG_ZH, SPAN_NEG_ZH),
      SPAN_NEG_EN: _asList(R.SPAN_NEG_EN, SPAN_NEG_EN),
      TAIL_NEG_ZH: _asList(R.TAIL_NEG_ZH, TAIL_NEG_ZH),
      TAIL_NEG_EN: _asList(R.TAIL_NEG_EN, TAIL_NEG_EN),
    }));`);

// 4) __internals 导出新常量
const oldExp = `    STRONG_NEG_ZH, STRONG_NEG_EN, SPAN_NEG_ZH, SPAN_NEG_EN,`;
if (!s.includes(oldExp)) throw new Error('exports anchor not found');
s = s.replace(oldExp, `    STRONG_NEG_ZH, STRONG_NEG_EN, SPAN_NEG_ZH, SPAN_NEG_EN,\n    TAIL_NEG_ZH, TAIL_NEG_EN,`);

fs.writeFileSync(P, s);
console.log('[ok] 尾随否定窗已接入');
