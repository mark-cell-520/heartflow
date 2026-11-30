/**
 * cgroup 内存准入闸契约守卫（2026-11-30）
 *
 * 背景：2026-11-29 容器卡死事故。根因是本容器 memory.max = 4 GiB 且
 * memory.swap.max = 0（完全禁止换出），内存吃紧时内核只能让任务停下来做同步
 * 直接回收，容器内所有任务一起停顿。实测 9 小时内 pgscan_direct = 810264
 * （约每 40ms 一次）、memory.events.max = 7840、memory.peak 正好等于硬顶。
 *
 * 修法：test/run-all.js 增加内存准入闸（MEM_GATE），发车前读压力信号，真有
 * 压力就等，不杀进程、不改 JOBS 默认值。
 *
 * 本守卫钉四件事，尤其是 B 段——它是本文件存在的首要理由：
 *   ① 闸在 cgroup v2 上启用，默认阈值合理；
 *   ② **判据必须是 PSI / memory.events，不能是 memory.current / memory.max。**
 *      第一版实现就是拿 current/max > 75% 当主判据，实测当场证伪是个反向
 *      优化：本容器 current = 3.16/4.00 GiB（79%）而 memory.pressure 全 0.00，
 *      memory.stat 拆开 file（page cache，可回收）一个人占 46% 配额。
 *      拿它当判据会在零压力时把 1000+ 个文件每个都挡一次，纯亏墙钟。
 *   ③ OOM 判据有分辨力（有内存证据才免重试，没证据保持原有重试）；
 *   ④ 闸不会挂死 CI（单次 fail-open + 全局熔断），也不杀任何进程。
 *
 * 运行：node test/cgroup-mem-gate.test.js
 */
'use strict';

const path = require('path');
const assert = require('assert');
const fs = require('fs');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const RUN_ALL_SRC = fs.readFileSync(path.join(__dirname, 'run-all.js'), 'utf8');

let passed = 0, failed = 0;
const failures = [];
const pending = [];   // 异步用例（t 的 fn 返回 Promise 时入队，末尾统一 await）

function done(name, err) {
  if (err) {
    failed++;
    failures.push(`${name} :: ${err.message}`);
    console.log('  ✗ ' + name + '\n    ' + err.message);
  } else {
    passed++;
    console.log('  ✓ ' + name);
  }
}
function t(name, fn) {
  let r;
  try { r = fn(); }
  catch (e) { return done(name, e); }
  if (r && typeof r.then === 'function') { pending.push([name, r]); return; }
  done(name, null);
}
/** 需要子进程 + 环境变量的用例（阈值在模块加载时定格，只能靠 env 覆盖） */
function tSpawn(name, env, checkOut) {
  try {
    const out = execFileSync('node', ['-e', `
      const { MEM_GATE } = require(${JSON.stringify(path.join(__dirname, 'run-all.js'))});
      (async () => {
        MEM_GATE.enter();
        const w = [];
        for (let i = 0; i < 3; i++) w.push(await MEM_GATE.acquire());
        console.log('WAITED=' + w.join(','));
        console.log('EXHAUSTED=' + MEM_GATE.stats.budgetExhausted);
      })();
    `], { cwd: ROOT, encoding: 'utf8', env: Object.assign({}, process.env, env), timeout: 60000 });
    checkOut(out);
    done(name, null);
  } catch (e) {
    done(name, new Error((e.message || '').split('\n')[0]));
  }
}

const { MEM_GATE } = require('./run-all.js');

// ─────────── A. 启用与默认阈值 ───────────
t('A1 cgroup v2 上闸已启用，且阈值单调合理', () => {
  if (!MEM_GATE.ENABLED) { console.log('    (非 cgroup v2，跳过启用性断言)'); return; }
  assert.ok(MEM_GATE.PSI_FULL_PCT > 0 && MEM_GATE.PSI_FULL_PCT <= 100, 'PSI full 阈值应在 (0,100]');
  assert.ok(MEM_GATE.PSI_SOME_PCT > 0 && MEM_GATE.PSI_SOME_PCT <= 100, 'PSI some 阈值应在 (0,100]');
  assert.ok(MEM_GATE.EVENTS_MIN >= 1, '撞硬顶涨幅阈值应 ≥ 1');
  assert.ok(MEM_GATE.CUR_PCT >= 90,
    `current/max 只配当兜底判据，阈值应 ≥ 90%（当前 ${MEM_GATE.CUR_PCT}%）——它含可回收 page cache`);
});

t('A2 snapshot 能同时读到 current / limit / PSI / events', () => {
  const s = MEM_GATE.snapshot();
  if (!s) { console.log('    (读不到 cgroup，跳过)'); return; }
  assert.strictEqual(typeof s.cur, 'number');
  assert.strictEqual(typeof s.limit, 'number');
  assert.strictEqual(typeof s.psi.full10, 'number');
  assert.strictEqual(typeof s.psi.some10, 'number');
  assert.ok(s.ev && typeof s.ev.max === 'number', 'events 应含 max');
});

