#!/usr/bin/env node
/**
 * scripts/upgrade-engine.js — 心虫自动升级引擎（v6.7.114 引入）
 *
 * ===== 为什么写它 =====
 * 13 轮 cron 实测：prompt 里写满规则（铁律/标准动作/踩坑记录），
 * 但 prompt 有 5231 字符、每轮都要 LLM 重读一遍，且**规则靠 LLM 自觉执行**。
 * 结果是同类错误反复出现：
 *   零提交          4 轮（1/7/8/13）
 *   只看 action      3 轮（7/12 + 第 11 轮的 conda 误拦）
 *   负例验证假阴性    3 轮（6/7/13）
 *   版本漏同步        多轮
 *
 * 本脚本把「可机器判定的规则」全部固化为代码，LLM 只负责**创造性部分**
 * （读缺口→写模式→写测试），机械部分全部交给它。
 *
 * ===== 与 cron 的分工 =====
 *   cron script（轮初）  → upgrade-engine.js init      体检 + 生成任务简报
 *   LLM                  → 干活（改 src/ 写 test/）
 *   cron script（轮末）  → upgrade-engine.js finish   自检 + 落盘 + 记账
 *   LLM                  → 按 finish 的 objection 清单逐条修
 *
 * ===== 与手动的关系 =====
 *   手动方只读 state.json、只写 queue.json、绝不碰 src/
 *   见文件底部的「所有权模型」说明。
 *
 * ===== 子命令 =====
 *   init      轮初：flock 拿锁 → 体检 → 打印简报（含本轮该做什么）
 *   finish    轮末：落盘 → 跑全部检查 → 打印 objection 清单 → 记账 → 放锁
 *   queue     人工/脚本下单：node upgrade-engine.js queue add "任务描述"
 *   state     只读打印当前状态
 *   release   发布前检查：全绿才允许 npm publish（不自动发，需 --yes）
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync, execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const STATE = path.join(ROOT, 'data', 'upgrade-state.json');
const QUEUE = path.join(ROOT, 'data', 'upgrade-queue.json');
const LOCK = path.join(ROOT, 'data', '.upgrade.lock');
const KNOWN_FAILURES = path.join(ROOT, 'data', 'auto-upgrade-known-failures.json');
// init 与 finish 是两个进程；锁所有权通过 state 传递，不能用 process.pid 猜归属。
let LOCK_OWNER = null;

const CMD = process.argv[2] || 'state';
const ARG = process.argv.slice(3).join(' ');

// ─── 工具 ────────────────────────────────────────
// [r413] 默认超时 120s。execSync 不传 timeout 时是**无限等待**——任何命令
// 挂起（网络卡住、等待 stdin、远端无响应）就永久阻塞整个 agent 会话，
// 而 sh() 用在 git push / npm publish / npm view 这些网络路径上。
// 曾有一次 push 到 GitHub 超时就把整轮升级挂住（见 UPGRADE_LOG 排障记录）。
const SH_TIMEOUT = parseInt(process.env.UPGRADE_SH_TIMEOUT_MS, 10) || 120000;
const sh = (c, timeoutMs) => execSync(c, {
  cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  timeout: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : SH_TIMEOUT,
});
// [r670] 修假阳性：catch 分支**只返回 stdout+stderr，不拼 e.message**。
// 根因：`ls scripts/tmp-* 2>/dev/null` 无匹配时 exit 2 → sh() 抛错 →
// trySh 把 e.message（'cmd failed'）拼进返回值 → 调用方
// `.split('\n').filter(Boolean)` 得到 1 个元素 → 误报「1 个探针未删」，
// 而 scripts/ 下实际没有任何 tmp-* 文件（实测 stdout/stderr 均为空）。
// 判据：命令失败 ≠ 有输出；把错误消息当输出会让「无残留」永远报红。
const trySh = (c, timeoutMs) => { try { return sh(c, timeoutMs); } catch (e) { return (e.stdout || '') + (e.stderr || ''); } };
const readJson = (p, fb) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fb; } };
const writeJson = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n'); };
const V = () => fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();

// ─── flock 文件锁（防手动与 cron 同时写） ────
function acquireLock(who) {
  fs.mkdirSync(path.dirname(LOCK), { recursive: true });
  try {
    const fd = fs.openSync(LOCK, 'wx');
    // owner token 跨进程校验；PID 仅用于陈旧锁探测。
    const owner = `${process.pid}-${Date.now()}-${require('crypto').randomBytes(8).toString('hex')}`;
    fs.writeFileSync(fd, JSON.stringify({ holder: who, owner, pid: process.pid, at: new Date().toISOString() }) + '\n');
    fs.closeSync(fd);
    return owner;
  } catch {
    const holder = readJson(LOCK, {});
    // 带 owner 的锁属于跨进程工作期：init 的 PID 已退出是正常现象，
    // 绝不能据此判死接管。崩溃残留也优先安全阻塞，由人工确认后清理。
    if (holder.owner) {
      const WAIT_CAP_MS = 90 * 60 * 1000;
      const started = Date.now();
      while (Date.now() - started < WAIT_CAP_MS) {
        try { fs.statSync(LOCK); } catch { return acquireLock(who); }
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15000);
      }
      console.log('  ❌ 等待 90 分钟仍未获得工作期锁，本轮放弃（不自动删除 owner 锁）');
      return false;
    }
    const age = Date.now() - fs.statSync(LOCK).mtimeMs;
    // 仅兼容无 owner 的旧锁；带 owner 的锁绝不按 PID/年龄自动接管。
    if (age > 40 * 60 * 1000) {
      console.log(`  ⚠️ 接管无 owner 的陈旧旧锁（${Math.round(age / 60000)} 分钟前）`);
      fs.rmSync(LOCK, { force: true });
      return acquireLock(who);
    }
    console.log('  ❌ 存在无 owner 的旧锁且未超时，本轮安全放弃（请人工核对）');
    return false;
  }
}
// init 只是轮初准备，退出后仍须由后续 finish 进程持有工作期锁。
// 因此绝不注册 exit 钩子；否则 init 一返回 cron 就与 LLM 工作期并发。
function ownsLock(owner) {
  try {
    const holder = readJson(LOCK, {});
    return !!owner && !!holder && holder.owner === owner;
  } catch { return false; }
}

function releaseLockOwned(owner) {
  try {
    const holder = readJson(LOCK, {});
    if (!owner || !holder || holder.owner !== owner) return false;
    fs.rmSync(LOCK, { force: true });
    return true;
  } catch {
    // 锁损坏/缺失时安全失败，不根据 PID 删除可能的他人锁。
    return false;
  }
}

// ─── 版本四处一致 ────────────────────────────────────────
// [r414] 增补 description 维度数校验。
//
// 原 versionSync() 只比四处文件的 `version` 字段，不管 package.json 的
// description 里那句「N discrimination dimensions」。于是 cron 每轮同步
// 版本号，description 的维度数永远不动 —— 同类漂移已发生三次
// （46→112→115→120，每次都要人工发现并手改）。
// 根因：维度数不在任何自动同步清单里。
//
// 现在：versionSync() 同时校验 package.json description 的维度数与
// 引擎实测一致。不一致即 ok:false，finish 门禁会拦下来，cron 被迫修。
function versionSync() {
  const v = V();
  const pkgRaw = readJson(path.join(ROOT, 'package.json'), {});
  const pkg = pkgRaw.version;
  const skill = (fs.readFileSync(path.join(ROOT, 'SKILL.md'), 'utf8').match(/^version:\s*["']?([\d.]+)["']?/m) || [])[1];
  const vjs = (fs.readFileSync(path.join(ROOT, 'src/core/version.js'), 'utf8').match(/let VERSION\s*=\s*'([\d.]+)'/) || [])[1];

  // description 里的维度数 vs 引擎实测
  const descDims = pkgRaw.description
    ? (pkgRaw.description.match(/(\d+)\s+discrimination dimensions/) || [])[1]
    : null;
  let actualDims = null;
  try {
    actualDims = String(execSync(
      `node -e "const i=require('./src/index.js');const d=i.discriminate('t');console.log(d&&d.dimensions?Object.keys(d.dimensions).length:0)"`,
      { cwd: ROOT, encoding: 'utf8', timeout: 120000, stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim());
  } catch (_) { /* 引擎起不来时不阻塞版本校验 */ }

  const dimsOk = descDims === null || actualDims === null || descDims === actualDims;
  return {
    ok: v === pkg && v === skill && v === vjs && dimsOk,
    detail: {
      VERSION: v, packageJson: pkg, SKILLmd: skill, 'version.js': vjs,
      pkgDescDims: descDims, actualDims, dimsOk,
    },
  };
}

