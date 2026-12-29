
let pending=[],chosen=[],skipped=0
function importer(tab='file'){
modal('导入收藏',`<div class="tabs">${[['file','批量文件'],['paste','粘贴内容'],['ext','浏览器插件']].map(([k,l])=>btn('import',l,tab===k?'on':'',k)).join('')}</div>`+
(tab==='paste'?`<label class="field" for="links">粘贴采集器复制的内容、多条链接或分享文案</label><textarea class="input" id="links" rows="7" placeholder="资料标题 https://…&#10;另一个标题 https://…"></textarea><div class="actions">${btn('preview','预览收藏','btn')}</div>`:tab==='file'?`<label class="drop" id="drop" for="files" tabindex="0">${ic('cloud-upload')}<strong>选择文件或拖到这里</strong><p class="hint">CSV、JSON、JSONL、TXT 或浏览器书签 HTML，可多选</p></label><input type="file" id="files" accept=".csv,.json,.jsonl,.html,.htm,.txt" hidden multiple>
<p class="hint">支持标题、链接、标签、封面地址、收藏夹与笔记。按链接识别重复项，导入时保留原有笔记。</p><div class="between multi">${btn('example',ic('files','small')+'试用示例文件','soft')}${btn('import','查看插件用法 '+ic('arrow-right','small'),'green','ext')}</div>`:
`<h3>在电脑上批量收集链接</h3><p>1. 在 Chrome 或 Edge 的扩展管理页开启开发者模式，加载随附的「拾知采集器」文件夹。</p><p>2. 打开自己的小红书收藏页或 B 站收藏夹，滚动加载想保留的内容，点击插件收集本页。换页后可追加。</p><p>3. 点击「复制所选」，回到「粘贴内容」预览并确认。也可以导出 JSON 后选择「批量文件」。如果只需要更新已有卡片，请在收藏库选择「补封面」。</p><p class="notice">收集时只读取当前页。1.6 还可为「AI 整理」读取小红书与 B 站的公开详情。请在扩展详情开启「允许访问文件网址」，再刷新原拾知页面。不会同步账号或下载视频。仅导入自己有权使用的资料。</p>${btn('import','选择导出文件','btn','file')}`)+`<p class="warn" id="error" role="alert"></p>`)
if(tab==='file'){by('files').onchange=ev=>readFiles([...ev.target.files]).finally(()=>ev.target.value='');let d=by('drop');d.ondragover=ev=>ev.preventDefault();d.ondrop=ev=>{ev.preventDefault();readFiles(ev.dataTransfer.files)};d.onkeydown=ev=>{if(ev.key==='Enter')by('files').click()}}}
function identify(u){let h=new URL(u).hostname.toLowerCase();return /(^|\.)(xiaohongshu\.com|xhslink\.com|rednote\.com)$/.test(h)?sources[0]:/(^|\.)(bilibili\.com|b23\.tv)$/.test(h)?sources[1]:/(^|\.)zhihu\.com$/.test(h)?sources[2]:h==='mp.weixin.qq.com'?sources[3]:sources[4]}
function canon(s){if(!valid(s))return '';let u=new URL(s),n=identify(s),p=u.pathname.replace(/\/+$/,'');if(n===sources[0]&&/\/[a-z0-9]{24}$/i.test(p))return 'xhs'+p.slice(-24);if(n===sources[1]&&p.includes('/video/'))return 'b'+p+':'+(u.searchParams.get('p')||'1')
for(let k of [...u.searchParams.keys()])if(/^(utm_|spm_|share_id|share_source|from_source)/i.test(k))u.searchParams.delete(k)
return u.host+p+u.search+u.hash}
const splitTags=s=>[...new Set(String(s||'').split(/[,，、;；|#]/).map(s=>s.trim()).filter(Boolean))].slice(0,12)
function normalize(o){if(typeof o==='string')o={url:o};if(!o)return null
let v=(...keys)=>String(keys.map(k=>o[k]).find(v=>v!=null&&v!=='')??'').trim()
let u=v('链接','url','href','link','URL','网址','视频链接','笔记链接','note_url','原文链接','webpage_url','地址','Link','src_url','视频地址','笔记URL')
if(!u&&v('bvid','BV号').match(/^BV\w+/))u='https://www.bilibili.com/video/'+v('bvid','BV号')
if(!u&&v('note_id','noteId').match(/^[a-z0-9]{24}$/i))u='https://www.xiaohongshu.com/explore/'+v('note_id','noteId')
if(!valid(u)||new URL(u).username||new URL(u).password)return null
let title=v('title','Title','标题','名称','视频标题','笔记标题','name','desc','display_title','displayTitle')||new URL(u).hostname+new URL(u).pathname
let folder=v('folder','收藏夹','文件夹','Folder','folderName','专辑'),note=v('note','笔记','备注','摘要','description','summary','Summary','text','正文','笔记正文','简介','content','caption')||(v('title','Title','标题','笔记标题','名称')?v('desc'):''),src=identify(u)
let tags=splitTags(v('标签','tags','Tags','tag')||folder||v('分类','category','Category')).map(originalTag);if(tags.length===1&&tags[0]==='待整理')tags=[]
let cover=safePic(v('cover','封面','pic','封面地址','thumbnail','cover_url','coverUrl','Cover','封面链接'),src)
let origin=tags.length?'original':'pending';if(!tags.length){let t=importHint({title}).tag;tags=[t||'待整理'];if(t)origin='rule'}
return {id:uid(),author:v('author','作者','作者名','博主','nickname','author_name').slice(0,100),origin,url:u,title:title.slice(0,500),folder,note:note.slice(0,5000),src,tags,pic:'book',cover,time:now()}}
function csv(s){let lines=[],row=[],v='',inQ=false,sep=s.split('\n')[0].includes('\t')?'\t':','
for(let i=0;i<=s.length;i++){let c=s[i]??'\n';if(c==='"'){if(inQ&&s[i+1]==='"'){v+='"';i++}else inQ=!inQ}
else if(!inQ&&(c===sep||c==='\n')){row.push(v.trim());v='';if(c==='\n'){if(row.join('').trim())lines.push(row);row=[]}}else v+=c}
let header=lines[0]||[];if(header.some(valid))return lines.map(r=>({url:r.find(valid),title:r.find(t=>!valid(t))}))
return lines.slice(1).map(r=>Object.fromEntries(header.map((h,i)=>[h,r[i]])))}
function parse(s,fmt){s=s.trim()
if(fmt==='jsonl')return s.split(/\r?\n/).filter(x=>x.trim()).map(x=>JSON.parse(x));if(fmt==='json'){let j=JSON.parse(s),a=[j,j.items,j.data,j.bookmarks,j.favorites,j.notes,j.list,j.data?.list,j.data?.medias].find(Array.isArray)||[j];return a.flatMap(x=>Array.isArray(x?.items)?x.items.map(v=>({...v,folder:x.title||x.name})):x)}
if(fmt==='csv')return csv(s)
if(['html','htm'].includes(fmt)){let doc=document.createElement('template');doc.innerHTML=s;return [...doc.content.querySelectorAll('a[href]')].map(a=>({title:a.textContent,url:a.getAttribute('href')}))}
return s.split(/\r?\n/).filter(x=>x.trim()).flatMap(l=>{let links=l.match(/https?:\/\/[^\s<>"'，。；！、）】]+/ig)||[];return links.length?links.map(url=>({url,title:links.length===1?l.replace(url,'').trim():''})):[null]})}
async function readFiles(files,only=false){let a=[],err=by('error');err.innerText='正在读取…';try{for(let f of files){let text=await f.text();if(!only&&text.trim().startsWith('{')&&text.includes('Recall1')&&!f.name.toLowerCase().endsWith('.jsonl')&&JSON.parse(text.trim()).format==='Recall1'){err.innerText='这是拾知备份，请从「数据管理 → 恢复备份」打开，可保留星标、笔记和学习计划。';return}a.push(...parse(text,f.name.split('.').pop().toLowerCase()))}preview(a,only)}catch{err.innerText='文件格式无法识别，请检查 JSON 或 CSV。'}}
const examples=[{title:'产品经理面试：怎么介绍项目',url:'https://example.org/interviews',tags:'求职面试'},{title:'手冲咖啡的水温和研磨度',url:'https://example.org/coffee',tags:''},{title:'海边旅行的拍照构图技巧',url:'https://example.org/photo',tags:''}]
document.addEventListener('click',ev=>{
let b=ev.target.closest('[data-a]');if(!b)return
let {a,id=''}=b.dataset,x=get(id),[k,j]=id.split('/'),p=plan(k),t=p?.tasks[j]
switch(a){
case 'rescue':return openRescue(id)
case 'rApply':return rescueApply()
case 'rMore':return growRescue()
case 'vision':return visionDialog()
case 'runVision':return runVision()
case 'stopVision':if(visionRun){visionRun.stop=true;b.disabled=true;b.textContent='暂停中'}return
case 'smart':return smartSort()
case 'stopAuto':if(cascade){cascade.stop=true;b.disabled=true;paintFlow()}return
case 'reviewAI':return cascade?flowDialog():showAI()
case 'undoMove':return undoMove()
case 'chooseFolder':return chooseFolder(x)
case 'moveTo':{const [key,label]=JSON.parse(id);return rememberManual(get(key),label)}
case 'acceptAI':return acceptAI()
case 'bench':return showBench()
case 'topic':return searchTopic(id)
case 'scope':scope=id;limit=36;return render()
case 'exclude':return dismissResult(x)
case 'reinstate':x.ignoreTopics=(x.ignoreTopics||[]).filter(n=>n!==topicFor(q));closePop();render();return
case 'audit':return compareHard()
case 'deep':return deepPanel()
case 'deepStart':return startDeep()
case 'deepAll':return startDeep(true)
case 'stop15':if(job15){job15.stop=true;b.disabled=true;updateProgress()}return
case 'purge15':return confirmBox('清除本机特征缓存','移除封面识字、相似图特征与公开原帖文字缓存，保留原收藏和标签。','purgeYes')
case 'purgeYes':return wipe15()
case 'directory':return topicBrowser()
case 'retryModel':return retryModel()
case 'evidence':return evidence(id)
case 'go':return go(...JSON.parse(id))
case 'close':return closePop()
case 'clear':case 'home':return go()
case 'load':limit+=36;return render()
case 'view':db.view=id;return render()
case 'more':modal('我的空间',topicRail()+sourceNav()+`<div class="actions">${btn('tags','标签管理','soft')}${btn('manage','数据管理','btn')}</div>`);return
case 'tags':return tagPage()
case 'utilities':return utilities()
case 'colors':return paletteMenu()
case 'palette18':return choosePalette(id)
case 'editName':return nameEditor(id)
case 'originalName':return saveName(id,true)
case 'saveName':return saveName(id)
case 'shelfPrev':return turnShelf(-1)
case 'shelfNext':return turnShelf(1)
case 'skyToggle':return toggleSky()
case 'foldShelf':return foldShelf()
case 'redraft':resetDraft();return showAI(true)
case 'star':case 'dstar':x.star=!x.star;render();if(a==='dstar'){b.classList.toggle('marked',x.star);b.title=x.star?'取消星标':'添加星标';b.setAttribute('aria-label',b.title)};return
case 'options':modal('收藏操作',`<p>${e(x.title)}</p><div class="actions">${btn('edit','编辑','soft',id)}${btn('read',x.read?'标为未读':'标为已读','soft',id)}${btn('attach','加入计划','btn',id)}</div>`);return
case 'detail':return detail(id)
case 'review':return detail(id,true)
case 'finish':{let d=daily();if(!d.done.includes(id))d.done.push(id);x.last=now();x.read=true;log('完成回顾');closePop();render();let next=d.ids.find(i=>!d.done.includes(i));if(next)detail(next,true);else toast('今日回顾已完成');return}
case 'read':x.read=!x.read;log(x.read?'标为已读':'标为未读');closePop();render();return
case 'edit':return edit(id)
case 'apply':{let u=by('url').value.trim(),n=by('name').value.trim();if(!n||u&&!valid(u))return toast('请填写标题和有效的网页链接');if(u&&db.items.some(r=>r!==x&&canon(r.url)===canon(u)))return toast('这个链接已收藏');x.title=n;x.author=by('byAuthor').value.trim().slice(0,100);let changedTags=[...new Set(splitTags(by('tags').value).map(originalTag))];if(changedTags.join(',')!==x.tags.join(',')){x.origin='manual';lastBatch=db.lastBatch=lastBatch.filter(r=>r.id!==x.id)}if(by('unhide')?.checked)x.ignoreTopics=[];else if(Array.isArray(x.ignoreTopics))x.ignoreTopics=x.ignoreTopics.filter(t=>!changedTags.includes(t));x.tags=changedTags;if(!x.tags.length)x.tags=['待整理'];if(canon(x.url)!==canon(u)){delete x.cover;lastFlow=null;}x.url=u;cachePosts();if(u)x.src=identify(u);closePop();render();return}
case 'delete':return confirmBox('删除收藏','将移除收藏及相关任务，确定删除吗？','del',id)
case 'del':db.items=db.items.filter(o=>o!==x);cachePosts();lastFlow=null;db.plans.forEach(p=>p.tasks=p.tasks.filter(t=>t.ref!==id));closePop();render();return
case 'newplan':return picker(id)
case 'additems':return picker('',id)
case 'suggest':by('goal').value=id;return by('goal').oninput()
case 'make':{let name=by('goal').value.trim(),tasks=$$('#pool input:checked').map(o=>({ref:o.value,action:actionFor(get(o.value)),ok:false}));if(!name||!tasks.length)return toast('请填写学习目标，至少选择一条收藏');if(p)p.tasks.push(...tasks);else db.plans.unshift({id:uid(),name,tasks});log(p?'添加任务':'创建计划',tasks.length);go('plans');return}
case 'attach':return attach(id)
case 'append':p.tasks.push({ref:j,action:actionFor(get(j)),ok:false});log('添加任务');go('plans');return
case 'toggle':t.ok=b.checked;if(t.ok){let x=get(t.ref);if(x){x.read=true;x.last=now()}}log(t.ok?'完成任务':'撤销任务');render();return
case 'taskedit':modal('编辑任务',field('行动内容','step',t.action)+`<div class="actions">${btn('dropTask','移出计划','danger',id)}<div class="push"></div>${btn('up','上移','soft',id)}${btn('saveTask','保存','btn',id)}</div>`);return
case 'dropTask':p.tasks.splice(j,1);break
case 'up':if(+j===0)return toast('已经是第一项');p.tasks.splice(j,1);p.tasks.splice(j-1,0,t);break
case 'saveTask':if(!by('step').value.trim())return toast('请输入任务内容');t.action=by('step').value.trim();break
case 'planopt':modal('计划设置',field('计划名称','rename',p.name)+`<div class="actions">${btn('delPlan','删除计划','danger',id)}<div class="push"></div>${btn('rename','保存','btn',id)}</div>`);return
case 'delPlan':return confirmBox('删除计划','收藏与笔记会保留。','removePlan',id)
case 'removePlan':db.plans=db.plans.filter(o=>o!==p);break
case 'rename':if(!by('rename').value.trim())return toast('请输入名称');p.name=by('rename').value.trim();break
case 'import':return importer(id||'file')
case 'example':return preview([...examples,examples[0]])
case 'previewCovers':
case 'preview':{
 let only=a==='previewCovers',s=by(only?'coverPaste':'links').value.trim()
 try{let data=parse(s,only||/^[\[{]/.test(s)?'json':'txt');return preview(data,only)}
 catch{by('error').textContent='无法识别内容，请复制完整的采集器数据。'}return
}
case 'demoSort':return organize(true)
case 'endDemo':{let num=$$('#batch select').filter(s=>s.value).length;closePop();toast('练习完成 · 选择 '+num+' 条，未写入个人收藏');return}
case 'commit':return importCommit()
case 'organize':return organize()
case 'saveSort':return applySort()
case 'undoSort':return undoSort()
case 'covers':return coverHelp()
case 'manage':return manage()
case 'mine':return go('mine','个人收藏')
case 'backup':return download({format:'Recall1',items:db.items,plans:db.plans,days:db.days,tagNames:db.tagNames||[]},'拾知备份.json')
case 'events':return download(db.events,'本地操作记录.json')
case 'restore':return by('restoreFile').click()
case 'doRestore':if(job15||cascade)return toast('请先停止 AI 整理');clearPost16();resetDraft();firstPass=null;ocrRanks.clear();try{localStorage.removeItem(initialKey)}catch{};lastBatch=[];failedArt.clear();db=restored;return go()
case 'remove':case 'reset':return confirmBox('管理示例资料','会清除示例笔记及其关联任务，并重新挑选今日回顾。个人收藏不会删除。','samples',a)
case 'samples':db.items=db.items.filter(x=>!x.demo);db.plans.forEach(p=>p.tasks=p.tasks.filter(t=>get(t.ref)));if(id==='reset')db.items.push(...sample());db.days={};return go()
default:return
}
closePop();render()
})
document.addEventListener('keydown',ev=>{if(pop.open)return;if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();by('search').focus();by('search').select()}if(ev.key==='Escape'&&q&&!ev.isComposing)go()})
// Keep a recoverable snapshot in the same browser before the first 1.3 change.
try{if(db.items.some(x=>!x.demo)&&!localStorage.getItem(key+'_before13'))localStorage.setItem(key+'_before13',JSON.stringify(db))}catch{}
installSky();setup();render()




