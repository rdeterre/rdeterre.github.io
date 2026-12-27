const $=s=>document.getElementById(s),icons={
help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.2Q12 12 12 14M12 17h.01',
on:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12',off:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
rotate:'M20 10a8.5 8.5 0 1 0 0 5M20 4v6h-6',flip:'M12 3v3m0 4v4m0 4v3M8 5v14H2zM16 5v14h6z',undo:'M9 4 3 10l6 6M3 10h11q7 0 7 9',reset:'M4 10a8.5 8.5 0 1 1 0 5M4 4v6h6',hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4',close:'M6 6l12 12M6 18 18 6'}
const icon=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg>`
document.querySelectorAll('[data-i]').forEach(b=>b.innerHTML=icon(b.dataset.i)+b.innerHTML)
const colors=['#8042da','#ef102b','#00a374','#0074e0','#ffbe00','#fa4090','#92c400','#4232ba','#00bdd7','#ff5809']
const names=['Violet','Coral','Teal','Blue','Gold','Pink','Lime','Indigo','Sky','Orange']
const board=$('board'),tray=$('tray'),modal=$('modal'),solutions=levelsData.map(t=>t.p)
const tiers=['Starter','Junior','Expert','Master','Wizard'],fixed=()=>levelsData[l].f
const key=([x,y])=>y*10+x
const valid=new Map()
for(const t of solutions[0].flat())valid.set(key(t),(valid.get(key(t))||0)|t[2])
const shift=(q,i,j)=>q.map(([x,y,m])=>[x+i,y+j,m]),min=(q,k)=>Math.min(...q.map(t=>t[k])),size=(q,k)=>Math.max(...q.map(t=>t[k]))+1,norm=q=>shift(q,-min(q,0),-min(q,1))
function turn(q,flip){
 return norm(q.map(([x,y,m])=>flip?[-x,y,(m&5)|((m&2)<<2)|((m&8)>>2)]:[-y,x,(m<<1&15)|(m>>3)]))
}
function initial(i){
 let q=norm(solutions[l][i])
 if(l>2){
 if((i+l)%3===0)q=turn(q,true)
 for(let n=(i*3+l)%4;n>0;n--)q=turn(q,false)
 }
 return q
}
// Keep pointer targets exact even when the visible corners are rounded.
const shapes={3:'h50v50z',6:'m50 0v50h-50z',12:'l50 50h-50z',9:'h50l-50 50z',15:'h50v50h-50z'}
// The recessed socket shows through the face. Give the raised rim its own
// upper-left light so the socket's shadow doesn't invert the piece.
const rims={}
for(const m of [3,6,9,12,15]){
 const corners=d=>{
  const h=50-d, k=d*(1+Math.SQRT2), t=50-k
  return {3:[[k,d],[h,d],[h,t]],6:[[h,k],[h,h],[k,h]],
   9:[[d,d],[t,d],[d,t]],12:[[d,k],[t,h],[d,h]],
   15:[[d,d],[h,d],[h,h],[d,h]]}[m]
 }
 const outer=corners(.9), inner=corners(7.5)
 rims[m]=outer.map(([x,y],j)=>{
  const n=(j+1)%outer.length, [u,v]=outer[n]
  const light=((u-x)*.82-(v-y)*.57)/Math.hypot(u-x,v-y)
  const alpha=(Math.abs(light)*(light>0 ? .43 : .22)).toFixed(3)
  return `<path d="M${x},${y}L${u},${v} ${inner[n]} ${inner[j]}Z" fill="${light>0?'#fff':'#201337'}" opacity="${alpha}"/>`
 }).join('')
}
function gem(q,i,lock=false,seated=false){
 const shape=q.map(([x,y,m])=>'M'+(x*50)+' '+(y*50)+shapes[m]).join('')
 let joins='',tops='',bridges=''
 for(const [x,y,m] of q){
  const a=50*x,b=50*y
  const right=(m&2)&&q.some(([u,v,f])=>u===x+1&&v===y&&(f&8))
  const below=(m&4)&&q.some(([u,v,f])=>u===x&&v===y+1&&(f&1))
  if(right)joins+=`M${a+46} ${b+6}h8v38h-8z`
  if(below)joins+=`M${a+6} ${b+46}h38v8h-38z`
  // A continuous tinted neck joins adjacent cells within a piece.
  if(right)bridges+=`M${a+43} ${b+11}h14v28h-14z`
  if(below)bridges+=`M${a+11} ${b+43}h28v14h-28z`
  // Keep the colour and silhouette visible while the texture downloads.
  const [cx,cy]={3:[34,16],6:[34,34],9:[16,16],12:[16,34],15:[25,25]}[m]
  tops+=`<path fill="${colors[i]}" opacity=".12" transform="translate(${a+cx*.15} ${b+cy*.15}) scale(.85)" d="M0 0${shapes[m]}"/><svg x="${a}" y="${b}" width="50" height="50" viewBox="${i*152+1} ${[3,6,9,12,15].indexOf(m)*152+1} 150 150" overflow="hidden"><use href="#texture"/></svg><g transform="translate(${a} ${b})">${rims[m]}</g>`
 }
 const tiles=`<path d="${shape}" fill="transparent"/><g pointer-events="none" opacity="${seated ? .71 : .87}"><path fill="${colors[i]}" d="${joins}"/><path fill="#231129" opacity=".08" d="${joins}"/>${tops}<path d="${bridges}" fill="${colors[i]}" opacity=".57"/><path d="${shape}" fill="url(#sheen)"/></g>`
 let mark=''
 if(lock){
 let [x,y]=q.find(t=>t[2]===15)||q[0]
 mark='<g transform="translate('+(x*50+25)+' '+(y*50+25)+')" fill="white" style="filter:drop-shadow(0 1px 1.5px #2217373d)"><path d="M-5 0v-4a5 5 0 0 1 10 0v4" stroke="white" fill="none" stroke-width="3"/><rect x="-8" y="-2" width="16" height="12" rx="3"/></g>'
 }
 return tiles+mark
}
// Each recess stays under the translucent piece, including shared half tiles.
let base=`<defs>
 <image id="texture" width="1520" height="760" href="tiles.png"/>
 <linearGradient id="sheen" x2=".35" y2="1">
  <stop stop-color="white" stop-opacity=".14"/><stop offset=".36" stop-color="white" stop-opacity=".06"/>
  <stop offset=".37" stop-color="white" stop-opacity="0"/>
 </linearGradient>
 <linearGradient id="floor" x2=".16" y2="1">
  <stop stop-color="#c5d5cd"/><stop offset=".26" stop-color="#dbe6df"/><stop offset="1" stop-color="#e4ede7"/>
 </linearGradient>
 <g id="socket">
  <rect x=".5" y=".5" width="49" height="49" rx="2" fill="#fff"/>
  <rect x="1.5" y="1.5" width="47" height="47" rx="1.5" fill="#bdcec4"/>
  <path d="M2 2H48L43 8H7Z" fill="#9eafa7"/>
  <path d="M2 2L7 8V43L2 48Z" fill="#b3c4bb"/>
  <path d="M48 2V48L43 43V8Z" fill="#eaf1ec"/>
  <path d="M2 48L7 43H43L48 48Z" fill="#fafffc"/>
  <rect x="7" y="8" width="36" height="35" rx="1.25" fill="url(#floor)"/>
 </g>
</defs>`
for(const id of valid.keys()){
 base+=`<use href="#socket" x="${id%10*50}" y="${Math.floor(id/10)*50}"/>`
}
let data=JSON.parse(localStorage.getItem('heartfitHalf1')||'{"l":0,"done":[],"games":{},"sound":true}'),l=data.l,g,sel=null,drag=null,tm,audio
const today=()=>new Date().toISOString().slice(0,10)
const dailyLevel=date=>((Date.parse(date)/86400000*47)%120+120)%120
const dayLabel=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})
let daily='',clock=null,lastTap=null,hold,hintIndex=null,hintStage=0
data.best??={}
const gameKey=()=>daily||String(l)
const complete=()=>g.p.every(p=>p.in)
const duration=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')
function pause(){
 if(clock!==null){g.ms+=performance.now()-clock;clock=null;save()}
}
function resume(){
 if(clock===null&&g?.started&&!complete()&&!document.hidden&&!modal.open)clock=performance.now()
}
function stats(){
 const elapsed=g.ms+(clock===null?0:performance.now()-clock)
 $('stats').textContent=duration(elapsed)+' · '+g.moves+' move'+(g.moves===1?'':'s')
 const best=data.best[gameKey()]
 $('best').textContent=best?'Best '+duration(best.ms)+' · '+best.moves+' move'+(best.moves===1?'':'s'):''
 $('daily').textContent=daily?'Back to levels':'Daily'+(data.games[today()]?.p.every(p=>p.in)?' ✓':'')
 $('daily').setAttribute('aria-pressed',String(!!daily))
}
function begin(){g.started=true;resume()}
setInterval(()=>{if(clock!==null){stats();if(performance.now()-clock>10000){pause();resume()}}},500)
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume())
window.addEventListener('pagehide',pause)
window.addEventListener('pageshow',resume)
modal.addEventListener('close',resume)
document.head.insertAdjacentHTML('beforeend',`<style>
#tools{display:flex;align-items:center;gap:12px;padding:8px 24px;border-bottom:1px solid var(--line);font-size:14px;font-variant-numeric:tabular-nums}
#tools button{font-size:inherit;height:34px;padding:0 12px;border-radius:20px;gap:6px}
#tools svg{width:16px;height:16px}
#stats{font-weight:600;white-space:nowrap}#best{color:#607569;font-size:13px}
#daily{margin-left:auto;color:var(--green);background:#eff8ed;border-color:#daebda}
#daily[aria-pressed=true]{background:var(--green);color:white}
#ghost{filter:drop-shadow(0 10px 7px #122c3155);opacity:.97}
#board g[data-id],.slot{-webkit-touch-callout:none;touch-action:none}
#shareURL{width:100%;padding:10px;font:inherit;user-select:text}
@media(max-width:750px){#tools{padding:6px 12px;font-size:12px;gap:6px;flex-wrap:wrap}#tools button{height:31px;padding:0 9px}#best:not(:empty){order:4;flex-basis:100%;font-size:11px}#tools #share{font-size:0;gap:0}#daily svg{display:none}}
</style>`)
icons.share='M9 8H5V21H19V8H15M12 14V2M8 6L12 2L16 6'
document.querySelector('nav').insertAdjacentHTML('afterend',`<div id="tools"><span id="stats"></span><span id="best"></span><button id="daily"></button><button id="share" aria-label="Share challenge">${icon('share')}Share</button></div>`)
$('daily').onclick=()=>daily?start(data.l):openDay(today())
function openDay(d){start(dailyLevel(d),false,d)}
function route(){
 const hash=location.hash.slice(1)
 if(/^daily=\d{4}-\d\d-\d\d$/.test(hash)){
  const d=hash.slice(6)
  if(Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d)return openDay(d)
 }
 const n=/^level=\d+$/.test(hash)?Number(hash.slice(6)):0
 start(n>=1&&n<=120?n-1:data.l)
}
window.addEventListener('hashchange',route)
$('share').onclick=async()=>{
 const url=location.href
 try{
  if(navigator.share){await navigator.share({title:'Heart Fit',url});return}
  await navigator.clipboard.writeText(url);note('Challenge link copied')
 }catch(e){
  if(e.name==='AbortError')return
  show('Share challenge','<p>Copy this link to share the puzzle.</p><input id="shareURL" readonly aria-label="Challenge link">')
  $('shareURL').value=url;$('shareURL').select()
 }
}
function buzz(){if(data.sound)navigator.vibrate?.(12)}

// Keep storage and serialization off the pointer path. Flush before leaving.
let pendingSave
function save(){
 clearTimeout(pendingSave)
 pendingSave=setTimeout(flush,150)
}
function flush(){
 clearTimeout(pendingSave)
 pendingSave=null
 if(!daily)data.l=l
 for(let k in data.games)if(k!==gameKey())data.games[k].history=data.games[k].history.slice(-3)
 localStorage.setItem('heartfitHalf1',JSON.stringify(data))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&pendingSave)flush()})
window.addEventListener?.('pagehide',()=>{if(pendingSave)flush()})
function tone(freq=440){
 if(!data.sound||!window.AudioContext)return
 audio??=new AudioContext();let a=audio.createOscillator(),v=audio.createGain();a.connect(v);v.connect(audio.destination);a.frequency.value=freq;v.gain.value=.065;v.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.18);a.start();a.stop(audio.currentTime+.19)
}
function note(s){clearTimeout(tm);$('toast').textContent=s;tm=setTimeout(()=>$('toast').textContent='',2500)}

function start(n,reset=false,date=""){
 if(!Number.isInteger(n)||n<0||n>=solutions.length)return
 pause()
 if(drag)end({type:'pointercancel',pointerId:drag.id})
 daily=date;l=n;sel=null;lastTap=null
 if(!daily)data.l=l
 history.replaceState(null,'',daily?'#daily='+daily:'#level='+(l+1))
 const id=gameKey()
 const oldDays=Object.keys(data.games).filter(k=>k.includes('-')&&k!==id).sort()
 for(const day of oldDays.slice(0,-29))delete data.games[day]
 note('');modal.close()
 if(reset||!data.games[id])data.games[id]={p:solutions[l].map((q,i)=>({q:fixed().includes(i)?q:initial(i),in:fixed().includes(i)})),history:[]}
 g=data.games[id]
 g.legacy??=g.ms==null&&(!!g.history.length||g.p.some((p,i)=>p.in&&!fixed().includes(i)))
 g.moves??=g.history.length;g.ms??=0
 if(g.legacy)g.started=true
 displayed=-1;render();resume()
}
const order=[0,2,3,5,6,9,1,4,7,8]
const slots=[],layers=[],drawn=[]
let displayed=-1,frame=0,lastPointer,previewKey=''
board.innerHTML=base+solutions[0].map((_,i)=>'<g id="layer'+i+'"></g>').join('')+'<g id="guide" pointer-events="none" opacity=".62"></g>'
const overlay=$('guide')
function select(i){
 hintIndex=null;hintStage=0
 sel=i
 if(frame){cancelAnimationFrame(frame);frame=0}
 overlay.onpointerdown=null
 overlay.setAttribute('pointer-events','none')
 guide(null)
 board.classList.toggle('pick',i!=null)
 for(const j of order){
  const slot=slots[j]
  if(slot)slot.className='slot'+(j===i?' selected':'')
  layers[j].style.filter='drop-shadow(0 2px 1.35px #112c3326)'+(j===i?' brightness(1.14)':'')
 }
}
function render(){
 stats()
 save()
 if(displayed!==l){
  displayed=l;drawn.length=0
  $('level').textContent=daily?dayLabel(daily):'Level '+String(l+1).padStart(2,'0')
  $('difficulty').textContent=tiers[Math.floor(l/24)]
  $('prev').disabled=!!daily||!l;$('next').disabled=!!daily||l===119
  tray.innerHTML='';tray.dataset.n=10-fixed().length
  for(const i of order){
   const layer=layers[i]=$('layer'+i)
   slots[i]=null
   if(fixed().includes(i)){delete layer.dataset.id;continue}
   const b=slots[i]=document.createElement('button')
   b.dataset.id=i;b.setAttribute('aria-label',names[i]+' piece')
   b.onclick=e=>{if(!e.detail&&!b.disabled){select(i);begin()}}
   tray.append(b)
  }
 }
 $('sound').innerHTML=icon(data.sound?'on':'off')
 $('undo').disabled=!g.history.length
 $('count').textContent=g.p.filter(p=>!p.in).length+' left'
 for(const i of order){
  const p=g.p[i],b=slots[i],layer=layers[i]
  const signature=String(p.in)+p.q.join('|')
  if(drawn[i]===signature)continue
  drawn[i]=signature
  layer.innerHTML=p.in?gem(p.q,i,!b,true):''
  if(!b)continue
  if(p.in)layer.dataset.id=i
  else delete layer.dataset.id
  b.disabled=p.in
  let w=size(p.q,0)*50,h=size(p.q,1)*50,d=Math.max(w,h,150)+14
  b.innerHTML=p.in?'✓':`<svg viewBox="${(w-d)/2} ${(h-d)/2} ${d} ${d}"><g style="filter:drop-shadow(0 3px 2px #2039321c)">${gem(p.q,i)}</g></svg>`
 }
 select(sel)
}
function record(){begin();g.moves++;lastTap=null;g.history.push(structuredClone(g.p));if(g.history.length>24)g.history.shift()}
function fits(q,i){
 let free=new Map(valid)
 g.p.forEach((p,j)=>{if(j!==i&&p.in)for(let t of p.q)free.set(key(t),free.get(key(t))&~t[2])})
 return q.every(t=>[3,6,9,12,15].includes(t[2])&&t[0]>=0&&t[0]<9&&(free.get(key(t))&t[2])===t[2])
}
function place(q,i){
 if(!fits(q,i)||complete())return
 if(g.p[i].in&&same(q,g.p[i].q)){select(null);return}
 record();g.p[i]={q,in:true};sel=null;note('');tone(590);buzz();render()
 if(g.p.every(p=>p.in)){
 pause()
 if(!daily&&!data.done.includes(l))data.done.push(l)
 if(!g.legacy&&!g.helped){
  const best=data.best[gameKey()]
  data.best[gameKey()]={ms:Math.min(g.ms,best?.ms??Infinity),moves:Math.min(g.moves,best?.moves??Infinity)}
 }
 stats();save()
 setTimeout(()=>tone(740),100);setTimeout(()=>tone(880),200)
 show('Heart complete!',`<p>${daily?'Daily challenge · '+dayLabel(daily):'Level '+(l+1)+' · '+data.done.length+' of 120 completed'}</p><p><strong>${$('stats').textContent}</strong>${g.helped?' · With hints':g.legacy?' · Resumed game':''}</p><p>${$('best').textContent}</p><button class="primary" id="advance">${daily?'Back to levels':l===119?'All levels':'Next level'}</button>`)
 $('advance').onclick=()=>daily?start(data.l):l===119?levels():start(l+1)
 }
}
function transform(f){
 if(drag&&!drag.held)return
 if(sel==null){note('Select a piece first');return}
 let p=g.p[sel],q=turn(p.q,f);record()
 if(p.in){let a=shift(q,min(p.q,0),min(p.q,1));if(fits(a,sel))q=a;else p.in=false}
 const hinted=hintIndex===sel
 p.q=q;tone(400);render()
 if(hinted){hintIndex=sel;hintStage=1}
}
function pointer(e){
 let r=board.getBoundingClientRect(),s=r.width/9
 return [(e.clientX-r.left)/s,(e.clientY-r.top)/s,s]
}
function target(x,y,i,ox,oy){
 let q=norm(g.p[i].q),a=[]
 let dx=x%1-.5,dy=y%1-.5,d=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0)
 for(let [u,v,m] of q){
 if(!(m>>d&1)&&Math.hypot(dx,dy)>.12)continue
 let t=shift(q,Math.floor(x)-u,Math.floor(y)-v)
 if(fits(t,i))a.push([Math.hypot(u-ox,v-oy),t])
 }
 return a.sort((a,b)=>a[0]-b[0])[0]?.[1]
}
// Reuse the same preview as it snaps from one square to another.
function guide(q,i){
 if(!q){
  if(previewKey){overlay.innerHTML='';previewKey=''}
  return
 }
 const local=norm(q),id=i+':'+local.join('|')
 if(id!==previewKey){overlay.innerHTML=gem(local,i);previewKey=id}
 const pos='translate('+min(q,0)*50+' '+min(q,1)*50+')'
 if(overlay.getAttribute('transform')!==pos)overlay.setAttribute('transform',pos)
}
document.addEventListener('pointerdown',e=>{
 if(e.button||drag||modal.open||!e.isPrimary)return
 let b=e.target.closest('[data-id]'),[x,y,s]=pointer(e)
 if(b&&!b.disabled){
 if(complete()){note('Reset to play again');return}
 let i=+b.dataset.id,p=g.p[i],q=norm(p.q),ox=Math.floor(x)-min(p.q,0),oy=Math.floor(y)-min(p.q,1)
 if(!p.in){
 let r=b.querySelector('svg').getBoundingClientRect(),u=(Math.max(size(q,0),size(q,1),3)+.28)/Math.min(r.width,r.height)
 ox=(e.clientX-r.left-r.width/2)*u+(size(q,0)-1)/2;oy=(e.clientY-r.top-r.height/2)*u+(size(q,1)-1)/2
 }
 let [a,c]=q.slice().sort(([j,k],[m,n])=>Math.hypot(j-ox,k-oy)-Math.hypot(m-ox,n-oy))[0]
 document.body.setPointerCapture(e.pointerId);drag={id:e.pointerId,i,a,c,q,source:b,x:e.clientX,y:e.clientY};select(i);begin()
 hold=setTimeout(()=>{
  if(!drag||drag.el)return
  drag.held=true;transform(true);buzz()
 },520)
 return
 }
 if(board.contains(e.target)&&sel!=null){if($('guide').onpointerdown)return
 let q=norm(g.p[sel].q),t=target(x,y,sel,(size(q,0)-1)/2,(size(q,1)-1)/2)
 if(t)place(t,sel);else note('Try another spot or rotate the piece')
 }
})
document.addEventListener('pointermove',e=>{
 if(drag?drag.id!==e.pointerId:sel==null||e.pointerType!=='mouse'||overlay.onpointerdown)return
 lastPointer=e
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;move(lastPointer)})
})
function move(e){
 let [x,y,s]=pointer(e)
 if(!drag){if($('guide').onpointerdown)return;if(sel!=null&&e.pointerType=='mouse'){let q=norm(g.p[sel].q);guide(target(x,y,sel,(size(q,0)-1)/2,(size(q,1)-1)/2),sel)}return}
 if(drag.id!=e.pointerId||drag.held)return
 let {i,a,c,q}=drag
 if(!drag.el){
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
 clearTimeout(hold);lastTap=null
 document.body.insertAdjacentHTML('beforeend',`<svg id="ghost" width="${s*size(q,0)}" height="${s*size(q,1)}" viewBox="0 0 ${50*size(q,0)} ${50*size(q,1)}">${gem(q,i)}</svg>`)
 drag.el=$('ghost');drag.source.style.opacity=.22
 }
 // Rank translations by distance to the grabbed cell. Never change orientation.
 const dx=x-a-.5,dy=y-c-.5
 let best=.87,t=null
 for(let u=Math.ceil(dx-best);u<=dx+.87;u++){
  for(let v=Math.ceil(dy-.87);v<=dy+.87;v++){
   const distance=Math.hypot(u-dx,v-dy)
   if(distance>best)continue
   const candidate=shift(q,u,v)
   if(fits(candidate,i)){best=distance;t=candidate}
  }
 }
 drag.t=t;guide(t,i)
 const left=t?min(t,0):dx,top=t?min(t,1):dy
 drag.el.style.opacity=t?'.66':'.97'
 drag.el.style.transform='translate3d('+(e.clientX+(left-x)*s)+'px,'+(e.clientY+(top-y)*s)+'px,0)'

}
function end(e){
 if(!drag||drag.id!=e.pointerId)return
 if(frame){cancelAnimationFrame(frame);frame=0}
 // Resolve a quick release even if the frame callback has not run yet.
 if(e.type==='pointerup')move(e)
 drag.source.style.opacity=''
 clearTimeout(hold)
 let {el,t,i,held}=drag;drag=null
 if(!el){
  if(e.type==='pointerup'&&!held){
   const now=performance.now()
   if(lastTap?.i===i&&now-lastTap.time<320)transform(false)
   else lastTap={i,time:now}
  }
  return
 }
 el.remove()
 if(e.type=='pointerup'){
 if(t){place(t,i);return}
 if(g.p[i].in&&document.querySelector('.side').contains(document.elementFromPoint(e.clientX,e.clientY))){record();g.p[i]={in:false,q:norm(g.p[i].q)}}
 else note('That piece doesn’t fit there')
 }
 render()
}
document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-id]'))e.preventDefault()})
document.addEventListener('lostpointercapture',end)
function same(q,r){return q.length===r.length&&q.every(t=>r.some(u=>key(u)===key(t)&&t[2]===u[2]))}
$('hint').onclick=()=>{
 const answer=solutions[l]
 if(complete()){note('Heart complete!');return}
 begin();g.helped=true;save()
 const wrong=g.p.findIndex((p,i)=>p.in&&!same(p.q,answer[i]))
 if(wrong>=0){
 select(wrong);note(names[wrong]+' is in a different spot in my solution. Try moving it.');return
 }
 let i=sel!=null&&!g.p[sel].in?sel:g.p.findIndex(p=>!p.in)
 if(i<0){note('Heart complete!');return}
 const stage=hintIndex===i?hintStage+1:1
 select(i);hintIndex=i;hintStage=stage
 const q=answer[i]
 if(stage===1){
  const centre=k=>q.reduce((n,t)=>n+t[k],0)/q.length
  const area=(centre(1)<2?'top':centre(1)>4?'bottom':'middle')+' '+(centre(0)<3?'left':centre(0)>5?'right':'centre')
  note(names[i]+' · Try the '+area+'. Tap Hint for orientation.');return
 }
 if(stage===2){
  let r=norm(g.p[i].q),goal=norm(q)
  for(const flip of [false,true]){
   if(flip)r=turn(r,true)
   for(let n=0;n<4;n++){
    if(same(r,goal)){
     const steps=[flip?'Flip':'',n?'Rotate × '+n:''].filter(Boolean).join(', then ')
     note((steps||'Orientation is right')+'. Tap Hint to reveal the spot.');return
    }
    r=turn(r,false)
   }
  }
 }
 guide(answer[i],i);note('Tap the highlighted shape to place it')
 $('guide').setAttribute('pointer-events','all')
 $('guide').onpointerdown=e=>{e.stopPropagation();place(answer[i],i)}
}
function show(title,html){pause();$('heading').textContent=title;$('content').innerHTML=html;if(!modal.open)modal.showModal()}
function levels(tier=Math.floor(l/24)){
 show('Choose a level',`<p>${data.done.length} of 120 completed</p><div class="row groups"><button id="lower" class="icon" aria-label="Previous tier" ${tier?'':'disabled'}>${icon('left')}</button><b>${tiers[tier]} · ${1+tier*24}–${24+tier*24}</b><button id="higher" class="icon" aria-label="Next tier" ${tier===4?'disabled':''}>${icon('right')}</button></div><div id="levels">`+Array.from({length:24},(_,j)=>{
 let i=tier*24+j
 return `<button class="${i===l?'current ':''}${data.done.includes(i)?'done':''}">${i+1}${data.done.includes(i)?' ✓':''}</button>`
 }).join('')+'</div>')
 $('lower').onclick=()=>levels(tier-1);$('higher').onclick=()=>levels(tier+1)
 Array.from($('levels').children).forEach((b,i)=>b.onclick=()=>start(i+tier*24))
}
$('list').onclick=()=>levels();$('closeBtn').onclick=()=>modal.close()
$('help').onclick=()=>show('How to play','<p>Fill the heart around the locked gems. A gem covers either a whole square or a diagonal half. Two matching halves can share a square.</p><p>Drag a piece onto the board, or select it and tap an empty space. Rotate or flip it to line up the diagonals.</p><p>Drag a piece back to the tray to remove it. Double-tap to rotate or hold to flip. Sound also controls vibration where supported.</p><p>Tap Hint for a region, then orientation, then the exact spot. Daily rotates at midnight UTC. Share sends just the puzzle.</p><p>Each placement, rotation, flip, removal or undo counts as a move. Fastest time and fewest moves are saved separately on this device for fresh, unassisted games.</p><p>Difficulty is estimated from forced moves, choices and how far ahead you need to look.</p><p>Keyboard shortcuts · R to rotate, F to flip, Z to undo.</p>')
$('prev').onclick=()=>start(l-1);$('next').onclick=()=>start(l+1)
$('rotate').onclick=()=>transform(false);$('flip').onclick=()=>transform(true)
$('undo').onclick=()=>{if(g.history.length){if(complete())g.legacy=true;g.p=g.history.pop();g.moves++;begin();sel=null;note('');render()}}
$('reset').onclick=()=>{if(!g.history.length&&!g.moves&&!g.helped&&!complete()){start(l,true,daily);return}show('Reset level?','<p>Clear your moves on this level?</p><button class=primary id=confirmReset>Reset level</button>');$('confirmReset').onclick=()=>start(l,true,daily)}
$('sound').onclick=()=>{data.sound=!data.sound;render();tone()}
document.addEventListener('keydown',e=>{if(modal.open||drag||e.metaKey||e.ctrlKey)return;let b={r:'rotate',f:'flip',z:'undo'}[e.key.toLowerCase()];if(b)$(b).click()})
route()

