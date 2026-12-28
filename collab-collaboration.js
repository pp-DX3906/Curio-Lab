(() => {
  'use strict';
  const store = window.CurioCollabState;
  if (!store) return;
  const state = store.state;
  const seeds = window.CurioCollabData?.projects || [];
  const all = () => [...seeds, ...state.customProjects];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const directionTag = direction => {
    const tag = el('span', 'collab-tag', direction);
    tag.dataset.direction = direction;
    return tag;
  };
  const btn = (cls, text, fn) => { const n = el('button', cls, text); n.type = 'button'; if (fn) n.addEventListener('click', fn); return n; };
  let timer;
  const toast = text => { const n = $('#collab-toast'); if (!n) return; n.classList.remove('error'); n.textContent = text; n.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => n.classList.remove('show'), 2800); };
  const save = () => { if (!store.save()) { toast('本地空间不足，请减少图片或记录。本次内容尚未保存。'); clearTimeout(timer); timer = setTimeout(() => $('#collab-toast')?.classList.remove('show'), 6000); return false; } return true; };
  const dialog = content => { const d = $('#collab-dialog'); d.replaceChildren(); const close = btn('collab-dialog-close', '×', () => d.close()); close.setAttribute('aria-label', '关闭'); d.append(close, content); d.showModal(); return d; };
  const label = (text, input) => { const l = el('label', '', text); l.append(input); return l; };
  const textInput = (name, value = '', area = false) => { const n = el(area ? 'textarea' : 'input'); n.name = name; n.value = value; n.maxLength = area ? 400 : 180; return n; };
  const imagePicker = (preview, callback) => {
    const input = el('input'); input.type = 'file'; input.accept = 'image/*'; input.hidden = true;
    input.addEventListener('change', () => {
      const file = input.files[0]; if (!file) return;
      if (!file.type.startsWith('image/')) { toast('请选择图片文件'); return; }
      if (file.size > 8 * 1024 * 1024) { toast('图片请小于 8MB'); return; }
      const reader = new FileReader();
      reader.onload = () => { const img = new Image(); img.onload = () => { const scale = Math.min(1, 1000 / img.width); const c = document.createElement('canvas'); c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); const data = c.toDataURL('image/jpeg', .78); preview.replaceChildren(); const p = el('img'); p.src = data; p.alt = '本地草稿预览'; preview.append(p); callback(data); }; img.onerror = () => toast('无法读取图片'); img.src = reader.result; };
      reader.onerror = () => toast('图片读取失败'); reader.readAsDataURL(file);
    });
    return input;
  };
  function setupHome() {
    let projectTab = 'discover', helpTab = 'all';
    const mode = name => { $$('[data-collab-mode]').forEach(n => { n.classList.toggle('active', n.dataset.collabMode === name); n.setAttribute('aria-selected', String(n.dataset.collabMode === name)); }); $('#collab-help-home').hidden = name !== 'help'; $('#collab-projects-home').hidden = name !== 'projects'; };
    $$('[data-collab-mode]').forEach(n => n.addEventListener('click', () => mode(n.dataset.collabMode)));
    $$('[data-project-tab]').forEach(n => n.addEventListener('click', () => { projectTab = n.dataset.projectTab; $$('[data-project-tab]').forEach(x => { x.classList.toggle('active', x === n); x.setAttribute('aria-selected', String(x === n)); }); renderProjects(); }));
    $$('[data-help-tab]').forEach(n => n.addEventListener('click', () => { helpTab = n.dataset.helpTab; $$('[data-help-tab]').forEach(x => { x.classList.toggle('active', x === n); x.setAttribute('aria-selected', String(x === n)); }); renderHelps(); }));
    function renderHelps() {
      const list = $('#collab-help-list'); list.replaceChildren();
      const items = state.helps.filter(h => helpTab === 'all' || h.mine);
      $('#collab-help-count').textContent = state.helps.filter(h => h.mine).length || '';
      if (!items.length) { const empty = el('section', 'collab-card collab-empty'); empty.append(el('h3', '', helpTab === 'mine' ? '还没有我的求助' : '还没有求助'), el('p', '', '从一个具体创作卡点开始，不需要先加入项目。')); list.append(empty); }
      items.forEach(h => { const card = el('article', 'collab-card collab-help-card'); const top = el('div', 'collab-section-heading'); top.append(directionTag(h.direction), el('span', 'collab-demo-badge', { waiting: '待反馈', discussing: '讨论中', resolved: '已解决' }[h.status])); card.append(top, el('h3', '', h.title), el('p', '', h.challenge)); const foot = el('div', 'collab-project-footer'); foot.append(el('span', '', `${h.feedback.length} 条反馈 · ${h.mine ? '我的本地求助' : '模拟社区求助'}`), btn('collab-arrow-link', '查看并回应 →', () => location.href = `collab-help.html?id=${h.id}`)); card.append(foot); list.append(card); });
    }
    function renderProjects() {
      const list = $('#collab-project-list'); list.replaceChildren();
      const q = ($('#collab-search').value || '').trim().toLowerCase();
      const filter = $('.collab-filters .active')?.dataset.filter || 'all';
      const items = all().filter(p => {
        const data = state.projects[p.id] || {};
        if (projectTab === 'joined' && !data.joined) return false;
        if (projectTab === 'owned' && !p.custom) return false;
        return (filter === 'all' || p.tags.includes(filter) || Object.keys(p.roles).includes(filter)) && `${p.title}${p.subtitle}${p.tagText}${Object.values(p.roles).flatMap(r => [r.name, ...r.skills]).join('')}`.toLowerCase().includes(q);
      });
      if (!items.length) { const empty = el('section', 'collab-card collab-empty'); empty.append(el('h3', '', '这里暂时没有项目'), el('p', '', projectTab === 'owned' ? '可以发布一个本地模拟招募，表单会保存在本机。' : '换个关键词，或先提交一个合作申请。')); list.append(empty); }
      items.forEach(p => {
        const d = state.projects[p.id] || {}; const card = el('article', 'collab-card collab-project-card'); const cover = el('div', 'collab-project-image'); const img = el('img'); img.src = p.image; img.alt = `${p.title}项目封面`; const saved = state.savedProjects.includes(p.id); const mark = btn('collab-save', '', () => { state.savedProjects = saved ? state.savedProjects.filter(id => id !== p.id) : [...state.savedProjects, p.id]; save(); renderProjects(); }); mark.setAttribute('aria-label', saved ? `取消收藏${p.title}` : `收藏${p.title}`); mark.setAttribute('aria-pressed', String(saved)); mark.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4Z"/></svg>'; cover.append(img, el('span', 'collab-tag green', p.people >= p.capacity ? '招募已满' : p.remaining), mark); card.append(cover);
        const content = el('div', 'collab-project-content'); content.append(el('h3', '', `《${p.title}》`), el('p', '', p.subtitle)); const info = el('div', 'collab-project-info'); info.append(el('span', '', p.stage), el('span', '', `${p.people}/${p.capacity} 位成员`), el('span', '', `团队基线 ${p.progress}%`)); content.append(info);
        const status = d.joined ? '已加入' : { pending: '申请待确认', draft: '申请草稿', supplement: '待补充申请', rejected: '可重新申请' }[d.applicationStatus] || '可申请分工';
        const foot = el('div', 'collab-project-footer'); foot.append(el('span', 'collab-demo-badge', p.custom ? '我的本地招募' : status));
        const go = btn('collab-arrow-link', d.joined ? '进入工作空间 →' : '查看项目 →', () => { state.currentProject = p.id; save(); location.href = `collab-${d.joined ? 'workspace' : 'project'}.html?project=${p.id}`; }); foot.append(go); content.append(foot);
        if (p.custom) content.append(btn('collab-text-button', '编辑我的招募', () => location.href = `collab-project-create.html?edit=${p.id}`));
        card.append(content); list.append(card);
      });
    }
    $$('.collab-filters button').forEach(n => n.addEventListener('click', () => { $$('.collab-filters button').forEach(x => { x.classList.toggle('active', x === n); x.setAttribute('aria-pressed', String(x === n)); }); renderProjects(); }));
    $('#collab-search').addEventListener('input', renderProjects);
    $('#collab-home-ai').href = `collab-ai.html?project=${state.currentProject}`;
    renderHelps(); renderProjects();
  }
  function helpForm() {
    const form = el('form', 'collab-form'); form.append(el('h2', '', '发布一个具体的学习求助'), el('p', 'collab-local-note', '无需加入项目，图片可选；所有内容只保存在当前浏览器。'));
    const fields = {};
    [['title', '求助标题', '例如：怎样让居民一眼看出在港口工作？'], ['challenge', '具体卡点', '我已经做到了什么，现在哪里不清楚？'], ['attempt', '已尝试的方法', '我试过哪些办法，结果怎样？'], ['expected', '希望获得什么帮助', '希望伙伴重点观察或讨论什么？']].forEach(([key, text, placeholder], i) => { const input = textInput(key, '', i > 0); input.placeholder = placeholder; input.required = true; fields[key] = input; form.append(label(text, input)); });
    const direction = el('select'); ['视觉创作', '角色创造', '世界构建'].forEach(v => direction.append(el('option', '', v))); form.append(label('创作方向', direction));
    const visibility = el('select'); visibility.append(el('option', '仅项目成员', 'members'), el('option', '社区展示（模拟）', 'community')); form.append(label('公开范围', visibility));
    const preview = el('div', 'collab-upload-preview', '可选：选择一张原创或有授权的草稿'); let image = null; const picker = imagePicker(preview, data => image = data); form.append(preview, btn('collab-upload-button', '选择本地图片（可选）', () => picker.click()), picker);
    const error = el('p', 'collab-form-error'); const submit = btn('collab-button orange', '保存求助，查看模拟反馈 →'); submit.type = 'submit'; form.append(error, submit);
    form.addEventListener('submit', e => { e.preventDefault(); if (fields.title.value.trim().length < 4 || fields.challenge.value.trim().length < 8 || fields.attempt.value.trim().length < 4 || fields.expected.value.trim().length < 4) { error.textContent = '请完整填写问题；标题至少 4 字，具体卡点至少 8 字。'; return; } const id = `help-${Date.now()}`; const help = { id, title: fields.title.value.trim(), direction: direction.value, challenge: fields.challenge.value.trim(), attempt: fields.attempt.value.trim(), expected: fields.expected.value.trim(), visibility: visibility.value, image, status: 'waiting', feedback: [], mine: true, versions: [], decisions: [], lesson: '' }; state.helps.unshift(help); if (!save()) return; $('#collab-dialog').close(); location.href = `collab-help.html?id=${id}&demo=1`; });
    dialog(form);
  }
  function renderHelp() {
    const params = new URLSearchParams(location.search); let help = state.helps.find(h => h.id === params.get('id'));
    const detail = $('#collab-help-detail'); detail.replaceChildren();
    $('#collab-new-help').onclick = helpForm;
    if (!help) {
      const empty = el('section', 'collab-card collab-empty');
      empty.append(el('h3', '', '从一个具体卡点开始'), el('p', '', '说清已尝试的方法和想获得的帮助，再决定是否发布。'), btn('collab-button orange', '发布我的第一个求助', helpForm));
      detail.append(empty);
      if (params.get('new') === '1') {
        helpForm();
        if (params.has('world')) {
          const direction = document.querySelector('#collab-dialog select');
          if (direction && [...direction.options].some(o=>o.value==='世界构建')) direction.value='世界构建';
        }
      }
      return;
    }
    if (params.get('demo') === '1' && !help.feedback.length) { help.feedback.push({ id: `peer-${Date.now()}`, author: '阿栗（模拟伙伴）', observation: '你已经写清了想表达的特点和当前尝试。', impact: '目前最需要聚焦的是一个可以比较的小变量。', question: '如果只做两个只改变一处细节的小版本，哪一个比较最能帮助你判断？', demo: true }); help.status = 'discussing'; save(); history.replaceState(null, '', `collab-help.html?id=${help.id}`); }
    const head = el('section', 'collab-card'); head.append(directionTag(help.direction), el('h2', '', help.title), el('p', 'collab-local-note', `${{ waiting: '待反馈', discussing: '讨论中', resolved: '已解决' }[help.status]} · ${help.mine ? '我的本地求助' : '模拟求助'} · ${{ members: '仅项目成员（模拟）', community: '社区展示（模拟）' }[help.visibility] || '本地演示'}`));
    [['具体卡点', help.challenge], ['我已尝试', help.attempt], ['希望获得', help.expected]].forEach(([t, v]) => { const block = el('div', 'collab-help-block'); block.append(el('strong', '', t), el('p', '', v)); head.append(block); });
    if (help.image) { const img = el('img', 'collab-help-image'); img.src = help.image; img.alt = '求助草稿'; head.append(img); }
    detail.append(head);
    const feedback = el('section', 'collab-card'); feedback.append(el('h2', '', `同伴反馈 · ${help.feedback.length}`));
    help.feedback.forEach(f => { const article = el('article', 'collab-peer'); article.append(el('strong', '', f.author)); [['我观察到', f.observation], ['它带来的影响', f.impact], ['可以试一试', f.question]].forEach(([t, v]) => { const p = el('p', '', `${t}：${v}`); article.append(p); }); if (f.demo || f.userWritten) article.append(el('span', 'collab-demo-badge', '模拟反馈')); if (f.userWritten) article.append(btn('collab-text-button', '编辑这条模拟反馈', () => feedbackForm(help, f))); const decision = help.decisions.find(d => d.feedbackId === f.id); article.append(btn('collab-text-button', decision ? `已记录：${decision.accepted ? '采纳小实验' : '暂不采纳'}` : '记录是否采纳', () => decisionForm(help, f))); feedback.append(article); });
    const compose = btn('collab-button blue', '撰写一条模拟同伴反馈', () => feedbackForm(help)); feedback.append(compose); detail.append(feedback);
    const progress = el('section', 'collab-card'); progress.append(el('h2', '', '实践修改与经验记录'), el('p', 'collab-local-note', '采纳建议不会自动改作品；由你上传或说明新版，再标记解决。'));
    help.versions.forEach(v => progress.append(el('p', 'collab-version-row', `${v.version}：${v.description}${v.image ? '（含本地图片）' : ''}`)));
    progress.append(btn('collab-button secondary', '上传或说明我的新版', () => helpVersionForm(help)));
    if (help.lesson) { const lesson = el('div', 'collab-outcome'); lesson.append(el('strong', '', '我的经验'), el('p', '', help.lesson)); progress.append(lesson); }
    progress.append(btn('collab-button orange', help.status === 'resolved' ? '已解决 · 经验已保存' : '标记解决并保存经验', () => { if (help.status === 'resolved') { toast('这条求助的经验已保存在本机'); return; } if (!help.versions.length) { toast('请先上传或说明自己的新版'); return; } resolveForm(help); })); detail.append(progress);
  }
  function feedbackForm(help, existing) {
    const form = el('form', 'collab-form'); form.append(el('h2', '', existing ? '编辑模拟同伴反馈' : '撰写模拟同伴反馈'), el('p', 'collab-local-note', '描述具体观察，不替作者做决定；此反馈只用于本地演示。'));
    const fields = {}; [['observation', '具体观察'], ['impact', '影响或感受'], ['question', '开放问题或低成本小实验']].forEach(([key, text]) => { const input = textInput(key, existing?.[key] || '', true); input.required = true; fields[key] = input; form.append(label(text, input)); });
    const submit = btn('collab-button orange', existing ? '保存反馈修改' : '保存模拟反馈'); submit.type = 'submit'; form.append(submit);
    form.addEventListener('submit', e => { e.preventDefault(); if (Object.values(fields).some(n => n.value.trim().length < 4)) { toast('每一部分请至少写 4 个字'); return; } const f = existing || { id: `user-feedback-${Date.now()}`, author: '我的模拟反馈', userWritten: true }; Object.assign(f, Object.fromEntries(Object.entries(fields).map(([k, n]) => [k, n.value.trim()]))); if (!existing) help.feedback.push(f); help.status = help.status === 'waiting' ? 'discussing' : help.status; if (!save()) return; $('#collab-dialog').close(); renderHelp(); window.dispatchEvent(new Event('curiolab:achievement-save')); toast('模拟反馈已保存，未发送给真实用户'); }); dialog(form);
  }
  function decisionForm(help, feedback) {
    const form = el('form', 'collab-form'); form.append(el('h2', '', '采纳与否，由创作者决定'));
    const select = el('select'); select.append(el('option', '采纳为小实验', 'yes'), el('option', '暂不采纳', 'no'));
    const note = textInput('note', '', true); note.placeholder = '为什么这样选择？最想保留什么？'; form.append(label('我的选择', select), label('我的理由', note)); const submit = btn('collab-button orange', '保存我的决定'); submit.type = 'submit'; form.append(submit);
    form.addEventListener('submit', e => { e.preventDefault(); if (note.value.trim().length < 4) { toast('请写一点选择理由'); return; } help.decisions = help.decisions.filter(d => d.feedbackId !== feedback.id); help.decisions.push({ feedbackId: feedback.id, accepted: select.value === 'yes', reason: note.value.trim() }); if (!save()) return; $('#collab-dialog').close(); renderHelp(); toast('决定已保存，作品尚未自动修改'); }); dialog(form);
  }
  function helpVersionForm(help) {
    const form = el('form', 'collab-form'); form.append(el('h2', '', `保存 V${help.versions.length + 1} 实践记录`));
    const note = textInput('description', '', true); note.required = true; note.placeholder = '我实际尝试了什么，最后保留了什么？'; form.append(label('新版说明（必填）', note)); const preview = el('div', 'collab-upload-preview', '可选：上传新版草稿'); let image = null; const picker = imagePicker(preview, data => image = data); form.append(preview, btn('collab-upload-button', '选择新版图片（可选）', () => picker.click()), picker); const submit = btn('collab-button orange', '保存我的新版'); submit.type = 'submit'; form.append(submit);
    form.addEventListener('submit', e => { e.preventDefault(); if (note.value.trim().length < 8) { toast('请用至少 8 个字说明实际修改'); return; } const practice = help.decisions.find(d => d.accepted && d.reason?.trim().length>=4 && help.feedback.some(f=>f.id===d.feedbackId && !f.userWritten));
      help.versions.push({ practiceFeedbackId: practice?.feedbackId, version: `V${help.versions.length + 1}`, description: note.value.trim(), image }); if (!save()) return; $('#collab-dialog').close(); renderHelp(); window.dispatchEvent(new Event('curiolab:achievement-save')); toast('新版已保存，可以决定是否标记解决'); }); dialog(form);
  }
  function resolveForm(help) {
    const form = el('form', 'collab-form'); form.append(el('h2', '', '记录这次学到的经验'));
    const lesson = textInput('lesson', '', true); lesson.placeholder = '我尝试了什么、最终怎样修改、下次可以怎样做？'; form.append(label('经验总结', lesson)); const submit = btn('collab-button orange', '标记已解决并保存'); submit.type = 'submit'; form.append(submit);
    form.addEventListener('submit', e => { e.preventDefault(); if (lesson.value.trim().length < 8) { toast('请用至少 8 个字记录经验'); return; } help.lesson = lesson.value.trim(); help.status = 'resolved'; if (!save()) return; $('#collab-dialog').close(); renderHelp(); toast('求助已解决，经验已保存在本机'); }); dialog(form);
  }
  function setupCreate() {
    const params = new URLSearchParams(location.search); const editing = state.customProjects.find(p => p.id === params.get('edit'));
    const formNode = $('#collab-create-form');
    if (!editing && params.get('world')) {
      let world;
      try { world=JSON.parse(localStorage.getItem('curiolab:world:v1')).find(w=>w.id===params.get('world')); } catch {}
      if(world?.invite){
        const fields=formNode.elements;
        fields.title.value=('《'+world.name+'》共创招募').slice(0,40);
        fields.description.value=world.invite.slice(0,300);
        formNode.prepend(el('p','collab-local-note','已带入世界邀请'+(world.invite.length>300?'的前 300 字':'')+'。原稿保留在世界档案里，确认前请检查内容。'));
      } else formNode.prepend(el('p','collab-local-note','未找到本机邀请，仍可填写招募。'));
    }
    if (editing) {
      const firstRole = Object.values(editing.roles)[0];
      const map = { title: editing.title, description: editing.description, goal: editing.goal, deliverable: editing.deliverable, roleName: firstRole.name, task: firstRole.task, skills: firstRole.skills.join('、'), capacity: editing.capacity, tagText: editing.tagText, visibility: editing.visibility };
      Object.entries(map).forEach(([k, v]) => { const n = $(`[name="${k}"]`); if (n) n.value = v; });
      $('[name="agreement"]').checked = true;
      $('.collab-header h1').textContent = '编辑我的招募';
      $('.collab-body > section:first-child h2').textContent = '修改本地招募信息';
      $('.collab-body > section:first-child p').textContent = '已恢复上次填写的约定；请再次核对后预览保存，不会覆盖项目投稿或申请记录。';
    }
    formNode.addEventListener('invalid', event => {
      event.preventDefault();
      const target = event.target;
      const message = target.name === 'agreement' ? '请勾选共创约定后再预览。' : `请填写“${target.closest('label')?.childNodes[0]?.textContent || '必填内容'}”。`;
      $('#collab-create-error').textContent = message;
    }, true);
    formNode.addEventListener('input', () => { $('#collab-create-error').textContent = ''; });
    $('#collab-create-form').addEventListener('submit', e => {
      e.preventDefault(); const form = new FormData(e.target); const value = key => String(form.get(key) || '').trim();
      if (value('title').length < 4 || value('description').length < 10 || value('goal').length < 6 || value('deliverable').length < 8 || value('roleName').length < 2 || value('task').length < 6 || !value('skills') || !form.get('agreement')) { $('#collab-create-error').textContent = '请完整填写各项内容，并确认共创约定。项目简介至少 10 字，目标至少 6 字。'; return; }
      const capacity = Number(value('capacity')); if (capacity < 2 || capacity > 20) { $('#collab-create-error').textContent = '人数上限应为 2–20 人。'; return; }
      const id = editing?.id || `custom-${Date.now()}`; const role = { name: value('roleName'), description: value('task'), task: value('task'), next: '完成第一版后，与伙伴交流创作理由', guide: '你最想通过这个小任务表达什么？', image: 'assets/sketch_c.jpg', intents: ['轮廓与辨识', '配色与氛围', '与团队的联系'], skills: value('skills').split(/[、,，]/).filter(Boolean) };
      const project = { ...editing, id, custom: true, title: value('title'), subtitle: value('description').slice(0, 45), tagline: value('description'), image: 'assets/castle_ref.jpg', tags: ['story'], tagText: value('tagText'), category: value('tagText'), people: 1, capacity, remaining: `还可申请 ${capacity - 1} 位伙伴`, stage: '阶段 1 / 3', progress: 0, host: '我（本地发起人）', level: '本地', group: '本地招募演示', description: value('description'), goal: value('goal'), deliverable: value('deliverable'), goalNote: '本地模拟项目，不会真实公开招募。', visibility: value('visibility'), stages: [['目标与分工', '发起人整理'], ['创作与反馈', '等待成员草稿'], ['成果与贡献', '团队整合与署名']], materials: [['assets/castle_ref.jpg', '项目参考 · 本地演示']], roles: { story: role }, activities: editing?.activities || [['我创建了本地招募', '项目目标与分工已保存。', '刚刚 · 本地动态']], peers: { story: [['阿栗', '模拟伙伴', '可以先比较一个小版本，再决定是否保留这个方向。'], ['小满', '模拟伙伴', '你最想保留的特点是什么？可以说说选择理由。']] }, suggestions: ['保留核心想法，比较一个小变化', '写下选择与修改理由', '和伙伴确认素材与署名'], joinExample: value('task'), sample: value('task'), teamNote: '本地模拟招募。切换身份可分别体验申请、投稿与负责人整合。' };
      const wrap = el('div'); wrap.append(el('h2', '', '预览本地招募'), el('h3', '', `《${project.title}》`), el('p', '', project.description), el('p', 'collab-local-note', `目标：${project.goal}\n成果：${project.deliverable}\n分工：${role.name} · ${role.task}\n仅保存在本机，未真实公开招募。`), btn('collab-button orange', editing ? '保存招募修改' : '确认发布本地招募', () => { if (!editing) state.customProjects.push(project); else state.customProjects[state.customProjects.findIndex(p => p.id === id)] = project; if (!state.projects[id]) { state.projects[id] = store.projectDefaults(id); state.projects[id].demoOwner = true; } state.projects[id].role = 'story'; state.currentProject = id; if (!save()) return; $('#collab-dialog').close(); location.href = `collab-project.html?project=${id}`; }), btn('collab-button secondary', '返回修改', () => $('#collab-dialog').close())); dialog(wrap);
    });
  }
  function ownerView(data) {
    const wrap = el('div');
    wrap.append(el('h2', '', data.demoOwner ? '切换为模拟成员 / 申请人' : '切换为模拟负责人'), el('p', '', '这是本地身份与权限演示，不代表真实授权。模拟成员负责申请、投稿和修改，模拟负责人负责确认分工与整合成果。'));
    wrap.append(btn('collab-button orange', data.demoOwner ? '明确切换为模拟成员 / 申请人' : '明确切换为模拟负责人', () => { data.demoOwner = !data.demoOwner; save(); $('#collab-dialog').close(); location.reload(); }));
    dialog(wrap);
  }
  function renderOutcomes() {
    const p = all().find(x => x.id === state.currentProject) || all()[0]; const data = state.projects[p.id]; const panel = $('#collab-outcome-content'); if (!panel) return; panel.replaceChildren();
    const versions = data.versions?.[data.role] || []; const latest = versions.at(-1);
    $('#collab-adopt-version').textContent = `采用最新 ${latest?.version || '版本'} 并整合成果`;
    if (data.outcome) { const card = el('div', 'collab-outcome'); card.append(el('span', 'collab-tag green', data.outcome.published ? '团队成果 · 模拟已发布' : '团队整合稿 · 待发布'), el('h3', '', data.outcome.title), el('p', '', data.outcome.description), el('p', '', `采用：${data.outcome.version} · 署名：${data.outcome.credit || '创作者与模拟项目成员'}`), el('p', 'collab-local-note', `修改过程：${data.outcome.revision || '未单独记录修改计划；保留 V1 与后续版本。'}\n素材来源：${data.outcome.source || '用户原创／授权声明与项目共享素材，未经过平台审核。'}`), btn('collab-button secondary', '查看分享预览（模拟）', () => { const wrap = el('div'); wrap.append(el('h2', '', '团队成果分享预览'), el('p', '', data.outcome.description), el('p', '', `采用版本：${data.outcome.version} · ${data.outcome.credit || '创作者与模拟项目成员'}`), el('p', 'collab-local-note', '这是本地模拟预览，未公开发布，也未同步到我的图鉴。')); dialog(wrap); })); panel.append(card); }
    else { panel.append(el('p', 'collab-local-note', latest ? `当前最新为 ${latest.version}。保存修改思路不等于完成修改；需要 V2 后才能整合。` : '先由成员提交 V1、获取反馈并实际上传 V2，再由负责人整合。')); }
    const allowed = Boolean(data.demoOwner); $('#collab-adopt-version').disabled = !allowed; $('#collab-publish-outcome').disabled = !allowed || !data.outcome || data.outcome.published;
    $('#collab-adopt-version').onclick = () => { if (!data.demoOwner) { toast('只有模拟负责人可以整合成果'); return; } if (!latest || Number(latest.version.slice(1)) < 2) { toast('请先由成员上传 V2，再进行团队整合'); return; } latest.adoption = 'adopted'; data.outcome = { title: `《${p.title}》阶段共创成果`, version: latest.version, description: `${latest.description} 已保留创作者署名与修改理由，由模拟负责人整合为团队阶段成果。`, credit: `${latest.author || '我（本地创作者）'} · ${p.roles[data.role].name}；项目参考素材 · 原署名保留`, revision: latest.revision || data.revision || '', source: `${latest.source || '本地创作记录'}；${p.materials.map(([, caption]) => caption).join('、')}`, published: false }; data.tasks[4] = true; data.notes.push({ type: 'outcome', actor: '模拟负责人', text: `模拟负责人采用${latest.version}并整合团队成果`, time: '刚刚' }); save(); renderOutcomes(); renderContributions(); toast('团队整合稿已保存，尚未模拟发布'); };
    $('#collab-publish-outcome').onclick = () => { if (!data.demoOwner || !data.outcome) { toast('需要模拟负责人权限和已有整合稿'); return; } data.outcome.published = true; data.tasks[5] = true; save(); renderOutcomes(); toast('团队成果已标记为模拟发布，未公开或同步图鉴'); };
    renderContributions();
  }
  function renderContributions() {
    const list = $('#collab-contribution-list'); if (!list) return;
    const p = all().find(x => x.id === state.currentProject) || all()[0]; const data = state.projects[p.id]; list.replaceChildren();
    Object.entries(data.versions || {}).forEach(([key, versions]) => versions.forEach(version => {
      const item = el('article', 'collab-contribution');
      item.append(el('h3', '', `${version.author || '我（本地创作者）'} · ${p.roles[key]?.name || '共创成员'}`), el('p', '', `${version.version}：${version.description}`), el('p', '', `团队采用：${version.adoption === 'adopted' ? '已采用' : '待确认'}`), el('p', '', `修改理由：${version.revision || (version.version === 'V1' ? '首版创作，无修改计划' : '未单独记录')}`), el('p', 'collab-local-note', `来源：${version.source || '旧版本地创作记录'} · 原创／授权为用户声明，非平台审核`));
      list.append(item);
    }));
    if (!Object.values(data.versions || {}).some(versions => versions.length)) list.append(el('p', 'collab-local-note', '尚无投稿记录。任务、投稿、采用内容和反馈决定会在产生后按成员记录，不计算虚假 XP。'));
    const events = data.notes.filter(note => ['application', 'reflection', 'ai', 'outcome'].includes(note.type));
    if (events.length) { const item = el('article', 'collab-contribution'); item.append(el('h3', '', '任务、反馈与团队操作足迹')); events.forEach(note => item.append(el('p', '', `${note.actor || '本地创作者'} · ${note.text}`))); list.append(item); }
    p.materials.forEach(([src, caption]) => { const item = el('article', 'collab-contribution'); item.append(el('h3', '', caption), el('p', '', '共享素材 · 保留原作者署名 · 模拟成员贡献')); list.append(item); });
  }
  if (document.body.dataset.page === 'help') renderHelp();
  if (document.body.dataset.page === 'create-project') setupCreate();
  window.CurioCollabV3 = { setupHome, renderOutcomes, renderContributions, ownerView };
})();
