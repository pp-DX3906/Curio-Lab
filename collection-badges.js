(() => {
  'use strict';
  const list = v => Array.isArray(v) ? v.filter(Boolean) : [];
  const values = v => Object.values(v || {}).filter(Boolean);
  const written = s => typeof s === 'string' && !!s.trim();
  function achievements(read) {
    const shelf = read('books');
    const hasBook = list(shelf?.books ?? shelf).some(b => written(b.title) && list(b.pages).some(p => {
      const image = Number.isInteger(p.image) ? shelf.images?.[p.image] : p.image;
      return typeof image === 'string' && /^data:image\/(jpeg|png|webp);base64,.+/i.test(image);
    }));
    const worlds = list(read('world:v1'));
    const visualStore = read('visual:v1');
    const visual = values(visualStore?.courses).flatMap(c => list(c.records))
      .filter(r => r.id && r.createdAt);
    const characters = values(read('characters:v1')).filter(c => c.archived && c.fields?.name);
    const collab = read('collab:v3');
    const helps = list(collab?.helps);
    const coached = helps.find(h => h.mine === false && list(h.feedback).some(f =>
      f.userWritten && [f.observation,f.impact,f.question].every(v=>written(v) && v.trim().length>=4)));
    const revised = helps.find(h => h.mine && list(h.versions).some(v =>
      written(v.description) && v.description.trim().length>=8 && v.practiceFeedbackId &&
      list(h.feedback).some(f=>f.id===v.practiceFeedbackId && !f.userWritten)));
    const helpLink = h => 'collab-help.html?id='+encodeURIComponent(h.id);
    const joined = values(collab?.projects).some(p =>
      [p.submission,...values(p.versions).flat()].some(s => s?.author === '我（本地创作者）' && s.time));
    const drawings = worlds.flatMap(w => list(w.sketches));
    const world = worlds.some(w => written(w.rule) && written(w.place) && (written(w.person) || list(w.cast).length));
    // 旧记录沿用学习地图的完整检查，不用固定步数猜测。
    const finished = values(visualStore?.courses).some(c=>c.courseCompleted===true) ||
      (visualStore?.courses && typeof VisualCore!=='undefined' && typeof VisualData!=='undefined' &&
        VisualData.courses.some(c=>VisualCore.complete(c,VisualCore.progress(visualStore,c.id))));
    const art = visual.some(r => r.kind === 'final');
    const oc = characters.length > 0;
    const source=worlds.find(w=>written(w.rule)&&written(w.place)&&(written(w.person)||list(w.cast).length));
    const linked=worlds.find(w=>list(w.cast).some(c=>c.id?.startsWith?.('oc:')));
    const worldURL=w=>w?.id?'world.html?world='+encodeURIComponent(w.id):'world.html';
    return [
      [0,'灵感画师','在视觉创作中保存一次「最终成果」。',art,art?'visual-records.html':'visual-home.html',art?'创作记录':'视觉创作'],
      [1,'角色造梦师','给角色起个名字，完成角色归档。',oc,characters[0]?.id?'character.html?oc='+encodeURIComponent(characters[0].id)+'#archive':'character.html',oc?'角色档案':'角色创造'],
      [2,'世界建筑师','在同一个世界里写下规则、添加地点，让一位居民登场。',world,worldURL(source),source?'世界档案':'世界构建'],
      [3,'共创伙伴','以自己的身份在共创项目中提交一版作品。',joined,'collab-home.html','共创社区'],
      [7,'好奇探险家','在视觉创作的同一条记录里留下问题和反思。',visual.some(r => written(r.question) && written(r.reflection)),'visual-records.html','视觉创作记录'],
      [8,'万物关联师','在影响关系图里写下一个影响，再从它出发推演下一层。',worlds.some(w => list(w.nodes).some(n => n.parent && written(n.text) && list(w.nodes).some(a => a.id === n.parent && !a.parent && written(a.text)))),'world.html','世界构建'],
      [4,'精益求精','在灵感画板里修改已有草图，保存新版时写下改动说明。',drawings.some(d => list(d).slice(1).some(v => v.id && written(v.note))),'world.html','世界构建'],
      [9,'跨界研究员','在一件作品中说明你如何用到两个领域的知识。'],
      [6,'灵感萌芽','完成任意一项创作：完成一门视觉课程、保存视觉最终成果、归档角色、保存世界草图、归档有设定的世界或完成基础设定、提交共创作品或保存含图片的作品书。',finished || joined || hasBook || art || oc || world || worlds.some(w=>w.done && written(w.name) && (written(w.rule)||written(w.idea))) || drawings.some(d => list(d).some(v => v.id)),'create.html','开始创作'],
      [10,'次元连接者','把自己创建的角色带进一个世界，示例角色不计入。',worlds.some(w => list(w.cast).some(c => typeof c.id === 'string' && c.id.startsWith('oc:') && c.id.length > 3)),worldURL(linked),linked?'世界档案':'世界构建'],
      [5,'故事收藏家','上传一张自己的作品，加入作品书并保存。仅自己可见也可以。',hasBook,'#my-artbooks','我的作品书'],
      [11,'小小策展人','首次布置自己的个人展厅。'],
      [12,'灵感助攻手','在别人的求助案例里练习反馈，写下具体观察、影响和一个可以尝试的小实验。',!!coached,coached?helpLink(coached):'collab-help.html?id=demo-role',coached?'反馈记录':'练习反馈'],
      [13,'蜕变进行时','发起自己的求助，选择一条模拟建议做实验，写下理由，再保存你的新版说明。',!!revised,revised?helpLink(revised):'collab-help.html?new=1',revised?'修改记录':'发起求助']
    ];
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = achievements; return; }

  const read = key => {
    try { return JSON.parse(localStorage.getItem(key === 'books' ? 'curiolab-books-v1' : 'curiolab:' + key)); }
    catch { return null; }
  };
  const target = document.querySelector('[data-layer="技能徽章"]');
  
  const key = 'badges:v1';
  const bar = document.createElement('button');
  bar.className = 'cb-profile';
  bar.type = 'button';
  if(target) document.querySelector('[data-layer="创作者身份"]').after(bar);
  const modal = document.createElement('dialog');
  modal.className = 'cb-dialog';
  modal.setAttribute('aria-labelledby','cb-title');
  document.body.append(modal);
  if(!target) modal.style.cssText='--page-gutter:24px;--section-gap:16px;--text-gap:8px;--icon-gap:4px;--space-12:12px;--space-16:16px';
  const icon = id => id>=12
    ? '<span aria-hidden="true" class="cb-icon" style="background-image:url(community-mascots.webp);background-size:200% 100%;background-position:'+(id===12?'left':'right')+' center"></span>'
    : '<span aria-hidden="true" class="cb-icon" style="background-position:'+ (id%3*50)+'% '+(Math.floor(id/3)*100/3)+'%"></span>';
  let data, worn, memory, warning = '';
  function refresh() {
    listIds(read('revealed:v1')).forEach(n=>seen.add(n));
    data = achievements(read);
    const prefs = memory || read(key) || {};
    worn = [...new Set(listIds(prefs.worn))].filter(id => data.some(d => d[0]===id && d[3])).slice(0,3);
    const recent = document.querySelector('[data-layer="最近获得的徽章"]');
    if (recent?.querySelector) {
      const history=read('badge-dates:v1') || {};
      const latest=data.filter(d=>d[3]).sort((a,b)=>(history[b[0]]?.time||0)-(history[a[0]]?.time||0))[0];
      const label=recent.querySelector('[data-layer="材料处理 · Lv.1"]');
      const tip=recent.querySelector('[data-layer="完成学院关卡可解锁更多技能徽章"]');
      if(label) label.textContent=latest?latest[1]:'灵感萌芽';
      if(tip) tip.textContent=latest?'轻点查看全部成就徽章':'完成第一件作品，点亮新手徽章';
      recent.onclick=()=>show();
    }
    const count = data.filter(d => d[3]).length;
    bar.innerHTML = '<b>成就徽章　'+count+' / '+data.length+'</b><span>'+worn.map(icon).join('')+'</span>查看 ›';
    bar.setAttribute('aria-label','查看成就徽章，已点亮'+count+'枚，佩戴中：'+(worn.map(id=>data.find(d=>d[0]===id)[1]).join('、')||'无'));
  }
  // Badge zero is a valid ID.
  function listIds(ids) { return Array.isArray(ids) ? ids.filter(Number.isInteger) : []; }
  const seen = new Set(listIds(read('revealed:v1')));
  const dates = read('badge-dates:v1') || {};
  function stamp(n, earned) {
    Object.assign(dates,read('badge-dates:v1')||{});
    if (!dates[n]) {
      dates[n] = {time:Date.now(),earned};
      try { localStorage.setItem('curiolab:badge-dates:v1',JSON.stringify(dates)); } catch {}
    }
    const date = new Date(dates[n].time);
    if (!Number.isFinite(date.getTime())) return '';
    return '<time class="cb-date">'+(dates[n].earned?'获得于 ':'首次记录于 ')+
      date.toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'})+'</time>';
  }
  function stage(n) {
    const colors=['#ffdc60','#81ffdf','#ff92ce','#94dfff','#ffab66','#cfadff'];
    const particles=(count,idle)=>Array.from({length:count},(_,i)=>{
      const a=2*Math.PI*(i+.25)/count;
      const r=idle?(.82+i%3*.055):(.87+i%4*.055);
      const style='--x:'+(Math.cos(a)*r*48).toFixed(2)+'%;--y:'+(Math.sin(a)*r*47).toFixed(2)+
        '%;--hue:'+colors[(i+n)%6]+';--wait:'+(idle?i*90:920+i%4*32)+'ms;--period:'+(2600+i%5*390)+'ms;--size:'+(idle?8+i%3*3:14+i%4*4)+'px';
      return '<i style="'+style+'">'+['✦','●','✧','✦','◆','✶'][i%6]+'</i>';
    }).join('');
    return '<button class="cb-stage" aria-label="重播徽章动效" data-replay="'+n+'">'+
      '<span class="cb-rays"></span><span class="cb-medal"><span class="cb-reverse"></span>'+
      [0,1,2,3,4].map(z=>'<span class="cb-edge" style="--z:'+(z*2-4)+'px"></span>').join('')+
      icon(n)+'</span><span class="cb-stars" aria-hidden="true">'+particles(18,false)+
      '</span><span class="cb-dust" aria-hidden="true">'+particles(10,true)+'</span></button>';
  }
  function show(id, mode='open') {
    refresh();
    const item = data.find(d => d[0] === id);
    const earnedNow = item?.[3] && !seen.has(id);
    const fullReveal = earnedNow || mode==='replay';
    modal.className = 'cb-dialog'+(item?.[3] ? ' cb-earned '+(fullReveal?'cb-first':mode==='wear'?'cb-still':'cb-short') : '');
    if (earnedNow) {
      seen.add(id);
      try { localStorage.setItem('curiolab:revealed:v1',JSON.stringify([...seen])); } catch {}
    }
    const close = '<button class="cb-close" aria-label="关闭">×</button>';
    if (!item) {
      modal.innerHTML = close+'<h2 id="cb-title">我的成就</h2><p>已点亮 '+data.filter(d=>d[3]).length+' / '+data.length+' 枚 · 最多佩戴 3 枚</p>'+
        ['创作','探索','成长','互助'].map((name,i) => {
          const group = data.slice(i*4,i*4+4);
          return '<h3>'+name+'成就　'+group.filter(d=>d[3]).length+'/'+group.length+'</h3><div class="cb-grid">'+group.map(([n,title,,earned,url]) =>
            '<button data-id="'+n+'" class="'+(earned?'':'cb-off')+'">'+icon(n)+title+'<small>'+(worn.includes(n)?'佩戴中':earned?(seen.has(n)?'已点亮':'新获得 ✦'):url?'未点亮':'即将开放')+'</small></button>').join('')+'</div>';
        }).join('')+'<p>根据本机现有创作记录点亮。删除记录可能影响徽章状态。</p>';
    } else {
      const [n,title,how,earned,url,dest] = item;
      const full = worn.length===3 && !worn.includes(n);
      modal.innerHTML = close+'<button class="cb-back">‹ 全部徽章</button><div class="cb-detail">'+(earned?stage(n):'<span class="cb-off">'+icon(n)+'</span>')+
        '<h2 id="cb-title">'+title+'</h2><b>'+(earned?(earnedNow?'✦ 新徽章已点亮':'已点亮 · 轻点徽章重播'):url?'还差一步？看看条件吧':'即将开放')+'</b>'+(earned?stamp(n,mode==='book'):'')+'<p>'+how+'</p>'+
        (earned?'<button class="cb-action" data-wear="'+n+'" '+(full?'disabled':'')+'>'+(full?'已佩戴 3 枚，请先摘下一枚':worn.includes(n)?'摘下徽章':'佩戴到我的图鉴')+'</button>':'')+
        (url?'<a href="'+url+'">'+(earned?'前往':'去')+dest+' ›</a>':'')+'</div>';
    }
    if (warning) modal.insertAdjacentHTML('beforeend','<p role="alert">'+warning+'</p>');
    if (!modal.open) modal.showModal();
    modal.scrollTop=0;
    modal.querySelector(item?'.cb-back':'.cb-close').focus({preventScroll:true});
  }
  modal.onclick = e => {
    const b = e.target.closest('button');
    if (!b) {
      if(e.target.closest('a')) modal.close();
      return;
    }
    if (b.hasAttribute('data-replay')) {
      const n=Number(b.dataset.replay);
      show(n,'replay');
      modal.querySelector('.cb-stage')?.focus({preventScroll:true});
      return;
    }
    if (b.classList.contains('cb-close') || b.classList.contains('cb-close-reward')) return modal.close();
    if (b.classList.contains('cb-back')) return show();
    if (b.hasAttribute('data-id')) return show(Number(b.dataset.id));
    const id = Number(b.dataset.wear);
    if (!data.some(d=>d[0]===id && d[3])) return;
    worn = worn.includes(id) ? worn.filter(n=>n!==id) : [...worn,id].slice(0,3);
    memory = {worn};
    try { localStorage.setItem('curiolab:'+key, JSON.stringify(memory)); memory=null; warning=''; }
    catch { warning='当前浏览器无法保存佩戴状态，刷新后会重置。'; }
    show(id,'wear');
  };
  if(target){
  target.querySelector('[data-layer="推荐"]').textContent='成就徽章';
  target.role='button';
  target.tabIndex=0;
  target.style.cursor='pointer';
  target.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();show();}};
  target.onclick=bar.onclick=()=>show();
  }
  // 只在成功保存后比较前后状态，旧作品不补发弹窗。
  const unlocked = () => achievements(read).filter(d=>d[3]).map(d=>d[0]);
  let prior = unlocked();
  const pendingKey = 'curiolab:reward-pending';
  function celebrate(ids) {
    refresh();
    const fresh = data.filter(d=>d[3] && ids.includes(d[0]) && !seen.has(d[0]));
    if (!fresh.length) return;
    const first = fresh.find(d=>d[0]===6) || fresh[0];
    const extra = fresh.filter(d=>d!==first).map(d=>d[1]);
    const open = () => {
      show(first[0]);
      if (extra.length) modal.querySelector('.cb-detail p').textContent='同时点亮了「'+extra.join('」「')+'」';
      const action=modal.querySelector('.cb-action');
      action.outerHTML='<button class="cb-action cb-close-reward">继续创作</button>';
      const link=modal.querySelector('.cb-detail a');
      if (link && fresh.some(d=>d[0]===1)) {
        link.href='world.html#origin';
        link.textContent='带角色去创造世界 ›';
      } else if (link && fresh.some(d=>d[0]===2)) {
        link.href='collab-help.html?new=1&world=1';
        link.textContent='为世界设定征求建议 ›';
      } else link?.remove?.();
    };
    if (target || document.querySelector('link[href*="collection-badges.css"]')) return open();
    const css=document.createElement('link');
    css.rel='stylesheet';
    css.href='collection-badges.css?v=3';
    css.onload=open;
    document.head.append(css);
  }
  function saved(e) {
    const now=unlocked();
    const ids=now.filter(n=>!prior.includes(n) && !seen.has(n));
    prior=now;
    if (!ids.length) return;
    ids.forEach(n=>stamp(n,true));
    if(e?.type==='curiolab:achievement-redirect'){
      try {sessionStorage.setItem(pendingKey,JSON.stringify(ids));return;} catch {}
    }
    if(target) celebrate(ids); else setTimeout(()=>celebrate(ids),0);
  }
  window.addEventListener('curiolab:achievement-save',saved);
  window.addEventListener('curiolab:achievement-redirect',saved);
  window.addEventListener('curiolab:book-saved',saved);
  window.addEventListener('pageshow',()=>{prior=unlocked();refresh();});
  window.addEventListener('storage',()=>{prior=unlocked();refresh();});
  refresh();
  try {
    const ids=JSON.parse(sessionStorage.getItem(pendingKey));
    sessionStorage.removeItem(pendingKey);
    if (Array.isArray(ids)) celebrate(ids);
  } catch {}
})();
