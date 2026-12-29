const {pathToFileURL}=require('url'),fs=require('fs')
const root=require('path').resolve(__dirname,'..')
const tests=JSON.parse(fs.readFileSync(root+'/源码/主题验证样例.json','utf8'))
require('./browser.cjs')(async({ev,call,on,shot,sleep})=>{
 const errors=[];on(x=>{if(x.method==='Runtime.exceptionThrown')errors.push(x.params.exceptionDetails.exception?.description)})
 const wait=async()=>{for(let i=0;i<80&&!await ev('ready()||disabled');i++)await sleep(200);await sleep(280)}
 await call('Page.navigate',{url:pathToFileURL(root+'/拾知 Recall.html').href});await sleep(420)
 await ev(`(()=>{window.tt=${JSON.stringify(tests)}
 let titles=tt.flatMap(([a,p,n])=>[p,n]).concat(['建议收藏','仅此一条','信息不足','没有图片','早起很开心','第一次尝试','有点意思','练肩','奶茶与甜品','茶棕洗后颜色','番茄土豆泥做法'])
 db.items=titles.map((title,i)=>normalize({title,url:'https://www.xiaohongshu.com/explore/'+String(i).padStart(24,'0')}))
 window.focusPool=db.items.slice(66)
 for(let [i,x] of focusPool.entries()){
 x.tags=['待整理'];x.origin='pending'
 if(i<4)x.cover='https://mock.xhscdn.com/'+i
 }
 db.items[2].origin='manual';db.items[2].tags=['穿搭'];db.items[2].star=true;db.items[2].memo='保留笔记'
 render();return 1})()`)
 await wait()
 let base=await ev(`(()=>{let fail=[];for(let [i,[n]] of tt.entries()){searchTopic(n);if(!whySearch.has(db.items[2*i]))fail.push('pos'+n);if(whySearch.has(db.items[2*i+1]))fail.push('neg'+n)}
 go();return [fail,fullTopics.length,conversionSummary(),firstPass?.unassigned.length]})()`);console.log("主题回归",base);if(base[0].length||base[1]!==33)throw Error("主题回归未通过")
 console.log('before',await ev(`(()=>{window.prev=JSON.stringify(db.items);let rows=['哑铃练肩教程','校招面试经验','手工钩织教程','']
 window.fetchCover=async x=>{let c=document.createElement('canvas');c.width=480;c.height=550;let ctx=c.getContext('2d')
 ctx.fillStyle='#f3f5ee';ctx.fillRect(0,0,480,550);ctx.fillStyle='black';ctx.font='bold 48px Microsoft YaHei';ctx.fillText(rows[focusPool.indexOf(x)],24,160)
 return new Promise(ok=>c.toBlob(ok))}
 deepPanel();return $('#deeper').innerText})()`))
 await ev("startDeep(true).then(()=>true)");await wait()
 console.log('after',await ev(`[featureStatus(),focusPool.slice(0,4).map(x=>[coverText(x),entries.get(x).a.name,entries.get(x).a.soft]),fail15,prev===JSON.stringify(db.items),conversionSummary()]`))
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:820,deviceScaleFactor:1,mobile:true})
 await sleep(250);await shot('deep15')
 await ev("compareHard();true");await sleep(200);await shot('audit15')
 console.log('panel',await ev(`[pop.clientWidth>=pop.scrollWidth,$$('.auditRow').length]`))
 console.log('bulk',await ev(`(()=>{showAI();let quality=batchAI.filter(r=>r.use&&r.a.soft).length;let un=batchAI.filter(r=>!r.a.name);acceptAI();return [quality,un.length,lastBatch.length,db.items[2].tags,db.items[2].memo]})()`))
 await call('Page.reload');await sleep(550);await wait()
 console.log('reload',await ev(`(()=>{let count=lastBatch.length;undoSort();searchTopic('练肩');return [count,featureStatus(),waiting(db.items[66]),whySearch.get(db.items[66]),db.items[2].star]})()`))
 console.log('purge',await ev('wipe15();featureStatus()'))
 console.log('errors',errors)
}).catch(err=>{console.error(err);process.exitCode=1})
