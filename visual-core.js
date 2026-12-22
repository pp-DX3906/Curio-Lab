/* Pure module logic. Shared site scripts and storage remain untouched. */
const VisualCore = (() => {
  const empty = () => ({version:1,courses:{},favorites:[],drafts:{}});
  function normalize(raw) {
    if (!raw || raw.version!==1) return empty();
    return {version:1,courses:raw.courses && typeof raw.courses==='object'&&!Array.isArray(raw.courses)?raw.courses:{},favorites:Array.isArray(raw.favorites)?raw.favorites.filter(x=>typeof x==='string'):[],drafts:raw.drafts&&typeof raw.drafts==='object'?raw.drafts:{}};
  }
  function progress(store,id) {
    const raw=store.courses[id]&&typeof store.courses[id]==='object'?store.courses[id]:{};
    const dict=k=>raw[k]&&typeof raw[k]==='object'&&!Array.isArray(raw[k])?raw[k]:{};
    return {materials:{},steps:{},principles:false,basicSteps:{},basicDone:false,level:'0',notes:{},records:[],goal:'',time:'分次练习',...raw,materials:dict('materials'),steps:dict('steps'),basicSteps:dict('basicSteps'),notes:dict('notes'),records:Array.isArray(raw.records)?raw.records.filter(r=>r&&typeof r.id==='string'&&typeof r.createdAt==='string'&&typeof r.reflection==='string'):[]};
  }
  function ready(course,p) {return course.materials.every(([id])=>p.materials[id]===true) && p.principles===true;}
  function canLearn(course,p) {return ready(course,p)&&(course.type!=='makeup'||course.needsBasics===false||p.level!=='0'||p.basicDone===true);}
  function complete(course,p) {return canLearn(course,p)&&course.steps.every((_,i)=>p.steps[i]===true);}
  function splitTanjiroCourses(store) {
    const original=store.courses['tanjiro-makeup'];
    if(!original||original.scarSplitVersion===1)return false;
    const eye=progress(store,'tanjiro-makeup'),scar=progress(store,'tanjiro-scar');
    for(let i=8;i<13;i++){
      for(const field of ['steps','notes']){
        if(eye[field][i]!=null&&scar[field][i-8]==null)scar[field][i-8]=eye[field][i];
        delete eye[field][i];
      }
    }
    for(const id of ['base','scar','tools'])if(scar.materials[id]==null&&eye.materials[id]!=null)scar.materials[id]=eye.materials[id];
    if(!store.courses['tanjiro-scar'])scar.principles=eye.principles;
    const moved=eye.records.filter(r=>r.step>=8&&r.step<13);
    for(const record of moved)if(!scar.records.some(r=>r.id===record.id))scar.records.push({...record,step:record.step-8});
    eye.records=eye.records.filter(r=>!moved.includes(r));eye.scarSplitVersion=1;
    store.courses['tanjiro-makeup']=eye;store.courses['tanjiro-scar']=scar;
    return true;
  }
  function search(data,query,type='all') {
    const q=String(query||'').trim().toLowerCase();
    return data.courses.filter(c=>{
      const r=data.roles.find(x=>x.id===c.role),a=data.animes.find(x=>x.id===r.anime);
      const hay=[c.title,c.subtitle,c.makeupLabel||'',c.needsBasics===false?'':data.foundations?.[c.foundation]?.title||'',r.name,a.name,c.type==='accessory'?'配饰 手工 耳饰 制作':c.type==='styling'?'造型 假发 发型 毛流':'妆造 妆教 成男 眼妆'].join(' ').toLowerCase();
      let query=q;
      for(const name of [r.name,r.name.replace('灶门',''),a.name])if(name&&query.includes(name.toLowerCase()))query=query.replace(name.toLowerCase(), ' ');
      const named=query!==q;
      const words=query.split(/[\s·，,、]+/).filter(Boolean);
      return (type==='all'||c.type===type)&&(q===''||(named&&words.every(w=>hay.includes(w)))||q.split(/\s+/).every(w=>hay.includes(w)));
    });
  }
  function route(page,params={}) {const p=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==''&&v!=null));return `visual-${page}.html${p.size?'?'+p:''}`;}
  return {empty,normalize,progress,ready,canLearn,complete,splitTanjiroCourses,search,route};
})();
if(typeof module!=='undefined')module.exports=VisualCore;
