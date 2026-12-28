// CurioLab 04 · Community. No network write. Shares v3 with the original project and badges.
(() => {
'use strict';
const $=q=>document.querySelector(q), root=$('#feed'), sheet=$('#sheet'), app=$('.collab-app');
const store=window.CurioCollabState, s=store.state, portable=!!window.demoImages;
const site=portable?'https://pp-dx3906.github.io/Curio-Lab/':'';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc=encodeURIComponent;
const paths={
 search:'M20 20l-4-4 M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 1 1 0 15',
 plus:'M5 12h14M12 5v14',back:'M15 5l-7 7 7 7',close:'M6 6l12 12M6 18L18 6',
 chat:'M21 11.5c0 4.7-4 8.5-9 8.5-1.6 0-3-.3-4.5-1L3 20l1.3-4C3.4 14.7 3 13.2 3 11.5a9 8.5 0 0 1 18 0Z',
 work:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M3 17l5-5 4 4 4-5 5 6 M8 7h1v1H8z',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.1',
 project:'M15 21v-2q0-4-4-4H6q-4 0-4 4v2 M12.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 3 0 7M18 15q4 0 4 6',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 11v5M12 8v.1',
 save:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z'
};
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const action=(key,label,cls='pale',aria='')=>'<button type="button" class="'+cls+'" data-do="'+esc(key)+'" '+(aria?'aria-label="'+esc(aria)+'"':'')+'>'+label+'</button>';
const go=(route,label,cls='',alt='')=>action('go:'+route,label,cls,alt);
const ext=(url,label,cls='pale')=>'<a class="'+cls+'" href="'+site+esc(url)+'"'+(portable?' target="_blank" rel="noopener"':'')+'>'+label+'</a>';
const img=path=>esc(window.demoImages?.[path]||(/^(assets\/[\w.\/-]+|data:image\/(?:png|webp|jpeg|jpg|gif);base64,[A-Za-z0-9+/=]+)$/.test(path)?path:''));
const faces=['portrait.jpg','mouse.png','cat.png','ip-base.png'];
const people={
 me:s.creatorCard||{name:'小蓝',bio:'喜欢骑车，也喜欢把路上的故事画下来。',face:0},
 star:{name:'星屿',bio:'画会漂浮的城市，收集云和鲸的故事。',face:3},
 ali:{name:'阿栗',bio:'画小动物，也给它们设计奇怪的工具。',face:1},
 man:{name:'小满',bio:'甜点插画练习中，喜欢暖色和小店。',face:2},
 lu:{name:'陆离',bio:'在校园里寻找奇幻短篇的灵感。',face:0},
 li:{name:'栗子',bio:'记录小镇居民的职业与生活。',face:1}
};
const avatar=(key,sz='')=>'<span class="avatar p'+people[key].face+' '+sz+'"><img alt="" src="'+img('assets/'+faces[people[key].face])+'"></span>';
const who=(key,sz='')=>go('person/'+key+'/work',avatar(key,sz)+'<span>'+esc(people[key].name)+'</span>','who','查看'+people[key].name+'的主页');
const demoWorks=[
 {id:'whale',author:'star',title:'鲸背上的灯火',art:1,body:'鲸每晚经过海港一次。屋子里最后一盏灯亮起时，它就会潜入云层。想听听你们觉得天空还需要加星星吗？',comments:[{author:'man',body:'我会留一点暗处，让窗户里的光更突出。'}]},
 {id:'cake',author:'man',title:'橘猫的草莓蛋糕店',art:2,body:'我把围裙画成和奶油一样的白色，让猫咪像是从蛋糕里钻出来的。',comments:[]},
 {id:'mail',author:'me',title:'森林邮差的第一封信',art:3,body:'在树荫下试了三种绿色，最后用红色车框把邮差从背景里分出来。',comments:[{author:'ali',body:'最喜欢邮包里露出的一角信封，想知道这封信要寄到哪里。'}]}
];
s.showcase??=[];s.workReplies??={};
const works=()=>[...s.showcase,...demoWorks].map(w=>({...w,kind:'work',replies:[...(w.comments||[]),...(s.workReplies[w.id]||[])]}));
const helps=()=>s.helps.map(h=>({...h,kind:'help',author:h.mine?'me':h.id==='demo-role'?'li':'star',art:h.id==='demo-role'?0:null,
 image:h.image||(h.id==='demo-scene'?'assets/cover-sky-town.jpg':null),replies:h.feedback}));
const projects=()=>[...s.customProjects,...window.CurioCollabData.projects];
const host=p=>p.custom?'me':({town:'star',school:'lu',portraits:'li'}[p.id]||'star');
const stateLabel={waiting:'待回应',discussing:'讨论中',resolved:'已解决'};
const caption=p=>p.kind==='work'?'作品':p.visibility==='members'?'仅成员':'求助 · '+stateLabel[p.status];
function cover(p,badge='',cls=''){
 const content=p.image?'<img src="'+img(p.image)+'" alt="'+esc(p.title)+'">':p.art!=null?'<span class="art a'+p.art+'" role="img" aria-label="'+esc(p.title)+'"></span>':'<span class="fallback">'+ico(p.kind==='help'?'help':'work')+'</span>';
 return '<div class="cover '+cls+'">'+content+(badge?'<span class="flag '+(p.kind==='help'?'ask':'')+'">'+esc(badge)+'</span>':'')+'</div>';
}
function tile(p){
 const label=({'demo-role':'轮廓如何表现谨慎？','demo-scene':'怎样画清港口路线？'})[p.id]||p.title;
 return '<article class="stack">'+go('post/'+enc(p.id),cover(p,caption(p))+'<h3>'+esc(label)+'</h3>','tile',caption(p)+' '+label)+'<div class="meta">'+who(p.author)+go('post/'+enc(p.id),ico('chat')+p.replies.length,'by',p.replies.length+' 条回应')+'</div></article>';
}
const empty=t=>'<div class="group empty">'+avatar('ali','big')+'<p>'+t+'</p></div>';
const grid=posts=>posts.length?'<section class="grid">'+posts.map(tile).join('')+'</section>':empty('这里还没有内容');
function choices(options,value,key,cls='chips',more=''){
 return '<div class="'+cls+'">'+Object.entries(options).map(([id,title])=>'<button type="button" data-do="'+key+':'+id+'" aria-pressed="'+(id===value)+'">'+title+'</button>').join('')+more+'</div>';
}
function projectList(list){
 return list.length?list.map(p=>{
 const d=s.projects[p.id]||{},saved=s.savedProjects.includes(p.id);
 const status=d.joined?'已加入':({pending:'待确认',draft:'申请草稿',supplement:'待补充',rejected:'可重新申请'}[d.applicationStatus]||(p.custom?'我的招募':p.remaining));
 const link='collab-'+(d.joined?'workspace':'project')+'.html?project='+enc(p.id);
 return '<article class="stack project">'+ext(link,cover(p,status,'wide')+'<h3>'+esc(p.title)+'</h3>','tile')+
 '<div class="meta">'+who(host(p))+'<span>'+p.people+'/'+p.capacity+' 人</span>'+action('save:'+p.id,ico('save')+(saved?'已收藏':'收藏'),'by')+'</div>'+
 (p.custom?ext('collab-project-create.html?edit='+enc(p.id),'编辑招募','textlink'):'')+'</article>';
 }).join(''):empty('暂无匹配的项目');
}
const head=(title,extra='')=>'<header class="bar">'+action('back',ico('back'),'circle','返回')+'<h2>'+esc(title)+'</h2>'+extra+'</header>';
const add=action('publish',ico('plus')+'发布','primary');
let route=[],path='',q='',searching=false,scope='all',skill='all',timer;
const note=t=>{clearTimeout(timer);$('#note').textContent=t;timer=setTimeout(()=>$('#note').textContent='',3000)};
function change(fn){
 const snapshot=JSON.stringify(s);
 fn();
 if(store.save())return true;
 for(const k of Object.keys(s)) delete s[k];
 Object.assign(s,JSON.parse(snapshot));
 const error=document.querySelector('dialog[open] .err')||$('.err');
 if(error)error.textContent='保存失败，请检查浏览器存储权限或空间。';else note('浏览器无法保存，请检查存储权限或空间');
 return false;
}
const nameMatches=(text)=>String(text).toLowerCase().includes(q.trim().toLowerCase());
function results(){
 const tab=route[1]||'all',dest=$('#results');
 if(tab==='project'){
  const data=projects().filter(p=>(scope==='owned'?p.custom:scope==='joined'?s.projects[p.id]?.joined:scope==='saved'?s.savedProjects.includes(p.id):p.visibility!=='members')
   && (skill==='all'||p.tags.includes(skill)||p.roles[skill]) && nameMatches([p.title,p.subtitle,p.tagText,people[host(p)].name,...Object.values(p.roles).flatMap(r=>[r.name,...r.skills])].join(' ')));
  dest.innerHTML=projectList(data);return;
 }
 let list=[...works(),...helps()].filter(p=>p.visibility!=='members'&&nameMatches([p.title,p.body,p.direction,p.challenge,people[p.author].name].join(' ')));
 const rank=['whale','demo-role','cake','mail','demo-scene'];
 list.sort((a,b)=>(b.created||0)-(a.created||0)||rank.indexOf(a.id)-rank.indexOf(b.id));
 if(tab==='help')list=list.filter(p=>p.kind==='help'&&(scope==='all'||p.status===scope)).sort((a,b)=>['waiting','discussing','resolved'].indexOf(a.status)-['waiting','discussing','resolved'].indexOf(b.status));
 if(tab==='work')list=list.filter(p=>p.kind==='work');
 dest.innerHTML=list.length?grid(list):empty(q?'没有匹配结果，试试其他关键词。':'暂时没有这类帖子。')+action('reset','查看全部');
}
function home(tab='all'){
 const filters=tab==='help'?choices({all:'全部',waiting:'待回应',discussing:'讨论中',resolved:'已解决'},scope,'scope'):
 tab==='project'?choices({all:'发现',joined:'已加入',owned:'我发起的',saved:'已收藏'},scope,'scope')+
 '<div class="chips"><select id="skill" aria-label="项目方向">'+Object.entries({all:'全部方向',story:'故事设定',art:'绘画设计',scene:'场景创意'}).map(([k,v])=>'<option value="'+k+'" '+(skill===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'+ext('collab-ai.html','预设 AI 助手','textlink')+'</div>':'';
 root.innerHTML='<header class="bar"><h1>共创社区</h1><div class="row">'+action('search',ico(searching?'close':'search'),'circle',searching?'关闭搜索':'搜索')+go('person/me/work',avatar('me','compact')+'我的主页','my')+'</div></header>'+
 choices({all:'全部',work:'作品',help:'求助',project:'项目'},tab,'tab','tabs',add)+
 (searching?'<label class="search">'+ico('search')+'<input type="search" id="query" aria-label="关键词" placeholder="'+(tab==='project'?'搜项目、技能、发起人':'搜标题、内容、创作者')+'" value="'+esc(q)+'"></label>':'')+filters+
 '<div class="group" id="results"></div>'+action('about',ico('info')+'本机演示 · 了解社区约定','note');
 if($('#query'))$('#query').oninput=e=>{q=e.target.value;results();remember()};
 if($('#skill'))$('#skill').onchange=e=>{skill=e.target.value;results();remember()};
 results();
}
function profile(id,tab='work'){
 const p=people[id],mine=id==='me';
 if(!Object.hasOwn(people,id))return missing();
 const posts=works().filter(w=>w.author===id), asks=helps().filter(h=>h.author===id&&(mine||h.visibility!=='members'));
 const teams=projects().filter(t=>(host(t)===id&&(mine||t.visibility!=='members'))||(mine&&s.projects[t.id]?.joined));
 const responses=helps().filter(h=>h.feedback.some(f=>mine?f.userWritten:f.demo&&id==='ali')&&(mine||h.visibility!=='members'));
 const data={work:posts,help:asks,project:teams,reply:responses};
 root.innerHTML=head(mine?'我的主页':'创作者主页',mine?action('edit','编辑资料','textlink'):'')+
 '<section class="intro group"><div class="row">'+avatar(id,'big')+'<div class="stack stretch"><h2>'+esc(p.name)+'</h2><p class="compactText">'+esc(p.bio)+'</p></div></div><div class="between"><span class="sub">'+posts.length+' 件作品 · '+asks.length+' 条求助 · '+teams.length+' 个项目</span>'+(mine?action('publish',ico('plus')+'发布','pale'):'')+'</div></section>'+
 choices({work:'作品',help:mine?'我的求助':'求助',reply:'回应过',project:'项目'},tab,'profile','tabs')+
 (tab==='project'?projectList(teams):grid(data[tab]||[]))+(mine?'<p class="note">资料与发布记录仅保存在本机</p>':'<p class="note">示例创作者 · 本机演示</p>');
}
function detail(id){
 const p=[...works(),...helps()].find(v=>v.id===id);if(!p)return missing();
 const help=p.kind==='help',mine=p.author==='me';
 const lines=(l,v)=>v?'<div class="stack"><h3>'+l+'</h3><p class="copy">'+esc(v)+'</p></div>':'';
 const comments=p.replies.map(f=>{
 const by=help?(f.userWritten?'me':'ali'):f.author;
 const d=p.decisions?.find(v=>v.feedbackId===f.id);
 return '<article class="reply stack"><div class="between">'+who(by)+(f.demo?'<small>模拟建议</small>':'')+'</div>'+
 (help?'<p>'+esc(f.observation)+'</p><p>'+esc(f.impact)+'</p><p>'+esc(f.question)+'</p>':'<p>'+esc(f.body)+'</p>')+
 (f.userWritten?action('respond:'+f.id,'编辑建议','textlink'):'')+
 (mine&&help&&!f.userWritten?(d?'<p class="sub">'+(d.accepted?'已采纳':'暂不采纳')+' · '+esc(d.reason)+'</p>':'')+(p.status!=='resolved'?action('decide:'+f.id,d?'修改决定':'记录是否采纳','textlink'):''):'')+'</article>';
 }).join('');
 const progress=help&&mine?'<hr><h3>修改记录</h3>'+p.versions.map(v=>'<div class="stack"><p class="copy">'+esc(v.version+' · '+v.description)+'</p>'+(v.image?'<img alt="修改稿" src="'+img(v.image)+'">':'')+'</div>').join('')+
 (p.status==='resolved'?lines('我的经验',p.lesson):action('version','记录新版')+(p.versions.length?action('resolve','标记解决并总结','primary'):'')):'';
 const ref=works().find(w=>w.id===p.workId);
 root.innerHTML=head(help?'学习互助':'作品展示')+'<article class="post"><div class="between">'+who(p.author,'compact')+'<span class="tag green">'+(help?esc(p.direction)+' · '+stateLabel[p.status]:'作品')+'</span></div>'+
 (p.image?'<img alt="创作者配图" src="'+img(p.image)+'">':p.art!=null?cover(p):'')+
 '<div class="stack"><h2>'+esc(p.title)+'</h2><p class="copy">'+esc(help?p.challenge:p.body)+'</p></div>'+
 (ref?go('post/'+enc(ref.id),'查看原作 · '+esc(ref.title),'textlink'):'')+
 (help?lines('试过的方法',p.attempt)+lines('想听的建议',p.expected)+(p.visibility==='members'?'<small>仅成员可见（本机模拟）</small>':''):mine?go('new/help/'+enc(p.id),'为这件作品求助','pale'):'')+
 '<hr><div class="between"><h3>'+(help?'同伴建议':'留言')+' · '+p.replies.length+'</h3>'+(!help||(!mine&&p.status!=='resolved')?action('respond',help?'给建议':'写留言','primary'):'')+'</div>'+comments+
 (mine&&help&&!p.replies.length&&p.status!=='resolved'?action('simulate','体验一条模拟建议'):'')+progress+'</article>';
}
function missing(){root.innerHTML=head('共创社区')+empty('没有找到这条内容')+go('feed/all','回到社区','primary')}

// Forms and dialogs. Render user content as text, preserve the existing badge fields.
function modal(name,body){
 sheet.innerHTML='<div class="group"><div class="between"><h2 id="sheetname">'+name+'</h2>'+action('close',ico('close'),'circle','关闭')+'</div>'+body+'</div>';
 if(!sheet.open)sheet.showModal();
}
const field=(name,label,placeholder='',area=false,min=1,val='',max=area?400:48)=>'<label class="field">'+label+'<'+(area?'textarea':'input type="text"')+' name="'+name+'" minlength="'+min+'" maxlength="'+max+'" placeholder="'+esc(placeholder)+'" '+(min?'required':'')+(area?'>'+esc(val)+'</textarea>':' value="'+esc(val)+'">')+'</label>';
function select(name,label,options,active){
 return '<label class="field">'+label+'<select name="'+name+'">'+Object.entries(options).map(([k,v])=>'<option value="'+k+'" '+(active===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
}
const fileField='<label class="field">添加图片（选填）<input type="file" accept="image/png,image/jpeg,image/webp" name="photo"></label><div id="preview" hidden></div>';
function form(wrap,title,content,submit,fn){
 const html='<form class="group">'+content+'<p class="err" role="alert"></p><button class="primary" type="submit">'+submit+'</button></form>';
 if(wrap===sheet)modal(title,html);else root.innerHTML=head(title)+html;
 const node=wrap.querySelector('form'),err=node.querySelector('.err'),file=node.elements.photo,send=node.querySelector('[type=submit]');
 let image=null;
 if(file)file.onchange=async()=>{
  const f=file.files[0],preview=$('#preview');image=null;preview.hidden=true;err.textContent='';
  if(!f)return;
  send.disabled=true;file.disabled=true;
  try{
   if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>12*1024*1024)throw Error();
   const pic=await createImageBitmap(f),canvas=document.createElement('canvas'),ratio=Math.min(1,1080/Math.max(pic.width,pic.height));
   canvas.width=Math.max(1,Math.round(pic.width*ratio));canvas.height=Math.max(1,Math.round(pic.height*ratio));
   const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(pic,0,0,canvas.width,canvas.height);pic.close();
   image=canvas.toDataURL('image/jpeg',.82);preview.innerHTML='<img src="'+image+'" alt="预览">';preview.hidden=false;
  }catch{err.textContent='请使用 12 MB 以内的 JPG、PNG 或 WebP 图片。';file.value=''}
  finally{file.disabled=false;send.disabled=false}
 };
 node.onsubmit=e=>{
  e.preventDefault();err.textContent='';
  const v={};
  for(const input of node.elements){
   if(!input.name||input===file)continue;
   v[input.name]=input.value.trim();
   if(input.required&&v[input.name].length<Math.max(1,input.minLength||1)){err.textContent='请补充「'+input.parentElement.firstChild.textContent+'」，至少 '+Math.max(1,input.minLength||1)+' 个字。';input.focus();return}
  }
  fn(v,image);
 };
}
function create(kind,from){
 const help=kind==='help',w=works().find(a=>a.id===from&&a.author==='me');
 const fields=(w?'<div class="card stack">关联作品 · '+esc(w.title)+'</div>':'')+
 field('title',help?'想请教什么？':'作品名称',help?'比如，怎样让角色看起来更谨慎？':'给作品取个名字',false,help?4:1)+
 field('body',help?'具体卡点':'创作说明',help?'说说你卡在哪里（至少 8 字）':'介绍一下灵感或创作过程',true,help?8:1)+
 (help?select('direction','方向',{'视觉创作':'视觉创作','角色创造':'角色创造','世界构建':'世界构建'},from==='world'?'世界构建':'视觉创作')+
 '<details><summary>补充尝试和期望（选填）</summary><div class="stack">'+field('attempt','试过什么','',true,0)+field('expected','想听什么建议','',true,0)+'</div></details>'+
 select('visibility','可见范围',{community:'社区展示',members:'仅成员（模拟）'},'community'):'')+(w?'':fileField)+
 '<small>仅保存在当前浏览器。请保留署名，避免上传隐私信息。</small>';
 form(root,help?'发求助':'晒作品',fields,'发布到本机',(v,image)=>{
  const created=Date.now(),id=kind+'-'+created;
  const common={id,created,title:v.title,image:w?.image||image,art:w?.art??null};
  if(!change(()=>help?s.helps.unshift({...common,mine:true,challenge:v.body,attempt:v.attempt,expected:v.expected,direction:v.direction,visibility:v.visibility,workId:w?.id,status:'waiting',feedback:[],versions:[],decisions:[],lesson:''}):s.showcase.unshift({...common,body:v.body,author:'me',comments:[]})))return;
  navigate('post/'+id,true);note('已保存在本机');
 });
}
function edit(){
 const p=people.me;
 form(sheet,'编辑资料',field('name','昵称','',false,1,p.name,12)+field('bio','个人简介','',true,0,p.bio,72)+select('face','头像',['小蓝','灰鼠','橘猫','卷发伙伴'],String(p.face)),'保存资料',v=>{
  if(change(()=>s.creatorCard={...v,face:Number(v.face)})){people.me=s.creatorCard;sheet.close();render(false);note('资料已更新')}
 });
}
function interaction(act,id){
 const key=decodeURIComponent(route[1]||''),h=s.helps.find(a=>a.id===key);
 const uid=()=>Date.now().toString();
 const finish=(fn,t)=>{if(!change(fn))return;sheet.close();render(false);note(t);window.dispatchEvent(new Event('curiolab:achievement-save'))};
 if(!h){
  if(act==='respond'&&works().some(w=>w.id===key))form(sheet,'写留言',field('body','想对作者说什么？','说说你注意到的细节',true),'保存留言',v=>finish(()=>{(s.workReplies[key]??=[]).push({...v,author:'me'})},'留言已保存在本机'));
  return;
 }
 if(!h.mine&&act==='respond'&&h.status!=='resolved'){
  const old=h.feedback.find(f=>f.id===id&&f.userWritten);
  form(sheet,'给建议',field('observation','我观察到','至少 4 字',true,4,old?.observation)+field('impact','我的感受','至少 4 字',true,4,old?.impact)+field('question','可以试试','提出一个小实验，至少 4 字',true,4,old?.question),'保存建议',v=>finish(()=>{
    if(old)Object.assign(old,v);else h.feedback.push({...v,id:'user-'+uid(),userWritten:true,author:'我的模拟反馈'});
    h.status='discussing';
  },'建议已保存在本机'));return;
 }
 if(!h.mine||h.status==='resolved')return;
 if(act==='simulate'&&!h.feedback.length)finish(()=>{
  h.feedback.push({id:'peer-'+uid(),author:'阿栗（模拟伙伴）',observation:'你已经说清了想解决的问题。',impact:'同时改动几处，可能很难看出哪一步最有用。',question:'保留原稿，只改一处，再把两版放在一起比较，怎么样？',demo:true});h.status='discussing';
 },'已添加一条预设建议');
 if(act==='decide'&&h.feedback.some(f=>f.id===id&&!f.userWritten)){
  const old=h.decisions.find(v=>v.feedbackId===id);
  form(sheet,'我的决定',select('accepted','是否尝试',{yes:'采纳，做个小实验',no:'暂不采纳'},old?.accepted===false?'no':'yes')+field('reason','理由','至少 4 字',true,4,old?.reason),'保存决定',v=>finish(()=>{
   h.decisions=h.decisions.filter(d=>d.feedbackId!==id);h.decisions.push({feedbackId:id,accepted:v.accepted==='yes',reason:v.reason});
  },'决定已保存'));
 }
 if(act==='version')form(sheet,'记录新版',field('description','这次改了什么？','说明修改和效果，至少 8 字',true,8)+fileField,'保存新版',(v,image)=>finish(()=>{
  const d=h.decisions.find(d=>d.accepted&&d.reason?.length>=4&&h.feedback.some(f=>!f.userWritten&&f.id===d.feedbackId));
  h.versions.push({...v,image,version:'V'+(h.versions.length+1),practiceFeedbackId:d?.feedbackId});
 },'新版已保存'));
 if(act==='resolve'&&h.versions.length)form(sheet,'标记解决',field('lesson','这次学到了什么？','写下经验，至少 8 字',true,8),'保存并解决',v=>finish(()=>{h.lesson=v.lesson;h.status='resolved'},'经验已保存'));
}
// History stores only UI state. Back restores tab, filter, keyword and list scroll.
const scrollBox=()=>matchMedia('(min-width:480px)').matches?app:document.scrollingElement;
function remember(){
 history.replaceState({...history.state,curio:true,q,scope,skill,searching,scroll:scrollBox().scrollTop},'');
}
function navigate(next,replace=false){
 if(sheet.open)sheet.close();
 remember();
 const depth=history.state?.depth||0;
 const data={curio:true,depth:replace?depth:depth+1};
 history[replace?'replaceState':'pushState'](data,'','#'+next);
 q='';scope=skill='all';searching=false;render();
}
function render(reset=true){
 const top=reset?0:scrollBox().scrollTop;
 path=location.hash.slice(1)||'feed/all';route=path.split('/');
 const [screen,id,sub]=route;
 if(screen==='person')profile(id,sub);
 else if(screen==='post'){try{detail(decodeURIComponent(id))}catch{missing()}}
 else if(screen==='new')create(id,sub);
 else home(id);
 scrollBox().scrollTop=top;
}
function restore(){
 if(sheet.open)sheet.close();
 const st=history.state||{};
 q=st.q||'';scope=st.scope||'all';skill=st.skill||'all';searching=!!st.searching;
 render();scrollBox().scrollTop=st.scroll||0;
}
function event(e){
 const b=e.target.closest('[data-do]');if(!b)return;
 const [act,id]=b.dataset.do.split(':');
 switch(act){
 case 'go':navigate(id);break;
 case 'back':if(history.state?.depth>0)history.back();else navigate('feed/all',true);break;
 case 'close':sheet.close();break;
 case 'tab':navigate('feed/'+id,true);break;
 case 'profile':navigate('person/'+route[1]+'/'+id,true);break;
 case 'scope':scope=id;render(false);remember();break;
 case 'reset':navigate('feed/all',true);break;
 case 'search':searching=!searching;q='';render(false);$('#query')?.focus();remember();break;
 case 'edit':edit();break;
 case 'save':if(change(()=>{s.savedProjects=s.savedProjects.includes(id)?s.savedProjects.filter(v=>v!==id):s.savedProjects.concat(id)}))render(false);break;
 case 'publish':
  modal('发布',go('new/work',ico('work')+'<span>晒作品<small>分享作品，听听大家的想法</small></span>','choice')+
  go('new/help',ico('help')+'<span>发求助<small>说说卡点，图片可选</small></span>','choice')+
  ext('collab-project-create.html',ico('project')+'<span>招伙伴<small>发起项目，邀请分工合作</small></span>','choice')+
  '<small>'+(portable?'单页演示中，招募与项目详情将打开小组原站，数据独立。':'发布内容只保存在当前浏览器。')+'</small>');break;
 case 'about':modal('社区约定','<p>先说说观察到的细节，再提出可尝试的建议。是否采纳由创作者决定。</p><p>使用他人素材请注明来源和署名。</p><small>本机原型，示例人物与互动为模拟内容，四幅示例插画由 AI 生成。没有账号或跨设备同步。</small>'+ext('collab-ai.html','预设 AI 助手'));break;
 default:interaction(act,id);
 }
}
root.addEventListener('click',event);sheet.addEventListener('click',event);
window.addEventListener('popstate',restore);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
if(portable)document.querySelectorAll('.mobile-nav-link').forEach(a=>{
 if(a.matches('[aria-current]')){a.href='#feed/all';a.onclick=e=>{e.preventDefault();navigate('feed/all',true)}}
 else{a.href=site+a.getAttribute('href');a.target='_blank';a.rel='noopener'}
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
restore();
})();
