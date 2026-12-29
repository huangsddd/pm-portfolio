// Only public, canonical detail pages. No share parameters or ambient credentials.
function postURL(raw){
 try{
  const u=new URL(raw)
  if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.port)return ''
  const h=u.hostname
  if(/^(?:(?:www|m)\.)?(?:xiaohongshu|rednote)\.com$/.test(h)){
   let id=u.pathname.match(/^\/(?:explore|discovery\/item|search_result|user\/profile\/[a-z0-9]{24})\/([a-z0-9]{24})\/?$/i)?.[1]
   if(id)return 'https://www.xiaohongshu.com/explore/'+id
  }
  if(/^(?:(?:www|m)\.)?bilibili\.com$/.test(h)){
   let id=u.pathname.match(/^\/video\/(BV[A-Za-z0-9]{10}|av\d{1,16})\/?$/)?.[1]
   if(id)return 'https://www.bilibili.com/video/'+id+'/'
  }
 }catch{}
 return ''
}
function publicExcerpt(raw,url){
 const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&(?:quot|amp|lt|gt|nbsp|#39|#x27|#10|#13);/gi,t=>({'&quot;':'"','&amp;':'&','&lt;':'<','&gt;':'>'}[t]||' ')).replace(/https?:\/\/\S+/gi,' ').replace(/\s+/g,' ').trim()
 const html=raw.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'')
 const title=clean(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'')
 if(/安全验证|访问受限|访问异常|登录后|请登录|扫码登录|验证码|页面不存在|内容不存在|已删除|无法查看|页面找不到|出错啦|笔记暂|暂时无法|登录注册|访问频繁|风控|小红书登录|captcha/i.test(title))return ''
 const parts=[]
 for(const m of html.matchAll(/<meta\s[^>]{1,6000}>/gi)){
  let fields={}
  for(const a of m[0].matchAll(/\b(property|name|content)\s*=\s*(["'])([\s\S]*?)\2/ig))fields[a[1].toLowerCase()]=a[3]
  const key=(fields.property||fields.name||'').toLowerCase()
  if(key==='og:url'&&postURL(fields.content)&&postURL(fields.content)!==url)return ''
  if(/^(?:og:description|description|og:title|twitter:description|article:tag)$/.test(key)&&fields.content)parts.push(clean(fields.content))
 }
 for(const m of html.matchAll(/<(div|span|p)\b[^>]*\bid=["'](?:detail-desc|detail-title|v_desc)["'][^>]*>([\s\S]{1,6000}?)<\/\1>/gi))parts.unshift(clean(m[2]))
 parts.push(title)
 return [...new Set(parts.map(s=>s.replace(/(?:\s*[-_|]\s*)?(?:小红书|哔哩哔哩|bilibili)(?:[_\- ].*)?$/i,'').replace(/(?:视频播放量|相关视频|更多精彩视频).*/,'').trim()).filter(s=>s.length>=2&&!/你的生活指南|标记我的生活|生活兴趣社区|年轻人.*生活方式|知名.*弹幕|弹幕视频网站|登录|请打开.*客户端|访问异常|安全验证|验证码|无法查看|笔记不存在|访问受限|已失效|已删除|页面不存在|下载小红书|出错啦|视频不见了/.test(s)))].join(' ').slice(0,600)
}
async function readPublicPost(raw){
 const url=postURL(raw)
 if(!url)return {reason:'链接暂不支持'}
 try{
  const res=await fetch(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7000)})
  if(!res.ok||!/^text\/html/i.test(res.headers.get('content-type')||''))return {reason:'原站未返回公开页面',limited:[403,429].includes(res.status)}
  const reader=res.body.getReader(),decoder=new TextDecoder()
  let html=''
  try{
   while(html.length<800000){
    const {done,value}=await reader.read()
    if(done)break
    html+=decoder.decode(value,{stream:true})
   }
  }finally{reader.cancel().catch(()=>{})}
  const text=publicExcerpt(html,url)
  return text?{text}:{reason:'未找到公开正文或简介'}
 }catch{return {reason:'网络、跳转或访问限制'}}
}