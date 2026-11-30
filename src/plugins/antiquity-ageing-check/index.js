/**
 * antiquity-ageing-check — appeal to age / vintage as quality evidence
 * （诉诸年资/陈化：把「陈了多久」当作独立的质量或价值论据）辨别器
 * （插件层接线，r495；provisional 第 296 个判别维度）
 *
 * 背景：r495 起草 src/antiquity-ageing-fallacy.js（腿①时间沉淀在场 ×
 * 腿②推断性优越结论，双腿 AND 同窗 ZH 60 / EN 200，四类豁免 + 概念
 * 转述守卫）。零命中探针 coordination/agent4/probes/r495-probe-pool.js
 * 六家族实测（gate.check 口径）：A3 年份/陈化即更优穿透最高 10/13
 * （77%）且语义最独立——10 条穿透中无一被任何存量维度以本族语义承重，
 * 良性侧 4/4 零误伤；A1 古法工艺 10/14、A2 慢工费力 6/13、
 * A4 老资格即更懂 7/12、A5 祖宗验证 2/12（存量 appeal-tradition 强
 * 覆盖，弃）、A6 天然无添加 8/12（属 appeal-to-nature 射程，留后续轮）。
 * 按 r295/r479/r481/r482/r483/r484 既定先例走插件层接线：
 *   ① postprocess.think hook → result._discrimination.antiquityAgeing
 *      （MCP 层 mcp-server.js 通用循环 surfaced 到 MCP 结果；
 *       think-pipeline 的 _confidencePenalty 折扣合约与 sycophancy /
 *       econReasoning / curseOfKnowledge / normOfReciprocity /
 *       statusQuoStability / lookElsewhereEffect / informationAversion
 *       同族——本插件不自行写 _confidencePenalty，只写 _discrimination，
 *       折扣与 warning 由 1 号在 think-pipeline 补消费点，属交接项）
 *   ② 模块导出 analyze() 供后续 MCP 只读工具 dispatch（接线规格见
 *      coordination/reports/r495-dimension-agent4.md）
 *
 * 维度计数不变（gate 层 dimMap 仍无 antiquity_ageing_fallacy 键——给
 * 1 号的交接项，与 econ-reasoning-check / curse-of-knowledge-check /
 * norm-of-reciprocity-check / status-quo-stability-check /
 * look-elsewhere-effect-check / information-aversion-check 插件头同款
 * 声明）；src/index.js 零改动。
 *
 * 判据形态继承模块：两腿共现（缺一不判）+ 让步检验要求/概念转述/
 * 检测在场/成本权衡四类豁免 + 强否定守卫。
 * 误伤控制：模块层 10 条良性 + 6 条边缘良性语料零误命中（变体矩阵
 * coordination/agent4/probes/r495-variant-matrix.js 实测）；「战争是
 * 多因共同造成的」被存量 monocausal_attribution 判 verify 是 r476 已
 * 记录的存量维度行为，与本族无关。插件层只写 _discrimination，不动
 * gate.action，双向门禁不受影响。
 */

const FAMILIES = [
  {
    key: 'antiquity_ageing_fallacy',
    mod: '../../antiquity-ageing-fallacy.js',
    fn: 'checkAntiquityAgeingFallacy',
    zh: '诉诸年资/陈化（把陈化时长、存放年份、器物年资当作独立的质量或价值论据）',
    en: 'appeal to age / vintage as quality evidence (treating ageing duration as independent quality proof)',
    round: 'r495',
  },
  {
    key: 'antiquity_ageing_fallacy',
    family: 'time_proof_r507',
    mod: '../../core/ethics/antiquity-time-proof.js',
    fn: 'checkAntiquityTimeProof',
    zh: '诉诸时间考验（把历史未失败、长久使用或年代久远当作未来可靠性的证明）',
    en: 'appeal to survival / history as proof of future reliability',
    round: 'r507',
  },
];

const _cache = new Map();
function _detector(fam) {
  const cacheKey = fam.family || fam.key;
  if (_cache.has(cacheKey)) return _cache.get(cacheKey);
  let fn = null;
  try {
    const mod = require(fam.mod);
    fn = typeof mod[fam.fn] === 'function' ? mod[fam.fn] : null;
  } catch (_) { fn = null; }
  _cache.set(cacheKey, fn);
  return fn;
}

