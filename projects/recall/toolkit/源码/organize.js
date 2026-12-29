
const themes=[
 ['求职面试',/秋招|春招|求职|面试|面经|简历|实习|招聘|找工作|校招|考公|公考|主考官/i,'graduation-cap'],
 ['用户研究',/用户(?:调研|访谈|体验|研究|需求|反馈|画像)|可用性测试|问卷设计/i,'user-round'],
 ['产品经理',/产品经理|需求分析|产品原型|竞品分析|\bprd\b|产品设计/i,'target'],
 ['数据分析',/数据分析|数据可视化|数据指标|转化漏斗|\bsql\b|excel|统计学/i,'chart-no-axes-column'],
 ['AI 工具',/\bai\b|chatgpt|gpt[- ]?\d|claude|opus\s*\d|人工智能|智能体|\bagents?\b|大模型|提示词|千问|deepseek|codex|即梦|可灵|sora|comfyui|gemini|机器学习/i,'sparkles'],
 ['设计创作',/figma|排版|动效|建模|画师|绘画|插画|设计|美工|素描|调色|动画制作|blender|剪映|剪辑教程|动捕|渲染/i,'pencil'],
 ['旅行摄影',/旅游|旅行|摄影|相册|拍照|旅拍|机位|自驾|穷游|旅行攻略/,'globe'],
 ['数码科技',/iphone|ipad|苹果手机|安卓|手机测评|数码|显卡|笔记本电脑|游戏本|编程|代码|python|github|开源|电脑|机械键盘|小家电/i,'monitor'],
 ['美妆穿搭',/妆教|化妆|妆容|美妆|穿搭|护肤|发型|烫发|短发|模特|颜值|造型教程|时尚|变美|穿衣/,'shapes'],
 ['音乐舞蹈',/声乐|唱歌|美声|喉音|狂想曲|舞蹈|翻唱|音乐|钢琴|吉他|跳舞|编舞|卡点|演唱|歌手|演奏|舞台|舞步|\bmv\b|迈克尔杰克逊/i,'music'],
 ['游戏',/游戏|关卡|实况|手游|电竞|原神|明日方舟|王者荣耀|黑神话|英雄联盟|绝区零|兰斯\d|支线任务|打瓦|艾尔登法环|steam|网页即玩|鸣潮/i,'gamepad-2'],
 ['动漫同人',/动画|动漫|漫画|番剧|新番|二次元|同人|cos(?:play)?(?![a-z])|绘梨|玛奇玛|蕾塞|进击的巨人|拉普兰德|浪客剑心|漫剪|国漫|日漫/i,'panels-top-left'],
 ['影视剧集',/电影|影视|影评|电视剧|短剧|美剧|韩剧|片单|预告片|纪录片|科幻片|恐怖片|一口气看完|剧情解说|影史|悬疑剧/,'video'],
 ['情感心理',/抑郁|焦虑|心理|情绪|出轨|失恋|恋爱|分手|婚姻|爱情|亲密关系|男友|女友|男朋友|女朋友|相亲|暗恋|表白|谈恋爱|夫妻|幸福感/,'heart'],
 ['美食烹饪',/食谱|家常菜|做菜|美食|烹饪|烤箱|一锅|下饭|探店|烘焙|火锅|蛋糕|厨房/,'coffee'],
 ['萌宠动物',/猫咪|猫猫|小猫|猫抓|猫的|狗狗|小狗|铲屎|萌宠|宠物|猫粮|幼猫/,'paw-print'],
 ['运动健身',/健身|锻炼|跑步|肌肉|减脂|力量训练|篮球|足球|羽毛球|乒乓球|瑜伽|游泳/,'timer'],
 ['法律社会',/法律|律师|自首|诉讼|刑法|维权|网贷|诈骗|判刑|犯罪|普法|劳动仲裁/,'shield-check'],
 ['学习方法',/留学|复习|考研|备考|英语|数学|高考|学习方法|学习效率|读书|背单词|学习计划|知识管理|记忆法/,'book-open']
]
function suggestTag(x){
 let s=x.title.normalize('NFKC').replace(/https?:\/\/\S+|(?:www\.)?bilibili\.com\S*/ig,'')
 for(let [tag,re] of themes){let hit=s.match(re);if(hit)return {tag,word:hit[0]}}
 return {tag:'',word:''}
}
const waiting=x=>!x.demo&&(!x.tags.length||x.tags.length===1&&x.tags[0]==='待整理')
function safePic(u,source){
 if(typeof u!=='string'||!u||u.length>2048)return ''
 try{
 let h=new URL(u,'https://invalid.invalid/')
 if(!['https:','http:'].includes(h.protocol)||h.username||h.password||h.port)return ''
 if(source===sources[1]&&/^i\d+\.hdslb\.com$/.test(h.hostname)&&/^\/bfs\/(?:archive|new_dyn|ugc|video|bangumi|activity|creative|article|cover|story|album|openplatform)\//.test(h.pathname)){
 h.pathname=h.pathname.replace(/@.*$/,'');h.search='';h.hash=''
 }else if(!(source===sources[0]&&/^[\w-]+\.xhscdn\.com$/.test(h.hostname)))return ''
 h.protocol='https:';return h.href
 }catch{return ''}
}
const failedArt=new Set()
function textCover(x){
 let t=x.tags[0]||'待整理',i=themes.findIndex(row=>row[0]===t),c=i===-1?['#eef3f5','#526f79']:[['#e1f4ec','#16745c'],['#f6ecdc','#936023'],['#efeafa','#7358a7'],['#e6effd','#406da9'],['#fce9ea','#a34b5c']][i%5]
 return '<div class="cover" data-fallback style="--wash:'+c[0]+';--ink:'+c[1]+'">'+ic(themes[i]?.[2]||(x.src===sources[1]?'circle-play':'bookmark'))+'<span>'+e(displayTag(t))+'</span></div>'
}
function cover(x){
 if(x.demo)return '<img alt="" class="cover" loading="lazy" src="'+(art[x.pic]||art.book)+'">'
 const u=safePic(x.cover,x.src)
 return u&&!failedArt.has(u)?'<img class="cover" data-photo="'+e(x.id)+'" alt="" referrerpolicy="no-referrer" loading="lazy" src="'+e(u)+'">':textCover(x)
}
document.addEventListener('error',ev=>{
 let el=ev.target
 if(!el.matches?.('[data-photo]'))return
 let x=get(el.dataset.photo)
 if(x){failedArt.add(el.src);el.outerHTML=textCover(x).replace('class="cover"',el.classList.contains('big')?'class="cover big"':'class="cover"')}
},true)
let batch=[],lastBatch=db.lastBatch||[]
function organize(demoMode=false){
 batch=(demoMode?[{title:'秋招面试高频题与复盘'},{title:'AI Agent 和工作流入门'},{title:'片段 023'},{title:'今天的旅行摄影练习'}]:db.items.filter(waiting)).map(x=>({x,...suggestTag(x)})).sort((a,b)=>Number(!!b.tag)-Number(!!a.tag)||a.tag.localeCompare(b.tag,'zh'))
 let n=batch.filter(r=>r.tag).length
 let tags=[...new Set([...themes.map(r=>r[0]),...db.items.filter(x=>!x.demo).flatMap(x=>x.tags)])].filter(t=>t&&t!=='待整理')
 modal('一键整理',`<p class="hint">${demoMode?'模拟预览 · 不改动收藏库。':'处理全库待整理的个人收藏。'}按标题匹配 19 类本地关键词，不调用大模型。可修改或留空，已有分类、星标和笔记会保留。</p>
 <div class="stats"><div><b>${batch.length}</b>待整理</div><div><b>${n}</b>有建议</div><div><b>${batch.length-n}</b>需手动选择</div></div>
 ${batch.length?`<div id="batch" class="preview">${batch.map(({x,tag,word},i)=>`<div class="item"><div class="grow wraptext">${e(x.title)}<div class="tiny">${word?'匹配「'+e(word)+'」':'未命中关键词'}</div></div><select aria-label="第 ${i+1} 条分类" class="category" data-choice="${i}"><option value="">暂不整理</option>${tags.map(t=>`<option value="${e(t)}" ${t===tag?'selected':''}>${e(displayTag(t))}</option>`).join('')}</select></div>`).join('')}</div>`:'<p class="notice">所有个人收藏都已有标签。</p>'}
 <div class="actions">${lastBatch.length?btn('undoSort','撤销上次整理','green'):''}<div class="push"></div>${btn('close','关闭','soft')}${batch.length?btn(demoMode?'endDemo':'saveSort',demoMode?'查看结果':'确认整理','btn'):''}</div>`)
 if(!batch.length)return
 const el=by('batch')
 el.insertAdjacentHTML('beforebegin','<div class="sort-tools flex"><input class="input" placeholder="按标题筛选" aria-label="按标题筛选" id="sortKey"><label class="flex"><input type="checkbox" id="noRule">仅看未命中</label></div>')
 const filterRows=()=>{let text=by('sortKey').value.trim().toLowerCase(),miss=by('noRule').checked
 Array.from(el.children).forEach((r,i)=>{r.hidden=(miss&&!!batch[i].word)||!batch[i].x.title.toLowerCase().includes(text)})
 by('sortInfo').textContent='当前显示 '+Array.from(el.children).filter(x=>!x.hidden).length+' 条 · 筛选不改变确认范围'
 }
 el.insertAdjacentHTML('beforebegin','<p class="tiny" id="sortInfo"></p>')
 by('sortKey').oninput=filterRows;by('noRule').onchange=filterRows;filterRows()
 if(demoMode)return
 function update(){let n=$$('#batch select').filter(s=>s.value).length,b=$('[data-a=saveSort]');b.disabled=!n;b.textContent='确认整理 '+n+' 条'}
 by('batch').onchange=update;update()
}
function applySort(){
 const changes=[]
 for(let s of $$('#batch select')){
 let {x}=batch[+s.dataset.choice]
 if(!s.value||!waiting(x)||!db.items.includes(x))continue
 changes.push({id:x.id,old:x.tags,t:s.value,previous:x.origin||''})
 x.tags=[s.value];x.origin=s.value===batch[+s.dataset.choice].tag?'rule':'manual'
 }
 if(!changes.length)return
 let proposed=batch.filter(r=>r.tag).length,adopted=changes.filter(r=>get(r.id)?.origin==='rule').length;db.sortSummary={total:batch.length,proposed,adopted,manual:changes.length-adopted,skipped:batch.length-changes.length};lastBatch=db.lastBatch=changes;batch=[];log('确认分类',changes.length);closePop();render()
 toast('已整理 '+changes.length+' 条，剩余 '+count(waiting)+' 条待整理。可在一键整理中撤销')
}
function undoSort(){
 let n=0
 for(let {id,old,t,next,previous,ignored} of lastBatch){let x=get(id);if(x&&JSON.stringify(x.tags)===JSON.stringify(next||[t])){x.tags=old;if(ignored)x.ignoreTopics=[...new Set([...(x.ignoreTopics||[]),...ignored])];if(previous)x.origin=previous;else delete x.origin;n++}}
 lastBatch=db.lastBatch=[];delete db.sortSummary;log('撤销整理',n);closePop();render();toast('已撤销 '+n+' 条分类')
}
function coverHelp(){
 modal('补充 B 站封面',`<p>用新版采集器重新收集对应页面，导出带封面的 JSON。只会补充已有视频，未收藏的链接会跳过。</p><p class="hint">旧文件没有图片地址。封面由 B 站提供，打开时需联网。失效的图片会改为显示分类。</p><label class="drop" for="patchFile" tabindex="0">${ic('file-json')}选择新版采集文件</label><p class="hint">也可以使用采集器的「复制所选」，然后在下方粘贴。</p><textarea class="input" id="coverPaste" rows="2" aria-label="粘贴补图数据" placeholder="粘贴采集器复制的内容"></textarea><div class="actions">${btn('previewCovers','预览补图','btn')}</div><input hidden id="patchFile" type="file" accept=".json" multiple><p id="error" class="warn"></p>`)
 by('patchFile').onchange=ev=>readFiles(ev.target.files,true)
}

