importScripts('post.js')
let busy=false,lastRead=0
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
// Executed in an isolated world. Return only visible detail text, never page state, comments or account data.
function visiblePost(path){
 const blocked=/安全验证|请完成验证|验证码|访问频繁|操作频繁|访问异常|风险提示|请先登录|登录后查看|登录后继续|扫码登录|登录后浏览/
 const body=document.body?.innerText?.slice(0,900)||''
 if(blocked.test(document.title)||blocked.test(body))return {limited:true,reason:'请登录或完成站点验证'}
 if(location.pathname.replace(/\/$/,'')!==path||document.readyState==='loading')return {}
 const read=sel=>[...document.querySelectorAll(sel)].filter(n=>n.getClientRects().length).map(n=>n.innerText?.trim().slice(0,600)).filter(Boolean)
 const info=location.hostname==='www.xiaohongshu.com'?read('#detail-desc,.note-content .desc,.note-content .tag'):read('#v_desc .desc-info-text,#v_desc .basic-desc-info,#v_desc .desc-info,#v_desc .desc,#v_desc,.video-tag-container .tag-link')
 const text=[...new Set(info)].join(' ').replace(/https?:\/\/\S+/gi,'').replace(/\s+/g,' ').trim().slice(0,600)
 if(blocked.test(text))return {limited:true,reason:'原站要求登录或验证'}
 return text.length>1&&!/内容不存在|已被删除|暂时无法查看|笔记已失效/.test(text)?{text,visible:true}:{}
}
async function renderPost(raw,url,owner){
 let id,taken=false
 const activated=({tabId})=>{if(id===tabId)taken=true}
 try{
  const u=new URL(raw)
  if(u.origin!==new URL(url).origin||!/^https:$/.test(u.protocol)||u.username||u.password||postURL(raw)!==url||raw.length>3600)return {reason:'需要原站完整链接'}
  chrome.tabs.onActivated.addListener(activated)
  id=(await chrome.tabs.create({url:'about:blank',active:false,windowId:owner.windowId})).id
  await chrome.tabs.update(id,{muted:true})
  if(taken)return {reason:'标签页由你接管'}
  await chrome.tabs.update(id,{url:raw})
  for(let i=0;i<11;i++){
   await sleep(780)
   const tab=await chrome.tabs.get(id)
   if(taken||tab.active){taken=true;return {reason:'标签页由你接管'}}
   const source=await chrome.tabs.get(owner.id)
   if(source.url&&source.url!==owner.url)break
   if(!tab.url||tab.url==='about:blank')continue
   if(postURL(tab.url)!==url)return {limited:true,reason:'原站跳转，已暂停本轮该站读取'}
   try{
    const [{result}]=await chrome.scripting.executeScript({target:{tabId:id},func:visiblePost,args:[new URL(tab.url).pathname.replace(/\/$/,'')]})
    if(result?.limited||result?.text)return result
   }catch{}
  }
  return {reason:'原帖未显示正文'}
 }catch{return {reason:'原帖标签页不可用'}}
 finally{
  if(id&&!taken)try{const tab=await chrome.tabs.get(id);if(!taken&&!tab.active)await chrome.tabs.remove(id)}catch{}
  chrome.tabs.onActivated.removeListener(activated)
 }
}
async function collect(req,url,owner){
 const {readFor}=await chrome.storage.local.get('readFor')
 const allowed=readFor&&owner.url===readFor&&req.raw&&postURL(req.raw)===url
 if(allowed&&new URL(url).hostname==='www.xiaohongshu.com')return renderPost(req.raw,url,owner)
 const result=await readPublicPost(url)
 if(!result.text&&!result.limited&&allowed)return renderPost(req.raw,url,owner)
 return result
}
chrome.runtime.onMessage.addListener((req,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||sender.frameId!==0||!sender.tab||!sender.url?.startsWith('file:///')||!decodeURI(sender.url.split(/[?#]/)[0]).endsWith('/拾知 Recall.html'))return
 const url=postURL(req?.url)
 if(!url||req?.kind!=='recallPost'||url!==req.url)return
 if(busy||Date.now()-lastRead<750){reply({reason:'稍后再试'});return}
 busy=true;lastRead=Date.now()
 collect(req,url,sender.tab).then(reply,()=>reply({reason:'原帖读取失败'})).finally(()=>{busy=false})
 return true
})