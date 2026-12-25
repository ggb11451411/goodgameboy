'use strict'
// Shared playfield in logical points. Each touch keeps its own seat until release.
let c,el,inputs=new Map(),keys={},fx=[],hudKey='',fieldW=360,fieldH=560
const tau=Math.PI*2,hyp=Math.hypot,other=p=>1-p
const multi=['ice','pong','fuse','guard','mole','drift','coil'],stitched=['ice','pong','coil','drift','guard']
function clearControls(){
 keys={};inputs.clear()
 if(S&&id==='pin')S.hold=[false,false]
 if(S&&id==='pool')S.pull=null
 if(S&&id==='drift')S.tilt=[[0,0],[0,0]]
}
function initCanvas(){
 stage('<canvas id="field" width="720" height="1120"></canvas>')
 el=$('field');c=el.getContext('2d');fx=[];hudKey='';clearControls();fit()
 el.onpointerdown=e=>{
  unlock();e.preventDefault()
  if(paused||S.end)return
  const [x,y]=coord(e)
  const a=id==='pin'?(x>=180?1:0):online()?me():id==='pool'?S.turn:bot()&&id==='drift'?0:y<280?1:0
  if(a===1&&bot()&&!['pin','guard'].includes(id))return
  if(online()&&multi.includes(id)&&!room.split&&a!==(y<280?1:0))return
  if([...inputs.values()].some(v=>v.a===a)&&!['mole','guard'].includes(id))return
  el.setPointerCapture(e.pointerId);inputs.set(e.pointerId,{x,y,a,px:x,py:y})
  control(a,'down',x,y)
 }
 el.onpointermove=e=>{
  const v=inputs.get(e.pointerId);if(!v||paused)return
  const [x,y]=coord(e);v.px=x;v.py=y
  if(id==='coil'||id==='drift'){
   if(id==='coil'&&hyp(x-v.x,y-v.y)<12)return
   control(v.a,'delta',x-v.x,y-v.y)
   if(id==='coil'){v.x=x;v.y=y}
  }else control(v.a,'move',x,y)
 }
 el.onpointercancel=el.onlostpointercapture=el.onpointerup=e=>{
  const v=inputs.get(e.pointerId);if(!v)return
  inputs.delete(e.pointerId)
  control(v.a,e.type==='pointerup'?'up':'cancel',v.px,v.py)
 }
}
function fit(){
 if(!S||!G.draw||!el)return
 const split=room?.split&&stitched.includes(id),h=split?280:560
 const dpr=Math.min(3,devicePixelRatio||1)
 const land=innerHeight<=480&&innerWidth>innerHeight
 const w=Math.max(130,Math.min($('stage').clientWidth||360,(innerHeight-(land?25:165))*360/h,split?760:525))
 el.style.width=w+'px';el.width=Math.round(w*dpr);el.height=Math.round(w*dpr*h/360)
 c.setTransform(el.width/360,0,0,el.height/h,0,split&&!guest()?-el.height:0)
}
addEventListener('resize',fit)
function coord(e){let b=el.getBoundingClientRect(),split=room?.split&&stitched.includes(id)
 return [(e.clientX-b.left)*360/b.width,(e.clientY-b.top)*(split?280:560)/b.height+(split&&!guest()?280:0)]}