// ─────────── B. 判据不许退回 current/max（本文件的首要理由）───────────
// 注意这条断言的写法：它不假设「此刻一定无压力」（本容器 memory.events 每秒
// 都在涨，写死会偶发），只断言「报出来的理由不许拿 current/max 当依据」——
// 而这正是反向优化的本质，无论容器当下什么状态都成立。
t('B1 不许拿 memory.current/max 当压力判据（除非真贴到兜底硬顶）', () => {
  const s = MEM_GATE.snapshot();
  if (!s) { console.log('    (读不到 cgroup，跳过)'); return; }
  const p = MEM_GATE.pressure();
  const all = p.soft.concat(p.hard);
  const cited = all.filter(r => /^已用 /.test(r));
  const trulyAtCap = s.cur >= Math.floor(s.limit * MEM_GATE.CUR_PCT / 100);
  if (cited.length > 0) {
    assert.ok(trulyAtCap,
      `current/max=${(s.cur / s.limit * 100).toFixed(0)}% 未达兜底阈 ${MEM_GATE.CUR_PCT}%，`
      + '却拿 current/max 当判据——file(page cache) 是可回收的，这是第一版的反向优化');
  }
  if (s.psi.full10 === 0 && s.psi.some10 === 0) {
    assert.ok(!all.some(r => /PSI/.test(r)), '零 PSI 不该报 PSI 压力');
  }
  console.log(`    (current/max=${(s.cur / s.limit * 100).toFixed(0)}%，PSI full=${s.psi.full10} some=${s.psi.some10}，`
    + `判据 ${cited.length} 条引用 current/max，真贴顶=${trulyAtCap})`);
});

t('B2 源码里 pressure() 以 PSI 与 events 为主判据', () => {
  assert.ok(/memory\.pressure/.test(RUN_ALL_SRC), '闸必须读 memory.pressure');
  assert.ok(/memory\.events/.test(RUN_ALL_SRC), '闸必须读 memory.events');
  assert.ok(/psi\.full10/.test(RUN_ALL_SRC) && /psi\.some10/.test(RUN_ALL_SRC), '应解析 PSI 的 full/some avg10');
  assert.ok(/direct reclaim/.test(RUN_ALL_SRC),
    '文件头应记录 direct reclaim 这一事故机制（防后人不知为何加闸）');
});

// ─────────── C. OOM 判据的分辨力 ───────────
t('C1 无内存证据 ⇒ 返回 null（保持原有「环境噪声重试」行为）', () => {
  assert.strictEqual(MEM_GATE.oomDelta(null, null), null);
  assert.strictEqual(MEM_GATE.oomDelta({ ev: { oom: 1, max: 5 } }, { ev: { oom: 1, max: 5 } }), null,
    '计数没涨就不该抑制重试——否则会把真·环境噪声误判成 OOM，白白少跑一遍');
});

t('C2 有内存证据 ⇒ 返回可读描述（抑制重试）', () => {
  const a = MEM_GATE.oomDelta({ ev: { oom: 0 } }, { ev: { oom: 1 } });
  assert.ok(a && /OOM 事件 \+1/.test(a), 'oom 涨幅应透出，实得 ' + a);
  const b = MEM_GATE.oomDelta({ ev: { max: 0 } }, { ev: { max: 5 } });
  assert.ok(b && /撞内存硬顶 \+5/.test(b), '撞顶涨幅应透出，实得 ' + b);
});

// ─────────── D. 零压力下不挡路 ───────────
t('D1 零压力时 acquire() 零等待、零睡眠', async () => {
  const s = MEM_GATE.snapshot();
  if (!s || s.psi.full10 > 0 || s.psi.some10 > 0) { console.log('    (容器在承压，跳过)'); return; }
  // 默认阈值下（CUR_PCT=95，current 约 79%）必须一次都不等。
  const w = await MEM_GATE.acquire();
  assert.strictEqual(w, 0, '零压力下闸不该挡路，实得 ' + w + 'ms');
});

// ─────────── E/F. 有压力会等，但绝不挂死（子进程 + env 覆盖）───────────
tSpawn('E1 有 hard 压力且子进程在跑 ⇒ 会等待', {
  HF_MEM_GATE_CUR_PCT: '1',        // 强制「已用 ≥ 1%」恒成立 → hard 判据
  HF_MEM_GATE_MAX_WAIT_MS: '1500',
  HF_MEM_GATE_POLL_MS: '300',
  HF_MEM_GATE_BUDGET_MS: '600000', // 关掉熔断，专测单次等待
}, (out) => {
  const m = out.match(/WAITED=([\d,]+)/);
  assert.ok(m, '子进程应输出 WAITED，实得: ' + out.split('\n').slice(0, 3).join(' | '));
  const first = parseInt(m[1].split(',')[0], 10);
  assert.ok(first >= 1000, '有压力时第一次应至少等一个 poll 周期以上，实得 ' + first + 'ms');
});

