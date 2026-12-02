'use strict';

// R521 runner 专项回归：只验证 runner 基础设施，不启动全量测试。
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  MEM_GATE,
  parseCountedSummary,
  mergeChildOutput,
  taskWithBestRunner,
  runChild,
  runSerialTasks,
  writeTestCountCache,
  collectTestFiles,
} = require('./run-all.js');

const TEST_DIR = __dirname;
let passed = 0;
let failed = 0;
let nextIdx = 0;

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failed++;
    console.log(`  ✗ ${name}`);
    console.log(`    ${e.stack || e.message}`);
  }
}

function task(label, execCapture) {
  const idx = nextIdx++;
  return { label, argv: [], idx, total: 1, execCapture };
}

async function run() {
  await test('stdout+stderr 合并后可解析 stderr 中的计数汇总', () => {
    const merged = mergeChildOutput('前置日志', '测试结果: 2 通过, 1 失败, 共 3 个');
    assert.deepStrictEqual(parseCountedSummary(merged, true), { passed: 2, failed: 1 });
  });

  await test('普通 exit 1 空输出不重试', async () => {
    let calls = 0;
    const result = await runChild(task('ordinary-exit-1', async () => {
      calls++;
      return { stdout: '', stderr: '', err: { code: 1, signal: null, killed: false } };
    }));
    assert.strictEqual(calls, 1);
    assert.strictEqual(result.kind, 'crash');
  });

  await test('外部信号杀死后重试一次', async () => {
    const oldSnapshot = MEM_GATE.snapshot;
    const oldOomDelta = MEM_GATE.oomDelta;
    MEM_GATE.snapshot = () => ({ ev: {} });
    MEM_GATE.oomDelta = () => null;
    let calls = 0;
    try {
      const result = await runChild(task('external-signal-retry', async () => {
        calls++;
        if (calls === 1) return { stdout: '', stderr: '', err: { code: null, signal: 'SIGKILL', killed: false } };
        return { stdout: '测试结果: 1 通过, 0 失败', stderr: '', err: null };
      }));
      assert.strictEqual(calls, 2);
      assert.strictEqual(result.kind, 'ok');
    } finally {
      MEM_GATE.snapshot = oldSnapshot;
      MEM_GATE.oomDelta = oldOomDelta;
    }
  });

  await test('基础设施错误重试一次', async () => {
    let calls = 0;
    const result = await runChild(task('infrastructure-retry', async () => {
      calls++;
      if (calls === 1) return { stdout: '', stderr: 'spawn ENOENT', err: { code: 'ENOENT', signal: null, killed: false } };
      return { stdout: '测试结果: 1 通过, 0 失败', stderr: '', err: null };
    }));
    assert.strictEqual(calls, 2);
    assert.strictEqual(result.kind, 'ok');
  });

  await test('stderr 断言失败不误记 crash', async () => {
    const result = await runChild(task('assertion-on-stderr', async () => ({
      stdout: '',
      stderr: 'AssertionError: expected 1 to equal 2',
      err: { code: 1, signal: null, killed: false },
    })));
    assert.strictEqual(result.kind, 'failed');
  });

  await test('非零退出即使自报 0 失败也返回失败终态', async () => {
    const result = await runChild(task('nonzero-zero-fail', async () => ({
      stdout: '测试结果: 1 通过, 0 失败, 共 1 个',
      stderr: '',
      err: { code: 1, signal: null, killed: false },
    })));
    assert.strictEqual(result.kind, 'failed');
  });

  await test('真实子进程 stderr 汇总按失败而非崩溃解析', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hf-r521-runner-'));
    try {
      const fixture = path.join(dir, 'stderr-summary.js');
      fs.writeFileSync(fixture, "console.error('测试结果: 1 通过, 1 失败, 共 2 个'); process.exit(1);\n");
      const t = task('integration-stderr-summary');
      t.argv = [fixture];
      delete t.execCapture;
      const result = await runChild(t);
      assert.strictEqual(result.kind, 'failed');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  await test('mocha-shim 文件不再同时注入 jest preload', () => {
    const files = collectTestFiles(TEST_DIR);
    const mochaFiles = files.filter((rel) => {
      const src = fs.readFileSync(path.join(TEST_DIR, rel), 'utf8');
      return /require\(['"][^'"]*helpers\/mocha-shim(?:\.js)?['"]\)/.test(src);
    });
    assert.ok(mochaFiles.length >= 23, `mocha-shim 文件应至少覆盖已知的 23 个，实得 ${mochaFiles.length}`);
    for (const rel of mochaFiles) {
      const selected = taskWithBestRunner(rel, rel, 0, 1);
      assert.ok(!selected.argv.includes(path.join(TEST_DIR, '_jest-globals.js')), `${rel} 仍注入了 jest preload`);
    }
    const jestStyle = taskWithBestRunner('jest', 'not-real.test.js', 0, 1, "describe('x', () => {});\n");
    assert.deepStrictEqual(jestStyle.argv.slice(0, 2), ['-r', path.join(TEST_DIR, '_jest-globals.js')]);
  });

  await test('串行任务非 ok 立即回滚且阶段末最终回滚', async () => {
    const events = [];
    const results = [{ kind: 'ok' }, { kind: 'crash' }, { kind: 'ok' }];
    let rollbackCalls = 0;
    await runSerialTasks([
      { label: 'one', idx: 0 },
      { label: 'two', idx: 1 },
      { label: 'three', idx: 2 },
    ], { snap: true }, {
      gate: { acquire: async () => {}, enter: () => {}, leave: () => {} },
      runChild: async (t) => {
        events.push(`run:${t.label}`);
        return results[t.idx];
      },
      rollback: () => {
        rollbackCalls++;
        events.push(`rollback:${rollbackCalls}`);
        return ['src/example.js'];
      },
    });
    assert.deepStrictEqual(events, ['run:one', 'run:two', 'rollback:1', 'run:three', 'rollback:2']);
  });

  await test('分段运行不覆盖全量缓存，完整运行通过 rename 原子写入', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hf-r521-count-'));
    const target = path.join(dir, 'test-count.json');
    const oldRename = fs.renameSync;
    const renames = [];
    try {
      fs.writeFileSync(target, JSON.stringify({ passed: 9, failed: 0, total: 9, at: 'sentinel' }));
      assert.strictEqual(writeTestCountCache({ passed: 1, failed: 0, total: 1 }, target, { slice: true }), false);
      assert.deepStrictEqual(JSON.parse(fs.readFileSync(target, 'utf8')), { passed: 9, failed: 0, total: 9, at: 'sentinel' });

      fs.renameSync = (from, to) => {
        renames.push({ from, to });
        return oldRename(from, to);
      };
      assert.strictEqual(writeTestCountCache({ passed: 2, failed: 1, total: 3, at: 'now' }, target), true);
      assert.strictEqual(renames.length, 1);
      assert.strictEqual(path.dirname(renames[0].from), dir);
      assert.strictEqual(renames[0].to, target);
      assert.deepStrictEqual(JSON.parse(fs.readFileSync(target, 'utf8')), { passed: 2, failed: 1, total: 3, at: 'now' });
      assert.deepStrictEqual(fs.readdirSync(dir), ['test-count.json']);
    } finally {
      fs.renameSync = oldRename;
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  console.log(`\n测试结果: ${passed} 通过, ${failed} 失败, 共 ${passed + failed} 个`);
  if (failed) process.exitCode = 1;
}

run().catch((e) => {
  console.error(`  ✗ 测试运行器异常: ${e.stack || e.message}`);
  process.exitCode = 1;
});
