// Stable tag keys stay in classification, search training examples and undo history.
let aliasOrigin,aliasForward,aliasBack
function syncNames(){
 if(aliasForward&&aliasOrigin===db.tagNames)return
 aliasOrigin=db.tagNames
 aliasForward=new Map();aliasBack=new Map()
 if(!Array.isArray(aliasOrigin))return
 for(const pair of aliasOrigin){
  if(!Array.isArray(pair)||pair.length!==2||!pair.every(v=>typeof v==='string'&&norm(v)))continue
  const [tag,name]=pair
  if([tag,name].includes('待整理')||name.length>40||aliasBack.has(norm(name)))continue
  aliasForward.set(tag,name);aliasBack.set(norm(name),tag)
 }
}
function displayTag(t){syncNames();return aliasForward.get(t)||t}
function originalTag(t){syncNames();return aliasBack.get(norm(t))||t}
function tagOptions(t){return '<option value="'+e(t)+'">'+e(displayTag(t))+'</option>'}
function tagCounts(){
 const counts=new Map()
 for(const x of db.items)for(const t of new Set(x.tags))if(t&&t!=='待整理')counts.set(t,(counts.get(t)||0)+1)
 return [...counts].sort((a,b)=>b[1]-a[1])
}
function nameEditor(t){
 modal('更改标签名称',`<p class="notice">AI 分类依据一直是「${e(t)}」。改名会同步到书架、收藏卡片和整理建议。</p>
 <label class="field" for="displayName">显示名称</label><input id="displayName" class="input" maxlength="20" value="${e(displayTag(t))}" autocomplete="off">
 <p id="nameError" class="warn" role="alert"></p><div class="actions">${displayTag(t)!==t?btn('originalName','恢复原名','green',t):''}<div class="push"></div>${btn('tags','取消','soft')}${btn('saveName','保存名称','btn',t)}</div>`)
 const field=by('displayName');field.focus();field.select()
 field.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();saveName(t)}}
}
function saveName(t,reset=false){
 const s=reset?t:by('displayName').value.trim(),bad=v=>by('nameError').textContent=v
 if(!reset&&(!norm(s)||s.length>20||/[,，、;；|#]/.test(s)))return bad('请输入 1 到 20 个字，不含标签分隔符')
 syncNames()
 const keys=new Set(['待整理','信息不足','原来的合并标签',...byTopic.keys(),...aliasForward.keys(),...tagCounts().map(x=>x[0])])
 if(!reset&&s!==t&&([...keys].some(k=>k!==t&&(norm(k)===norm(s)||norm(displayTag(k))===norm(s)))||resolveTopic(s)&&resolveTopic(s)!==t))return bad('这个名字已对应另一个标签或主题，请换一个。')
 const names=new Map(aliasForward),prev=db.tagNames,old=displayTag(t)
 if(s===t)names.delete(t);else names.set(t,s)
 db.tagNames=[...names]
 try{localStorage.setItem(key,JSON.stringify(db))}catch{db.tagNames=prev;return bad('未保存，浏览器空间不足。')}
 if(q&&q===old){q=s;by('search').value=q}
 render();tagPage();toast(s===t?'已恢复原名':'标签已改为「'+s+'」')
}
const draftKey=key+'_review17'
let draft17=new Map()
try{draft17=new Map(JSON.parse(sessionStorage.getItem(draftKey)||'[]'))}catch{}
function resetDraft(){draft17.clear();try{sessionStorage.removeItem(draftKey)}catch{}}
function saveDraft(){
 const rows=batchAI.map(r=>[r.x.id,{title:r.x.title,label:r.label,use:r.use,original:r.original,auto:r.a.name||''}])
 draft17=new Map(rows)
 const reopen=$('[data-a=reviewAI]');if(reopen)reopen.textContent='继续核对'
 try{sessionStorage.setItem(draftKey,JSON.stringify(rows))}catch{}
}
function draftRow(r){
 const d=draft17.get(r.x.id)
 if(d&&d.title===r.x.title&&JSON.stringify(d.original)===JSON.stringify(r.original)){
  if(d.label!==d.auto||d.auto===r.label){r.label=d.label;r.use=!!d.use&&!!r.label}
  else r.use=false
 }
 return r
}
function readerInfo(){
 const linked=hasReader(),tab=linked&&document.documentElement.dataset.recallTabs==='on'
 return `<section class="readerInfo"><b>采集器 · ${linked?'已连接 '+e(document.documentElement.dataset.recallReader):'未连接'}</b>
 <p class="hint">${linked?(tab?'已开启逐条打开原帖。浏览器可能产生浏览记录。':'正在使用公开页面。若要读取页面正文，可在本页点击采集器图标开启逐条打开原帖。'):'未收到采集器响应，当前使用网页直接尝试。请在 Chrome 扩展管理中重新加载拾知采集器，检查站点权限和「允许访问文件网址」，然后刷新拾知。'}</p></section>`
}