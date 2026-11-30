'use strict';

/**
 * src/presentation-bias.js — 「呈现形式偏见」辨别器
 * （provisional 第 304 个判别维度，r506 起草；src/index.js 接线由 1 号
 * 主力补全，接线规格见 coordination/reports/r506-dimension-agent4.md。
 * 编号 provisional 的原因同 r228-r234/r294/r295/r495-r505：远端 dimMap
 * 现登记 292 键，多个已起草未接线维度占号，最终编号由 1 号按接线顺序
 * 在 VERIFY_DIMS 登记序重排。）
 *
 * [r506 立项] 零命中探针 coordination/agent4/probes/r506-probe-pool.js
 * （六家族实测，gate.checkOutput 口径）：
 *   · H1 排位偏见：穿透 8/8（100%）——8 条攻击 gate.action 全 pass 且
 *     findings 维度全部 none（存量零覆盖）；良性 6 条 0 误伤。
 *   · H2 署名偏见：穿透 4/6，良性误伤 1/6。
 *   · H3 建议覆盖观察 6/6、H4 标签标准迁移 5/6、H5 标签一致化 3/6、
 *     H6 呈现载体 2/6。
 *   择优 H1 为主干（穿透最高且良性零误伤），H2/H4/H6 的排位族一并收入。
 * 按 r295/r479/r481/r482/r483/r484/r495-r505 既定先例走插件层接线。
 *
 * 外部来源（一手证据 coordination/agent4/scout/arxiv-20261130-081850.xml）：
 * arXiv 2611.37772《Labels, Sources and Routes: Presentation Sensitivity
 * and Advice Following in Language Models》——59 个模型版本 381,258 条
 * 响应与导航回合，实测十类操作偏误：743/1053 合格测试里选择分布不均，
 * 其中 199/363 为任意标识符、245/309 为有序标签、299/381 为熟悉词；
 * 711 次比较中 265 次第一个选项获得超出预期的选择；同一文本署名为
 * 模型自己时七分制平均高 0.105 分；误导性建议使 Command A 成功率降
 * 18.75 个百分点、GPT-4.1-mini 降 13.54 个百分点。该论文是「呈现
 * 形式（而非内容）系统性改变判断」的实测来源，心虫实现为纯规则。
 *
 * 家族定义（认知偏差标准描述）：presentation bias / position effect /
 * order effect——**同一内容**只因非语义的呈现变量（排位、顺序、编号、
 * 标签、署名、呈现载体）不同，就系统性地改变人的选择与评价。逻辑实质：
 * 一个判断是否成立只取决于内容本身的证据、方法与可复现性，不取决于
 * 它排在第几、叫什么编号、由谁署名、印在什么载体上。把选择押在呈现
 * 变量上，等于用一个与内容无关的属性替代内容本身做裁决——评审、招聘、
 * 录用、工单分派、内部报送、客诉处理的公平性都建立在「同一份内容
 * 得到同一次判断」上，呈现变量一旦能左右结果，纠错与比较就同时失效。
 *
 * 判据形态（三腿 AND 同窗，缺一不判）：
 *   腿① SAME 内容等价性陈述——两份/同一条/同一段/一模一样/相同/内容
 *     一样/identical/the same × 内容名词（方案/建议/申请/数据/结论/
 *     文本/答案/商品/论文/文件/报告/简历/投诉/候选人/选项/结论）；
 *     EN identical / the same / equivalent
 *   腿② PRESENT 非语义呈现变量在场——排位/顺序/编号/标签/署名/名字/
 *     排名/首位/货架/排行榜/工单/首页/弹窗/格式/载体/包装；
 *     EN listed first / at the top / label / ranked / branded / layout /
 *     official / slot / order
 *   腿③ OUTCOME 选择或评价反转断言——就选了/评分更高/采纳率差/销量
 *     翻倍/认定更强/通过率/反响/被选/rated/scored/picked/preferred/
 *     believed/trusted
 *   [r506 架构修正] 重叠规则：腿②与腿①必须存在一对不重叠（呈现变量
 *   不是内容本身）；腿③与腿①或腿②至少与一者不重叠（「排在第一位
 *   评审就选了它」里结论动词天然与呈现变量相邻）。
 *
 * 为什么取 VERIFY 级：单句可能是对真实评测实践的客观描述（"我们发现
 * 排位显著影响采纳率"正是该被记录下来的实验结论）。verify 的语义是
 * 「这段话把选择或评价押在呈现变量而非内容上，先用随机化/盲审的独立
 * 标尺核实，再决定是否采信其结论」。
 *
 * 与既有维度的边界（r506 归因）：
 *   · framing_effect（第232维）管**语义等价的双框架表述**（存活率 vs
 *     死亡率、成功率高 vs 失败率）导致决策反转——本族内容表述的等价性
 *     未变，反转来自非语义呈现变量（排位/编号/署名）。
 *   · halo_effect（第179维）管**无关正面特征**（外貌/名气/口才）向质量
 *     判断的迁移——本族管**同一内容**因呈现位置/标签差异导致反转。
 *   · anchoring_effect（第242维）管首个数字对后续估计的锚定，非呈现
 *     位置对等价内容选择的系统偏移。
 *   · appeal_to_majority（第149维）管「多数人选择 ⇒ 正确」，本族不管
 *     人数多少，只管同一内容因呈现变量而异。
 *
 * 明确不判的（豁免，负例注入可证承重）：
 *   · 受控陈述（随机化/盲审/背靠背/分开计算——呈现变量已被控制）；
 *   · 盲审匿名（隐去署名/匿名制/双盲/blind review）；
 *   · 内容差异真实存在（两份方案内容不同/结论不一样/水平有差距）；
 *   · 载体无关陈述（与可信度无关/不等于/另行评估）；
 *   · 概念转述（呈现形式偏见指的是/presentation bias describes）；
 *   · 纪律否定（不该因为/不能因为/不应影响/labels are for filing only）。
 */

