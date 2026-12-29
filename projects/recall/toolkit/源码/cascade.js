// One batch owns the model workers. Keep derived public text separate from user notes.
const postKey=key+'_public16',postCache=new Map()
let cascade=null,lastFlow=null
try{for(const [url,text] of JSON.parse(localStorage.getItem(postKey)||'[]'))if(url===postURL(url)&&typeof text==='string')postCache.set(url,text.slice(0,600))}catch{}
function postText(x){return postCache.get(postURL(x.url))||''}
function cachePosts(){
 const keep=new Set(db.items.filter(x=>!x.demo).map(x=>postURL(x.url)))
 for(const url of postCache.keys())if(!keep.has(url))postCache.delete(url)
 try{localStorage.setItem(postKey,JSON.stringify([...postCache]))}catch{if(cascade)cascade.warning='原帖缓存空间不足，仅本次有效'}
}
function hasReader(){return document.documentElement.dataset.recallReader==='1.6'}
function askReader(url,raw){
 if(!hasReader())return readPublicPost(url)
 return new Promise(ok=>{
  const id=uid()
  const end=data=>{clearTimeout(timer);document.removeEventListener('recall-public-result',receive);ok(data)}
  const timer=setTimeout(()=>end({reason:'采集器超时'}),19000)
  function receive(ev){
   let data
   try{data=JSON.parse(ev.detail)}catch{return}
   if(data?.id===id)end(data.result||{})
  }
  document.addEventListener('recall-public-result',receive)
  document.dispatchEvent(new CustomEvent('recall-public-post',{detail:JSON.stringify({id,url,raw})}))
 })
}
function postEvidence(x){
 const s=postText(x)
 return s?'<details class="ocrPeek"><summary>原帖公开文字</summary><p class="wraptext">'+e(s)+'</p></details>':''
}
function readerTip(){
 if(hasReader()&&document.documentElement.dataset.recallTabs==='on')return '已开启逐条打开原帖。浏览器会按需打开静音标签页，可能产生浏览记录。接管的页面将保留。'
 return hasReader()?'采集器 1.6 已连接 · 只请求公开简介。在拾知页面点采集器图标，可开启逐条打开原帖读取可见正文。':'当前页面未连接采集器。若插件已更新，请先保存选项再刷新网页。'
}
function flowDialog(){
 modal('AI 整理',`<section id="auto16"><div class="stage16"><b>标题与笔记</b><b>封面与文字</b><b>原帖简介</b></div>
 <h3 role="status" id="step16"></h3><progress id="prog16"></progress><p class="hint" id="counts16"></p>
 <p class="notice">仅对线索不足的收藏继续分析。小红书和 B 站原帖由对应站点提供。结果保存在本机，确认后才写入标签。</p>
 <p class="hint">${e(readerTip())}</p><div class="actions">${btn('stopAuto','停止并查看已有建议','soft')}${btn('close','后台继续','btn')}</div></section>`)
 paintFlow()
}
function flowStats(t){
 return '本轮 '+t.pool.length+' 条 · 标题明确 '+t.title+' · 新分析封面 '+t.images+' · 读到原帖 '+t.read+' / '+t.requested+(t.cache?' · 复用原帖 '+t.cache:'')+(t.missing?' · 无可用封面 '+t.missing:'')+(t.skip?' · 不支持的链接 '+t.skip:'')+(t.failed?' · 原帖未读到 '+t.failed:'')+(t.blocked?' · 站点受限跳过 '+t.blocked:'')+(t.warning?' · '+t.warning:'')
}
function flowResult(){
 const t=lastFlow
 if(!t)return ''
 return '<div class="flowNote">'+e((t.stop?'已停止 · ':'')+flowStats(t))+(t.failed?'<br>'+e(readerTip()):'')+'</div>'
}
function paintFlow(){
 const t=cascade;if(!t)return
 const line=t.stop?'正在停止…':t.label+(t.total?' '+t.done+' / '+t.total:'')
 if(by('step16')){
  by('step16').textContent=line
  by('counts16').textContent=flowStats(t)
  const bar=by('prog16')
  if(t.total){bar.max=t.total;bar.value=t.done}else bar.removeAttribute('value')
  $$('.stage16 b').forEach((el,i)=>el.classList.toggle('active',i===t.stage))
 }
 const b=$('.smartBtn');if(b){b.title=line;if(by('run18'))by('run18').textContent='查看进度'}
}
function phase16(t,stage,label,total=0){Object.assign(t,{stage,label,total,done:0});paintFlow()}
function current16(t,x){return !t.stop&&get(x.id)===x&&waiting(x)&&t.urls.get(x)===x.url}
function uncertain16(t,x){
 const a=entries.get(x)?.a
 return current16(t,x)&&(!a?.name||a.soft)
}
async function reindex16(t){
 refreshEntries()
 while(!t.stop&&!disabled&&!ready()&&db.items.some(x=>!x.demo)){
  if(t.stage===0){t.done=t.pool.filter(x=>!doc(x)||vectors.has(doc(x))).length;paintFlow()}
  await later(100)
 }
 refreshEntries()
}
async function autoImages(t,targets){
 const todo=targets.filter(x=>safePic(x.cover,x.src)&&(!featuresFor(x).vector||featuresFor(x).text===undefined))
 t.missing=targets.filter(x=>!safePic(x.cover,x.src)).length
 phase16(t,1,'识别封面',todo.length)
 if(!todo.length)return
 let ocr,vision
 async function openWorker(factory){
  let w
  try{w=await limitWait(factory(),18000);await workerRequest(w,null);return w}
  catch{w?.terminate();t.warning='部分图像模型不可用，继续用其他线索'}
 }
 try{
  if(todo.some(x=>featuresFor(x).text===undefined))ocr=await openWorker(()=>workerScript('./拾知AI/ocr.js','startRecallOCR'))
  if(!t.stop&&todo.some(x=>!featuresFor(x).vector))vision=await openWorker(visualWorker)
  for(const x of todo){
   if(t.stop)break
   if(!current16(t,x))continue
   const key=photoId(x),data={...featuresFor(x)},image=(ocr||vision)&&await fetchCover(x).catch(()=>null)
   let processed=false
   if(image&&current16(t,x)&&key===photoId(x)){
    if(ocr&&data.text===undefined){
     try{data.text=(await workerRequest(ocr,image)).text||'';processed=true}
     catch(err){if(/超时|加载失败/.test(err.message)){ocr.terminate();ocr=null}}
    }
    if(!t.stop&&vision&&!data.vector){
     try{const out=await workerRequest(vision,image)
      if(out.vector){data.vector=out.vector;processed=true}
      if(out.scores)pictures.set(key,out.scores)
     }catch(err){if(/超时|加载失败/.test(err.message)){vision.terminate();vision=null}}
    }
   }
   if(processed&&current16(t,x)&&key===photoId(x)){derived.set(key,data);t.images++}
   else if(!t.stop)t.missing++
   t.done++;paintFlow()
   if(t.done%10===0)saveDerived()
  }
 }finally{ocr?.terminate();vision?.terminate();saveDerived();cachePhotos()}
}
async function autoPosts(t,targets){
 const todo=[],limited=new Set()
 for(const x of targets){
  if(postText(x)){t.cache++;continue}
  if(postURL(x.url))todo.push(x)
  else{t.skip++;t.errors.set(x.id,'仅支持小红书和 B 站的完整详情链接')}
 }
 phase16(t,2,'读取公开原帖',todo.length)
 for(const x of todo){
  if(t.stop)break
  if(!current16(t,x))continue
  const url=postURL(x.url),host=new URL(url).host
  if(limited.has(host)){t.errors.set(x.id,'原站要求登录、验证或跳转，本轮暂停读取该站');t.blocked++;t.done++;paintFlow();continue}
  if(t.requested)await later(950)
  if(!current16(t,x))continue
  t.requested++
  const res=await askReader(url,x.url).catch(()=>({reason:'读取失败'}))
  if(res.limited)limited.add(host)
  if(!current16(t,x))continue
  const text=typeof res.text==='string'?res.text.slice(0,600).trim():''
  if(text&&norm(text)!==norm(x.title)){
   postCache.set(url,text);t.read++;queueUp([strip(text)])
  }else{t.failed++;t.errors.set(x.id,res.reason||'原帖没有更多文字')}
  t.done++;paintFlow()
 }
 cachePosts()
}
async function smartSort(){
 if(cascade)return flowDialog()
 if(job15)return deepPanel()
 if(visionRun)return visionDialog()
 if(activeJob)return toast('请先结束视频分析')
 const pool=db.items.filter(waiting)
 if(!pool.length){lastFlow=null;return showAI()}
 const t=cascade={pool,urls:new Map(pool.map(x=>[x,x.url])),stage:0,label:'分析标题',done:0,total:pool.length,title:0,images:0,missing:0,requested:0,read:0,cache:0,failed:0,skip:0,blocked:0,errors:new Map()}
 lastFlow=null;flowDialog()
 try{
  await reindex16(t)
  const targets=pool.filter(x=>uncertain16(t,x))
  if(!t.stop)t.title=pool.length-targets.length
  if(!t.stop&&targets.length){
   try{await autoImages(t,targets)}catch{t.warning='部分封面不可用'}
   if(!t.stop){phase16(t,1,'核对封面线索');await reindex16(t)}
   if(!t.stop)await autoPosts(t,targets.filter(x=>uncertain16(t,x)&&!entries.get(x)?.a.coverClear))
   if(!t.stop){phase16(t,2,'汇总分类建议');await reindex16(t)}
  }
 }catch(err){t.warning='本轮遇到异常，保留已有建议';console.warn(err)}
 finally{
  const visible=pop.open&&by('auto16')
  cascade=null;lastFlow=t;render(false,true)
  if(visible)showAI(true)
  else toast('AI 整理'+(t.stop?'已停止':'完成')+'，点「核对建议」查看')
 }
}
function clearPost16(){postCache.clear();cachePosts();lastFlow=null}
window.addEventListener('pagehide',()=>{if(cascade){saveDerived();cachePhotos();cachePosts()}})