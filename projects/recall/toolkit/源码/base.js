
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],by=id=>document.getElementById(id),pop=by('pop')
const e=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
const ic=(n,cl='')=>`<svg class="i ${cl}" viewBox="0 0 24 24" aria-hidden="true">${glyphs[n]||''}</svg>`
const btn=(a,t,cl='',id='',title='')=>`<button type="button" class="${cl}" data-a="${a}" data-id="${e(id)}" ${title?`aria-label="${e(title)}" title="${e(title)}"`:''}>${t}</button>`
const icon=(a,i,title,id='',cl='')=>btn(a,ic(i),'icon '+cl,id,title)
const logo=`<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><path d="M3 8Q13 7 19 14V37Q13 31 3 31Z" fill="#0f755d"/><path d="M37 9Q27 8 21 14V37Q27 31 37 31Z" fill="#29a487"/><path d="M11 2Q21 2 21 12Q11 12 11 2Z" fill="#70c0a3"/><path d="M31 0Q31 10 22 11Q22 2 31 0Z" fill="#0c7359"/></svg>`
const sources=['小红书','哔哩哔哩','知乎','微信公众号','网页'],cs=['#f33850','#159dd1','#2176ea','#13b763','#788b8b']
function badge(s){let i=sources.indexOf(s);return `<span class="badge" style="background:${cs[i]||cs[4]}">${['红',ic('tv-minimal'),'知',ic('messages-square'),ic('globe')][i]||ic('globe')}</span>`}
const seed=`ai|1|AI Agent 入门指南：从原理到工作流搭建|AI 工具,工作流|先选一个重复发生的任务，再定义输入、可用工具和停止条件。用“整理一周面经”练习，把抽取问题、合并同类项、人工复核分成三个步骤。
user|0|如何做一场高质量的用户访谈？|用户研究,产品经理|让受访者回忆上一次找不到收藏的具体经历。追问当时用了什么关键词、尝试过哪些方法，以及最后有没有找到。避免先展示自己的方案。
trip|0|把旅行照片变成一本会翻页的相册|产品案例,旅行|旅行回来照片太多，用户究竟卡在选片还是排版？可以先观察一次真实整理过程，再比较自动成册与手动选片。关键词：旅游、照片书、翻页动画、网站、Vibe Coding。
design|1|Figma 实战：从线框图到交互原型|设计灵感,产品经理|先画清楚从收藏列表到详情的路径，再补充空状态、异常状态和返回路径。
book|3|建立自己的知识体系，从用好收藏夹开始|效率方法,知识管理|每周只挑三条能支持当前项目的资料。给每条资料加一句“下次遇到什么问题时会用它”。
metric|2|产品经理如何搭建数据指标体系？|数据分析,产品经理|先用一个能体现用户价值的指标描述目标。7 日再利用率的分母只纳入已经观察满 7 天的收藏。
plan|0|实习面试复盘：项目经历怎么讲|求职面试,产品经理|挑一次有分歧的产品决策，讲清当时有哪些证据、放弃了哪个方案、如何验证。
ai|4|如何给知识库设计一套问答评测集|AI 工具,知识管理|选择能回答、需要追问和没有依据的三类问题，记录对应原文和允许的表达差异。
user|2|从用户原话中提炼真正的需求|用户研究,需求分析|把访谈原话拆成场景、意图、障碍和后果，区分功能建议与实际目标。
metric|1|用 SQL 分析从访问到收藏的转化漏斗|数据分析,SQL|按用户去重，设置统一的统计窗口，并单独分析未完成导入的用户。
design|0|作品集排版：一页讲清一个产品决策|设计灵感,求职面试|把决策写在页首，并排展示旧流程和新流程，标注证据和取舍。
trip|3|旅行手记：在山湖之间留一段空白|旅行,摄影|用三张照片记录抵达时的远景、途中一个细节、离开前的光线。
book|4|PRD 写作清单与验收标准|产品经理,需求分析|写出操作前提、用户动作和可观察的结果。例如重复导入同一文件，新增为零，原有笔记不丢失。
plan|1|一周整理好你的求职计划|求职面试,效率方法|拆成岗位筛选、项目准备和模拟面试。每天留下一项可检查的产出。
ai|2|搜索产品中的召回与排序怎么理解|AI 工具,数据分析|召回阶段找全候选，排序阶段把可能有用的排在前面。可用前三条命中率衡量找回体验。
user|3|可用性测试观察记录模板|用户研究,产品经理|给用户一个可完成的任务，避免透露入口。记录首次点击、停顿、求助和任务结果。
metric|0|用 STAR 法整理简历项目经历|求职面试,产品经理|先写场景和任务，重点写自己的行动，再给出可以核对的结果。
book|4|如何安排间隔复习|效率方法,知识管理|读完后合上资料尝试回忆，用自己的话概括，隔几天再做一次。`.split('\n')
const now=()=>Date.now(),today=()=>new Date().toDateString(),uid=()=>crypto.randomUUID?.()||Math.random().toString(36).slice(2)
const sample=()=>seed.map((r,k)=>{let [pic,i,title,t,note]=r.split('|');return {id:'s'+k,pic,src:sources[i],title,tags:t.split(','),note,url:'',time:now()-(1+3*k+k*k)*3600000,star:[1,3,6,7].includes(k),read:[2,8,9,13,14,15].includes(k),demo:true}})
const key='recall_local_demo_18'
let db={items:sample(),plans:[],days:{},view:'grid',events:[]},warn=false
try{const s=JSON.parse(localStorage.getItem(key));if(s)db=s}catch{warn=true}
let mode='all',value='',q='',order='new',filter='',limit=36,delay
function toast(t){let el=by('toast');(pop.open?pop:document.body).append(el);el.innerText=t;clearTimeout(delay);delay=setTimeout(()=>el.innerText='',3200)}
function persist(){try{localStorage.setItem(key,JSON.stringify(db));warn=false}catch{warn=true;toast('本机存储不可用，请在「数据管理」导出备份。')}}
function log(event,n=1){db.events.push({event,n,time:now()});db.events=db.events.slice(-2000);persist()}
const get=id=>db.items.find(x=>x.id===id), count=fn=>db.items.filter(fn).length
function daily(){let d=db.days[today()]||={ids:[],done:[]};d.ids=d.ids.filter(get)
if(d.ids.length<3){let pool=db.items.filter(x=>!d.ids.includes(x.id)).sort((a,b)=>(a.last||0)-(b.last||0)||Number(a.demo||0)-Number(b.demo||0)||Number(a.read)-Number(b.read)||a.time-b.time)
while(d.ids.length<3&&pool.length)d.ids.push(pool.shift().id)}
return d}
function ago(t){let h=Math.floor((now()-t)/3600000);return h<1?'刚刚':h<24?h+' 小时前':Math.floor(h/24)+' 天前'}
const norm=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const synonyms=['旅游 旅行 出游','访谈 调研 用户研究 采访','相册 照片书 影集 做成书 电子书','面试 面经 求职 应聘 简历 实习','产品经理 pm 产品岗','ai 人工智能 智能体 agent','数据分析 指标 漏斗','原型 设计 figma','效率 学习 复习','b站 哔哩哔哩','公众号 微信','prd 需求文档'].map(s=>s.split(' '))
function score(x,s){let u=norm(s).slice(0,90),a=norm(x.title),b=norm([x.src,...x.tags,x.folder,x.note,x.memo,x.url].join(' ')),w=(a.includes(u)?40:0)+(b.includes(u)?12:0)
for(let i=0;i<u.length-1;i++){let p=u.slice(i,i+2);if(/[\u4e00-\u9fff]/.test(p))w+=a.includes(p)?4:b.includes(p)?1:0}
for(let group of synonyms)if(group.some(y=>u.includes(y))&&group.some(y=>(a+b).includes(y)))w+=5
return u?w:0}
const tags=x=>`<div class="tags">${x.tags.slice(0,3).map(t=>`<span class="pill">${e(displayTag(t))}</span>`).join('')}</div>`
const nav=[['all','library','全部收藏'],['star','star','星标收藏'],['daily','history','今日回顾'],['plans','target','学习计划']]
const rail=(m,lab,i,num='',v='')=>btn('go',`${i}${e(lab)}<span>${num}</span>`,'railbtn '+(!q&&m===mode&&value===v?'on':''),JSON.stringify([m,v]))
function sides(){let ts=[...new Set(db.items.flatMap(x=>x.tags))].filter(t=>!['待整理','美妆穿搭','运动健身','穿搭','健身'].includes(t)).sort((a,b)=>count(x=>x.tags.includes(b))-count(x=>x.tags.includes(a))).slice(0,4),d=daily()
by('rail').innerHTML=`<div class="brand">${nightMark}拾知 <span>Recall</span></div>`+nav.map(([m,i,l],k)=>m==='star'&&!count(x=>x.star)?'':rail(m,l,ic(i),[db.items.length,count(x=>x.star),d.ids.filter(id=>!d.done.includes(id)).length,db.plans.length][k])).join('')+
`<div class="sub">${topicRail()}<div class="label">收藏来源</div>${sourceNav()}${ts.length?`<div class="label">常用标签</div>`+ts.map((t,i)=>rail('tag',displayTag(t),`<i class="dot" style="background:${['#52b494','#8489db','#eda864','#6eace3'][i]}"></i>`,'',t)).join(''):''}</div>
<div class="bottom">${btn('skyToggle',ic('sun')+motionText(),'railbtn')}${btn('manage',ic('settings')+'数据管理','railbtn')}<div class="flex local">${ic('database','small')}${warn?'本地保存失败':db.items.some(x=>x.demo)?'本地空间 · 含示例收藏':'本地空间 · 已保存'}</div></div>`
by('mobile').innerHTML=nav.map(([m,i,l])=>btn('go',ic(i)+({all:'收藏',star:'星标',daily:'回顾',plans:'计划'}[m]),m===mode?'on':'',JSON.stringify([m,'']))).join('')+btn('more',ic('menu')+'更多')}
function sourceNav(){return sources.filter(s=>db.items.some(x=>x.src===s)).map(s=>rail('source',s,badge(s),count(x=>x.src===s),s)).join('')}
function setup(){by('top').innerHTML=`<button class="mob" data-a="more" aria-label="导航">${nightMark}</button><div class="search">${ic('search')}<input id="search" placeholder="${innerWidth<580?'搜索收藏…':'搜收藏，试试「用户访谈」或「旅行相册」'}" aria-label="搜索全部收藏" aria-keyshortcuts="Control+k Meta+k"><kbd class="desk" id="shortcut" title="按 Ctrl + K 定位搜索框，也可点击" aria-label="定位搜索框">Ctrl + K</kbd><button data-a="clear" id="clear" aria-label="清空搜索" hidden>${ic('x','small')}</button></div><div class="push"></div>${btn('colors','<span class="dots18"><i></i><i></i><i></i></span>','paletteBtn18','','夜空配色')}${btn('newplan',ic('target')+'新建计划','soft desk')}${btn('import',ic('plus')+'导入收藏','btn')}${btn('manage','拾','avatar','','本地空间与数据管理')}`
bindSearch()}
function go(m='all',v=''){closePop();mode=m;value=v;q='';by('search').value='';order='new';filter='';limit=36;render();window.scrollTo(0,0)}
function card(x,idx=0){return `<article class="card" style="--cloth:${colors17[idx%colors17.length]}" ${x.demo?'':'data-move16="'+e(x.id)+'"'}>${cover(x)}<div class="info">${btn('detail',e(x.title),'title',x.id,x.title)}${tags(x)}${x.author?'<small class="tiny">'+e(x.author)+'</small>':''}${topicNote(x)}<div class="foot"><div class="flex">${badge(x.src)}${x.src}<span>·</span>${ago(x.time)}${x.read?'<span class="read" title="已读">'+ic('check-check','small')+'</span>':''}</div>${!x.demo&&waiting(x)?btn('chooseFolder','拖动归类','moveHandle',x.id,'拖到分类，或点击选择'):''}${icon('options','ellipsis','更多操作',x.id)}</div></div>${icon('star','star',x.star?'取消星标':'添加星标',x.id,'save '+(x.star?'marked':''))}</article>`}
function render(fast=false,silent=false){let left=[];if(!fast){saveBase();refreshEntries();if(!silent)persist();sides()}else{$$('#rail .railbtn').forEach(b=>{b.classList.toggle('on',b.dataset.a==='topic'?topicFor(q)===b.dataset.id:(!q&&b.dataset.id===JSON.stringify([mode,value])))})}let d=daily();left=d.ids.filter(id=>!d.done.includes(id))
by('shortcut').hidden=!!q;by('clear').hidden=!q
let b=by('board'),list=db.items.slice(),heading=nav.find(n=>n[0]===mode)?.[2]||value
let sub='';if(q){heading='搜索结果';list=resultList(list)}else{previousQuery='';scope=''}
if(!q&&mode==='plans'){b.innerHTML=planView();return}
else if(!q&&mode==='daily'){b.innerHTML=`<div class="between head"><h1>今日回顾</h1><span class="green">已回顾 ${d.ids.length-left.length} / ${d.ids.length}</span></div><p class="subhead">优先回顾很久没打开的收藏，每天最多三条。</p><div class="grid">${d.ids.map(id=>`<div>${card(get(id))}<div class="actions" style="margin-top:10px">${btn('review',d.done.includes(id)?ic('check')+'已回顾 · 再看一次':'开始回顾 '+ic('arrow-right','small'),d.done.includes(id)?'soft':'btn',id)}</div></div>`).join('')||empty()}</div>`;return}
else if(!q&&mode==='star')list=list.filter(x=>x.star)
else if(!q&&mode==='source')list=list.filter(x=>x.src===value)
else if(!q&&mode==='tag')list=list.filter(x=>(value==='待整理'?waiting(x):x.tags.includes(value)))
else if(!q&&mode==='mine')list=list.filter(x=>!x.demo)
if(filter)list=list.filter(x=>!!x.read===(filter==='read'))
if(q){sub=fastHints(list);if(scope)list=list.filter(x=>scope==='training'?['main','direct'].includes(whySearch.get(x)?.group):whySearch.get(x)?.group===scope)}
if(order==='old')list.sort((x,y)=>x.time-y.time)
if(order==='recent')list.sort((x,y)=>(y.last||0)-(x.last||0))
const select=(name,id,options,sel)=>`<div class="sel">${ic(id==='sort'?'arrow-down-wide-narrow':'sliders-horizontal','small')}<select aria-label="${name}" id="${id}">${options.map(([k,t])=>`<option value="${k}" ${k===sel?'selected':''}>${t}</option>`).join('')}</select>${ic('chevron-down','small')}</div>`
b.innerHTML=(!q&&mode==='all'&&db.items.length?shelfHTML(d,left):'')+
`<div class="between head"><div class="flex"><h1>${e(!q&&mode==='tag'?displayTag(heading):heading)}</h1><span class="num">${list.length}</span></div><div class="flex controls">${select('阅读状态','filter',[['','全部状态'],['unread','未读'],['read','已读']],filter)}${select('排序','sort',[['new',q?'相关度':'最新收藏'],['old','最早收藏'],['recent','最近查看']],order)}<div class="view">${btn('view','<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3h13v18H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-3 15q0-3 3-3h13M8 3v12m3-8h5"/></svg>',db.view==='editions'?'on':'','editions','书本视图')}${icon('view','layout-grid','网格视图','grid',db.view==='grid'?'on':'')}${icon('view','list','列表视图','list',db.view==='list'?'on':'')}</div></div></div>`+
organizeBar()+(!q&&mode==='tag'&&value==='待整理'&&list.length?'<p class="flowNote">点「AI 整理」自动看标题、封面和原帖。也可以按住卡片拖到分类，或点「拖动归类」选择。</p>':'')+sub+`<div class="${db.view}">${list.slice(0,limit).map(card).join('')||empty()}</div>`+(list.length>limit?`<div class="actions">${btn('load','加载更多','soft')}</div>`:'')
by('filter').onchange=ev=>{filter=ev.target.value;render()};by('sort').onchange=ev=>{order=ev.target.value;render()}}
function empty(){if(q&&needsVector()&&slowQuery!==q)return '<div class="blank"><h3>暂时没有文字匹配</h3>正在检索相关内容，可以继续输入。</div>';return `<div class="blank">${ic('inbox')}<h3>${q?'没找到匹配的收藏':filter?'没有符合条件的收藏':'这里还没有收藏'}</h3>${q||filter||mode==='star'?btn('home','查看全部收藏','btn'):btn('import','导入第一批收藏','btn')}</div>`}