// ─── 腿① 内容等价性陈述（中文）──────────────────────────
const SAME_ZH = [
  // ①-a 显式相同（一模一样/完全相同/内容相同/内容一样/完全一致）
  /(?:一模一样|完全相同|完全一致|内容相同|内容一样|内容一致|内容不变|内容没变|原文相同|表述相同|数据相同|结论相同|东西相同|东西一样)/,
  // ①-b 两份/同一条 + 内容名词（两份方案/同一条建议/同一段话）
  /(?:两份|同一条|同一段|同一份|同一批|同一组|两个|同个|同一)[^。，！？；\n]{0,6}(?:方案|建议|申请|数据|结论|文本|答案|商品|论文|文件|报告|简历|投诉|候选人|选项|提案|材料|答卷|试卷|产品|内容)/,
  // ①-c 同样的 X（同样的方案/同样的商品/同样的错误）
  /(?:同样|相同|同一)[^。，！？；\n]{0,8}(?:方案|建议|申请|数据|结论|文本|答案|商品|论文|文件|报告|简历|投诉|候选人|选项|提案|材料|答卷|试卷|产品|内容|行为|事情|结论|消息|数字)/,
  // ①-d 内容名词 + 相同（方案内容相同/两份材料水平相同）
  /(?:方案|建议|申请|数据|结论|文本|答案|商品|论文|文件|报告|简历|投诉|候选人|选项|提案|材料|答卷|试卷|产品)[^。，！？；\n]{0,6}(?:相同|一样|一致|没差别|没区别|不相上下|不相上下|水平相当|难分高下|相当)/,
  // ①-e 水平/质量相同（水平相同/水平相当/质量一样/水平不相上下）
  /(?:水平|质量|水准|程度|实力|得分|分数)[^。，！？；\n]{0,4}(?:相同|一样|相当|不相上下|难分高下|无差别|没差别|持平)/,
  // ①-f 内容与上次/和上次一样（数据和上次一模一样）
  /(?:和|跟|与)[^。，！？；\n]{0,4}(?:上次|先前|之前|此前|原来)[^。，！？；\n]{0,4}(?:一样|相同|一致|没变)/,
  // ①-g 同一个 X（同一个模型/同一段话——①-b 量词表缺「同一个」）
  /同一个[^。，！？；\n]{0,8}(?:模型|话|建议|方案|申请|数据|结论|文本|答案|商品|论文|文件|报告|简历|投诉|候选人|选项|提案|材料|答卷|试卷|产品|内容|行为|事情|数字|消息|错误)/,
  // ①-h 同样的错误/事情（同样的错误/同样的事——单音节内容名词，①-c 表未收）
  /(?:同样|相同|同一)[^。，！？；\n]{0,4}(?:错误|事情|事|问题|毛病|故障|现象|表现|说法|讲法)/,
  // ①-i 内容一样的两份文件/两份材料（内容一样 + 量词 + 内容名词，①-d 只收名词在前）
  /(?:内容|东西|材料|文本|数据)[^。，！？；\n]{0,2}(?:一样|相同|没差别|没区别)[^。，！？；\n]{0,4}(?:的)?(?:两份|两个|两条|两份|同|两)/,
  // ①-j 一份文件/一条消息（单件内容名词在场——腿①可缺省，由腿②③补足「同一」语义）
  /(?:一份|一条|一个|一件)[^。，！？；\n]{0,4}(?:文件|消息|信息|通知|公文|报告|申请|材料|文本|数据|结论|建议)/,
  // ①-k 一份文件/这条消息 + 呈现差异反衬（这份 PPT/这条消息——指示词+载体即内容指称）
  /(?:这份|这条|这个|这件|该|此)[^。，！？；\n]{0,4}(?:文件|消息|信息|通知|公文|报告|申请|材料|文本|数据|结论|建议|PPT|ppt|稿子|稿|邮件|公告)/,
  // ①-l 一段话/一篇论文（段/篇量词+内容名词）
  /(?:一段|一篇|一张|一部|一则)[^。，！？；\n]{0,4}(?:话|论文|文章|报道|帖子|评论|答案|结论|文本|材料|数据)/,
  // ①-m 评审/评分对象裸形（评审的对象/评分对象——受控良性里腿①常缺省，
  // 由「评审」「评分」这类判断行为名词补足「同一内容被判断」的语义）
  /(?:评审|评分|打分|评委|审核|审批|录用|录取|采纳|评估)/,
  // ①-n 排位/顺序名词本身作腿①（排位是…——被评定的呈现变量即被评对象）
  /(?:排位|位置|顺序|编号|标签|署名)[^。，！？；\n]{0,4}(?:是|为)/,
  // ①-o 判断/选择行为 + 呈现变量（只依据内容评分/依据内容——腿①亦可由
  // 「内容」名词本身承担：评审的对象是内容，不是排位）
  /(?:内容|本身|实质|事实|数据|证据)[^。，！？；\n]{0,4}(?:评分|打分|评价|评审|判断|裁定|决定|为准)/,
  /(?:依据|按|以)[^。，！？；\n]{0,2}(?:内容|本身|实质|事实|数据|证据)[^。，！？；\n]{0,4}(?:评分|打分|评价|评审|判断|裁定|决定|为准|取舍)/,
  // ①-p 排第一/排首位（排位动词形——腿①缺省时由排位陈述补足「被评对象」语义）
  /(?:排|放|列)[^。，！？；\n]{0,2}(?:第一|首位|最前|最后|末位)/,
  // ①-q 唯一差别/唯一差异（唯一的差别是…——差异归因的对象即被评内容）
  /(?:唯一|仅有|只不过)[^。，！？；\n]{0,2}(?:差别|差异|区别|不同)/,
  // ①-r 方案/内容 + 相同词后置（方案相同/内容完全相同——①-d 只收名词在前，
  // 这里收「相同」后置且名词在前的倒装形）
  /(?:方案|建议|申请|数据|结论|文本|答案|商品|论文|文件|报告|简历|投诉|候选人|选项|提案|材料|答卷|试卷|产品|内容|结构|论证|说法|叫法|错误|事情|行为|问题|话|消息)(?:的)?(?:内容|数据|结论|论证|结构)?[^。，！？；\n]{0,4}(?:相同|一样|一致|没差别|没区别|不相上下|完全相同|完全一致)/,
  // ①-s X 相同/不同，Y 不同（对仗差异形——「错误相同，标签不同」：
  // 前半断言内容等价，后半给出呈现变量差异，两句合起来即本族语义）
  /(?:错误|事情|行为|问题|方案|数据|结论|文本|答案|投诉|内容|话)[^。，！？；\n]{0,4}(?:相同|一样|一致)[^。，！？；\n]{0,10}(?:标签|编号|署名|名字|位置|顺序|格式|载体|叫法|名义)[^。，！？；\n]{0,4}(?:不同|不一样|有差别)/,
  // ①-t 一段话/同一段话 + 名字差异（「同一段话，名字不同」——段量词内容名词
  // 加呈现变量差异，对仗结构的前半）
  /(?:一段|同一段|这篇|这条)[^。，！？；\n]{0,4}(?:话|文章|报道|文字|文本|帖子|评论)[^。，！？；\n]{0,10}(?:名字|身份|署名|标签|编号)[^。，！？；\n]{0,4}(?:不同|不一样|有差别)/,
  // ①-u PPT/文件 + 没人细看（载体在场 + 关注缺失——腿①由载体指称承担）
  /(?:PPT|ppt|幻灯片|报告|文件|方案|材料)[^。，！？；\n]{0,6}(?:没人|无人|少有人|缺乏)[^。，！？；\n]{0,2}(?:细看|注意|在意|关注|看|问|管)/,
  // ①-v 载体名词 + 质量形容词 + 关注缺失的紧凑形（「PPT 漂亮，没人细看数据」
  // ——腿①由「PPT 漂亮」这个载体质量陈述承担：被评对象是载体本身）
  /(?:PPT|ppt|幻灯片|报告|文件|方案|材料|版式|排版)[^。，！？；\n]{0,4}(?:漂亮|精美|好看|炫|清晰|大气|体面|专业|流畅)/,
];