function control(a,k,x,y){
 if(!S||paused||S.end||!G.input)return
 if(guest())sendMove({a,k,x,y})
 else G.input(a,k,x,y)
}
const binds={ArrowLeft:[0,-1,0],ArrowRight:[0,1,0],ArrowUp:[0,0,-1],ArrowDown:[0,0,1],KeyA:[1,-1,0],KeyD:[1,1,0],KeyW:[1,0,-1],KeyS:[1,0,1]}
addEventListener('keydown',e=>{
 if(!S||!G.draw||paused||S.end||e.repeat)return
 if(!binds[e.code]&&!['Space','KeyQ'].includes(e.code))return
 e.preventDefault();unlock()
 let [a,x,y]=binds[e.code]||[+(e.code==='KeyQ'),0,0]
 if(id==='pin')a=+(x>0)
 else if(online())a=me()
 else if(a&&bot())return
 keys[e.code]=[a,x,y]
 if(id==='coil'||id==='drift')control(a,'delta',x*60,y*60)
 if(id==='pin'||id==='fuse')control(a,'down',0,0)
})
addEventListener('keyup',e=>{let v=keys[e.code];delete keys[e.code];if(v&&S&&['pin','drift'].includes(id))control(v[0],'up',0,0)})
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
function finishFrame(){
 fx=fx.filter(v=>S.tick-v[4]<360&&S.tick>=v[4])
 for(let [x,y,u,v,at,col] of fx){let dt=(S.tick-at)/1000;dot(x+dt*u,y+dt*v,3*(1-dt/.36),col)}
 if(S.delay>0){rect(110,216,140,42,'#0b0d21d9',14);label(S.banner||Math.ceil(S.delay),180,237,26)}
}
function field(mid='',split=true,bg='#161e39'){
 const h=mid+S.score.join('_')+S.round;if(h!==hudKey){
  if(id==='pin'||id==='drift')$('score').innerHTML='<div class="bar"><b>'+S.score[0]+(id==='pin'?' pts':' / 3')+'</b><span>'+mid+'</span><span>'+(id==='pin'?t('最高 ','Best ')+read('best.pin',0):t('落坑 ','Pits ')+S.score[1])+'</span></div>'
  else hud(mid)
  hudKey=h
 }
 rect(0,0,360,560,bg,0)
 for(let y=10;y<560;y+=20)for(let x=10;x<360;x+=20)dot(x,y,.9,'#ffffff12')
 if(split){line(0,280,360,280,2,'#65759b66');rect(0,0,360,5,colors[1]);rect(0,555,360,5,colors[0])}
}
function rally(p,max,reset){
 if(predicting)return
 if(cup)max=Math.min(max,3)
 if(p>=0)S.score[p]++
 S.delay=1;S.banner=p<0?t('平局','DRAW'):side(p)+' +1';S.round++;ping(p?400:700,.18)
 if(p>=0&&S.score[p]>=max)finish(p)
 else reset()
}
function serve(){
 if(room&&room.host){room.tape=[];room.line=null}
 S.pads=[{x:180,y:493,tx:180,ty:493},{x:180,y:67,tx:180,ty:67}]
 S.ball={x:180,y:280,vx:(rand(2)?1:-1)*(17+rand(58)),vy:(S.round%2?1:-1)*(id==='ice'?148:238)}
 S.trail=[];S.next=0
}
function movePad(v,i,dt){
 const dx=v.tx-v.x,dy=v.ty-v.y,d=hyp(dx,dy)||1,vel=Math.min(d/dt,i&&bot()?(id==='ice'?273:256):1150)
 const vx=dx*vel/d,vy=dy*vel/d
 v.x+=vx*dt;v.y+=vy*dt
 return [vx,vy]
}
const duelBall={cpu:true,net:'fast',init(){serve();S.delay=1.6},input(a,k,x,y){
 if(k==='cancel'||k==='up')return
 const v=S.pads[a]
 v.tx=clamp(x,id==='ice'?25:39,id==='ice'?335:321)
 if(id==='ice')v.ty=clamp(y,a?28:305,a?255:532)
},frame(dt){
 if(!predicting&&room?.line){
  if(S.tick>=room.line.until)return rally(0,id==='ice'?5:7,serve)
  return
 }
 const serving=S.delay>0
 if(serving)S.delay-=dt
 const b=S.ball,ice=id==='ice',r=ice?11:8
 if(!serving&&bot()&&S.tick>S.next){
  S.next=S.tick+105+rand(70);let v=S.pads[1],attack=b.y<215&&b.y>v.y-20
  v.tx=clamp(b.x+b.vx*(attack?.08:.13)+rand(31)-15,32,328)
  if(ice)v.ty=attack?clamp(b.y+12,45,247):52
 }
 if(!predicting)for(const [a,x,y] of Object.values(keys)){const v=S.pads[a];control(a,'move',v.x+x*350*dt,v.y+y*350*dt)}
 if(serving){for(let i=0;i<2;i++)movePad(S.pads[i],i,dt);return}
 if(!predicting&&room?.modern&&room.host)recordReturn(room,dt)
 b.x+=dt*b.vx;b.y+=dt*b.vy
 if(b.x<r||b.x>360-r){b.x=clamp(b.x,r,360-r);b.vx=(b.x<=r?1:-1)*Math.abs(b.vx);ping(340)}
 for(let i of [0,1]){
  const v=S.pads[i],[vx,vy]=movePad(v,i,dt)
  if(ice){
   let D=hyp(b.x-v.x,b.y-v.y)
   if(D<35){
    const nx=D?(b.x-v.x)/D:0,ny=D?(b.y-v.y)/D:i?1:-1
    const hit=(vx-b.vx)*nx+(vy-b.vy)*ny
    b.x=v.x+35*nx;b.y=v.y+35*ny
    if(hit>0){if(predicting&&i===1)S.returned=true;b.vx+=1.87*hit*nx;b.vy+=1.87*hit*ny;sparks(b.x,b.y,colors[i]);ping(665)}
   }
  }else if(Math.abs(b.y-v.y)<16&&Math.abs(b.x-v.x)<45&&b.vy*(i?-1:1)>0){
   const a=clamp((b.x-v.x)/45,-1,1),speed=Math.min(565,hyp(b.vx,b.vy)*1.055)
   if(predicting&&i===1)S.returned=true
   b.vx=speed*a*.86;b.vy=(i?1:-1)*Math.sqrt(speed*speed-b.vx*b.vx)
   ping(590);sparks(b.x,b.y,colors[i])
  }
 }
 if(ice){
  if(b.y<r||b.y>560-r){
   if(Math.abs(b.x-180)<67)return duelGoal(+(b.y>280),5)
   b.y=clamp(b.y,r,560-r);b.vy=(b.y===r?1:-1)*Math.max(70,Math.abs(b.vy));ping(315)
  }
  let v=hyp(b.vx,b.vy)||1,f=clamp(v*.99965,115,790)/v;b.vx*=f;b.vy*=f
  if(Math.abs(b.vy)<12)b.vy=b.vy>=0?43:-43
 }else if(b.y<0||b.y>560)return duelGoal(+(b.y>280),7)
 if(!S.trail.length||S.tick-S.trail.at(-1)[2]>14)S.trail.push([b.x,b.y,S.tick])
 if(S.trail.length>9)S.trail.shift()
},draw(){
 const ice=id==='ice';field(cup?' / 3':ice?' / 5':' / 7')
 ring(180,280,64,'#8798c055');ring(180,280,8,'#8798c055')
 for(let i of [0,1]){
  const v=S.pads[i],col=colors[i]
  label(side(i),180,i?140:420,52,col+'25',!!i)
  if(ice){
   ring(180,i?0:560,94,col+'66');rect(110,i?0:550,140,10,'#080c21',2)
   line(112,i?12:548,248,i?12:548,2,col);orb(v.x,v.y,24,col);ring(v.x,v.y,15,'#15193977',4)
  }else rect(v.x-38,v.y-8,76,16,col,8)
 }
 S.trail.forEach(([x,y],i)=>dot(x,y,2+i*.8,'#98dcff35'))
 let b=S.ball;c.shadowColor='#96efff';c.shadowBlur=16;orb(b.x,b.y,ice?11:8,'#fff9d0');c.shadowBlur=0;finishFrame()
}}
games.ice=games.pong=duelBall
function resetSnake(){S.sn=[[16*23+8,16*24+8,16*25+8],[16*4+7,16*3+7,16*2+7]];S.dir=[-16,16];S.plan=[-16,16];S.food=[199,248,161];S.step=0}

