#!/usr/bin/env node
/**
 * scripts/backup-runtime-data.js
 * [P1-08 审计修复] 心虫运行时数据备份（跨平台：Windows / Linux / macOS）
 *
 * 为什么不用 shell 版：
 *   package.json 原来的 "backup" 指向 `bash /root/ops-runbook/scripts/heartflow-backup.sh`
 *   —— 那是**另一个仓库**的脚本，硬编码 Linux 绝对路径，在 Windows 与任何
 *   未克隆 ops-runbook 的机器上必然 ENOENT。仓内已有同类修复先例：
 *   scripts/fix-windows-root-hardcode.js（r718，把 /root 硬编码换成 __dirname 推导）。
 *
 * 备份什么（白名单，只列「不入 git 的关键运行时数据」）：
 *   data/memory-bank.json      加密记忆金库（需配 .aes-key 才能解密）
 *   data/meaningful-memory.json 长期意义记忆
 *   data/memories/              核心/用户/自我记忆（金库）
 *   memory/.aes-key             上述金库的解密密钥 —— 丢了金库就永久失效
 *   memory/.qtable-hmac-key     Q-table 的 HMAC 密钥
 *   memory/q-table.json         强化学习 Q 表
 *   memory/wal/                 写前日志
 *
 * 明确不备份：node_modules/、src/、test/ 等入 git 的内容（GitHub 上有副本）。
 *
 * 跨平台正确性：所有路径都由 __dirname 推导，不出现 /root 之类的绝对路径；
 *   打包用 Node 内置 zlib + 自写 tar 格式（无第三方依赖），Windows 上同样可用。
 *
 * 用法：
 *   node scripts/backup-runtime-data.js                    # 备份到 <repo>/backups/
 *   HF_BACKUP_ROOT=/tmp/bk node scripts/backup-runtime-data.js   # 备份到别处
 *   HF_BACKUP_KEEP=3 node scripts/backup-runtime-data.js         # 保留最近 3 份
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const REPO = path.resolve(__dirname, '..');
const BACKUP_ROOT = process.env.HF_BACKUP_ROOT
  ? path.resolve(process.env.HF_BACKUP_ROOT)
  : path.join(REPO, 'backups');
const KEEP = parseInt(process.env.HF_BACKUP_KEEP || '7', 10);

// 与 ops-runbook 版保持同一份白名单。
const ITEMS = [
  'data/memory-bank.json',
  'data/meaningful-memory.json',
  'data/memories',
  'memory/.aes-key',
  'memory/.qtable-hmac-key',
  'memory/q-table.json',
  'memory/wal',
];

function log(msg) { console.log(`[heartflow-backup] ${msg}`); }

function fail(msg) { console.error(`[heartflow-backup] 错误：${msg}`); process.exit(1); }

// ── 前置校验 ────────────────────────────────────────────────────────────
if (!fs.existsSync(REPO)) fail(`仓库目录不存在：${REPO}`);
if (!fs.existsSync(BACKUP_ROOT)) {
  try { fs.mkdirSync(BACKUP_ROOT, { recursive: true, mode: 0o700 }); }
  catch (e) { fail(`备份根目录创建失败（${e.message}）：${BACKUP_ROOT}`); }
}
try { fs.accessSync(BACKUP_ROOT, fs.constants.W_OK); }
catch { fail(`备份根目录不可写：${BACKUP_ROOT}`); }

// ── 收集文件清单（只收存在的项）──────────────────────────────────────────
const files = [];
let totalBytes = 0;
for (const item of ITEMS) {
  const abs = path.join(REPO, item);
  if (!fs.existsSync(abs)) continue;
  const st = fs.statSync(abs);
  if (st.isDirectory()) {
    const walk = (dir, rel) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        const r = rel ? `${rel}/${e.name}` : e.name;
        if (e.isDirectory()) walk(p, r);
        else if (e.isFile()) {
          const s = fs.statSync(p);
          files.push({ path: `${item}/${r}`, abs: p, size: s.size });
          totalBytes += s.size;
        }
      }
    };
    walk(abs, '');
  } else if (st.isFile()) {
    files.push({ path: item, abs, size: st.size });
    totalBytes += st.size;
  }
}

if (!files.length) {
  log('没有可备份的运行时数据（本仓可能不是运行实例）。已创建空清单，未打包。');
  process.exit(0);
}

// ── 打包：自写 tar + gzip（无第三方依赖，Windows 同样可用）──────────────
function tarHeader(name, size, mode, mtime) {
  const buf = Buffer.alloc(512);
  buf.write(name.slice(0, 100), 0, 100, 'utf8');
  buf.write('0000644\0', 100, 8, 'utf8');  // mode
  buf.write('0000000\0', 108, 8, 'utf8'); // uid
  buf.write('0000000\0', 116, 8, 'utf8'); // gid
  buf.write(size.toString(8).padStart(11, '0') + '\0', 124, 12, 'utf8');
  buf.write(Math.floor(mtime / 1000).toString(8).padStart(11, '0') + '\0', 136, 12, 'utf8');
  buf.write('        ', 148, 8, 'utf8');   // checksum 占位
  buf.write('0', 156, 1, 'utf8');        // typeflag: regular file
  buf.write('ustar\0', 257, 6, 'utf8');
  // checksum = 各项之和（校验位本身按空格计）
  let sum = 0;
  for (let i = 0; i < 512; i++) sum += buf[i];
  buf.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'utf8');
  return buf;
}

const chunks = [];
let offset = 0;
for (const f of files) {
  const data = fs.readFileSync(f.abs);
  chunks.push(tarHeader(f.path, data.length, 0o600, Date.now()));
  chunks.push(data);
  const pad = (512 - (data.length % 512)) % 512;
  if (pad) chunks.push(Buffer.alloc(pad));
  offset += 512 + data.length + pad;
}
// 结尾：两个 512 零块
chunks.push(Buffer.alloc(1024));
const tarBuf = Buffer.concat(chunks);
const gz = zlib.gzipSync(tarBuf, { level: 9 });

// ── 输出目录（同秒重跑自动加后缀，幂等）────────────────────────────────
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 8) + '-' +
              new Date().toISOString().slice(11, 19).replace(/:/g, '');
let dest = path.join(BACKUP_ROOT, `heartflow-${stamp}`);
let n = 1;
while (fs.existsSync(dest)) { n++; dest = path.join(BACKUP_ROOT, `heartflow-${stamp}-${n}`); }
fs.mkdirSync(dest, { recursive: true, mode: 0o700 });

const tarball = path.join(dest, `heartflow-runtime-${stamp}.tar.gz`);
fs.writeFileSync(tarball, gz, { mode: 0o600 });

// ── MANIFEST + RESTORE ─────────────────────────────────────────────────
const sha = crypto.createHash('sha256').update(gz).digest('hex');
const manifest = [
  `# HeartFlow 运行时数据备份`,
  ``,
  `生成时间 : ${new Date().toISOString()}`,
  `来源仓库 : ${REPO}`,
  `文件数   : ${files.length}`,
  `原始体积 : ${(totalBytes / 1048576).toFixed(2)} MB`,
  `打包体积 : ${(gz.length / 1048576).toFixed(2)} MB`,
  `sha256   : ${sha}`,
  ``,
  `## 清单`,
  ...files.map(f => `  ${f.size.toString().padStart(9)} B  ${f.path}`),
  ``,
  `## 还原`,
  `  1. 停引擎：supervisorctl stop heartflow-mcp（或对应进程）`,
  `  2. 解包到仓库根：tar -xzf heartflow-runtime-*.tar.gz -C <REPO>`,
  `  3. 确认权限：chmod 600 memory/.aes-key memory/.qtable-hmac-key`,
  `  4. 起引擎：supervisorctl start heartflow-mcp`,
  ``,
].join('\n');
fs.writeFileSync(path.join(dest, 'MANIFEST.txt'), manifest, { mode: 0o600 });

log(`已备份 ${files.length} 个文件（${(totalBytes / 1048576).toFixed(2)} MB → ${(gz.length / 1048576).toFixed(2)} MB）`);
log(`输出：${dest}`);
log(`sha256：${sha}`);

// ── 保留策略：只保留最近 KEEP 份 ───────────────────────────────────────
const dirs = fs.readdirSync(BACKUP_ROOT)
  .filter(d => /^heartflow-\d{8}-\d{6}(-\d+)?$/.test(d))
  .map(d => ({ d, t: fs.statSync(path.join(BACKUP_ROOT, d)).mtimeMs }))
  .sort((a, b) => b.t - a.t);
if (dirs.length > KEEP) {
  for (const old of dirs.slice(KEEP)) {
    try { fs.rmSync(path.join(BACKUP_ROOT, old.d), { recursive: true, force: true }); log(`已清理旧备份：${old.d}`); }
    catch (e) { log(`清理旧备份失败（${e.message}）：${old.d}`); }
  }
}
log('完成。');
