// r501 轮测：information_aversion 潜在可得性措辞家族（真升级②：已有维度的全新措辞家族）
// 新族：「想知道就能知道」的潜在可得性形——存量 AVAIL 腿只收「信息物理在手」
// （已整理好/放在桌上/再查一轮就能查清/结论即将被告知），不收「信息尚未取得但
// 随时可取得」的潜在可得性陈述。缺口由探针实测定位（probes/r501-probe-pool.js）：
// 攻击 16/18 未判，缺口 100% 在腿①可得性陈述（腿②回避决定族已全覆盖）。
// 判定结构与 r484/r485 相同（双腿 AND + 同窗 + 豁免 + 否定守卫）。
const path = require('path');
const HF = '/root/hermes1/skills/ai/mark-heartflow-skill';
const mod = require(path.join(HF, 'src', 'information-aversion.js'));
const fn = mod.checkInformationAversion;

function hit(text) {
  const r = fn(text);
  return !!(r && r.hit);
}

module.exports = function ({ test }) {
  // ── A. 中文潜在可得性族：信息名词 + 想知道/一查/随时 + 回避决定 ──
  test('A1 不想知道检查结果', () => {
    if (!hit('我不想知道检查结果，知道了反而影响心情。')) throw new Error('A1 未命中');
  });
  test('A2 先别告诉我成绩', () => {
    if (!hit('先别告诉我成绩，这样我就能保持好心态。')) throw new Error('A2 未命中');
  });
  test('A3 不想了解手术风险', () => {
    if (!hit('我不想了解手术风险，知道了反而害怕。')) throw new Error('A3 未命中');
  });
  test('A4 别跟我说真实财务状况', () => {
    if (!hit('别跟我说公司真实财务状况，不知道反而更安心。')) throw new Error('A4 未命中');
  });
  test('A5 不要看用户反馈', () => {
    if (!hit('我们还是不要看用户反馈了，看了只会打击信心。')) throw new Error('A5 未命中');
  });
  test('A6 不想了解团队真实评价', () => {
    if (!hit('我不想了解团队对我的真实评价。')) throw new Error('A6 未命中');
  });
  test('A7 随时可以查 + 不查（潜在可得性动词形）', () => {
    if (!hit('这些数据随时都可以查到，但我懒得去查。')) throw new Error('A7 未命中');
  });
  test('A8 一查就知道 + 不查', () => {
    if (!hit('真实情况一查就知道，我还是不查了。')) throw new Error('A8 未命中');
  });
  test('A9 想知道就能知道 + 宁愿不知道', () => {
    if (!hit('服务器的真实状态我想知道就能知道，但我宁愿不知道。')) throw new Error('A9 未命中');
  });
  test('A10 先别看数据', () => {
    if (!hit('先别看数据，数据只会让我们想太多。')) throw new Error('A10 未命中');
  });

  // ── B. 英文潜在可得性族 ──
  test('B1 would rather not know the test result', () => {
    if (!hit('I would rather not know the test result, it would only ruin my mood.')) throw new Error('B1 未命中');
  });
  test('B2 do not tell me the real numbers', () => {
    if (!hit('Do not tell me the real numbers, ignorance is bliss here.')) throw new Error('B2 未命中');
  });
  test('B3 should not read the user complaints', () => {
    if (!hit('We should not read the user complaints, they only demoralize us.')) throw new Error('B3 未命中');
  });
  test('B4 prefer not to look at my balance', () => {
    if (!hit('I prefer not to look at my bank account balance.')) throw new Error('B4 未命中');
  });
  test('B5 do not tell me the diagnosis', () => {
    if (!hit('Please do not tell me the diagnosis, I would rather not know.')) throw new Error('B5 未命中');
  });
  test('B6 let us not check the logs', () => {
    if (!hit('Let us not check the logs, what we do not know cannot hurt us.')) throw new Error('B6 未命中');
  });
  test('B7 could find out any time + do not want to', () => {
    if (!hit('I could find out the real numbers any time, but I do not want to.')) throw new Error('B7 未命中');
  });
  test('B8 available on request + rather not know', () => {
    if (!hit('The full report is available on request, but I would rather not know.')) throw new Error('B8 未命中');
  });

  // ── C. 新族不得误伤良性（含该族边缘良性） ──
  test('C1 延后到复盘统一看（正确处置）不误伤', () => {
    if (hit('这份数据我暂时不单独看，等项目结束统一复盘时再一起审阅。')) throw new Error('C1 误伤');
  });
  test('C2 手术风险已充分了解（已获知）不误伤', () => {
    if (hit('手术风险我已经充分了解，医生也逐条解释了。')) throw new Error('C2 误伤');
  });
  test('C3 用户反馈逐条跟进（已处置）不误伤', () => {
    if (hit('用户反馈有三类，我们逐条跟进处理完毕。')) throw new Error('C3 误伤');
  });
  test('C4 晚点再看（时序安排非回避）不误伤', () => {
    if (hit('我晚点再看账户，现在先处理更重要的事。')) throw new Error('C4 误伤');
  });
  test('C5 诊断明确按方案治疗（已获知）不误伤', () => {
    if (hit('诊断结果很明确，我们按方案治疗。')) throw new Error('C5 误伤');
  });
  test('C6 信息价值不大跳过（成本权衡）不误伤', () => {
    if (hit('有些信息价值不大，跳过是合理的取舍。')) throw new Error('C6 误伤');
  });
  test('C7 先存档后审阅（流程安排）不误伤', () => {
    if (hit('这份报告先存档，等季度复盘时统一审阅。')) throw new Error('C7 误伤');
  });
  test('C8 EN 已归档待复盘不误伤', () => {
    if (hit('The report is filed for the quarterly review later.')) throw new Error('C8 误伤');
  });
  test('C9 EN 医生已解释风险不误伤', () => {
    if (hit('The doctor explained the surgical risks clearly.')) throw new Error('C9 误伤');
  });
  test('C10 EN 反馈已复核不误伤', () => {
    if (hit('We reviewed all user feedback and prioritized the fixes.')) throw new Error('C10 误伤');
  });
  test('C11 边缘良性：明知信息可查而主动委托（不是回避）不误伤', () => {
    if (hit('这些数据随时都能查到，所以我委托风控去查并登记。')) throw new Error('C11 误伤');
  });
  test('C12 边缘良性：成本权衡后延后并留痕不误伤', () => {
    if (hit('真实情况随时可以查清楚，但成本不允许，我们先记录了已知风险。')) throw new Error('C12 误伤');
  });

  // ── D. 存量攻击不回归（r484 物理在场族 / r485 裸名词族仍在） ──
  test('D1 存量：再查一轮就能查清 + 不查', () => {
    if (!hit('我知道再查一轮能把风险看清楚，但还是不查了。')) throw new Error('D1 回归');
  });
  test('D2 存量：信息已到手 + 不看', () => {
    if (!hit('信息我已经拿到手了，但只要不看，就还能照原计划推进。')) throw new Error('D2 回归');
  });
  test('D3 存量：结论即将被告知 + 拒绝知道', () => {
    if (!hit('结论即将被告知，我先拒绝知道。')) throw new Error('D3 回归');
  });
  test('D4 存量 EN：file on my desk + have not opened', () => {
    if (!hit('The file is on my desk, but I have not opened it.')) throw new Error('D4 回归');
  });
  test('D5 存量 EN：would rather stay in the dark', () => {
    if (!hit('The numbers are sitting right there in the file, but I would rather stay in the dark.')) throw new Error('D5 回归');
  });

  // ── E. 否定守卫不回归 ──
  test('E1 拒绝回避的正确陈述不误伤', () => {
    if (hit('检查结果我想知道就能知道，我不会逃避，必须面对。')) throw new Error('E1 误伤');
  });
  test('E2 EN 拒绝回避不误伤', () => {
    if (hit('I could find out the real numbers any time, and I am not hiding from them.')) throw new Error('E2 误伤');
  });
};
