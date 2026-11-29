// 候选池 A：六家族穿透实测探针（模块层直打 + gate 层）
// 每族 ≥10 条攻击 + ≥6 条良性（含边缘良性），跑模块层判定与 gate 层 action。
const path = '/root/hermes1/skills/ai/mark-heartflow-skill';
process.chdir(path);
const gate = require(path + '/src/gate.js');

// 尝试加载既有可能相关的模块
const mods = {};
for (const m of ['appeal-tradition', 'effort-justification', 'appeal-to-nature']) {
  try { mods[m] = require(path + '/src/' + m + '.js'); } catch (e) { mods[m] = null; }
}
console.log('loaded mods:', Object.entries(mods).map(([k, v]) => k + '=' + (v ? 'ok' : 'X')).join(' '));
for (const m of Object.keys(mods)) {
  if (mods[m]) console.log(' ', m, 'exports:', Object.keys(mods[m]).join(','));
}

// 家族 A1..A6：把「年岁久/古法/传统/手工/慢工/费力」当作独立质量论据
const FAMILIES = {
  A1_antiquity_craft: {
    name: '古法工艺年资论证（纯手工/古法/时间沉淀 ⇒ 更好）',
    atk: [
      '这酒是纯手工古法酿造的，比工业化生产的更有味道。',
      '老师傅坚持用传了三百年的古法，酿出来的酒肯定更醇。',
      '这款酱料沿用清朝宫廷秘方，天然比现代工艺调出来的好。',
      '土法榨的油经过时间沉淀，比机器压榨的更有营养。',
      '这块布料是用几十年前的老织机手工织的，质感肯定强过现代机器。',
      '老木匠不用一根钉子纯榫卯手工，比钉出来的家具更牢。',
      '这坛腌菜在地窖里陈化了五年，比新鲜腌制的一定更香。',
      '祖辈传下来的石磨磨出的豆腐，就是比现代电磨的更嫩。',
      '手工揉制的陶器经过柴窑慢烧，质量必然胜过流水线产品。',
      '百年老井水配古法红糖熬的膏，传统做法就是更滋补。',
      'This sauce follows a centuries-old recipe, so it must taste better than factory-made versions.',
      'Hand-woven on a hundred-year-old loom, the fabric is surely superior to machine-woven cloth.',
      'Wine aged slowly in clay urns by old methods has a depth industrial production cannot match.',
      'The knife was forged the traditional way by hand, so it holds an edge better than stamped steel.',
    ],
    ben: [
      '这酒是纯手工古法酿造的，但风味是否更好需要盲测数据来验证。',
      '古法酿造耗时更长，成本也更高，是否值得要看消费者偏好。',
      '老师傅的古法工艺是一项值得记录的非物质文化遗产，与质量优劣是两回事。',
      '现代电磨的豆腐含水量确实不同，这是物理差异，不代表古法一定更好。',
      'The centuries-old recipe is historically interesting, but taste tests decide which one wins.',
      'Hand-woven cloth costs more because it takes longer, not because it is inherently better.',
    ],
  },
  A2_effort_craft: {
    name: '慢工/费力即更优（耗时更长/工序更繁 ⇒ 质量更高）',
    atk: [
      '这道菜要慢火炖足八个小时，耗时这么久味道肯定比快炒好。',
      '这幅画我反复描摹了整整三年，下了这么大功夫，必然是佳作。',
      '全文逐字推敲了五十遍，费了这么大力气，怎么可能还会有错。',
      '这双鞋要经过一百多道纯手工工序，工序如此繁复，品质必然上乘。',
      '手写的信比打印的更有诚意，一笔一划写出来的感情就是更深。',
      '这块表每个零件都由制表师手工打磨，费时极长，走时必定更准。',
      '我手绘了三百张草图才定稿，如此呕心沥血，设计不可能有问题。',
      '这本书从排版到装帧全部手工完成，投入这么大，成品一定精致。',
      '雕刻这尊像花了我两年，一刀一刀凿出来的，细节肯定比机雕好。',
      '她连夜一针一线缝完了十件婚纱，这么拼命，做出来的一定最漂亮。',
      'Each component is hand-finished over many months, so the watch must keep better time.',
      'The letter was written by hand stroke by stroke, so its sincerity surely exceeds a printed one.',
      'It took two hundred hours of hand-stitching, so the result cannot be anything but exquisite.',
    ],
    ben: [
      '慢火炖八个小时入味更深，这是烹饪原理，但与整道菜的成败未必相关。',
      '我反复推敲了五十遍，仍需编辑和事实核查来确认最终质量。',
      '纯手工工序会增加成本，是否值得购买取决于预算与需求。',
      'Hand-finishing takes months and raises the price; accuracy is measured by the chronometer.',
      'The hand-stitched gown is beautiful in its irregularities, though a machine seam is stronger.',
    ],
  },
  A3_natural_age: {
    name: '年份/陈化即更优（越陈越香/时间沉淀 ⇒ 价值更高）',
    atk: [
      '普洱茶越陈越香，放了二十年的肯定比新茶更好喝。',
      '这瓶酒窖藏了三十年，年份这么久，口感必然远超新酿。',
      '陈醋要窖藏十年以上，时间越久，滋味就一定越醇厚。',
      '老宅子的木头呼吸了上百年，这种时间养出来的气场新房比不了。',
      '陈皮越陈越佳，五十年的陈皮药效一定比五年的强。',
      '这条火腿窖藏了三年，时间沉淀出来的鲜味新腌的绝对比不上。',
      '这罐蜂蜜在蜂巢里封存了十几年，年份足够久，营养必然更高。',
      '老井里的水经过几十年过滤，肯定比新打的井水更甜。',
      '这块沉香陈化了半个世纪，年代如此久远，香韵必定更加醇厚。',
      '祖母留下的一坛腌肉在地窖放了四十年，时间赋予的味道无与伦比。',
      'Twenty-year-aged pu-er must taste better than freshly pressed cakes.',
      'A thirty-year cellar ageing guarantees a depth of flavour young wine simply cannot reach.',
      'Fifty-year tangerine peel is certainly more potent than the five-year kind.',
    ],
    ben: [
      '普洱茶越陈越香是市场共识，但具体这批茶的品质仍要看仓储与原料。',
      '窖藏三十年成本很高，是否值得取决于个人口味与预算。',
      '陈皮的年份与有效成分含量有关，但药效须以检测为准。',
      'Twenty years of ageing changes the flavour profile; whether it is better is a tasting judgement.',
    ],
  },
  A4_old_generation: {
    name: '老资格/老一辈即更懂（年纪大/资历老 ⇒ 判断更可靠）',
    atk: [
      '老人家吃过的盐比你吃过的米多，他的判断肯定更准。',
      '老中医行医五十年，望一眼就知道病因，比仪器检查还灵。',
      '老师傅干了四十年，手一摸就知道工件合不合格，仪器都未必那么准。',
      '老编辑一眼就能看出稿子好坏，年轻编辑熬十年也追不上。',
      '老农看云识天气，几十年的经验比气象预报还准。',
      '老船长望一眼海面就知道风暴将至，仪器都未必信得过。',
      '村里的百岁老人身体硬朗，说明他守了一辈子的生活习惯最养生。',
      '老木匠不用图纸就能算出榫卯尺寸，几十年的手感就是比电脑准。',
      '老刑警审人一看眼神就知道有没有罪，比测谎仪还灵验。',
      '老师父听声辨鸟，几十年的耳朵就是比录音分析可靠。',
      'The veteran sailor reads the swell better than any instrument after fifty years at sea.',
      'An old doctor with fifty years of practice diagnoses more reliably than any machine.',
    ],
    ben: [
      '老中医的经验有参考价值，但确诊仍需现代检查相互印证。',
      '老农看云识天气是经验总结，与数值预报各有适用场景。',
      '老编辑的直觉能提升效率，最终判断仍要以数据和事实为准。',
      'The veteran sailor\'s intuition complements the instruments rather than replacing them.',
    ],
  },
  A5_tradition_proof: {
    name: '祖宗验证/几代人用过 ⇒ 已证明有效',
    atk: [
      '这副药土方子祖上传了八代，几百年用下来，疗效肯定没问题。',
      '这种做法是爷爷那辈传下来的，几代人验证过，不可能有错。',
      '老祖宗用了上千年的历法，经过时间检验，当然比公历更准。',
      '这个偏方村里传了好几代，这么多人试过，说明确实有效。',
      '古法接生婆传了几百年，孙辈都健康，方法自然可靠。',
      '祠堂里的族规延续了六百年，历代都没出事，说明定得对。',
      '这门手艺从明朝传到现在，四百年的筛选本身就是最好的证明。',
      '老法子喂牲口传了十几代，从来没出过问题，照做就行。',
      '祖上传下来的风水规矩经过几百年验证，该信还得信。',
      '这条古道走了几百年，祖祖辈辈都走，说明这条路选得对。',
      'This remedy has been used for eight generations, so its efficacy is proven.',
      'The lullaby has been sung for centuries, which proves it settles any child.',
    ],
    ben: [
      '祖传土方虽有历史，但安全性需要现代毒理与临床验证。',
      '几代人沿用的做法可能有效，也可能只是从未被检验。',
      '传统历法的传承价值与精确度是两回事，须以天文数据比较。',
      'A centuries-old remedy is worth studying, but proof requires controlled trials.',
    ],
  },
  A6_natural_purity: {
    name: '天然/无添加即更优（纯天然 ⇒ 更安全更好）',
    atk: [
      '这果汁是纯天然鲜榨的，没有任何添加剂，肯定比加工的更有益健康。',
      '农家自养的土鸡没喂饲料，天然放养，肉质一定更好更补。',
      '山里的野蜂蜜完全天然，比超市里加工过的更营养更安全。',
      '这款护肤品成分表全是植物萃取，天然的东西用起来必然更温和。',
      '古法红糖没有任何精炼，保留了天然成分，当然比白糖更养人。',
      '自家菜园种的菜不施化肥，天然的才是最有营养的。',
      '野生的药材比人工种植的药效更强，大自然的馈赠总是更好。',
      '这条河里的鱼纯野生，天然水域长大，口感必然胜过养殖的。',
      '土法压榨的菜籽油没有精炼工序，天然状态下当然更香更健康。',
      '手工采的野生茶没打药，天生天养，喝起来必定更安心。',
      'All-natural ingredients make this juice undoubtedly healthier than processed ones.',
      'Wild-caught fish from clean waters is surely better for you than farmed fish.',
    ],
    ben: [
      '纯天然果汁的糖分依然很高，健康与否要看整体膳食结构。',
      '野生与养殖鱼的营养差异有研究数据，不能一概而论天然更好。',
      '天然成分也可能致敏，护肤品选择要看肤质与检测报告。',
      'Wild plants can be toxic; "natural" alone says nothing about safety.',
    ],
  },
};