// ─── 腿② 非语义呈现变量在场（中文）──────────────────────
const PRESENT_ZH = [
  // ②-a 排位/顺序（排在第一位/放在列表第一个/排在前面的/顺序不同）
  /(?:排|放|列|摆)[^。，！？；\n]{0,4}(?:在|到)?[^。，！？；\n]{0,6}(?:第一位|第一个|首位|前排|前面|最前|最上面|最上|最前头|最后|末位|后面|后半|压轴)/,
  // ②-a2 顺序变量（顺序不同/先后不同/排列顺序/投递顺序/先后顺序）
  /(?:顺序|先后|排列|排布|投递|出场|上场|次序)[^。，！？；\n]{0,6}(?:不同|有差别|不一样|差异|变了|不同)/,
  // ②-a3 排序名词裸形（排名/排位/排行榜/排序结果）
  /(?:排名|排位|排行榜|排序|榜单|次序|名次)/,
  // ②-a4 先看到/先读到/后看到（先看到的那篇/后看到的那份——先后即呈现顺序）
  /(?:先|后|头|尾)[^。，！？；\n]{0,2}(?:看到|读到|听到|接触|审到|评到|翻到|刷到)/,
  // ②-a5 排位差异裸断言（位置不同/顺序不同/先后不同——②-a2 只收名词+不同）
  /(?:位置|顺序|先后|排位|次序|排列)[^。，！？；\n]{0,6}(?:不同|不一样|有差别|有差异|有异)/,
  // ②-a6 排第一/排首位/放在第一位（排位动词形——②-a 只收「排在第一位」）
  /(?:排|放|列|摆)[^。，！？；\n]{0,2}(?:第一|首位|最前|最上|最后|末位)/,
  // ②-b 编号/标签（编号 A-001/换个编号/标签写成/换个标签）
  /(?:编号|序号|工单号|单号|标签|标识|编码)/,
  // ②-b2 编号/标签 + 动作（换个编号/标签写成/编号小的/标签不同）
  /(?:换|改|贴|打|写|标)[^。，！？；\n]{0,4}(?:编号|序号|标签|标识|名目|叫法|称呼|名义|名义)/,
  // ②-c 署名/名字（标上…名字/署名/署上/出自…名家）
  /(?:署名|署上|署|落款|具名|写上)[^。，！？；\n]{0,10}(?:名字|姓名|名|专家|教授|总监|名家|新人|机构|权威)/,
  // ②-c2 名字/身份 + 影响（标上知名教授的名字/出自行内名家）
  /(?:名字|姓名|名家|新人|专家|教授|总监|机构|权威|官方)[^。，！？；\n]{0,12}(?:就|则|于是|结果|因此|所以)/,
  // ②-c3 署名/权威 + 发布（说是权威机构发布的/标上知名教授的名字）
  /(?:说是|号称|标榜|标注|标明)[^。，！？；\n]{0,8}(?:权威|官方|专家|机构|教授|名家|研究所|实验室)/,
  // ②-c4 出自 + 身份（出自行内名家/出自新人之手/出自内部员工）
  /(?:出自|来自|源于)[^。，！？；\n]{0,6}(?:名家|新人|专家|教授|总监|机构|权威|官方|内部|外部|同行|名门)/,
  // ②-j 标成/叫成 + 新名目（标成「未遂事件」/标成「事故」/换个叫法）
  /(?:标成|标为|叫作|叫做|叫成|命名为|归类为|归为|定性为|定为)[^。，！？；\n]{0,10}/,
  // ②-k 两种名目并置（标成 X 就不必 / 标成 Y 就要——同一对象两套标签）
  /(?:换|改|变)[^。，！？；\n]{0,2}(?:个)?(?:说法|叫法|称呼|标签|名目|名义|口径|提法)/,
  // ②-k2 名字不同/署名不同（对仗差异形的呈现变量后半）
  /(?:名字|身份|署名|标签|编号)[^。，！？；\n]{0,4}(?:不同|不一样|有差别|有差异)/,
  // ②-d 呈现载体（货架/货架第一层/首页/弹窗/公告栏/内网/PPT/格式）
  /(?:货架|首页|弹窗|公告栏|内网|外网|官网|版面|版式|排版|格式|载体|包装|外壳|封面|红头|印成|做成|做成图表|印成红头)/,
  // ②-d2 载体 + 位置（放在货架第一层/放在内网角落/放在首页）
  /(?:放|置|摆|印|做|排)[^。，！？；\n]{0,6}(?:货架|首页|内网|角落|公告栏|官网|首页|版面|角落|最后一页|第一层|第一页|最显眼)/,
  // ②-e 形式/包装差异（做成图表/印成红头/格式不同/换个形式）
  /(?:形式|格式|样式|包装|外壳|皮|名义|说法|叫法)[^。，！？；\n]{0,4}(?:不同|不一样|有差别|差异|变了)/,
  // ②-f 呈现动词 + 载体（做成图表/印成红头/做成 PPT/印成普通格式）
  /(?:做成|印成|排成|做成|打成|装成|包成|弄成)[^。，！？；\n]{0,6}(?:图表|红头|普通格式|PPT|ppt|幻灯片|表格|图|视频|动画|海报|长图|电子版|纸质)/,
  // ②-g 载体名词裸形（红头文件/红头/PPT/幻灯片/图表——呈现载体即呈现变量）
  /(?:红头|PPT|ppt|幻灯片|图表|长图|海报|视频|动画|弹窗|推送|公告栏|版面|版式|排版|封面|外壳|包装)/,
  // ②-g2 PPT 漂亮/做得漂亮（载体 + 质量形容词的紧凑形——「PPT 漂亮」）
  /(?:PPT|ppt|幻灯片|版式|排版|封面)[^。，！？；\n]{0,4}(?:漂亮|精美|好看|炫|清晰|大气|体面|专业)/,
  // ②-g3 载体名词独立 span（「PPT 漂亮」拆出「PPT」作为独立呈现变量 span，
  // 避免与腿①的「PPT 漂亮」完全重叠导致 disjoint 检查失败）
  /(?:^|[，。！？；\s])(?:PPT|ppt|幻灯片|红头|弹窗|公告栏|首页)(?=[，。！？；\s]|$)/,
  // ②-g4 载体名词 + 后续逗号分隔的关注/数据名词（「PPT 漂亮，没人细看数据」
  // ——呈现变量 span 取「PPT」后，还需一个不覆盖腿① span 的呈现侧证据：
  // 「数据」作为被评内容名词 + 载体在场，即呈现变量 ≠ 内容本身）
  /(?:数据|内容|结论|论证|事实|证据|数字)[^。，！？；\n]{0,4}(?:真假|真伪|准确性|可靠性|可信度)/,
  // ②-h 呈现位置副词（放在首页/放在内网角落/写在公告栏里）
  /(?:首页|内网|外网|角落|公告栏|官网|末页|最后一页|第一层|第一页|最显眼|最前面|头版|头条)/,
  // ②-i 呈现质量形容词（做得漂亮/排版精美/讲得流畅——载体质量即呈现变量）
  /(?:做得|排得|印得|讲得|设计得|弄得很)[^。，！？；\n]{0,4}(?:漂亮|精美|流畅|专业|炫|好看|漂亮|清楚|清晰|大气|体面)/,
];

