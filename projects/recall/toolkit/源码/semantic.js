// In-memory only. No personal text goes to a model server or into the distribution.
const vectors=new Map(), sent=new Set(), matches=new WeakMap()
let encoder,booting=false,disabled=false,refreshAI,queryDelay,scope='',previousQuery='',batchAI=[],whySearch=new Map()
const strip=s=>String(s||'').normalize('NFKC').replace(/https?:\/\/\S+/gi,'').trim().slice(0,180)
const doc=x=>strip([x.title,x.supplement,x.memo,x.note].filter(Boolean).join(' ').slice(0,180))
const topicFor=s=>resolveTopic(originalTag(s))
function dot(a,b){if(!a||!b)return -1;let sum=0;for(let i=0;i<a.length;i++)sum+=a[i]*b[i];return sum}
function startAI(){warmAI()}
function aiFail(reason){failFast(reason)}
function finishAI(){
 clearTimeout(refreshAI)
 refreshAI=setTimeout(()=>{if(by('aiLoading')&&pop.open){closePop();showAI()}
 if(by('bench')&&pop.open){refreshEntries();showBench()}if(by('nameList')&&pop.open){refreshEntries();fillTagRows()}
 if(!pop.open)render(false,true)
 else {refreshEntries();sides();if(by('deeper'))deepPanel();pop.addEventListener('close',()=>render(),{once:true})}
 },100)
}
function ready(){return !disabled&&anchors.every(t=>vectors.has(t))&&db.items.every(x=>x.demo||((!doc(x)||vectors.has(doc(x)))&&(!waiting(x)||[coverText(x),postText(x)].every(v=>!strip(v)||vectors.has(strip(v))))))}
function aiStatus(){
 if(disabled)return '模型不可用 · 已使用本地词表'
 if(ready())return '本地 AI 已就绪'
 let all=db.items.filter(x=>!x.demo&&doc(x));if(all.every(x=>vectors.has(doc(x))))return '正在核对封面和原帖文字…'
 return 'AI 正在读标题 '+all.filter(x=>vectors.has(doc(x))).length+' / '+all.length
}
function semantic(x){
 const s=doc(x),v=vectors.get(s)
 if(!v||!anchors.every(t=>vectors.has(t)))return []
 let cache=matches.get(x)
 if(cache?.s===s)return cache.r
 const r=topics.map(({name,seeds})=>{
  let sim=-1,near=''
  for(const z of seeds){let val=dot(vectors.get(z),v);if(val>sim){sim=val;near=z}}
  return {name,sim,near}
 }).sort((a,b)=>b.sim-a.sim)
 matches.set(x,{s,r});return r
}
const manual=x=>['manual','original'].includes(x.origin)&&!waiting(x)
function similarCorrection(x){
 let best=.76,match
 const v=vectors.get(doc(x))
 if(!v)return
 for(let y of manualExamples){
  if(y.demo||y===x||y.origin!=='manual'||waiting(y))continue
  const n=dot(v,vectors.get(doc(y)))
  if(n>best){best=n;match=y.tags[0]}
 }
 return match
}
function classify(x){
 const s=doc(x),r=semantic(x),a=r[0],b=r[1],hits=signals(s)
 let p=hits[0],extra=hits[1]?.name
 const correction=similarCorrection(x)
 if(correction)return {name:correction,why:'与手动修改过的收藏相似',soft:true}
 if(p){
  const first=hits.find(t=>t.name===a?.name)
  if(first&&p.name!=='健身饮食'&&a.sim>=.56&&a.sim-b.sim>.06&&p.name!=='穿搭'){extra=first===p?extra:p.name;p=first}
  const sub=shortTag(p.name,s,p.word)
  return {name:p.name,why:(a?.name===p.name?'AI 与词表一致 · ':'标题或笔记 · ')+p.word,extra:[...new Set([sub,extra].filter(t=>t&&t!==p.name))].slice(0,2)}
 }
 if(!a||/赛道|变现|自存$|随手存|好用的[：:]?$/.test(s)||norm(s).length<4)return {}
 const gap=a.sim-b.sim
 if(a.name==='健身饮食'&&a.sim<.58)return {}
 if(skipSignal(a.name,s))return {}
 if(a.sim>=.515&&gap>=.026||a.sim>=.49&&gap>=.045||a.sim>=.6){
  return {name:a.name,why:'AI 语义接近「'+a.near+'」',soft:a.sim<.57||gap<.04}
 }
 const legacy=suggestTag(x);if(skipSignal(legacy.tag,s))return {}
 if(legacy.tag&&!['运动健身','美妆穿搭','设计创作'].includes(legacy.tag))return {name:legacy.tag,why:'旧词表 · '+legacy.word,soft:true}
 return {}
}
function shortTag(t,s,w){
 const tags=['练肩','练背','练腿','肩中束','哑铃','刷脂','拉伸','减脂','增肌','低卡','减脂餐','内搭','外套','羽绒服','皮衣','日常穿搭','显高','裙子','男装','美甲','发色','眉毛','发型','燕麦','甜品','早餐','酸奶','水彩','艺术家','油画','徒步','面试','简历','智能体','工作流','提示词']
 return tags.find(y=>s.includes(y)&&!t.includes(y))||''
}
function indexEntry(x){
 const a=classify(x),s=doc(x),h=signals(s),map=new Map();if(!a.name&&waiting(x)&&norm(s).length>=5){let near=fromConfirmed(x);if(near)Object.assign(a,near)}
 if(!x.demo){
  let visual=photoSuggestion(x);if(skipSignal(visual,s))visual=''
  if(!a.name&&visual){a.name=visual;a.soft=true;a.why='封面候选 · 请看图核对'}
  if(Array.isArray(x.ignoreTopics)&&x.ignoreTopics.includes(a.name))Object.assign(a,{name:'',extra:[],why:'已标记不相关'})
  for(const tag of x.tags){
   if(tag==='待整理'||tag==='美妆穿搭'||tag==='运动健身'&&!manual(x))continue
   const t=byTopic.has(tag)?tag:topicFor(tag)
   if(t)map.set(t,'标签 · '+tag)
  }
  for(const p of h)if(!map.has(p.name))map.set(p.name,'匹配 · '+p.word)
  if(a.name&&!map.has(a.name))map.set(a.name,a.why)
  if(visual&&!map.has(visual)&&!manual(x))map.set(visual,'封面候选 · 请看图核对')
  if(map.has('健身饮食'))map.set('美食烹饪',map.get('美食烹饪')||'相关 · 健身饮食')
  if(manual(x)&&x.tags.includes('运动健身'))map.set('健身','手动标签 · 运动健身')
  for(const n of Array.isArray(x.ignoreTopics)?x.ignoreTopics:[])map.delete(n)
 }
 return fuse15(x,{map,a})
}
let entries=new Map()
function refreshEntries(){prepareEntries()}
function topicMatch(x,t){
 let m=entries.get(x)?.map
 if(!m)return
 if(m.has(t))return {group:m.get(t).startsWith('封面候选')?'photo':'main',reason:m.get(t)}
 if(t==='健身'&&m.has('健身饮食')&&!x.ignoreTopics?.includes?.(t))return {group:'food',reason:m.get('健身饮食')}
}
function topicSize(t){let n=0;const prev=whySearch;whySearch=new Map();for(const x of db.items)if(!x.demo&&searchRank(x,t)>0)n++;whySearch=prev;return n}
function searchRank(x,s){return ranked(x,s)}
function searchNav(list){
 const sizes={direct:0,main:0,food:0,photo:0}
 for(const x of list)sizes[whySearch.get(x).group]++
 sizes.training=sizes.main+sizes.direct
 if(!sizes[scope])scope=''
 const labels=topicFor(q)==='健身'?[['','全部',list.length],['training','健身训练',sizes.training],['food','健身饮食',sizes.food]]:[['','全部',list.length],['direct','直接命中',sizes.direct],['main','相关内容',sizes.main],['food','健身饮食',sizes.food]]
 labels.push(['photo','封面候选',sizes.photo])
 return '<div class="lens">'+labels.filter(([k,n,c])=>c||!k).map(([k,n,c])=>btn('scope',n+' '+c,scope===k?'selected':'',k)).join('')+(topicFor(q)?btn('rescue','找漏项','addMissing'):'')+btn('bench','查看前后对比','green push')+'</div><p class="searchNote">'+(q==='穿搭'?'已分开穿搭与美妆。':q==='健身'?'可单独查看训练内容或相关饮食。':'')+' 相关内容按主题、近义词和语义相似度补充。'+'</p>'
}
function searchTopic(t){closePop();mode='all';value='';q=displayTag(t);scope='';filter='';order='new';limit=36;by('search').value=q;render();window.scrollTo(0,0)}
function topicRail(){return smartRail()}
function topicNote(x){
 if(!q||!whySearch.has(x))return ''
 let t=topicFor(q)
 return '<div class="reason">'+e(whySearch.get(x).reason)+(t&&!x.demo&&whySearch.get(x).group==='photo'?btn('rescue','确认','dismiss acceptPic',x.id):'')+(t&&!x.demo?btn('exclude','不相关','dismiss',x.id):'')+'</div>'
}
function dismissResult(x){
 let t=topicFor(q)
 if(!t||!x)return
 x.ignoreTopics=[...new Set([...(Array.isArray(x.ignoreTopics)?x.ignoreTopics:[]),t])]
 log('标为不相关');render()
 modal('已从「'+t+'」中隐藏','<p>原收藏和标签全部保留。也可以在「编辑收藏」中恢复主题显示。</p><div class="actions">'+btn('reinstate','撤销隐藏','soft',x.id)+btn('close','完成','btn')+'</div>')
}
function showBench(){
 const savedReasons=new Map(whySearch)
 const real=db.items.filter(x=>!x.demo),base=db.recallBase
 const rows=['健身','穿搭'].map(t=>{
  const all=real.filter(x=>searchRank(x,t)>0),n=all.filter(x=>whySearch.get(x)?.group==='food').length,photos=all.filter(x=>whySearch.get(x)?.group==='photo').length
  return '<tr><th>'+t+'</th><td>'+(base?.[t]??'—')+'</td><td>'+all.length+'</td><td>'+(t==='健身'?'训练 '+(all.length-n-photos)+' · 饮食 '+n+(photos?' · 封面 '+photos:''):'文字 '+(all.length-photos)+' · 封面 '+photos)+'</td></tr>'
 }).join('')
 const pool=real.filter(waiting),proposed=pool.filter(x=>entries.get(x)?.a.name)
 whySearch=savedReasons
 modal('改版前后对比',`<div id="bench"><p class="hint">从 1.3 起首次记录的个人库与当前个人库 · 不含示例</p>
 <table><thead><tr><th>搜索</th><th>原版</th><th>当前</th><th>范围</th></tr></thead><tbody>${rows}</tbody></table>
 <p>原版 ${base?.n??'—'} 条 · 当前 ${real.length} 条</p><p>首次待整理 ${base?.pending??'—'} 条 · 当前 ${pool.length} 条 · 其中 ${proposed.length} 条有建议，仍有 ${pool.length-proposed.length} 条缺少线索</p>
 <p class="hint">${e(baselineSummary())}</p><p class="notice">${aiStatus()}。搜索结果数包含主题扩展，不能表示查全率。用「不相关」剔除误收项，在搜索页点「找漏项」补入遗漏。若期间有增删或修改，两个版本的统计样本会不同。</p>
 <p class="hint">有封面地址 ${real.filter(x=>safePic(x.cover,x.src)).length} 条。${e(pictureStatus())}。仅看封面得到的候选需核对。只有在「补看原帖」中主动选择视频才会抽取画面。</p>
 <div class="actions">${btn('topic','看健身','soft','健身')}${btn('topic','看穿搭','soft','穿搭')}${btn('smart','AI 整理','btn')}</div></div>`)
}
function saveBase(){
 let pool=db.items.filter(x=>!x.demo)
 if(!pool.length||db.recallBase)return
 db.recallBase={n:pool.length,pending:pool.filter(waiting).length,健身:pool.filter(x=>score(x,'健身')>0).length,穿搭:pool.filter(x=>score(x,'穿搭')>0).length}
}