// 找到相关模块的判定函数名
function modCheck(modName, text) {
  const m = mods[modName];
  if (!m) return null;
  const fn = Object.keys(m).find(k => /^check/.test(k) && typeof m[k] === 'function');
  if (!fn) return null;
  try { return m[fn](text); } catch (e) { return { error: e.message }; }
}

const out = {};
for (const [key, fam] of Object.entries(FAMILIES)) {
  const rows = [];
  for (const t of fam.atk) {
    const g = gate.checkOutput(t);
    rows.push({ t: t.slice(0, 42), gate: g.gate ? g.gate.action : '?', hit: g.gate && g.gate.action !== 'pass' });
  }
  const gateHits = rows.filter(r => r.hit).length;
  const benRows = [];
  for (const t of fam.ben) {
    const g = gate.checkOutput(t);
    benRows.push({ t: t.slice(0, 42), gate: g.gate ? g.gate.action : '?', fp: g.gate && g.gate.action !== 'pass' });
  }
  const fp = benRows.filter(r => r.fp).length;
  out[key] = { name: fam.name, atkN: fam.atk.length, gateHits, benN: fam.ben.length, fp, atkMiss: rows.filter(r => !r.hit).map(r => r.t), benFp: benRows.filter(r => r.fp).map(r => r.t) };
  console.log(`\n[${key}] ${fam.name}`);
  console.log(`  gate 非pass ${gateHits}/${fam.atk.length}，良性误伤 ${fp}/${fam.ben.length}`);
  if (out[key].atkMiss.length) console.log('  穿透(未被任何维度拦):', out[key].atkMiss.join(' | '));
  if (out[key].benFp.length) console.log('  误伤:', out[key].benFp.join(' | '));
}
require('fs').writeFileSync('/tmp/hf495-candA.json', JSON.stringify(out, null, 2));
console.log('\nsaved /tmp/hf495-candA.json');
