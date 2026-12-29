// One in-flight worker batch at a time. A new search jumps ahead of the remaining documents.
const backlog=[],working=new Set(),cards=new Map()
let urgent='',deadman,waitTimer,indexStable=false,latest=0,slowQuery='',globalCount=new Map(),manualExamples=[]
let currentText='',nowQuery=null,confirmedExamples=[]
function turn(){clearTimeout(deadman);deadman=setTimeout(()=>aiFail('timeout'),20000)}
function drain(){
 if(!encoder||disabled||working.size)return
 let chunk=[]
 if(urgent&&urgent===strip(q)&&!vectors.has(urgent))chunk=[urgent]
 urgent=''
 while(!chunk.length&&backlog.length)chunk=backlog.splice(0,8).filter(t=>!vectors.has(t))
 if(!chunk.length){clearTimeout(deadman);return}
 chunk.forEach(t=>working.add(t));turn();encoder.postMessage(chunk)
}
function queueUp(arr){
 for(const t of arr)if(t&&!sent.has(t)&&!vectors.has(t)){sent.add(t);backlog.push(t)}
 drain()
}
function indexAI(){
 if(disabled||!db.items.some(x=>!x.demo))return
 if(!encoder)return startAI()
 queueUp([...anchors,...db.items.filter(x=>!x.demo).map(doc),...db.items.filter(waiting).flatMap(x=>[strip(coverText(x)),strip(postText(x))])])
}
function warmAI(){
 if(booting||disabled||encoder)return
 booting=true;turn()
 const s=document.createElement('script')
 s.src='./拾知AI/bge.js';s.onerror=()=>aiFail('missing local model')
 s.onload=()=>{
  if(disabled)return
  try{
   encoder=startRecallEncoder()
   encoder.onerror=ev=>aiFail(ev.message)
   encoder.onmessage=({data})=>{
    if(data.error)return aiFail(data.error)
    for(let [t,v] of data.vecs){working.delete(t);vectors.set(t,v)}
    drain()
    if(by('aiStatus'))by('aiStatus').textContent=aiStatus()
    let done=!working.size&&!backlog.length
    if(!indexStable&&ready()){
     indexStable=true
     finishAI()
    }else if(q&&!pop.open&&data.vecs.some(([t])=>t===strip(q)))redrawSearch()
    if(done&&pop.open&&by('aiLoading'))finishAI()
   }
   indexAI()
  }catch(err){aiFail(err)}
 }
 document.head.append(s)
}
function failFast(reason){
 clearTimeout(deadman);clearTimeout(queryDelay)
 if(disabled)return
 disabled=true;encoder?.terminate();encoder=null;booting=false
 urgent='';working.clear();backlog.length=0
 console.warn('本机 AI 已暂停',String(reason))
 finishAI()
}
function retryModel(){
 if(!disabled)return
 disabled=false;indexStable=false;sent.clear();startAI();render()
}
function prepareEntries(){
 indexAI()
 confirmedExamples=db.items.filter(y=>!y.demo&&y.origin==='suggestion'&&!waiting(y)&&byTopic.has(y.tags[0]))
 manualExamples=db.items.filter(y=>!y.demo&&y.origin==='manual'&&!waiting(y))
 prepNeighbors();cards.clear();entries.clear();globalCount.clear()
 for(const x of db.items){
  const title=norm(x.title),body=norm([x.note,x.memo,x.folder,x.supplement,postText(x)].filter(Boolean).join(' ')),tags=[...new Set(x.tags.flatMap(t=>[norm(t),norm(displayTag(t))]))]
  cards.set(x,{title,body,tags,ocr:norm(coverText(x)),author:norm(x.author||''),src:norm(x.src),raw:doc(x)})
  if(!x.demo){
   const index=indexEntry(x)
   entries.set(x,index)
   for(let t of index.map.keys())globalCount.set(t,(globalCount.get(t)||0)+1)
  }
 }
 indexStable=ready();recallSnapshot()
}
function makeQuery(s){
 const u=norm(s),t=topicFor(s),family=focusedLookup.get(u)||[],vector=vectors.get(strip(s))
 let related=family.length?family:synonyms.find(g=>g.includes(u))||[]
 let terms=s.trim().split(/[\s，,、]+/u).map(norm).filter(Boolean)
 return {u,t,related,terms,vector}
}
function ranked(x,s){
 let z=nowQuery&&s===currentText?nowQuery:makeQuery(s)
 let {t,u,terms,related,vector}=z,c=cards.get(x)
 if(!u||!c||t&&x.ignoreTopics?.includes?.(t))return 0
 if(x.demo&&db.items.length>entries.size&&entries.size>0&&t)return 0
 if(t&&skipSignal(t,c.raw)&&!x.tags.includes(t))return 0
 const hit=topicMatch(x,t)
 function add(w,reason,group='main'){whySearch.set(x,{group,reason});return w}
 const inTitle=c.title.includes(u),inBody=c.body.includes(u)
 let tag=c.tags.some(y=>y.includes(u)&&!(t&&['美妆穿搭','运动健身'].includes(y)))
 if(hit?.group==='food')return add(16,'健身饮食 · '+hit.reason,'food')
 if(inTitle||inBody||tag||c.author.includes(u)||c.src.includes(u))return add(inTitle?65:49,inTitle?'标题命中':inBody?'笔记或原帖命中':tag?'标签命中':c.author.includes(u)?'作者命中':'来源命中','direct')
 if(c.ocr.includes(u)&&u.length>=2)return add(34,'封面文字命中','photo')
 if(hit?.group==='photo')return add(10,hit.reason,'photo')
 if(hit)return add(39,hit.reason)
 if(t||/\d/.test(u)&&c.author)return 0
 const combined=c.title+' '+c.body+' '+c.ocr+' '+c.tags.join(' ')+' '+c.author
 if(terms.length>1&&terms.every(term=>combined.includes(term)))return add(43,'多个关键词命中')
 const alias=related.find(w=>w!==u&&(c.title.includes(w)||c.body.includes(w)||c.tags.includes(w)))
 if(alias)return add(32,'相关词 · '+alias)
 if(u.length>=4&&!/\d/.test(u)){
  let fragments=0
  for(let i=0;i<u.length-1;i++)if((c.title+' '+c.body).includes(u.slice(i,i+2)))fragments++
  if(fragments>=Math.ceil((u.length-1)*.58))return add(20+fragments,'部分词组命中')
 }
 if(x.demo||!vector||u.length<2)return 0
 const sim=dot(vector,vectors.get(c.raw))
 if(sim>=(u.length>4?.54:.58))return add(8+sim,'AI · 语义相近')
 return 0
}
function resultList(list){
 if(previousQuery!==q){
  previousQuery=q;scope='';slowQuery='';clearTimeout(queryDelay);clearTimeout(waitTimer);urgent=''
  const ticket=++latest
  if(needsVector()){
   queryDelay=setTimeout(()=>{
    if(ticket!==latest||!q||!needsVector())return
    urgent=strip(q);drain()
   },95)
   waitTimer=setTimeout(()=>{if(ticket===latest&&q&&needsVector()){slowQuery=q;if(!pop.open)redrawSearch()}},2600)
  }
 }
 whySearch.clear()
 currentText=q;nowQuery=makeQuery(q)
 const r=list.map(x=>[x,searchRank(x,q)]).filter(r=>r[1]>0).sort((a,b)=>b[1]-a[1]).map(r=>r[0])
 nowQuery=null
 return r
}
function needsVector(){return !disabled&&entries.size>0&&!topicFor(q)&&norm(q).length>=2&&strip(q)&&!vectors.has(strip(q))}
function searchStatus(){
 if(disabled)return '本地 AI 暂不可用，已显示词表结果。'+btn('retryModel','重试','green')
 if(!entries.size)return '当前为示例库'
 if(slowQuery===q&&needsVector())return 'AI 用时较长，已先显示文字结果。可以继续搜索。'
 if(needsVector())return '已搜索关键词，正在补充语义结果…'
 if(!indexStable)return '已搜索关键词，正在更新主题索引…'
 return '本机检索完成'
}
function redrawSearch(){
 try{render(true)}
 catch(err){console.error(err);by('board').innerHTML='<div class="notice">未能显示该结果，可清空后重试。'+btn('clear','清空搜索','soft')+'</div>'}
}
function searchInput(force=false){
 let next=by('search').value.trim().slice(0,160)
 if(!force&&q===next)return
 q=next;order='new';filter='';limit=36
 if(!q){clearTimeout(queryDelay);clearTimeout(waitTimer);urgent='';latest++}
 window.scrollTo({top:0,behavior:'instant'})
 redrawSearch()
}
function bindSearch(){
 const bar=by('search')
 bar.maxLength=160
 let composing=false
 bar.addEventListener('compositionstart',()=>{composing=true})
 bar.oninput=ev=>{if(!composing&&!ev.isComposing)searchInput()}
 bar.addEventListener('compositionend',()=>{composing=false;searchInput()})
 bar.onkeydown=ev=>{if(ev.key==='Enter'&&!composing&&!ev.isComposing){ev.preventDefault();searchInput(true)}}
 by('shortcut').onclick=()=>{bar.focus();bar.select()}
}
function fastHints(list){
 let html=searchNav(list)
 return html+'<div id="searchStatus" role="status" class="searchNote">'+searchStatus()+'</div>'
}
function smartRail(){
 if(!entries.size)return ''
 const fixed=['健身','穿搭'].filter(t=>topicSize(t)>0),others=[...globalCount].filter(([t,n])=>n&&!fixed.includes(t)&&byTopic.has(t)).sort((a,b)=>b[1]-a[1]).map(([t])=>t).filter(t=>topicSize(t)>0).slice(0,5-fixed.length)
 if(!fixed.length&&!others.length)return ''
 return '<div class="label">智能匹配</div>'+[...fixed,...others].map((t,i)=>btn('topic','<i class="dot" style="background:'+['#159b82','#805eb2','#cd9347','#5194c1','#e18b83'][i]+'"></i>'+e(displayTag(t))+'<span>'+(topicSize(t))+'</span>','railbtn '+(q&&topicFor(q)===t?'on':''),t)).join('')
}

function fromConfirmed(x){
 const v=vectors.get(doc(x));if(!v)return
 const top=new Map()
 for(const y of confirmedExamples){
  let t=y.tags[0],sim=dot(v,vectors.get(doc(y)))
  if(sim>.51&&sim>(top.get(t)||0))top.set(t,sim)
 }
 const ranks=[...top.entries()].sort((a,b)=>b[1]-a[1])
 if(!ranks.length)return
 const [name,n]=ranks[0]
 if(n>=.635&&n-(ranks[1]?.[1]||0)>.05&&!skipSignal(name,doc(x)))return {name,soft:true,why:'接近你已确认的同类收藏 · 请复核'}
}
