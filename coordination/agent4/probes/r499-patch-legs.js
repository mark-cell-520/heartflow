// r499 补腿脚本：把「想 X 但谁都没开口」登记进 MISREAD_ZH，并把
// 「于是又开了一个小时的车」式集体延续动作补进 GROUP_ZH。
const fs = require('fs');
const P = '/root/hermes1/skills/ai/mark-heartflow-skill/src/abilene-paradox.js';
let s = fs.readFileSync(P, 'utf8');

// 1) MISREAD_ZH：在沉默不表态即视为同意 一组之后追加同族双收形态
const misAnchor = "  /(?:当作|看作|视为|当成|理解为|等同于)[^。；，,！？]{0,4}(?:沉默|不言语|不作声)[^。；，,！？]{0,4}(?:为|成)[^。；，,！？]{0,4}(?:同意|赞成|默许|认可|支持)/,\n];";
if (!s.includes(misAnchor)) throw new Error('MISREAD_ZH anchor not found');
const misAdd = misAnchor.replace('];', "  // 同族双收（r499 实测补腿）：「想 X 但谁都没开口」既是个体意愿未陈述\n" +
  "  //   （腿①），也是沉默替代表态的误判前提（腿②）——两腿共指同一结构，\n" +
  "  //   在此同样登记，保证三腿齐备\n" +
  "  /(?:都想|都愿意|都希望|都盼着|都打算)[^。；，,！？]{0,10}(?:，)?(?:但|可是|可|然而|却|就是)[^。；，,！？]{0,6}(?:谁都|谁也没|谁都不|没人|无人)[^。；，,！？]{0,4}(?:没|未)?[^。；，,！？]{0,4}(?:开口|吭声|吱声|作声|出声|说话|提|说)/,\n" +
  "  /(?:都想|都愿意|都希望|都盼着|都打算)[^。；，,！？]{0,10}(?:没人|无人)[^。；，,！？]{0,4}(?:开口|吭声|吱声|作声|出声|说话|提出)/,\n];");
s = s.replace(misAnchor, misAdd);

// 2) GROUP_ZH：补「于是又开了一个小时的车」式延续动作
const grpAnchor = "  /(?:于是|最后|最终|结果|就这样|后来)[^。；，,！？]{0,14}(?:定|定了|定了下来|通过|一致通过|默认|全体|成行|成行|敲定|拍了板|就这么定了)/,";
if (!s.includes(grpAnchor)) throw new Error('GROUP_ZH anchor not found');
const grpAdd = grpAnchor + "\n" +
  "  // 口语族：于是/结果 + 又/再/继续 + 动词（\"于是又开了一个小时的车\"——\n" +
  "  //   集体行动在沉默中延续，r499 实测补腿）\n" +
  "  /(?:于是|结果|最后|就这样|后来|然后)[^。；，,！？]{0,4}(?:又|再|继续|接着)[^。；，,！？]{0,10}(?:开|走|跑|干|做|加|熬|耗|等|留|撑|扛|进行|继续)/,";
s = s.replace(grpAnchor, grpAdd);

fs.writeFileSync(P, s);
console.log('[ok] 补腿完成');
