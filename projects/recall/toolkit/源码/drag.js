// Pointer-based drop targets work in the modal top layer, on the rail and with touch.
let drag16=null
function folderNames(){
 const counts=new Map()
 for(const x of db.items)if(!x.demo)for(const t of x.tags)if(t&&t!=='待整理')counts.set(t,(counts.get(t)||0)+1)
 for(const [name,n] of globalCount)if(n&&byTopic.has(name)&&!counts.has(name)&&topicSize(name)>0)counts.set(name,n)
 return [...counts].sort((a,b)=>b[1]-a[1]).map(([name])=>name)
}
function rememberManual(x,label){
 if(!x||x.demo||!label||label==='待整理'||get(x.id)!==x)return
 const before={id:x.id,tags:[...x.tags],origin:x.origin,ignoreTopics:x.ignoreTopics,next:[label,...x.tags.slice(1).filter(t=>t!==label&&t!=='待整理')]}
 if(JSON.stringify(before.tags)===JSON.stringify(before.next))return toast('已在「'+label+'」中')
 const prev=db.dragHistory,oldBatch=lastBatch
 x.tags=before.next;x.origin='manual'
 x.ignoreTopics=(Array.isArray(x.ignoreTopics)?x.ignoreTopics:[]).filter(t=>!x.tags.includes(t))
 db.dragHistory=[...(prev||[]),before].slice(-24)
 lastBatch=db.lastBatch=lastBatch.filter(y=>y.id!==x.id)
 try{localStorage.setItem(key,JSON.stringify(db))}
 catch{Object.assign(x,{tags:before.tags,origin:before.origin,ignoreTopics:before.ignoreTopics});db.dragHistory=prev;lastBatch=db.lastBatch=oldBatch;return toast('保存失败，未更改分类')}
 log('手动归类');closePop();render()
 toast('已移入「'+displayTag(label)+'」 ')
 const b=document.createElement('button');b.dataset.a='undoMove';b.className='inlineUndo';b.textContent='撤销';by('toast').append(b)
}
function undoMove(){
 const history=db.dragHistory||[]
 while(history.length){
  const r=history.pop(),x=get(r.id)
  if(!x||x.origin!=='manual'||JSON.stringify(x.tags)!==JSON.stringify(r.next))continue
  const ignored=x.ignoreTopics
  x.tags=r.tags;x.origin=r.origin;x.ignoreTopics=[...new Set([...(ignored||[]),...(r.ignoreTopics||[])])]
  try{localStorage.setItem(key,JSON.stringify(db))}
  catch{history.push(r);x.tags=r.next;x.origin='manual';x.ignoreTopics=ignored;return toast('存储不可用，撤销未保存')}
  log('撤销手动归类');render();return toast('已恢复之前的分类')
 }
 persist();render();toast('分类已有更新，没有可撤销的移动')
}
function chooseFolder(x){
 const names=[...new Set([...folderNames(),...fullTopics.map(t=>t.name)])]
 modal('移入分类','<p class="hint">替换主分类，保留其他标签。也可以直接把卡片拖到左侧分类。</p><div class="flex multi">'+names.map(t=>btn('moveTo',e(displayTag(t)),'chip',JSON.stringify([x.id,t]))).join('')+'</div><div class="actions">'+btn('edit','编辑或新增标签','soft',x.id)+'</div>')
}
function dropName(el){
 const b=el?.closest('[data-folder16],[data-book],#rail .railbtn')
 if(b?.dataset.book&&!pop.open)return b.dataset.book
 if(!b)return ''
 if(b.dataset.folder16)return b.dataset.folder16
 if(b.dataset.a==='topic')return b.dataset.id
 if(b.dataset.a==='go'){
  const [m,t]=JSON.parse(b.dataset.id)
  if(m==='tag'&&t!=='待整理')return t
 }
 return ''
}
function beginDrag16(d){
 if(d!==drag16||d.active||!d.row.isConnected)return
 d.active=true;document.body.classList.add('dragging16')
 const layer=pop.open?pop:document.body
 const tray=d.tray=document.createElement('div'),ghost=d.ghost=document.createElement('div')
 const names=folderNames()
 tray.id='dropTray16'
 const rail=by('rail').getBoundingClientRect()
 tray.style.left=(pop.open||rail.width===0?8:rail.right+8)+'px'
 const rack=by('libraryShelf')?.getBoundingClientRect()
 if(!pop.open&&rack&&rack.bottom>0&&rack.bottom<innerHeight-180){tray.style.top=(rack.bottom+12)+'px';tray.style.maxHeight=(innerHeight-rack.bottom-24)+'px'}
 tray.innerHTML='<b>松开移入分类</b><div>'+names.map(t=>'<button type="button" data-folder16="'+e(t)+'">'+e(displayTag(t))+'</button>').join('')+'</div><button type="button" data-folder16="::choose::">选择其他分类…</button>'
 ghost.id='ghost16';ghost.textContent=d.x.title
 layer.append(tray,ghost)
 d.row.classList.add('origin16')
 try{d.row.setPointerCapture(d.id)}catch{}
 hover16(d)
}
function hover16(d){
 d.ghost.style.left=Math.max(5,Math.min(innerWidth-182,d.px+15))+'px'
 d.ghost.style.top=Math.max(5,Math.min(innerHeight-52,d.py+16))+'px'
 const at=document.elementFromPoint(d.px,d.py)
 const target=dropName(at)?at.closest('[data-folder16],[data-book],#rail .railbtn'):null
 d.target?.classList.remove('over16');d.target=target;target?.classList.add('over16')
 const scroller=at?.closest('#dropTray16>div,#rail')
 clearTimeout(d.scroll)
 if(scroller){
  const rect=scroller.getBoundingClientRect()
  const n=d.py-rect.top<24?-10:rect.bottom-d.py<24?10:0
  if(n)d.scroll=setTimeout(()=>{scroller.scrollTop+=n;if(d===drag16)hover16(d)},45)
 }
}
function finishDrag16(drop=false){
 const d=drag16;if(!d)return
 drag16=null;clearTimeout(d.timer);clearTimeout(d.scroll)
 if(!d.active)return
 const t=dropName(d.target)
 d.target?.classList.remove('over16');d.row.classList.remove('origin16')
 d.tray.remove();d.ghost.remove();document.body.classList.remove('dragging16')
 if(d.row.hasPointerCapture(d.id))d.row.releasePointerCapture(d.id)
 const block=ev=>{ev.preventDefault();ev.stopImmediatePropagation()}
 document.addEventListener('click',block,{capture:true,once:true})
 setTimeout(()=>document.removeEventListener('click',block,true),60)
 if(!drop||!t||!d.row.isConnected)return
 if(d.row.classList.contains('aiRow')){
  const s=d.row.querySelector('select')
  if(t==='::choose::'){s.focus();try{s.showPicker()}catch{};return}
  if(![...s.options].some(o=>o.value===t))s.add(new Option(displayTag(t),t))
  s.value=t;s.dispatchEvent(new Event('change'));toast('已选择「'+displayTag(t)+'」，确认整理后保存')
 }else if(t==='::choose::')chooseFolder(d.x)
 else rememberManual(d.x,t)
}
document.addEventListener('pointerdown',ev=>{
 if(!ev.isPrimary||ev.button!==0||ev.target.closest('select,option,input,a,summary,details.ocrPeek,button:not(.title):not(.moveHandle)'))return
 const row=ev.target.closest('[data-move16]');if(!row)return
 const x=get(row.dataset.move16);if(!x||x.demo)return
 finishDrag16()
 const d=drag16={row,x,id:ev.pointerId,sx:ev.clientX,sy:ev.clientY,px:ev.clientX,py:ev.clientY,touch:ev.pointerType==='touch'}
 if(d.touch)d.timer=setTimeout(()=>beginDrag16(d),330)
})
document.addEventListener('pointermove',ev=>{
 const d=drag16;if(!d||d.id!==ev.pointerId)return
 d.px=ev.clientX;d.py=ev.clientY
 if(!d.active&&Math.hypot(d.px-d.sx,d.py-d.sy)>6){
  if(d.touch)return finishDrag16()
  beginDrag16(d)
 }
 if(d.active){ev.preventDefault();hover16(d)}
},{passive:false})
document.addEventListener('pointerup',ev=>{
 const d=drag16;if(d?.id!==ev.pointerId)return
 if(d.active){d.px=ev.clientX;d.py=ev.clientY;hover16(d)}
 finishDrag16(true)
})
document.addEventListener('pointercancel',()=>finishDrag16())
document.addEventListener('dragstart',ev=>{if(ev.target.closest('[data-move16]'))ev.preventDefault()})
document.addEventListener('contextmenu',ev=>{if(drag16?.active)ev.preventDefault()})
window.addEventListener('blur',()=>finishDrag16())
window.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&drag16){ev.preventDefault();ev.stopPropagation();finishDrag16()}},true)