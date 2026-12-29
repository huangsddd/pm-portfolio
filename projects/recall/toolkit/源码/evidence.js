function uncertain(){return db.items.filter(x=>waiting(x)&&!entries.get(x)?.a.name)}
const later=ms=>new Promise(ok=>setTimeout(ok,ms))
function limitWait(p,ms=10000){
 let timer
 return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('读取超时，请换一个文件或直接补文字。')),ms)})]).finally(()=>clearTimeout(timer))
}
function waitMedia(el,event){
 return new Promise((ok,no)=>{
  el.addEventListener(event,ok,{once:true})
  el.addEventListener('error',()=>no(Error('浏览器无法解码这个文件。')),{once:true})
 })
}
async function captureStill(v,local=false){
 let c=document.createElement('canvas')
 const side=Math.min(v.videoWidth,v.videoHeight)
 if(!side)throw Error('尚未取得画面，请先播放视频。')
 const width=local?v.videoWidth:side,height=local?v.videoHeight:side
 const scale=Math.min(1,720/Math.max(width,height))
 c.width=Math.round(width*scale);c.height=Math.round(height*scale)
 c.getContext('2d').drawImage(v,(v.videoWidth-width)/2,(v.videoHeight-height)/2,width,height,0,0,c.width,c.height)
 return new Promise((ok,no)=>c.toBlob(blob=>blob?ok(blob):no(Error('画面暂时不可用')),'image/jpeg',.88))
}
function consensus(rows){
 const votes=new Map()
 for(const [[label,sim],[,second]] of rows){
  if(!byTopic.has(label)||sim<.215||sim-second<.008)continue
  votes.set(label,(votes.get(label)||0)+1)
 }
 const best=[...votes].sort((a,b)=>b[1]-a[1])[0]
 if(!best||best[1]<Math.max(2,Math.ceil(rows.length*.6)))return null
 return {label:best[0],count:best[1]}
}
let activeJob=null
function stopJob(){
 if(!activeJob)return
 let a=activeJob
 activeJob=null;a.canceled=true
 clearTimeout(a.stopTimer)
 a.stream?.getTracks().forEach(t=>t.stop());a.worker?.terminate()
 if(a.url)URL.revokeObjectURL(a.url)
 a.v.pause();a.v.srcObject=null;a.v.removeAttribute('src');a.v.load()
}
window.addEventListener('pagehide',stopJob)
async function videoClues(file){
 if(cascade||job15||activeJob||visionRun)return toast('已有画面识别任务，请先结束。')
 const v=document.createElement('video')
 v.muted=true;v.playsInline=true;v.preload='auto'
 const job=activeJob={v,prior:by('proofLabel').value}
 const status=by('frameNote'),set=t=>{if(!job.canceled)status.textContent=t}
 const cancel=by('haltFrames'),frameBoxes=by('frameBoxes')
 const checked=()=>{if(job.canceled)throw Error('已取消')}
 frameBoxes.replaceChildren();by('frameWords').hidden=true;by('takeWords').disabled=false;by('recognized').textContent=''
 cancel.hidden=false
 cancel.onclick=()=>{stopJob();status.textContent='已停止识别';cancel.hidden=true}
 const watch=()=>{if(!job.canceled){stopJob();cancel.hidden=true;status.textContent='取样超时，已停止读取画面。'}}
 try{
  const frames=[]
  if(file){
   job.url=URL.createObjectURL(file)
   const p=waitMedia(v,'loadedmetadata');v.src=job.url
   await limitWait(p);checked()
   if(!Number.isFinite(v.duration)||v.duration<=0)throw Error('无法取得视频长度，请选择常规 MP4 或 WebM。')
  }else{
   set('只选择正在播放原帖的标签页，拾知将读取 5 张画面。')
   const stream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'browser',frameRate:5},audio:false,selfBrowserSurface:'exclude',monitorTypeSurfaces:'exclude',surfaceSwitching:'exclude'})
   if(job.canceled){stream.getTracks().forEach(t=>t.stop());return}
   job.stream=stream
   job.stopTimer=setTimeout(watch,18000)
   if(stream.getVideoTracks()[0].getSettings().displaySurface!=='browser')throw Error('仅支持浏览器标签页，已停止共享。')
   v.srcObject=stream
   await limitWait(v.play());checked()
  }
  for(let i=0;i<5;i++){
   set('取样 '+(i+1)+' / 5 · 画面只在本机处理')
   if(file){
    const p=waitMedia(v,'seeked')
    v.currentTime=v.duration*(.1+.2*i)
    await limitWait(p)
   }else{
    await later(i===0?450:1550)
    if(!job.stream?.active)throw Error('标签页共享已结束。')
   }
   checked()
   const frame=await captureStill(v,!!file)
   checked();frames.push(frame)
   let img=document.createElement('img'),u=URL.createObjectURL(frame)
   img.onload=img.onerror=()=>URL.revokeObjectURL(u);img.alt='第 '+(i+1)+' 帧';img.src=u
   frameBoxes.append(img)
  }
  clearTimeout(job.stopTimer)
  job.stream?.getTracks().forEach(t=>t.stop());v.srcObject=null
  set('已结束取样，正在加载本机画面模型…')
  const worker=await visualWorker()
  if(job.canceled){worker.terminate();return}
  job.worker=worker
  await runPhoto(worker,null)
  let rows=[]
  for(let frame of frames){
   checked();set('正在比较画面 '+(rows.length+1)+' / 5')
   rows.push(await runPhoto(worker,frame))
  }
  checked()
  const winner=consensus(rows)
  worker.terminate()
  const lines=[],counts=new Map()
  let failedOCR=false
  try{
   set('正在识别字幕和画面中的文字…')
   const reader=await workerScript('./拾知AI/ocr.js','startRecallOCR')
   if(job.canceled){reader.terminate();return}
   job.worker=reader;await workerRequest(reader,null)
   for(const frame of frames){
    checked()
    const {text}=await workerRequest(reader,frame);checked()
    if(!text)continue
    if(!lines.includes(text))lines.push(text)
    const group=new Set([...extraSignals(text),...signals(text)].map(a=>a.name))
    for(const name of group)counts.set(name,(counts.get(name)||0)+1)
   }
  }catch{failedOCR=true}
  checked()
  if(lines.length){
   by('frameWords').hidden=false;by('recognized').textContent=lines.join('\n').slice(0,1100)
  }
  let [first,second]=[...counts].sort((a,b)=>b[1]-a[1])
  const caption=first&&first[1]>=2&&first[1]>(second?.[1]||0)?first[0]:''
  let choice=winner?.label||caption
  if(winner&&caption&&winner.label!==caption)choice=''
  if(!job.prior&&!by('proofLabel').value&&choice)by('proofLabel').value=choice
  let msg=[winner?winner.count+'/5 张画面指向「'+winner.label+'」':'',caption?first[1]+'/5 张文字指向「'+caption+'」':'',failedOCR?'识字不可用':''].filter(Boolean).join('，')
  set((msg?msg+'。':'')+(choice?'请核对下方主题再保存。':winner&&caption?'画面和文字冲突，请手动判断。':'证据不足，建议补充原文。'))
 }catch(err){
  set(err.name==='NotAllowedError'?'未共享标签页。可以改用文字或本地视频。':/[\u4e00-\u9fa5]/.test(err.message)?err.message:'无法识别这段视频，请改用简介或字幕。')
 }finally{
  if(job===activeJob){stopJob();cancel.hidden=true}
 }
}
function evidence(id='',skip=[]){
 stopJob()
 const all=uncertain(),queue=all.filter(y=>!skip.includes(y.id))
 const x=id?get(id):queue[0]
 if(!x){
  modal('补看原帖',`<p>${all.length?'这轮已看完。跳过的收藏依然保留。':'当前没有信息不足的条目，可在收藏详情中单独补充。'}</p><div class="actions">${btn('close','完成','btn')}</div>`)
  return
 }
 const pending=all.includes(x),hint=semantic(x).slice(0,2).filter(v=>v.sim>=.42)
 const cats=[...new Set([...fullTopics.map(t=>t.name),...db.items.flatMap(o=>o.tags).filter(t=>t!=='待整理')])]
 const original=valid(x.url)?`<a class="soft" target="_blank" rel="noopener noreferrer" href="${e(x.url)}">打开原帖 ${ic('external-link','small')}</a>`:''
 modal('补看原帖',`<section id="proof">
 <div class="proofHeader">${cover(x)}<div><small>${e(x.src)} · ${pending?'本轮剩余 '+queue.length+' 条':'单条补充'}</small><h3>${e(x.title)}</h3>${original}</div></div>
 ${coverText(x)?'<details class="ocrPeek"><summary>查看封面文字</summary><p>'+e(coverText(x))+'</p></details>':''}<label class="field" for="clue">原帖简介、话题、字幕或自己的线索</label>
 <textarea class="input" id="clue" maxlength="1400" rows="3" placeholder="例如，封面没写清楚，正文说的是哑铃侧平举">${e(x.supplement||'')}</textarea>
 <div class="flex multi">${btn('inspectClue','分析文字','soft')}<span class="tiny" id="textReason" role="status"></span></div>
 <details id="frames"><summary>用原视频补充判断</summary>
 <p class="hint">先打开原帖、播放并尽量将视频放大，再切回这里选择原帖标签页。仅截取所选标签页中央的 5 张画面，约 7 秒后停止共享，不录音、不上传。也可选择本地视频，按进度抽取 5 帧。</p>
 <div class="flex multi">${navigator.mediaDevices?.getDisplayMedia?btn('inspectTab','选择播放中的标签页','soft'):''}<label class="soft" for="localMovie" tabindex="0">选择本地视频</label><input hidden id="localMovie" type="file" accept="video/mp4,video/webm,video/*"><button type="button" class="green" id="haltFrames" hidden>停止</button></div>
 <div id="frameBoxes"></div><div id="frameWords" hidden><p class="tiny">视频识字预览 · 关闭后不保留</p><p class="wraptext" id="recognized"></p><button type="button" class="soft" id="takeWords">添加到文字线索</button></div><p class="hint" id="frameNote" role="status">同时识别画面和可见文字。纯口播请补充简介或字幕。</p></details>
 ${hint.length?'<div class="gp"><small>可能方向，需核实</small>'+hint.map(a=>btn('setProof',e(a.name),'',a.name)).join('')+'</div>':''}
 <label class="field" for="proofLabel">选择要添加的主题 · 保留原有标签</label>
 <select class="input" id="proofLabel"><option value="">仅保存文字线索</option>${cats.map(tagOptions).join('')}</select>
 <div class="actions">${btn('close','关闭','soft')}${pending?btn('skipProof','跳过','soft'):''}${btn('commitProof',pending?'保存并继续':'保存','btn')}</div>
 </section>`)
 const proof=by('proof')
 by('clue').addEventListener('input',()=>{seq++;by('proofLabel').value='';by('textReason').textContent=''})
 by('proofLabel').onchange=()=>{seq++}
 let seq=0
 pop.addEventListener('close',stopJob,{once:true})
 by('takeWords').onclick=()=>{let el=by('clue');el.value=[el.value,by('recognized').textContent].filter(Boolean).join('\n').slice(0,1400);by('takeWords').disabled=true;toast('已填入文字框，请核对后保存')}
 by('localMovie').onchange=ev=>{const f=ev.target.files[0];if(f)videoClues(f);ev.target.value=''}
 proof.onclick=async ev=>{
  const action=ev.target.closest('[data-a]')?.dataset
  if(!action)return
  const label=by('proofLabel'),clue=strip(by('clue').value),message=by('textReason')
  if(action.a==='setProof'){seq++;label.value=action.id}
  if(action.a==='inspectTab'){seq++;videoClues()}
  if(action.a==='skipProof')return evidence('',skip.concat(x.id))
  if(action.a==='inspectClue'){
   if(!clue)return toast('请先输入原帖线索')
   const ticket=++seq
   let word=extraSignals(clue)[0]||signals(clue)[0]
   if(word){label.value=word.name;message.textContent='命中「'+word.word+'」，建议 '+word.name;return}
   message.textContent='正在核对语义…'
   if(encoder)queueUp([clue])
   for(let i=0;i<55&&encoder&&!vectors.has(clue);i++)await later(100)
   if(!pop.open||!proof.isConnected||seq!==ticket||strip(by('clue').value)!==clue)return
   const best=semantic({title:clue})[0]
   if(best?.sim>.49){label.value=best.name;message.textContent='语义接近 '+best.name+'，请确认'}
   else{label.value='';message.textContent='信息仍不足，可手动选择'}
  }
  if(action.a==='commitProof'){
   const extra=by('clue').value.trim()
   if(!extra&&!label.value)return toast('请补充文字或选择主题')
   if(get(x.id)!==x)return
   const old=JSON.stringify(db)
   x.supplement=extra
   if(label.value){
    x.tags=[...new Set([label.value,...x.tags.filter(t=>t!=='待整理')])]
    x.origin='manual'
    x.ignoreTopics=(Array.isArray(x.ignoreTopics)?x.ignoreTopics:[]).filter(t=>t!==label.value)
    lastBatch=db.lastBatch=lastBatch.filter(r=>r.id!==x.id)
   }
   try{localStorage.setItem(key,JSON.stringify(db))}catch{db=JSON.parse(old);lastBatch=db.lastBatch||[];closePop();render();return toast('存储空间不足，已还原改动')}
   log('确认原帖线索');stopJob();render()
   if(pending)return evidence('',skip.concat(x.id))
   closePop();toast('已保存到本机')
  }
 }
}
