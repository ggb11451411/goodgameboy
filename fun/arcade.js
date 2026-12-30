'use strict'
// Shared playfield in logical points. Each touch keeps its own seat until release.
let c,el,inputs=new Map(),keys={},fx=[],hudKey='',fieldW=360,fieldH=560
const tau=Math.PI*2,hyp=Math.hypot,other=p=>1-p
const multi=['ice','pong','fuse','guard','mole','drift','coil'],stitched=['ice','pong','coil','drift','guard']
function clearControls(){
 keys={};inputs.clear()
 if(S&&id==='pin')S.hold=[false,false]
 if(S&&id==='pool'){S.pull=null;S.anchor=null}
 if(S&&id==='drift')S.tilt=[[0,0],[0,0]]
}
function initCanvas(){
 stage('<canvas id="field" width="720" height="1120"></canvas>')
 surfaceCache=null; arcadeLocal={};el=$('field');c=el.getContext('2d');fx=[];hudKey='';clearControls();fit()
 el.onpointerdown=e=>{
  unlock();e.preventDefault()
  if(paused||S.end)return
  const [x,y]=coord(e)
  const a=id==='pin'?(x>=180?1:0):online()?me():id==='pool'?S.turn:bot()&&id==='drift'?0:y<280?1:0
  if(a===1&&bot()&&!['pin','guard'].includes(id))return
  if(online()&&multi.includes(id)&&!room.split&&a!==(y<280?1:0))return
  if([...inputs.values()].some(v=>v.a===a)&&!['mole','guard'].includes(id)&&!G.chords)return
  const offset=id==='ice'&&e.pointerType==='touch'?(a?18:-18):0
  el.setPointerCapture(e.pointerId);inputs.set(e.pointerId,{x,y,a,px:x,py:y,offset})
  control(a,'down',x,y+offset)
 }
 el.onpointermove=e=>{
  const v=inputs.get(e.pointerId);if(!v||paused)return
  const [x,y]=coord(e);v.px=x;v.py=y
  if(id==='coil'||id==='drift'){
   if(id==='coil'&&hyp(x-v.x,y-v.y)<12)return
   control(v.a,'delta',x-v.x,y-v.y)
   if(id==='coil'){v.x=x;v.y=y}
  }else control(v.a,'move',x,y+v.offset)
 }
 el.onpointercancel=el.onlostpointercapture=el.onpointerup=e=>{
  const v=inputs.get(e.pointerId);if(!v)return
  inputs.delete(e.pointerId)
  control(v.a,e.type==='pointerup'?'up':'cancel',v.px,v.py)
 }
}
// On separate devices each player gets the near edge. Shared physical
// tables retain their fixed top/bottom positions and a single coordinate space.
function nearEdge(){return guest()&&!room.split&&multi.includes(id)&&!G.quick}
function fit(){
 if(!S||!G.draw||!el)return
 const split=room?.split&&stitched.includes(id),h=split?280:560
 const dpr=Math.min(3,devicePixelRatio||1)
 const land=innerHeight<=480&&innerWidth>innerHeight
 const usable=innerHeight-(land?24:Math.max(137,$('stage').getBoundingClientRect().top+48))
 const w=Math.max(130,Math.min($('stage').clientWidth||360,usable*360/h,split?760:525))
 el.style.width=w+'px';el.width=Math.round(w*dpr);el.height=Math.round(w*dpr*h/360)
 c.setTransform(el.width/360,0,0,el.height/h,0,split&&!guest()?-el.height:0)
 if(nearEdge()){c.translate(360,560);c.rotate(Math.PI)}
}
addEventListener('resize',fit)
function coord(e){let b=el.getBoundingClientRect(),split=room?.split&&stitched.includes(id)
 const y=(e.clientY-b.top)*(split?280:560)/b.height+(split&&!guest()?280:0)
 const x=(e.clientX-b.left)*360/b.width
 return nearEdge()?[360-x,560-y]:[x,G.mapY?G.mapY(y):y]}
