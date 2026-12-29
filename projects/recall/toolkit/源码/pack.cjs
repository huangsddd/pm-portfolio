const fs=require('node:fs'),read=n=>fs.readFileSync(n,'utf8')
const code=['assets','base','organize','import','dialogs','topics','vision','semantic','review','rescue','fast','evidence','enrich','fusion','audit','../拾知采集器/post','cascade','drag','labels','sky','bindings','library','app'].map(x=>read(x+'.js')).join('\n')
new Function(code)
const src=read('main.html').replace('STYLE_HERE',()=>read('style.css')+'\n'+read('ai.css')+'\n'+read('new.css')+'\n'+read('deep.css')+'\n'+read('flow.css')+'\n'+read('night.css')+'\n'+read('library.css')).replace('//code',()=>code)
fs.writeFileSync('../拾知 Recall.html',src+'\n<!--\n'+read('LICENSE-lucide.txt')+'\n-->')

