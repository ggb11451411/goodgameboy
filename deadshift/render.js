import {clamp,LINE,ORIGIN} from './engine.js'
const TAU=Math.PI*2,R=Math.random,lerp=(a,b,t)=>a+(b-a)*t
const images={},bits=['can0','can1','can2','fx','wall','gun0','gun1','gun2','base','drone','rocket','zone0','zone1','zone2']
for(let i=0;i<9;i++)for(let fn of ['zeds','step','attack'])bits.push(fn+i)
let preload
export function loadArt(){
 if(!preload)preload=Promise.all(bits.map(k=>new Promise((yes,no)=>{
  let img=new Image();img.onload=()=>{images[k]=img;yes()};img.onerror=()=>{preload=null;no(Error(k))}
  img.src='assets/'+k+'.webp'
 })))
 return preload
}
function surface(w,h){let cv=document.createElement('canvas');cv.width=Math.round(w);cv.height=Math.round(h);return cv}
// Cache radial gradients. A crowded fire field can otherwise allocate hundreds per frame.
const glowTextures=new Map()
function spot(c,x,y,r,col){
 if(r<.01)return
 let cached=glowTextures.get(col)
 if(!cached){
  cached=surface(128,128)
  const ctx=cached.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  glowTextures.set(col,cached)
 }
 c.drawImage(cached,x-r,y-r,r*2,r*2)
}
function frameFX(c,frame,x,y,diam){
 const atlas=images.fx,w=atlas.width/4
 c.drawImage(atlas,frame%4*w+1,Math.floor(frame/4)*w+1,w-2,w-2,x-diam*.5,y-diam*.5,diam,diam)
}
function disk(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()}
function stroke(c,x,y,r,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
function line(c,x,y,X,Y,col,w){c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function tex(c,name,x,y,h,rot=0,w=0,piv=.5){
 let im=images[name];w=w||h*im.width/im.height
 if(!rot)c.drawImage(im,x-w*.5,y-h*piv,w,h)
 else{c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,-w*.5,-h*piv,w,h);c.restore()}
}
let cache={}
function tint(key,col){
 let tag=key+col
 if(!cache[tag]){
  const im=images[key],canvas=surface(im.width,im.height),p=canvas.getContext('2d')
  p.drawImage(im,0,0);p.globalCompositeOperation='source-in';p.fillStyle=col;p.fillRect(0,0,im.width,im.height);cache[tag]=canvas
 }
 return cache[tag]
}
function blade(c,x,y,r,angle,acid=false){
 c.save();c.translate(x,y);c.rotate(angle)
 c.fillStyle=acid?'#cc5c23':'#becaca';c.strokeStyle='#262320';c.lineWidth=1.7
 c.beginPath()
 for(let j=0;j<12;j++){c.lineTo(0,-r);c.lineTo(r*.26,-r*.7);c.rotate(TAU/12)}
 c.closePath();c.fill();c.stroke()
 disk(c,0,0,r*.62,'#414951');stroke(c,0,0,r*.54,'#ffab53',2);disk(c,0,0,r*.23,'#172431')
 for(let j=0;j<5;j++){disk(c,0,-r*.39,r*.075,'#16181a');c.rotate(TAU/5)}
 c.restore()
}
function mark(c,x,y,r,color,rot){
 c.save();c.translate(x,y);c.rotate(rot)
 c.strokeStyle=color;c.lineWidth=2.2
 for(let i=0;i<4;i++){
  c.beginPath();c.arc(0,0,r,.21,1.35);c.stroke()
  line(c,0,r+5,0,r*.69,color,2.4);c.rotate(Math.PI*.5)
 }
 disk(c,0,0,2.2,color);c.restore()
}
const colors=['#ffcd75','#ff8745','#97efff','#b9abff','#ff963f','#ffe0a5','#fff2ca','#ff8a44','#ffb95a']
export class Painter{
 constructor(canvas,prefs){
  this.canvas=canvas;this.prefs=prefs;this.ctx=canvas.getContext('2d',{alpha:false})
  this.floor=surface(1,1);this.scale=1;this.reset()
 }
 reset(){
  this.fx=[];this.sparks=[];this.labels=[];this.dirt=[];this.shake=0;this.red=0;this.muzzle=0;this.angle=0;this.heat=0;this.comboFlash=0;this.slow=0;this.lastMap=-1
 }
 resize(map=0){
  const c=this.canvas,w=c.clientWidth||innerWidth,h=c.clientHeight||innerHeight
  const dpr=Math.min(this.prefs.lite?1.15:2.25,window.devicePixelRatio||1,Math.sqrt((this.prefs.lite?1300000:3300000)/w/h))
  this.dpr=dpr;c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)
  this.w=this.W=w*960/h;this.h=960
  this.sx=Math.min(this.w/540,2.75);this.left=this.w*.5-this.sx*270
  this.scale=clamp(Math.sqrt(this.sx),.80,1.45);this.screen=c.height/960
  this.lastMap=-1;this.build(map)
 }
 build(map){
  if(!images['zone'+map])return
  this.lastMap=map
  const f=this.floor;f.width=this.canvas.width;f.height=this.canvas.height
  const c=f.getContext('2d'),s=this.screen,w=this.w,h=960,img=images['zone'+map]
  c.scale(s,s);let width=540*this.sx,dd=width*img.height/img.width,H=clamp(dd,929,1390)
  c.fillStyle='#0b151a';c.fillRect(0,0,w,h)
  if(this.left>1){
   c.drawImage(img,0,-H*.22,w,H)
   c.fillStyle='#06101688';c.fillRect(0,0,w,h)
  }
  c.drawImage(img,this.left,(h-H)*.55,width,H)
  let gr=c.createLinearGradient(0,0,0,h)
  for(let [p,col] of [[0,'#000910f5'],[.1,'#0c181f6d'],[.24,'#0a171901'],[.73,'#030c130c'],[.84,'#000507a3'],[1,'#071016']])gr.addColorStop(p,col)
  c.fillStyle=gr;c.fillRect(0,0,w,h)
  for(let i of [1,-1]){
   c.save();if(i===-1){c.translate(w,0);c.scale(-1,1)}
   let g=c.createLinearGradient(0,0,this.left+.20*width,0)
   g.addColorStop(0,'#01051091');g.addColorStop(Math.max(0,this.left/(this.left+.2*width)),'#0209128b');g.addColorStop(1,'#00111800')
   c.fillStyle=g;c.fillRect(0,0,this.left+.2*width,h);c.restore()
  }
 }
 X(x){return this.left+x*this.sx}
 pointer(evt){
  let r=this.canvas.getBoundingClientRect(),s=r.height/960
  return {x:clamp(((evt.clientX-r.left)/s-this.left)/this.sx,0,540),y:clamp((evt.clientY-r.top)/s,60,LINE)}
 }
 add(k,d,t){if(this.fx.length<180)this.fx.push({k,...d,t,life:t,rand:R()*13})}
 bits(p,n,col,vel=200){
  let max=this.prefs.lite?115:360
  n=this.prefs.lite?Math.ceil(n*.35):n
  for(let i=0;i<n&&this.sparks.length<max;i++){
   let a=R()*TAU,v=(.25+R()*.75)*vel,t=.11+R()*.31
   this.sparks.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-52,col,t,life:t,w:1.1+R()*2.2})
  }
 }
 label(p,msg,col,size=20,life=.62,shift=0){
  const l=this.labels
  if(l.length>28)l.shift()
  l.push({x:p.x+shift,y:p.y-(p.h||36)*.37,col,msg,t:life,life,size,vx:(R()-.5)*35})
 }
 event(k,d,b){
  const e=d.e
  switch(k){
   case 'shot':
    this.muzzle=.093;this.angle=b.angle;this.shake=Math.max(this.shake,[.9,4.2,2.7][b.gun])
    this.add('brass',{dx:60+R()*98,dy:25+R()*90},.5);break
   case 'trace':this.add('trace',d,d.g===2?.21:.093);break
   case 'blast':this.add(k,d,d.src===3?.34:.47);this.shake=Math.max(this.shake,d.src===7?8:2.8);this.bits(d,16,colors[d.src]||colors[0],240);break
   case 'hit':
    if(d.src!==4)this.bits(e,2,d.crit?'#ffcc58':'#ffaf72',128)
    if(this.prefs.nums&&(!e.textTime||b.time>=e.textTime||d.crit)){
     e.textTime=b.time+.18
     if(d.crit||d.src===0||this.labels.length<13)this.label(e,(d.crit?'✦ ':'')+d.d,d.crit?'#ffd33f':d.src===0?'#fffae8':colors[d.src],d.crit?25:18,.58,(R()-.5)*18)
    }
    break
   case 'kill':
    this.bits(e,e.boss?36:7,e.t===4?'#ace349':'#9e3b30',155)
    this.add('drop',{x:e.x,y:e.y,tile:e.t,h:e.h,side:R()<.5?-1:1},.36)
    if(e.boss){this.add('blast',{x:e.x,y:e.y,r:175,src:7},.65);this.shake=9}
    if(this.dirt.length>=48)this.dirt.shift()
    this.dirt.push({x:e.x,y:e.y,h:e.h,a:R()*6,t:5})
    break
   case 'break':this.label(e,d.shield?'破甲':'打断',d.shield?'#83f5ff':'#ffb454',24,.86);this.bits(e,10,'#ffbb46');break
   case 'damage':this.red=.51;this.shake=6;this.bits({x:d.x,y:LINE},22,'#ff8124');this.label({x:d.x,y:LINE},'−'+d.d,'#ff5b41',27);break
   case 'detonate':this.bits(d.p,25,['#ffc544','#4dc6ff','#ac91ff'][d.p.m],259);break
   case 'heal':this.label({x:270,y:LINE},'+'+d.value,'#96ffb5',26);break
   case 'spit':this.add(k,d,.56);break
   case 'rocket':this.add(k,d,.32);break
   case 'drone':this.add(k,{from:{...d.from},to:{x:d.to.x,y:d.to.y}},.11);break
   case 'ice':this.add(k,d,.59);this.bits(d.p,24,'#94edff',244);break
   case 'bolt':this.add(k,d,.283);break
   case 'slam':this.shake=8;this.add('blast',{x:e.x,y:e.y,r:119,src:1},.48);break
   case 'strike':this.add(k,d,1.19);break
   case 'hatch':case 'rage':this.add('flare',{x:e.x,y:e.y,color:k==='rage'?'#ff441e':'#b5ff56'},.6);break
  }
 }
 move(dt,b){
  this.muzzle=Math.max(0,this.muzzle-dt);this.shake=Math.max(0,this.shake-dt*24);this.red=Math.max(0,this.red-dt)
  this.angle=lerp(this.angle,b.angle,Math.min(1,dt*20))
  this.fx=this.fx.filter(f=>(f.t-=dt)>0)
  this.dirt=this.dirt.filter(f=>(f.t-=dt)>0)
  this.labels=this.labels.filter(f=>(f.t-=dt)>0)
  this.sparks=this.sparks.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*430;return (p.t-=dt)>0})
 }
 draw(b){
  if(!b||!images.gun0)return
  if(this.lastMap!==b.map)this.build(b.map)
  const c=this.ctx,s=this.screen,t=b.time,w=this.w,light=this.prefs.lite
  const shake=this.prefs.shake?this.shake:0
  c.setTransform(1,0,0,1,0,0);c.drawImage(this.floor,0,0)
  c.save();c.scale(s,s);c.translate(shake*(R()-.5),shake*(R()-.5))
  if(!light){
   for(let d of this.dirt){
    c.save();c.translate(this.X(d.x),d.y+d.h*.25);c.scale(this.scale,.66);c.rotate(d.a)
    c.globalAlpha=Math.min(.55,d.t*.2);disk(c,0,0,d.h*.22,'#421918');disk(c,9,-8,8,'#421918');disk(c,19,22,2.8,'#75322a');disk(c,-12,16,6,'#371313');c.restore()
   }
   c.globalCompositeOperation='lighter'
   if(b.map!==1){
    spot(c,this.X(511),b.map===0?427:280,123+Math.cos(t*20)*9,'#ff5c202b')
    if(b.map===2)spot(c,this.X(22),538,176+Math.cos(t*17)*12,'#ff5d1e25')
   }
   c.globalCompositeOperation='source-over'
  }
  for(let f of b.fields)this.flame(f,t)
  for(let e of b.units)if(e.wind>0){
   c.save();let x=this.X(e.x),r=e.rad*this.scale
   c.fillStyle=e.t===4?'#c6ff4220':'#ff3b1924'
   if(e.t===6||e.t===8)c.fillRect(x-r,e.y,r*2,LINE-e.y)
   c.translate(x,e.y+e.h*.26);c.scale(1,.48)
   disk(c,0,0,r*1.45,'#ff532739');stroke(c,0,0,r*1.45,'#ff7538',2)
   c.restore()
  }
  for(let d of this.fx)if(d.k==='drop'){
   c.save();c.globalAlpha=d.t/d.life*.84
   tex(c,'zeds'+d.tile,this.X(d.x),d.y-13*Math.sin(d.t/d.life*Math.PI),d.h*this.scale,d.side*(1-d.t/d.life)*1.6);c.restore()
  }
  let ordered=b.units.slice().sort((a,b)=>a.y-b.y)
  for(let e of ordered)this.enemy(e,b)
  
  if(b.aim){
   let aim=b.target(b.living())
   if(aim){
    c.setLineDash([8,9]);line(c,w/2,ORIGIN,this.X(aim.x),aim.y,'#ffc061b0',1.9);c.setLineDash([])
    mark(c,this.X(aim.x),aim.y,Math.max(30,aim.rad)*this.scale,'#ffb529',-t*2)
   }
   mark(c,this.X(b.aim.x),b.aim.y,21,'#ffffffb0',0)
  }
  for(let q of b.saws){
   let u=b.pairs[2]&&b.fleet[q.pair%b.fleet.length]
   if(u){line(c,this.X(u.x),u.y,this.X(q.x),q.y,'#1571ff88',10);line(c,this.X(u.x),u.y,this.X(q.x),q.y,'#9efaff',3)}
   blade(c,this.X(q.x),q.y,q.r*this.scale,t*12)
  }
  for(let u of b.fleet){
   let x=this.X(u.x)
   c.save();c.globalAlpha=.46;c.drawImage(tint('drone','#01070a'),x-17,u.y,54,49);c.restore()
   tex(c,'drone',x,u.y+Math.sin(t*7)*4,53,.13*Math.cos(t*2+u.phase))
   spot(c,x,u.y+11,12,'#ff6b1ae3')
  }
  this.turret(b)
  c.globalCompositeOperation='lighter'
  for(let f of this.fx)if(f.k!=='drop')this.effect(f,b)
  c.globalCompositeOperation='source-over'
  for(let p of this.sparks){
   c.globalAlpha=clamp(p.t/p.life*1.72,0,1)
   line(c,this.X(p.x),p.y,this.X(p.x-p.vx*.026),p.y-p.vy*.026,p.col,p.w)
  }
  c.globalAlpha=1
  if(!light)this.weather(b)
  if(b.canister)this.tank(b.canister,t)
  c.textAlign='center';c.textBaseline='bottom';c.lineJoin='round';c.strokeStyle='#130e0bd8';c.lineWidth=3.4
  for(let l of this.labels){
   let age=l.life-l.t,scale=1+Math.max(0,.14-age)*1.85
   c.globalAlpha=Math.min(1,l.t*3.8)
   c.font='italic 900 '+Math.round(l.size*scale*clamp(this.scale,.97,1.17))+'px Arial, sans-serif'
   let x=this.X(l.x)+l.vx*age,y=l.y-19-age*65
   c.strokeText(l.msg,x,y);c.fillStyle=l.col;c.fillText(l.msg,x,y)
  }
  c.globalAlpha=1
  for(let e of ordered)if(e.wind>0||e.boss||e.stun>0)this.health(e)
  c.restore()
  if(this.red>0||b.hp<250){
   let v=c.createRadialGradient(this.canvas.width/2,this.canvas.height/2,this.canvas.height*.28,this.canvas.width/2,this.canvas.height/2,Math.hypot(this.canvas.width,this.canvas.height)*.5)
   v.addColorStop(0,'#ff280000');v.addColorStop(1,'#ff3000')
   c.globalAlpha=this.red*.92+(b.hp<250?.24+.1*Math.sin(t*6):0);c.fillStyle=v;c.fillRect(0,0,this.canvas.width,this.canvas.height);c.globalAlpha=1
  }
 }
 tank(q,t){
  let c=this.ctx,x=this.X(q.x),y=q.y,h=54*this.scale,tint=['#ff9a49','#5aeeff','#cb95ff'][q.m]
  c.save();c.translate(x,y)
  c.fillStyle='#05141ba6';c.beginPath();c.ellipse(1,h*.43,h*.48,h*.15,0,0,TAU);c.fill()
  c.globalCompositeOperation='lighter';spot(c,0,0,h*.96,tint+'80');c.globalCompositeOperation='source-over'
  tex(c,'can'+q.m,0,Math.max(0,.28+q.born-t)**2*(-1600),h)
  const r=h*.57+2*Math.sin(t*6);c.lineWidth=2.4
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);c.strokeStyle=tint;c.beginPath();c.moveTo(r-12,r);c.lineTo(r,r);c.lineTo(r,r-12);c.stroke()
  }
  c.restore()
 }
 enemy(e,b){
  let c=this.ctx,x=this.X(e.x),y=e.y,ph=e.step,attack=e.wind>0||e.attack>0
  const h=e.h*this.scale*(.861+.166*clamp(y/640,0,1)),foot=e.y+h*.40
  let phase=ph/TAU%1,key=(attack?'attack':phase>.43&&phase<.77?'step':'zeds')+e.t
  let im=images[key]
  c.save()
  c.fillStyle='#00081161';c.beginPath();c.ellipse(x+3,foot,h*.29,h*.084,-.13,0,TAU);c.fill()
  if(e.boss||e.angry)spot(c,x,y,h*.81,e.t===7?'#90ef482f':'#ff601e38')
  c.translate(x+1.3*Math.sin(ph),foot-2*Math.abs(Math.sin(ph))-Math.min(4,e.hit*43))
  c.rotate(.032*Math.sin(ph)+.06*e.hit*10*e.drift)
  if((phase>.58)!==(e.drift>0)&&!attack&&e.t<3)c.scale(-1,1)
  let H=h*(e.attack>0?.95:1),W=H*im.width/im.height
  c.drawImage(im,-W/2,-H,W,H)
  if(e.hit>0||e.chill>0){
   c.globalAlpha=e.hit>0?e.hit*6.3:.49
   c.drawImage(tint(key,e.hit>0?'#fff1bd':'#39ccff'),-W/2,-H,W,H);c.globalAlpha=1
  }
  c.restore()
  if(e.chill>0){
   c.fillStyle='#63cfff78';c.strokeStyle='#b5f7ffbc';c.lineWidth=1.35
   c.beginPath();c.moveTo(x-h*.41,foot);c.lineTo(x-h*.37,foot-h*.5);c.lineTo(x-h*.18,foot-h*.28);c.lineTo(x-h*.03,foot-h*.61);c.lineTo(x+h*.17,foot-h*.31);c.lineTo(x+h*.33,foot-h*.5);c.lineTo(x+h*.36,foot);c.closePath();c.fill();c.stroke()
  }
  if(!e.boss&&!e.wind&&e.hp<e.max&&e.t>=3){
   c.fillStyle='#0e1111';c.fillRect(x-17,y-h*.62,34,4.6)
   c.fillStyle=e.armor>0?'#66b9ff':'#ff6546';c.fillRect(x-16,y-h*.62+1,32*e.hp/e.max,2.6)
  }
 }
 health(e){
  let c=this.ctx,x=this.X(e.x),y=Math.max(112,e.y-e.h*this.scale*.58),w=e.boss?106:52
  if(e.wind>0){
   let s=e.guard/e.fullguard,p=e.wind/e.fullwind
   c.fillStyle='#0d161bf2';c.fillRect(x-w/2-2,y-12,w+4,17)
   c.fillStyle='#ff6a35';c.fillRect(x-w/2,y-1,w*p,4)
   c.fillStyle='#ffdb60';c.fillRect(x-w/2,y-10,w*s,7)
   if(e.boss){c.textAlign='center';c.font='bold 19px sans-serif';c.fillStyle='#ffe7a8';c.strokeStyle='#1b0f07';c.lineWidth=4;c.strokeText('集火打断',x,y-19);c.fillText('集火打断',x,y-19)}
   mark(c,x,e.y,e.rad*this.scale+9,'#ffca45',p*3.14)
  }else if(e.stun>0){
   c.fillStyle='#f9da4a';c.font='16px sans-serif';c.textAlign='center';c.fillText('✦  ✦',x,y)
  }
 }
 turret(b){
  let c=this.ctx,w=this.w,x=w*.5,y=ORIGIN,a=this.angle
  let n=Math.max(0,Math.round((w/650-1)*.5)),wallW=(w+6)/(2*n+1)+1.8
  for(let i=-n;i<=n;i++)tex(c,'wall',x+(wallW-2)*i,744,116,0,wallW,0)
  c.fillStyle='#020b11aa';c.fillRect(-5,826,w+10,140)
  let recoil=this.muzzle*72
  tex(c,'base',x,y,108)
  let angle=Math.atan2(Math.sin(a)*this.sx,Math.cos(a))
  c.save();c.translate(x,y);c.rotate(angle)
  tex(c,'gun'+b.gun,0,recoil,135,0,95,.66)
  if(this.muzzle>0){
   c.globalCompositeOperation='lighter';c.globalAlpha=clamp(this.muzzle*14,0,1)
   let rail=b.gun===2,sz=b.gun===1?1.55:1
   c.translate(0,-85+recoil);c.scale(sz,sz)
   spot(c,0,-4,52,rail?'#58e5ffd8':'#ff861cc8')
   if(!rail)frameFX(c,1,0,-11,76)
   c.fillStyle=rail?'#b8fbff':'#fff197';c.beginPath();c.moveTo(-5,0)
   for(let i=0;i<8;i++){c.lineTo((i/8-.5)*(i%2?51:29),-R()*14-(i===4?48:i%2?22:6))}
   c.lineTo(5,0);c.fill()
  }
  c.restore()
  if(b.load>0){
   c.beginPath();c.arc(x,y,55,-Math.PI/2,TAU*(1-b.load/b.reloading)-Math.PI/2)
   c.strokeStyle='#ffb941';c.lineWidth=4;c.stroke()
  }
 }
 flame(f,t){
  let c=this.ctx,x=this.X(f.x),r=f.r,y=f.y
  c.save();c.translate(x,y);c.scale(this.sx,1);c.globalCompositeOperation='lighter'
  c.globalAlpha=Math.min(1,f.ttl*2)
  spot(c,0,0,r,'#ff4d0c95')
  stroke(c,0,0,r*.94,'#ff782553',1.4)
  frameFX(c,12+Math.floor(t*8+f.x)%4,0,0,r*2.24)
  for(let i=0;i<(this.prefs.lite?3:8);i++){
   let a=i*2.4,dx=Math.cos(a)*r*Math.sqrt(i/18),dy=Math.sin(a)*r*Math.sqrt(i/18),p=(t*2+i*.131)%1
   c.globalAlpha=(1-p)*.87*Math.min(1,f.ttl*2)
   spot(c,dx,dy,20,'#ff590ccf')
   c.fillStyle='#ff891e';c.beginPath();c.moveTo(dx-6,dy);c.lineTo(dx+Math.sin(i+t*12)*12,dy-11-p*42);c.lineTo(dx+7,dy);c.fill()
  }
  c.restore()
 }
 effect(f,b){
  const c=this.ctx,k=f.k,p=1-f.t/f.life,q=1-p,x=this.X(f.x),y=f.y,w=this.w
  c.save()
  if(k==='trace'||k==='drone'){
   const drone=k==='drone',rail=f.g===2
   let x1=this.X(f.from.x),y1=f.from.y,x2=this.X(f.to.x),y2=f.to.y
   let d=Math.hypot(x2-x1,y2-y1)||1,u=drone?0:Math.min(.85,81/d)
   let x3=lerp(x1,x2,u),y3=lerp(y1,y2,u)
   c.globalAlpha=q**.85
   let col=drone?'#ff5222':rail?'#36bdff':'#ffad33'
   line(c,x3,y3,x2,y2,col+'65',rail?13:4)
   let z=rail||drone?0:p*.89
   line(c,lerp(x3,x2,z),lerp(y3,y2,z),x2,y2,rail?'#bceeff':'#fff5ac',rail?3.7:drone?1.3:f.index>0?1.5:2.4)
   if(!rail)spot(c,x2,y2,drone?14:23,'#ffbb42a9')
  }else if(k==='blast'){
   let ice=f.src===3,r=f.r*(1-q**3)
   c.save();c.translate(x,y);c.scale(this.scale,this.scale);c.rotate(f.rand)
   c.globalAlpha=ice?.72*q:Math.min(.86,q*1.68)
   frameFX(c,ice?8+Math.min(3,Math.floor(4*p)):Math.min(7,Math.floor(p*8)),0,0,2*f.r*(.78+.44*p))
   c.restore()
   c.translate(x,y);c.scale(this.sx,1);c.globalAlpha=q*.51
   spot(c,0,0,r*1.23+.01,ice?'#65c5ffed':'#ff5723e8')
   stroke(c,0,0,r,ice?'#a2e0ff':'#ffaf50',1+4*q)
   for(let i=0;i<(this.prefs.lite?0:3);i++){
    let a=f.rand+i*2.39,dx=Math.cos(a)*r*.51,dy=Math.sin(a)*r*.51
    spot(c,dx,dy,r*(.31+.21*Math.cos(i))+2,ice?'#b1edffaf':'#ff7422c8')
   }
   disk(c,0,0,r*.61*q,ice?'#c5faffdc':'#fff2c4df')
  }else if(k==='ice'){
   c.translate(this.X(f.p.x),f.p.y);c.scale(this.sx,1);c.globalAlpha=q
   let r=f.r*(1-q**3)
   frameFX(c,8+Math.min(3,Math.floor(p*4)),0,0,f.r*1.95)
   spot(c,0,0,r+.1,'#6dbbffb4')
   for(let i=0;i<14;i++){
    c.rotate(TAU/14);c.fillStyle='#a1ecff78';c.beginPath();c.moveTo(0,r);c.lineTo(-12,r*.43);c.lineTo(4,r*.35);c.lineTo(12,r*.58);c.fill()
   }
   stroke(c,0,0,r,'#93faff',2)
  }else if(k==='bolt'){
   c.globalAlpha=.24+q*.72;let a={x:f.path[0].x-43,y:-25}
   for(let pt of f.path){
    let x1=this.X(a.x),y1=a.y,x2=this.X(pt.x),y2=pt.y
    c.beginPath();c.moveTo(x1,y1)
    let n=Math.max(3,Math.round(Math.hypot(x2-x1,y2-y1)/18))
    for(let i=1;i<n;i++)c.lineTo(lerp(x1,x2,i/n)+(R()-.5)*22,lerp(y1,y2,i/n)+(R()-.5)*18)
    c.lineTo(x2,y2)
    for(let [col,w] of [['#293ef3aa',13],['#6d9bff',5],['#e9f9ff',2.1]]){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    spot(c,x2,y2,30,'#90bbff8f');a=pt
   }
  }else if(k==='spit'){
   let x=lerp(this.X(f.p.x),this.X(f.to.x),p),y=lerp(f.p.y,f.to.y,p)-Math.sin(p*Math.PI)*68
   if(f.acid){spot(c,x,y,31,'#b5ff19dd');disk(c,x,y,9,'#c6ff35')}
   else{c.globalCompositeOperation='source-over';blade(c,x,y,34,p*15,true)}
  }else if(k==='rocket'){
   let dx=f.n%2?-137:137,xx=lerp(w/2+dx,this.X(f.p.x),p),yy=lerp(790,f.p.y,p)-Math.sin(p*Math.PI)*80
   line(c,xx,yy,xx+dx*.16,yy+69,'#ffac425c',9);spot(c,xx,yy+20,24,'#ff953c')
   c.globalCompositeOperation='source-over';tex(c,'rocket',xx,yy,54,Math.atan2(this.X(f.p.x)-w/2-dx,790-f.p.y))
  }else if(k==='strike'){
   let y=782-p*810
   c.fillStyle='#ffc34082';c.fillRect(0,y,w,5)
   for(let i=0;i<11;i++){let x=w*(i+.5)/11;line(c,x+105,y-200-i%2*80,x,y,'#ff793bca',4)}
  }else if(k==='flare'){stroke(c,x,y,p*208,f.color,4*q)}
  else if(k==='brass'){c.translate(w/2+p*f.dx,ORIGIN-Math.sin(p*Math.PI)*f.dy+36*p);c.rotate(p*12);c.globalAlpha=q;c.fillStyle='#efb12b';c.fillRect(-3,-5,5.2,11)}
  c.restore()
 }
 weather(b){
  const c=this.ctx,snow=b.map===1
  c.save()
  for(let i=0;i<52;i++){
   let off=(b.time*(.058+.02*Math.sin(i))+i*.36756)%1,x=((i*.06181)%1)*this.w+30*Math.sin(i+off*6),y=(snow?off:1-off)*963
   c.globalAlpha=(i%6+1)*.073
   if(snow)line(c,x,y,x+2,y-5,'#dbf2ff',1.9)
   else disk(c,x,y,1+i%4*.38,'#ff992d')
  }
  c.restore()
 }
}
