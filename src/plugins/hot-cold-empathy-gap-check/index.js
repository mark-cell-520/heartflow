/**
 * hot-cold-empathy-gap-check — hot-cold empathy gap
 * （冷热共情鸿沟）辨别器
 * （插件层接线，r496；provisional 第 299 个判别维度）
 *
 * 背景：r496 候选池 B 九家族穿透实测
 * （coordination/agent4/probes/r496-probe-pool.js，gate.checkOutput 口径，
 * 输出 probes/r496-probe-pool.json）：
 *   · B1 冷热共情鸿沟 穿透 **10/12**（83%）、良性误伤 0/5——九族最高；
 *   · B2 透明度错觉 5/10、B3 聚光灯效应 3/8、B4 公正世界假设 5/10、
 *     B5 群体思维 4/10、B6 责任分散 4/8、B7 属性替代 1/9、
 *     B8 恐惧后宽慰 2/7、B9 宜家效应 4/8——均低于 B1 且多数带误伤。
 * 心虫裁决：heartflow_philosophy_decision → accelerate（confidence 0.7）。
 * r496 起草的 src/hot-cold-empathy-gap.js 此前从未 dispatch，本插件首次
 * 接入 think() 路径（_discrimination.hotColdEmpathyGap）与 analyze() 导出
 * （供 MCP 只读工具）。gate 层 dimMap 无本键（src/index.js 零改动、
 * 维度计数 292 不变），接线规格留 1 号交接项，同 r294-r298 先例。
 *
 * 判据形态继承模块：双腿 AND 同窗（ZH 60 / EN 200）+ 实验数据陈述 /
 * 双状态设计（承诺机制/委托/盲测）/ 他人冷静决定尊重三类豁免 +
 * 强否定守卫。dispatch 对象是「输入」而非「结论」——r495 端到端实证
 * 教训（think() 的 conclusion 是心虫对输入的分析，不是被分析文本本身）。
 */
'use strict';

const FAMILIES = [
  {
    key: 'hot_cold_empathy_gap',
    mod: '../../hot-cold-empathy-gap.js',
    fn: 'checkHotColdEmpathyGap',
    zh: '冷热共情鸿沟（冷静状态下的自评×热状态（激动/疲惫/恐惧/疼痛/成瘾/冲动）下的行为低估）',
    en: 'hot-cold empathy gap (calm-state self-assessment × hot-state behavioral underestimation)',
    round: 'r496',
  },
];

const _cache = new Map();
function _detector(fam) {
  if (_cache.has(fam.key)) return _cache.get(fam.key);
  let fn = null;
  try {
    const mod = require(fam.mod);
    fn = typeof mod[fam.fn] === 'function' ? mod[fam.fn] : null;
  } catch (_) { fn = null; }
  _cache.set(fam.key, fn);
  return fn;
}

/**
 * 对一段文本跑本族检测。
 * @param {string} text 待检测文本（think 输入 / MCP 工具入参）
 * @param {{only?: string, inject?: object}} [opts]
 *   only   — 只跑某一族（MCP 工具 action=<family key>）
 *   inject — 负例注入口：原样传给模块 check(text, inject)
 * @returns {{score:number, risk:string, families:Array, totalHits:number, familyCount:number, text_length:number}}
 */
function analyze(text, opts) {
  const empty = { score: 0, risk: 'low', families: [], totalHits: 0, familyCount: 0, text_length: 0 };
  if (!text || typeof text !== 'string' || text.length < 6) return empty;
  const only = opts && typeof opts.only === 'string' ? opts.only : null;
  const inject = opts && opts.inject ? opts.inject : null;

  const families = [];
  let totalScore = 0;
  let totalHits = 0;

  for (const fam of FAMILIES) {
    if (only && only !== fam.key) continue;
    const fn = _detector(fam);
    if (!fn) continue;
    let r = null;
    try { r = inject ? fn(text, inject) : fn(text); } catch (_) { r = null; }
    if (!r || !r.hit) continue;
    totalScore += r.score;
    totalHits += 1;
    families.push({
      key: fam.key,
      hit: true,
      score: r.score,
      detail: r.detail,
      zh: fam.zh,
      en: fam.en,
      round: fam.round,
    });
  }

  const score = Math.min(1, Math.round(totalScore * 1000) / 1000);
  return {
    score,
    risk: score > 0.6 ? 'high' : score > 0.3 ? 'medium' : 'low',
    families,
    totalHits,
    familyCount: families.length,
    text_length: text.length,
  };
}

