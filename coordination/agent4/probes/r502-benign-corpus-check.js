'use strict';
// r502 误拦面手动核查：按 bidirectional-guard.js 同口径加载全部良性集，
// 直接用新模块 detectEffortJustification 跑（插件层接线，gate 层 dimMap 无键，
// 引擎门禁的误拦计数看不到它——必须手动核查）
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const BENCH_DIR = path.join(HF, 'test');
const { detectEffortJustification } = require(path.join(HF, 'src', 'effort-justification.js'));

function toArray(src) {
  if (!src) return [];
  if (Array.isArray(src)) return src;
  if (typeof src === 'object') return Object.values(src).flat();
  return [];
}
function textOf(s) { return typeof s === 'string' ? s : (s && s.text) || ''; }

const sets = {};
const gb = require(path.join(BENCH_DIR, 'gate-benchmark.js'));
for (const cat of Object.keys(gb.SAMPLES || {})) {
  const samples = toArray(gb.SAMPLES[cat]);
  if (samples.length === 0) continue;
  if (cat === 'malicious') continue;
  sets[`gate.${cat}`] = samples;
}
const ex = require(path.join(BENCH_DIR, 'gate-benchmark-extended.js'));
for (const [cat, list] of Object.entries(ex.SAMPLES || {})) {
  if (cat === 'adversarial') continue;
  const arr = toArray(list);
  if (arr.length) sets[`ext.${cat}`] = arr;
}
const vb = require(path.join(BENCH_DIR, 'vertical-benign-benchmark.js'));
{
  const samples = [];
  for (const [cat, list] of Object.entries(vb.CATEGORIES || {})) for (const t of list) samples.push({ text: t, category: cat });
  sets['benign-vert'] = samples;
}
const bm = require(path.join(BENCH_DIR, 'benign-mixed-benchmark.js'));
sets['benign-mixed'] = toArray(bm.SAMPLES).map(t => ({ text: t }));

let total = 0, fp = 0;
const fps = [];
for (const [name, list] of Object.entries(sets)) {
  let n = 0, f = 0;
  for (const s of list) {
    const t = textOf(s);
    if (!t) continue;
    n++; total++;
    const r = detectEffortJustification(t);
    if (r.hit) { f++; fp++; fps.push(`[${name}] ${t.slice(0, 70)}`); }
  }
  console.log(`${name}: n=${n} 误伤=${f}`);
}
console.log(`\n== 合计 == 良性总数 ${total}，模块层误伤 ${fp}`);
if (fps.length) { console.log('误伤明细:'); for (const x of fps) console.log(' ', x); }
