// The toolbar exposes daily actions. Image indexing and diagnostics live in More.
const undoMark='<svg class="i small" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4-6 6 6 6M3 10h11a6 6 0 0 1 0 12" transform="translate(0 -1)"/></svg>'
function organizeBar(){
 if(q||!['all','mine','source','tag'].includes(mode))return ''
 const need=count(waiting),canUndo=lastBatch.length>0,canMove=db.dragHistory?.some(h=>{const x=get(h.id);return x?.origin==='manual'&&JSON.stringify(x.tags)===JSON.stringify(h.next)})
 const sampleOnly=!db.items.some(x=>!x.demo)
 const tagsButton=btn('tags',ic('tags','small')+'标签管理','tool18')
 const sort=sampleOnly?btn('demoSort',ic('sparkles','small')+'试用整理','tool18 primary18'):btn('smart',ic('sparkles','small')+'<span id="run18">'+(cascade?'查看进度':'AI 整理')+'</span>','tool18 primary18 smartBtn','','自动分析标题、封面和原帖，给出分类建议')
 const queue=need?btn('go','待整理 <b>'+need+'</b>','tool18 queue18'+(mode==='tag'&&value==='待整理'?' current18':''),JSON.stringify(['tag','待整理'])):''
 const review=need&&(lastFlow||draft17.size)&&!cascade?btn('reviewAI',draft17.size?'继续核对':'核对建议','tool18'):''
 const undo=canUndo||canMove?'<div class="toolSet18 undo18" role="group" aria-label="撤销操作">'+(canUndo?btn('undoSort',undoMark+'撤销整理','tool18','','撤销上次批量整理'):'')+(canMove?btn('undoMove',undoMark+'撤销移动','tool18','','撤销上次手动移动'):'')+'</div>':''
 return `<div class="sortbar tools18" role="group" aria-label="收藏工具"><div class="toolSet18 job18">${sort}${queue}${review}</div><div class="toolSet18 extra18">${tagsButton}${sampleOnly?'':btn('utilities',(job15?'识字进度':'更多')+ic('chevron-down','small'),'tool18 more18')}</div>${undo}</div>`
}
function utilities(){
 const missing=count(x=>!x.demo&&x.src===sources[1]&&(!safePic(x.cover,x.src)||failedArt.has(x.cover)))
 const entry=(act,glyph,label,desc)=>btn(act,ic(glyph)+'<span>'+label+'<small>'+desc+'</small></span>'+ic('arrow-right','small'),'util18')
 const num=uncertain().length
 modal('更多工具',`<section class="utility18">
 ${entry('deep','image-plus',job15?'查看封面分析进度':'封面识字与缓存','补齐全库图片文字、分析相似封面，或清理缓存')}
 ${num?entry('evidence','circle-play','补看原帖 · '+num+' 条','给缺少线索的内容补充文字或视频画面'):''}
 ${db.items.some(x=>!x.demo&&x.src===sources[1])?entry('covers','files','补充 B 站封面'+(missing?' · '+missing+' 条':''),'用采集器导出文件补齐已有收藏的封面'):''}
 ${entry('bench','history','前后对比','查看整理前后的待整理数量和检索结果数')}
 <div class="hint" id="aiStatus">${e(aiStatus())}</div>${disabled?btn('retryModel','重新加载模型','green'):''}
 </section>`)
}
function tagPage(){
 modal('标签管理',`<p class="hint">「已归类」统计已保存这个标签的收藏。「智能匹配」还会从个人收藏中查找相关内容。点数字查看，改名后仍按原名分类。</p>
 <input class="input" id="findTag" placeholder="搜索标签或原名" aria-label="搜索标签或原名">
 <div id="nameList" class="libraryNames"></div>
 <p id="noTags" class="hint" hidden>没有匹配的标签</p>
 <div class="actions">${btn('close','完成','btn')}</div>`)
 fillTagRows()
}
function fillTagRows(){
 const root=by('nameList')
 if(!root||!by('findTag'))return
 const before=root.scrollTop
 const counts=new Map(tagCounts()),topics=new Map()
 if(entries.size)for(const {name,seeds} of fullTopics){
  const n=topicSize(name)
  if(n)topics.set(name,{n,seeds})
 }
 const labels=[...new Set([...counts.keys(),...topics.keys()])].sort((a,b)=>(counts.get(b)||0)-(counts.get(a)||0)||(topics.get(b)?.n||0)-(topics.get(a)?.n||0))
 root.innerHTML='<div class="tagHead18"><span>标签名</span><span>已归类</span><span>智能匹配</span><span>编辑</span></div>'+labels.map(t=>{
  const n=counts.get(t),aliases=topics.get(t),name=displayTag(t)
  const actual=JSON.stringify(['tag',t])
  const nameButton=btn(n?'go':'topic','<span>'+e(name)+(name!==t?'<small>原名 · '+e(t)+'</small>':'')+'</span>','name18',n?actual:t)
  const none='<span class="none18">—</span>'
  return `<div class="nameRow" data-label="${e(norm(name)+' '+norm(t))}">${nameButton}
  ${n?btn('go',String(n),'value18',actual,'查看「'+name+'」已归类的 '+n+' 条收藏'):none}
  ${aliases?btn('topic',String(aliases.n),'value18 related18',t,'查找相关内容，如'+aliases.seeds.slice(0,2).join('、')):none}
  ${btn('editName','改名','green',t,'更改「'+name+'」的名字')}</div>`
 }).join('')
 const find=by('findTag')
 find.oninput=()=>{
  const s=norm(find.value);let hits=0
  for(const row of $$('.nameRow')){row.hidden=!row.dataset.label.includes(s);if(!row.hidden)hits++}
  by('noTags').hidden=hits>0
 }
 find.oninput();root.scrollTop=before
}
// Compatibility for existing keyboard actions and test fixtures.
function topicBrowser(){tagPage()}
const palette18=[
 {id:'dusk',name:'暮色鸢尾',desc:'墨蓝夜色 · 淡紫与月光金',colors:['#111629','#34335e','#bdb2ef','#efc699']},
 {id:'fjord',name:'极光海湾',desc:'松石深海 · 雾绿与冰蓝',colors:['#0c202b','#25535b','#9cdbcc','#9ebee0']},
 {id:'rose',name:'玫瑰星云',desc:'烟紫暮色 · 蔷薇与杏粉',colors:['#211927','#583f5b','#e6afbc','#f0ceab']}
]
function choosePalette(id,persist=true){
 const theme=palette18.find(v=>v.id===id)||palette18[0]
 document.documentElement.dataset.theme=theme.id
 for(const b of $$('[data-a=palette18]'))b.setAttribute('aria-pressed',String(b.dataset.id===theme.id))
 if(persist)try{localStorage.setItem('recall_palette18',theme.id)}catch{toast('配色仅本次有效')}
}
function paletteMenu(){
 modal('夜空配色',`<div class="palettes18">${palette18.map(theme=>btn('palette18','<span class="paint18">'+theme.colors.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span><span>'+theme.name+'<small>'+theme.desc+'</small></span>'+ic('check'),'swatch18',theme.id)).join('')}</div>
 <div class="actions">${btn('close','完成','btn')}</div>`)
 choosePalette(document.documentElement.dataset.theme,false)
}
try{choosePalette(localStorage.getItem('recall_palette18'),false)}catch{choosePalette('dusk',false)}
