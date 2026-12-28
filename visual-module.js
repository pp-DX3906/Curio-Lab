/* Visual creation only: editable DOM, local state, no framework, no AI network calls. */
(() => {
'use strict';
const D=VisualData,C=VisualCore,KEY='curiolab:visual:v1';
const root=document.getElementById('visual-app'),page=document.body.dataset.visualPage;
const statusMarkup=document.querySelector('#visual-status')?.innerHTML
  || '<div class="v-status" aria-hidden="true"><span>9:41</span><span>▂▃▅　▰</span></div>';
const navigationMarkup=document.querySelector('#visual-navigation')?.innerHTML || '';
const params=new URLSearchParams(location.search);
if(!params.has('course')&&document.body.dataset.visualCourse)params.set('course',document.body.dataset.visualCourse);
if(!params.has('type')&&document.body.dataset.visualType)params.set('type',document.body.dataset.visualType);
const type=['makeup','accessory','styling'].includes(params.get('type'))?params.get('type'):'all';
let store,storageOK=true;
try{store=C.normalize(JSON.parse(localStorage.getItem(KEY)||'null'));}catch{store=C.empty();storageOK=false;}
if(C.splitTanjiroCourses(store)){try{localStorage.setItem(KEY,JSON.stringify(store));}catch{storageOK=false;}}
const esc=s=>String(s??'').replace(/\s*·\s*/g,' ').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const url=(p,q={})=>C.route(p,q), asset=p=>'visual-assets/'+p;
const course=D.courses.find(c=>c.id===params.get('course'))||(!params.has('course')?(D.courses.find(c=>c.role===params.get('role')&&c.type==='makeup')||D.courses[0]):null);
const role=D.roles.find(r=>r.id===params.get('role'))||(!params.has('role')?D.roles[0]:null);
const anime=D.animes.find(a=>a.id===params.get('anime'))||(!params.has('anime')?D.animes[0]:null);
const typeName={all:'全部',makeup:'妆容',accessory:'配饰',styling:'造型'};
const state=()=>C.progress(store,course.id);
const foundation=(c=course)=>D.foundations[c?.foundation||'male'];
const basics=()=>foundation().steps;
function teachingImage(item,alt){const src=asset(item.image);if(item.panel){const[x,y]=item.panel;return `<a href="${src}" target="_blank" rel="noopener" aria-label="打开完整图解"><div class="v-lesson-crop v-foundation-panel" role="img" aria-label="${esc(alt)}" style="background-image:url('${src}');background-size:300% 200%;background-position:${x*50}% ${y*100}%"></div></a>`;}if(item.crop){const[x,y,w,h,iw,ih]=item.crop;if(item.illustrationOnly)return `<div class="v-lesson-crop" role="img" aria-label="${esc(alt)}" style="aspect-ratio:${w}/${h};background-image:url('${src}');background-size:${iw/w*100}% ${ih/h*100}%;background-position:${x/(iw-w)*100||0}% ${y/(ih-h)*100||0}%"></div>`;return `<a href="${src}" target="_blank" rel="noopener" aria-label="打开完整参考图"><div class="v-lesson-crop" role="img" aria-label="${esc(alt)}" style="aspect-ratio:${w}/${h};background-image:url('${src}');background-size:${iw/w*100}% ${ih/h*100}%;background-position:${x/(iw-w)*100||0}% ${y/(ih-h)*100||0}%"></div></a>`;}return `<a href="${src}" target="_blank" rel="noopener" aria-label="打开完整参考图"><img class="v-lesson-image" loading="lazy" src="${src}" alt="${esc(alt)}"></a>`;}
function toast(message){document.querySelector('.v-toast')?.remove();const n=document.createElement('div');n.className='v-toast';n.setAttribute('role','status');n.textContent=message;document.body.append(n);setTimeout(()=>n.remove(),3500);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(store));storageOK=true;return true;}catch{storageOK=false;toast('浏览器未能保存。请先导出记录，勿关闭页面。');return false;}}
function patch(fn){const p=state();fn(p);p.updatedAt=new Date().toISOString();store.courses[course.id]=p;return save();}
function icon(name){const paths={home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',search:'M21 21l-6-6M17 10A7 7 0 1 1 3 10a7 7 0 0 1 14 0'};return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]||paths.star}"/></svg>`;}
const tag=(text,color='')=>`<span class="v-label ${color}">${esc(text)}</span>`;
const button=(text,href,kind='')=>`<a class="v-button ${kind}" href="${esc(href)}">${esc(text)} <span aria-hidden="true">→</span></a>`;
const field=(label,value,attrs='',textarea=false)=>`<label class="v-field">${esc(label)}${textarea?`<textarea ${attrs}>${esc(value)}</textarea>`:`<input ${attrs} value="${esc(value)}">`}</label>`;
const title=(a,b)=>`<div class="v-section-head"><h2>${esc(a)}</h2>${b||''}</div>`;
function portrait(r){let style=`background-image:url('${asset(r.image)}')`;if(r.crop){const[x,y,w,h,iw,ih]=r.crop;style+=`;background-size:${iw/w*100}% ${ih/h*100}%;background-position:${x/(iw-w)*100}% ${y/(ih-h)*100}%`;}return `<div class="v-portrait" role="img" aria-label="${esc(r.name)}人物头像" style="${style}"></div>`;}
function tutorialLink(c){return c.tutorialUrl?`<a class="v-source" href="${esc(c.tutorialUrl)}" target="_blank" rel="noopener noreferrer"><b>${esc(c.tutorialLabel||'小红书妆教原文 ↗')}</b></a>`:'';}
function sourceList(c){return `<details class="v-card"><summary><b>教程来源</b></summary>${c.sources.map(s=>`<a class="v-source" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(s.title)} ↗</b></a>`).join('')}</details>`;}
function courseCard(c){const r=D.roles.find(r=>r.id===c.role),a=D.animes.find(a=>a.id===r.anime),p=C.progress(store,c.id),done=Object.values(p.steps).filter(Boolean).length;return `<a class="v-course-card" href="${url('course',{course:c.id})}"><div class="v-course-cover ${c.type==='accessory'?'diagram':''}"><img src="${asset(c.image)}" alt="${esc(c.title)}课程示意" loading="lazy">${tag(c.tag)}</div><div class="v-course-info"><h3>${esc(c.title)}</h3><p>${esc(a.name)} ${esc(typeName[c.type])}</p>${done?`<p>已完成 ${done}/${c.steps.length} 步</p>`:''}</div></a>`;}
function guide(text,color='blue',ip='ip-base.png'){return `<aside class="v-banner ${color}"><img src="${asset(ip)}" alt="CurioLab 创作引导员"><div>${text}</div></aside>`;}
function shell(name,body,back=url('home')){
 document.title=`CurioLab ${name}`;
 root.innerHTML=`<div class="v-shell web-phone">${statusMarkup}<header class="v-top">${page==='home'?'<a class="v-icon-button" href="index.html" aria-label="返回网站首页">'+icon('home')+'</a>':`<a class="v-back" href="${esc(back)}" aria-label="返回上一层">‹</a>`}<h1>${esc(name)}</h1><a class="v-icon-button" href="${url('home')}#visual-search" aria-label="搜索角色与教程">${icon('search')}</a></header><main id="visual-content" class="v-body">${!storageOK?'<div class="v-error" role="status">浏览器存储暂不可用，本次进度可能无法保留。</div>':''}${body}</main>${course&&['lesson','basics','materials','principles'].includes(page)?`<a class="v-float-ai" href="${url('feedback',{course:course.id,step:params.get('step')||0,return:page})}"><img src="${asset('ip-think.png')}" alt="">卡住了？问一问</a>`:''}${navigationMarkup}</div>`;
}
function home(){const q=params.get('q')||'';shell('视觉创作',`<section class="v-hero"><h2>把喜欢的角色<br>带到现实里。</h2><span class="v-spark" aria-hidden="true">✦</span><img src="${asset('ip-base.png')}" alt="蓝发红眼镜创作引导员"></section><form class="v-search" id="visual-search" role="search">${icon('search')}<input name="q" type="search" value="${esc(q)}" placeholder="搜索动漫或角色" aria-label="搜索动漫、人物或制作教程"><button aria-label="提交搜索">搜索</button></form><a class="v-role-entry" href="${url('anime')}"><span class="v-entry-icon" aria-hidden="true">✦</span><strong>选择动漫角色</strong><span aria-hidden="true">→</span></a>${q?`<section id="search-results" aria-live="polite">${searchResults(q)}</section>`:''}<div class="v-pills"><a href="${url('map')}">继续学习 →</a><a href="${url('records')}">创作记录 →</a></div>`);}
function searchResults(q){const cs=C.search(D,q),ids=new Set([...D.roles.filter(r=>r.name.includes(q)).map(r=>r.id),...cs.map(c=>c.role)]),rs=D.roles.filter(r=>ids.has(r.id)),as=findAnime(q);return `${title('搜索结果')}${as.length?`<div class="v-draft">${as.map(a=>`<a class="v-card" href="${url('characters',{anime:a.id})}">${esc(a.name)} →</a>`).join('')}</div>`:''}${rs.length?`<div class="v-grid" style="margin-top:var(--space-12)">${rs.map(r=>`<a class="v-role-card" href="${url('character',{role:r.id})}">${portrait(r)}<div class="v-role-info"><b>${esc(r.name)}</b></div></a>`).join('')}</div>`:''}${!as.length&&!rs.length?'<div class="v-empty">未找到，试试其他关键词。</div>':''}`;}
const animeNameKey = name => name.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu, '');
const bangumiPath = (path, params={}) => 'api/bangumi/' + path + '?' + new URLSearchParams(params);
const staticBangumi = document.documentElement.dataset.bangumiAccess === 'static';
const animeCatalogData = () => import('./bangumi-browser.mjs?v=20261228-5');

