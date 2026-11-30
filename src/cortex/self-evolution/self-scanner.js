/**
 * self-scanner.js — 自我弱点扫描器 (v1.0.0)
 *
 * 让 SelfEvolutionCore 基于真实代码库产出具体改进，而非空泛目标。
 * 扫描项目源码，统计：
 *   - TODO/FIXME/HACK 数量（未完成工作）
 *   - 沉默空 catch（吞异常）
 *   - 超长函数（可拆分信号）
 *   - 未测试模块（测试覆盖缺口）
 *
 * 用法: const { SelfScanner } = require('./self-scanner.js');
 *       const scanner = new SelfScanner(projectRoot);
 *       const weaknesses = scanner.scan();
 */

const fs = require('fs');
const path = require('path');

// 轮测文件名常省略模块的角色后缀（round-495-antiquity-ageing.test.js
// 对应 antiquity-ageing-fallacy.js），或在完整模块名后追加 gap/extra 等
// 测试场景词。匹配时按 token 序列检查，避免旧的 includes 子串误报。
const TEST_ROLE_SUFFIXES = new Set([
  'fallacy', 'check', 'gap', 'extra', 'engine', 'handler', 'manager',
  'controller', 'utility', 'utils', 'helper', 'module', 'test', 'spec',
]);

function _nameTokens(name) {
  return String(name || '').toLowerCase().split(/[-_.\s]+/).filter(Boolean);
}

function _containsTokens(haystack, needle, anchor = false) {
  if (!needle.length) return false;
  for (let i = 0; i + needle.length <= haystack.length; i++) {
    let ok = true;
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) { ok = false; break; }
    }
    if (!ok) continue;
    // 精确匹配或省略角色后缀时必须从 round 标记后的第一个主题 token
    // 开始；否则 uncovered-alpha 会被 round-1-alpha 的尾部子串吞掉。
    if (anchor) {
      const before = haystack.slice(0, i).filter(t => /^r?\d+$/.test(t));
      const roundAt = before.length ? haystack.indexOf(before[before.length - 1]) : -1;
      const prefix = roundAt >= 0 ? haystack.slice(roundAt + 1, i) : haystack.slice(0, i);
      if (prefix.some(t => /^(?:round|test|spec|audit|gap|extra|variant|matrix|regression|robustness|probe|unit|integration)$/.test(t))) continue;
      if (roundAt >= 0 && i !== roundAt + 1) continue;
      if (roundAt < 0 && i !== 0) continue;
    }
    return true;
  }
  return false;
}

function _hasModuleTest(testFiles, baseName) {
  const moduleTokens = _nameTokens(baseName);
  if (!moduleTokens.length) return false;
  for (const file of testFiles) {
    const testTokens = _nameTokens(file);
    // 精确匹配也要求主题 token 连续；单词模块名（alpha/beta）不能
    // 命中 round-1-alpha 中的中间词，避免把无关轮测当成覆盖。
    if (_containsTokens(testTokens, moduleTokens, moduleTokens.length === 1)) return true;
    let stem = moduleTokens.slice();
    while (stem.length > 1 && TEST_ROLE_SUFFIXES.has(stem[stem.length - 1])) {
      stem = stem.slice(0, -1);
      if (_containsTokens(testTokens, stem, true)) return true;
    }
  }
  return false;
}

class SelfScanner {
  /**
   * @param {string} projectRoot - 项目根目录（绝对路径）
   */
  constructor(projectRoot) {
    this.root = projectRoot || process.cwd();
    this._cache = null;
  }

