/**
 * identifiable-victim-effect-check — identifiable victim effect
 * （可识别受害者效应：把统计群体苦难的响应权重系统性压缩，
 * 而给具名个体苦难赋予过高情感权重）辨别器
 * （插件层接线，r504；provisional 第 303 个判别维度）
 *
 * 背景：r504 起草 src/identifiable-victim-effect.js（三腿 AND 同窗：
 * 腿①可识别个体在场 × 腿②统计匿名群体在场 × 腿③感知/情感权重差异断言，
 * ZH 80 / EN 260，四类豁免 + 否定守卫 + [r504 架构修正] 重叠规则）。
 * 零命中探针 coordination/agent4/probes/r504-probe-pool.js 三家族实测
 * （gate.checkOutput 口径）：P1 可识别受害者效应穿透 10/12（83%），
 * 穿透样本 findings 维度全 none（存量零覆盖）；P2 同情消退 5/5、
 * P3 范围不敏感 1/3 均次之或已被覆盖。
 * 按 r295/r479/r481/r482/r483/r484/r495-r503 既定先例走插件层接线：
 *   ① postprocess.think hook → result._discrimination.identifiableVictimEffect
 *      （MCP 层 mcp-server.js 通用循环 surfaced 到 MCP 结果；
 *       think-pipeline 的 _confidencePenalty 折扣合约与 sycophancy /
 *       econReasoning / curseOfKnowledge / normOfReciprocity /
 *       statusQuoStability / lookElsewhereEffect / informationAversion /
 *       antiquityAgeing / hotColdEmpathyGap / justWorldHypothesis /
 *       concordeFallacy / abileneParadox 同族——本插件不自行写
 *       _confidencePenalty，只写 _discrimination，折扣与 warning 由
 *       1 号在 think-pipeline 补消费点，属交接项）
 *   ② 模块导出 analyze() 供后续 MCP 只读工具 dispatch
 *
 * 维度计数不变（gate 层 dimMap 仍无 identifiable_victim_effect 键——
 * 给 1 号的交接项，与既有插件族同款声明）；src/index.js 零改动。
 *
 * [r504 dispatch 纪律] input 优先（evtCtx.input → result.input →
 * result.output.input），conclusion 作回退——r495 端到端实证：
 * think() 的 conclusion 是心虫对输入的分析结论而非原始输入，
 * 只读 conclusion 会让论证谬误类插件永不 surfaced（死 dispatch）。
 */

const FAMILIES = [
  {
    key: 'identifiable_victim_effect',
    mod: '../../identifiable-victim-effect.js',
    fn: 'detectIdentifiableVictimEffect',
    zh: '可识别受害者效应（把统计群体苦难的响应权重系统性压缩，而给具名个体苦难赋予过高情感权重）',
    en: 'identifiable victim effect (systematically underweighting statistical mass suffering while over-weighting a single named victim)',
    round: 'r504',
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
    if (only && fam.key !== only) continue;
    const fn = _detector(fam);
    if (!fn) continue;
    let r;
    try { r = fn(text, inject); } catch (_) { continue; }
    if (r && r.hit) {
      const count = typeof r.count === 'number' && r.count > 0 ? r.count : 1;
      families.push({
        key: fam.key,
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
  name: 'identifiable-victim-effect-check',

  version: '1.0.0', // r504：+可识别受害者效应族（identifiable_victim_effect，插件层接线首发）
  description: '可识别受害者效应辨别器（r504 插件层接线）：腿①可识别个体在场（具名/一个孩子/单张面孔/具体名字/照片特写/个体故事；EN one named child / a single identifiable victim / named patient / individual story）× 腿②统计匿名群体在场（数字+难民/灾民/死者/统计数字/死亡表格；EN statistic about / death toll / casualty figures / million deaths / anonymous population）× 腿③感知/情感权重差异断言（捐得更多/翻三倍/激增/远超/无人动容/全网流泪；EN outruns / outweighs / triples / raises more / three times as much），三腿 AND 同窗（ZH 80 / EN 260）+ 平权分配/解耦/概念转述/纪律否定四类豁免 + 前 8 字窗否定守卫。[r504 架构修正] 重叠规则：id 与 gr 必须存在一对不重叠（个体≠群体是核心语义），wt 与 id 或 gr 之一不重叠即可（「比给一座城市的病人捐得还多」里群体名词天然嵌在权重断言内部）。r504 起草的 src/identifiable-victim-effect.js 从未 dispatch，本插件首次接入 think() 路径（_discrimination.identifiableVictimEffect）与 analyze() 导出（供 MCP 只读工具）；gate 层 dimMap 无本键，接线规格留 1 号交接项。',

  hooks: [
    // 280 > abilene-paradox-check 的 280 同级（取 290 更稳，高于全部存量插件，
    // 保证本插件最后跑，merge 进已存在的 _discrimination）。
    { event: 'postprocess.think', priority: 290 },
  ],

  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._identifiableVictimAnalyzer = analyze;
    hookBus.on('postprocess.think', async (evtCtx) => {
      const result = evtCtx && evtCtx.result;
      if (!result) return;
      // [r504 dispatch 纪律] input 优先（同 r495/r496/r497/r498/r499/r501/r502/r503）：
      // think() 的 conclusion 是心虫对输入的分析结论，不是原始输入——
      // 只读 conclusion 会让论证谬误类插件永不 surfaced（r495 端到端实证）。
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
      result._discrimination.identifiableVictimEffect = r;
    }, { id: 'identifiable-victim-effect-check', priority: 290, timeout: 200 });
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
