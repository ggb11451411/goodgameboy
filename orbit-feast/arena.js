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
const streetCorners=[[-43.65, -16.65, 1.07], [-51.57, -41.78, 2.879], [-62.91, 75.43, 2.641], [-51.97, 58.26, -0.777], [40.6, 106.17, 1.863], [-30.68, 54.69, -1.62], [-59.86, 26.18, -1.742], [-52.81, -88.05, -3.037], [45.67, -42.86, -1.58], [-52.08, 69.12, -0.448], [1.08, -22.05, 1.006], [-23.86, 87.11, -2.115], [3.25, 78.39, 0.347], [-62.7, 80.47, 2.366], [-89.42, 2.19, -0.521]]
// Rebuild scale and street frontage from the real blocks. Geometry is cached
// once per city, so restarting a round cannot reshuffle any of its buildings.
const blockPlans=new WeakMap()
function pointInLoop(x,y,p){
 let hit=false
 for(let j=p.length-1,i=0;i<p.length;j=i++){
  let u=p[i],v=p[j]
  if((u[1]>y)!==(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])hit=!hit
 }
 return hit
}
function planLots(geo){
 if(blockPlans.has(geo))return blockPlans.get(geo)
 let lots=[]
 for(let src of geo.buildings){
  const path=src.p,name=src.name||''
  if(path.length<3)continue
  let major=0,dx=1,dy=0
  for(let i=0;i<path.length;i++){
   let [x,y]=path[i],[u,v]=path[(i+1)%path.length],len=Math.hypot(u-x,v-y)
   if(len>major){dx=(u-x)/len;dy=(v-y)/len;major=len}
  }
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
  for(let [x,y] of path){const a=x*dx+y*dy,h=y*dx-x*dy;l=Math.min(a,l);r=Math.max(a,r);t=Math.min(t,h);b=Math.max(b,h)}
  if(Math.min(r-l,b-t)<1.55)continue
  const landmark=/Toronto City Hall|Vancouver Law Courts|Province House|Calgary Tower|Edmonton City Hall|Basilique Notre-Dame|Empire State Building|Marché Bonsecours|Hôtel de Ville de Montréal|Louis XIII|Le Grand Chapiteau|Bank of America Tower|Chapelle Notre|4 Times Square|Bell Tower|Regina City Hall/.test(name)
  const nx=landmark?1:clamp(Math.round((r-l)/20),1,6),ny=landmark?1:clamp(Math.round((b-t)/20),1,6)
  const w=(r-l)/nx,d=(b-t)/ny
  const inside=(x,y)=>pointInLoop(x,y,path)&&!(src.holes||[]).some(p=>pointInLoop(x,y,p))
  const before=lots.length
  function lot(x,y,W,D,idx,weight){
   const bi=lots.length,key=Math.imul((src.id|0)^Math.imul(idx+17,33554393),2654435761)>>>0
   let kind=key%12
   const high=src.h>24
   const round=/Calgary Tower|One Wall Centre|Bell Tower/.test(name)||(high&&key%13===2)
   const clipped=round?0:kind===2||kind===7||high&&kind%3===0?.185:.042
   const p=[],local=[],A=W*.5,B=D*.5,e=clipped*Math.min(W,D)
   function corner(u,v){const a=u*dx-v*dy,b=u*dy+v*dx;p.push([x+a,y+b]);local.push([a,b])}
   if(round)for(let j=0;j<16;j++)corner(A*Math.cos(j*TAU/16),B*Math.sin(j*TAU/16))
   else for(const [u,v] of [[-A+e,-B],[A-e,-B],[A,-B+e],[A,B-e],[A-e,B],[-A+e,B],[-A,B-e],[-A,-B+e]])corner(u,v)
   const extent=Math.max(...local.map(([a,b])=>Math.hypot(a,b)))
   let highLimit=Math.min(62,Math.max(9,Math.min(W,D)*3.2+6))
   let height=src.h<=18?src.h:18+Math.log1p((src.h-18)/24)*13
   let variance=landmark?1:nx*ny>1?.62+.48*((key>>>13)%100)/100:.9+((key>>>9)%24)*.01
   let h=clamp(3.75+Math.round((height*variance-3.75)/3.05)*3.05,4.15,highLimit)
   if(/Calgary Tower|Empire State Building/.test(name))h=51
   if(/Toronto City Hall/.test(name))h=9.8
   const required=Math.max(3.65,extent*2+.12),s=clamp(.65*required,3.7,52)
   lots.push({x,y,w:W,depth:D,dx,dy,h,p,local,extent,required,s,key,round,clipped,high:high&&h>15,weight,landmark,bi,name,id:src.id,type:'house',angle:0})
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   let a=l+(i+.5)*w,c=t+(j+.5)*d,x=a*dx-c*dy,y=a*dy+c*dx
   if(!landmark&&!inside(x,y))continue
   let fill=0
   for(let f of [-.38,.38])for(let g of [-.38,.38])if(inside(x+f*w*dx-g*d*dy,y+f*w*dy+g*d*dx))fill++
   if(!landmark&&fill<2)continue
   const k=landmark?.89:fill===4?.844:fill===3?.76:.64
   lot(x,y,Math.min(w*k,landmark?72:29),Math.min(d*k,landmark?72:29),i+j*nx,1/Math.sqrt(nx*ny))
  }
  if(before===lots.length&&inside(src.x,src.y)){
   lot(src.x,src.y,Math.min((r-l)*.69,24),Math.min((b-t)*.69,24),0,1)
  }
 }
 blockPlans.set(geo,lots)
 return lots
}
// A building stays at model scale throughout. Simulate the line of
// support under its footprint, then constrain its passing section at the rim.
let loads=[]
function onFooting(o,a,r){
 const R=a.d*.5
 if(r>R+o.extent||R<o.extent*.39)return
 if(!o.body){
  o.body={o,a,x:o.x,y:o.y,z:0,vx:0,vy:0,vz:0,angle:0,spin:0,nx:0,ny:1,
   captured:false,age:0,seen:clock,base:0,inside:0,touch:0,contact:false}
  loads.push(o.body)
 }
 if(!o.body.captured){o.body.a=a;o.body.seen=clock}
}
function grit(f,x,y,n,heavy){
 if((x-player.x)**2+(y-player.y)**2>(player.d*5+54)**2)return
 const size=clamp(f.o.extent*.067,.16,1.14)
 for(let i=0;i<n;i++){
  const u=TAU*i/n+rand()*.42,d=heavy?f.o.extent*(.65+rand()*.39):size*(1+rand()*3),v=size*(3+rand()*7),dust=i%3!==0
  if(sparks.length>=160)sparks.shift()
  sparks.push({x:x+d*Math.cos(u),y:y+d*Math.sin(u),z:.18+rand()*size,
    vx:v*Math.cos(u),vy:v*Math.sin(u),vz:2+rand()*(heavy?6:3),t:.24+rand()*.32,
    g:dust?8:22,w:(dust?1.28:.7)*size*(.5+rand()),dust,
    color:dust?(i%2?0xf8dfbb:0xe7bba0):[0x494560,0xe9e4ee,0xffb46b,0x93c4e2][i%4]})
 }
}
function footContacts(f,dt){
 const o=f.o,a=f.a,active=clock-f.seen<.052&&alive(a)
 let dx=a.x-o.x,dy=a.y-o.y,r=Math.hypot(dx,dy),R=a.d*.5
 let nx=r>.025?dx/r:f.nx,ny=r>.025?dy/r:f.ny
 let count=0,sx=0,sy=0
 for(let [x,y] of o.local)if((x-dx)**2+(y-dy)**2<R*R){
  sx+=x;sy+=y;count++
 }
 const fraction=count/o.local.length,canFit=a.d>o.required
 // Occluded load-bearing corners pull the top in their direction. Grazing
 // the block stores angular velocity but cannot by itself score a catch.
 let leverage=active?clamp((R+o.extent-r)/(2*o.extent),0,1):0
 if(count&&count<o.local.length){
  const d=Math.hypot(sx,sy)
  if(d>.0001){nx=nx*.62+sx/d*.38;ny=ny*.62+sy/d*.38}
 }
 if(f.angle<.004){f.nx=nx;f.ny=ny}
 else {f.nx=mix(f.nx,nx,dt*5);f.ny=mix(f.ny,ny,dt*5)}
 const len=Math.hypot(f.nx,f.ny)||1;f.nx/=len;f.ny/=len
 const tall=o.h/o.extent
 const tilt=canFit?Math.min(.36,.15+tall*.048,.89*Math.acos(o.extent/(R-.02))):.062
 const aim=active?tilt*Math.max(.06,fraction)*Math.min(1,leverage*1.58):0
 const k=clamp(25-o.h*.16,13,24)
 f.spin+=dt*(k*k*(aim-f.angle)-1.65*k*f.spin)
 f.angle=clamp(f.angle+dt*f.spin,0,.43)
 // Height of the pivot line. Test all load-bearing corners still on land.
 let pivot=-o.extent
 for(let [x,y] of o.local)if((x-dx)**2+(y-dy)**2>=R*R)pivot=Math.max(pivot,x*f.nx+y*f.ny)
 f.z=Math.max(-o.extent*.032,pivot*Math.sin(f.angle))
 f.inside=fraction
 if(!active&&f.angle<.002){o.body=null;return false}
 if(!active||!canFit||r>R-o.extent*.42||fraction<.375)return true
 // The centre has cleared the supporting edge. No second actor may claim it.
 f.captured=true;o.gone=true
 f.hx=a.x;f.hy=a.y;f.R=R;f.age=0
 const lateral=(f.nx*a.vy-f.ny*a.vx)
 f.spin+=clamp(1.68-.022*o.h+.011*Math.abs(lateral),.52,1.82)*clamp(r/R+.15,.2,1)
 f.vx=dx*1.6;f.vy=dy*1.6
 f.vz=-Math.min(3,Math.max(1,o.h*.12))
 f.g=clamp(48+o.h*1.58,55,139)
 f.entrySpeed=0;f.entered=false;f.weight=clamp(o.w*o.depth*o.h/4000,.25,3)
 // Credit the irreversible catch, never the first graze.
 award(a,o)
 grit(f,o.x,o.y,22,true)
 if(!a.i)eventSink.emit('crack',o)
 return true
}
function sinkLoad(f,dt){
 const o=f.o,a=f.a
 f.age+=dt
 // An eliminated captor cannot teleport a half-submerged tower on respawn.
 if(!alive(a))f.detached=true
 if(!f.detached){f.hx=a.x;f.hy=a.y;f.R=a.d*.5}
 const R=f.R-.02,nx=f.nx,ny=f.ny
 // With the base unsupported, gravity accelerates the drop. Lateral pull
 // acts on the section at street height, leaving the roof free to swing.
 const submerged=clamp(-f.z/(o.h+.1),0,1)
 const limit=Math.min(.95,Math.acos(Math.min(.99999,o.extent/R))*.92)
 const omega=clamp(5.6+25/(o.h+5),5,10)
 const target=Math.min(limit*.85,.34+o.h*.007)*Math.max(0,1-1.55*submerged)
 f.spin+=dt*(omega*omega*(target-f.angle)-omega*1.26*f.spin)
 f.angle+=dt*f.spin
 if(f.angle>limit){f.angle=limit;f.spin=-Math.abs(f.spin)*.29}
 if(f.angle<0){f.angle=0;f.spin=Math.abs(f.spin)*.18}
 let co=Math.cos(f.angle),sn=Math.sin(f.angle)
 let reach=clamp(-f.z/co,0,o.h)*sn
 const ax=f.hx-nx*reach,ay=f.hy-ny*reach
 // A supported corner can still slide across the pavement. Only lock the
 // cross-section to the opening once the base has actually cleared it.
 const oldX=f.x,oldY=f.y,oldZ=f.z
 const spring=clamp(12/Math.sqrt(f.weight),8,19)
 f.vx+=(ax-f.x)*spring*spring*dt;f.vy+=(ay-f.y)*spring*spring*dt
 const drag=Math.exp(-spring*1.23*dt)
 f.vx*=drag;f.vy*=drag
 const driftSpeed=Math.hypot(f.vx,f.vy)
 if(driftSpeed>27){f.vx*=27/driftSpeed;f.vy*=27/driftSpeed}
 f.x+=dt*f.vx;f.y+=dt*f.vy
 f.vz-=f.g*dt;f.z+=dt*f.vz
 reach=clamp(-f.z/co,0,o.h)*sn
 let cx=f.hx,cy=f.hy,contact=0
 const room=Math.max(.01,R-o.extent/co)
 let ex=f.x+nx*reach-f.hx,ey=f.y+ny*reach-f.hy
 const dist=Math.hypot(ex,ey)
 if(dist>room){
  ex/=dist;ey/=dist
  // Find the outermost wall at street level and the last corner on land.
  let pivot=-Infinity,edge=0
  for(let [u,v] of o.local){
   const along=nx*u+ny*v
   const base=(co-1)*along
   if((f.x-f.hx+u+nx*base)**2+(f.y-f.hy+v+ny*base)**2>R*R)
     pivot=Math.max(pivot,along*sn)
   const vertical=(along*sn-f.z)/co
   if(vertical<0||vertical>o.h+3)continue
   const shift=base+sn*vertical
   const x=f.x-f.hx+u+nx*shift,y=f.y-f.hy+v+ny*shift,d=x*x+y*y
   if(d>R*R&&d>edge){edge=d;cx=f.hx+x;cy=f.hy+y}
  }
  const pressure=dist-room
  if(!f.entered&&pivot> -Infinity){
   f.entrySpeed=Math.min(26,f.entrySpeed+dt*88)
   const slip=Math.min(pressure,(f.entrySpeed+1.6)*dt)
   f.x-=ex*slip;f.y-=ey*slip
   if(f.z<pivot){
    f.z=Math.max(f.z,Math.min(oldZ+dt*7,pivot))
    f.vz=Math.max(-1.4,f.vz*.48)
    contact=pressure
    if(!edge){cx=f.hx+ex*R;cy=f.hy+ey*R}
   }
  }else{
   // Sliding on the lip removes outward momentum. A wider hole allows
   // more lateral play and a steeper lean before this constraint binds.
   const slide=Math.min(pressure,dt*(f.entered?46:19))
   f.x-=ex*slide;f.y-=ey*slide
   const out=Math.max(0,ex*f.vx+ey*f.vy)
   f.vx-=ex*out;f.vy-=ey*out
   if(edge)contact=Math.sqrt(edge)-R
   if(pressure>slide+.1&&!f.entered)f.vz*=.85
  }
 }
 if(!f.entered&&dist<=room+.12)f.entered=true
 // Resolve a moving lip continuously, even on a low-frame-rate device.
 const step=Math.hypot(f.x-oldX,f.y-oldY),cap=dt*(f.entered?48:34)
 if(step>cap){f.x=oldX+(f.x-oldX)*cap/step;f.y=oldY+(f.y-oldY)*cap/step}
 if(contact>.012){
  f.spin-=Math.max(0,f.spin)*Math.min(.78,contact*1.65)
  if(!f.contact&&f.age<.66&&contact>.035){
   f.vz*=.57
   if(f.touch<2){
    grit(f,cx,cy,8,false)
    if(!a.i)eventSink.emit('scrape',o)
   }
   f.touch++
  }
 }
 f.contact=contact>.012
 const past=f.z+o.h*co+o.extent*sn
 if(!f.splash&&past<1.3){
  f.splash=true;grit(f,f.x+nx*reach,f.y+ny*reach,16,true)
  if(!a.i)eventSink.emit('drop',o)
 }
 if(f.z+(o.h+o.crown)*co+o.extent*sn<-.18){
  o.body=null;return false
 }
 return true
}
function stepLoads(dt){
 // Two smaller solver steps keep high towers stable on slow mobile frames.
 const steps=Math.max(1,Math.ceil(dt*90))
 for(let i=loads.length-1;i>=0;i--){
  const f=loads[i]
  for(let j=0;j<steps;j++){
   const keep=f.captured?sinkLoad(f,dt/steps):footContacts(f,dt/steps)
   if(!keep){loads.splice(i,1);break}
  }
 }
}

