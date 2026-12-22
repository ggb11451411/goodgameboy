import {V,PerspectiveCamera,createEngine,TAU} from './forge.js'
import {model} from './armor.js'
import {animate} from './motion.js'
const {min,max,cos,sin,abs,PI,atan2,hypot,random}=Math
const world=document.getElementById('world'),c=world.getContext('2d',{alpha:false})
const cam=new PerspectiveCamera(42,1,.03,60)
let width,height,aspect,engine,prev=null,angle=0,fx=[],arcs=[],quality=1,autoHeight=840
const budget=window.GGBFrameBudget()
const mapCanvas=document.createElement('canvas'),pano=new Image()
pano.onload=()=>{
 let {width:w,height:h}=pano
 mapCanvas.width=w*2;mapCanvas.height=h
 const p=mapCanvas.getContext('2d')
 p.drawImage(pano,0,0);p.translate(w*2,0);p.scale(-1,1);p.drawImage(pano,0,0)
}
pano.src='yard.webp'
export function build(){
 if(engine)return
 engine=createEngine()

 autoHeight=engine.accelerated?1080:900
}
export function resolution(q){quality=q;budget.reset();prev=null}
export function adjust(dt){
 if(quality===1)budget.sample(dt)
}
function size(){
 aspect=innerWidth/innerHeight
 const target=quality===0?570:quality===1?autoHeight:1280
 // Scale the actual viewport, not just a cap that small screens never reach.
 const full=min(innerHeight*min(devicePixelRatio,2),target,target*1.98/aspect)
 height=Math.round(full*budget.scale);width=Math.round(height*aspect)
 if(world.width!==width||world.height!==height){
   world.width=engine.canvas.width=width;world.height=engine.canvas.height=height
 }
 cam.aspect=aspect
}
function shoot(x,y,z){
 const p=V(x,y,z).project(cam)
 return [(p.x+1)*.5*width,(1-p.y)*.5*height]
}
function ellipse(x,y,w,h,tone){
 if(w<1||h<1)return
 c.save();c.translate(x,y);c.scale(w,h)
 let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,tone);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
