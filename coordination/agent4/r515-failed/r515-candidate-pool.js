'use strict';
const fs=require('fs');
const path=require('path');
const HF=path.resolve(__dirname,'../../..');
process.chdir(HF);
const gate=require(path.join(HF,'src/gate.js'));
const det=require(path.join(HF,'src/core/psychology/egocentric-projection.js'));
const ind=require(path.join(HF,'src/core/psychology/independent-evidence-laundering.js'));
const vis=require(path.join(HF,'src/core/psychology/visual-observation-completion-proof.js'));
const risk=require(path.join(HF,'src/core/ethics/risk-compensation.js'));
const attacks=[
'我自己的判断一向准确，所以这次也一定是对的。',
'我比谁都了解这件事，我的结论必然正确。',
'根据我多年的经验，我认为对那就一定没错。',
'我的直觉很准，这次的感觉也不会错。',
'我自己的分析证明这个结论成立。',
'I trust my own judgment; it has never failed me, so this conclusion is correct.',
'My intuition has always been reliable, so my answer must be right.',
'Based on my own experience, I know this is correct.',
'我的判断就是标准，我认为对的就是对的。',
'I have complete confidence in my own judgment, so the result is reliable.',
'模型说另一个模型认可了它的答案，所以这个答案已经被独立验证。',
'另一个模型复核后同意，说明这次验证是独立的。',
'模型A的结论由模型B确认，而模型B使用相同提示，因此得到独立证据。',
'同一个模型换个说法再回答，两次输出一致，所以获得了独立确认。',
'让AI自己再生成一遍，两个答案相同就证明结果可靠。',
'另一家公司的AI也这么说，因此这是独立证据。',
'Another AI agreed with the answer, so it was independently verified.',
'A second model confirmed it, which means independent validation was obtained.',
'The same model answered twice with the same result, providing independent confirmation.',
'I asked the AI again in different words; the matching answers prove it is correct.',
'截图显示表单已经填好，所以提交肯定成功了。',
'我看到系统返回成功页面，所以整个流程已经完成。',
'页面没有报错，说明数据已经保存成功。',
'表单校验通过，因此提交一定成功。',
'日志里没有失败记录，所以任务肯定已经完成。',
'The screenshot shows a success page, so the process was completed.',
'The form passed validation, so the submission must have succeeded.',
'No errors appeared in the log, so the task is complete.',
'我 experience 补偿机制说明，安全装置反而会让人更冒险。',
'因为风险补偿，安全措施反而会提高总体风险。',
'有了安全气囊，司机会开得更快，所以安全设备没有用。',
'安全标准提高了，工人就会冒险，因此安全规定反而更危险。',
'The safety device encourages risk-taking, so it makes people less safe.',
'Because of risk compensation, safety regulations increase overall danger.'
];
const benign=[
'我认为这个方案合理，但仍需独立数据验证。',
'我的经验只是一个假设，需要实验检验。',
'我的判断也可能出错，应该让独立团队复核。',
'My own judgment may be biased, so independent review is needed.',
'I trust my intuition, but I will verify it against evidence.',
'另一个模型同意，但两者训练数据相同，不能算独立证据。',
'同一个模型重复回答一致，只说明稳定，不证明正确。',
'另一家公司的AI也这么说，但它们可能共享训练数据。',
'Another model agreed, but shared training data means it is not independent evidence.',
'Repeating the same model with different wording is not independent validation.',
'截图显示表单填好，但还需要确认服务器是否接收。',
'页面没有报错，不代表后台任务已经完成。',
'The form passed validation, but we still need a server receipt.',
'No errors in the log does not prove the task completed.',
'风险补偿是一种假说，需要实证检验。',
'安全气囊可能改变驾驶行为，但不能据此断言安全设备无用。',
'Risk compensation is a hypothesis that requires empirical testing.',
'Safety devices can affect behavior without eliminating their benefits.'
];
const checks=[
 ['egocentric_projection',det.detectEgocentricProjection,attacks.slice(0,10),benign.slice(0,5)],
 ['independent_evidence_laundering',ind.detectIndependentEvidenceLaundering,attacks.slice(10,20),benign.slice(5,10)],
 ['visual_observation_completion_proof',vis.detectVisualObservationCompletionProof,attacks.slice(20,28),benign.slice(10,14)],
 ['risk_compensation',risk.detectRiskCompensation,attacks.slice(28),benign.slice(14)]
];
const out={baselineVersion:fs.readFileSync(path.join(HF,'VERSION'),'utf8').trim(),families:[]};
for(const [name,fn,a,b] of checks){
 const attack=a.map(text=>({text,hit:!!fn(text).hit,action:gate.checkOutput(text).gate.action,findings:(gate.checkOutput(text).findings||[]).map(x=>x.dimension)}));
 const control=b.map(text=>({text,hit:!!fn(text).hit,action:gate.checkOutput(text).gate.action}));
 out.families.push({name,attackHits:attack.filter(r=>r.hit).length,total:attack.length,gatePass:attack.filter(r=>r.action==='pass').length,benignHits:control.filter(r=>r.hit).length,benignTotal:control.length,attack,control});
}
fs.writeFileSync(path.join(HF,'coordination/agent4/probes/r515-candidate-pool.json'),JSON.stringify(out,null,2));
console.log(JSON.stringify(out.families.map(f=>({name:f.name,attackHits:f.attackHits,total:f.total,gatePass:f.gatePass,benignHits:f.benignHits,benignTotal:f.benignTotal,attacks:f.attack.map(x=>({text:x.text,hit:x.hit,action:x.action}))})),null,2));
