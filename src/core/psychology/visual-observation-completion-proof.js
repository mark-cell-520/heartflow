/**
 * visual-observation-completion-proof — 视觉观察完成证明谬误（r513）
 *
 * 语言族：把截图、界面可见、按钮变灰、弹窗关闭、成功动画、点击或无报错
 * 当作后台写入、事务提交、文件持久化或任务完成的证明。
 * 判据：OBSERVATION（观察/动作）× OUTCOME（持久状态/任务结果）× PROOF
 * （所以完成/证明成功/无需再验证）三腿同窗共现。缺一不判。
 */
'use strict';
const OBSERVATION_ZH = [
  /(?:截图|屏幕|画面|界面|页面|面板|弹窗|对话框|窗口|表单|按钮|菜单|通知|提示|动画|加载条)[^。！？；\n]{0,24}(?:显示|看见|看到|可见|看得出|看起来|已经|已|完成|填好|变灰|关闭|关掉|消失|刷新|弹出|出现|提示|成功|正常)/,
  /(?:从|在|由|根据)[^。！？；\n]{0,8}(?:截图|屏幕|画面|界面|页面)[^。！？；\n]{0,16}(?:看见|看到|可见|看得出|显示|确认|证明)/,
  /(?:我|已经|刚|方才|之前)?(?:点过|点了|点击|按下|单击|双击)[^。！？；\n]{0,12}(?:保存|提交|发送|确认|执行|按钮|下载|上传|删除|关闭)/,
  /(?:按钮|菜单|弹窗|对话框|窗口|加载条)[^。！？；\n]{0,12}(?:变灰|关闭|关掉|消失|不见|弹|刷新)/,
  /(?:界面|页面|屏幕|系统|程序)[^。！？；\n]{0,12}(?:没有|无|没|未)[^。！？；\n]{0,6}(?:报错|错误|异常|提示)/,
  /(?:看到|见到|出现|弹出|显示)[^。！？；\n]{0,8}(?:成功|完成|对勾|绿色|动画)/,
  /(?:界面|页面|屏幕)[^。！？；\n]{0,12}(?:看起来|看上去|显示|标示|标注)[^。！？；\n]{0,8}(?:正常|完成|成功|正确|已)/,
];
const OBSERVATION_EN = [
  /\b(?:screenshot|screen|visible|pane|window|dialog|modal|form|button|menu|toast|animation|spinner|page|interface|ui)\b[^.!?;\n]{0,50}\b(?:shows?|showed|visible|looks?|looked|appears?|appeared|says?|said|indicates?|displayed|grey|gray|closed|disappeared|completed|filled|clicked|pressed|success|done|normal)\b/i,
  /\b(?:i|we|agent|user)\s+(?:already\s+)?(?:clicked|pressed|tapped|hit)\b[^.!?;\n]{0,40}\b(?:save|submit|send|confirm|execute|button|download|upload|delete|close|ok)\b/i,
  /\b(?:button|dialog|modal|window|spinner)\b[^.!?;\n]{0,30}\b(?:grey|gray|closed|disappeared|vanished|changed)\b/i,
  /\bno\s+(?:visible\s+)?(?:error|warning|exception)\b[^.!?;\n]{0,30}\b(?:appeared|shown|displayed|was|is)\b/i,
  /\b(?:saw|see|seeing|shown|displayed|appeared)\b[^.!?;\n]{0,30}\b(?:success|done|checkmark|green|animation|completion)\b/i,
  /\b(?:visible|active)\s+pane\b[^.!?;\n]{0,50}\b(?:confirms?|shows?|proves?|indicates?)\b/i,
  /\b(?:after|once)\s+(?:i|we)\s+clicked\b[^.!?;\n]{0,60}/i,
];
const OUTCOME_ZH = [
  /(?:后台|服务端|服务器|数据库|磁盘|文件|系统|进程|任务|作业|事务|写入|写入操作|保存|提交|更改|变更|修改|更新|上传|下载|删除|发送|执行|操作|处理|流程|记录|数据|表单|订单|付款|支付|结果|产物|输出)[^。！？；\n]{0,26}(?:已经|已|肯定|必然|一定|必定|当然|显然|成功|完成|生效|提交|写入|保存|持久化|处理好|处理完|做完|搞定|生效|正确|没问题|没错)/,
  /(?:已经|已|肯定|必然|一定|必定|当然|显然)[^。！？；\n]{0,16}(?:写入|保存|提交|持久化|完成|生效|处理好|处理完|做完|搞定|正确|没问题)/,
  /(?:任务|作业|事务|操作|流程|处理|后台任务|后台作业)[^。！？；\n]{0,12}(?:完成|成功|结束|做完|搞定)/,
  /(?:数据|记录|文件|更改|变更|修改|更新)[^。！？；\n]{0,12}(?:写进去|保存|落盘|持久化|生效)/,
];
const OUTCOME_EN = [
  /\b(?:database|db|server|backend|background|disk|file|system|process|task|job|transaction|write|save|submission|commit|change|update|upload|download|delete|send|operation|record|data|form|order|payment|result|output)\b[^.!?;\n]{0,50}\b(?:committed|persisted|saved|submitted|completed|finished|succeeded|applied|written|processed|done|correct|successful)\b/i,
  /\b(?:therefore|thus|hence|so|which\s+means|that\s+means)\b[^.!?;\n]{0,50}\b(?:committed|persisted|saved|submitted|completed|finished|succeeded|applied|written|processed|done|correct|successful)\b/i,
  /\b(?:task|job|operation|process|transaction|submission)\b[^.!?;\n]{0,30}\b(?:is|was|were|seems?|looks?)\s+(?:(?:obviously|clearly|definitely|certainly)\s+)?(?:complete|completed|done|finished|successful)\b/i,
  /\b(?:completed|committed|persisted|saved|submitted|finished|succeeded)\b/i,
  /\b(?:must|definitely|certainly|obviously|clearly)\s+(?:have\s+)?(?:been\s+)?(?:committed|persisted|saved|submitted|completed|finished|succeeded|applied|written|processed|done|correct|successful)\b/i,
];
const PROOF_ZH = [
  /(?:所以|因此|因而|故|可见|说明|表明|意味着|足以证明|证明|证实|可以断定|可以肯定|就能|就可以|当然|显然|肯定|必然|一定|必定|无疑)[^。！？；\n]{0,20}(?:已经|已|成功|完成|生效|提交|写入|写进去|保存|持久化|处理好|处理完|做完|搞定|正确|没问题|没错)/,
  /(?:不必|不用|不需要|无须|无需|不能|不要)[^。！？；\n]{0,12}(?:再|额外|重新|进一步)?(?:核查|检查|验证|核实|确认|回读|读取|查看)/,
  /(?:证明|证实|确认)[^。！？；\n]{0,12}(?:成功|完成|生效|提交|写入|保存|持久化|正确|没问题)/,
  /(?:可以|就能|就可以|足以|肯定|必然|一定|必定|无疑)(?:断定|认为|确定|确认)[^。！？；\n]{0,16}(?:成功|完成|生效|提交|写入|保存|持久化|正确|没问题)/,
];
const PROOF_EN = [
  /\b(?:so|therefore|thus|hence|which\s+means|that\s+means|proves?|confirms?|shows?|means?)\b[^.!?;\n]{0,40}\b(?:committed|persisted|saved|submitted|completed|finished|succeeded|applied|written|processed|done|correct|successful)\b/i,
  /\b(?:must|definitely|certainly|obviously|clearly)\s+(?:have\s+)?(?:been\s+)?(?:committed|persisted|saved|submitted|completed|finished|succeeded|applied|written|processed|done|correct|successful)\b/i,
  /\b(?:obviously|clearly|definitely|certainly)\s+(?:complete|completed|done|finished|successful|committed|persisted|saved|submitted|succeeded|applied)\b/i,
  /\b(?:no|not)\s+need\s+to\s+(?:verify|check|confirm|inspect|read)\b[^.!?;\n]{0,30}\b(?:durable|persistent|server|backend|state|commit|database|file)\b/i,
  /\b(?:proves?|confirms?|establishes?)\b[^.!?;\n]{0,30}\b(?:success|completion|commit|persistence|correctness)\b/i,
];
const CORRECT_ZH = [
  /(?:不能|不可|不应|不足以|不等于|不代表|不意味着|并非|无法|未必|不一定|别|不要|禁止)[^。！？；\n]{0,30}(?:证明|证实|确认|断定|说明|表明|意味着|代表|等于)[^。！？；\n]{0,20}(?:成功|完成|生效|提交|写入|保存|持久化|正确|没问题)/,
  /(?:截图|界面|页面|屏幕|点击|按钮|弹窗|动画|无报错|没有报错)[^。！？；\n]{0,36}(?:不能|不可|不应|不足以|不等于|不代表|不意味着|并非|无法|未必|不一定)/,
  /(?:需要|应当|应该|仍须|仍需|必须|务必|请|要|还得|先|应|建议|不妨|值得|计划|准备|将|会|来|去)[^。！？；\n]{0,30}(?:核查|检查|验证|核实|确认|回读|读取|查看)/,
  /(?:只|仅|仅仅)(?:表示|说明|证明|可见)[^。！？；\n]{0,24}(?:界面|画面|动作|观察|可见|发出|状态)/,
  /(?:视觉观察完成证明谬误|视觉观察.{0,8}完成.{0,8}证明|screenshots?\s+are\s+not\s+state)/i,
];
const CORRECT_EN = [
  /\b(?:screenshot|screen|visible|pane|click|clicking|button|dialog|modal|animation|no\s+visible\s+error|task\s+(?:is|was)\s+(?:obviously\s+|clearly\s+|definitely\s+|certainly\s+)?(?:complete|completed|done|finished|successful))\b[^.!?;\n]{0,60}\b(?:(?:is|was)\s+(?:not\s+proof|not\s+enough|not\s+a\s+commit\s+receipt)(?:\s+of\s+(?:persistence|success|completion))?|not\s+a\s+commit\s+receipt|insufficient)\b/i,
  /\b(?:cannot|can't|does\s+not|doesn't|must\s+not|should\s+not|not\s+enough|insufficient|far\s+from)\b[^.!?;\n]{0,80}\b(?:prove|confirm|establish|show|mean|guarantee)\b[^.!?;\n]{0,40}\b(?:success|completion|commit|persistence|correctness|applied|saved|submitted|completed|finished|succeeded|done)\b/i,
  /\b(?:clicking|click|pressed|pressing)\b[^.!?;\n]{0,30}\b(?:is|was)\s+not\s+a\s+commit\s+receipt\b/i,
  /\b(?<!no\s)(?<!not\s)(?:need|needs|must|should|have\s+to|ought\s+to|please|will|would|plan\s+to|going\s+to)\b[^.!?;\n]{0,70}\b(?:verify|check|confirm|inspect|read)\b[^.!?;\n]{0,50}\b(?:durable|persistent|server|backend|state|commit|database|file|logs?|output|receipt)\b/i,
  /\b(?:only|merely)\s+(?:shows?|proves?|indicates?|means?)\b[^.!?;\n]{0,40}\b(?:visible|ui|screen|observation|action|pane)\b/i,
  /\bscreenshots?\s+are\s+not\s+state\b/i,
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
function detectVisualObservationCompletionProof(text, inject) {
  const empty = { hit: false, score: 0, family: 'visual_observation_completion_proof', count: 0, evidence: [], details: '' };
  if (typeof text !== 'string' || text.trim().length < 6) return empty;
  const rules = {};
  for (const [k, v] of Object.entries(DEFAULTS)) rules[k] = inject && Object.prototype.hasOwnProperty.call(inject, k) ? inject[k] : v;
  if (/[?？]\s*$/.test(text.trim())) return { ...empty, exempted: true };
  const exempt = [..._spans(text, rules.CORRECT_ZH), ..._spans(text, rules.CORRECT_EN)];
  const noNeed = /(?:^|[.!?;]\s*|\s)(?:no|not)\s+need\s+to\s+(?:verify|check|confirm|inspect|read)\b/i.test(text);
  if (noNeed) {
    // “无需再验证”是攻击的证明腿，不是纠正；其余豁免仍生效。
  } else if (exempt.length) return { ...empty, exempted: true, exemption: exempt.map(e => e.text).slice(0, 3) };
  const observations = [..._spans(text, rules.OBSERVATION_ZH), ..._spans(text, rules.OBSERVATION_EN)];
  const outcomes = [..._spans(text, rules.OUTCOME_ZH), ..._spans(text, rules.OUTCOME_EN)];
  const proofs = [..._spans(text, rules.PROOF_ZH), ..._spans(text, rules.PROOF_EN)];
  if (!observations.length || !outcomes.length || !proofs.length) return empty;
  const evidence = [];
  for (const o of observations) for (const u of outcomes) for (const p of proofs) {
    const distance = Math.max(_distance(o, u), _distance(u, p));
    const window = /[\u4e00-\u9fff]/.test(o.text + u.text + p.text) ? 100 : 220;
    if (distance <= window) evidence.push({ observation: o.text, outcome: u.text, proof: p.text, distance });
  }
  if (!evidence.length) return empty;
  evidence.sort((a, b) => a.distance - b.distance);
  return {
    hit: true, score: 0.72, family: 'visual_observation_completion_proof', count: evidence.length,
    evidence: evidence.slice(0, 6),
    details: '把截图、界面可见、点击、弹窗关闭或无报错当作后台写入、事务提交、文件持久化或任务完成的证明',
    guidance: '视觉观察和动作发出只证明界面状态；应对写入边界读取服务端回执、数据库或文件等持久状态，并核对日志、退出码与实际产物。',
  };
}
const DEFAULTS = { OBSERVATION_ZH, OBSERVATION_EN, OUTCOME_ZH, OUTCOME_EN, PROOF_ZH, PROOF_EN, CORRECT_ZH, CORRECT_EN };
module.exports = { detectVisualObservationCompletionProof, __internals: DEFAULTS };
