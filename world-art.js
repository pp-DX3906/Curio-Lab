window.WorldArt=(()=>{
let database
async function store(id,value){
 database??=new Promise((ok,no)=>{
 const r=indexedDB.open('curiolab-world-art',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('versions')
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
 const db=await database
 return new Promise((ok,no)=>{
 const t=db.transaction('versions',value?'readwrite':'readonly'),s=t.objectStore('versions')
 const r=value?s.put(value,id):s.get(id)
 t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error)
 })
}
const prompts={
 '水源':['瀑布一直流，水从哪里补回来？','画一条回到源头的路线，试试收集云雾或雨水。'],
 '交通':['如果这条路断了，谁会最先被困住？','找两个重要地点，画出一条不经过原路的备用路线。'],
 '能源':['能源不足时，哪个地方要先保住？','用两种颜色区分必要和可以暂停的用电。'],
 '记忆':['如果有人认出了这段记忆，怎样辨认它的主人？','为共有的记忆设计一个需要两人才能打开的标记。'],
 '生物':['环境发生变化后，它靠什么生存？','画出它需要的食物和藏身处，想想两者的距离。'],
 '自由观察':['角色第一次看见它，会注意到什么？','试着用大小或明暗突出最重要的细节。']}
function loadImages(root){
 root.querySelectorAll('[data-version]').forEach(async img=>{
 try{const v=await store(img.dataset.version);img.src=v.preview}catch{img.alt='本机未找到这版草图'}
 })
}
async function mount(root,old,defaultTopic,save){
 const q=id=>root.querySelector('#'+id),c=q('sheet'),ctx=c.getContext('2d'),msg=q('artmsg')
 let bg=null,source='',undo=[],redo=[],tool='pen',pointer=null,dirty=false
 const layer=document.createElement('canvas');layer.width=c.width;layer.height=c.height
 const ink=layer.getContext('2d')
 const draw=()=>{
 ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)
 if(bg){const k=Math.min(c.width/bg.width,c.height/bg.height),a=bg.width*k,b=bg.height*k;ctx.drawImage(bg,(c.width-a)/2,(c.height-b)/2,a,b)}
 ctx.drawImage(layer,0,0);q('undo').disabled=!undo.length;q('redo').disabled=!redo.length
 }
 root.querySelector('header button').addEventListener('click',e=>{
 if(!dirty)return
 e.stopPropagation()
 if(root.querySelector('#discard'))return
 const discard=document.createElement('button');discard.id='discard';discard.className='wide';discard.textContent='放弃未保存的改动并返回'
 discard.onclick=()=>{dirty=false;discard.remove();root.querySelector('header button').click()}
 root.querySelector('header').after(discard)
 })
 root.addEventListener('input',()=>dirty=true)
 const snapshot=()=>ink.getImageData(0,0,c.width,c.height)
 function remember(){undo.push(snapshot());if(undo.length>16)undo.shift();redo=[];dirty=true}
 function travel(a,b){if(a.length){b.push(snapshot());ink.putImageData(a.pop(),0,0);dirty=true;draw()}}
 const status=s=>msg.textContent=s
 const prompt=()=>{const [ask,tip]=prompts[q('topic').value];q('ask').textContent=ask;q('tip').textContent=tip}
 q('topic').value=old?.topic||defaultTopic;q('topic').onchange=prompt;prompt()
 draw()
 if(old){
 try{
 const v=await store(old.id)
 if(v.bg){source=v.bg;bg=new Image();bg.src=source;await bg.decode()}
 const image=new Image();image.src=v.layer;await image.decode();ink.drawImage(image,0,0);draw()
 }catch{return status('原图读取失败，请返回后再试。')}
 }
 q('controls').disabled=false;q('saveArt').disabled=false
 q('undo').onclick=()=>travel(undo,redo);q('redo').onclick=()=>travel(redo,undo)
 q('expand').onclick=()=>{const on=q('pad').classList.toggle('expanded');q('expand').textContent=on?'收起':'展开'}
 for(const t of ['pen','rub','type'])q(t).onclick=()=>{
 tool=t;for(const id of ['pen','rub','type'])q(id).setAttribute('aria-pressed',String(id===t))
 q('labelText').hidden=t!=='type';if(t==='type')q('labelText').focus()
 }
 q('paper').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 q('saveArt').disabled=true
 try{
 if(file.size>12000000)throw Error()
 const img=await createImageBitmap(file)
 const b=document.createElement('canvas'),k=Math.min(1,1200/Math.max(img.width,img.height))
 b.width=Math.max(1,img.width*k);b.height=Math.max(1,img.height*k);b.getContext('2d').drawImage(img,0,0,b.width,b.height);img.close()
 source=b.toDataURL('image/png');bg=b;dirty=true;draw();status('已载入底图，可在上面画线或标注。')
 }catch{status('无法载入。请选择 12 MB 以内的 PNG、JPG 或 WebP。')}
 q('saveArt').disabled=false
 }
 const point=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
 let last
 function stroke(e){
 const at=point(e)
 ink.beginPath();ink.moveTo(...last);ink.lineTo(at[0]+.01,at[1]);ink.stroke();last=at;draw()
 }
 c.onpointerdown=e=>{
 if(pointer!==null||e.button!==0)return
 const text=q('labelText').value.trim()
 if(tool==='type'&&!text){q('labelText').focus();return}
 remember();ink.globalCompositeOperation=tool==='rub'?'destination-out':'source-over'
 ink.fillStyle=ink.strokeStyle=q('color').value;ink.lineWidth=+q('size').value*(tool==='rub'?3:1)
 ink.lineJoin=ink.lineCap='round';last=point(e)
 if(tool==='type'){ink.font='bold 32px sans-serif';ink.fillText(text,Math.min(last[0],c.width-ink.measureText(text).width-2),Math.max(last[1],34));draw();return}
 pointer=e.pointerId;c.setPointerCapture(pointer);stroke(e)
 }
 c.onpointermove=e=>{if(e.pointerId===pointer)stroke(e)}
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(e.pointerId===pointer)pointer=null}
 q('saveArt').onclick=async()=>{
 if(!old&&!source&&!ink.getImageData(0,0,c.width,c.height).data.some(x=>x))return status('请先画一笔或上传底图。')
 const button=q('saveArt');button.disabled=true
 const meta={id:Date.now()+'-'+Math.random().toString(36).slice(2),name:q('artname').value.trim()||'灵感草图',type:q('kind').value,link:q('link').value.trim(),topic:q('topic').value,note:q('note').value.trim(),source:source?(ink.getImageData(0,0,c.width,c.height).data.some(x=>x)?'上传并绘制':'上传作品'):'画板手绘'}
 try{
 await store(meta.id,{bg:source,layer:layer.toDataURL(),preview:c.toDataURL('image/jpeg',.88)})
 if(root.isConnected)save(meta)
 }catch{button.disabled=false;status('浏览器未能保存草图。请允许本地存储或下载图片备份。')}
 }
 q('download').onclick=()=>{const a=document.createElement('a');c.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);a.href=url;a.download='CurioLab-草图.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status('如未开始下载，可长按下方图片保存。');const preview=document.createElement('img');preview.className='thumb';preview.src=c.toDataURL();msg.append(preview)})}
}
async function removeUnused(removed,others){
 const ids=o=>(o.sketches||[]).flat().map(v=>v.id)
 const keep=new Set(others.flatMap(ids))
 const del=ids(removed).filter(i=>!keep.has(i))
 if(!del.length)return
 await store(del[0])
 const t=(await database).transaction('versions','readwrite')
 del.forEach(i=>t.objectStore('versions').delete(i))
}
return {mount,loadImages,prompts,removeUnused,preview:async id=>(await store(id)).preview}
})()