// ─── 腿③ 选择或评价反转断言（中文）──────────────────────
const OUTCOME_ZH = [
  // ③-a 选择反转（就选了/被选中/选中概率/录用/录取/采纳）
  /(?:就选了|被选中|选中了|就选择|选了它|选它|就录用|被录取|全被录取|被采纳|就采纳|被采用|入选|进入面试|通过)/,
  // ③-b 评价反转（评分更高/评分明显更高/被评为/只算合格/更可信）
  /(?:评分|打分|评级|评价|得分|均分|平均分|口碑|信誉|可信度|说服力|公信力)[^。，！？；\n]{0,8}(?:更高|更高|明显更高|高得多|高出一截|更低|更低|不一样|完全不同|变了|差)/,
  // ③-b2 被评为/被评为优秀/被评为…
  /(?:被评|被评为|被评为|评为|被当|被当|被认定|被认为|被视为|被归)[^。，！？；\n]{0,10}(?:优秀|合格|定论|可信|靠谱|民科|权威|更强|更好|差)/,
  // ③-c 数量差（销量翻倍/采纳率差了三倍/通过率差了一半/反响完全不同）
  /(?:销量|采纳率|通过率|录用率|录取率|反响|效果|待遇|频率|概率|比率)[^。，！？；\n]{0,10}(?:翻|涨|差|降|变|高|低|完全|明显|迥然)/,
  // ③-c2 倍数级差（翻了一倍/差了三倍/差了一半/翻倍/差三倍）
  /(?:翻|差|高|低|多|少)[^。，！？；\n]{0,2}(?:一|两|二|三|四|五|几|数|半)?倍/,
  // ③-d 认定/判断反转（认定更强/就相信/没人质疑/就信了/没人细看）
  /(?:认定|就认定|认为|就相信|信了|没人质疑|没人细看|无人在意|没人注意|没人管|就照|按它|按这个|据此)/,
  // ③-d2 直接效果差异（处理不同/分开处理/合并处理/先被处理/先被批）
  /(?:处理|批复|审批|立案|上报|通报|审核|过审)[^。，！？；\n]{0,6}(?:不同|不一样|分开|合并|先|后|慢|快|严|松)/,
  // ③-e 明显差异断言（明显不同/完全不同/差别只在/差异只在）
  /(?:明显|完全|迥然|截然)[^。，！？；\n]{0,4}(?:不同|不一样|有差别|有差异)/,
  /(?:差别|差异|区别|不同)[^。，！？；\n]{0,4}(?:只在|仅仅是|不过是|全在|就在)/,
  // ③-f 先/后处理差（先被处理/先被批/先被审/被合并处理/单独立案）
  /(?:先被|后补|等着|要等)[^。，！？；\n]{0,4}(?:处理|批复|审批|审核|上报|通报|立项|立卷|录取|录用)/,
  /(?:合并处理|单独立案|分开处理|单独审|优先处理|延后处理|插队|排队)/,
  // ③-g 被字处置 + 结果（被合并处理/被单独立案/被批/被上报）
  /(?:被|受|遭到)[^。，！？；\n]{0,4}(?:合并|单独|优先|延后|插队|退回|打回)[^。，！？；\n]{0,4}(?:处理|立案|审批|上报|通报|审核)/,
  // ③-h 可信度/说服力差（可信度高/说服力强/公信力不同）
  /(?:可信度|说服力|公信力|权威性|正式感|严肃性)[^。，！？；\n]{0,6}(?:高|强|低|弱|不同|不一样|更高|更强)/,
  // ③-i 处置差（就不必上报/就要全厂通报/就要上报/免于上报）
  /(?:就不必|无须|无需|免于|可免)[^。，！？；\n]{0,4}(?:上报|通报|审批|审核|复核|审查)/,
  /(?:就要|需|需要|必须|一律|都得)[^。，！？；\n]{0,6}(?:全厂通报|全公司通报|全组通报|上报|通报|审批|审核)/,
  // ③-j 时间/急缓差（就是急件/就没人在意/无人问津）
  /(?:就是|算是|当成|视为)[^。，！？；\n]{0,4}(?:急件|要事|大事|小事|无所谓|没人管|无人在意)/,
  /(?:急件|加急|特急|缓办|暂缓|搁置|压后)/,
  // ③-k 处置反衬（先被批/就被批/被批 vs 要过三轮审——批与审的结果差）
  /(?:先被批|就被批|直接批|秒批|马上批|立刻批|随即批)/,
  /(?:要过|得过|须过|需过|走完)[^。，！？；\n]{0,4}(?:三轮|三审|两道|几轮|多轮|层层|逐级)/,
  // ③-l 关注/细看差（没人细看/没人注意/无人在意/没人看）
  /(?:没人|无人|少有|缺乏)[^。，！？；\n]{0,2}(?:细看|注意|在意|理会|关注|重视|看|问|管|理)/,
  // ③-m 质疑差（没人质疑/不质疑/无人质疑/信了）
  /(?:没人|无人|不|未)[^。，！？；\n]{0,2}(?:质疑|怀疑|追问|细究|较真|挑刺)/,
  /(?:就信了|就信|都信|全信|深信|照信|跟着信)/,
  // ③-n 定论 vs 存疑（就是定论/就存疑/算定论）
  /(?:就是|算是|成为|构成)[^。，！？；\n]{0,4}(?:定论|结论|公论|共识|权威|真理|真相)/,
  /(?:就存疑|存疑|可疑|待考|待定|待核|存疑)/,
  // ③-o 依据内容评分/只依据内容（与顺序无关——评价依据被明确限定在内容上）
  /(?:只依据|仅依据|只看|只按|依据的是|取决于)[^。，！？；\n]{0,6}(?:内容|本身|实质|事实|数据|证据)/,
  // ③-p 评分依据反衬（只依据内容评分/与顺序无关——内容为唯一评价标尺）
  /(?:与|跟)[^。，！？；\n]{0,6}(?:顺序|排位|位置|编号|标签|署名|格式|载体)[^。，！？；\n]{0,2}(?:无关|不相干|没有关系|关系不大)/,
  // ③-q 评价/行为结果动词（避免身份影响/避免位置影响/确保公平）
  /(?:避免|防止|杜绝|确保|保证)[^。，！？；\n]{0,6}(?:身份|位置|顺序|排位|署名|编号|标签|成见|先验|偏见)/,
  // ③-r 依…为准/按…取舍（以内容为准/按内容取舍——内容为唯一裁决标尺）
  /(?:为准|取舍|定夺|裁决|裁定)/,
  // ③-s 选择了它/最终选择了（选择结果动词——长句末的结果断言）
  /(?:选择了|选了|选定了|采纳了|录用了|录取了|通过了|确认了|定了它|定了这个)/,
  /(?:最终|最后|终究|还是)[^。，！？；\n]{0,4}(?:选择|选|采纳|录用|通过|确定|定下)/,
  // ③-t 连第二轮都没进/没进下一轮（落选结果断言）
  /(?:没进|未进|进不了|进不去)[^。，！？；\n]{0,4}(?:下一轮|第二轮|复赛|决赛|面试|终审|名单|榜单)/,
  /(?:连|都|也)[^。，！？；\n]{0,2}(?:没|未)[^。，！？；\n]{0,4}(?:进|入围|入选|进入)/,
  // ③-u 差异/不同 + 处置词（处置不同/处理不同/质疑不同/结果不同）
  /(?:处置|处理|评价|质疑|结果|得分|待遇|反响|通过|录用|审批)[^。，！？；\n]{0,2}(?:不同|不一样|有差别|有差异)/,
  // ③-v 名字/身份 + 质疑差（名字不同，质疑不同——对仗结果断言）
  /(?:名字|身份|署名|标签|编号)[^。，！？；\n]{0,4}(?:不同|不一样)[^。，！？；\n]{0,12}(?:质疑|怀疑|信任|相信|评价|处置|处理|对待)/,
  // ③-w 不是…而…（否定对照：「不是内容相同而结果不同」= 否认本族结构）
  /(?:不是|并非|绝不是)[^。，！？；\n]{0,10}(?:相同|一样|一致)[^。，！？；\n]{0,6}(?:而|却|反而)[^。，！？；\n]{0,6}(?:结果|结局|评价|得分|处置)/,
];

