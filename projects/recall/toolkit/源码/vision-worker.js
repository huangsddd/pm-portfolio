const bytes=b=>Uint8Array.fromBase64?Uint8Array.fromBase64(b):Uint8Array.from(atob(b),c=>c.charCodeAt(0))
let model
async function openModel(){
 const u=URL.createObjectURL(new Blob([bytes(WASM)],{type:'application/wasm'}))
 ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':u}
 try{model=await ort.InferenceSession.create(bytes(MODEL),{executionProviders:['wasm']})}finally{URL.revokeObjectURL(u)}
}
async function encodePicture(blob){
 const image=await createImageBitmap(blob)
 const tile=new OffscreenCanvas(224,224),ctx=tile.getContext('2d',{willReadFrequently:true})
 let d=Math.min(image.width,image.height)
 ctx.imageSmoothingQuality='high';ctx.drawImage(image,(image.width-d)/2,(image.height-d)/2,d,d,0,0,224,224);image.close()
 const rgba=ctx.getImageData(0,0,224,224).data
 const n=224*224,arr=new Float32Array(n*3)
 const mean=[.48145466,.4578275,.40821073],std=[.26862954,.26130258,.27577711]
 for(let c=0;c<3;c++)for(let j=0;j<n;j++)arr[n*c+j]=(rgba[4*j+c]/255-mean[c])/std[c]
 let out=await model.run({pixel_values:new ort.Tensor('float32',arr,[1,3,224,224])})
 let v=out.image_embeds?.data
 if(v?.length!==512)throw Error('Image encoder output')
 const len=Math.hypot(...v)
 let scores=Object.entries(PROTOS).map(([k,seeds])=>{
  let a=seeds.map(vec=>vec.reduce((s,x,i)=>s+x*v[i],0)/len).sort((a,b)=>b-a)
  return [k,+(a[0]*.78+a[1]*.22).toFixed(4)]
 }).sort((a,b)=>b[1]-a[1])
 const vector=btoa(String.fromCharCode(...Uint8Array.from(v,n=>Math.max(-127,Math.min(127,Math.round(n*480/len))))))
 return {scores:scores.slice(0,2),vector}
}
onmessage=async({data})=>{
 try{
  if(!model){await openModel();postMessage({ready:true});return}
  postMessage(await encodePicture(data))
 }catch(err){postMessage({error:String(err)})}
}
