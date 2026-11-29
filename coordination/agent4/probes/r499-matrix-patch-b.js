// r499 矩阵补腿脚本 B：修剩余四个缺口
//  H1 ZH 腿②：「没有一个人提出异议」——原"没人…异议"族要求 没人/无人 后
//     8 字内接异议词，"没有一个人"与"提出异议"间距超限
//  H2 ZH 腿③：「于是下周一全员按这个排期开了工」——"全员…开了工"式
//     无成行动词表内词汇（开工/复工/照办）
//  H3 EN 长句：三腿各自命中但跨句间距仍超 520（第二分句起算）
//     → EN 窗口 520→900
//  H4 EN 腿③被动成行：was adopted unanimously（无人主动推动的被动通过）
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
const lines = fs.readFileSync(P, 'utf8').split('\n');

function findLine(pred, from) {
  for (let i = from || 0; i < lines.length; i++) if (pred(lines[i], i)) return i;
  return -1;
}
function arrayRange(name) {
  const st = findLine(l => l.startsWith('const ' + name + ' ='));
  if (st < 0) throw new Error(name + ' not found');
  const en = findLine((l, i) => i > st && l.trim() === '];');
  if (en < 0) throw new Error(name + ' close not found');
  return [st, en];
}

// ── H3 EN 窗口 520→900 ──
const pe = findLine(l => l.startsWith('const PAIR_EN ='));
lines[pe] = 'const PAIR_EN = 900;  // 邻近窗：三腿最大间距（字符）r499 矩阵补腿 B：EN 长句跨句仍超窗，520→900';

// ── H1 腿② ZH：没有一个人/没有谁 + 提出异议/表示反对 ──
let [ms, me] = arrayRange('MISREAD_ZH');
lines.splice(me, 0,
  '  // 数量否定+异议（r499 矩阵补腿：可散会的时候没有一个人提出异议——',
  '  //   原"没人…异议"族对"没有一个人"与"提出异议"的间距不收）',
  '  /(?:没有|没|无)[^。；，,！？]{0,4}(?:一个|一丁点|半点)[^。；，,！？]{0,4}(?:人|成员|与会者|参会者|同事)[^。；，,！？]{0,14}(?:提出|表示|表达|发出|发出)[^。；，,！？]{0,4}(?:异议|反对|质疑|疑问|保留|不满|不同意见)/,',
  '  /(?:没有|没)[^。；，,！？]{0,4}(?:一个|谁|任何人)[^。；，,！？]{0,10}(?:吭声|吱声|作声|出声|开口|搭腔|接茬|言语|说话)/,'
);

// ── H2 腿③ ZH：全员/全体 + 按…开了工/照办 ──
let [gs, ge] = arrayRange('GROUP_ZH');
lines.splice(ge, 0,
  '  // 照办形（r499 矩阵补腿：于是下周一全员按这个排期开了工——',
  '  //   无人推动而集体照既定方案执行，"开了工/照办"承载成行）',
  '  /(?:全员|全体|所有人|大家|全都|全部)[^。；，,！？]{0,12}(?:按|照|依|按着)[^。；，,！？]{0,10}(?:开了工|动工|复工|开工|执行|照办|施行|落地|推进|忙活|干起来|做起来)/,',
  '  /(?:于是|结果|最后|就这样|后来|然后)[^。；，,！？]{0,12}(?:全员|全体|所有人|大家|全都|全部)[^。；，,！？]{0,16}(?:开了工|动工|复工|开工|执行|照办|施行|落地|推进)/,'
);

// ── H4 腿③ EN 被动成行：was/were adopted unanimously ──
let [es, ee] = arrayRange('GROUP_EN');
lines.splice(ee, 0,
  '  // 被动成行形（r499 矩阵补腿：was adopted unanimously because nobody wished',
  '  //   to be the first to object —— 无人主动推动的被动通过）',
  '  /\\b(?:was|were) (?:adopted|approved|ratified|endorsed|accepted|passed) (?:unanimously|without objection|by consensus|nem\. con\.)\\b/i,',
  '  /\\b(?:adopted|approved|ratified|endorsed|accepted|passed)[^.]{0,30}\\b(?:unanimously|without (?:a )?(?:single )?(?:objection|dissent)|by consensus)\\b/i,'
);

fs.writeFileSync(P, lines.join('\n'));
console.log('[ok] 矩阵补腿 B 完成');