function snakeCell(j,d){let x=j%16+(Math.abs(d)===1?d:0);let k=j+d;return x<0||x>15||k<0||k>=448?-1:k}
games.coil={cpu:true,net:'fast',init(){resetSnake();S.delay=2},input(a,k,x,y){
 if(k!=='delta')return
 let d=Math.abs(x)>Math.abs(y)?Math.sign(x):Math.sign(y)*16
 if(d&&d!==-S.dir[a])S.plan[a]=d
},frame(dt){
 if(S.delay>0){S.delay-=dt;return}
 S.step+=dt;if(S.step<Math.max(.097,.19-S.sn.flat().length*.002))return
 S.step=0
 const occ=new Set(S.sn.flat())
 if(bot()){
  S.plan[1]=choose([1,-1,16,-16].filter(d=>d!==-S.dir[1]),d=>{
   const j=snakeCell(S.sn[1][0],d)
   if(j<0||occ.has(j))return -100
   return -Math.min(...S.food.map(k=>hyp(j%16-k%16,(j>>4)-(k>>4))))+Math.random()*.6
  })
 }
 S.dir=S.plan.slice();let h=S.sn.map((s,i)=>snakeCell(s[0],S.dir[i]))
 let dead=h.map(j=>j<0||occ.has(j)||h[0]===h[1])
 if(dead.some(Boolean))return rally(dead[0]&&dead[1]?-1:+dead[0],3,resetSnake)
 S.sn.forEach((a,i)=>{a.unshift(h[i]);if(!S.food.includes(h[i]))a.pop();else{
   ping(760);let free=seq(448).filter(j=>!occ.has(j)&&!h.includes(j)&&!S.food.includes(j))
   if(free.length)S.food[S.food.indexOf(h[i])]=pick(free);else finish(i)
 }})
},draw(){
 field(' / 3')
 if(guest()&&S.plan[1]!==S.dir[1]){
  const j=snakeCell(S.sn[1][0],S.plan[1])
  if(j>=0)ring(j%16*20+30,(j>>4)*20+10,7,colors[1])
 }
 S.food.forEach(j=>orb(j%16*20+30,(j>>4)*20+10,6+Math.sin(S.tick*.006),'#ffe694'))
 S.sn.forEach((a,i)=>a.forEach((j,n)=>{const x=20+j%16*20,y=(j>>4)*20;rect(x+1,y+1,18,18,colors[i],5);if(!n){dot(x+6,y+9,2,'#101424');dot(x+14,y+9,2,'#101424')}}))
 finishFrame()
}}
function newMole(p){S.m[p]={serial:(S.m[p]?.serial||0)+1,j:pick(seq(9).filter(k=>k!==S.m[p]?.j)),life:.55+Math.random()*.44,gold:Math.random()<.19,ai:.33+Math.random()*.57}}
games.mole={cpu:true,net:'fast',init(){S.time=20;S.m=[];if(room)room.expiredMole=null;newMole(0);newMole(1);S.delay=1},input(a,k,x,y){
 if(k!=='down'||S.delay>0)return
 let m=S.m[a],X=m.j%3*106+74,Y=(m.j/3|0)*82+58+(a?0:280)
 if(hyp(x-X,y-Y)<40){S.score[a]+=m.gold?3:1;ping(670);sparks(X,Y,colors[a]);newMole(a)}
 else{S.score[a]=Math.max(0,S.score[a]-1);ping(185)}
},frame(dt){
 if(S.delay>0){S.delay-=dt;return}
 S.time-=dt;if(S.time<=0){S.time=0;return compare()}
 S.m.forEach((m,i)=>{m.life-=dt;m.ai-=dt;if(m.life<=0){
  if(i===1&&room?.modern)room.expiredMole={...m,tick:S.tick}
  newMole(i)
 }else if(bot()&&i&&m.ai<=0)G.input(i,'down',m.j%3*106+74,(m.j/3|0)*82+58)})
},draw(){
 field(Math.ceil(S.time)+'s')
 S.m.forEach((m,i)=>seq(9,j=>{
  let x=j%3*106+74,y=(j/3|0)*82+58+(i?0:280)
  dot(x,y,31,'#0b1026');ring(x,y,31,'#465377',2)
  if(m.j===j){
   let col=m.gold?'#ffda73':colors[i]
   c.save();c.translate(x,y);if(i)c.rotate(Math.PI)
   dot(-20,-16,9,col);dot(20,-16,9,col);orb(0,0,25,col);dot(-10,-5,3,'#0e1036');dot(10,-5,3,'#0e1036');dot(0,6,8,'#faf0de');dot(0,3,4,'#312132');c.restore()
  }
 }));finishFrame()
}}
function sparkStart(){S.owner=rand(2);S.time=4+Math.random()*5;S.wait=.25+Math.random()*.55;S.react=.12+Math.random()*.43}
games.fuse={cpu:true,net:'fast',init(){sparkStart();S.delay=1},input(a,k){
 if(a!==S.owner||k!=='down'||S.delay>0)return
 if(S.wait>0){S.wait=Math.min(1,S.wait+.2);ping(160);return}
 S.owner^=1;S.wait=.13+Math.random()*.52;S.react=.15+Math.random()*.36;ping(670)
},frame(dt){
 if(S.delay>0){S.delay-=dt;return}
 S.time-=dt;S.wait-=dt
 if(S.time<=0)return rally(1-S.owner,3,sparkStart)
 if(bot()&&S.owner&&S.wait<-S.react)G.input(1,'down')
},draw(){
 field(' / 3')
 for(let a of [0,1]){
 const y=a?140:420,on=S.owner===a
 if(on){ring(180,y,85,S.wait<=0?colors[a]:'#667598',9);orb(180,y,60,'#ff744e');label(S.time.toFixed(1),180,y,28,'#17152c',!!a)}
 label(on?(S.wait<=0?t('点我！','TAP!'):t('等亮圈','WAIT')):side(a),180,on?y+(a?-110:110):y,23,colors[a],!!a)
 }finishFrame()
}}


