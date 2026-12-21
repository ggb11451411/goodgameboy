'use strict';
const ggbT = globalThis.GGB?.t ?? (text => text);

const PI=Math.PI,TAU=2*PI,clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t,sq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2
const arenas=[
 {name:ggbT('蒙特利尔'),area:ggbT('雅克·卡蒂埃广场'),file:'map4',art:'mtl5',center:[-31,-42],span:246,spawn:[0,0],accent:'#ffa957'},
 {name:ggbT('巴黎'),area:ggbT('孚日广场'),file:'paris',art:'paris5',center:[0,0],span:227,spawn:[0,0],accent:'#ff8eab'},
 {name:ggbT('纽约'),area:ggbT('布莱恩特公园'),file:'nyc',art:'nyc5',center:[-17,5],span:253,spawn:[0,0],accent:'#83ecff'},
 {"name": ggbT("温哥华"), "area": ggbT("罗布森广场"), "file": "vancouver", "art": "vancouver", "center": [0, 0], "span": 240, "spawn": [3.55, -2.05], "palette": 2},
 {"name": ggbT("多伦多"), "area": ggbT("内森·菲利普斯广场"), "file": "toronto", "art": "toronto", "center": [0, 0], "span": 240, "spawn": [4.15, 1.99], "palette": 2},
 {"name": ggbT("卡尔加里"), "area": ggbT("史蒂芬大道"), "file": "calgary", "art": "calgary", "center": [0, 0], "span": 240, "spawn": [8.03, -1.84], "palette": 2},
 {"name": ggbT("维多利亚"), "area": ggbT("堡垒广场"), "file": "victoria", "art": "victoria", "center": [0, 0], "span": 240, "spawn": [1.2, -2.72], "palette": 1},
 {"name": ggbT("埃德蒙顿"), "area": ggbT("丘吉尔广场"), "file": "edmonton", "art": "edmonton", "center": [0, 0], "span": 240, "spawn": [2.9, 0.58], "palette": 2},
 {"name": ggbT("里贾纳"), "area": ggbT("维多利亚公园"), "file": "regina", "art": "regina", "center": [0, 0], "span": 240, "spawn": [-7.96, 6.05], "palette": 0},
 {"name": ggbT("温尼伯"), "area": ggbT("老集市广场"), "file": "winnipeg", "art": "winnipeg", "center": [0, 0], "span": 240, "spawn": [1.69, 2.49], "palette": 0},
 {"name": ggbT("魁北克城"), "area": ggbT("市政厅广场"), "file": "quebec", "art": "quebec", "center": [0, 0], "span": 240, "spawn": [0.52, -4.59], "palette": 1},
 {"name": ggbT("弗雷德里克顿"), "area": ggbT("军官广场"), "file": "fredericton", "art": "fredericton", "center": [0, 0], "span": 240, "spawn": [5.75, -1.39], "palette": 0},
 {"name": ggbT("哈利法克斯"), "area": ggbT("大游行广场"), "file": "halifax", "art": "halifax", "center": [0, 0], "span": 240, "spawn": [-0.2, 5.27], "palette": 0},
 {"name": ggbT("夏洛特敦"), "area": ggbT("省议会大厦"), "file": "charlottetown", "art": "charlottetown", "center": [0, 0], "span": 240, "spawn": [5.85, -0.53], "palette": 1},
 {"name": ggbT("圣约翰斯"), "area": ggbT("水街"), "file": "stjohns", "art": "stjohns", "center": [0, 0], "span": 240, "spawn": [-3.33, 4.88], "palette": 1}
]
const skins=[
 [ggbT('星云漩涡'),0xae82ff,0xf3d5ff],[ggbT('熔岩日冕'),0xff582f,0xffdc41],[ggbT('深海电弧'),0x19aaff,0x8dfffb],
 [ggbT('翡翠星环'),0x0de59b,0xeaff83],[ggbT('樱花风暴'),0xff52ac,0xffdeb2],[ggbT('黄金王冠'),0xffb11c,0xfff4b6],
 [ggbT('冰晶轨道'),0x9cd8ff,0xffffff],[ggbT('绯红脉冲'),0xf8325e,0xffb5ce]
]
const pilots=[ggbT('你'),ggbT('星芒'),ggbT('赤狐'),ggbT('海盐'),ggbT('青柠'),ggbT('闪电'),ggbT('桃子')],seconds=180
let arena=0,skin=0,GEO,objects=[],searchable=[],dynamic=[],props=[],actors=[],player,clock=0,mode='load',falls=[],sparks=[],impacts=[],queue=[],nearby=[],nextScan=0,chain=0,comboAt=-9,duels=[],serial=0,seed=1,stickX=0,stickY=0,keys={},centerX=0,centerY=0,span=250
const eventSink={emit(){}},rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const cssColor=i=>'#'+skins[i][1].toString(16).padStart(6,'0'),within=(x,y,m=0)=>Math.abs(x-centerX)<span-m&&Math.abs(y-centerY)<span-m
const alive=a=>a.out<=clock,readyToFight=a=>a.shield<=clock&&alive(a)
function addObject(o){
 o.required??=o.s;o.id=serial++;o.gone=false;o.hit=o.vx=o.vy=0;o.angle=o.angle||0;o.homeX=o.x;o.homeY=o.y;o.born=-2
 objects.push(o)
 if(o.path?.length>1){o.leg=o.dir=1;o.bx=o.x;o.by=o.y;dynamic.push(o)}
 return o
}
function resetWorld(randomSeed=Date.now()){
 seed=randomSeed;objects=[];dynamic=[];sparks=[];falls=[];impacts=[];queue=[];nearby=[];duels=[];clock=serial=chain=nextScan=0;comboAt=-10
 ;[centerX,centerY]=arenas[arena].center;span=arenas[arena].span
 for(let [bi,b] of GEO.buildings.entries()){
 // Fixed arcade units for each footprint. Height never depends on the player's position.
 let s=clamp(1.5+b.s*.72,3.7,52),h=b.h<=15?b.h:15+Math.log1p((b.h-15)/16)*7.9
 let outer=0
 for(const [x,y] of b.p)outer=Math.max(outer,(x-b.x)**2+(y-b.y)**2)
 const extent=Math.sqrt(outer)
 // A long footprint cannot be mistaken for a kiosk. Keep its original
 // collision radius so a distant wing never bounces a hole on the street.
 addObject({...b,s,h,extent,required:Math.max(s,1.24*extent),bi,type:'house'})
 }
 // Thin dense scenery consistently so replaying the same map is fair.
 const [sx,sy]=arenas[arena].spawn
 let tiles=new Map()
 for(let [n,o] of GEO.props.entries()){
  const dist=Math.hypot(o.x-sx,o.y-sy),central=dist<62
  const hash=(Math.imul(n+137,2654435761)>>>0)/4294967296
  if(o.type==='tree' && hash>(central?.13:.34))continue
  if(central&&dist>18&&o.type!=='tree'&&hash>.69)continue
  if(o.s<3){
   const key=Math.floor(o.x/16)+':'+Math.floor(o.y/16),count=tiles.get(key)||0
   if(count>=(central?4:7)) continue
   tiles.set(key,count+1)
  }
  addObject({...o,central})
 }
 // Give each spawn a nearby line of small objects on its own street.
 if(arena>=3){
  const near=objects.filter(o=>!o.p&&o.s<2.9&&Math.hypot(o.x-sx,o.y-sy)<12)
  const angle=near[0]?.angle||0
  for(const r of [2.7,-2.7,5.4,-5.4,8.1,-8.1]){
   if(near.length>=7)break
   let x=sx+Math.sin(angle)*r,y=sy+Math.cos(angle)*r
   if(near.some(o=>Math.hypot(o.x-x,o.y-y)<1.4))continue
   near.push(addObject({type:'cone',s:.64,x,y,angle,central:true}))
  }
 }
 searchable=objects.filter(o=>within(o.x,o.y,-65)||o.path)
 props=objects.filter(o=>!o.p&&within(o.x,o.y,16)&&o.s<2.25)
 actors=[]
 for(let [i,name] of pilots.entries()){
 let a={i,name,skin:i?(skin+[0,5,7,2,3,1,4][i])%8:skin,x:0,y:0,score:0,get d(){return diameterCm(this.score)/100},kos:0,deaths:0,count:0,streak:0,jumpAt:-10,best:0,vx:0,vy:0,out:0,shield:0,bounce:0,think:0,target:null,wander:0}
 if(!i)[a.x,a.y]=arenas[arena].spawn
 else{
 let angle=TAU*(i-1)/6+rand()*.42,r=74+rand()*76
 let x=Math.cos(angle)*r,y=Math.sin(angle)*r
 let node=props.reduce((b,o)=>(o.x-x)**2+(o.y-y)**2<(b.x-x)**2+(b.y-y)**2?o:b)
 a.x=node.x;a.y=node.y
 }
 actors.push(a)
 }
 player=actors[0]
}
// Scoring is shared by all 7 actors. A score can map to only one tier.
// Lookup is constant time even in the item / actor collision loop.
const scoreSteps=[0,30,78,145,235,355,520,750,1050,1450,1950,2600,3450,4550,5950,7700,9900,12700,16200]
const sizeStepsCm=[300,390,510,670,870,1120,1420,1780,2220,2740,3360,4100,5000,6100,7400,9000,10900,13200,16000]
const bands=new Uint8Array(scoreSteps[scoreSteps.length-1]+1)
scoreSteps.forEach((score,i)=>bands.fill(i,score,scoreSteps[i+1]))
function band(score){return bands[score]??scoreSteps.length-1}
function diameterCm(score){return sizeStepsCm[band(score)]}
function credit(a,points){
 const start=band(a.score)
 a.score+=points
 const end=band(a.score)
 if(start!==end){
  a.jumpAt=clock
  if(!a.i)eventSink.emit('growth',a,end)
 }
}
function ranking(){return [...actors].sort((a,b)=>b.score-a.score||b.kos-a.kos||a.i-b.i)}
function award(a,o){
 a.count++
 let f=Math.min(1,o.s/Math.max(1,a.d)),points=Math.round(2+14*f+Math.min(22,o.s*.83))
 if(o.type==='tree')points=Math.ceil(points*.55)
 if(o.central&&o.born>=0)points=Math.ceil(points*.75)
 credit(a,points)
 if(!a.i){
 chain=clock-comboAt<1.55?chain+1:1;comboAt=clock;eventSink.emit('eat',o,points)
 }
}
function traffic(dt){
 for(let o of dynamic){
 if(o.gone)continue
 let p=o.path[o.leg],u=p[0]-o.bx,v=p[1]-o.by,l=Math.sqrt(u*u+v*v),step=Math.min(l,dt*o.speed)
 let ox=o.bx,oy=o.by
 if(l===step){o.bx=p[0];o.by=p[1];if(o.leg===0||o.leg===o.path.length-1)o.dir*=-1;o.leg+=o.dir}
 else{o.bx+=u*step/l;o.by+=v*step/l;o.angle=Math.atan2(u,v)}
 o.x=o.bx+(o.x-ox)*Math.max(0,1-dt*4);o.y=o.by+(o.y-oy)*Math.max(0,1-dt*4)
 }
 for(let o of impacts){
 o.hit=Math.max(0,o.hit-dt)
 if(o.gone||o.p)continue
 o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=Math.exp(-8*dt);o.vy*=Math.exp(-8*dt)
 if(o.hit>.22&&o.vx*o.vx+o.vy*o.vy>.3)for(let p of nearby){
 if(o===p||p.gone||p.p||p.hit||sq(o,p)>(o.s+p.s)**2*.15)continue
 let r=Math.sqrt(sq(o,p))||1,nx=(p.x-o.x)/r,ny=(p.y-o.y)/r,dv=o.vx*nx+o.vy*ny
 if(dv<0)continue
 let push=1.42*dv/(1/o.s+1/p.s)
 o.vx-=push*nx/o.s;o.vy-=push*ny/o.s
 p.vx=push*nx/p.s;p.vy=push*ny/p.s;p.hit=.19;impacts.push(p)
 }
 }
 if(impacts.length)impacts=impacts.filter(o=>o.hit&&!o.gone)
}
function refresh(){
 for(let i=queue.length-1;i>=0;i--){
 let o=queue[i]
 if(o.returnAt>clock)continue
 if(actors.some(a=>alive(a)&&(a.x-o.homeX)**2+(a.y-o.homeY)**2<(a.d*.6+o.s*.36+12)**2)){o.returnAt=clock+.65;continue}
 o.gone=false;o.born=clock;o.hit=o.vx=o.vy=0;o.x=o.bx=o.homeX;o.y=o.by=o.homeY;o.leg=o.dir=1
 queue.splice(i,1)
 }
}
function respawn(a){
 let best=-1,spot
 for(let i=0;i<75;i++){
 let o=props[Math.floor(rand()*props.length)]
 let d=Infinity
 for(let b of actors)if(a!==b&&alive(b))d=Math.min(d,Math.sqrt(sq(b,o))-.55*b.d)
 let local=0
 for(let p of props)if(!p.gone&&a.d>p.s&&sq(o,p)<144)local++
 let val=Math.min(78,d)+rand()*7+Math.min(14,local)*1.6-(o.gone?22:0)
 if(!spot||val>best){best=val;spot=o}
 }
 a.x=spot.homeX;a.y=spot.homeY;a.out=0;a.shield=clock+3;a.think=0;a.target=null;a.vx=a.vy=0
 eventSink.emit('life',a)
}
const leader=()=>ranking()[0]
function canHunt(a,b){
 return a.d>b.d && readyToFight(a)&&readyToFight(b)
}
// The smaller mouth has to fit almost entirely inside. As the gap widens,
// a larger part of the attacker's inner disk becomes a valid catch.
function catchRadius(big,small){return (big.d-.88*small.d)*.5}
function duel(a,b,dt){
 if(!readyToFight(a)||!readyToFight(b))return
 if(a.d<b.d)[a,b]=[b,a]
 const r2=sq(a,b)
 if(r2>((a.d+b.d)*.5)**2)return
 if(a.d===b.d){
  const r=Math.sqrt(r2)
  let nx=r?(b.x-a.x)/r:1,ny=r?(b.y-a.y)/r:0
  // Separate even on cooldown so a tie cannot stack into a single hole.
  const push=Math.min(a.d*.35,(a.d-r)*.5)
  for(const [obj,sign] of [[a,-1],[b,1]]){
   obj.x=clamp(obj.x+nx*push*sign,centerX-span,centerX+span)
   obj.y=clamp(obj.y+ny*push*sign,centerY-span,centerY+span)
  }
  if(a.bounce>clock||b.bounce>clock)return
  const speed=Math.max(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)
  const kick=4+speed*.58
  a.vx-=nx*kick;b.vx+=nx*kick;a.vy-=ny*kick;b.vy+=ny*kick
  a.bounce=b.bounce=clock+.22
  if(!a.i||!b.i)eventSink.emit('bump')
  return
 }
 if(r2>catchRadius(a,b)**2)return
 // Early KOs cannot skip several size bands.
 const k=band(a.score),cost=(scoreSteps[k+1]??Infinity)-scoreSteps[k]
 const pre=b.d,points=Math.round(Math.min(19+pre*5,.38*cost))
 duels.push({a,rx:b.x-a.x,ry:b.y-a.y,s:pre,skin:b.skin,t:0})
 a.kos++;a.streak++;a.best=Math.max(a.streak,a.best);credit(a,points)
 b.deaths++;b.streak=0;b.out=clock+2;b.vx=b.vy=0;b.target=null
 b.shield=b.out+3;b.killer=a.name
 if(!b.i){comboAt=-9;chain=0}
 burst(a,{x:b.x,y:b.y,s:pre,color:skins[b.skin][1]},21,pre)
 eventSink.emit('duel',a,b,points)
}
function seek(a){
 let best=Infinity,choice=null,d=a.d
 for(let o of searchable){
 if(o.gone||o.required>=d||!within(o.x,o.y,0))continue
 let r=sq(a,o)
 if(r>145*145)continue
 let weight=.25+Math.pow(o.s/d,.75)
 let value=(r+1)*(1+rand()*.75)/(weight*weight)
 if(value<best){best=value;choice=o}
 }
 a.target=choice;a.think=clock+.25+rand()*.33
 if(!choice)a.wander=rand()*TAU
}
function botMove(a){
 if(a.think<=clock||a.target?.gone)seek(a)
 let threat,prey,td=Infinity,pd=Infinity
 if(readyToFight(a))for(let b of actors){
 if(a===b||!readyToFight(b))continue
 let r=sq(a,b)
 if(canHunt(b,a)&&r<td&&r<(b.d*.56+4+a.i*.61+a.d*.12)**2){threat=b;td=r}
 if(canHunt(a,b)&&r<pd&&r<(a.d*.92+10+a.i*1.5)**2&&(b.d>a.d*.25||r<(a.d*.6+8)**2)){prey=b;pd=r}
 }
 let u,v
 if(threat){
 u=a.x-threat.x;v=a.y-threat.y
 if(Math.abs(a.x-centerX)>span-20)u+=(centerX-a.x)*.07
 if(Math.abs(a.y-centerY)>span-20)v+=(centerY-a.y)*.07
 }else if(prey){
 u=prey.x-a.x+prey.vx*.22;v=prey.y-a.y+prey.vy*.22
 }else if(a.target){
 u=a.target.x-a.x;v=a.target.y-a.y
 }else{u=Math.cos(a.wander)*75+centerX-a.x;v=Math.sin(a.wander)*75+centerY-a.y}
 let r=Math.hypot(u,v)||1,k=(threat?.68+.035*a.i:prey?.88:[1,.59,.70,.63,.56,.73,.64][a.i])*(.94+.06*Math.sin(clock*2+a.i))
 return [u*k/r,v*k/r]
}
function steer(a,dt){
 let u,v
 if(a.i)[u,v]=botMove(a)
 else{
 let i=stickX+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft),j=stickY+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp)
 let norm=Math.max(1,Math.hypot(i,j));u=(.8846*i+.4664*j)/norm;v=(.8846*j-.4664*i)/norm
 }
 let k=1-Math.exp(-dt*16),speed=10.7+Math.min(7.8,a.d*.32)
 a.vx=mix(a.vx,u*speed,k);a.vy=mix(a.vy,v*speed,k)
 a.x=clamp(a.x+a.vx*dt,centerX-span,centerX+span);a.y=clamp(a.y+a.vy*dt,centerY-span,centerY+span)
}
const debris={tree:0x7adb56,person:0xffc778,car:0x84dafa,house:0xedb08a}
function burst(a,o,n,speed){
 if(sq(a,player)>(player.d*6+70)**2)return
 for(let j=0;j<n;j++){
 if(sparks.length>=110)sparks.shift()
 let th=rand()*TAU,k=(.3+rand())*(o.s*.77+Math.min(a.d*2,speed)*.41),r=o.s*(.13+rand()*.25)
 sparks.push({x:o.x+r*Math.cos(th),y:o.y+r*Math.sin(th),z:.1*o.s,vx:Math.cos(th)*k,vy:Math.sin(th)*k,vz:(.5+rand())*k,t:.3+rand()*.44,g:4.1*o.s,w:.028*o.s*(1+rand()*2),color:j%4?o.color||debris[o.type]||0xffac6e:0xfff6cf})
 }
}
function contact(o,a){
 if(o.gone||!alive(a))return
 let r=Math.sqrt(sq(a,o)),nx=(o.x-a.x)/(r||1),ny=(o.y-a.y)/(r||1),speed=Math.max(0,(a.vx-o.vx)*nx+(a.vy-o.vy)*ny)
 if(o.required>=a.d){
 if(r<(a.d+o.s)*.47&&speed>1&&!o.hit){
 let j=speed*(o.p?.63:.4)
 a.vx-=nx*j;a.vy-=ny*j
 if(!o.p){o.vx=nx*j;o.vy=ny*j}
 o.hit=.31;impacts.push(o)
 if(o.p)burst(a,{x:a.x+nx*a.d*.5,y:a.y+ny*a.d*.5,s:a.d*.4,type:'house'},5,speed)
 else burst(a,o,4,speed)
 if(!a.i)eventSink.emit('bump')
 }
 return
 }
 const fit=o.required/a.d,vehicle=o.type==='car'||o.type==='bus'
 // Support disappears when the object's centre of mass clears the lip.
 // Wide loads need a more central approach. A car tips more easily nose first.
 const along=vehicle?Math.abs(nx*Math.sin(o.angle)+ny*Math.cos(o.angle)):0
 const inset=o.p?.30:vehicle?.24-.14*along:fit>.7?.16:.045
 const edge=a.d*.5-inset*o.required
 if(r>edge){
  if(!o.p){
   const reach=a.d*.5+Math.min(1.25,.38+.08*a.d)+.14*o.s
   if(r<reach){
    const pull=(1-Math.min(1,(r-edge)/(reach-edge)))*Math.min(22,9+.48*a.d)*(vehicle?.72:1)
    if(!o.hit)impacts.push(o)
    o.vx=-nx*pull;o.vy=-ny*pull;o.hit=.18
   }
  }
  return
 }
 o.gone=true
 if(o.type!=='tree'&&!o.p){
  o.returnAt=clock+(o.path?26+rand()*14:46+rand()*18)+(o.central?36:0)
  queue.push(o)
 }
 // Credit on contact so a last-second catch counts even while debris settles.
 award(a,o)
 if(falls.length<100){
  const duration=o.p?.53+.24*fit:vehicle?.35+.18*fit:.215+.135*fit
  const sign=nx*a.vy-ny*a.vx>=0?1:-1
  // The leading end of the load falls first. Bulky objects carry momentum
  // and tumble less than loose litter. Their base vanishes under the rim.
  falls.push({a,o,t:0,turn:sign*(o.p?.17:vehicle?.54:1.04),
   rate:1/duration,z:0,rx:o.x-a.x,ry:o.y-a.y,
   pitch:o.p?.42:vehicle?1.28:1.64,depth:o.p?o.h*.88+o.s*.28:o.s*.96,
   axis:Math.atan2(-nx,-ny),rim:o.p?Math.min(1,.44*a.d/Math.max(.1,o.extent)):1})
  if(o.p||vehicle||o.s>1.8)burst(a,o,o.p?13:5,Math.min(speed,10))
 }
}
function tick(dt){
 if(mode==='lobby'){traffic(dt);return}
 if(mode!=='play')return
 clock=Math.min(seconds,clock+dt)
 if(clock>=seconds-1e-8){clock=seconds;mode='over';eventSink.emit('end');return}
 for(let p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=p.g*dt;p.t-=dt}
 sparks=sparks.filter(p=>p.t>0&&p.z>=0)
 for(let j=falls.length-1;j>=0;j--){
 let f=falls[j];f.t+=dt*f.rate;f.z=-f.depth*f.t*f.t
 if(f.t>=1)falls.splice(j,1)
 }
 for(let u of duels)u.t+=dt*2.8
 if(duels.length)duels=duels.filter(u=>u.t<1)
 traffic(dt);refresh()
 for(let a of actors){
 if(!alive(a))continue
 if(a.out)respawn(a)
 steer(a,dt)
 }
 for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++)duel(actors[i],actors[j],dt)
 if(clock>=nextScan){
 nextScan=clock+.15;nearby=[]
 for(let o of searchable){
 if(o.gone||!within(o.x,o.y,-42))continue
 for(let a of actors){
 if(!alive(a))continue
 let range=6+(a.d+o.s)*.62
 if(Math.abs(a.x-o.x)<range&&Math.abs(a.y-o.y)<range){nearby.push(o);break}
 }
 }
 }
 for(let o of nearby){
 if(o.gone)continue
 let closest=null,best=Infinity
 for(let a of actors){
 if(!alive(a)||Math.abs(o.x-a.x)>a.d+o.s+2||Math.abs(o.y-a.y)>a.d+o.s+2)continue
 let r=sq(a,o)
 if(r>(a.d+o.s)**2*.35&&(o.p||r>(a.d*.52+1.95)**2))continue
 let score=r/(a.d*a.d)+(o.required<a.d?0:4)
 if(score<best){best=score;closest=a}
 }
 if(closest)contact(o,closest)
 }
}
function advance(elapsed){
 if(mode!=='play'&&mode!=='lobby')return
 let budget=Math.min(.3,elapsed)
 if(mode==='play')clock+=Math.max(0,elapsed-budget)
 let n=Math.ceil(budget*34)
 for(let j=0;j<n;j++)tick(budget/n)
}

