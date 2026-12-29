// Persist only class scores on this device. Cover bytes are discarded after encoding.
const photoKey=key+'_clip1'
let pictures=new Map(),visionRun=null,visionFailure='',visionErrors=0
try{pictures=new Map(JSON.parse(localStorage.getItem(photoKey)||'[]'))}catch{}
function photoId(x){
 let h=0
 for(let c of String(x.cover||''))h=(Math.imul(h,31)+c.charCodeAt(0))|0
 return x.id+':'+h
}
const availablePhotos=()=>db.items.filter(x=>!x.demo&&safePic(x.cover,x.src))
function photoSuggestion(x){
 const result=pictures.get(photoId(x))
 if(!result||!Array.isArray(result)||!result[0]||!result[1])return ''
 const [[t,s],[,r]]=result
 if(!byTopic.has(t)||s<.215||s-r<(t==='穿搭'||t==='健身'?.009:.018))return ''
 return t
}
function cachePhotos(){
 const active=new Set(availablePhotos().map(photoId))
 for(const id of pictures.keys())if(!active.has(id))pictures.delete(id)
 try{localStorage.setItem(photoKey,JSON.stringify([...pictures]))}catch{visionFailure='空间不足，结果仅本次可用'}
}
function visualInfo(){
 const pool=availablePhotos(),done=pool.filter(x=>pictures.has(photoId(x))).length
 return {pool,done,total:pool.length}
}
function pictureStatus(){
 const {done,total}=visualInfo()
 return (visionRun?(visionRun.worker?'正在识别封面':'正在加载图像模型'):'已分析封面')+' '+done+' / '+total+(visionErrors?' · 跳过 '+visionErrors:'')+(visionFailure?' · '+visionFailure:'')
}
function updateVision(){
 if(by('vStatus'))by('vStatus').textContent=pictureStatus()
 if(by('vProgress'))by('vProgress').value=visualInfo().done
 let btn=$('[data-a="vision"].visionBtn')
 if(btn)btn.textContent=visionRun?'查看进度':'识别封面'
}
function visionDialog(){
 let {total,done}=visualInfo()
 modal('识别封面',`<div id="vPanel"><p>用本机 CLIP 模型查看收藏的封面，补找标题没写明的健身动作、衣服搭配等。结果会标为「封面候选」，需核对后再归类。</p>
 <h3 id="vStatus">${e(pictureStatus())}</h3><progress id="vProgress" value="${done}" max="${total||1}"></progress>
 <p class="hint">只向原图片站请求已有封面，不附带账号凭据，不访问原帖、不上传模型服务。首次加载约 130 MB 本地文件，请保持此页打开。过期或受跨域限制的图片会跳过。</p>
 <div class="actions">${btn('close',visionRun?'后台继续':'关闭','soft')}${visionRun?btn('stopVision','暂停','soft'):done<total?btn('runVision',done?'继续识别':'开始识别','btn'):btn('reviewAI','查看分类建议','btn')}</div></div>`)
}
function visualWorker(){
 if(window.startRecallVision)return Promise.resolve(startRecallVision())
 return new Promise((resolve,reject)=>{
  let script=document.createElement('script')
  script.src='./拾知AI/clip.js'
  script.onload=()=>{try{resolve(startRecallVision())}catch(e){reject(e)}}
  script.onerror=()=>reject(Error('missing model'))
  document.head.append(script)
 })
}
function runPhoto(worker,data){
 return new Promise((resolve,reject)=>{
  let timeout=setTimeout(()=>reject(Error('timeout')),30000)
  worker.onerror=()=>{clearTimeout(timeout);reject(Error('worker'))}
  worker.onmessage=e=>{clearTimeout(timeout);if(e.data.error)reject(Error(e.data.error));else resolve(e.data.scores)}
  worker.postMessage(data)
 })
}
async function fetchCover(x){
 const link=safePic(x.cover,x.src)
 if(!link)return null
 try{
  const res=await fetch(link,{mode:'cors',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6500)})
  if(!res.ok||Number(res.headers.get('content-length'))>9000000)return null
  const blob=await res.blob()
  return blob.size<=9000000&&/^image\/(?:jpeg|jpg|png|webp|avif|gif|bmp)/i.test(blob.type)?blob:null
 }catch{return null}
}
async function runVision(){
 if(cascade)return flowDialog();if(job15)return toast("正在深度整理");if(visionRun)return
 const {pool}=visualInfo(),todo=pool.filter(x=>!pictures.has(photoId(x)))
 if(!todo.length)return visionDialog()
 const task=visionRun={};visionErrors=0;visionFailure='';visionDialog()
 let processed=0
 try{
  task.worker=await visualWorker()
  if(task.stop)return
  await runPhoto(task.worker,null)
  updateVision()
  let next=fetchCover(todo[0])
  for(let i=0;i<todo.length&&!task.stop;i++){
   const x=todo[i],blob=await next
   if(task.stop)break
   if(i+1<todo.length)next=fetchCover(todo[i+1])
   if(!blob){visionErrors++;updateVision();if(visionErrors>=10&&!processed)break;continue}
   try{
    const scores=await runPhoto(task.worker,blob)
    if(get(x.id)===x)pictures.set(photoId(x),scores)
    processed++
    if(processed%10===0)cachePhotos()
   }catch(err){visionErrors++;if(err.message==='timeout'||visionErrors>=6&&!processed)throw err}
   updateVision()
  }
 }catch{visionFailure='模型暂时不可用，请检查拾知AI文件夹或重试'}
 finally{
  task.worker?.terminate();cachePhotos()
  visionRun=null
  if(processed)log('本地识别封面',processed)
  render()
  if(pop.open&&by('vPanel'))visionDialog()
  else if(pop.open&&by('bench'))showBench()
  else toast(pictureStatus())
 }
}