// Pocket table: fixed substeps, equal-mass impulses and cue-ball respot.
const holes=[[22,22],[338,22],[16,280],[344,280],[22,538],[338,538]]
function cueShot(x,y){
 const b=S.balls[0],dx=b.x-x,dy=b.y-y,d=hyp(dx,dy);S.pull=null
 if(d<9)return
 const speed=Math.min(920,d*8)
 b.vx=dx*speed/d;b.vy=dy*speed/d;S.shot++;S.rolling=true;S.gain=0;S.foul=false;ping(250,.1)
}
games.pool={net:'fast',solo:true,options:[['清台赛','Race'],['红彩轮换','Reds & colours']],rules:()=>variant?t('向后拉白球。先红后彩，彩球复位。红球清空后按 2–7 分顺序清彩。犯规换手，对手加 4 分。','Pull the cue ball back. Alternate reds and colours, respot colours, then clear 2–7 in order. A foul gives four points.'):rules('pool'),
 init(){
 S.balls=[];S.shot=0;S.need=1;S.rolling=false
 function ball(x,y,v,col){S.balls.push({x,y,ox:x,oy:y,v,col,vx:0,vy:0})}
 ball(180,425,0,'#fffef3')
 let n=0
 for(let row=0;row<(variant?3:5);row++)for(let j=0;j<=row;j++){
  let i=n++;ball(180+(j-row/2)*23,200-row*20,variant?1:i+1,variant?'#ea4757':['#ffd257','#78bcff','#ed5c66','#a084fc','#ff9855','#80e6a4','#bd4d6b','#111727'][i%8])
 }
 if(variant)[[94,414],[266,414],[180,375],[180,280],[180,232],[180,86]].forEach(([x,y],i)=>ball(x,y,i+2,['#feda45','#4dc274','#ab6c42','#4299e9','#f78abb','#14172f'][i]))
 },input(a,k,x,y){
 if(a!==S.turn||S.rolling)return
 let b=S.balls[0]
 if(k==='down'&&hyp(x-b.x,y-b.y)<48)S.pull=[x,y]
 if(k==='move'&&S.pull)S.pull=[x,y]
 if(k==='cancel')S.pull=null
 if(k==='up'&&S.pull)cueShot(x,y)
 },frame(dt){
 if(!S.rolling)return
 const a=S.balls
 for(let b of a)if(!b.gone){
  b.x+=b.vx*dt;b.y+=b.vy*dt
  const d=hyp(b.vx,b.vy)
  if(holes.some(([x,y])=>hyp(x-b.x,y-b.y)<19)){
   b.gone=true;ping(580);sparks(b.x,b.y,'#fff5c7')
   if(predicting)continue
   if(!b.v)S.foul=true
   else if(!variant)S.gain++
   else{
    const reds=a.some(z=>z.v===1&&!z.gone),ok=S.need===0?b.v>1:b.v===S.need
    if(ok){S.gain+=b.v;S.need=b.v===1?0:reds?1:S.need===0?2:S.need+1}
    else S.foul=true
    if(b.v>1&&(!ok||reds||S.need<=2))b.respot=true
   }
   continue
  }
  if(b.x<28||b.x>332){b.vx*=-.87;b.x=clamp(b.x,28,332)}
  if(b.y<28||b.y>532){b.vy*=-.87;b.y=clamp(b.y,28,532)}
  let f=d>4?Math.max(0,1-dt*(.44+92/d)):0;b.vx*=f;b.vy*=f
 }
 for(let i=0;i<a.length;i++)for(let j=0;j<i;j++){
  let b=a[i],q=a[j];if(b.gone||q.gone)continue
  let x=b.x-q.x,y=b.y-q.y,d=hyp(x,y)||.01;if(d>22)continue
  let nx=x/d,ny=y/d,m=(22-d)*.501
  b.x+=nx*m;b.y+=ny*m;q.x-=nx*m;q.y-=ny*m
  let imp=((q.vx-b.vx)*nx+(q.vy-b.vy)*ny)*.98
  if(imp>0){b.vx+=nx*imp;b.vy+=ny*imp;q.vx-=nx*imp;q.vy-=ny*imp;if(imp>85)ping(420,.04)}
 }
 if(!predicting&&!a.some(b=>!b.gone&&(b.vx||b.vy))){
  S.rolling=false
  for(const b of a)if(b.respot||!b.v&&b.gone){
   b.vx=b.vy=0;b.x=b.ox;b.y=b.oy
   while(a.some(z=>!z.gone&&hyp(z.x-b.x,z.y-b.y)<23)){b.x=42+rand(275);b.y=45+rand(470)}
   b.respot=b.gone=false
  }
  if(!S.foul)S.score[S.turn]+=S.gain
  else if(variant)S.score[1-S.turn]+=4
  if(!S.gain||S.foul){if(!bot())S.turn^=1;if(variant)S.need=a.some(b=>b.v===1&&!b.gone)?1:Math.min(...a.filter(b=>b.v&&!b.gone).map(b=>b.v))}
  if(a.slice(1).every(b=>b.gone))bot()?finish(0):compare()
 }
 },draw(){
 field(side(S.turn)+(variant?' · '+(S.need===0?t('彩','Any colour'):S.need):''),false,'#513237')
 rect(10,10,340,540,'#238574',13);rect(17,17,326,526,'#166456',10);line(18,414,342,414,1,'#ffffff66');ring(180,414,86,'#ffffff66',1,0,Math.PI)
 holes.forEach(([x,y])=>{dot(x,y,18,'#c9a56a');dot(x,y,15,'#091a25')})
 for(let b of S.balls)if(!b.gone){orb(b.x,b.y,11,b.col);if(b.v){dot(b.x,b.y,6,'#ffffee');label(b.v,b.x,b.y,9,'#100d2b')}}
 if(S.pull){
  let b=S.balls[0],[x,y]=S.pull,a=Math.atan2(b.y-y,b.x-x),dx=Math.cos(a),dy=Math.sin(a)
  for(let d=20;d<155;d+=9)dot(b.x+d*dx,b.y+d*dy,1.6,'#fffc')
  line(x,y,x-120*dx,y-120*dy,6,'#ffdf9b')
  rect(33,548,clamp(hyp(b.x-x,b.y-y)*2.55,1,290),6,'#ffe256')
 }
 finishFrame()
}}
const lanePath=[[0,97],[94,97],[94,213],[265,213],[265,76],[352,76]]
const pads=[[47,153],[151,143],[210,155],[315,152],[175,251],[213,57]]
function lane(a,x,y){return a?[360-x,280-y]:[x,280+y]}
function pathPoint(d){for(let i=1;i<lanePath.length;i++){
 const [x,y]=lanePath[i-1],[u,v]=lanePath[i],n=hyp(u-x,v-y)
 if(d<=n)return [x+(u-x)*d/n,y+(v-y)*d/n];d-=n
}return null}
games.guard={solo:true,net:'fast',init(){S.wave=1;S.life=12;S.score=[80,80];S.spawn=4;S.timer=5;S.units=[];S.towers=[[],[]];S.beams=[]},
input(a,k,x,y){
 if(k!=='down')return
 if(bot())a=+(y<280)
 pads.forEach(([u,v],i)=>{
  let [X,Y]=lane(a,u,v),tower=S.towers[a][i],lv=tower?.lv||0,price=[35,50,75][lv]
  if(hyp(x-X,y-Y)<30&&S.score[a]>=price){
   S.score[a]-=price;S.towers[a][i]={lv:lv+1,cd:0};ping(600)
  }
 })
},frame(dt){
 S.timer-=dt
 if(S.spawn&&S.timer<=0){
  for(let a of [0,1]){
   const boss=S.spawn===1&&S.wave%4===0,hp=(8+S.wave*5)*(boss?3:1)
   S.units.push({d:0,a,hp,max:hp,v:29+S.wave*4+(S.spawn%3)*4,boss})
  }S.spawn--;S.timer=1.02
 }
 S.beams=S.beams.filter(b=>b.until>S.tick)
 for(let u of S.units){
  u.d+=dt*u.v;if(!pathPoint(u.d)){S.life-=u.boss?3:1;u.hp=0;ping(150,.2)}
 }
 S.towers.forEach((arr,a)=>arr.forEach((tower,i)=>{
  if(!tower)return
  tower.cd-=dt;if(tower.cd>0)return
  const [x,y]=pads[i]
  const best=choose(S.units.filter(u=>{
   if(u.a!==a||u.hp<=0)return false
   let [X,Y]=pathPoint(u.d);return hyp(x-X,y-Y)<88+tower.lv*14
  }),u=>u.d)
  if(best){
   tower.cd=.49-.07*tower.lv;best.hp-=3+2*tower.lv
   if(best.hp<=0)S.score[a]+=8
   S.beams.push({xy:[...lane(a,x,y),...lane(a,...pathPoint(best.d))],a,until:S.tick+90})
  }
 }))
 S.units=S.units.filter(u=>u.hp>0)
 if(S.life<=0)return finish(3,t('防线失守 · 第 ','Fell on wave ')+S.wave)
 if(!S.spawn&&!S.units.length){
  if(S.wave===8)return finish(2,t('八波全守住了！','All eight waves cleared!'))
  S.wave++;S.spawn=3+S.wave;S.timer=2.5;S.score=S.score.map(x=>x+17)
 }
},draw(){
 field('♥ '+S.life+'  ·  '+S.wave+'/8')
 for(let a of [0,1]){
  const col=colors[a]
  for(let i=1;i<lanePath.length;i++)line(...lane(a,...lanePath[i-1]),...lane(a,...lanePath[i]),25,'#303e61')
  for(let d=0;pathPoint(d);d+=15)dot(...lane(a,...pathPoint(d),),2,'#647297')
  pads.forEach(([x,y],i)=>{
   const [X,Y]=lane(a,x,y),v=S.towers[a][i]?.lv||0
   dot(X,Y,21,v?col:'#29365c');ring(X,Y,22,col,1)
   label(v?'◆'+v:'+35',X,Y,13,v?'#151634':col,!!a)
  })
  label('● '+S.score[a]+'    ↑50 / 75',...lane(a,100,24),13,col,!!a)
 }
 S.units.forEach(u=>{
  const [x,y]=lane(u.a,...pathPoint(u.d)),r=u.boss?14:10
  orb(x,y,r,u.boss?'#e07dff':'#ffd26d');line(x-10,y-r-4,x-10+20*u.hp/u.max,y-r-4,3,'#fff')
 })
 S.beams.forEach(b=>line(...b.xy,3,colors[b.a]));if(S.timer>1.1)label(Math.ceil(S.timer),180,280,26)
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
games.drift={net:'fast',solo:true,init(){makeMaze()},input(a,k,x,y){
 if(k==='delta')S.tilt[a]=[clamp(x/46,-1,1),clamp(y/46,-1,1)]
 if(k==='up'||k==='cancel')S.tilt[a]=[0,0]
},frame(dt){
 const b=S.ball,a=bot()?0:+(b.y<280),[x,y]=S.tilt[a]
 b.vx=(b.vx+x*dt*950)*Math.exp(-dt*4);b.vy=(b.vy+y*dt*950)*Math.exp(-dt*4)
 b.x=clamp(b.x+dt*b.vx,11,349);b.y=clamp(b.y+dt*b.vy,11,549)
 for(const w of S.walls)pushWall(b,...w,13)
 if(predicting)return
 if(S.pits.some(([x,y])=>hyp(b.x-x,b.y-y)<11)){S.score[1]++;S.ball={x:330,y:532,vx:0,vy:0};ping(140)}
 if(hyp(b.x-30,b.y-28)<18){
  S.score[0]++
  if(S.round===3)finish(2,t('通关 · 用时 ','Cleared in ')+Math.ceil(S.tick/1000)+'s')
  else{S.round++;ping(850);makeMaze()}
 }
},draw(){
 field(Math.floor(S.tick/1000)+'s')
 for(const w of S.walls)line(...w,6,'#8286d7')
 S.pits.forEach(([x,y])=>{dot(x,y,11,'#070918');ring(x,y,11,'#f3697a',2)})
 ring(30,28,18,'#f7da78',4);label('★',30,28,15,'#f7da78')
 const b=S.ball;orb(b.x,b.y,10,bot()?'#fff':colors[+(b.y<280)])
}}
function newPin(){S.ball={x:307,y:420,vx:-45,vy:-790};S.hold=[false,false];S.angles=[.38,.38];S.delay=1}
games.pin={onlySolo:true,solo:true,init(){
 S.bump=[[108,145],[242,145],[179,230],[65,312],[289,312]].map(([x,y])=>[x+rand(25)-12,y+rand(34)-17,22+rand(9),0])
 S.rails=[[14,120,65,33],[65,33,286,33],[286,33,346,120],[14,120,14,405],[346,120,346,405],[14,405,76,458],[346,405,284,458],[76,385,122,412],[284,385,238,412]]
 newPin()
},input(a,k){if(k!=='move')S.hold[a]=k==='down'},frame(dt){
 if(S.delay>0){S.delay-=dt;return}
 const b=S.ball;b.vy+=dt*660;b.x+=dt*b.vx;b.y+=dt*b.vy
 for(let w of S.rails)pushWall(b,...w,14,.87)
 for(let z of S.bump){
  let [x,y,r,last]=z
  if(pushWall(b,x,y,x,y,10+r,.94,100)&&last<S.tick){z[3]=S.tick+110;S.score[0]+=100;sparks(x,y,'#ffd273');ping(730)}
 }
 for(let a of [0,1]){
  const f=S.angles[a],s=a?-1:1,x=a?284:76
  S.angles[a]=clamp(f+(S.hold[a]?-1:1)*dt*13,-.54,.38)
  const v=S.angles[a]
  if(pushWall(b,x,458,x+s*89*Math.cos(v),458+89*Math.sin(v),18,.82)&&v<f&&b.y<475){b.vy=-670;b.vx+=s*rand(220);ping(370)}
 }
 const d=hyp(b.vx,b.vy)
 if(d>880){b.vx*=880/d;b.vy*=880/d}
 if(b.y>570||b.x<0||b.x>360){S.round++;if(S.round>3)finish(3,S.score[0]+t(' 分',' pts'));else newPin()}
},draw(){
 field('● '+(4-S.round),false)
 S.rails.forEach(w=>line(...w,8,'#8695ed'))
 S.bump.forEach(([x,y,r,last],i)=>{orb(x,y,r,last>S.tick?'white':colors[i%2]);label('✦',x,y,24,'#242645')})
 for(let a of [0,1]){let v=S.angles[a],x=a?284:76;line(x,458,x+(a?-1:1)*89*Math.cos(v),458+89*Math.sin(v),16,colors[a]);label(a?'R':'L',x,522,23,colors[a])}
 orb(S.ball.x,S.ball.y,10,'#fffffb');finishFrame()
}}

