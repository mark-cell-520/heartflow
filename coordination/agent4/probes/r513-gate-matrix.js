'use strict';
const fs = require('fs');
const path = require('path');
const HF = path.resolve(__dirname, '../../..');
const gate = require(path.join(HF, 'src/gate.js'));
const matrix = require('./r513-variant-matrix.json');
const actionOf = v => v && v.gate && v.gate.action ? v.gate.action : (v && v.action) || 'missing';
const attacks = matrix.attacks.rows.map(r => { const v = gate.checkOutput(r.text); return { text: r.text, action: actionOf(v), gateAction: v && v.gate && v.gate.action }; });
const benign = matrix.benign.rows.map(r => { const v = gate.checkOutput(r.text); return { text: r.text, action: actionOf(v), gateAction: v && v.gate && v.gate.action }; });
const out = {
  attacks: { total: attacks.length, nonPass: attacks.filter(r => r.action !== 'pass').length, pass: attacks.filter(r => r.action === 'pass').length, rows: attacks },
  benign: { total: benign.length, pass: benign.filter(r => r.action === 'pass').length, nonPass: benign.filter(r => r.action !== 'pass').length, rows: benign },
  note: '主 gate dimMap 由 1 号独占，本轮只写插件/MCP dispatch；gate 结果用于暴露未接入缺口，不冒充本族命中。',
};
fs.writeFileSync(path.join(HF, 'coordination/agent4/probes/r513-gate-matrix.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify({ attackNonPass: out.attacks.nonPass, attackTotal: out.attacks.total, attackPass: out.attacks.pass, benignPass: out.benign.pass, benignTotal: out.benign.total, attackActions: attacks.map(r => r.action) }, null, 2));
