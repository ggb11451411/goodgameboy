// One transparent pass for the whole party. All paths come from the simulated
// projectile positions, and the ground seals draw underneath enemy telegraphs.
import * as T from '/eclipsefall/three.js'
import {gear} from './harness.js?v=temple4'
import {spells,relics,finds} from './grimoire.js?v=temple4'
const {sin,cos,hypot,max,min,PI}=Math,tau=2*PI
const pigment=({color})=>new T.Color(color).toArray()
const inks=spells.map(pigment),gems=relics.map(pigment)
const white=[1,.98,.9],gold=[1,.68,.27],ink=[.009,.014,.027],blue=[.28,.81,1]
const aid=new Set(['mend','ward','mirror','ferry'])
export function sigils(scene,M){
 const pickups=finds(M),flashes=[],paths=new Map(),tip=new T.Vector3()
 const N=24000,pos=new Float32Array(N*3),rgba=new Float32Array(N*4)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage))
 geo.setAttribute('color',new T.BufferAttribute(rgba,4).setUsage(T.DynamicDrawUsage))
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false})
 mat.forceSinglePass=true
 const glyphs=new T.Mesh(geo,mat)
 glyphs.frustumCulled=false;glyphs.renderOrder=3;scene.add(glyphs)
 let n=0,t=0,sx=1,sz=0,step=0
 function pt(x,y,z,c,a){
  pos[3*n]=x;pos[3*n+1]=y;pos[3*n+2]=z
  rgba[4*n]=c[0];rgba[4*n+1]=c[1];rgba[4*n+2]=c[2];rgba[4*n+3]=a
  n++
 }
 function stroke(x,y,z,X,Y,Z,c,a,w,taper=w){
  if(n+6>N)return
  // Cross the segment with the view axis to keep slivers readable edge-on.
  const dx=X-x,dy=Y-y,dz=Z-z
  let ax=sx*dy,ay=-sx*dx-sz*dz,az=sz*dy
  const len=hypot(ax,ay,az)
  if(len<.0001){ax=sx;ay=0;az=sz}
  else {ax/=len;ay/=len;az/=len}
  pt(x-ax*w,y-ay*w,z-az*w,c,a);pt(x+ax*w,y+ay*w,z+az*w,c,a)
  pt(X+ax*taper,Y+ay*taper,Z+az*taper,c,a)
  pt(X+ax*taper,Y+ay*taper,Z+az*taper,c,a);pt(X-ax*taper,Y-ay*taper,Z-az*taper,c,a)
  pt(x-ax*w,y-ay*w,z-az*w,c,a)
 }
 function halo(x,y,z,r,c,a,core=.0){
  if(n+48>N)return
  for(let i=0;i<16;i++){
   const b=i*tau/16,u=cos(b)*r,v=cos(b+tau/16)*r
   pt(x,y,z,c,a)
   pt(x+sx*u,y+sin(b)*r,z+sz*u,c,core)
   pt(x+sx*v,y+sin(b+tau/16)*r,z+sz*v,c,core)
  }
 }
 function ring(x,y,z,r,c,a,w,start=0,length=tau,tilt=0,segments=32){
  if(n+segments*6>N)return
  const h=sin(tilt),d=cos(tilt)
  function node(b,rad){
   const u=cos(b)*rad,v=sin(b)*rad
   pt(x+sx*u-sz*v*d,y+v*h,z+sz*u+sx*v*d,c,a)
  }
  for(let j=0;j<segments;j++){
   const b=start+length*j/segments,end=b+length/segments
   node(b,r);node(end,r);node(end,r+w)
   node(end,r+w);node(b,r+w);node(b,r)
  }
 }
 function sparks(x,y,z,r,h,c,a,count=9){
  for(let j=0;j<count;j++){
   let b=t*.82+j*2.4,u=(j*.381+t*.58)%1,d=r*(.45+u*.62)
   const X=x+d*sin(b),Z=z+d*cos(b)
   stroke(X,y+h*u,Z,X+.044*cos(b),y+h*u+.04+.12*u,Z-.044*sin(b),c,a*sin(PI*u),.019,0)
  }
 }
 function offering(o){
  const {x,y,z,id}=o,relic=o.kind==='relic',c=relic?gems[id]:inks[id]
  const h=y+.94+.081*sin(t*2+id)
  halo(x,h,z,.77,c,.23)
  ring(x,y+.061,z,.48,c,.56,.018)
  for(let j=0;j<4;j++)ring(x,y+.064,z,.57,c,.68,.029,t*.47+j*PI/2,.85,0,8)
  stroke(x,y+.071,z,x,h,z,c,.41,.14,.009)
  stroke(x,h,z,x,h+.88,z,c,.32,.03,0)
  sparks(x,y+.08,z,.48,1.65,c,.92,14)
  if(relic){
   // A gemstone suspended inside a pair of counter-rotating golden cages.
   ring(x,h,z,.234,gold,.97,.026,t,tau,PI/2,4)
   ring(x,h,z,.316,c,.98,.015,-t,tau,PI/2,4)
   for(const d of [-1,1])stroke(x,h,z,x,h+.208*d,z,c,.97,.113,0)
   halo(x,h,z,.128,white,.94)
  }else{
   // The silk scroll turns slowly but never turns its thin edge to the player.
   const a=.76*sin(t*.95+id),dx=sx*cos(a)-sz*sin(a),dz=sz*cos(a)+sx*sin(a)
   function line(j,k,l,m,w,c0){
    const b=dx*j,g=dz*j,B=dx*l,G=dz*l
    stroke(x+b,h+k,z+g,x+B,h+m,z+G,c0,.99,w)
   }
   line(-.131,0,.131,0,.237,gold)
   line(-.118,0,.118,0,.222,ink)
   for(const k of [-1,1]){
    line(-.174,.239*k,.174,.239*k,.025,gold)
    line(-.145,.246*k,.145,.246*k,.012,white)
    line(-.076,.11*k,0,.162*k,.012,c)
    line(.076,.11*k,0,.162*k,.012,c)
    line(-.069,0,0,.081*k,.012,white)
    line(.069,0,0,.081*k,.012,white)
   }
   line(0,-.196,0,.196,.011,c)
   halo(x,h,z,.146,c,.63)
  }
 }
 function caster(f){
  const p=f.pose,{x,y,z}=f.root.position
  if(p.ward>0){
   let u=min(1,p.ward*3)
   for(let j=0;j<5;j++){
    const a=t*1.75+tau*j/5,d=.85
    ring(x,y+.8+.127*sin(a*2),z,d,blue,.72*u,.027,a,.72,0,7)
    const X=x+sin(a)*d,Z=z+cos(a)*d
    stroke(X,y+.4,Z,X,y+1.56,Z,blue,.34*u,.058,.001)
   }
  }
  if(!f.focus)return
  f.focus(tip)
  const cast=p.action==='cast'&&!p.rescue?sin(PI*min(1,p.u)):0
  const a=p.casting>=0?p.casting:p.slots?.[p.slot],c=inks[a]||blue
  halo(tip.x,tip.y,tip.z,.33+.53*cast,c,.38+.39*cast)
  halo(tip.x,tip.y,tip.z,.095+.055*cast,white,.95)
  if(cast>.04){
   const r=.48*cast
   ring(tip.x,tip.y,tip.z,r,c,.91,.014,t,tau,PI/2,6)
   ring(tip.x,tip.y,tip.z,r*.86,white,.71,.012,-t*2,tau,PI/2,4)
   sparks(tip.x,tip.y-r,tip.z,r,.95*cast,c,.87)
  }
 }
 function flight(b){
  const {x,y,z,spell:id}=b,c=inks[id]||blue,heavy=id===18
  let path=paths.get(b.id)
  if(!path){path=[];paths.set(b.id,path)}
  path.step=step
  if(!path.length||path[0].x!==x||path[0].z!==z||path[0].y!==y)path.unshift({x,y,z,t})
  while(path.length>1&&(path.length>15||t-path[path.length-2].t>.14))path.pop()
  const r=heavy?.33:id===13?.063:id===0?.09:.155
  for(let k=1;k<path.length;k++){
   const u=path[k-1],v=path[k],a=1-(k-1)/path.length
   stroke(u.x,u.y,u.z,v.x,v.y,v.z,c,.69*a,r*.69*a,r*.69*(a-1/path.length))
   stroke(u.x,u.y,u.z,v.x,v.y,v.z,white,.92*a,r*.19*a,r*.19*(a-1/path.length))
  }
  halo(x,y,z,r*4,c,.58)
  halo(x,y,z,r*1.41,c,1,.26)
  halo(x,y,z,r,heavy?ink:white,1,.92)
  if(heavy||id===3||id===7)ring(x,y,z,r*1.26,c,.95,.021,t*3,tau,PI/2,id===7?6:18)
 }
 function event(e){
  if(e.type!=='magic'&&e.type!=='burst'&&e.type!=='learn')return
  const learn=e.type==='learn',m=spells[e.value]||spells[0]
  flashes.push({...e,m,age:0,life:learn?.97:e.type==='magic'?.23:m.radius?.54:.29})
  if(flashes.length>18)flashes.shift()
 }
 function impact(e,figures){
  const {x,y,z,m}=e,k=m.type,u=e.age/e.life,a=1-u,b=Math.sqrt(u),learn=e.type==='learn'
  const c=learn?gold:inks[e.value]||blue
  if(learn){
   ring(x,y+.11+b,z,.77*b,c,a,.038,0,tau)
   sparks(x,y+.23+b,z,.78,1.58,c,a,24)
   halo(x,y+1+b,z,1.07*a,white,a*.74);return
  }
  if(e.type==='magic'){
   if(k==='gust'||k==='needle'){
    const yaw=e.yaw??=figures[e.who]?.pose.yaw||0
    if(k==='gust'){
     const start=Math.atan2(sx,sz)-yaw
     for(let i=0;i<3;i++)ring(x,y+.45+i*.33,z,max(0,m.range*b-.21*i),c,a,.12,start-1.25,2.5,0,26)
    }else{
     const X=x+m.range*sin(yaw),Z=z+m.range*cos(yaw)
     stroke(x,y+1.15,z,X,y+1.15,Z,c,.38*a,.16,0)
     stroke(x,y+1.15,z,X,y+1.15,Z,white,.94*a,.039,.009)
    }
   }
   return
  }
  if(e.seed){
   halo(x,y+1.11,z,a*.64,c,.79*a)
   for(let j=0;j<5;j++)ring(x,y+1.11,z,a*.59,c,.84,.042,t+j*tau/5,.62,PI/2,7)
   return
  }
  const support=aid.has(k),area=m.radius&&!support,r=area?m.radius:1.14
  const h=y+.11
  halo(x,y+1,z,(area?1.58:.88)*a,c,.77*a)
  if(k==='spine')stroke(x,h,z,x,y+5,z,c,a,.016,.37*a)
  if(area||support){
   ring(x,h,z,r*b,c,a*.94,.098*a)
   ring(x,h+.24*a,z,r*b*.91,white,.58*a,.035)
   if(k==='chord')ring(x,h+.67*a,z,r*u,c,.91*a,.061)
   if(k==='slow')ring(x,h+.1,z,r*b*.69,c,.74*a,.035,t,tau,0,6)
  }
  const count=area?18:8
  for(let j=0;j<count;j++){
   const v=j*tau/count+.2*sin(j+.5),X=x+sin(v)*b*r*.81,Z=z+cos(v)*b*r*.81
   const l=(.81+.36*sin(77*j))*(k==='eclipse'?3.87:k==='fire'||support?2.03:1.07)
   if(k==='maw'||k==='lotus'){
    stroke(X,h,Z,x+sin(v)*r*.13,h+l*1.44*b,z+cos(v)*r*.13,c,.83*a,.115*a,0)
   }else if(area||support){
    const y0=k==='venom'?h+3*a:h
    stroke(X,y0,Z,X+.29*sin(v),y0+l*sin(PI*b),Z+.29*cos(v),c,.79*a,.077,0)
   }else stroke(X,y+.98,Z,X+.45*sin(v),y+1.08+l*b,Z+.45*cos(v),c,.93*a,.058*a,0)
  }
 }
 function update(s,figures,camera,dt){
  n=0;t=s.t;step++
  const rot=camera.matrixWorld.elements
  sx=rot[0];sz=rot[2]
  for(const o of s.loot){
   const {x,y,z,id}=o
   if(Math.hypot(camera.position.x-x,camera.position.z-z)>34)continue
   const rare=gear[id].rare,c=rare?gold:white,h=y+.77+.08*sin(t*2.6+id)
   ring(x,y+.08,z,.42,c,.85,.033,t,6.28,0,8)
   stroke(x,y+.1,z,x,y+(rare?3.6:2.4),z,c,.45,.123,0)
   sparks(x,y+.13,z,.44,1.56,c,.85)
   for(const side of [-1,1]){
    const X=x+side*.21*sx,Z=z+side*.21*sz
    stroke(x,h+.29,z,X,h+.1,Z,gold,.92,.034)
    stroke(X,h+.1,Z,x,h-.25,z,gold,.92,.034)
   }
   halo(x,h,z,.47,c,.6)
   if(rare)ring(x,h,z,.33,c,.85,.023,-t,tau,PI/2,12)
  }
  for(const o of pickups)if(!(o.kind==='spell'?s.spells:s.relics)?.includes(o.id))offering(o)
  for(let j=0;j<s.players.length;j++)if(figures[j]?.pose?.hp>0)caster(figures[j])
  for(const b of s.bolts||[])flight(b)
  for(const [id,p] of paths)if(p.step!==step)paths.delete(id)
  for(let j=flashes.length-1;j>=0;j--){
   const e=flashes[j]
   if(e.age>=e.life)flashes.splice(j,1)
   else {impact(e,figures);e.age+=dt}
  }
  for(const e of s.enemies){
   if(!e.lotus&&(!(e.hp>0)||!e.curse&&!e.slow&&!e.venom))continue
   const c=inks[e.lotus?7:e.slow?16:e.venom?11:8]
   const r=e.boss>=0?1.03:.61
   sparks(e.x,e.y+.14,e.z,r,1.4,c,.78,6)
   if(e.lotus>0){
    const h=e.y+(e.hp<=0?.44:e.boss>=0?1.87:1.12)
    for(let j=0;j<6;j++){
     let v=t*1.5+j*tau/6
     const X=e.x+r*sin(v),Z=e.z+r*cos(v)
     stroke(X,h-.34,Z,X+sin(v)*.16,h+.16+.21*sin(3*t)*e.lotus,Z+cos(v)*.16,c,.85,.078,.0)
    }
   }
  }
  glyphs.visible=n>0
  geo.setDrawRange(0,n)
  if(n)for(const attr of Object.values(geo.attributes)){
   attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true
  }
 }
 return {update,event,dispose(){mat.dispose();geo.dispose()}}
}
