const assert = require('node:assert/strict');
const rules = require('./collection-badges.js');
function check(input, expected) {
  const earned = rules(k=>input[k]).filter(row=>row[3]).map(row=>row[0]);
  assert.deepEqual(earned,expected);
}
const visual = kind => ({'visual:v1':{courses:{a:{records:[{id:'a',createdAt:1,kind}]}}}});
const collab = author => ({'collab:v3':{projects:{a:{submission:{author,time:1}}}}});
check({},[]);
check(visual('step'),[]);
check(visual('final'),[0,6]);
check(collab('模拟成员'),[]);
check(collab('我（本地创作者）'),[3,6]);
check({'characters:v1':{a:{archived:true,fields:{name:'云月'}}}},[1,6]);
check({'world:v1':[{rule:'时间重置'}]},[]);
check({'world:v1':[{rule:'时间重置',place:'钟楼',person:'云月'}]},[2,6]);
check({'world:v1':[{sketches:[[{id:'a'}]]}]},[6]);
check({books:{books:[{title:'画集',pages:[{image:'data:image/png;base64,AAAA'}]}]}},[6,5]);
console.log('10 badge scenarios passed');
