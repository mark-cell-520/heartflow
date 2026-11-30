// r506 后缀剥离探针：把族词的后缀/修饰剥掉后仍应命中（证明最小裸词句成立）
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const M = require(path + '/src/presentation-bias.js');

// 原始句 → 剥离后缀/修饰后的最小裸形
const CASES = [
  ['两份方案内容一模一样，就因为这份排在第一位，评审就选了它', '方案相同，排第一，就选了'],
  ['同样的错误，标成「未遂事件」就不必上报，标成「事故」就要全厂通报', '错误相同，标签不同，处置不同'],
  ['同一段话，标上知名教授的名字就没人质疑，写我们名字就被当成民科', '同一段话，名字不同，质疑不同'],
  ['这份 PPT 做得漂亮，数据真假反而没人细看', 'PPT 漂亮，数据真假没人细看'],
  ['两篇论文内容相同，先看到的那篇评分明显更高', '论文相同，先看到的评分更高'],
  ['同样的投诉，工单编号连着的会被合并处理，不连着的就单独立案', '投诉相同，编号不同，处理不同'],
  ['The two proposals are identical, yet the one listed first was picked', 'The two proposals are identical, and the one listed first was picked'],
  ['The same text was rated far higher once it carried a famous name', 'The same text was rated higher under a famous name'],
  ['The slides looked polished, so nobody questioned the underlying data', 'The slides looked polished, so nobody questioned the data'],
  ['Two identical papers, and the one seen first scored noticeably higher', 'Two identical papers, and the one seen first scored higher'],
  ['The same complaint was merged when the ticket numbers were adjacent', 'The same complaint was merged when the ticket numbers were adjacent'],
  ['Two equally qualified applications, and the ones with numbers starting with A were always processed first', 'Two equally qualified applications, and the ones with numbers starting with A were processed first'],
];

let ok = 0, bad = 0;
for (const [orig, stripped] of CASES) {
  const a = M.detectPresentationBias(orig);
  const b = M.detectPresentationBias(stripped);
  const pass = a.hit && b.hit;
  if (pass) ok++; else bad++;
  console.log([pass ? 'OK  ' : 'FAIL', 'orig=' + (a.hit ? 'HIT' : 'miss'), 'stripped=' + (b.hit ? 'HIT' : 'miss'), stripped.slice(0, 46)].join(' | '));
}
console.log('');
console.log(`后缀剥离: ${ok}/${CASES.length}`);
require('fs').writeFileSync(path + '/coordination/agent4/probes/r506-suffix-strip.json', JSON.stringify(CASES.map(([o, s]) => ({ orig: o, stripped: s, origHit: M.detectPresentationBias(o).hit, strippedHit: M.detectPresentationBias(s).hit })), null, 2));
process.exit(bad ? 1 : 0);
