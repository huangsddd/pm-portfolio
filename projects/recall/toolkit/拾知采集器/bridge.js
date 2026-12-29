if(window===top&&decodeURI(location.pathname).endsWith('/拾知 Recall.html')&&document.querySelector('meta[name="recall-version"][content="1.6"]')){
 document.documentElement.dataset.recallReader='1.6'
 const reflect=readFor=>{document.documentElement.dataset.recallTabs=readFor===location.href?'on':'off'}
 chrome.storage.local.get('readFor').then(({readFor})=>reflect(readFor))
 chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.readFor)reflect(changes.readFor.newValue)})
 document.addEventListener('recall-public-post',async ev=>{
  let req
  try{req=JSON.parse(ev.detail)}catch{return}
  if(typeof req?.id!=='string'||typeof req.url!=='string'||req.url.length>180)return
  let result
  try{result=await chrome.runtime.sendMessage({kind:'recallPost',url:req.url,raw:document.documentElement.dataset.recallTabs==='on'?req.raw:''})}catch{}
  document.dispatchEvent(new CustomEvent('recall-public-result',{detail:JSON.stringify({id:req.id,result:result||{reason:'请刷新采集器与拾知'}})}))
 })
}