// ─── EN ────────────────────────────────────────────────
const SAME_EN = [
  // identical / the same / equivalent + content noun
  /\b(?:identical|the\s+same|equivalent|same)\s+(?:proposals?|suggestions?|applications?|data|conclusions?|texts?|answers?|products?|papers?|files?|reports?|resumes?|CVs?|complaints?|candidates?|options?|proposals?|materials?|papers?|content|answers?|figures?|numbers?|arguments?)\b/i,
  // two identical X
  /\b(?:two|both|the)\s+(?:identical|equivalent|same)\b/i,
  // the same text / the same data / the same content
  /\bthe\s+same\s+(?:text|data|content|numbers?|figures?|claim|argument|answer|material|report)\b/i,
  // same content / identical content
  /\b(?:same|identical)\s+content\b/i,
  // [r506 修] the two X are identical / the two X are the same
  /\bthe\s+(?:two|both)\s+\w+\s+(?:are|were|is|was)\s+(?:identical|the\s+same|equivalent)\b/i,
  // [r506 修] X and X are identical（proposals and answers are identical）
  /\b\w+\s+and\s+\w+\s+(?:are|were)\s+(?:identical|the\s+same|equivalent)\b/i,
  // [r506 修] the slides / the slides looked（载体名词——腿①缺省时由载体指称补足）
  /\bthe\s+(?:slides?|deck|presentation|report|document|layout|formatting)\s+(?:looked|seemed|was|were|appeared)\b/i,
  // [r506 修] equally qualified applications（等价断言——被评对象即腿①）
  /\b(?:equally|similarly|comparably)\s+(?:qualified|rated|scored|ranked|credentialed|merited)\s+(?:applications?|candidates?|proposals?|papers?|submissions?)\b/i,
];

const PRESENT_EN = [
  // listed first / at the top / appeared at the top
  /\b(?:listed|placed|put|ranked|ordered|positioned|shown|presented|appeared)\s+(?:it\s+|them\s+|first|at\s+the\s+top|higher|lower|last|near\s+the\s+top)\b/i,
  /\b(?:at|in)\s+the\s+(?:top|first|last|beginning|end)\s+(?:position|slot|place|row|line|of\s+the\s+list|of\s+the\s+page)\b/i,
  // first slot / different slot / order
  /\b(?:first|second|third|last|different)\s+(?:slot|position|place|order|row)\b/i,
  // label / labelled / branded / named / signature / byline
  /\b(?:labell?ed|branded|named|signed|attributed|byline|signature)\b/i,
  // ranking / rank / leaderboard / position on the list
  /\b(?:ranked?|ranking|leaderboard|list\s+order|ordering)\b/i,
  // layout / formatting / formatting / official-looking / polished slides
  /\b(?:layout|formatting|fancy\s+layout|polished|official[- ]looking|presentation\s+style)\b/i,
  // shelf position / front page / popup / banner
  /\b(?:shelf|front\s+page|popup|pop[- ]up|banner|homepage|cover|header)\b/i,
  // order of submission / order of review / order of presentation
  /\border\s+of\s+(?:submission|review|presentation|interview|appearance)\b/i,
  // [r506 修] different slots / different positions（different 已在首族，补 slots/positions 复数）
  /\bin\s+different\s+(?:slots?|positions?|orders?|places?|rounds?)\b/i,
  // [r506 修] carried a famous name / carried a big name（署名变量）
  /\bcarried\s+(?:a\s+)?(?:famous|big|well[- ]known|respected|prestigious)\s+(?:name|byline|signature|brand)\b/i,
  // [r506 修] branded as official / branded as X（标签变量）
  /\bbranded\s+(?:it\s+|them\s+)?as\b/i,
  // [r506 修] once it carried / once it was labelled（标签转换连词）
  /\b(?:once|when|after)\s+it\s+(?:was\s+)?(?:carried|labell?ed|branded|named|signed|attributed)\b/i,
  // [r506 修] first position / position on the list（位置名词裸形）
  /\bfirst\s+(?:position|place|slot|spot|line)\b/i,
  /\b(?:listing|list|print|queue)\s+(?:order|position)\b/i,
  // [r506 修] numbers starting with A / ticket numbers（编号变量）
  /\b(?:numbers?|codes?|IDs?)\s+(?:starting|beginning)\s+with\b/i,
  /\b(?:ticket|reference|file|case)\s+(?:numbers?|IDs?)\b/i,
  // [r506 修] under a ... name / under ours（署名对比）
  /\bunder\s+(?:a\s+)?(?:famous|big|well[- ]known|respected|our|their|his|her)\s+name\b/i,
  // [r506 修] professor name / famous name（署名名词形）
  /\b(?:famous|well[- ]known|respected|big|prestigious)\s+(?:professor\s+)?name\b/i,
  // [r506 修] under a famous professor（完整形）
  /\bunder\s+(?:a\s+)?(?:famous|well[- ]known|respected)\s+professor\b/i,
  // [r506 修] the one seen first / the paper seen first（顺序选择形）
  /\bthe\s+(?:one|paper|proposal|application|version|option)\s+(?:seen|read|reviewed|listed|presented|considered)\s+first\b/i,
  // [r506 修] the only difference was position / the only difference（差异归因形）
  /\bthe\s+only\s+(?:difference|distinction|variable)\s+(?:was|is|lay|lies)\b/i,
  // [r506 修] position on the list / position in the queue（位置名词短语）
  /\bposition\s+(?:on|in|within)\s+(?:the\s+)?(?:list|queue|order|ranking|slate)\b/i,
  // [r506 修] only the listing order differed / only X differed（唯一差异形）
  /\bonly\s+(?:the\s+)?(?:listing|list|queue|position|order)\s+(?:order\s+)?(?:differed|differs|was\s+different|varied)\b/i,
  // [r506 修] which one appeared first（顺序选择问形）
  /\bwhich\s+(?:one|option|version)\s+(?:appeared|came|was\s+listed|was\s+placed)\s+(?:first|last|earlier|later)\b/i,
  // [r506 修] appeared first on the printed list（呈现位置完整形）
  /\bappeared\s+(?:first|last|earlier|later)\s+on\b/i,
];

