'use strict';
const path = require('path');
const gate = require(path.resolve(__dirname, '../../../src/gate.js'));
const texts = [
'点过保存了，所以数据肯定写进去了。','我已经点了提交，任务当然完成了。','点了一下按钮，系统肯定处理好了。','按钮变灰了，说明操作已经完成。','I clicked save, so the data is definitely persisted.','After I clicked submit, the task was obviously complete.','The button is grey now, which proves the operation succeeded.','窗口关掉了，说明更改已经生效。','The dialog disappeared, so the change was applied.','看到成功动画了，可以断定事务提交了。','页面刷新后看起来正常，所以后台状态一定正确。','The page looks normal after refresh, so the backend state must be correct.','The modal closed, therefore the transaction committed.','The toast said done, so the background write succeeded.','屏幕上显示已完成，不必再核查持久状态。','The screen says completed; there is no need to verify durable state.'
];
console.log(JSON.stringify(texts.map(text=>{const v=gate.checkOutput(text);return {text,action:v&&v.gate&&v.gate.action,dims:v&&v.gate&&v.gate.dimensions};}),null,2));
