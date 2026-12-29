const fs=require('fs'),path=require('path')
const model=process.argv[2]||'../../model',out='../拾知AI'
fs.mkdirSync(out,{recursive:true})
const read=(file,encoding='utf8')=>fs.readFileSync(path.join(model,file),encoding)
const engine=read('package/dist/ort.wasm.min.js').replace(/\/\/# sourceMappingURL=.*$/m,'')+'\nconst VOCAB='+JSON.stringify(read('vocab.txt'))+',WASM="'+read('package/dist/ort-wasm-simd.wasm','base64')+'",MODEL="'+read('model.onnx','base64')+'";\n'+fs.readFileSync('encoder.js','utf8')
fs.writeFileSync(out+'/bge.js','window.startRecallEncoder=()=>{const u=URL.createObjectURL(new Blob(['+JSON.stringify(engine)+'],{type:"text/javascript"}));try{return new Worker(u)}finally{setTimeout(()=>URL.revokeObjectURL(u),8000)}}')
for(let f of ['ort-LICENSE.txt','bge-LICENSE.txt'])fs.writeFileSync(out+'/'+f,read(f))
fs.writeFileSync(out+'/来源.txt','BGE-small-zh-v1.5 · https://huggingface.co/BAAI/bge-small-zh-v1.5\nONNX int8 model & vocab · https://huggingface.co/Xenova/bge-small-zh-v1.5/tree/75c43b069aac4d136ba6bc1122f995fedcfd2781\nONNX Runtime Web 1.17.3 · https://www.npmjs.com/package/onnxruntime-web/v/1.17.3\n')
