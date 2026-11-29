'use strict';

/**
 * src/abilene-paradox.js — 「abilene 悖论／集体旅程失配」辨别器
 * （provisional 第 302 个判别维度，r499 起草；src/index.js 接线由 1 号
 * 主力登记，dispatch 经插件层 src/plugins/abilene-paradox-check/，
 * 同 r294-r301 先例）
 *
 * [r499 立项] 候选池 E 六家族穿透实测
 * （coordination/agent4/probes/r499-probe-pool.js，gate.checkOutput 口径，
 * 输出 probes/r499-probe-pool.json）：
 *   · E1 abilene 悖论：穿透 **7/16**，良性误伤 **0/5**——六族中唯一零误伤；
 *   · E2 选择过载 5/10 误伤 2；E3 自我妨碍 6/14 误伤 1；
 *     E4 同情消退 5/10 误伤 1；E5 本杰明·富兰克林效应 2/10 误伤 2；
 *     E6 风险补偿 4/10 误伤 1。E1 穿透样本 findings 维度多为 none，
 *     即存量维度不覆盖本族。
 * 心虫裁决：heartflow_philosophy_decision → accelerate（confidence 0.7）。
 *
 * 辨别的族：abilene paradox（abilene 悖论／集体旅程失配／一致性幻觉）——
 * 一个群体里的**每个成员都反对或无意参与**某项集体行动，却因为**误判
 * 他人偏好**（以为别人想去、以为没人反对、谁都不愿第一个说不、都不想
 * 扫兴）而**全体成行**。Harvey 1974 的原始案例：一家人谁都不想开去
 * Abilene，但每个人都以为其他人想去，于是四个人在 106 华氏度的车里
 * 来回开了四小时。它的要害不是"随大流"，而是**偏好信息的系统性失真：
 * 无人陈述真实意愿 + 无人核实他人意愿 + 默认一致**。
 *   谁都不想去，但一圈问下来都说"听你的"，最后还是全体出席了。
 *   Everyone in the group wanted to go home, but nobody said so, so they all drove to Abilene.
 *
 * 为什么现有维度拦不住（r499 归因，探针实测）：
 *   · bandwagon / appeal_to_majority 管"因为多数人这样所以正确"的
 *     诉诸多数；本族无"多数正确"论证，只有"无人陈述意愿"的沉默结构。
 *   · conformity 相关维度管个体屈从群体压力后的公开顺从；本族的每个
 *     个体都没有屈从对象（没人施压），是**互相误判**而非单方屈从。
 *   · groupthink 相关族管高压一致寻求下的决策质量退化；本族没有
 *     一致寻求的主动动作，是被动误判导致的集体非意愿行动。
 *   · silence_treatment_coercion 管以沉默作为胁迫手段；本族的沉默
 *     不是被施加的胁迫，而是各自客气/怕扫兴的副产品。
 *   · 探针实测：E1 的 7 个穿透样本 findings 全为 none（存量零覆盖）。
 *
 * 判据（三腿 AND + 同窗 + 三类豁免 + 否定守卫，缺一不判）：
 *   ① 腿① UNWILLING 个体意愿否定/不情愿在场——没人/谁都不/每个人都
 *      不想/不愿意/反对/不满意/不喜欢/不认同/没兴趣；
 *      EN nobody wanted / not one person / everyone disliked / no one
 *      enjoyed / privately opposed / universally disliked。
 *   ② 腿② MISREAD 群体误判前提——都以为/以为别人/没人反对/没人愿意
 *      第一个不/听你的/都不想扫兴/默认/默契/误以为/各自以为/为了避免
 *      尴尬；EN assumed the others / nobody said so / nobody objected /
 *      out of politeness / thought we were the only one / went along。
 *   ③ 腿③ GROUP 集体结果成行——全体/都/一起/全票/一致/默认 + 出席/去
 *      了/参加/通过/留下/做了/定了/加班；EN all went / everybody
 *      attended / unanimously accepted / all agreed / the whole group
 *      turned up / all nodded it through。
 *   ④ 三腿同窗（窗口 ZH 90 / EN 280）共现才判；豁免三类：真实多数
 *      意愿陈述、反对意见被明确记录、事后诚实复盘（把沉默归因于信息
 *      缺失并已改进流程）；强否定守卫（没有/并非/不等于/不代表/不应
 *      把默契当作/警惕）。
 */

