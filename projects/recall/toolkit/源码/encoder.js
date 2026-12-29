// Worker only. BERT basic tokenizer + WordPiece for the bundled Chinese BGE vocabulary.
let session, vocab, boot
const asBytes=b=>Uint8Array.fromBase64?Uint8Array.fromBase64(b):Uint8Array.from(atob(b),c=>c.charCodeAt(0))
async function init(){
 vocab=new Map(VOCAB.trimEnd().split(/\r?\n/).map((s,i)=>[s,i]))
 const url=URL.createObjectURL(new Blob([asBytes(WASM)],{type:'application/wasm'}))
 ort.env.wasm.numThreads=1
 ort.env.wasm.simd=true
 ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':url}
 try{session=await ort.InferenceSession.create(asBytes(MODEL),{executionProviders:['wasm']})}finally{URL.revokeObjectURL(url)}
}
function tokens(text){
 const ids=[101]
 const parts=text.slice(0,350).normalize('NFKC').toLowerCase().normalize('NFD').replace(/\p{Mn}/gu,'').replace(/(\p{Script=Han}|[\p{P}\p{S}])/gu,' $1 ').trim().split(/\s+/u)
 for(const word of parts){
  if(ids.length>=95)break
  if(vocab.has(word)){ids.push(vocab.get(word));continue}
  let a=0,p=[]
  while(a<word.length){
   let b=word.length
   for(;b>a;b--){
    const part=(a?'##':'')+word.slice(a,b)
    if(vocab.has(part)){p.push(vocab.get(part));break}
   }
   if(a===b){p=[100];break}
   a=b
  }
  ids.push(...p)
 }
 return [...ids.slice(0,95),102]
}
async function infer(entries){
 const rows=entries.map(x=>x.ids),n=rows.length,w=Math.max(...rows.map(x=>x.length)),feeds={}
 for(const name of session.inputNames){
  const input=new BigInt64Array(n*w)
  rows.forEach((r,i)=>r.forEach((v,j)=>{input[i*w+j]=BigInt(name==='input_ids'?v:name==='attention_mask'?1:0)}))
  feeds[name]=new ort.Tensor('int64',input,[n,w])
 }
 const result=await session.run(feeds)
 const out=result.last_hidden_state||result[session.outputNames[0]],d=out.dims.at(-1)
 if(d!==512)throw Error('Unexpected encoder dimensions')
 const vecs=entries.map(({text},i)=>{
  const offset=i*(out.data.length/n),v=out.data.slice(offset,offset+d)
  const len=Math.hypot(...v)||1
  for(let j=0;j<d;j++)v[j]/=len
  return [text,v]
 })
 postMessage({vecs},vecs.map(x=>x[1].buffer))
}
let queue=Promise.resolve()
onmessage=({data})=>{
 queue=queue.then(async()=>{
  await (boot||=init())
  const rows=data.map(text=>({text,ids:tokens(text)})).sort((a,b)=>a.ids.length-b.ids.length)
  for(let i=0;i<rows.length;i+=8)await infer(rows.slice(i,i+8))
 }).catch(err=>postMessage({error:String(err)}))
}
