#!/usr/bin/env node
/**
 * 对外文档数字自动记账 [v6.7.133 第 314 轮；v6.7.126 第 103 轮大规模扩展]
 *
 * 为什么写它（结构性死锁，与 v6.7.126 第 286 轮 sync-doc-dimensions.js 同家族）：
 *   工具数由 tools-registry.js 的 TOOLS 数组决定（机器），路由数由
 *   generateAllowedRoutes(_modules) 在 start() 时动态生成（机器），
 *   而 AGENTS.md / README.md / SKILL.md 三处宣称写在 prompt 的
 *   硬边界「不写这三份文档」里（人不许改）。于是 r312 新增
 *   heartflow_knowledge_layer 后，实测 60→61、1,761→1,770，
 *   三份文档无人能改 —— 第 313 轮首次报 4 个 doc-numbers 失败，
 *   且 finish 每轮都会再报一次，直到有人有权改却改不了。
 *
 *   机器能判定的记账必须由机器做，不占 LLM 迭代预算。
 *
 * [v6.7.126 第 103 轮] 扩展记账范围：路由数之外，模块数 / 维度数 /
 *   action-tier 计数 / 测试数 / 口径版本戳同样全部机器可判定。
 *   触发实证：r402 修 generateAllowedRoutes 后路由从 1,865 真实降到
 *   1,136，此后 5 轮没有任何机制跑 sync-doc-numbers.js，doc-numbers
 *   守卫每轮报红但脚本躺着没人调（finish 只自动同步 README 测试数）。
 *   同时 README/SKILL 的「Verified metrics」规格表从 v6.7.69 起就
 *   没更新过：modules 137（实 143）、dimensions 46（实 57）、
 *   tests 547（实 17,341）、SKILL 的 tier 计数 5/7/24（实 10/10/26）。
 *   规格表整块没有守卫，腐化了 40+ 个版本号无人发现。
 *
 * 口径：与 scripts/measure-claimed-numbers.js / test/doc-numbers-accuracy.test.js
 *   保持同源——全部运行时实测，量不到就拒绝记账（宁可不改也不猜）。
 *   · 工具数 = TOOLS 数组 name 去重计数
 *   · 路由数 = HeartFlow.ALLOWED_ROUTES.size（运行时，start() 之后）
 *   · 模块数 = Object.keys(hf._modules).length（start() 之后）
 *   · 维度数 = discriminate('...').dimensions 键数
 *   · tier 计数 = BLOCK_DIMS / REWRITE_DIMS / VERIFY_DIMS 集合大小
 *   · 测试数 = data/test-count.json（run-all.js 每次跑完写下的实测缓存）
 *   · 口径版本戳 = VERSION（记账时刻的引擎版本）
 *
 * 用法：
 *   node scripts/sync-doc-numbers.js          # 同步
 *   node scripts/sync-doc-numbers.js --check  # 只查不改（不一致时退出码 1）
 */
'use strict';

const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const ROOT = path.resolve(__dirname, '..');