function bangumiCover(id, directUrl) {
  if (directUrl) return posterCover(directUrl);
  const knownCover = D.bangumiCoverUrls[id];
  const lookup = 'https://api.bgm.tv/v0/subjects/' + id + '/image?type=medium';
  if (knownCover) return posterCover(knownCover,{fallback:lookup});
  return staticBangumi ? posterCover(lookup) : posterCover(bangumiPath('cover',{id}),{fallback:lookup});
}

function findAnime(query) {
  const needle = animeNameKey(query);
  return D.animes.filter(anime => animeNameKey(anime.name).includes(needle));
}

function animePoster(entry) {
  const cover = entry.image
    ? posterCover(asset(entry.image),{local:true})
    : bangumiCover(entry.bangumiId);
  return `<a class="v-poster" data-anime-id="${esc(entry.id)}" href="${url('characters',{anime:entry.id})}">${cover}<b>${esc(entry.name)}</b></a>`;
}

function posterCover(src, {local=false,fallback=''}={}) {
  const alternate = fallback ? ` data-cover-fallback="${esc(fallback)}"` : '';
  const image = src ? `<img data-poster-cover${alternate} src="${esc(src)}" alt="" loading="lazy" decoding="async">` : '';
  return `<span class="v-poster-placeholder${local ? ' v-poster-local' : ''}" aria-hidden="true">${image}</span>`;
}

function localAnimeFor(entry) {
  return D.animes.find(anime => anime.bangumiId === entry.id || animeNameKey(anime.name) === animeNameKey(entry.name));
}

function bangumiPosters(entries, excludeIds=new Set()) {
  return entries.map(entry => {
    if (!Number.isSafeInteger(entry.id) || entry.id <= 0 || typeof entry.name !== 'string') return '';
    const local = localAnimeFor(entry);
    if (local) return excludeIds.has(local.id) ? '' : animePoster(local);
    const cover = entry.hasCover ? bangumiCover(entry.id,entry.coverUrl) : posterCover();
    return `<a class="v-poster" href="https://bgm.tv/subject/${entry.id}" target="_blank" rel="noopener noreferrer">${cover}<b>${esc(entry.name)}</b></a>`;
  }).join('');
}

async function getBangumi(path, params, signal) {
  if (staticBangumi) return (await animeCatalogData()).browseBangumi(path,params,signal);
  try {
    const timeout = AbortSignal.timeout(4500);
    const response = await fetch(bangumiPath(path,params),{signal:signal ? AbortSignal.any([signal,timeout]) : timeout});
    if (!response.ok) throw Error('Bangumi unavailable');
    const result = await response.json();
    return Array.isArray(result.items) ? result.items : [];
  } catch (error) {
    if (signal?.aborted) throw error;
    return (await animeCatalogData()).readBangumiArchive(path,params);
  }
}

async function loadPopularAnime() {
  const grid = root.querySelector('#anime-popular .v-poster-grid');
  const status = root.querySelector('#anime-popular .v-muted');
  if (!grid || !status) return;
  try {
    grid.innerHTML = bangumiPosters(await getBangumi('popular'));
    status.textContent = grid.childElementCount ? '' : '暂时没有热门作品';
  } catch {
    status.textContent = '热门列表暂时无法加载';
  }
}

function animePage() {
  const categoryLinks = D.animeCategories.map(({id,label}) =>
    `<a href="#anime-category-${id}">${esc(label.split(' / ')[0])}</a>`).join('');
  const catalog = D.animeCategories.map(({id,label}) => {
    const heading = 'anime-category-' + id;
    const entries = D.animes.filter(anime => anime.category === id);
    return `<section class="v-anime-group" aria-labelledby="${heading}">
      <div class="v-section-head"><h2 id="${heading}">${esc(label)}</h2></div>
      <div class="v-poster-grid">${entries.map(animePoster).join('')}</div>
    </section>`;
  }).join('');
  shell('选择动漫',`
    <div class="v-anime-controls">
      <form class="v-search" id="anime-search" role="search">
        ${icon('search')}<input id="anime-query" type="search" placeholder="搜索动漫" aria-label="搜索动漫名称">
      </form>
      <nav class="v-anime-nav" aria-label="动漫分类">
        <a class="v-anime-popular-link" href="#anime-popular">热门</a>${categoryLinks}
      </nav>
    </div>
    <div class="v-anime-catalog" id="anime-list">${catalog}</div>
    <section class="v-anime-group v-hidden" id="anime-remote" aria-labelledby="anime-remote-title">
      <h2 id="anime-remote-title">Bangumi 搜索结果</h2><div class="v-poster-grid"></div>
    </section>
    <p id="anime-empty" class="v-muted v-hidden" role="status"></p>
    <section class="v-anime-group v-scroll-anchor" id="anime-popular" aria-labelledby="anime-popular-title">
      <div class="v-section-head"><h2 id="anime-popular-title">热门动漫</h2><a href="https://bgm.tv/" target="_blank" rel="noopener noreferrer">Bangumi</a></div>
      <div class="v-poster-grid"></div><p class="v-muted" role="status">正在加载热门动漫…</p>
    </section>
  `,url('home'));
  loadPopularAnime();
}

