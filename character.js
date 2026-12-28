(() => {
  const key = 'curiolab:characters:v1';
  const prefix = 'character.html';
  const store = () => {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
  };
  const escaped = value => String(value ?? '').replace(/[&<>"']/g, item => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
  })[item]);
  const route = (id, step) => `${prefix}?${new URLSearchParams({oc:id})}#${step}`;
  const entryName = record => record.fields.name || '未命名角色';
  const row = record => `<a class="oc-row" href="${route(record.id,record.archived?'archive':'inspiration')}"><span><b>${escaped(entryName(record))}</b><small>${escaped(record.fields.identity || record.fields.theme || '原创角色')}</small></span><span class="oc-note">${record.archived?'已归档':'草稿'}</span></a>`;

  const collection = document.querySelector('[data-oc-collection]');
  if (collection) {
    const update = () => {
      const characters = Object.values(store()).filter(record => record.archived).sort((a,b) => b.updated - a.updated);
      const destination = collection.dataset.ocCollection;
      const matching = destination === 'all' ? characters : characters.filter(record => record.projects?.includes('world') || record.projects?.includes('collab'));
      const content = collection.querySelector('.oc-list');
      content.innerHTML = matching.length ? matching.map(row).join('') : destination === 'all' ? '<p>角色归档后会出现在这里。</p>' : '';
      if (destination !== 'all') collection.hidden = !matching.length;
    };
    update();
    window.addEventListener('pageshow',update);
  }

  const app = document.querySelector('[data-oc-module]');
  if (!app) return;
  const $ = selector => app.querySelector(selector);
  const all = selector => [...app.querySelectorAll(selector)];
  const panelNames = {home:'角色创造',inspiration:'角色灵感',profile:'OC 基础设定',look:'视觉形象设计',story:'角色故事',feedback:'反馈与完善',archive:'角色归档',relations:'人物关系图'};
  const steps = ['inspiration','profile','look','story','feedback','archive'];
  const nextLabels = ['填写基础设定','设计视觉形象','设计角色故事','检查设定一致性','查看并归档角色'];
  const requirements = [
    ['idea','theme','keywords'],['name','identity','personality','background'],
    ['appearance','costume','prop','visualTask'],['goal','motivation','event'],['revision'],
  ];
  const example = {
    theme:'空中小镇',keywords:'风铃、巡桥、怕高',idea:'住在云端却怕高的学徒，想用风铃找到一条更安全的回家路。',
    name:'岚栖',identity:'空中小镇的巡桥学徒',personality:'谨慎、好奇，不愿让别人独自冒险。',
    background:'小时候遇到过索桥断裂，从此怕高。修桥师阿藤收她为徒，教她辨认风声。',
    appearance:'短发、墨水沾在指尖，随身带着画满索桥的路线簿。',costume:'蓝灰短披肩、带黄色反光缝线的防风工作服。',
    prop:'听风铃，用细微的铃声判断横风。',visualTask:'画出巡桥短披肩的正侧面和风铃结构草图。',
    goal:'在雨季前标出一条老人和小孩也能走的安全路线。',
    motivation:'想让别人回家时不用经历自己遇到过的危险。',
    event:'警报响起时，她先疏散居民，再循着风铃的声音爬到断桥边救下学徒。',
    relationships:'阿藤教岚栖修桥，也是她最先愿意承认害怕的人。',
    color1:'#2f63a7',color2:'#f8c646',color3:'#e9eef7',
  };
  let records=store();
  let active=new URL(location.href).searchParams.get('oc');
  if(!Object.hasOwn(records,active ?? '')) active=null;
  let view='home';
  let promptIndex=0;
  let statusTimer;
  const footer=document.querySelector('[data-oc-footer]');
  const back=document.querySelector('.web-header .web-back');
  const heading=document.querySelector('.web-header h1');

  function notify(message) {
    const status=$('[data-oc-status]');
    status.textContent=message;status.hidden=false;
    clearTimeout(statusTimer);
    statusTimer=setTimeout(()=>status.hidden=true,2800);
  }
  function persist(record) {
    try { localStorage.setItem(key,JSON.stringify({...store(),[record.id]:record})); return true; }
    catch { notify('浏览器暂时无法保存角色，请检查存储空间后重试。');return false; }
  }
  // 只读取本机最终成果，链接不传照片或心得。
  const visualId=new URLSearchParams(location.search).get('visual');
  if (visualId && !active) {
    let result;
    try {
      const data=JSON.parse(localStorage.getItem('curiolab:visual:v1'));
      result=Object.values(data.courses).flatMap(c=>c.records||[]).find(r=>r.id===visualId && r.kind==='final');
    } catch {}
    const start=$('[data-oc-new]');
    if(!result) notify('未找到本机成果，仍可创建空白角色。');
    else {
      const use=start.cloneNode(false);
      use.removeAttribute('data-oc-new');
      use.textContent=result.photos?.after?'用最终照片和心得新建角色':'关联视觉成果并新建角色';
      start.before(use);
      use.onclick=async()=>{
        use.disabled=true;
        let file;
        if(result.photos?.after)try {
          file=await new Promise((resolve,reject)=>{
            const req=indexedDB.open('curiolab-visual-photos-v1');
            req.onupgradeneeded=()=>req.transaction.abort();
            req.onerror=req.onblocked=reject;
            req.onsuccess=()=>{
              const db=req.result;
              try {
                const photo=db.transaction('photos').objectStore('photos').get(result.photos.after);
                photo.onsuccess=()=>resolve(photo.result);
                photo.onerror=reject;
              } catch(e){reject(e)} finally {db.close()}
            };
          });
        } catch {}
        use.disabled=false;
        if(active||view!=='home')return;
        create(false,result);
        if(active&&file)await readSketch({files:[file]});
        else if(active)notify(result.photos?.after?'照片暂不可用，已保留成果关联。':'已关联视觉成果，可以继续完善灵感。');
      };
    }
  }
  function create(useExample=false,source=null) {
    active=globalThis.crypto?.randomUUID?.() || String(Date.now())+'-'+Math.random().toString(36).slice(2);
    records[active]={
      id:active, fields:useExample?{...example}:{}, sketch:'',archived:false,projects:[],updated:Date.now(),
      relations:useExample?[{name:'阿藤',label:'师徒',target:''}]:[],
    };
    if(source) {
      records[active].visualId=source.id;
      records[active].fields={idea:String(source.reflection||'').slice(0,300),visualSource:'visual'};
    }
    if(!persist(records[active])){delete records[active];active=null;return;}
    history.replaceState(null,'',route(active,'inspiration'));
    render();
  }
  function save(record=records[active]) {
    record.updated=Date.now();
    return persist(record);
  }

  function inspiration(fields) {
    const scene = fields.theme || '角色生活的地方';
    const detail = fields.keywords?.split(/[，、,\s]+/).filter(Boolean)[0] || 'TA最在意的东西';
    const groups=[
      [`在「${scene}」，这个角色每天做什么？`,`如果失去「${detail}」，TA会做出什么选择？`,'其他人初次见到TA时，会注意到哪个细节？'],
      [`「${scene}」有什么规矩，让TA很想打破？`,`谁会以完全不同的方式理解「${detail}」？`,'给角色一个不能立即解决的麻烦，TA会向谁求助？'],
      ['同一件事，角色在童年和现在会怎么处理？','写下一个与角色外表形成反差的习惯。',`如果「${detail}」能代表一次记忆，那会是什么？`],
    ];
    $('[data-oc-prompts]').innerHTML=groups[promptIndex%groups.length].map(question=>`<li>${escaped(question)}</li>`).join('');
  }
  function feedback(record) {
    const f=record.fields;
    const label=f.name || '这个角色';
    const checks=[
      ['外观与身份',f.identity && (f.costume || f.appearance),`试着说明一处服饰或外貌细节，怎样看出${label}的身份「${f.identity || '尚未填写'}」。`,'先补身份和一项外观细节，再考虑两者怎样关联。'],
      ['背景与性格',f.background && f.personality,'挑出一段关键经历，写一句它如何造成角色现在的习惯，再让这个习惯出现在故事里。','补一段成长经历和一项性格特点，试着写出两者的因果关系。'],
      ['目标与行动',f.goal && f.motivation && f.event,`当「${f.goal}」受阻时，这个动机还足以解释TA的选择吗？给角色一个有代价的选择。`,'补齐角色目标、行动动机和一次关键选择。'],
      ['人物关系',f.relationships || record.relations.length,'给已写下的人物一个具体行动，观察它是否改变主角的决定。','添加一位影响角色的人物，写下TA希望从对方那里得到什么。'],
    ];
    $('[data-oc-feedback]').innerHTML=checks.map(([title,ready,suggestion,missing])=>
      `<div><b>${title}</b><span class="oc-note">${ready?'可回看':'待补充'}</span><p>${escaped(ready?suggestion:missing)}</p></div>`).join('');
  }
  function summary(record) {
    const f=record.fields;
    const describe = columns => columns.filter(([,value])=>value).map(([label,value])=>`<div><dt>${label}</dt><dd>${escaped(value)}</dd></div>`).join('');
    const sections=[
      ['角色设定',[['主题',f.theme],['关键词',f.keywords],['灵感',f.idea],['身份',f.identity],['性格',f.personality],['背景',f.background]]],
      ['视觉设计',[['外貌',f.appearance],['服饰',f.costume],['道具',f.prop],['视觉任务',f.visualTask],
        ['关联练习',f.visualSource ? '视觉创作练习' : '']]],
      ['故事与修改',[['目标',f.goal],['动机',f.motivation],['关键经历',f.event],['人物关系',f.relationships],['修改计划',f.revision]]],
    ];
    const paint = [f.color1,f.color2,f.color3].filter(color => /^#[0-9a-f]{6}$/i.test(color || ''));
    $('[data-oc-summary]').innerHTML=`<section class="web-card oc-summary">
      <div class="oc-inline"><h2>${escaped(entryName(record))}</h2><span class="oc-note">${record.archived?'已归档':'草稿'}</span></div>
      ${record.sketch ? `<img class="oc-summary-sketch" src="${escaped(record.sketch)}" alt="角色草图">` : ''}
      ${paint.length ? `<div class="oc-palette" aria-label="角色配色">${paint.map(color=>`<span style="--swatch:${color}">${color}</span>`).join('')}</div>` : ''}
      ${sections.map(([title,columns])=>`<h3>${title}</h3><dl>${describe(columns)||'<div>待补充</div>'}</dl>`).join('')}
    </section>`;
  }

  function renderRelations(record) {
    const relations=record.relations;
    const form=$('[data-oc-rel-form]');
    const target=form.elements.target;
    target.innerHTML='<option value="">手动填写人物名称</option>'+
      Object.values(records).filter(other=>other.id!==record.id).map(other=>
        `<option value="${escaped(other.id)}">${escaped(entryName(other))}</option>`).join('');
    const nameOf = relation => relation.target && records[relation.target] ? entryName(records[relation.target]) : relation.name;
    const person = relation => relation.target && records[relation.target]
      ? `<a href="${route(relation.target,'archive')}">${escaped(nameOf(relation))}</a>`
      : `<span>${escaped(nameOf(relation))}</span>`;
    $('[data-oc-graph]').innerHTML=`<b class="oc-graph-center">${escaped(entryName(record))}</b>`+
      (relations.length ? `<div class="oc-graph-branches">${relations.map(relation=>
        `<div class="oc-branch"><small>${escaped(relation.label)}</small>${person(relation)}</div>`).join('')}</div>`
      : '<p>添加第一条关系后会在这里显示。</p>');
    $('[data-oc-rel-list]').innerHTML=relations.map((relation,i)=>
      `<div class="oc-row"><div><b>${escaped(nameOf(relation))}</b><small>${escaped(relation.label)}</small></div><button type="button" class="oc-link" data-oc-remove-rel="${i}">移除</button></div>`).join('');
    $('[data-oc-relation-name]').hidden=Boolean(target.value);
  }

  function render() {
    view=location.hash.slice(1);
    if(!Object.hasOwn(panelNames,view))view='home';
    if(!active && view!=='home') { history.replaceState(null,'',prefix);view='home'; }
    heading.textContent=panelNames[view];
    document.title='CurioLab · '+panelNames[view];
    all('[data-oc-view]').forEach(section=>section.hidden=section.dataset.ocView!==view);
    if(view==='home') {
      back.href='index.html';footer.innerHTML='';$('.oc-steps').hidden=true;
      const items=Object.values(records).sort((a,b)=>b.updated-a.updated);
      $('[data-oc-list]').innerHTML=items.length?items.map(row).join(''):'<p>创建角色后可在这里继续编辑。</p>';
      return;
    }
    const record=records[active];
    const index=steps.indexOf(view);
    const current=app.querySelector(`[data-oc-view="${view}"]`);
    current.querySelectorAll('input[type="text"], textarea, input[type="color"], select').forEach(field=>{
      if(!field.closest('form')) field.value=record.fields[field.name] ?? (field.type==='color'?field.defaultValue:'');
    });
    back.href=route(active,view==='relations'?'story':steps[index-1] || 'home');
    $('.oc-steps').hidden=view==='relations'||view==='archive';
    all('.oc-steps a').forEach((anchor,i)=>{
      anchor.href=route(active,steps[i]);
      if(i===index)anchor.setAttribute('aria-current','step');else anchor.removeAttribute('aria-current');
      const completed=requirements[i].map(key=>Boolean(record.fields[key]));
      anchor.classList.toggle('oc-done',i===0?completed.some(Boolean):completed.every(Boolean));
    });
    footer.innerHTML=view==='relations'?'<a class="web-cta yellow" href="#story">回到角色故事</a>':view==='archive'
      ? `<button type="button" data-oc-archive class="web-cta yellow">${record.archived?'保存更新并查看图鉴':'归档到我的图鉴'}</button>`
      : `<a class="web-cta yellow" href="#${steps[index+1]}">${nextLabels[index]}</a>`;
    if(view==='inspiration') { inspiration(record.fields);markTheme(record.fields.theme); }
    if(view==='look') {
      showSketch(record);
      if (record.fields.visualSource==='tutorial') current.querySelector('[name="visualSource"]').value='visual';
    }
    if(view==='feedback') feedback(record);
    if(view==='relations')renderRelations(record);
    if(view==='archive'){
      summary(record);
      all('[name="project"]').forEach(input=>input.checked=record.projects.includes(input.value));
    }
  }

  function markTheme(theme) {
    all('[data-oc-themes] button').forEach(button=>button.setAttribute('aria-pressed',String(button.value===theme)));
  }
  function showSketch(record) {
    const image=$('[data-oc-sketch]');
    image.hidden=!record.sketch;
    if(record.sketch)image.src=record.sketch;else image.removeAttribute('src');
    $('[data-oc-no-sketch]').hidden=Boolean(record.sketch);
    $('[data-oc-clear-sketch]').hidden=!(record.sketch);
  }
  async function readSketch(input) {
    const file=input.files[0];
    if (!file) return;
    const record=records[active];
    const url=URL.createObjectURL(file);
    try {
      const image=new Image();
      image.src=url;
      await image.decode();
      const ratio=Math.min(1,800/Math.max(image.naturalWidth,image.naturalHeight));
      const canvas=document.createElement('canvas');
      canvas.width=Math.round(image.naturalWidth*ratio);
      canvas.height=Math.round(image.naturalHeight*ratio);
      const context=canvas.getContext('2d');
      context.fillStyle='#ffffff';
      context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(image,0,0,canvas.width,canvas.height);
      const previous=record.sketch;
      record.sketch=canvas.toDataURL('image/jpeg',0.77);
      if(!save(record))record.sketch=previous;
      if(active===record.id)showSketch(record);
    } catch { notify('这张图片无法读取，请尝试 JPG 或 PNG。'); }
    finally { URL.revokeObjectURL(url);input.value=''; }
  }

  app.addEventListener('input',event=>{
    const input=event.target;
    if (!active || !input.name || input.closest('form') || ['file','checkbox'].includes(input.type)) return;
    records[active].fields[input.name]=input.value;
    save();
    if(input.name==='theme')markTheme(input.value);
    if(['theme','keywords'].includes(input.name))inspiration(records[active].fields);
  });
  app.addEventListener('change',event=>{
    const input=event.target;
    if(!active)return;
    if(input.name==='sketch')readSketch(input);
    if(input.name==='project'){
      records[active].projects=all('[name="project"]:checked').map(project=>project.value);
      if(save())notify('已保存项目关联');
    }
    if(input.name==='target')$('[data-oc-relation-name]').hidden=Boolean(input.value);
  });
  app.addEventListener('click',event=>{
    const target=event.target.closest('button');
    if(!target)return;
    if(target.matches('[data-oc-new],[data-oc-demo]')){create(target.hasAttribute('data-oc-demo'));return;}
    if(!active)return;
    const record=records[active];
    if(target.closest('[data-oc-themes]')){
      const field=$('[name="theme"]');
      field.value=target.value==='自定义'?'':target.value;
      field.dispatchEvent(new Event('input',{bubbles:true}));
      if(target.value==='自定义')field.focus();
    }
    if(target.hasAttribute('data-oc-prompt')){promptIndex++;inspiration(record.fields);}
    if(target.hasAttribute('data-oc-check')){feedback(record);notify('已更新一致性反馈');}
    if(target.hasAttribute('data-oc-clear-sketch')){record.sketch='';save();showSketch(record);}
    if(target.hasAttribute('data-oc-remove-rel')){record.relations.splice(Number(target.dataset.ocRemoveRel),1);save();renderRelations(record);}
  });
  app.addEventListener('submit',event=>{
    if(!event.target.matches('[data-oc-rel-form]')||!active)return;
    event.preventDefault();
    const form=event.target;
    const values=new FormData(form);
    const target=values.get('target');
    const name=target && records[target]?entryName(records[target]):values.get('person').trim();
    const label=values.get('relation').trim();
    if(!name || !label){notify('请填写人物名称和关系。');return;}
    const record=records[active];
    if(record.relations.some(relation=>(target?relation.target===target:relation.name===name)&&relation.label===label)){
      notify('这条人物关系已添加。');return;
    }
    record.relations.push({name,label,target});
    save();form.reset();renderRelations(record);
  });
  footer.addEventListener('click',event=>{
    if(!event.target.closest('[data-oc-archive]')||!active)return;
    const record=records[active];
    if(!record.fields.name?.trim()){notify('归档前请填写角色名称。');location.hash='profile';return;}
    const wasArchived=record.archived;
    record.archived=true;
    if(save()){window.dispatchEvent(new Event('curiolab:achievement-redirect'));location.assign('collection.html?v=5#original-characters');}else record.archived=wasArchived;
  });
  window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
  render();
})();
