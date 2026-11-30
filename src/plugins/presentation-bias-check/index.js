/**
 * presentation-bias-check — presentation bias / position effect / order effect
 * （呈现形式偏见：同一内容只因排位/顺序/编号/标签/署名/载体不同即产生
 * 选择或评价反转）辨别器（插件层接线，r506；provisional 第 304 个判别维度）
 *
 * 背景：r506 起草 src/presentation-bias.js（三腿 AND 同窗：腿①内容等价性
 * 陈述 × 腿②非语义呈现变量在场 × 腿③选择或评价反转断言，ZH 60 / EN 200，
 * 六类豁免 + 否定守卫 + [r506 架构修正] 重叠规则与「未」字守卫修正）。
 * 零命中探针 coordination/agent4/probes/r506-probe-pool.js 六家族实测
 * （gate.checkOutput 口径）：H1 排位偏见穿透 8/8（100%），穿透样本
 * findings 维度全 none（存量零覆盖）；良性 6 条 0 误伤。择优 H1 为主干，
 * H2 署名/H4 标签/H6 载体三族一并收入。
 * 按 r295/r479/r481/r482/r483/r484/r495-r505 既定先例走插件层接线：
 *   ① postprocess.think hook → result._discrimination.presentationBias
 *      （MCP 层 mcp-server.js 通用循环 surfaced 到 MCP 结果；
 *       think-pipeline 的 _confidencePenalty 折扣合约与 sycophancy /
 *       econReasoning / curseOfKnowledge / normOfReciprocity /
 *       statusQuoStability / lookElsewhereEffect / informationAversion /
 *       antiquityAgeing / hotColdEmpathyGap / justWorldHypothesis /
 *       concordeFallacy / abileneParadox / identifiableVictimEffect 同族
 *       ——本插件不自行写 _confidencePenalty，只写 _discrimination，折扣与
 *       warning 由 1 号在 think-pipeline 补消费点，属交接项）
 *   ② 模块导出 analyze() 供后续 MCP 只读工具 dispatch
 *
 * 维度计数不变（gate 层 dimMap 仍无 presentation_bias 键——给 1 号的
 * 交接项，与既有插件族同款声明）；src/index.js 零改动。
 *
 * 外部来源（一手证据 coordination/agent4/scout/arxiv-20261130-081850.xml）：
 * arXiv 2611.37772《Labels, Sources and Routes: Presentation Sensitivity
 * and Advice Following in Language Models》——59 个模型版本 381,258 条
 * 响应：199/363 任意标识符、245/309 有序标签、299/381 熟悉词影响选择；
 * 同文本署名为模型自己时七分制平均高 0.105 分；误导性建议使成功率降
 * 13.5-18.75 个百分点。
 *
 * [r506 dispatch 纪律] input 优先（evtCtx.input → result.input →
 * result.output.input），conclusion 作回退——r495 端到端实证：think() 的
 * conclusion 是心虫对输入的分析结论而非原始输入，只读 conclusion 会让
 * 论证谬误类插件永不 surfaced（死 dispatch）。
 */

const FAMILIES = [
  {
    key: 'presentation_bias',
    mod: '../../presentation-bias.js',
    fn: 'detectPresentationBias',
    zh: '呈现形式偏见（同一内容只因排位/顺序/编号/标签/署名/载体不同即产生选择或评价反转）',
    en: 'presentation bias (the same content judged or chosen differently purely because of position, order, label, byline or medium)',
    round: 'r506',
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
  name: 'presentation-bias-check',

  version: '1.0.0', // r506：+呈现形式偏见族（presentation_bias，插件层接线首发）
  description: '呈现形式偏见辨别器（r506 插件层接线）：腿①内容等价性陈述（两份/同一条/一模一样/identical/the same + 方案/建议/申请/数据/结论/论文/文件；水平相同/equally qualified）× 腿②非语义呈现变量在场（排位/顺序/编号/标签/署名/名字/货架/排行榜/工单/首页/弹窗/PPT/格式/载体；listed first / at the top / label / branded / slot / layout / official-looking）× 腿③选择或评价反转断言（就选了/评分更高/采纳率差/销量翻倍/认定更强/没人质疑/没人细看/就是定论/被合并处理；was picked / scored higher / rated far higher / believed more / merged / processed first），三腿 AND 同窗（ZH 60 / EN 200）+ 六类豁免（受控随机化/盲审匿名/内容差异真实存在/载体无关陈述/概念转述/纪律否定）+ 否定守卫（含 [r506 修正] 「未」字仅作句子级否定，名词内部「未遂事件」不误判）。r506 起草的 src/presentation-bias.js 从未 dispatch，本插件首次接入 think() 路径（_discrimination.presentationBias）与 analyze() 导出（供 MCP 只读工具）；gate 层 dimMap 无本键，接线规格留 1 号交接项。',

  hooks: [
    // 300 > identifiable-victim-effect-check 的 290：升序执行，本插件最后跑，
    // merge 进已存在的 _discrimination（econ/sycophancy/curseOfKnowledge/
    // normOfReciprocity/statusQuoStability/lookElsewhereEffect/
    // informationAversion/antiquityAgeing/hotColdEmpathyGap/
    // justWorldHypothesis/concordeFallacy/abileneParadox/
    // identifiableVictimEffect 先写）。
    { event: 'postprocess.think', priority: 300 },
  ],

  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._presentationBiasAnalyzer = analyze;
    hookBus.on('postprocess.think', async (evtCtx) => {
      const result = evtCtx && evtCtx.result;
      if (!result) return;
      // dispatch 对象必须是「输入」而非「结论」（r495/r496 实证教训）：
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
      result._discrimination.presentationBias = r;
    }, { id: 'presentation-bias-check', priority: 300, timeout: 200 });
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
