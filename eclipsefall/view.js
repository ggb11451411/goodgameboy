const ggbT = globalThis.GGB?.t ?? (text => text);
import * as T from './three.js'
import {realm} from './realm.js'
import {knight} from './knight.js'
import {Soft} from './soft.js'
import {angle,diff,dist,clamp,names,moves,unblock} from './world.js'
const TAU=Math.PI*2, sin=Math.sin,cos=Math.cos
let renderer,gl
export function view(g,cfg){
 const {p,S,M}=g,canvas=document.getElementById('world'),overlay=document.getElementById('overlay'),ctx=overlay.getContext('2d')
 if(gl===undefined)gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
 if(!gl)renderer=new Soft(canvas,S.zone)
 else if(!renderer)renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.07,420),weather=realm(scene,S.zone,M.rects)
 let w,h,scale,tilt=.186,yaw=0,shake=0,flash=0,hurt=0,clock=0,lag=0,heat=[],fly=[],adaptive=1,frame=0
 const v={soft:!gl,look:(x,y)=>{yaw+=x;tilt=clamp(tilt+y,.05,.71)},get yaw(){return yaw}}
 v.resize=()=>{
   w=innerWidth;h=innerHeight;scale=Math.min(devicePixelRatio,1.75)
   overlay.width=w*scale;overlay.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0)
   if(gl)renderer.setPixelRatio(Math.min(devicePixelRatio,cfg.quality===0?1:cfg.quality===1?1.4:2,Math.sqrt((cfg.quality===0?8e5:cfg.quality===1?18e5:38e5)/w/h))*adaptive)
   renderer.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<.87?69:57;cam.updateProjectionMatrix()
 }
 v.resize()
 const add=(geometry,color,x,y,z,parent=scene,lit=false,opacity=1)=>{
   const m=new (lit?T.MeshStandardMaterial:T.MeshBasicMaterial)({color,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
   const o=new T.Mesh(geometry,m);parent.add(o);o.position.set(x,y,z);return o
 }
 const actors=[p,...g.enemies].map(e=>{
   const char=knight(e.kind,e.kind?0:S.weapon),r=e.boss?1.48+(e.kind%3===0?.2:0):e.kind===14?1.2:1
   scene.add(char.root);char.root.scale.setScalar(r)
   const shade=add(new T.CircleGeometry(.58*r,18),0x130910,0,.018,0,scene,false,.48)
   shade.rotation.x=-Math.PI/2;shade.scale.y=1.28
   return {e,...char,shade,r,body:char.root.children.find(m=>m.isSkinnedMesh)}
 })
 const props=[]
 function pillar(o,type,color){
   const group=new T.Group();group.position.set(o.x,0,o.z);scene.add(group)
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
 for(let o of M.shrines)pillar(o,'rest',0xffb34d)
 for(let o of M.marks)pillar(o,'read',0x92efff)
 for(let o of M.treasures)pillar(o,'item',0xcc97ff)
 if(S.lost)pillar(S.lost,'lost',0xa8ffbf)
 pillar({x:0,z:-133},'next',0xffdd88)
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
   vector.set(o.x,y,o.z).project(cam)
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
 function effects(dt){
   ctx.clearRect(0,0,w,h)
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
   for(const {o,bar} of barriers)if(bar.visible&&dist(o,p)<16&&!g.boss)label(project(o,2.3),ggbT('封印未解  ·  寻找 ◆'), '#ffd194',16)
   for(const o of g.suns||[])if(o.live&&g.boss){
     glow(project(o,1.3),48,'#ff9948');ring(o,1.15,'#ffd875',.3);label(project(o,2),ggbT('日核 · 击碎'),'#ffd785')
   }
   for(const a of g.hazards){
     if(a.m==='fan'||a.m==='fire'){glow(project(a,1),clamp(h*1.15/(3+dist(a,p)),18,108),'#ff6b36');glow(project(a,1),14,'#fff2cd')}
     else{ring(a,a.r,'#ff5632',a.m==='wave'?.04:.1+.34*a.t/a.delay,a.len,a.a);if(a.m!=='wave'&&!a.len)ring(a,a.r*a.t/a.delay,'#ffbb61',.04)}
   }
   for(const {e,r} of actors){
     if(!e.kind||e.hp<=0||dist(e,p)>19||g.boss&&e!==g.boss)continue
     const pt=project(e,r*2.4),aim=project(e,1.12*r)
     if(g.lock===e&&aim){
       ctx.beginPath();ctx.arc(...aim,5,0,TAU);ctx.fillStyle='#fff3d9';ctx.strokeStyle='#443422';ctx.lineWidth=1.5;ctx.fill();ctx.stroke()
     }
     if(!pt)continue
     let [x,y]=pt
     if(!e.boss){
       if(e.key)label([x,y-22],ggbT('◆ 执印者'),'#ffcf74',14)
       if(e.alert||e.key||e.hp<e.maxhp){
         ctx.fillStyle='#100f0cdb';ctx.fillRect(x-33,y-10,66,8)
         ctx.fillStyle='#c64135';ctx.fillRect(x-32,y-9,64*e.hp/e.maxhp,4)
         ctx.fillStyle='#f4c66a';ctx.fillRect(x-32,y-4,64*e.post/e.maxpost,2)
       }
     }
     if(e.action==='broken')label([x,Math.max(48,y-8)],ggbT('破势 · 近身斩击处决'),'#fff099',16)
     else if(e.move&&!e.hit&&['heavy','attack','cast'].includes(e.action)){
       const f=e.time/e.wind,col=unblock.has(e.move)?'#ff533a':'#ffcf71',q=project(e,r*1.78)
       if(q){glow(q,(14+f*33),col,.42+f*.52);ctx.beginPath();ctx.arc(...q,17,-1.57,TAU*f-1.57);ctx.strokeStyle=col;ctx.lineWidth=2.6;ctx.stroke()}
       label([x,Math.max(64,y-(e.key?44:17))],moves[e.move][0]+(unblock.has(e.move)?ggbT(' · 躲避'):''),col,15)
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
   if(gl&&cfg.quality===1&&++frame>45&&frame<360){
     lag+=dt>.03?1:-.25;lag=Math.max(0,lag)
     if(lag>40&&adaptive>.69){adaptive*=.82;lag=0;v.resize()}
   }
   const target=g.lock
   if(target)yaw+=diff(angle(p,target),yaw)*(1-Math.exp(-dt*9))
   const pitch=target?clamp(.48-dist(p,target)*.024,.225,.45):tilt
   const radius=(w/h<.9?5.1:4.28)+(target?.boss?.68:0)
   const kick=cfg.shake?shake:0
   cam.position.set(p.x-sin(yaw)*radius+(Math.random()-.5)*kick,2.54+(pitch-.186)*4.35+(Math.random()-.5)*kick,p.z+cos(yaw)*radius)
   cam.rotation.set(-pitch,-yaw,0,'YXZ');cam.updateMatrixWorld()
   weather(clock,p.x,p.z)
   for(const {o,group,type,core,y} of props){
     group.visible=dist(o,p)<40&&(type==='lost'?!!S.lost:type==='item'?!S.found.includes(o.id):type==='read'?!S.read.includes(o.id):type==='next'?S.stage===2:true)
     if(group.visible){core.position.y=y+sin(clock*3)*.082;core.rotation.y=type==='next'?0:clock*1.8}
   }
   for(const {o,bar} of barriers)bar.visible=g.remaining(o.stage).length>0&&S.stage<=o.stage
   for(const {e,root,pose,body,shade} of actors){
     root.visible=shade.visible=!e.gone&&dist(e,p)<(gl?42:23)&&(!g.boss||!e.kind||e===g.boss)
     if(!root.visible)continue
     const f=e.move&&e.wind&&['cast','attack','heavy'].includes(e.action)?(e.time<e.wind?.5*e.time/e.wind:.5+.5*(e.time-e.wind)/(e.dur-e.wind)):e.time/e.dur
     root.position.set(e.x,e.hp<=0?-Math.max(0,f-.77)*2:0,e.z);root.rotation.y=-e.yaw
     shade.position.set(e.x,.016,e.z);pose(g.t,e.action==='broken'?'hit':e.action,e.action==='broken'?.53:f,e.action==='run'?e.speed:0,e.variant)
     e.flare=Math.max(0,(e.flare||0)-dt)
     body.material.emissive.setHex(e.flare?0xff8138:e.phase?0x421006:0)
     body.material.emissiveIntensity=e.flare?e.flare*4:.65
   }
   renderer.render(scene,cam);effects(dt)
 }
 v.dispose=()=>{
   scene.traverse(o=>{o.geometry?.dispose();o.skeleton?.dispose();if(o.material){o.material.uniforms?.n?.value?.dispose();o.material.map?.dispose();o.material.dispose()}})
   if(!gl)renderer.dispose?.()
   ctx.clearRect(0,0,w,h)
 }
 return v
}
