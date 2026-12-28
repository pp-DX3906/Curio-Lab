(()=>{
const app=document.querySelector('#world-screen'),G=WorldGuide,key='curiolab:world:v1',host=!!window.CurioHost
let db=[],w,draft={},page,arg,volatile=false
try{db=JSON.parse(localStorage.getItem(key)||'[]')}catch{volatile=true}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const B=(label,act,x='',cls='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" data-x="'+esc(x)+'">'+label+'</button>'
const go=(t,p,x='',c='cta')=>B(t,p,x,c)
const artClass=(i,title)=>'art i'+i+(String(i)==='0'&&/^《?(空中小镇|云栖镇)》?$/.test(title||'')?' town-cover':'')
const art=(i,inner='',title)=>'<div class="'+artClass(i,title)+'">'+inner+'</div>'
const cover=o=>!o.manual&&G.theme(o)==='energy'&&o.plan==='铺设太阳能板'?1:o.pic
const card=(s,c='')=>'<section class="'+c+'">'+s+'</section>'
const head=(name,back='home',end='')=>'<header>'+B('‹',back)+ '<h1>'+name+'</h1>'+end+'</header>'
const fields={rule:'规则',place:'地点',person:'角色',event:'故事',culture:'社会与文化',past:'历史与传说',asset:'视觉素材',idea:'世界概况'}
const keys=Object.keys(fields),extra=['这里有什么特殊的节日或制度？','哪件往事至今影响着居民？','一件道具或场景参考来自哪里？','用一句话介绍这个世界。']
const paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M2 9L12 4L22 9L12 14Z M6 12V17Q12 22 18 17V12 M22 9V16','M5 12H19M12 5V19','M8 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8 M1 21Q1 14 8 14T15 21 M15 5Q22 8 15 12 M17 14Q22 15 22 21','M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21','M4 6H20M4 12H20M4 18H20M9 4V8M15 10V14M7 16V20','M12 22Q-3 5 12 3Q27 5 12 22 M12 13a3 3 0 1 0 0-6a3 3 0 1 0 0 6']
const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg>'
const nav=()=>host ? document.querySelector('#mobile-world-nav').innerHTML : '<nav class="world-local-nav">'+B(icon(0)+'世界首页','home')+B(icon(2)+'开始创作','goal')+B(icon(4)+'我的世界','list')+'</nav>'
const input=(k,label,val='',multi=false)=>'<label>'+label+(multi?'<textarea maxlength="500" name="'+k+'">'+esc(val)+'</textarea>':'<input required maxlength="36" name="'+k+'" value="'+esc(val)+'">')+'</label>'
const form=(s,t)=>'<div data-editor>'+s+'<p role="alert" hidden></p>'+B(t,'commit','','cta')+'</div>'
const chips=(arr,act='fill')=>'<div class="chips">'+arr.map(t=>B(esc(t),act,t)).join('')+'</div>'
const row=(o)=>B(picture(o)+'<span>'+esc(o.name)+'<small>'+o.goal+' · '+(o.done?'已归档':'草稿')+' · '+o.date+'</small></span>›','open',o.id,'row item')
const template=i=>{
 const title=i===0?'空中小镇':G.seeds[i][0]
 return B(art(i,i===0?'<mark>示例世界</mark>':'',title)+'<b>'+title+'</b>','goal',i,'tile')
}
function save(note){
 w.date=new Date().toLocaleDateString('zh-CN');w.log.unshift([w.date,note]);db=[w,...db.filter(o=>o.id!==w.id)]
 try{localStorage.setItem(key,JSON.stringify(db));volatile=false;window.dispatchEvent(new Event('curiolab:achievement-save'))}catch{volatile=true}
}
function scene(){return picture(w,B('更换封面','cover','','change'))+'<div class="row"><h2>'+esc(w.name)+'</h2>'+B('改名','edit','idea')+'<mark>'+w.goal+'</mark></div>'}
const crisis=()=>G.theme(w)==='energy'
function chain(){
 let a=[w.rule||'添加规则',w.event===G.seeds[0][5]?'晶石仅剩三天':w.event||'添加事件',w.plan||w.reply||'推演影响']
 return '<div class="flow">'+a.map((s,i)=>B(esc(s.slice(0,12)+(s.length>12?'…':'')),i===2?'guide':'edit',i?'event':'rule')).join(' → ')+'</div>'
}
function prompt(k){let i=keys.indexOf(k);return i<4?G.goals[w.goal][i]:extra[i-4]}
function mentor(){return '<h3>✧ AI 创作导师 <small>模拟引导</small></h3><p>'+esc(G.feedback(w)[0])+'</p>'}
let trail=false
const uid=()=>Date.now()+'-'+Math.random().toString(36).slice(2)
const branches=()=>w.nodes||[]
const hints={
 memory:['出现记忆交易市场','朋友要求收回回忆','有人靠出售记忆生活'],
 time:['只有日记保留了昨天','钟楼停止报时'],
 whale:['居民轮流为巨鲸引航','小镇跟随巨鲸迁徙'],
 energy:['飞艇停航','出现能源配给制度','商人改用风帆']}
function tree(parent='',level=0){
 let children=branches().filter(n=>n.parent===parent)
 return children.map(n=>'<div class="branch" style="margin-left:'+(level<3?12:0)+'px">'+B(esc(n.text),'node',n.id)+B('＋','add',n.id)+tree(n.id,level+1)+'</div>').join('')
}
function graph(){
 return card('<h3>影响关系图</h3><p class="root">'+esc(w.rule||w.idea||w.name)+'</p>'+tree()+'<small>点文字修改，点 ＋ 继续推演下一层。</small>'+go('＋ 添加直接影响','add','','wide'),'blue')
}
const library=WorldCast()
G.seeds[4]=['回忆书店','记忆可以买卖。','记忆只能卖一次','午夜书店','小岚','橱窗里出现了一段从未出售的回忆。']
const person=id=>library.find(c=>c.id===id)
const cast=()=>w.cast||[]
const face=c=>c.portrait?'<img class="face" alt="" src="'+esc(c.portrait)+'">':'<span class="face f'+(c.i??'plain')+'">'+(c.i==null?esc(c.name[0]):'')+'</span>'
const profile=c=>person(c.id)||{...c,bio:'原始档案暂不可用'}
const portrait=(c,a,info)=>B(face(c)+'<span>'+esc(c.name)+'<small>'+esc(info)+'</small></span>›',a,c.id,'row item')
const residents=()=>'<div class="cast">'+cast().map(c=>portrait(profile(c),'role',[c.role,c.location].filter(Boolean).join(' · '))).join('')+'</div>'
const tabs=p=>'<div class="tabs">'+['desk','explore','archive'].map((q,i)=>B(['我的世界','创作探索','世界档案'][i],q,'',p===q?'active':'')).join('')+'</div>'
const picture=(o,inner='')=>{
 const sketch=o.sketches?.[o.coverSketch]?.at(-1)
 if(sketch&&!o.manual&&!o.photo)return '<div class="art own"><img data-version="'+esc(sketch.id)+'" alt="'+esc(sketch.name)+'">'+inner+'</div>'
 return art(cover(o),(o.photo?'<img alt="自选封面" src="'+esc(o.photo)+'">':'')+inner,o.name)
}
const choice=()=>[0,2,3,4].map(i=>B(['云海','','月夜','深海','书店'][i],'pic',i)).join('')
function current(){
 const first=cast()[0], who=first?profile(first).name:w.person||'主角',place=w.place||'这里',other=cast()[1]?profile(cast()[1]).name:'朋友'
 const memory=G.theme(w)==='memory'
 if(!w.rule)return ['rule',memory?'一段记忆能卖给几个人？':prompt('rule'),'定下第一条规则']
 if(!w.place)return ['place',w.rule===w.idea?'在「'+w.rule+'」的世界里，你最想去哪里？':memory?'人们在哪里交换记忆？':crisis()?'运送晶石的飞艇在哪里停靠？':prompt('place'),'创造地点']
 if(!first&&!w.person)return ['cast','谁会在「'+place+'」遇到麻烦？','让角色登场']
 if(!w.event)return ['event',memory?who+'在'+place+'认出了自己从没卖过的记忆。'+other+'知道真相吗？':crisis()?who+'在'+place+'发现能源告急。还能撑多久？':who+'来到'+place+'。'+prompt('event'),'写下故事转折']
 if(!w.plan)return ['guide',who+'会怎么做？'+G.feedback(w)[0],'做出选择']
 if(!branches().length)return ['add','「'+w.plan+'」会怎样改变'+other+'的生活？','记录一个影响']
 return ['archive','世界已经有了自己的故事。想让谁来读第一版？','查看世界档案']
}
function challenge(){
 const [key,q,label]=current()
 return card('<small>✧ 创作导师 · 模拟引导</small><p><b>'+esc(q)+'</b></p>'+go(label,fields[key]?'edit':key,fields[key]?key:''),'yellow')
}
function badges(){
 const marks=[w.rule&&'世界诞生', (cast().length||w.person)?'居民登场':'',w.event&&'故事萌芽',branches().length?'万物相连':'',w.reply&&'换位思考'].filter(Boolean)
 return marks.length?'<h2>创作足迹</h2>'+marks.map(m=>'<span class="star">✦ '+m+'</span>').join(''):''
}
const review=()=>w.review?card('规则已改变，原来的推演还成立吗？'+go('已检查，保留原设定','review','','wide'),'yellow'):''

const gallery=()=>w.sketches||[]
const thumb=v=>'<img class="thumb" data-version="'+esc(v.id)+'" alt="'+esc(v.name)+'">'
function pictures(full=false){
 return '<div class="row"><h2>灵感画板</h2>'+B('＋ 画画或上传','draw')+'</div>'+
 (!gallery().length?'<small>画个草图、上传手绘照片，或继续用文字创作。</small>':
 gallery().map((a,i)=>{
 const v=a.at(-1)
 return full?card('<h3>'+esc(v.name)+'</h3><small>'+esc([v.type,v.source,v.link].filter(Boolean).join(' · '))+'</small>'+thumb(v)+'<p>'+esc(v.note)+'</p>'+(a.length===1?'<div class="coach"><small>下一步 · 根据你选的主题</small><p>'+esc(WorldArt.prompts[v.topic]?.[0])+'</p>'+B('继续修改，保留第一版','draw',i,'wide')+'</div>':B('继续修改','draw',i,'wide')) +B('用这幅画制作成长卡','growth',i,'wide')+(a.length>1?'<details><summary>比较改动 · 共 '+a.length+' 版</summary>'+a.map((r,j)=>'<h3>第 '+(j+1)+' 版 · '+esc(r.source)+'</h3>'+thumb(r)+'<p>'+esc(r.note)+'</p>').join('')+'</details>':'')):
 B(thumb(v)+'<span>'+esc(v.name)+'<small>'+esc(v.source)+' · 第 '+a.length+' 版</small></span>›','draw',i,'row item')
 }).join(''))
}
const optionList=(items,current)=>items.map(t=>'<option '+(t===current?'selected':'')+'>'+esc(t)+'</option>').join('')
function editor(old){
 const links=[w.place,w.asset,w.rule,...cast().map(c=>profile(c).name)].filter(Boolean)
 return head('灵感画板',w.fresh?'home':'desk')+'<small>'+(/瀑布/.test(w.idea)?'先画岛和瀑布，保存第一版。再想想水从哪里来。':'先画出想法，再挑一个细节试着改一改。')+'</small>'+
 '<fieldset id="controls" disabled><div id="pad"><div class="row"><button id="pen" aria-pressed="true">画笔</button><button id="rub">橡皮</button><button id="type">文字</button><button id="expand">展开</button></div><input hidden id="labelText" maxlength="18" placeholder="输入后点画布放置文字"><div class="row"><input aria-label="颜色" id="color" type="color" value="#245caf"><input aria-label="粗细" id="size" type="range" min="2" max="32" value="7"><button id="undo">撤销</button><button id="redo">重做</button></div><canvas aria-label="绘图区域" id="sheet" width="900" height="600"></canvas></div><label class="wide upload">上传或更换底图<input type="file" id="paper" accept="image/png,image/jpeg,image/webp"></label><small>橡皮只擦画笔和文字。请避开人脸和个人信息。</small></fieldset>'+
 '<p id="artmsg" role="status"></p><details class="art-meta"><summary>给画起名、选类型或关联角色（选填）</summary><label>作品名称<input id="artname" maxlength="36" placeholder="例如：云雾收集塔" value="'+esc(old?.name)+'"></label><div><label>作品类型<select id="kind">'+optionList(['场景草图','世界地图','道具设计','生物设计','自由绘制'],old?.type)+'</select></label></div>'+
 '<label>关联地点、道具或角色<input id="link" list="links" maxlength="100" placeholder="选择已有设定或自己填写" value="'+esc(old?.link??w.place)+'"><datalist id="links">'+optionList(links)+'</datalist></label></details>'+
 '<label>想探索什么？<select id="topic">'+optionList(Object.keys(WorldArt.prompts))+'</select></label>'+
 card('<small>创作导师 · 根据主题提问，未识别图片</small><h3 id="ask"></h3><p id="tip"></p>','blue')+
 '<label>我画了什么？为什么这样改？（可选）<textarea id="note" maxlength="300"></textarea></label><button id="saveArt" class="cta" disabled>'+(old?'另存为下一版':'保存草图')+'</button><button class="wide" id="download">下载图片</button><small>仅存本机，离开前请保存。原稿可在世界档案中查看。</small>'
}

function perspective(c){
 const who=profile(c).name
 const place=c.location||w.place
 return who+(c.role?'是'+c.role:'')+'。'+(place?'在'+place+'，':'')+
 (w.rule?'「'+w.rule+'」会给'+who+'带来什么麻烦？':'如果这里突然发生变化，'+who+'最想保护什么？')
}
function growth(index){
 const versions=gallery()[index]||[]
 const latest=versions.at(-1)
 const saved=w.cards?.[latest?.id||index]
 const question=WorldArt.prompts[latest?.topic]?.[0]||
  (cast().length?perspective(cast()[0]):w.rule||w.event?G.feedback(w)[0]:'我想创造一个怎样的世界？')
 const field=(name,label,value)=>'<label>'+label+'<textarea name="'+name+'" maxlength="500">'+esc(value)+'</textarea></label>'
 return head('我的创作成长卡','archive')+'<h2>'+esc(w.name)+'</h2>'+
 (latest?card('<h3>'+esc(latest.name)+'</h3>'+(versions.length>1?'第一版'+thumb(versions[0])+'第 '+versions.length+' 版':'我的草图')+thumb(latest)):'')+
 '<small>改成自己的话吧。只会保存到这台设备，不会自动发布。</small>'+
 field('question','我在想',saved?.question??question)+
 field('choice','我的设计或改动',saved?.choice??(latest?.note||w.plan||w.event||w.rule||w.idea))+
 field('thought','我发现了什么？还有什么想试？（选填）',saved?.thought??w.reply)+
 '<p role="status"></p>'+go('保存并预览成长卡','preview',index)+
 '<div id="result"></div>'
}
async function preview(index){
 const area=app.querySelector('#result'),status=app.querySelector('[role=status]')
 const data=Object.fromEntries([...app.querySelectorAll('textarea')].map(t=>[t.name,t.value.trim()]))
 if(!data.choice){status.textContent='先写下一个自己的想法吧。';return}
 w.cards={...w.cards,[gallery()[index]?.at(-1)?.id||index]:data}
 save('整理创作成长卡')
 const note=volatile?'本机空间不足，修改未保存。':'已保存在本机。'
 status.textContent=note+'正在制作图片…'
 const versions=gallery()[index]||[]
 const selected=versions.length>1?[versions[0],versions.at(-1)]:versions
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const items=[]
 let y=85
 function line(text,size,bold=false,color='#172743'){
  const font=(bold?'bold ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
  ctx.font=font
  let row=''
  function flush(){items.push({row,font,color,y});y+=size*1.45;row=''}
  for(const ch of text){
   if(ch==='\n'){flush();continue}
   if(ctx.measureText(row+ch).width>920)flush()
   row+=ch
  }
  flush()
 }
 try{
  line('CurioLab    /    世界构建     ·     我的创作成长卡',34,true,'#315caa')
  y+=35
  line(w.name,58,true)
  const images=await Promise.all(selected.map(async v=>{
   const img=new Image()
   img.src=await WorldArt.preview(v.id)
   await img.decode()
   return img
  }))
  const top=y,width=images.length===2?450:920
  if(images.length)y+=width*2/3+88
  for(const [label,value] of [['我在想',data.question],['我的设计',data.choice],['我的发现与下一步',data.thought]]){
   if(!value)continue
   y+=32
   line(label,35,true,'#315caa')
   y+=10
   line(value,42)
  }
  canvas.width=1080;canvas.height=Math.ceil(y+55)
  ctx.fillStyle='#dceaff';ctx.fillRect(0,0,1080,canvas.height)
  ctx.fillStyle='#fff';ctx.fillRect(30,30,1020,canvas.height-60)
  ctx.fillStyle='#ff912e';ctx.fillRect(80,109,90,9)
  for(const t of items){ctx.font=t.font;ctx.fillStyle=t.color;ctx.fillText(t.row,80,t.y)}
  images.forEach((img,i)=>{
   const left=80+i*470
   ctx.drawImage(img,left,top,width,width*2/3)
   ctx.font='32px sans-serif';ctx.fillStyle='#315caa'
   ctx.fillText('第 '+(i?versions.length:1)+' 版',left,top+width*2/3+45)
  })
  const url=canvas.toDataURL('image/png')
  if(!area.isConnected||[...app.querySelectorAll('textarea')].some(t=>data[t.name]!==t.value.trim()))return
  if(!url.startsWith('data:image/png'))throw Error()
  area.innerHTML='<img class="thumb" alt="成长卡预览"><p>请检查图片和文字，避免透露个人信息。</p><a class="wide" download="我的创作成长卡.png">下载成长卡图片</a><small>也可以长按图片保存，再发给家人或朋友。</small>'
  area.querySelector('img').src=area.querySelector('a').href=url
  status.textContent=note
  area.scrollIntoView({block:'start'})
 }catch{status.textContent=note+'图片制作失败，请检查草图是否可用，或返回档案制作文字卡。'}
}
function render(p,x='',restore=false){
 if(typeof history!=='undefined'&&!restore){
 try{
 const state={view:p,x,id:w?.id,draft:{...draft}}
 if(p==='goal')state.draft={}
 if(!trail||page==='draw'||page===p||p==='home'||['edit','node','add','guide','start','rename','remove','invite'].includes(page)&&p!=='guide')history.replaceState(state,'')
 else history.pushState(state,'')
 trail=true
 }catch{}
 }

 page=p;arg=x
 let out='',seed=G.seeds[draft.seed],next=w&&keys.slice(0,4).find(k=>!w[k])
 switch(p){
 case 'remove':
 out=head('删除世界','list')+card('<h2>'+esc(w.name)+'</h2>删除后无法恢复此世界和创作记录。'+go('取消，保留世界','list')+go('确认删除','erase','','wide'));break
 case 'node':
 case 'add':{
 const n=branches().find(n=>n.id===x)
 const parent=p==='node'?n?.parent:x
 const base=branches().find(m=>m.id===parent)?.text||w.rule||w.idea||w.name
 out=head('影响关系图','desk')+card('<small>从这条设定出发</small><p>'+esc(base)+'</p>','blue')+form(input('text','这会带来什么影响？',p==='node'?n?.text:'')+(!parent?chips(hints[G.theme(w)]||[]):'')+'<small>你可以添加多个不同的后果。</small>','保存影响')+(p==='node'?go('移除此项，保留下级影响','prune',x,'wide'):'');break}
 case 'home':
 out=head('世界构建',host?'exit':'list',B('我的世界','list'))+
 '<div class="launch">'+art(0,'<b>你的世界，从哪里开始？</b>','空中小镇')+
 form('<label>给世界定一条奇妙的规则<input name="idea" required maxlength="120" placeholder="比如，每座岛都会跟着音乐移动"></label>','从这条规则出发')+
 '<div class="starts">'+B('画画或上传','blank')+B('从角色出发','origin')+'</div>'+
 B('按游戏、小说等方向创作 ›','goal','','purpose')+'</div>'+
 (db.length?'<h2>继续创作</h2>'+row(db[0]):'')+
 '<h2>想找点灵感？</h2><div class="grid">'+template(0)+template(4)+template(3)+template(2)+'</div>'+
 go('跟着画 · 浮空岛的水从哪里来？','quick','','wide')+nav();break
 case 'goal':
 draft={seed:x,pic:Number(x||0),oc:draft.pending};seed=G.seeds[x]
 out=head('创作目标')+(draft.oc?card('为'+esc(person(draft.oc)?.name)+'创造世界','blue'):'')+(seed?art(x,'',seed[0])+'<h2>'+seed[0]+' · 示例模板</h2>':'')+'<h2>你想用这个世界做什么？</h2><p>选个方向，我们会给你不同的创作提示。</p>'+Object.entries(G.goals).map(([g,v])=>B('<span>'+g+'<small>'+v[3]+'</small></span>›','start',g,'row item')).join('');break
 case 'start':
 draft.goal=x
 out=head('世界的起点','reguide')+art(draft.pic,'',seed?.[0])+'<div class="chips">'+choice()+'</div><mark>'+x+'</mark>'+form(input('name','世界名称',seed?.[0])+input('idea','这个世界有什么特别之处？',seed?.[1],true)+chips(['记忆可以买卖','时间每天重置','城市建在巨鲸背上'])+'<label>创作方式<select name="mode"><option>引导式创作</option><option>自由构建</option></select></label>','进入我的世界');break
 case 'origin':
 case 'cast':{
 const origin=p==='origin'
 out=head(origin?'从角色出发':'选择居民',origin?'home':'desk')+'<p>选择一位角色，原始档案会保留。</p>'+library.map(c=>portrait(c,origin?'pick':'role',(c.id.startsWith('sample:')?'示例 · ':'')+c.bio)).join('')+(origin?'':go('手写角色设定','edit','person','wide'));break}
 case 'role':{
 const link=cast().find(c=>c.id===x),c=person(x)||link
 if(!c)return render('desk')
 out=head('角色在这个世界里','desk')+card(face(c)+'<h2>'+esc(c.name)+'</h2><p>'+esc(c.bio)+'</p>','blue')+form(input('role','在这里的身份',link?.role|| (G.theme(w)==='memory'?'记忆保管员':w.town?'晶石采集员':'居民'))+input('location','常去的地点',link?.location??w.place,true)+input('tie','与其他角色的关系或秘密',link?.tie,true),link?'保存身份':'加入这个世界')+(link?go('移出本世界，保留原角色','unlink',x,'wide'):'');break}
 case 'cover':
 out=head('更换封面','desk')+picture(w)+'<div class="chips">'+choice()+'</div><label class="wide upload">上传自己的插画<input id="upload" type="file" accept="image/png,image/jpeg,image/webp"></label><p role="status">选择后自动保存到本机。建议使用横版插画。</p>'+go('返回我的世界','desk');break
 case 'draw': out='<div id="drawing">'+editor(gallery()[x]?.at(-1))+'</div>';break
 case 'desk':
 out=head('世界工作台','home',B('作品库','list'))+tabs(p)+scene()+review()+(w.mode==='引导式创作'?challenge():go('看看这个世界会发生什么','explore'))+
 pictures()+'<div class="row"><h2>世界居民</h2>'+B('＋ 添加角色','cast')+'</div>'+residents()+(w.person?card(esc(w.person)):'')+(!cast().length&&!w.person?'<p>从图鉴中选一位角色，让故事有个主角。</p>':'')+
 '<h2>世界设定</h2>'+card(keys.slice(0,4).map((k,i)=>B(icon([5,6,3,4][i])+fields[k]+(w[k]||k==='person'&&cast().length?' ✓':''),k==='person'?'cast':'edit',k)).join(''),'tools')+'<details><summary>更多设定与创作方式</summary>'+chips(keys.slice(4).map(k=>fields[k]),'more')+go(w.mode==='自由构建'?'开启引导式创作':'切换自由构建','mode','','wide')+'</details>';break
 case 'explore':{
 let [,topic,tip]=G.feedback(w)
 out=head('创作探索','home')+tabs(p)+challenge()+review()+'<details><summary>知识卡 · '+topic+'</summary><p>'+tip+'</p></details>'+chain()+graph()+go('一起推演','guide','','wide')+badges();break}
 case 'edit':{
 let s=G.seeds[w.seed],i=keys.indexOf(x)
 let options=x==='rule'&&G.theme(w)==='memory'?['记忆只能卖一次','共享记忆需要双方同意']:x==='rule'&&w.town?['晶石会耗尽','晶石无限再生','天空鲸托起小镇']:x==='event'&&w.town&&!crisis()?['一座神秘浮岛突然出现']:s&&i<4?[s[i+2]]:[]
 if(G.theme(w)==='memory'&&i>0&&i<4)options=[['午夜书店','记忆交易所','回忆修复室'],['小岚 · 记忆保管员','阿禾 · 丢失回忆的旅人'],['朋友认出了被卖掉的回忆','一段记忆出现了两个主人']][i-1]
 if(x==='event'&&cast().length&&G.theme(w)==='memory')options.unshift(profile(cast()[0]).name+'发现自己的记忆正在出售')
 if(x==='person')options.push('星航学徒 · 示例 OC')
 out=head('编辑'+fields[x],'desk')+(x==='event'&&cast().length?card('<h3>换个角色想一想</h3>'+cast().map(c=>'<details><summary>'+esc(profile(c).name)+'</summary><p>'+esc(perspective(c))+'</p></details>').join(''),'yellow'):'')+card('<mark>'+w.goal+'</mark><p>'+prompt(x)+'</p>','blue')+form((x==='idea'?input('name','世界名称',w.name):'')+input(x,fields[x],w[x],true)+(options.length?'<small>点选示例后可自由改写</small>'+chips(options):'')+(x==='rule'&&w.rule?'<small>原来的推演和分支会保留，修改后可以重新检查它们。</small>':''),'保存设定');break}
 case 'guide':{
 let [,title,tip]=G.feedback(w)
 out=head('连锁推演','desk')+chain()+card(mentor(),'blue')+'<details><summary>知识卡 · '+title+'</summary><p>'+tip+'</p></details>'+
 (crisis()?'<h2>你打算怎么做？</h2>'+chips(['铺设太阳能板','限制用电','向邻岛求援','自定义方案'],'plan'):G.theme(w)==='memory'?chips(['调查记忆来源','请朋友一起确认','拒绝这次交易','自定义方案'],'plan'):'')+
 form(input('plan','我的方案',w.plan)+input('reply','会带来什么变化？也可以解释为什么保留矛盾。',w.reply,true),'保存推演')+go('回去修改规则','edit','rule','wide');break}
 case 'growth': out=growth(x);break
 case 'archive':
 out=head('世界观档案','home')+tabs(p)+scene()+badges()+go('制作文字成长卡','growth','text','wide')+pictures(true)+residents()+cast().filter(c=>c.tie).map(c=>card(esc(profile(c).name)+' · '+esc(c.tie))).join('')+'<h2>创作脉络</h2>'+chain()+(branches().length?graph():'')+Object.entries({...fields,plan:'我的方案',reply:'影响与反思'}).filter(([k])=>w[k]).map(([k,l])=>card('<div class="row"><h3>'+l+'</h3>'+B('编辑',fields[k]?'edit':'guide',k)+'</div><p>'+esc(w[k])+'</p>')).join('')+'<details><summary>查看创作记录</summary>'+w.log.map(([d,l])=>'<p>'+esc(d)+' '+esc(l)+'</p>').join('')+'</details>'+go(w.done?'查看我的世界':'保存到本机图鉴',w.done?'list':'finish')+'<a class="wide" href="collab-help.html?new=1&amp;world=1">为世界设定征求建议（模拟反馈） ›</a>'+(host&&w.invite&&!volatile?'<a class="wide" href="collab-project-create.html?world='+encodeURIComponent(w.id)+'">用已保存的邀请起草招募（仅本机） ›</a>':'')+go('拟一份共创邀请','invite','','wide')+go('继续完善','desk','','wide');break
 case 'invite':
 out=head('共创邀请','archive')+form(input('invite','邀请草稿 · 仅保存在本机',w.invite||'我正在创作《'+w.name+'》。'+w.idea+'\n想找伙伴一起设计角色和场景，欢迎分享你的想法！',true),'保存邀请草稿')+(host?'<a class="wide" href="collab-home.html">浏览共创社区（不会发布草稿）</a>':'');break
 case 'list':
 out=head('我的世界')+'<small>仅保存在当前浏览器 · 点选作品继续编辑</small>'+db.map(o=>row(o)+'<div class="row">'+B('创建副本','copy',o.id)+B('删除','remove',o.id)+'</div>'+'<details><summary>创作记录 · '+o.log.length+' 条</summary>'+o.log.map(([date,n])=>'<p>'+date+'　'+esc(n)+'</p>').join('<hr>')+'</details>').join('')+go('＋ 创造新世界','goal')+go('返回世界首页','home','','wide');break
 }
 app.innerHTML=(volatile?'<p role="alert">本次修改仅在当前页有效，刷新后会丢失。</p>':'')+out
 app.querySelector('header button').ariaLabel='返回'
 WorldArt.loadImages(app)
 if(p==='growth'){
  const invalidate=()=>{
   app.querySelector('#result').replaceChildren()
   app.querySelector('[role=status]').textContent='修改后请重新保存并预览。'
  }
  app.querySelectorAll('textarea').forEach(t=>t.oninput=invalidate)
 }
 if(p==='draw'){
 const old=gallery()[x]?.at(-1)
 WorldArt.mount(app.querySelector('#drawing'),old,({energy:'能源',memory:'记忆',whale:'生物'})[G.theme(w)]||(/瀑布|雨水/.test(w.idea)?'水源':'自由观察'),meta=>{
 if(page!=='draw'||arg!==x)return
 if(w.fresh){
 delete w.fresh
 w.coverSketch=0
 if(meta.name!=='灵感草图')w.name=meta.name
 }
 w.sketches=gallery()
 if(old){w.sketches[x].push(meta);}else w.sketches.push([meta])
 save('保存作品 · '+meta.name+' · '+meta.note)
 render('archive');app.querySelector('.thumb[data-version="'+meta.id+'"]')?.scrollIntoView({block:'center'})
 })
 }
 app.parentElement.scrollTop=0
 scrollTo(0,0)
}
app.onclick=e=>{
 let el=e.target.closest('[data-act]');if(!el)return
 let {act:a,x}=el.dataset
 if(a==='preview')return preview(x)
 if(a==='blank'){
 w={id:uid(),goal:'自由幻想',mode:'自由构建',pic:0,name:'我的画中世界',idea:'',log:[],fresh:true}
 return render('draw')
 }
 if(a==='quick'){
 w={id:uid(),goal:'自由幻想',mode:'引导式创作',seed:'0',town:true,pic:0,name:'云上水源',idea:'浮空岛有一条不停流淌的瀑布。',place:'云上瀑布',log:[]}
 save('创建浮空岛草图练习');return render('draw')
 }
 if(a==='pick'){draft={pending:x};return render('goal')}
 if(a==='unlink'){w.cast=cast().filter(c=>c.id!==x);save('移出角色，保留原档案');return render('desk')}
 if(a==='pic'&&page==='cover'){delete w.photo;w.manual=true;w.pic=Number(x);save('更换封面');return render('desk')}
 if(a==='remove'||a==='copy'){
 w=db.find(o=>o.id===x)
 if(a==='remove')return render(a,x)
 w={...JSON.parse(JSON.stringify(w)),id:uid(),name:w.name.slice(0,30)+' · 副本',done:false,log:[]}
 save('创建副本');return render('list')
 }
 if(a==='erase'){
 let keep=db.filter(o=>o.id!==w.id)
 try{localStorage.setItem(key,JSON.stringify(keep));WorldArt.removeUnused(w,keep).catch(()=>{})}catch{volatile=true}
 db=keep;w=null;return render('list')
 }
 if(a==='review'){w.review=false;save('检查并保留推演');return render('desk')}
 if(a==='prune'){
 const parent=branches().find(n=>n.id===x).parent
 w.nodes=branches().filter(n=>n.id!==x).map(n=>n.parent===x?{...n,parent}:n)
 save('移除影响');return render('desk')
 }
 if(a==='commit')return commit()
 if(a==='exit'){location.href=location.search.includes('academy')?'academy.html':'index.html';return}
 if(a==='reguide'){draft.pending=draft.oc;return render('goal',draft.seed)}
 if(a==='open'){w=db.find(o=>o.id===x);return render('desk')}
 if(a==='fill'){app.querySelector('[data-editor] textarea, [name=text]').value=x;return}
 if(a==='pic'){draft.manual=true;draft.pic=Number(x);app.querySelector('.art').className=artClass(x,G.seeds[draft.seed]?.[0]);return}
 if(a==='more')return render('edit',keys.find(k=>fields[k]===x))
 if(a==='plan'){
 let plan=x==='自定义方案'?'':x;app.querySelector('[name=plan]').value=plan
 const [question,topic,tip]=G.feedback({...w,plan})
 app.querySelector('.blue p').textContent=question
 app.querySelector('details summary').textContent='知识卡 · '+topic
 app.querySelector('details p').textContent=tip
 app.querySelector('[name=plan]').focus();return}
 if(a==='mode'){w.mode=w.mode==='自由构建'?'引导式创作':'自由构建';save(w.mode);return render('desk')}
 if(a==='finish'){w.done=true;save('已归档');return render('list')}
 render(a,x)
}
app.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing&&e.target.tagName==='INPUT'){e.preventDefault();commit()}
}
function commit(){
 const editor=app.querySelector('[data-editor]')
 if(!editor)return
 const data={}
 for(const field of editor.querySelectorAll('[name]')){
  data[field.name]=field.value.trim()
  if(field.required&&!data[field.name]){
   const error=editor.querySelector('[role=alert]')
   error.hidden=false
   error.textContent=field.name==='idea'?'写下一条规则，或者直接选「画画或上传」。':field.name==='name'?'请填写世界名称。':field.name==='text'?'请填写影响。':'请填写你的方案。'
   field.focus()
   return
  }
 }
 if(page==='home'){
 const name=Array.from(data.idea).slice(0,12).join('')+(Array.from(data.idea).length>12?'…':'')
 w={id:uid(),goal:'自由幻想',mode:'引导式创作',name,idea:data.idea,rule:data.idea,log:[],pic:G.theme(data)==='memory'?4:0}
 save('从一句话开始：'+w.idea)
 return render('desk')
 }
 if(page==='role'){
 const c=person(arg)||cast().find(n=>n.id===arg)
 const link={id:arg,name:c.name,...data}
 w.cast=cast().some(n=>n.id===arg)?cast().map(n=>n.id===arg?link:n):[...cast(),link]
 save(c.name+' · '+data.role);return render('desk')
 }
 if(page==='add'||page==='node'){
 if(page==='add')w.nodes=[...branches(),{id:uid(),text:data.text,parent:arg}]
 else branches().find(n=>n.id===arg).text=data.text
 save('影响 · '+data.text);return render('explore')
 }
 if(page==='start'){w={...draft,...data,id:Date.now()+"-"+Math.random().toString(36).slice(2),town:draft.seed==='0',log:[]};if(person(w.oc))w.cast=[{id:w.oc,name:person(w.oc).name,role:'主角'}]
 if(!w.manual&&w.pic===0&&G.theme(w)==='memory')w.pic=4
 save('创建《'+w.name+'》 '+w.idea)}
 else{
 if(page==='edit'&&arg==='rule'&&w.rule!==data.rule){w.review=!!(w.plan||w.event||branches().length)}
 Object.assign(w,data);save((fields[arg]|| (page==='invite'?'邀请草稿':'连锁推演'))+' · '+Object.values(data).join(' / '))
 }
 render(page==='invite'?'archive':'desk')
}
app.onchange=async e=>{
 if(e.target.id!=='upload'||!e.target.files.length)return
 const target=w,notice=app.querySelector('[role=status]')
 try{
 const file=e.target.files[0]
 if(file.size>12000000)throw Error()
 const img=await createImageBitmap(file)
 if(target!==w||page!=='cover'){img.close();return}
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=480
 const scale=Math.max(720/img.width,480/img.height)
 canvas.getContext('2d').drawImage(img,(720-img.width*scale)/2,(480-img.height*scale)/2,img.width*scale,img.height*scale)
 img.close();w.photo=canvas.toDataURL('image/jpeg',.8);save('上传封面');render('desk')
 }catch{notice.textContent='图片无法读取，请选择小于 12 MB 的 JPG、PNG 或 WebP 插画。'}
}
window.onpopstate=e=>{
 const st=e.state
 if(!st?.view)return render('home','',true)
 w=db.find(o=>o.id===st.id);draft=st.draft||{}
 if(!w&&!['goal','start','home','list','origin'].includes(st.view))return render('list','',true)
 if(st.view==='remove'||(['node','add'].includes(st.view)&&st.x&&!branches().some(n=>n.id===st.x)))return render('desk','',true)
 render(st.view,st.x,true)
}
const requested=new URLSearchParams(location.search).get('world')
if(requested)w=db.find(o=>o.id===requested)
render(w?'archive':location.hash==='#origin'?'origin':location.hash==='#list'?'list':'home')
})()