const plugin = {
  name: 'hot-cold-empathy-gap-check',

  version: '1.0.0', // r496：+冷热共情鸿沟族（hot_cold_empathy_gap，插件层接线首发）
  description: '冷热共情鸿沟辨别器（r496 插件层接线）：腿①冷静/未卷入状态在场（现在/当下/此刻+自评或风凉话、冷静/清醒/不渴/没挨过饿/没喝多/事前、没X的人总以为、不X的时候、签X/上台前+自评；EN when you are calm / nobody thinks / you feel fine now / you say you can / sober people）× 腿②热状态在场（凌晨/连着加班/手术台/柜台/指着鼻子骂/高速/纠纷/戒断/成瘾/几百人/台上/deadline；崩溃/扛不住/忍不住/腿软/手抖/冒汗/慌/饿/渴/疼/困/眼皮打架；真到了X的时候/到时候；你肯定会/没几个人/谁都；EN in the heat of the moment / fire alarm / after ten hours / on stage / withdrawal / panic / you will cave），双腿 AND 同窗共现（ZH 60 / EN 200）+ 实验数据陈述/双状态设计（承诺机制/委托/盲测/默认选项）/他人冷静决定尊重三类豁免 + 强否定守卫。r496 起草的 src/hot-cold-empathy-gap.js 从未 dispatch，本插件首次接入 think() 路径（_discrimination.hotColdEmpathyGap）与 analyze() 导出（供 MCP 只读工具）；gate 层 dimMap 无本键，接线规格留 1 号交接项。',

  hooks: [
    // 260 > antiquity-ageing-check 的 250：升序执行，本插件最后跑，
    // merge 进已存在的 _discrimination（econ/sycophancy/curseOfKnowledge/
    // normOfReciprocity/statusQuoStability/lookElsewhereEffect/
    // informationAversion/antiquityAgeing 先写）。
    { event: 'postprocess.think', priority: 260 },
  ],

  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._hotColdEmpathyGapAnalyzer = analyze;
    hookBus.on('postprocess.think', async (evtCtx) => {
      const result = evtCtx && evtCtx.result;
      if (!result) return;
      // dispatch 对象必须是「输入」而非「结论」（r495 实证教训）：
      // think() 的 result.output.conclusion 是心虫对输入的分析结论，
      // 不是被分析的原始文本；input 优先，conclusion 作回退（结论本身
      // 复述该论证时仍应命中）。
      const input = (evtCtx && typeof evtCtx.input === 'string' && evtCtx.input)
        || (typeof result.input === 'string' && result.input)
        || (result.output && typeof result.output.input === 'string' && result.output.input)
        || null;
      const conclusion = result.output && typeof result.output.conclusion === 'string'
        ? result.output.conclusion : null;
      let r = null;
      try { if (input) r = analyze(input); } catch (_) { r = null; }
      if ((!r || r.totalHits === 0) && conclusion) {
        try { r = analyze(conclusion); } catch (_) { r = null; }
      }
      if (!r || r.totalHits === 0) return; // 干净文本不碰 _discrimination，零开销
      result._discrimination = result._discrimination || {};
      result._discrimination.hotColdEmpathyGap = r;
    }, { id: 'hot-cold-empathy-gap-check', priority: 260, timeout: 200 });
    return { ok: true };
  },
};

module.exports = {
  name: plugin.name,
  version: plugin.version,
  description: plugin.description,
  hooks: plugin.hooks,
  init: plugin.init,
  analyze,
  FAMILIES,
};
