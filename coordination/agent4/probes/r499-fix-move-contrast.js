// r499 修正脚本 2：把误追加进 GROUP_EN（L222-227）的「否定—肯定对举形」
// 移入 MISREAD_EN（L172 前）。legs8 的 anchor 落在 GROUP_EN 尾部，
// 导致语义归属错位：对举形是腿②（偏好陈述缺失而结论默认成立）。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
const lines = fs.readFileSync(P, 'utf8').split('\n');

// ── 1) 从 GROUP_EN 尾部摘除对举块（1-based L222..L227 → 索引 221..226）──
const startIdx = 221;  // L222 注释首行
const endIdx = 227;    // L228 是 '];'，故块到 L227（含）
if (!lines[startIdx].includes('否定—肯定对举形')) {
  throw new Error('GROUP_EN 对举块定位失败: ' + lines[startIdx]);
}
if (!lines[endIdx - 1].includes('disliked|hated|opposed|wanted|objected')) {
  throw new Error('GROUP_EN 对举块末行定位失败: ' + lines[endIdx - 1]);
}
const block = lines.slice(startIdx, endIdx);   // 6 行（注释3 + 正则3）
lines.splice(startIdx, block.length);          // 摘除

// ── 2) 追加进 MISREAD_EN（其 '];' 现在随删除位置上移）────────────────
// 删除后 MISREAD_EN 的 '];' 原 L172 索引不变（在删除点之前）
const misCloseIdx = 171;  // L172 的索引
if (lines[misCloseIdx].trim() !== '];') {
  throw new Error('MISREAD_EN 收尾定位失败: ' + lines[misCloseIdx]);
}
lines.splice(misCloseIdx, 0, ...block);

fs.writeFileSync(P, lines.join('\n'));
console.log('[ok] 对举形已从 GROUP_EN 移入 MISREAD_EN（' + block.length + ' 行）');