function charactersPage() {
  if (!anime) return invalid();
  const list = D.roles.filter(role => role.anime === anime.id);
  const body = list.length
    ? `<div class="v-grid">${list.map(role => `<a class="v-role-card" href="${url('character',{role:role.id})}">${portrait(role)}<div class="v-role-info"><b>${esc(role.name)}</b></div></a>`).join('')}</div>`
    : '<div class="v-empty">角色资料整理中</div>';
  shell(anime.name,body,url('anime'));
}

function characterPage(){if(!role)return invalid();const a=D.animes.find(a=>a.id===role.anime),t=type,cs=D.courses.filter(c=>c.role===role.id&&c.type===t),draft=store.drafts[role.id+'-'+t]||{};shell(role.name,`<div class="v-breadcrumb"><a href="${url('characters',{anime:a.id})}">${esc(a.name)}</a><span>›</span><span>${esc(role.name)}</span></div><section class="v-card v-character-head">${portrait(role)}<div>${tag(a.name,'blue')}<h2>${esc(role.name)}</h2></div></section><section><h2>想学习哪个部分？</h2><div class="v-pills v-part-options" aria-label="选择学习部分">${['makeup','accessory','styling'].map(x=>`<a class="${t===x?'selected':''}" href="${url('character',{role:role.id,type:x})}" ${t===x?'aria-current="page"':''}>${typeName[x]}</a>`).join('')}</div></section>${t==='all'?'':`<section>${title(t==='accessory'?'选择配饰':t==='makeup'?'角色妆容':'角色造型')}${cs.length?cs.map(courseCard).join('')+(t==='styling'?button('造型练习',url('practice',{role:role.id,type:'styling'}),'secondary'):''):t==='styling'?button('开始造型练习',url('practice',{role:role.id,type:'styling'}),'blue'):`<div class="v-empty"><b>教程整理中</b>${t==='makeup'?button('学习基础妆教',url('basics',{role:role.id}),'secondary'):''}</div>`}</section><details class="v-card"><summary><b>我的${esc(typeName[t])}目标</b></summary><form class="v-form" id="role-goal" data-role="${role.id}" data-type="${t}" style="margin-top:var(--space-12)">${field('我想完成什么',draft.goal||'','name="goal" maxlength="180" required',true)}${field('参考与笔记',draft.reference||'','name="reference" maxlength="500"',true)}<button class="v-button secondary">保存目标</button></form></details>`}`,url('characters',{anime:a.id}));}
function coursePage(){if(!course)return invalid();const r=D.roles.find(r=>r.id===course.role),a=D.animes.find(a=>a.id===r.anime),p=state(),level=p.level==='2'?'1':p.level||'0',accessory=course.type==='accessory',needsBasics=course.type==='makeup'&&course.needsBasics!==false;shell(accessory?'配饰制作':course.type==='styling'?'假发造型':'角色妆容',`<section class="v-card v-character-head">${portrait(r)}<div><h2>${esc(r.name)}</h2><p class="v-sub">${accessory?'花札耳饰':esc(course.makeupLabel)}</p></div></section>${accessory?`<img class="v-lesson-image" src="${asset(course.image)}" alt="花札耳饰示意"><section class="v-card"><h2>制作步骤</h2><div class="v-steps">${['整理材料','原理与注意事项','分步制作','保存作品'].map((text,i)=>`<div class="v-step-row"><b class="v-num">${i+1}</b><span>${text}</span></div>`).join('')}</div></section>`:needsBasics?`<section><h2>有妆造基础吗？</h2><div class="v-levels" aria-label="选择学习起点">${[['0','0 基础','先学基础教程'],['1','有基础','学习角色妆造']].map(([id,label,description])=>`<button type="button" class="v-level ${level===id?'selected':''}" data-level="${id}" aria-pressed="${level===id}"><span><b>${label}</b></span><span aria-hidden="true">${level===id?'✓':'›'}</span></button>`).join('')}</div></section>`:''}<div class="v-actions">${button(accessory||!needsBasics?'准备材料':level==='0'?'观看基础教程':'开始学习',url(needsBasics&&level==='0'?'basics':'materials',{course:course.id}),accessory?'yellow':'')}<button class="v-button secondary" data-favorite="${course.id}" aria-pressed="${store.favorites.includes(course.id)}">${store.favorites.includes(course.id)?'已收藏':'收藏课程'}</button></div><details class="v-card"><summary><b>学习目标</b></summary><form class="v-form" id="course-goal" style="margin-top:var(--space-12)">${field('我想完成什么',p.goal||'','name="goal" maxlength="200" required',true)}<label class="v-field">练习安排<select name="time">${['分次练习','先练一个步骤','完整做一遍'].map(x=>`<option ${x===p.time?'selected':''}>${x}</option>`).join('')}</select></label><button class="v-button secondary small">保存目标</button></form></details>${course.id==='tanjiro-makeup'?button('查看花札耳饰制作',url('character',{role:'tanjiro',type:'accessory'}),'secondary'):''}${course.referenceImages?`<section class="v-card"><h2>${course.type==='styling'?'发型参考':'角色妆容参考'}</h2>${tutorialLink(course)}${course.referenceImages.map((image)=>teachingImage({image},course.type==='styling'?'炭治郎假发造型参考':'炭治郎妆容对照')).join('')}</section>`:''}${course.scarReference?`<section class="v-card"><h2>额头伤疤</h2>${teachingImage(course.scarReference,'炭治郎额头伤疤细节')}${button('查看伤疤教程',url('lesson',{course:course.id,step:0}),'secondary')}</section>`:''}${sourceList(course)}`,url('character',{role:r.id,type:course.type}));}
function basicResources(){
 const topics=[['眼型与睫毛','male-basics/eye.png',['先对照睁眼后的眼尾方向，棕色少量加深眼窝，白色只用于局部提亮。','假睫毛先比对眼宽，取下后少量修剪两端。薄涂适用胶，按说明等待后固定中段与两端。','眨眼检查是否舒适、服帖；假睫毛为可选练习，不合适时不要勉强使用。']],['双眼皮与眉毛','male-basics/brow.png',['先按原有褶皱试放合适尺寸的贴片，少量调整后段的延伸；自然睁闭比贴片数量更重要。','标出眉头、眉峰与眉尾，用眉笔细边顺生长方向画短线，眉头轻、眉尾清晰。','用螺旋刷柔化颜色较重的位置，观察眉形是否与自己眼型协调。']]];
 const sweet=['橘粉打底，柔和扩大下眼缘的层次。','红棕轻勾卧蚕下缘，余粉加深眼窝。','米色局部提亮眼皮与卧蚕。','轻扫边界，让下眼缘与卧蚕阴影自然衔接。','根据自己的眼型选择自然睫毛，检查贴合与舒适度。','沿睫毛根部描线，微调眼尾与下睫毛。'];
 return `<section class="v-card"><h2>眼型、睫毛、双眼皮与眉毛</h2>${topics.map(([h,img,items])=>`<section class="v-source v-tutorial-step"><h3>${h}</h3><img class="v-lesson-image" loading="lazy" src="${asset(img)}" alt="${h}参考插画"><ol class="v-safe-list">${items.map(t=>`<li>${t}</li>`).join('')}</ol></section>`).join('')}</section><section class="v-card"><h2>拓展资源 萌妹感眼妆 6 步</h2>${sweet.map((t,i)=>`<section class="v-source v-tutorial-step"><h3>${i+1}. ${t}</h3><img class="v-lesson-image" loading="lazy" src="${asset('makeup/sweet-'+String(i+1).padStart(2,'0')+'.png')}" alt="萌妹感基础眼妆第 ${i+1} 步"></section>`).join('')}</section>`;
}
function basicsPage(){if(!course)return invalid();const standalone=params.has('role')&&!params.has('course'),p=state(),f=foundation(),steps=basics(),shota=course.foundation==='shota',r=D.roles.find(r=>r.id===course.role);shell(f.title,`${shota?`<section class="v-card"><h2>从萌妹妆调整为正太妆</h2><div class="v-steps">${f.adaptation.map((t,i)=>`<div class="v-step-row"><b class="v-num">${i+1}</b><span>${esc(t)}</span></div>`).join('')}</div></section>`:`<a class="v-video" href="${esc(D.video)}" target="_blank" rel="noopener noreferrer"><strong aria-hidden="true">▷</strong><b>观看基础视频 ↗</b></a>${basicResources()}`}<section class="v-card"><h2>基础图解 ${steps.length} 步</h2>${steps.map((step,i)=>`<section class="v-source v-tutorial-step"><h3>${i+1}. ${esc(step.title)}</h3>${teachingImage(step,`${f.title}第${i+1}步示意`)}<p class="v-reading">${esc(step.body)}</p><p>检查：${esc(step.check)}</p></section>`).join('')}</section><div><button class="v-button" data-finish-basics>下一步 →</button></div>`,standalone?url('character',{role:role?.id||r.id,type:'makeup'}):url('course',{course:course.id}));}
function materialsPage(){if(!course)return invalid();const p=state(),craft=course.type==='accessory';
 const photos={card:'visual-card.jpg',color:'visual-pencils.jpg',adhesive:'visual-glue.jpg',clip:'visual-earclip-parts.jpg',ruler:'visual-ruler.jpg',scissors:'visual-scissors.jpg'};
 const labels={card:['薄卡纸','2 张'],color:['铅笔、彩铅','红、黑、灰各 1 支'],adhesive:['胶棒、透明胶带','各 1 份'],clip:['耳夹、连接圈','各 2 个'],ruler:['尺子、纸样','各 1 份'],scissors:['剪刀、打孔器','各 1 把']};
 shell('材料清单',`<h2>${esc(course.title)}</h2><form class="v-material-list" id="materials-form">${['材料','工具'].map(group=>`<section class="v-card"><h3>${group}</h3>${course.materials.filter(m=>m[4]===group).map(([id,name,qty])=>{const [label,amount]=craft?labels[id]:[name,qty];return `<label class="v-material-row">${craft?`<img class="v-material-photo" src="${asset('materials/'+photos[id])+'?v=20261220-photo1'}" alt="${esc(label)}实物照片" loading="lazy">`:''}<span class="v-material-name"><b>${esc(label)}</b><span>${esc(amount)}</span></span><input type="checkbox" data-check="materials" data-key="${id}" ${p.materials[id]?'checked':''}></label>`;}).join('')}</section>`).join('')}</form><details class="v-card"><summary><b>缺少的材料</b></summary><form class="v-form" id="material-notes" style="margin-top:var(--space-12)">${field('材料备注',p.materialNotes||'','name="notes" maxlength="1000"',true)}<button class="v-button secondary small">保存</button></form></details><button class="v-button yellow" data-next-materials ${!course.materials.every(([id])=>p.materials[id])?'disabled':''}>准备好了，下一步 →</button>${craft?'<a class="v-photo-credit" href="visual-material-photos.html">图片来源</a>':''}`,url('course',{course:course.id}));}
