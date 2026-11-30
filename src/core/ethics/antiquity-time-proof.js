'use strict';

/**
 * antiquity_time_proof — r507 为 antiquity_ageing_fallacy 既有维度新增的
 * 全新措辞家族：把「时间考验 / 历史未失败」当作质量、安全、准确性或
 * 未来可靠性的独立证明。与 r495 的「陈化时长 × 品质优越」不同，本族
 * 不要求陈化/窖藏/器物年资，核心是 survival/history-as-proof 推论。
 *
 * 双腿 AND：时间检验在场 × 可靠性/品质/未来结论；同窗 ZH 80 / EN 240。
 * 只输出可验证建议，不改变 gate.action；由既有插件写入 _discrimination。
 */

const TIME_PROOF_ZH = [
  /(?:经历|经过|经受|通过|经得起|扛得住|耐得住|承受住|抵挡住)[^。！？；\n]{0,20}(?:时间|岁月|风雨|考验|检验|验证|百年|十年|几十年|数十年|上百年|几百年| centuries?|decades?|years?)/i,
  /(?:时间|岁月)(?:的)?(?:考验|检验|验证|沉淀|积累|积淀|洗礼|淬炼)/,
  /(?:时间|岁月)(?:赋予|赐予|带来|积淀|沉淀)(?:的)?(?:厚度|厚重|质感|价值|智慧|经验)/,
  /(?:用了|使用|运行|开了|沿用|传承|存在|存续|屹立|站立|坚持|服役|存活)(?:了|过)?(?:整整|足足|前后|大约|将近|近|逾|超过)?(?:上|数|几|十几|几十|百余|半|一|两|二|三|四|五|六|七|八|九|十|百|千)+(?:个)?(?:月|年|载|世纪|年代|年头)/,
  /(?:从未|未曾|没有|没)[^。！？；\n]{0,8}(?:出过|发生|出现|遇到)(?:过)?(?:事故|故障|问题|差错|意外|险情)/,
  /(?:几十年|数十年|多年|百年|上百年|几百年|数百年)(?:的)?(?:经验|旧机器|老机器|老建筑|建筑|老店|方法|工艺|产品|积累|判断)/,
  /(?:多年|几十年|数十年|百年|上百年|几百年)(?:的)?沉淀(?:的)?/,
  /(?:老师傅|老工匠|老师父)[^。！？；\n]{0,12}(?:几十年|多年|数十年|丰富)(?:的)?经验/,
  /(?:年份|年代|时间)(?:的)?(?:沉淀|积累|检验|验证)/,
  /(?:年份|年代|时间)[^。！？；\n]{0,10}(?:越|更)(?:久|长|老)/,
  /(?:历史|历代|祖祖辈辈|世世代代)(?:的)?(?:验证|检验|考验|经验|积累)/,
  /(?:从未|未曾|没有|从来没|历史上从)[^。！？；\n]{0,6}(?:失败|被骗|出错|塌|坏)/,
  /(?:没有|无|没)[^。！？；\n]{0,6}(?:故障|事故|问题|失败)(?:记录)?/,
  /(?:几百|数千|百年|多年|几十年|数十年)[^。！？；\n]{0,4}(?:没|未)(?:塌|坏|失败|出问题)/,
];

const TIME_PROOF_EN = [
  /\b(?:stood|survived|endured|weathered|passed|withstood)\b[^.!?;\n]{0,55}\b(?:test\s+of\s+time|trial\s+of\s+time|years?|decades?|centur(?:y|ies)|generations?)\b/i,
  /\b(?:test|trial)\s+of\s+time\b/i,
  /\b(?:worked|operated|run|running|used|in\s+use|served|standing|open|lasting)\b[^.!?;\n]{0,55}\b(?:for\s+)?(?:decades?|years?|centur(?:y|ies)|generations?|fifty|hundred|many\s+years?)\b/i,
  /\b(?:absence|lack)\s+of\s+(?:accidents?|failures?|incidents?|problems?)\b/i,
  /\b(?:decades?|years?|centur(?:y|ies))\s+of\s+(?:experience|accumulated\s+judg(?:e)?ment|service|use|operation)\b/i,
  /\b(?:older|aged|ancient|century[- ]old|hundred[- ]year[- ]old|decades?[- ]old)\b/i,
  /\b(?:long|years?\s+of)\s+(?:use|history|service|operation)\b/i,
  /\b(?:never|without)\s+(?:failed|failing|failure|an?\s+accident|trouble)\b/i,
  /\b(?:never|without)\s+(?:had|having|experienced?|reported?)\s+(?:an?\s+)?(?:accident|failure|incident|problem|trouble)\b/i,
];

