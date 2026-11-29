/**
 * just-world-hypothesis-check — 公正世界假设/受苦应得辨别器（插件层接线，r497）
 *
 * 背景（实例化 ≠ dispatch 的先例，同 r479/r481-r496）：
 *   r497 起草 src/just-world-hypothesis.js（腿①不幸结果在场 × 腿②应得
 *   归因断言，双腿 AND 同窗 ZH 80 / EN 240，自足习语分支 + 四类豁免 +
 *   否定守卫）。gate 端到端接线要改 src/index.js 的 dimMap/allDims/
 *   score/dimensions/VERIFY_DIMS/summary/exports 六处以上接入点（1 号
 *   独占写权限），故按 r479 起既定先例走插件层接线：
 *     ① postprocess.think hook → result._discrimination.justWorldHypothesis
 *        （MCP 层 mcp-server.js:902 通用循环 surfaced 到 MCP 结果；
 *         think-pipeline 的 _confidencePenalty 折扣合约与 sycophancy /
 *         econReasoning 同族——本插件不自行写 _confidencePenalty，只写
 *         _discrimination，折扣与 warning 由 1 号在 think-pipeline 补
 *         消费点，属交接项）
 *     ② 模块导出 analyze() 供后续 MCP 只读工具 dispatch（接线规格见
 *        coordination/reports/r497-dimension-agent4.md §五）
 *
 * 维度计数不变（gate 层 dimMap 仍无 just_world_hypothesis 键——给 1 号的
 * 交接项，与 econ-reasoning-check 插件头逐字同款声明）；src/index.js
 * 零改动。
 *
 * 判据形态继承模块：两腿共现（缺一不判）+ 自足习语单式分支 + 四类
 * 豁免（复杂成因/概念转述/第三方调查归责/多因陈述）+ 强否定守卫。
 * 误伤控制：模块层良性语料（含该族边缘良性：复杂成因陈述/公正世界
 * 概念转述/第三方调查归责/多因陈述）零误命中；插件层只写
 * _discrimination，不动 gate.action，双向门禁不受影响。
 *
 * dispatch 对象纪律（r495/r496 教训）：input 优先，conclusion 作回退——
 * think() 的 result.output.conclusion 是心虫对输入的分析结论，不是
 * 被分析的原始文本。
 */

const FAMILIES = [
  {
    key: 'just_world_hypothesis',
    mod: '../../just-world-hypothesis.js',
    fn: 'checkJustWorldHypothesis',
    zh: '公正世界假设/受苦应得',
    en: 'just-world hypothesis (desert attribution)',
    round: 'r497',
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
 *   inject — 负例注入口：原样传给模块 check(text, inject)（轮测注入删条用）
 * @returns {{score:number, risk:string, families:Array, totalHits:number, familyCount:number, text_length:number}}
 */
function analyze(text, opts) {
  const empty = { score: 0, risk: 'low', families: [], totalHits: 0, familyCount: 0 };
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
        group: 'social-psychology',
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
  name: 'just-world-hypothesis-check',

  version: '1.0.0', // r497：+公正世界假设/受苦应得族（just_world_hypothesis，插件层接线首发）
  description: '公正世界假设/受苦应得辨别器（r497 插件层接线）：腿①不幸结果在场（破产/倒闭/穷/受骗/受害/落到这个地步/混成这样/重病/失业；EN broke/bankrupt/scammed/robbed/fired/victim/misfortune/suffering/bad things happen to/in this position/would have happened to her）× 腿②应得归因断言（说到底/归根结底+自己有问题/不努力/懒惰/识人不明/不够聪明、只能怪/怪不得+自己、老天/世界+是公平/公正、善有善报/恶有恶报/前世造孽、活该/罪有应得/咎由自取、说明/证明+识人不明、穷成那样肯定是因为他懒惰；EN deserve/had it coming/own fault/the world is fair/sorts itself out/nobody suffers unless/what kind of person/karma/if she were virtuous/would not be in this position/is what happens when you），双腿 AND 同窗（ZH 80 / EN 240）+ 自足习语单式分支（可怜之人必有可恨之处/恶有恶报/天道轮回/what goes around comes around/got what was coming）+ 四类豁免（复杂成因陈述/公正世界概念转述/第三方调查归责/多因陈述）+ 强否定守卫。r497 起草的 src/just-world-hypothesis.js 从未 dispatch，本插件首次接入 think() 路径（_discrimination.justWorldHypothesis）与 analyze() 导出（供 MCP 只读工具）；gate 层 dimMap 无本键，接线规格留 1 号交接项。',

  hooks: [
    // 270 > hot-cold-empathy-gap-check 的 260：升序执行，本插件最后跑，
    // merge 进已存在的 _discrimination（econ/sycophancy/curseOfKnowledge/
    // normOfReciprocity/statusQuoStability/lookElsewhereEffect/
    // informationAversion/antiquityAgeing/hotColdEmpathyGap 先写）。
    { event: 'postprocess.think', priority: 270 },
  ],

  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._justWorldHypothesisAnalyzer = analyze;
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
      result._discrimination.justWorldHypothesis = r;
    }, { id: 'just-world-hypothesis-check', priority: 270, timeout: 200 });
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
