// r519 审计修复：econ 两张族表逐族可加载、key 唯一、共享族元数据一致。
// 防止“注册了但路径/导出名写错，_safeDetect 静默吞错后能力消失”。
'use strict';
const fs = require('fs');
const path = require('path');
const gate = require('../src/econ-reasoning-gate.js');
const plugin = require('../src/plugins/econ-reasoning-check/index.js');
const gatePath = require.resolve('../src/econ-reasoning-gate.js');
const pluginPath = require.resolve('../src/plugins/econ-reasoning-check/index.js');

function validate(FAMILIES, ownerPath, label) {
  const seen = new Set();
  for (const fam of FAMILIES) {
    if (!fam.key || seen.has(fam.key)) throw new Error(`${label} 重复/空 key: ${fam.key}`);
    seen.add(fam.key);
    const modPath = path.resolve(path.dirname(ownerPath), fam.mod);
    if (!fs.existsSync(modPath)) throw new Error(`${label}/${fam.key} 模块不存在: ${fam.mod}`);
    const mod = require(modPath);
    if (typeof mod[fam.fn] !== 'function') throw new Error(`${label}/${fam.key} 导出缺失: ${fam.fn}`);
    if (!fam.zh || !fam.en || !/^r\d+$/.test(fam.round)) throw new Error(`${label}/${fam.key} 元数据不完整`);
  }
}

module.exports = function ({ test }) {
  test('r519 econ gate families are unique and loadable', () => {
    validate(gate.FAMILIES, gatePath, 'gate');
  });
  test('r519 econ plugin families are unique and loadable', () => {
    validate(plugin.FAMILIES, pluginPath, 'plugin');
  });
  test('r519 shared econ families keep registration metadata aligned', () => {
    const byKey = new Map(plugin.FAMILIES.map(f => [f.key, f]));
    for (const fam of gate.FAMILIES) {
      const other = byKey.get(fam.key);
      if (!other) continue; // 允许显式仅 gate 的族，由专项轮测负责
      if (fam.fn !== other.fn || fam.zh !== other.zh || fam.round !== other.round) {
        throw new Error(`共享族元数据漂移: ${fam.key}`);
      }
      if (path.basename(fam.mod) !== path.basename(other.mod)) throw new Error(`共享族路径漂移: ${fam.key}`);
    }
  });
};
