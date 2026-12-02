'use strict';
// r521 专项：全部在临时副本 + mock git/npm 中验证，绝不触碰真实远端或 registry。
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const REPO = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'r521-upgrade-'));
let passed = 0;
let failures = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  PASS ' + name); }
  catch (e) { failures++; console.error('  FAIL ' + name + '\n' + e.stack); process.exitCode = 1; }
}
function write(p, s) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); }
function json(p, o) { write(p, JSON.stringify(o, null, 2)); }
function fixture(name) {
  const root = path.join(tmp, name);
  for (const f of ['scripts/upgrade-engine.js', 'scripts/auto-commit-round.js', 'scripts/auto-upgrade-hourly.js']) {
    write(path.join(root, f), fs.readFileSync(path.join(REPO, f)));
  }
  write(path.join(root, 'VERSION'), '1.2.3\n');
  json(path.join(root, 'package.json'), { version: '1.2.3' });
  write(path.join(root, 'SKILL.md'), 'version: 1.2.3\n| 1.2.3 |\n');
  write(path.join(root, 'README.md'), '3 passing tests\n| 1.2.3 |\n');
  write(path.join(root, 'UPGRADE_LOG.md'), 'v1.2.3\n');
  json(path.join(root, 'data/test-count.json'), { passed: 3 });
  write(path.join(root, 'src/core/version.js'), "let VERSION = '1.2.3';\n");
  write(path.join(root, 'src/index.js'), 'module.exports = { discriminate: () => ({ dimensions: {} }) };\n');
  write(path.join(root, 'src/gate.js'), 'module.exports = { gate: () => ({ gate: { action: "allow" }, findings: [] }) };\n');
  json(path.join(root, 'data/upgrade-state.json'), { round: 0 });
  json(path.join(root, 'data/upgrade-queue.json'), []);
  const bin = path.join(root, 'mock-bin');
  write(path.join(bin, 'git'), `#!/usr/bin/env node
const fs=require('fs'); const a=process.argv.slice(2); const root=process.cwd();
fs.appendFileSync(root+'/calls.log', a.join(' ')+'\\n');
if(a[0]==='status'){process.stdout.write(process.env.MOCK_DIRTY||'');process.exit(0)}
if(a[0]==='rev-parse'){process.stdout.write(a.includes('--abbrev-ref')?'main\\n':a[1]==='heartflow/main'?(process.env.MOCK_REMOTE||'bbb')+'\\n':'aaa\\n');process.exit(0)}
if(a[0]==='log'){
 if(a.includes('heartflow/main..HEAD'))process.stdout.write(process.env.MOCK_UNPUSHED||'');
 else if(a.includes('--oneline'))process.stdout.write('abc v1.2.3\\n');
 process.exit(0);
}
if(a[0]==='ls-files')process.exit(0);
if(a[0]==='push'){if(process.env.MOCK_PUSH_OK!=='1'){process.stderr.write('mock push rejected\\n');process.exit(1)}process.exit(0)}
if(a[0]==='fetch'){process.stdout.write((process.env.MOCK_REMOTE||'bbb')+'\\n');process.exit(0)}
if(a[0]==='add'){if(process.env.MOCK_ADD_FAIL){process.stderr.write('add rejected\\n');process.exit(1)}process.exit(0)}
if(a[0]==='commit'){if(process.env.MOCK_COMMIT_FAIL){process.stderr.write('commit rejected\\n');process.exit(1)}process.exit(0)}
`);
  write(path.join(bin, 'npm'), `#!/usr/bin/env node
const fs=require('fs');fs.appendFileSync(process.cwd()+'/calls.log','npm '+process.argv.slice(2).join(' ')+'\\n');
if(process.argv[2]==='view'){process.stdout.write(process.env.MOCK_PUBLISHED||'0.0.1\\n');process.exit(0)}
if(process.argv[2]==='publish'){process.stdout.write('+ @yun520-1/heartflow@1.2.3\\n');process.exit(0)}
`);
  for (const f of ['git', 'npm']) fs.chmodSync(path.join(bin, f), 0o755);
  return { root, bin, env: { ...process.env, PATH: bin + ':' + process.env.PATH, MOCK_UNPUSHED: 'ccc pending\n' } };
}
function run(f, args, env) {
  const r = spawnSync(process.execPath, [path.join(f.root, 'scripts', args[0]), ...args.slice(1)], { cwd: f.root, env: { ...f.env, ...env }, encoding: 'utf8', timeout: 20000 });
  r.output = r.stdout + r.stderr;
  return r;
}
function calls(f) { const p = path.join(f.root, 'calls.log'); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; }

