// [r521] MCP tools/call 错误语义回归：handler 返回错误、handler 抛错、
// 业务对象中的合法 error 字段、content 兼容与熔断统计。
process.env.HF_KEEP_STDOUT_LOGS = process.env.HF_KEEP_STDOUT_LOGS || '1';

const assert = require('assert');
const breaker = require('../src/circuit-breaker.js');
const outbound = require('../src/gate-outbound.js');
const { handleRequest } = require('../src/mcp-server.js');

let pass = 0;
let fail = 0;
async function t(name, fn) {
  try {
    await fn();
    pass++;
    console.log('  PASS ' + name);
  } catch (e) {
    fail++;
    console.log('  FAIL ' + name + ' -> ' + e.message);
  }
}

async function callTool(name, args, role = 'admin') {
  const result = await handleRequest({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name, arguments: args },
  }, null, {}, role);
  assert.ok(result && Array.isArray(result.content), '缺少 MCP content 数组');
  assert.strictEqual(result.content.length, 1, 'content 块数量发生变化');
  assert.strictEqual(result.content[0].type, 'text', 'content 类型不兼容');
  return { result, payload: JSON.parse(result.content[0].text) };
}

async function run() {
  const originalRecordOutcome = breaker.recordOutcome;
  const originalCheckOutbound = outbound.checkOutbound;
  const outcomes = [];
  breaker.recordOutcome = (success) => outcomes.push(success);

  try {
    console.log('\n[r521 MCP tools/call 错误语义]');

    await t('读工具 handler 返回 { error } → isError:true，熔断记失败', async () => {
      const { result, payload } = await callTool('heartflow_error_query', { problem: 'r521' });
      assert.strictEqual(result.isError, true);
      assert.strictEqual(payload.error, 'error memory not ready');
      assert.strictEqual(outcomes[outcomes.length - 1], false);
    });

    await t('handler 抛 exception → 转 tool error，熔断记失败', async () => {
      const { result, payload } = await callTool('heartflow_think', { input: '' });
      assert.strictEqual(result.isError, true);
      assert.strictEqual(payload.error, 'input 是必填参数');
      assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'stack'), '不应泄露 stack');
      assert.strictEqual(outcomes[outcomes.length - 1], false);
    });

    await t('错误消息脱敏路径与凭据，且不泄露 stack', async () => {
      outbound.checkOutbound = () => ({
        error: 'failed /root/.ssh/id_rsa Bearer abc.def.ghi token=supersecret GITHUB_TOKEN=ghp_abcdefghijklmnop https://user:passw0rd@example.com/x',
      });
      const { result, payload } = await callTool('heartflow_check_outbound', { text: 'r521' });
      assert.strictEqual(result.isError, true);
      assert.ok(!payload.error.includes('/root/.ssh/id_rsa'), '绝对路径未脱敏');
      assert.ok(!payload.error.includes('abc.def.ghi'), 'Bearer token 未脱敏');
      assert.ok(!payload.error.includes('supersecret'), '普通 token 未脱敏');
      assert.ok(!payload.error.includes('ghp_abcdefghijklmnop'), '环境变量 token 未脱敏');
      assert.ok(!payload.error.includes('passw0rd'), 'URL userinfo 未脱敏');
      assert.match(payload.error, /\[redacted\]/);
      assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'stack'), '不应泄露 stack');
      assert.strictEqual(outcomes[outcomes.length - 1], false);
    });

    await t('参数校验错误为 isError:true，但不污染服务熔断统计', async () => {
      const before = outcomes.length;
      const { result, payload } = await callTool('heartflow_gate', { text: {} });
      assert.strictEqual(result.isError, true);
      assert.match(payload.error, /参数 text 类型错误/);
      assert.strictEqual(outcomes.length, before);
    });

    await t('guest 权限错误为 isError:true，但不污染服务熔断统计', async () => {
      const before = outcomes.length;
      const { result, payload } = await callTool('heartflow_memory_search', { query: 'r521' }, 'guest');
      assert.strictEqual(result.isError, true);
      assert.match(payload.error, /权限不足/);
      assert.strictEqual(outcomes.length, before);
    });

    await t('业务对象内嵌 error 字段不误判，熔断记成功', async () => {
      const { result, payload } = await callTool('heartflow_formula_bridge', { domain: 'not-a-domain' });
      assert.strictEqual(result.isError, false);
      assert.strictEqual(payload.result.error, 'unknown domain: not-a-domain');
      assert.strictEqual(outcomes[outcomes.length - 1], true);
    });

    await t('业务对象顶层 error:null 保留为成功', async () => {
      outbound.checkOutbound = () => ({ valid: true, error: null, message: 'ok' });
      const { result, payload } = await callTool('heartflow_check_outbound', { text: 'r521' });
      assert.strictEqual(result.isError, false);
      assert.strictEqual(payload.error, null);
      assert.strictEqual(outcomes[outcomes.length - 1], true);
    });

    await t('业务对象顶层数值 error 计数保留为成功', async () => {
      outbound.checkOutbound = () => ({ error: 0, warning: 2, total: 2 });
      const { result, payload } = await callTool('heartflow_check_outbound', { text: 'r521' });
      assert.strictEqual(result.isError, false);
      assert.strictEqual(payload.error, 0);
      assert.strictEqual(outcomes[outcomes.length - 1], true);
    });

    await t('业务对象顶层空 error 容器保留为成功', async () => {
      outbound.checkOutbound = () => ({ valid: true, error: {}, details: [] });
      const { result, payload } = await callTool('heartflow_check_outbound', { text: 'r521' });
      assert.strictEqual(result.isError, false);
      assert.deepStrictEqual(payload.error, {});
      assert.strictEqual(outcomes[outcomes.length - 1], true);
    });

    await t('熔断统计顺序与规范化后的真实成败一致', async () => {
      assert.deepStrictEqual(outcomes, [false, false, false, true, true, true, true]);
    });
  } finally {
    breaker.recordOutcome = originalRecordOutcome;
    outbound.checkOutbound = originalCheckOutbound;
  }

  console.log(`\n结果: ${pass} 通过, ${fail} 失败, 共 ${pass + fail} 个`);
  process.exitCode = fail > 0 ? 1 : 0;
}

run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
