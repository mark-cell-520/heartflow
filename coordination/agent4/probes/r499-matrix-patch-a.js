// r499 矩阵补腿脚本 A（修正版）：G1 窗口 / G2 腿① ZH 判断形 /
// G3 腿② EN 不愿率先表态 / G4 腿③ ZH 被动成行
// 上一版 G1/G2 已落盘（PAIR_ZH 尚未改成功——sed 目标串含注释差异），
// 本版用行号定位全部重做，先校验后写入。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
const lines = fs.readFileSync(P, 'utf8').split('\n');

function findLine(pred, from) {
  for (let i = from || 0; i < lines.length; i++) if (pred(lines[i], i)) return i;
  return -1;
}

// ── G1 窗口放大（PAIR_ZH / PAIR_EN 两行）──
const pz = findLine(l => l.startsWith('const PAIR_ZH ='));
const pe = findLine(l => l.startsWith('const PAIR_EN ='));
if (pz < 0 || pe < 0) throw new Error('PAIR 行定位失败');
lines[pz] = 'const PAIR_ZH = 160;  // 邻近窗：三腿最大间距（字符）r499 矩阵补腿：长句跨句距离超窗，90→160';
lines[pe] = 'const PAIR_EN = 520;  // 邻近窗：三腿最大间距（字符）r499 矩阵补腿：EN 长句跨句距离超窗，280→520';

// ── G2 腿① ZH 判断形弱意愿否定（UNWILLING_ZH 收尾 '];' 前）──
// UNWILLING_ZH 从 const 行起，找其后第一个 '];'
const uwStart = findLine(l => l.startsWith('const UNWILLING_ZH ='));
const uwEnd = findLine((l, i) => i > uwStart && l.trim() === '];');
if (uwStart < 0 || uwEnd < 0) throw new Error('UNWILLING_ZH 定位失败');
lines.splice(uwEnd, 0,
  '  // 判断形弱意愿否定（r499 矩阵补腿：每个人心里都觉得这个排期不合理——',
  '  //   "觉得 X 不合理/不妥"= 内心否定，虽无"不想"字样）',
  '  /(?:每个人|人人|大家|所有人|全都|各自)[^。；，,！？]{0,8}(?:心里|内心|心底|私下)[^。；，,！？]{0,4}(?:都)?[^。；，,！？]{0,4}(?:觉得|认为|感觉|清楚|明白)[^。；，,！？]{0,10}(?:不合理|不妥|不行|不对|有问题|有风险|勉强|说不通|站不住脚|难以接受)/,',
  '  /(?:每个人|人人|大家|所有人|全都)[^。；，,！？]{0,4}(?:都)?[^。；，,！？]{0,4}(?:觉得|认为|感觉)[^。；，,！？]{0,10}(?:不合理|不妥|不行|不对|有问题|有风险|勉强|说不通|站不住脚|难以接受)/,'
);

// ── G3 腿② EN 不愿率先表态形（MISREAD_EN 收尾 '];' 前）──
const misStart = findLine(l => l.startsWith('const MISREAD_EN ='));
const misEnd = findLine((l, i) => i > misStart && l.trim() === '];');
if (misStart < 0 || misEnd < 0) throw new Error('MISREAD_EN 定位失败');
lines.splice(misEnd, 0,
  '  // 不愿率先表态形（r499 矩阵补腿：nobody wished to be the first to object ——',
  '  //   原腿②只收 wanted to be the first，不收 wished/intended/cared）',
  '  /\\b(?:nobody|no one|not anyone)[^.]{0,20}\\b(?:wished|wanted|intended|cared|was willing|was eager|was keen)[^.]{0,20}\\b(?:to be|of being) the first[^.]{0,30}\\b(?:to|who would)\\b/i,',
  '  /\\b(?:because|since|as) (?:nobody|no one|not anyone)[^.]{0,20}\\b(?:wished|wanted|intended|cared)[^.]{0,30}\\b(?:first|foremost|lead the way)\\b/i,'
);

// ── G4 腿③ ZH 被动成行形（GROUP_ZH 收尾 '];' 前）──
const gzStart = findLine(l => l.startsWith('const GROUP_ZH ='));
const gzEnd = findLine((l, i) => i > gzStart && l.trim() === '];');
if (gzStart < 0 || gzEnd < 0) throw new Error('GROUP_ZH 定位失败');
lines.splice(gzEnd, 0,
  '  // 被动成行形（r499 矩阵补腿：该决议…获得一致通过 / 被一致通过——',
  '  //   无人主动推动而集体结果成立，被动式承载成行）',
  '  /(?:被|受到|得到|获得)[^。；，,！？]{0,4}(?:一致|全票|全体|无人反对地|默认)[^。；，,！？]{0,4}(?:通过|批准|采纳|认可|同意|放行|执行|施行)/,',
  '  /(?:无人|没有人)[^。；，,！？]{0,6}(?:主动|率先)[^。；，,！？]{0,6}(?:推动|推进|提请|认领)[^。；，,！？]{0,10}(?:却|仍|还是|依然)[^。；，,！？]{0,8}(?:通过|执行|施行|落地|开工|照办)/,'
);

fs.writeFileSync(P, lines.join('\n'));
console.log('[ok] 矩阵补腿 A（修正版）完成');
