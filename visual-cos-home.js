(() => {
  'use strict';

  const resume = document.querySelector('.home-resume');
  const lessons = document.querySelector('[data-cos-lessons]');
  if (!resume && !lessons) return;

  if (typeof VisualData === 'undefined' || typeof VisualCore === 'undefined') return;
  const D = VisualData;
  const C = VisualCore;

  const ids = ['tanjiro-makeup', 'tanjiro-scar', 'tanjiro-earrings', 'tanjiro-wig'];
  const names = ['眼妆', '疤痕妆', '花札耳饰', '假发造型'];
  const courses = ids.map(id => D.courses.find(course => course.id === id));
  let store;
  try {
    store = C.normalize(JSON.parse(localStorage.getItem('curiolab:visual:v1') || 'null'));
  } catch {
    store = C.empty();
  }
  C.splitTanjiroCourses(store);

  const progress = courses.map(course => {
    const state = C.progress(store, course.id);
    return {
      state,
      count: course.steps.filter((_, step) => state.steps[step]).length,
      done: C.complete(course, state),
    };
  });
  const started = progress.map(({state, done}, index) => ({index, date: done ? '' : state.updatedAt}))
    .filter(entry => entry.date).sort((a, b) => b.date.localeCompare(a.date));
  const active = started[0]?.index ?? Math.max(0, progress.findIndex(entry => !entry.done));
  const count = progress.reduce((sum, entry) => sum + entry.count, 0);
  const total = courses.reduce((sum, course) => sum + course.steps.length, 0);
  const countText = count + ' / ' + total + ' 步';

  function nextLesson(index) {
    const course = courses[index];
    const {state, count, done} = progress[index];
    const query = {course:course.id};
    if (done) return C.route('map', query);
    if (!state.updatedAt && !count && !Object.values(state.materials).some(Boolean) && !state.basicDone) return C.route('course', query);
    if (course.type === 'makeup' && course.needsBasics !== false && state.level === '0' && !state.basicDone) return C.route('basics', query);
    if (!course.materials.every(([id]) => state.materials[id])) return C.route('materials', query);
    if (!state.principles) return C.route('principles', query);
    return C.route('lesson', {...query, step:Math.max(0, course.steps.findIndex((_, step) => !state.steps[step]))});
  }

  if (resume) {
    const portrait = resume.querySelector('.home-resume-portrait');
    const role = D.roles.find(role => role.id === 'tanjiro');
    const [x, y, width, height, sheetWidth, sheetHeight] = role.crop;
    portrait.style.backgroundImage = `url('visual-assets/${role.image}')`;
    portrait.style.backgroundSize = `${sheetWidth / width * 100}% ${sheetHeight / height * 100}%`;
    portrait.style.backgroundPosition = `${x / (sheetWidth - width) * 100}% ${y / (sheetHeight - height) * 100}%`;
    resume.querySelector('[data-resume-step]').textContent = names[active];
    resume.querySelector('[data-resume-count]').textContent = countText;
    const meter = resume.querySelector('[data-resume-meter]');
    meter.max = total;
    meter.value = count;
  }

  if (lessons) {
    document.querySelector('[data-cos-total]').textContent = '已完成 ' + countText;
    const button = document.querySelector('[data-cos-continue]');
    button.href = nextLesson(active);
    button.textContent = '继续' + names[active];

    courses.forEach((course, index) => {
      const {count, done} = progress[index];
      const link = document.createElement('a');
      link.className = 'cos-lesson';
      link.href = nextLesson(index);
      if (index === active) link.classList.add('cos-lesson-active');
      const image = document.createElement('img');
      image.src = 'visual-assets/' + course.image;
      image.alt = '';
      const title = document.createElement('strong');
      title.textContent = names[index];
      const detail = document.createElement('span');
      detail.textContent = done ? '已完成' : count + ' / ' + course.steps.length + ' 步';
      link.append(image, title, detail);
      lessons.append(link);
    });
  }

  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  window.addEventListener('storage', event => { if (event.key === 'curiolab:visual:v1') location.reload(); });
})();