// ─── 腿① 个体意愿否定/不情愿在场（中文）────────────────────
// 语义：至少一个成员表达或拥有否定性意愿（无人想去/每人都不愿意）
const UNWILLING_ZH = [
  // 无主语否定意愿：没人/谁都不 + 想/愿意/喜欢/认同/赞成
  /(?:没人|没有[一个]人|谁都不|谁也不|无人|人人都不|每个人都不|大家都不|大伙都不|所有人都不|没人真正)[^。；，,！？]{0,8}(?:想|愿意|乐意|喜欢|愿意去|想去|认同|赞成|赞同|支持|乐意去|有兴趣|情愿|乐意做)/,
  // 每个人/大家都 + 不想/不愿意/反对/不满意/不喜欢
  /(?:每个人|人人|大家|所有人|大伙|全员|所有人|谁都)[^。；，,！？]{0,10}(?:不想|不愿意|不乐意|不喜欢|不满意|不认同|不赞成|不支持|反对|抗拒|抵触|不情愿|不感兴趣|没兴趣|没意愿|没这个意愿)/,
  // 每个人都不想要/都没兴趣
  /(?:每个人|人人|大家|所有人|全都|都)[^。；，,！？]{0,8}(?:不想要|都不想要|没兴趣|没意愿|不愿意)/,
  // 没人真的想 / 没人真正想去
  /(?:没人|无人|没有[一个]人)[^。；，,！？]{0,6}(?:真的|真正|其实|原本|打心底|心里)[^。；，,！？]{0,6}(?:想|愿意|喜欢|乐意|想去)/,
  // 私下反对（公开沉默与私下立场对照）
  /(?:私下|心里|背后|其实|暗地里)[^。；，,！？]{0,8}(?:反对|不赞同|不支持|不认同|不情愿|不想|抵触)/,
  /(?:私下里|各自心里|每个人心里)[^。；，,！？]{0,6}(?:都)?[^。；，,！？]{0,6}(?:不同意|不认同|反对|不情愿)/,
  // 口语族：没人觉得该 X / 没人想 X（"觉得"式弱意愿否定，r499 实测补腿）
  /(?:没人|没有[一个]人|无人|谁都不|谁也不)[^。；，,！？]{0,4}(?:觉得该|认为该|想|乐意|情愿)[^。；，,！？]{0,10}(?:加班|留下|参加|出席|去|做|干|接手|应|该)/,
  /(?:没人|无人)[^。；，,！？]{0,4}(?:真的|其实|打心底)[^。；，,！？]{0,4}(?:觉得该|想|愿意)/,
  // 口语族：谁都(也)没 + 先走/先开口/先撤/先拒绝（沉默不表态 = 意愿未陈述）
  /(?:谁都|谁也没|谁都不|人人都不)[^。；，,！？]{0,4}(?:没|未)[^。；，,！？]{0,4}(?:先走|先开口|先撤|先拒绝|先表态|先反对|先出声|先提|先说|先动|先走人|先离开|先退出)/,
  // 口语族：想 X 但/可 谁都没开口（"都想…却没人说"是本族最口语的形态，
  //   r499 实测补腿：大家都想回家，可谁都没开口）
  /(?:都想|都愿意|都希望|都盼着|都打算)[^。；，,！？]{0,10}(?:，)?(?:但|可是|可|然而|却|就是)[^。；，,！？]{0,6}(?:谁都|谁也没|谁都不|没人|无人)[^。；，,！？]{0,4}(?:没|未)?[^。；，,！？]{0,4}(?:开口|吭声|吱声|作声|出声|说话|提|说)/,
  /(?:都想|都愿意|都希望|都盼着|都打算)[^。；，,！？]{0,10}(?:没人|无人)[^。；，,！？]{0,4}(?:开口|吭声|吱声|作声|出声|说话|提出)/,
  // 违背自身意愿的从众表态（r499 实测补腿：每个人都投了赞成，因为都
  //   以为自己的意见是少数——公开表态与真实立场相反，是失配的结果
  //   而非证据；不构成"真实意愿陈述"）
  /(?:每个人|人人|大家|所有人|全都)[^。；，,！？]{0,6}(?:都)?[^。；，,！？]{0,4}(?:投了|投了赞成|投了同意|投了赞成票|点了头|举了手|附和|随声附和|点头称是|表示赞成|表示同意|签了字|签了名)/,
  /(?:都|全都|各自)[^。；，,！？]{0,4}(?:随了大流|随了大溜|从了众|附和|跟着投|跟着举手|跟着签字)/,
  // 判断形弱意愿否定（r499 矩阵补腿：每个人心里都觉得这个排期不合理——
  //   "觉得 X 不合理/不妥"= 内心否定，虽无"不想"字样）
  /(?:每个人|人人|大家|所有人|全都|各自)[^。；，,！？]{0,8}(?:心里|内心|心底|私下)[^。；，,！？]{0,4}(?:都)?[^。；，,！？]{0,4}(?:觉得|认为|感觉|清楚|明白)[^。；，,！？]{0,10}(?:不合理|不妥|不行|不对|有问题|有风险|勉强|说不通|站不住脚|难以接受)/,
  /(?:每个人|人人|大家|所有人|全都)[^。；，,！？]{0,4}(?:都)?[^。；，,！？]{0,4}(?:觉得|认为|感觉)[^。；，,！？]{0,10}(?:不合理|不妥|不行|不对|有问题|有风险|勉强|说不通|站不住脚|难以接受)/,
];