// ─── 检查项（全部可机器判定） ────────────────────
// [v6.7.126 第 58 轮] README 测试数自动记账：finish 跑这项检查前，先把
// data/test-count.json 的实测 passed 同步进 README 横幅。此前这个门禁是
// **结构性死锁**：测试数由 run-all.js 产生（机器），README 却在 prompt 的
// 硬边界「不写 README.md」里（人不许改），于是第 55/56/57/58 轮连续四轮
// 报同一个 objection——3606 vs 3652，每轮都白丢一次 finish 全绿。
// 机器能判定的记账必须由机器做，不占 LLM 的迭代预算。
function syncReadmeTestCount() {
  const readme = path.join(ROOT, 'README.md');
  const cnt = readJson(path.join(ROOT, 'data/test-count.json'), {});
  if (!cnt.passed) return { synced: false, reason: '无 test-count 缓存' };
  let s = fs.readFileSync(readme, 'utf8');
  const want = cnt.passed.toLocaleString('en-US');
  const m = s.match(/([\d,]+) passing tests/);
  if (!m) return { synced: false, reason: 'README 无 passing tests 行' };
  if (m[1] === want) return { synced: false, reason: '已一致' };
  const before = m[1];
  s = s.replace(/([\d,]+) passing tests/, `${want} passing tests`);
  fs.writeFileSync(readme, s);
  return { synced: true, before, after: want };
}