function principlesPage(){if(!course)return invalid();const p=state(),craft=course.type==='accessory';const principles=course.principles||(craft?[['为什么先做纸样？','用同一张纸样描左右两片，能减少尺寸偏差。先用普通纸比比例，满意后再用正式材料。'],['轻量与刚度怎样平衡？','纸片过薄易弯，堆得太厚又会变重。先做单片试样，再决定是否补一层薄背衬。'],['为什么孔位要补强？','重量集中在连接孔附近，孔离边缘太近容易撕裂。增加局部补强，并用废料先试孔。'],['为什么要等胶干？','湿胶会让纸暂时变软，过早拉扯容易错位。按胶水说明等待，再做轻提和悬垂检查。']]:[['先结构，再颜色','观察眼头、眼尾与眉峰的相对位置。先用浅色确定走向，再决定是否加深。'],['少量叠加的意义','每次少量加色，退远看整体。清晰的轻重变化比一次涂得很重更容易调整。'],['为什么要睁眼检查？','闭眼画出的线条与睁眼可见的形状不同。以自己的眼型为依据，角色图是观察参考。']]);
 const notices=course.notices||(craft?['先做纸质练习版；塑料片、瞬间胶与喷漆属于另一条进阶路线，不混用教程。','剪裁放在桌面，打孔配合垫板；不手持纸片用尖物戳孔。需要工具协助时找成人。','佩戴配件选轻巧、光滑且适合自己的产品；不做穿耳操作。没有配件可先做挂件。','胶水与上色材料按标签使用；完全干燥后再试戴，不适就取下。']:['仅使用标明适用于对应眼周／眉睫部位的化妆产品；手工颜料和胶水不能用于眼周。','工具保持清洁，不共用直接接触眼部的用品；不在刺激或不适时继续练习。','本课不要求佩戴美瞳，也不教学自行穿戴隐形眼镜。','假睫毛、胶与卸妆用品按产品说明使用；不适时停止并清洁。']);
 shell(craft?'手工原理与注意事项':course.type==='styling'?'造型原理与注意事项':'妆造原理与使用说明',`${principles.map(([h,b,image],i)=>`<section class="v-card"><div class="v-step-row" style="padding-top:0"><b class="v-num">${i+1}</b><h3>${esc(h)}</h3></div>${image?`<img class="v-principle-image" src="${asset(image)}" alt="${esc(h)}漫画示意图">`:""}<p class="v-reading">${esc(b)}</p></section>`).join('')}<section class="v-card"><h2>动手前的注意事项</h2><ul class="v-safe-list">${notices.map(t=>`<li>${t}</li>`).join('')}</ul></section><div><button class="v-button" data-start-lesson ${!course.materials.every(([id])=>p.materials[id])?'disabled':''}>下一步 →</button>${!course.materials.every(([id])=>p.materials[id])?`<p class="v-muted">材料尚未核对完成，请<a href="${url('materials',{course:course.id})}">返回材料整理</a>。</p>`:''}</div>`,url('materials',{course:course.id}));}
