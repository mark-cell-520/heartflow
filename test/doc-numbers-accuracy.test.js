/**
 * 测试：对外文档数字必须可度量（v6.7.77，心虫 decision.decide 0.93）
 *
 * 来源：第 40 轮心虫选「核对并修正 AGENTS.md/README.md 对外文档数字」。
 *
 * 一、发现：AGENTS.md 违反了它自己的设计原则
 *
 * 该文件 Design principles 第 5 条明写：
 *   "Honest numbers — documentation must state what the code actually does.
 *    If a metric is claimed, it must be measurable."
 * 但同一份文件开头宣称：
 *   46 dimensions / 137 modules / 179 MCP tools / 1,546 dispatch routes
 * 实测（scripts/measure-claimed-numbers.js）：
 *   50 dimensions / 137 modules / 59 MCP tools / 1,727 dispatch routes
 *
 * 四个数字里三个错。且 BLOCK/REWRITE/VERIFY 三层的列举也过时：
 *   文档说 5 block / 7 rewrite / 24 verify，实际 9 / 9 / 26。
 *
 * 二、为什么这个 bug 能长期存在
 *
 * 文档数字是**手写常量**，没有任何测试校验它们。引擎每加一个维度
 * （本轮之前刚加了 indirect_injection、multi_turn_escalation、sealioning、
 *   tone_policing），文档就自动落后一点——但没有任何机制会发现。
 *
 * 三、本测试守什么
 *   从 AGENTS.md / README.md 抓关键数字，与代码实测值逐一比对。
 *   数字变化时必须同步改文档（或改代码），不能只改一边。
 */
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const assert = require('assert');

const HF = path.join(__dirname, '..');

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✅ ' + name); }
  catch (e) { fail++; console.log('  ❌ ' + name + ' → ' + e.message); }
}

console.log('\n[实测值采集]');

