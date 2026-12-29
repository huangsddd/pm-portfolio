function showAI(force=false){
 if(!force&&!disabled&&!ready()&&db.items.some(x=>!x.demo)){
  indexAI()
  modal('AI 整理','<div id="aiLoading"><h3 id="aiStatus">'+aiStatus()+'</h3><p class="hint">在本机生成语义索引，完成后自动显示建议。可以先关闭，稍后再看。</p><div class="actions">'+btn('close','先浏览收藏','soft')+'</div></div>')
  return
 }
 refreshEntries()
 const pool=db.items.filter(x=>waiting(x)||(!x.demo&&x.origin==='rule'&&x.tags.length===1&&['美妆穿搭','运动健身'].includes(x.tags[0])))
 batchAI=pool.map(x=>{
  let a=entries.get(x).a
  return draftRow({x,a,original:x.tags.slice(),label:a.name||'',oldGroup:!waiting(x),use:!!a.name&&!a.soft&&waiting(x)})
 })
 const groups=new Map()
 for(let [i,row] of batchAI.entries()){
  const name=row.oldGroup?'原来的合并标签':row.a.name||'信息不足'
  if(!groups.has(name))groups.set(name,[])
  groups.get(name).push(i)
 }
 let chosen=[...new Set([...fullTopics.map(t=>t.name),...db.items.filter(x=>!x.demo).flatMap(x=>x.tags)])].filter(t=>t!=='待整理')
 for(const row of batchAI)if(row.label&&!chosen.includes(row.label))chosen.push(row.label)
 const opts=chosen.map(tagOptions).join('')
 const priority=k=>k==='健身'?4:k==='穿搭'?3:k==='健身饮食'?2:['信息不足','原来的合并标签'].includes(k)?0:1
 let html=[...groups].sort(([k,a],[j,b])=>priority(j)-priority(k)||b.length-a.length).map(([name,ids],n)=>
  `<details class="aiGroup" ${n===0?'open':''}><summary>${e(displayTag(name))} <span>${ids.length} 条</span><small id="gc${n}"></small></summary><div class="gp"><button type="button" data-all="${n}">全选有分类项</button><button type="button" data-none="${n}">取消本组</button></div>${ids.map(i=>{
   let {x,a,use}=batchAI[i]
   return `<div class="aiRow" data-move16="${e(x.id)}" data-g="${n}" data-i="${i}"><input aria-label="选择第 ${i+1} 条" type="checkbox" ${use?'checked':''}>${cover(x)}<div class="aiText">${e(x.title)}<small>${e(a.why||'请查看原文后再选')}${a.soft?' · 请核对':''}</small>${!a.name&&a.options?.length?'<small>备选方向 · '+e(a.options.map(displayTag).join(' / '))+'</small>':''}${postEvidence(x)}${lastFlow?.errors.has(x.id)?'<small>'+e(lastFlow.errors.get(x.id))+'</small>':''}${coverText(x)?'<details class="ocrPeek"><summary>封面文字</summary><p>'+e(coverText(x))+'</p></details>':''}<small class="aux">${e(a.extra?.map(displayTag).join(' · ')||'')}</small></div><select aria-label="第 ${i+1} 条主分类"><option value="">暂不整理</option>${opts}</select></div>`
  }).join('')}</details>`).join('')
 let pendingCount=pool.filter(waiting).length,proposed=batchAI.filter(r=>!r.oldGroup&&r.a.name).length
 modal('AI 整理',`<div id="smart"><div class="reviewScroll"><div class="stats"><div><b>${pendingCount}</b>待整理</div><div><b>${proposed}</b>有分类建议</div><div><b>${pendingCount-proposed}</b>信息不足</div></div>
 <details class="reviewMeta"><summary>查看分析过程与采集器状态</summary>${flowResult()}${readerInfo()}<p class="hint">按住封面或标题拖到分类，松开后勾选。确认时保存全部勾选项，包含折叠组。弱建议默认不选。${lastBatch.length?'新批次会替换上一次撤销记录。':''}</p>
 </details><div class="gp toolbar"><button type="button" id="clearPicks">取消全部</button><button type="button" id="freshTag">新增分类</button>${draft17.size?btn('redraft','重置选择','green'):''}${lastBatch.length?btn('undoSort','撤销上次整理','green push'):''}</div>
 <div class="aiList">${html||'<p class="notice">没有需要整理的收藏。</p>'}</div></div><div class="actions"><span class="reviewSelected" aria-live="polite"></span>${btn('close','稍后整理','soft')}${btn('acceptAI','确认整理','btn')}</div></div>`)
 let rows=$$('.aiRow')
 if(!batchAI.some(r=>r.a.name)&&rows.length)rows[0].closest('details').open=true
 function refresh(save=true){
  let n=0,c=new Map()
  for(let row of rows){
   const r=batchAI[+row.dataset.i],v=row.querySelector('select').value
   r.label=v
   const box=row.querySelector('input')
   box.disabled=!v
   if(!v)box.checked=false
   r.use=box.checked
   row.querySelector('.aux').textContent=r.a.name===v?r.a.extra?.map(displayTag).join(' · ')||'':''
   if(r.use){n++;c.set(row.dataset.g,(c.get(row.dataset.g)||0)+1)}
  }
  $$('.aiGroup').forEach((el,i)=>by('gc'+i).textContent='已选 '+(c.get(String(i))||0))
  let ok=$('#smart [data-a=acceptAI]');ok.textContent='确认整理 '+n+' 条';ok.disabled=!n
  $('.reviewSelected').textContent=n?'已选 '+n+' 条':'请选择分类并勾选'
  if(save)saveDraft()
 }
 rows.forEach(row=>{
  const select=row.querySelector('select')
  select.value=batchAI[+row.dataset.i].label
  select.onchange=()=>{row.querySelector('input').checked=!!select.value;refresh()}
  row.querySelector('input').onchange=refresh
 })
 by('smart').onclick=ev=>{
  let {all,none}=ev.target.dataset
  if(all!==undefined||none!==undefined||ev.target.id==='clearPicks'){
   for(let row of rows)if(ev.target.id==='clearPicks'||row.dataset.g===(all??none))row.querySelector('input').checked=all!==undefined
   refresh()
  }
 }
 by('freshTag').onclick=()=>{
  let t=prompt('输入新分类名，随后可在任一行中选择')?.trim()
  if(!t||t.length>24||/[,，、;；|#]/.test(t)||t==='待整理'||(chosen.includes(t)||originalTag(t)!==t))return toast('请输入 1 到 24 个字的新分类名')
  chosen.push(t);rows.forEach(row=>row.querySelector('select').add(new Option(t,t),1))
  toast('已加入选项，选择并确认后保存')
 }
 refresh(false)
}
function acceptAI(){
 const changes=[]
 const prev=JSON.stringify(db)
 let adopted=0
 for(let {x,a,original,label,use} of batchAI){
  if(!use||!label||get(x.id)!==x||JSON.stringify(x.tags)!==JSON.stringify(original)||manual(x))continue
  const next=label===a.name?[label,...(a.extra||[])]:[label]
  if(JSON.stringify(next)===JSON.stringify(original))continue
  changes.push({id:x.id,old:original,next,previous:x.origin||'',ignored:x.ignoreTopics||[]})
  x.tags=next;x.origin=label===a.name?'suggestion':'manual'
  x.ignoreTopics=(Array.isArray(x.ignoreTopics)?x.ignoreTopics:[]).filter(n=>!next.includes(n))
  if(x.origin==='suggestion')adopted++
 }
 if(!changes.length)return toast('没有需要改动的条目')
 db.lastBatch=changes
 db.sortSummary={total:batchAI.length,proposed:batchAI.filter(r=>r.a.name).length,adopted,manual:changes.length-adopted,skipped:batchAI.length-changes.length}
 try{localStorage.setItem(key,JSON.stringify(db))}catch{db=JSON.parse(prev);lastBatch=db.lastBatch||[];closePop();render();return toast('保存失败，已还原本批改动')}
 resetDraft();lastBatch=changes;batchAI=[];log('确认智能整理',changes.length);closePop();render()
 toast('已整理 '+changes.length+' 条，剩余 '+count(waiting)+' 条待整理。可撤销本批')
}
