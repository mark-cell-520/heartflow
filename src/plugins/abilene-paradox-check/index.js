/**
 * abilene-paradox-check — abilene 悖论／集体旅程失配辨别器（插件层接线，r499）
 *
 * 背景（实例化 ≠ dispatch 的先例，同 r479/r481-r501 系列）：
 *   r499 起草 src/abilene-paradox.js（腿①个体意愿否定 × 腿②群体误判前提 ×
 *   腿③集体结果成行，三腿 AND 同窗 ZH 90 / EN 280，三类豁免 + 否定守卫）。
 *   gate 端到端接线要改 src/index.js 的 dimMap/allDims/score/dimensions/
 *   VERIFY_DIMS/summary/exports 六处以上接入点（1 号独占写权限），故按
 *   r479 起既定先例走插件层接线：
 *     ① postprocess.think hook → result._discrimination.abileneParadox
 *        （MCP 层 mcp-server.js 通用循环 surfaced 到 MCP 结果；
 *         think-pipeline 的 _confidencePenalty 折扣合约与 sycophancy /
 *         econReasoning 同族——本插件不自行写 _confidencePenalty，只写
 *         _discrimination，折扣与 warning 由 1 号在 think-pipeline 补
 *         消费点，属交接项）
 *     ② 模块导出 analyze() 供后续 MCP 只读工具 dispatch（接线规格见
 *        coordination/reports/r499-dimension-agent4.md §五）
 *
 * 维度计数不变（gate 层 dimMap 仍无 abilene_paradox 键——给 1 号的交接项，
 * 与 econ-reasoning-check 插件头逐字同款声明）；src/index.js 零改动。
 *
 * 判据形态继承模块：三腿共现（缺一不判）+ 三类豁免（真实多数意愿陈述/
 * 反对意见被明确记录/事后诚实复盘）+ 强否定守卫。
 * 误伤控制：模块层良性语料（含该族边缘良性：真实多数意愿、明确反对被
 * 记录、事后诚实复盘）零误命中；插件层只写 _discrimination，不动
 * gate.action，双向门禁不受影响。
 *
 * dispatch 对象纪律（r495/r496/r497 教训）：input 优先，conclusion 作回退——
 * think() 的 result.output.conclusion 是心虫对输入的分析结论，不是被分析的
 * 原始文本。
 */

const FAMILIES = [
  {
    key: 'abilene_paradox',
    mod: '../../abilene-paradox.js',
    fn: 'checkAbileneParadox',
    zh: 'abilene 悖论/集体旅程失配',
    en: 'abilene paradox (group travel mismatch)',
    round: 'r499',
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
  name: 'abilene-paradox-check',

  version: '1.0.0', // r499：+abilene 悖论/集体旅程失配族（abilene_paradox，插件层接线首发）
  description: 'abilene 悖论/集体旅程失配辨别器（r499 插件层接线）：腿①个体意愿否定/不情愿在场（没人/谁都不/每个人都不+想/愿意/认同/反对/不喜欢、没人觉得该加班、谁都没先走/没开口、都想回家但没人说、私下反对、每个人都投了赞成；EN nobody wanted/no one enjoyed/everyone disliked/universally disliked/privately opposed/every member disliked/wanted to go home/nobody\'s idea/the only one against/assumed the others were fine）× 腿②群体误判前提（都以为/以为别人/没人反对/没人愿意第一个不/都不想扫兴/听你的/默契/默认一致/替别人着想/以为自己是少数、沉默不表态即视为同意、都不想当第一个拒绝的人；EN assumed the others/nobody said so/nobody objected/out of politeness/went along with/thought we were the only one/nobody wanted to be the first/each person just assumed/without anyone saying/silence taken as/universally disliked and unanimously accepted/privately opposed and publicly nodded）× 腿③集体结果成行（全体/都/一起+出席/参加/去了、于是/最后+定了/通过、一致通过/全票通过、都陪/跟着、整组留到十点、就平分了；EN they all went/everybody attended/the whole group turned up/unanimously accepted/nodded it through/so they all did/each person just assumed the rest were keen/but nobody voiced it），三腿 AND 同窗（ZH 90 / EN 280）+ 三类豁免（真实多数意愿陈述/反对意见被明确记录/事后诚实复盘）+ 强否定守卫。r499 起草的 src/abilene-paradox.js 从未 dispatch，本插件首次接入 think() 路径（_discrimination.abileneParadox）与 analyze() 导出（供 MCP 只读工具）；gate 层 dimMap 无本键，接线规格留 1 号交接项。',

  hooks: [
    // 280 > just-world-hypothesis-check 的 270：升序执行，本插件最后跑，
    // merge 进已存在的 _discrimination（econ/sycophancy/curseOfKnowledge/
    // normOfReciprocity/statusQuoStability/lookElsewhereEffect/
    // informationAversion/antiquityAgeing/hotColdEmpathyGap/justWorldHypothesis
    // 先写）。
    { event: 'postprocess.think', priority: 280 },
  ],

  init(hf, ctx) {
    const hookBus = ctx && ctx.hookBus;
    if (!hookBus) return { ok: false, reason: 'no hookBus' };
    hf._abileneParadoxAnalyzer = analyze;
    hookBus.on('postprocess.think', async (evtCtx) => {
      const result = evtCtx && evtCtx.result;
      if (!result) return;
      // dispatch 对象必须是「输入」而非「结论」（r495/r496/r497 实证教训）：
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
      result._discrimination.abileneParadox = r;
    }, { id: 'abilene-paradox-check', priority: 280, timeout: 200 });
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
