const fs=require('fs'),path=require('path')
const sleep=t=>new Promise(r=>setTimeout(r,t))
module.exports=async fn=>{
const p=require('child_process').spawn(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-background-networking','--disable-gpu','--no-first-run','--remote-debugging-pipe','--user-data-dir='+fs.mkdtempSync(path.join(require('os').tmpdir(),'recall-qa-')),'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']})
let cnt=0,buf='',cbs={},sid,handler=()=>{}
p.stdio[4].setEncoding('utf8');p.stdio[4].on('data',chunk=>{buf+=chunk;let a=buf.split('\0');buf=a.pop();for(let z of a){if(!z)continue;let v=JSON.parse(z);if(v.id){cbs[v.id]?.(v);delete cbs[v.id]}else handler(v)}})
const call=(method,params={},sessionId=sid)=>new Promise((rs,rj)=>{let id=++cnt;cbs[id]=v=>v.error?rj(Error(JSON.stringify(v.error))):rs(v.result);p.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')})
try{let {targetId}=await call('Target.createTarget',{url:'about:blank'});sid=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId;await call('Page.enable');await call('Runtime.enable');await call('Network.enable')
const ev=async expression=>{let v=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description||v.exceptionDetails.text);return v.result.value}
await fn({ev,call,sleep,on:h=>handler=h,shot:async(file)=>fs.writeFileSync(path.join(require('os').tmpdir(),'recall-'+file+'.png'),Buffer.from((await call('Page.captureScreenshot',{})).data,'base64'))})
}finally{await call('Browser.close',{},null).catch(()=>p.kill())}
}
