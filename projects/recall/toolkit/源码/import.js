
const unavailableVideo=x=>x.src==='哔哩哔哩'&&/^(已失效视频|视频已失效|已删除视频|视频已删除)$/.test(x.title.trim())
let patchRows=[]
function preview(a,only=false){
 let saved=new Map(db.items.filter(x=>!x.demo).map(x=>[canon(x.url),x])),seen=new Map(),dup=0,ignored=0
 pending=[];skipped=0;patchRows=[]
 for(let o of a){
 let x=normalize(o);if(!x){skipped++;continue}
 let k=canon(x.url),old=saved.get(k)
 if(seen.has(k)){let row=seen.get(k);if(!row.cover&&x.cover)row.cover=x.cover;if(unavailableVideo(row)&&!unavailableVideo(x))Object.assign(row,{title:x.title,tags:x.tags,origin:x.origin});dup++;continue}
 if(old){
 if(x.cover&&(!safePic(old.cover,old.src)||failedArt.has(old.cover)||old.cover!==x.cover)&&(!only||old.src===sources[1])){
 patchRows.push({id:old.id,title:old.title,cover:x.cover});seen.set(k,x)
 }else dup++
 continue
 }
 if(only){ignored++;continue}
 seen.set(k,x);pending.push(x)
 }
 if(!pending.length&&!patchRows.length){by('error').innerText=only?'没有匹配到可补充的封面。请确认使用了新版插件，且导出的是同一批视频。':`没有可新增的链接。重复 ${dup} 条，无效 ${skipped} 条。请检查链接或文件格式。`;return}
 const unavailable=unavailableVideo
 chosen=pending.map(x=>!unavailable(x))
 let invalidTitles=pending.filter(unavailable).length
 modal(only?'确认补封面':'确认导入',`<p class="notice">${only?'未收藏的链接已跳过 '+ignored+' 条':`可新增 ${pending.length} 条　重复 ${dup} 条　格式无效 ${skipped} 条`}${invalidTitles?'<br>其中 '+invalidTitles+' 条被 B 站标为失效，已默认取消勾选。':''}</p>
 ${patchRows.length?`<label class="flex"><input type="checkbox" checked id="updateArt">更新 ${patchRows.length} 条已有收藏的封面</label><details><summary class="hint">查看匹配结果，仅更新图片地址</summary><div class="preview">${patchRows.map(r=>`<div class="item wraptext">${e(r.title)}</div>`).join('')}</div></details>`:''}
 ${pending.length?`<label class="flex hint"><input type="checkbox" id="autoTags" checked>自动整理无标签收藏 · 明确主题优先</label><div class="flex multi">${[...new Set(pending.map(x=>x.src))].map(s=>`<label class="flex"><input type="checkbox" data-src="${s}" checked>${s} ${pending.filter(x=>x.src===s).length}</label>`).join('')}</div><div class="preview" id="rows" style="margin:15px 0">${pending.map((x,i)=>`<label class="item"><input type="checkbox" data-row="${i}" ${chosen[i]?'checked':''}>${badge(x.src)}<div class="grow wraptext">${e(x.title)}${unavailable(x)?' <span class="warn">· 建议跳过</span>':''}<div class="tiny"><span data-tagline="${i}">${tagHint(x)}</span>${x.cover?'　有封面':''}</div></div></label>`).join('')}</div><p class="hint" id="tagReport"></p>`:''}
 <p class="hint">${pending.length?'优先保留原标签和收藏夹，其余按标题关键词在本机分类。':''}${patchRows.length||pending.some(x=>x.cover)?'显示封面时会联网请求平台图片。':''}</p><div class="actions">${btn(only?'covers':'import','返回','soft')}${btn('commit','确认','btn')}</div>`)
 function tagHint(x){let t=e(x.tags.map(displayTag).join(' · '));return x.origin==='rule'?t+' · 命中「'+e(importHint(x).word)+'」':x.origin==='original'?t+' · 已有标签或分组':t}
 function refreshPicked(){
 $$('[data-src]').forEach(c=>{let indexes=chosen.filter((v,i)=>pending[i].src===c.dataset.src);c.checked=indexes.every(Boolean);c.indeterminate=!c.checked&&indexes.some(Boolean)})
 let arr=pending.filter((_,i)=>chosen[i]),n=arr.length,m=by('updateArt')?.checked?patchRows.length:0,b=$('[data-a="commit"]')
 if(by('tagReport'))by('tagReport').textContent=`已选 ${n} 条，有分类 ${arr.filter(x=>!waiting(x)).length} 条，待整理 ${arr.filter(waiting).length} 条，带封面 ${arr.filter(x=>x.cover).length} 条`
 b.innerText=n?'导入 '+n+' 条'+(m?'并补封面':''):m?'补充 '+m+' 张封面':'确认';b.disabled=!(n+m)
 }
 refreshPicked()
 pop.querySelector('.inside').onchange=ev=>{let {src,row}=ev.target.dataset;if(ev.target.id==='autoTags'){
 pending.forEach((x,i)=>{if(x.origin!=='original'){let tag=ev.target.checked?importHint(x).tag:'';x.tags=[tag||'待整理'];x.origin=tag?'rule':'pending';by('rows').children[i].querySelector('[data-tagline]').innerHTML=tagHint(x)}})
 }else if(src)pending.forEach((x,i)=>{if(x.src===src){chosen[i]=ev.target.checked;by('rows').children[i].querySelector('input').checked=chosen[i]}});else if(row!=null)chosen[+row]=ev.target.checked
 refreshPicked()}
}
function importCommit(){
 let arr=pending.filter((_,i)=>chosen[i]),patch=by('updateArt')?.checked?patchRows:[],prev=db.items,map=new Map(patch.map(r=>[r.id,r.cover]))
 db.items=arr.concat(prev.map(x=>map.has(x.id)?{...x,cover:map.get(x.id)}:x))
 try{localStorage.setItem(key,JSON.stringify(db))}catch{db.items=prev;return toast('空间不足或无法保存，请减少导入量或检查浏览器权限')}
 if(arr.length||patch.length)lastFlow=null
 if(arr.length){let d=daily();d.ids=d.ids.filter(i=>d.done.includes(i)||!get(i).demo);log('批量导入',arr.length)}
 if(patch.length){patch.forEach(r=>failedArt.delete(r.cover));log('更新封面地址',patch.length)}
 pending=[];patchRows=[];if(arr.length)go();else{closePop();render()}toast([arr.length?'已新增 '+arr.length+' 条，待整理 '+arr.filter(waiting).length+' 条':'',patch.length?'已补充 '+patch.length+' 个封面地址':''].filter(Boolean).join('。'))
}