function resetWorld(randomSeed=Date.now()){
 seed=randomSeed;objects=[];dynamic=[];sparks=[];falls=[];impacts=[];queue=[];nearby=[];duels=[];clock=serial=chain=nextScan=0;comboAt=-10
 ;[centerX,centerY]=arenas[arena].center;span=arenas[arena].span
 loads=[]
 for(const lot of planLots(GEO))addObject({...lot,crown:lot.landmark?36:11})
 const [startX,startY,startHeading]=streetCorners[arena]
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
 {
  const sx=startX,sy=startY,angle=startHeading
  const near=objects.filter(o=>!o.p&&o.s<2.9&&Math.hypot(o.x-sx,o.y-sy)<12)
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
 if(!i)[a.x,a.y]=streetCorners[arena]
 else{
 let angle=TAU*(i-1)/6+rand()*.42,r=74+rand()*76
 let x=Math.cos(angle)*r,y=Math.sin(angle)*r
 let node=props.filter(o=>(o.x-startX)**2+(o.y-startY)**2>55**2&&actors.every(b=>sq(b,o)>32**2)).reduce((b,o)=>(o.x-x)**2+(o.y-y)**2<(b.x-x)**2+(b.y-y)**2?o:b)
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
 if(o.p)points=Math.max(7,Math.round(points*(.44+.56*o.weight)))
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
 if(o.p){onFooting(o,a,r);return}
 if(o.required>=a.d){
 if(r<(a.d+o.s)*.47&&speed>1&&!o.hit){
 let j=speed*.4
 a.vx-=nx*j;a.vy-=ny*j
 o.vx=nx*j;o.vy=ny*j
 o.hit=.31;impacts.push(o)
 burst(a,o,4,speed)
 if(!a.i)eventSink.emit('bump')
 }
 return
 }
 const fit=o.required/a.d,vehicle=o.type==='car'||o.type==='bus'
 // Support disappears when the object's centre of mass clears the lip.
 // Wide loads need a more central approach. A car tips more easily nose first.
 const along=vehicle?Math.abs(nx*Math.sin(o.angle)+ny*Math.cos(o.angle)):0
 const inset=vehicle?.24-.14*along:fit>.7?.16:.045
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
  const duration=vehicle?.35+.18*fit:.215+.135*fit
  const sign=nx*a.vy-ny*a.vx>=0?1:-1
  // The leading end of the load falls first. Bulky objects carry momentum
  // and tumble less than loose litter. Their base vanishes under the rim.
  falls.push({a,o,t:0,turn:sign*(vehicle?.54:1.04),
   rate:1/duration,z:0,rx:o.x-a.x,ry:o.y-a.y,
   pitch:vehicle?1.28:1.64,depth:o.s*.96,
   axis:Math.atan2(-nx,-ny)})
  if(vehicle||o.s>1.8)burst(a,o,5,Math.min(speed,10))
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
 if(loads.length)stepLoads(dt)
}
function advance(elapsed){
 if(mode!=='play'&&mode!=='lobby')return
 let budget=Math.min(.3,elapsed)
 if(mode==='play')clock+=Math.max(0,elapsed-budget)
 let n=Math.ceil(budget*34)
 for(let j=0;j<n;j++)tick(budget/n)
}

