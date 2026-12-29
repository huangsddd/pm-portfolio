// PP-OCRv4 mobile. Horizontal line extraction and CTC decoding run off the UI thread.
let detector,recognizer
const decode=b=>Uint8Array.fromBase64?Uint8Array.fromBase64(b):Uint8Array.from(atob(b),c=>c.charCodeAt(0))
async function boot(){
 const url=URL.createObjectURL(new Blob([decode(WASM)],{type:'application/wasm'}))
 ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':url}
 try{
  const options={executionProviders:['wasm'],graphOptimizationLevel:'all'}
  detector=await ort.InferenceSession.create(decode(DET),options)
  recognizer=await ort.InferenceSession.create(decode(REC),options)
 }finally{URL.revokeObjectURL(url)}
}
function pixels(im,x,y,w,h,W,H,det){
 const canvas=new OffscreenCanvas(W,H),ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.imageSmoothingQuality='high';ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H)
 ctx.drawImage(im,x,y,w,h,0,0,W,H)
 const rgba=ctx.getImageData(0,0,W,H).data,N=W*H,arr=new Float32Array(N*3)
 const mean=det?[.485,.456,.406]:[.5,.5,.5],std=det?[.229,.224,.225]:[.5,.5,.5]
 for(let ch=0;ch<3;ch++){
  const a=1/(std[ch]*255),b=mean[ch]/std[ch]
  for(let i=0;i<N;i++)arr[ch*N+i]=rgba[i*4+2-ch]*a-b
 }
 return new ort.Tensor('float32',arr,[1,3,H,W])
}
async function forward(session,t){
 const out=await session.run({[session.inputNames[0]]:t})
 return out[session.outputNames[0]]
}
function boxes(map,W,H){
 const mask=new Uint8Array(map.length),queue=new Int32Array(map.length),regions=[]
 for(let i=0;i<map.length;i++)if(map[i]>.29)mask[i]=1
 for(let p=0;p<mask.length;p++){
  if(!mask[p])continue
  let lo=W,hi=0,top=H,bottom=0,score=0,j=0,k=1
  queue[0]=p;mask[p]=0
  while(j<k){
   const i=queue[j++],x=i%W,y=i/W|0
   lo=Math.min(x,lo);hi=Math.max(x,hi);top=Math.min(top,y);bottom=Math.max(bottom,y)
   score+=map[i]
   for(let b=Math.max(0,y-1);b<=Math.min(H-1,y+1);b++)for(let a=Math.max(0,x-1);a<=Math.min(W-1,x+1);a++){
    const u=b*W+a;if(mask[u]){mask[u]=0;queue[k++]=u}
   }
  }
  const w=hi-lo+1,h=bottom-top+1
  if(k<24||h<4||w<8||h>w*1.45||score/k<.49)continue
  const pad=Math.max(2,.73*w*h/(w+h))
  const x=Math.max(0,lo-pad),y=Math.max(0,top-pad)
  regions.push({x,y,w:Math.min(W,hi+1+pad)-x,h:Math.min(H,bottom+1+pad)-y,weight:k*score/k})
 }
 return regions.sort((a,b)=>b.weight-a.weight).slice(0,15).sort((a,b)=>Math.abs(a.y-b.y)<Math.min(a.h,b.h)*.45?a.x-b.x:a.y-b.y)
}
async function readImage(blob){
 let im=await createImageBitmap(blob)
 try{
  const ratio=608/Math.max(im.width,im.height),W=Math.max(32,Math.round(im.width*ratio/32)*32),H=Math.max(32,Math.round(im.height*ratio/32)*32)
  const m=await forward(detector,pixels(im,0,0,im.width,im.height,W,H,true))
  const regions=boxes(m.data,m.dims.at(-1),m.dims.at(-2)),result=[]
  for(const r of regions){
   const w=Math.max(32,Math.min(768,Math.round(r.w*48/r.h/4)*4))
   const out=await forward(recognizer,pixels(im,r.x*im.width/W,r.y*im.height/H,r.w*im.width/W,r.h*im.height/H,w,48,false))
   let prev=-1,t='',n=0,sum=0
   const v=out.data,d=out.dims.at(-1)
   if(d!==KEYS.length)throw Error('dictionary size '+d)
   for(let i=0;i<v.length;i+=d){
    let best=0
    for(let j=1;j<d;j++)if(v[i+j]>v[i+best])best=j
    if(best&&best!==prev){t+=KEYS[best];n++;sum+=v[i+best]}
    prev=best
   }
   t=t.trim()
   if(n>=2&&sum/n>=.68&&/[\p{L}]/u.test(t)&&!result.includes(t))result.push(t)
  }
  return result.join(' ').slice(0,450)
 }finally{im.close()}
}
onmessage=async({data})=>{
 try{
  if(!data){await boot();postMessage({ready:true})}
  else postMessage({text:await readImage(data)})
 }catch(err){postMessage({error:String(err)})}
}