tSpawn('F1 fail-open：单次等待有上限，不会挂死 CI', {
  HF_MEM_GATE_CUR_PCT: '1',
  HF_MEM_GATE_MAX_WAIT_MS: '1200',
  HF_MEM_GATE_POLL_MS: '300',
  HF_MEM_GATE_BUDGET_MS: '600000',
}, (out) => {
  const m = out.match(/WAITED=([\d,]+)/);
  assert.ok(m, '缺 WAITED 行');
  for (const w of m[1].split(',').map(Number)) {
    assert.ok(w < 1200 + 3000, `单次等待应有 fail-open 上限，实得 ${w}ms`);
  }
});

tSpawn('F2 熔断：累计等待超预算后零等待，闸不主导墙钟', {
  HF_MEM_GATE_CUR_PCT: '1',
  HF_MEM_GATE_MAX_WAIT_MS: '1200',
  HF_MEM_GATE_POLL_MS: '300',
  HF_MEM_GATE_BUDGET_MS: '1500',
}, (out) => {
  const m = out.match(/WAITED=([\d,]+)/);
  const ex = out.match(/EXHAUSTED=(true|false)/);
  assert.ok(m && ex, '缺 WAITED / EXHAUSTED 行');
  const ws = m[1].split(',').map(Number);
  assert.strictEqual(ex[1], 'true', '预算用尽后应置熔断标记');
  assert.strictEqual(ws[ws.length - 1], 0,
    `熔断后最后一次 acquire 应零等待，实得 ${ws.join(',')}——否则闸会主导墙钟`);
});

// ─────────── G. 纪律：闸不许杀进程 ───────────
t('G1 闸的实现没有引入任何主动杀进程调用', () => {
  // 判据与 kill-orphans-safety.test.js 一致：process.kill 只允许信号 0 探活。
  const killCalls = RUN_ALL_SRC.match(
    /process\.kill\s*\([^,)]+\)|process\.kill\s*\([^,)]+,\s*(?!\s*0\b)[^)]+\)/g
  ) || [];
  const probeOnly = killCalls.filter(c => /,\s*0\s*\)/.test(c));
  assert.strictEqual(killCalls.length, probeOnly.length,
    `发现 ${killCalls.length - probeOnly.length} 处非探活的 process.kill——闸只能等待，不能杀`);
  assert.ok(!/\bkillOrphans\s*\(/.test(RUN_ALL_SRC), '不许借加闸之名把 killOrphans 找回来');
});

// ─────────── H. 不许破坏既有汇总契约 ───────────
t('H1 五桶恒等式与自洽校验仍在（闸的计数没有混进文件终态）', () => {
  for (const bucket of ['okFiles', 'timeoutFiles', 'crashFiles', 'skipFiles']) {
    assert.ok(new RegExp(`\\b${bucket}\\b`).test(RUN_ALL_SRC), `桶 ${bucket} 被删了`);
  }
  assert.ok(/files\s*=\s*okFiles\s*\+\s*timeoutFiles\s*\+\s*crashFiles\s*\+\s*skipFiles/.test(RUN_ALL_SRC),
    '四桶恒等式注释被删');
  assert.ok(/filesRun\s*===\s*plannedTasks/.test(RUN_ALL_SRC), '汇总自洽校验被删');
});

t('H2 汇总自带 cgroup 证据行（下次卡死不必重新排查）', () => {
  assert.ok(/\[cgroup 内存\]/.test(RUN_ALL_SRC), '轮末应打印 cgroup 内存证据行');
  assert.ok(/PSI full avg10 峰值/.test(RUN_ALL_SRC), '证据行应含 PSI 峰值');
  assert.ok(/准入闸触发/.test(RUN_ALL_SRC), '证据行应含准入闸触发次数');
});

t('H3 JOBS 默认仍为 2（CPU 配额结论未被本次改动推翻）', () => {
  const m = RUN_ALL_SRC.match(/HF_RUN_ALL_JOBS\s*\|\|\s*'(\d+)'/);
  assert.ok(m, '应能解析出 JOBS 默认值');
  assert.strictEqual(m[1], '2', `JOBS 默认应为 2，实得 ${m[1]}——闸是动态退让，不是静态降并发`);
});

// ─────────── 汇总（异步用例统一在这里收口）───────────
(async () => {
  for (const [name, p] of pending) {
    try { await p; done(name, null); }
    catch (e) { done(name, e); }
  }
  console.log('═══════════════════════════════════════');
  console.log('cgroup 内存准入闸契约守卫（2026-11-30）');
  console.log('═══════════════════════════════════════');
  console.log('  通过 ' + passed + ' /  ' + (passed + failed));
  if (failed) {
    console.log('  失败 ' + failed + ':');
    for (const f of failures) console.log('    ✗ ' + f);
    process.exitCode = 1;
  } else {
    console.log('  ✅ 全绿');
  }
  console.log('测试结果: ' + passed + ' 通过, ' + failed + ' 失败, 共 ' + (passed + failed) + ' 个');
})();
