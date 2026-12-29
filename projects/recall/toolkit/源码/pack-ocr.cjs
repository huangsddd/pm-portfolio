const fs=require('fs'),p=require('path')
const dir=process.argv[2]||'../../model',out='../拾知AI'
const read=(s,enc='base64')=>fs.readFileSync(p.join(dir,s),enc)
const models='rapidocr_onnxruntime/models/ch_PP-OCRv4_'
const dict=['',...read('ppocr_keys_v1.txt','utf8').trimEnd().split(/\r?\n/),' ']
const code=read('package/dist/ort.wasm.min.js','utf8').replace(/\/\/# sourceMappingURL=.*$/m,'')+'\nconst WASM="'+read('package/dist/ort-wasm-simd.wasm')+'",KEYS='+JSON.stringify(dict)+',DET="'+read(models+'det_infer.onnx')+'",REC="'+read(models+'rec_infer.onnx')+'";\n'+fs.readFileSync('ocr-worker.js','utf8')
fs.writeFileSync(out+'/ocr.js','window.startRecallOCR=()=>{const url=URL.createObjectURL(new Blob(['+JSON.stringify(code)+'],{type:"text/javascript"}));try{return new Worker(url)}finally{setTimeout(()=>URL.revokeObjectURL(url),24000)}}')
fs.copyFileSync(dir+'/ppocr-LICENSE.txt',out+'/ppocr-LICENSE.txt')
const source=fs.readFileSync(out+'/来源.txt','utf8').split('PP-OCRv4')[0]
fs.writeFileSync(out+'/来源.txt',source+'PP-OCRv4 · PaddleOCR copyright PaddlePaddle Authors · https://github.com/PaddlePaddle/PaddleOCR · Apache 2.0\nChinese mobile detection & recognition model files from rapidocr_onnxruntime 1.4.4 · https://pypi.org/project/rapidocr-onnxruntime/1.4.4/ · https://github.com/RapidAI/RapidOCR\nDictionary ppocr_keys_v1.txt · https://github.com/PaddlePaddle/PaddleOCR/tree/release/2.7/ppocr/utils\nModels are distributed unchanged, encoded as Base64. Custom preprocessing and decoding are in ocr-worker.js.\n')