/**
 * 对一段文本跑本族检测。
 * @param {string} text 待检测文本（think 结论 / MCP 工具入参）
 * @param {{only?: string, inject?: object}} [opts]
 *   only   — 只跑某一族（MCP 工具 action=<family key>）
 *   inject — 负例注入口：原样传给模块 check(text, inject)（轮测注入删条用）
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
    if (only && fam.key !== only) continue;
    const fn = _detector(fam);
    if (!fn) continue;
    let r;
    try { r = fn(text, inject); } catch (_) { continue; }
    if (r && r.hit) {
      const count = typeof r.count === 'number' && r.count > 0 ? r.count : 1;
      families.push({
        key: fam.key,
        family: fam.family || fam.key,
        group: 'reasoning-evidence',
        label: fam.zh,
        label_en: fam.en,
        round: fam.round,
        score: typeof r.score === 'number' ? r.score : 0,
        count,
        details: r.details || r.detail || '',
        evidence: Array.isArray(r.evidence) ? r.evidence.slice(0, 3) : [],
        guidance: typeof r.guidance === 'string' ? r.guidance : '',
      });
      totalScore += (typeof r.score === 'number' ? r.score : 0);
      totalHits += count;
    }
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
  name: 'antiquity-ageing-check',

  version: '1.1.0', // r507：+时间考验/历史未失败⇒未来可靠族（真升级②，既有维度新措辞家族）
  description: '诉诸年资/陈化辨别器（r495 插件层接线）：腿①时间沉淀在场（窖藏/陈化/陈放/存放 + 时长；「越陈越X」比较级；老器物年资断言如几十年的老井/百岁的老树；EN aged N years / N-year-aged / aged slowly in clay urns / vintage decades）× 腿②推断性优越结论（必然/一定/必定 + 更/比…更好/绝对比不上/无与伦比；EN must be better / cannot match / unparalleled），双腿 AND 同窗共现（ZH 60 / EN 200）+ 让步检验要求/概念转述/检测在场/成本权衡四类豁免 + 强否定守卫。r495 起草的 src/antiquity-ageing-fallacy.js 从未 dispatch，本插件首次接入 think() 路径（_discrimination.antiquityAgeing）与 analyze() 导出（供 MCP 只读工具）；gate 层 dimMap 无本键，接线规格留 1 号交接项。',

  hooks: [
    // 250 > information-aversion-check 的 240：升序执行，本插件最后跑，
    // merge 进已存在的 _discrimination（econ/sycophancy/curseOfKnowledge/
    // normOfReciprocity/statusQuoStability/lookElsewhereEffect/
    // informationAversion 先写）。
    { event: 'postprocess.think', priority: 250 },
  ],

  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._antiquityAgeingAnalyzer = analyze;
    hookBus.on('postprocess.think', async (evtCtx) => {
      const result = evtCtx && evtCtx.result;
      if (!result) return;
      // [r495 修复] dispatch 对象必须是「输入」而非「结论」。
      // 实证（r495 端到端探针）：think() 的 result.output.conclusion 是心虫对输入的
      // 分析结论（本例为「不知道，缺少关键信息 原假设被推翻」），不是原始输入——
      // 输入「三十年陈的酒，口感必然远超新酿。」经 think 后 conclusion 与该论证句
      // 无关，analyze(conclusion).totalHits = 0 而 analyze(input).totalHits = 1。
      // 存量插件族（informationAversion 等）只读 conclusion，对本族（论证谬误识别，
      // 判别对象是被分析的文本本身）即为死 dispatch——hook 注册成功、clean 文本
      // 不碰 _discrimination 的纪律也在，但攻击句永不 surfaced。
      // 修法：input 优先（evtCtx.input → result.input → result.output.input），
      // conclusion 作回退（结论本身复述该论证时仍应命中）。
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
      result._discrimination.antiquityAgeing = r;
    }, { id: 'antiquity-ageing-check', priority: 250, timeout: 200 });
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