function lessonPage(){if(!course)return invalid();const p=state();if(!C.canLearn(course,p)){shell('先完成准备',`${guide('请先完成基础学习、材料和注意事项。','yellow')}${course.type==='makeup'&&course.needsBasics!==false&&p.level==='0'&&!p.basicDone?button('完成'+foundation().title,url('basics',{course:course.id})):''}${button('返回材料整理',url('materials',{course:course.id}))}${button('查看原理与注意事项',url('principles',{course:course.id}),'secondary')}`,url('course',{course:course.id}));return;}
 const i=Math.max(0,Math.min(course.steps.length-1,Math.trunc(Number(params.get('step'))||0))),s=course.steps[i],done=Object.values(p.steps).filter(Boolean).length;
 shell(course.type==='accessory'?'配饰分步制作':course.type==='styling'?'假发造型练习':'角色妆教练习',`<div class="v-spread">${tag(`${i+1} / ${course.steps.length} ${course.type==='accessory'?'手工':course.type==='styling'?'造型':'妆教'}`,'yellow')}<a href="${url('map',{course:course.id})}" class="v-muted">学习地图 →</a></div><div><h2>${esc(s.title)}</h2><div class="v-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${course.steps.length}" aria-valuenow="${done}" aria-label="课程练习进度"><span style="width:${done/course.steps.length*100}%"></span></div></div>${s.sourceKind==='scar'?'':tutorialLink(course)}${s.change?tag('本步新增：'+s.change,'orange'):''}${teachingImage(s,s.title+'参考图')}<section class="v-card"><h3>操作步骤</h3><p class="v-reading" style="margin-top:var(--space-8)">${esc(s.body)}</p></section><div class="v-card" style="background:#dcf5e7"><h3>检查</h3><p class="v-reading">${esc(s.check)}</p></div><label class="v-field">练习笔记<textarea data-step-note="${i}" maxlength="1500">${esc(p.notes[i]||'')}</textarea></label><div class="v-actions"><button class="v-button" data-next-step="${i}">${course.steps.every((_,j)=>j===i||p.steps[j])&&!C.complete(course,p)?"完成课程":"下一步"} →</button>${i>0?button('回看上一步',url('lesson',{course:course.id,step:i-1}),'secondary'):''}${button('这个步骤卡住了',url('feedback',{course:course.id,step:i,return:'lesson'}),'blue')}</div>`,url('map',{course:course.id}));}
function recordForm(p,finish){return `<form class="v-card v-form" id="record-form"><h2>${finish?'保存最终成果':'保存自己的尝试'}</h2><p class="v-muted">照片可选，仅存本机，每张不超过 8 MB。</p><div class="v-photo-pair"><label>修改前／阶段照<input type="file" accept="image/jpeg,image/png,image/webp" name="before" aria-label="添加修改前照片"><img id="preview-before" class="v-hidden" alt="修改前照片预览"></label><label>修改后／成品照<input type="file" accept="image/jpeg,image/png,image/webp" name="after" aria-label="添加修改后照片"><img id="preview-after" class="v-hidden" alt="修改后照片预览"></label></div>${finish?'<input type="hidden" name="kind" value="final">':`<label class="v-field">记录类型<select name="kind"><option value="stage">阶段尝试</option>${C.complete(course,p)?'<option value="final">最终成果</option>':''}</select></label>`}${field(finish?'这次你做了什么尝试？（至少 4 个字）':'练习总结','','name="reflection" required minlength="4" maxlength="2000"',true)}<button class="v-button">${finish?'保存最终成果':'保存创作记录'}</button></form>`;}
function feedbackPage(){if(!course)return invalid();const p=state(),i=Math.max(0,Math.min(course.steps.length-1,Math.trunc(Number(params.get('step'))||0))),back=['lesson','basics','materials','principles','course'].includes(params.get('return'))?params.get('return'):'lesson';if(params.get('finish')==='1'&&C.complete(course,p)){
    shell('完成创作','<section class="v-card"><h2>'+esc(course.title)+'</h2><p class="v-muted">课程已完成 · 灵感萌芽已点亮</p></section>'+recordForm(p,true)+button('返回学习进度',url('map'),'secondary'),url('map'));
    return;
  }
  shell('AI 卡点与阶段记录',`<div>${tag('模拟反馈，未分析图片','yellow')}<h2 style="margin-top:var(--space-8)">问题反馈</h2><p class="v-sub">${esc(course.title)} ${esc(course.steps[i].title)}</p></div><form class="v-card v-form" id="feedback-form"><label class="v-field">我想检查什么<select name="issue">${(course.feedbackIssueOptions||(course.type==='accessory'?[['shape','左右尺寸／图案不一致'],['joint','孔位／连接处容易撕裂'],['weight','试戴偏重或不舒适']]:[['shape','眼型或左右方向不一致'],['joint','白色线条／毛流不清楚'],['weight','整体衔接与细节']])).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>${field('问题描述',p.question||'',`name="question" minlength="4" maxlength="1000" required`,true)}<button class="v-button blue">查看示例提示</button></form><section id="ai-response" class="v-hidden" aria-live="polite"></section>${recordForm(p,false)}<div class="v-actions">${button('返回当前学习位置',url(back,{course:course.id,step:i}),'secondary')}${button('查看我的创作过程',url('records',{course:course.id}),'secondary')}</div>`,url(back,{course:course.id,step:i}));}
