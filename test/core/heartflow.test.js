// 零依赖版本：原先依赖 jest 的 describe/expect 全局，在 Node 下直接
// "ReferenceError: describe is not defined"，属于永远不会通过的僵尸测试。
const assert = require('assert');

const mod = require('../../src/core/heartflow.js');

let passed = 0;
let failed = 0;

const tests = [];

function test(name, fn) {
  tests.push({ name, fn });
}

async function runTests() {
  for (const { name, fn } of tests) {
    try {
      await fn();
      passed++;
      console.log(`  ✓ ${name}`);
    } catch (e) {
      failed++;
      console.log(`  ✗ ${name}`);
      console.log(`    ${e.message}`);
    }
  }
  console.log(`\n测试结果: ${passed} 通过, ${failed} 失败, 共 ${passed + failed} 个`);
  if (failed) process.exitCode = 1;
}

test('模块可加载', () => {
  assert.ok(mod, 'heartflow 模块应可 require');
});

test('导出 HeartFlow 构造器或工厂函数', () => {
  const ctor = mod.HeartFlow || mod.createHeartFlow;
  assert.strictEqual(typeof ctor, 'function');
});

test('实例可启动并自报版本', async () => {
  const hf = mod.createHeartFlow ? mod.createHeartFlow({ silent: true }) : new mod.HeartFlow({ silent: true });
  const s = hf.start();
  if (s && typeof s.then === 'function') return s.then(() => {
    assert.ok(hf.version, '应能读到版本号');
    if (hf.shutdown) hf.shutdown();
  });
  assert.ok(hf.version, '应能读到版本号');
  if (hf.shutdown) hf.shutdown();
});

runTests().catch(e => {
  console.error(`  ✗ 测试运行器异常: ${e.message}`);
  process.exitCode = 1;
});
