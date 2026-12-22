// Read character records without changing their role in other worlds.
window.WorldCast = () => {
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  const legacy = read('curiolab:ocs:v1', []);
  const profiles = read('curiolab:characters:v1', {});
  const current = Object.values(profiles).map(record => ({
    id: record?.id,
    name: record?.fields?.name,
    bio: [record?.fields?.identity, record?.fields?.personality || record?.fields?.background].filter(Boolean).join(' · '),
    portrait: record?.sketch,
  }));
  const characters = new Map();
  for (const profile of [...(Array.isArray(legacy) ? legacy : []), ...current]) {
    if (typeof profile?.id !== 'string' || !profile.id || typeof profile.name !== 'string' || !profile.name.trim()) continue;
    const id = 'oc:' + profile.id;
    const portrait = /^data:image\/(jpeg|png|webp);base64,/.test(profile.portrait) ? profile.portrait : '';
    characters.set(id, {id, name:profile.name.trim(), bio:String(profile.bio || ''), portrait});
  }
  const samples = [
    ['小岚', '喜欢冒险，随身带着一枚来历不明的星光发夹。'],
    ['阿弦', '钟楼的守夜人，习惯把秘密写进日记。'],
    ['小潮', '喜欢采集城市里的声音，想找到消失的旋律。'],
  ];
  return [...characters.values(), ...samples.map(([name,bio],i) => ({id:'sample:'+i,name,bio,i}))];
};
