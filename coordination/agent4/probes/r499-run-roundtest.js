// r499 轮测真实 harness 运行器（绕开 shell 转义坑）
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const fn = require(path + '/test/round-499-abilene-paradox.test.js');

let p = 0, f = 0;
const fails = [];
fn({
  test: (n, f2) => {
    try { f2(); p++; console.log('  ✓ ' + n); }
    catch (e) { f++; fails.push(n + ': ' + String(e.message).split('\n')[0]); console.log('  ✗ ' + n); }
  },
});
console.log('测试结果: ' + p + ' 通过, ' + f + ' 失败, 共 ' + (p + f) + ' 个');
fails.forEach(x => console.log('    ' + x));
process.exit(f === 0 ? 0 : 1);
