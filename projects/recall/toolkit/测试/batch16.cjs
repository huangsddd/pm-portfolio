const path=require('path'),{pathToFileURL}=require('url'),assert=require('assert').strict
require('./browser.cjs')(async({call,ev,sleep,on})=>{
 const errors=[]
 on(m=>{if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description)})
 await call('Network.setBlockedURLs',{urls:['*xhscdn.com*','*xiaohongshu.com*']})
 await call('Page.navigate',{url:pathToFileURL(path.resolve(__dirname,'../拾知 Recall.html')).href})
 await sleep(650)
 await ev(`(()=>{
   db.items=Array.from({length:180},(_,i)=>{
    let x=normalize({url:'https://www.xiaohongshu.com/explore/'+String(i).padStart(24,'0'),title:i<146?'校招面试经验':'如题自存'})
    x.tags=['待整理'];x.origin='pending'
    if(i<176)x.cover='https://mock.xhscdn.com/'+i
    if(i>=146&&i<176)derived.set(photoId(x),{text:'哑铃练肩教程',vector:'fake'})
    return x
   })
   window.asked=[];window.pics=[]
   window.fetchCover=async x=>{pics.push(db.items.indexOf(x));return null}
   window.askReader=async u=>{asked.push(Number(u.slice(-3)));return asked.length===1?{text:'水彩插画练习'}:{limited:true,reason:'登录或验证'}}
   render()
   $('.smartBtn').click();$('.smartBtn').click()
   closePop()
   return true
 })()`)
 for(let i=0;i<180;i++){if(await ev('!cascade'))break;await sleep(450)}
 let result=await ev(`[lastFlow?.title,lastFlow?.blocked,asked,pics,db.items.filter(waiting).length,$('.sortbar [data-a=reviewAI]')?.textContent,conversionSummary(),pop.open]`)
 console.log(JSON.stringify(result))
 assert.deepEqual(result.slice(0,6),[146,2,[176,177],[],180,'核对建议'])
 assert.equal(result[7],false)
 assert.equal(result[6].left,3)
 assert.deepEqual(errors,[])
 console.log('PASS')
}).catch(err=>{console.error(err);process.exitCode=1})