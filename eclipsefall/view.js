import {fixtures} from './fixtures.js?v=vow9'
const ggbT = globalThis.GGB?.t ?? (text => text);
import {height} from './navigation.js?v=vow9'
import * as T from './three.js'
import {realm} from './realm.js?v=hearth10'
import {reliquaries} from './reliquary.js?v=vow9'
import {knight} from './knight.js?v=steel6'
import {Soft} from './soft.js?v=vow9'
import {angle,diff,dist,clamp,names,moves,unblock} from './world.js?v=hearth10'
const TAU=Math.PI*2, sin=Math.sin,cos=Math.cos
let renderer,gl
export function view(g,cfg){
 const {p,S,M}=g,canvas=document.getElementById('world'),overlay=document.getElementById('overlay'),ctx=overlay.getContext('2d')
 if(gl===undefined)gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
 if(!gl)renderer=new Soft(canvas,S.zone)
 else if(!renderer)renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.07,420),weather=realm(scene,S.zone,M)
 const urns=reliquaries(scene,S.zone,M),mechanisms=fixtures(scene,g)
 let w,h,scale,shoulder=0,tilt=.186,yaw=p.yaw,shake=0,flash=0,hurt=0,clock=0,heat=[],fly=[],lastQuality=-1
 const budget=window.GGBFrameBudget()
 const v={soft:!gl,look:(x,y)=>{yaw+=x;tilt=clamp(tilt+y,.05,.71)},get yaw(){return yaw}}
 v.resize=()=>{
   if(lastQuality!==cfg.quality){lastQuality=cfg.quality;budget.reset()}
   const adaptive=budget.scale
   w=innerWidth;h=innerHeight;scale=Math.min(devicePixelRatio,1.75)*Math.max(.66,adaptive)
   overlay.width=w*scale;overlay.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0)
   if(gl){
     renderer.shadowMap.enabled=cfg.quality>0&&adaptive>.72
     renderer.shadowMap.type=T.PCFShadowMap
   }
   if(gl)renderer.setPixelRatio(Math.min(devicePixelRatio,cfg.quality===0?1:cfg.quality===1?1.4:2,Math.sqrt((cfg.quality===0?8e5:cfg.quality===1?18e5:38e5)/w/h))*adaptive)
   if(!gl)renderer.limit=Math.max(155000,291000*adaptive*adaptive)
   renderer.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<.87?69:57;cam.updateProjectionMatrix()
 }
 v.resize()
 const add=(geometry,color,x,y,z,parent=scene,lit=false,opacity=1)=>{
   const m=new (lit?T.MeshStandardMaterial:T.MeshBasicMaterial)({color,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
   const o=new T.Mesh(geometry,m);parent.add(o);o.position.set(x,y,z);return o
 }
 const b=M.bell
 // A portable bronze bell marks the optional encounter, without changing the route.
 const shrine=new T.Group();scene.add(shrine);shrine.position.set(b.x,b.y,b.z)
 const bronze=[0xb08142,0x689b9f,0xa74629,0x9479bc,0xb75e2f,0xe0b574][S.zone]
 for(let i of [-1,1])add(new T.CylinderGeometry(.06,.084,2.46,8),0x50382a,.83*i,1.23,0,shrine,true)
 add(new T.BoxGeometry(2.13,.15,.19),bronze,0,2.43,0,shrine,true)
 const bellTop=new T.Group();shrine.add(bellTop);bellTop.position.y=2.37
 add(new T.CylinderGeometry(.064,.096,.38,8),bronze,0,-.17,0,bellTop,true)
 add(new T.CylinderGeometry(.25,.49,.87,14),bronze,0,-.79,0,bellTop,true)
 for(const [i,y] of [[.36,-.63],[.48,-1.1],[.57,-1.23]])add(new T.CylinderGeometry(i*.94,i,.075,14),0xdeab62,0,y,0,bellTop,true)
 const gong=add(new T.SphereGeometry(.122,8,6),0xf6c67c,0,-1.34,0,bellTop)
 const furnaces=M.vents.map(o=>{
   const group=new T.Group();group.position.set(o.x,o.y+.02,o.z);scene.add(group)
   add(new T.CylinderGeometry(o.r,o.r,.04,18),0x331609,0,0,0,group,true)
   for(let i=-5;i<=5;i++)add(new T.BoxGeometry(.159,.062,2*o.r*Math.sqrt(1-i*i/36)),0x4f4140,i*o.r/6,.039,0,group,true)
   const light=add(new T.CylinderGeometry(o.r*.94,o.r*.94,.04,18),0xff460c,0,.029,0,group,false,.82)
   const jets=Array.from({length:13},(_,j)=>add(new T.ConeGeometry(.13+.12*(j%3),1,6),j%2?0xff6814:0xffce69,Math.sin(j*2.4)*Math.sqrt(j)*.5,0,Math.cos(j*2.4)*Math.sqrt(j)*.5,group,false,.8))
   return {o,group,light,jets}
 })
 const actors=[p,...g.enemies].map(e=>{
   const char=knight(e.kind,e.kind?0:S.weapon),r=e.warden?1.25:e.boss?1.48+(e.kind%3===0?.2:0):e.kind===14?1.2:1
   scene.add(char.root);char.root.scale.setScalar(r)
   const shade=add(new T.CircleGeometry(.58*r,18),0x130910,0,.018,0,scene,false,.48)
   shade.rotation.x=-Math.PI/2;shade.scale.y=1.28
   return {e,...char,shade,r,body:char.root.children.find(m=>m.isSkinnedMesh)}
 })
 const props=[]
 function pillar(o,type,color){
   const group=new T.Group();group.position.set(o.x,o.y,o.z);scene.add(group)
   const gem=type==='item'||type==='lost', end=type==='next', grave=type==='read'
   if(grave)add(new T.BoxGeometry(1,1.62,.4),0x4c4542,0,.81,0,group,true)
   for(let j=0;j<3;j++)add(new T.CylinderGeometry(.61-j*.1,.67-j*.1,.14,8),j===1?0x88623a:0x564739,0,.07+j*.14,0,group,true)
   if(!gem&&!grave&&!end){
     add(new T.CylinderGeometry(.37,.18,.7,8),0xa0794c,0,.7,0,group,true)
     add(new T.CylinderGeometry(.51,.3,.25,8),0x9e733e,0,1,0,group,true)
     for(let j=0;j<6;j++)add(new T.ConeGeometry(.078,.54,4),0xa77e4b,sin(j*TAU/6)*.44,1.29,cos(j*TAU/6)*.44,group,true)
   }
   let core=add(end?new T.TorusGeometry(1.54,.049,8,64):new T.OctahedronGeometry(gem?.19:.26),color,0,end?2.15:grave?1.97:gem?.93:1.51,0,group)
   if(!end)core.scale.set(.83,1.8,.83)
   props.push({o,type,group,core,col:'#'+color.toString(16),y:core.position.y})
 }
 // Fire shrines have a sword embedded in a stone altar.
 for(let o of M.marks)pillar(o,'read',0x92efff)
 for(let o of M.treasures)pillar(o,'item',0xcc97ff)
 if(S.lost)pillar(S.lost,'lost',0xa8ffbf)
 pillar(M.exit,'next',0xffdd88)
 const barriers=M.gates.flatMap(q=>[q,q.out].map(o=>{
   const end=q!==o
   const group=new T.Group();scene.add(group);group.position.set(o.x,o.y,o.z)
   group.rotation.y=Math.atan2(o.dx,o.dz)
   const bar=add(new T.PlaneGeometry(o.w,4.6),end?0x584373:0xc84929,0,2.3,0,group,false,.49)
   for(const s of [-1,1]){
     add(new T.CylinderGeometry(.164,.22,4.65,7),bronze,s*3.07,2.33,0,group,true)
     add(new T.ConeGeometry(.29,.65,7),0xf9c374,s*3.07,4.83,0,group,true)
   }
   add(new T.BoxGeometry(6.45,.17,.19),bronze,0,4.55,0,group,true)
   const seal=add(new T.TorusGeometry(.8,.048,6,32),0xffbf66,0,2.08,0,group)
   return {o,bar,seal,q,end}
 }))
 const vector=new T.Vector3(),normal=new T.Vector3()
 function project(o,y=0){
   vector.set(o.x,y+(o.base??(o.layer!=null?o.y:0)),o.z).project(cam)
   if(vector.z>1||vector.z< -1)return null
   return [w*(.5+vector.x*.5),h*(.5-vector.y*.5)]
 }
 function glow(pt,r,col,alpha=1){
   if(!pt||!Number.isFinite(r)||r<1)return
   let [x,y]=pt,G=ctx.createRadialGradient(x,y,0,x,y,r)
   G.addColorStop(0,col);G.addColorStop(.22,col+'88');G.addColorStop(1,col+'00')
   ctx.globalAlpha=alpha;ctx.fillStyle=G;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1
 }
 function ring(o,r,col,alpha,len=0,a=0){
   const pts=[]
   if(len){
     for(let [x,z] of [[-r,0],[r,0],[r,len],[-r,len]])pts.push(project({base:o.y,x:o.x+x*cos(a)+z*sin(a),z:o.z+x*sin(a)-z*cos(a)},.08))
   }else for(let i=0;i<48;i++)pts.push(project({base:o.y,x:o.x+r*sin(i*TAU/48),z:o.z+r*cos(i*TAU/48)},.065))
   ctx.beginPath();let n=0
   for(const pt of pts){if(!pt)continue;if(n++)ctx.lineTo(...pt);else ctx.moveTo(...pt)}
   ctx.closePath();ctx.fillStyle=col;ctx.globalAlpha=alpha;ctx.fill();ctx.globalAlpha=.95;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1
 }
 function label(pt,txt,c='#ffe5a3',size=15){
   if(!pt)return
   ctx.font='bold '+size+'px "Noto Serif CJK SC",serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#140907dc';ctx.strokeText(txt,...pt);ctx.fillStyle=c;ctx.fillText(txt,...pt)
 }
 function shower(o,n,color,y=1.1){
   for(let i=0;i<n;i++)heat.push({base:o.y,x:o.x,z:o.z,y,dy:Math.random()*5,dx:Math.random()*8-4,dz:Math.random()*8-4,color,life:.18+Math.random()*.42})
 }
 v.effect=(type,d)=>{
   if(['door','align','lever','sluice','key','antidote','trap'].includes(type)){
     shake=type==='trap'?.18:.07;shower(d,19,type==='antidote'?'#9cf799':'#ffcc67',1.2)
   }
   if(type==='toll'){shake=.13;shower(d,40,'#ffe5a4',2)}
   if(type==='evade')shower(p,11,'#adf6ff',.58)
   if(type==='stabHit'){fly.push({base:d.y,x:d.x,z:d.z,y:2.07,life:.83,ex:true,txt:ggbT('背刺')});flash=.14;shower(d,20,'#fc531b',1.04)}
   if(type==='hit'){
     const {e,damage,ex}=d;shake=ex?.23:.075;e.flare=.14
     shower(e,ex?50:17,'#ffb15f',e.boss?1.7:1)
     fly.push({base:e.y,x:e.x+.6,z:e.z,life:.73,txt:damage,y:e.boss?2.25:1.6,ex})
   }
   if(type==='death'||type==='heal')shower(d,44,type==='death'?'#ff6a34':'#99ffc3')
   if(type==='parry'||type==='break'||type==='guard'){shower(d,type==='guard'?14:46,'#fff1a4');shake=.11;flash=type==='guard'?.04:.25}
   if(type==='hurt'){shake=.14;hurt=.49;shower(d,15,'#e03520')}
   if(type==='burst')shower(d,25,'#ff6e39',.2)
   if(type==='phase'||type==='victory'){flash=.25;shower(d,74,'#ffcc72')}
 }
 function firelight(){
   const ax=cam.position.x,az=cam.position.z
   for(const o of scene.userData.lamps||[]){
     const d=Math.hypot(o.x-ax,o.z-az)
     if(d<.92||d>14)continue
     if(S.zone===0&&[18,7.5,-6.75].some(z=>(o.z-z)*(az-z)<0&&Math.abs(ax+(o.x-ax)*(z-az)/(o.z-az))>(z<0?3:1.83)))continue
     const pt=project(o,o.hearth?o.floor+.59:o.y-.045)
     if(!pt)continue
     const r=Math.min(135,h/(1.17*d)),u=clock+o.z
     const [x,y]=pt
     if(x< -r||x>w+r||y< -2*r||y>h+2*r)continue
     ctx.save();ctx.globalCompositeOperation='lighter'
     glow(pt,r*1.75,'#ff5b15',.49+.04*sin(u*12));glow(pt,r*.84,'#ff8720',.72)
     if(o.hearth){ctx.save();ctx.translate(x,y);ctx.scale(1.7,.83);glow([0,0],r*.86,'#ff7016',.94);glow([0,0],r*.63,'#ffb937',.98);ctx.restore()}
     glow([x,y-r*.12],r*.38,'#ffbe4f')
     ctx.translate(x,y);ctx.scale(r,r)
     for(let i=0;i<(budget.level>=2?(o.hearth?10:4):(o.hearth?17:6));i++){
       const a=u*9+i*11,b=(o.hearth?.48:.074)*sin(i*3.84),height=(1-Math.abs(b))*(.38+.14*cos(a)+.12*sin(a*1.26))
       const hot=ctx.createLinearGradient(0,.115,0,-height)
       hot.addColorStop(0,'#ffca4acd');hot.addColorStop(.39,'#ff8c23a0');hot.addColorStop(1,'#ff531000')
       ctx.fillStyle=hot;ctx.beginPath();ctx.moveTo(b-.085,.12)
       ctx.bezierCurveTo(b-.14,-.04,b+.05,-.2,b+.089*sin(a),-height)
       ctx.bezierCurveTo(b+.07*cos(a),-.13,b+.15,.03,b+.067,.12)
       ctx.closePath();ctx.fill()
     }
     for(let i=0;i<12;i++){
       const t=(clock*.68+i*.213)%1
       ctx.fillStyle='rgba(255,179,60,'+(1-t)+')'
       ctx.fillRect((o.hearth?.59:.28)*sin(i*18+t*4),-t*1.56,.014,.029)
     }
     ctx.restore()
   }
 }
 function effects(dt,rear){
   ctx.clearRect(0,0,w,h);firelight()
   for(const {o,type,group,col,y} of props)if(group.visible&&Math.abs(o.y-p.y)<2.9){
     const pt=project(o,y)
     if(!pt||!g.clearPath(p,o))continue
     const d=dist(p,o)
     glow(pt,clamp(h*1.3/(d+4),12,105),col,.79)
     for(let n=0;n<9;n++){
       const t=(clock*.6+n*.15)%1
       ctx.fillStyle=col;ctx.globalAlpha=1-t;ctx.fillRect(pt[0]+sin(n*2+clock)*16*t,pt[1]-t*h/(4+d)*1.4,2,3)
     }ctx.globalAlpha=1
     if(d<13)label(project(o,y+.7),({rest:ggbT('余火'),item:ggbT('遗物'),next:ggbT('残日之门'),lost:ggbT('失落的余烬'),read:ggbT('碑文')})[type],col,14)
   }
   for(const {o,bar,end} of barriers)if(bar.visible&&!end&&Math.abs(o.y-p.y)<2.7&&dist(o,p)<12&&!g.boss)label(project(o,2.3),S.zone<2?ggbT('封印未解  ·  寻找 ◆'):g.sealed(S.stage)&&o.stage===S.stage?g.inscription():'', '#ffd194',16)
   for(const o of M.vents)if(!o.off&&dist(o,p)<15&&Math.abs(p.y-o.y)<1.5&&o.phase>2.56&&o.phase<4.28)ring(o,o.r,'#ff4b15',.1+.28*(o.phase-2.56))
   for(const o of g.suns||[])if(o.live&&g.boss){
     glow(project(o,1.3),48,'#ff9948');ring(o,1.15,'#ffd875',.3);label(project(o,2),ggbT('日核 · 击碎'),'#ffd785')
   }
   for(const a of g.hazards){
     if(a.m==='fan'||a.m==='fire'){glow(project(a,1),clamp(h*1.15/(3+dist(a,p)),18,108),'#ff6b36');glow(project(a,1),14,'#fff2cd')}
     else{ring(a,a.r,'#ff5632',a.m==='wave'?.04:.1+.34*a.t/a.delay,a.len,a.a);if(a.m!=='wave'&&!a.len)ring(a,a.r*a.t/a.delay,'#ffbb61',.04)}
   }
   if(!g.boss&&b.stage===S.stage&&!b.active&&dist(b,p)<15&&g.clearPath(p,b))label(project(b,2.72),b.lit?ggbT('余音已歇'):ggbT('失落钟堂'),'#efcc89')
   for(const o of M.fixtures)if(o.kind==='sun'&&!o.done&&dist(o,p)<4&&g.clearPath(p,o))label(project(o,2.68),ggbT('金像 · 斩击'),'#ffd785')
   for(const {e,r} of actors){
     if(!e.kind||e.hp<=0||Math.abs(e.y-p.y)>3.1||dist(e,p)>19||g.boss&&e!==g.boss)continue
     const pt=project(e,r*2.4),aim=project(e,1.12*r)
     if((!pt&&!(g.lock===e&&aim))||!g.clearPath(p,e))continue
     if(g.lock===e&&aim){
       ctx.beginPath();ctx.arc(...aim,5,0,TAU);ctx.fillStyle='#fff3d9';ctx.strokeStyle='#443422';ctx.lineWidth=1.5;ctx.fill();ctx.stroke()
     }
     if(!pt)continue
     let [x,y]=pt
     if(!e.boss){
       if(e.warden)label([x,y-22],ggbT('守钟人'),'#fcbd81',14)
       if(e.key)label([x,y-22],ggbT('◆ 执印者'),'#ffcf74',14)
       if(e.alert||e.key||e.hp<e.maxhp){
         ctx.fillStyle='#100f0cdb';ctx.fillRect(x-33,y-10,66,8)
         ctx.fillStyle='#c64135';ctx.fillRect(x-32,y-9,64*e.hp/e.maxhp,4)
         ctx.fillStyle='#f4c66a';ctx.fillRect(x-32,y-4,64*e.post/e.maxpost,2)
       }
     }
     if(e===rear){
       label([x,Math.max(50,y-(e.key||e.warden?49:24))],ggbT('背刺 · 斩击'),'#ffd787',17)
       if(aim){ctx.strokeStyle='#ffd17d';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(...aim,10+sin(clock*6)*1.8,0,TAU);ctx.stroke()}
     }else if(e.action==='broken')label([x,Math.max(48,y-8)],ggbT('破势 · 近身斩击处决'),'#fff099',16)
     else if(e.move&&!e.hit&&['heavy','attack','cast'].includes(e.action)){
       const f=e.time/e.wind,col=unblock.has(e.move)?'#ff533a':'#ffcf71',q=project(e,r*1.78)
       if(q){glow(q,(14+f*33),col,.42+f*.52);ctx.beginPath();ctx.arc(...q,17,-1.57,TAU*f-1.57);ctx.strokeStyle=col;ctx.lineWidth=2.6;ctx.stroke()}
       label([x,Math.max(64,y-(e.key||e.warden?44:17))],moves[e.move][0]+(unblock.has(e.move)?ggbT(' · 躲避'):''),col,15)
     }
   }
   heat=heat.filter(q=>{
     const pt=project(q,q.y);q.x+=q.dx*dt;q.y+=q.dy*dt;q.z+=q.dz*dt;q.dy-=dt*11;q.life-=dt
     if(pt){ctx.strokeStyle=q.color;ctx.lineWidth=1.65;ctx.beginPath();ctx.moveTo(...pt);ctx.lineTo(...(project(q,q.y)||pt));ctx.stroke()}
     return q.life>0
   })
   fly=fly.filter(q=>{q.life-=dt;q.y+=dt*1.31;label(project(q,q.y),q.txt,q.ex?'#ffbb42':'#fff3d9',q.ex?31:20);return q.life>0})
   if(g.miasma){
     const haze=ctx.createRadialGradient(w*.5,h*.5,h*.21,w*.5,h*.5,Math.max(w,h)*.62)
     haze.addColorStop(0,'#29372000');haze.addColorStop(1,'#7eaa3866')
     ctx.fillStyle=haze;ctx.fillRect(0,0,w,h)
   }
   if(hurt>0){const red=ctx.createRadialGradient(w/2,h/2,h*.27,w/2,h/2,Math.max(h,w)*.61);red.addColorStop(0,'#85000000');red.addColorStop(1,'#b20000');ctx.fillStyle=red;ctx.globalAlpha=hurt*1.8;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
   if(flash>.002){ctx.fillStyle='rgba(255,225,140,'+flash+')';ctx.fillRect(0,0,w,h)}
   flash*=Math.exp(-dt*11);hurt=Math.max(0,hurt-dt)
 }
 v.draw=(dt,rear=g.backTarget())=>{
   clock+=dt;shake*=Math.exp(-dt*14)
   if((!gl||cfg.quality===1)&&budget.sample(dt))v.resize()
   const target=g.lock
   if(target)yaw+=diff(angle(p,target),yaw)*(1-Math.exp(-dt*9))
   const critical=p.action==='backstab'||p.action==='execute'
   const focus=critical?p.target:rear||target
   // Slide the camera to the sword side so the helmet cannot hide a close victim.
   const close=critical?1:focus?clamp((4.8-dist(p,focus))*.36,0,.77):0
   shoulder+=(close-shoulder)*(1-Math.exp(-dt*9))
   const shot=yaw-shoulder*.43,offset=shoulder*(w/h<.85?.34:.53)
   const cx=p.x+offset*cos(shot),cz=p.z+offset*sin(shot)
   const pitch=focus?clamp(.48-dist(p,focus)*.024,.225,.45):tilt
   const inside=!S.zone&&p.z>-8&&Math.abs(p.x)<8
   let radius=(w/h<.9?5.45:inside?5.02:4.55)+(target?.boss?.68:0)
   if(critical)radius-=.85*sin(Math.PI*clamp(p.time/p.dur,0,1))
   const allowed=g.cameraLimit(cx,cz,-sin(shot),cos(shot),radius)
   if(v.distance==null)v.distance=allowed
   radius=v.distance=Math.min(allowed,v.distance+(allowed-v.distance)*(1-Math.exp(-12*dt)))
   const kick=cfg.shake?shake:0
   cam.position.set(cx-sin(shot)*radius+(Math.random()-.5)*kick,2.54+(pitch-.186)*4.35+(Math.random()-.5)*kick,cz+cos(shot)*radius)
   const cameraGround=height(M,cam.position.x,cam.position.z,p.y,3.25)
   const rise=Number.isFinite(cameraGround)?cameraGround-p.y:0
   cam.position.y=Math.min(cam.position.y,1.63+radius*.37)+p.y+rise*.59
   cam.rotation.set(-pitch-.52*Math.atan2(rise,radius),-shot,0,'YXZ');cam.updateMatrixWorld()
   weather(clock,p,cam);mechanisms(dt);urns(g.t,p.x,p.z)
   shrine.visible=dist(p,b)<34&&b.stage===S.stage
   bellTop.rotation.z=sin(clock*(b.active?5:1.16))*(b.active?.45:.035)
   gong.material.color.setHex(b.lit?0x554c40:b.active?0xff3211:0xfbc875)
   for(const {o,group,light,jets} of furnaces){
     group.visible=dist(p,o)<35&&!o.off
     if(!group.visible)continue
     const hot=o.phase>=3.78&&o.phase<4.28
     light.material.opacity=hot?1:o.phase>2.56&&o.phase<3.78?.49+.35*sin(g.t*21):.12
     jets.forEach((m,j)=>{m.visible=hot;m.scale.y=1.94+.71*sin(clock*27+j*13);m.position.y=m.scale.y*.5})
   }
   for(const {o,group,type,core,y} of props){
     group.visible=dist(o,p)<40&&(type==='lost'?!!S.lost:type==='item'?!S.found.includes(o.id):type==='read'?!S.read.includes(o.id):type==='next'?S.stage===2:true)
     if(group.visible){core.position.y=y+sin(clock*3)*.082;core.rotation.y=type==='next'?0:clock*1.8}
   }
   for(const {q,bar,seal,end} of barriers){
     bar.visible=seal.visible=g.closed(q,end)
     bar.material.opacity=.47+.115*sin(clock*2.4)
   }
   for(const {e,root,pose,body,shade} of actors){
     root.visible=shade.visible=(e.kind||radius>1.36)&&!e.gone&&dist(e,p)<(gl?42:23)&&(!g.boss||!e.kind||e===g.boss)
     if(!root.visible)continue
     shade.visible=!e.lift;shade.material.opacity=gl&&renderer.shadowMap.enabled&&!inside?.23:.45
     const f=e.move&&e.wind&&['cast','attack','heavy'].includes(e.action)?(e.time<e.wind?.5*e.time/e.wind:.5+.5*(e.time-e.wind)/(e.dur-e.wind)):e.time/e.dur
     root.position.set(e.x,e.y-(e.hp<=0?Math.max(0,f-.77)*2:0),e.z);root.rotation.y=-e.yaw
     const ramp=M.stairs.find(s=>e.y>s.y+.01&&e.y<s.y+5.99&&Math.abs((e.x-s.x)*s.dz-(e.z-s.z)*s.dx)<s.w/2)
     shade.quaternion.setFromUnitVectors(vector.set(0,0,1),ramp?normal.set(-6*ramp.dx,ramp.len,-6*ramp.dz).normalize():normal.set(0,1,0))
     shade.position.set(e.x,e.y+(ramp?.084:.022),e.z);pose(g.t,e.action==='broken'?'hit':e.action,e.action==='broken'?.53:f,e.action==='run'||e.action==='sprint'?e.speed:0,e.variant,e.strafe||0,e.move)
     e.flare=Math.max(0,(e.flare||0)-dt)
     const evade=e===p&&p.action==='dodge'&&p.inv>0
     body.material.emissive.setHex(e.flare?0xff8138:evade?0x406075:e.phase?0x421006:0)
     body.material.emissiveIntensity=e.flare?e.flare*4:evade?.21+.55*sin(Math.PI*p.time/.4):.65
   }
   renderer.render(scene,cam);effects(dt,rear)
 }
 v.dispose=()=>{
   scene.traverse(o=>{o.shadow?.dispose();o.geometry?.dispose();o.skeleton?.dispose();if(o.material){o.material.uniforms?.n?.value?.dispose();o.material.map?.dispose();o.material.normalMap?.dispose();o.material.dispose()}})
   if(!gl)renderer.dispose?.()
   ctx.clearRect(0,0,w,h)
 }
 return v
}
