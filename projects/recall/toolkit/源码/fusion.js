// Keep new signals reviewable. Never train on unconfirmed suggestions from other waiting items.
const vocab15=[
 ['美食烹饪',/炒糖色|糖醋|土豆泥|红烧肉|焖饭|炒菜|蔬菜沙拉|凉拌|肉末|炸鸡|牛肉|糯米粉|奶酪|饭搭子|水煮鱼|黄焖|酱香|早餐饼|煮面|酸辣粉|饭菜|寿司|馒头|发酵面|熬糖|可可粉|肉馅|牛奶布丁|肉夹馍|烤肉|锅底|怎么做饭|小吃街|美食地图|吃饱|必吃榜|觅食|饭店|餐馆|煎饼|布朗尼|芝麻糊|粥底|米糕|鸡蛋羹|擀面|低筋粉|麦片|打抛饭|蒸饺|菜系|下馆子|去.{1,5}吃什么|烧鸡|烤鸡|馅饼|烧烤|一道菜|好吃到/],
 ['旅行摄影',/火车票|动车|高铁|转车|换乘|旅游大巴|长途大巴|大巴车|青旅|转机|古城|出行路线|城市漫游|看日出|自驾游|一人游|玩转.{2,5}攻略|旅行日记|city.?walk|游览|环岛游|穷游|景区攻略|景区门票|游玩路线|行程安排|三天两夜|一日行程|海岛游|攻略路线|城市步行/i],
 ['设计创作',/画不对版|画不出来|淡墨|油彩|博纳尔|Bonnard|梵高|莫奈|马蒂斯|毕加索|德加|塞尚|高更|雷诺阿|陈衍宁|潘玉良|吴冠中|齐白石|毕加索|弗洛伊德画|综合材料|风景写生|绘画材料|丙烯画|工笔人物|水墨画|色彩静物|平涂|画面构成|中国画|笔刷|拼贴画|画册|油画棒|版画|人物速写|厚涂|色粉画|画面色彩|色彩搭配|艺术展|水粉|水彩|抽象画|表现主义|印象派|插图|画室|个展|参展作品|艺术博览|装饰画|艺术欣赏|手绘|画布|写实画|画一[个幅张]|画师|画画|布面油画|大师临摹|艺术家|绘画|国展|美术馆|画家|绘本|笔触|美术|画集|临摹|油画|色调练习|水墨|拼贴艺术|插画|设计素材|漆画|展览作品|作品赏析|具象绘画/i],
 ['美妆护肤',/茶棕|榛果棕|冷棕|黑茶色|棕调|奶茶棕|深棕|粉棕|亚麻棕|免漂|染膏|发蜡|锁骨发|盘发|发绳|扎头发|染头|美甲|光疗甲|手绘甲|甲油胶|唇彩|粉饼|液体腮红|眼线笔|修眉|消肿眼|眼妆|斜方眉|散粉|口红色号|高颅顶|氛围妆/],
 ['阅读书单',/仙侠文|仙侠小说|言情文|推文合集|书荒|纯爱文|悬疑小说|网络文学|小说推荐|短篇集|文学名著|诗歌赏析|书摘|作者访谈|读完这本|推荐几本|晋江.{0,12}文|电子书|高分小说|原著小说|文荒|书里说|好书分享|推书/],
 ['AI 工具',/\bmj\s*v?\d+(\.\d+)?\b|文生视频|图生视频|claude\s*code|智能助手|提示词|写prompt|智能体|ai绘画|人工智能|大语言模型|多模态模型|模型推理|模型微调|模型部署|通义千问|gpt[-\s]?\d|agentic|llama\s*\d|ai\s*工具/i],
 ['生活方式',/清仓|超市购物|超市省钱|囤货|晚间折扣|折扣攻略|优惠券|购物攻略|生活清单|收支记录|旧物回收|平替好物|超市打折|购物经验|消费降级|薅羊毛|打折时间/],
 ['生活健康',/皮肤科|皮肤医院|米诺地尔|脱发|看病|挂号|医疗科普|健康常识|睡眠质量|护眼|血糖|血压|胰岛素|体检报告|饮食健康|医学科普|营养知识|营养学|膝关节|肠道健康|胃病|牙医|口腔护理|牙科|疼痛科|就诊|生理期|食欲管理|胃口不好|身体的警报|改善睡眠/],
 ['健身',/俯身划船|杠铃推举|俯身飞鸟|反向飞鸟|高位下拉|健身操|普拉提|瘦手臂|腋下赘肉|天鹅臂|三角肌|肱二头|肱三头|拜拜肉|臀腿训练|背部训练|仰卧起坐|跑步机|练腰|壶铃|体态改善/],
 ['运动户外',/滑板(?!电脑)|滑雪|滑冰|轮滑|登山|攀岩|网球|羽毛球|乒乓球|高尔夫|骑行|游泳|山地车|露营|徒步穿越|冲浪|自由潜|潜水|足球|篮球|排球|皮划艇|马拉松|户外运动|乒乓球|网球拍|匹克球|飞盘|台球|羽球|乒球/],
 ['人文思考',/哲学|社会学|辩论|批判性思考|人生意义|幸福的意义|人类学|哲学家|人文社科|思想史|行为经济学|效率.{0,10}幸福|历史人物|文明史|人生价值|存在主义|知识分子|人文访谈|历史故事|文化史|人性讨论/],
 ['语言学习',/同义词|近义词|替换词|替换表达|高级表达|英文写作|地道表达|单词辨析|词汇积累|语言表达|修辞手法|平替的词|词语辨析|词义|如何措辞|成语积累|汉语词汇/],
 ['幽默趣闻',/谐音梗|搞笑|表情包|谐音笑话|段子|整活|冷笑话|爆笑|网络热梗|这样的梗|玩梗|沙雕|喜剧片段|脱口秀|搞笑日常/],
 ['职场效率',/项目管理|时间分配|工作方法|升职加薪|项目协作|效率提升|工作流程|周会|沟通技巧|高效汇报|思维导图|知识体系|生产力工具|资料整理|收藏管理|工作总结|资料归档/],
 ['个人成长',/人生规划|自我认知|生活目标|复盘人生|自我探索|成长感悟|人生感悟|情绪价值|人生选择|人生哲理|人生.{0,12}废稿|自我反思|人生建议|自我价值|人生复盘|自我和解/],
 ['情感心理',/依恋关系|回避型|依恋型|情感困惑|分手挽回|童年创伤|人际关系|情绪稳定|婚姻关系|爱情观|情感困扰|自我怀疑|精神内耗|孤独感|心理学/],
 ['学习方法',/期刊投稿|写论文|论文开题|硕论|本科毕设|毕设答辩|文献综述|研究方法|学习计划|论文降重|论文大纲|文献检索|结课作业|高效学习|留学申请/],
 ['内容运营',/标题模板|短视频剪辑思路|博主运营|数据复盘|内容创作|自媒体博主|获客|带货|短视频脚本|网感|打造人设|私域运营|爆款选题/]
]
function extraSignals(s){
 const words=[]
 for(const [name,re] of vocab15){
  const hit=s.match(re)
  if(hit&&!skipSignal(name,s))words.push({name,word:hit[0]})
 }
 return words
}
function weakLexical(p){
 return /身体的警报|平替的词|废稿|综合材料|茶棕|画不对版|吃饱|这样的梗|清仓|淡墨|^(?:MJ|mj)\s*/i.test(p.word)
}
function voteNeighbors(xs){
 const buckets=new Map()
 for(let i=0;i<xs.length;i++){
  let r=xs[i]
  if(r.n<.6)continue
  if(!buckets.has(r.name))buckets.set(r.name,{name:r.name,weight:0,n:0,peak:r.n})
  let b=buckets.get(r.name)
  b.n++;b.weight+=(r.n-.56)/(1+.25*i)
 }
 const list=[...buckets.values()].sort((a,b)=>b.weight-a.weight)
 return list.map(a=>({...a,share:a.weight/list.reduce((s,b)=>s+b.weight,0)}))
}
function fuse15(x,r){
 const {a,map}=r
 if(!x||x.demo)return r
 const title=doc(x),ocr=coverText(x),hidden=new Set(Array.isArray(x.ignoreTopics)?x.ignoreTopics:[])
 const explicit=extraSignals(title).filter(p=>!hidden.has(p.name))
 const ignored=t=>!byTopic.has(t)||hidden.has(t)||skipSignal(t,title)
 const add=(t,why)=>{if(!ignored(t)&&!map.has(t))map.set(t,why)}
 for(const p of explicit)if(!weakLexical(p))add(p.name,'匹配 · '+p.word)
 if(!waiting(x))return r
 const neighbors=visualNeighbors(x),votes=voteNeighbors(neighbors),best=votes[0]
 const textRank=semantic(x),photo=pictures.get(photoId(x))||[]
 const rank=new Map()
 function bump(name,w,source,why){
  if(ignored(name))return
  if(!rank.has(name))rank.set(name,{name,why:[],sources:new Set(),w:0})
  const z=rank.get(name)
  if(z.sources.has(source))return
  z.sources.add(source);z.w+=w;z.why.push(why)
 }
 if(a.name)bump(a.name,a.soft?2.6:6,a.why?.includes('封面候选')?'photo':'title',a.why)
 for(let p of explicit)bump(p.name,weakLexical(p)?3.4:4.8,'words','标题 · '+p.word)
 const clues=[...extraSignals(ocr),...signals(ocr)].filter(p=>!/^设计$|^代码$|^教程$|^github$|^学习$|^房间$|^画面$|^投稿$|^吃法$|^技能$|^产品$|^职业$|^模型$|^动画$|^绘制$|^ai$/i.test(p.word))
 for(const p of clues)bump(p.name,3.3,'ocr','封面识字 · '+p.word)
 for(const [name,n] of photo.slice(0,2))if(n>=.205)bump(name,n>=.23?1.45:.92,'photo','封面相似')
 if(best&&best.n>=2&&best.share>=.55&&best.peak>=.68){
  const points=best.n>=3&&best.share>=.69&&best.peak>=.725?3.1:1.65
  bump(best.name,points,'neighbors','相似封面中有 '+best.n+' 条同类')
 }
 if(textRank[0]?.sim>.42&&norm(title).length>=5)bump(textRank[0].name,textRank[0].sim>.47?1.45:.95,'text','标题语义')
 if(ocr&&vectors.has(strip(ocr))){
  const [v,v2]=rankOCR(ocr)
  if(v&&v.sim>.46&&v.sim-v2.sim>.025)bump(v.name,v.sim>.54?2.9:1.45,'ocrVector','封面文字语义')
 }
 const excerpt=postText(x)
 if(excerpt){
  const words=[...extraSignals(excerpt),...signals(excerpt)].filter(p=>!weakLexical(p)&&! /^(设计|代码|教程|学习|生活|画面|投稿|产品|职业|模型|ai)$/i.test(p.word))
  for(const p of words)bump(p.name,4.6,'post','原帖 · '+p.word)
  if(vectors.has(strip(excerpt))){
   const [v,v2]=rankOCR(excerpt)
   if(v&&v2&&v.sim>.49&&v.sim-v2.sim>.032)bump(v.name,v.sim>.55?3:1.6,'postVec','原帖语义')
  }
 }
 const list=[...rank.values()].sort((l,h)=>h.w-l.w)
 const chosen=list[0],second=list[1]
 const hasLabel=!!a.name
 if(chosen?.sources.has('ocr')&&chosen.sources.size>=2&&chosen.w-(second?.w||0)>1.6&&(!hasLabel||a.name===chosen.name))a.coverClear=true
 if(chosen&&(!hasLabel||a.soft&&chosen.name!==a.name&&chosen.w>4&&chosen.w-(second?.w||0)>.8)){
  const hard=chosen.sources.has('words')&&explicit.some(p=>p.name===chosen.name&&!weakLexical(p))
  const consensus=chosen.w>=2.8&&(chosen.sources.size>=2||chosen.sources.has('post')||chosen.sources.has('postVec')||chosen.sources.has('ocr')||chosen.sources.has('words')||chosen.sources.has('neighbors')||chosen.sources.has('ocrVector'))
  if(consensus&&(!second||chosen.w-second.w>=.25||hard)){
   if(a.name&&a.name!==chosen.name&&map.get(a.name)===a.why)map.delete(a.name)
   a.name=chosen.name
   a.why=chosen.why.slice(0,3).join(' · ')
   a.soft=!hard||!!second&&chosen.w-second.w<1.5
   a.extra=[];a.enriched=true
   const reason=chosen.sources.has('post')||chosen.sources.has('postVec')?a.why:chosen.sources.has('words')?'匹配 · '+a.why:'封面候选 · '+a.why
   add(a.name,reason)
  }
 }
 if(!a.name&&list.length){
  // Alternatives do not count as assigned or searchable category suggestions.
  a.options=list.filter(z=>z.w>1.1).slice(0,2).map(z=>z.name)
 }
 if(a.name&&chosen?.name!==a.name&&chosen?.w>=3)a.soft=true
 if(a.name&&second&&second.name!==a.name&&second.w>3.2)a.soft=true
 if(a.name&&a.soft&&chosen?.name===a.name&&chosen.sources.size>1)a.why=chosen.why.slice(0,3).join(' · ')
 if(a.name&&second&&second.name!==a.name&&second.w>=2.5&&chosen.w-second.w<1.25)a.soft=true
 return r
}

