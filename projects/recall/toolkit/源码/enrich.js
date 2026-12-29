// Local-only derived index. No raw images are persisted by the app.
const extraKey=key+'_features15',initialKey=key+'_s15'
let derived=new Map(),firstPass=null,job15=null,miss15=0,fail15='',features=new Map(),referenceSet=[]
try{
 derived=new Map(JSON.parse(localStorage.getItem(extraKey)||'[]'))
 firstPass=JSON.parse(localStorage.getItem(initialKey)||'null')
}catch{}
function featuresFor(x){return derived.get(photoId(x))||{}}
function coverText(x){let t=featuresFor(x).text;return typeof t==='string'?t:''}
function livePhotos(){return db.items.filter(x=>!x.demo&&safePic(x.cover,x.src))}
function saveDerived(){
 const allowed=new Set(livePhotos().map(photoId))
 for(const id of derived.keys())if(!allowed.has(id))derived.delete(id)
 try{localStorage.setItem(extraKey,JSON.stringify([...derived]))}catch{fail15='空间不足，部分结果仅本次有效'}
}
function recallSnapshot(){
 if(firstPass||!ready()||!entries.size)return
 const pool=db.items.filter(waiting)
 firstPass={ids:pool.map(x=>x.id),unassigned:pool.filter(x=>!entries.get(x)?.a.name).map(x=>x.id)}
 try{localStorage.setItem(initialKey,JSON.stringify(firstPass))}catch{}
}
function workerScript(url,name){
 if(window[name])return Promise.resolve(window[name]())
 return new Promise((ok,no)=>{
  let s=document.createElement('script')
  s.src=url;s.onload=()=>{try{ok(window[name]())}catch(err){no(err)}};s.onerror=()=>no(Error('模型文件没有加载成功'));document.head.append(s)
 })
}
function workerRequest(w,blob){
 return new Promise((ok,no)=>{
  const timer=setTimeout(()=>no(Error('模型响应超时')),35000)
  w.onerror=()=>{clearTimeout(timer);no(Error('本机模型加载失败'))}
  w.onmessage=({data})=>{clearTimeout(timer);data.error?no(Error('图片处理失败')):ok(data)}
  w.postMessage(blob)
 })
}
function conversionSummary(){
 const items=db.items.filter(waiting)
 const n=items.filter(x=>entries.get(x)?.a.name).length,soft=items.filter(x=>entries.get(x)?.a.name&&entries.get(x)?.a.soft).length
 return {n,soft,firm:n-soft,left:items.length-n,total:items.length}
}
function baselineSummary(){
 if(!firstPass||!Array.isArray(firstPass.unassigned))return ''
 const pool=firstPass.unassigned.map(get).filter(Boolean)
 const newSuggestions=pool.filter(x=>waiting(x)&&entries.get(x)?.a.name)
 return '首次升级时缺少线索 '+firstPass.unassigned.length+' 条 · 当前有新建议 '+newSuggestions.length+' 条 · 已归类 '+pool.filter(x=>!waiting(x)).length+' 条'
}
function featureStatus(){
 const pool=livePhotos(),scanned=pool.filter(x=>featuresFor(x).vector).length,read=pool.filter(x=>featuresFor(x).text!==undefined).length,found=pool.filter(x=>coverText(x)).length
 return {scanned,read,found,total:pool.length}
}
function summary15(){
 const {n,soft,firm,left,total}=conversionSummary(),f=featureStatus()
 return `<div class="deepStats"><div><b>${firm}</b>较明确</div><div><b>${soft}</b>需要核对</div><div><b>${left}</b>缺少线索</div></div><p class="hint">${total} 条待整理 · ${n} 条有建议。弱建议默认不勾选。</p><p class="hint">${e(baselineSummary())}</p><p class="tiny">已比对封面 ${f.scanned} / ${f.total} · 已尝试识字 ${f.read} · 读到文字 ${f.found}</p>`
}
function deepPanel(){
 if(cascade)return flowDialog()
 const f=featureStatus()
 modal('封面识字与缓存',`<section id="deeper">
 <p class="tiny">${e(aiStatus())}</p><div id="metric15">${summary15()}</div>
 <p class="notice">对照你已归类的相似封面，在本机读取封面上的字。常规模式优先给待整理项识字，也可补齐全库，方便搜索图片里的文字。</p>
 <p class="hint">只向原图片站请求已有封面，不读取账号和视频。在此浏览器缓存识别文字和图片特征，确认后才保存分类。关闭此窗口可以继续浏览。</p>
 <div id="flow15" role="status"></div><progress id="bar15" hidden></progress>
 <div class="actions">${job15?btn('stop15','暂停','soft')+btn('close','后台继续','btn'):btn('close','关闭','soft')+(f.scanned<f.total||livePhotos().some(x=>waiting(x)&&featuresFor(x).text===undefined)?btn('deepStart','分析待整理','btn'):'')+(f.read<f.total?btn('deepAll','全库识字','soft'):'')+btn('reviewAI','核对建议','soft')}</div>
 <div class="gp">${!job15&&f.total?btn('vision','仅识别封面','green'):''}${beforeAfter().length?btn('audit','查看上次难分项','green'):''}${uncertain().length?btn('evidence','补看原帖 '+uncertain().length,'green'):''}${!job15&&(derived.size||postCache.size)?btn('purge15','清除识字、原帖与相似图缓存','green'):''}</div>
 </section>`)
 updateProgress()
}
function updateProgress(){
 const status=by('flow15'),bar=by('bar15')
 const note=job15?(job15.phase+' '+job15.done+' / '+job15.total+(job15.stop?' · 暂停中':'')):''
 const msg=note+(miss15?' · 跳过 '+miss15+' 张':'')+(fail15?' · '+fail15:'')
 if(status)status.textContent=msg
 if(bar&&job15){bar.hidden=false;bar.value=job15.done;bar.max=job15.total||1}
 const more=$('.more18');if(more)more.innerHTML=(job15?'识字进度':'更多')+ic('chevron-down','small')
}
function wipe15(){
 if(job15||cascade)return
 clearPost16();derived.clear();features.clear();ocrRanks.clear();try{localStorage.removeItem(extraKey)}catch{}
 fail15='';miss15=0;render();deepPanel()
}
async function startDeep(all=false){
 if(job15)return
 if(cascade)return flowDialog()
 if(visionRun||activeJob)return toast('请先结束已有图片或视频任务')
 if(!disabled&&!ready())return toast('正在准备标题索引，请稍后再点')
 const task=job15={phase:'加载本机模型',done:0,total:0},pool=livePhotos()
 const todo=pool.filter(x=>!featuresFor(x).vector||((all||waiting(x))&&featuresFor(x).text===undefined)).sort((a,b)=>Number(waiting(b))-Number(waiting(a)))
 task.total=todo.length
 miss15=0;fail15='';deepPanel()
 let ocr,vision
 try{
  if(todo.some(x=>(all||waiting(x))&&featuresFor(x).text===undefined)){
   ocr=await workerScript('./拾知AI/ocr.js','startRecallOCR')
   await workerRequest(ocr,null)
  }
  if(todo.some(x=>!featuresFor(x).vector)){
   vision=await visualWorker()
   await workerRequest(vision,null)
  }
  task.phase='正在处理封面';updateProgress()
  let next=todo.length?fetchCover(todo[0]):null
  for(let i=0;i<todo.length&&!task.stop;i++){
   const x=todo[i],image=await next
   if(task.stop)break
   if(i+1<todo.length)next=fetchCover(todo[i+1])
   try{
    if(!image||get(x.id)!==x)throw Error('图片不可用')
    const id=photoId(x),data={...featuresFor(x)}
    if(ocr&&(all||waiting(x))&&data.text===undefined){
     data.text=(await workerRequest(ocr,image)).text||''
     derived.set(id,data)
    }
    if(vision&&!data.vector){
     const out=await workerRequest(vision,image)
     if(!out.vector)throw Error('请更新拾知AI文件夹')
     data.vector=out.vector
     if(out.scores)pictures.set(id,out.scores)
     derived.set(id,data)
    }
   }catch(error){
    miss15++
    if(error.message.includes('超时')||error.message.includes('更新拾知')||miss15>=8&&miss15===i+1)throw error
   }
   task.done++;updateProgress()
   if(task.done%10===0)saveDerived()
  }
 }catch(err){fail15='本轮提前结束，已保留进度。'+(err.message||'请检查模型和网络。')}
 finally{
  ocr?.terminate();vision?.terminate();saveDerived();cachePhotos()
  job15=null;log('本地深度整理',task.done)
  render()
  if(by('deeper')&&pop.open)deepPanel()
  else toast('封面分析已结束，在「更多」里查看识字结果')
 }
}
window.addEventListener('pagehide',()=>{if(job15)saveDerived()})
function prepNeighbors(){
 referenceSet=[]
 for(const x of db.items){
  if(x.demo)continue
  const data=featuresFor(x)
  if(data.vector&&!features.has(photoId(x))){
   try{const bytes=Uint8Array.from(atob(data.vector),c=>c.charCodeAt(0));if(bytes.length!==512)continue
    const v=new Int8Array(bytes.buffer),len=Math.hypot(...v)
    features.set(photoId(x),Float32Array.from(v,n=>n/len))
   }catch{}
  }
  let name=x.tags.find(y=>byTopic.has(y))
  if(!name&&!waiting(x))name=signals(x.title)[0]?.name
  if(name&&!waiting(x)&&!x.ignoreTopics?.includes?.(name))referenceSet.push({x,name,v:features.get(photoId(x)),text:vectors.get(doc(x))})
 }
}
function visualNeighbors(x){
 const v=features.get(photoId(x))
 if(!v)return []
 return referenceSet.filter(r=>r.v&&r.x!==x).map(r=>({name:r.name,n:dot(v,r.v),title:r.x.title})).sort((a,b)=>b.n-a.n).slice(0,5)
}

