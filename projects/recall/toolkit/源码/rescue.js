// A review queue is intentionally separate from the automatic result count.
let rescuePool=[],rescueTopic='',rescueLimit=0
function openRescue(single=''){
 const t=topicFor(q)
 if(!t)return
 rescueTopic=t
 rescuePool=db.items.filter(x=>!x.demo&&(single?x.id===single:searchRank(x,t)===0)).map(x=>{
  let pic=pictures.get(photoId(x))?.find?.(v=>v[0]===t)
  let title=semantic(x).find(v=>v.name===t)?.sim||0
  let ignored=Array.isArray(x.ignoreTopics)&&x.ignoreTopics.includes(t)
  return {x,ignored,rank:(ignored?-2:0)+title+(pic?Math.min(.22,Math.max(0,(pic[1]-.16)*2.5)):0),pic:!!pic}
 }).sort((a,b)=>b.rank-a.rank)
 rescueLimit=0
 modal(single?'确认「'+t+'」标签':'给「'+t+'」找漏项',`<div id="recover"><p class="hint">${single?'加入这个主题后，以后搜索可以直接命中。':'这里是尚未搜到的个人收藏，按标题与封面相似度排列，越靠后关联越弱。请只勾选你认可的内容。'}保留已有标签和笔记，移除「待整理」。</p>
 <div id="rGrid"></div><div class="actions">${btn('rMore','更多','soft')}<div class="push"></div>${btn('close','取消','soft')}${btn('rApply','加入主题','btn')}</div></div>`)
 by('rGrid').onchange=rescueCount
 growRescue()
}
function growRescue(){
 const box=by('rGrid')
 const start=rescueLimit
 rescueLimit=Math.min(rescuePool.length,start+18)
 box.insertAdjacentHTML('beforeend',rescuePool.slice(start,rescueLimit).map(({x,pic,ignored},i)=>
  `<label><input type="checkbox" value="${start+i}" ${rescuePool.length===1?'checked':''}>${cover(x)}<span>${e(x.title)}</span><small>${ignored?'已隐藏':pic?'封面有相似之处':'请核对内容'}</small></label>`).join(''))
 if(!rescuePool.length)box.innerHTML='<p>没有更多候选了。</p>'
 $('#recover [data-a=rMore]').hidden=rescueLimit>=rescuePool.length
 rescueCount()
}
function rescueCount(){
 let b=$('#recover [data-a=rApply]'),n=$$('#rGrid input:checked').length
 b.disabled=!n;b.textContent='加入'+rescueTopic+' '+n+' 条'
}
function rescueApply(){
 let before=JSON.stringify(db),n=0
 for(let b of $$('#rGrid input:checked')){
  const x=rescuePool[Number(b.value)]?.x
  if(!x||get(x.id)!==x)continue
  x.tags=[...new Set([rescueTopic,...x.tags.filter(v=>v!=='待整理')])]
  x.ignoreTopics=(Array.isArray(x.ignoreTopics)?x.ignoreTopics:[]).filter(v=>v!==rescueTopic)
  x.origin='manual'
  lastBatch=db.lastBatch=lastBatch.filter(r=>r.id!==x.id)
  n++
 }
 try{localStorage.setItem(key,JSON.stringify(db))}catch{db=JSON.parse(before);lastBatch=db.lastBatch||[];closePop();render();return toast('空间不足，改动已还原')}
 log('手动加入智能主题',n);closePop();searchTopic(rescueTopic);toast('已加入'+rescueTopic+' '+n+' 条。可从编辑收藏中移除标签。')
}