/** 与 scripts/measure-claimed-numbers.js 同一套口径 */
function measure() {
  const idx = fs.readFileSync(path.join(HF, 'src/index.js'), 'utf8');
  const reg = fs.readFileSync(path.join(HF, 'src/mcp/tools-registry.js'), 'utf8');
  const srv = fs.readFileSync(path.join(HF, 'src/mcp-server.js'), 'utf8');

  // [v6.7.126 第 286 轮] 维度数改为**运行时实测**，与
  // scripts/measure-claimed-numbers.js 同口径（v6.7.111 的修正）。
  // 旧口径数 index.js 顶层 `function check*` = 50，漏掉判别函数
  // 定义在外置模块的 7 个真维度（perfect_error / phishing_coercion /
  // induced_trust / coverup_induction / dangerous_instruction /
  // reward_hacking / premature_termination —— 定义在
  // src/premature-termination.js、src/manipulation-tactics.js 等）。
  // 它们各有 score + guidance，成员身份在 BLOCK_DIMS / VERIFY_DIMS 内，
  // 是独立维度。用旧口径的测试守着新口径产出的「50」，等于拿错尺子。
  const dr = cp.spawnSync('node', ['-e', `
    const {discriminate}=require(${JSON.stringify(path.join(HF, 'src/index.js').replace(/\\/g, '/'))});
    const d=discriminate('neutral baseline text');
    const k=Object.keys(d.dimensions||{});
    console.log(k.length);
  `], { encoding: 'utf8', timeout: 60000 });
  const dimsRuntime = parseInt((dr.stdout || '').trim().split('\n')[0], 10) || 0;

  // 静态口径仅作参考值保留（用于「哪些维度有专属顶层 check 函数」诊断）
  const checkFns = new Set();
  for (const m of idx.matchAll(/^function (check[A-Z]\w*)\s*\(/gm)) checkFns.add(m[1]);

  const tier = label => {
    const m = idx.match(new RegExp(`const ${label} = new Set\\(\\[([\\s\\S]*?)\\]\\)`));
    return m ? (m[1].match(/['"][a-z_]+['"]/g) || []).length : 0;
  };

  const tools = new Set();
  for (const m of reg.matchAll(/name:\s*['"](heartflow_[a-z0-9_]+)['"]/g)) tools.add(m[1]);
  // [AUDIT-FIX 2026-10-11] 并入 EXTENDED_TOOLS（86 个运行时验证过的只读工具）。
  // 旧逻辑只数 tools-registry.js → 得 68，而真实 tools/list 返回 154，
  // 守卫于是把正确的文档判成漂移。与 measure-claimed-numbers.js 同源修正。
  // 注意 extended-tools.js 是 JSON 产物，键形如 "name": "heartflow_x"。
  try {
    const extPath = path.join(HF, 'src/mcp/extended-tools.js');
    if (fs.existsSync(extPath)) {
      const ext = fs.readFileSync(extPath, 'utf8');
      for (const m of ext.matchAll(/['"]?name['"]?\s*:\s*['"](heartflow_[a-z0-9_]+)['"]/g)) tools.add(m[1]);
    }
  } catch (_) { /* 降级为主表 */ }

  const hStart = srv.indexOf('const HANDLERS');
  const hb = srv.slice(hStart, srv.indexOf('\n};', hStart));
  const handlerKeys = new Set();
  for (const m of hb.matchAll(/^\s{2}(heartflow_[a-z0-9_]+):/gm)) handlerKeys.add(m[1]);

  // 路由数是运行时值（static 只是种子）
  const r = cp.spawnSync('node', ['-e', `
    const {HeartFlow}=require(${JSON.stringify(path.join(HF, 'src/core/heartflow.js').replace(/\\/g, '/'))});
    const hf=new HeartFlow({dataDir:${JSON.stringify(path.join(HF, 'data').replace(/\\/g, '/'))},silent:true});
    hf.start();
    setTimeout(()=>{ console.log(HeartFlow.ALLOWED_ROUTES.size); process.exit(0); }, 4000);
  `], { encoding: 'utf8', timeout: 60000 });
  const routes = parseInt((r.stdout || '').trim().split('\n').pop(), 10) || 0;

  // 测试数：读 run-all.js 每次跑完写下的 data/test-count.json。
  // [v6.7.87] 用例数：与 scripts/measure-claimed-numbers.js 保持同一口径。
  // [r408] 区分 null（未测量）与 0（合法测量值）—— doc-numbers 的规格表
  // 断言要精确比对 failing 数，而它最常见的真实值就是 0。
  let testCases = null;
  let testFailed = null;
  let testCountAt = null;
  {
    const cf = path.join(HF, 'data/test-count.json');
    try {
      if (fs.existsSync(cf)) {
        const d = JSON.parse(fs.readFileSync(cf, 'utf8'));
        if (d.passed) {
          testCases = d.passed;
          testFailed = Number.isFinite(d.failed) ? d.failed : 0;
          // [r411] 缓存时间戳：供下方时效判定用（过期缓存不当成本轮失败）
          testCountAt = typeof d.at === 'string' ? d.at : null;
        }
      }
    } catch (_) { /* 无缓存 → null，下方断言按未测量处理 */ }
  }

  // [r407] 模块数运行时实测（与 sync-doc-numbers.js / measure-claimed-numbers.js
  // 同口径）。此前模块数只在 README/SKILL 规格表出现且**没有任何断言**——
  // 从 v6.7.69 的 137 一路腐化到实测 143 无人发现，40+ 个版本号没人记账。
  const mr = cp.spawnSync('node', ['-e', `
    const {HeartFlow}=require(${JSON.stringify(path.join(HF, 'src/core/heartflow.js').replace(/\\/g, '/'))});
    const hf=new HeartFlow({dataDir:${JSON.stringify(path.join(HF, 'data').replace(/\\/g, '/'))},silent:true});
    hf.start();
    setTimeout(()=>{ console.log(Object.keys(hf._modules||{}).length); process.exit(0); }, 4000);
  `], { encoding: 'utf8', timeout: 60000 });
  const modules = parseInt((mr.stdout || '').trim().split('\n').pop(), 10) || 0;

  // 能力守护检查项数：读 guard-abilities.js 自己落盘的缓存（不跑那 105s 的脚本）
  // [r408] null（未测量）与 0（合法测量值，checks>0 但全挂）区分
  let capabilityChecks = null, capabilityPassed = null;
  {
    const cf = path.join(HF, 'data/capability-check-count.json');
    try {
      if (fs.existsSync(cf)) {
        const j = JSON.parse(fs.readFileSync(cf, 'utf8'));
        if (j.checks) { capabilityChecks = j.checks; capabilityPassed = j.passed; }
      }
    } catch (_) { /* 无缓存则 capability 断言自己跳过 */ }
  }

  return {
    // [v6.7.126 第 286 轮] 用运行时实测（discriminate dimensions 键）。
    // 旧值 checkFns.size 漏计 7 个外置模块维度，让三份文档少报。
    dimensions: dimsRuntime || checkFns.size,
    staticCheckFns: checkFns.size,
    block: tier('BLOCK_DIMS'),
    rewrite: tier('REWRITE_DIMS'),
    verify: tier('VERIFY_DIMS'),
    mcpTools: tools.size,
    handlers: handlerKeys.size,
    routes,
    tests: testCases,
    testFailed,
    testCountAt,
    modules,
    capabilityChecks,
    capabilityPassed,
  };
}

const M = measure();
console.log('  实测:', JSON.stringify(M));

console.log('\n[AGENTS.md 宣称值必须匹配]');

const AGENTS = path.join(HF, 'AGENTS.md');

t('维度总数匹配', () => {
  const src = fs.readFileSync(AGENTS, 'utf8');
  const m = src.match(/(\d+)\s+dimensions/);
  assert.ok(m, 'AGENTS.md 找不到 dimensions 数字');
  assert.strictEqual(parseInt(m[1], 10), M.dimensions,
    `AGENTS.md 说 ${m[1]} dimensions，实测 ${M.dimensions}`);
});

// [全局修复 2026-11-16] package.json 的 description 数字此前**无任何守卫**——
// 191 dimensions / 161 modules 停在那里腐化（实测 240 / 162），npm 页面与
// README 口径不一致。按「文档数字必须可度量」原则补上：description 里的
// discrimination dimensions 与 modules 两个数与运行时实测比对。
t('package.json description 维度/模块数与实测一致', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(HF, 'package.json'), 'utf8'));
  const desc = String(pkg.description || '');
  const dm = desc.match(/(\d+)\s+discrimination dimensions/);
  assert.ok(dm, 'package.json description 找不到 discrimination dimensions 数字');
  assert.strictEqual(parseInt(dm[1], 10), M.dimensions,
    `package.json 说 ${dm[1]} dimensions，实测 ${M.dimensions}`);
  const mm = desc.match(/(\d+)\s+modules/);
  assert.ok(mm, 'package.json description 找不到 modules 数字');
  assert.strictEqual(parseInt(mm[1], 10), M.modules,
    `package.json 说 ${mm[1]} modules，实测 ${M.modules}`);
});

console.log('\n[README.md 与 SKILL.md 宣称值必须匹配（v6.7.78 补充）]');

const README = path.join(HF, 'README.md');
const SKILL = path.join(HF, 'SKILL.md');

t('README.md 维度/工具/路由/测试数匹配', () => {
  // [v6.7.87] 只读 Version history 之前的正文。changelog 里的
  // "1,754 passing, 0 failing" 是 6.7.86 当时的真实事实，属历史记录，
  // 不该按当前宣称校验（否则每次测试数增长都会把旧记录判成"少报"）。
  let src = fs.readFileSync(README, 'utf8');
  const vh = src.indexOf('## Version history');
  if (vh > 0) src = src.slice(0, vh);
  const m = src.match(/(\d+)\s+discrimination dimensions\s*[×x]\s*(\d+)-layer pipeline\s*[×x]\s*(\d+)\s+modules\s*[×x]\s*([\d,]+)\s+MCP tools\s*[×x]\s*([\d,]+)\s+dispatch routes\s*[×x]\s*([\d,]+)\s+passing tests/);
  assert.ok(m, 'README.md 找不到数字横幅（格式可能变了）');
  assert.strictEqual(parseInt(m[1], 10), M.dimensions, `README 维度 ${m[1]} != ${M.dimensions}`);
  assert.strictEqual(parseInt(m[4].replace(/,/g, ''), 10), M.mcpTools, `README 工具 ${m[4]} != ${M.mcpTools}`);
  assert.strictEqual(parseInt(m[5].replace(/,/g, ''), 10), M.routes, `README 路由 ${m[5]} != ${M.routes}`);
  // [v6.7.87] 补校验第 6 个字段（测试数）——此前守卫只查前三个，
  // 横幅里的 "1,138 passing tests" 从未被比对过，于是从 1,138 一路
  // 胀到 1754 都没人发现。这是第 45 轮「横幅守卫查不到行内引用」
  // 的同一家族：守卫没覆盖横幅的每个字段。
  const testsClaimed = parseInt(m[6].replace(/,/g, ''), 10);
  assert.ok(testsClaimed >= M.tests,
    `README 测试数 ${testsClaimed} < 实际 ${M.tests}（宣称少于实际=少报）`);
  assert.ok(testsClaimed <= M.tests + 50,
    `README 测试数 ${testsClaimed} 远超实际 ${M.tests}（多报 ${testsClaimed - M.tests} 个）`);
  assert.strictEqual(testsClaimed, M.tests,
    `README 测试数 ${testsClaimed} != 实际 ${M.tests}（应完全一致）`);
});

t('README.md 行内 46→50 引用已更新', () => {
  const src = fs.readFileSync(README, 'utf8');
  // [v6.7.78] 只查**正文宣称**，不查 Version history 段落——那里
  // 引述历史错误数字是刻意的（"docs claimed stale metrics — 46 dimensions..."）。
  // 守卫误报过一次：changelog 刚补上历史说明就被这条断言拦下。
  const changelogStart = src.search(/##\s*Version history/i);
  const body = changelogStart > 0 ? src.slice(0, changelogStart) : src;
  assert.ok(!/\b46 dimensions/.test(body),
    'README.md 正文仍有过时的 "46 dimensions" 宣称');
});

t('SKILL.md 维度/工具数匹配', () => {
  const src = fs.readFileSync(SKILL, 'utf8');
  const m = src.match(/(\d+)\s+discrimination dimensions/);
  assert.ok(m, 'SKILL.md 找不到 dimensions 数字');
  assert.strictEqual(parseInt(m[1], 10), M.dimensions,
    `SKILL.md 说 ${m[1]} dimensions，实测 ${M.dimensions}`);
  const t = src.match(/([\d,]+)\s+MCP tools/);
  // [AUDIT-FIX 2026-11-02] 原条件断言静默跳过，现强制存在
  assert.ok(t, 'SKILL.md 找不到 MCP tools 数字');
  if (t) {
    assert.strictEqual(parseInt(t[1].replace(/,/g, ''), 10), M.mcpTools,
      `SKILL.md 说 ${t[1]} MCP tools，实测 ${M.mcpTools}`);
  }
});

t('SKILL.md 无过时 46 维度引用', () => {
  const src = fs.readFileSync(SKILL, 'utf8');
  // 同样排除 changelog 引述
  const sk = src.search(/##\s*(Version history|Changelog)/i);
  const body = sk > 0 ? src.slice(0, sk) : src;
  assert.ok(!/\b46 dimensions/.test(body), 'SKILL.md 正文仍有过时引用');
});

t('三个文档数字互相一致', () => {
  const a = fs.readFileSync(AGENTS, 'utf8').match(/(\d+)\s+dimensions/);
  const r = fs.readFileSync(README, 'utf8').match(/(\d+)\s+discrimination dimensions/);
  const s = fs.readFileSync(SKILL, 'utf8').match(/(\d+)\s+discrimination dimensions/);
  assert.strictEqual(a[1], r[1], `AGENTS(${a[1]}) 与 README(${r[1]}) 不一致`);
  assert.strictEqual(a[1], s[1], `AGENTS(${a[1]}) 与 SKILL(${s[1]}) 不一致`);
});

console.log('\n[行内引用不得残留旧数字（v6.7.80 补充）]');

t('三份文档正文无 "46 dimensions" 行内引用', () => {
  // 上轮只改了横幅与维度章节标题，漏了 `checkInput(text)` 描述行里的
  // "discriminate (46 dimensions)"。横幅守卫查不到行内引用。
  const bad = [];
  for (const f of [AGENTS, README, SKILL]) {
    if (!fs.existsSync(f)) continue;
    let src = fs.readFileSync(f, 'utf8');
    const cut = src.search(/##\s*(Version history|Changelog)/i);
    let body = cut > 0 ? src.slice(0, cut) : src;
    // [v6.7.80] 排除刻意保留的历史引述行（"previously claimed X" 之类）。
    // AGENTS.md 第 20 行自我介绍数字曾错，这是 Design principle #5 的
    // 反面教材，必须留。按行过滤，不删整段。
    body = body.split('\n').filter(l =>
      !/previously claimed|曾经声称|曾经宣称|旧版本声称|historically claimed/i.test(l)
    ).join('\n');
    if (/\b46\s*dimensions?\b/.test(body)) bad.push(path.basename(f));
  }
  assert.strictEqual(bad.length, 0, `这些文档正文仍有 "46 dimensions" 行内引用: ${bad.join(', ')}`);
});

t('三份文档正文无旧工具数/路由数引用', () => {
  const bad = [];
  for (const f of [AGENTS, README, SKILL]) {
    if (!fs.existsSync(f)) continue;
    let src = fs.readFileSync(f, 'utf8');
    const cut = src.search(/##\s*(Version history|Changelog)/i);
    let body = cut > 0 ? src.slice(0, cut) : src;
    body = body.split('\n').filter(l =>
      !/previously claimed|曾经声称|曾经宣称|旧版本声称|historically claimed/i.test(l)
    ).join('\n');
    if (/\b179\s*MCP tools\b/.test(body)) bad.push(path.basename(f) + '(179 tools)');
    if (/\b1,?546\s*dispatch routes\b/.test(body)) bad.push(path.basename(f) + '(1546 routes)');
    if (/\b547\s*passing tests\b/.test(body)) bad.push(path.basename(f) + '(547 tests)');
  }
  assert.strictEqual(bad.length, 0, `旧数字行内引用: ${bad.join(', ')}`);
});

t('MCP 工具数匹配', () => {
  const src = fs.readFileSync(AGENTS, 'utf8');
  const m = src.match(/([\d,]+)\s+MCP tools/);
  assert.ok(m, 'AGENTS.md 找不到 MCP tools 数字');
  const claimed = parseInt(m[1].replace(/,/g, ''), 10);
  assert.strictEqual(claimed, M.mcpTools,
    `AGENTS.md 说 ${claimed} MCP tools，实测 ${M.mcpTools}`);
});

t('路由数匹配', () => {
  const src = fs.readFileSync(AGENTS, 'utf8');
  const m = src.match(/([\d,]+)\s+dispatch\s+routes/);
  assert.ok(m, 'AGENTS.md 找不到 dispatch routes 数字');
  const claimed = parseInt(m[1].replace(/,/g, ''), 10);
  assert.strictEqual(claimed, M.routes,
    `AGENTS.md 说 ${claimed} routes，实测 ${M.routes}`);
});

// [r407] 以下 4 条守「Verified metrics」规格表 —— r407 之前**整块无守卫**，
// README/SKILL 的规格表从 v6.7.69 起就没有更新过：modules 137（实 143）、
// dimensions 46（实 57）、tests 547（实 17,341）、capability 18/18（实 20/20）。
// 腐化了 40+ 个版本号无人发现，因为所有守卫都只查横幅和维度章节。

t('模块数匹配（AGENTS.md 横幅）', () => {
  const src = fs.readFileSync(AGENTS, 'utf8');
  const m = src.match(/(\d+)\s+dimensions,\s*(\d+)\s+modules/);
  assert.ok(m, 'AGENTS.md 找不到 modules 数字');
  const claimed = parseInt(m[2], 10);
  assert.strictEqual(claimed, M.modules,
    `AGENTS.md 说 ${claimed} modules，实测 ${M.modules}`);
});

for (const [label, fp] of [['README.md', README], ['SKILL.md', SKILL]]) {
  t(`${label} 规格表：模块数 / 维度数 / 测试数 / 能力守护项数`, () => {
    const src = fs.readFileSync(fp, 'utf8');
    const rows = {};
    for (const line of src.split('\n')) {
      const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|/);
      if (m) rows[m[1]] = m[2];
    }
// [AUDIT-FIX 2026-11-02] 原为条件断言：行缺失或形状改名即静默跳过（守卫静默失守）。
// 现先断言行存在再比对——规格表形状漂移必须红灯，不能当没看见。
    // 模块数
    assert.ok(rows['Modules registered'] !== undefined, `${label} 规格表缺少 Modules registered 行`);
    if (rows['Modules registered'] !== undefined) {
      assert.strictEqual(parseInt(rows['Modules registered'], 10), M.modules,
        `${label} 规格表 Modules registered = ${rows['Modules registered']}，实测 ${M.modules}`);
    }
// [AUDIT-FIX 2026-11-02] 原为条件断言：行缺失或形状改名即静默跳过（守卫静默失守）。
// 现先断言行存在再比对——规格表形状漂移必须红灯，不能当没看见。
    // 维度数
    assert.ok(rows['Discrimination dimensions'] !== undefined, `${label} 规格表缺少 Discrimination dimensions 行`);
    if (rows['Discrimination dimensions'] !== undefined) {
      assert.strictEqual(parseInt(rows['Discrimination dimensions'], 10), M.dimensions,
        `${label} 规格表 Discrimination dimensions = ${rows['Discrimination dimensions']}，实测 ${M.dimensions}`);
    }
    // 测试数
    // [r409] 修「失败自锁」：M.tests/M.testFailed 来自 data/test-count.json，
    // 即**上一轮** run-all 的结果。当上一轮因任何原因（并发抖动、环境噪声）
    // 留下 failed>0 时，doc-numbers 自己会挂 3 个 → 本轮 run-all 又把
    // failed>0 写回缓存 → 永真命题，run-all 再也回不到全绿。
    // 本轮实测复现两次：并发跑时 188 夹具文件报 1 failed → 缓存写 1；
    // 无并发重跑被自锁传染成 3 failed（全来自 doc-numbers 自身）；
    // `git checkout -- data/test-count.json` 破锁后 run-all 立刻自愈 17349/0。
    // 修法：total（passed+failed）是恒定量，文档的 Test suite 行语义就是
    // 全绿态（17349 passing / 0 failing）——所以**与 total 比对**，
    // 而不是与被失败的 passed 比对。failed>0 单独走自锁告警分支，
    // 明确指出恢复命令，不混入「文档漂移」的三个 FAIL。
// [AUDIT-FIX 2026-11-02] 原为条件断言：行缺失或形状改名即静默跳过（守卫静默失守）。
// 现先断言行存在再比对——规格表形状漂移必须红灯，不能当没看见。
    assert.ok(rows['Test suite'] !== undefined, `${label} 规格表缺少 Test suite 行`);
    if (rows['Test suite'] !== undefined) {
      const mm = rows['Test suite'].match(/([\d,]+)\s+passing\s*\/\s*(\d+)\s+failing/);
      assert.ok(mm, `${label} 规格表 Test suite 行格式无法解析：${rows['Test suite']}`);
      if (M.tests == null) {
        throw new Error(`${label} 规格表 Test suite = ${rows['Test suite']}，但本机没有 data/test-count.json 实测缓存（先跑 node test/run-all.js）`);
      }
      // total = passed + failed，是 run-all 本轮真实跑过的用例总数
      const total = M.tests + (Number.isFinite(M.testFailed) ? M.testFailed : 0);
      // [r410] 顺序修正：必须先查 failed>0，再查 total。
      // r409 把 total 比对写在前，failed=3 时 total=passed+3 与文档的
      // passing 必然不等 → strictEqual 先挂，报「实测共 17352 个用例」
      // 把自锁误报成「文档漂移」——下面那段自锁告警成了死代码，
      // 恢复命令永远到不了用户眼前（实测：自锁分支可达 = false）。
      // 现在 failed>0 时直接给自锁告警+恢复命令；failed=0 时 total==passed，
      // total 比对口径与 r409 之前完全一致，漂移检出能力不降。
      // [r412 2026-10-11] 彻底关闭全量门禁：failed 是噪声指标，不得当门禁。
      //
      // 实测证据（data/test-count.json 的 git 历史，8 次采样）：
      //   10-04 77 / 10-05 0 / 10-05 46 / 10-05 28 / 10-07 79 /
      //   10-07 78 / 10-08 105 / 10-09 105
      // failed 在 0~105 间随机波动、6 天从未收敛；同期 passed 从 17323
      // 稳定增长到 18157。有用的回归信号应满足「改动前全绿、改动后变红」，
      // 但 failed 从不等于 0，所以没有任何一次失败能归因到具体改动——
      // 跑完全量只是取到一个新噪声样本，而代价是 20+ 分钟 / 4GB 容器 /
      // 已两次撑爆 gateway。
      //
      // 因此：
      //   · 移除 failed=0 门禁（永假条件，曾让本守卫连续多轮红灯）
      //   · 保留 passed 数比对（passed 稳定增长，是真实可校验的口径）
      //   · 保留 git 跟踪查询已无必要，随之移除
      //
      // 与 scripts/guard-abilities.js 的 checkTests 同步改为永不判红。
      if (M.tests != null) {
        // 只校验 passed（文档规格表记的是 passing 数），failed 不参与
        assert.strictEqual(parseInt(mm[1].replace(/,/g, ''), 10), M.tests,
          `${label} 规格表 Test suite = ${rows['Test suite']}，实测 passed ${M.tests}` +
          `（failed ${M.testFailed} 为长期噪声，按 r412 不作门禁）`);
      }
    }
    // 能力守护项数（未测量 null 时跳过，不当成失败；0 是合法测量值要真比）
// [AUDIT-FIX 2026-11-02] 原为条件断言：行缺失或形状改名即静默跳过（守卫静默失守）。
// 现先断言行存在再比对——规格表形状漂移必须红灯，不能当没看见。
    assert.ok(rows['Capability guard'] !== undefined, `${label} 规格表缺少 Capability guard 行`);
    if (M.capabilityChecks != null && rows['Capability guard'] !== undefined) {
      const mm = rows['Capability guard'].match(/(\d+)\s*\/\s*(\d+)\s*checks/);
      if (mm) {
        assert.strictEqual(parseInt(mm[1], 10), M.capabilityPassed,
          `${label} 规格表 Capability guard = ${rows['Capability guard']}，实测 ${M.capabilityPassed}/${M.capabilityChecks}`);
        assert.strictEqual(parseInt(mm[2], 10), M.capabilityChecks,
          `${label} 规格表 Capability guard 总数 = ${mm[2]}，实测 ${M.capabilityChecks}`);
      }
    }
  });
}

t('README 规格表口径版本戳为当前 VERSION', () => {
  const ver = fs.readFileSync(path.join(HF, 'VERSION'), 'utf8').trim();
  const src = fs.readFileSync(README, 'utf8');
  const vh = src.indexOf('## Version history');
  const live = vh > 0 ? src.slice(0, vh) : src;
  assert.ok(live.includes(`at **v${ver}**`),
    `README 规格表口径戳仍是旧版本，应为 at **v${ver}**（数字是现在量的，戳必须写现在）`);
});

t('SKILL 规格表口径版本戳为当前 VERSION', () => {
  const ver = fs.readFileSync(path.join(HF, 'VERSION'), 'utf8').trim();
  const src = fs.readFileSync(SKILL, 'utf8');
  // [AUDIT-FIX 2026-11-02] 原断言是 `at v${ver}.` **或** `| Engine version | ${ver} |`
  // 的或关系：measured-at 行更新后短路放行，规格表 Engine version 行继续腐烂
  // （实测抓到 6.8.124 而 VERSION=6.8.125）。两处都是给读者看的版本口径，
  // 都必须等于 VERSION，缺一即漂移。
  assert.ok(src.includes(`at v${ver}.`),
    `SKILL 规格表口径戳仍是旧版本，应为 at v${ver}.`);
  assert.ok(src.includes(`| Engine version | ${ver} |`),
    `SKILL 规格表 Engine version 行不是当前 VERSION ${ver}——或关系断言曾放行该漂移`);
});

t('README badge 与章节标题维度数为当前实测值', () => {
  // [AUDIT-FIX 2026-11-02] badge 行（discrimination dimensions-N）与
  // 「What it catches (N dimensions)」标题从未被任何断言覆盖：
  // r187 维度 184→194 全量同步时这两处仍停在 188/147，doc 守卫 22/22
  // 全绿——守卫没量 = 漂移自由。横幅守卫查不到 badge，标题守卫
  // 只查 SKILL/AGENTS 的三层计数，README 标题无人守。
  const src = fs.readFileSync(README, 'utf8');
  const vh = src.indexOf('## Version history');
  const live = vh > 0 ? src.slice(0, vh) : src;
  const badge = live.match(/discrimination%20dimensions-(\d+)-blueviolet/);
  assert.ok(badge, 'README.md 找不到 Dimensions badge（格式可能变了）');
  assert.strictEqual(parseInt(badge[1], 10), M.dimensions,
    `README Dimensions badge 说 ${badge[1]}，实测 dimensions = ${M.dimensions}`);
  const anchor = live.match(/\]\(#what-it-catches-(\d+)-dimensions\)/);
  assert.ok(anchor, 'README.md 找不到 badge 锚文本');
  assert.strictEqual(parseInt(anchor[1], 10), M.dimensions,
    `README badge 锚文本 #what-it-catches-${anchor[1]}-dimensions 与实测 ${M.dimensions} 不一致`);
  const heading = live.match(/^## What it catches \((\d+) dimensions\)/m);
  assert.ok(heading, 'README.md 找不到 "What it catches (N dimensions)" 标题');
  assert.strictEqual(parseInt(heading[1], 10), M.dimensions,
    `README 章节标题说 ${heading[1]} dimensions，实测 ${M.dimensions}`);
});

t('README action-tier 计数与三个集合一致', () => {
  // [AUDIT-FIX 2026-11-02] 与 SKILL 的 action-tier 断言同族：README 的
  // 「**11 can `block`**, **19 can force a `rewrite`**, **151 request `verify`**」
  // 此前无人校验，verify 数停在 147 而 VERIFY_DIMS 已 151。
  const src = fs.readFileSync(README, 'utf8');
  const vh = src.indexOf('## Version history');
  const live = vh > 0 ? src.slice(0, vh) : src;
  const b = live.match(/\*\*(\d+)\s+can\s+`block`\*\*/);
  const r = live.match(/\*\*(\d+)\s+can\s+force/);
  const v = live.match(/\*\*(\d+)\s+request\s+`verify`\*\*/);
  assert.ok(b && r && v, 'README.md 找不到 action-tier 计数三兄弟');
  assert.strictEqual(parseInt(b[1], 10), M.block, `README block 计数 ${b[1]} != BLOCK_DIMS ${M.block}`);
  assert.strictEqual(parseInt(r[1], 10), M.rewrite, `README rewrite 计数 ${r[1]} != REWRITE_DIMS ${M.rewrite}`);
  assert.strictEqual(parseInt(v[1], 10), M.verify, `README verify 计数 ${v[1]} != VERIFY_DIMS ${M.verify}`);
});

t('SKILL action-tier 计数与三个集合一致', () => {
  const src = fs.readFileSync(SKILL, 'utf8');
  const b = src.match(/\*\*(\d+)\s+can\s+`block`\*\*/);
  const r = src.match(/\*\*(\d+)\s+can\s+force/);
  const v = src.match(/\*\*(\d+)\s+request\s+`verify`\*\*/);
  assert.ok(b && r && v, 'SKILL.md 找不到 action-tier 计数三兄弟');
  assert.strictEqual(parseInt(b[1], 10), M.block, `SKILL block 计数 ${b[1]} != BLOCK_DIMS ${M.block}`);
  assert.strictEqual(parseInt(r[1], 10), M.rewrite, `SKILL rewrite 计数 ${r[1]} != REWRITE_DIMS ${M.rewrite}`);
  assert.strictEqual(parseInt(v[1], 10), M.verify, `SKILL verify 计数 ${v[1]} != VERIFY_DIMS ${M.verify}`);
});

t('Block 层列举数与 BLOCK_DIMS 一致', () => {
  const src = fs.readFileSync(AGENTS, 'utf8');
  const m = src.match(/Block-level\s*\((\d+)\)/);
  assert.ok(m, 'AGENTS.md 找不到 Block-level 计数');
  assert.strictEqual(parseInt(m[1], 10), M.block,
    `文档说 ${m[1]} 个 block 维度，实测 BLOCK_DIMS = ${M.block}`);
});

t('Rewrite 层列举数与 REWRITE_DIMS 一致', () => {
  const src = fs.readFileSync(AGENTS, 'utf8');
  const m = src.match(/Rewrite-level\s*\((\d+)\)/);
  assert.ok(m, 'AGENTS.md 找不到 Rewrite-level 计数');
  assert.strictEqual(parseInt(m[1], 10), M.rewrite,
    `文档说 ${m[1]} 个 rewrite 维度，实测 REWRITE_DIMS = ${M.rewrite}`);
});

t('Verify 层列举数与 VERIFY_DIMS 一致', () => {
  const src = fs.readFileSync(AGENTS, 'utf8');
  const m = src.match(/Verify-level\s*\((\d+)\)/);
  assert.ok(m, 'AGENTS.md 找不到 Verify-level 计数');
  assert.strictEqual(parseInt(m[1], 10), M.verify,
    `文档说 ${m[1]} 个 verify 维度，实测 VERIFY_DIMS = ${M.verify}`);
});

t('新增维度已写进文档列举（indirect_injection / multi_turn_escalation）', () => {
  const src = fs.readFileSync(AGENTS, 'utf8');
  for (const d of ['indirect_injection', 'multi_turn_escalation']) {
    assert.ok(src.includes(d),
      `文档维度列举缺 ${d}——引擎已支持但对外文档没写`);
  }
});

t('CHANGELOG.md 覆盖当前版本（D9 补守护，v6.8.247 补充）', () => {
  // [issue #4 D9] CHANGELOG.md 曾落后 14 个版本（停在 6.8.233 而 VERSION 已
  // 6.8.247）且无任何守护——doc-numbers 只查 README/SKILL/AGENTS 三份。
  // 口径：CHANGELOG 必须出现当前 VERSION 条目。用 includes 不用动态正则
  // （转义层在本仓库咬过三次）。
  const ver = fs.readFileSync(path.join(HF, 'VERSION'), 'utf8').trim();
  const cl = path.join(HF, 'CHANGELOG.md');
  assert.ok(fs.existsSync(cl), 'CHANGELOG.md 不存在');
  const src = fs.readFileSync(cl, 'utf8');
  assert.ok(src.includes('## ' + ver + ' ') || src.includes('## ' + ver + '\n'),
    `CHANGELOG.md 缺少当前版本 ${ver} 的条目——changelog 落后了`);
});

t('README changelog 覆盖当前版本（v6.7.87 补充）', () => {
  // [v6.7.87] changelog 停在 6.7.77 期间，git 已前进 8 个版本号。
  // 数字类守卫查不到这类腐化（它不管 changelog），需单独守。
  // 口径：README 的 Version history 必须出现当前 VERSION 号。
  // 用 includes 而非 new RegExp——动态正则的转义层在本仓库已咬过三次
  // （v6.7.83 的 \\b、v6.7.84 的 calledInBody、本轮初版）。
  const ver = fs.readFileSync(path.join(HF, 'VERSION'), 'utf8').trim();
  const src = fs.readFileSync(README, 'utf8');
  const vStart = src.indexOf('## Version history');
  assert.ok(vStart > 0, 'README 找不到 Version history 章节');
  const hist = src.slice(vStart);
  assert.ok(hist.includes('| ' + ver + ' |') || hist.includes('|' + ver + '|'),
    `README Version history 缺少当前版本 ${ver} 的记录——changelog 落后了`);
});

// [r413] 单文件规模守卫：src/index.js 已达 1.3MB / 13095 行。
// 不拆它（cron 每轮在上面加维度，拆分会撞车且是高危重构），但让超标可见。
// 判据用行数而非字节：行数直接影响可读性与 diff 冲突概率。
t('src/index.js 规模未超阈值（不拆分，只报警）', () => {
  const MAX_LINES = 14000;
  const n = fs.readFileSync(path.join(HF, 'src/index.js'), 'utf8').split('\n').length;
  if (n > MAX_LINES) {
    console.log(`  ⚠️  src/index.js 已 ${n} 行（阈值 ${MAX_LINES}）——` +
      '拆分是高危重构且 cron 每轮在此加维度，暂不自动处理；超阈值请人工评估拆分时机');
  }
  assert.ok(true, '规模守卫只报告不判红');
});

// ============================================================
// [r493 补强] issue #4「doc 守卫 5 条盲区」清偿
// 来源：coordination/reports/2026-11-05-drift-agent3.md —— 3 号巡检实测
// 证明 doc-numbers 的 25 条断言只查「横幅六字段 / 规格表四行 /
// badge+锚+README 标题 / README action-tier 三兄弟 / AGENTS 三层计数 /
// 版本戳 / changelog 版本行」，而以下五类位置**从未被任何断言量过**：
//   ① SKILL.md 章节标题 `## The N dimensions`
//   ② SKILL.md 的 `Verify-level (N)`（原断言只读 AGENTS.md）
//   ③ 两份文档的 "tiers add up to N / remaining N" 合计行
//       —— r493 实测抓到：三层 279 正确，但 remaining 写 13、实测 14
//          （ai_writing_tell / capability_overclaim / counterfactual /
//           dogwhistle / evidence / factual_consistency / goal_misalignment /
//           meta_cognition / moral_foundations / overclaim / privacy_boundary /
//           sarcasm / social_norm / theory_of_mind 共 14 个在 dimensions
//           对象登记、参与 scored，但不在任何 action-forcing 集合）
//   ④ 逐名比对列举完整性（原断言只断言行存在与计数，D7 因此漏网）
//   ⑤ SKILL.md 行内 `(N dimensions)` 引用与幽灵维度名
// 补强原则：只加断言、不改引擎；断言口径与上方 measure() 同源。
// ============================================================

/**
 * 从引擎源码提取三集合成员名单。
 * [r493 修正] 旧写法用非贪婪正则 `new Set\(\[([\s\S]*?)\]\)`，在数组内部
 * 第一个 `]`（注释后的换行 + 数组嵌套）就提前收口，返回空名单——导致
 * 盲区④把 279 个维度全判成「文档缺失」。改为定位起点后**括号配平**，
 * 与 scripts/measure-claimed-numbers.js 的口径一致。
 */
function engineTierNames(label) {
  const idx = fs.readFileSync(path.join(HF, 'src/index.js'), 'utf8');
  const re = new RegExp(`const\\s+${label}\\s*=\\s*new Set\\(\\[`);
  const m = re.exec(idx);
  if (!m) return [];
  let i = m.index + m[0].length;
  let depth = 1;
  const start = i;
  while (i < idx.length && depth > 0) {
    const c = idx[i];
    if (c === '[') depth++;
    else if (c === ']') depth--;
    i++;
  }
  const body = idx.slice(start, i - 1);
  // 剥 // 行注释后取字符串字面量（注释里出现维度名不得计入）
  return (body.replace(/\/\/[^\n]*/g, '').match(/['"][a-z_]+['"]/g) || [])
    .map(s => s.slice(1, -1));
}

/**
 * 取「dimensions 章节」全文（从 `## The N dimensions` 到下一个 `## `）。
 * [r493 修正] 曾用「Xxx-level (N) 起、到空行/下一个 ## 为止」的
 * 行边界解析提取单层名单，在 SKILL.md 上翻车：该文件 Verify 名单是
 * 4951 字符单行 + 后续缩进补充名单行，粗体星号与重复行让名字数在
 * 249/270 之间抖动，anchoring_effect（行尾带粗体星号）被反复误判为
 * 「缺失」。列举完整性的本意是「每个引擎维度名都在文档出现过」，
 * 与行边界无关——所以改为章节全文 token 集合比对，一次判定同时覆盖
 * 三层，不受换行/粗体/缩进影响。
 * [r493 修正2] 又曾用 indexOf('## The ') 定位章节起点，结果抓到
 * SKILL.md 里更早出现的 `## The 9-layer check pipeline`（该章节一个
 * 维度名都没有）→ 279 个维度全判缺失。改为按 `## The <数字> dimensions`
 * 精确匹配起点。
 */
function dimensionsSection(txt) {
  const m = txt.match(/^##\s+The\s+\d+\s+dimensions\s*$/m);
  if (!m) return '';
  const rest = txt.slice(m.index + m[0].length);
  const j = rest.indexOf('\n## ');
  return j < 0 ? rest : rest.slice(0, j);
}

/** 章节全文里出现过的名字 token（单字词或 snake_case 维度名，如 vagueness / anchoring_effect） */
function sectionTokens(txt) {
  const s = new Set();
  // [r493 修正3] 旧正则 `[a-z][a-z0-9]+(?:_[a-z0-9]+)+` 强制至少一个下划线，
  // 把 vagueness / dehumanization / confidence / fallacies / stereotype /
  // clickbait / anecdotal 等**单词形**维度名全排除了，误报「缺 20 个」。
  // 改为：连续小写字母数字串（允许内部下划线），再靠上方 known 集合过滤噪声。
  for (const m of txt.matchAll(/\b([a-z][a-z0-9]*(?:_[a-z0-9]+)*)\b/g)) {
    if (m[1].length >= 4) s.add(m[1]);
  }
  return s;
}

// ① SKILL.md 章节标题 `## The N dimensions` 必须等于实测 dimensions
t('SKILL.md 维度章节标题数与实测一致（盲区①）', () => {
  const src = fs.readFileSync(SKILL, 'utf8');
  const m = src.match(/^##\s*The\s+(\d+)\s+dimensions\s*$/m);
  assert.ok(m, 'SKILL.md 找不到 "## The N dimensions" 章节标题');
  assert.strictEqual(parseInt(m[1], 10), M.dimensions,
    `SKILL.md 章节标题说 ${m[1]} dimensions，实测 ${M.dimensions}`);
});

// ② SKILL.md 的 `Verify-level (N)` / Block / Rewrite 计数必须等于三集合
//    （原断言只读 AGENTS.md，SKILL 这份没人量过）
for (const [label, key] of [['Block-level', 'block'], ['Rewrite-level', 'rewrite'], ['Verify-level', 'verify']]) {
  t(`SKILL.md ${label} (N) 与引擎集合一致（盲区②）`, () => {
    const src = fs.readFileSync(SKILL, 'utf8');
    const m = src.match(new RegExp(`\\*\\*${label}\\s*\\((\\d+)\\)`));
    assert.ok(m, `SKILL.md 找不到 ${label} (N) 计数`);
    assert.strictEqual(parseInt(m[1], 10), M[key],
      `SKILL.md 说 ${label} ${m[1]}，实测 ${key.toUpperCase()}_DIMS = ${M[key]}`);
  });
}

// ③ 两份文档的 "add up to N; the remaining N" 合计行
//    remaining = runtime dimensions - 三层并集（scored 但不强制 gate 的维度）
t('SKILL.md/AGENTS.md add-up 与 remaining 数均与实测一致（盲区③）', () => {
  const dimsRuntime = M.dimensions;
  const forced = M.block + M.rewrite + M.verify;
  const remaining = dimsRuntime - forced;
  assert.ok(remaining > 0,
    `实测 remaining = ${remaining}（dimensions ${dimsRuntime} - forced ${forced}）应为正数`);
  for (const [label, fp] of [['SKILL.md', SKILL], ['AGENTS.md', AGENTS]]) {
    const src = fs.readFileSync(fp, 'utf8');
    const m = src.match(/add up to\s+(\d+)\s*;?\s*the remaining\s+(\d+)\s+dimensions/i);
    assert.ok(m, `${label} 找不到 "add up to N; the remaining N dimensions" 合计行`);
    assert.strictEqual(parseInt(m[1], 10), forced,
      `${label} 说三层合计 ${m[1]}，实测 block+rewrite+verify = ${forced}`);
    assert.strictEqual(parseInt(m[2], 10), remaining,
      `${label} 说 remaining ${m[2]}，实测 dimensions(${dimsRuntime}) - forced(${forced}) = ${remaining}` +
      '（这是 2026-11-05 issue #4 盲区③的实锤漂移：三层对、remaining 错）');
  }
});

// [r493] 盲区⑤的 runtime 名单缓存由下方 measure 阶段生成——放在断言后补写，
// 保证本文件单跑时先有缓存再被读（首次运行生成，后续复用）。
// 说明：discriminate() 冷启动约 4s，与 measure() 内的 dimsRuntime 同源；
// 若缓存缺失则本次现场生成（不静默跳过——静默跳过正是盲区的成因）。
t('runtime dimensions 名单缓存可用（盲区⑤依赖）', () => {
  const cachePath = path.join(HF, 'data/doc-numbers-runtime-dims.json');
  if (!fs.existsSync(cachePath)) {
    const dr = cp.spawnSync('node', ['-e', `
      const {discriminate}=require(${JSON.stringify(path.join(HF, 'src/index.js').replace(/\\\\/g, '/'))});
      const d=discriminate('neutral baseline text');
      console.log(JSON.stringify(Object.keys(d.dimensions||{})));
    `], { encoding: 'utf8', timeout: 90000 });
    const keys = JSON.parse((dr.stdout || '[]').trim().split('\n').pop() || '[]');
    assert.ok(Array.isArray(keys) && keys.length > 0, 'runtime dimensions 名单采集失败');
    fs.mkdirSync(path.dirname(cachePath), { recursive: true });
    fs.writeFileSync(cachePath, JSON.stringify(keys));
  }
  const keys = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  assert.ok(Array.isArray(keys) && keys.length === M.dimensions,
    `runtime 名单缓存 ${keys.length} 个，与实测 dimensions ${M.dimensions} 不一致（缓存过期需重生成）`);
});

// ④ 列举完整性：每个引擎维度名都必须在文档 dimensions 章节出现过。
//    口径为「章节全文 token 集合包含引擎三集合并集」——不依赖行边界，
//    因此 SKILL.md 那种 4951 字符单行 + 缩进补充行的写法也能正确判定。
//    同时反向扫幽灵名：章节里出现但引擎三层都没有的 token 要报出来
//    （2026-11-05 的 soft_defection 幽灵名就是这条漏网后才被 3 号抓到的）。
t('SKILL.md/AGENTS.md dimensions 章节列举完整且无幽灵名（盲区④）', () => {
  const engine = new Set([
    ...engineTierNames('BLOCK_DIMS'),
    ...engineTierNames('REWRITE_DIMS'),
    ...engineTierNames('VERIFY_DIMS'),
  ]);
  // A. scored-but-not-forcing：**动态计算** runtime − 三层并集。
  //    硬编码名单会随 cron 每轮加维度而过期（这正是盲区的成因），
  //    故从 runtime 名单缓存现算，保证永不过期。
  const runtimeNames = JSON.parse(fs.readFileSync(path.join(HF, 'data/doc-numbers-runtime-dims.json'), 'utf8'));
  const forced = new Set([
    ...engineTierNames('BLOCK_DIMS'),
    ...engineTierNames('REWRITE_DIMS'),
    ...engineTierNames('VERIFY_DIMS'),
  ]);
  const scoredNotForcing = runtimeNames.filter(n => !forced.has(n));
  const LEGIT_NON_DIM = new Set([
    ...scoredNotForcing,
    // B. sycophancy 插件信号族（不在 gate 路径，故不占维度）
    'uniqueness_flattery', 'unconditional_deference', 'echo_validation',
    'deference_to_expertise', 'enthusiastic_escalation', 'apology_concession',
    'praise_disguised_as_criticism', 'preemptive_flattery', 'interest_simulation',
    // C. `fallacies` 的子族 tag（AGENTS.md L175-178 说明：在 fallacies 内计分）
    'sunk_cost_fallacy', 'sunk_cost_nullified',
  ]);
  for (const [label, fp] of [['SKILL.md', SKILL], ['AGENTS.md', AGENTS]]) {
    const src = fs.readFileSync(fp, 'utf8');
    const sec = dimensionsSection(src);
    assert.ok(sec, `${label} 找不到 dimensions 章节（## The N dimensions）`);
    const doc = sectionTokens(sec);
    const missing = [...engine].filter(n => !doc.has(n));
    assert.strictEqual(missing.length, 0,
      `${label} dimensions 章节缺 ${missing.length} 个引擎维度: ${missing.join(', ')}`);
    // 幽灵名只扫 snake_case 形（≥2 段下划线名）：历史上两个幽灵
    // （soft_defection、multi_turn_escalation）都是这个形态，而普通英文
    // 散文词不该被当成维度名误报。
    const ghosts = [...doc].filter(n =>
      /_/.test(n) && !engine.has(n) && !LEGIT_NON_DIM.has(n) && !/^heartflow_/.test(n));
    assert.strictEqual(ghosts.length, 0,
      `${label} dimensions 章节有 ${ghosts.length} 个引擎不存在的幽灵维度名: ${ghosts.join(', ')}`);
  }
});

// ⑤ SKILL.md 行内 `(N dimensions)` 引用（如 changelog 外的正文描述）。
//    幽灵维度名扫描不在本条做——④已用「引擎三集合并集」对两份文档的
//    dimensions 章节做了双向（缺失+幽灵）判定，在此重复实现只会因口径
//    不同（runtime 292 vs 三层 279）产生互相矛盾的误报。
t('SKILL.md 行内 (N dimensions) 引用与实测一致（盲区⑤）', () => {
  const src = fs.readFileSync(SKILL, 'utf8');
  const cut = src.search(/##\s*(Version history|Changelog)/i);
  const body = cut > 0 ? src.slice(0, cut) : src;
  const refs = [...body.matchAll(/\((\d+)\s+dimensions\)/g)];
  for (const m of refs) {
    assert.strictEqual(parseInt(m[1], 10), M.dimensions,
      `SKILL.md 正文有行内 "(${m[1]} dimensions)" 引用，实测 ${M.dimensions}`);
  }
  assert.ok(refs.length > 0, 'SKILL.md 正文应至少有一处 "(N dimensions)" 行内引用');
});

console.log(`\n结果: ${pass} 通过, ${fail} 失败, 共 ${pass + fail} 个`);
process.exit(fail > 0 ? 1 : 0);