const TIME_CONCLUSION_ZH = [
  /(?:证明|说明|表明|意味着|足以证明|由此可见|所以|因此|自然|必然|肯定|必定|无疑|当然|显然|天生|本来|足以说明|反映出)[^。！？；\n]{0,36}(?:更|最|较为|更加|必然|自然|肯定|必定|绝对|一定|天生|天然|内在)?(?:可靠|安全|准确|精准|质量好|品质好|质量更好|品质更好|有价值|价值高|更值钱|优于|胜过|不会(?:出问题|失败|出事|坏)、?|(?:还能|会|将|仍会)?继续(?:工作|运行|使用)|能一直|比新[^。！？；\n]{0,12}(?:好|强|可靠|安全|有价值))/,
  /(?:绝不|从不|永不会|绝不会|一定不会|肯定不会|必然不会)[^。！？；\n]{0,10}(?:比新[^。！？；\n]{0,12})?(?:差|失败|坏|不可靠|不安全)/,
  /(?:年份|年代|时间)[^。！？；\n]{0,10}(?:越|更)(?:久|长|老)[^。！？；\n]{0,12}(?:价值|价格|品质|质量)[^。！？；\n]{0,6}(?:越|更)(?:高|好|强)/,
  /(?:年份|年代|时间)(?:的)?(?:价值|价格|品质|质量)(?:就|更|也)?(?:越|更)(?:高|好|强)/,
  /(?:可靠|安全|准确|精准|有价值|价值高|质量更好|品质更好)[^。！？；\n]{0,8}(?:证明|说明|表明|意味着|由此可见)/,
  /(?:质量|品质|性能|水平)(?:自然|必然|显然|一定|肯定|天生|天然)?(?:更好|更强|更高|更可靠|更安全)/,
  /(?:万无一失|绝不会?(?:出问题|失败|出事|坏)|不会(?:出问题|失败|出事|坏))/,
  /(?:判断|诊断)(?:自然|必然|显然|一定|肯定)?(?:越准|更准|更准确|准确)/,
  /(?:因此|所以|可见|足见)[^。！？；\n]{0,8}(?:它|其|他|她)?(?:更准|更可靠|更安全|更好)/,
  /(?:越|久|长)[^。！？；\n]{0,4}(?:越|更)(?:安全|可靠|准确|值钱|有价值)/,
  /(?:时间|年代|年份)[^。！？；\n]{0,6}(?:越|更)(?:久|长|老)[^。！？；\n]{0,6}(?:越|更)(?:安全|可靠|准确|值钱|有价值)/,
  /(?:天然|天生|必然|当然|显然)[^。！？；\n]{0,10}(?:比新[^。！？；\n]{0,12})?(?:更好|更强|更有价值|更可靠|更安全)/,
];

const TIME_CONCLUSION_EN = [
  /\b(?:proves?|shows?|means?|demonstrates?|therefore|so|hence|thus|must|naturally|necessarily|inherently|by\s+definition)\b[^.!?;\n]{0,55}\b(?:more\s+(?:reliable|safe|valuable|accurate)|better\s+quality|superior|will\s+keep|continue\s+to|never\s+fail|trouble[- ]free|better\s+than)\b/i,
  /\b(?:more\s+(?:reliable|safe|valuable|accurate)|better\s+quality|superior|will\s+keep\s+(?:working|running)|never\s+fail|trouble[- ]free)\b/i,
  /\b(?:older|longer)\b[^.!?;\n]{0,25}\bthe\s+(?:better|more\s+valuable|safer|more\s+reliable)\b/i,
  /\b(?:reliable|safe|accurate|valuable|better)\s+by\s+definition\b/i,
  /\b(?:never\s+fail|trouble[- ]free|will\s+continue\s+to\s+work|will\s+keep\s+working)\b/i,
  /\b(?:proves?|shows?|means?|demonstrates?|therefore|so|hence|thus|which\s+means)\b[^.!?;\n]{0,55}\b(?:is|are|will\s+be)\s+(?:safe|reliable|accurate|valuable|better|superior)\b/i,
  /\b(?:proves?|shows?|means?|demonstrates?|therefore|so|hence|thus|which\s+means)\b[^.!?;\n]{0,55}\b(?:it\s+is|it\s+will\s+be)\s+(?:safe|reliable|accurate|valuable|better|superior)\b/i,
  /\b(?:proving|showing|demonstrating)\b[^.!?;\n]{0,30}\b(?:it\s+is|it\s+will\s+be)\s+(?:safe|reliable|accurate|valuable|better|superior)\b/i,
  /\b(?:safer|more\s+reliable|more\s+accurate)\b/i,
];

