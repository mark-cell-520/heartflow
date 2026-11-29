// r499 补腿脚本 2：「都不想当第一个拒绝的人」→ MISREAD_ZH；
// 「就平分了」→ GROUP_ZH（无人愿意时的被动分配结果）
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

// 1) MISREAD_ZH：追加在沉默不表态一组之后
const misAnchor = "  /(?:都想|都愿意|都希望|都盼着|都打算)[^。；，,！？]{0,10}(?:没人|无人)[^。；，,！？]{0,4}(?:开口|吭声|吱声|作声|出声|说话|提出)/,\n];";
if (!s.includes(misAnchor)) throw new Error('MISREAD_ZH anchor not found');
const misAdd = misAnchor.replace('];',
  "  // 都不想当第一个 X 的人（r499 实测补腿：都不想当第一个拒绝的人——\n" +
  "  //   \"第一个\"正是本族的结构标志：无人愿承担表态成本）\n" +
  "  /(?:都不想|谁都不想|人人都不想|大家都不想|都不愿意|不愿|不肯)[^。；，,！？]{0,6}(?:当|做|成为|做那)[^。；，,！？]{0,4}(?:第一个|首位|头一个|第一个站出来的)[^。；，,！？]{0,8}(?:的)?[^。；，,！？]{0,4}(?:人|者|家伙|角色)/,\n" +
  "  /(?:第一个|首位|头一个)[^。；，,！？]{0,4}(?:拒绝|反对|说不|提出|开口|站出来|表态|退出|走人|接手|承担)[^。；，,！？]{0,4}(?:的)?[^。；，,！？]{0,4}(?:人|者)?[^。；，,！？]{0,6}(?:没人|无人|谁都不|没有[一个]人)/,\n];");
s = s.replace(misAnchor, misAdd);

// 2) GROUP_ZH：追加「就平分了/就默认了/就都接下来了」式被动分配结果
const grpAnchor = "  /(?:于是|结果|最后|就这样|后来|然后)[^。；，,！？]{0,4}(?:又|再|继续|接着)[^。；，,！？]{0,10}(?:开|走|跑|干|做|加|熬|耗|等|留|撑|扛|进行|继续)/,";
if (!s.includes(grpAnchor)) throw new Error('GROUP_ZH anchor not found');
const grpAdd = grpAnchor + "\n" +
  "  // 被动分配结果（r499 实测补腿：\"就平分了\"——无人主动认领时的\n" +
  "  //   摊派式结果，集体行动的另一种成行形态）\n" +
  "  /(?:就|只好|只能|最终|最后|于是)[^。；，,！？]{0,4}(?:平分|均分|摊|分摊|均摊|轮流|轮着|抓阄|抽签|默认给|硬塞|推来推去|互相推|踢皮球)/,";
s = s.replace(grpAnchor, grpAdd);

fs.writeFileSync(P, s);
console.log('[ok] 补腿 2 完成');
