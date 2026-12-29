const factTopics=[
 {name:'运动户外',aliases:['运动户外','户外运动','球类'],seeds:['滑板滑雪游泳骑行','户外运动与球类训练']},
 {name:'人文思考',aliases:['人文思考','人文','哲学'],seeds:['哲学思辨与人生价值','人文历史访谈讨论']},
 {name:'幽默趣闻',aliases:['幽默趣闻','搞笑','幽默'],seeds:['趣事、幽默段子','搞笑表情包与网络热梗']}
]
for(let t of factTopics){
 t.pattern=vocab15.find(r=>r[0]===t.name)[1]
 byTopic.set(t.name,t);for(let alias of t.aliases)primaryAliases.set(alias,t.name)
}
const fullTopics=topics.concat(factTopics)
const ocrRanks=new Map()
function rankOCR(text){
 let t=strip(text)
 if(!ocrRanks.has(t))ocrRanks.set(t,semantic({title:t}))
 return ocrRanks.get(t)
}
function beforeAfter(){
 const pool=firstPass?.unassigned?.map(get).filter(x=>x&&waiting(x))||[]
 return pool.sort((a,b)=>Number(!!entries.get(a)?.a.name)-Number(!!entries.get(b)?.a.name))
}
function compareHard(){
 const pool=beforeAfter()
 modal('上次缺少线索的收藏',`<p class="hint">只比较升级前未获建议且仍在待整理的条目。之前已确认、已删除的内容不在这里。新结果只供复核。</p>
 <div class="deepAudit">${pool.map(x=>{
  const a=entries.get(x)?.a||{},line=coverText(x)
  return `<div class="auditRow">${cover(x)}<div><b>${e(x.title)}</b><div class="auditLabel">${e(a.name||'还需原帖')} · ${e(a.why||'证据不足')}${a.soft?' · 需复核':''}</div>${line?'<details><summary>查看封面文字</summary><p>'+e(line)+'</p></details>':''}</div>${btn('evidence',a.name?'核对':'补充','soft',x.id)}</div>`
 }).join('')||'<p>这一批已经处理完了。</p>'}</div>
 <div class="actions">${btn('deep','返回','soft')}${btn('reviewAI','分组确认','btn')}</div>`)
}
function importHint(x){
 const s=strip(x.title),strong=extraSignals(s).filter(r=>!weakLexical(r)),hits=signals(s)
 const labels=[...new Set([...strong,...hits].map(p=>p.name))]
 if(labels.length===1&&!/^(?:设计|好物|衣服|好吃|好喝|投递|水果|皮肤|学习|生活|跟练|软件|教程|工作|打卡|卖家|ai)$/i.test((strong[0]||hits[0]).word))return {tag:labels[0],word:(strong[0]||hits[0]).word}
 if(labels.length>1&&labels[0]==='健身饮食'&&labels[1]==='美食烹饪')return {tag:labels[0],word:hits[0]?.word||strong[0].word}
 return {tag:'',word:''}
}
