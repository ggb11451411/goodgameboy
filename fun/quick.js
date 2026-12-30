'use strict'
// Eight simultaneous duels. The relay carries presses and compact host state.
// All movement follows the match clock, including when a guest renders between packets.
;(()=>{
const ink='#090f22',paper='#fff7e4',sun='#ffd36e',blue='#72d5ff',red='#ff566d',muted='#acbcd6',lilac='#bc9afa'
const tones=['#67efcc','#ff966d']
const palette=[tones[0],sun,'#ff855d']
const twins=f=>[f(0),f(1)], chooseLane=x=>clamp(Math.floor(x/120),0,2),lane=j=>60+120*j
const ms=()=>S.tick-S.startAt, half=a=>a&&mode==='local',secs=n=>Math.ceil(Math.max(0,n)/1000)+' s'
const grace=()=>room?.modern?225:20
const nowGoal=d=>ms()>=d+grace()
let backdrops=[],backKey='',lastHUD='',lastFx=[],lastTone='',preview=null
function burst(a,k,zone=1){
 const p=S.pilots[a]
 p.pulse=S.tick;p.fx=k;p.zone=zone;p.serial++
}
function win(a){if(a>=0)S.score[a]++}
function most(left,right,deadHeat=0){return Math.abs(left-right)<=deadHeat?-1:+(left<right)}
function nextRound(){S.round++;S.startAt=S.tick;G.deal()}
function complete(){compare()}
function pxText(s,x,y,r=16,color=paper,width=333,w=850,align='center'){
 c.font=w+' '+r+'px system-ui,-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif'
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(String(s),x,y,width)
}
function gradient(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
 return g
}
function glow(x,y,r,col,strength=.35){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col+'00')
 c.save();c.globalAlpha*=strength;dot(x,y,r,g);c.restore()
}
function poly(col,...pts){
 c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1])
 for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 c.closePath();c.fill()
}
function star(x,y,r,col=sun){
 c.save();c.translate(x,y)
 const pts=[]
 for(let j=0;j<10;j++){
  const u=(j%2?.49:1)*r,a=tau*j/10
  pts.push(u*Math.sin(a),-u*Math.cos(a))
 }
 poly(col,...pts)
 c.restore()
}
function light(x,y,f,r=7){glow(x,y,r*3,f,.5);dot(x,y,r,f);dot(x-r*.24,y-r*.36,r*.31,'#ffffff93')}
function ticks(x,y,step,n,w,h,f){
 for(let j=0;j<n;j++)rect(x+j*step,y,w,h,f,.8)
}
function plate(x,y,w,h,r,top,bot,edge='#030815'){
 rect(x,y+4,w,h,edge,r)
 rect(x,y,w,h,gradient(y,h,top,bot),r)
 line(x+r,y+1,x+w-r,y+1,1,'#ffffff40')
}
function chip(s,x,y,w,col=paper){
 rect(x-w*.5,y-12,w,24,'#040a1cc7',9);pxText(s,x,y+.5,13,col,w-9)
}
function status(a,caption,detail){
 const col=tones[a]
 rect(10,10,87,28,col,8)
 pxText(side(a),32,24,14,ink,33)
 rect(54,13,40,22,ink,6)
 pxText(S.score[a],74,24,15,col,36)
 pxText(caption,180,24,14,paper,153)
 if(detail)chip(detail,304,24,91,col)
}
function dialProgress(cx,cy,r,fraction,col,w){
 const t=clamp(fraction,0,1);ring(cx,cy,r,ink,w+2)
 if(t)ring(cx,cy,r,col,w,-tau*.25,t*tau-tau*.25)
}
function threePads(a,y,names,show,invalid,icon,h=71){
 for(let j=0;j<3;j++){
  const x=lane(j),lit=show===j,dim=invalid?.(j),col=palette[j],top=y+(lit?4:0)
  if(lit)glow(x,y+h*.46,87,col,.42)
  plate(x-51,top,102,h,13,dim?'#293348':lit?col:'#334862',dim?'#131a2b':lit?col:'#18263d',dim?ink:col+'90')
  c.save()
  if(dim)c.globalAlpha=.36
  icon(j,x,top+(names?h*.36:h*.48),lit?ink:col)
  if(names)pxText(names[j],x,top+h-15,13,lit?ink:paper,95)
  c.restore()
 }
}
function soundMark(mark,freq,d=.085){
 if(lastTone!==mark&&!paused&&!S.end){lastTone=mark;ping(freq,d,.044)}
}
function makeBackground(a,w,h){
 const original=c,off=document.createElement('canvas')
 off.width=w;off.height=h
 try{
  c=off.getContext('2d');c.scale(w/360,h/280)
  const col=tones[a]
  rect(0,0,360,280,gradient(0,280,'#192844','#10162e','#080f22'),0)
  glow(177,120,232,col,.14)
  G.sky?.(a,col)
  if(!G.openSky){
   for(let j=0;j<28;j++){
    const x=(j%2?352:8),y=6+(j>>1)*21
    line(x,y,x,y+3,1.5,'#ffffff18')
   }
   for(const x of [0,1])for(const y of [0,1]){
    const k=x?360:0,b=y?280:0
    poly(col+'33',k,b,k+(x?-18:18),b,k,b+(y?-18:18))
   }
  }
  line(18,279,342,279,1,col+'54')
 }finally{c=original}
 return off
}
function draw(){
 const time=ms(),header=G.heading(Math.max(0,time))
 const key=header+' '+S.score.join(' ')+S.round
 if(key!==lastHUD){lastHUD=key;hud(header)}
 const w=Math.min(1080,el.width),h=Math.round(w*280/360)
 if(backKey!==id+w){backKey=id+w;backdrops=twins(a=>makeBackground(a,w,h))}
 const intro=time<0
 if(intro)soundMark('pre'+Math.ceil(-time/650),465,.06)
 else if(time<250)soundMark('go',935,.095)
 for(const a of [0,1]){
  const p=S.pilots[a],col=tones[a],dt=S.tick-p.pulse
  c.save()
  c.translate(0,a===me()?280:0)
  if(half(a)){c.translate(360,280);c.rotate(Math.PI)}
  c.beginPath();c.rect(0,0,360,280);c.clip();c.drawImage(backdrops[a],0,0,360,280)
  const shown=Math.max(0,time)
  G.paint(a,p,shown,col,dt)
  if(p.serial!==lastFx[a]){
   lastFx[a]=p.serial
   if(dt<300&&!paused){
    if(p.fx<0)ping(157,.12,.052)
    else if(id==='turbo')ping(170+(p.serial%5)*31,.054,.036)
    else ping((p.fx>1?950:530)+a*105+46*p.zone,.10,.04)
   }
  }
  if(dt>=0&&dt<190){
   const f=1-dt/190
   c.save();c.globalAlpha=.55*f
   const edge=p.fx<0?red:p.fx>1?sun:col
   line(26,277,334,277,4,edge)
   for(let j=0;j<3;j++)for(const x of [12,348])line(x,260-j*8,x,258-j*8,3,edge)
   c.restore()
  }
  if(intro){
   const n=Math.ceil(-time/650)
   rect(0,0,360,280,'#040b1fa6',0);glow(180,137,102,col,.39)
   dot(180,137,54,ink);dialProgress(180,137,52,(-time/650)%1,col,5)
   pxText(n,180,136,54,paper)
   chip(side(a)+'   ·   '+t('准备','READY'),180,219,117,col)
  }else if(preview&&preview.a===a&&performance.now()-preview.at<200){
   const d=(performance.now()-preview.at)/200
   c.save();c.globalAlpha=(1-d)*.8;ring(preview.x,preview.y,11+d*23,col,2);c.restore()
  }
  c.restore()
 }
}
function input(a,k,x,y,wire){
 if(k!=='down'||!S||S.end||paused||ms()<0)return
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>360||y<0||y>560||Boolean(a)!==(y<280))return
 const p=S.pilots[a]
 // A guest can only backdate a press within one bounded transit window.
 const allowance=a===1&&room?.modern&&Number.isFinite(wire)?Math.min(210,returnWindow(room)+30):0
 const at=allowance?clamp(wire,S.tick-allowance,S.tick):S.tick
 const time=at-S.startAt
 if(time<0)return
 if(G.chords){
  // Chord games can receive two fingers in one frame, or several presses in
  // one relay packet. Sequence numbers filter replays. Allow a short burst
  // while keeping the sustained 23 ms per tap limit on the host clock.
  const now=ms(),next=Math.max(now,p.nextTap??0)
  if(next-now>11*23)return
  p.nextTap=next+23
 }else if(time<p.last+23)return
 p.last=time
 G.press(a,p,time,chooseLane(half(a)?360-x:x))
}
function oneFrame(){
 if(S.quickTick===S.tick||ms()<0||S.end)return
 S.quickTick=S.tick;const n=ms()
 if(bot()&&n>=S.aiAt)G.ai(S.pilots[1],n)
 G.step(n)
}
function cpu(j=1){input(1,'down',lane(j),126)}
function add(name,g){
 games[name]={...g,net:'fast',quick:true,chords:name==='turbo'||name==='tug',cpu:true,draw,input,frame:oneFrame,
  mapY(y){return guest()?(y>=280?y-280:y+280):y},
  rules(){
   const guide=g.guide?.()||rules(name)
   if(!globalThis.matchMedia?.('(pointer: fine)')?.matches)return guide
   const lanes=['echo','weave','salvo'].includes(name)
   const keys=lanes?['← ↓ →','A S D']:[t('空格','Space'),'Q']
   const hint=S&&(online()||bot())?keys[0]:'P1 '+keys[0]+'   /   P2 '+keys[1]
   return guide+' '+t('键盘 ','Keys ')+hint
  },
  init(){
   lastHUD='';lastFx=[0,0];lastTone='';preview=null
   S.pilots=twins(()=>({serial:0,pulse:-1000,fx:0,zone:1,last:-100}))
   S.startAt=S.tick+1950;S.aiAt=0
   G.deal()
  }}
 multi.push(name)
}
function clearRound(){
 S.aiAt=0
 for(const p of S.pilots){p.last=-100;p.fx=0;p.pulse=-1000}
}
addEventListener('keydown',e=>{
 // Space is a repeated play input. Do not let it activate the pause
 // dialog's initially focused Resume button. Enter and Escape still work.
 if(G?.quick&&S&&paused&&e.code==='Space'&&e.target?.dataset?.do==='resume'){e.preventDefault();return}
 if(!G?.quick||!S||S.end||paused||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
 let j=['ArrowLeft','ArrowDown','ArrowRight'].indexOf(e.code),a=0
 if(j<0){a=1;j=['KeyA','KeyS','KeyD'].indexOf(e.code)}
 if(j<0){if(!['Space','KeyQ'].includes(e.code))return;a=+(e.code==='KeyQ');j=1}
 if(online())a=me()
 if(bot()&&a)return
 e.preventDefault();unlock()
 control(a,'down',lane(j),a?135:415)
})
// Local ripple stays immediate even before an online action is acknowledged.
document.addEventListener('pointerdown',e=>{
 if(!S||paused||S.end||!G?.quick||e.target!==el)return
 const [x,y]=coord(e),a=+(y<280)
 if((bot()&&a)||(online()&&a!==me()))return
 preview={a,x:half(a)?360-x:x,y:half(a)?280-y:y%280,at:performance.now()}
},true)

// Tap Turbo. Each accepted touch adds one impulse to a scrolling photo-finish strip.
function skyline(offset,y,col,f){
 for(let i=0;i<16;i++){
  const x=((i*27-offset)%432+432)%432-42,h=16+(i*73)%54
  rect(x,y-h,26,h,col,1)
  for(let j=0;j<h/10-1;j++)ticks(x+4,y-h+4+j*10,7,3,3,4,(i+j)%3?f:'#ffffff14')
 }
}
function coupe(x,y,size,col,v,tm){
 c.save();c.translate(x,y);c.scale(size,size)
 const len=7+v*19+Math.sin(tm*.034)*v*7
 c.fillStyle='#000813a0';c.beginPath();c.ellipse(0,15,67,7,0,0,tau);c.fill()
 if(v>.2){
  glow(-57,7,25,sun,.53)
  poly('#ff6448',-52,4,-57-len,2,-56-len*.58,6,-60-len,10,-50,10)
  poly(sun,-51,5,-56-len*.7,7,-54,9)
 }
 poly(col,-58,7,-55,-5,-37,-9,-22,-24,6,-24,34,-8,54,-4,61,5,57,12,-52,12)
 poly('#0a1837',-33,-9,-20,-21,-7,-21,-7,-9,-4,-9,-4,-21,5,-21,25,-9)
 poly('#ffffff69',-34,-7,36,-7,17,-3,-16,-3)
 poly('#142146',-56,9,57,9,54,14,-53,14)
 poly(ink,-51,-6,-62,-17,-36,-17,-30,-13,-49,-13,-44,-7)
 line(-61,-17,-39,-17,3,col)
 poly(paper,35,-4,54,-2,57,2,40,2)
 rect(-55,-2,9,4,red,1);glow(53,0,12,sun,.45)
 for(const u of [-34,35]){
  dot(u,11,12,ink);ring(u,11,8,col,2)
  c.save();c.translate(u,11);c.rotate((tm%5000)*.01*v)
  for(let j=0;j<4;j++){line(0,0,6,0,1.8,paper);c.rotate(Math.PI/2)}
  c.restore();dot(u,11,2,col)
 }
 c.restore()
}
const turboDuration=()=>[10000,5000,20000][variant]||10000
add('turbo',{
 options:[['标准 10 秒','10 s classic'],['冲刺 5 秒','5 s sprint'],['耐力 20 秒','20 s endurance']],
 guide(){const duration=turboDuration()/1000;return t(duration+' 秒内狂点自己的半场，点击次数多者胜。支持双指交替连点。','Tap your half as fast as you can for '+duration+' seconds. Alternate two fingers. Most taps wins.')},
 openSky:true,
 sky(a,col){
  rect(0,0,360,185,gradient(0,185,'#151537','#473371','#e47865'),0)
  glow(254,100,108,sun,.8);dot(254,100,42,sun)
  for(let y=104;y<144;y+=6)line(210,y,298,y,1+(y-100)*.05,'#cd7263')
  poly('#48406f',0,119,40,84,67,91,127,64,160,107,192,91,292,121,339,97,360,110,360,158,0,158)
  for(let j=0;j<24;j++)dot(23*j%361,9+(37*j)%72,j%2?.7:1,'#fff8df97')
  rect(0,145,360,135,gradient(148,125,'#1d2342','#111635','#0b1124'),0)
  line(0,193,360,193,1,'#8795af66')
  line(0,242,360,242,3,col+'70')
 },
 deal(){S.aiAt=245;S.pilots.forEach(p=>p.stamps=[])},
 press(a,p,n){
  if(n>turboDuration())return
  win(a);p.stamps.push(n);if(p.stamps.length>45)p.stamps.shift()
  burst(a,1)
 },
 ai(p,n){cpu();S.aiAt=n+116+rand(95)+(rand(12)===0?160:0)},
 step(){if(nowGoal(turboDuration()))compare(S.score.map(v=>(v*1000/turboDuration()).toFixed(1)).join('  /  ')+' CPS')},
 heading:n=>secs(turboDuration()-n),
 paint(a,p,n,col,dt){
  const cps=p.stamps.filter(t=>n-t<1000).length,speed=Math.min(cps/8,1.6),scroll=n*.046+S.score[a]*4
  skyline(scroll*.5,145,'#191f3c','#f8c98268')
  line(0,145,360,145,2,'#7a8ab2')
  for(let j=0;j<11;j++){
   const x=(j*40-scroll*3%40)-35
   line(x,194,x+16,194,1.5,'#ffffff69')
   line(x,238,x+24,238,2,col+'60')
  }
  const d=clamp((S.score[a]-S.score[1-a])*4,-89,89)
  coupe(168-d*.92,169,.77,tones[1-a],Math.min(1,S.pilots[1-a].stamps.filter(t=>n-t<1000).length/7),n)
  coupe(177+d,213+Math.sin(n*.048)*speed,1.03,col,Math.max(speed,1-dt/140),n)
  status(a,t('全速连点','TAP FAST'),cps+t(' 次/秒',' CPS'))
  pxText(S.score[a],87,83,54,paper,115)
  for(let j=0;j<20;j++)rect(30+j*6,113,4.5,6,j<cps?j>=12?sun:col:'#10152e75',1)
  rect(20,256,320,7,ink,4);rect(20,256,Math.max(.01,320*(1-n/turboDuration())),7,gradient(255,8,paper,col),4)
 }
})

// Green Light. Lock both times before revealing the faster valid start.
function gateLamp(x,y,j,on,col){
 const active=j===on
 if(active)glow(x,y,86,col,.66)
 dot(x,y+4,41,'#020713');ring(x,y,40,'#465475',2);dot(x,y,38,ink)
 const g=c.createRadialGradient(x-6,y-8,0,x,y,35)
 g.addColorStop(0,active?paper:col+'55');g.addColorStop(.38,active?col:col+'32')
 g.addColorStop(1,active?col+'b0':'#212b42')
 dot(x,y,34,g)
 for(let k=-4;k<=4;k++)for(let f=-4;f<=4;f++){
  if(k*k+f*f<21)dot(x+k*7,y+f*7,1.45,active?'#ffffff42':'#ffffff15')
 }
 ring(x,y,34,active?col:'#40485d',1.7)
 const tone=active?ink:'#ffffff45'
 if(!j){line(x-10,y-10,x+10,y+10,5,tone);line(x+10,y-10,x-10,y+10,5,tone)}
 if(j===1){line(x-6,y-11,x-6,y+11,5,tone);line(x+6,y-11,x+6,y+11,5,tone)}
 if(j===2)poly(tone,x-8,y-15,x+14,y,x-8,y+15)
}
add('signal',{
 sky(a,col){
  for(let j=0;j<12;j++){
   const x=j*30
   rect(x,248+j%2*16,30,16,col+'21',0)
  }
  for(const x of [19,341])for(let j=0;j<5;j++)line(x,71+j*23,x,77+j*23,3,col+'40')
 },
 deal(){
  clearRound();S.gate=1490+rand(2360)
  S.amber=rand(5)?660+rand(S.gate-1010):0
  S.pilots.forEach(p=>p.react=null)
  S.aiAt=rand(12)===0&&S.amber?S.amber+180:S.gate+216+rand(207)
  S.who=-2;S.revealAt=0
 },
 press(a,p,n){
  if(p.react!==null||S.who!==-2||n>S.gate+1700)return
  p.react=Math.round(n-S.gate)
  burst(a,p.react<0?-1:1)
 },
 ai(p,n){cpu();S.aiAt=1e7},
 step(n){
  if(S.who===-2){
   const done=S.pilots.every(p=>p.react!==null)
   if(!done&&!nowGoal(S.gate+1700))return
   const [x,y]=S.pilots.map(p=>p.react===null||p.react<0?9999:p.react)
   S.who=most(y,x,5);win(S.who);S.revealAt=n
  }else if(n-S.revealAt>1420){
   if(S.round>=5)complete()
   else nextRound()
  }
 },
 heading:()=>S.round+' / 5',
 paint(a,p,n,col){
  const settled=S.who!==-2,early=p.react!==null&&p.react<0
  const green=n>=S.gate
  const lamp=green?2:(S.amber&&n>S.amber&&n-S.amber<320)?1:0
  if(green&&!settled&&n-S.gate<280)soundMark('green'+S.round,988,.12)
  status(a,t('绿灯再点','GREEN ONLY'),S.round+' / 5')
  plate(31,57,298,110,23,'#495573','#19233b')
  rect(38,64,284,96,ink,18)
  for(const x of [41,319])for(const y of [67,157])dot(x,y,2,muted)
  ;[red,sun,tones[0]].forEach((f,j)=>gateLamp(86+94*j,112,j,lamp,f))
  const response=p.react===null?settled?t('超时','TIME OUT'):green?t('快点！','TAP!'):t('等待','WAIT'):early?t('抢跑','TOO EARLY'):p.react+' ms'
  pxText(response,180,202,32,early?red:green?tones[0]:paper)
  if(settled)chip(S.who===-1?t('平手','TIE'):S.who===a?t('更快  +1','FASTER  +1'):side(S.who)+'  +1',180,236,123,S.who===a?sun:muted)
  else for(let j=0;j<5;j++)rect(115+j*27,233,22,4,j<S.round?col:'#42506a',2)
 }
})

// Dial Break. The random gaps are shared so streaks have the same difficulty.
function dialPos(p,n){
 const idx=p.hits%S.arcs.length,dir=p.hits%2?-1:1
 const arc=S.arcs[idx]
 const aim=p.offset+dir*arc
 const vel=Math.min(.0059,.00335+Math.floor(p.hits/3)*.0003)
 const needle=p.offset+dir*(n-p.from)*vel
 const distance=Math.abs(Math.atan2(Math.sin(aim-needle),Math.cos(aim-needle)))
 const threshold=Math.max(.31,.56-p.hits*.015)
 return {aim,needle,distance,threshold,vel}
}
add('vault',{
 sky(a,col){
  glow(180,150,160,col,.23)
  for(const x of [20,340])for(const y of [59,244]){
   dot(x,y,6,ink);dot(x,y,4.5,'#46526c');line(x-2,y+1.7,x+2,y-1.7,1.5,ink)
  }
  for(let j=0;j<9;j++)for(const x of [29,314])line(x,101+j*13,x+16,101+j*13,3,'#48506c')
  dot(180,158,112,'#040818')
  dot(180,153,112,gradient(41,224,'#7887a3','#273954','#556381','#23324f'))
  dot(180,153,106,ink);ring(180,153,99,'#394257',2)
  for(let j=0;j<60;j++){
   const angle=tau*j/60,r=j%5?87:80
   const x=Math.cos(angle),y=Math.sin(angle)
   line(180+x*r,153+y*r,180+x*94,153+y*94,j%5?1:2.3,j%5?'#465674':paper)
  }
  dot(180,153,58,gradient(95,116,'#36425e','#14243c'))
  ring(180,153,57,'#61708c');ring(180,153,49,'#18253c',2)
 },
 deal(){
  S.arcs=seq(14,()=>1.51+Math.random()*3.32)
  S.pilots.forEach(p=>Object.assign(p,{from:0,offset:-tau/4,hits:0,lock:0}))
  S.aiAt=30;S.offset=Math.random()*.3
 },
 press(a,p,n){
  if(n>20000||p.lock>n)return
  const {distance,threshold,needle}=dialPos(p,n)
  if(distance<=threshold){
   const gain=distance<threshold*.29?3:1
   S.score[a]+=gain;p.offset=needle%tau;p.from=n;p.hits++;p.lock=n+90
   burst(a,gain)
  }else{p.lock=n+420;burst(a,-1)}
 },
 ai(p,n){
  const {distance}=dialPos(p,n)
  if(distance<=S.offset+.055&&n>=p.lock){
   cpu();S.offset=.07+Math.random()*.43;S.aiAt=n+220
  }else S.aiAt=n+27
 },
 step(){if(nowGoal(20000))complete()},
 heading:n=>secs(20000-n),
 paint(a,p,n,col,dt){
  status(a,t('金心  +3','GOLD  +3'),secs(20000-n))
  const {aim,needle,threshold}=dialPos(p,n)
  c.save();c.translate(180,153)
  c.lineCap='round'
  ring(0,0,70,'#2c3653',13)
  for(const [r,f,w] of [[1,col,13],[.29,sun,16]])ring(0,0,70,f,w,aim-threshold*r,aim+threshold*r)
  const dx=Math.cos(needle),dy=Math.sin(needle)
  line(55*dx,55*dy,88*dx,88*dy,8,ink)
  line(56*dx,56*dy,87*dx,87*dy,4.2,p.lock>n&&p.fx<0?red:paper)
  light(70*dx,70*dy,paper,4.4)
  const fresh=dt<395,hot=p.fx===3,fail=p.fx<0
  if(fresh)ring(0,0,43+dt*.055,(fail?red:hot?sun:col)+'88',3*(1-dt/395))
  pxText(fresh?(fail?t('偏了','MISS'):'+'+p.fx):S.score[a],0,-5,31,fresh&&fail?red:hot&&fresh?sun:paper,90)
  pxText((p.hits%2?'↶':'↷')+'   '+p.hits,0,23,13,col)
  c.restore()
 }
})

// Echo Keys. A common sequence, independent cursors and per-seat correction.
function echoIcon(j,x,y,f,r=17){
 if(!j)ring(x,y,r,f,r*.36)
 if(j===1)poly(f,x,y-r*1.25,x+r*1.16,y+r*.85,x-r*1.16,y+r*.85)
 if(j===2)rect(x-r,y-r,2*r,2*r,f,.3*r)
}
function echoOpen(){return 680+S.pattern.length*554}
function echoSequence(index){return S.pattern[variant===1?S.pattern.length-1-index:index]}
add('echo',{
 options:[['顺序复现','Forward'],['倒序复现','Reverse']],
 guide(){return variant===1?t('看清闪烁顺序，从最后亮的键开始倒着按。按错重来，先完成得 2 分，后完成得 1 分，共 4 轮。','Watch the flashes, then repeat them backwards. Mistakes reset your sequence. First gets 2, second gets 1. Four rounds.'):rules('echo')},
 sky(a,col){
  for(let j=0;j<20;j++){
   const h=9+(j*31)%37
   rect(14+j*17,89-h/2,9,h,col+'16',4)
  }
 },
 deal(){
  clearRound();S.pattern=seq(S.round+2,()=>rand(3))
  S.aiAt=echoOpen()+480+rand(280);S.who=-2;S.revealAt=0
  for(const p of S.pilots)Object.assign(p,{index:0,solved:0,lock:0})
 },
 press(a,p,n,j){
  if(n<echoOpen()||n>echoOpen()+6200||p.solved||S.who!==-2||p.lock>n)return
  if(echoSequence(p.index)===j){
   p.index++
   if(p.index===S.pattern.length)p.solved=n
   burst(a,p.solved?2:1,j)
  }else{
   p.index=0;p.lock=n+350
   burst(a,-1,j)
  }
 },
 ai(p,n){
  if(!p.solved)cpu(rand(12)?echoSequence(p.index):rand(3))
  S.aiAt=n+295+rand(215)
 },
 step(n){
  if(S.who===-2){
   if(!S.pilots.every(p=>p.solved)&&!nowGoal(echoOpen()+6200))return
   const [x,y]=S.pilots.map(p=>p.solved||1e7)
   S.who=most(y,x,12);S.revealAt=n
   S.pilots.forEach((p,a)=>{if(p.solved)S.score[a]+=S.who===a?2:1})
  }else if(n-S.revealAt>1070){
   if(S.round===4)complete()
   else nextRound()
  }
 },
 heading:()=>S.round+' / 4',
 paint(a,p,n,col,dt){
  const open=echoOpen(),listening=n<open,done=S.who!==-2
  const beat=Math.floor((n-410)/554),cue=beat>=0&&(n-410)%554<375?S.pattern[beat]:-1
  const bright=listening?cue:dt<145?p.zone:-1
  if(listening&&cue>=0)soundMark('echo'+S.round+'-'+beat,[405,575,730][cue],.17)
  const title=done?(!p.solved?t('超时','TIME OUT'):S.who===a?'+2':'+1'):p.solved?t('完成','LOCKED'):listening?t('记住顺序','WATCH'):p.lock>n?t('按错重来','TRY AGAIN'):variant===1?t('倒序按键','REVERSE'):t('轮到你','REPEAT')
  status(a,title,listening?S.round+' / 4':secs(open+6200-n))
  const count=S.pattern.length
  for(let i=0;i<count;i++){
   const x=180+(i-(count-1)/2)*47
   const lit=listening?i===beat&&cue>=0:i<p.index||done
   const symbol=listening?S.pattern[i]:echoSequence(i),f=palette[symbol]
   rect(x-20,67,40,43,'#0b132b',10)
   if(lit)echoIcon(symbol,x,88,f,10)
   else if(!listening&&i===p.index)light(x,89,col,5)
   else pxText(i+1,x,89,15,'#7b91b3')
  }
  const timeLeft=listening?n/open:clamp(1-(n-open)/6200,0,1)
  rect(27,128,306,5,ink,3);rect(27,128,306*timeLeft,5,listening?sun:col,3)
  threePads(a,153,null,bright,()=>done||p.lock>n,(j,x,y,f)=>echoIcon(j,x,y,f,21),89)
  if(p.lock>n)line(46,259,314,259,3,red)
 }
})

// Star Slalom. Sample the last selected lane *at* impact, even if the relay
// delivered a newer steering command while the collision was being resolved.
function flightPath(j,z){return 180+(j-1)*(31+89*z)}
function meteor(x,y,r,n){
 c.save();c.translate(x,y)
 glow(0,0,r*1.7,'#ff6c52',.64)
 poly('#ff663f8a',-r*.85,0,-r*.33,-r*2.4,0,-r*1.5,r*.45,-r*3,r*.8,0)
 c.rotate(n*.003)
 c.scale(r/22,r/22)
 poly('#dc5d44',-22,-2,-14,-18,2,-22,18,-16,22,2,11,19,-8,21,-19,11)
 poly('#70293b',-18,0,-12,-14,2,-19,16,-12,19,1,9,17,-7,17,-17,10)
 poly('#ae4350',-18,0,-12,-14,2,-19,9,-14,2,-3,-10,5)
 dot(-7,-7,5,'#65213b');dot(7,8,5,'#481c35');dot(8,-8,3,'#531e32')
 line(-14,-15,-2,-20,2.5,sun);c.restore()
}
function ship(x,y,col,tilt,tm){
 c.save();c.translate(x,y);c.rotate(tilt)
 const burn=16+Math.sin(tm*.044)*7
 glow(0,20,42,blue,.7)
 poly(blue,-8,10,0,22+burn,8,10)
 poly(paper,-5,12,0,18+burn*.56,5,12)
 poly(ink,-30,18,-19,-10,-12,-4,0,-35,12,-4,19,-10,30,18,10,15,0,20,-10,15)
 poly(col,-26,15,-18,-5,-13,5,0,-29,13,5,18,-5,26,15,9,11,0,16,-9,11)
 poly('#ffffff82',0,-29,0,16,-9,11)
 poly(ink,0,-12,6,4,0,9,-6,4)
 line(-2,2,0,-7,2,blue);light(-22,10,sun,2);light(22,10,sun,2)
 c.restore()
}
add('weave',{
 openSky:true,
 sky(a,col){
  rect(0,0,360,280,gradient(0,220,'#070e2c','#2c2356','#0b132b'),0)
  glow(181,47,139,lilac,.41)
  for(let k=0;k<86;k++)dot((k*97)%360,(k*41)%223,(k%4===0?1.2:.6),k%2?'#ffffff64':'#9ebbea88')
  poly('#151c3ac9',131,43,229,43,383,280,-23,280)
  for(let j=0;j<4;j++){
   const v=j-1.5
   line(180+31*v,43,180+150*v,280,2,j===0||j===3?col+'a9':lilac+'88')
  }
  glow(180,47,70,col,.35)
  line(10,213,350,213,2,col+'a6')
 },
 deal(){
  S.route=[];S.wave=0;S.aiWave=0
  let at=510
  for(let k=0;k<20;k++){
   at+=995-k*19
   const rock=rand(3),gem=(rock+1+rand(2))%3
   S.route.push({at,rock,gem})
  }
  for(const p of S.pilots)Object.assign(p,{track:[[0,1]],pos:1,old:1,changed:-200})
 },
 press(a,p,n,j){
  if(j===p.pos||n>S.route.at(-1).at)return
  p.track.push([n,j]);if(p.track.length>24)p.track.shift()
  p.old=p.pos;p.pos=j;p.changed=n
 },
 ai(p,n){
  const r=S.route[S.aiWave]
  if(!r||r.at-n>375)return
  const r0=rand(10)
  cpu(r0<4?r.gem:r0<9?3-r.gem-r.rock:r.rock)
  S.aiWave++;S.aiAt=n+150
 },
 step(n){
  const r=S.route[S.wave]
  if(!r){if(n>S.route.at(-1).at+700)complete();return}
  if(n<r.at+grace())return
  S.pilots.forEach((p,a)=>{
   let at=1
   for(const [atTime,pos] of p.track)if(atTime<=r.at)at=pos
   const gain=at===r.rock?-2:at===r.gem?3:1
   S.score[a]=Math.max(0,S.score[a]+gain);burst(a,gain,at)
  })
  S.wave++
 },
 heading:()=>Math.min(S.wave+1,20)+' / 20',
 paint(a,p,n,col,dt){
  const d=clamp((n-p.changed)/95,0,1),x=lane(p.pos)+(lane(p.old)-lane(p.pos))*(1-d)**2
  const hi=p.pos-1
  poly(col+'18',180+(hi-.5)*31,43,180+(hi+.5)*31,43,180+(hi+.5)*150,280,180+(hi-.5)*150,280)
  for(let j=0;j<8;j++){
   const u=((n*.00085+j/8)%1)**1.66
   line(134-u*178,43+237*u,226+u*178,43+237*u,1,'#b3aef537')
  }
  for(let i=Math.min(S.wave+2,19);i>=S.wave;i--){
   const r=S.route[i],q=1-(r.at-n)/1130
   if(q<0||q>1.065)continue
   const z=q**1.45,y=43+170*z,scale=.32+z*.68
   const rx=flightPath(r.rock,z),gx=flightPath(r.gem,z)
   meteor(rx,y,22*scale,n)
   glow(gx,y,35*scale,sun,.55);star(gx,y,(15.3+Math.sin(n*.016))*scale);star(gx,y,8*scale,paper)
  }
  const shake=p.fx<0&&dt<160?Math.sin(dt*.16)*4:0
  ship(x+shake,212,p.fx<0&&dt<195?red:col,(p.pos-p.old)*(1-d)*.24,n)
  if(dt<390){
   c.save();c.globalAlpha=1-(dt/390)**2
   const f=p.fx<0?red:p.fx===3?sun:paper
   ring(lane(p.zone),213,19+dt*.11,f,2)
   pxText((p.fx>0?'+':'')+p.fx,lane(p.zone),174-dt*.065,22,f)
   c.restore()
  }
  for(let j=0;j<3;j++){
   const cx=lane(j),tone=j===p.pos?col:'#7486ae'
   line(cx-10,266,cx,261,3,tone);line(cx,261,cx+10,266,3,tone)
  }
  status(a,t('点航道','TAP LANE'),Math.min(20,S.wave+1)+' / 20')
 }
})

// Mech Duel. Keep the host's unrevealed choice out of network snapshots.
let secret=-1
function command(a,p){return !a&&room?.host?secret:p.choice}
function ammoIcon(j,x,y,col){
 if(!j){
  for(const k of [-1,0,1]){const xx=x+k*11;poly(col,xx-4,y-6,xx,y-13,xx+4,y-6,xx+4,y+9,xx-4,y+9);rect(xx-4,y+11,8,3,col,1)}
 }else if(j===1){
  ring(x,y,11,col,3)
  for(const d of [-1,1]){line(x+d*6,y,x+d*16,y,2.7,col);line(x,y+d*6,x,y+d*16,2.7,col)}
  dot(x,y,2.5,col)
 }else{
  poly(col,x-14,y-10,x,y-16,x+14,y-10,x+12,y+6,x,y+16,x-12,y+6)
  poly(ink,x-8,y-7,x,y-10,x+8,y-7,x+6,y+4,x,y+10,x-6,y+4)
 }
}
function mech(x,y,dir,col,armed,blocked,hit){
 c.save();c.translate(x,y);c.scale(dir,1)
 c.fillStyle='#050912ae';c.beginPath();c.ellipse(0,33,48,7,0,0,tau);c.fill()
 for(const k of [-1,1]){
  rect(-12+k*18,12,23,22,ink,5)
  rect(-10+k*18,16,19,9,col,2)
  rect(-11+k*18,28,23,5,'#516181',2)
 }
 line(-20,-26,-25,-41,3,'#94a3c2');light(-25,-41,armed?red:sun,3)
 plate(-38,-30,69,52,12,hit?paper:col,'#3b4a70')
 rect(-29,-22,59,26,ink,7)
 rect(5,-15,19,9,hit?red:paper,3);rect(-19,-15,16,9,col,3)
 rect(-9,9,46,18,ink,4);rect(2,12,43,10,'#566986',3)
 rect(37,8,12,18,armed?sun:muted,4)
 if(blocked){
  glow(47,0,52,blue,.39)
  ring(10,0,49,blue,4,-.95,.95);ring(10,0,43,paper,1.5,-1,1)
 }
 c.restore()
}
function canPick(p,j){return j===1?p.ammo>0:j===2?!p.blocked:p.ammo<3}
add('salvo',{
 sky(a,col){
  for(let j=0;j<11;j++)line(5+j*34,147,16+j*34,136,5,col+'31')
  rect(0,148,360,14,'#111a31',0);line(0,148,360,148,2,'#758bb0')
  for(const x of [26,334])for(let j=0;j<4;j++)rect(x-6,52+j*21,12,10,'#516181',2)
 },
 deal(){
  clearRound();S.who=-2;secret=-1;S.aiAt=720+rand(800)
  for(const p of S.pilots){
   if(S.round===1){p.ammo=1;p.blocked=false}
   p.choice=-1;p.played=-1
  }
 },
 press(a,p,n,j){
  if(n>2500||S.who!==-2)return
  if(!canPick(p,j)){burst(a,-1,j);return}
  if(!a&&room?.host)secret=j
  else p.choice=j
  burst(a,1,room?.host&&!a?1:j)
 },
 ai(p,n){
  const enemy=S.pilots[0],opts=[]
  if(canPick(p,0))opts.push(0,...(!p.ammo?[0,0]:[]))
  if(canPick(p,1))opts.push(1,...(!enemy.ammo||enemy.blocked?[1,1,1]:[1]))
  if(canPick(p,2)&&enemy.ammo)opts.push(2,2)
  cpu(pick(opts));S.aiAt=1e6
 },
 step(n){
  if(S.who===-2){
   if(!nowGoal(2500))return
   const [x,y]=S.pilots.map((p,a)=>{
    const j=command(a,p)
    p.played=j<0?0:j
    if(p.played===0)p.ammo=Math.min(3,p.ammo+1)
    if(p.played===1)p.ammo--
    p.blocked=p.played===2
    return p.played
   })
   S.who=x===y?-1:x===1?(y===2?1:0):y===1?(x===2?0:1):-1
   S.revealAt=n;win(S.who)
  }else if(n-S.revealAt>1350){
   if(S.round===9||Math.max(...S.score)>=3)complete()
   else nextRound()
  }
 },
 heading:()=>S.round+' / 9',
 paint(a,p,n,col,dt){
  const rival=S.pilots[1-a],settled=S.who!==-2,elapsed=n-S.revealAt
  const mine=p.played,theirs=rival.played
  const names=[t('装弹','LOAD'),t('开火','FIRE'),t('反盾','REFLECT')]
  const clash=mine===1&&theirs===1,reflected=mine+theirs===3&&mine!==theirs
  const title=!settled?(dt<420&&p.fx===-1?(p.zone===1?t('弹药不足','EMPTY'):p.zone===2?t('盾冷却','COOLDOWN'):t('已装满','FULL')):t('选择指令','CHOOSE')):
   S.who<0?clash?t('对射抵消','CLASH'):t('无伤','NO HIT'):reflected?t('反弹！','REFLECT!'):t('命中！','HIT!')
  status(a,title,settled?(S.who===-1?'—':side(S.who)+'   +1'):(Math.max(0,2500-n)/1000).toFixed(1)+' s')
  const fired=settled&&elapsed<350,impact=clash?167:reflected?540:345
  if(settled&&elapsed>=impact&&(mine===1||theirs===1))soundMark('hit'+S.round,clash?300:124,.2)
  for(const i of [0,1]){
   const pos=i?274:86,dir=i?-1:1,f=i?tones[1-a]:col,v=i?rival:p
   const hit=settled&&S.who===(a^i^1)&&elapsed>impact&&elapsed<impact+205
   const recoil=fired&&v.played===1?Math.sin(elapsed/350*Math.PI)*9:0
   mech(pos-dir*recoil+(hit?Math.sin(elapsed*.14)*6:0),108,dir,f,v.played===1,v.played===2,hit)
   if(settled)chip(names[v.played],pos,54,85,f)
   for(let j=0;j<3;j++)rect(pos-27+j*19,154,16,6,j<v.ammo?sun:'#35425d',2)
   if(v.played===1&&elapsed<impact){
    const d=reflected&&elapsed>270?540-elapsed:elapsed
    const x=pos+dir*(48+d*.275)
    line(x-14*dir,124,x,124,5,sun);light(x,124,paper,4)
   }
  }
  if(settled&&elapsed>=impact&&elapsed<impact+310&&(mine===1||theirs===1)){
   const x=clash?180:S.who===a?265:95
   const v=(elapsed-impact)/310
   c.save();c.globalAlpha=1-v;glow(x,119,64,sun,.85);star(x,119,27*v+8,paper);ring(x,119,12+v*32,sun,4);c.restore()
  }
  rect(15,170,330,4,ink,2)
  if(!settled)rect(15,170,330*clamp(1-n/2500,0,1),4,col,2)
  const v=command(a,p)
  const which=settled?mine:mode!=='local'||dt<295?v:-1
  threePads(a,185,names,which,j=>settled?j!==mine:!canPick(p,j),ammoIcon,71)
  if(v>=0&&!settled)line(152,270,208,270,3,col)
 }
})

// Sky Stack. Slice overlapping spans in world coordinates. Only the recent
// skyline and one tumbling offcut per player need to cross the wire.
const materials=['#8ba8ff','#56d7d8','#8de2ad','#ffca74','#ff9d7a','#d596f8']
function deckX(p,n){
 const w=p.tower.at(-1).w,span=294-w
 const speed=Math.min(.324,.151+p.floor*.009)
 const at=Math.max(0,n-p.from)*speed
 const raw=span-Math.abs(at%(2*span)-span)
 return 20+w/2+(p.floor%2?span-raw:raw)
}
function slab(x,y,w,col){
 const l=x-w/2,r=x+w/2,offset=Math.min(13,w*.46)
 poly('#1c2745',l,y+2,r,y+2,r+offset,y-7,r+offset,y+12,r,y+21,l,y+21)
 poly(col,l,y,r,y,r+offset,y-9,l+offset,y-9)
 poly('#fffbe68a',l,y,r,y,r+offset,y-9,l+offset,y-9)
 poly(col,r,y,r+offset,y-9,r+offset,y+10,r,y+19)
 poly('#0f163d6b',r,y,r+offset,y-9,r+offset,y+10,r,y+19)
 rect(l,y,w,19,col,1)
 line(l+1,y,r-1,y,1,'#fff8ef9c')
 const windows=Math.floor(w/17)
 for(let j=0;j<windows;j++){
  const k=x+17*(j-(windows-1)/2)
  rect(k-5,y+4,10,10,'#273353',1)
  rect(k-5,y+4,5,7,'#4a5f78',1)
  if(j%4===1)rect(k-5,y+4,10,10,'#fee4a7',1)
 }
}
add('stacker',{
 options:[['标准楼层','Classic'],['窄塔挑战','Needle tower']],
 guide(){return variant===1?t('以窄楼层开局，点半场落下楼层，只有重合部分能留下。完美对齐可以加宽。20 秒比高度。','Start on a narrow foundation. Tap to drop each floor. Perfect alignment widens your tower. Build the tallest in 20 seconds.'):rules('stacker')},
 openSky:true,
 sky(a,col){
  rect(0,0,360,280,gradient(0,225,'#244473','#866099','#ffac77'),0)
  glow(270,131,88,sun,.88);dot(270,131,35,paper)
  for(const [x,y,w] of [[32,85,46],[196,59,46],[245,143,55],[95,117,38]]){
   rect(x,y,w,4,'#fff8d862',2)
   rect(x+7,y-5,w*.58,3,'#fff8d84d',2)
  }
  poly('#78557c',0,184,34,155,78,185,130,168,196,183,235,156,280,187,354,157,360,159,360,280,0,280)
  skyline(0,244,'#464369','#ffd98780')
  skyline(30,275,'#20294d','#66e8df6a')
  rect(0,270,360,10,'#172440',0)
 },
 deal(){
  for(const p of S.pilots)Object.assign(p,{tower:[{x:167,w:variant===1?66:126}],from:0,floor:0,cut:null})
  S.aiThreshold=16;S.aiAt=260
 },
 press(a,p,n){
  if(n>20000||n<p.from)return
  const prev=p.tower.at(-1),x=deckX(p,n),w=prev.w,delta=x-prev.x
  const perfect=Math.abs(delta)<Math.min(11,6+70/w),newW=w-Math.abs(delta)
  if(!perfect&&newW<14){
   p.cut={x,w,dir:Math.sign(delta)};p.from=n+375
   burst(a,-1);return
  }
  p.cut=perfect?null:{x:x+Math.sign(delta)*newW/2,w:Math.abs(delta),dir:Math.sign(delta)}
  const width=perfect?Math.min(153,w+12):newW
  const center=clamp(perfect?prev.x:(x+prev.x)/2,20+width/2,314-width/2)
  p.tower.push({x:center,w:width})
  if(p.tower.length>8)p.tower.shift()
  p.floor++;p.from=n+100
  win(a);burst(a,perfect?2:1)
 },
 ai(p,n){
  const prev=p.tower.at(-1)
  if(n>=p.from&&Math.abs(deckX(p,n)-prev.x)<S.aiThreshold){
   cpu();S.aiAt=n+405+rand(390)
   S.aiThreshold=5+rand(18)
  }else S.aiAt=n+29
 },
 step(){if(nowGoal(20000))complete()},
 heading:n=>secs(20000-n),
 paint(a,p,n,col,dt){
  const prev=p.tower.at(-1),x=deckX(p,n)
  const offset=p.fx>0?20*Math.max(0,1-dt/185)**2:0
  const base=p.tower[0],foot=152+20*(p.tower.length-1)-offset
  if(foot<280){
   const l=base.x-base.w/2,r=l+base.w
   rect(l+4,foot+14,base.w-8,280-foot,gradient(foot,95,'#314566','#17263e'),0)
   poly('#17223e',r-4,foot+14,r+9,foot+5,r+9,280,r-4,280)
   const columns=Math.floor((base.w-9)/16)
   for(let y=foot+23;y<280;y+=16)for(let k=0;k<columns;k++){
    const x=base.x-5+(k-(columns-1)/2)*15.8
    rect(x,y,10,11,(k+Math.floor((y-foot)/16))%5?'#15223b':'#fee4a7',1)
   }
   rect(l-4,foot+18,base.w+8,6,'#293951',1)
   for(const x of [l+2,r-4])rect(x,foot+21,3,280-foot,col+'99',1)
  }
  for(let j=0;j<p.tower.length;j++){
   const span=p.tower[j],below=p.tower.length-j-1
   slab(span.x,152+below*20-offset,span.w,materials[(p.floor-below)%6])
  }
  const mat=materials[(p.floor+1)%6]
  if(n>=p.from){
   const fit=Math.abs(x-prev.x)<Math.min(11,6+70/prev.w)
   rect(x-prev.w/2,111,prev.w,32,fit?'#ffffcf5c':'#12173128',2)
   for(const j of [-1,1]){
    const u=x+j*prev.w/2
    line(u,111,u,145,1,fit?paper:'#13203dad')
   }
   slab(x,92,prev.w,mat)
  }
  if(p.cut&&dt<455){
   const off=p.cut
   c.save();c.translate(off.x+off.dir*dt*.057,131+dt**2*.00105);c.rotate(off.dir*dt*.0035)
   slab(0,0,off.w,p.fx<0?mat:materials[p.floor%6]);c.restore()
  }
  status(a,t('点按落下','TAP TO DROP'),secs(20000-n))
  if(dt<420)chip(p.fx<0?t('未对齐','MISS'):p.fx===2?t('完美 · 加宽','PERFECT +'):t('加盖一层','+1 FLOOR'),180,59,114,p.fx<0?red:p.fx===2?sun:col)
 }
})

// Tug Clash. Both seats apply impulses to the same rope. A charged pull trades
// a few quick taps for a precisely timed burst, with a wider window from behind.
const pullSide=a=>a?-1:1
const needleAt=n=>.5+.48*Math.sin(n*tau/1660)
const tugWindow=a=>.136+.070*clamp(-S.rope*pullSide(a),0,1)
function tugger(x,y,dir,col,strain,flare){
 c.save();c.translate(x,y);c.scale(dir,1)
 const skin='#ffcb93',tone=flare?sun:col,flex=strain*5
 c.save();c.scale(1.3,.9);dot(2,4,22,'#03171785');c.restore()
 for(const k of [-1,1]){
  line(0,4,-13,11*k+3,12,ink)
  line(-11,11*k+3,-18,16*k+5,10,'#29334a')
  line(-20,16*k+2,-19,16*k+10,9,paper)
  line(-22,16*k+4,-18,16*k+4,2,ink)
  line(4,10*k,17-flex,13*k-flex,11,tone)
  line(17-flex,13*k-flex,31,7*k-flex,8,skin)
  dot(31,7*k-flex,6,'#632f26');dot(31,7*k-flex-1,5.5,skin)
 }
 dot(1,0,18,ink);dot(1,0,16,tone)
 c.translate(-4,flex*.6)
 dot(0,2,13,'#0b1324');dot(0,0,13,'#283b53')
 dot(0,0,11,tone);line(8,-7,9,7,5,ink);line(8,-4,8,4,2,blue)
 line(-8,-8,-3,-11,3,'#ffffff84')
 c.restore()
}
function braided(y0,y1,offset){
 line(182,y0,182,y1,18,'#04222288')
 line(180,y0,180,y1,14,'#553521')
 line(180,y0,180,y1,10,'#bd8051')
 for(let y=y0+(offset%8+8)%8;y<y1;y+=8){
  line(175,y+3,185,y-2,3.8,'#704027');line(176,y+1,184,y-3,3,'#ffe3a6')
 }
}
add('tug',{
 openSky:true,
 sky(a,col){
  rect(0,0,360,280,'#155648',0)
  for(let j=0;j<10;j++)rect(j*36,0,36,280,j%2?'#183d3a66':'#5ec2770f',0)
  for(let j=0;j<730;j++){
   const x=(j*157.47+j*j*1.3)%360,y=(j*53.23+j*j*.68)%280
   line(x,y,x+1,y-2,j%3?1:1.6,j%2?'#ffffff0e':'#06213228')
  }
  for(const x of [16,344]){
   line(x,0,x,280,2,'#e9f7c688')
   for(let j=0;j<15;j++)line(x-3,j*20,x+3,j*20,2,'#e9f7c675')
  }
  glow(180,140,170,col,.13)
 },
 deal(){
  S.rope=0;S.velocity=0;S.lastPull=0;S.quickTick=S.tick;S.aiAt=180;S.score=[50,50];S.finishAt=0
  for(const p of S.pilots)Object.assign(p,{power:0,waitGold:false})
 },
 press(a,p,n){
  if(n>20000||S.finishAt)return
  const dir=pullSide(a),behind=clamp(-S.rope*dir,0,1)
  const full=p.power===8,gold=full&&Math.abs(needleAt(n)-.5)<=tugWindow(a)
  p.power=full?0:p.power+1
  if(p.power===8&&bot()&&a===1)p.waitGold=rand(4)!==0
  S.velocity+=dir*(gold?1.83:.346)*(1+.19*behind)
  burst(a,gold?5:full?-1:1)
 },
 ai(p,n){
  if(p.power===8&&p.waitGold&&Math.abs(needleAt(n)-.5)>tugWindow(1)){S.aiAt=n+32;return}
  cpu();S.aiAt=n+126+rand(108)
 },
 step(n){
  if(S.finishAt){if(n-S.finishAt>660)complete();return}
  const dt=clamp((n-S.lastPull)/1000,0,.08),decay=Math.exp(-dt*11)
  S.lastPull=n;S.rope=clamp(S.rope+S.velocity*(1-decay)/11,-1,1)
  S.velocity*=decay
  const score=Math.round(50+50*S.rope)
  S.score=[score,100-score]
  if(Math.abs(S.rope)>=1||nowGoal(20000)){S.finishAt=n;S.velocity=0}
 },
 heading:n=>secs(20000-n),
 paint(a,p,n,col,dt){
  const top=a!==me()&&!half(a),dir=pullSide(a)
  const ahead=(S.rope+S.velocity*(1-Math.exp(-Math.max(0,S.tick-S.quickTick)*.011))/11)*dir
  const travel=clamp(ahead,-1,1)*63
  const strain=Math.max(0,1-dt/178),flare=p.fx>1&&dt<370
  c.save()
  if(top){c.translate(360,280);c.rotate(Math.PI)}
  ring(180,0,43,'#fff8c562',2)
  line(17,0,343,0,4,'#fff8c58c')
  for(let i=0;i<14;i++)line(23+i*23,63,35+i*23,63,3.5,col+'ed')
  for(const s of [-1,1]){
   const x=180+s*129
   line(x,51,x,75,3,paper)
   poly(col,x,51,x+s*18,56,x,62)
   for(let j=1;j<=4;j++)line(180+s*52,j*12,180+s*58,j*12,1.5,'#fffffba8')
  }
  if(flare){glow(180,105,98,sun,.49);ring(180,99,23+dt*.21,sun+'75',3)}
  braided(-16,167,travel)
  c.save();c.translate(180,travel)
  if(top||half(a))c.rotate(Math.PI)
  poly('#7e2b38',-8,0,-49,-16,-44,-3,-51,6,-5,9)
  poly(red,-8,-3,-50,-17,-45,-6,-51,4,-6,6)
  poly('#ff7258',5,-4,44,-12,37,-2,48,7,5,8)
  rect(-10,-9,20,18,'#8c2435',5);rect(-9,-9,18,15,red,4)
  line(-6,-6,6,-6,2,'#ffb899');c.restore()
  for(const [s,h] of [[-1,98],[1,133]]){
   const y=h+travel*.24+strain*6
   tugger(180+s*32,y,-s,col,strain,flare)
   if(strain>.1)for(let i=0;i<4;i++)dot(180+s*(58+i*5),y+i*6+13-strain*10,1.9*strain,'#f7cc84')
  }
  rect(8,166,344,107,'#08162bf0',17)
  c.restore()
  const y=top?59:219,ready=p.power===8,v=needleAt(n),w=tugWindow(a)
  const hot=Math.abs(v-.5)<=w
  chip(side(a)+'   '+S.score[a]+'%',59,y-30,85,col)
  chip(p.power+' / 8',303,y-30,79,ready?sun:col)
  const text=S.finishAt?(S.score[a]>50?t('获胜','WON'):S.score[a]===50?t('平局','TIE'):t('惜败','LOST')):
   flare?t('爆发！','BURST!'):ready?(hot?t('猛拉！','PULL!'):t('等指针进金区','WAIT FOR GOLD')):t('连点拔河','TAP TO PULL')
  pxText(text,180,y-29,16,flare||ready?sun:paper,146)
  for(let j=0;j<8;j++)rect(29+j*38.4,y-8,33,8,j<p.power?ready?sun:col:'#33445c',3)
  rect(28,y+15,304,15,ink,6)
  rect(180-w*302,y+15,w*604,15,ready?sun:'#8d7843',5)
  const x=29+v*302
  if(ready)glow(x,y+22,33,hot?sun:col,.6)
  line(x,y+11,x,y+34,4.6,ready?paper:'#98a5bc')
  poly(ready?paper:muted,x-6,y+8,x+6,y+8,x,y+15)
 }
})
})()
