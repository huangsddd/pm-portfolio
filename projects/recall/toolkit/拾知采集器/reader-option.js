;(async()=>{
 const tab=(await chrome.tabs.query({active:true,currentWindow:true}))[0]
 const {readFor}=await chrome.storage.local.get('readFor')
 const valid=tab?.url?.startsWith('file:///')&&decodeURI(new URL(tab.url).pathname).endsWith('/拾知 Recall.html')
 const toggle=document.getElementById('readTabs')
 toggle.checked=!!readFor&&readFor===tab.url
 toggle.disabled=!valid
 document.getElementById('helpTabs').textContent=valid?'只对当前拾知文件生效。未启用时仅尝试公开简介。':'请在拾知网页打开此插件设置。'
 toggle.onchange=async()=>{
  if(!valid)return
  await chrome.storage.local.set({readFor:toggle.checked?tab.url:''})
  document.getElementById('helpTabs').textContent=toggle.checked?'已开启，下一次 AI 整理自动生效。':'已关闭。'
 }
})()