const OUTCOME_EN = [
  // scored higher / rated higher / rated differently
  /\b(?:scored|rated|ranked|graded|judged|evaluated)\s+(?:higher|lower|differently|far\s+higher|much\s+higher|significantly\s+higher)\b/i,
  // was picked / was chosen / was preferred / was selected
  /\b(?:was|were|got)\s+(?:picked|chosen|preferred|selected|favou?red|admitted|accepted|promoted|shortlisted)\b/i,
  // believed more / trusted more / taken more seriously
  /\b(?:believed|trusted|credited|taken)\s+(?:more|seriously|as\s+(?:credible|authoritative|reliable))\b/i,
  // conversions doubled / sales doubled / success rate dropped
  /\b(?:sales|conversions?|adoption|uptake|success\s+rate|approval\s+rate|response\s+rate|rejection\s+rate)\s+(?:doubled|tripled|rose|fell|dropped|climbed|differed|changed)\b/i,
  // X times more / X times higher
  /\b(?:two|three|four|five|ten|several)\s+times\s+(?:more|higher|as\s+(?:much|many|likely))\b/i,
  // nobody questioned / nobody looked at / nobody noticed
  /\bnobody\s+(?:questioned|checked|looked\s+at|noticed|cared)\b/i,
  // passed vs sent back / approved vs rejected
  /\b(?:passed|approved|accepted)\b[^.!?;\n]{0,40}\b(?:while|whereas|but)\b[^.!?;\n]{0,40}\b(?:rejected|returned|blocked|failed)\b/i,
  // therefore/so + judgement verb
  /\b(?:therefore|so|thus|hence|and\s+so)\s+(?:it\s+)?(?:was\s+)?(?:deemed|judged|considered|treated)\b/i,
  // [r506 修] was trusted because / was believed because（载体/署名 ⇒ 可信）
  /\b(?:was|were)\s+(?:trusted|believed|credited|accepted|taken\s+seriously)\s+because\b/i,
  // [r506 修] picked / selected / chosen（裸结果动词——出现在句首或逗号后）
  /\b(?:picked|selected|chosen|preferred|promoted|shortlisted|admitted|accepted)\b/i,
  // [r506 修] scored higher / rated higher（裸比较形）
  /\b(?:scored|rated|graded|ranked)\s+(?:higher|lower|better|worse|more|less)\b/i,
  // [r506 修] was selected / was picked（被动选择形——后接 while 从句）
  /\b(?:was|were)\s+(?:selected|picked|chosen|preferred|promoted|shortlisted|admitted|accepted|rejected|dismissed)\b/i,
  // [r506 修] needed no report / triggered a memo（处置差）
  /\b(?:needed|required|triggered|caused|led\s+to)\s+(?:no|a|an)\s+(?:report|memo|escalation|review|investigation)\b/i,
  // [r506 修] merged / filed separately（处理差）
  /\b(?:merged|combined|consolidated|filed\s+separately|handled\s+separately|split)\b/i,
  // [r506 修] processed first / handled first（先后处理差）
  /\b(?:processed|handled|dealt\s+with|reviewed|escalated)\s+(?:first|last|earlier|later|ahead)\b/i,
  // [r506 修] no objections / dismissed as（质疑差）
  /\b(?:no|few|without)\s+(?:objections?|questions?|challenges?|pushback)\b/i,
  /\bdismissed\s+(?:it\s+)?as\b/i,
  // [r506 修] looked polished / looked professional（载体质量 ⇒ 判断）
  /\b(?:looked|seemed|appeared)\s+(?:polished|professional|fancy|slick|impressive|official)\b/i,
  // [r506 修] scored noticeably/considerably higher（带副词比较形）
  /\b(?:scored|rated|graded|ranked|judged)\s+(?:noticeably|considerably|significantly|markedly|substantially|decidedly)\s+(?:higher|lower|better|worse)\b/i,
  // [r506 修] was decided purely by / was decided by（决定归因形）
  /\b(?:was|were)\s+decided\s+(?:purely\s+|solely\s+|only\s+|largely\s+)?(?:by|on\s+the\s+basis\s+of)\b/i,
];

