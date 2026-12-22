(() => {
  'use strict';
  const KEY = 'curiolab:collab:v3';
  const PREVIOUS = 'curiolab:collab:v2';
  const LEGACY = 'curiolab:collab:v1';
  const read = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };
  const projectDefaults = id => ({
    joined: false, role: id === 'town' ? 'art' : 'story', tasks: [true, true, false, false, false, false],
    submission: null, notes: [], draft: '', original: false, feedback: null, helpful: [], revision: '',
    selectedSuggestions: [], aiMessages: [], aiPlan: '', applicationStatus: 'none', application: null,
    versions: {}, activeVersion: 'V1', outcome: null, demoOwner: false
  });
  const legacy = read(LEGACY);
  const saved = read(KEY) || read(PREVIOUS) || {};
  const state = {
    version: 3, currentProject: 'town', savedProjects: [], projects: {}, customProjects: [],
    helps: [], ...saved
  };
    if (!read(KEY) && !read(PREVIOUS) && legacy && typeof legacy === 'object') {
    const migrated = { ...legacy, aiMessages: [], aiPlan: '' };
    delete migrated.saved;
    delete migrated.savedProjects;
    state.projects.town = { ...state.projects.town, ...migrated };
    state.savedProjects = [...new Set([...(legacy.savedProjects || []), ...(legacy.saved ? ['town'] : [])])];
  }
  Object.keys(state.projects).forEach(id => {
    const data = state.projects[id];
    const versions = { ...(data.versions || {}) };
    if (data.submission && !Object.values(versions).some(list => Array.isArray(list) && list.length)) {
      const role = data.role || 'art';
      versions[role] = [{ ...data.submission, version: data.submission.version || 'V1' }];
    }
    state.projects[id] = {
      ...projectDefaults(id), ...data, versions,
      applicationStatus: data.joined ? 'approved' : (data.applicationStatus || 'none')
    };
  });
  state.version = 3;
  state.customProjects = Array.isArray(state.customProjects) ? state.customProjects : [];
  state.helps = Array.isArray(state.helps) && state.helps.length ? state.helps : [
    { id: 'demo-role', title: '怎样让人物的性格从轮廓里看出来？', direction: '角色创造', challenge: '角色是一位谨慎的发明家，但目前外形和其他居民太相似。', attempt: '尝试过增加工具腰带，还想比较背部轮廓。', expected: '希望获得一个不改变工具设定的轮廓比较建议。', visibility: 'community', image: null, status: 'discussing', feedback: [{ id: 'demo-role-feedback', author: '阿栗（模拟伙伴）', observation: '工具腰带已经说明了职业，肩背线条还比较普通。', impact: '第一眼能认出发明家，但还不容易感受到谨慎。', question: '可以只比较微微前倾和挺直站立两个小版本吗？', demo: true }], mine: false, versions: [], decisions: [], lesson: '' },
    { id: 'demo-scene', title: '港口场景的路线怎样更容易看懂？', direction: '世界构建', challenge: '想表现三条不同用途的路线，但现在画面里的道路都很相似。', attempt: '画过一个总览草图，尝试用建筑大小区分路线。', expected: '希望讨论低成本的空间辨识实验。', visibility: 'community', image: null, status: 'waiting', feedback: [], mine: false, versions: [], decisions: [], lesson: '' }
  ];
  state.customProjects.forEach(project => {
    if (!state.projects[project.id]) state.projects[project.id] = projectDefaults(project.id);
  });
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch { return false; }
  }
  window.CurioCollabState = { KEY, PREVIOUS, LEGACY, state, save, projectDefaults };
})();
