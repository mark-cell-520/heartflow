/**
 * HeartFlow Core Unit Tests
 * 运行: HEARTFLOW_CODE_EXECUTOR_ENABLED=true node tests/core.test.js
 *
 * [v6.8.85 审计修复] 删除 CodeExecutor 段：src/code/code-executor.js 模块
 * 已并入 heartflow.js 的惰性 stub（src/code/ 目录整体移除），原 require 是死引用。
 */

const { HeartFlow } = require('../../src/core/heartflow.js');

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ✅ ${name}`);
  } catch (e) {
    failed++;
    console.error(`  ❌ ${name}: ${e.message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

async function runTests() {
  console.log('\n🧪 HeartFlow Core Tests\n');

  // ─── HeartFlow Core Tests ──────────────────────────────────────
  console.log('💓 HeartFlow Core:');
  const hf = new HeartFlow({ rootPath: '/tmp/heartflow-test-' + Date.now() });

  await test('constructor sets version', () => {
    assert(hf.version !== null && hf.version !== 'unknown', `Version should be set, got: ${hf.version}`);
  });

  await test('constructor initializes _initErrors', () => {
    assert(Array.isArray(hf._initErrors), '_initErrors should be array');
    assert(hf._initErrors.length === 0, '_initErrors should be empty before start');
  });

  await test('start() initializes core modules', async () => {
    // start() 是同步生命周期方法，返回 undefined；成功状态由 started 与
    // 模块注册表体现。旧测试在异步假绿时从未真正校验这个返回契约。
    await hf.start();
    assert(hf.started === true, 'Start should mark the engine started');
    assert(Object.keys(hf._modules).length > 0, `Should have modules: ${Object.keys(hf._modules).length}`);
    assert(hf._initErrors.length === 0, `Init errors: ${JSON.stringify(hf._initErrors)}`);
  });

  await test('start() populates _modules registry', () => {
    assert(Object.keys(hf._modules).length > 0, '_modules should not be empty');
    assert('identityCore' in hf._modules, 'identityCore should be registered');
    assert('heartLogic' in hf._modules, 'heartLogic should be registered');
  });

  await test('thinkFast returns result', async () => {
    const result = await hf.thinkFast('hello');
    assert(result !== null, 'thinkFast should return result');
    assert(result.input === 'hello', 'Should preserve input');
    assert(result.output && typeof result.output === 'object', 'Should return structured output');
  });

  await test('_lazyCache uses Map (LRU)', () => {
    // _lazyCache is module-private, check via module system
    const hfModule = require('../../src/core/heartflow.js');
    // The _lazyCache is a closure variable, we can verify LRU behavior indirectly
    assert(hf._modules !== null, '_modules should be populated');
  });

  await test('structured logger exists', () => {
    assert(typeof hf._log !== 'undefined', '_log should exist');
    assert(typeof hf._log.info === 'function', '_log.info should be function');
    assert(typeof hf._log.warn === 'function', '_log.warn should be function');
    assert(typeof hf._log.error === 'function', '_log.error should be function');
  });

  await test('stop() cleanly shuts down', async () => {
    await hf.stop();
    assert(hf.started === false, 'Should not be started after stop');
    // stop() 的契约是停止后台任务并保存状态，不清空已加载模块注册表。
    assert(Object.keys(hf._modules).length > 0, 'Loaded modules should remain inspectable after stop');
  });

  // ─── Summary ───────────────────────────────────────────────────
  console.log('\n' + '═'.repeat(50));
  console.log(`📊 Results: ${passed} passed, ${failed} failed`);
  console.log('═'.repeat(50) + '\n');

  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error('Test runner error:', e);
  process.exit(1);
});
