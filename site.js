(() => {
  const screen = document.getElementById('screen');
  if (!screen) return;
  const page = document.body.dataset.page;
  const links = new Map();
  const route = name => name.replace(/^[^?#]+/, path => path.endsWith('.html') ? path : path + '.html');
  const dest = value => typeof value === 'string' ? () => location.assign(route(value)) : value;
  function bind(node,target) {
    if (!node || !target) return;
    if (typeof target === 'string' && node.tagName === 'A') {
      node.href = route(target);
      return;
    }
    links.set(node,dest(target));
    if (!['BUTTON','A','INPUT'].includes(node.tagName)) {
      node.setAttribute('role','button');
      node.tabIndex=0;
    }
  }
  const layer = name => [...screen.querySelectorAll('[data-layer],[data-figma-name],[aria-label]')].find(n=>
    n.dataset.layer === name || n.dataset.figmaName === name || n.getAttribute('aria-label') === name);
  const labels = entries => Object.entries(entries).forEach(([label,next]) => bind(layer(label),next));
  function toast(message) {
    let previous=document.querySelector('.web-toast');
    if(previous)previous.remove();
    const notice=document.createElement('div');
    notice.className='web-toast';
    notice.setAttribute('role','status');
    notice.textContent=message;
    document.body.append(notice);
    setTimeout(()=>notice.remove(),2400);
  }
  function storage(key,value) {
    try {
      if (arguments.length>1) localStorage.setItem('curiolab:'+key,JSON.stringify(value));
      else return JSON.parse(localStorage.getItem('curiolab:'+key)??'null');
    } catch {}
    return value;
  }
  const actionRoutes = {
    'home-visual':'visual','home-continue':'map','home-challenge':'map',
    'academy-back':'academy','map-cut':'task','map-continue':'task','task-back':'map',
    'academy-hero':'visual','academy-course-orange':'visual','academy-course-yellow':'character',
    'academy-course-blue':'world?academy=1','academy-map':'map','academy-map-tab':'map','academy-ai':'ai',
    'ai-back':'academy','ai-community':'collab-home','community-detail':'collab-project?project=town','detail-back':'collab-home',
    'create-back':'index','create-workspace':'workspace','workspace-task':'tutorial','workspace-back':'index',
    'workspace-record':'records','task-ai':'ai',
  };
  const nav = {home:'index',academy:'academy',create:'create',community:'collab-home',collection:'collection'};
  function searchable(name,names) {
    const dialog = document.createElement('dialog');
    dialog.className = 'web-dialog';
    const form = document.createElement('form');
    form.method='dialog';
    const heading=document.createElement('h2');
    heading.textContent=name;
    const query=document.createElement('input');
    query.type='search';
    query.placeholder='输入关键词';
    query.setAttribute('aria-label','搜索关键词');
    const results=document.createElement('div');
    const close=document.createElement('button');
    close.textContent='关闭';
    close.type='submit';
    const update=()=>{
      results.replaceChildren();
      for (const [label,href] of Object.entries(names)) {
        if (!label.includes(query.value.trim())) continue;
        const link=document.createElement('a');
        link.textContent=label;link.href=route(href);
        results.append(link);
      }
      if (!results.childElementCount) results.textContent='没有匹配的内容';
    };
    query.addEventListener('input',update);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    form.append(heading,query,results,close);
    dialog.append(form);document.body.append(dialog);update();dialog.showModal();
    query.focus();
  }
  const search = {
    'academy-search':()=>searchable('搜索课程',{'视觉创作':'visual','角色创造':'character','世界构建':'world?academy=1','星光主题配饰':'map','材料裁剪':'tutorial','妆造基础':'makeup'}),
    'community-search':()=>searchable('搜索共创社区',{'空中小镇':'collab-project?project=town','校园奇幻短篇':'collab-project?project=school'}),
    'collection-search':()=>searchable('搜索作品与技能',{'星光发夹':'records','空中小镇':'world','我的世界':'world#list','原创角色':'character','蓝发 OC':'collection'}),
    'workspace-menu':()=>searchable('项目工作空间',{'制作清单':'workspace','创作过程记录':'records','阶段反馈':'feedback'}),
  };
  for(const node of screen.querySelectorAll('[data-action]')) {
    const key=node.dataset.action;
    const navKey=key.match(/(?:^|-)nav-(home|academy|create|community|collection)$/)?.[1];
    const target=actionRoutes[key] || search[key] || nav[navKey];
    if (target) bind(node,target);
  }
  function toggle(node,key,initial,option) {
    if (!node) return;
    const update = value => {
      node.setAttribute('aria-pressed',String(value));
      node.classList.add('choice-state');
      if (option) option(value);
    };
    update(storage(key)??initial);
    bind(node,()=>{
      const value=node.getAttribute('aria-pressed')!=='true';
      storage(key,value);update(value);
    });
  }
  for (const id of ['check1','check2','check3']) {
    toggle(screen.querySelector('[data-action="'+id+'"]'),id,id==='check1');
  }
  const startTask=screen.querySelector('[data-action="task-start"]');
  if(startTask){
    const update=()=>{const label=startTask.querySelector('[data-layer="开始任务"]');if(label)label.textContent='继续学习 · 视觉化教学';};
    if(storage('started'))update();
    bind(startTask,()=>{if(storage('started'))location.assign(route('tutorial'));else{storage('started',true);update();toast('材料裁剪任务已开始');}});
  }
  toggle(screen.querySelector('[data-action="detail-save"]'),'saved-town',false,value=>{if(value && document.activeElement?.dataset.action==='detail-save')toast('已收藏空中小镇');});
  const join=screen.querySelector('[data-action="detail-join"]');
  if(join){
    const update=()=>{const label=join.querySelector('[data-layer="加入共创"]');if(label)label.textContent='已加入共创';};
    if(storage('joined'))update();
    bind(join,()=>{storage('joined',true);update();toast('已加入《空中小镇》');});
  }

  if(page==='index')labels({'角色创造':'character','世界构建':'world','一起共创':'collab-home','热门共创':'collab-project?project=school','创作等级':'collection'});
  const flow=screen.dataset.flow;
  if(flow){
    const {back,next}=JSON.parse(flow);
    bind(screen.querySelector('[data-figma-name="页面标题栏"]')?.firstElementChild,back);
    const footer=screen.querySelector('[data-figma-name="底部操作"]');
    if(footer)bind(footer.firstElementChild,next[1]);
    labels({
      '继续已有的星光配饰课程':'map','在技能地图查看进度':'map',
      '操作演示和任务清单':'task','基础资源 · 星光配饰技能地图':'map','返回项目工作空间':'workspace',
      '回看我的创作过程':'records','妆造':'makeup','手工':'goal',
    });
    if(page==='feedback')bind(layer('附件操作'),()=>selectPhoto(layer('当前上传的布料与纸样')));
    if(page==='goal')bind(layer('已选参考图'),()=>selectPhoto(layer('已上传的星光发夹参考图')));
  }

  const lessonLinks={
    'cute-1':{'关闭或返回':'makeup','继续萌妹感 · 第 4–6 步':'cute-2','成男感 · 2 页':'masculine-1'},
    'cute-2':{'关闭或返回':'makeup','完成萌妹感基础教学':'makeup','萌妹感 · 6 步':'cute-1','成男感 · 2 页':'masculine-1'},
    'gojo-base-1':{'关闭或返回':'gojo-video','继续成男感 · 第 6–10 步':'gojo-base-2','萌妹感 · 6 步':'cute-1'},
    'gojo-base-2':{'关闭或返回':'gojo-base-1','开始学习 · 五条悟妆教':'gojo-guide','萌妹感 · 6 步':'cute-1'},
    'gojo-video':{'视频教程 · 返回':'gojo','开始学习 · 基础图解':'gojo-base-1'},
  };
  labels(lessonLinks[page]||{});
  function selectPhoto(target) {
    const upload=document.createElement('input');
    upload.type='file';upload.accept='image/*';
    upload.addEventListener('change',()=>{
      const chosen=upload.files[0];
      if(!chosen || !target)return;
      const image=target.tagName==='IMG'?target:target.querySelector('img');
      if(image)image.src=URL.createObjectURL(chosen);
      toast('已添加参考图');
    },{once:true});
    upload.click();
  }
  if(page==='create'){
    screen.querySelectorAll('[data-layer="项目信息"] [data-layer="输入内容"]').forEach((node,i)=>{
      const input=document.createElement('input');
      input.className='web-input';input.setAttribute('aria-label',i===0?'项目名称':'我想完成的作品');
      const name='project-field-'+i;
      input.value=storage(name)??node.textContent.trim();
      input.addEventListener('input',()=>storage(name,input.value));
      node.replaceChildren(input);
    });
    const fields=layer('创作基础')?.querySelectorAll('[data-layer^="用途="]');
    fields?.forEach((node,i)=>bind(node,()=>fields.forEach((x,j)=>{x.classList.add('choice-state');x.setAttribute('aria-pressed',String(i===j));})));
  }
  if(page==='workspace'){
    const project=storage('project-field-0');
    const label=layer('星光主题 · 布艺配饰');
    if(project && label)label.textContent=project;
  }
  if(page==='ai'){
    const field=layer('输入框');
    const send=layer('发送消息');
    const add=layer('添加参考图');
    if(field){
      const input=document.createElement('input');
      input.className='web-input';input.placeholder='继续提问…';input.setAttribute('aria-label','继续提问');
      field.replaceChildren(input);
      const submit=()=>{
        if(!input.value.trim())return;
        const response=document.createElement('div');
        response.className='web-card blue';
        response.textContent='已记录你的问题。你也可以去共创社区向同伴求助。';
        layer('问答与图片标注')?.append(response);input.value='';
      };
      input.addEventListener('keydown',event=>{if(event.key==='Enter')submit();});
      bind(send,submit);bind(add,()=>selectPhoto(layer('用户上传的眼睛草稿')));
    }
  }

  document.addEventListener('click',event=>{
    for(let node=event.target;node&&node!==document;node=node.parentNode){
      if(!links.has(node))continue;
      event.preventDefault();links.get(node)();return;
    }
  });
  document.addEventListener('keydown',event=>{
    if(!['Enter',' '].includes(event.key)||event.target.getAttribute('role')!=='button'||!links.has(event.target))return;
    event.preventDefault();links.get(event.target)();
  });
})();
