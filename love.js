const $=s=>document.querySelector(s),c=$('canvas'),g=c.getContext('2d'),img=new Image(),btn=$('button'),hint=$('span')
let W,H,w,h,start,ax=0,ay=0,az=0,drag
function size(){
 W=innerWidth;H=innerHeight;w=Math.min(W*.9,H*.48,600);h=w*4/3
 let d=Math.min(devicePixelRatio,2.5)
 c.width=W*d;c.height=H*d;c.style.width=W+'px';c.style.height=H+'px';g.setTransform(d,0,0,d,W*d/2,H*d/2)
}
onresize=size;size()
const stars=Array.from({length:160},()=>[Math.random()-.5,Math.random()-.5,Math.random()*6])
const smooth=v=>(v=Math.max(0,Math.min(1,v)),v*v*(3-2*v))
const mix=(a,b,t)=>a+(b-a)*t
let zoom=1,dx=0,dy=0,moved=0
function clampPan(){
 dx=Math.max(-w*(zoom-1)/2,Math.min(w*(zoom-1)/2,dx))
 dy=Math.max(-h*(zoom-1)/2,Math.min(h*(zoom-1)/2,dy))
}
let state='locked',snapTime,round=0
const guide=$('#guide'),fill=$('#fill'),direction=$('#direction')
const clamp=n=>Math.max(-1.25,Math.min(1.25,n))
function turn(x,y){
 if(state!=='playing')return
 ax=clamp(ax+y);ay=clamp(ay+x)
 const distance=Math.hypot(ax,ay)
 const horizontal=Math.abs(ay)>Math.abs(ax)
 const arrow=horizontal?(ay>0?'← Влево':'Вправо →'):(ax>0?'↑ Вверх':'↓ Вниз')
 direction.textContent=arrow+'　·　'+(distance<.42?'Почти получилось!':'Поверни слова')
 fill.style.width=(100*Math.max(.04,1-distance/1.85))+'%'
 if(distance<=.14){
  state='aligning';snapTime=performance.now()
  guide.hidden=hint.hidden=true
 }
}
c.onpointerdown=e=>{
 if(drag||!e.isPrimary)return
 drag=e;moved=0;c.setPointerCapture(e.pointerId)
}
c.onpointermove=e=>{
 if(!drag||drag.pointerId!==e.pointerId)return
 const x=e.clientX-drag.clientX,y=e.clientY-drag.clientY
 moved+=Math.hypot(x,y);drag=e
 if(state==='playing')turn(x*2.35/w,y*2.35/w)
 else if(state==='done'&&zoom>1){dx+=x;dy+=y;clampPan();frame(performance.now())}
}
c.onpointercancel=c.onlostpointercapture=e=>{if(drag?.pointerId===e.pointerId)drag=null}
c.onpointerup=e=>{
 if(!drag||drag.pointerId!==e.pointerId)return
 if(state==='done'&&moved<8){
 zoom=zoom===1?6:1
 dx=(W/2-e.clientX)*(zoom-1);dy=(H/2-e.clientY)*(zoom-1)
 clampPan();frame(performance.now())
 }
 drag=null
}
addEventListener('keydown',e=>{
 const delta={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowDown:[0,.1],ArrowUp:[0,-.1]}[e.key]
 if(delta&&state==='playing'){e.preventDefault();turn(...delta)}
})
const N=20,M=120,points=[],atlas=document.createElement('canvas'),tw=108,th=24
img.onload=()=>{
 const a=document.createElement('canvas');a.width=N*10;a.height=M
 const b=a.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(img,0,0,a.width,M)
 const pixels=b.getImageData(0,0,a.width,M).data
 atlas.width=tw*N;atlas.height=th*M
 const ink=atlas.getContext('2d')
 ink.font='900 23px Arial';ink.textAlign='center'
 const phrase='I love you'
 const scale=(tw-4)/ink.measureText(phrase).width
 ink.scale(scale,1)
 for(let i=0;i<N*M;i++){
 const u=(i*521%(N*M))/(N*M),angle=u*35,r=.05+.44*u
 const sx=i%N*tw,sy=Math.floor(i/N)*th
 let left=(sx+2)/scale
 for(let j=0;j<phrase.length;j++){
 const ch=phrase[j],width=ink.measureText(ch).width
 const k=4*(10*i+j)
 const tone=v=>Math.min(255,Math.round(255*Math.pow(v/255,.83)*1.13))
 ink.fillStyle='rgb('+[tone(pixels[k]),tone(pixels[k+1]),tone(pixels[k+2])].join(',')+')'
 ink.fillText(ch,left+width/2,sy+18)
 left+=width
 }
 points.push({x:r*Math.cos(angle),y:r*Math.sin(angle),z:(u-.5)*.8,X:(i%N+.5)/N-.5,Y:((i/N|0)+.5)/M-.5,sx,sy,u})
 }
 URL.revokeObjectURL(img.src)
 replay()
}
const title=$('header')
function replay(){
 title.classList.remove('finale')
 title.textContent='Для тебя ♡'
 zoom=1;dx=dy=0;drag=null
 hint.textContent='Веди пальцем или мышью по стрелке'
 start=performance.now();ax=round%2?-.68:.68;ay=round%3?1:-1;round++
 state='playing';btn.hidden=true;hint.hidden=guide.hidden=false
 turn(0,0);requestAnimationFrame(frame)
}
btn.onclick=replay
function frame(now){
 const t=(now-start)/1000
 const f=state==='done'?1:state==='aligning'?smooth((now-snapTime)/850):0
 const distance=Math.hypot(ax,ay)
 const progress=mix(.88*(1-smooth(distance/1.45)),1,f)
 g.clearRect(-W/2,-H/2,W,H)
 g.fillStyle='#ffbbdf'
 for(let [x,y,a] of stars){g.globalAlpha=.4+.3*Math.sin(a+t);g.fillRect(x*W,y*H,1+a/5,1+a/5)}
 let A=ax*(1-f),B=ay*(1-f),C=.65*B-.45*A
 let ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B),cc=Math.cos(C),sc=Math.sin(C)
 if(f<1){
 g.textAlign='center';g.textBaseline='middle';g.font='600 32px Arial'
 let extra=smooth((progress-.12)/.65)
 for(let [i,o] of points.entries()){
 let main=i%25===0
 if(!main&&!extra)continue
 let y=o.y*ca-o.z*sa,z=o.y*sa+o.z*ca,x=o.x*cb+z*sb
 z=z*cb-o.x*sb
 let s=1/(1.32-z),q=progress-.32*o.u*progress*(1-progress)
 let X=mix((x*cc-y*sc)*s,o.X,q)*w,Y=mix((y*cc+x*sc)*s*w,o.Y*h,q)
 g.save();g.translate(X,Y);g.rotate(.26*Math.sin(C+o.u*6)*(1-q))
 const dw=mix((main?.14:.064)*s*w,w/N,q),dh=mix((main?.031:.014)*s*w,h/M,q)
 const alpha=(main?1:extra)*mix(Math.min(1,.24+s*.62),1,q),color=smooth((q-.38)/.52)
 if(color<1){
 g.globalAlpha=alpha*(1-color)
 g.scale(dw/149,dh/32)
 g.fillStyle=z>.22?'#ffe3f7':'#ff68be'
 if(main){g.shadowColor='#ff228e';g.shadowBlur=9}
 g.fillText('I love you',0,0,148)
 g.scale(149/dw,32/dh);g.shadowBlur=0
 }
 if(color>0){
 g.globalAlpha=alpha*color
 g.drawImage(atlas,o.sx,o.sy,tw,th,-dw/2,-dh/2,dw,dh)
 }
 g.restore()
 }}

 if(f<1)requestAnimationFrame(frame)
 else{
 g.globalAlpha=1;g.save();g.beginPath();g.rect(-w/2,-h/2,w,h);g.clip()
 g.imageSmoothingQuality='high'
 g.drawImage(atlas,dx-w*zoom/2,dy-h*zoom/2,w*zoom,h*zoom)
 g.restore()
 if(btn.hidden){
  state='done';hint.hidden=false;drag=null
  title.textContent='Я тя люблю'
  title.classList.add('finale')
 }
 btn.hidden=false
 hint.textContent=zoom===1?'Коснись портрета, чтобы приблизить':'Проведи пальцем · Коснись, чтобы отдалить'
 }
}
addEventListener('resize',()=>{if(!btn.hidden)frame(performance.now())})
async function unlock(word,data){
 const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(word.trim().toLowerCase()),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:data.slice(0,16),iterations:600000},raw,{name:'AES-GCM',length:256},false,['decrypt'])
 return crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(16,28)},key,data.slice(28))
}
$('form').onsubmit=async e=>{
 e.preventDefault()
 let submit=$('form button'),msg=$('output')
 submit.disabled=true;msg.value='Открываю…'
 try{
 const res=await fetch('star.bin')
 if(!res.ok)throw Error()
 const bytes=await unlock($('input').value,await res.arrayBuffer())
 img.src=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}))
 $('form').remove();$('header').hidden=$('footer').hidden=false
 }catch(err){msg.value=err.name==='OperationError'?'Попробуй ещё раз ♡':'Проверь соединение и повтори';submit.disabled=false}
}
