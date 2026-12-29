// Cloth pigments are shared by the shelf and the individual book view.
const colors17=Array.from({length:12},(_,i)=>'var(--cloth'+i+')')
const repeat18=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
function alpine18(x,y,scale){
 return `<path transform="translate(${x} ${y}) scale(${scale})" d="M0 0v-6h-8l5-6h-3l5-6h-3l4-10 4 10H1l5 6H3l5 6H1v6Z"/>`
}
function engraving18(i){
 const rays=(x,y,r,n,start=0,span=360)=>repeat18(n,j=>`<path transform="rotate(${start+j*span/n} ${x} ${y})" d="M${x} ${y-r}v-${4+(j%3)*2}"/>`)
 const orbit=(cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}"/>`
 const spark=(x,y,s=1)=>`<path class="gilt" d="${starShape}" transform="translate(${x} ${y}) scale(${s})"/>`
 const pineGrove=(x,y,step,n)=>repeat18(n,k=>alpine18(x+k*step,y-(k%3),.6+((k*43)%10)/10))
 const crescent=(x,y)=>`<path class="gilt" d="M${x} ${y}a14 14 0 1 0 16 17a16 16 0 0 1-16-17Z"/>`
 const surf=repeat18(6,j=>`<path d="M-6 ${70+j*4}q20 -6 40 0t40 0t40 0t40 0" />`)
 const scene=[
 ()=>`${crescent(62,13)}${spark(82,15,.52)}
 <path class="mid" d="m0 60 26-24 16 12 11-11 15 15 26-23 34 30v60H0Z"/>
 <path class="etch" d="m12 48 14-12 16 12 11-11 15 15 26-23 25 22m-44-5 19-17-8 17 7-5 4 7"/>
 <path class="dark" d="M-1 55Q38 47 71 70Q92 54 121 54V115H-1Z"/>
 <g class="ink">${pineGrove(3,83,6,8)}${pineGrove(88,84,6,7)}<path d="M0 70Q26 62 64 83L122 65V110H0Z"/></g>
 <path class="etch" d="M6 74Q38 61 68 76Q89 62 116 66"/>`,
 ()=>`<g class="etch">${orbit(63,50,29)}${orbit(63,50,34)}${orbit(63,50,40)}
 <ellipse cx="63" cy="50" rx="49" ry="8" transform="rotate(-27 63 50)"/>
 <ellipse cx="63" cy="50" rx="48" ry="11" transform="rotate(-27 63 50)"/></g>
 <circle class="mid" cx="63" cy="50" r="23"/><path class="gilt" d="M79 34a23 23 0 0 0-35 29q0-29 35-29"/>
 <g class="engrave">${orbit(63,50,23)}<path d="M21 76Q51 74 107 31M21 73Q55 69 105 28"/></g>
 ${spark(35,25,.6)}${spark(94,64,.7)}<circle class="gilt" cx="86" cy="17" r="3"/>`,
 ()=>`<g class="etch">${rays(66,48,22,36,275,174)}</g>
 <circle class="gilt" cx="66" cy="48" r="19"/><path class="mid" d="M0 42Q51 45 97 64L120 59V120H0Z"/>
 <path class="dark" d="M0 70Q65 54 120 42V110H0Z"/>
 <g class="engrave">${repeat18(6,j=>`<path d="M0 ${42+j*6}Q63 ${42+j} 130 ${82+j*4}"/>`)}</g>
 <g class="ink">${[0,1,2,3].map(j=>`<path d="M${84+j*7} 72q-7-16 0-${25+j*6}q6 18 0 ${25+j*6}"/>`).join('')}<path d="M0 97Q63 65 120 58V109H0Z"/></g>
 <path class="etch" d="M0 97Q63 65 120 58M36 34q6-4 9 0q1-7 6-7"/>`,
 ()=>`${crescent(78,14)}
 <path class="mid" d="m0 63 19-15 15 12 65-4 21-16v80H0Z"/>
 <path class="dark" d="M0 65h120v45H0Z"/>
 <path class="gilt" d="M64 23v36H42Q57 45 64 23M67 32l16 27H67Z"/>
 <path class="engrave" d="M66 20v46M66 20l11 3-11 3M35 62H89L79 70H43Z"/>
 <g class="etch">${surf}</g><path class="engrave" d="m44 76 38-1m-28 5h13"/>${spark(38,29,.52)}`,
 ()=>`<g class="engrave">${repeat18(5,j=>`<path d="M${18+5*j} 85V56a${45-j*5} ${45-j*5} 0 0 1 ${90-j*10} 0v29"/>`)}
 <path d="M13 83H112M12 86H115M30 90H92"/></g>
 <circle class="gilt" cx="63" cy="52" r="9"/>
 <path class="mid" d="M39 66Q61 47 87 73V83H39Z"/>
 <path class="dark" d="M39 83Q65 66 87 62V83Z"/>
 <path class="etch" d="M39 83Q65 66 87 62"/>${spark(62,23,.55)}`,
 ()=>`<g class="engrave">${repeat18(13,j=>`<path transform="rotate(${j*27.69} 63 51)" d="M63 47Q43 29 63 12Q83 29 63 47Z"/>`)}
 ${orbit(63,51,13)}${orbit(63,51,18)}</g><circle cx="63" cy="51" class="dark" r="12"/>${spark(63,51,1.35)}`,
 ()=>`<path class="gilt" opacity=".45" d="m65 39 55-26V40Z"/><path class="gilt" d="M56 71l3-29h9l4 29ZM57 34l6-6 8 6Zm3 2h7v4h-7Z"/>
 <path class="dark" d="M59 49h10v5H59Zm-2 13h13v6H57Z"/>
 <path class="engrave" d="M54 42h19M57 35v7m13-7v7"/>
 <path class="ink" d="m0 99 28-23 25-6h30l37 21v19H0Z"/>
 <g class="etch">${surf}</g>${spark(37,36,.5)}${spark(56,16,.39)}`,
 ()=>`<path class="engrave" d="M53 102Q40 57 87 20M52 75Q41 57 27 45M62 50Q83 56 97 42"/>
 <g class="engrave">${[[49,79,310],[47,66,336],[55,52,342],[63,44,350],[73,33,17],[56,64,69],[51,77,52],[54,88,70],[83,49,17]].map(([x,y,a])=>`<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0q-12-15 0-26Q11-15 0 0Zm0 0v-20"/>`).join('')}</g>${spark(91,67,.65)}${spark(29,30,.55)}`,
 ()=>`<circle class="mid" cx="64" cy="49" r="34"/><g class="engrave">${orbit(64,49,34)}${orbit(64,49,28)}${rays(64,49,37,24)}
 <path d="m64 11 7 31 31 7-31 7-7 32-7-32-31-7 31-7Z"/></g>
 <path class="gilt" d="M64 11v38l7-7ZM26 49h38l-7-7ZM64 88V49l-7 7ZM102 49H64l7 7Z"/>${spark(64,49,.61)}`
 ]
 return `<svg class="engraving18" viewBox="0 0 120 110" preserveAspectRatio="none" aria-hidden="true">${spark(27,18,.38)}${spark(98,24,.32)}${scene[i%scene.length]()}</svg>`
}
function bindBook18(k,name,n,pending){
 const label=[...name]
 return `<span class="hardback"><span class="leaves"></span><span class="binding"></span><span class="cloth">
 <span class="edge18"></span>${pending?'<span class="bookmark18"></span>':''}
 <span class="art18">${engraving18(k)}</span>
 <span class="bookText18 ${label.length>=12?'dense18':label.length>=7?'long18':''}"><span class="rule18">✦</span><strong>${e(name)}</strong></span>
 <span class="folio18">${String(n).padStart(2,'0')}</span></span></span>`
}