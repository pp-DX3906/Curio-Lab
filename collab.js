(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const page = document.body.dataset.page;
  const KEY = 'curiolab:collab:v3';
  const OLD_KEY = 'curiolab:collab:v1';
  const { projects: seedProjects, people, tones } = window.CurioCollabData;
  const store = window.CurioCollabState;
  const projects = [...seedProjects, ...store.state.customProjects];
  const AI = window.CurioCollabAI;
  const byId = id => projects.find(project => project.id === id) || projects[0];
  const projectDefaults = (id = 'town') => ({ joined: false, role: id === 'town' ? 'art' : 'story', tasks: [true, true, false, false, false, false], submission: null, notes: [], draft: '', original: false, feedback: null, helpful: [], revision: '', selectedSuggestions: [], aiMessages: [], aiPlan: '' });
  function load() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
    const state = { version: 2, currentProject: 'town', savedProjects: [], projects: {}, ...saved };
    projects.forEach(project => { state.projects[project.id] = { ...projectDefaults(project.id), ...(state.projects[project.id] || {}) }; });
    if (!localStorage.getItem(KEY)) {
      try {
        const old = JSON.parse(localStorage.getItem(OLD_KEY) || 'null');
        if (old && typeof old === 'object') {
          const legacy = { ...old, aiMessages: [], aiPlan: '' };
          delete legacy.saved;
          delete legacy.savedProjects;
          state.projects.town = { ...state.projects.town, ...legacy };
          state.savedProjects = [...new Set([...(old.savedProjects || []), ...(old.saved ? ['town'] : [])])];
        }
      } catch {}
    }
    return state;
  }
  let state = store.state;
  projects.forEach(item => {
    state.projects[item.id] = { ...projectDefaults(item.id), ...(state.projects[item.id] || {}) };
    state.projects[item.id].versions = state.projects[item.id].versions || {};
    if (!item.roles[state.projects[item.id].role]) state.projects[item.id].role = Object.keys(item.roles)[0];
  });
  const params = new URLSearchParams(location.search);
  const requestedProject = params.get('project');
  if (requestedProject && projects.some(item => item.id === requestedProject)) state.currentProject = requestedProject;
  store.save();
  const project = () => byId(state.currentProject) || projects[0];
  const current = () => {
    const id = project().id;
    if (!state.projects[id]) state.projects[id] = { ...projectDefaults(id), versions: {} };
    return state.projects[id];
  };
  const role = () => project().roles[current().role] || Object.values(project().roles)[0];
  const href = name => `${name}.html?project=${project().id}`;
  function save() {
    if (store.save()) return true;
    toast('本地空间不足，请尝试较小的图片或减少对话记录。本次内容尚未保存。');
    toastTimer = setTimeout(() => $('#collab-toast')?.classList.remove('show'), 6000);
    return false;
  }
  let toastTimer;
  function toast(text) { const node = $('#collab-toast'); if (!node) return; node.classList.remove('error'); node.textContent = text; node.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove('show'), 2800); }
  function el(tag, className, text) { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; }
  function button(className, text, action) { const node = el('button', className, text); node.type = 'button'; if (action) node.addEventListener('click', action); return node; }
  function openDialog(content) { const dialog = $('#collab-dialog'); dialog.replaceChildren(); const close = button('collab-dialog-close', '×', () => dialog.close()); close.setAttribute('aria-label', '关闭'); dialog.append(close, content); dialog.showModal(); return dialog; }
  function message(title, description) { const wrap = el('div'); wrap.append(el('h2', '', title)); if (description) wrap.append(el('p', '', description)); return wrap; }
  function showImage(src, alt) { const img = el('img', 'collab-large-image'); img.src = src; img.alt = alt || '共创素材大图'; openDialog(img); }
  function imagePicker(preview, onSelect) {
    const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'; input.hidden = true;
    input.addEventListener('change', () => {
      const file = input.files[0]; if (!file) return;
      if (!file.type.startsWith('image/')) { toast('请选择图片文件'); return; }
      if (file.size > 8 * 1024 * 1024) { toast('图片请小于 8MB'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => {
          const scale = Math.min(1, 1000 / image.width);
          const canvas = document.createElement('canvas'); canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
          canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
          const data = canvas.toDataURL('image/jpeg', .78);
          preview.replaceChildren(); const thumb = el('img'); thumb.src = data; thumb.alt = '本地选择的草稿预览'; preview.append(thumb); onSelect(data);
        };
        image.onerror = () => toast('暂时无法读取这张图片，请换一张试试');
        image.src = reader.result;
      };
      reader.onerror = () => toast('图片读取失败，请重试');
      reader.readAsDataURL(file);
    });
    return input;
  }
  function memberStack(limit = 3) {
    const wrap = el('div', 'collab-member-stack');
    people.slice(0, limit).forEach(person => { const span = el('span'); const img = el('img'); img.src = person.avatar; img.alt = `${person.name}头像`; span.append(img); wrap.append(span); });
    return wrap;
  }
  function go(name) { location.href = href(name); }
  function toggleSaved() {
    const id = project().id;
    state.savedProjects = state.savedProjects.includes(id) ? state.savedProjects.filter(item => item !== id) : [...state.savedProjects, id];
    if (!save()) return;
    toast(state.savedProjects.includes(id) ? '已在本机收藏这个项目' : '已取消本机收藏');
  }
  function renderProjects() {
    const query = ($('#collab-search')?.value || '').trim().toLowerCase();
    const filter = $('.collab-filters .active')?.dataset.filter || 'all';
    const list = $('#collab-project-list'); if (!list) return;
    list.replaceChildren();
    const matches = projects.filter(item => (filter === 'all' || item.tags.includes(filter)) && `${item.title}${item.subtitle}${item.tagText}${Object.values(item.roles).map(r => r.name).join('')}`.toLowerCase().includes(query));
    matches.forEach(item => {
      const card = el('article', 'collab-card collab-project-card');
      const cover = button('collab-project-image', '', () => { state.currentProject = item.id; save(); go('collab-project'); });
      cover.setAttribute('aria-label', `查看${item.title}项目`);
      const img = el('img'); img.src = item.image; img.alt = `${item.title}项目封面`; cover.append(img);
      cover.append(el('span', 'collab-tag green', item.remaining));
      const saved = state.savedProjects.includes(item.id);
      const mark = button('collab-save', '', event => { event.stopPropagation(); state.currentProject = item.id; toggleSaved(); renderProjects(); });
      mark.setAttribute('aria-label', saved ? `取消收藏${item.title}` : `收藏${item.title}`); mark.setAttribute('aria-pressed', String(saved));
      mark.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4Z"/></svg>'; cover.append(mark); card.append(cover);
      const content = el('div', 'collab-project-content'); content.append(el('h3', '', `《${item.title}》`), el('p', '', item.subtitle));
      const tags = el('div', 'collab-tags'); [item.tagText, Object.values(item.roles).map(r => r.name).join(' / ')].forEach(text => tags.append(el('span', '', `# ${text}`))); content.append(tags);
      const info = el('div', 'collab-project-info'); info.append(el('span', '', `◷ ${item.stage}`), el('span', '', `♧ ${item.people} 位成员`), el('span', '', `已完成 ${item.progress}%`)); content.append(info);
      const footer = el('div', 'collab-project-footer'); const members = memberStack(); members.append(el('b', '', '+ 共创伙伴')); footer.append(members);
      const link = button('collab-arrow-link', state.projects[item.id].joined ? '继续共创 ' : '查看项目 ', () => { state.currentProject = item.id; save(); go(state.projects[item.id].joined ? 'collab-workspace' : 'collab-project'); }); link.append(el('span', '', '→'));
      footer.append(link); content.append(footer); card.append(content); list.append(card);
    });
    $('#collab-empty').hidden = matches.length > 0;
  }
  function renderMine() {
    const joined = projects.filter(item => state.projects[item.id].joined);
    $('#collab-my-count').textContent = joined.length || '';
    const list = $('#collab-my-projects'); list.replaceChildren(); $('#collab-no-projects').hidden = joined.length > 0;
    joined.forEach(item => {
      const data = state.projects[item.id]; const myRole = item.roles[data.role];
      const card = el('article', 'collab-card collab-project-card mine'); const content = el('div', 'collab-project-content');
      const status = el('div', 'collab-mine-status'); status.append(el('span', '', '进行中 · 我的共创'), el('b', '', myRole.name)); content.append(status);
      content.append(el('h3', '', `《${item.title}》`), el('p', '', myRole.description));
      const track = el('div', 'collab-progress-track'); const fill = el('i'); fill.style.width = `${Math.round(data.tasks.filter(Boolean).length / 6 * 100)}%`; track.append(fill); content.append(track);
      content.append(el('p', '', data.submission ? '已提交一版草稿，去听听伙伴的想法吧。' : `下一小步：${myRole.task}`));
      content.append(button('collab-button yellow', data.submission ? '继续我的共创 →' : '开始我的第一个任务 →', () => { state.currentProject = item.id; save(); go('collab-workspace'); }));
      card.append(content); list.append(card);
    });
  }
  function setupHome() {
    if (window.CurioCollabV3?.setupHome) { window.CurioCollabV3.setupHome(); return; }
    renderProjects(); renderMine();
    const search = $('#collab-search'); search.addEventListener('input', renderProjects);
    $('#collab-search-button').addEventListener('click', () => { search.focus(); search.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    $$('.collab-filters button').forEach(node => node.addEventListener('click', () => { $$('.collab-filters button').forEach(item => { item.classList.toggle('active', item === node); item.setAttribute('aria-pressed', String(item === node)); }); renderProjects(); }));
    $$('[data-tab]').forEach(node => node.addEventListener('click', () => {
      const tab = node.dataset.tab; $$('.collab-main-tabs [data-tab]').forEach(item => { item.classList.toggle('active', item.dataset.tab === tab); item.setAttribute('aria-selected', String(item.dataset.tab === tab)); });
      $('#collab-discover-panel').hidden = tab !== 'discover'; $('#collab-mine-panel').hidden = tab !== 'mine';
    }));
    $('#collab-clear-filter').addEventListener('click', () => { search.value = ''; $('.collab-filters [data-filter="all"]').click(); });
    $('#collab-guide-toggle').addEventListener('click', () => { const panel = $('#collab-guide-detail'); panel.hidden = !panel.hidden; $('#collab-guide-toggle').setAttribute('aria-expanded', String(!panel.hidden)); });
    $('#collab-home-ai').href = href('collab-ai');
  }
  function selectRole(key) {
    if (!project().roles[key]) return;
    current().role = key;
    const versions = current().versions?.[key] || [];
    current().submission = versions.at(-1) || null;
    current().activeVersion = current().submission?.version || 'V1';
    current().revision = '';
    current().aiPlan = '';
    current().selectedSuggestions = [];
    current().helpful = [];
    current().tasks[2] = versions.length > 0;
    current().tasks[3] = versions.length > 1;
    current().notes.push({ type: 'role', text: `切换到${role().name}分工，历史版本仍保留。`, time: '刚刚' });
    save(); renderProjectRoles(); renderProject();
  }
  function renderProjectRoles() {
    const list = $('#collab-role-list'); if (!list) return;
    list.replaceChildren();
    Object.entries(project().roles).forEach(([key, item], index) => {
      const selected = current().role === key;
      const node = button(`collab-role${selected ? ' selected' : ''}`, '', () => selectRole(key)); node.dataset.role = key; node.setAttribute('aria-pressed', String(selected));
      const icon = el('span', `collab-role-icon ${['yellow', 'orange', 'blue'][index]}`, ['✎', '♢', '▧'][index]);
      const text = el('span'); text.append(el('strong', '', item.name), el('small', '', item.description), el('em', '', selected ? '我的选择' : '可体验'));
      node.append(icon, text, el('i', '', '✓')); list.append(node);
    });
    $('#collab-role-note').textContent = `你选择了「${role().name}」：${role().task}，再说说你的创作理由。`;
  }
  function renderProject() {
    const item = project(); const data = current();
    document.title = `CurioLab · ${item.title}共创项目`;
    const cover = $('.collab-project-cover > img'); cover.src = item.image; cover.alt = `${item.title}项目封面`;
    $('.collab-project-cover .collab-tag').textContent = item.people >= item.capacity ? '模拟招募已满' : `模拟招募 · ${item.remaining}`;
    $('.collab-cover-caption span').textContent = `${item.tagText} / 联合创作`;
    $('.collab-cover-caption h2').textContent = `《${item.title}》`; $('.collab-cover-caption p').textContent = item.tagline;
    $('.collab-host strong').replaceChildren(document.createTextNode(item.host + ' '), el('span', '', item.level));
    $('.collab-host p').textContent = `项目发起人 · ${item.group}`;
    $('.collab-project-description').textContent = item.description;
    $('.collab-goal strong').textContent = item.goal; $('.collab-goal p').textContent = item.goalNote;
    const tags = $('.collab-goal + .collab-tags'); tags.replaceChildren(); [item.category, ...Object.values(item.roles).map(r => r.name)].forEach(text => tags.append(el('span', '', `# ${text}`)));
    $('#collab-stage-label').textContent = item.stage;
    item.currentStage = Number(item.stage.match(/\d+/)?.[0] || 1);
    $('.collab-project-progress i').style.width = `${item.progress}%`; $('.collab-project-progress strong').textContent = `${item.progress}% · 团队基线`;
    const timeline = $('.collab-timeline'); timeline.replaceChildren();
    item.stages.forEach(([title, description], index) => { const li = el('li', index < item.currentStage - 1 ? 'done' : index === item.currentStage - 1 ? 'current' : ''); li.append(el('b', '', index < item.currentStage - 1 ? '✓' : String(index + 1))); const div = el('div'); div.append(el('strong', '', title), el('p', '', description)); li.append(div); timeline.append(li); });
    const grid = $('.collab-material-grid'); grid.replaceChildren();
    item.materials.forEach(([src, caption]) => { const node = button('', '', () => showImage(src, caption)); const img = el('img'); img.src = src; img.alt = caption; node.append(img, el('span', '', caption)); grid.append(node); });
    $('#collab-member-count').textContent = `${item.people} / ${item.capacity} 位成员`;
    const stack = memberStack(); stack.append(el('b', '', `+${Math.max(0, item.people - 3)}`)); $('.collab-member-card .collab-member-stack').replaceWith(stack);
    const saveButton = $('#collab-save-project'); const saved = state.savedProjects.includes(item.id); saveButton.setAttribute('aria-pressed', String(saved)); saveButton.setAttribute('aria-label', saved ? '取消收藏项目' : '收藏项目');
    const labels = { none: '选择分工，提交合作申请 →', draft: '继续填写申请 →', pending: '申请待确认 · 查看状态', approved: '进入我的共创工作空间 →', supplement: '补充申请说明 →', rejected: '修改后重新申请 →' };
    $('#collab-join-button').textContent = labels[current().applicationStatus] || labels.none;
    $('#collab-join-button').disabled = item.people >= item.capacity && !data.joined;
    if (item.people >= item.capacity && !data.joined) $('#collab-join-button').textContent = '招募已满 · 看看其他项目';
    const status = $('#collab-application-status');
    if (status) status.textContent = { pending: '本地申请已保存，等待模拟负责人确认。', supplement: '模拟负责人希望补充合作说明。', rejected: '本次模拟申请未通过，可修改后重新申请。', approved: '申请已确认，你以成员身份参与共创。', draft: '申请草稿已保存在本机。' }[data.applicationStatus] || '提交申请后由负责人确认分工，不会直接加入。';
    $('#collab-demo-owner').textContent = item.custom ? (data.demoOwner ? '以模拟成员身份体验申请 →' : '以模拟负责人身份管理招募 →') : (data.demoOwner ? '返回模拟成员 / 申请人视图' : '切换模拟负责人视图（演示权限）');
    const owner = $('#collab-owner-actions');
    if (owner) {
      owner.hidden = item.custom ? false : !data.demoOwner;
      $('strong', owner).textContent = data.demoOwner ? '模拟负责人视图' : '模拟成员 / 申请人视图';
      $('p', owner).textContent = data.demoOwner ? '处理当前本地申请，不代表真实用户审核。' : '提交申请后仍为待确认，需要明确切换模拟负责人处理。';
      $('#collab-review-application').disabled = data.applicationStatus !== 'pending';
    }
    $('#collab-collaboration-note')?.remove();
    if (item.custom) { const note = el('p', 'collab-local-note', '这是本地身份切换演示：先以模拟成员申请、投稿，再切换为模拟负责人整合，不代表真实多人或授权。'); note.id = 'collab-collaboration-note'; $('#collab-application-status').after(note); }
    renderProjectRoles();
  }
  function joinFlow() {
    if (current().joined) { go('collab-workspace'); return; }
    if (project().people >= project().capacity) { toast('本项目模拟招募已满'); return; }
    const form = el('form');
    form.append(el('h2', '', `申请「${role().name}」分工`), el('p', '', '先提交申请，再由负责人确认分工。此处只保存本地申请，模拟审核不会发送给真实用户。'));
    const interest = el('textarea'); interest.id = 'collab-join-reason'; interest.maxLength = 180; interest.required = true; interest.placeholder = '你的兴趣、相关经验或想尝试的方法'; interest.value = current().application?.interest || current().joinReason || '';
    const task = el('textarea'); task.id = 'collab-join-task'; task.maxLength = 180; task.required = true; task.placeholder = `想完成的小任务：${project().joinExample}`; task.value = current().application?.task || '';
    form.append(el('label', '', '兴趣与相关经验'), interest, el('label', '', '想尝试的小任务'), task);
    const agreement = el('label', 'collab-original-check'); const check = el('input'); check.type = 'checkbox'; check.id = 'collab-application-agreement'; check.checked = current().application?.agreement || false; agreement.append(check, document.createTextNode('我愿意尊重原创、保留署名、友善反馈，不交换私人联系方式。')); form.append(agreement);
    const error = el('p', 'collab-form-error'); form.append(error);
    const draft = button('collab-button secondary', '保存申请草稿', () => {
      if (!interest.value.trim() && !task.value.trim()) { error.textContent = '至少填写一项内容后再保存草稿。'; return; }
      current().application = { interest: interest.value.trim(), task: task.value.trim(), agreement: check.checked, role: current().role };
      current().applicationStatus = 'draft'; if (!save()) return; $('#collab-dialog').close(); renderProject(); toast('申请草稿已保存在本机');
    });
    const submit = button('collab-button orange', '提交申请，等待确认 →'); submit.type = 'submit';
    form.append(draft, submit, el('p', 'collab-form-note', '提交后是“待确认”，不会直接加入项目。'));
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (interest.value.trim().length < 6 || task.value.trim().length < 6) { error.textContent = '兴趣经验和想尝试的小任务请分别至少写 6 个字。'; return; }
      if (!check.checked) { error.textContent = '请先确认共创约定。'; return; }
      current().application = { interest: interest.value.trim(), task: task.value.trim(), agreement: true, role: current().role };
      current().applicationStatus = 'pending';
      current().notes.push({ type: 'application', text: `提交${role().name}合作申请，等待模拟负责人确认。`, time: '刚刚' });
      save(); $('#collab-dialog').close(); renderProject(); if (current().applicationStatus === 'pending') toast('申请已保存在本机，状态：待确认');
    });
    openDialog(form); interest.focus();
  }
  function ownerApplicationFlow() {
    const data = current();
    if (!data.demoOwner) { toast('只有模拟负责人视图可以处理申请'); return; }
    if (data.applicationStatus !== 'pending') { toast('当前没有待确认的申请'); return; }
    const wrap = message('模拟负责人处理申请', `申请人希望负责「${role().name}」。此操作仅演示权限与状态，不代表真实用户审核。`);
    [['approved', '确认分工'], ['supplement', '需要补充'], ['rejected', '暂不通过']].forEach(([status, label]) => {
      wrap.append(button('collab-button secondary', label, () => {
        if (!data.demoOwner) { toast('没有负责人权限'); return; }
        data.applicationStatus = status;
        data.joined = status === 'approved';
        data.notes.push({ type: 'application', actor: '模拟负责人', text: `模拟负责人将申请状态更新为：${{ approved: '已确认', supplement: '需补充', rejected: '未通过' }[status]}`, time: '刚刚' });
        save(); $('#collab-dialog').close(); renderProject(); toast(data.joined ? '模拟申请已确认，可以进入工作空间' : '模拟审核状态已更新');
      }));
    });
    openDialog(wrap);
  }
  function setupProject() {
    renderProject();
    $('#collab-save-project').addEventListener('click', () => { toggleSaved(); renderProject(); });
    $('#collab-join-button').addEventListener('click', joinFlow);
    $('#collab-demo-owner')?.addEventListener('click', () => { current().demoOwner = !current().demoOwner; save(); renderProject(); toast(current().demoOwner ? '已切换为模拟负责人视图，不代表真实授权' : '已返回申请人视图'); });
    $('#collab-review-application')?.addEventListener('click', ownerApplicationFlow);
    $('#collab-view-cover').addEventListener('click', () => showImage(project().image, `${project().title}项目封面`));
    $('#collab-report').addEventListener('click', () => { const wrap = message('感谢守护共创空间', '这里是演示举报入口，不会真实提交。正式版本将支持选择不当内容类型，并由平台审核处理。'); wrap.append(button('collab-button secondary', '我知道了', () => $('#collab-dialog').close())); openDialog(wrap); });
  }
  function renderWorkspace() {
    const item = project(); const data = current();
    document.title = `CurioLab · ${item.title}共创工作空间`;
    $('.collab-workspace-hero > img').src = item.image; $('.collab-workspace-hero > img').alt = `${item.title}项目封面`;
    $('.collab-workspace-hero h2').textContent = `《${item.title}》`; $('.collab-workspace-hero p').textContent = `${item.stage} · ${item.goal}`;
    $('#collab-work-progress-label').textContent = `团队基线 ${item.progress}%`;
    $('.collab-work-progress > div:first-child > span').textContent = '项目整体进度（非个人任务）';
    $('.collab-workspace-project-link').href = href('collab-project');
    $('#collab-my-role').textContent = role().name; $('#collab-my-role-description').textContent = role().description;
    $('#collab-next-task-title').textContent = data.submission ? '根据反馈完善下一版草稿' : role().task;
    $('#collab-next-task-description').textContent = data.submission ? '看看伙伴和预设 AI 的提问，决定你想保留和修改的部分。' : `${role().next}，不用急着做到完美。`;
    $('.collab-ai-link').href = href('collab-ai');
    $('.workspace-members p').textContent = item.teamNote; $('.workspace-members .collab-section-heading span').textContent = `${item.people} 位成员`;
    const materials = $('#collab-workspace-materials'); materials.replaceChildren();
    item.materials.forEach(([src, caption]) => { const node = button('', '', () => showImage(src, caption)); const img = el('img'); img.src = src; img.alt = caption; node.append(img, el('span', '', caption)); materials.append(node); });
    renderTasks(); renderActivity();
    window.CurioCollabV3?.renderOutcomes();
  }
  function taskNames() { return ['确定项目的整体方向', '整理参考素材与分工', `我的分工：${current().submission ? '已提交一版草稿' : role().task}`, '根据反馈修改并说明理由', '共同确认采用的作品版本', '整理成果与成员贡献']; }
  function renderTasks() {
    const list = $('#collab-task-list'); if (!list) return; list.replaceChildren();
    taskNames().forEach((name, index) => {
      const item = el('div', `collab-task-item${current().tasks[index] ? ' done' : ''}${index === 2 || index === 3 ? ' mine' : ''}`);
      const check = button('', '✓', () => {
        if (!current().joined) { toast('先选择分工并加入项目，再开始自己的任务'); return; }
        if (index < 2) { toast('这是团队基线任务，个人勾选不会改变团队进度'); return; }
        if (index === 2) { if (current().tasks[index]) { const wrap = message('这份草稿已保存在版本记录中', '如需修改，请保存修改思路后再次投稿生成新版，不会自动覆盖旧版。'); wrap.append(button('collab-button orange', '提交下一版', () => { $('#collab-dialog').close(); submissionFlow(); }), button('collab-button secondary', '查看版本记录', () => go('collab-feedback')), button('collab-button secondary', '返回', () => $('#collab-dialog').close())); openDialog(wrap); } else submissionFlow(); return; }
        if (index === 3) { toast(current().tasks[index] ? '上传 V2 后已完成这项个人任务' : '保存思路不等于完成修改，请回工作空间上传 V2'); return; }
        current().tasks[index] = !current().tasks[index]; save(); renderTasks(); toast(current().tasks[index] ? '任务已完成，进步已保存' : '已恢复为待完成');
      });
      check.setAttribute('aria-label', `${current().tasks[index] ? '取消完成' : '完成'}${name}`); check.setAttribute('aria-pressed', String(current().tasks[index])); item.append(check);
      const text = el('div'); text.append(el('strong', '', name)); text.append(el('p', '', index < 2 ? `${project().host}与项目成员 · 模拟任务` : index === 2 ? '由你创作 · 可提交本地草稿' : index === 3 ? '反馈后由你决定如何修改' : '项目共同任务 · 等待下一阶段')); item.append(text);
      const badge = index === 2 && current().submission ? button('', '看反馈', () => go('collab-feedback')) : el('span', '', current().tasks[index] ? '已完成' : index < 2 ? '团队' : index === 2 ? '我的任务' : '待开始'); item.append(badge); list.append(item);
    });
    const mine = current().tasks.slice(2, 4).filter(Boolean).length;
    $('#collab-work-progress-fill').style.width = `${project().progress}%`;
    $('#collab-task-summary').textContent = `我的任务 ${mine} / 2 项已完成 · 团队进度 ${project().progress}%`;
  }
  function submissionFlow() {
    if (!current().joined) { toast('先选择分工并加入项目'); return; }
    const form = el('form'); form.append(el('h2', '', `提交${role().name}的一小步`), el('p', '', '先写下自己的想法，再选择一张草稿。此处为本地模拟投稿，不会公开或发送给他人。'));
    const label = el('label', '', '我的创作想法'); label.htmlFor = 'collab-submission-text'; form.append(label);
    const text = el('textarea'); text.id = 'collab-submission-text'; text.required = true; text.maxLength = 200; text.placeholder = project().joinExample; text.value = current().draft || current().submission?.description || ''; form.append(text);
    const preview = el('div', 'collab-upload-preview', '选择一张原创草稿或阶段作品\n图片仅在本机保存'); form.append(preview);
    if (current().submission?.image) { const img = el('img'); img.src = current().submission.image; img.alt = '已有草稿'; preview.replaceChildren(img); }    let selectedImage = current().submission?.image || null;
    const picker = imagePicker(preview, data => { selectedImage = data; });
    form.append(button('collab-upload-button', '＋ 选择本地图片', () => picker.click()), picker);
    const error = el('p', 'collab-form-error'); form.append(error);
    const submit = button('collab-button orange', '保存草稿，去看看反馈 →'); submit.type = 'submit'; form.append(submit);
    form.append(el('p', 'collab-form-note', '请只上传原创或有授权的素材，不上传含个人隐私的照片。'));
    form.addEventListener('submit', event => {
      event.preventDefault(); const content = text.value.trim();
      if (content.length < 8) { error.textContent = '请用至少 8 个字，介绍你的创作想法。'; text.focus(); return; }
      const previousNotes = current().notes;
      const versions = current().versions[current().role] || [];
      const number = versions.length + 1;
      const submission = { version: `V${number}`, description: content, image: selectedImage, time: new Date().toISOString(), role: current().role, adoption: 'pending', author: project().custom && !current().demoOwner ? '阿栗（模拟成员）' : '我（本地创作者）', revision: number > 1 ? current().revision : '', source: '用户声明原创或已获授权的本地文字／草稿' };
      current().versions[current().role] = [...versions, submission];
      current().submission = submission; current().activeVersion = submission.version;
      current().draft = content; current().tasks[2] = true; current().tasks[3] = number > 1;
      current().notes = [...previousNotes, { text: `提交${role().name}的${submission.version}草稿：${content}`, time: '刚刚', type: number > 1 ? 'version' : 'submission' }];
      if (!save()) { current().notes = previousNotes; return; }
      window.dispatchEvent(new Event('curiolab:achievement-redirect'));
      $('#collab-dialog').close(); renderWorkspace(); toast('草稿与创作说明已保存在本机'); setTimeout(() => go('collab-feedback'), 450);
    });
    openDialog(form); text.focus();
  }
  function renderActivity() {
    const list = $('#collab-activity-list'); if (!list) return; list.replaceChildren();
    const activities = project().activities.map(([title, text, time]) => ({ title, text, time, icon: '✦' }));
    if (current().joined) activities.push({ title: '你加入了共创项目', text: `选择了${role().name}分工，欢迎你的创意。`, time: '本地记录', icon: '♧' });
    current().notes.slice().reverse().forEach(note => activities.unshift({ title: note.type === 'reflection' ? '你保存了修改思路' : note.type === 'submission' ? '你提交了一版草稿' : note.type === 'ai' ? '你保存了一次思路探索' : '你的共创记录', text: note.text, time: note.time, icon: '✓' }));
    activities.forEach(activity => { const item = el('div', 'collab-activity-item'); item.append(el('span', 'collab-activity-dot', activity.icon)); const body = el('div'); body.append(el('strong', '', activity.title), el('p', '', activity.text), el('time', '', activity.time)); item.append(body); list.append(item); });
  }
  function setupWorkspace() {
    renderWorkspace();
    if (!current().joined) { const wrap = message('先加入共创，再开始任务', '当前项目与任务为模拟数据。你可以先体验空间，或选择分工后加入本地演示项目。'); wrap.append(button('collab-button orange', '去选择我的分工 →', () => go('collab-project'))); openDialog(wrap); }
    $$('[data-work-tab]').forEach(node => node.addEventListener('click', () => { const tab = node.dataset.workTab; $$('[data-work-tab]').forEach(item => { item.classList.toggle('active', item === node); item.setAttribute('aria-selected', String(item === node)); }); ['tasks', 'materials', 'activity', 'outcomes', 'contributions'].forEach(name => { $(`#collab-${name}-panel`).hidden = name !== tab; }); if (tab === 'outcomes' || tab === 'contributions') window.CurioCollabV3?.renderOutcomes(); }));
    $('#collab-owner-toggle').textContent = current().demoOwner ? '切换为模拟成员视图' : '切换为模拟负责人视图';
    $('#collab-owner-toggle').addEventListener('click', () => window.CurioCollabV3?.ownerView(current()));
    $('#collab-open-submission').addEventListener('click', submissionFlow);
    const input = $('#collab-material-file'); const preview = $('#collab-added-material');
    $('#collab-material-upload').addEventListener('click', () => input.click());
    input.addEventListener('change', () => {
      const file = input.files[0]; if (!file) return;
      if (!file.type.startsWith('image/')) { input.value = ''; toast('请选择图片文件'); return; }
      if (file.size > 8 * 1024 * 1024) { input.value = ''; toast('图片请小于 8MB'); return; }
      const box = el('div'); const image = el('img'); image.alt = '本地参考素材预览'; box.append(image);
      const picker = imagePicker(box, data => { preview.replaceChildren(); const img = el('img'); img.src = data; img.alt = '本地参考素材预览'; preview.append(img, el('p', '', `${file.name} · 仅当前页面预览，刷新后需重新选择`)); toast('已添加本地预览，未上传服务器'); });
      picker.files = input.files; picker.dispatchEvent(new Event('change')); input.value = '';
    });
    $('#collab-workspace-menu').addEventListener('click', () => { const wrap = message('项目空间说明', '任务、草稿、反馈和 AI 对话为本地演示；共享素材与成员为模拟内容。'); wrap.append(button('collab-button secondary', '打开原个人项目工作空间 →', () => location.href = 'workspace.html'), button('collab-button secondary', '打开原通用 AI 助手 →', () => location.href = 'ai.html'), button('collab-button secondary', '返回一起共创首页', () => location.href = 'collab-home.html')); openDialog(wrap); });
  }
  function guideContent(target, result) {
    target.replaceChildren();
    const intro = el('p', 'collab-ai-intro', result.intro); target.append(intro);
    [[result.question, '先回答自己'], [result.experiment, '做一个低成本小实验'], [result.next, '完成后再想一想']].forEach(([text, title], index) => { const row = el('div'); row.append(el('b', '', String(index + 1))); const p = el('p'); p.append(el('strong', '', title), document.createTextNode(text)); row.append(p); target.append(row); });
    target.append(el('p', 'collab-ai-disclaimer', result.footer));
  }
  function renderFeedback() {
    const data = current(); const item = project();
    document.title = `CurioLab · ${item.title}反馈与修改`;
    $('.collab-feedback-project > span').textContent = `《${item.title}》 / 我的共创任务`;
    $('#collab-feedback-role').textContent = `${role().name} · ${item.custom && !data.demoOwner ? '阿栗（模拟成员）的草稿' : '我的草稿'}`;
    $('#collab-challenge').placeholder = `例如：${role().intents[0]}怎样更清楚？我想保留自己的特点。`;
    if (data.submission) {
      $('#collab-submission-description').textContent = data.submission.description;
      $('#collab-feedback-image-label').textContent = data.submission.image ? '我的本地草稿' : '我的创作说明 · 待添加图片';
      $('#collab-version-label').textContent = `${data.submission.version || 'V1'} 草稿`;
      if (data.submission.image) { $('#collab-feedback-image').src = data.submission.image; $('#collab-feedback-image').alt = '我上传的共创草稿'; }
    } else {
      $('#collab-submission-description').textContent = `示例任务：${role().task}。从工作空间提交自己的草稿后，这里会展示你的创作说明。`;
      $('#collab-feedback-image-label').textContent = `${role().name}示例 · 尚未提交`; $('#collab-version-label').textContent = '示例 / 待提交';
      $('#collab-feedback-image').src = role().image; $('#collab-feedback-image').alt = `${role().name}示例草稿`;
    }
    $('#collab-new-version-link').href = href('collab-workspace');
    const versionList = $('#collab-version-list');
    if (versionList) {
      versionList.replaceChildren();
      const versions = data.versions?.[data.role] || [];
      if (!versions.length) versionList.append(el('p', 'collab-local-note', '尚未投稿。回到工作空间提交 V1 后，这里会保留版本记录。'));
      versions.forEach(version => { const row = el('details', 'collab-version-row'); row.append(el('summary', '', `${version.version} · ${version.adoption === 'adopted' ? '已被团队采用' : '等待团队确认'}`), el('p', '', version.description)); versionList.append(row); });
      if (data.revision) versionList.append(el('p', 'collab-local-note', `当前修改计划：${data.revision}`));
    }
    const challenges = $('.collab-intention-tags'); challenges.replaceChildren(); role().intents.forEach(text => challenges.append(button('', text, () => { $('#collab-challenge').value = `我想重点改进${text}，但不确定怎样保留自己的特点。`; $('#collab-challenge').focus(); })));
    $('.collab-reflection label').textContent = role().guide;
    const reflection = $('.collab-reflection-options'); reflection.replaceChildren(); tones.forEach(text => { const selected = data.feedback?.reflection === text; reflection.append(button(selected ? 'selected' : '', text, () => { data.feedback = { ...(data.feedback || {}), reflection: text }; save(); renderFeedback(); })); });
    const panel = $('#collab-generated-guide');
    if (data.feedback?.result) { guideContent(panel, data.feedback.result); panel.hidden = false; } else { panel.hidden = true; panel.replaceChildren(); }
    const peers = $('#collab-peer-list'); peers.replaceChildren();
    project().peers[data.role].forEach(([name, title, text], index) => {
      const article = el('article'); const avatar = el('div', `collab-avatar small${index ? ' yellow' : ''}`); const img = el('img'); img.src = people[index + 1].avatar; img.alt = `伙伴${name}头像`; avatar.append(img);
      const content = el('div'); const heading = el('strong'); heading.append(document.createTextNode(name + ' '), el('span', '', title)); content.append(heading, el('p', '', text)); content.append(el('small', 'collab-feedback-rule', '具体观察 → 可能影响 → 开放问题或小实验（模拟建议）'));
      const helpful = (data.helpful || []).includes(name); const mark = button(`collab-helpful${helpful ? ' selected' : ''}`, helpful ? '有启发 ♥' : '有启发 ♡', () => { data.helpful = data.helpful.includes(name) ? data.helpful.filter(item => item !== name) : [...data.helpful, name]; save(); renderFeedback(); toast('已记录这条反馈是否对你有启发'); }); mark.dataset.helpful = name; content.append(mark); article.append(avatar, content); peers.append(article);
    });
    const suggestions = data.feedback?.result?.suggestions || project().suggestions;
    const suggestionList = $('#collab-suggestion-list'); suggestionList.replaceChildren();
    suggestions.forEach(text => { const selected = data.selectedSuggestions.includes(text); suggestionList.append(button(selected ? 'selected' : '', text, () => { data.selectedSuggestions = data.selectedSuggestions.includes(text) ? data.selectedSuggestions.filter(item => item !== text) : [...data.selectedSuggestions, text]; save(); renderFeedback(); })); });
    $('#collab-revision-note').value = data.revision || data.aiPlan || '';
    $('#collab-revision-note').placeholder = `例如：保留自己的核心想法，尝试${project().suggestions[0]}，再决定下一版。`;
    $('#collab-original-confirm').checked = data.original;
    $('#collab-reflection-saved').hidden = !data.revision;
    $('#collab-challenge').value = data.feedback?.challenge || '';
  }
  function setupFeedback() {
    if (!current().joined || !current().submission) {
      const wrap = message(current().joined ? '先提交自己的草稿' : '先申请并确认分工', '反馈页只展示你自己的投稿与版本。可以先查看项目，或通过学习互助发布不依赖项目的求助。');
      wrap.append(button('collab-button orange', current().joined ? '去工作空间提交草稿 →' : '去项目详情查看申请 →', () => go(current().joined ? 'collab-workspace' : 'collab-project')), button('collab-button secondary', '去学习互助 →', () => location.href = 'collab-help.html?new=1'));
      openDialog(wrap);
    }
    renderFeedback();
    $('#collab-get-feedback').addEventListener('click', () => {
      const challenge = $('#collab-challenge').value.trim();
      if (challenge.length < 4) { toast('先写一写你卡在哪里，至少 4 个字'); $('#collab-challenge').focus(); return; }
      const result = AI.create(project(), role(), challenge, { description: current().submission?.description || '', challenge });
      current().feedback = { ...(current().feedback || {}), challenge, result }; current().selectedSuggestions = [];
      save(); renderFeedback(); $('#collab-generated-guide').scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('已生成离线预设引导，最终修改由你决定');
    });
    $('#collab-open-ai').addEventListener('click', () => go('collab-ai'));
    $('#collab-replace-image').addEventListener('click', () => {
      const preview = el('div', 'collab-upload-preview', '选择一张新的原创草稿');
      const picker = imagePicker(preview, data => {
        current().submission = { version: `V${(current().versions[current().role]?.length || 0) + 1}`, description: current().submission?.description || '我的本地共创草稿', image: data, time: new Date().toISOString(), role: current().role, adoption: 'pending' };
        if (!current().joined) { toast('先加入项目，再保存自己的草稿'); return; }
        save(); $('#collab-dialog').close(); renderFeedback(); toast('新草稿已保存在本机');
      });
      const wrap = message('更换我的草稿', '图片经本地压缩后保存在当前浏览器，不会上传服务器。'); wrap.append(preview, button('collab-upload-button', '＋ 选择本地图片', () => picker.click()), picker); openDialog(wrap);
    });
    $('#collab-save-reflection').addEventListener('click', () => {
      const revision = $('#collab-revision-note').value.trim();
      if (!current().submission) { toast('先从工作空间提交自己的草稿，再保存修改记录'); return; }
      if (revision.length < 8) { toast('请用至少 8 个字写下你的修改决定'); $('#collab-revision-note').focus(); return; }
      if (!$('#collab-original-confirm').checked) { toast('请确认草稿为原创或已获得授权'); return; }
      current().revision = revision; current().original = true;
      const previous = current().notes; current().notes = [...previous, { text: revision, time: '刚刚', type: 'reflection' }];
      if (!save()) { current().notes = previous; return; }
      $('#collab-reflection-saved').hidden = false; toast('修改思路已保存到共创记录');
      setTimeout(() => { const wrap = message('这次修改，由你做主', '你已经保留了自己的创作决定和修改理由。可以回到工作空间继续创作。'); wrap.append(button('collab-button orange', '回到共创工作空间 →', () => go('collab-workspace'))); openDialog(wrap); }, 500);
    });
    $('#collab-reset-demo').addEventListener('click', () => {
      const wrap = message('重置全部共创演示数据？', '会清除本机保存的项目、求助、申请、草稿、版本、反馈和 AI 对话，不影响 CurioLab 其他模块。此操作不可撤销。');
      wrap.append(button('collab-button orange', '确认重置', () => { [KEY, store.PREVIOUS, OLD_KEY].forEach(key => localStorage.removeItem(key)); location.href = 'collab-home.html'; }), button('collab-button secondary', '取消', () => $('#collab-dialog').close())); openDialog(wrap);
    });
  }
  function renderAiMessage(message) {
    if (message.sender === 'user') { const wrap = el('div', 'collab-chat-message user'); wrap.append(el('span', '', '我的想法'), el('p', '', message.text)); return wrap; }
    const result = message.result;
    const wrap = el('article', 'collab-chat-message ai');
    const heading = el('div', 'collab-chat-ai-name'); const img = el('img'); img.src = 'assets/ip-base.png'; img.alt = '预设 AI 创意导师'; heading.append(img, el('strong', '', result.title), el('span', '', '离线模板')); wrap.append(heading);
    wrap.append(el('p', '', result.intro));
    const steps = el('ol', 'collab-chat-steps');
    [result.question, result.experiment, result.next].forEach((text, index) => { const li = el('li'); li.append(el('b', '', String(index + 1)), el('p', '', text)); steps.append(li); }); wrap.append(steps);
    const actions = el('div', 'collab-chat-actions');
    actions.append(button('', '继续追问这个方向', () => { const input = $('#collab-ai-input'); input.value = `关于${result.topic}，${result.next}`; input.focus(); input.scrollIntoView({ behavior: 'smooth', block: 'center' }); }));
    if (current().submission) actions.append(button('', current().aiPlan === result.experiment ? '已记为修改思路 ✓' : '记为我的修改思路 →', () => { current().aiPlan = result.experiment; current().notes.push({ type: 'ai', text: `从预设引导中选择了一个小实验：${result.experiment}`, time: '刚刚' }); save(); toast('已保存为可编辑的修改思路，返回反馈页继续完善'); }));
    wrap.append(actions, el('p', 'collab-chat-disclaimer', result.footer)); return wrap;
  }
  function renderChat(scroll = false) {
    const item = project(); const data = current();
    document.title = `CurioLab · ${item.title}预设 AI`;
    $('#collab-ai-project-title').textContent = `《${item.title}》 · ${role().name}`;
    $('#collab-ai-project-description').textContent = role().description;
    $('#collab-ai-context-text').textContent = data.submission ? data.submission.description : `尚未提交草稿。可以先围绕“${role().task}”聊聊你的想法。`;
    $('#collab-ai-workspace-link').href = data.joined ? href('collab-workspace') : href('collab-project');
    $('#collab-ai-feedback-link').hidden = !data.submission; $('#collab-ai-feedback-link').href = href('collab-feedback');
    $('#collab-ai-message-count').textContent = `${Math.floor(data.aiMessages.length / 2)} 次思路探索`;
    const list = $('#collab-ai-messages'); list.replaceChildren();
    const intro = el('div', 'collab-chat-message ai welcome'); const name = el('div', 'collab-chat-ai-name'); const img = el('img'); img.src = 'assets/ip-base.png'; img.alt = '预设 AI 创意导师'; name.append(img, el('strong', '', '先想清楚，再动手试试'), el('span', '', '离线模板')); intro.append(name, el('p', '', AI.welcome(item, role(), Boolean(data.submission)))); list.append(intro);
    data.aiMessages.forEach(message => list.append(renderAiMessage(message)));
    if (!data.aiMessages.length) { const empty = el('div', 'collab-ai-empty'); empty.append(el('span', '', '✦'), el('strong', '', '你来说想法，我帮你拆成小步骤'), el('p', '', '不知道怎样开始时，也可以点击下方的一个问题。')); list.append(empty); }
    if (scroll) list.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }
  function sendAiMessage(text) {
    const input = String(text || '').trim();
    if (input.length < 3) { toast('至少写 3 个字，让我了解你想解决的小问题'); return; }
    if (/电话|手机|住址|学校地址|身份证/.test(input)) toast('请勿在对话中留下电话、住址等私人信息');
    const result = AI.create(project(), role(), input, { description: current().submission?.description || '', challenge: current().feedback?.challenge || '' });
    current().aiMessages.push({ sender: 'user', text: input, time: new Date().toISOString() }, { sender: 'ai', result, time: new Date().toISOString() });
    current().aiMessages = current().aiMessages.slice(-24);
    if (!save()) return;
    $('#collab-ai-input').value = ''; renderChat(true);
  }
  function setupAi() {
    renderChat();
    const starters = [$('.collab-ai-starter'), $('#collab-ai-starter-2'), $('#collab-ai-starter-3')];
    role().intents.forEach((text, index) => { starters[index].textContent = `怎样改进${text}？`; starters[index].addEventListener('click', () => { $('#collab-ai-input').value = `我想改进${text}，${role().guide}`; $('#collab-ai-input').focus(); }); });
    $('#collab-ai-form').addEventListener('submit', event => { event.preventDefault(); sendAiMessage($('#collab-ai-input').value); });
    $('#collab-ai-clear').addEventListener('click', () => { const wrap = message('清空这个项目的 AI 对话？', '只清除《' + project().title + '》的本地对话，草稿和修改记录会保留。'); wrap.append(button('collab-button orange', '确认清空', () => { current().aiMessages = []; if (!save()) return; $('#collab-dialog').close(); renderChat(); toast('当前项目的 AI 对话已清空'); }), button('collab-button secondary', '取消', () => $('#collab-dialog').close())); openDialog(wrap); });
  }
  if (page === 'home') {
    if (window.CurioCollabV3?.setupHome) window.CurioCollabV3.setupHome();
    else setupHome();
  }
  if (page === 'project') setupProject();
  if (page === 'workspace') setupWorkspace();
  if (page === 'feedback') setupFeedback();
  if (page === 'ai') setupAi();
})();
