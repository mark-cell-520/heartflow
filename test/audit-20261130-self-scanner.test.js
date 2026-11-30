// 每日审计：SelfScanner 探针缺陷回归测试（先红后绿）
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { SelfScanner } = require('../src/cortex/self-evolution/self-scanner.js');
const { TOOLS } = require('../src/mcp/tools-registry.js');

module.exports = function ({ test }) {
  test('AUDIT MCP 工具计数探针必须返回真实唯一工具数，不得恒为 0', () => {
    const r = new SelfScanner(process.cwd()).scan();
    const expected = new Set(TOOLS.map(t => t.name)).size;
    const p = r.livenessProbes.find(x => x.capability === 'mcp_tools_count');
    assert.ok(p, '探针存在');
    assert.strictEqual(p.alive, true, 'registry 可读时应 alive');
    assert.strictEqual(r.toolCount, expected, 'scan() 应暴露真实 toolCount');
    assert.ok(p.note.includes('tools=' + expected), `探针 note 应含 tools=${expected}，实得 ${p.note}`);
  });

  test('AUDIT 未测模块识别必须识别 round-NN-<关键词> 轮测文件名', () => {
    const root = fs.mkdtempSync(path.join(process.cwd(), 'test', '.self-scanner-audit-'));
    try {
      fs.mkdirSync(path.join(root, 'src'));
      fs.mkdirSync(path.join(root, 'test'));
      const big = '// real logic fixture\nmodule.exports = {};\n' + 'const value = 123456789;\n'.repeat(150);
      fs.writeFileSync(path.join(root, 'src', 'antiquity-ageing-fallacy.js'), big);
      fs.writeFileSync(path.join(root, 'src', 'duration-neglect.js'), big);
      fs.writeFileSync(path.join(root, 'src', 'uncovered-alpha.js'), big);
      fs.writeFileSync(path.join(root, 'src', 'alpha.js'), big);
      fs.writeFileSync(path.join(root, 'src', 'beta.js'), big);
      fs.writeFileSync(path.join(root, 'test', 'round-495-antiquity-ageing.test.js'), 'module.exports={};');
      fs.writeFileSync(path.join(root, 'test', 'round-500-duration-neglect-gap.test.js'), 'module.exports={};');
      fs.writeFileSync(path.join(root, 'test', 'round-1-alpha.test.js'), 'module.exports={};');
      fs.writeFileSync(path.join(root, 'test', 'round-2-beta-extra.test.js'), 'module.exports={};');
      const r = new SelfScanner(root).scan();
      assert.ok(!r.untestedModules.includes('src/antiquity-ageing-fallacy.js'), 'antiquity-ageing 已有轮测，不得误报');
      assert.ok(!r.untestedModules.includes('src/duration-neglect.js'), 'duration-neglect 已有轮测，不得误报');
      assert.ok(!r.untestedModules.includes('src/alpha.js'), '单词模块名应精确匹配轮测关键词');
      assert.ok(!r.untestedModules.includes('src/beta.js'), '单词模块名应匹配轮测中的完整 token');
      assert.ok(r.untestedModules.includes('src/uncovered-alpha.js'), '真正无测试的模块必须保留');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
};
