// Run from a checkout, or copy the three model scripts from the desktop release.
const fs = require('node:fs')
const path = require('node:path')
const {gunzipSync} = require('node:zlib')
const {createHash} = require('node:crypto')
const hashes = require('./models.json')
const here = __dirname
const parts = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(here,'..','demo','models')
const out = path.join(here,'拾知AI')
fs.mkdirSync(out,{recursive:true})
function digest(data) {
  return createHash('sha256').update(data).digest('hex')
}
for (const [model, expected] of Object.entries(hashes)) {
  const file = path.join(out,model+'.js')
  if (fs.existsSync(file)) {
    if (digest(fs.readFileSync(file)) !== expected) throw Error('模型校验失败，请检查文件 '+file)
    continue
  }
  const count = model === 'clip' ? 3 : 1
  const chunks = Array.from({length:count},(_,i)=>path.join(parts,model+'-'+(i+1)+'.bin'))
  if (!chunks.every(file=>fs.existsSync(file))) {
    throw Error('找不到模型分片。请克隆完整仓库，或按照 README 将本地版的模型放入拾知AI。')
  }
  const data = gunzipSync(Buffer.concat(chunks.map(file=>fs.readFileSync(file))))
  if (digest(data) !== expected) throw Error('解压后模型校验失败 '+model)
  fs.writeFileSync(file,data,{flag:'wx'})
  console.log('已还原并校验',model)
}
process.chdir(path.join(here,'源码'))
require('./源码/pack.cjs')
console.log('构建完成',path.join(here,'拾知 Recall.html'))
