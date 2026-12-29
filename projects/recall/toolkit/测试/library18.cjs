const {pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict')
require('./browser.cjs')(async({call,sleep,ev,shot,on})=>{
 const errors=[];on(m=>{if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description)})
 const resize=async(w,h,mobile=false)=>{await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile,deviceScaleFactor:1});await sleep(250)}
 await resize(1440,957)
 await call('Page.navigate',{url:pathToFileURL(path.resolve(__dirname,'../拾知 Recall.html')).href});await sleep(430)
 console.log('load',errors,await ev('[document.title,$$(".volume").length]'))
 await ev(`(()=>{
 const demos=sample()
 const groups=['穿搭','健身','美食烹饪','旅行摄影','设计创作','阅读书单','学习方法','健身饮食','职场效率','求职面试','人文思考','数码科技','萌宠动物','美妆护肤','个人成长','内容运营']
 const sizes=[55,52,43,37,32,31,28,24,18,15,12,10,7,6,5,4]
 const labels=groups.flatMap((name,i)=>new Array(sizes[i]).fill(name))
 db.items=demos.concat(Array.from({length:380},(_,i)=>{
 const x=normalize({title:i<17?'如题自存':i===98?'健身训练':labels[i-17]||'个人成长',url:'https://example.org/'+i})
 x.src=sources[i%4];x.tags=i<17?['待整理']:[labels[i-17]||'个人成长'];x.origin=i<17?'pending':'manual';return x}))
 const [one,two]=db.items.slice(-2)
 db.dragHistory=[{id:one.id,tags:['待整理'],next:one.tags,origin:'pending'}]
 lastBatch=db.lastBatch=[{id:two.id,old:['待整理'],next:two.tags,previous:'pending'}]
 render();return true
 })()`)
 const wait=async test=>{for(let i=0;i<150&&!await ev(test);i++)await sleep(180);await sleep(350)}
 await wait('ready()||disabled')
 console.log('tools',await ev(`[$('.sortbar').innerText,db.items.length,count(waiting),$$('.sortbar [data-a]').map(x=>x.dataset.a)]`))
 assert.deepEqual(await ev(`$$('.sortbar [data-a]').map(x=>x.dataset.a)`),['smart','go','tags','utilities','undoSort','undoMove'])
 assert(await ev("!document.body.innerText.includes('全部主题')&&!document.body.innerText.includes('所有标签')"))
 const pt=await ev('(()=>{let r=by("starMap").getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+42}})()')
 await call('Input.dispatchMouseEvent',{type:'mouseMoved',...pt});await sleep(520)
 console.log('progress',await ev(`[getComputedStyle($('.trail')).strokeDashoffset,getComputedStyle($$('#starMap g path')[6]).opacity]`))
 assert(await ev("parseFloat(getComputedStyle($('.trail')).strokeDashoffset)>0"))
 await sleep(2240);assert(await ev("getComputedStyle($('.trail')).strokeDashoffset==='0px'"));await shot('dusk18')
 for(const id of ['fjord','rose']){
  await ev(`$('[data-a=colors]').click();$('[data-id=${id}]').click();closePop();document.documentElement.dataset.theme`)
  await sleep(320);await shot(id+'18')
 }
 await ev("choosePalette('dusk');$('.sortbar [data-a=tags]').click();true");await sleep(240)
 console.log('labels',await ev('[$$(".nameRow").length,$(".nameRow").innerText]'));await shot('names18')
 assert.equal(await ev(`$$('.nameRow [data-a=editName][data-id="健身"]').length`),1)
 assert(await ev(`(()=>{const r=$('.nameRow [data-a=editName][data-id="健身"]').closest('.nameRow');return r.querySelector('[data-a=go]')&&!!r.querySelector('[data-a=topic]')})()`))
 await ev(`closePop();$('.more18').click();true`);await shot('more18')
 assert(await ev(`$('[data-a=deep]').click();!!by('deeper')`))
 await ev(`closePop();go();true`)
 for(const [w,h] of [[1130,740],[910,610],[830,640],[390,770],[325,600]]){
  await resize(w,h,w<600)
  const x=await ev(`[document.body.scrollWidth,innerWidth,$('.sortbar').offsetHeight,$$('.tool18').every(b=>b.getBoundingClientRect().right<=innerWidth),$$('.volume').length]`)
  console.log(w,x);assert(x[0]<=x[1]&&x[3]);if(w===1130||w===390)await shot('tool'+w)
 }
 await ev("$('.sortbar [data-a=tags]').click();true");assert(await ev("pop.scrollWidth<=pop.clientWidth"))
 await ev("closePop();choosePalette('fjord');true")
 await call('Page.reload');await sleep(615)
 assert(await ev("document.documentElement.dataset.theme==='fjord'"))
 await ev(`$('.undo18 [data-a=undoMove]').click();$('.undo18 [data-a=undoSort]').click();true`)
 assert.equal(await ev("count(waiting)"),19)
 assert.deepEqual(errors,[]);console.log('PASS')
}).catch(e=>{console.error(e);process.exitCode=1})