try {
  test('init 退出保留工作期锁，owner token 写入 state', () => {
    const f = fixture('init');
    const r = run(f, ['upgrade-engine.js', 'init']);
    assert.strictEqual(r.status, 0, r.output);
    const lock = JSON.parse(fs.readFileSync(path.join(f.root, 'data/.upgrade.lock')));
    assert.ok(lock.owner);
    assert.strictEqual(lock.pid, r.pid);
    assert.strictEqual(JSON.parse(fs.readFileSync(path.join(f.root, 'data/upgrade-state.json'))).lockOwner, lock.owner);
  });
  test('init 不因旧 init 进程已退出而接管 owner 工作期锁', () => {
    const f = fixture('init-no-takeover');
    json(path.join(f.root, 'data/.upgrade.lock'), { owner: 'working-round', pid: 99999999 });
    const r = spawnSync(process.execPath, [path.join(f.root, 'scripts/upgrade-engine.js'), 'init'], { cwd: f.root, env: f.env, encoding: 'utf8', timeout: 500 });
    assert.strictEqual(r.error && r.error.code, 'ETIMEDOUT', r.stdout + r.stderr);
    assert.strictEqual(JSON.parse(fs.readFileSync(path.join(f.root, 'data/.upgrade.lock'))).owner, 'working-round');
  });
  test('finish 拒绝他人锁，不执行 git、不删锁', () => {
    const f = fixture('finish-owner');
    json(path.join(f.root, 'data/.upgrade.lock'), { owner: 'other', pid: process.pid });
    json(path.join(f.root, 'data/upgrade-state.json'), { lockOwner: 'mine' });
    const r = run(f, ['upgrade-engine.js', 'finish']);
    assert.strictEqual(r.status, 1, r.output);
    assert.match(r.output, /不删除他人锁/);
    assert.strictEqual(calls(f), '');
    assert.strictEqual(JSON.parse(fs.readFileSync(path.join(f.root, 'data/.upgrade.lock'))).owner, 'other');
  });
  test('init 异常退出释放自己的锁', () => {
    const f = fixture('init-error');
    fs.rmSync(path.join(f.root, 'VERSION'));
    const r = run(f, ['upgrade-engine.js', 'init']);
    assert.notStrictEqual(r.status, 0, r.output);
    assert.ok(!fs.existsSync(path.join(f.root, 'data/.upgrade.lock')), '异常 init 不得遗留锁');
  });
  test('finish 自动落盘异常时也释放自己的锁', () => {
    const f = fixture('finish-error');
    const r = run(f, ['upgrade-engine.js', 'init']);
    assert.strictEqual(r.status, 0, r.output);
    const r2 = run(f, ['upgrade-engine.js', 'finish'], { MOCK_ADD_FAIL: '1' });
    assert.notStrictEqual(r2.status, 0, r2.output);
    assert.ok(!fs.existsSync(path.join(f.root, 'data/.upgrade.lock')), '异常 finish 不得遗留锁');
  });
  test('finish push 失败退出 1 并记录 local-complete-remote-failed', () => {
    const f = fixture('finish-push');
    const r = run(f, ['upgrade-engine.js', 'init']);
    assert.strictEqual(r.status, 0, r.output);
    const r2 = run(f, ['upgrade-engine.js', 'finish']);
    assert.strictEqual(r2.status, 1, r2.output);
    assert.match(r2.output, /仅本地完成/);
    assert.doesNotMatch(r2.output, /✅ 本轮完成/);
    const st = JSON.parse(fs.readFileSync(path.join(f.root, 'data/upgrade-state.json')));
    assert.strictEqual(st.lastFinishStatus, 'local-complete-remote-failed');
    assert.ok(st.lastChecks.includes('FAIL 远程推送'));
    assert.ok(!fs.existsSync(path.join(f.root, 'data/.upgrade.lock')));
  });
  test('publish push 失败阻止 npm publish', () => {
    const f = fixture('publish-push-fail');
    const r = run(f, ['upgrade-engine.js', 'publish', '--yes']);
    assert.strictEqual(r.status, 1, r.output + '\nCALLS:\n' + calls(f));
    assert.match(r.output, /未执行 npm publish/);
    assert.match(calls(f), /^push /m);
    assert.doesNotMatch(calls(f), /npm publish/);
  });
  test('publish 在 push 后仍核对远端 ref，不一致阻止 npm publish', () => {
    const f = fixture('publish-ref-mismatch');
    const r = run(f, ['upgrade-engine.js', 'publish', '--yes'], { MOCK_PUSH_OK: '1', MOCK_REMOTE: 'bbb' });
    assert.strictEqual(r.status, 1, r.output);
    assert.match(r.output, /heartflow\/main .* != HEAD/);
    assert.match(calls(f), /^push /m); // 即使无未推送计数也必须主动同步
    assert.doesNotMatch(calls(f), /npm publish/);
  });
  for (const [env, cmd] of [['MOCK_ADD_FAIL', 'add'], ['MOCK_COMMIT_FAIL', 'commit']]) {
    test(`auto-commit-round ${cmd} 失败非零退出`, () => {
      const f = fixture('commit-' + cmd);
      write(path.join(f.root, 'tracked.txt'), 'dirty\n');
      const r = run(f, ['auto-commit-round.js'], { MOCK_DIRTY: ' M tracked.txt\n', [env]: '1' });
      assert.strictEqual(r.status, 1, r.output);
      assert.ok(!fs.existsSync(path.join(f.root, '.git/AUTO_COMMIT_MSG')));
    });
  }
  test('auto-upgrade-hourly 外层锁被占用时安全跳过且不读工作区', () => {
    const f = fixture('hourly-lock');
    const lock = path.join(f.root, 'data/.auto-upgrade-hourly.flock');
    fs.mkdirSync(path.dirname(lock), { recursive: true });
    const r = spawnSync('flock', ['-n', lock, process.execPath, path.join(f.root, 'scripts/auto-upgrade-hourly.js')], { cwd: f.root, env: f.env, encoding: 'utf8' });
    assert.notStrictEqual(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout + r.stderr, /未获得全程 flock/);
    assert.strictEqual(calls(f), '');
  });
  test('auto-upgrade-hourly 拿锁后重查脏工作区并失败', () => {
    const f = fixture('hourly-dirty');
    const r = run(f, ['auto-upgrade-hourly.js'], { MOCK_DIRTY: ' M foreign.txt\n' });
    assert.strictEqual(r.status, 1, r.output);
    assert.match(r.stdout + r.stderr, /dirty working tree/);
    assert.match(calls(f), /^status /);
  });
  test('auto-upgrade-hourly 脏工作区检查忽略自身 flock 文件', () => {
    const src = fs.readFileSync(path.join(REPO, 'scripts/auto-upgrade-hourly.js'), 'utf8');
    const code = src.slice(src.indexOf('function porcelainPath('), src.indexOf('function gitDiffStat('));
    const ctx = { git: () => '?? data/.auto-upgrade-hourly.flock\n M src/index.js\n' };
    vm.createContext(ctx); vm.runInContext(code, ctx);
    assert.deepStrictEqual(Array.from(ctx.gitStatus()), [' M src/index.js']);
  });
  test('测试门禁按 ID 集合而非总数；总数相同的新失败仍被拦', () => {
    const src = fs.readFileSync(path.join(REPO, 'scripts/auto-upgrade-hourly.js'), 'utf8');
    const code = src.slice(src.indexOf('function readStockBaseline()'), src.indexOf('function runTests()'));
    const baseline = ['a.test.js old-a', 'b.test.js old-b'];
    const ctx = { readJson: (p, fb) => p === 'x' ? { failedIds: baseline } : { count: 99 }, TEST_COUNT_PATH: 'x', KNOWN_FAILURES_PATH: 'y' };
    vm.createContext(ctx); vm.runInContext(code, ctx);
    const output = (a, b) => `测试结果: 10 通过, 2 失败\n失败的测试:\n  - ${a}\n  - ${b}\n`;
    assert.strictEqual(ctx.parseTestResult(output('a.test.js old-a', 'b.test.js old-b')).ok, true);
    const r = ctx.parseTestResult(output('a.test.js old-a', 'c.test.js brand-new'));
    assert.strictEqual(r.ok, false);
    assert.deepStrictEqual(Array.from(r.newFailureIds), ['c.test.js brand-new']);
    assert.strictEqual(ctx.parseTestResult('测试结果: 12 通过, 0 失败').ok, true); // 存量失败被修好
  });
  test('基线缺 ID 时拒绝放行；失败清单缺失也拒绝放行', () => {
    const src = fs.readFileSync(path.join(REPO, 'scripts/auto-upgrade-hourly.js'), 'utf8');
    const code = src.slice(src.indexOf('function readStockBaseline()'), src.indexOf('function runTests()'));
    const ctx = { readJson: (p, fb) => p.includes('test-count') ? { failed: 2 } : {}, TEST_COUNT_PATH: 'x', KNOWN_FAILURES_PATH: 'y' };
    vm.createContext(ctx); vm.runInContext(code, ctx);
    assert.strictEqual(ctx.parseTestResult('测试结果: 10 通过, 2 失败\n失败的测试:\n  - a.test.js x\n  - b.test.js y\n').ok, false);
    ctx.readJson = (p, fb) => p.includes('test-count') ? { failedIds: ['a.test.js x'] } : {};
    assert.strictEqual(ctx.parseTestResult('测试结果: 10 通过, 1 失败').ok, false);
  });
  test('测试门禁读取最后一个汇总，不被子测试假绿欺骗', () => {
    const src = fs.readFileSync(path.join(REPO, 'scripts/auto-upgrade-hourly.js'), 'utf8');
    const code = src.slice(src.indexOf('function readStockBaseline()'), src.indexOf('function runTests()'));
    const ctx = { readJson: (p, fb) => p === 'x' ? { failedIds: [] } : { count: 0 }, TEST_COUNT_PATH: 'x', KNOWN_FAILURES_PATH: 'y' };
    vm.createContext(ctx); vm.runInContext(code, ctx);
    const out = '测试结果: 5 通过, 0 失败\n测试结果: 100 通过, 1 失败\n失败的测试:\n  - a.test.js real-failure\n';
    const r = ctx.parseTestResult(out);
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.passed, 100);
    assert.strictEqual(r.failed, 1);
  });
  test('测试门禁优先消费结构化终局，稳定 crash ID 不随时间戳漂移', () => {
    const src = fs.readFileSync(path.join(REPO, 'scripts/auto-upgrade-hourly.js'), 'utf8');
    const code = src.slice(src.indexOf('function readStockBaseline()'), src.indexOf('function runTests()'));
    const base = 'privacy-exposure-gate.test.js [crash] at 2026-12-02T09:21:52.726Z';
    const ctx = { readJson: (p, fb) => p === 'x' ? { failedIds: [base] } : { count: 1 }, TEST_COUNT_PATH: 'x', KNOWN_FAILURES_PATH: 'y' };
    vm.createContext(ctx); vm.runInContext(code, ctx);
    const failedIds = ['privacy-exposure-gate.test.js [crash] at 2026-12-03T10:22:53.727Z'];
    const out = '测试结果: 10 通过, 0 失败, 0 超时, 1 崩溃, 0 跳过\n[TEST_RESULT_JSON] ' + JSON.stringify({ passed: 10, failed: 0, timeout: 0, crash: 1, skip: 0, failedIds }) + '\n';
    const r = ctx.parseTestResult(out);
    assert.strictEqual(r.ok, true, JSON.stringify(r.newFailureIds));
  });
  test('测试门禁在跑测试前冻结基线，避免本次结果覆盖基线后假绿', () => {
    const src = fs.readFileSync(path.join(REPO, 'scripts/auto-upgrade-hourly.js'), 'utf8');
    const runCode = src.slice(src.indexOf('function runTests()'), src.indexOf('// ─── Git 提交推送'));
    assert.ok(runCode.indexOf('readStockBaseline()') < runCode.indexOf('execSync('), '必须先读基线再执行测试');
    assert.match(runCode, /parseTestResult\(out, baselineBeforeRun\)/);
    assert.match(runCode, /parseTestResult\(output, baselineBeforeRun\)/);
  });
  test('skill 不含自动 resume 或 force-push fallback 指引', () => {
    const s = fs.readFileSync(path.join(REPO, 'skills/heartflow-audit-upgrade-push/SKILL.md'), 'utf8');
    assert.match(s, /不得恢复或重建/);
    assert.match(s, /禁止 force-push fallback/);
    assert.doesNotMatch(s, /逐个 resume（不是|git push origin main --force|关闭分支保护后 force push/);
  });
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(`结果: ${passed} 通过, ${failures} 失败, 共 ${passed + failures} 个`);
