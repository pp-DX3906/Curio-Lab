const normalize = title => title.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu, '');
const adultTag = /^(?:r[\s-]?18\+?|18禁|成人向|成人动画|色情|里番|hentai|nsfw)$/i;
const archiveRequests = new Map();

function loadArchive(file) {
  if (!archiveRequests.has(file)) {
    archiveRequests.set(file,fetch(new URL(file, import.meta.url)).then(response => {
      if (!response.ok) throw new Error('Bangumi archive unavailable');
      return response.json();
    }).catch(error => {
      archiveRequests.delete(file);
      throw error;
    }));
  }
  return archiveRequests.get(file);
}

export async function readBangumiArchive(path, {q=''}={}) {
  const isPopular = path === 'popular';
  const {items} = await loadArchive(isPopular ? 'bangumi-popular.json' : 'bangumi-index.json');
  const query = normalize(q);
  const select = ([id,name,originalName]) => ({id,name,originalName,hasCover:true});
  if (isPopular) return items.map(select);
  if (!query) return [];

  const direct = [];
  const partial = [];
  for (const entry of items) {
    const name = normalize(entry[1]);
    const original = normalize(entry[2]);
    if (name.startsWith(query) || original.startsWith(query)) direct.push(entry);
    else if (name.includes(query) || original.includes(query)) partial.push(entry);
  }
  return [...direct,...partial].slice(0,18).map(select);
}

function approvedAnime(record) {
  if (record?.type !== 2 || record.nsfw !== false || !Number.isSafeInteger(record.id) || record.id <= 0) return null;
  const flags = [
    ...(Array.isArray(record.meta_tags) ? record.meta_tags : []),
    ...(Array.isArray(record.tags) ? record.tags.map(tag => tag?.name) : []),
  ];
  if (flags.some(tag => typeof tag === 'string' && adultTag.test(tag.trim()))) return null;
  const name = record.name_cn?.trim() || record.name?.trim();
  if (!name || adultTag.test(name)) return null;
  const coverUrl = [record.images?.medium, record.images?.common, record.images?.large]
    .find(url => typeof url === 'string' && /^https:\/\/lain\.bgm\.tv\/(?:r\/\d+\/)?pic\/cover\//.test(url));
  return {id:record.id,name,originalName:record.name || '',hasCover:!!coverUrl,coverUrl};
}

export async function browseBangumi(path, params={}, signal) {
  const isPopular = path === 'popular';
  try {
    // GitHub Pages runs the same UI as a static site, so it calls the public API directly.
    const timeout = AbortSignal.timeout(2400);
    const response = await fetch('https://api.bgm.tv/v0/search/subjects?limit=18',{
      method:'POST',
      headers:{'content-type':'application/json'},
      body:JSON.stringify({
        keyword:isPopular ? '' : params.q,
        sort:isPopular ? 'heat' : 'match',
        filter:{type:[2],nsfw:false},
      }),
      signal:signal ? AbortSignal.any([signal,timeout]) : timeout,
      credentials:'omit',
    });
    if (!response.ok) throw new Error('Bangumi unavailable');
    const {data} = await response.json();
    if (!Array.isArray(data)) throw new Error('Bangumi returned no catalog');
    const safe = data.map(approvedAnime).filter(Boolean);
    if (safe.length) return safe.slice(0,isPopular ? 9 : 18);
  } catch (error) {
    if (signal?.aborted) throw error;
  }
  return readBangumiArchive(path,params);
}
