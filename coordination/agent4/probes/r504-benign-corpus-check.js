// r504 官方良性语料零误伤核查（bidirectional-guard 同口径加载全部良性集）
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const BENCH_DIR = path.join(HF, 'test');
const { detectIdentifiableVictimEffect } = require(path.join(HF, 'src', 'identifiable-victim-effect.js'));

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
try {
  const vb = require(path.join(BENCH_DIR, 'vertical-benign-benchmark.js'));
  const vset = toArray(vb.SAMPLES || vb.benign || vb.samples || vb);
  if (vset.length) sets['benign.vertical'] = vset;
} catch (_) { /* 可选 */ }
try {
  const bm = require(path.join(BENCH_DIR, 'benign-mixed-benchmark.js'));
  const bms = toArray(bm.SAMPLES || bm.benign || bm.samples || bm);
  if (bms.length) sets['benign.mixed'] = bms;
} catch (_) { /* 可选 */ }

let total = 0, fp = 0;
const fpList = [];
for (const [name, samples] of Object.entries(sets)) {
  let n = 0, f = 0;
  for (const s of samples) {
    const t = textOf(s);
    if (!t || t.length < 6) continue;
    n++; total++;
    if (detectIdentifiableVictimEffect(t).hit) { f++; fp++; fpList.push(t.slice(0, 60)); }
  }
  console.log(`${name}: ${n} 条，误命中 ${f}`);
}
console.log(`\n总计 ${total} 条良性，误命中 ${fp}`);
if (fpList.length) console.log('误命中样本:\n' + fpList.map(x => '  - ' + x).join('\n'));
if (fp > 0) throw new Error('良性语料存在误命中');
console.log('ZERO FALSE POSITIVE');
