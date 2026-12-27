/* Tanjiro continuation bridge. Shared site behavior is left untouched. */
(() => {
'use strict';
const page=document.body.dataset.page;
const cosMap=page==='map'&&new URLSearchParams(location.search).get('course')==='tanjiro';
if(page!=='index'&&!cosMap)return;
const D=VisualData,C=VisualCore;
if(!D||!C)return;
const ids=['tanjiro-makeup','tanjiro-scar','tanjiro-earrings','tanjiro-wig'];
const names=['眼妆','疤痕妆','花札耳饰','假发造型'];
const courses=ids.map(id=>D.courses.find(c=>c.id===id));
const root=document.getElementById('screen');
const layer=(name,scope=root)=>[...scope.querySelectorAll('[data-layer]')].find(n=>n.dataset.layer===name);
function link(node,href,label){if(!node)return;const a=document.createElement('a');a.style.cssText=node.style.cssText;a.style.textDecoration='none';a.style.color='inherit';a.className=node.className;a.append(...node.childNodes);a.href=href;a.setAttribute('aria-label',label);node.replaceWith(a);}
function refresh(){
 let store;try{store=C.normalize(JSON.parse(localStorage.getItem('curiolab:visual:v1')||'null'));}catch{store=C.empty();}
 C.splitTanjiroCourses(store);
 const states=courses.map(c=>C.progress(store,c.id));
 const counts=courses.map((c,i)=>c.steps.filter((_,s)=>states[i].steps[s]).length);
 const done=courses.map((c,i)=>C.complete(c,states[i]));
 const total=courses.reduce((n,c)=>n+c.steps.length,0),completed=counts.reduce((a,b)=>a+b,0);
 const started=courses.map((c,i)=>({i,date:states[i].updatedAt||''})).filter(x=>!done[x.i]&&x.date).sort((a,b)=>b.date.localeCompare(a.date));
 const active=started.length?started[0].i:Math.max(0,done.findIndex(v=>!v));
 const next=(i)=>{const c=courses[i],p=states[i],q={course:c.id};if(done[i])return C.route('map',q);if(!p.updatedAt&&!counts[i]&&!Object.values(p.materials).some(Boolean)&&!p.basicDone)return C.route('course',q);if(c.type==='makeup'&&c.needsBasics!==false&&p.level==='0'&&!p.basicDone)return C.route('basics',q);if(!c.materials.every(([id])=>p.materials[id]))return C.route('materials',q);if(!p.principles)return C.route('principles',q);return C.route('lesson',{...q,step:Math.max(0,c.steps.findIndex((_,s)=>!p.steps[s]))});};
 const home=root.querySelector('[data-action="home-continue"]');
 if(home){
  layer('星光主题 · 原创布艺配饰',home).textContent='灶门炭治郎 Cos 学习';
  layer('学院练习',home).textContent=names[active];
  layer('2 / 4',home).textContent=completed+' / '+total+' 步';
  layer('当前进度',home).style.width=(77*completed/total)+'px';
  const cover=layer('蓝色星光发夹',home).querySelector('img');if(cover){const role=D.roles.find(r=>r.id==='tanjiro');const portrait=document.createElement('div');const[x,y,w,h,iw,ih]=role.crop;portrait.setAttribute('role','img');portrait.setAttribute('aria-label','灶门炭治郎');portrait.style.cssText=`width:100%;height:100%;border-radius:10px;background-image:url('visual-assets/${role.image}');background-size:${iw/w*100}% ${ih/h*100}%;background-position:${x/(iw-w)*100}% ${y/(ih-h)*100}%`;cover.replaceWith(portrait);}
  link(home,'map.html?course=tanjiro','继续灶门炭治郎 Cos 学习');
 }
 if(cosMap){
  document.title='CurioLab 炭治郎 Cos 学习';
  layer('创作学院').textContent='Cos 学习过程';
  layer('星光主题配饰').textContent='灶门炭治郎';
  layer('创作任务  ·  Lv.2').textContent='角色 Cos';
  layer('设计一款有角色风格的布艺发夹，\n解锁从构思到制作的 4 个关卡。').textContent='眼妆、疤痕妆、配饰、假发造型';
  layer('已完成 2 / 4 关').textContent='已完成 '+completed+' / '+total+' 步';
  const old=['1. 设计构思','2. 缝制与组装','3. 材料裁剪','4. 作品优化'];
  old.forEach((label,i)=>{
   const card=layer(label);card.style.backgroundColor=i===active?'var(--theme-soft)':'var(--ui-surface)';
   card.style.gap='8px';card.innerHTML=`<img src="visual-assets/${courses[i].image}" alt="" style="width:43px;height:43px;object-fit:cover;border-radius:12px;flex:none"><div style="flex:1;min-width:0"><strong style="display:block;font-size:14px;color:#171D2A">${i+1}. ${names[i]}</strong><span style="font-size:11px;color:#505B6B">${counts[i]} / ${courses[i].steps.length} 步</span></div><span aria-hidden="true" style="font-size:18px;color:#17693D">${done[i]?'✓':'›'}</span>`;
   link(card,next(i),names[i]+'，'+counts[i]+'/'+courses[i].steps.length+'步');
  });
  const continueCard=root.querySelector('[data-action="map-continue"]');layer('继续学习',continueCard).textContent='继续'+names[active];link(continueCard,next(active),'继续'+names[active]);
  const back=root.querySelector('[data-action="academy-back"]');link(back,'index.html','返回主页');
  const hint=layer('进度提示');if(hint)hint.remove();
 }
}
refresh();
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
window.addEventListener('storage',event=>{if(event.key==='curiolab:visual:v1')location.reload();});
})();