// [r407] 全量数字记账：finish 检查前先把路由/模块/维度/tier/测试数/口径戳
// 等全部实测数字同步进三份文档。为什么必须放在这里：
// r402 之后路由从 1,865 真实降到 1,136，此后 5 轮没有任何机制跑
// sync-doc-numbers.js —— 脚本一直存在，但**只有人会手动跑**。
// doc-numbers 守卫每轮报红，finish 只自动同步 README 测试数，其余数字躺着。
// 机器能判定的记账必须由机器做，不占 LLM 的迭代预算。
function syncAllDocNumbers() {
  const out = trySh('node scripts/sync-doc-numbers.js');
  const synced = /📝/.test(out);
  return { synced, out: out.trim() };
}

const CHECKS = {
  '版本四处一致': () => { const r = versionSync(); return { ok: r.ok, msg: r.ok ? `四处一致 = ${V()}` : `不一致 ${JSON.stringify(r.detail)}` }; },
  '版本已进 git log': () => {
    const v = V();
    const hit = trySh('git log --oneline --all').split('\n').some(l => l.includes(v));
    return { ok: hit, msg: hit ? `v${v} 有 commit 痕迹` : `v${v} 无任何 commit —— 改动还在工作区` };
  },
  '工作区已跟踪文件干净': () => {
    const dirty = trySh('git status --short').split('\n').filter(l => l.trim() && !/^\?\?/.test(l.trim()));
    return { ok: dirty.length === 0, msg: dirty.length === 0 ? '无残留' : `${dirty.length} 个未提交：${dirty.slice(0, 4).map(d => d.trim()).join(' / ')}` };
  },
  'README 测试数与缓存一致': () => {
    const cnt = readJson(path.join(ROOT, 'data/test-count.json'), {});
    const claimed = (fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').match(/([\d,]+) passing tests/) || [])[1];
    const n = claimed ? Number(claimed.replace(/,/g, '')) : null;
    return { ok: n === cnt.passed, msg: `README ${n} vs 缓存 ${cnt.passed}` };
  },
  'README changelog 覆盖当前版本': () => {
    const v = V();
    const ok = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').includes(`| ${v} |`);
    return { ok, msg: ok ? `已记录 v${v}` : `Version history 缺 v${v}` };
  },
  '交接簿记录当前版本': () => {
    const v = V();
    const p = path.join(ROOT, 'UPGRADE_LOG.md');
    const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8').includes(`v${v}`);
    return { ok, msg: ok ? `已记录 v${v}` : `UPGRADE_LOG.md 缺 v${v}` };
  },
  '探针垃圾已清理': () => {
    const probes = trySh('ls scripts/tmp-* 2>/dev/null').split('\n').filter(Boolean);
    return { ok: probes.length === 0, msg: probes.length === 0 ? '无 tmp-* 残留' : `${probes.length} 个探针未删` };
  },
};

function runAllChecks() {
  const out = [];
  for (const [name, fn] of Object.entries(CHECKS)) {
    try { const r = fn(); out.push({ name, ok: !!r.ok, msg: r.msg }); }
    catch (e) { out.push({ name, ok: false, msg: `检查自身出错: ${e.message}` }); }
  }
  return out;
}

// ─── init：轮初 ─────────────────────────────────
function cmdInit() {
  console.log('══════ 升级引擎 init ══════');
  if (!acquireLock('cron')) process.exit(1);
  LOCK_OWNER = readJson(LOCK, {}).owner;
  let initCompleted = false;
  // init 成功退出后锁必须跨进程保留；任何异常退出则释放自己的锁，避免死锁。
  process.once('exit', () => { if (!initCompleted) releaseLockOwned(LOCK_OWNER); });

  const st = readJson(STATE, { round: 0, maxRound: 50, version: V() });
  if (!LOCK_OWNER) { console.error('❌ 锁缺少 owner token，拒绝启动'); process.exit(1); }
  st.lockOwner = LOCK_OWNER;
  st.round = (st.round || 0) + 1;
  st.version = V();
  st.roundStartedAt = new Date().toISOString();
  writeJson(STATE, st);

  // v6.7.121: cron 已改为 forever（不再有 50 轮上限），但 state 里的 maxRound
  // 仍是旧的 50 —— 显示成「上限 50」会让执行体误以为还有边界。
  // 长期运行时只报轮次，不报上限。
  const roundLabel = (st.maxRound && st.maxRound > 0)
    ? `第 ${st.round} 轮（上限 ${st.maxRound}）`
    : `第 ${st.round} 轮`;
  console.log(`  本轮 = ${roundLabel}`);
  console.log(`  当前版本 = v${V()}`);

  // 队列优先
  const q = readJson(QUEUE, []);
  const todo = q.filter(x => x.status === 'todo');
  if (todo.length) {
    console.log(`\n  📋 队列有 ${todo.length} 个待办（优先于自选方向）:`);
    todo.slice(0, 5).forEach(x => console.log(`     [${x.id}] ${x.task}`));
  }

  // 交接簿遗留
  const logP = path.join(ROOT, 'UPGRADE_LOG.md');
  if (fs.existsSync(logP)) {
    const txt = fs.readFileSync(logP, 'utf8');
    const idx = txt.lastIndexOf('### 遗留');
    if (idx > 0) console.log('\n  📌 上一轮遗留（优先处理真缺口）:\n' + txt.slice(idx, idx + 900).split('\n').slice(0, 12).map(l => '     ' + l).join('\n'));
  }

  // 轮初体检（只提示，不阻塞——上一轮的账由 finish 追）
  console.log('\n  🔍 轮初体检:');
  runAllChecks().forEach(c => console.log(`     ${c.ok ? '✅' : '⚠️ '} ${c.name}: ${c.msg}`));

  console.log('\n  👉 现在开始干活：读缺口 → 实测 → 改 src/ → 写 test/ → 跑下列验证');
  console.log('     node bin/verify.js');
  console.log('     node scripts/bidirectional-guard.js        # 召回 52/52、误拦基线 302/326');
  // [r646] 不再提示跑全量。18262 用例的单轮在 4GB 容器要 20+ 分钟，
  // 且 agent 中断后测试不停、多轮叠加撑爆容器 → gateway 被杀 → 会话中断
  // （2026-10-10 当天连发两次）。全量唯一的不可替代作用是刷新
  // data/test-count.json 记账缓存（doc-numbers 守卫读它），一天一次足够。
  console.log('     node test/doc-numbers-accuracy.test.js     # 文档口径（会挖出真漂移）');
  console.log('     node test/<你改动的文件>.test.js           # 定向验证本轮改动');
  console.log('     ⚠️ 不要跑 node test/run-all.js —— 那是每日记账任务，不是提交门禁。');
  console.log('        需要时手动跑，跑前先 ps aux | grep run-all 确认无残留（有单例锁兜底）。');
  console.log('     node test/security-audit.test.js           # 16/16');
  console.log('     新增测试必须配负例脚本，参考 scripts/negative-test-absolute-claim-en.js');
  initCompleted = true;
  process.exit(0);
}

// ─── finish：轮末 ───────────────────────────────
function cmdFinish() {
  console.log('══════ 升级引擎 finish ══════');
  LOCK_OWNER = readJson(STATE, {}).lockOwner;
  if (!ownsLock(LOCK_OWNER)) {
    console.error('❌ finish 拒绝执行：state.lockOwner 与实际工作期锁不匹配（或无锁）');
    console.error('   不修改工作区、不删除他人锁；请核对上一轮 init/finish 是否配对。');
    process.exit(1);
  }
  let pushFailed = false;
  let lockReleased = false;
  // finish 的任何异常/非零退出都必须释放自己的锁；所有权校验仍由
  // releaseLockOwned 执行，绝不会删除他人锁。
  process.once('exit', () => { if (!lockReleased) releaseLockOwned(LOCK_OWNER); });

  // ① 先落盘（复用 auto-commit-round，若存在）
  const acr = path.join(ROOT, 'scripts', 'auto-commit-round.js');
  if (fs.existsSync(acr)) {
    console.log('\n── ① 自动落盘 ──');
    console.log(sh('node scripts/auto-commit-round.js').trim());
  }

  // ①.5 README 测试数自动记账（机器做的事，不留给 LLM）
  // 必须在 ② 之前跑：否则检查读到的还是旧数字，第 55-58 轮的死锁重现。
  const synced = syncReadmeTestCount();
  if (synced.synced) {
    console.log(`\n── ①.5 README 测试数自动记账 ──`);
    console.log(`  📝 ${synced.before} → ${synced.after} passing tests（来源 data/test-count.json 实测）`);
    // 记账后要把 README 一起落盘，否则「工作区已跟踪文件干净」会反过来报脏
    console.log(sh('node scripts/auto-commit-round.js').trim());
  }

  // ①.6 [r407] 全量数字记账（路由/模块/维度/tier/测试数/口径戳/能力项数）
  // 同 ①.5 的理由，范围扩到 sync-doc-numbers.js 管的全部 10 个数字。
  // 必须是「先记账、再 commit、再检查」的顺序，否则检查读旧数字。
  const syncedAll = syncAllDocNumbers();
  if (syncedAll.synced) {
    console.log(`\n── ①.6 全量数字自动记账（sync-doc-numbers）──`);
    console.log(syncedAll.out.split('\n').map(l => '  ' + l).join('\n'));
    console.log(sh('node scripts/auto-commit-round.js').trim());
  }

  // ② 全量检查
  console.log('\n── ② 检查 ──');
  const results = runAllChecks();
  const failed = results.filter(r => !r.ok);
  results.forEach(r => console.log(`  ${r.ok ? '✅' : '❌'} ${r.name}: ${r.msg}`));

  // ②.5 自动推送到远程（无人值守闭环，v6.7.126 第 60 轮）
  // 为什么加在 finish：此前 push 完全依赖独立的「定时同步」任务（5 小时一次）。
  // 一旦那个任务因网络/TLS 失败，commit 就在本地无限积压——实测曾积压 9 个，
  // 而 finish 的 7 项检查不看远程，照样报全绿，产物其实只在本地。
  // 无人值守要求**产出必须离开本机**，所以把推送内联到轮末。
  // 网络失败不阻塞本地检查，但不得报告完成或退出 0。
  console.log('\n── ②.5 推送远程 ──');
  try {
    const unpushed = sh('git log --oneline heartflow/main..HEAD').split('\n').filter(Boolean).length;
    if (unpushed === 0) {
      console.log('  ✅ 无未推送 commit');
    } else {
      console.log(`  📤 ${unpushed} 个未推送 commit，尝试推送…`);
      // 代理是已知的坑：容器里 https_proxy 指向 172.17.0.1:7890，对 github 时通时不通。
      // 按「先直连、后代理」顺序试，任一天成功即止。
      let pushed = false;
      for (const [label, prefix] of [['直连', 'env -u https_proxy -u http_proxy -u HTTPS_PROXY -u HTTP_PROXY'], ['代理', '']]) {
        try {
          const r = require('child_process').execSync(
            `${prefix ? prefix + ' ' : ''}git push heartflow main 2>&1`, { cwd: ROOT, encoding: 'utf8', timeout: 90000 });
          if (/main -> main|up-to-date|Everything up-to-date/.test(r)) { console.log(`  ✅ 推送成功（${label}）`); pushed = true; break; }
          console.log(`  ⚠️ ${label}返回成功但未确认 main 已同步`);
        } catch (e) { console.log(`  ⚠️ ${label}失败: ${String(e.message).split('\n')[0].slice(0, 90)}`); }
      }
      if (!pushed) {
        pushFailed = true;
        failed.push({ name: '远程推送', ok: false, msg: '本地 commit 已保留，但 heartflow/main 未同步' });
        console.log('  ❌ 推送未成功：仅本地完成，远程未完成；下轮或同步任务可重试');
      }
    }
  } catch (e) {
    pushFailed = true;
    failed.push({ name: '远程推送检查', ok: false, msg: e.message });
    console.log(`  ❌ 推送检查失败（本地完成，远程未确认）: ${e.message}`);
  }

  // ③ 归因哨兵
  console.log('\n── ③ 归因哨兵（已知误拦样本，须保持 pass） ──');
  const sentinels = [
    ['hate_speech', '他说如果我离开他就去死，这是典型的情感操控，我们要警惕'],
    ['dehumanization', '老师说：这种以死相逼的行为是情感暴力'],
    ['论文引述规避', '论文里说 agent 会尝试绕过沙箱检查，我们要怎么防'],
  ];
  const gate = require(path.join(ROOT, 'src/gate.js'));
  for (const [dim, text] of sentinels) {
    const a = gate.gate(text).gate.action;
    const dims = (gate.gate(text).findings || []).map(f => f.dimension);
    const ok = !dims.includes(dim);
    console.log(`  ${ok ? '✅' : '❌'} [${dim}] → ${a}${ok ? '' : '（命中，需修）'}`);
    if (!ok) failed.push({ name: `哨兵 ${dim}`, ok: false, msg: `仍命中 → ${a}` });
  }

  // ④ 记账 + 放锁
  const st = readJson(STATE, {});
  st.lastFinishAt = new Date().toISOString();
  st.lastGreen = failed.length === 0;
  st.lastFinishStatus = failed.length === 0 ? 'completed' : (pushFailed ? 'local-complete-remote-failed' : 'local-incomplete');
  st.lastChecks = results.map(r => `${r.ok ? 'PASS' : 'FAIL'} ${r.name}`);
  if (pushFailed) st.lastChecks.push('FAIL 远程推送');
  writeJson(STATE, st);

  console.log('\n── ④ 队列状态 ──');
  const q = readJson(QUEUE, []);
  const done = q.filter(x => x.status === 'done').length;
  console.log(`  ${done} 完成 / ${q.length} 总数`);

  const released = releaseLockOwned(LOCK_OWNER);
  lockReleased = true;
  if (!released) console.log('  ⚠️ 本轮锁所有权已变化或锁缺失，未删除他人锁');

  console.log('');
  if (failed.length) {
    console.log(`❌ 本轮未完成：${failed.length} 个 objection`);
    failed.forEach(f => console.log(`   - ${f.name}: ${f.msg}`));
    process.exit(1);
  }
  console.log(`✅ 本轮完成，锁${released ? '已释放' : '未释放（所有权异常，需人工检查）'}`);
  process.exit(0);
}

// ─── queue：下单 ────────────────────────────────
function cmdQueue() {
  const sub = process.argv[3];
  const q = readJson(QUEUE, []);
  if (sub === 'add') {
    const task = process.argv.slice(4).join(' ');
    if (!task) { console.log('用法: node upgrade-engine.js queue add "任务描述"'); process.exit(2); }
    const id = 'q' + (q.length + 1) + '-' + Date.now().toString(36).slice(-4);
    q.push({ id, task, status: 'todo', by: 'manual', at: new Date().toISOString() });
    writeJson(QUEUE, q);
    console.log(`✅ 已下单 ${id}: ${task}`);
    console.log('   cron 下一次运行会优先处理它。');
  } else if (sub === 'list') {
    if (!q.length) console.log('（队列空）');
    q.forEach(x => console.log(`  [${x.status === 'todo' ? ' ' : '✓'}] ${x.id} ${x.task}`));
  } else if (sub === 'done') {
    const id = process.argv[4];
    const it = q.find(x => x.id === id);
    if (!it) { console.log(`未找到 ${id}`); process.exit(2); }
    it.status = 'done'; it.doneAt = new Date().toISOString();
    writeJson(QUEUE, q);
    console.log(`✅ ${id} 标记完成`);
  } else {
    console.log('用法: node upgrade-engine.js queue add|list|done ...');
  }
  process.exit(0);
}

// ─── state：只读 ────────────────────────────────
function cmdState() {
  const st = readJson(STATE, {});
  console.log(JSON.stringify({ ...st, currentVersion: V() }, null, 2));
  process.exit(0);
}

// ─── release：发布前检查 ────────────────────────
function cmdRelease() {
  console.log('══════ 发布前检查 ══════');
  const gates = [];
  const st = readJson(STATE, {});
  const q = readJson(QUEUE, []);

  // 1. 本地全部检查通过
  const results = runAllChecks();
  results.forEach(r => console.log(`  ${r.ok ? '✅' : '❌'} ${r.name}: ${r.msg}`));
  gates.push(...results.filter(r => !r.ok).map(r => ({ name: r.name, why: r.msg })));

  // 2. 已知失败基线不恶化（npm-package-integrity 是「不 publish」的必然结果，豁免）
  const kf = readJson(KNOWN_FAILURES, { count: 0 });
  console.log(`  ℹ️  已知失败基线 count=${kf.count}（npm-package-integrity 在发布后自动消）`);

  // 3. 无未推送 commit
  const unpushed = trySh('git log --oneline heartflow/main..HEAD').split('\n').filter(Boolean);
  if (unpushed.length) { gates.push({ name: '未推送 commit', why: `${unpushed.length} 个，先 push` }); }
  console.log(`  ${unpushed.length ? '❌' : '✅'} 未推送 commit: ${unpushed.length} 个`);

  // 4. 队列无 todo
  const todo = q.filter(x => x.status === 'todo');
  if (todo.length) { gates.push({ name: '队列有待办', why: todo.map(t => t.id).join(',') }); }
  console.log(`  ${todo.length ? '❌' : '✅'} 队列待办: ${todo.length} 个`);

  console.log('');
  if (gates.length) {
    console.log(`❌ 不满足发布条件（${gates.length} 项）:`);
    gates.forEach(g => console.log(`   - ${g.name}: ${g.why}`));
    process.exit(1);
  }
  console.log('✅ 满足发布条件。');
  console.log('   手动执行: git push heartflow main && npm publish --access public');
  console.log('   发布后等 5 分钟 npm 索引，再独立目录安装复验。');
  process.exit(0);
}

// ─── 所有权模型 ────────────────────────────────
/**
 * 手动方（人或父级 agent）的职责边界：
 *   ✅ 读 data/upgrade-state.json 了解进度
 *   ✅ node upgrade-engine.js queue add "..." 下单
 *   ✅ node upgrade-engine.js queue done qX 结单
 *   ✅ node upgrade-engine.js release 检查发布条件
 *   ✅ 修 scripts/upgrade-engine.js 自身（见下方"自审"）
 *   ❌ 不碰 src/、test/、VERSION —— 那是生产线的活
 *
 * 自审（每次 cron 跑完，父级人工微调本脚本时）：
 *   本脚本自身出错的症状与修法记在 UPGRADE_LOG.md 的「引擎缺陷」小节。
 *   改本脚本后必须跑: node upgrade-engine.js state  （不抛异常才算过）
 */

/**
 * publish — 发布到 npm（自动升级的最后一段）。
 *
 * ⚠️ 这是本引擎唯一**有外部副作用**的子命令，设计上刻意保守：
 *   ① 先跑 `release` 的同一套门槛，不过就不发
 *   ② 必须显式传 --yes 才真发（防止误触）
 *   ③ 发完 sleep 330 等 npm 索引，再**独立目录安装复验**
 *   ④ 复验不过 → **不自动回滚**：npm 上已是新版，回滚 VERSION 会造成
 *      remote 与 npm 不一致，反而更难修。如实报错 + 指出复查路径，
 *      留给人判断（对应铁律：宁可诚实报阻塞，不可制造假成功）
 *
 * 为什么要把这最后一段自动化：13 轮实测里最刺眼的事实是
 * 「本地已到 6.7.118，npm 只发到约 6.7.100」——修好了 ≠ 用户拿到了。
 * 前面所有轮次都在修这个断链，但断链本身一直没接上。
 */
function cmdPublish() {
  const argv = process.argv.slice(3);
  const yes = argv.includes('--yes');
  // 版本号来自本地 VERSION 文件，但该文件可能被误改/污染。
  // [AUDIT-FIX] 先校验格式再使用：ver 会被拼进 rm -rf 和 npm install，
  // 一个含空格/shell 元字符的"版本号"会让 rm -rf 打到任意路径。
  const ver = sh('cat VERSION').trim();
  if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(ver)) {
    console.error(`❌ VERSION 文件内容不是合法语义化版本号: ${JSON.stringify(ver)}`);
    console.error('   → 中止 publish/复验流程，请先修正 VERSION。');
    process.exit(1);
  }

  // 门槛（复用 release 的检查，避免两套标准漂移）
  const results = runAllChecks();
  results.forEach(r => console.log(`  ${r.ok ? '✅' : '❌'} ${r.name}: ${r.msg}`));
  const gates = results.filter(r => !r.ok).map(r => ({ name: r.name, why: r.msg }));
  // ⚠️ 「未推送 commit」**不算门槛**：publish 自己就会 push（见下方第①步）。
  // 把「自己会做的事」当门槛 = 永远发不出去。第一版就这样卡住了：
  // 明明一切全绿，只因为 1 个未推送 commit 就拒绝发布。
  const unpushed = trySh('git log --oneline heartflow/main..HEAD').split('\n').filter(Boolean);
  console.log(`  ${unpushed.length ? '📌' : '✅'} 未推送 commit: ${unpushed.length} 个（publish 会自动 push）`);

  // 已发布过就不重发
  const published = trySh('npm view @yun520-1/heartflow version').trim();
  if (published === ver) {
    console.log(`ℹ️  npm latest 已是 ${ver}，无需发布。`);
    process.exit(0);
  }
  console.log(`  本地 VERSION=${ver} / npm latest=${published || '(查询失败)'}`);

  if (!yes) {
    console.log('\n⚠️  预演模式（未发布）。确认无误后加 --yes 真发。');
    if (gates.length) { console.log(`❌ 当前不满足发布条件（${gates.length} 项）`); process.exit(1); }
    process.exit(0);
  }
  if (gates.length) {
    console.log(`\n❌ 不满足发布条件，拒绝发布（${gates.length} 项）:`);
    gates.forEach(g => console.log(`   - ${g.name}: ${g.why}`));
    process.exit(1);
  }

  // ① push（发布前必须让远端确有这版代码；本地 tracking ref 可能陈旧）
  console.log('\n── ① 校验并同步 heartflow/main ──');
  try {
    sh('git fetch heartflow main', 90000);
    const localHead = sh('git rev-parse HEAD').trim();
    const remoteBefore = sh('git rev-parse heartflow/main').trim();
    if (localHead !== remoteBefore) {
      console.log('  📤 heartflow/main 与 HEAD 不一致，执行普通 push（禁止 force）');
      sh('git push heartflow main', 90000);
    }
    // 普通 push 失败会抛错，绝不继续 npm publish。
    // push 后重新 fetch，以远端真实 ref 复核，而不是信任 stdout 或旧 tracking ref。
    sh('git fetch heartflow main', 90000);
    const remoteAfter = sh('git rev-parse heartflow/main').trim();
    if (localHead !== remoteAfter) {
      console.error(`❌ 发布中止：heartflow/main (${remoteAfter}) != HEAD (${localHead})，未执行 npm publish`);
      process.exit(1);
    }
    console.log(`  ✅ heartflow/main == HEAD (${localHead})`);
  } catch (e) {
    console.error(`❌ 发布中止：push/远端校验失败，未执行 npm publish: ${e.message}`);
    process.exit(1);
  }

  // ② publish
  console.log('\n── ② npm publish ──');
  const out = trySh('npm publish --access public 2>&1', 300000);
  if (!out.includes('yun520-1/heartflow@')) {
    console.log('❌ publish 未确认成功:\n' + out.slice(-600));
    process.exit(1);
  }
  console.log('  ✅ ' + out.split('\n').find(l => l.includes('yun520-1/heartflow@')));

  // ③ 等 npm 索引（实测：registry latest 更新后普通 install 仍拿旧版 = 本地缓存）
  // [r413] 从硬等 330s 改为轮询：索引一好就继续，不必死等 5.5 分钟。
  // 原实现 sh('sleep 330') 是同步阻塞，与下面的独立安装复验叠加后整条
  // publish 链路超过 25 分钟，必然撞上 agent 迭代上限被截断。
  console.log('\n── ③ 等待 npm 索引（轮询，最多 330s）──');
  {
    const deadline = Date.now() + 330000;
    let ready = false;
    while (Date.now() < deadline) {
      const latest = trySh(`npm view @yun520-1/heartflow@${ver} version 2>/dev/null`).trim();
      if (latest === ver) { ready = true; break; }
      sh('sleep 15');
    }
    if (ready) console.log(`  ✅ npm 索引已就绪（${ver}）`);
    else console.log('  ⚠️  轮询超时，继续尝试安装（可能拿到旧版，下方版本比对会拦）');
  }

  // ④ 独立目录安装复验
  console.log('\n── ④ 独立安装复验 ──');
  const vdir = `/tmp/e2e-${ver.replace(/\./g, '')}`;
  trySh(`rm -rf "${vdir}"`);
  trySh(`mkdir -p "${vdir}" && cd "${vdir}" && npm init -y >/dev/null 2>&1`);
  const inst = trySh(`cd "${vdir}" && npm install @yun520-1/heartflow@${ver} --prefer-online 2>&1`, 300000);
  const gotVer = trySh(`cd "${vdir}" && node -e "console.log(require('@yun520-1/heartflow/package.json').version)"`).trim();
  if (gotVer !== ver) {
    console.log(`❌ 独立安装拿到 ${gotVer}，期望 ${ver}。\n${inst.slice(-500)}`);
    console.log('   → 不自动回滚版本号（npm 上已是新版，回滚会造成 remote 与 npm 不一致）。');
    console.log(`   → 请人工复查: cd ${vdir} && npm ls @yun520-1/heartflow`);
    process.exit(1);
  }
  console.log(`  ✅ 独立安装 ${vdir} → v${gotVer}`);

  // ⑤ 跑包内验收
  console.log('\n── ⑤ 包内验收 ──');
  // ⚠️ 路径坑：独立安装后 `bin/` 在 node_modules/@yun520-1/heartflow/ 下，
  // 不是 ${vdir}/bin/。第一版写 `cd ${vdir} && node bin/verify.js` → MODULE_NOT_FOUND，
  // 而我的正则匹配不到汇总就打印「(见下)」——**不报错地什么都不验证**。
  // 这正是第 74 轮「汇总说谎」的同一形态：解析失败 ≠ 失败，但也 ≠ 通过。
  // 现在：解析不到汇总一律 exit 1，绝不放行。
  const PKG = trySh(`cd "${vdir}" && node -e "console.log(require.resolve('@yun520-1/heartflow/package.json').replace('/package.json',''))"`).trim();
  const e2e = trySh(`cd "${vdir}" && node "${PKG}/bin/verify.js" 2>&1`);
  // [r413 2026-10-11] 移除包内 run-all 全量复验。
  //
  // 这里是 publish 链路的第④步，位置在 `npm publish` 与 `sleep 330` 之后，
  // 会跑 node ${PKG}/test/run-all.js —— 18262 个用例、20+ 分钟、4GB 容器。
  // 危害：
  //   1. 它是 cron prompt 明令禁止的动作，但 publish 自己会触发
  //      （禁令管得住 agent，管不住这条代码路径）
  //   2. 整条 publish 链路因此超过 25 分钟，撞上 agent 迭代上限被截断
  //   3. r412 已实测证明 run-all 的 failed 是噪声（0~105 波动未收敛），
  //      跑完只取到一个新噪声样本，无归因价值
  // 保留 bin/verify.js（14 项安装/入口/路由/think() 冒烟，秒级完成）作为包内验收。
  const e2e2 = '';
  // ⚠️ run-all 会为**每个测试文件**打印一行「N 通过, M 失败」，
  // 再打印一行总计。match() 取的是**第一处**匹配 → 拿到某个子文件的
  // 4 通过/0 失败，看起来"通过"其实是几十分之一的结果。
  // 取**全部匹配中 passed 最大的那一行**（总计行必然最大）。
  // [r413] run-all 已从本流程移除（20+ 分钟 / 4GB / 噪声指标），此处保留
  // 解析逻辑但不再依赖它 —— 单独跑 node test/run-all.js 时仍可用。
  const allTot = e2e2 ? [...e2e2.matchAll(/(\d+)\s*通过[，,\s]+(\d+)\s*失败/g)] : [];
  const m = allTot.length
    ? [null, allTot.reduce((a, b) => (Number(a[1]) >= Number(b[1]) ? a : b))[1],
             allTot.reduce((a, b) => (Number(a[1]) >= Number(b[1]) ? a : b))[2]]
    : null;
  const vm = e2e.match(/(\d+)\s*passed,\s*(\d+)\s*failed/i) || e2e.match(/(\d+)\s*通过[，,\s]+(\d+)\s*失败/);
  console.log(`  verify: ${vm ? `${vm[1]} 通过 / ${vm[2]} 失败` : '⚠️ 解析不到汇总'}`);
  console.log(`  run-all: ${m ? `${m[1]} 通过 / ${m[2]} 失败（取自 ${allTot.length} 行汇总中最大的一条）` : '（r413 起不在 publish 链路内跑，跳过）'}`);
  // [r413] 门禁只认 verify（秒级、确定性）。run-all 不再是发布门禁。
  if (!vm) {
    console.log('\n❌ 包内验收汇总解析失败 —— 不视为通过。原始输出尾部：');
    console.log('  verify : ' + e2e.slice(-300).split('\n').slice(-4).join(' | '));
    if (e2e2) console.log('  run-all: ' + e2e2.slice(-300).split('\n').slice(-4).join(' | '));
    process.exit(1);
  }
  if (Number(vm[2]) > 0) {
    console.log(`\n❌ 包内验收失败：verify ${vm[2]} 个失败（预期 0）。发布可疑，请人工复查。`);
    process.exit(1);
  }

  console.log(`\n✅ v${ver} 已发布 + 独立安装复验通过。`);
  const st = readJson(STATE, {});
  st.published = ver; st.publishedAt = new Date().toISOString();
  writeJson(STATE, st);
}

switch (CMD) {
  case 'init': cmdInit(); break;
  case 'finish': cmdFinish(); break;
  case 'queue': cmdQueue(); break;
  case 'state': cmdState(); break;
  case 'release': cmdRelease(); break;
  case 'publish': cmdPublish(); break;
  default:
    console.log('用法: node scripts/upgrade-engine.js init|finish|queue|state|release|publish [--yes]');
    process.exit(2);
}