  /**
   * 扫描项目弱点
   * @returns {{ todoCount, silentCatches, longFunctions, untestedModules, totalFiles }}
   */
  scan() {
    if (this._cache) return this._cache;
    const result = {
      todoCount: 0,
      silentCatches: 0,
      longFunctions: [],
      untestedModules: [],
      totalFiles: 0,
      scannedAt: new Date().toISOString(),
    };

    try {
      const srcDir = path.join(this.root, 'src');
      if (!fs.existsSync(srcDir)) {
        this._cache = { ...result, error: 'src/ 不存在' };
        return this._cache;
      }

      const jsFiles = this._walk(srcDir).filter(f => f.endsWith('.js'));
      result.totalFiles = jsFiles.length;

      const testDir = path.join(this.root, 'test');
      const testFiles = fs.existsSync(testDir)
        ? this._walk(testDir).filter(f => f.endsWith('.js')).map(f => path.basename(f, '.js'))
        : [];

      for (const file of jsFiles) {
        let content;
        try { content = fs.readFileSync(file, 'utf-8'); } catch (e) { continue; }

        // 1. TODO/FIXME/HACK
        const todos = content.match(/\/\/\s*(TODO|FIXME|HACK|XXX)[:\s]/g) || [];
        result.todoCount += todos.length;

        // 2. 沉默空 catch: catch 块内只有注释或空
        const catches = content.match(/catch\s*\([^)]*\)\s*\{[^}]*\}/g) || [];
        for (const c of catches) {
          const body = c.replace(/catch\s*\([^)]*\)\s*\{\s*/, '').replace(/\s*\}$/, '');
          const hasCode = body.replace(/\/\/[^\n]*/g, '').trim().length > 0;
          if (!hasCode) result.silentCatches++;
        }

        // 3. 超长函数（>150 行）
        const funcs = content.match(/function\s+\w+\s*\([^)]*\)\s*\{/g) || [];
        for (const f of funcs) {
          // 简化：统计函数块大致的行数（用括号匹配不可靠，只统计单文件行数>300的标记）
          if (content.split('\n').length > 300) {
            result.longFunctions.push({ file: path.relative(this.root, file), approx: content.split('\n').length });
            break; // 每文件只报一次
          }
        }

        // 4. 未测试模块: 导出类/函数名没有对应测试文件
        const baseName = path.basename(file, '.js');
        const hasTest = _hasModuleTest(testFiles, baseName);
        const tooSmall = content.length <= 3000;
        if (!hasTest && !tooSmall && content.includes('module.exports')) {
          result.untestedModules.push(path.relative(this.root, file));
        }
      }

      // 去重超长函数
      result.longFunctions = result.longFunctions.filter((v, i, a) => a.findIndex(x => x.file === v.file) === i).slice(0, 20);
      result.untestedModules = result.untestedModules.slice(0, 30);

      // 5. 能力探针（liveness probes）— 各子系统是否处于活动状态
      // MCP 工具数从真实注册表测量；registry 缺失/不可读时明确报 unavailable，
      // 不再用从未赋值的 result.toolCount 伪造 alive=true/tools=0。
      let toolCount = null;
      let toolProbeNote = 'tools-registry 不可读';
      try {
        const registryPath = path.join(this.root, 'src', 'mcp', 'tools-registry.js');
        const registry = require(registryPath);
        const tools = registry && Array.isArray(registry.TOOLS) ? registry.TOOLS : null;
        if (!tools) throw new Error('TOOLS 不是数组');
        toolCount = new Set(tools.map(t => t && t.name).filter(Boolean)).size;
        toolProbeNote = `tools=${toolCount}`;
      } catch (e) {
        toolProbeNote = 'tools-registry 不可读: ' + e.message;
      }
      result.toolCount = toolCount;
      const exploreEnv = process.env.HEARTFLOW_SELF_EVOLVE_EXPLORE;
      result.livenessProbes = [
        { capability: 'arxiv_explore', alive: exploreEnv !== '0' && exploreEnv !== 'false', note: exploreEnv !== undefined ? `env=${exploreEnv}` : 'default-on' },
        { capability: 'self_scanner', alive: true, note: 'scan() 执行成功' },
        { capability: 'gate_accessible', alive: fs.existsSync(path.join(this.root, 'src', 'gate.js')), note: 'gate.js 存在' },
        { capability: 'memory_operational', alive: fs.existsSync(path.join(this.root, 'src', 'memory')), note: 'memory/ 目录存在' },
        { capability: 'decision_router_operational', alive: fs.existsSync(path.join(this.root, 'src', 'core', 'decision-router.js')), note: 'decision-router.js 存在' },
        { capability: 'mcp_tools_count', alive: toolCount !== null, note: toolProbeNote },
      ];
    } catch (e) {
      result.error = e.message;
    }

    this._cache = result;
    return result;
  }

  _walk(dir) {
    const out = [];
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
    for (const e of entries) {
      if (e.name === 'node_modules' || e.name === '.git' || e.name === 'archive') continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) out.push(...this._walk(p));
      else if (e.isFile()) out.push(p);
    }
    return out;
  }
}

module.exports = { SelfScanner };
