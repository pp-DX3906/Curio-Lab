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
const help={id:'demo',mine:false,feedback:[{id:'peer',demo:true}],versions:[]};
const state={'collab:v3':{helps:[help]}};
check(state,[]);
help.feedback.push({userWritten:true,observation:'工具在背后',impact:'不容易看清',question:'拿在手中呢'});
check(state,[12]);
help.mine=true;
help.versions.push({description:'试过两种不同的声音'});
check(state,[]);
help.versions[0].practiceFeedbackId='peer';
check(state,[13]);
check({'world:v1':[{done:true,name:'月港',idea:'时间重置'}]},[6]);
console.log('5 community and archive scenarios passed');
// 新旧课程记录都能识别，阶段记录与最终成果分别计入。
const vm = require('node:vm');
const fs = require('node:fs');
const ctx=vm.createContext({});
for(const file of ['visual-data.js','visual-core.js']) vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),ctx);
const courses=vm.runInContext('VisualData.courses',ctx);
ctx.module={exports:{}};
vm.runInContext(fs.readFileSync(__dirname+'/collection-badges.js','utf8'),ctx);
for(const course of courses){
  const progress={basicDone:true,principles:true,materials:Object.fromEntries(course.materials.map(([id])=>[id,true])),steps:{},records:[{kind:'stage',id:'s',createdAt:'today'}]};
  const earned=()=>Array.from(ctx.module.exports(k=>k==='visual:v1'?{version:1,courses:{[course.id]:progress}}:null)).filter(r=>r[3]).map(r=>r[0]);
  course.steps.forEach((_,i)=>{assert.deepEqual(earned(),[]);progress.steps[i]=true});
  assert.deepEqual(earned(),[6]);
  progress.records.push({kind:'final',id:'f',createdAt:'today'});
  assert.deepEqual(earned(),[0,6]);
}
check({'visual:v1':{courses:{a:{courseCompleted:true}}}},[6]);
console.log('Course checks passed:', courses.length);