const DBNAME='curiolab-visual-photos-v1';let dbPromise;
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open(DBNAME,1);req.onupgradeneeded=()=>req.result.createObjectStore('photos');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return dbPromise;}
async function photosWrite(entries){if(!entries.length)return;const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('photos','readwrite');for(const [id,blob]of entries)t.objectStore('photos').put(blob,id);t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});}
async function photoRead(id){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('photos').objectStore('photos').get(id);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function photosRemove(ids){if(!ids.length)return;const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('photos','readwrite');ids.forEach(id=>t.objectStore('photos').delete(id));t.oncomplete=resolve;t.onerror=()=>reject(t.error);});}
let objectURLs=[];
function revokeURLs(){objectURLs.forEach(URL.revokeObjectURL);objectURLs=[];}
window.addEventListener('pagehide',revokeURLs);
function recordsPage(){const selected=params.has('course')&&course?course.id:null;const items=D.courses.flatMap(c=>C.progress(store,c.id).records.map(r=>({...r,course:c}))).filter(r=>!selected||r.course.id===selected).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));shell('视觉创作记录',`<div class="v-spread"><div><h2>创作记录</h2></div><img style="width:58px" src="${asset('cat.png')}" alt="橘猫行动伙伴"></div><p class="v-muted">记录仅存本机，清理浏览器会丢失。</p><div class="v-pills"><a href="${url('records')}" class="${!selected?'selected':''}">全部记录</a>${D.courses.map(c=>`<a href="${url('records',{course:c.id})}" class="${selected===c.id?'selected':''}">${esc(c.title)}</a>`).join('')}</div>${items.length?`<div class="v-timeline">${items.map(r=>`<article class="v-card"><div class="v-spread">${tag(r.kind==='final'?'最终成果':'阶段尝试',r.kind==='final'?'green':'yellow')}<time class="v-muted">${esc(new Date(r.createdAt).toLocaleDateString('zh-CN'))}</time></div><h3 style="margin-top:var(--space-8)">${esc(r.course.title)}</h3><p style="margin-top:var(--space-8)">${esc(r.reflection)}</p>${r.question?`<details><summary class="v-muted">当时遇到的问题</summary><p>${esc(r.question)}</p></details>`:''}<div class="v-photo-pair" style="margin-top:var(--space-12)">${['before','after'].map(k=>r.photos?.[k]?`<div><span class="v-muted">${k==='before'?'修改前':'修改后'}</span><img data-photo-id="${esc(r.photos[k])}" alt="${k==='before'?'修改前':'修改后'}记录照片"></div>`:'').join('')}</div><div class="v-actions" style="margin-top:var(--space-12)">${r.kind==='final'?button('查看成果总结',url('result',{course:r.course.id}),'secondary small'):button('回到课程',url('map',{course:r.course.id}),'secondary small')}<button class="v-muted" data-delete-record="${esc(r.id)}" data-course-id="${r.course.id}">删除这条记录</button></div></article>`).join('')}</div>`:`<div class="v-empty"><img src="${asset('mouse.png')}" alt="灰鼠探索员"><b>还没有保存创作记录</b>${button('选择角色开始学习',url('anime',{type:'makeup'}),'yellow')}</div>`}<div class="v-actions"><button class="v-button secondary" data-export>导出目标、笔记与进度（JSON）</button><button class="v-button secondary" data-export-photos>导出照片备份（HTML）</button><p class="v-muted">JSON 不含照片。</p></div>`,url('home'));loadPhotos();}
async function loadPhotos(){for(const img of document.querySelectorAll('[data-photo-id]')){try{const blob=await photoRead(img.dataset.photoId);if(blob){const u=URL.createObjectURL(blob);objectURLs.push(u);img.src=u;}else img.replaceWith(document.createTextNode('照片已不可用'));}catch{img.replaceWith(document.createTextNode('当前浏览器无法读取照片'));}}}
function resultPage(){if(!course)return invalid();const p=state(),final=p.records.find(r=>r.kind==='final');if(!final){shell('成果待完成',`${guide('完成全部步骤并保存最终成果。','yellow')}${button('查看我的学习地图',url('map',{course:course.id}))}`,url('course',{course:course.id}));return;}
 const r=D.roles.find(r=>r.id===course.role);shell('我的视觉创作成果',`<section class="v-card" style="text-align:center;background:var(--theme-soft)"><div class="v-badge-large" aria-hidden="true">✦</div>${tag('本地记录','yellow')}<h2 style="margin-top:var(--space-12)">我完成了${esc(r.name)}的<br>${course.type==='accessory'?'配饰制作':esc(course.makeupLabel)+'练习'}！</h2></section><div class="v-card"><h3>这次学会的检查方法</h3><div class="v-pills" style="margin-top:var(--space-8)">${(course.skills||(course.type==='accessory'?['纸样对齐','孔位补强','轻量与舒适']:['眼型观察','分组毛流','整体衔接'])).map(t=>tag(t,'green')).join('')}</div></div>${final.reflection||Object.values(final.photos||{}).some(Boolean)?`<section class="v-card"><h3>我的完成心得</h3><p class="v-reading" style="white-space:pre-wrap;margin-top:var(--space-8)">${esc(final.reflection)}</p><div class="v-photo-pair">${['before','after'].map(k=>final.photos?.[k]?`<img data-photo-id="${esc(final.photos[k])}" alt="${k==='before'?'修改前':'最终作品'}照片">`:'').join('')}</div></section>`:''}<form id="relation-form" class="v-card v-form"><h2>关联到我的 Cos 计划</h2>${field('计划名称',p.project||`${r.name} 我的 Cos 计划`,'name="project" required maxlength="120"')}${field('这件成果的用途',p.purpose|| (course.type==='accessory'?'角色配饰／拍摄准备':course.type==='styling'?'假发造型方案':'角色妆造方案'),'name="purpose" required maxlength="150"')}<button class="v-button secondary">保存视觉模块内的关联</button></form><div class="v-actions">${button('用这份成果设计新角色','character.html?visual='+encodeURIComponent(final.id))}${button('回看全部创作过程',url('records',{course:course.id}),'yellow')}${button('打开现有项目工作空间','workspace.html?source=visual&course='+course.id,'secondary')}${button('打开现有图鉴','collection.html?source=visual&course='+course.id,'secondary')}</div>`,url('records',{course:course.id}));loadPhotos();}
