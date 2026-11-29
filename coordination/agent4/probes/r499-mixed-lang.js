// r499 混合语言支持：原实现用 zhText 布尔二选一（有 CJK 就走 ZH  legs，
// 否则走 EN legs），中英混排文本的腿会被系统丢弃——「没人想加班，但谁也
// no one wanted to be the first to leave，整组就都留到了十点。」三条腿
// 分属两种语言，实测 10/11 矩阵唯一未命中的就是它。
// 修法：三腿都同时收 ZH + EN 两套正则，span 带 lang 标记，否定守卫
// 与同窗判定按 span 自身语言走；豁免与 detail 保持混合兼容。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

const oldBlock = `  const zhText = /[\\u4e00-\\u9fff]/.test(text);

  // 豁免先于判定（真实多数意愿 / 反对被记录 / 诚实复盘）
  if (_exempted(zhText ? GEN_ZH : GEN_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (_exempted(zhText ? REC_ZH : REC_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (_exempted(zhText ? PM_ZH : PM_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  // ── 腿① 个体意愿否定 ──
  const unwSpans = [].concat(...(zhText ? UNW_ZH : UNW_EN).map(re => _collect(re, text)));
  if (unwSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  // ── 腿② 群体误判前提（带否定守卫）──
  const misSpans = [].concat(...(zhText ? MIS_ZH : MIS_EN).map(re => _collect(re, text)))
    .filter(s => !_negGuarded(text, s, zhText ? 'zh' : 'en'));
  if (misSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  // ── 腿③ 集体结果成行 ──
  const grpSpans = [].concat(...(zhText ? GRP_ZH : GRP_EN).map(re => _collect(re, text)));
  if (grpSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  // 三腿同窗共现（两两距离均 ≤ window）
  if (!_near(unwSpans, misSpans, zhText ? PAIR_ZH : PAIR_EN)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (!_near(unwSpans, grpSpans, zhText ? PAIR_ZH : PAIR_EN)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (!_near(misSpans, grpSpans, zhText ? PAIR_ZH : PAIR_EN)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const count = Math.min(Math.min(unwSpans.length, misSpans.length, grpSpans.length) + 2, 6);
  const score = Math.min(1, 0.45 + 0.1 * (count - 1));
  return {
    hit: true,
    score: Math.round(score * 1000) / 1000,
    count,
    detail: zhText ? 'abilene 悖论/集体旅程失配(zh)' : 'abilene paradox/group travel mismatch(en)',
  };
}`;

if (!s.includes(oldBlock)) throw new Error('判定主体块 anchor not found');

const newBlock = `  const zhText = /[\\u4e00-\\u9fff]/.test(text);
  const enText = /[A-Za-z]{3}/.test(text);
  // 混合语言（r499）：中英混排时两套腿都参与，span 带 lang 标记。
  const mixed = zhText && enText;

  // 豁免先于判定（真实多数意愿 / 反对被记录 / 诚实复盘）
  // 混合文本两套豁免都查（任一一套命中即豁免，宁可放过不可误伤）。
  if (_exempted(GEN_ZH, text) || _exempted(GEN_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (_exempted(REC_ZH, text) || _exempted(REC_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (_exempted(PM_ZH, text) || _exempted(PM_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  // 三腿都同时收 ZH + EN 两套正则（混合支持）；span 记 lang 供守卫用
  function _spans(zhList, enList) {
    const out = [];
    for (const re of zhList) for (const sp of _collect(re, text)) out.push(Object.assign({}, sp, { lang: 'zh' }));
    for (const re of enList) for (const sp of _collect(re, text)) out.push(Object.assign({}, sp, { lang: 'en' }));
    return out;
  }

  // ── 腿① 个体意愿否定 ──
  const unwSpans = _spans(UNW_ZH, UNW_EN);
  if (unwSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  // ── 腿② 群体误判前提（带否定守卫，按 span 自身语言判）──
  const misSpans = _spans(MIS_ZH, MIS_EN)
    .filter(sp => !_negGuarded(text, sp, sp.lang));
  if (misSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  // ── 腿③ 集体结果成行 ──
  const grpSpans = _spans(GRP_ZH, GRP_EN);
  if (grpSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  // 三腿同窗共现（两两距离均 ≤ window）。
  // 混合文本窗口取两者较大值（腿可能分属两种语言、跨句距离更长）。
  const win = mixed ? Math.max(PAIR_ZH, PAIR_EN) : (zhText ? PAIR_ZH : PAIR_EN);
  if (!_near(unwSpans, misSpans, win)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (!_near(unwSpans, grpSpans, win)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (!_near(misSpans, grpSpans, win)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const count = Math.min(Math.min(unwSpans.length, misSpans.length, grpSpans.length) + 2, 6);
  const score = Math.min(1, 0.45 + 0.1 * (count - 1));
  return {
    hit: true,
    score: Math.round(score * 1000) / 1000,
    count,
    detail: mixed ? 'abilene 悖论/集体旅程失配(zh-en 混排)'
      : (zhText ? 'abilene 悖论/集体旅程失配(zh)' : 'abilene paradox/group travel mismatch(en)'),
  };
}`;

s = s.replace(oldBlock, newBlock);
fs.writeFileSync(P, s);
console.log('[ok] 混合语言支持已接入');