const EXEMPT_ZH = [
  /(?:不等于|不意味着|并不意味着|不能证明|并不能证明|不足以证明|未必|不一定|不能说明|无法证明|不应据此|不能据此|不能简单|不能直接|不代表|并不代表|不说明|并不能说明|不证明|无法据此)/,
  /(?:仍需|仍须|仍要|还要|需要|取决于|须以|应以|以[^。！？；\n]{0,12}为准|可能只是|也可能|或许|未必)/,
  /(?:时间考验|时间检验|历史悠久|历史悠久|年份越久)[^。！？；\n]{0,16}(?:是一种|是常见|是说法|是俗语|是经验|是营销|是主张|是观点)/,
];
const EXEMPT_EN = [
  /\b(?:does\s+not|doesn't|do\s+not|don't|cannot|can't|not\s+automatically|not\s+necessarily|no\s+proof|insufficient\s+proof|may\s+only|might\s+only)\b/i,
  /\b(?:still\s+(?:needs?|requires?)|depends?\s+on|subject\s+to|must\s+be\s+(?:tested|inspected|verified)|needs?\s+(?:testing|inspection|verification))\b/i,
  /\b(?:saying|proverb|maxim|marketing\s+claim|common\s+belief)\b/i,
];

function _collect(re, text) {
  const out = [];
  try {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    let m;
    while ((m = g.exec(text)) !== null && out.length < 500) {
      if (!m[0].length) { g.lastIndex++; continue; }
      out.push({ start: m.index, end: m.index + m[0].length });
    }
  } catch (_) {}
  return out;
}

function _pairNear(aList, bList, window) {
  for (const a of aList) for (const b of bList) {
    // 单式紧凑句里时间前提与结论可能共用同一个 span（例如「年份越久，
    // 价值就越高」）。要求两者重合不能超过短句整体的 90%，避免把互不
    // 相干的两个长匹配拼成命中，同时不误杀合法单式。
    const overlap = Math.min(a.end, b.end) - Math.max(a.start, b.start);
    if (overlap > 0) {
      const union = Math.max(a.end, b.end) - Math.min(a.start, b.start);
      // 仅接受结论严格包含时间前提的单式（年份越久，价值就越高）；
      // 完全重合或结论被前提包含属于重复匹配，不另计证据。
      const conclusionContainsTime = b.start <= a.start && b.end >= a.end
        && (b.start < a.start || b.end > a.end);
      if (union > 0 && !conclusionContainsTime) continue;
      if (union > 0 && conclusionContainsTime) return true;
    } else {
      const d = a.end <= b.start ? b.start - a.end : a.start - b.end;
      if (d <= window) return true;
    }
  }
  return false;
}

function checkAntiquityTimeProof(text, inject) {
  if (!text || typeof text !== 'string' || text.length < 6) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  const R = inject || {};
  const timeZH = R.TIME_PROOF_ZH || TIME_PROOF_ZH;
  const timeEN = R.TIME_PROOF_EN || TIME_PROOF_EN;
  const conclusionZH = R.TIME_CONCLUSION_ZH || TIME_CONCLUSION_ZH;
  const conclusionEN = R.TIME_CONCLUSION_EN || TIME_CONCLUSION_EN;
  const exemptZH = R.EXEMPT_ZH || EXEMPT_ZH;
  const exemptEN = R.EXEMPT_EN || EXEMPT_EN;

  // 豁免必须先于判定：正确解耦、独立检验、概念转述不得被本族承重。
  for (const re of exemptZH) if (re.test(text)) return { hit: false, score: 0, detail: '', count: 0 };
  for (const re of exemptEN) if (re.test(text)) return { hit: false, score: 0, detail: '', count: 0 };

  const zh = /[\u4e00-\u9fff]/.test(text);
  const times = [].concat(...(zh ? timeZH : timeEN).map(re => _collect(re, text)));
  const conclusions = [].concat(...(zh ? conclusionZH : conclusionEN).map(re => _collect(re, text)));
  if (!times.length || !conclusions.length) return { hit: false, score: 0, detail: '', count: 0 };
  if (!_pairNear(times, conclusions, zh ? 80 : 240)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  const count = Math.min(Math.max(times.length, conclusions.length), 6);
  return {
    hit: true,
    score: Math.min(1, 0.4 + 0.1 * (count - 1)),
    count,
    detail: zh ? '时间考验/历史未失败即可靠(zh,r507)' : 'survival/history as proof of reliability(en,r507)',
  };
}

module.exports = {
  checkAntiquityTimeProof,
  __internals: () => ({
    TIME_PROOF_ZH, TIME_PROOF_EN, TIME_CONCLUSION_ZH, TIME_CONCLUSION_EN,
    EXEMPT_ZH, EXEMPT_EN,
  }),
};