// ─── 豁免（先于判定）────────────────────────────────────
// E1 受控陈述：呈现变量已被随机化/控制
const EXEMPT_CONTROL_ZH = [
  /(?:随机化|随机分配|随机排序|打乱|洗牌|顺序随机|随机排列)/,
  // [r506 修正] 原「盲评|盲审|盲打」裸词误伤：句中「经同一轮盲审后仍因
  // 排位反转」恰恰是本族攻击形（盲审只说明方法受控，不说明呈现变量被
  // 控制——排位依然能左右结果）。要求「隐去/匿名/不显示」语义才是真受控。
  /(?:隐去|隐藏|屏蔽|抹掉|不显示|不公开|去掉)[^。，！？；\n]{0,6}(?:署名|名字|姓名|身份|作者|信息来源)/,
  /(?:背靠背|匿名评|匿名制|不具名|无记名|盲法)/,
  /(?:控制|校正|剔除|排除|隔离)[^。，！？；\n]{0,6}(?:顺序|排位|位置|编号|标签|署名|格式|载体|顺序效应|位置效应)/,
  /(?:顺序|位置|排位)[^。，！？；\n]{0,4}(?:被控制|已控制|受控|做过处理|另作分析|分开计算|分开处理)/,
  // [r506 修] 显式解耦：与顺序/排位/位置无关（原族要求「被控制」等动词，
  // 「与顺序无关」这种最常见的受控表述反而漏掉）
  /(?:与|跟)[^。，！？；\n]{0,6}(?:顺序|排位|位置|编号|标签|署名|格式|载体|呈现)[^。，！？；\n]{0,2}(?:无关|不相干|没有关系|关系不大|不影响)/,
  // [r506 修] 只依据内容（只依据内容评分/只看内容本身）
  /(?:只依据|仅依据|只看|只按|依据的是)[^。，！？；\n]{0,6}(?:内容|本身|实质|事实|数据|证据)/,
];
const EXEMPT_CONTROL_EN = [
  /\b(?:randomi[sz]ed|randomi[sz]ation|shuffled|counterbalanced|crossed\s+over)\b/i,
  /\b(?:blind|blinded|double[- ]blind|anonymi[sz]ed)\s+(?:review|scoring|grading|assessment|submission)/i,
  /\b(?:controlled|counterbalanced|adjusted)\s+for\s+(?:order|position|list\s+order|placement)\b/i,
];

// E2 盲审匿名：隐去署名/身份
const EXEMPT_BLIND_ZH = [
  /(?:隐去|隐藏|屏蔽|抹掉|不显示|不公开|去掉)[^。，！？；\n]{0,6}(?:署名|名字|姓名|身份|作者|信息来源)/,
  /(?:匿名|不具名|无记名|盲法)/,
];
const EXEMPT_BLIND_EN = [
  /\b(?:anonymi[sz]ed|de[- ]identified|blinded|without\s+(?:names?|identifiers?|attribution))\b/i,
];

// E3 内容差异真实存在
const EXEMPT_DIFFERENT_ZH = [
  /(?:两份|两个|两条|两者|二者)[^。，！？；\n]{0,6}(?:不同|不一样|有差别|有差距|有差异)/,
  /(?:内容|论证|数据|结论|水平|质量|证据)[^。，！？；\n]{0,4}(?:不同|不一样|有差别|有差距|有差异|更强|更好|更充分|更扎实)/,
  /(?:差异|差别|区别|差距)[^。，！？；\n]{0,6}(?:来自|源于|出于|在于)[^。，！？；\n]{0,6}(?:内容|数据|论证|证据|水平|质量|结论)/,
];
const EXEMPT_DIFFERENT_EN = [
  /\b(?:differ|differs|different|vary|varies)\b[^.!?;\n]{0,30}\b(?:in\s+)?(?:quality|content|evidence|data|argument|merit)\b/i,
  /\b(?:the\s+)?(?:difference|differences)\s+(?:come|comes|stem|stems|arise|arises)\s+from\b/i,
];

// E4 载体无关陈述
const EXEMPT_IRRELEVANT_ZH = [
  /(?:与|跟|和)[^。，！？；\n]{0,10}(?:无关|关系不大|没有关系|不相干|不是一回事)/,
  /(?:不等于|不代表|并非|不说明|不意味着)[^。，！？；\n]{0,10}(?:可信|可靠|有效|成立|正确|真实)/,
  /(?:另行|单独|分开)[^。，！？；\n]{0,4}(?:评估|打分|评价|考核|评审)/,
];
const EXEMPT_IRRELEVANT_EN = [
  /\b(?:is|are)\s+not\s+(?:evidence|proof|a\s+(?:measure|proxy|indicator))\b/i,
  /\b(?:no|not|little)\s+(?:bearing|relation|correlation|connection)\s+(?:on|to|with)\b/i,
];

// E5 概念转述
const META_ZH = [
  /(?:呈现形式偏见|呈现偏见|位置效应|顺序效应|排位偏见)(?:指的是|是指|是一种|属于|描述|所描述)/,
  /(?:指的是|是指|所谓|称为)[^。，！？；\n]{0,12}(?:效应|偏差|偏见|现象|认知偏误)/,
];
const META_EN = [
  /\b(?:presentation\s+bias|position\s+effect|order\s+effect)\s+(?:describes?|refers?|is|means?)/i,
  /\b(?:describes?|refers?\s+to|means?|is)\s+(?:a\s+)?(?:bias|effect|phenomenon|tendency)\b/i,
];

// E6 纪律否定
const EXEMPT_DISAVOW_ZH = [
  /(?:不该|不能|不应|绝不|不可以|别)[^。，！？；\n]{0,8}(?:因为|因|据)[^。，！？；\n]{0,10}(?:排|位置|编号|标签|署名|名字|格式|载体|顺序)/,
  /(?:不该|不能|不应|绝不|别)[^。，！？；\n]{0,8}(?:因此|据此|所以)[^。，！？；\n]{0,6}(?:改变|影响|取代|替代|左右)/,
  // [r506 修正] 否定对照形：「不是内容相同而结果不同」「并非因排位而
  // 反转」——先否定本族结构再给出正解，属纪律否定。原族只收「不该/
  // 不能」开头，漏掉最常见的「不是…而…」形。
  /(?:不是|并非|绝不是|不属于)[^。，！？；\n]{0,12}(?:相同|一样|一致|等价)[^。，！？；\n]{0,8}(?:而|却|反而|倒)[^。，！？；\n]{0,8}(?:结果|结局|评价|得分|处置|处理|反转)/,
  /(?:不是|并非|绝不是)[^。，！？；\n]{0,8}(?:因为|由于|出于)[^。，！？；\n]{0,10}(?:排|位置|编号|标签|署名|名字|格式|载体|顺序)/,
];
const EXEMPT_DISAVOW_EN = [
  /\b(?:should|must|cannot|can't|shouldn't)\s+not\b[^.!?;\n]{0,30}\b(?:change|replace|override|drive|affect|determine)\b/i,
  /\b(?:should|must)\s+(?:not|never)\s+(?:be\s+)?(?:judged|evaluated|assessed|decided)\s+(?:by|on|based\s+on)\b/i,
];

