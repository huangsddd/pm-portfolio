
function closePop(){document.body.append(by('toast'));pop.close()}
function modal(title,body){document.body.append(by('toast'));pop.innerHTML=`<div class="dialogHead between"><h3 id="dialogtitle">${e(title)}</h3>${icon('close','x','关闭')}</div><div class="inside">${body}</div>`;if(!pop.open)pop.showModal();pop.scrollTop=0}
pop.addEventListener('cancel',()=>document.body.append(by('toast')))
function detail(id,rev=false){let x=get(id);x.last=now();log(rev?'开始回顾':q?'搜索打开':'打开详情')
modal(rev?'今日回顾':'收藏详情',cover(x).replace('class="cover"','class="cover big"')+`
<div class="flex m">${badge(x.src)}${x.src} · ${ago(x.time)}${x.demo?' · 示例资料':''}${x.read?' · 已读':''}<div class="push"></div>${icon('dstar','star',x.star?'取消星标':'添加星标',id,x.star?'marked':'')}</div>
<h2>${e(x.title)}</h2>${tags(x)}
${x.origin==='rule'&&suggestTag(x).tag===x.tags[0]&&suggestTag(x).word?'<p class="hint">本地整理 · 标题命中「'+e(suggestTag(x).word)+'」</p>':''}
${postEvidence(x)}${coverText(x)?'<details><summary>封面识字 · 可能有误</summary><p class="wraptext">'+e(coverText(x))+'</p></details>':''}${x.author?'<p class="hint">作者 · '+e(x.author)+'</p>':''}${x.supplement?'<p class="wraptext">补充线索 · '+e(x.supplement)+'</p>':''}${!x.demo?btn('evidence','补看原帖或视频','soft',x.id):''}
${x.folder?`<p class="hint">原收藏夹 · ${e(x.folder)}</p>`:''}
${x.note?`<p class="wraptext" style="white-space:pre-wrap">${e(x.note)}</p>`:''}
${x.url?`<a class="soft" target="_blank" rel="noreferrer noopener" href="${e(x.url)}">${ic('external-link','small')}打开原文 · ${e(new URL(x.url).hostname)}</a>`:''}
<label class="field" for="memo">我的笔记 <small>· 自动保存</small></label><textarea class="input" id="memo" rows="3" placeholder="记下一点收获，或者下次可以用在哪里…">${e(x.memo)}</textarea>
<div class="actions">${icon('edit','pencil','编辑收藏',id)}${btn('attach',ic('plus','small')+'加入计划','soft',id)}${btn(rev?'finish':'read',ic('check','small')+(rev?'完成回顾':x.read?'标为未读':'标为已读'),'btn',id)}</div>`)
by('memo').oninput=ev=>{x.memo=ev.target.value;persist()};pop.addEventListener('close',()=>{if(get(id)===x&&cards.get(x)?.raw!==doc(x))render(false,true)},{once:true})}
const field=(lab,id,v='',ph='')=>`<label class="field" for="${id}">${lab}</label><input class="input" id="${id}" value="${e(v)}" placeholder="${e(ph)}">`
function edit(id){let x=get(id);modal('编辑收藏',field('标题','name',x.title)+field('标签 · 用逗号分隔','tags',x.tags.map(displayTag).join('，'))+field('作者（可选）','byAuthor',x.author||'')+field('原文链接','url',x.url)+(Array.isArray(x.ignoreTopics)&&x.ignoreTopics.length?'<label class="flex"><input type="checkbox" id="unhide">恢复隐藏的主题 · '+e(x.ignoreTopics.join('、'))+'</label>':'')+`<div class="actions">${btn('delete','删除','danger',id)}<div class="push"></div>${btn('apply','保存修改','btn',id)}</div>`)}
function planView(){return `<div class="between head"><h1>学习计划</h1>${btn('newplan',ic('plus')+'新建计划','btn')}</div>`+(db.plans.length?db.plans.map(p=>{
let n=p.tasks.filter(t=>t.ok).length
return `<section class="box"><div class="between"><h2>${e(p.name)}</h2>${icon('planopt','ellipsis','计划设置',p.id)}</div><p class="hint">${p.tasks.length&&n===p.tasks.length?'全部完成 · ':''}已完成 ${n} / ${p.tasks.length} 项任务</p><div class="progress"><b style="width:${100*n/(p.tasks.length||1)}%"></b></div>${p.tasks.map((t,i)=>{let x=get(t.ref);return `<div class="task flex ${t.ok?'done':''}"><input type="checkbox" aria-label="完成任务 ${i+1}" data-a="toggle" data-id="${p.id}/${i}" ${t.ok?'checked':''}>${x?cover(x):''}<div class="grow">${x?btn('detail',e(x.title),'wraptext',x.id):'<b>资料已移除</b>'}<div class="m wraptext">${e(t.action)}</div></div>${icon('taskedit','pencil','编辑任务',p.id+'/'+i)}</div>`}).join('')}<div class="actions">${btn('additems',ic('plus','small')+'添加资料','soft',p.id)}</div></section>`}).join(''):`<div class="box blank">${ic('target')}<h3>把收藏变成下一步行动</h3>输入目标，选择相关收藏，生成可勾选的学习清单。${btn('newplan','创建第一份计划','btn')}</div>`)}
const plan=id=>db.plans.find(p=>p.id===id)
function picker(id='',pid=''){let p=plan(pid),pool=db.items.filter(x=>!p?.tasks.some(t=>t.ref===x.id))
if(!pool.length){modal('选择收藏',pid?'所有资料都已加入该计划。':`先导入一些收藏再创建计划。<div class="actions">${btn('import','导入收藏','btn')}</div>`);return}
modal(pid?'添加计划资料':'新建学习计划',field('学习目标','goal',p?.name||'','例如，准备产品经理实习面试')+
(!p?`<div class="flex multi" style="margin:10px 0">${['产品经理实习面试','学习 AI 工作流','用户访谈'].map(s=>btn('suggest',s,'chip',s)).join('')}</div>`:'')+
`<p class="hint">按关键词优先勾选前 5 条相关资料。生成后可编辑任务和调整顺序。</p><div class="preview" id="pool"></div><div class="actions"><span id="picked" class="green"></span><div class="push"></div>${btn('make',p?'添加任务':'生成学习计划','btn',pid)}</div>`)
let g=by('goal');if(p)g.readOnly=true
g.oninput=()=>{let v=g.value.trim(),a=pool.map(x=>({x,r:v?score(x,v):0})).sort((a,b)=>Number(b.x.id===id)-Number(a.x.id===id)||b.r-a.r)
by('pool').innerHTML=a.map(({x,r},i)=>`<label class="item"><input type="checkbox" value="${x.id}" ${x.id===id||i<5&&r?'checked':''}>${badge(x.src)}<span class="grow wraptext">${e(x.title)}</span>${r?'<small class="green">相关</small>':''}</label>`).join('');picked()}
g.oninput();by('pool').onchange=picked;if(!pid)g.focus()}
function picked(){by('picked').innerText='已选 '+$$('#pool input:checked').length+' 条'}
function actionFor(x){let s=x.title;return /访谈|调研/.test(s)?'列出 3 个能问出真实经历的问题':/面试|实习|简历|求职/.test(s)?'写下一个与自己经历相关的回答，口述一遍':/指标|数据|SQL/.test(s)?'选一个核心指标，写清分子、分母和统计周期':/原型|设计|排版/.test(s)?'参考资料画出一版草图，标注一个关键取舍':/AI|工作流|知识库/.test(s)?'用自己的案例试一次，记录成功与失败的条件':'阅读资料，写下一条能用于目标的行动建议'}
function attach(id){modal('加入学习计划',`<p class="hint">${e(get(id).title)}</p>${db.plans.map(p=>p.tasks.some(t=>t.ref===id)?`<div class="item">${e(p.name)} <small>已加入</small></div>`:btn('append',ic('plus')+e(p.name),'item wraptext',p.id+'/'+id)).join('')}<div class="actions">${btn('newplan',ic('plus')+'新建计划','btn',id)}</div>`)}
function manage(){let mine=db.items.filter(x=>!x.demo),n=mine.filter(x=>x.read).length;modal('本地空间与数据管理',`<div class="stats"><div><b>${mine.length}</b>个人收藏</div><div><b>${n}</b>其中已读</div><div><b>${db.plans.reduce((s,p)=>s+p.tasks.filter(t=>t.ok).length,0)}</b>完成任务</div></div>
${readerInfo()}<div class="flex">${btn('skyToggle',motionText(),'soft')}</div><p class="hint">收藏与笔记保存在当前浏览器，不会自动同步到手机。拾知 1.8 使用本机语义模型。换设备、移动网页或清理缓存前，请导出备份。在此恢复旧版备份可保留原笔记、计划和星标。</p>
<div class="actions" style="justify-content:start">${btn('backup',ic('download')+'导出备份','btn')}${btn('restore','恢复备份','soft')}${btn('events','导出操作记录','soft')}</div>
<input type="file" id="restoreFile" accept=".json" hidden>
<div class="notice">操作记录在本地保留最近 2000 个事件，包括时间、动作与数量，不含收藏标题和笔记。备份包含收藏链接和笔记，请妥善保管。</div>
${db.sortSummary?'<h3>上次一键整理</h3><p class="hint">待处理 '+db.sortSummary.total+' 条，给出建议 '+db.sortSummary.proposed+' 条。保留推荐 '+db.sortSummary.adopted+' 条，手动指定 '+db.sortSummary.manual+' 条，跳过 '+db.sortSummary.skipped+' 条。保留推荐只代表操作结果，不能直接衡量分类准确率。</p>':''}
 <div class="flex multi">${btn('bench','前后对比','soft')}${btn('organize','旧版关键词整理','soft')}</div><h3>面试演示</h3><p class="hint">内置 ${count(x=>x.demo)} 条跨平台示例笔记，没有绑定原文。个人收藏支持本地语义检索，学习任务按关键词生成，可手动编辑。</p>
<div class="flex multi">${btn('mine','个人收藏','soft')}${btn('reset','重置示例','soft')}${count(x=>x.demo)?btn('remove','移除示例','soft'):''}</div>`);by('restoreFile').onchange=restore}
function download(data,name){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function valid(u){try{let uri=new URL(u);return ['http:','https:'].includes(uri.protocol)&&!uri.username&&!uri.password}catch{return false}}
let restored
async function restore(ev){try{let v=JSON.parse((await ev.target.files[0].text()).trim()),str=t=>typeof t==='string',ident=i=>str(i)&&/^[\w-]+$/.test(i)
if(v.format!=='Recall1'||!v.items.every(x=>ident(x.id)&&str(x.title)&&sources.includes(x.src)&&(!x.demo||Object.hasOwn(art,x.pic)&&x.pic!=='banner')&&str(x.url)&&(!x.url||valid(x.url))&&x.tags.every(str)&&Number.isFinite(x.time))||!v.plans.every(p=>ident(p.id)&&str(p.name)&&p.tasks.every(t=>ident(t.ref)&&str(t.action))))throw Error()
if(new Set(v.items.map(x=>x.id)).size!==v.items.length)throw Error()
 let days={}
 for(let [k,d] of Object.entries(v.days||{})){if(!/^\w{3} \w{3} \d\d \d{4}$/.test(k)||!Array.isArray(d?.ids)||!Array.isArray(d?.done))continue
 let ids=d.ids.filter(id=>v.items.some(x=>x.id===id)).slice(0,3);days[k]={ids,done:d.done.filter(id=>ids.includes(id))}}
 restored={tagNames:Array.isArray(v.tagNames)?v.tagNames:[],items:v.items,plans:v.plans,days,events:[],view:'grid'};confirmBox('恢复备份',`此操作会替换本机收藏和计划，并清空操作记录。含回顾记录的备份会恢复回顾进度。备份含 ${v.items.length} 条收藏。`,'doRestore')}catch{toast('请选择拾知导出的完整备份文件')}}
function confirmBox(title,tip,a,id=''){modal(title,`<p class="wraptext">${e(tip)}</p><div class="actions">${btn('close','取消','soft')}${btn(a,'确认','btn',id)}</div>`)}

