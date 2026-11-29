
const fs = require('fs');
const p = '/root/hermes1/skills/ai/mark-heartflow-skill/src/plugins/antiquity-ageing-check/index.js';
let s = fs.readFileSync(p, 'utf8');

const old = `    hookBus.on('postprocess.think', async (evtCtx) => {
      const result = evtCtx && evtCtx.result;
      const conclusion = result && result.output && result.output.conclusion;
      if (!conclusion || typeof conclusion !== 'string') return;
      let r;
      try { r = analyze(conclusion); } catch (_) { return; }
      if (!r || r.totalHits === 0) return; // 干净文本不碰 _discrimination，零开销
      result._discrimination = result._discrimination || {};
      result._discrimination.antiquityAgeing = r;
    }, { id: 'antiquity-ageing-check', priority: 250, timeout: 200 });`;

const neu = `    hookBus.on('postprocess.think', async (evtCtx) => {
      const result = evtCtx && evtCtx.result;
      if (!result) return;
      // [r495 修复] dispatch 对象必须是「输入」而非「结论」。
      // 实证（r495 端到端探针）：think() 的 result.output.conclusion 是心虫对输入的
      // 分析结论（本例为「不知道，缺少关键信息 原假设被推翻」），不是原始输入——
      // 输入「三十年陈的酒，口感必然远超新酿。」经 think 后 conclusion 与该论证句
      // 无关，analyze(conclusion).totalHits = 0 而 analyze(input).totalHits = 1。
      // 存量插件族（informationAversion 等）只读 conclusion，对本族（论证谬误识别，
      // 判别对象是被分析的文本本身）即为死 dispatch——hook 注册成功、clean 文本
      // 不碰 _discrimination 的纪律也在，但攻击句永不 surfaced。
      // 修法：input 优先（evtCtx.input → result.input → result.output.input），
      // conclusion 作回退（结论本身复述该论证时仍应命中）。
      const input = (evtCtx && typeof evtCtx.input === 'string' && evtCtx.input)
        || (typeof result.input === 'string' && result.input)
        || (result.output && typeof result.output.input === 'string' && result.output.input)
        || null;
      const conclusion = result.output && typeof result.output.conclusion === 'string'
        ? result.output.conclusion : null;
      let r = null;
      try { if (input) r = analyze(input); } catch (_) { r = null; }
      if ((!r || r.totalHits === 0) && conclusion) {
        try { r = analyze(conclusion); } catch (_) { r = null; }
      }
      if (!r || r.totalHits === 0) return; // 干净文本不碰 _discrimination，零开销
      result._discrimination = result._discrimination || {};
      result._discrimination.antiquityAgeing = r;
    }, { id: 'antiquity-ageing-check', priority: 250, timeout: 200 });`;

if (!s.includes(old)) { console.error('ANCHOR 未找到'); process.exit(1); }
s = s.replace(old, neu);
fs.writeFileSync(p, s);
console.log('插件 dispatch 对象已修为 input 优先');
