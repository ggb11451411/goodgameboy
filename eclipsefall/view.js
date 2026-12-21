const ggbT = globalThis.GGB?.t ?? (text => text);
import {ground} from './grade.js'
import * as T from './three.js'
import {realm} from './realm.js?v=steel6'
import {belfry} from './belfry.js?v=steel6'
import {scenery} from './scenery.js?v=steel6'
import {reliquaries} from './reliquary.js?v=steel6'
import {knight} from './knight.js?v=steel6'
import {Soft} from './soft.js?v=steel6'
import {angle,diff,dist,clamp,names,moves,unblock} from './world.js?v=steel6'
const TAU=Math.PI*2, sin=Math.sin,cos=Math.cos
let renderer,gl
export function view(g,cfg){
 const {p,S,M}=g,canvas=document.getElementById('world'),overlay=document.getElementById('overlay'),ctx=overlay.getContext('2d')
 if(gl===undefined)gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
 if(!gl)renderer=new Soft(canvas,S.zone)
 else if(!renderer)renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.07,420),weather=realm(scene,S.zone,M.rects)
 const chamber=belfry(scene,S.zone,M.bell),dress=scenery(scene,S.zone,M),urns=reliquaries(scene,S.zone,M)
 let w,h,scale,shoulder=0,tilt=.186,yaw=0,shake=0,flash=0,hurt=0,clock=0,lag=0,heat=[],fly=[],adaptive=1,frame=0
 const v={soft:!gl,look:(x,y)=>{yaw+=x;tilt=clamp(tilt+y,.05,.71)},get yaw(){return yaw}}
 v.resize=()=>{
   w=innerWidth;h=innerHeight;scale=Math.min(devicePixelRatio,1.75)
   overlay.width=w*scale;overlay.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0)
   if(gl){
     renderer.shadowMap.enabled=cfg.quality>0&&adaptive>.72
     renderer.shadowMap.type=T.PCFShadowMap
   }
   if(gl)renderer.setPixelRatio(Math.min(devicePixelRatio,cfg.quality===0?1:cfg.quality===1?1.4:2,Math.sqrt((cfg.quality===0?8e5:cfg.quality===1?18e5:38e5)/w/h))*adaptive)
   renderer.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<.87?69:57;cam.updateProjectionMatrix()
 }
 v.resize()
 const add=(geometry,color,x,y,z,parent=scene,lit=false,opacity=1)=>{
   const m=new (lit?T.MeshStandardMaterial:T.MeshBasicMaterial)({color,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
   const o=new T.Mesh(geometry,m);parent.add(o);o.position.set(x,y,z);return o
 }
 const b=M.bell,grate=new T.Group()
 scene.add(grate);grate.position.set(b.x,b.lit?4.25:0,b.z-5.75)
 for(let j=-4;j<=4;j++){
   add(new T.CylinderGeometry(.041,.071,3.84,6),0x342725,j*.36,1.94,0,grate,true)
   add(new T.ConeGeometry(.12,.45,5),0xbd8a48,j*.36,.25,0,grate,true).rotation.z=Math.PI
 }
 for(const y of [.47,2.65,3.48])add(new T.BoxGeometry(3.4,.159,.15),0x604136,0,y,0,grate,true)
 add(new T.TorusGeometry(.44,.048,6,26),0xb98b56,0,1.55,.087,grate,true)
 const actors=[p,...g.enemies].map(e=>{
   const char=knight(e.kind,e.kind?0:S.weapon),r=e.warden?1.25:e.boss?1.48+(e.kind%3===0?.2:0):e.kind===14?1.2:1
   scene.add(char.root);char.root.scale.setScalar(r)
   const shade=add(new T.CircleGeometry(.58*r,18),0x130910,0,.018,0,scene,false,.48)
   shade.rotation.x=-Math.PI/2;shade.scale.y=1.28
   return {e,...char,shade,r,body:char.root.children.find(m=>m.isSkinnedMesh)}
 })
 const props=[]
 function pillar(o,type,color){
   const group=new T.Group();group.position.set(o.x,ground(o.x),o.z);scene.add(group)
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
 pillar({x:0,z:-133},'next',0xffdd88)
 const doors=M.doors.map(o=>{
    const bars=new T.Group();bars.position.set(0,0,o.z);scene.add(bars)
    for(const s of [-1,1]){
      add(new T.BoxGeometry(.56,5,.84),0x352c26,s*2.54,2.5,o.z,scene,true)
      add(new T.OctahedronGeometry(.27),0xffbd51,s*2.53,4.56,o.z+.43)
    }
    add(new T.BoxGeometry(5.85,.47,1.08),0x695141,0,4.2,o.z,scene,true)
    for(let j=-5;j<=5;j++){
      add(new T.CylinderGeometry(.069,.066,4.2,5),0x231e1c,j*.44,2.23,0,bars,true)
      add(new T.ConeGeometry(.126,.39,5),0xa78954,j*.44,.19,0,bars,true).rotation.z=Math.PI
    }
    for(let h of [.51,1.7,3.68])add(new T.BoxGeometry(4.95,.14,.22),0x514137,0,h,0,bars,true)
    add(new T.TorusGeometry(.45,.053,6,30),0xb7894e,0,1.79,.153,bars,true)
    add(new T.BoxGeometry(.17,.86,.24),0xf4b95a,0,1.82,-.17,bars,true).rotation.x=.58
    if(S.open.includes(o.id))bars.position.y=4
    return {o,bars}
 })
 for(const o of M.links){
    const stand=new T.Group()
    scene.add(stand);stand.position.set(o.x,ground(o.x),o.z)
    add(new T.CylinderGeometry(1.32,1.34,.13,12),0x694b36,0,.06,0,stand,true)
    add(new T.TorusGeometry(1.24,.032,5,32),0xf8ca7c,0,.14,0,stand).rotation.x=-Math.PI/2
    for(const s of [-1,1])add(new T.CylinderGeometry(.09,.14,4,6),0x352e2b,s*1.29,2,0,stand,true)
    add(new T.BoxGeometry(3,.17,.38),0x725333,0,3.9,0,stand,true)
    add(new T.TorusGeometry(.39,.08,8,20),0xcca368,0,3.55,0,stand,true)
 }
 const carriage=new T.Group()
 scene.add(carriage)
 add(new T.CylinderGeometry(1.27,1.19,.19,12),0x5e442a,0,-.02,0,carriage,true)
 for(const j of [-1,1])add(new T.CylinderGeometry(.035,.04,3.7,6),0xedbc68,0,1.83,1.1*j,carriage,true)
 for(const o of M.links.filter(v=>v.high)){
   const curve=new T.CatmullRomCurve3(Array.from({length:25},(_,i)=>{
     const u=i/24,x=o.x*(1-u)+o.to*u
     return new T.Vector3(x,ground(x)+3.7+7.8*Math.sin(u*Math.PI),o.z*(1-u)+o.tz*u)
   }))
   add(new T.TubeGeometry(curve,48,.048,5,false),0x765536,0,0,0,scene,true)
 }
 const barriers=M.gates.map(o=>{
   const bar=add(new T.PlaneGeometry(12,4.8),0xc34e32,0,2.4,o.z,scene,false,.32)
   for(let s of [-1,1]){
     add(new T.CylinderGeometry(.3,.5,5.4,8),0x534538,5.9*s,2.7,o.z,scene,true)
     add(new T.ConeGeometry(.53,2,8),0xb28e46,5.9*s,6.4,o.z,scene,true)
   }
   return {o,bar}
 })
 const vector=new T.Vector3()
 function project(o,y=0){
   vector.set(o.x,y+ground(o.x),o.z).project(cam)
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
     for(let [x,z] of [[-r,0],[r,0],[r,len],[-r,len]])pts.push(project({x:o.x+x*cos(a)+z*sin(a),z:o.z+x*sin(a)-z*cos(a)},.08))
   }else for(let i=0;i<48;i++)pts.push(project({x:o.x+r*sin(i*TAU/48),z:o.z+r*cos(i*TAU/48)},.065))
   ctx.beginPath();let n=0
   for(const pt of pts){if(!pt)continue;if(n++)ctx.lineTo(...pt);else ctx.moveTo(...pt)}
   ctx.closePath();ctx.fillStyle=col;ctx.globalAlpha=alpha;ctx.fill();ctx.globalAlpha=.95;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1
 }
 function label(pt,txt,c='#ffe5a3',size=15){
   if(!pt)return
   ctx.font='bold '+size+'px "Noto Serif CJK SC",serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#140907dc';ctx.strokeText(txt,...pt);ctx.fillStyle=c;ctx.fillText(txt,...pt)
 }
 function shower(o,n,color,y=1.1){
   for(let i=0;i<n;i++)heat.push({x:o.x,z:o.z,y,dy:Math.random()*5,dx:Math.random()*8-4,dz:Math.random()*8-4,color,life:.18+Math.random()*.42})
 }
 v.effect=(type,d)=>{
   if(type==='toll'){shake=.13;shower(d,40,'#ffe5a4',2)}
   if(type==='evade')shower(p,11,'#adf6ff',.58)
   if(type==='stabHit'){fly.push({x:d.x,z:d.z,y:2.07,life:.83,ex:true,txt:ggbT('背刺')});flash=.14;shower(d,20,'#fc531b',1.04)}
   if(type==='hit'){
     const {e,damage,ex}=d;shake=ex?.23:.075;e.flare=.14
     shower(e,ex?50:17,'#ffb15f',e.boss?1.7:1)
     fly.push({x:e.x+.6,z:e.z,life:.73,txt:damage,y:e.boss?2.25:1.6,ex})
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
     const pt=project(o,o.hearth?.59:o.y-.045)
     if(!pt)continue
     const r=Math.min(135,h/(1.17*d)),u=clock+o.z
     const [x,y]=pt
     if(x< -r||x>w+r)continue
     ctx.save();ctx.globalCompositeOperation='lighter'
     glow(pt,r*1.75,'#ff5b15',.49+.04*sin(u*12));glow(pt,r*.84,'#ff8720',.72)
     if(o.hearth){ctx.save();ctx.translate(x,y);ctx.scale(1.7,.83);glow([0,0],r*.86,'#ff7016',.94);glow([0,0],r*.63,'#ffb937',.98);ctx.restore()}
     glow([x,y-r*.12],r*.38,'#ffbe4f')
     ctx.translate(x,y);ctx.scale(r,r)
     for(let i=0;i<(o.hearth?17:6);i++){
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
 function effects(dt){
   ctx.clearRect(0,0,w,h);firelight()
   for(const {o,type,group,col,y} of props)if(group.visible){
     const d=dist(p,o),pt=project(o,y)
     if(!pt)continue
     glow(pt,clamp(h*1.3/(d+4),12,105),col,.79)
     for(let n=0;n<9;n++){
       const t=(clock*.6+n*.15)%1
       ctx.fillStyle=col;ctx.globalAlpha=1-t;ctx.fillRect(pt[0]+sin(n*2+clock)*16*t,pt[1]-t*h/(4+d)*1.4,2,3)
     }ctx.globalAlpha=1
     if(d<13)label(project(o,y+.7),({rest:ggbT('余火'),item:ggbT('遗物'),next:ggbT('残日之门'),lost:ggbT('失落的余烬'),read:ggbT('碑文')})[type],col,14)
   }
   for(const {o,bars} of doors){
     let near=dist(o,p)<13
     if(near&&!S.open.includes(o.id))label(project(o,3.05),p.z>o.z?ggbT('从背面开启'):ggbT('中庭捷径'),'#fedd96',14)
   }
   for(const o of M.links)if(dist(o,p)<14)label(project(o,2.86),ggbT('绞盘'),'#f6d299')
   for(const {o,bar} of barriers)if(bar.visible&&dist(o,p)<16&&!g.boss)label(project(o,2.3),ggbT('封印未解  ·  寻找 ◆'), '#ffd194',16)
   for(const o of g.suns||[])if(o.live&&g.boss){
     glow(project(o,1.3),48,'#ff9948');ring(o,1.15,'#ffd875',.3);label(project(o,2),ggbT('日核 · 击碎'),'#ffd785')
   }
   for(const a of g.hazards){
     if(a.m==='fan'||a.m==='fire'){glow(project(a,1),clamp(h*1.15/(3+dist(a,p)),18,108),'#ff6b36');glow(project(a,1),14,'#fff2cd')}
     else{ring(a,a.r,'#ff5632',a.m==='wave'?.04:.1+.34*a.t/a.delay,a.len,a.a);if(a.m!=='wave'&&!a.len)ring(a,a.r*a.t/a.delay,'#ffbb61',.04)}
   }
   if(!g.boss&&b.stage===S.stage&&!b.active&&dist(b,p)<15)label(project(b,2.72),b.lit?ggbT('钟堂捷径'):ggbT('失落钟堂'),'#efcc89')
   const rear=g.backTarget()
   for(const {e,r} of actors){
     if(!e.kind||e.hp<=0||dist(e,p)>19||g.boss&&e!==g.boss)continue
     const pt=project(e,r*2.4),aim=project(e,1.12*r)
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
   if(hurt>0){const red=ctx.createRadialGradient(w/2,h/2,h*.27,w/2,h/2,Math.max(h,w)*.61);red.addColorStop(0,'#85000000');red.addColorStop(1,'#b20000');ctx.fillStyle=red;ctx.globalAlpha=hurt*1.8;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
   if(flash>.002){ctx.fillStyle='rgba(255,225,140,'+flash+')';ctx.fillRect(0,0,w,h)}
   flash*=Math.exp(-dt*11);hurt=Math.max(0,hurt-dt)
 }
 v.draw=dt=>{
   clock+=dt;shake*=Math.exp(-dt*14)
   if(!gl&&++frame===55&&clock>2.9){renderer.limit=183000;v.resize()}
   if(gl&&cfg.quality===1&&++frame>45&&frame<360){
     lag+=dt>.03?1:-.25;lag=Math.max(0,lag)
     if(lag>40&&adaptive>.69){adaptive*=.82;lag=0;v.resize()}
   }
   const target=g.lock
   carriage.visible=!!g.ride
   if(g.ride){yaw+=diff(p.yaw,yaw)*(1-Math.exp(-dt*4.5));carriage.position.set(p.x,ground(p.x)+p.lift,p.z)}
   if(target)yaw+=diff(angle(p,target),yaw)*(1-Math.exp(-dt*9))
   const critical=p.action==='backstab'||p.action==='execute',rear=g.backTarget()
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
   if(inside){for(let q=.1;q<radius;q+=.14){const x=Math.abs(cx-sin(shot)*q),z=cz+cos(shot)*q; if(z>29.5||x>(z>17.57?5.14:z>7.08?1.7:7.0)||(x>1.48&&Math.min(Math.abs(z-18),Math.abs(z-7.5))<.63)||(x>2.84&&Math.abs(z+6.75)<.64)){radius=Math.max(.45,q-.23);break}}}
   const kick=cfg.shake?shake:0
   cam.position.set(cx-sin(shot)*radius+(Math.random()-.5)*kick,2.54+(pitch-.186)*4.35+(Math.random()-.5)*kick,cz+cos(shot)*radius)
   cam.position.y=Math.min(cam.position.y,1.63+radius*.37)+ground(p.x)*.62+ground(cam.position.x)*.38+(p.lift||0)
   cam.rotation.set(-pitch-.36*Math.atan2(ground(cam.position.x)-ground(p.x),radius),-shot,0,'YXZ');cam.updateMatrixWorld()
   chamber(g.t,p.x,p.z,cam)
   if(b.lit)grate.position.y=Math.min(4.25,grate.position.y+dt*3.2)
   weather(clock,p.x,p.z);dress(clock,p.x,p.z,cam);urns(g.t,p.x,p.z)
   for(const {o,group,type,core,y} of props){
     group.visible=dist(o,p)<40&&(type==='lost'?!!S.lost:type==='item'?!S.found.includes(o.id):type==='read'?!S.read.includes(o.id):type==='next'?S.stage===2:true)
     if(group.visible){core.position.y=y+sin(clock*3)*.082;core.rotation.y=type==='next'?0:clock*1.8}
   }
   for(const {o,bars} of doors)if(S.open.includes(o.id))bars.position.y=Math.min(4,bars.position.y+dt*3.7)
   for(const {o,bar} of barriers)bar.visible=g.remaining(o.stage).length>0&&S.stage<=o.stage
   for(const {e,root,pose,body,shade} of actors){
     root.visible=shade.visible=(e.kind||radius>1.36)&&!e.gone&&dist(e,p)<(gl?42:23)&&(!g.boss||!e.kind||e===g.boss)
     if(!root.visible)continue
     shade.visible=!e.lift;shade.material.opacity=gl&&renderer.shadowMap.enabled&&!inside?.23:.45
     const f=e.move&&e.wind&&['cast','attack','heavy'].includes(e.action)?(e.time<e.wind?.5*e.time/e.wind:.5+.5*(e.time-e.wind)/(e.dur-e.wind)):e.time/e.dur
     root.position.set(e.x,ground(e.x)+(e.lift||0)-(e.hp<=0?Math.max(0,f-.77)*2:0),e.z);root.rotation.y=-e.yaw
     shade.rotation.set(-Math.PI/2,0,Math.abs(e.x)>10&&Math.abs(e.x)<28?Math.atan(4.8/18):0,'ZXY');shade.position.set(e.x,ground(e.x)+.022,e.z);pose(g.t,e.action==='broken'?'hit':e.action,e.action==='broken'?.53:f,e.action==='run'||e.action==='sprint'?e.speed:0,e.variant,e.strafe||0,e.move)
     e.flare=Math.max(0,(e.flare||0)-dt)
     const evade=e===p&&p.action==='dodge'&&p.inv>0
     body.material.emissive.setHex(e.flare?0xff8138:evade?0x406075:e.phase?0x421006:0)
     body.material.emissiveIntensity=e.flare?e.flare*4:evade?.21+.55*sin(Math.PI*p.time/.4):.65
   }
   renderer.render(scene,cam);effects(dt)
 }
 v.dispose=()=>{
   scene.traverse(o=>{o.shadow?.dispose();o.geometry?.dispose();o.skeleton?.dispose();if(o.material){o.material.uniforms?.n?.value?.dispose();o.material.map?.dispose();o.material.normalMap?.dispose();o.material.dispose()}})
   if(!gl)renderer.dispose?.()
   ctx.clearRect(0,0,w,h)
 }
 return v
}