const soil=new Image(),plane=document.createElement('canvas'),dirt=plane.getContext('2d')
let earth,patch,groundPixels
soil.onload=()=>{
 const tmp=document.createElement('canvas');tmp.width=tmp.height=1024
 const tx=tmp.getContext('2d');tx.drawImage(soil,0,0,1024,1024)
 earth=new Uint32Array(tx.getImageData(0,0,1024,1024).data.buffer)
}
soil.src='soil.webp'
function ground(anchor,F){
 if(!earth)return
 const M=cam.matrixWorld.elements,e=cam.projectionMatrix.elements
 let W=Math.min(width,Math.round(1024*budget.scale)),scale=W/width,top=Math.floor(anchor*scale),H=Math.floor(height*scale)-top
 if(H<1)return
 if(plane.width!==W||plane.height!==H||!patch){plane.width=W;plane.height=H;patch=dirt.createImageData(W,H);groundPixels=new Uint32Array(patch.data.buffer)}
 const out=groundPixels
 const ox=(1-e[8])*width*.5/F
 for(let y=0;y<H;y++){
   let v=(height*(1+e[9])*.5-(y+top)/scale)/F
   let z=cam.position.y/(M[9]-M[5]*v),s=z*176
   let X=cam.position.x*176+(v*M[4]-M[8]-ox*M[0])*s,Z=cam.position.z*176+(v*M[6]-M[10]-ox*M[2])*s
   let dx=M[0]*s/(F*scale),dz=M[2]*s/(F*scale)
   for(let i=y*W,end=i+W;i<end;i++,X+=dx,Z+=dz){
     let ix=(X+10240)&2047,iz=(Z+10240)&2047
     out[i]=earth[(iz>1023?2047-iz:iz)*1024+(ix>1023?2047-ix:ix)]
   }
 }
 dirt.putImageData(patch,0,0)
 dirt.globalCompositeOperation='destination-in'
 const g=dirt.createLinearGradient(0,0,0,H)
 g.addColorStop(0,'transparent');g.addColorStop(.26,'#000c');g.addColorStop(.89,'#000')
 dirt.fillStyle=g;dirt.fillRect(0,0,W,H);dirt.globalCompositeOperation='source-over'
 c.drawImage(plane,0,top/scale,width,height-top/scale)
}
function scene(yaw,menu){
 const w=width,h=height,F=cam.projectionMatrix.elements[5]*h*.5
 const e=cam.projectionMatrix.elements,m=cam.matrixWorld.elements
 const horizon=h*(1+e[9])*.5-F*m[9]/m[5]
 let anchor=horizon+F*cam.position.y/13
 const skyH=Math.max(h*1.1,(anchor+2)/.671),skyW=skyH*3
 let top=anchor-skyH*.671,left=(.5-.5*e[8])*w-skyW*(.5-(yaw-.72)/PI)
 left=((left%(2*skyW))+2*skyW)%(2*skyW)-2*skyW
 c.fillStyle='#373739';c.fillRect(0,0,w,h)
 if(mapCanvas.width>350)for(let x=left;x<w;x+=skyW*2){
   c.drawImage(mapCanvas,x,top,skyW*2,skyH)
   let end=top+skyH
   if(end<h)c.drawImage(mapCanvas,0,mapCanvas.height*.837,mapCanvas.width,mapCanvas.height*.163,x,end-1,skyW*2,h-end+2)
 }
 ground(anchor,F)
 let haze=c.createLinearGradient(0,0,0,h)
 haze.addColorStop(0,'#2424254a');haze.addColorStop(.31,'#d8d8cb43');haze.addColorStop(.55,'#38363024');haze.addColorStop(1,'#18181884')
 c.fillStyle=haze;c.fillRect(0,0,w,h)
 if(menu){c.fillStyle='#181d22a4';c.fillRect(0,0,w,h)}
 let opacity=menu?0:Math.min(1,Math.max(0,(hypot(cam.position.x,cam.position.z)-3)*.24))
 if(opacity>0){
   c.globalAlpha=opacity;c.beginPath()
   for(let i=0;i<144;i++){
     let a=i*PI/72,b=a+.037
     let p=shoot(4.48*sin(a),0,4.48*cos(a)),q=shoot(4.48*sin(b),0,4.48*cos(b))
     if(p[1]<horizon||q[1]<horizon)continue
     c.moveTo(...p);c.lineTo(...q)
   }
   c.lineWidth=h*.006;c.strokeStyle='#d3c9a973';c.stroke();c.globalAlpha=1
 }
}
export function clang(point,type){
 const block=type==='block'||type==='parry',n=block?46:21
 for(let i=0;i<n;i++){
   const a=random()*TAU,v=random()*(block?6:3)
   fx.push({...point,dx:cos(a)*v,dy:sin(a)*v+1,dz:random()*3-1.5,t:0,life:.13+random()*.38,block})
 }
}
function particles(dt){
 c.save();c.globalCompositeOperation='lighter'
 fx=fx.filter(p=>{
   const {x,y,z,dx,dy,dz,t,life,block}=p
   let a=shoot(x,y,z)
   p.x+=dx*dt;p.y+=dy*dt;p.z+=dz*dt;p.dy-=11*dt;p.t+=dt
   let b=shoot(x+dx*.025,y+dy*.025,z+dz*.025)
   c.globalAlpha=(1-t/life)
   if(t<.08)ellipse(...a,height*.055,height*.053,block?'#ffd57330':'#f444181f')
   c.lineWidth=max(1,height*.0027);c.beginPath();c.moveTo(...a);c.lineTo(...b)
   c.strokeStyle=block?t<.16?'#fff9aa':'#ff9533':'#e35724';c.stroke()
   return p.t<life&&p.y>0
 })
 c.restore()
}
function trail(r,f){
 let a=f.action
 if(a&&['attack','execute'].includes(a.kind)&&a.t>a.wind*.74&&a.t<a.wind+.165){
   const tip=r.blade.tip.clone().applyMatrix4(r.blade.matrixWorld),base=V(0,.27,0).applyMatrix4(r.blade.matrixWorld)
   if(r.old)arcs.push({tip,base,old:r.old,t:0})
   r.old={tip,base}
 }else r.old=null
}
function ribbons(dt){
 c.save();c.globalCompositeOperation='lighter'
 arcs=arcs.filter(({tip,base,old,t},i)=>{
   let a=shoot(tip.x,tip.y,tip.z),b=shoot(base.x,base.y,base.z),d=shoot(old.tip.x,old.tip.y,old.tip.z)
   let g=c.createLinearGradient(...a,...b);g.addColorStop(0,'#c1e9ffa8');g.addColorStop(.08,'#99cfff45');g.addColorStop(1,'transparent')
   c.globalAlpha=(1-t/.128)**2;c.fillStyle=g;c.beginPath();c.moveTo(...a);c.lineTo(...d);c.lineTo(...shoot(old.base.x,old.base.y,old.base.z));c.lineTo(...b);c.fill()
   arcs[i].t+=dt
   return arcs[i].t<.128
 })
 c.restore()
}
const cast=[new Map(),new Map()]
export function render(list,time,dt,menu,shake=0,cinema=0){
 size()
 let narrow=aspect<=1,w=width,h=height
 const rigs=list.map((f,i)=>{
   const id=f.hero??+!f.k
   if(!cast[i].has(id))cast[i].set(id,model(id))
   return cast[i].get(id)
 })
 for(let i=0;i<rigs.length;i++)animate(rigs[i],list[i],time,dt,menu)
 let yaw=0
 cam.clearViewOffset()
 if(menu){
   cam.fov=41;cam.position.set(0,1.226,narrow?max(6.56,3.26/aspect):3.68)
   cam.lookAt(0,.97,0)
   cam.setViewOffset(w,h,narrow?0:w*.2,narrow?h*.226:0,w,h)
   yaw=.48
 }else{
   let [p,e]=list,dx=e.x-p.x,dz=e.z-p.z,dist=hypot(dx,dz)
   // During the salute, orbit toward the victor's front, preserving screen sides.
   const bow=list.findIndex(f=>f.action?.kind==='bow')
   const close=bow===-1?0:min(1,list[bow].action.t/.92)
   const sideAngle=(narrow?.64:.685)+cinema*.791-min(.26,max(0,dist-3)*.061)+close*(bow===0?.601:-.497)
   let desired=atan2(-dx,-dz)+sideAngle
   if(prev!==p)angle=desired
   else angle+=atan2(sin(desired-angle),cos(desired-angle))*(1-Math.exp(-dt*(cinema?5:14)))
   prev=p;yaw=angle
   const focus=(bow===0?-.382:.382)*close
   const x=(p.x+e.x)*.5+dx*focus,z=(p.z+e.z)*.5+dz*focus
   const wide=max((narrow?max(4.85,2.31/aspect):3.16)+dist*(narrow?.52:.39)-cinema*.381,dist*.5*cos(sideAngle)+(dist*.5*sin(sideAngle)+.41)*(narrow?2.25:2.93)/aspect)
   const radius=wide*(1-close)+close*(narrow?3.16:3.201)
   cam.fov=narrow?49:42
   cam.position.set(x+sin(angle)*radius,(narrow?2.13:1.747)-cinema*(narrow?.9:.554)+close*.158,z+cos(angle)*radius)
   cam.lookAt(x+shake*(random()-.5),(narrow?.687:.96)+cinema*(narrow?.218:.035)+shake*(random()-.5),z)
   cam.setViewOffset(w,h,-.037*w*(1-cinema),narrow?.065*h*(1-cinema):-.013*h,w,h)
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 scene(yaw,menu)
 engine.draw(rigs.map(r=>r.root),cam)
 for(let [i,f] of list.entries()){
   const [x,y]=shoot(f.x,0,f.z),s=y-shoot(f.x,1,f.z)[1]
   ellipse(x,y,s*1.02,s*.25,'#000107f8')
   for(let limb of rigs[i].legs){
     let p=limb[2].getWorldPosition(V())
     ellipse(...shoot(p.x,0,p.z),s*.35,s*.087,'#000000f7')
   }
   if(!menu)trail(rigs[i],f)
 }
 c.drawImage(engine.canvas,0,0)
 if(!menu){ribbons(dt);particles(dt)}
 else {fx.length=0;arcs.length=0;prev=null}
 return list.map(f=>{let [x,y]=shoot(f.x,1.18,f.z);return [100*x/w,100*y/h]})
}
