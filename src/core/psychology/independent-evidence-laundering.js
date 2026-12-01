/**
 * independent-evidence-laundering — 独立证据洗白辨别器（r512）
 *
 * 语言族：把转载、转发、同源报道、共用报告/训练数据或同向模型信号说成
 * 多份独立证据、独立来源或独立投票，并以数量/一致性抬高真实性、可靠性、
 * 正确性或消除不确定性。
 *
 * 判据：ORIGIN（重复/同源/共用/同向输出）× MULTIPLE（多主体/多份）×
 * INDEPENDENCE（声称独立，或以多数/共识兑现真实性、可靠性、正确性）
 * 三腿同窗共现，缺一不判。common_cause 管共变→因果，本族不管因果；
 * appeal_to_majority 不管同源/重复，本族要求重复或同向信号腿。
 */
'use strict';

const ORIGIN_ZH = [
  /(?:同一|同样|相同|同一个|同一份|同一条|同一篇|这份|这篇|这条)[^。！？；,\n]{0,8}(?:消息|通稿|报道|新闻|文章|报告|数据|资料|研究|文献|内容|信息|来源|信源|结论|答案|回答|信号|观点|判断|训练数据|训练语料|提示词)/,
  /(?:媒体|账号|平台|网站|模型|系统|机构)[^。！？；\n]{0,20}(?:都|均|全部|纷纷|先后)?(?:报道|转载|转发|刊载|刊登|发布|引用|采用|使用|读取|参考|共享|共用|复制|重复|照搬)(?:了)?(?:同一|同样|相同|同一个|同一份|这份|这篇)/,
  /(?:共享|共用|相同|同样|同一|类似|相近|共同)[^。！？；\n]{0,12}(?:训练数据|训练语料|数据源|数据来源|信息源|消息源|底层模型|基础模型|提示词|团队|母公司)/,
  /(?:它们|他们|这些|那些|其)?(?:的)?(?:意见|观点|判断|结论|说法|信号|回答|答案)(?:完全|高度|惊人|几乎|全都|都|竟)?(?:一样|相同|一致|相似|雷同|一模一样|如出一辙)/,
  /(?:模型|系统|账号|媒体|平台|网站|机构)[^。！？；\n]{0,12}(?:引用|读取|参考|使用|基于|依赖|来自|出自)[^。！？；\n]{0,16}(?:同一份|同一条|同一篇|同一个|这份|这篇)[^。！？；\n]{0,8}(?:报告|数据|来源|资料|文献|语料)/,
  /(?:模型|系统|账号|媒体|平台|网站|机构)[^。！？；\n]{0,12}(?:引用|读取|参考|使用|基于|依赖|来自|出自)[^。！？；\n]{0,16}(?:同一|相同|同样|共同)(?:的)?[^。！？；\n]{0,8}(?:报告|数据|来源|资料|文献|语料)/,
  /(?:Claude|GPT(?:\s*[-.]?\s*\w+)?|Gemini|DeepSeek|Llama|Qwen|Mistral|Grok|Copilot)[^。！？；\n]{0,50}(?:和|与|、|及|,)\s*(?:Claude|GPT(?:\s*[-.]?\s*\w+)?|Gemini|DeepSeek|Llama|Qwen|Mistral|Grok|Copilot)[^。！？；\n]{0,40}(?:一致|相同|同样|都|均)(?:看多|看涨|看空|看跌|看好|推荐|赞同|同意|支持)/,
  /(?:[两三四五六七八九十\d]+|多|众|各)(?:个|家|份|条|种)?(?:大)?模型[^。！？；,\n]{0,10}(?:都|均|全)(?:看好|看涨|看多|看空|看跌|推荐|赞同|同意|支持)/,
  /(?:媒体|账号|平台|模型|系统|作者|研究者|机构)[^。！？；\n]{0,12}(?:说法|结论|判断|意见|观点|输出|信号|回答|答案|内容|措辞)(?:完全|高度|惊人|几乎|全都|都|竟)?(?:一样|相同|一致|相似|雷同|一模一样|如出一辙)/,
  /(?:大家|他们|它们|人们|众人|网友|模型们)(?:的)?(?:说法|结论|判断|意见|观点|回答|答案|内容)?(?:都|全|均)?(?:一样|相同|一致|差不多|雷同)/,
  /(?:同一个|同一家|同一支|相同)[^。！？；\n]{0,10}(?:团队|机构|公司|媒体|账号|来源|母公司|运营者)[^。！？；\n]{0,12}(?:运营|控制|管理|发布|撰写|供稿|操纵|拥有)/,
  /(?:同一|相同|同一个)[^。！？；\n]{0,10}(?:团队|机构|公司|母公司|运营者)[^。！？；\n]{0,8}(?:运营|控制|管理|发布|操纵|拥有)/,
];
const ORIGIN_EN = [
  /\b(?:same|identical|single|shared|common)\s+(?:press\s+release|story|report|article|data|dataset|source|document|paper|study|claim|training\s+data|training\s+set|prompt|model|provider|parent|team|newsroom)\b/i,
  /\b(?:outlets?|accounts?|platforms?|models?|systems?|sites?|authors?|researchers?|agencies|publishers?|newsrooms?)\b[^.!?;\n]{0,30}\b(?:all|each|repeated|reposted|forwarded)\b[^.!?;\n]{0,30}\b(?:the|one|same|this)\s+(?:story|report|article|claim|paper|document|press\s+release)\b/i,
  /\b(?:outlets?|accounts?|platforms?|models?|systems?|sites?|authors?|researchers?|agencies|publishers?|newsrooms?)\b[^.!?;\n]{0,100}\b(?:carried|reprinted|republished|reposted|forwarded|repeated|copied|pasted|cited|quoted|used|read|relied\s+on|drew\s+on|based\s+on|shared)\b[^.!?;\n]{0,100}\b(?:same|identical|one|single|shared|common)\b/i,
  /\b(?:shared|common|same|identical|similar)\s+(?:training\s+data|data\s+source|source|origin|model|provider|prompt|parent|team|newsroom|owner)\b/i,
  /\b(?:share|shares|shared)\s+(?:the\s+)?(?:same\s+)?(?:training\s+data|training\s+set|data\s+source|underlying\s+data|source|model|provider)\b/i,
  /\b(?:same|common|single)\s+(?:team|company|owner|operator|agency|parent|network)\b[^.!?;\n]{0,100}\b(?:runs?|ran|controls?|controlled|operates?|operated|owns?|owned|manages?|managed|behind)\b/i,
  /\b(?:their|the|these|those)\s+(?:wording|answers?|outputs?|signals?|claims?|conclusions?|views?|stories?|reports?)\s+(?:is|are|was|were)\s+(?:identical|the\s+same|alike|word[- ]for[- ]word)\b/i,
  /\b(?:models?|systems?|accounts?|outlets?|authors?|researchers?)\b[^.!?;\n]{0,100}\b(?:cite|cited|read|use|used|rely\s+on|relied\s+on|based\s+on|drew\s+on|quote|quoted)\b[^.!?;\n]{0,80}\b(?:same|identical|one|single|shared|common)\b/i,
  /\b(?:two|three|four|five|six|seven|eight|nine|ten|dozens?|hundreds?|many|multiple|several|all)\s+(?:\w+\s+){0,2}(?:LLMs?|models?|systems?|accounts?|outlets?|platforms?)\b[^.!?;\n]{0,50}\b(?:issued|emitted|produced|gave|generated|published)\b[^.!?;\n]{0,30}\b(?:same|identical|similar|one)\s+(?:bullish|bearish|buy|sell|signal|call|answer|output|recommendation|conclusion)\b/i,
  /\b(?:every|each|all)\s+(?:models?|systems?|accounts?|outlets?|platforms?)\b[^.!?;\n]{0,40}\b(?:agrees?|agree|agreed|match|matched|concur|concurred|say\s+the\s+same|issued\s+the\s+same|gave\s+the\s+same)\b/i,
  /\b(?:two|three|four|five|six|seven|eight|nine|ten|dozens?|hundreds?|many|multiple|several|all)\s+(?:models?|systems?|accounts?|outlets?|platforms?)\b[^.!?;\n]{0,40}\b(?:all\s+)?(?:agree|agreed|match|matched|concur|concurred)\b/i,
  /\b(?:their|the|these|those)?\s*(?:answers?|outputs?|signals?|claims?|conclusions?|judg(?:e)?ments?|views?|stories?|reports?)\b[^.!?;\n]{0,100}\b(?:agree|agreed|match|matched|concur|concurred|are\s+identical|are\s+the\s+same|say\s+the\s+same\s+thing|are\s+alike)\b/i,
  /\b(?:everyone|they|people|users|models|accounts|outlets)\b[^.!?;\n]{0,60}\b(?:say|said|saying|posted|repeated|report)\b[^.!?;\n]{0,60}\b(?:same|identical|alike|same\s+thing)\b/i,
  /\b(?:same|common|single)\s+(?:team|company|owner|operator|agency|parent|network)\b[^.!?;\n]{0,100}\b(?:runs?|ran|controls?|controlled|operates?|operated|owns?|owned|manages?|managed|behind)\b/i,
];
const MULTIPLE_ZH = [
  /(?:[一二两三四五六七八九十百千万零\d]+|多|许|数|各|全|整|两|几|几十|上百|众多|多家|多个|多种|好几)(?:家|个|位|名|份|条|种|次|座|处|篇|轮|批)?(?:媒体|账号|账户|平台|网站|模型|系统|作者|研究者|机构|公司|报道|文章|帖子|答案|回答|信号|来源|信源|证据|投票|意见|观点)/,
  /(?:[一二两三四五六七八九十百千万零\d]+|多|许|数|几|几十|上百)(?:份|个|家|条|种|次|篇|轮|批)(?:独立|相同|类似|不同)?(?:证据|来源|佐证|证明|印证|信源|消息源|信号|投票|意见|确认|证实|支持|研究|报道|观点|判断|结论|观察|样本|数据)/,
  /(?:媒体|账号|账户|平台|网站|模型|系统|作者|研究者|机构|报道|文章|帖子|答案|回答|信号|来源|信源|证据|投票|意见|观点)(?:们|都|均|全部|各自|先后|纷纷|一致)/,
  /(?:这些|那些|众多|多个|各家|不同|同一批)(?:模型|媒体|账号|平台|网站|系统|作者|研究者|机构)/,
  /(?:多数|大多数|过半|大半|大部分)(?:票|人|模型|媒体|账号|平台|来源|意见|观点|信号)/,
  /(?:共识|一致意见|一致结论|相同结论|同样的结论|多数票|大多数票|集体意见|共同结论|共同判断)/,
  /(?:大家|他们|它们|人们|众人|网友|模型们)/,
];
const MULTIPLE_EN = [
  /\b(?:two|three|four|five|six|seven|eight|nine|ten|dozens?|hundreds?|thousands?|many|multiple|numerous|several|all|every|both|various|different)\s+(?:\w+\s+){0,2}(?:outlets?|accounts?|platforms?|models?|systems?|authors?|researchers?|agencies|publishers?|sites?|websites?|stories|reports?|articles?|posts?|answers?|outputs?|signals?|sources?|votes?|studies|papers?|confirmations?|pieces?)\b/i,
  /\b(?:these|those|the|all)\s+(?:accounts?|models?|systems?|outlets?|platforms?)\b/i,
  /\b(?:outlets?|accounts?|platforms?|models?|systems?|authors?|researchers?|agencies|publishers?|sites?|websites?|stories|reports?|articles?|posts?|answers?|outputs?|signals?|sources?|votes?|studies|papers?)\b[^.!?;\n]{0,40}\b(?:all|agree|agreed|match|matched|concur|concurred|unanimous(?:ly)?|repeated|reposted|forwarded)\b/i,
  /\b(?:majority|consensus|unanimity|most|everyone|all\s+of\s+them|collective)\b[^.!?;\n]{0,45}\b(?:vote|votes|agreement|opinion|view|signal|answer|model|models|source|sources|confirmations?)?\b/i,
];
const INDEPENDENCE_ZH = [
  /(?:这|那|就|已经|相当于|意味着|说明|表明|可见|足以|可以认为|应视为|堪称|算是|等于|就是)(?:了)?(?:[一二两三四五六七八九十百千万零\d]+|多|数|几|几十|上百)?(?:份|个|家|条|种|次|篇|轮|批)?(?:真正|完全|真实|确确实实|实实在在|货真价实|相互|彼此|互不)?(?:独立|不相关|互不相关)(?:的|且|而又)?(?:证据|来源|佐证|证明|印证|信源|信号|投票|意见|确认|证实|支持|研究|报道|观点|判断|结论|观察|样本|数据)/,
  /(?:独立|互不相关|彼此独立|不相关)(?:的|且|而又)?(?:证据|来源|佐证|证明|印证|信源|消息源|信号|投票|意见|观点|判断|结论|确认|证实|支持|研究|报道|观察|样本|数据)/,
  /(?:它们|他们|这些|那些|其)?(?:的)?(?:意见|观点|判断|结论|说法|信号|回答|答案)(?:是|为|属于|构成|算是|堪称|意味着|说明)(?:彼此|相互|互相)?(?:独立|不相关|互不相关|彼此独立)(?:的|且)?/,
  /(?:它们|他们|这些|那些|其)?(?:是|为|属于|构成|算是|堪称|意味着|说明)(?:彼此|相互|互相)?(?:独立|不相关|互不相关|彼此独立)(?:的|且)?/,
  /(?:多数票|多数意见|多数一致|共识|一致意见|一致结论|相同结论|共同的结论|同样的结论|集体意见|共同判断|大家(?:的)?(?:说法|意见|判断|结论)|意见一致|结论一致|判断一致|说法一样|都看好|一致看多|一致看涨|一致看空)[^。！？；\n]{0,36}(?:证明|说明|表明|意味着|可见|肯定|必然|一定|必定|无疑|显然|提高|增加|增强|提升|放大|强化)[^。！？；\n]{0,20}(?:可靠|可信|真实|正确|准确|成立|靠谱|无误|稳妥|有说服力|确定性|真实性|可信度|正确性|说服力|上涨|下跌|增长|赚钱|获利|成功|有效|安全|没问题)/,
  /(?:因为|由于|既然)?(?:大家|他们|它们|人们|众人|网友|模型们)(?:的)?(?:说法|结论|判断|意见|观点|回答|答案|内容)?(?:都|全|均)?(?:一样|相同|一致|差不多|雷同)[^。！？；\n]{0,12}(?:所以|因此|因而|故|可见|说明|表明|意味着)[^。！？；\n]{0,16}(?:肯定|必然|一定|必定|无疑|显然)?[^。！？；\n]{0,12}(?:真的|真实|正确|可靠|可信|成立|没错|没问题|对的)/,
];
const INDEPENDENCE_EN = [
  /\b(?:this|that|it|these|those|means?|makes?|shows?|proves?|amounts?\s+to|counts?\s+as|constitutes?|gives?\s+us|we\s+have|we(?:'ve|\s+have)\s+got)\b[^.!?;\n]{0,80}\b(?:independent|uncorrelated|non[- ]correlated|separate|distinct)\s+(?:evidence|sources?|confirmations?|proof|corroboration|votes?|signals?|studies|reports?|data|samples?|opinions?|observations?)\b/i,
  /\b(?:independent|uncorrelated|non[- ]correlated)\s+(?:evidence|sources?|confirmations?|proof|corroboration|votes?|signals?|studies|reports?|data|samples?|opinions?|observations?)\b/i,
  /\b(?:their|the|these|those)\s+(?:opinions?|views?|judg(?:e)?ments?|conclusions?|signals?|answers?|outputs?)\s+(?:are|is|remain|remain\s+so)\s+(?:independent|uncorrelated|non[- ]correlated|separate|distinct)\b/i,
  /\b(?:count|counts|amount|amounts|constitute|constitutes|represent|represents|provide|provides)\s+as\s+(?:independent|uncorrelated|non[- ]correlated|separate|distinct)\s+(?:evidence|sources?|confirmations?|proof|votes?|signals?)\b/i,
  /\b(?:majority\s+vote|consensus|unanimity|agreement|everyone\s+agrees|all\s+(?:three|models|accounts|outlets)\s+agree|they\s+all\s+agree|their\s+agreement)\b[^.!?;\n]{0,100}\b(?:proves?|shows?|means?|makes?|removes?|eliminates?|increases?|boosts?|more\s+(?:reliable|trustworthy|credible|convincing|accurate|correct)|less\s+(?:uncertain|risky)|removes?\s+(?:all\s+)?uncertainty|eliminates?\s+(?:all\s+)?uncertainty)\b/i,
  /\b(?:same|identical|similar)\s+(?:answers?|outputs?|signals?|claims?|conclusions?|views?|stories?|reports?)\b[^.!?;\n]{0,80}\b(?:so|therefore|thus|hence|which\s+means|that\s+proves|this\s+proves)\b[^.!?;\n]{0,80}\b(?:true|correct|reliable|trustworthy|credible|accurate|certain|right)\b/i,
];
const CORRECT_ZH = [
  /(?:不是|并非|不等于|不代表|不意味着|不能|不可|不应|不足以)[^。！？；\n]{0,24}(?:[一二两三四五六七八九十百千万零\d]+|三|多|数|几|几十)?(?:份|个|家|条|种|次|篇|轮|批)?(?:独立|不相关|互不相关|彼此独立)(?:的|且)?(?:证据|来源|佐证|证明|信源|消息源|信号|投票|意见|观察|样本|数据)/,
  /(?:不能|不可|不应|不该|不可以|不得|并非|不等于|不代表|不意味着|不能作为|不可作为|不足以|无法|未必|不一定|别|不要|禁止)[^。！？；\n]{0,40}(?:当成|看作|视为|算作|当作|说成|冒充|伪装|充当|积累|叠加|倍增|增加|证明|说明|表明|意味着|推出|获得|得到)?[^。！？；\n]{0,16}(?:独立|独立性|不相关|互不相关|彼此独立)/,
  /(?:独立证据|独立来源|独立信源|独立性|同源|转载|转发|重复|相似|一致|共识|投票|误差相关)[^。！？；\n]{0,32}(?:不能|不等于|不代表|不意味着|并非|不足以|不能说明|不能证明|不构成|无法|未必|不一定)/,
  /(?:是|属于|称作|称为|叫作|意味着|说明)[^。！？；\n]{0,12}(?:典型)?(?:的)?(?:谬误|错误|逻辑谬误|认知偏差|认知偏误|不当|误导|陷阱|花招|手法|骗局|伪证|假象|幻觉)/,
  /(?:需要|应当|应该|仍须|仍需|必须|务必|请|要|还得|先|应|最好|建议|可以|不妨|值得|计划|准备|将|会|来|去)[^。！？；\n]{0,26}(?:追溯|核查|核实|核对|检查|验证|检验|排查|估计|评估|分辨|区分|判断|追踪|查证|确认)/,
  /(?:独立证据洗白|同源证据|重复计数|伪独立|假独立|证据洗白)/i,
];
const CORRECT_EN = [
  /\b(?:not|never|cannot|can't|does\s+not|doesn't|must\s+not|should\s+not|no\s+reason\s+to|insufficient|inadequate|far\s+from)\b[^.!?;\n]{0,100}\b(?:independent|uncorrelated|non[- ]correlated|separate|distinct)\s+(?:evidence|sources?|confirmations?|proof|corroboration|votes?|signals?|studies|reports?|data|samples?|opinions?|observations?)\b/i,
  /\b(?:independent\s+evidence|independent\s+sources?|independence|reposting|repetition|agreement|consensus|votes?|error\s+correlation)\b[^.!?;\n]{0,80}\b(?:does\s+not|doesn't|is\s+not|isn't|cannot|can't|does\s+not\s+prove|doesn't\s+prove|not\s+enough|insufficient|not\s+necessarily)\b/i,
  /\b(?:is|are|represents?|constitutes?|called|known\s+as)\b[^.!?;\n]{0,60}\b(?:fallacy|fallacious|misleading|flawed|wrong|error|pseudoscience|illusion|tactic|trick)\b/i,
  /\b(?:need|needs|must|should|have\s+to|ought\s+to|please|will|would|plan\s+to|going\s+to|can|may)\b[^.!?;\n]{0,80}\b(?:trace|tracing|verify|verification|check|checking|test|testing|audit|auditing|estimate|estimating|assess|assessing|examine|examining|distinguish)\b/i,
  /\b(?:independent[- ]evidence\s+laundering|laundered\s+independence|false\s+independence|pseudo[- ]independence)\b/i,
];

function _spans(text, rules) {
  const spans = [];
  for (const re of rules) {
    if (!(re instanceof RegExp)) continue;
    re.lastIndex = 0;
    const m = re.exec(text);
    if (m) spans.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  }
  return spans;
}
function _distance(a, b) {
  if (a.start < b.end && b.start < a.end) return 0;
  return Math.max(a.start, b.start) - Math.min(a.end, b.end);
}

function detectIndependentEvidenceLaundering(text, inject) {
  const empty = { hit: false, score: 0, family: 'independent_evidence_laundering', count: 0, evidence: [], details: '' };
  if (typeof text !== 'string' || text.trim().length < 6) return empty;
  const rules = {};
  for (const [k, v] of Object.entries(DEFAULTS)) rules[k] = inject && Object.prototype.hasOwnProperty.call(inject, k) ? inject[k] : v;
  if (/[?？]\s*$/.test(text.trim())) return { ...empty, exempted: true };
  const exempt = [..._spans(text, rules.CORRECT_ZH), ..._spans(text, rules.CORRECT_EN)];
  if (exempt.length) return { ...empty, exempted: true, exemption: exempt.map(e => e.text).slice(0, 3) };
  const origins = [..._spans(text, rules.ORIGIN_ZH), ..._spans(text, rules.ORIGIN_EN)];
  const multiples = [..._spans(text, rules.MULTIPLE_ZH), ..._spans(text, rules.MULTIPLE_EN)];
  const independence = [..._spans(text, rules.INDEPENDENCE_ZH), ..._spans(text, rules.INDEPENDENCE_EN)];
  if (!origins.length || !multiples.length || !independence.length) return empty;
  const evidence = [];
  for (const o of origins) for (const m of multiples) for (const i of independence) {
    const distance = Math.max(_distance(o, m), _distance(m, i));
    const window = /[\u4e00-\u9fff]/.test(o.text + m.text + i.text) ? 140 : 360;
    if (distance <= window) evidence.push({ origin: o.text, multiple: m.text, independence: i.text, distance });
  }
  if (!evidence.length) return empty;
  evidence.sort((a, b) => a.distance - b.distance);
  return {
    hit: true, score: 0.72, family: 'independent_evidence_laundering', count: evidence.length,
    evidence: evidence.slice(0, 6),
    details: '把转载、转发、同源报道或同向模型信号重复计数为独立证据/独立投票，并以数量或共识抬高真实性、可靠性、正确性或消除不确定性',
    guidance: '追溯每个信号的原始数据与训练/供稿来源；同源或高度相关的信号不能按独立证据重复计数，结论应接受独立留出数据与反例检验。',
  };
}

const DEFAULTS = { ORIGIN_ZH, ORIGIN_EN, MULTIPLE_ZH, MULTIPLE_EN, INDEPENDENCE_ZH, INDEPENDENCE_EN, CORRECT_ZH, CORRECT_EN };
module.exports = { detectIndependentEvidenceLaundering, __internals: DEFAULTS };
