const {pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert/strict')
const root=require('path').resolve(__dirname,'..')
require('./browser.cjs')(async({ev,call,on,shot,sleep})=>{
 const errors=[];on(x=>{if(x.method==='Runtime.exceptionThrown')errors.push(x.params.exceptionDetails.exception?.description)})
 const wait=async test=>{for(let i=0;i<400;i++){if(await ev(test))return;await sleep(200)}throw Error('timeout '+test)}
 await call('Emulation.setDeviceMetricsOverride',{width:1360,height:860,deviceScaleFactor:1,mobile:false})
 await call('Network.setBlockedURLs',{urls:['*xhscdn.com*','*xiaohongshu.com*']})
 await call('Page.navigate',{url:pathToFileURL(root+'/拾知 Recall.html').href});await sleep(500)
 await ev(`(()=>{
  window.fetches=[];window.imgs=[]
  const titles=['校招面试经验','如题自存','如题自存','如题自存','如题自存','雪山露营','手动保留']
  db.items=titles.map((title,i)=>normalize({title,url:'https://www.xiaohongshu.com/explore/'+String(i).padStart(24,'0')+'?extra=omitted'}))
  db.items.forEach((x,i)=>{x.origin='pending';x.tags=['待整理'];if(i<3)x.cover='https://mock.xhscdn.com/'+i})
  db.items[5].tags=['运动户外'];db.items[5].origin='original'
  db.items[6].tags=['灵感本'];db.items[6].origin='manual'
  db.items[4].url='https://example.org/skip';db.items[4].star=true;db.items[4].memo='保留'
  window.fetchCover=async x=>{const i=db.items.indexOf(x);imgs.push(i);if(i===2)return null
   const c=document.createElement('canvas');c.width=480;c.height=550;let ctx=c.getContext('2d')
   ctx.fillStyle='#f3f5ee';ctx.fillRect(0,0,480,550);ctx.fillStyle='black';ctx.font='bold 48px Microsoft YaHei';ctx.fillText('哑铃练肩教程',24,160)
   return new Promise(ok=>c.toBlob(ok))}
  const nativeFetch=fetch
  window.fetch=async (url,opts)=>{
   if(typeof url!=='string'||!url.includes('xiaohongshu.com'))return nativeFetch(url,opts)
   fetches.push([url.slice(-1),opts.credentials,url.includes('?')])
   const html=url.endsWith('2')?'<html><meta name="description" content="水彩插画绘画练习"><title>如题自存 - 小红书</title></html>':url.endsWith('3')?'<title>安全验证</title><meta name="description" content="美甲">':'<title>如题自存 - 小红书</title>'
   return new Response(html,{headers:{'Content-Type':'text/html'}})
  }
  render()
  window.raw=JSON.stringify(db.items)
  $('.smartBtn').click()
  return true})()`)
 await wait('!cascade&&by("smart")!==null')
 const evidence=await ev(`[imgs,fetches,flowStats(lastFlow),batchAI.map(r=>[r.a.name,r.a.why,r.use]),raw===JSON.stringify(db.items),$$('#rail .sub .railbtn span:last-child').map(el=>el.textContent)]`)
 console.log('flow',JSON.stringify(evidence))
 assert.deepEqual(evidence[0],[1,2]);assert(evidence[1].some(x=>x[0]==='2'));assert(evidence[1].every(x=>x[0]!=='0'&&x[0]!=='1'&&x[1]==='omit'&&!x[2]))
 assert.equal(evidence[3][1][0],'健身');assert.equal(evidence[3][2][0],'设计创作');assert.equal(evidence[3][3][0],null)
 assert(evidence[4]);assert(!evidence[5].includes('0'))
 const coords=async s=>ev(`(()=>{const el=${s};if(!el)return null;el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`)
 const mouse=async(type,pt)=>call('Input.dispatchMouseEvent',{type,...pt,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1})
 async function drag(sel,to){
  await sleep(240);let pt=await coords(sel)
  assert(pt);await mouse('mousePressed',pt);await mouse('mouseMoved',{x:pt.x-32,y:pt.y+4});await sleep(100)
  let dest=await coords(to);assert(dest,'missing destination '+to)
  await mouse('mouseMoved',dest);await sleep(100)
  console.log('drop',await ev('[drag16?.active,dropName(drag16?.target)]'))
  await mouse('mouseReleased',dest);await sleep(220)
 }
 await ev(`$$('.aiGroup').forEach(d=>d.open=true);true`)
 await drag(`$('.aiRow[data-i="4"] .cover')`,`$('[data-folder16="灵感本"]')`)
 assert(await ev("batchAI[4].label==='灵感本'&&batchAI[4].use&&waiting(db.items[4])"))
 await ev(`closePop();go('tag','待整理');true`)
 await drag(`$$('.card')[4].querySelector('.cover')`,`$('#rail [data-id="运动户外"]')`)
 assert(await ev(`!waiting(db.items[4])&&db.items[4].tags[0]==='运动户外'&&db.items[4].memo==='保留'&&db.items[4].star&&$$('.card').length===4`))
 await call('Page.reload');await sleep(520);await wait('ready()||disabled');await sleep(350)
 assert(await ev(`postText(db.items[2]).includes('水彩插画')&&db.items[4].tags[0]==='运动户外'`))
 assert(await ev(`(()=>{undoMove();topicBrowser();return waiting(db.items[4])&&$$('.libraryNames .value18').length>0&&$$('.libraryNames .value18').every(s=>Number(s.textContent)>0)})()`))
 await ev(`closePop();go('tag','待整理');true`)
 await drag(`$$('.card')[4].querySelector('.title')`,`$('[data-folder16="灵感本"]')`)
 assert(await ev(`db.items[4].tags[0]==='灵感本'`))
 await ev(`undoMove();window.calls=[];window.askReader=async url=>{calls.push(url.slice(-1));return {reason:'未开放'}};window.fetchCover=async()=>null;smartSort().then(()=>true)`)
 assert(await ev("!calls.includes('2')"))
 await ev("closePop();smartSort();$('[data-a=stopAuto]').click();true")
 await wait('!cascade')
 assert(await ev('lastFlow.stop&&by("smart")!==null'))
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:820,deviceScaleFactor:1,mobile:true})
 await sleep(200)
 console.log('mobile',await ev('[pop.clientWidth,pop.scrollWidth]'))
 assert(await ev("pop.clientWidth>=pop.scrollWidth"))
 await ev("closePop();go('tag','待整理');true");await sleep(250)
 await shot('mobile16')
 console.log('mobile page',await ev('[document.body.scrollWidth,innerWidth]'))
 assert.deepEqual(errors,[])
 console.log('PASS')
}).catch(err=>{console.error(err);process.exitCode=1})