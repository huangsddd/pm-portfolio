const fs=require('fs'),path=require('path')
const model=process.argv[2]||'../../model',out='../拾知AI'
const read=(file,encoding='utf8')=>fs.readFileSync(path.join(model,file),encoding)
const engine=read('package/dist/ort.wasm.min.js').replace(/\/\/# sourceMappingURL=.*$/m,'')+'\nconst PROTOS='+read('prototypes.json')+',WASM="'+read('package/dist/ort-wasm-simd.wasm','base64')+'",MODEL="'+read('vision_model_quantized.onnx','base64')+'";\n'+fs.readFileSync('vision-worker.js','utf8')
fs.writeFileSync(out+'/clip.js','window.startRecallVision=()=>{const u=URL.createObjectURL(new Blob(['+JSON.stringify(engine)+'],{type:"text/javascript"}));try{return new Worker(u)}finally{setTimeout(()=>URL.revokeObjectURL(u),20000)}}')
fs.writeFileSync(out+'/clip-LICENSE.txt',read('clip-LICENSE.txt'))
const src=fs.readFileSync(out+'/来源.txt','utf8').split('CLIP ViT')[0]
fs.writeFileSync(out+'/来源.txt',src+'CLIP ViT-B/32 · https://github.com/openai/CLIP\nImage encoder and text prototypes · https://huggingface.co/Xenova/clip-vit-base-patch32/tree/6b7c523703ae26e39be4b03774966f8571c7f523\n')
