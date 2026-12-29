const nightMark='<svg class="logo" viewBox="0 0 44 44" fill="none" aria-hidden="true"><path fill="#f5d299" d="M27 2a10 10 0 1 0 10 14A11 11 0 0 1 27 2Z"/><path d="M3 14q11-1 18 9v16Q14 32 3 32z" fill="#c2ceef"/><path d="M41 14q-11-1-18 9v16q7-7 18-7Z" fill="#8396ca"/><path d="m10 3 1.4 4.4L16 9l-4.6 1.4L10 15l-1.4-4.6L4 9l4.6-1.6Z" fill="#ffe6ae"/></svg>'
let shelfIndex=0,folded=false,stillSky=false
try{folded=localStorage.getItem('recallFold')==='1';stillSky=localStorage.getItem('recallStill')==='1'}catch{}
const motionText=()=>stillSky?'开启动效':'减少动效'
function toggleSky(){
 stillSky=!stillSky;document.body.classList.toggle('still',stillSky)
 try{localStorage.setItem('recallStill',Number(stillSky))}catch{}
 sides()
 if(pop.open&&$('#pop [data-a=skyToggle]'))$('#pop [data-a=skyToggle]').textContent=motionText()
}
function foldShelf(){
 folded=!folded
 try{localStorage.setItem('recallFold',Number(folded))}catch{}
 render(true)
}
const starShape='M0-7Q.7-.8 6 0Q1 .8 0 7Q-.7 1-6 0Q-.7-.6 0-7'
function dipperHTML(){
 const points=[[12,51],[53,28],[87,35],[117,55],[166,42],[155,78],[123,85]]
 return `<svg id="starMap" viewBox="0 0 190 110" aria-label="北斗七星" role="img">
 <path class="trail" d="M12 51L53 28 87 35 117 55 166 42 155 78 123 85 117 55" />
 ${points.map(([x,y],i)=>`<g transform="translate(${x},${y})" style="--d:${i*185}ms"><circle r="${i%3?1.55:2.25}"/><path d="${starShape}"/></g>`).join('')}</svg>`
}
function installSky(){
 document.body.classList.toggle('still',stillSky)
 document.body.insertAdjacentHTML('afterbegin',`<div id="nightSky" aria-hidden="true">${[[7,15],[25,6],[41,22],[61,10],[72,27],[91,36],[44,56],[98,70],[37,85],[80,94]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;opacity:${i%3?.45:.8}"></i>`).join('')}<div class="meteor"></div></div>`)
 let scheduled=0,px,py
 window.addEventListener('pointermove',ev=>{
  px=ev.clientX;py=ev.clientY
  if(scheduled)return
  scheduled=requestAnimationFrame(()=>{
   scheduled=0
   const sky=by('starMap')
   if(sky){
    const r=sky.getBoundingClientRect(),near=Math.hypot(px-r.left-r.width/2,(py-r.top-r.height/2)*1.4)<r.width*.82
    sky.classList.toggle('near',near)
   }
  })
 },{passive:true})
 let timer
 window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(by('libraryShelf')&&!drag16)refreshShelf()},120)})
}
function shelfPageSize(){
 const width=by('board').clientWidth-parseFloat(getComputedStyle(by('board')).paddingLeft)*2
 return Math.max(2,Math.min(11,Math.floor(width/(width<560?100:125))))
}
function shelfBooks(){
 const books=tagCounts()
 const pending=count(waiting)
 if(pending)books.unshift(['待整理',pending])
 return books
}
function shelfHTML(d,left){
 const books=shelfBooks()
 if(!books.length)return ''
 const size=shelfPageSize(),pages=Math.ceil(books.length/size)
 shelfIndex=Math.max(0,Math.min(pages-1,shelfIndex))
 const start=shelfIndex*size
 const row=books.slice(start,start+size)
 return `<section id="libraryShelf" class="${folded?'folded':''}" aria-label="标签书架">${dipperHTML()}
 <div class="shelfTop"><h2>标签书架</h2>${btn('foldShelf',ic('chevron-down','small'),'shelfFold','',folded?'展开书架':'收起书架')}
 <div class="pager">${pages>1?btn('shelfPrev',ic('arrow-right','small'),'icon prev','','上一层书架')+'<span>'+String(shelfIndex+1).padStart(2,'0')+' / '+String(pages).padStart(2,'0')+'</span>'+btn('shelfNext',ic('arrow-right','small'),'icon','','下一层书架'):''}</div></div>
 ${folded?'':`<div class="rack" style="--capacity:${size}">${row.map(([t,n],i)=>{
 const k=start+i,name=displayTag(t),h=[6,0,9,3,10,0,5,8,1,7,0][i]
 return `<button type="button" class="volume" data-a="go" data-id="${e(JSON.stringify(['tag',t]))}" data-book="${t==='待整理'?'':e(t)}" style="--cloth:${colors17[k%colors17.length]};--short:${h}px" title="${e(name)} · ${n} 条" aria-label="${e(name)}，${n} 条">
 ${bindBook18(k,name,n,t==='待整理')}</button>`
 }).join('')}</div><div class="ledge"></div>`}</section>`
}
function refreshShelf(){
 const d=daily()
 by('libraryShelf').outerHTML=shelfHTML(d,d.ids.filter(id=>!d.done.includes(id)))
}
function turnShelf(step){
 const pages=Math.ceil(shelfBooks().length/shelfPageSize())
 shelfIndex=(shelfIndex+step+pages)%pages;refreshShelf()
 const b=$('.pager .icon'+(step<0?'.prev':':last-child'));b?.focus({preventScroll:true})
}