function control(a,k,x,y){
 if(!S||paused||S.end||!G.input)return
 if(guest())sendMove({a,k,x,y})
 else G.input(a,k,x,y)
}
const binds={ArrowLeft:[0,-1,0],ArrowRight:[0,1,0],ArrowUp:[0,0,-1],ArrowDown:[0,0,1],KeyA:[1,-1,0],KeyD:[1,1,0],KeyW:[1,0,-1],KeyS:[1,0,1]}
addEventListener('keydown',e=>{
 if(!S||!G.draw||G.quick||paused||S.end||e.repeat)return
 if(!binds[e.code]&&!['Space','KeyQ'].includes(e.code))return
 e.preventDefault();unlock()
 let [a,x,y]=binds[e.code]||[+(e.code==='KeyQ'),0,0]
 if(id==='pin')a=+(x>0)
 else if(online())a=me()
 else if(a&&bot())return
 if(nearEdge()){x=-x;y=-y}
 keys[e.code]=[a,x,y]
 if(id==='coil')control(a,'delta',x*60,y*60)
 if(id==='drift')tiltKeys(a)
 if(id==='pin'||id==='fuse')control(a,'down',0,0)
})
function tiltKeys(a){
 let dx=0,dy=0
 for(const [player,x,y] of Object.values(keys))if(player===a){dx+=x;dy+=y}
 control(a,dx||dy?'delta':'up',dx*60,dy*60)
}
addEventListener('keyup',e=>{
 const v=keys[e.code];delete keys[e.code]
 if(!v||!S)return
 if(id==='drift')tiltKeys(v[0])
 if(id==='pin'&&!Object.values(keys).some(k=>k[0]===v[0]))control(v[0],'up',0,0)
})
function line(x,y,X,Y,w,color){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function rect(x,y,w,h,col,r=5){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(x,y,r,col){c.beginPath();c.fillStyle=col;c.arc(x,y,r,0,tau);c.fill()}
function ring(x,y,r,col,w=2,start=0,end=tau){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,start,end);c.stroke()}
function label(str,x,y,size=17,col='#fff8ef',rot=false){c.save();c.translate(x,y);if(rot)c.rotate(Math.PI);c.font='900 '+size+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(str,0,0,342);c.restore()}
function orb(x,y,r,col){
 dot(x,y+2,r,'#07092475');dot(x,y,r,col)
 const g=c.createRadialGradient(x-r*.3,y-r*.45,0,x,y,r)
 g.addColorStop(0,'#ffffff8c');g.addColorStop(.52,'#ffffff00');g.addColorStop(1,'#070c234a');dot(x,y,r,g)
 dot(x-r*.34,y-r*.46,r*.15,'#ffffffba')
}
function sparks(x,y,col,n=9){
 if(predicting||fx.length>65)return
 for(let i=0;i<n;i++){let d=tau*i/n;fx.push([x,y,Math.cos(d)*(35+rand(80)),Math.sin(d)*(35+rand(80)),S.tick,col])}
}
// Static layers stay out of the snapshots. Cache a single playfield at
// the current screen density, including on a split pair of screens.
let surfaceCache,arcadeLocal={}
function printLayer(draw,key=''){
 const w=Math.min(1080,el.width),h=Math.round(w*560/360)
 const k=[id,w,key,+en,+bot(),+!!cup].join('/')
 if(surfaceCache?.k!==k){
  const plate=document.createElement('canvas'),old=c
  plate.width=w;plate.height=h;c=plate.getContext('2d')
  c.scale(w/360,h/560)
  try{draw();surfaceCache={k,plate}}finally{c=old}
 }
 c.drawImage(surfaceCache.plate,0,0,360,560)
}
function dye(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function wash(x,y,u,v,...colors){return dye(c.createLinearGradient(x,y,u,v),colors)}
function light(x,y,r,...colors){return dye(c.createRadialGradient(x,y,0,x,y,r),colors)}
function oval(x,y,w,h,col){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill()
}
function contour(x,y,w,h,col,r=5,l=1){
 c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()
}
function polygon(points,col){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
 c.closePath();c.fillStyle=col;c.fill()
}
function atSeat(p,draw){
 c.save()
 if(p){c.translate(360,560);c.rotate(Math.PI)}
 draw()
 c.restore()
}
function dust(n=5200,w=2,h=.65){
 let k=83
 const noise=()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296)
 for(let i=0;i<n;i++){
  c.fillStyle=i%2?'#04091b0d':'#ffffff0f'
  c.fillRect(noise()*360,noise()*560,w*noise(),h)
 }
}
function rivet(x,y,r=2.8){
 dot(x,y+.8,r+1,'#090e1e99');dot(x,y,r,wash(x,y-r,x,y+r,'#f5ffff','#718596','#364156'))
 line(x-1,y-1,x+1,y+1,1,'#152138')
}
function gleam(x,y,r,col){
 polygon([[x-r,y],[x-r*.18,y-r*.18],[x,y-r],[x+r*.18,y-r*.18],[x+r,y],[x+r*.18,y+r*.18],[x,y+r],[x-r*.18,y+r*.18]],col)
}
function jolt(x,y,col,level=1,soundHz=550){
 if(predicting)return
 sparks(x,y,col,Math.round(level*8))
 ping(soundHz,.044+.032*level,.015+.027*level)
 ping(soundHz*.36,.075+.025*level,.03*level)
 arcadeLocal.hit=[x,y,col,S.tick,level]
 if(room?.host)S.hit=[(S.hit?.[0]||0)+1,Math.round(x),Math.round(y),col,level,soundHz]
}
function finishFrame(){
 // Emit the last authoritative impact once on the guest, even if a
 // prediction-only step was first to see the collision.
 if(guest()&&Array.isArray(S.hit)){
  const [serial,x,y,col,level,hz]=S.hit
  if(Number.isSafeInteger(serial)&&serial!==arcadeLocal.heard&&[x,y,level,hz].every(Number.isFinite)&&/^#[0-9a-f]{6}$/i.test(col)){
   arcadeLocal.heard=serial
   jolt(x,y,col,clamp(level,.1,1.6),clamp(hz,120,1300))
  }
 }
 const impact=arcadeLocal.hit
 if(impact){
  const [x,y,col,at,v]=impact,q=clamp((S.tick-at)/240,0,1)
  if(q<1){
   c.save();c.globalAlpha=.72*(1-q);ring(x,y,9+32*q*v,col,3.2-2*q)
   c.restore()
  }
 }
 fx=fx.filter(v=>S.tick-v[4]<360&&S.tick>=v[4])
 for(let [x,y,u,v,at,col] of fx){
  const dt=(S.tick-at)/1000,r=1-dt/.36
  line(x+dt*u,y+dt*v,x+(dt+r*.042)*u,y+(dt+r*.042)*v,2.6*r,col)
 }
 if(S.delay>0){
  const paired=multi.includes(id)&&!bot(),showBoth=paired,dual=showBoth||id==='mole'||id==='fuse'
  function countdown(a){
   const y=dual?365:280,n=S.banner||Math.ceil(S.delay),col=colors[a]
   rect(117,y-24,126,49,'#02091855',19)
   rect(117,y-27,126,49,'#111b2ff2',19)
   contour(117,y-27,126,49,'#ffffff50',19,1)
   line(136,y+15,224,y+15,3,'#3e4c66')
   line(136,y+15,136+88*(S.delay%1),y+15,3,col)
   label(n,180,y-5,22,'#fff4df')
  }
  if(showBoth)atSeat(1,()=>countdown(1))
  countdown(0)
 }
}
function field(mid='',split=true,bg='#161e39'){
 const h=mid+S.score.join('_')+S.round;if(h!==hudKey){
  if(id==='pin'||id==='drift')$('score').innerHTML='<div class="bar"><b>'+S.score[0]+(id==='pin'?t(' 分',' pts'):' / 3')+'</b><span>'+mid+'</span><span>'+(id==='pin'?t('最高 ','Best ')+read('best.pin',0):t('落坑 ','Pits ')+S.score[1])+'</span></div>'
  else hud(mid)
  hudKey=h
 }
 if(!bg)return
 rect(0,0,360,560,bg,0)
 for(let y=10;y<560;y+=20)for(let x=10;x<360;x+=20)dot(x,y,.9,'#ffffff12')
 if(split){line(0,280,360,280,2,'#65759b66');rect(0,0,360,5,colors[1]);rect(0,555,360,5,colors[0])}
}
function rally(p,max,reset){
 if(predicting)return
 if(cup)max=Math.min(max,3)
 if(p>=0)S.score[p]++
 if(p>=0&&S.pads)jolt(S.ball.x,p?549:11,colors[p],1.56,794)
 S.delay=1;S.banner=p<0?t('平局','DRAW'):side(p)+' +1';S.round++;ping(p?400:700,.18)
 if(p>=0&&S.score[p]>=max)finish(p)
 else reset()
}
// Air hockey and spin rally use the same two-seat prediction protocol.
// A velocity-limited paddle and a damped surface component let players
// deflect a slow shot or load a fast one with a sweeping motion.
function serve(){
 if(room&&room.host){room.tape=[];room.line=null}
 S.pads=[{x:180,y:493,tx:180,ty:493},{x:180,y:67,tx:180,ty:67}]
 const sign=rand(2)?1:-1
 S.ball={x:180,y:280,vx:sign*(36+rand(56)),vy:(S.round%2?1:-1)*(id==='ice'?168:243)*(variant?1.23:1),spin:0,arc:0,hits:0}
 S.trail=[];S.next=0
}
function movePad(v,i,dt){
 if(!(dt>0))return [0,0]
 const dx=v.tx-v.x,dy=v.ty-v.y,d=hyp(dx,dy)||1
 const limit=i&&bot()?(id==='ice'?303:253)*(variant?1.15:1):1120
 const vel=Math.min(d/dt,limit),vx=dx*vel/d,vy=dy*vel/d
 v.x+=vx*dt;v.y+=vy*dt
 // Pointer events can arrive less frequently than physics steps.
 const k=1-Math.exp(-dt*31)
 v.swipe=(v.swipe||0)*(1-k)+vx*k
 return [vx,vy]
}
function puckContact(b,delta){
 const speed=hyp(b.vx,b.vy)||1,cos=Math.cos(delta),sin=Math.sin(delta)
 let x=b.vx*cos-b.vy*sin,y=b.vy*cos+b.vx*sin
 if(Math.abs(y)<speed*.14)y=(y<0?-1:1)*speed*.14
 const f=speed/hyp(x,y)
 b.vx=x*f;b.vy=y*f
}
function courtWall(b,minX,maxX){
 if(b.x>=minX&&b.x<=maxX)return
 const a=b.x<minX?1:-1
 b.x=clamp(b.x,minX,maxX)
 if(a*b.vx<0){
  b.vx*=-1;b.spin=(b.spin||0)*-.65
  if(Math.abs(b.vx)>55)jolt(b.x,b.y,id==='ice'?'#326a85':'#96dcff',.48,346)
 }
}
function rinkRail(b){
 const top=b.y<280,g=top?0:560,way=top?1:-1,dy=way*(b.y-g)
 if(dy>24)return
 const post=b.x<180?107:253
 const x=b.x-post,y=b.y-(g+9*way),d=hyp(x,y)||.01
 if(d<15&&dy>1){
  const nx=x/d,ny=y/d,j=b.vx*nx+b.vy*ny
  b.x=post+nx*15;b.y=g+9*way+ny*15
  if(j<0){b.vx-=1.94*j*nx;b.vy-=1.94*j*ny;jolt(b.x,b.y,'#d95232',.8,498)}
 }
 if(Math.abs(b.x-180)>=73&&way*(b.y-g)<19){
  b.y=g+way*19
  if(way*b.vy<0){b.vy=-b.vy*.98;jolt(b.x,b.y,'#346580',.5,370)}
 }
}
function runRival(b,ice){
 S.next=S.tick+87+rand(62)
 const v=S.pads[1],attack=ice&&b.y<218&&b.y>v.y-14
 let aim=b.x+b.vx*(attack?.055:.135)+rand(32)-16
 if(!ice&&b.vy<0){
  // Estimate an angled return, including side-board banks. Spin and
  // recent direction changes can still fool the opponent.
  const time=clamp((v.y-b.y)/b.vy,0,.49)
  const t=(b.x-16+b.vx*time+1312)%656
  aim=16+Math.min(t,656-t)+rand(39)-19
 }
 if(!attack&&b.vy>0&&b.y>215)aim=180+(b.x-180)*.3
 v.tx=clamp(aim,ice?34:46,ice?326:314)
 if(ice)v.ty=attack?clamp(b.y+12,46,246):57
}
function deckPaint(ice){
 if(ice){
  rect(0,0,360,560,wash(0,0,360,560,'#d0e5e7','#f4f9f5','#d8ecec'),0)
  // Imprinted vent holes, face-off circles, goal mouths and aluminum edge.
  for(let y=12;y<556;y+=8)for(let x=12;x<350;x+=8){
   dot(x,y+.6,.78,'#ffffffbc');dot(x,y,.75,'#537e9548')
  }
  for(const p of [0,1])atSeat(p,()=>{
   const ink=p?'#c95643':'#007979',washInk=p?'#fc785f':'#31b6b0'
   rect(8,380,344,4,ink+'7e',0)
   line(8,519,352,519,1.4,ink+'60')
   for(const x of [72,288]){
    ring(x,454,36,ink+'75',1.7)
    dot(x,454,4,ink+'a6')
    line(x-14,454,x-9,454,1.5,ink+'a6')
    line(x+14,454,x+9,454,1.5,ink+'a6')
    for(const s of [-1,1])line(x+s*6,415,x+s*6,422,1.6,ink+'75')
    dot(x,358,3.4,ink+'a6')
   }
   dot(180,560,82,washInk+'34');ring(180,560,82,ink+'a8',2.8)
   ring(180,560,91,ink+'45',1)
   label(side(p),180,410,22,ink+'80')
   for(const x of [26,334]){
    line(x,301,x,364,2.7,ink+'55')
    polygon([[x-5,307],[x,299],[x+5,307]],ink+'ac')
   }
  })
  line(0,280,360,280,3,'#42668385')
  dot(180,280,61,'#d3e7ed');ring(180,280,61,'#42668385',2.5)
  ring(180,280,54,'#6f95ad69',1)
  for(let i=0;i<32;i++){
   c.save();c.translate(180,280);c.rotate(tau*i/32);line(0,-47,0,-51,i%4?1:2,'#4f8b9e69');c.restore()
  }
  polygon([[130,269],[153,269],[147,274],[135,274]],'#2e5e743d')
  polygon([[230,291],[207,291],[213,286],[225,286]],'#2e5e743d')
  label('GGB',180,280,27,'#4167865e',nearEdge())
  contour(8,8,344,544,'#20374954',18,5)
  contour(3,3,354,554,'#17293f',18,11)
  contour(3,3,354,554,'#8193a3',18,5)
  contour(5,5,350,550,'#d0e3f1',18,1.5)
  for(const p of [0,1])atSeat(p,()=>{
   const col=p?'#ef694e':'#008a77'
   rect(104,546,152,21,col,6);rect(108,549,144,17,'#142735',4)
   for(let i=116;i<=247;i+=8)line(i,552,i-4,560,2,'#35485d')
   for(const x of [107,253]){dot(x,551,5,col);dot(x-1.4,549.4,1.6,'#fff')}
   for(const x of [4,356])for(const y of [330,465,523])rivet(x,y,2.3)
  })
 }else{
  rect(0,0,360,560,wash(0,0,360,560,'#0c2442','#132c55','#102442'),0)
  for(const p of [0,1])atSeat(p,()=>{
   const col=colors[p]
   rect(9,282,342,272,wash(0,280,0,560,'#104567',p?'#57344d':'#10515e'),4)
   for(let j=0;j<15;j++){
    rect(10+j*24,282,12,274,'#ffffff05',0)
   }
   line(180,282,180,520,1,'#b9e5ee50')
   line(8,520,352,520,1.2,'#b9e5ee50')
   for(const x of [31,329])line(x,285,x,520,1.2,'#b9e5ee50')
   for(const x of [5,355]){
    line(x,287,x,538,4,col+'80')
    for(let y=290;y<540;y+=14)line(x-1,y,x+1,y,1,'#ebfdff95')
   }
   line(36,547,324,547,1.2,col+'88')
   label(side(p),64,534,12,col)
   label('GGB',299,534,12,col)
   for(let i=0;i<11;i++)line(113+i*13,535,118+i*13,530,1.4,col+'a0')
  })
  dust(3200)
  rect(0,272,360,16,'#081c2a77',0)
  for(let x=8;x<356;x+=6)line(x,276,x,284,1,'#eaffff7a')
  line(7,276,353,276,1,'#d7fafa80')
  line(7,284,353,284,1,'#d7fafa60')
  line(7,280,353,280,1.4,'#dcfffc')
  for(const x of [8,352])rivet(x,280,4)
 }
}
function mallet(v,i,ice){
 const {x,y}=v,col=colors[i],shade=i?'#bb2d35':'#016d73',hi=i?'#ffd7a0':'#dbfff4',rim=i?'#852336':'#125660'
 const t=clamp(1-(S.tick-(v.at??-1000))/155,0,1)
 c.save();c.translate(x,y)
 if(ice){
  dot(1,4,34,light(1,4,34,'#04182678','#04182651','#04182600'))
  dot(0,2,24.8,rim);dot(0,0,24,wash(-8,-25,11,24,hi,col,shade))
  ring(0,.5,21,shade,1.7);ring(0,0,20,hi,1,3,5.4)
  dot(1,1,17,wash(0,-15,3,17,shade,col))
  ring(0,0,16,rim,1.3);dot(0,0,14,shade)
  dot(0,-3+2*t,13.8,wash(-3,-17,6,11,hi,col,shade))
  ring(0,-3+2*t,10.5,shade+'99',.9)
  ring(0,-3+2*t,11,hi,1.1,3.3,5.25)
  dot(-5,-9+2*t,1.7,'#ffffffd0')
  if(t>0)ring(0,0,25+9*(1-t),'#ffffffcb',t*3)
 }else{
  rect(-39,-5,78,18,'#0209147a',9)
  rect(-38,-8,76,17,shade,7);rect(-38,-8,76,15,wash(0,-8,0,7,hi,col,col,shade),7)
  contour(-37,-7,74,13,col,6,1)
  for(let j=-2;j<=2;j++)line(j*4-2,3,j*4+2,-3,2,shade+'8c')
  for(const x of [-31,31])line(x,-4,x,3,2,hi)
  if(t>0)rect(-36,-7,72,13,'rgba(255,255,255,'+t*.7+')',6)
 }
 c.restore()
}
const duelBall={cpu:true,net:'fast',options:[['经典','Classic'],['极速','Turbo']],
 rules:()=>id==='ice'?t('在自己半场拖动球拍，快速挥击可加速冰球。先得 5 分。','Drag on your half. Sweep through the puck for a power shot. First to five.'):t('左右拖动。边角改变反弹方向，接球时横扫可打出弧线。先得 7 分。','Slide to return. Use the edge for an angle and swipe through contact to add spin. First to seven.'),
 init(){serve();S.delay=1.6},input(a,k,x,y){
 if(k==='cancel'||k==='up')return
 const v=S.pads[a]
 v.tx=clamp(x,id==='ice'?33:46,id==='ice'?327:314)
 if(id==='ice')v.ty=clamp(y,a?33:305,a?255:527)
},frame(dt){
 if(!predicting&&room?.line){
  if(S.tick>=room.line.until)return rally(0,id==='ice'?5:7,serve)
  return
 }
 const serving=S.delay>0
 if(serving)S.delay-=dt
 const b=S.ball,ice=id==='ice'
 if(!serving&&bot()&&S.tick>S.next)runRival(b,ice)
 if(!predicting){
  const dirs=[[0,0],[0,0]]
  for(const [a,x,y] of Object.values(keys)){dirs[a][0]+=x;dirs[a][1]+=y}
  dirs.forEach(([x,y],a)=>{
   if(!x&&!y)return
   const v=S.pads[a],speed=390*dt/hyp(x,y)
   control(a,'move',v.x+x*speed,v.y+y*speed)
  })
 }
 if(serving){for(let i=0;i<2;i++)movePad(S.pads[i],i,dt);return}
 if(!predicting&&room?.modern&&room.host)recordReturn(room,dt)
 b.spin=(b.spin||0)*Math.exp(-dt*(ice?2.1:1.14))
 b.arc=(b.arc||0)+dt*(b.spin*13+b.vx*.026)
 if(b.spin)puckContact(b,b.spin*dt)
 b.x+=dt*b.vx;b.y+=dt*b.vy
 courtWall(b,ice?19:16,ice?341:344)
 for(let i=0;i<2;i++){
  const v=S.pads[i],[vx,vy]=movePad(v,i,dt)
  if(ice){
   const D=hyp(b.x-v.x,b.y-v.y)
   if(D>=35)continue
   const nx=D?(b.x-v.x)/D:0,ny=D?(b.y-v.y)/D:i?1:-1
   const hit=(vx-b.vx)*nx+(vy-b.vy)*ny
   b.x=v.x+35*nx;b.y=v.y+35*ny
   if(hit<=0)continue
   const tangent=(vy-b.vy)*nx-(vx-b.vx)*ny
   b.vx+=1.86*hit*nx-.065*tangent*ny
   b.vy+=1.86*hit*ny+.065*tangent*nx
   b.spin=clamp(tangent*.00042,-.38,.38)
   // Free a puck pinned between a stationary rail and a fast mallet.
   if((b.x<19||b.x>341)&&Math.abs(ny)<.5)b.vy=(ny>0?1:-1)*Math.max(215,Math.abs(b.vy))
   if((b.y<19||b.y>541)&&Math.abs(nx)<.5)b.vx=(nx>0?1:-1)*Math.max(215,Math.abs(b.vx))
  }else{
   if(Math.abs(b.y-v.y)>16||Math.abs(b.x-v.x)>45||b.vy*(i?-1:1)<=0)continue
   const a=clamp((b.x-v.x)/45,-1,1),slide=clamp(v.swipe/550,-1,1)
   const speed=Math.min(variant?730:615,hyp(b.vx,b.vy)*1.061+8+Math.abs(slide)*14)
   const angle=clamp(a*.84+slide*.24,-.885,.885)
   b.vx=speed*angle;b.vy=(i?1:-1)*Math.sqrt(speed*speed-b.vx*b.vx)
   b.y=v.y+(i?16.1:-16.1);b.spin=slide*(i?-1:1)*.72
  }
  if(predicting&&i===1)S.returned=true
  v.at=S.tick;b.hits=(b.hits||0)+1
  jolt(b.x,b.y,ice?(i?'#f24332':'#009b91'):colors[i],clamp(hyp(b.vx,b.vy)/500,.59,1.2),ice?575:655+b.hits%6*37)
 }
 if(ice){
  courtWall(b,19,341);rinkRail(b)
  if(b.y<6||b.y>554)return duelGoal(+(b.y>280),5)
  const speed=hyp(b.vx,b.vy)||1,f=clamp(speed*Math.exp(-.136*dt),variant?216:131,variant?955:792)/speed
  b.vx*=f;b.vy*=f
  if(Math.abs(b.vy)<18)b.vy=b.vy>=0?51:-51
 }else if(b.y<0||b.y>560)return duelGoal(+(b.y>280),7)
 if(!S.trail.length||S.tick-S.trail.at(-1)[2]>12)S.trail.push([b.x,b.y,S.tick])
 if(S.trail.length>8)S.trail.shift()
},draw(){
 const ice=id==='ice',b=S.ball,target=cup?3:ice?5:7
 field(t('先得 ','First to ')+target,false,null)
 printLayer(()=>deckPaint(ice))
 for(const i of [0,1]){
  atSeat(i,()=>{
   if(!ice)label(S.score[i],180,390,97,colors[i]+'46')
   for(let j=0;j<target;j++){
    const x=180+15*(j-(target-1)/2),y=ice?442:534
    dot(x,y,5.3,ice?'#10263643':'#061832')
    dot(x,y,3.8,j<S.score[i]?(ice?(i?'#f7553e':'#018f77'):colors[i]):ice?'#ecf5f5':'#345171')
   }
  })
 }
 const trail=S.trail
 for(let i=1;i<trail.length;i++){
  const p=trail[i-1],q=trail[i],a=i/trail.length
  c.globalAlpha=a*(ice?.3:.48)
  line(p[0],p[1],q[0],q[1],a*13,ice?'#274359':'#fdff97')
 }
 c.globalAlpha=1
 S.pads.forEach((v,i)=>mallet(v,i,ice))
 const {x,y}=b
 if(ice){
  dot(x+.5,y+2,12,'#07173659')
  dot(x,y,11,wash(x-1,y-11,x+4,y+11,'#415267','#152133','#0d1220'))
  ring(x,y,8.4,'#f6c14b',1.6)
  ring(x,y,5,'#ffffff33',1)
  ring(x,y,5,'#ffd464',1.2,b.arc||0,(b.arc||0)+1.6)
 }else{
  dot(x,y,25,light(x,y,25,'#f3ffa367','#f3ffa300'))
  orb(x,y,8.2,'#fffb88');ring(x,y,6,'#fffde3',1.8,b.arc||0,(b.arc||0)+2.5)
 }
 finishFrame()
}}
games.ice=games.pong=duelBall
function resetSnake(){
 S.sn=[[16*23+8,16*24+8,16*25+8],[16*4+7,16*3+7,16*2+7]]
 S.dir=[-16,16];S.plan=[-16,16];S.food=[199,248,161];S.step=0;S.buffer=[0,0];S.lastTail=[]
}
function snakeCell(j,d){let x=j%16+(Math.abs(d)===1?d:0);let k=j+d;return x<0||x>15||k<0||k>=448?-1:k}
function snakePoint(j){return [j%16*20+30,(j>>4)*20+10]}
function snakePace(){return Math.max(.096,.189-(S.sn[0].length+S.sn[1].length)*.00195)}
function circuit(){
 rect(0,0,360,560,wash(0,0,160,560,'#30213b','#111f39','#0d3438'),0)
 for(let n=0;n<448;n++){
  const [x,y]=snakePoint(n)
  rect(x-9.5,y-9.5,19,19,n%2===(n>>4)%2?'#070c1b68':'#070c1b8a',3)
  if(n%16%4===0&&(n>>4)%4===0)dot(x-10,y-10,1.1,'#b1d9f488')
 }
 for(const p of [0,1])atSeat(p,()=>{
  const col=colors[p]
  for(const x of [10,350]){
   rect(x-10,280,20,280,'#091024',0)
   for(let j=0;j<23;j++)line(x-3,282+j*12,x+3,288+j*12,1.5,col+'2d')
   line(x<20?18:342,283,x<20?18:342,553,1.6,col)
  }
  line(24,559,336,559,2,col)
  for(let x=20;x<336;x+=12)line(x,280,x+6,280,1,col+'77')
 })
}
function drawSnake(a,i){
 const col=colors[i],hi=i?'#ffecbd':'#d7fff4',rim=i?'#bf3e4d':'#007e8a'
 const blend=S.lastTail?.[i]!=null?clamp(S.step/snakePace(),0,1):1
 const pts=a.map((j,n)=>{
  const [x,y]=snakePoint(j),[u,v]=snakePoint(a[n+1]??S.lastTail?.[i]??j)
  return [u+(x-u)*blend,v+(y-v)*blend]
 })
 // Stay on the right-angle grid through a corner.
 for(let n=a.length-1;n>0;n--){
  const p=pts[n],q=pts[n-1],r=snakePoint(a[n])
  line(...p,...r,14,rim);line(...q,...r,14,rim)
 }
 for(let n=a.length-1;n>=0;n--){
  const [x,y]=pts[n],r=n?Math.max(6.5,8.7-n*.14):9.6
  rect(x-r,y-r+1,2*r,2*r,rim,6)
  rect(x-r,y-r,2*r,2*r-1,wash(x,y-r,x,y+r,hi,col,col,rim),6)
  if(n){
   dot(x,y,r*.48,rim+'65');dot(x-1,y-1,r*.28,hi+'c0')
  }else{
   c.save();c.translate(x,y)
   c.rotate(S.dir[i]===16?Math.PI:S.dir[i]===1?Math.PI/2:S.dir[i]===-1?-Math.PI/2:0)
   rect(-8,-6,16,8,'#111d33',4)
   for(const k of [-1,1])oval(k*4,-2.5,1.7,2.4,hi)
   line(-3,5,3,5,1.5,rim)
   c.restore()
  }
 }
}
games.coil={cpu:true,net:'fast',init(){resetSnake();S.delay=1.75},input(a,k,x,y){
 if(k!=='delta')return
 const d=Math.abs(x)>Math.abs(y)?Math.sign(x):Math.sign(y)*16
 if(!d||d===S.plan[a])return
 if(S.plan[a]!==S.dir[a]){
  if(d!==-S.plan[a]){S.buffer=(S.buffer||[0,0]).slice();S.buffer[a]=d}
 }else if(d!==-S.dir[a])S.plan[a]=d
},frame(dt){
 if(S.delay>0){S.delay-=dt;return}
 const pace=snakePace()
 S.step+=dt;if(S.step<pace)return
 S.step-=pace
 const occ=new Set(S.sn.flat())
 if(bot()){
  S.plan[1]=choose([1,-1,16,-16].filter(d=>d!==-S.dir[1]),d=>{
   const j=snakeCell(S.sn[1][0],d)
   if(j<0||occ.has(j))return -100
   const exits=[1,-1,16,-16].filter(k=>snakeCell(j,k)>=0&&!occ.has(snakeCell(j,k))).length
   return (exits===0?-35:exits===1?-1.1:0)-Math.min(...S.food.map(k=>hyp(j%16-k%16,(j>>4)-(k>>4))))+Math.random()*.82
  })
 }
 S.dir=S.plan.slice()
 S.plan=S.dir.map((d,i)=>S.buffer?.[i]||d);S.buffer=[0,0]
 const h=S.sn.map((s,i)=>snakeCell(s[0],S.dir[i]))
 const dead=h.map(j=>j<0||occ.has(j)||h[0]===h[1])
 if(dead.some(Boolean)){
  for(let i=0;i<2;i++)if(dead[i])jolt(...snakePoint(S.sn[i][0]),colors[i],1.4,190)
  return rally(dead[0]&&dead[1]?-1:+dead[0],3,resetSnake)
 }
 S.lastTail=S.sn.map(a=>a.at(-1))
 S.sn.forEach((a,i)=>{
  a.unshift(h[i]);if(!S.food.includes(h[i]))a.pop()
  else{
   jolt(...snakePoint(h[i]),'#ffdf73',.8,765)
   const free=seq(448).filter(j=>!occ.has(j)&&!h.includes(j)&&!S.food.includes(j))
   if(free.length)S.food[S.food.indexOf(h[i])]=pick(free);else finish(i)
  }
 })
},draw(){
 field(t('先赢 3 局','First to 3'),false,null);printLayer(circuit)
 for(const p of [0,1]){
  atSeat(p,()=>{
   for(let j=0;j<3;j++){
    dot(10,393+j*18,5,'#19243e');ring(10,393+j*18,4.5,colors[p],1)
    if(S.score[p]>j)dot(10,393+j*18,3,colors[p])
   }
   c.save();c.translate(350,422);c.rotate(-Math.PI/2)
   label(side(p)+'    '+S.sn[p].length,0,0,10,colors[p]);c.restore()
  })
  if(S.plan[p]!==S.dir[p]){
   const j=snakeCell(S.sn[p][0],S.plan[p]);if(j>=0)ring(...snakePoint(j),6,colors[p])
  }
 }
 for(const j of S.food){
  const [x,y]=snakePoint(j),r=6+.8*Math.cos(j+S.tick*.006)
  dot(x,y,20,light(x,y,20,'#ffad2879','#ffad2800'))
  orb(x,y,r,'#ffcb40');gleam(x-2,y-2,4,'#fff7c4')
 }
 S.sn.forEach(drawSnake);finishFrame()
}}

// Both players see the same sequence lengths, gold cadence and lifetimes;
// locations are mirrored so neither half has a reach advantage.
function newMole(p){
 const serial=(S.m[p]?.serial||0)+1
 let k=((S.seed||19)+Math.imul(serial,0x9e3779b1))|0
 const roll=n=>{k^=k<<13;k^=k>>>17;k^=k<<5;return (k>>>0)%n}
 const prev=S.m[p]?.j,raw=roll(8),j=prev==null?roll(9):raw+ +(raw>=(p?8-prev:prev))
 const gold=(serial+(S.seed||0)%4)%5===0
 const duration=.58+roll(28)/100+(gold?.1:0)-(serial>14?.07:0)
 S.m[p]={serial,born:S.tick,j:p?8-j:j,life:duration,duration,gold,ai:.31+Math.random()*.38}
}
function moleSeat(i,j){return [j%3*106+74,(j/3|0)*82+58+(i?0:280)]}
function carnival(){
 rect(0,0,360,560,wash(0,0,360,560,'#7e3d2f','#311f2e','#784730'),0)
 for(const a of [0,1])atSeat(a,()=>{
  const col=colors[a],dark=a?'#652936':'#10464d'
  rect(7,287,346,266,dark,16)
  rect(10,289,340,259,wash(0,289,0,550,a?'#ab583b':'#287777',a?'#8a4141':'#175960'),14)
  for(let i=0;i<8;i++)rect(24+i*42,292,14,250,'#ffedc608',2)
  contour(12,290,336,255,col+'80',14,1.5)
  for(const x of [21,338])for(const y of [299,535])rivet(x,y)
  for(let j=0;j<9;j++){
   const [x,y]=moleSeat(0,j)
   oval(x,y+6,40,30,dark)
   oval(x,y+3,40,30,wash(0,y-27,0,y+35,'#fbde96','#9d643e','#eed591'))
   oval(x,y+3,35,26,'#452c2d')
   oval(x,y+3,33,24,wash(0,y-16,0,y+27,'#161124','#392536'))
   oval(x,y+17,22,3,'#0c0c1c88')
   for(let k=0;k<3;k++)dot(x-4+4*k,y+30,1,'#975e3e')
  }
 })
 dust(4000)
}
function moleFace(m,i,x,y){
 const life=clamp(m.life/(m.duration||.7),0,1),rise=clamp(Math.max((1-life)*11,(S.tick-(m.born??S.tick))/60),.27,1)
 const gold=m.gold,col=gold?'#ffcd4c':colors[i],fur=gold?'#c97617':'#9b5e3b'
 c.save();c.translate(x,y);if(i)c.rotate(Math.PI)
 c.beginPath();c.ellipse(0,2,33,25,0,0,Math.PI)
 c.lineTo(-39,-44);c.lineTo(39,-44);c.closePath();c.clip()
 c.translate(0,25*(1-rise)-3);c.scale(.96+.04*rise,.1+.9*rise)
 for(const s of [-1,1]){dot(s*21,-12,8,fur);dot(s*21,-12,5,'#ffa78e')}
 dot(0,4,26,wash(0,-22,3,27,gold?'#fff69c':'#df9b68',gold?'#ffcc47':'#b67046',fur))
 for(const s of [-1,1]){
  oval(s*10,-2,3.2,4.6,'#2b1920');dot(s*10-1,-3.5,1.1,'#fff')
  oval(s*17,5,4,2.2,'#f39377')
  line(s*8,0,s*8,-.01,.2,'#321820')
 }
 oval(0,12,14,9,'#ffe3b7');oval(0,7,5.9,3.6,'#3d2225')
 line(0,9,0,13,1,'#522933');line(-5,13,5,13,1,'#522933')
 for(const s of [-1,1])rect(s*2.3-2,13,4,5,'#fffceb',1)
 if(gold){
  polygon([[-16,-13],[-19,-31],[-7,-23],[0,-35],[8,-23],[19,-31],[16,-13]],'#ffce43')
  polygon([[-15,-15],[-16,-26],[-7,-20],[0,-31],[8,-20],[16,-26],[15,-15]],'#fff18b')
  dot(0,-20,3,'#ed4c3b');gleam(18,-29,6,'#fffad6')
 }else{
  c.beginPath();c.arc(0,-13,16,Math.PI,tau);c.fillStyle=col;c.fill()
  rect(-19,-17,38,5,col,2.5);line(-17,-12,17,-12,2,i?'#da5243':'#0e9690')
  dot(0,-21,3,'#fff6df')
 }
 c.restore()
 c.save();c.translate(x,y);if(i)c.rotate(Math.PI)
 if(gold){gleam(-32,-23,5,'#ffcf4f');gleam(29,-25,7,'#fff3b1')}
 ring(0,0,37,life<.2?'#ff7861':col,2.1,-Math.PI/2,-Math.PI/2+life*tau)
 c.restore()
}
games.mole={cpu:true,net:'fast',init(){
 S.seed=rand(500000);S.time=20;S.m=[];S.pop=[];if(room)room.expiredMole=null
 newMole(0);newMole(1);S.delay=1.1
},input(a,k,x,y){
 if(k!=='down'||S.delay>0)return
 const m=S.m[a],[X,Y]=moleSeat(a,m.j)
 const hit=hyp(x-X,y-Y)<40,bonus=hit?m.gold?3:1:-1
 S.score[a]=Math.max(0,S.score[a]+bonus)
 S.pop??=[];S.pop[a]=[hit?X:x,hit?Y:y,bonus,S.tick]
 if(hit){jolt(X,Y,m.gold?'#ffe680':colors[a],m.gold?1.2:.8,m.gold?921:675);newMole(a)}
 else ping(185)
},frame(dt){
 if(S.delay>0){S.delay-=dt;return}
 S.time-=dt;if(S.time<=0){S.time=0;return compare()}
 S.m.forEach((m,i)=>{m.life-=dt;m.ai-=dt;if(m.life<=0){
  if(i===1&&room?.modern)room.expiredMole={...m,tick:S.tick}
  newMole(i)
 }else if(bot()&&i&&m.ai<=0)G.input(i,'down',...moleSeat(i,m.j))})
},draw(){
 field(Math.ceil(S.time)+'s',false,null);printLayer(carnival)
 S.m.forEach((m,i)=>{
  if(S.delay<=0)moleFace(m,i,...moleSeat(i,m.j))
  const p=S.pop?.[i],progress=p&&(S.tick-p[3])/420
  if(p&&progress<1){
   c.save();c.globalAlpha=clamp(1-progress*progress,0,1);c.translate(p[0],p[1]);if(i)c.rotate(Math.PI)
   c.translate(0,-24*progress);rect(-19,-13,38,26,'#241831',9)
   label(p[2]>0?'+'+p[2]:'−1',0,0,19,p[2]<0?'#ff726c':p[2]>1?'#ffdc68':colors[i]);c.restore()
  }
  atSeat(i,()=>{
   line(18,282,342,282,3,'#1c1528')
   line(18,282,18+324*S.time/20,282,3,S.time<5?'#ff4949':colors[i])
  })
 })
 finishFrame()
}}
function sparkStart(){
 S.owner=rand(2);S.time=4+Math.random()*5;S.wait=.25+Math.random()*.55;S.react=.12+Math.random()*.43
 S.span=S.wait;S.startTime=S.time;S.transfer=-500;S.lock=-500
}
function relayBay(){
 rect(0,0,360,560,'#0c101f',0)
 for(const a of [0,1])atSeat(a,()=>{
  const col=colors[a]
  rect(0,280,360,280,light(180,420,223,a?'#5e2837':'#125253','#0b1729'),0)
  for(const x of [20,340]){
   line(x,334,x,506,1,col+'48')
   for(const y of [315,524])rivet(x,y,3)
  }
  for(let j=0;j<21;j++){
   line(21+j*15.5,286,28+j*15.5,295,5,col+'40')
  }
  dot(180,420,105,'#081224')
  ring(180,420,105,'#223553',2)
  ring(180,420,96,'#223553',5)
  for(let j=0;j<60;j++){
   const x=Math.sin(j*tau/60),y=Math.cos(j*tau/60),r=j%5===0?91:94
   line(180+x*r,420+y*r,180+x*99,420+y*99,j%5?1.2:2.6,col+'74')
  }
  ring(180,420,82,'#2b384f',7)
  ring(180,420,69,'#243348',2)
 })
 dust(3800)
}
games.fuse={cpu:true,net:'fast',init(){sparkStart();S.delay=1},input(a,k){
 if(a!==S.owner||k!=='down'||S.delay>0)return
 if(S.wait>0){
  S.wait=Math.min(1,S.wait+.2);S.span=S.wait;S.lock=S.tick
  jolt(180,a?140:420,'#ff543f',.6,154);return
 }
 jolt(180,a?140:420,colors[a],1,650)
 S.owner^=1;S.wait=.2+Math.random()*.49;S.react=.15+Math.random()*.36
 S.transfer=S.tick;S.span=S.wait;S.lock=-500
},frame(dt){
 if(S.delay>0){S.delay-=dt;return}
 const old=S.time
 S.time-=dt;S.wait-=dt
 const n=S.time<2?5:2
 if(Math.floor(old*n)!==Math.floor(S.time*n))ping(n===5?416:302,.044,.022)
 if(S.time<=0){
  jolt(180,S.owner?140:420,'#ffb54d',1.5,124)
  return rally(1-S.owner,3,sparkStart)
 }
 if(bot()&&S.owner&&S.wait<-S.react)G.input(1,'down')
},draw(){
 field(t('先赢 3 局','First to 3'),false,null);printLayer(relayBay)
 const transfer=clamp((S.tick-(S.transfer??-500))/156,0,1)
 const active=S.delay<=0
 for(const a of [0,1])atSeat(a,()=>{
  const on=S.owner===a,ready=active&&on&&S.wait<=0,locked=on&&S.tick-(S.lock??-500)<230
  const col=locked?'#ff5d51':colors[a],pulse=1.5+1.5*Math.sin(S.tick*.023)
  if(on&&active){
   ring(180,420,82,col,ready?9+pulse:6,-Math.PI/2,-Math.PI/2+tau*clamp(1-S.wait/(S.span||1),0,1))
   if(ready)ring(180,420,107+pulse*1.4,col,1.8)
   label(locked?t('抢早了','TOO SOON'):ready?t('快传！','PASS!'):t('等亮圈','WAIT'),180,541,19,col)
  }else if(transfer===1||!active){
   label(side(a),180,412,29,col)
   for(let i=0;i<3;i++){ring(160+i*20,443,5,col,1.6);if(S.score[a]>i)dot(160+i*20,443,4,col)}
  }
 })
 if(active){
  const y=S.owner?420-transfer*280:140+transfer*280
  c.save();c.translate(180,y);if(S.owner)c.rotate(Math.PI)
  const r=57+Math.sin(S.tick*(S.time<2?.034:.013))*1.8,hue=S.time<2?'#f7443f':'#f58842'
  dot(0,0,r+22,light(0,0,r+22,hue,hue+'00'))
  dot(0,3,r,'#70223a');dot(0,0,r,wash(-18,-r,20,r,'#ffda82',hue,'#9d2436'))
  ring(0,0,r-5,'#fff6b0a6',1.7)
  dot(0,0,38,'#28152a');ring(0,0,33,'#733540',2)
  ring(0,0,33,'#ffb153',2.6,-Math.PI/2,-Math.PI/2+tau*clamp(S.time/(S.startTime||9),0,1))
  label(S.time.toFixed(1),0,0,23,'#fff4ca')
  for(let j=0;j<8;j++){
   const z=tau*j/8+S.tick*.0013
   gleam(Math.cos(z)*46,Math.sin(z)*46,2.7,'#ffe395')
  }
  c.restore()
 }
 finishFrame()
}}
// Cushion contact is measured at the ball centre. The sight line uses
// the same radius as the impulse solver and shows the first legal impact.
const holes=[[22,22],[338,22],[16,280],[344,280],[22,538],[338,538]]
function billiardsCloth(){
 // Four strips of lacquered walnut with maple sights and brass trim.
 rect(0,0,360,560,wash(0,0,355,560,'#5a3227','#a15c39','#593222','#bc7941','#472319'),0)
 for(let n=0;n<17;n++){
  c.save();c.globalAlpha=.16
  contour(n,n,360-n*2,560-n*2,n%2?'#33140b':'#ffc279',Math.max(0,18-n),.8)
  c.restore()
 }
 contour(2,2,356,556,'#e1aa68',16,1.5)
 contour(7,7,346,546,'#3a1f16',13,1.3)
 rect(11,11,338,538,'#174436',10)
 rect(16,16,328,528,light(161,239,338,'#21816c','#196656','#0b463e'),8)
 for(let i=0;i<20;i++)rect(17+i*16,17,8,526,'#ffffff02',0)
 dust(17200,1.5,.87)
 line(18,414,342,414,1,'#ffffeb5e');ring(180,414,76,'#ffffeb5e',1,0,Math.PI)
 ring(180,280,44,'#fffac01c',1.3)
 ring(180,280,39,'#fffac01c',1)
 label('GGB',180,280,23,'#fbfcd62e')
 for(const [x,y] of [[180,200],[94,414],[266,414],[180,375],[180,280],[180,232],[180,86]])dot(x,y,1.7,'#ffffff5c')
 for(const a of [0,1])atSeat(a,()=>{
  for(const x of [94,180,266])polygon([[x,551],[x-2,554],[x,557],[x+2,554]],'#ffda96')
  for(let i=1;i<8;i++)if(i!==4){
   const y=20+i*65
   polygon([[4,y],[6,y+4],[8,y],[6,y-4]],'#ffdf9e')
  }
  const cushion=(pts,g)=>{
   polygon(pts,'#142b2b')
   polygon(pts.map(([x,y])=>[x,y+1.3]),g)
  }
  cushion([[31,548],[41,541],[319,541],[329,548]],wash(0,541,0,550,'#418e73','#257d62','#133c33'))
  for(const y of [22,280]){
   polygon([[11,y+10],[17,y+19],[17,y+239],[11,y+248]],wash(11,0,17,0,'#0c4732','#0f624b','#3b9a79'))
   line(18,y+19,18,y+239,1.8,'#07332389')
  }
 })
 for(const [x,y] of holes){
  dot(x,y,18,wash(x-9,y-16,x+9,y+16,'#8c612e','#ffe7a8','#c18b43','#f6cc85','#956133'))
  dot(x,y,15,'#261614')
  ring(x,y,13.5,'#553a2e',1.1)
  dot(x,y,12.5,light(x,y+5,16,'#1f2124','#060d11','#020408'))
  for(let j=0;j<5;j++)ring(x,y,14.6,'#c18e61',.6,tau*j/5,tau*j/5+.76)
 }
}
function marble(b){
 const {x,y,v}=b
 dot(x+1,y+3,14,light(x+1,y+3,14,'#03101299','#0310128a','#03101200'))
 dot(x,y,11,b.col)
 if(!variant&&v>8){
  c.save();c.translate(x,y);c.rotate((b.angle||0)*.7+v)
  for(const dir of [1,-1]){
   c.beginPath();c.arc(0,0,11,Math.asin(6/11),Math.PI-Math.asin(6/11))
   c.closePath();c.fillStyle='#fff8e6';c.fill();c.rotate(Math.PI)
  }
  c.restore()
 }
 if(v&&!variant){
  dot(x,y,5.6,'#fffcef');label(v,x,y,8.4,'#161423')
 }
 dot(x,y,11,light(x-3.5,y-4,16,'#ffffff2b','#fffffe02','#15121888'))
 oval(x-4.2,y-5.6,2.9,1.65,'#ffffff93')
 dot(x-1.3,y-7,.8,'#ffffffac');ring(x,y,10.2,'#ffffff66',.7,3,4.6)
}
function traceCue(x,y,dx,dy,ignore=0){
 let t=Math.min(dx===0?Infinity:((dx>0?332:28)-x)/dx,dy===0?Infinity:((dy>0?532:28)-y)/dy)
 let hit=null
 // Solve ray vs. expanded contact circles instead of approximating
 // collisions by samples along the path.
 for(let i=1;i<S.balls.length;i++){
  const b=S.balls[i]
  if(b.gone||i===ignore)continue
  const X=b.x-x,Y=b.y-y,m=dx*X+dy*Y,dist=X*dy-Y*dx
  if(m<0||Math.abs(dist)>22)continue
  const z=Math.max(0,m-Math.sqrt(Math.max(0,484-dist*dist)))
  if(z<t){hit=b;t=z}
 }
 return {hit,t:Math.max(0,t),x:x+dx*Math.max(0,t),y:y+dy*Math.max(0,t)}
}
function aimLine(x,y,dx,dy,len,col='#fffadbcc'){
 c.save();c.setLineDash([3.5,5]);line(x,y,x+len*dx,y+len*dy,1.6,col);c.restore()
}
function cueVector(x,y){
 const b=S.balls[0],dx=b.x-x,dy=b.y-y,d=hyp(dx,dy)
 return {d,dx:dx/(d||1),dy:dy/(d||1),power:clamp((d-6)/111,0,1)}
}
function showAim(){
 const b=S.balls[0],{x,y}=b,{d,dx,dy,power}=cueVector(...S.pull)
 if(d<8){ring(x,y,17,'#fff');return}
 const t=traceCue(x,y,dx,dy),col=power>.84?'#ff9971':'#ffe17c'
 c.save()
 rect(14,14,332,532,'#ffffff00',9);c.clip()
 if(t.t>13)aimLine(x+dx*13,y+dy*13,dx,dy,t.t-13)
 ring(t.x,t.y,10.7,'#fff9ddd9',1.2)
 if(t.hit){
  const X=t.hit.x,Y=t.hit.y,s=hyp(X-t.x,Y-t.y)||1,nx=(X-t.x)/s,ny=(Y-t.y)/s
  const aim=traceCue(X,Y,nx,ny,S.balls.indexOf(t.hit))
  const q=variant&&!(S.need===0?t.hit.v>1:t.hit.v===S.need)?'#ff865a':'#ffe18d'
  ring(X,Y,13.4,q,1.4)
  if(aim.t>13)aimLine(X+nx*13,Y+ny*13,nx,ny,Math.min(84,aim.t-13),q)
  const spin=dx*ny-dy*nx
  if(Math.abs(spin)>.1)line(t.x,t.y,t.x+ny*spin*50,t.y-nx*spin*50,1.2,'#c9fffdbc')
 }else if(!holes.some(([X,Y])=>hyp(X-t.x,Y-t.y)<19)){
  const X=t.x<=28.01||t.x>=331.99?-dx:dx,Y=t.y<=28.01||t.y>=531.99?-dy:dy
  aimLine(t.x,t.y,X,Y,Math.min(75,traceCue(t.x,t.y,X,Y).t),'#ffffff83')
 }
 c.restore()
 // Tapered cue and a compact power readout stay visible even when the
 // player has pulled far enough that their finger is beyond the rail.
 c.save();c.translate(x,y);c.rotate(Math.atan2(-dy,-dx));c.translate(15+power*39,0)
 line(3,3,191,3,6,'#020b1052')
 polygon([[3,-1.7],[185,-4.5],[185,4.5],[3,1.7]],wash(0,-3,0,4,'#865d33','#fcebc5','#c79855'))
 rect(0,-2,3,4,'#96d3df',1);rect(3,-2,9,4,'#fff6e4',.4)
 rect(132,-4,58,8,wash(0,-4,0,4,'#151720','#6d4231','#161520'),3)
 for(const n of [130,138,182])rect(n,-4,2,8,'#ffcd72',.1)
 c.restore()
 ring(x,y,18,'#021b228c',4);ring(x,y,18,col,3,-Math.PI/2,-Math.PI/2+tau*power)
 const left=x<180?343:17
 rect(left-4,164,8,232,'#111724',4)
 for(let j=0;j<23;j++)rect(left-2.5,386-j*10,5,7,j<Math.round(power*23)?(j>18?'#ff7354':j>11?'#ffdb60':'#69f5cf'):'#34484a',1.8)
}
function cueShot(x,y){
 const b=S.balls[0],{dx,dy,d,power}=cueVector(x,y);S.pull=S.anchor=null
 if(d<9)return
 const speed=45+power**1.25*886
 b.vx=dx*speed;b.vy=dy*speed;S.shot++;S.rolling=true;S.gain=0;S.foul=false;S.firstHit=false
 jolt(b.x,b.y,'#fff7cf',.4+power*.6,310)
}
function pocketScore(b,a){
 if(!b.v){S.foul=true;return}
 if(!variant){S.gain++;return}
 const reds=a.some(z=>z.v===1&&!z.gone)
 const ok=S.need===0?b.v>1:b.v===S.need
 if(ok&&!S.foul){
  S.gain+=b.v
  S.need=b.v===1?0:reds?1:S.need===0?2:S.need+1
 }else S.foul=true
 if(b.v>1&&(S.foul||reds||S.need<=2))b.respot=true
}
games.pool={net:'fast',solo:true,options:[['清台赛','Race'],['红彩轮换','Reds & colours']],rules:()=>variant?t('向后拉杆。先红后彩，彩球复位。清红后按 2–7 分清彩。没碰到目标球、进错球或白球落袋，换手并罚 4 分。','Pull back to shoot. Alternate red and colour, respotting colours. Then clear 2–7. A miss, wrong first contact, wrong pot or scratch gives four points.'):t('在桌上向后拖，松开出杆。金线显示目标球方向。进球连打，白球落袋换手，清台后比分。','Pull back anywhere and release. The gold guide shows the target path. Sink a ball to keep shooting. A scratch ends your turn. Most pockets wins.'),
 init(){
 S.balls=[];S.shot=0;S.need=1;S.rolling=false
 function ball(x,y,v,col){S.balls.push({x,y,ox:x,oy:y,v,col,vx:0,vy:0})}
 ball(180,425,0,'#fffef3')
 let n=0
 for(let row=0;row<(variant?3:5);row++)for(let j=0;j<=row;j++){
  const i=n++,v=[1,9,3,14,8,7,6,12,4,10,15,2,13,11,5][i]
  ball(180+(j-row/2)*22.25,200-row*19.35,variant?1:v,variant?'#ce2444':['#ffd257','#438af1','#ed424c','#7950e3','#fe762e','#20a56c','#a63253','#17172c'][(v-1)%8])
 }
 if(variant)[[94,414],[266,414],[180,375],[180,280],[180,232],[180,86]].forEach(([x,y],i)=>ball(x,y,i+2,['#feda45','#4dc274','#ab6c42','#4299e9','#f78abb','#14172f'][i]))
 },input(a,k,x,y){
 if(a!==S.turn||S.rolling)return
 const b=S.balls[0]
 if(k==='down'){
  S.anchor=[x,y];S.pull=[b.x,b.y]
 }else if(k==='cancel')S.anchor=S.pull=null
 else if(S.pull&&(k==='move'||k==='up')){
  const [u,v]=S.anchor||[b.x,b.y]
  S.pull=[b.x+(x-u),b.y+(y-v)]
  if(k==='up')cueShot(...S.pull)
 }
 },frame(dt){
 if(!S.rolling)return
 const a=S.balls
 for(const b of a)if(!b.gone){
  b.x+=b.vx*dt;b.y+=b.vy*dt
  const d=hyp(b.vx,b.vy)
  if(d>0)b.angle=((b.angle||0)+(b.vx*.8+b.vy*.6)*dt/11)%tau
  if(holes.some(([x,y])=>hyp(x-b.x,y-b.y)<19)){
   b.gone=true;jolt(b.x,b.y,'#fff5c7',.95,b.v?621:184)
   if(!predicting)pocketScore(b,a)
   continue
  }
  if(b.x<28||b.x>332){
   if(b.vx*(b.x<28?-1:1)>0){b.vx*=-.86;if(Math.abs(b.vx)>100)ping(251,.064)}
   b.x=clamp(b.x,28,332)
  }
  if(b.y<28||b.y>532){
   if(b.vy*(b.y<28?-1:1)>0){b.vy*=-.86;if(Math.abs(b.vy)>100)ping(251,.064)}
   b.y=clamp(b.y,28,532)
  }
  const f=d>3?Math.max(0,1-dt*(.45+98/d)):0;b.vx*=f;b.vy*=f
 }
 for(let i=0;i<a.length;i++)for(let j=0;j<i;j++){
  const b=a[i],q=a[j];if(b.gone||q.gone)continue
  const x=b.x-q.x,y=b.y-q.y,d=hyp(x,y)||.01;if(d>22)continue
  const nx=x/d,ny=y/d,m=(22-d)*.501
  b.x+=nx*m;b.y+=ny*m;q.x-=nx*m;q.y-=ny*m
  const imp=((q.vx-b.vx)*nx+(q.vy-b.vy)*ny)*.984
  if(imp>0){
   if(!j&&variant&&!S.firstHit&&!predicting){
    S.firstHit=true
    if(S.need===0?b.v<2:b.v!==S.need)S.foul=true
   }
   b.vx+=nx*imp;b.vy+=ny*imp;q.vx-=nx*imp;q.vy-=ny*imp
   if(imp>65&&!predicting&&S.tick>(arcadeLocal.clack||0)){
    arcadeLocal.clack=S.tick+25;ping(582+Math.min(350,imp),.042,.03);ping(364,.052,.028)
   }
  }
 }
 if(!predicting&&!a.some(b=>!b.gone&&(b.vx||b.vy))){
  S.rolling=false
  if(variant&&S.firstHit===false)S.foul=true
  for(const b of a)if(b.respot||!b.v&&b.gone){
   b.vx=b.vy=0;b.x=b.ox;b.y=b.oy
   if(a.some(z=>!z.gone&&hyp(z.x-b.x,z.y-b.y)<23)){
    // Deterministic free spot search, bounded even for a crowded rack.
    let best=Infinity
    for(let y=52;y<=508;y+=24)for(let x=48;x<=312;x+=24){
     const d=hyp(x-b.ox,y-b.oy)
     if(d<best&&!a.some(z=>!z.gone&&hyp(z.x-x,z.y-y)<23)){best=d;b.x=x;b.y=y}
    }
   }
   b.respot=b.gone=false
  }
  if(!S.foul)S.score[S.turn]+=S.gain
  else if(variant){if(bot())S.score[0]=Math.max(0,S.score[0]-4);else S.score[1-S.turn]+=4}
  if(!S.gain||S.foul){
   if(!bot())S.turn^=1
   if(variant)S.need=a.some(b=>b.v===1&&!b.gone)?1:Math.min(7,...a.filter(b=>b.v&&!b.gone).map(b=>b.v))
  }
  if(a.slice(1).every(b=>b.gone))bot()?finish(0,t('出杆 ','Shots ')+S.shot):compare()
 }
 },draw(){
 const target=variant?' · '+(S.need===0?t('彩','Colour'):S.need===1?t('红','Red'):S.need):''
 field(side(S.turn)+target+(S.foul?t(' · 犯规',' · Foul'):S.rolling&&S.gain?' +'+S.gain:''),false,null)
 printLayer(billiardsCloth)
 const b=S.balls[0]
 if(!S.rolling&&!S.pull){
  const a=colors[S.turn],r=16+2*Math.sin(S.tick*.004)
  ring(b.x,b.y,r,a,1.6)
  if(S.shot===0){
   for(const k of [0,1]){const y=447+k*9+3*Math.sin(S.tick*.005);line(174,y,180,y+5,2.2,'#ffeccbb0');line(180,y+5,186,y,2.2,'#ffeccbb0')}
  }
 }
 for(const q of S.balls)if(!q.gone)marble(q)
 if(S.pull)showAim()
 finishFrame()
}}
const lanePath=[[0,97],[94,97],[94,213],[265,213],[265,76],[352,76]]
const pads=[[47,153],[151,143],[210,155],[315,152],[175,251],[213,57]]
function lane(a,x,y){return a?[360-x,280-y]:[x,280+y]}
function pathPoint(d){for(let i=1;i<lanePath.length;i++){
 const [x,y]=lanePath[i-1],[u,v]=lanePath[i],n=hyp(u-x,v-y)
 if(d<=n)return [x+(u-x)*d/n,y+(v-y)*d/n];d-=n
}return null}
// Cyan cryo towers (pads 2 and 4) slow the lead enemy; orange mortars
// (pads 3 and 5) trade rate of fire for splash. Pricing is shared.
const turretKind=[0,1,2,1,2,0]
const turretCost=[35,50,75]
function turretRadius(v,k){return [94,88,110][k]+12*v}
function bunker(){
 rect(0,0,360,560,'#081223',0)
 for(const a of [0,1])atSeat(a,()=>{
  const col=colors[a]
  rect(0,281,360,279,wash(90,560,270,280,'#14293a','#203b46','#152d38'),0)
  for(let y=296;y<560;y+=32)for(let x=7;x<360;x+=32){
   contour(x-14,y-14,29,29,'#000d1d30',4,1);dot(x+11,y+11,1,'#ffffff22')
  }
  for(const [x,y] of [[28,211],[42,236],[140,50],[301,229],[279,248],[37,50],[324,30]]){
   for(let j=0;j<3;j++){
    const u=x+(j-1)*12,v=280+y+(j%2)*8
    dot(u,v+4,10,'#111c2ac9');polygon([[u-9,v],[u-4,v-12],[u+5,v-12],[u+9,v],[u+4,v+7],[u-5,v+7]],'#224b49')
    polygon([[u-9,v],[u-4,v-12],[u+5,v-12],[u+9,v]],'#326b60')
    line(u-5,v-9,u+2,v-9,1.5,'#4b8a72')
   }
  }
  function path(width,stroke){
   c.beginPath();c.lineJoin='round';c.lineCap='round'
   for(const [x,y] of lanePath)c.lineTo(x,280+y)
   c.lineWidth=width;c.strokeStyle=stroke;c.stroke()
  }
  path(36,'#0e1a28');path(31,'#668089');path(28,'#374957');path(22,'#425565')
  for(let d=10;pathPoint(d+1);d+=21){
   const [x,y]=pathPoint(d),[u,v]=pathPoint(d+1)
   c.save();c.translate(x,y+280);c.rotate(Math.atan2(v-y,u-x))
   line(-2,-3,1,0,1.8,'#b0c8ce78');line(-2,3,1,0,1.8,'#b0c8ce78');c.restore()
  }
  for(const [x,y,k] of [[8,377,0],[350,356,1]]){
   const hue=k?col:'#ff765e'
   rect(x-15,y-23,30,46,'#121e30',5)
   rect(x-10,y-18,20,36,'#263840',3)
   for(let q=-1;q<=1;q++)line(x-7,y+8*q,x+7,y+8*q,3,hue)
   contour(x-15,y-23,30,46,hue+'ae',5)
  }
  line(0,281,360,281,2,col+'94')
 })
 dust(3500)
}
function drawTurret(a,i,p){
 const [x,y]=pads[i],v=p?.lv||0,cost=turretCost[v],kind=turretKind[i]
 const canPay=S.score[a]>=cost,col=colors[a],tone=[col,'#a8d6ff','#ffce69'][kind]
 const dt=S.tick-(p?.built??-500)
 c.save();c.translate(x,y+280)
 if(dt<450){
  c.save();c.globalAlpha=.23*(1-dt/450)
  dot(0,0,turretRadius(v,kind),tone);c.restore()
 }
 oval(0,5,25,23,'#09111fd9')
 dot(0,0,23,'#0a192b');ring(0,0,22,canPay?tone:'#445969',1.7)
 dot(0,0,18,wash(0,-18,0,18,'#426078','#1d2b46','#142439'))
 if(v){
  c.save();c.rotate(p.angle||0)
  const recoil=p.cd>.21?2:0
  for(let j=0;j<(v>1?2:1);j++){
   const offset=v>1?j*8-4:0
   rect(6,offset-3.5,18-recoil,7,'#101827',2)
   rect(8,offset-2,14-recoil,4,tone,1)
  }
  c.restore()
  dot(0,0,12,'#101729');dot(0,-2,10.8,wash(0,-12,0,9,'#d5eff0',tone,'#3d5561'))
  dot(0,-2,6,'#203145')
  for(let j=0;j<v;j++)dot((j-(v-1)*.5)*5,-2,1.8,tone)
 }else{
  // Three distinct platform marks remain visible without reading text.
  const tint=canPay?tone:'#96a4ba'
  if(!kind){
   polygon([[-1,-15],[-9,-3],[-2,-3],[-5,5],[8,-7],[1,-7],[4,-15]],tint)
  }else if(kind===1){
   for(let j=0;j<3;j++){
    const x=8*Math.cos(j*Math.PI/3),y=8*Math.sin(j*Math.PI/3)
    line(-x,-5-y,x,y-5,2,tint)
   }
  }else{
   dot(0,-5,5,tint);ring(0,-5,8,tint,1.3)
  }
 }
 if(cost){
  rect(-14,v?11:4,28,14,'#081529',5)
  label(v?'↑'+cost:cost,0,v?17.5:11,10.5,canPay?'#ffda82':'#a6b5c5')
 }
 c.restore()
}
function drawCreep(u){
 const pos=pathPoint(u.d);if(!pos)return
 const [x,y]=lane(u.a,...pos),r=u.boss?15:u.fast?7:9
 const col=u.chill>S.tick?'#92c3ff':u.boss?'#d98afb':u.fast?'#ffb64a':'#ff7957'
 oval(x,y+4,r+1,r,'#09132788')
 c.save();c.translate(x,y);if(u.a)c.rotate(Math.PI)
 rect(-r,-r,2*r,2*r,wash(-r,-r,r,r,'#ffd297',col,'#743148'),r*.35)
 contour(-r,-r,2*r,2*r,'#281834',r*.35,1)
 rect(-r+2,-r/2,r*2-4,r,'#242434',3)
 for(const a of [-1,1]){dot(a*r*.4,0,r*.18,col);if(u.boss)rect(a*r*.9-2,-r*1.25,4,13,'#ffddb5',1)}
 c.restore()
 const top=y+(u.a?1:-1)*(r+4)
 line(x-r,top,x+r,top,4,'#0a1021')
 line(x-r,top,x-r+r*2*u.hp/u.max,top,2.4,'#fff8c6')
}
games.guard={solo:true,net:'fast',rules:()=>t('每人守一路，共享 12 点生命。点底座建塔，再点升级。闪电速射，雪花减速，圆环群攻。守住 8 波。','Defend both lanes with 12 shared lives. Tap a pad to build or upgrade. Bolts fire rapidly, snowflakes slow and rings splash. Hold for eight waves.'),
init(){S.wave=1;S.life=12;S.score=[80,80];S.spawn=4;S.timer=4.2;S.units=[];S.towers=[[],[]];S.beams=[]},
input(a,k,x,y){
 if(k!=='down')return
 if(bot())a=+(y<280)
 for(let i=0;i<pads.length;i++){
  const [X,Y]=lane(a,...pads[i]),tower=S.towers[a][i],lv=tower?.lv||0,price=turretCost[lv]
  if(hyp(x-X,y-Y)>29)continue
  if(S.score[a]>=price){
   S.score[a]-=price;S.towers[a][i]={lv:lv+1,cd:0,built:S.tick}
   jolt(X,Y,colors[a],.7,545+lv*130)
  }else ping(156)
  return
 }
},frame(dt){
 S.timer-=dt
 if(S.spawn&&S.timer<=0){
  for(const a of [0,1]){
   const boss=S.spawn===1&&S.wave%4===0,fast=!boss&&S.wave>=3&&S.spawn%4===0
   const hp=Math.round((8+S.wave*5+S.wave*S.wave*1.45)*(boss?3.1:fast?.66:1))
   S.units.push({d:0,a,hp,max:hp,v:(37+S.wave*4+(S.spawn%3)*3)*(boss?.86:fast?1.43:1),boss,fast})
  }
  S.spawn--;S.timer=1.04
 }
 S.beams=S.beams.filter(b=>b.until>S.tick)
 for(const u of S.units){
  u.d+=dt*u.v*(u.chill>S.tick?.61:1)
  if(!pathPoint(u.d)){S.life-=u.boss?3:1;u.hp=0;jolt(...lane(u.a,349,76),'#ff694f',1.1,145)}
 }
 S.towers.forEach((arr,a)=>arr.forEach((tower,i)=>{
  if(!tower)return
  tower.cd-=dt;if(tower.cd>0)return
  const [x,y]=pads[i],kind=turretKind[i]
  let best=null
  for(const u of S.units){
   if(u.a!==a||u.hp<=0||best&&best.d>u.d)continue
   const [X,Y]=pathPoint(u.d);if(hyp(x-X,y-Y)<turretRadius(tower.lv,kind))best=u
  }
  if(best){
   const [u,v]=pathPoint(best.d)
   tower.cd=[.37,.55,.81][kind]-.053*tower.lv;tower.angle=Math.atan2(v-y,u-x)
   if(kind===1)best.chill=S.tick+800+tower.lv*160
   for(const foe of S.units){
    if(foe.a!==a||foe.hp<=0||foe!==best&&(kind!==2||Math.abs(foe.d-best.d)>58))continue
    foe.hp-=[3+tower.lv*2,2+tower.lv*2,5+tower.lv*4][kind]
    if(foe.hp<=0){S.score[a]+=foe.boss?23:8;sparks(...lane(a,...pathPoint(foe.d)),'#ffd268',5)}
   }
   S.beams.push({xy:[...lane(a,x,y),...lane(a,u,v)],a,kind,until:S.tick+108})
   if(S.tick>(arcadeLocal.shot||0)){
    ping(kind===2?204:kind===1?672:430,.04,.015);arcadeLocal.shot=S.tick+92
   }
  }
 }))
 S.units=S.units.filter(u=>u.hp>0)
 if(S.life<=0)return finish(3,t('防线失守 · 第 ','Fell on wave ')+S.wave)
 if(!S.spawn&&!S.units.length){
  if(S.wave===8)return finish(2,t('八波全守住了！','All eight waves cleared!'))
  S.wave++;S.spawn=3+S.wave;S.timer=2.5;S.score=S.score.map(x=>x+17)
  ping(841,.14)
 }
},draw(){
 field('♥ '+S.life+'  ·  '+S.wave+'/8',false,null);printLayer(bunker)
 for(const a of [0,1])atSeat(a,()=>{
  for(let i=0;i<pads.length;i++)drawTurret(a,i,S.towers[a][i])
  rect(10,290,114,24,'#101c2e',10)
  dot(25,302,7,'#ffd061');ring(25,302,4,'#b67c29',1)
  label(S.score[a],50,302,13,'#ffdf83')
  label(side(a),98,302,13,colors[a])
  if(S.timer>1.1){
   rect(128,295,97,24,'#101c2e',9)
   label(t('第 '+S.wave+' 波','Wave '+S.wave)+' · '+Math.floor(S.timer),176,307,13,'#fff8cf')
  }
 })
 S.units.forEach(drawCreep)
 for(const b of S.beams){
  const [x,y,X,Y]=b.xy,col=[colors[b.a],'#8bd4ff','#ffce69'][b.kind||0],alpha=clamp((b.until-S.tick)/108,0,1)
  c.save();c.globalAlpha=alpha
  line(x,y,X,Y,5,col+'55');line(x,y,X,Y,1.7,col)
  gleam(X,Y,7,'#fff9d2')
  if(b.kind===2)ring(X,Y,11+(1-alpha)*27,col,2)
  c.restore()
 }
 finishFrame()
}}
function makeMaze(){
 const nx=6,ny=10,vis=new Set([0]),q=[0],gaps=new Set(),pair=(i,j)=>Math.min(i,j)*64+Math.max(i,j)
 while(q.length){
  const i=q.at(-1),opts=[i%6?i-1:-1,i%6<5?i+1:-1,i-6,i+6].filter(j=>j>=0&&j<60&&!vis.has(j))
  if(!opts.length){q.pop();continue}
  const j=pick(opts);vis.add(j);q.push(j);gaps.add(pair(i,j))
 }
 S.walls=[]
 for(let i=0;i<60;i++){
  const x=i%6*60,y=(i/6|0)*56
  if(i%6!==5&&!gaps.has(pair(i,i+1)))S.walls.push([x+60,y,x+60,y+56])
  if(i<54&&!gaps.has(pair(i,i+6)))S.walls.push([x,y+56,x+60,y+56])
 }
 S.pits=shuffle(seq(56,i=>i+2)).slice(0,2+S.round).map(j=>[j%6*60+15,(j/6|0)*56+15])
 S.ball={x:330,y:532,vx:0,vy:0};S.tilt=[[0,0],[0,0]]
}
function pushWall(b,x,y,u,v,r,bounce=.22,kick=0){
 const d=(u-x)**2+(v-y)**2,t=d?clamp(((b.x-x)*(u-x)+(b.y-y)*(v-y))/d,0,1):0
 let dx=b.x-x-t*(u-x),dy=b.y-y-t*(v-y),n=hyp(dx,dy)
 if(n>=r||!n)return
 dx/=n;dy/=n;b.x+=dx*(r-n);b.y+=dy*(r-n)
 let speed=b.vx*dx+b.vy*dy
 if(speed<0||kick){let imp=kick-Math.min(speed,0)*(1+bounce);b.vx+=imp*dx;b.vy+=imp*dy}
 return true
}
function labyrinth(){
 // Birch plies and recessed metal tracks.
 rect(0,0,360,560,wash(0,0,340,560,'#ba8555','#e2b97a','#eecb90','#c69157'),0)
 for(let i=0;i<6;i++){
  rect(i*60,0,60,560,i%2?'#ffe7b11d':'#6533180c',0)
  line(i*60,0,i*60,560,.75,'#723e233b')
 }
 for(let x=-5;x<366;x+=2.1){
  c.beginPath()
  for(let y=0;y<=570;y+=8){
   const z=x+Math.sin(x*.087+y*.022)*3+Math.sin(.011*y+x)*1.7
   c.lineTo(z,y)
  }
  c.strokeStyle=Math.cos(x)>0?'#8f4f2319':'#fff0bf29';c.lineWidth=.5+Math.sin(x*.35)*.25;c.stroke()
 }
 dust(8300,1,2)
 for(const a of [0,1])atSeat(a,()=>{
  const col=a?'#e45736':'#059c8e'
  rect(0,280,360,280,col+'0b',0)
  line(0,280,360,280,1.2,col+'99')
  for(const x of [6,354]){
   line(x,283,x,545,1.2,col+'95')
   for(let y=299;y<540;y+=56)dot(x,y,2,col)
  }
 })
 for(const [x,y,u,v] of S.walls){
  line(x+2,y+4,u+2,v+4,7,'#2f1e1a56')
  line(x+1,y+2,u+1,v+2,6.5,'#533123')
 }
 for(const [x,y,u,v] of S.walls){
  line(x,y,u,v,6.4,'#4d2a23')
  line(x-.4,y-.4,u-.4,v-.4,4.6,'#90553b')
  line(x-.9,y-.9,u-.9,v-.9,1.2,'#efb16d')
 }
 const joints=new Set()
 for(const [x,y,u,v] of S.walls)for(const j of [x+y*361,u+v*361])joints.add(j)
 for(const n of joints)rivet(n%361,Math.floor(n/361),2.3)
 contour(0,0,360,560,'#42261f',15,7)
 contour(2,2,356,556,'#f1ca77',13,1)
 for(const [x,y] of S.pits){
  dot(x,y+2,14,'#f9d79c');dot(x,y,14,'#69382a');dot(x,y,11.6,light(x,y+4,15,'#351b1f','#0d1423'))
  ring(x,y,13,'#ed563a',1.5)
  for(let j=0;j<6;j++)ring(x,y,12.8,'#ffdca0',1.5,j*Math.PI/3,j*Math.PI/3+.5)
 }
 dot(30,28,22,'#643820');dot(30,28,19,wash(22,8,39,44,'#ffd163','#a56228'))
 ring(30,28,17,'#fff6a0',1);dot(30,28,15,'#8d5629')
 gleam(30,28,12,'#ffdf7c')
 ring(330,532,17,'#6f533c96',1.5)
 ring(330,532,13,'#6f533c96',1.5)
}
function metalBall(x,y,r,col){
 dot(x+2,y+3,r+3,light(x+2,y+3,r+3,'#08101c99','#08101c48','#08101c00'))
 dot(x,y,r+1,'#2a3546')
 dot(x,y,r,wash(x-r*.4,y-r,x+r*.4,y+r,'#a6b7d6','#faffff','#899ab3','#233044',col,'#373953'))
 ring(x,y,r*.8,'#ffffffa1',.8,.5,2.1)
 oval(x-r*.25,y-r*.55,r*.29,r*.1,'#fff')
}
games.drift={net:'fast',solo:true,init(){makeMaze()},input(a,k,x,y){
 if(k==='delta')S.tilt[a]=[clamp(x/46,-1,1),clamp(y/46,-1,1)]
 if(k==='up'||k==='cancel')S.tilt[a]=[0,0]
},frame(dt){
 if(S.tick<(S.fallUntil||0))return
 const b=S.ball,a=bot()?0:+(b.y<280),[x,y]=S.tilt[a],norm=Math.max(1,hyp(x,y))
 const friction=Math.exp(-dt*(x||y?4.45:9.4))
 b.vx=(b.vx+x/norm*dt*1080)*friction;b.vy=(b.vy+y/norm*dt*1080)*friction
 b.x+=dt*b.vx;b.y+=dt*b.vy
 if(b.x<12||b.x>348){b.x=clamp(b.x,12,348);b.vx*=-.23}
 if(b.y<12||b.y>548){b.y=clamp(b.y,12,548);b.vy*=-.23}
 const speed=hyp(b.vx,b.vy)
 for(const w of S.walls)pushWall(b,...w,13)
 if(predicting)return
 if(speed-hyp(b.vx,b.vy)>55&&S.tick>(arcadeLocal.bump||0)){
  ping(309,.059,.026);arcadeLocal.bump=S.tick+100
 }
 if(S.pits.some(([x,y])=>hyp(b.x-x,b.y-y)<11)){
  S.score[1]++;S.fallUntil=S.tick+450;S.fall=[b.x,b.y]
  S.ball={x:330,y:532,vx:0,vy:0};S.tilt=[[0,0],[0,0]]
  jolt(b.x,b.y,'#ff5144',.85,142)
 }else if(hyp(b.x-30,b.y-28)<18){
  S.score[0]++;jolt(30,28,'#ffdd67',1.3,830)
  if(S.round===3)finish(2,t('通关 · 用时 ','Cleared in ')+Math.ceil(S.tick/1000)+'s')
  else{S.round++;makeMaze()}
 }
},draw(){
 field(Math.floor(S.tick/1000)+'s',false,null)
 printLayer(labyrinth,S.round)
 const b=S.ball,p=bot()?0:+(b.y<280),col=colors[p]
 ring(30,28,22+Math.sin(S.tick*.005)*1.4,'#fff6ab',1.8)
 if(!bot())atSeat(p,()=>{
  for(const x of [6,354])for(let y=299;y<540;y+=56)dot(x,y,2.6,col)
 })
 for(const v of inputs.values()){
  const dx=v.px-v.x,dy=v.py-v.y,n=Math.max(1,hyp(dx,dy)/33)
  c.save();c.globalAlpha=.73
  dot(v.x,v.y,35,'#0c102359');ring(v.x,v.y,35,'#f8fff5a6',1.5)
  line(v.x,v.y,v.x+dx/n,v.y+dy/n,5,colors[v.a])
  dot(v.x+dx/n,v.y+dy/n,10,colors[v.a]);c.restore()
 }
 const fall=S.fallUntil||0
 if(fall>S.tick&&S.fall){
  const k=clamp((fall-S.tick)/450,0,1)
  if(k>.45)metalBall(...S.fall,10*(k-.45)/.55,col)
  else ring(b.x,b.y,13+10*k,'#fff8e2',2.5)
 }else{
  const [x,y]=S.tilt[p]
  if(hyp(x,y)>.1)line(b.x,b.y,b.x+x*20,b.y+y*20,3,'#3d2c21aa')
  metalBall(b.x,b.y,10,col)
  if(!bot())ring(b.x,b.y,12.5,col,1.8)
 }
 finishFrame()
}}
function newPin(){
 S.ball={x:307,y:420,vx:-45,vy:-790};S.hold=[false,false];S.angles=[.38,.38];S.delay=1
 S.combo=0;S.comboUntil=0;S.tail=[]
}
function observatory(){
 rect(0,0,360,560,light(180,130,336,'#402661','#1c2047','#091a2d'),0)
 for(let j=0;j<165;j++){
  const x=(j*91.39)%350,y=((j+40)*(j+121)*17.39)%560
  if(j%13===0)gleam(x,y,2.2,'#eef0ff91')
  else dot(x,y,j%5*.18+.25,'#fbfbff82')
 }
 for(let j=1;j<=4;j++){
  c.save();c.translate(180,193);c.rotate(j*.29)
  c.scale(1,1.45);ring(0,0,38*j,'#aaa9ff32',.8);c.restore()
 }
 dot(179,230,67,light(179,230,67,'#9959dc73','#9959dc00'))
 for(const a of [0,1]){
  c.save();if(a){c.translate(360,0);c.scale(-1,1)}
  polygon([[11,405],[72,459],[50,431],[38,396]],'#733871')
  polygon([[54,360],[73,380],[122,412],[74,401]],a?'#db685365':'#35bcb06b')
  for(let j=0;j<12;j++)line(24,143+j*13,26,149+j*13,2,'#ffffff88')
  for(const [x,y] of [[76,458],[122,412],[65,33],[14,120],[14,405]])rivet(x,y,4)
  for(let j=0;j<4;j++)line(71+j*15,464+j*8,82+j*15,470+j*8,3,colors[a]+'80')
  c.restore()
 }
 for(const w of S.rails){
  line(...w,14,'#141333')
  line(...w,10,'#686bc1')
  line(...w,6,'#343c80')
  line(...w,2,'#d8e2ff')
 }
 for(const [x,y] of [[65,33],[14,120],[14,405],[346,120],[346,405],[286,33]])rivet(x,y,4.4)
 label('G G B',180,79,15,'#e1d6ff6b')
 ring(180,383,36,'#bb9cea4e',1)
 ring(180,383,40,'#bb9cea4e',1)
 for(let j=0;j<9;j++)gleam(108+18*j,552,3,'#fceecf63')
 dust(2900)
}
function flipperContact(b,x,a,prev,next,dt){
 const dir=a?-1:1,dx=89*dir*Math.cos(next),dy=89*Math.sin(next)
 const f=clamp(((b.x-x)*dx+(b.y-458)*dy)/(89*89),0,1)
 let X=b.x-x-dx*f,Y=b.y-458-dy*f,d=hyp(X,Y)
 if(d>=18||!d)return
 X/=d;Y/=d;b.x+=X*(18-d);b.y+=Y*(18-d)
 const rate=(next-prev)/dt
 const surfaceV=clamp((dy*-dir*X+dx*dir*Y)*f*rate,-220,560)
 const delta=surfaceV-X*b.vx-Y*b.vy
 if(delta>0){
  const impulse=delta*(surfaceV>10?1.35:1.78)
  b.vx+=impulse*X;b.vy+=impulse*Y
  if(surfaceV>90)jolt(b.x,b.y,colors[a],.7,315)
 }
}
games.pin={onlySolo:true,solo:true,rules:()=>t('按住左右半场控制挡板。2 秒内连续撞星核可叠加倍率，最高 5 倍。共 3 颗球。','Hold either half to flip. Chain bumpers within 2 seconds for up to 5× points. Three balls.'),
init(){
 S.bump=[[108,145],[242,145],[179,230],[65,312],[289,312]].map(([x,y])=>[x+rand(17)-8,y+rand(21)-10,23+rand(6),0])
 S.rails=[[14,120,65,33],[65,33,286,33],[286,33,346,120],[14,120,14,405],[346,120,346,405],[14,405,76,458],[346,405,284,458],[76,385,122,412],[284,385,238,412]]
 newPin()
},input(a,k){
 if(k==='down'&&!S.hold[a])ping(244,.056)
 if(k!=='move')S.hold[a]=k==='down'
},frame(dt){
 if(S.delay>0){S.delay-=dt;return}
 const b=S.ball;b.vy+=dt*681;b.x+=dt*b.vx;b.y+=dt*b.vy
 for(const w of S.rails)pushWall(b,...w,14,.87)
 for(const z of S.bump){
  const [x,y,r,last]=z
  if(pushWall(b,x,y,x,y,10+r,.94,last<S.tick?110:0)&&last<S.tick){
   z[3]=S.tick+148
   S.combo=S.tick<(S.comboUntil||0)?Math.min(5,(S.combo||0)+1):1
   S.comboUntil=S.tick+2000;S.score[0]+=100*S.combo
   jolt(x,y,'#ffd273',1.1,582+S.combo*93)
  }
 }
 for(const a of [0,1]){
  const f=S.angles[a],x=a?284:76
  const next=clamp(f+(S.hold[a]?-15:10)*dt,-.54,.38)
  S.angles[a]=next
  flipperContact(b,x,a,f,next,dt)
 }
 const d=hyp(b.vx,b.vy)
 if(d>872){b.vx*=872/d;b.vy*=872/d}
 S.tail??=[]
 if(!S.tail.length||S.tick-S.tail.at(-1)[2]>11)S.tail.push([b.x,b.y,S.tick])
 if(S.tail.length>8)S.tail.shift()
 if(b.y>570||b.x<0||b.x>360){
  S.round++;if(S.round>3)finish(3,S.score[0]+t(' 分',' pts'));else newPin()
 }
},draw(){
 field('● '+Math.max(0,4-S.round),false,null);printLayer(observatory)
 const active=S.comboUntil>S.tick
 if(active){
  label('×'+S.combo,180,383,23,'#ffdb7e')
  ring(180,383,36,'#ffc777',2.5,-Math.PI/2,tau*(S.comboUntil-S.tick)/2000-Math.PI/2)
 }else gleam(180,383,13,'#f1d3ff97')
 S.bump.forEach(([x,y,r,last],i)=>{
  const hot=last>S.tick,col=i===2?'#ffdc77':colors[i%2]
  dot(x,y,1.65*r,light(x,y,1.65*r,col+(hot?'ff':'91'),col+'00'))
  dot(x,y+3,r+1,'#0e0d2d')
  dot(x,y,r,wash(x,y-r,x,y+r,'#fff',col,'#4f3681'))
  dot(x,y,r-4,hot?'#fff':'#231840');ring(x,y,r-7,col,1.5)
  gleam(x,y,r*.57,hot?'#a04d6d':col)
  ring(x,y,r+4,col+'89',1.3)
 })
 for(const a of [0,1]){
  const v=S.angles[a],x=a?284:76,s=a?-1:1,X=x+s*89*Math.cos(v),Y=458+89*Math.sin(v)
  line(x,461,X,Y+3,17,'#11132c')
  line(x,458,X,Y,16,colors[a]);line(x,455,X,Y-3,3,'#fff7eea4')
  rivet(x,458,5)
  rect(x-45,503,90,38,S.hold[a]?colors[a]:'#142337',14)
  contour(x-45,503,90,38,colors[a],14,1.6)
  label(a?'R':'L',x,522,19,S.hold[a]?'#16213a':colors[a])
 }
 for(const [i,p] of (S.tail||[]).entries())dot(p[0],p[1],i+1,'#c7bdfe45')
 metalBall(S.ball.x,S.ball.y,10,'#dfefff')
 finishFrame()
}}