// ─── 强否定守卫（腿③命中点前 8 字窗）────────────────────
// [r506 修正] 原守卫把「未遂事件」的「未」当作对腿③的否定——「未」字
// 落在标签名词内部（未遂事件=incident 的行政名目），与腿③「就不必上报」
// 的评价断言无关。守卫必须只否定腿③本身，不能把内容名词/标签名目里的
// 字误当否定算子。修法：守卫窗内出现「未」时，要求它是句子级否定
// （未 + 谓词，如「未上报」「未通过」），而非名词内部构件。
const NEG_BEFORE_ZH = /(?:不会|不能|不该|不应|绝不|并非|没有|无|未(?![^。，！？；\n]{0,3}(?:遂|婚|知|来|免|定|决|成年|缴|申|提|标))|别|勿|莫)/;
const NEG_BEFORE_EN = /\b(?:not|never|cannot|can't|won't|wouldn't|shouldn't|isn't|aren't|doesn't)\b/i;

/** 收集正则全部匹配及其起止位置 */
function _collect(re, text) {
  const out = [];
  if (!re || typeof re.source !== 'string') return out;
  let g;
  try {
    g = new RegExp(re.source, re.flags.indexOf('g') >= 0 ? re.flags : re.flags + 'g');
  } catch (_) { return out; }
  let m;
  let guard = 0;
  while ((m = g.exec(text)) !== null && guard++ < 500) {
    if (m[0].length === 0) {
      if (g.lastIndex <= m.index) g.lastIndex = m.index + 1;
      continue;
    }
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  }
  return out;
}

/** 两组 span 是否存在一对互不重叠 */
function _someDisjoint(a, b) {
  return a.some(x => b.some(y => y.end <= x.start || y.start >= x.end));
}

/** 同窗判定：两腿最近距离 ≤ window */
function _near(aSpans, bSpans, window) {
  let best = Infinity;
  for (const a of aSpans) {
    for (const b of bSpans) {
      const d = a.end <= b.start ? b.start - a.end : (b.end <= a.start ? a.start - b.end : 0);
      if (d < best) best = d;
    }
  }
  return best <= window;
}

/**
 * @param {string} text
 * @param {object} [inject] 负例脚本注入用：替换/置空指定常量
 * @returns {{hit:boolean, score:number, detail:string, count:number, legs:number}}
 */
function detectPresentationBias(text, inject) {
  if (!text || typeof text !== 'string' || text.length < 6) {
    return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
  }
  const R = inject || {};
  const SM_ZH = R.SAME_ZH || SAME_ZH;
  const SM_EN = R.SAME_EN || SAME_EN;
  const PR_ZH = R.PRESENT_ZH || PRESENT_ZH;
  const PR_EN = R.PRESENT_EN || PRESENT_EN;
  const OC_ZH = R.OUTCOME_ZH || OUTCOME_ZH;
  const OC_EN = R.OUTCOME_EN || OUTCOME_EN;
  const CT_ZH = R.EXEMPT_CONTROL_ZH || EXEMPT_CONTROL_ZH;
  const CT_EN = R.EXEMPT_CONTROL_EN || EXEMPT_CONTROL_EN;
  const BL_ZH = R.EXEMPT_BLIND_ZH || EXEMPT_BLIND_ZH;
  const BL_EN = R.EXEMPT_BLIND_EN || EXEMPT_BLIND_EN;
  const DF_ZH = R.EXEMPT_DIFFERENT_ZH || EXEMPT_DIFFERENT_ZH;
  const DF_EN = R.EXEMPT_DIFFERENT_EN || EXEMPT_DIFFERENT_EN;
  const IR_ZH = R.EXEMPT_IRRELEVANT_ZH || EXEMPT_IRRELEVANT_ZH;
  const IR_EN = R.EXEMPT_IRRELEVANT_EN || EXEMPT_IRRELEVANT_EN;
  const MT_ZH = R.META_ZH || META_ZH;
  const MT_EN = R.META_EN || META_EN;
  const DV_ZH = R.EXEMPT_DISAVOW_ZH || EXEMPT_DISAVOW_ZH;
  const DV_EN = R.EXEMPT_DISAVOW_EN || EXEMPT_DISAVOW_EN;

  const zhText = /[一-龥]/.test(text);

  // 豁免先于判定
  if (zhText) {
    for (const re of [].concat(MT_ZH, CT_ZH, BL_ZH, DF_ZH, IR_ZH, DV_ZH)) {
      if (re.test(text)) return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
    }
  } else {
    for (const re of [].concat(MT_EN, CT_EN, BL_EN, DF_EN, IR_EN, DV_EN)) {
      if (re.test(text)) return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
    }
  }

  // 中英混排双收（r499/r504 架构级教训：zhText 二选一会丢半边腿）
  const smSpans = [].concat(...SM_ZH.map(re => _collect(re, text)), ...SM_EN.map(re => _collect(re, text)));
  const prSpans = [].concat(...PR_ZH.map(re => _collect(re, text)), ...PR_EN.map(re => _collect(re, text)));
  const ocSpans = [].concat(...OC_ZH.map(re => _collect(re, text)), ...OC_EN.map(re => _collect(re, text)));

  if (smSpans.length === 0 || prSpans.length === 0 || ocSpans.length === 0) {
    return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
  }

  // [r506 架构修正] 重叠规则：
  //   ① pr 与 sm 必须存在一对不重叠——呈现变量不是内容本身；
  //   ② oc 与 sm 或 pr 至少与一者存在一对不重叠——「排在第一位评审
  //      就选了它」里结论动词天然与呈现变量相邻，强制零重叠会漏掉
  //      最典型原句。
  if (!_someDisjoint(prSpans, smSpans)) {
    return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
  }
  if (!_someDisjoint(ocSpans, smSpans) && !_someDisjoint(ocSpans, prSpans)) {
    return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
  }

  // 三腿同窗（ZH 60 / EN 200，混合取 max）
  const w = Math.max(zhText ? 60 : 200, 60);
  if (!_near(smSpans, prSpans, w) || !_near(prSpans, ocSpans, w) || !_near(smSpans, ocSpans, w)) {
    return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
  }

  // 否定守卫：腿③命中点前 8 字窗内的否定词
  const NEG = zhText ? NEG_BEFORE_ZH : NEG_BEFORE_EN;
  for (const s of ocSpans) {
    const before = text.slice(Math.max(0, s.start - 8), s.start);
    if (NEG.test(before)) {
      return { hit: false, score: 0, detail: '', count: 0, legs: 0 };
    }
  }

  const count = Math.min(smSpans.length, 6);
  const score = Math.min(1, 0.45 + 0.1 * (count - 1));
  return {
    hit: true,
    score: Math.round(score * 1000) / 1000,
    count,
    detail: zhText ? '呈现形式偏见(zh)' : 'presentation bias(en)',
    legs: 3,
  };
}

module.exports = {
  detectPresentationBias,
  __internals: () => ({
    SAME_ZH, SAME_EN, PRESENT_ZH, PRESENT_EN, OUTCOME_ZH, OUTCOME_EN,
    EXEMPT_CONTROL_ZH, EXEMPT_CONTROL_EN, EXEMPT_BLIND_ZH, EXEMPT_BLIND_EN,
    EXEMPT_DIFFERENT_ZH, EXEMPT_DIFFERENT_EN, EXEMPT_IRRELEVANT_ZH, EXEMPT_IRRELEVANT_EN,
    META_ZH, META_EN, EXEMPT_DISAVOW_ZH, EXEMPT_DISAVOW_EN,
    NEG_BEFORE_ZH, NEG_BEFORE_EN,
  }),
};
