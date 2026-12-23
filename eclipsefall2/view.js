import * as T from '/eclipsefall/three.js'
import {obstructed} from './levels.js?v=temple4'
import {actor} from './actors.js?v=temple4'
import {sigils} from './sigils.js?v=temple4'
import {scenery} from './scenery.js?v=temple4'
import {relics} from './relics.js?v=temple4'
const {PI,sin,cos,hypot,max,min,abs,atan2,exp,random}=Math,tau=PI*2
const ease=(dt,k)=>1-exp(-dt*k),v=(...a)=>new T.Vector3(...a)
const stepAngle=(a,b,c)=>a+atan2(sin(b-a),cos(b-a))*c
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const mesh=(g,m)=>new T.Mesh(g,m)
function inkTexture(shadow){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,63)
 grad.addColorStop(0,shadow?'#000c':'#fff');grad.addColorStop(.42,shadow?'#0008':'#fff8');grad.addColorStop(1,shadow?'#0000':'#fff0')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
// A single dynamic buffer holds all hit volumes, from the red lacquer
// under a spear thrust to the travelling seam of a shockwave.
function marks(scene){
 const N=88000,geo=new T.BufferGeometry(),vs=new Float32Array(N*3),cs=new Float32Array(N*4)
 geo.setAttribute('position',new T.BufferAttribute(vs,3).setUsage(T.DynamicDrawUsage))
 geo.setAttribute('color',new T.BufferAttribute(cs,4).setUsage(T.DynamicDrawUsage))
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1})
 mat.forceSinglePass=true
 const m=mesh(geo,mat);scene.add(m);m.frustumCulled=false;m.renderOrder=4
 let n=0,col=[],alpha
 function pt(x,y,z){
  vs[n*3]=x;vs[n*3+1]=y;vs[n*3+2]=z
  cs[n*4]=col[0];cs[n*4+1]=col[1];cs[n*4+2]=col[2];cs[n*4+3]=alpha;n++
 }
 function band(x,y,z,inner,outer,a,arc,dy=0){
  const k=max(3,Math.ceil(arc*min(11,outer+3)))
  if(n+6*k>=N)return
  for(let i=0;i<k;i++){
   let b=a+arc*i/k,c=b+arc/k,s=sin(b),p=cos(b),h=sin(c),q=cos(c)
   pt(x+inner*s,y,z+inner*p);pt(x+outer*s,y+dy,z+outer*p);pt(x+outer*h,y+dy,z+outer*q)
   pt(x+inner*s,y,z+inner*p);pt(x+outer*h,y+dy,z+outer*q);pt(x+inner*h,y,z+inner*q)
  }
 }
 // Boss attacks share the two readable danger colours, but carry their own
 // suspended weapons and impact silhouettes, all timed to the real hit.
 const pigments=['ff431c','fac681','5cffe6','cdd38b','ec803b','ffe4ce','ef397a','ebdec8','86bffb','6de3f8','95fc67','ff4d45','f2efff','47dfff','e9341c','c68bff','f09761','ff3218'].map(h=>new T.Color('#'+h).toArray())
 function thorn(x,y,z,dx,dy,dz,w,b){
  if(n+12>=N)return
  const vx=w*sin(b),vz=w*cos(b),cx=x+dx,cy=y+dy,cz=z+dz
  pt(x-vx,y,z-vz);pt(x+vx,y,z+vz);pt(cx,cy,cz)
  pt(x-vz,y,z+vx);pt(x+vz,y,z-vx);pt(cx,cy,cz)
 }
 function sign(w,t){
  const {x,y,z,r,inner,arc,yaw,art,u,hit}=w
  if(!(art>=0)||u<.12)return
  const zone=Math.floor(art/9),lord=Math.floor(art/3)%3,slot=art%3
  const phase=((zone*7+lord*5+slot)%9),k=hit?1:u*u,spin=t*(lord===2?-1:1),rot=yaw-arc*.5
  const num=min(24,Math.ceil(arc*min(4,r*.65))+slot+2)
  col=pigments[zone];alpha=hit?.88:k*.61
  const h=y+.1,mix=inner+(r-inner)*.82
  const edge=(z,a,d=0)=>thorn(x+sin(a)*mix,h,z+cos(a)*mix,sin(a)*d,.19+1.68*k,cos(a)*d,.07+k*.07,a+PI*.5)
  if(phase===0||phase===3||phase===6){
   // Three combs: outward bone, inward fangs, descending iron needles.
   const d=phase===3?-.77:.65
   for(let i=0;i<num;i++){
    const a=rot+arc*(i+.5)/num
    if(phase===6){
     let y0=h+2.1-1.92*u
     thorn(x+sin(a)*mix,y0,z+cos(a)*mix,.1*sin(a),.35+.9*k,.1*cos(a),.055,a)
    }else edge(z,a,d)
   }
  }else if(phase===1||phase===4||phase===7){
   // A prayer wheel moves around a safe centre, a blade fans across a
   // sector or a double crown closes. Keep clear of the inner circle.
   const m=phase===4?1:2
   for(let j=0;j<m;j++){
    const radius=inner+(r-inner)*(phase===1?.75:phase===4?.9:.39+.42*j)
    const b=rot+(arc>=6.27?spin*(j?-.86:1.25):0)
    for(let i=0;i<num;i++){
     const a=b+arc*(i+.5)/num
     const rise=(.36+.2*sin(i*3+t*5+j))*k,step=.8*(j?-1:1)
     thorn(x+sin(a)*radius,h+rise,z+cos(a)*radius,cos(a)*step*k,.11+.21*k,-sin(a)*step*k,.08,a)
    }
    band(x,h+.32*k,z,radius-.035,radius,b,arc,.16*k)
   }
  }else{
   // Furnace sparks, mirror shards or the sun descending as a broken halo.
   const amount=phase===8?.55:phase===2?.8:.32
   for(let i=0;i<num;i++){
    const a=rot+arc*(i+.5)/num,rad=inner+(r-inner)*(.43+.4*sin(i*7.79+art))
    const height=(t*1.8+i*.618)%1.3
    const l=(phase===5?1.8:.64)*k
    thorn(x+sin(a)*rad,h+(phase===8?2*(1-u):height)*amount,z+cos(a)*rad,l*.24*sin(a),l,l*.24*cos(a),.025+.065*k,a)
   }
   if(phase===8)band(x,h+(1-u)*1.7,z,mix-.05,mix,rot,arc,.12)
  }
  if(hit){
   col=[1,.61,.27];alpha=.92
   for(let j=0;j<num;j++){
    const a=rot+arc*(j+.5)/num
    thorn(x+sin(a)*mix,h,z+cos(a)*mix,.26*sin(a),.32+.64*(.5+.5*sin(art+j)),.26*cos(a),.047,a)
   }
  }
 }
 function update(s,figures){
  n=0
  for(const w of s.warnings){
   const {x,y,z,inner=0,r,arc,yaw,u,hit}=w,a=yaw-arc/2,h=y+.075
   col=w.red?[1,.025,.009]:[1,.48,.12]
   alpha=hit?.62:.065+u*u*.24
   band(x,h,z,inner,r,a,arc)
   alpha=hit?.78:.38+u*.59
   band(x,h+.018,z,max(inner,r-.08),r,a,arc,hit?.41:.02)
   if(inner>.1)band(x,h+.012,z,inner,inner+.063,a,arc)
   if(arc<6.27)for(const j of [a,a+arc-.023])band(x,h+.021,z,inner,r,j,.023)
   const sweep=inner+(r-inner)*min(1,u)
   if(!hit)band(x,h+.016,z,max(inner,sweep-.045),sweep,a,arc)
   sign(w,s.t)
  }
  for(const f of figures){
   const p=f?.pose
   if(!p||!f.root.visible||p.hp<=0)continue
   const {x,y,z}=f.root.position,a=f.root.rotation.y
   const ally=p.kind==='player',r=ally?[2.3,2.8,3.1][p.weapon]:p.boss>=0?3.35:2.1
   if(['attack','spin','slam','thrust'].includes(p.action)&&p.u>.33&&p.u<.81){
    let b=(p.u-.33)/.48
    const l=p.action==='spin'?tau:2.75
    col=ally?(p.variant?[.45,.95,1]:[1,.84,.53]):[1,.15,.07]
    alpha=.57*sin(b*PI)
    let w=p.action==='thrust'?.14:l*.57,d=p.action==='thrust'?a-w/2:a+l*(b-.56)-w*.5
    band(x,y+1.04,z,.5,r,d,w,.17)
    alpha*=1.7;band(x,y+1.21,z,r-.07,r,d,w)
   }
   if(p.action==='parry'){
    col=[1,.83,.46];alpha=.74*sin(PI*p.u);band(x,y+1.05,z,.87,1.25,a-1.2+1.39*p.u,1.25,.18)
   }
   if(p.action==='backstab'&&p.u>.27&&p.u<.55){
    col=[1,.82,.45];alpha=.74*sin(PI*(p.u-.27)/.28)
    band(x,y+1.07,z,.61,1.77,a-.024,.048,.13)
   }
  }
  geo.setDrawRange(0,n)
  for(const b of Object.values(geo.attributes)){b.clearUpdateRanges();if(n)b.addUpdateRange(0,n*b.itemSize);b.needsUpdate=true}
 }
 return {update,dispose(){mat.dispose();geo.dispose()}}
}
function spray(scene){
 const items=[],tex=inkTexture(false),pool=720
 const geo=new T.BufferGeometry(),coords=new Float32Array(pool*3),cols=new Float32Array(pool*3)
 geo.setAttribute('position',new T.BufferAttribute(coords,3));geo.setAttribute('color',new T.BufferAttribute(cols,3))
 const mat=new T.PointsMaterial({map:tex,size:.115,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false})
 const points=new T.Points(geo,mat);points.frustumCulled=false;points.renderOrder=8;scene.add(points)
 const blood=new T.InstancedMesh(new T.CircleGeometry(1,10).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x530605,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),150)
 let count=0
 blood.frustumCulled=false;blood.count=0;scene.add(blood)
 function event(e){
  const {x,y,z,type}=e,red=['crit','hurt','death','hit','boss'].includes(type),heal=type==='heal'||type==='revive'||type==='mana'
  if(!red&&!heal&&!['block','parry','cast','phase','impact','break','gain','open'].includes(type))return
  const num=type==='boss'||type==='parry'||type==='crit'?80:type==='impact'?10:26
  if(red)for(let j=0;j<6;j++){
   const d=random()*1.3,b=random()*tau,r=.34/(j+1)+random()*.16
   const m=new T.Matrix4().makeScale(r,.5,r*(.36+random())).premultiply(new T.Matrix4().makeRotationY(b))
   m.setPosition(x+sin(b)*d,y+.04+random()*.01,z+cos(b)*d)
   blood.setMatrixAt(count++%150,m);blood.count=min(count,150);blood.instanceMatrix.needsUpdate=true
  }
  for(let j=0;j<num&&items.length<pool;j++){
   let a=random()*tau,d=(heal?1.2:6)*random(),k=red&&j%4
   items.push({x,y:y+(heal?.1:type==='impact'?.12:1),z,vx:d*sin(a),vy:heal?2+random()*1.4:random()*5,vz:d*cos(a),life:.15+random()*.57,fall:heal?2:15,
    c:k?[.4+random()*.6,.002,.003]:type==='mana'?[.12,.55+random()*.38,1]:heal?[.3,1,.81]:type==='parry'?[1,1,.78]:[1,.35+random()*.42,.08]})
  }
 }
 function update(dt){
  for(let j=items.length-1;j>=0;j--){
   const a=items[j];a.life-=dt
   if(a.life<0){items.splice(j,1);continue}
   a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;a.vy-=a.fall*dt
  }
  for(let j=0;j<items.length;j++){
   const a=items[j];coords.set([a.x,a.y,a.z],j*3);cols.set(a.c,j*3)
  }
  geo.setDrawRange(0,items.length);geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true
 }
 return {event,update,dispose(){geo.dispose();mat.dispose();tex.dispose();blood.geometry.dispose();blood.material.dispose();blood.dispose()}}
}
export function viewport(canvas,opts){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.type=T.PCFShadowMap
 const camera=new T.PerspectiveCamera(59,1,.08,550)
 const shadowTex=inkTexture(true),shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shadowTex})
 const quad=new T.PlaneGeometry(1,1).rotateX(-PI/2)
 let scene,M,land,objects,areas,fx,magic,figures=[],w=0,h=0,Q=-1,recoil=0,cp=null,range=5.2
 const budget=window.GGBFrameBudget()
 const body=v(),eye=v(),dst=v(),up=v(),tmp=v()
 function clear(){
  land?.dispose();objects?.dispose();areas?.dispose();fx?.dispose();magic?.dispose()
  for(const f of figures)if(f){f.dispose?.()}
  figures=[];cp=null;scene=null;land=objects=areas=fx=magic=null
 }
 function init(map,zone){
  clear();M=map;scene=new T.Scene();Q=opts.quality;renderer.shadowMap.enabled=Q>0
  land=scenery(scene,M,zone,Q);objects=relics(scene,M);areas=marks(scene);fx=spray(scene)
  magic=sigils(scene,M)
  budget.reset();w=0
 }
 function resize(){
  w=innerWidth;h=innerHeight;camera.aspect=w/h;camera.fov=w/h<.83?74:59;camera.updateProjectionMatrix()
  renderer.shadowMap.enabled=Q>0&&budget.level<3
  renderer.setPixelRatio(min(devicePixelRatio,[1,1.45,2][Q],Math.sqrt([620000,1380000,3400000][Q]/(w*h)))*budget.scale)
  renderer.setSize(w,h,false)
 }
 function project(a,offset=0){
  tmp.set(a.x,a.y+offset,a.z).project(camera)
  if(tmp.z>1||tmp.z< -1)return null
  return [(tmp.x+1)*w/2,(1-tmp.y)*h/2]
 }
 function blocked(x,y,z,s){
  if(obstructed(M,x,y,z,.35))return true
  let near=false
  for(let k=0;k<M.tiles.length;k++){
   const tile=M.tiles[k]
   if(abs(x-tile.x)>tile.w/2+.04||abs(z-tile.z)>tile.d/2+.04)continue
   const g=tile.y+(x-tile.x)*(tile.dx||0)+(z-tile.z)*(tile.dz||0)
   if(g<y+.55&&g>y-.42)return true
   if(g<=y-.42&&g>y-8)near=true
  }
  if(!near)return true
  for(let j=0;j<M.props.length;j++){
   const a=M.props[j];if(a.type!=='door'||s.props[j]||abs(y-a.y-1.9)>2.2)continue
   if(abs((x-a.x)*sin(a.yaw)+(z-a.z)*cos(a.yaw))<.65&&hypot(x-a.x,z-a.z)<a.width*.53)return true
  }
  return false
 }
 function draw(M0,s,id,aim,dt,raw){
  if(!scene||M!==M0||Q!==opts.quality)init(M0,s.zone)
  const p=s.players[id],everyone=[...s.players,...s.enemies]
  if(Q===1&&budget.sample(raw))w=0
  if(w!==innerWidth||h!==innerHeight)resize()
  for(let i=0;i<everyone.length;i++){
   const e=everyone[i],d=dist(p,e)
   let f=figures[i]
   if((d>39||e.hp<=0&&e.kind!=='player'&&e.u>=.99)&&e.kind!=='player'){
    if(f){f.root.visible=false;f.shadow.visible=false}
    continue
   }
   if(f&&e.kind==='player'&&f.role!==(e.role||0)){
    scene.remove(f.root,f.shadow);f.dispose();f=null
   }
   if(!f){
    f=figures[i]=actor(e.kind,e.variant,e.role)
    f.root.position.set(e.x,e.y,e.z);f.root.rotation.y=e.yaw
    f.shadow=mesh(quad,shade);const r=e.boss>=0?3.6:1.72;f.shadow.scale.setScalar(r)
    scene.add(f.root,f.shadow)
   }
   const pos=f.root.position
   const q=dist(pos,e)>3.3||!f.root.visible?1:ease(dt,id===1?14:id===i?42:23)
   pos.lerp(dst.set(e.x,e.y+(e.lift||0),e.z),q);f.root.rotation.y=stepAngle(f.root.rotation.y,e.yaw,q)
   f.root.visible=true;f.pose=e
   f.shadow.position.set(pos.x,e.y+.055,pos.z);f.shadow.visible=true
   f.update({...e,t:s.t})
  }
  const local=figures[id].root.position
  const {yaw,pitch}=aim
  if(!cp||cp.distanceTo(local)>5)cp=local.clone()
  cp.x=local.x;cp.z=local.z;cp.y+=(local.y-cp.y)*ease(dt,22)
  body.copy(cp);body.y+=1.25
  const stab=p.action==='backstab'?sin(PI*p.u)**2:0
  const back=(aim.lock>=0?6.05:5.3)*(w/h<.84?1.15:1)-.85*stab
  // Show the blade at contact without changing the player's aim or movement.
  const turn=atan2(sin(yaw-p.yaw),cos(yaw-p.yaw))
  const angle=yaw+stab*(turn<-.12?-1:1)*max(0,.82-abs(turn))
  const sx=sin(angle),sz=cos(angle)
  up.set(-sx*cos(pitch),sin(pitch),-sz*cos(pitch))
  let desired=back
  for(let r=.7;r<back+.1;r+=.32){
   dst.copy(body).addScaledVector(up,r)
   if(blocked(dst.x,dst.y,dst.z,s)){desired=max(.88,r-.52);break}
  }
  range=desired<range?desired:range+(desired-range)*ease(dt,7)
  eye.copy(body).addScaledVector(up,range)
  eye.y+=.43+max(0,3.2-range)*.24
  if(recoil>0){eye.x+=recoil*opts.shake*(random()-.5);eye.y+=recoil*opts.shake*(random()-.5);recoil=max(0,recoil-dt*.95)}
  camera.position.copy(eye)
  dst.copy(body).addScaledVector(up,-1.7)
  if(stab)dst.lerp(tmp.copy(body).addScaledVector(v(sin(p.yaw),-.24,cos(p.yaw)),.6),stab)
  camera.lookAt(dst);camera.updateMatrixWorld()
  land.update(s.t,p,camera);objects.update(s.t,s,p,camera);areas.update(s,figures);fx.update(dt)
  magic.update(s,figures,camera,dt)
  renderer.render(scene,camera)
 }
 return {draw,clear,project,get hudScale(){return Math.max(.72,budget.scale)},event(e){fx?.event(e);magic?.event(e);if(e.type==='hurt'||e.type==='crit'||e.type==='parry')recoil=.13},camera}
}