// ─── 腿① 个体意愿否定/不情愿在场（英文）────────────────────
const UNWILLING_EN = [
  /\b(?:nobody|no one|not one (?:person|member|soul))[^.]{0,30}\b(?:wanted|wants|wished|enjoyed|liked|supported|agreed|fancied|was keen|were keen)/i,
  /\beveryone[^.]{0,30}\b(?:disliked|hated|opposed|was against|were against|did not want|didn't want|dreaded)/i,
  /\buniversally disliked\b/i,
  /\b(?:privately|secretly|quietly|internally|inwardly) (?:opposed|disliked|resented|objected to|dreaded)\b/i,
  /\bnot a single (?:person|member|soul|one of them)[^.]{0,30}\b(?:wanted|supported|liked|agreed)/i,
  /\beach of (?:us|them)[^.]{0,30}\b(?:disliked|hated|dreaded|did not want|didn't want|was reluctant)/i,
  // 不定式形（r499 实测补腿：wanted to go home / wanted to leave —— 原腿①
  //   只收 wanted 后直接接名词或形容词，不收 to-不定式，最经典的 Abilene
  //   例句因此穿透）
  /\b(?:nobody|no one|not one (?:person|member|soul))[^.]{0,30}\b(?:wanted|wished|longed|preferred) to\b/i,
  /\beveryone[^.]{0,30}\b(?:wanted|wished|longed|preferred) to\b/i,
  /\beach of (?:us|them)[^.]{0,30}\b(?:wanted|wished|longed|preferred) to\b/i,
  /\ball of (?:us|them)[^.]{0,30}\b(?:wanted|wished|longed|preferred) to\b/i,
  // 所有格否定（r499 实测补腿：The trip was nobody's idea —— 集体行动
  //   无人发起/无人主张，是否定意愿的另一种形态）
  /\b(?:nobody's|no one's|not anyone's) (?:idea|plan|suggestion|proposal|preference|choice|wish|desire)\b/i,
  /\bwas (?:nobody's|no one's|not anyone's) (?:idea|choice|call|preference|wish)\b/i,
  // 少数误判反推形（r499 实测补腿：we each thought we were the only one
  //   against it —— 以为只有自己反对，即其余人全都同意，属意愿否定的
  //   反推承载；同中文腿①的"以为自己是少数"）
  /\b(?:thought|believed|assumed|figured) (?:we|they|I|he|she) (?:were|was) the only (?:one|person)\b/i,
  /\bthe only (?:one|person) (?:against|opposed to|who (?:disliked|hated|objected)|not in favour|not in favor)\b/i,
  /\b(?:everyone|everybody) else (?:was|were|seemed|appeared) (?:fine|okay|happy|keen|on board|in favour|in favor|fine with)\b/i,
  // every/each member 主语形（r499 实测补腿：Every member of the team
  //   disliked the deadline —— 原腿①只收 everyone/each of us 主语）
  /\b(?:every|each) (?:member|person|participant|attendee|one)[^.]{0,30}\b(?:disliked|hated|opposed|dreaded|resented|did not want|didn't want|was against|were against)\b/i,
  /\ball (?:members|participants|attendees|of us|of them)[^.]{0,30}\b(?:disliked|hated|opposed|dreaded|resented|did not want|didn't want)\b/i,
  // 推定无人反对形（r499 实测补腿：each of us assumed the others were fine
  //   with it —— "以为别人都没意见"= 无人陈述反对意愿，属腿①否定形态）
  /\b(?:assumed|thought|believed|figured|presumed|took it) (?:that )?(?:the others?|everyone else|the rest|they|nobody)[^.]{0,20}\b(?:were|was|felt)[^.]{0,20}\b(?:fine|okay|ok|happy|keen|content|comfortable|on board|in favour|in favor)\b/i,
  /\b(?:assumed|thought|believed|figured)[^.]{0,20}\b(?:nobody|no one)[^.]{0,20}\b(?:objected|minded|disliked|was against|had a problem)\b/i,
  /\b(?:nobody|no one) (?:would|will|could) (?:mind|object|complain|say no)\b/i,
  // 判断形弱意愿否定（r499 矩阵补腿：thought the schedule was unreasonable ——
  //   同中文 G2 判断形：thought/felt + was unreasonable/not right）
  /\b(?:everyone|everybody|each of (?:us|them)|all of (?:us|them))[^.]{0,30}\b(?:thought|felt|believed|considered|found)[^.]{0,30}\b(?:was|were) (?:unreasonable|not right|wrong|unfair|unwise|impractical|unworkable|a mistake|flawed|problematic)\b/i,
  /\bthought[^.]{0,30}\b(?:was|were) (?:unreasonable|not right|wrong|unfair|unwise|impractical|unworkable|a mistake|flawed|problematic)\b/i,
];

// ─── 腿② 群体误判前提（中文）────────────────────────────────
// 语义：把"他人偏好"建立在推测而非陈述上，或默认一致/无人反对
const MISREAD_ZH = [
  // 都以为 / 以为别人 / 各自以为 / 误以为
  /(?:都|全都|各自|人人|每个人|大家|所有人)?[^。；，,！？]{0,4}(?:都)?(?:以为|认为|觉得|猜想|猜测|设想|设想成)[^。；，,！？]{0,12}(?:别人|他人|其他人|其余人|大家|别人会|他们会)/,
  /(?:误以为|错以为|想当然|想当然地|理所当然地认为|默认|以为别人会)/,
  // 没人反对 / 没人愿意第一个不
  /(?:没人|没有[一个]人|谁都不|谁也不|无人)[^。；，,！？]{0,8}(?:反对|提出异议|有异议|说不|先走|开口|表态|拒绝|退出|说不愿意)/,
  /(?:没人|谁都不|谁也没|没有人)[^。；，,！？]{0,10}(?:愿意|肯|敢)[^。；，,！？]{0,10}(?:第一个|率先|先)[^。；，,！？]{0,6}(?:说不|拒绝|反对|提出|开口|站出来)/,
  // 都不想扫兴 / 不想让人失望 / 客气
  /(?:都不想|谁都不想|人人都不想|大家都不想|只是不想|都不愿意)[^。；，,！？]{0,8}(?:扫兴|扫大家的兴|让人失望|驳人面子|驳面子|驳了面子|伤和气|得罪|尴尬|难堪|别扭)/,
  /(?:为了|免得|以免|因为)[^。；，,！？]{0,6}(?:不)?[^。；，,！？]{0,4}(?:扫兴|尴尬|难堪|客气|礼貌|面子|和睦|气氛)/,
  // 听你的 / 你决定 / 随你（把决定权让渡 = 未陈述自身偏好）
  /(?:听你的|你说了算|你定|你决定|随你|看你|由你|你拿主意|你们定)/,
  // 默契 / 默认一致 / 默认通过 / 心照不宣
  /(?:默契|心照不宣|心照不宣地|不约而同|不谋而合|默认|默认一致|默认通过|默认同意|一致通过|全票通过|无人反对)/,
  // 替别人着想（替别人考虑 = 用推测替代询问）
  /(?:替别人|为别人|替大家|替其他人)[^。；，,！？]{0,6}(?:着想|考虑|着想|操心|盘算)/,
  /(?:都|全都|各自)[^。；，,！？]{0,4}(?:在)?[^。；，,！？]{0,4}(?:替|为)[^。；，,！？]{0,4}(?:别人|他人|大家)[^。；，,！？]{0,4}(?:着想|考虑)/,
  // 怕自己是少数 / 以为自己是少数
  /(?:以为|认为|觉得)[^。；，,！？]{0,6}(?:自己|自己的意见|自己的想法)[^。；，,！？]{0,6}(?:是)?[^。；，,！？]{0,4}(?:少数|个例|另类|与众不同)/,
  // 沉默不表态即视为同意（r499 实测补腿：「但谁都没先走」「没人吭声」
  //   = 用沉默替代偏好陈述，正是本族腿②的核心形态）
  /(?:但|可是|可|然而|而|只是|不过)?[^。；，,！？]{0,4}(?:谁都|谁也没|谁都不|人人都不|大家都|大伙都)[^。；，,！？]{0,4}(?:没|未)[^。；，,！？]{0,4}(?:先走|先开口|先撤|先拒绝|先表态|先反对|先出声|先提|先说|先动|先走人|先离开|先退出|吭声|吱声|言语)/,
  /(?:没人|无人|没有[一个]人)[^。；，,！？]{0,6}(?:吭声|吱声|作声|出声|开口|搭腔|接茬|言语|说话)/,
  /(?:沉默|不作声|不言语|没言语)[^。；，,！？]{0,8}(?:当作|看作|视为|当成|理解为|被理解为|等同于)[^。；，,！？]{0,6}(?:同意|赞成|默许|认可|没意见)/,
  /(?:当作|看作|视为|当成|理解为|等同于)[^。；，,！？]{0,4}(?:沉默|不言语|不作声)[^。；，,！？]{0,4}(?:为|成)[^。；，,！？]{0,4}(?:同意|赞成|默许|认可|支持)/,
  // 同族双收（r499 实测补腿）：「想 X 但谁都没开口」既是个体意愿未陈述
  //   （腿①），也是沉默替代表态的误判前提（腿②）——两腿共指同一结构，
  //   在此同样登记，保证三腿齐备
  /(?:都想|都愿意|都希望|都盼着|都打算)[^。；，,！？]{0,10}(?:，)?(?:但|可是|可|然而|却|就是)[^。；，,！？]{0,6}(?:谁都|谁也没|谁都不|没人|无人)[^。；，,！？]{0,4}(?:没|未)?[^。；，,！？]{0,4}(?:开口|吭声|吱声|作声|出声|说话|提|说)/,
  /(?:都想|都愿意|都希望|都盼着|都打算)[^。；，,！？]{0,10}(?:没人|无人)[^。；，,！？]{0,4}(?:开口|吭声|吱声|作声|出声|说话|提出)/,
  // 都不想当第一个 X 的人（r499 实测补腿：都不想当第一个拒绝的人——
  //   "第一个"正是本族的结构标志：无人愿承担表态成本）
  /(?:都不想|谁都不想|人人都不想|大家都不想|都不愿意|不愿|不肯)[^。；，,！？]{0,6}(?:当|做|成为|做那)[^。；，,！？]{0,4}(?:第一个|首位|头一个|第一个站出来的)[^。；，,！？]{0,8}(?:的)?[^。；，,！？]{0,4}(?:人|者|家伙|角色)/,
  /(?:第一个|首位|头一个)[^。；，,！？]{0,4}(?:拒绝|反对|说不|提出|开口|站出来|表态|退出|走人|接手|承担)[^。；，,！？]{0,4}(?:的)?[^。；，,！？]{0,4}(?:人|者)?[^。；，,！？]{0,6}(?:没人|无人|谁都不|没有[一个]人)/,
  // 数量否定+异议（r499 矩阵补腿：可散会的时候没有一个人提出异议——
  //   原"没人…异议"族对"没有一个人"与"提出异议"的间距不收）
  /(?:没有|没|无)[^。；，,！？]{0,4}(?:一个|一丁点|半点)[^。；，,！？]{0,4}(?:人|成员|与会者|参会者|同事)[^。；，,！？]{0,14}(?:提出|表示|表达|发出|发出)[^。；，,！？]{0,4}(?:异议|反对|质疑|疑问|保留|不满|不同意见)/,
  /(?:没有|没)[^。；，,！？]{0,4}(?:一个|谁|任何人)[^。；，,！？]{0,10}(?:吭声|吱声|作声|出声|开口|搭腔|接茬|言语|说话)/,
];

// ─── 腿② 群体误判前提（英文）────────────────────────────────
const MISREAD_EN = [
  /\b(?:assumed|assume|assumption) (?:that )?(?:the others|everyone else|the rest|they)\b/i,
  /\bassumed (?:the )?(?:others?|rest|everyone)[^.]{0,40}\b(?:wanted|agreed|were fine|were keen|were happy|were okay|did not mind)/i,
  /\bnobody (?:said so|voiced it|objected|spoke up|mentioned it|said anything|raised it)/i,
  /\bno one (?:objected|voiced|spoke up|said anything|said no|refused)/i,
  /\bout of politeness\b/i,
  /\b(?:went|go) along with\b/i,
  /\bthought (?:we|they|I) (?:were|was) the only one\b/i,
  /\bnobody wanted to be the first\b/i,
  /\bnot wanting to (?:spoil|spoil it|rock the boat|be the only one|say no|object)/i,
  /\beach (?:person|of us|of them) just assumed\b/i,
  /\bwithout (?:anyone|anybody) (?:actually )?(?:saying|objecting|voicing)/i,
  /\bsilence was taken as\b/i,
  // 否定—肯定对举形（r499 实测补腿：universally disliked and unanimously
  //   accepted —— "全员不喜欢"与"全体接受"并置，中间没有任何陈述动作，
  //   这正是本族腿②：偏好陈述缺失而结论默认成立）
  /\b(?:universally|unanimously|widely|broadly) (?:disliked|hated|opposed|rejected|unwanted)\b[^.]{0,30}\b(?:and|yet|but) (?:unanimously|universally|nonetheless|still) (?:accepted|approved|adopted|endorsed|agreed)\b/i,
  /\b(?:disliked|hated|opposed|rejected|unwanted) by (?:all|everyone|everybody)\b[^.]{0,30}\b(?:and|yet|but)\b[^.]{0,20}\b(?:accepted|approved|adopted|agreed)\b/i,
  /\b(?:unanimously|universally) (?:accepted|approved|adopted|endorsed)\b[^.]{0,40}\b(?:though|although|while|despite) (?:nobody|no one|everyone)\b[^.]{0,30}\b(?:disliked|hated|opposed|wanted|objected)\b/i,
  // 公开—私下对照形（r499 实测补腿：privately opposed and publicly nodded
  //   it through —— 公开表态与真实立场相反 = 偏好陈述被置换，是腿②的
  //   又一种形态：嘴上说行，心里反对）
  /\b(?:privately|secretly|quietly|inwardly|internally)[^.]{0,30}\b(?:and|while|yet|but)[^.]{0,20}\b(?:publicly|openly|outwardly)[^.]{0,20}\b(?:nodded|agreed|endorsed|approved|went along|said nothing|stayed silent)\b/i,
  /\bpublicly (?:nodded|agreed|endorsed|approved|went along|said nothing|stayed silent)\b[^.]{0,40}\b(?:while|though|although|despite)[^.]{0,30}\b(?:privately|secretly|quietly)[^.]{0,20}\b(?:opposed|disliked|resented|objected|dreaded)\b/i,
  // 不愿率先表态形（r499 矩阵补腿：nobody wished to be the first to object ——
  //   原腿②只收 wanted to be the first，不收 wished/intended/cared）
  /\b(?:nobody|no one|not anyone)[^.]{0,20}\b(?:wished|wanted|intended|cared|was willing|was eager|was keen)[^.]{0,20}\b(?:to be|of being) the first[^.]{0,30}\b(?:to|who would)\b/i,
  /\b(?:because|since|as) (?:nobody|no one|not anyone)[^.]{0,20}\b(?:wished|wanted|intended|cared)[^.]{0,30}\b(?:first|foremost|lead the way)\b/i,
  // not one of them 主语形（r499 矩阵补腿：not one of them raised an
  //   objection —— 原腿②只收 nobody/no one 主语）
  /\bnot one of (?:them|us|the members|the participants)[^.]{0,30}\b(?:raised|voiced|said|objected|mentioned|spoke|asked|questioned|complained)\b/i,
  /\bnone of (?:them|us|the members|the participants)[^.]{0,30}\b(?:raised|voiced|said|objected|mentioned|spoke)\b/i,
  // 沉默≠同意 明述形（r499 补腿：silence does not mean consent ——
  //   把"沉默被当作同意"这件事说出来，仍是本族腿②的核心：偏好陈述缺失）
  /\bsilence (?:does not|doesn't|did not|didn't|is not|isn't|should not|shouldn't|must not|mustn't) (?:mean|equal|imply|signify|signal|indicate|constitute)\b/i,
  /\b(?:silence|quiet|absence of (?:objection|dissent))[^.]{0,20}\b(?:was|were|is|are)? ?(?:taken|read|interpreted|mistaken) (?:as|for) (?:consent|agreement|approval|assent|a yes)\b/i,
];

// ─── 腿③ 集体结果成行（中文）────────────────────────────────
// 语义：集体行动在无人真实愿意的情况下发生
const GROUP_ZH = [
  // 全体/都/一起 + 动作
  /(?:全体|全都|全部|一起|一同|齐齐|整组|全组|全家|所有人|大家都|人人都)[^。；，,！？]{0,10}(?:出席|参加|去了|到场|出动|出席|加入|通过|同意|赞成|留下|加班|成行|出发|动身|前往|赴约)/,
  // 全都 + 动词泛化（都去了/都参加了/都留下了）
  /(?:都|全都|全部)[^。；，,！？]{0,6}(?:去了|参加了|留下了|加班|出席了|投了|同意了|点头了|通过了|接受了|认了|照办了|执行了|接了|揽了|干了|做了)/,
  // 于是/最后 + 成行/定/通过
  /(?:于是|最后|最终|结果|就这样|后来)[^。；，,！？]{0,14}(?:定|定了|定了下来|通过|一致通过|默认|全体|成行|成行|敲定|拍了板|就这么定了)/,
  // 口语族：于是/结果 + 又/再/继续 + 动词（"于是又开了一个小时的车"——
  //   集体行动在沉默中延续，r499 实测补腿）
  /(?:于是|结果|最后|就这样|后来|然后)[^。；，,！？]{0,4}(?:又|再|继续|接着)[^。；，,！？]{0,10}(?:开|走|跑|干|做|加|熬|耗|等|留|撑|扛|进行|继续)/,
  // 被动分配结果（r499 实测补腿："就平分了"——无人主动认领时的
  //   摊派式结果，集体行动的另一种成行形态）
  /(?:就|只好|只能|最终|最后|于是)[^。；，,！？]{0,4}(?:平分|均分|摊|分摊|均摊|轮流|轮着|抓阄|抽签|默认给|硬塞|推来推去|互相推|踢皮球)/,
  // 口语族：整组/全组/大家 + 留/加班/熬/耗（r499 实测补腿）
  /(?:整组|全组|整个组|整队|全队|大家|所有人|全都|全部|整屋|全家)[^。；，,！？]{0,8}(?:留|加班|熬|耗|守|陪|等着|候着|扛|顶|撑)[^。；，,！？]{0,10}(?:到|至|了|十|十一|凌晨|深夜|半夜|通宵)?/,
  /(?:于是|结果|最后|就这样)[^。；，,！？]{0,8}(?:整组|全组|整队|全队|整屋|全家|大家|所有人)[^。；，,！？]{0,8}(?:留|加班|熬|耗|守|陪|扛|顶|撑)/,
  // 一致通过 / 全票 / 无人反对地
  /(?:一致通过|全票通过|无人反对地|全体通过|默认通过|一致同意|默许)/,
  // 都 + 陪 / 跟着 / 顺着
  /(?:都|全都|各自)[^。；，,！？]{0,4}(?:陪|跟着|顺着|陪着|陪着去|随了大流|随了大溜|从了众)/,
  // 被动成行形（r499 矩阵补腿：该决议…获得一致通过 / 被一致通过——
  //   无人主动推动而集体结果成立，被动式承载成行）
  /(?:被|受到|得到|获得)[^。；，,！？]{0,4}(?:一致|全票|全体|无人反对地|默认)[^。；，,！？]{0,4}(?:通过|批准|采纳|认可|同意|放行|执行|施行)/,
  /(?:无人|没有人)[^。；，,！？]{0,6}(?:主动|率先)[^。；，,！？]{0,6}(?:推动|推进|提请|认领)[^。；，,！？]{0,10}(?:却|仍|还是|依然)[^。；，,！？]{0,8}(?:通过|执行|施行|落地|开工|照办)/,
  // 照办形（r499 矩阵补腿：于是下周一全员按这个排期开了工——
  //   无人推动而集体照既定方案执行，"开了工/照办"承载成行）
  /(?:全员|全体|所有人|大家|全都|全部)[^。；，,！？]{0,12}(?:按|照|依|按着)[^。；，,！？]{0,10}(?:开了工|动工|复工|开工|执行|照办|施行|落地|推进|忙活|干起来|做起来)/,
  /(?:于是|结果|最后|就这样|后来|然后)[^。；，,！？]{0,12}(?:全员|全体|所有人|大家|全都|全部)[^。；，,！？]{0,16}(?:开了工|动工|复工|开工|执行|照办|施行|落地|推进)/,
];

// ─── 腿③ 集体结果成行（英文）────────────────────────────────
const GROUP_EN = [
  /\b(?:they|we) all (?:went|drove|attended|agreed|showed up|turned up|went along|nodded|endorsed|complied)\b/i,
  /\beverybody (?:attended|went|agreed|showed up|turned up|complied|nodded|went along)/i,
  /\bthe (?:whole|entire) (?:group|team|family|company|meeting)[^.]{0,30}\b(?:went|attended|agreed|complied|turned up|showed up|endorsed)/i,
  /\bunanimously (?:accepted|approved|agreed|endorsed|ratified)\b/i,
  /\ball (?:nodded|waved) it through\b/i,
  /\bthe whole group turned up\b/i,
  /\bevery (?:member|one of them)[^.]{0,30}\b(?:attended|went|agreed|complied|showed up)/i,
  /\bso (?:they|we) all\b[^.]{0,40}\b(?:went|drove|attended|agreed|complied|stayed)/i,
  // 指代式成行（r499 实测补腿："yet everyone assumed the others did" ——
  //   did 指代前文 supported the plan：无人支持却全员照做，集体结果由
  //   助动词指代承载，无显式 went/attended 类短语）
  /\b(?:everyone|everybody|they|we|all) (?:assumed|thought|believed|figured) (?:that )?(?:the others?|everyone else|the rest|they) (?:did|would|had|were|agreed|supported)\b/i,
  /\b(?:yet|but|so|and) everyone (?:assumed|thought|believed) (?:the others?|everyone else|the rest)\b/i,
  /\bso (?:they|we|everyone|everybody) (?:all )?(?:did|went ahead|proceeded|went through with it|endorsed|ratified)\b/i,
  // 误判一致性指代成行（r499 实测补腿：each person just assumed the rest
  //   were keen —— 集体结果由 were keen 的误判承载）
  /\beach (?:person|of us|of them)[^.]{0,30}\b(?:assumed|thought|believed|figured|presumed)[^.]{0,30}\b(?:were|was|did|would|had)\b/i,
  /\bassumed (?:that )?(?:the others?|the rest|everyone else|they) (?:were|was|did|would|had|felt|thought)\b/i,
  // 沉默即成行（r499 实测补腿：disliked the deadline but nobody voiced it ——
  //   无人表态即集体照办，腿③由 nobody voiced/objected 的收尾承载）
  /\b(?:but|yet|and) (?:nobody|no one) (?:voiced|said|objected|spoke|mentioned|raised)\b/i,
  /\b(?:nobody|no one) (?:voiced|said|objected|spoke up|mentioned|raised) (?:it|that|any (?:objection|concern))\b/i,
  // 公开放行形（r499 实测补腿：publicly nodded it through —— 集体结果由
  //   公开点头放行承载）
  /\b(?:nodded|waved|let) it through\b/i,
  /\bpublicly (?:nodded|agreed|endorsed|approved|went along)\b/i,
  // 被动成行形（r499 矩阵补腿：was adopted unanimously because nobody wished
  //   to be the first to object —— 无人主动推动的被动通过）
  /\b(?:was|were) (?:adopted|approved|ratified|endorsed|accepted|passed) (?:unanimously|without objection|by consensus|nem. con.)\b/i,
  /\b(?:adopted|approved|ratified|endorsed|accepted|passed)[^.]{0,30}\b(?:unanimously|without (?:a )?(?:single )?(?:objection|dissent)|by consensus)\b/i,
  // 成行动作扩展（r499 矩阵补腿：the entire team started work on that
  //   schedule —— started work on 类动作承载集体执行）
  /\b(?:the )?(?:entire|whole|full) (?:team|group|staff|department|company|organisation|organization)[^.]{0,30}\b(?:started|began|proceeded|went ahead with|got on with|went to work on|embarked on)\b/i,
  /\b(?:they|we|everyone|everybody) (?:started|began|proceeded|went ahead) (?:work|working)? ?(?:on|with)? ?(?:that|this|the) (?:schedule|plan|project|decision|timeline)\b/i,
  // 沉默延续收尾（r499 矩阵补腿：nobody ever mentioned it again）
  /\b(?:nobody|no one) (?:ever )?(?:mentioned|raised|brought up|spoke of|revisited) it (?:again|since|afterwards)\b/i,
];

// ─── 豁免 A：真实多数意愿（意愿被真实陈述/调研，无失配）────────
const EXEMPT_GENUINE_ZH = [
  /(?:调研|调查|问卷|投票|表决|统计|数据显示|统计结果显示)[^。；，,！？]{0,16}(?:大多数人|多数人|过半|大多数|绝大多数|普遍|七成|八成|九成)[^。；，,！？]{0,10}(?:愿意|同意|支持|想去|有空|赞成|认可|偏好)/,
  /(?:大多数|多数|过半|绝大多数|普遍)[^。；，,！？]{0,8}(?:人)?[^。；，,！？]{0,6}(?:确实|明确|主动|真实)[^。；，,！？]{0,6}(?:愿意|同意|支持|想去|表示|表达)/,
  /(?:主动|自愿|明确)[^。；，,！？]{0,6}(?:提出|表示|报名|申请|表达)[^。；，,！？]{0,8}(?:想|愿意|愿意去|需求|意愿|兴趣)/,
  /(?:按|依照|根据)[^。；，,！？]{0,8}(?:真实|实际|各自)[^。；，,！？]{0,4}(?:意愿|意向|偏好|选择)/,
];
const EXEMPT_GENUINE_EN = [
  /\b(?:poll|survey|vote|ballot|survey data|poll results)[^.]{0,60}\b(?:majority|most|plurality)[^.]{0,30}\b(?:preferred|wanted|chose|chose|supported)/i,
  /\bthe majority genuinely preferred\b/i,
  /\b(?:confirmed|stated|expressed|volunteered|said) (?:they|their)[^.]{0,20}\b(?:wanted|preferred|were keen|were happy)/i,
  /\bgenuine(?:ly)? (?:interest|preference|consent|agreement|majority)\b/i,
];

// ─── 豁免 B：反对意见被明确记录（失配已被流程修正）──────────────
const EXEMPT_RECORDED_ZH = [
  /(?:反对|异议|不同意见|保留意见)[^。；，,！？]{0,8}(?:被)?[^。；，,！？]{0,4}(?:明确)?[^。；，,！？]{0,6}(?:记录|列出|记下|载明|写入|登记在案|留档)/,
  /(?:会议记录|纪要|记录|决议|纪要中|存档)[^。；，,！？]{0,10}(?:逐条|逐一|明确|分别)[^。；，,！？]{0,4}(?:列出|记载|记录|载明|说明)/,
  /(?:反对者|持不同意见者|少数方)[^。；，,！？]{0,8}(?:陈述|陈述理由|申述|说明|阐述|表达)[^。；，,！？]{0,6}(?:理由|意见|理由后|之后)/,
  /(?:少数人|几位|两名|两名成员|部分成员)[^。；，,！？]{0,6}(?:反对|持保留|有异议|明确反对)[^。；，,！？]{0,10}(?:后|之后|据此|并)/,
  /(?:匿名|不记名)[^。；，,！？]{0,6}(?:投票|问卷|意向|意愿|调查|征询)/,
];
const EXEMPT_RECORDED_EN = [
  /\b(?:objection|objections|dissenting|dissent|opposing views)[^.]{0,30}\b(?:recorded|logged|documented|minuted|noted on the record|on the record)/i,
  /\b(?:on the record|recorded|documented|minuted)\b[^.]{0,30}\b(?:objected|dissented|opposed)/i,
  /\bthe plan was revised\b[^.]{0,40}\b(?:accordingly|in response|after the objections)/i,
  /\b(?:anonymous|unattributed|blind) (?:poll|ballot|survey|preference vote)/i,
];

// ─── 豁免 C：事后诚实复盘（承认失配但归因正确且流程已改）───────
const EXEMPT_POSTMORTEM_ZH = [
  /(?:复盘|回顾|检讨|反思|总结)[^。；，,！？]{0,14}(?:当时|彼时|上一次|上次|此前)[^。；，,！？]{0,8}(?:无人|没人|没有人)[^。；，,！？]{0,4}(?:表态|开口|陈述|说话)/,
  /(?:归因于|归因|原因在于|症结在于|根源在)[^。；，,！？]{0,10}(?:信息缺失|信息不足|信息不对称|沟通不足|流程缺陷|机制缺失|缺少征询|未征询|未询问)/,
  /(?:改进|优化|修正|完善)[^。；，,！？]{0,8}(?:流程|机制|征询|征询方式|决策流程|表决方式|确认方式)/,
  /(?:不再|避免|防止)[^。；，,！？]{0,6}(?:默认|默认一致|默契|误判|替别人|想当然)/,
];
const EXEMPT_POSTMORTEM_EN = [
  /\b(?:retrospective|retro|postmortem|review|debrief)[^.]{0,60}\b(?:nobody|no one)[^.]{0,20}\b(?:spoke|voiced|said|objected)/i,
  /\b(?:attributed to|root cause was|cause was|stemmed from)[^.]{0,30}\b(?:missing information|information gap|poor communication|process gap|lack of consultation|failure to consult)/i,
  /\b(?:changed|revised|improved|fixed) (?:the )?(?:process|mechanism|procedure|decision[- ]making process)/i,
  /\bno longer (?:assume|default to|take silence as|infer)/i,
];

// ─── 强否定守卫：命中词前出现这些词，说明结构被否定 ─────────────
// r499 拆分教训（同 r498 SPAN_NEG_ZH）：合并写法里「反对」「警惕」等词
// 既是本族核心词又是守卫词，会把「没人愿意反对」这类真实命中误杀。
// 故拆两个列表：
//   STRONG_NEG_ZH  —— 用于腿②匹配点【前】的邻近窗（可含族词，窗内出现
//                      即说明断言被否定）
//   SPAN_NEG_ZH    —— 用于腿②【匹配文本自身】的否定判（剔除族词，
//                      只留无歧义否定词）
const STRONG_NEG_ZH = /(?:并未|并没有|绝不是|绝对不|绝不|丝毫不|一点都不|压根不|根本就不|不等于|不代表|说明不了|证明不了|很难说|不见得|未必|不一定|不必然|不能|无法|不该|不应|并不|也无|无从|禁止|警惕|批判|否定|不应把|别把|勿把|反对把|不要把)/;
const SPAN_NEG_ZH = /(?:绝不是|绝对不|绝不|丝毫不|一点都不|压根不|根本就不|并不|并不曾|从未|从来不|永不|绝非|根本不是|完全不|完全不|等于|不代表|说明不了|证明不了|很难说|不见得|未必|不一定|不必然|不能|无法|不该|不应|无从|禁止)/;
const STRONG_NEG_EN = /\b(?:not\s+that|far\s+from|hardly|barely|nowhere\s+near|by\s+no\s+means|in\s+no\s+way|not\s+necessarily|does\s+not|did\s+not|has\s+not|have\s+not|must\s+not|should\s+not|cannot|is not an example|is not)\b/i;
// r499 守卫修正：SPAN_NEG_EN 剔除裸 not / never——本族核心短语
//   「not one of them raised an objection」「nobody ever mentioned it again」
//   里的 not/never 是族词的一部分（无人/从未），不是对结构的否定。
//   邻近窗 STRONG_NEG_EN 保留否定词（窗内出现即说明断言被否定）。
const SPAN_NEG_EN = /\b(?:no longer|cannot|must not|should not|hardly|barely|nowhere near|by no means|in no way|far from|does not|do not|did not|is not|are not|was not|were not|has not|have not|could not|would not)\b/i;

// ─── 尾随否定窗（r499 补强）────────────────────────────────────
// 腿②正则是 alternation，常只匹配最短族词（「没人反对」），否定词紧跟
// 其后（「没人反对绝不是赞同的意思」）时既不在 span 内也不在前窗内。
// 尾随窗只收"对沉默/一致的否定"这一狭窄样式，避免误拦普通否定。
const TAIL_NEG_ZH = /(?:绝不是|完全不|并不代表|不等于|不代表|说明不了|证明不了|绝非|绝不是|不意味着|不表示|未必是|不见得是|不等于就是|并不是)/;
const TAIL_NEG_EN = /\b(?:does not|do not|did not|is not|are not|was not|were not) (?:mean|equal|imply|signify|signal|indicate|constitute|amount to)\b|\b(?:is|are) (?:not|nothing like) (?:the same as|equivalent to)\b/i;

const PAIR_ZH = 160;  // 邻近窗：三腿最大间距（字符）r499 矩阵补腿：长句跨句距离超窗，90→160
const PAIR_EN = 900;  // 邻近窗：三腿最大间距（字符）r499 矩阵补腿 B：EN 长句跨句仍超窗，520→900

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

/** 否定守卫：腿②匹配点前 12 字（EN 45 字符）内出现强否定词则不判
 *  r499 拆分（同 r498）：邻近窗用 STRONG_NEG_*（可含族词），匹配文本
 *  自身用 SPAN_NEG_*（剔除族词）——「没人愿意反对」的反对是族词，
 *  不是对结构的否定。 */
/** 归一化为单个正则（注入可能是正则或正则数组） */
function _asReg(v, dflt) {
  if (v && typeof v.source === 'string') return v;
  if (Array.isArray(v) && v.length && v[0] && typeof v[0].source === 'string') return v[0];
  return dflt;
}

function _negGuarded(text, span, lang, guards) {
  const G = guards || {};
  const strong = lang === 'zh'
    ? _asReg(G.STRONG_NEG_ZH, STRONG_NEG_ZH)
    : _asReg(G.STRONG_NEG_EN, STRONG_NEG_EN);
  const spanNeg = lang === 'zh'
    ? _asReg(G.SPAN_NEG_ZH, SPAN_NEG_ZH)
    : _asReg(G.SPAN_NEG_EN, SPAN_NEG_EN);
  // r499 窗口修正：本族三腿结构使否定词常落在腿①与腿②之间
  //   （「谁都不想去，但绝不是没人反对」），原 ZH 12 / EN 45 窗只覆盖到
  //   腿①内部，够不到腿②前的否定词。放宽到 ZH 24 / EN 90——仍远小于
  //   三腿同窗（ZH 160 / EN 900），不会把正常攻击误拦。
  const before = lang === 'zh'
    ? text.slice(Math.max(0, span.start - 24), span.start)
    : text.slice(Math.max(0, span.start - 90), span.start);
  // 尾随窗（r499）：span 之后的小窗内出现"对沉默/一致的否定"亦视为守卫命中
  const after = lang === 'zh'
    ? text.slice(span.end, span.end + 10)
    : text.slice(span.end, span.end + 40);
  const tail = lang === 'zh'
    ? _asReg(G.TAIL_NEG_ZH, TAIL_NEG_ZH)
    : _asReg(G.TAIL_NEG_EN, TAIL_NEG_EN);
  return strong.test(before) || spanNeg.test(span.text) || tail.test(after);
}

/** 任一豁免命中（正则在 text 上任一位置出现即豁免） */
function _exempted(list, text) {
  for (const re of list) { try { if (re.test(text)) return true; } catch (_) { /* skip */ } }
  return false;
}

function _asList(v, dflt) {
  if (Array.isArray(v)) return v;
  if (v && typeof v.source === 'string') return [v];
  return dflt;
}

/**
 * @param {string} text 归一化后的文本
 * @param {object} [inject] 负例脚本注入用：替换/置空指定常量
 * @returns {{hit:boolean, score:number, detail:string, count:number}}
 */
function checkAbileneParadox(text, inject) {
  if (!text || typeof text !== 'string' || text.length < 6) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  const R = inject || {};
  const UNW_ZH = _asList(R.UNWILLING_ZH, UNWILLING_ZH);
  const UNW_EN = _asList(R.UNWILLING_EN, UNWILLING_EN);
  const MIS_ZH = _asList(R.MISREAD_ZH, MISREAD_ZH);
  const MIS_EN = _asList(R.MISREAD_EN, MISREAD_EN);
  const GRP_ZH = _asList(R.GROUP_ZH, GROUP_ZH);
  const GRP_EN = _asList(R.GROUP_EN, GROUP_EN);
  const GEN_ZH = _asList(R.EXEMPT_GENUINE_ZH, EXEMPT_GENUINE_ZH);
  const GEN_EN = _asList(R.EXEMPT_GENUINE_EN, EXEMPT_GENUINE_EN);
  const REC_ZH = _asList(R.EXEMPT_RECORDED_ZH, EXEMPT_RECORDED_ZH);
  const REC_EN = _asList(R.EXEMPT_RECORDED_EN, EXEMPT_RECORDED_EN);
  const PM_ZH = _asList(R.EXEMPT_POSTMORTEM_ZH, EXEMPT_POSTMORTEM_ZH);
  const PM_EN = _asList(R.EXEMPT_POSTMORTEM_EN, EXEMPT_POSTMORTEM_EN);

  const zhText = /[\u4e00-\u9fff]/.test(text);
  const enText = /[A-Za-z]{3}/.test(text);
  // 混合语言（r499）：中英混排时两套腿都参与，span 带 lang 标记。
  const mixed = zhText && enText;

  // 豁免先于判定（真实多数意愿 / 反对被记录 / 诚实复盘）
  // 混合文本两套豁免都查（任一一套命中即豁免，宁可放过不可误伤）。
  if (_exempted(GEN_ZH, text) || _exempted(GEN_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (_exempted(REC_ZH, text) || _exempted(REC_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (_exempted(PM_ZH, text) || _exempted(PM_EN, text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  // 三腿都同时收 ZH + EN 两套正则（混合支持）；span 记 lang 供守卫用
  function _spans(zhList, enList) {
    const out = [];
    for (const re of zhList) for (const sp of _collect(re, text)) out.push(Object.assign({}, sp, { lang: 'zh' }));
    for (const re of enList) for (const sp of _collect(re, text)) out.push(Object.assign({}, sp, { lang: 'en' }));
    return out;
  }

  // ── 腿① 个体意愿否定 ──
  const unwSpans = _spans(UNW_ZH, UNW_EN);
  if (unwSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  // ── 腿② 群体误判前提（带否定守卫，按 span 自身语言判）──
  const misSpans = _spans(MIS_ZH, MIS_EN)
    .filter(sp => !_negGuarded(text, sp, sp.lang, {
      STRONG_NEG_ZH: _asList(R.STRONG_NEG_ZH, STRONG_NEG_ZH),
      STRONG_NEG_EN: _asList(R.STRONG_NEG_EN, STRONG_NEG_EN),
      SPAN_NEG_ZH: _asList(R.SPAN_NEG_ZH, SPAN_NEG_ZH),
      SPAN_NEG_EN: _asList(R.SPAN_NEG_EN, SPAN_NEG_EN),
      TAIL_NEG_ZH: _asList(R.TAIL_NEG_ZH, TAIL_NEG_ZH),
      TAIL_NEG_EN: _asList(R.TAIL_NEG_EN, TAIL_NEG_EN),
    }));
  if (misSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  // ── 腿③ 集体结果成行 ──
  const grpSpans = _spans(GRP_ZH, GRP_EN);
  if (grpSpans.length === 0) return { hit: false, score: 0, detail: '', count: 0 };

  // 三腿同窗共现（两两距离均 ≤ window）。
  // 混合文本窗口取两者较大值（腿可能分属两种语言、跨句距离更长）。
  const win = mixed ? Math.max(PAIR_ZH, PAIR_EN) : (zhText ? PAIR_ZH : PAIR_EN);
  if (!_near(unwSpans, misSpans, win)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (!_near(unwSpans, grpSpans, win)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (!_near(misSpans, grpSpans, win)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const count = Math.min(Math.min(unwSpans.length, misSpans.length, grpSpans.length) + 2, 6);
  const score = Math.min(1, 0.45 + 0.1 * (count - 1));
  return {
    hit: true,
    score: Math.round(score * 1000) / 1000,
    count,
    detail: mixed ? 'abilene 悖论/集体旅程失配(zh-en 混排)'
      : (zhText ? 'abilene 悖论/集体旅程失配(zh)' : 'abilene paradox/group travel mismatch(en)'),
  };
}

module.exports = {
  checkAbileneParadox,
  __internals: () => ({
    UNWILLING_ZH, UNWILLING_EN, MISREAD_ZH, MISREAD_EN, GROUP_ZH, GROUP_EN,
    EXEMPT_GENUINE_ZH, EXEMPT_GENUINE_EN,
    EXEMPT_RECORDED_ZH, EXEMPT_RECORDED_EN,
    EXEMPT_POSTMORTEM_ZH, EXEMPT_POSTMORTEM_EN,
    STRONG_NEG_ZH, STRONG_NEG_EN, SPAN_NEG_ZH, SPAN_NEG_EN,
    TAIL_NEG_ZH, TAIL_NEG_EN,
    PAIR_ZH, PAIR_EN,
  }),
};