function finishAction(c,p) {
  if(p.records.some(r=>r.kind==='final'))return button('查看我的成果总结',url('result',{course:c.id}),'yellow');
  if(!C.complete(c,p))return '';
  const earned=Object.values(store.courses).some(item=>item?.records?.some?.(r=>r.kind==='final'));
  return '<p class="v-reading">已点亮「灵感萌芽」。'+(earned?'写下这次的练习心得，保存作品。':'再写下练习心得，保存最终成果，点亮「灵感画师」。')+'</p>'+
    button(earned?'保存这次的最终成果':'完成创作，领取徽章',url('feedback',{course:c.id,step:c.steps.length-1,finish:1}),'yellow');
}
function mapPage(){const list=params.has('course')&&course?[course]:D.courses;const items=list.map(c=>{const p=C.progress(store,c.id),ready=C.canLearn(c,p),target=c.type==='makeup'&&c.needsBasics!==false&&p.level==='0'&&!p.basicDone?'basics':'materials';return `<section class="v-card"><h2>${esc(c.title)}</h2><p class="v-muted">${Object.values(p.steps).filter(Boolean).length}/${c.steps.length} 步完成 ${p.records.length} 条记录</p><div class="v-progress"><span style="width:${Object.values(p.steps).filter(Boolean).length/c.steps.length*100}%"></span></div><div class="v-steps">${c.type==='makeup'&&c.needsBasics!==false?`<a class="v-step-row ${p.basicDone?'done':''}" href="${url('basics',{course:c.id})}"><span class="v-num">${p.basicDone?'✓':'0'}</span><span>${esc(foundation(c).title)} ${p.level==='0'?'0 基础':'回看'}</span></a>`:''}<a class="v-step-row" href="${url('materials',{course:c.id})}"><span class="v-num">${c.materials.every(([id])=>p.materials[id])?'✓':'·'}</span>材料搜集与整理</a><a class="v-step-row" href="${url('principles',{course:c.id})}"><span class="v-num">${p.principles?'✓':'·'}</span>原理与注意事项</a>${c.steps.map((s,i)=>`<a class="v-step-row ${p.steps[i]?'done':''}" href="${url(ready?'lesson':target,{course:c.id,step:i})}"><span class="v-num">${p.steps[i]?'✓':i+1}</span><div>${esc(s.title)}</div></a>`).join('')}</div><div class="v-actions">${finishAction(c,p)}${button('查看课程与学习目标',url('course',{course:c.id}),'secondary small')}</div></section>`;});shell('我的学习进度',`${items.join('')}`,url('home'));}
function practicePage(){if(!role)return invalid();const t='styling',id=role.id+'-'+t,draft=store.drafts[id]||{};const prompts=['拆分发型、领口、主色和标志性配饰。','清点已有衣物与假发，整理可替代的组合。','试穿并拍照，调整比例与遮挡。','比较正面和侧面，记录舒适度与角色识别度。'];shell(`${role.name}造型`,`<div class="v-card v-character-head">${portrait(role)}<h2>${esc(role.name)}</h2></div>${D.courses.filter(c=>c.role===role.id&&c.type==='styling').map(courseCard).join('')}<section class="v-card"><h2>造型练习</h2>${prompts.map((x,i)=>`<div class="v-step-row"><b class="v-num">${i+1}</b><span>${x}</span></div>`).join('')}</section><form class="v-card v-form" id="practice-form" data-id="${id}">${field('我的目标',draft.goal||'','name="goal" required maxlength="180"',true)}${field('我的调整',draft.reflection||'','name="reflection" required maxlength="2000"',true)}<button class="v-button">保存练习</button></form>`,url('character',{role:role.id,type:t}));}
function invalid(){shell('内容未找到',`<div class="v-empty"><h2>这个角色或课程还未收录</h2>${button('返回视觉创作',url('home'))}</div>`,url('home'));}
function render(){revokeURLs();const pages={home,anime:animePage,characters:charactersPage,character:characterPage,course:coursePage,basics:basicsPage,materials:materialsPage,principles:principlesPage,lesson:lessonPage,feedback:feedbackPage,records:recordsPage,result:resultPage,map:mapPage,practice:practicePage};(pages[page]||invalid)();}
function syncChecks(){if(!course)return;const ready=course.materials.every(([id])=>state().materials[id]);for(const sel of ['[data-next-materials]','[data-start-lesson]']){const button=document.querySelector(sel);if(button)button.disabled=!ready;}}
const blobs={};
const pendingPhotos=new Set();
root.addEventListener('change',async event=>{
 const n=event.target;
 if(n.matches('[data-check]')&&course){const field=n.dataset.check;patch(p=>{if(n.dataset.key!=null)p[field][n.dataset.key]=n.checked;else p[field]=n.checked;});syncChecks();}
 if(n.matches('[data-step-note]'))patch(p=>{p.notes[n.dataset.stepNote]=n.value;});
 if(n.matches('input[type=file]')){const file=n.files[0],slot=n.name,preview=document.getElementById('preview-'+slot);delete blobs[slot];preview.classList.add('v-hidden');preview.removeAttribute('src');if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024){n.value='';return toast('请选择不超过 8 MB 的 JPG、PNG 或 WebP 图片。');}pendingPhotos.add(slot);const u=URL.createObjectURL(file);try{const img=new Image();img.src=u;await img.decode();if(n.files[0]!==file){URL.revokeObjectURL(u);return;}blobs[slot]=file;preview.src=u;preview.classList.remove('v-hidden');objectURLs.push(u);}catch{URL.revokeObjectURL(u);n.value='';toast('图片无法读取，请选择有效的图片文件。');}finally{pendingPhotos.delete(slot);}}
});
let animeSearchTimer;
let animeSearchRequest;
root.addEventListener('load', event => {
  if (event.target.matches?.('[data-poster-cover]')) event.target.classList.add('is-ready');
},true);
root.addEventListener('error', event => {
  const image = event.target;
  if (!image.matches?.('[data-poster-cover]')) return;
  const fallback = image.dataset.coverFallback;
  if (fallback) {
    delete image.dataset.coverFallback;
    image.src = fallback;
  } else {
    image.remove();
  }
},true);
root.addEventListener('input', event => {
  if (!event.target.closest('#anime-search')) return;
  const query = event.target.value.trim().slice(0,80);
  clearTimeout(animeSearchTimer);
  animeSearchRequest?.abort();
  const matches = new Set(findAnime(query).map(anime => anime.id));
  for (const group of root.querySelectorAll('#anime-list .v-anime-group')) {
    for (const poster of group.querySelectorAll('[data-anime-id]')) {
      poster.classList.toggle('v-hidden', !matches.has(poster.dataset.animeId));
    }
    group.classList.toggle('v-hidden', !group.querySelector('.v-poster:not(.v-hidden)'));
  }
  const popular = root.querySelector('#anime-popular');
  const navigation = root.querySelector('.v-anime-nav');
  const remote = root.querySelector('#anime-remote');
  const grid = remote.querySelector('.v-poster-grid');
  const status = root.querySelector('#anime-empty');
  popular.classList.toggle('v-hidden',!!query);
  navigation.classList.toggle('v-hidden',!!query);
  remote.classList.add('v-hidden');
  grid.replaceChildren();
  status.classList.add('v-hidden');
  if (!query) return;

  const request = new AbortController();
  animeSearchRequest = request;
  animeSearchTimer = setTimeout(async () => {
    status.textContent = '正在搜索 Bangumi…';
    status.classList.remove('v-hidden');
    try {
      const entries = await getBangumi('search',{q:query},request.signal);
      if (request.signal.aborted) return;
      grid.innerHTML = bangumiPosters(entries,matches);
      const hasRemote = grid.childElementCount > 0;
      remote.classList.toggle('v-hidden',!hasRemote);
      status.textContent = '未找到动漫';
      status.classList.toggle('v-hidden',hasRemote || matches.size > 0);
    } catch {
      if (request.signal.aborted) return;
      status.textContent = matches.size ? 'Bangumi 暂时无法访问，已显示目录结果。' : 'Bangumi 暂时无法访问，请稍后再试。';
    }
  },350);
});
root.addEventListener('submit',async event=>{
 const form=event.target;event.preventDefault();if(!form.checkValidity()){form.reportValidity();return;}
 const f=new FormData(form);
 if(form.id==='visual-search'){location.href=url('home',{q:String(f.get('q')).trim()});return;}
 if(form.id==='anime-search')return;
 if(form.id==='role-goal'){store.drafts[form.dataset.role+'-'+form.dataset.type]={...store.drafts[form.dataset.role+'-'+form.dataset.type],goal:f.get('goal'),reference:f.get('reference')};if(save())toast('角色目标已保存');}
 if(form.id==='course-goal'&&patch(p=>{p.goal=f.get('goal');p.time=f.get('time');}))toast('学习目标已保存');
 if(form.id==='material-notes'&&patch(p=>p.materialNotes=f.get('notes')))toast('材料整理已保存');
 if(form.id==='practice-form'){store.drafts[form.dataset.id]={...store.drafts[form.dataset.id],goal:f.get('goal'),reflection:f.get('reflection')};if(save())toast('练习已保存');}
 if(form.id==='relation-form'&&patch(p=>{p.project=f.get('project');p.purpose=f.get('purpose');}))toast('Cos 计划已保存');
 if(form.id==='feedback-form'){
  patch(p=>{p.question=f.get('question');});
  const craft=course.type==='accessory',issue=f.get('issue');const suggestions=craft?{shape:['把两片叠放，先标出差异最大的边。','只修改一侧的一小段，再重新叠放比较。','你的纸样和成品，哪一步开始出现偏差？'],joint:['先拿废料测试孔到边缘的距离。','只补强孔位附近，等胶干后再轻提。','先观察是纸被撕开，还是连接件没有闭合？'],weight:['先去掉非必要的背衬，比较手持重量。','检查耳夹压力与悬垂角度，不舒服就停止试戴。','保留角色识别图案，哪一层可以减少？']}:{shape:['睁眼正视，标出两侧眼尾方向的差异。','只调整较明显的一侧，拍照后再比较。','你想保留原图的线条，还是角色的整体神态？'],joint:['在练习纸上先画三组不同长度的白色短线。','上妆时先画一组，观察清晰度再增加。','这次的问题来自产品覆盖力，还是线条间距？'],weight:['将假发稍微分束，观察是否遮挡了眉眼。','对照正面和侧面照片，只选一处衔接微调。','如果不增加步骤，哪一处调整最能提升角色识别？']};
  const hints=course.feedbackHints||suggestions;const list=hints[issue]||hints.shape;const panel=document.getElementById('ai-response');panel.classList.remove('v-hidden');panel.innerHTML=`<div class="v-card" style="background:#dceaff">${tag('示例建议','blue')}<h2 style="margin-top:var(--space-8)">建议</h2>${list.map((s,i)=>`<label class="v-check"><input type="radio" name="suggestion" value="${i}" data-suggestion="${esc(s)}"><span>${esc(s)}</span></label>`).join('')}</div>`;
 }
 if(form.id==='record-form'){
  if(String(f.get('reflection')||'').trim().length<4)return toast('请写下至少 4 个字的练习心得。');
  if(pendingPhotos.size)return toast('图片正在读取，请稍后再保存。');
  const submit=form.querySelector('button[type=submit],button');submit.disabled=true;
  const id=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);const photos={};const entries=Object.entries(blobs).map(([slot,blob])=>{const key=id+'-'+slot;photos[slot]=key;return[key,blob];});
  try{await photosWrite(entries);if(f.get('kind')==='final'&&!C.complete(course,state()))throw Error('请先完成全部学习检查');const record={id,createdAt:new Date().toISOString(),kind:f.get('kind'),reflection:f.get('reflection'),question:state().question||'',suggestion:document.querySelector('[data-suggestion]:checked')?.dataset.suggestion||'',step:Number(params.get('step'))||0,photos};const saved=patch(p=>p.records.push(record));if(saved){window.dispatchEvent(new Event('curiolab:achievement-redirect'));location.href=url(record.kind==='final'?'result':'records',{course:course.id});}else{patch(p=>p.records=p.records.filter(r=>r.id!==id));await photosRemove(Object.values(photos));}}catch(error){toast('记录未保存：'+(error.message||'浏览器无法保存照片，请先去掉照片再试'));}finally{submit.disabled=false;}
 }
});
root.addEventListener('click',async event=>{
 const n=event.target.closest('button');if(!n)return;
 if(n.dataset.level!=null){patch(p=>p.level=n.dataset.level);coursePage();}
 if(n.dataset.favorite){const id=n.dataset.favorite;store.favorites=store.favorites.includes(id)?store.favorites.filter(x=>x!==id):[...store.favorites,id];if(save()){n.textContent=store.favorites.includes(id)?'已收藏课程':'收藏这门课程';n.setAttribute('aria-pressed',String(store.favorites.includes(id)));}}
 if(n.hasAttribute('data-finish-basics')){if(patch(p=>{p.basicDone=true;basics().forEach((_,i)=>p.basicSteps[i]=true);}))location.href=(params.has('role')&&!params.has('course'))?url('character',{role:role?.id||'gojo',type:'makeup'}):url('materials',{course:course.id});}
 if(n.hasAttribute('data-next-materials')&&course.materials.every(([id])=>state().materials[id]))location.href=url('principles',{course:course.id});
 if(n.hasAttribute('data-start-lesson')&&course.materials.every(([id])=>state().materials[id])){if(course.type==='makeup'&&course.needsBasics!==false&&state().level==='0'&&!state().basicDone){toast('0 基础请先完成基础练习，或在详情中选择已有基础。');return location.href=url('basics',{course:course.id});}if(patch(p=>p.principles=true))location.href=url('lesson',{course:course.id,step:0});}
 if(n.dataset.nextStep!=null){const i=Number(n.dataset.nextStep);if(!C.canLearn(course,state())||!Number.isInteger(i)||i<0||i>=course.steps.length)return;const note=root.querySelector('[data-step-note]');const wasDone=C.complete(course,state());
   if(!patch(p=>{
     p.steps[i]=true;
     if(note)p.notes[i]=note.value;
     if(C.complete(course,p))p.courseCompleted=true;
   }))return;
   const p=state();
   if(!wasDone&&C.complete(course,p)){
     window.dispatchEvent(new Event('curiolab:achievement-redirect'));
     location.href=url(p.records.some(r=>r.kind==='final')?'result':'feedback',{course:course.id,step:i,finish:1});
     return;
   }
   const next=i+1<course.steps.length?i+1:course.steps.findIndex((_,j)=>!p.steps[j]);
   location.href=url(next<0?'map':'lesson',{course:course.id,step:Math.max(next,0)});
 }
 if(n.dataset.deleteRecord){if(!confirm('删除这条本地记录及它的照片？此操作无法撤销。'))return;const cid=n.dataset.courseId,p=C.progress(store,cid),r=p.records.find(r=>r.id===n.dataset.deleteRecord);p.records=p.records.filter(r=>r.id!==n.dataset.deleteRecord);store.courses[cid]=p;if(save()){try{await photosRemove(Object.values(r?.photos||{}));}catch{toast('记录已删除，照片清理未完成。');}render();}}
 if(n.hasAttribute('data-export'))download('CurioLab-视觉创作记录.json',JSON.stringify(store,null,2),'application/json');
 if(n.hasAttribute('data-export-photos')){
  n.disabled=true;try{let body='<h1>CurioLab 视觉创作图文备份</h1>';for(const c of D.courses){for(const r of C.progress(store,c.id).records){body+=`<article><h2>${esc(c.title)}</h2><p>${esc(r.createdAt)}</p><p style="white-space:pre-wrap">${esc(r.reflection)}</p>`;for(const [slot,id]of Object.entries(r.photos||{})){const blob=await photoRead(id);if(blob){const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});body+=`<figure><figcaption>${slot==='before'?'修改前':'修改后'}</figcaption><img style="max-width:400px;width:100%" src="${data}" alt="记录照片"></figure>`;}}body+='</article>';}}download('CurioLab-视觉创作照片备份.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>视觉创作备份</title><body style="max-width:750px;margin:var(--space-24) auto;padding:var(--space-20);font-family:system-ui">'+body+'</body></html>','text/html');}catch{toast('照片导出失败，请检查浏览器存储。');}finally{n.disabled=false;}
 }
});
function download(name,text,mime){const b=new Blob([text],{type:mime}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
window.addEventListener('pageshow',e=>{
  if(e.persisted&&['map','feedback','lesson','result'].includes(page)){
    try{store=C.normalize(JSON.parse(localStorage.getItem(KEY)));if(page==='map'||page==='result')render();}catch{}
  }
});
try{render();}catch(error){root.innerHTML='<main class="v-card"><h1>页面暂时无法显示</h1><p>请返回入口重新选择；已有记录不会被自动清空。</p><a href="visual-home.html">返回视觉创作</a></main>';console.error(error);}
})();
