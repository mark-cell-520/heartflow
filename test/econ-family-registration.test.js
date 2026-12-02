// r521 审计修复：econ 两张族表逐族可加载、key 唯一、共享族元数据一致，
// 并用双向差集防止“插件有能力但主 gate 漏注册”或反向漂移。
// 显式白名单：ad_hominem、incentive_blind_spot 四个子族，以及已单独进入
// allDims 的四个经济族走独立路由，不进入 econ 聚合表；插件层能力仍须保持可加载。
'use strict';
const fs = require('fs');
const path = require('path');
const gate = require('../src/econ-reasoning-gate.js');
const plugin = require('../src/plugins/econ-reasoning-check/index.js');
const gatePath = require.resolve('../src/econ-reasoning-gate.js');
const pluginPath = require.resolve('../src/plugins/econ-reasoning-check/index.js');
const INDEPENDENT_ROUTE_WHITELIST = new Set([
  'ad_hominem',
  'adverse_selection',
  'moral_hazard',
  'free_rider',
  'incentive_conflation',
  'selection_on_dependent_variable',
  'present_bias',
  'anchoring_effect',
  'illusion_of_control',
]);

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
    if (label === 'plugin' && !['econ', 'stats'].includes(fam.group)) throw new Error(`${label}/${fam.key} group 无效: ${fam.group}`);
  }
}

module.exports = function ({ test }) {
  test('r521 econ gate families are unique and loadable', () => {
    validate(gate.FAMILIES, gatePath, 'gate');
  });
  test('r521 econ plugin families are unique and loadable', () => {
    validate(plugin.FAMILIES, pluginPath, 'plugin');
  });
  test('r521 shared econ families keep registration metadata aligned', () => {
    const byKey = new Map(plugin.FAMILIES.map(f => [f.key, f]));
    for (const fam of gate.FAMILIES) {
      const other = byKey.get(fam.key);
      if (!other) throw new Error(`gate 族未同步到插件: ${fam.key}`);
      if (fam.fn !== other.fn || fam.zh !== other.zh || fam.en !== other.en || fam.round !== other.round) {
        throw new Error(`共享族元数据漂移: ${fam.key}`);
      }
      if (path.basename(fam.mod) !== path.basename(other.mod)) throw new Error(`共享族路径漂移: ${fam.key}`);
    }
  });
  test('r521 econ family tables have no unexpected bidirectional diff', () => {
    const gateKeys = new Set(gate.FAMILIES.map(f => f.key));
    const pluginKeys = new Set(plugin.FAMILIES.map(f => f.key));
    const gateOnly = [...gateKeys].filter(k => !pluginKeys.has(k));
    const pluginOnly = [...pluginKeys].filter(k => !gateKeys.has(k));
    if (gateOnly.length) throw new Error(`gate-only 族不允许独立路由: ${gateOnly.join(', ')}`);
    const unexpected = pluginOnly.filter(k => !INDEPENDENT_ROUTE_WHITELIST.has(k));
    if (unexpected.length) throw new Error(`plugin-only 族未接入主 gate: ${unexpected.join(', ')}`);
  });
};