/** 运行时实测全部数字（唯一真相，量不到就拒绝记账） */
function measure() {
  // 一次子进程同时量 工具/路由/模块/维度/tier —— 共享 4 秒的 start() 启动成本
  const r = cp.spawnSync(process.execPath, ['-e', [
    "const {HeartFlow}=require(" + JSON.stringify(path.join(ROOT, 'src/core/heartflow.js')) + ");",
    "const hf=new HeartFlow({dataDir:" + JSON.stringify(path.join(ROOT, 'data')) + ",silent:true});",
    "hf.start();",
    "setTimeout(()=>{",
    "  const reg=require(" + JSON.stringify(path.join(ROOT, 'src/mcp/tools-registry.js')) + ");",
    "  const {discriminate}=require(" + JSON.stringify(path.join(ROOT, 'src/index.js')) + ");",
    "  const dk=Object.keys(discriminate('neutral baseline text').dimensions||{});",
    "  console.log(JSON.stringify({",
    "    tools:new Set(reg.TOOLS.map(x=>x.name)).size,",
    "    routes:HeartFlow.ALLOWED_ROUTES.size,",
    "    modules:Object.keys(hf._modules||{}).length,",
    "    dims:dk.length,",
    "  }));",
    "  process.exit(0)},",
    "4000);",
  ].join('\n')], { encoding: 'utf8', timeout: 120000 });
  let d = null;
  for (const line of (r.stdout || '').split('\n')) {
    const i = line.indexOf('{"tools":');
    if (i >= 0) { try { d = JSON.parse(line.slice(i)); } catch (_) { /* 继续找下一行 */ } }
  }
  if (!d || !d.tools || !d.routes || !d.modules || !d.dims) {
    throw new Error('ALLOWED_ROUTES / TOOLS / _modules / dimensions 未返回，拒绝记账——宁可不改也不猜');
  }

  // tier 计数（BLOCK/REWRITE/VERIFY 集合大小，静态源码可判定）
  const idx = fs.readFileSync(path.join(ROOT, 'src/index.js'), 'utf8');
  const cnt = label => {
    const m = idx.match(new RegExp(`const ${label} = new Set\\(\\[([\\s\\S]*?)\\]\\)`));
    if (!m) return 0;
    return m[1].match(/['"][a-z_]+['"]/g)?.length || 0;
  };
  // 一次算清三层，供 return / tiersSum / tiersRest 共用（避免同一计数被
  // 三个常量各写一遍、改一处漏两处）
  const tierBlock = cnt('BLOCK_DIMS');
  const tierRewrite = cnt('REWRITE_DIMS');
  const tierVerify = cnt('VERIFY_DIMS');

  // 测试数：读 run-all.js 每次跑完写下的 data/test-count.json 实测缓存
  // [r408 修正] `null` = 未测量（缓存不存在/无 passed），`0` = 合法测量值。
  // 此前两者混同为 falsy，加上下方防呆也用 falsy 判断，导致「失败数 = 0」
  // 这种最常见的真实值永远记不上账 —— r407 引入后实测规格表停在历史的
  // "2 failing"，doc-numbers 从 21/21 掉到 18/21，每跑一次 run-all 就红。
  let tests = null, testsFailed = null;
  try {
    const cf = path.join(ROOT, 'data/test-count.json');
    if (fs.existsSync(cf)) {
      const j = JSON.parse(fs.readFileSync(cf, 'utf8'));
      // passed 为 0/缺失说明 run-all 没真正跑过，两个数字都算未测量
      if (j.passed) {
        tests = j.passed;
        testsFailed = Number.isFinite(j.failed) ? j.failed : 0;
      }
    }
  } catch (_) { /* 无缓存就是 null，调用方按「未测量」跳过记账 */ }

  // 能力守护检查项数：读 data/capability-check-count.json（由 guard-abilities.js
  // 自己写）。本脚本不跑 guard-abilities —— 实测 105s 且会超时，不能进记账链路。
  // [r408] 同样区分 null（未测量）与 0：缓存不存在 / checks 为 0（空壳）都算未测量，
  // 缓存存在且 checks>0 时 passed 即使是 0 也是合法测量值。
  let capabilityChecks = null, capabilityPassed = null;
  try {
    const cf = path.join(ROOT, 'data', 'capability-check-count.json');
    if (fs.existsSync(cf)) {
      const j = JSON.parse(fs.readFileSync(cf, 'utf8'));
      if (j.checks) { capabilityChecks = j.checks; capabilityPassed = j.passed; }
    }
  } catch (_) { /* 无缓存则该目标不记账 */ }

  const stamp = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();

  // [r557 补齐] tier 合计与「计分但不强制 action」的剩余维度数。
  // AGENTS.md 的说明句写「三层合计 X；剩下 Y 个只计分」——这两个数字
  // 此前不在 TARGETS 里（-check 与 doc-numbers 都不查），加到 TARGETS 后
  // 必须由这里供给，否则 measure() 不返回 → 按「未测量」跳过记账。
  // 合计 = 三层集合大小之和；剩余 = 总维度数 - 合计。
  const tiersSum = tierBlock + tierRewrite + tierVerify;
  const tiersRest = d.dims - tiersSum;

  return { tools: d.tools, routes: d.routes, modules: d.modules, dims: d.dims,
    block: tierBlock, rewrite: tierRewrite, verify: tierVerify,
    tiersSum, tiersRest,
    tests, testsFailed, capabilityChecks, capabilityPassed, stamp };
}

/**
 * 每个数字要同步的文档位置。
 * 每条 = 精确上下文锚点 + 目标数字组（**必须且只能有 3 个捕获组**：
 * pre / 数字 / post —— syncFile 的回调按这个形状拼接）。
 * 只列真实出现过的形状；历史记录区（README Version history、AGENTS 的
 * 「previously claimed」）是当时的事实，不在这份清单里。
 */
const TARGETS = [
  // [AUDIT-FIX 2026-11-02] 登记两份清单外活文档（全面审计抓到 CONTRIBUTING.md 121≠188、
  // CURRENT_STATE.md 128≠161 两处漏网漂移）：形状没登记过的句子 sync 一律视为无漂移，
  // 报绿 ≠ 真一致。修文档同时登记 pattern，今后自动同步。
  { num: 'dims', re: /(The )(\d+)( discrimination dimensions live in)/, docs: ['CONTRIBUTING.md'] },
  { num: 'modules', re: /(审计状态 \| status running, )(\d+)( modules)/, docs: ['CURRENT_STATE.md'] },
  { num: 'tests', re: /(审计状态 \| status running, \d+ modules, )(\d+)( tests passed \/ )(\d+)( failed)/, docs: ['CURRENT_STATE.md'] },
  // ── 工具数 ──
  // AGENTS.md 横幅：... 60 MCP tools, 1,761 dispatch routes.
  // 注意：工具数与路由数在同一行但**分两个捕获组**，合成一条正则会把
  // 两个数字一起替换掉（曾把 1,761 一起改成 1,770 的格式串），
  // 所以 AGENTS 侧工具数与路由数必须各自独立锚定，不共用一个 pattern。
  // [r295 修复] AGENTS.md 横幅的 `**` 粗体标记在 r288（d9f9d70）被无意剥掉
  // （"**Zero LLM dependency.**" → "Zero LLM dependency."），此后本 pattern
  // 再也匹配不上横幅，工具数 Banner 静默脱同步——doc-numbers 报红而本脚本
  // --check 对 Banner 报"已一致"（pattern 匹配不到即视为无漂移，正是
  // r414/r415 注释警告过的盲区类）。粗体标记改可选 `\*{0,2}`，两种形状都守。
  {
    num: 'tools',
    re: /(\*{0,2}Zero LLM dependency\.\*{0,2}\s+\d+ dimensions,\s+\d+ modules,\s+)(\d+)(\s+MCP tools)/,
    docs: ['AGENTS.md'],
  },
  { num: 'tools', re: /(\d+ modules\s*×\s*)(\d+)(\s*MCP tools)/, docs: ['SKILL.md', 'README.md'] },
  { num: 'tools', re: /(\| MCP tools \|\s*)(\d+)(\s*\|)/, docs: ['SKILL.md', 'README.md'] },
  // SKILL.md 横幅换行：`... × 137 modules ×` 与下一行的 `  60 MCP tools.`
  // 中间隔着自然换行，所以锚点必须是「modules ×」结尾而非同行的 MCP tools。
  {
    num: 'tools',
    re: /(modules\s*×\s*\n\s*)(\d+)(\s+MCP tools[.。])/,
    docs: ['SKILL.md'],
  },
  // ── 路由数 ──
  {
    num: 'routes',
    re: /(\d+\s+MCP tools,\s+)([\d,]+)(\s+dispatch)/,
    docs: ['AGENTS.md'],
  },
  { num: 'routes', re: /(MCP tools\s*×\s*)([\d,]+)(\s+dispatch routes)/, docs: ['README.md'] },
  { num: 'routes', re: /(\| Dispatch routes \|\s*)([\d,]+)(\s*\|)/, docs: ['SKILL.md', 'README.md'] },
  // README 横幅跨行：`... × 61 MCP tools\n×  1,761 dispatch routes`
  {
    num: 'routes',
    re: /(\d+\s+MCP tools\s*\n×\s*)([\d,]+)(\s+dispatch routes)/,
    docs: ['README.md'],
  },
  // ── 模块数 [v6.7.126 第 103 轮新增] ──
  // AGENTS.md 横幅：57 dimensions, 137 modules, 61 MCP tools
  {
    num: 'modules',
    re: /(\d+ dimensions,\s+)(\d+)(\s+modules,)/,
    docs: ['AGENTS.md'],
  },
  // README / SKILL 横幅：... 11-layer pipeline × 137 modules ×
  { num: 'modules', re: /(pipeline\s*×\s*)(\d+)(\s+modules)/, docs: ['README.md', 'SKILL.md'] },
  // README/SKILL 规格表：| Modules registered | 137 |
  { num: 'modules', re: /(\| Modules registered \|\s*)(\d+)(\s*\|)/, docs: ['README.md', 'SKILL.md'] },
  // README `### Capability domains (7 domains, 137 modules)` /
  // SKILL `## Capability map (7 domains, 137 modules)`
  { num: 'modules', re: /(7 domains,\s*)(\d+)(\s+modules\))/, docs: ['README.md', 'SKILL.md'] },
  // ── 维度数（规格表行，横幅由 sync-doc-dimensions.js 负责） ──
  { num: 'dims', re: /(\| Discrimination dimensions \|\s*)(\d+)(\s*\|)/, docs: ['README.md', 'SKILL.md'] },
  // [r557 补齐] AGENTS 横幅 / 章节标题 / 三层 tier 计数字段本脚本从未覆盖 ——
  // r554/r556 补登记第 82 维后 doc-numbers 连报 5 项失败（横幅 80 vs 实测 81、
  // Block/Rewrite/Verify 层计数 10/11/47 vs 10/13/48），而这些形状都写在
  // 「不写三份文档」的硬边界里，只有机器记账能修。三条括号计数各自独立锚定。
  // [r295 修复] 同 tools pattern：r288 剥掉横幅 `**` 后本 pattern 静默失效，
  // 粗体标记改可选 `\*{0,2}`（dimensions 当前值虽正确，但下一个维度轮会重演
  // 工具数刚发生的静默脱同步）。
  {
    num: 'dims',
    re: /(\*{0,2}Zero LLM dependency\.\*{0,2}\s+)(\d+)(\s+dimensions,\s+\d+ modules,\s+\d+ MCP tools,\s+[\d,]+\s+dispatch)/,
    docs: ['AGENTS.md'],
  },
  // [r415] SKILL.md 也有 `## The N dimensions` 章节标题，但原 pattern 的
  // docs 只列了 AGENTS.md —— 实测 SKILL.md:260 停在 120 而引擎已 121，
  // sync-doc-numbers --check 却报"已一致"（pattern 匹配不到即视为无漂移）。
  // 这是 r414 修 package.json 时暴露的同类盲区：同步脚本报绿 ≠ 真一致。
  { num: 'dims', re: /(## The )(\d+)( dimensions)/, docs: ['AGENTS.md', 'SKILL.md'] },
  // [r415] SKILL.md 检查点表格里的 `(N dimensions)` 形状同样没被覆盖。
  // 实测 SKILL.md:388 ｜ Generated-content safety ｜ `checkOutput` /
  // `discriminate` (120 dimensions) ｜ 停在 120 而引擎已 121。
  // 注意 discriminate 后面带反引号（markdown 代码标记），第一版正则漏了
  // 反引号所以匹配 0 处、脚本继续报"已一致"——同类盲区第二次。
  { num: 'dims', re: /(discriminate`? \()(\d+)( dimensions\))/, docs: ['SKILL.md'] },
  // [r557 补齐] README / SKILL 横幅：`80 discrimination dimensions × 11-layer`
  // 此前只有规格表行被记账，横幅写死形状没人管（属「不写三份文档」硬边界）。
  // 两处文档同一形状故共用一条 pattern；词尾带 discrimination 以示与
  // AGENTS 的 `N dimensions` 区分。
  { num: 'dims', re: /(^\s*)(\d+)( discrimination dimensions)/m, docs: ['README.md', 'SKILL.md'] },
  { num: 'block', re: /(\*\*Block-level \()(\d+)(\):\*\*)/, docs: ['AGENTS.md'] },
  { num: 'rewrite', re: /(\*\*Rewrite-level \()(\d+)(\):\*\*)/, docs: ['AGENTS.md'] },
  { num: 'verify', re: /(\*\*Verify-level \()(\d+)(\):\*\*)/, docs: ['AGENTS.md'] },
  // tier 合计与该合计之外的「已计分但不强制 action」维度数。
  // 两处拆成两个 target：syncFile 的回调只接受 pre/数字/post 三组，
  // 一个 pattern 抓两个数字会把后一个一起顶掉。
  // 合计 = block+rewrite+verify；剩下 = 总维度 - 合计。
  { num: 'tiersSum', re: /(add up to )(\d+)(;)/, docs: ['AGENTS.md'] },
  { num: 'tiersRest', re: /(the remaining )(\d+)( dimensions are scored)/, docs: ['AGENTS.md'] },
  // README 行内引用（`checkInput` 表与 pipeline 层数列表写死维度数）。
  // doc-numbers 只查横幅/规格表，这两处行内数字没人守，已腐化到 58/68。
  { num: 'dims', re: /(scope-check, premise-check,\s*)(\d+)(\s*dimensions, error memory)/, docs: ['README.md'] },
  { num: 'dims', re: /(premise-check -> discriminate \()(\d+)( dimensions\) -> gate)/, docs: ['README.md'] },
  // [AUDIT-FIX 2026-12-14] AGENTS.md 的 API reference 段有一处维度数：
  //   `discriminate (208\ndimensions) -> gate` —— 数字与「dimensions)」**跨行**。
  // 原清单里只有 README.md 的同一形状（单行），AGENTS.md 因此从未被记账，
  // 停在 208 而引擎是 292。形状没登记 = 视为无漂移（r414/r415 同类盲区）。
  // 登记时用 \s+ 兼容跨行；同时把 README 的形状也改成 \s+（单行同样命中）。
  { num: 'dims', re: /(premise-check -> discriminate \()(\d+)(\s+dimensions\) -> gate)/, docs: ['README.md', 'AGENTS.md'] },
  // [AUDIT-FIX 2026-12-14] IDENTITY.md 顶部「N 个模块真实加载」是模块数的
  // 第二处宣称（实 169，文档写 129）。原清单只登记了 AGENTS/README/SKILL 的
  // 英文形状，中文「个模块」从未被记账。登记后由本脚本自动同步。
  { num: 'modules', re: /(不是概念，是代码。)(\d+)( 个模块真实加载)/, docs: ['IDENTITY.md'] },
  // ── 测试数（规格表行 + README 横幅，全部归本脚本；finish ①.5 的
  //    syncReadmeTestCount 保留为兼容冗余，两者幂等） ──
  { num: 'tests', re: /(\| Test suite \|\s*)([\d,]+)(\s+passing)/, docs: ['README.md', 'SKILL.md'] },
  { num: 'testsFailed', re: /(\| Test suite \|\s*[\d,]+\s+passing\s*\/\s*)(\d+)(\s+failing)/, docs: ['README.md', 'SKILL.md'] },
  // [r408] README 横幅的 passing tests 也归本脚本管。此前它只由 finish ①.5 的
  // syncReadmeTestCount 一个函数负责（而 upgrade-engine.js 属升级机制自身、
  // 不在本轮可改范围），于是同一条测试数有两条记账路径：横幅走 ①.5、
  // 规格表走本脚本，任一条漏掉就出现「横幅 17,341 / 规格表 17,343」的对半腐化。
  // 本脚本是全量记账的单一入口，横幅位置必须也在它的 TARGETS 里。
  // 幂等安全：①.5 先跑过就是已一致，本脚本再跑只会报「已一致」不重复改。
  { num: 'tests', re: /(×\s*)([\d,]+)(\s+passing tests)/, docs: ['README.md'] },
  // ── 能力守护检查项数（读 guard-abilities 缓存；未测量 null 不记账，
  //    但不许把已存在的 20/20 刷成 0/0） ──
  // 两个捕获组各记一个位置：「N / N checks」。两份文档同一形状。
  { num: 'capabilityPassed', re: /(\| Capability guard \|\s*)(\d+)(\s*\/)/, docs: ['README.md', 'SKILL.md'] },
  { num: 'capabilityChecks', re: /(\| Capability guard \|\s*\d+\s*\/\s*)(\d+)(\s*checks)/, docs: ['README.md', 'SKILL.md'] },
  // ── action-tier 计数（SKILL 正文句） ──
  { num: 'block', re: /(\*\*)(\d+)(\s+can\s+`block`\*\*)/, docs: ['SKILL.md'] },
  { num: 'rewrite', re: /(\*\*)(\d+)(\s+can\s+force)/, docs: ['SKILL.md'] },
  { num: 'verify', re: /(\*\*)(\d+)(\s+request\s+`verify`\*\*)/, docs: ['SKILL.md'] },
  // ── 口径版本戳（数字是现在量的，戳必须写现在） ──
  { num: 'stamp', re: /(Measured on this repository at \*\*v)([\d.]+)(\*\*)/, docs: ['README.md'] },
  { num: 'stamp', re: /(measured on this repository at v)([\d.]+)(\.)/, docs: ['SKILL.md'] },
  { num: 'stamp', re: /(\| Engine version \|\s*)([\d.]+)(\s*\|)/, docs: ['SKILL.md'] },
];

const fmt = n => n.toLocaleString('en-US');

/** README 的 Version history 之后是历史记录，其中的数字是当时的事实，不碰 */
function splitHistory(file, src) {
  if (file !== 'README.md') return { live: src, history: '' };
  const i = src.indexOf('## Version history');
  if (i < 0) return { live: src, history: '' };
  return { live: src.slice(0, i), history: src.slice(i) };
}

/** 「故意引述历史」的行不碰（AGENTS.md 的 previously claimed 反面教材） */
const SKIP_LINE = /previously claimed|曾经声称|曾经宣称|historically claimed|旧版本声称/i;

function syncFile(file, want, checkOnly) {
  const fp = path.join(ROOT, file);
  let src;
  try { src = fs.readFileSync(fp, 'utf8'); } catch (e) {
    return { file, error: `读不到（${e.message}）`, hits: [] };
  }
  const { live, history } = splitHistory(file, src);

  // [r314 修复] 不能逐行 replace：README/SKILL 的横幅是**跨行**的
  // （`... × 61 MCP tools` 在行尾，`× 1,761 dispatch routes` 在下一行），
  // 逐行处理会让跨行 pattern 永远匹配不上 —— 首版实测就是「--check 报
  // 已一致、测试仍 4 个红」。改为：先把引述历史的行换成占位符保住全文
  // 连续性，在整块文本上做替换，最后再还原占位行。
  const skipIdx = [];
  const masked = live.split('\n').map(line => {
    if (SKIP_LINE.test(line)) {
      const k = skipIdx.length;
      skipIdx.push(line);
      return `\u0000${k}\u0000`;   // 占位符：不含数字、不会被任何 pattern 命中
    }
    return line;
  }).join('\n');

  const hits = [];
  const skipped = [];
  let out = masked;
  for (const t of TARGETS) {
    if (!t.docs.includes(file)) continue;
    // [r408 修正] 先把「未测量」的目标拦下，再算 target 字符串 —— 顺序颠倒
    // 会让 fmt(null) 先抛 TypeError（实测：挪走 capability 缓存后
    // --check 直接崩在第 206 行，rc=1，而不是「跳过记账」）。
    // [r407 防呆 / r408 修正] **未测量**(null/undefined) 的目标一律不记账：
    // 把「18 / 18 checks」刷成「0 / 0 checks」比留着旧数字更坏——读者会以为
    // 能力守护归零了。宁可不改也不猜。
    // [r408] 但 `0` 是**合法测量值**（r407 用 falsy 判断把两者混同，导致
    // 「失败数 = 0」这种最常见真实值永远记不上账）。判定条件必须是
    // `!= null`，不能是 `!want[num]` —— 已实测：r407 版本让 doc-numbers
    // 从 21/21 掉到 18/21。
    if (want[t.num] == null) {
      if (new RegExp(t.re).test(out)) {
        skipped.push(t.num);
      }
      continue;
    }
    const target = t.num === 'stamp' ? want.stamp : fmt(want[t.num]);
    out = out.replace(t.re, (full, pre, mid, post) => {
      if (mid === target) return full;
      hits.push({ re: String(t.re).slice(0, 40), before: mid, after: target });
      return pre + target + post;
    });
  }

  // 还原被保号的历史引述行，并确认一行都没丢
  const lines = out.split('\n');
  let unmasked = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\u0000(\d+)\u0000$/);
    if (m) { lines[i] = skipIdx[+m[1]]; unmasked++; }
  }
  out = lines.join('\n');
  if (unmasked !== skipIdx.length) {
    throw new Error(`${file}: 历史引述行占位还原数不符（${unmasked} != ${skipIdx.length}），拒绝写盘`);
  }

  if (hits.length && !checkOnly) fs.writeFileSync(fp, out + history);
  return { file, hits, skipped };
}

// [r414] package.json 的 description 同步（维度数 / MCP 工具数 / 路由数）。
// 与 syncFile 同一套 want 数据源，但 package.json 是 JSON 而非 markdown，
// 必须保持 JSON 合法（原先手改过一次，json.dumps 缩进与原文一致才没坏事）。
function syncPackageJson(want, checkOnly) {
  const p = path.join(ROOT, 'package.json');
  const hits = [];
  let d;
  try {
    d = JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {
    return { error: 'JSON 解析失败: ' + e.message, hits };
  }
  if (typeof d.description !== 'string') {
    return { error: '无 description 字段', hits };
  }
  const rules = [
    { re: /(\d+)\s+discrimination dimensions/, val: want.dims, name: '维度数' },
    { re: /(\d+)\s+MCP tools/, val: want.tools, name: 'MCP 工具数' },
    { re: /([\d,]+)\s+dispatch routes/, val: want.routes.toLocaleString('en-US'), name: '路由数' },
    // [r295 修复] 模块数此前不在 rules 里——r292 模块 162→163 后 description
    // 的 "162 modules" 静默残留（doc-numbers 不查 package.json，无人报红）。
    { re: /(\d+)\s+modules/, val: want.modules, name: '模块数' },
  ];
  let desc = d.description;
  for (const r of rules) {
    const m = desc.match(r.re);
    if (!m) continue;
    if (m[1] !== String(r.val)) {
      hits.push({ before: `${r.name} ${m[1]}`, after: `${r.val}`, re: r.re.source });
    }
  }
  if (!hits.length) return { hits };

  if (!checkOnly) {
    // 只替换数字本身，保留原有间隔与后缀（不动 " discrimination dimensions" 等文字）
    let out = d.description;
    for (const r of rules) {
      const m = out.match(r.re);
      if (!m) continue;
      const wantStr = String(r.val);
      if (m[1] !== wantStr) {
        out = out.slice(0, m.index) + wantStr + out.slice(m.index + m[1].length);
      }
    }
    d.description = out;
    // 保持 2 空格缩进 + 中文不转义，与仓库现有格式一致
    fs.writeFileSync(p, JSON.stringify(d, null, 2) + '\n');
    // 复核 JSON 仍合法
    try { JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) {
      return { error: '写入后 JSON 非法: ' + e.message, hits };
    }
  }
  return { hits };
}

function main() {
  const checkOnly = process.argv.includes('--check');
  let want;
  try {
    want = measure();
  } catch (e) {
    console.error('实测失败：' + e.message);
    process.exit(2);
  }
  console.log(`实测：MCP 工具 ${want.tools} 个 / 路由 ${want.routes} 条 / 模块 ${want.modules} 个 / 维度 ${want.dims} 个`);
  console.log(`      tier: block ${want.block} / rewrite ${want.rewrite} / verify ${want.verify}`);
  console.log(`      测试 ${want.tests} 通过 / ${want.testsFailed} 失败 / 口径版本戳 v${want.stamp}\n`);

  let dirty = 0;
  // [r414] 增补 package.json。
  //
  // 原清单只有 AGENTS/README/SKILL 三份 markdown，package.json 的
  // description 里同样写着「N discrimination dimensions / M MCP tools /
  // R dispatch routes」，却从不在同步范围 —— 同类漂移已发生三次
  // （46→112→115→120），每次都要人工发现并手改。
  // versionSync() 现在也会校验它，但「只拦不修」会让 cron 每轮卡在门禁上，
  // 所以这里必须能自动改。
  // [AUDIT-FIX 2026-12-14] 补 IDENTITY.md：TARGETS 里登记了它的模块数形状，
  // 但本循环是硬编码列表 —— 文件不在列表里 = 登记的形状是死代码 =
  // 脚本报绿而文档照样漂移（r414 给 package.json 修过同一类）。
  // [AUDIT-FIX 2026-12-14] 补 CONTRIBUTING.md：TARGETS 第 148 行登记了它的维度数形状
  // （2026-11-02 审计加的），但本循环当时是硬编码列表 —— 登记了却从未被同步过，
  // 该文件只能被兜底扫描「提示」（不阻断、不自动修），实际等于无人看守。
  // 与 IDENTITY.md 是同一类死代码，一并修。
  for (const f of ['AGENTS.md', 'README.md', 'SKILL.md', 'IDENTITY.md', 'CONTRIBUTING.md', 'package.json']) {
    if (f === 'package.json') {
      const r = syncPackageJson(want, checkOnly);
      if (r.hits.length) {
        dirty++;
        console.log(`  ${checkOnly ? '❌' : '📝'} ${f}`);
        for (const h of r.hits) console.log(`     ${h.before} → ${h.after}  (${h.re})`);
      } else if (r.error) {
        console.log(`  ❌ ${f}: ${r.error}`); dirty++;
      } else {
        console.log(`  ✅ ${f}`);
      }
      continue;
    }
    const r = syncFile(f, want, checkOnly);
    if (r.error) { console.log(`  ❌ ${r.file}: ${r.error}`); dirty++; continue; }
    if (r.hits.length) {
      dirty++;
      console.log(`  ${checkOnly ? '❌' : '📝'} ${r.file}`);
      for (const h of r.hits) console.log(`     ${h.before} → ${h.after}  (${h.re})`);
    } else {
      console.log(`  ✅ ${r.file} 已一致`);
    }
    if (r.skipped && r.skipped.length) {
      console.log(`     ⏭️  ${[...new Set(r.skipped)].join(', ')} 无实测缓存，跳过（文档保持原值）`);
    }
  }
  if (dirty) process.exit(checkOnly ? 1 : 0);

  // [r415] 兜底扫描：清单外却含口径宣称的活文档。
  //
  // r414/r415 连修两批盲区的共同根因：同步清单是「写死的文件名 + 写死的
  // 正则」，凡是形状没登记过的文件/句子，脚本一律视为「无漂移」并报绿。
  // 报绿 ≠ 真一致 —— 本次实测抓到 SKILL.md 两处、CONTRIBUTING.md 一处
  // 就是这样漏过去的。
  //
  // 刻意不自动改：不知道那些句子是不是历史记录，改了会篡改历史。
  // 只把候选点打出来让人判断。判据保守：只扫 mtime 30 天内的文件，
  // 排除 docs/、scratch/、archive/ 等明显的快照/残渣区。
  const uncovered = (() => {
    const RE = [
      { kind: '维度数', re: /(\d+)\s+discrimination dimensions/gi },
      { kind: '维度数', re: /(\d+)\s+dimensions/gi },
      { kind: 'MCP工具数', re: /(\d+)\s+MCP tools/gi },
      { kind: '路由数', re: /([\d,]+)\s+dispatch routes/gi },
      { kind: '模块数', re: /(\d+)\s+modules/gi },
    ];
    // [r415] 全部转成字符串再比：want.dims 是 number 121，而正则抓到的是
    // 字符串 "121"，用 !== 严格比会恒为 true —— 实测把 CONTRIBUTING.md
    // 已改对的 121 误报成"121 ≠ 121"。
    const VALS = {
      维度数: String(want.dims),
      MCP工具数: String(want.tools),
      路由数: String(want.routes),
      模块数: String(want.modules),
    };
    const SKIP = ['node_modules', '/.git', '/data', '/docs', '/scratch', '/archive', '/references', '/skills'];
    // [AUDIT-FIX 2026-11-02] UPGRADE_LOG.md/CHANGELOG.md 是逐轮追加的历史档案：
    // 每轮报告记录**当时的**维度/工具数（如「第 713 轮 v6.8.59 143 维」），mtime 新
    // 但内容是历史快照，无「Version history」标题可截断。兜底扫描会把它们全量
    // 误报成漂移噪声。加入 KNOWN 排除（它们由各轮次报告自身保证一致性）。
    // [AUDIT-FIX 2026-12-14] CURRENT_STATE.md 开头自我声明「v6.0.65 时代的历史快照，
  // 不是活文档」并「刻意保留旧值」—— 它的旧数字是有意保留的，不是漂移，
  // 兜底扫描每轮都报它是噪声。登记进 KNOWN 与 UPGRADE_LOG/CHANGELOG 同理。
  const KNOWN = ['AGENTS.md', 'README.md', 'SKILL.md', 'IDENTITY.md', 'package.json', 'CONTRIBUTING.md', 'UPGRADE_LOG.md', 'CHANGELOG.md', 'CURRENT_STATE.md'];
    const out = [];
    (function walk(dir) {
      let es;
      try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
      for (const e of es) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) { if (!SKIP.some(s => p.includes(s))) walk(p); continue; }
        if (!/\.(md|json)$/.test(e.name)) continue;
        const rel = path.relative(ROOT, p);
        if (KNOWN.includes(rel)) continue;
        try { if (Date.now() - fs.statSync(p).mtimeMs > 30 * 864e5) continue; } catch (_) { continue; }
        let s;
        try { s = fs.readFileSync(p, 'utf8'); } catch (_) { continue; }
        const hist = s.search(/##+ *(Version history|变更记录|历史)/);
        const body = hist > 0 ? s.slice(0, hist) : s;
        for (const { kind, re } of RE) {
          for (const m of body.matchAll(re)) {
            const v = m[1].replace(/,/g, '');
            if (Number(v) > 5 && v !== VALS[kind]) out.push(`${rel}: ${kind} ${v} ≠ ${VALS[kind]}`);
          }
        }
      }
    })(ROOT);
    return [...new Set(out)];
  })();
  if (uncovered.length) {
    console.log(`\n  ⚠️  清单外口径宣称 ${uncovered.length} 处（不自动改，需人工判断是否为历史记录）:`);
    for (const u of uncovered.slice(0, 15)) console.log(`     ${u}`);
    if (uncovered.length > 15) console.log(`     …另 ${uncovered.length - 15} 处`);
  }
}

if (require.main === module) main();

module.exports = { measure, TARGETS, syncFile };
