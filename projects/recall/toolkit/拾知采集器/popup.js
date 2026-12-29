
function scanPage(){
 const red=h=>/(^|\.)(xiaohongshu\.com|rednote\.com)$/.test(h),bili=h=>/(^|\.)bilibili\.com$/.test(h)
 const host=location.hostname, items=new Map()
 if(!red(host)&&!bili(host))return null
 function photo(root){
  if(!root)return ''
  const nodes=[...root.querySelectorAll('img,source,[style*="background-image"]')]
  for(const node of nodes){
   if(node.closest('[class*="avatar"],[class*="face"],[class*="author"],[class*="badge"]'))continue
   let bg=node.style.backgroundImage?.match(/url\(["']?([^"')]+)["']?\)/)?.[1]
   for(let val of [node.dataset.src,node.dataset.original,node.dataset.lazySrc,node.dataset.url,node.dataset.srcset,node.currentSrc,node.getAttribute('src'),node.getAttribute('srcset'),bg]){
    if(!val)continue
    try{
     let h=new URL(val.trim().split(/[\s,]/)[0],location.href)
     if(!/^https?:$/.test(h.protocol)||h.username||h.password||h.port)continue
     if(bili(host)&&/^i\d+\.hdslb\.com$/.test(h.hostname)&&/^\/bfs\/(?:archive|new_dyn|ugc|video|bangumi|activity|creative|article|cover|story|album|openplatform)\//.test(h.pathname)){
      h.pathname=h.pathname.replace(/@.*$/,'');h.search='';h.hash=''
     }else if(!(red(host)&&/^[\w-]+\.xhscdn\.com$/.test(h.hostname)))continue
     h.protocol='https:';return h.href
    }catch{}
   }
  }
  return ''
 }
 for(let a of document.querySelectorAll('a[href]')){
  let u;try{u=new URL(a.href)}catch{continue}
  if(!/^https?:$/.test(u.protocol))continue
  let match=red(host)&&red(u.hostname)?u.pathname.match(/\/(?:explore|discovery\/item|search_result|user\/profile\/[^/]+)\/([a-z0-9]{24})(?:\/|$)/i):bili(host)&&bili(u.hostname)?u.pathname.match(/\/video\/(BV[\w]+|av\d+)/i):null
  if(!match)continue
  let id=match[1],card=a.closest('section,article,li,.small-item,.bili-video-card,.bili-cover-card,.video-item,.fav-item,.note-item,.bili-video-card__wrap,.fav-video-list__item,.bili-video-card__wrap'),old=items.get(id)
  if(!card)card=a.parentElement
  if(card&&[...card.querySelectorAll('a[href*="/video/"],a[href*="/explore/"],a[href*="/discovery/item/"]')].some(el=>!el.pathname.includes(id)))card=null
  let heading=card?.querySelector('.title,.bili-video-card__info--tit,[class*="title"]')
  let label=(a.title||heading?.title||heading?.innerText||a.querySelector('img[alt]')?.alt||a.innerText||'').trim().replace(/\s+/g,' ').replace(/\d+\s*(分钟|小时|天)前$/,'').trim().slice(0,240)
  let title=old&&old.title!==id&&!a.title?old.title:label||old?.title||id,cover=old?.cover||photo(a)||photo(card)
  const author=(card?.querySelector('.author .name,.author-wrapper .name,.author-name,.bili-video-card__info--author,.up-name,.name')?.innerText||old?.author||'').trim().slice(0,100)
  items.set(id,{id,title,author,url:red(host)?(old?.url||u.href):'https://www.bilibili.com/video/'+id,...(cover?{cover}:{})})
 }
 return [...items.values()]
}


const el=id=>document.getElementById(id)
let rows=[]
const dead=x=>/^(已失效视频|视频已失效|已删除视频|视频已删除)$/.test(x.title.trim())
el('all').onclick=()=>{rows.forEach(x=>x.selected=!dead(x));show('已选择有效项，仍可逐条调整。')}
el('none').onclick=()=>{rows.forEach(x=>x.selected=false);show('已取消全选。')}
el('copy').onclick=async()=>{try{
 const selected=rows.filter(x=>x.selected).map(({url,title,cover,author})=>({title,url,cover,author}))
 await navigator.clipboard.writeText(JSON.stringify(selected))
 el('msg').textContent='已复制 '+selected.length+' 条。在拾知中粘贴，勿转发私有链接。'
 }catch{el('msg').textContent='浏览器未允许复制，请改用导出 JSON。'}}
function sync(){let n=rows.filter(x=>x.selected).length;el('export').textContent='导出 '+n+' 条 JSON';el('copy').disabled=el('export').disabled=!n;el('empty').disabled=!rows.length;chrome.storage.session.set({rows})}
function show(s){el('msg').textContent=s;el('rows').replaceChildren();rows.forEach(x=>{let l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=x.selected;i.onchange=()=>{x.selected=i.checked;sync()};l.append(i,document.createTextNode(x.title+(x.cover?'　· 有封面':'')));el('rows').append(l)});sync()}
el('scan').onclick=async()=>{try{
 let [tab]=await chrome.tabs.query({active:true,currentWindow:true})
 let [{result}]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:scanPage})
 if(!result)return show('请先打开小红书或哔哩哔哩网页版的收藏页。')
 let before=rows.length,ids=new Map(rows.map(x=>[x.id,x]));for(let r of result){let old=ids.get(r.id);if(!old)rows.push({...r,selected:!dead(r)});else {if(r.cover)old.cover=r.cover;if(r.author)old.author=r.author;if((!old.title||old.title===old.id)&&r.title)old.title=r.title}}
 show(`本页识别 ${result.length} 条，新增 ${rows.length-before} 条，${result.filter(r=>r.cover).length} 条带封面。`+(!result.length?'请尝试滚动页面后再收集。':''))
}catch{show('无法读取当前页面，请在收藏页重新打开插件。')}}
el('empty').onclick=()=>{rows=[];show('已清空临时列表，不影响原站收藏。')}
el('export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(rows.filter(r=>r.selected).map(({title,url,cover,author})=>({title,url,cover,author})),null,2)],{type:'application/json'}));a.download='拾知收藏.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
chrome.storage.session.get('rows').then(data=>{rows=data.rows||[];show('已暂存 '+rows.length+' 条链接')})


