import {Scene as Bridge,load,sprite,shadow,rectR,grad,line,path,flare,frost,effect,label,disk} from '../rush-core/paint.js?v=glide5'
import {clamp} from '../rush-core/mission.js'
import {guns,columns,spacing,span,touchingGate} from './squad.js?v=glide5'
export {load}
const {min,max,abs,ceil,floor,sin,PI}=Math
const colors=['#ffd87e','#ffe18a','#ff9960','#7bffff','#ff6742']
// Silhouettes are drawn in the crate's local space, so changing weapon is visible at a glance.
function weapon(c,id){
 const bar=(x,y,w,h,col='#253440')=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const silver='#cbdde3',black='#101a23',gray='#607384'
 c.save();c.rotate(-.15)
 bar(-35,-6,32,13,black);bar(-34,-5,31,4,gray)
 bar(-32,-5,29,1.6,silver)
 path(c,black,-31,6,-22,6,-25,17,-33,16)
 if(id===1){
  for(let j=0;j<3;j++){
   bar(-3,-6+4*j,40,4,black);bar(-3,-6+4*j,40,1.6,silver)
  }
  for(let i of [-5,12,32]){
   bar(i,-8,5,16,black);bar(i,-7,4,5,gray);bar(i,-7,4,2,silver)
  }
  disk(c,-13,6,10,black);disk(c,-13,6,7,gray);disk(c,-13,6,4,black)
  bar(-33,-12,19,3,black);bar(-32,-10,3,5,black);bar(-18,-10,3,5,black)
 }else if(id===2){
  path(c,'#67351d',-30,-6,-14,-5,-14,4,-40,11,-41,1)
  bar(-5,-6,45,5,black);bar(-4,-6,43,1.7,silver)
  bar(-5,0,41,4,black);bar(3,-1,17,8,'#6e3c20');bar(4,0,16,2,'#ff9960')
  for(let x=4;x<20;x+=3)bar(x,2,1,5,black)
  for(let x=-15;x<-3;x+=4)bar(x,-3,2.5,7,'#da5332')
 }else if(id===3){
  bar(-10,-7,49,13,black);bar(-6,-6,40,3,silver);bar(-6,3,40,2,gray)
  bar(-8,-2,46,3,'#49edf7');bar(-23,-14,17,5,black);bar(-21,-10,6,5,gray)
  bar(-10,6,7,10,black);bar(-9,7,4,7,'#45bce2')
  for(let x of [2,9,16,33]){bar(x,-9,3,17,black);bar(x,-8,2,6,gray)}
 }else{
  bar(-39,-7,65,14,'#243025');bar(-39,-6,65,4,'#92a771')
  bar(-37,-6,60,1,silver);bar(-43,-10,8,20,black)
  bar(-7,-15,15,5,black);bar(-6,-11,4,6,gray);bar(5,6,6,11,black)
  for(const x of [-32,-14,15])bar(x,-8,4,16,black)
  path(c,'#48442b',18,-6,33,-8,45,0,33,8,18,6)
  path(c,'#e75e27',33,-8,45,0,33,8)
  bar(30,-8,3,16,'#ffdb6d')
 }
 c.restore()
}
export class Scene extends Bridge{
 resize(){
  super.resize()
  // The same scale is used for fingers, soldiers and every shot.
  this.k=0;this.rw=min(this.w*.91,this.h*.89)
  this.floor=this.h*(this.wide?.727:.713);this.sy=this.h*.00397
 }
 reset(){
  super.reset()
  this.sway=0
 }
 advance(dt,g){
  super.advance(dt,g)
  const speed=clamp((g.vx||0)/135,-1,1)
  this.sway+=(speed-this.sway)*(1-Math.exp(-dt*15))
 }
 laneGuide(g){
  // A narrow, moving pool of light follows the formation, with no fixed rails.
  const c=this.c,u=this.rw*.01,x=this.w/2+g.x*u,b=this.floor+this.h*.085
  const w=(span(g.hp)+1)*u
  c.fillStyle=grad(c,this.floor*.42,b-this.floor*.42,'#70dcff00','#76dfff0d','#5acaff2b')
  c.fillRect(x-w,this.floor*.42,2*w,b-this.floor*.42)
  const y=this.floor-this.h*.105,z=max(3,min(u*1.1,this.h*.009))
  path(c,'#124254a0',x-z*1.7,y+z,x,y-z*1.65,x+z*1.7,y+z,x,y+z*.6)
  path(c,'#a6f6ff',x-z*1.25,y+z*.5,x,y-z,x+z*1.25,y+z*.5,x,y)
 }
 gate(a,g){
  const c=this.c,[x,y]=this.project(a.x,a.z),w=this.rw*a.w*.01,h=min(w*.48,this.h*.057)
  const hot=touchingGate(g,a)&&a.z<54
  c.save();c.translate(x,y)
  shadow(c,0,0,w*1.4,h*.33)
  rectR(c,-w/2,-h,w,h,grad(c,-h,h,'#82faff','#009ae8ea','#005ed7b0','#16c9ff'),h*.07)
  path(c,'#ffffff25',-w*.36,-h,-w*.12,-h,-w*.29,0,-w*.49,0)
  for(const side of [-1,1]){
   const sx=side*w*.48
   rectR(c,sx-w*.04,-h*1.08,w*.08,h*1.13,'#0b283a',1)
   rectR(c,sx-w*.022,-h,w*.044,h,'#538397',1)
   for(const dy of [-.99,-.2])rectR(c,sx-w*.025,h*dy,w*.05,h*.18,'#aafcff',1)
  }
  for(const yy of [-h,0])line(c,-w*.46,yy,w*.46,yy,hot?'#fff':'#8bffff',h*.065)
  // A two-person mark distinguishes recruitment from a damage multiplier.
  for(const i of [-1,1]){
   const X=-.266*w+i*h*.105,Y=-h*(i===1?.55:.6)
   disk(c,X,Y,h*.105,'#defeff')
   rectR(c,X-h*.126,Y+h*.117,h*.252,h*.155,'#defeff',h*.055)
  }
  label(c,'+'+a.n,w*.105,-h*.48,h*.7,'#fff',h*.09,'#07426a',w*.57)
  c.restore()
 }
 box(a,g,x,y,u){
  const c=this.c,w=min(26*u,this.h*.198),h=w*.72,ink='#111e2a',glow=colors[a.gun]
  const title=guns[a.gun][g.en]
  shadow(c,x,y,w*1.34,h*.4)
  c.save();c.translate(x,y)
  path(c,'#374351',-w*.5,-h,w*.5,-h,w*.43,-h*1.1,-w*.43,-h*1.1)
  rectR(c,-w*.5,-h,w,h,ink,w*.04)
  rectR(c,-w*.46,-h*.94,w*.92,h*.89,grad(c,-h,h,'#fff3c2',glow,'#ef8525'),w*.02)
  for(const s of [-1,1]){
   rectR(c,s*w*.42-w*.022,-h*.93,w*.044,h*.87,'#1e2938ac',.5)
   for(const z of [-.93,-.22]){
    rectR(c,s*w*.44-w*.055,z*h,w*.11,h*.16,'#344453',1)
    disk(c,s*w*.44,(z+.08)*h,w*.018,'#bdced1')
   }
  }
  c.save();c.translate(0,-h*.62);c.scale(w*.0095,w*.0095);weapon(c,a.gun);c.restore()
  if(a.hit>0){c.fillStyle='#fff8';c.fillRect(-w*.39,-h*.93,w*.78,h*.86)}
  const size=clamp(w*.14,10,19)
  rectR(c,-w*.52,-h-size*1.55,w*1.04,size*1.7,ink,3)
  label(c,title,0,-h-size*.69,size,'#ffe4a8',0,'',w*.92)
  label(c,Math.ceil(a.hp),0,-h*.265,min(w*.23,32),'#fff',w*.038,'#372312',w*.73)
  rectR(c,-w*.39,-h*.115,w*.78,h*.078,ink,1)
  rectR(c,-w*.39,-h*.115,w*.78*clamp(a.hp/a.max,0,1),h*.078,'#fffce4',1)
  c.restore()
 }
 shells(g){
  const c=this.c,u=this.rw*.01
  c.save();c.lineCap='round'
  for(const s of g.shells){
   const x=this.w/2+s.x*u,y=this.Y(s.z)-min(3.4*u,this.h*.025)
   const length=this.sy*[6.5,5.5,4.5,13,8][s.kind],tail=min(this.floor,y+length)
   const w=max(1.15,min(u*.76,this.h*.0044))*(s.kind===4?1.45:s.kind===2?.76:1)
   const color=s.boosted?'#ff9d33':colors[s.kind]
   line(c,x,y,x,tail,color+'59',w*2.24)
   line(c,x,y,x,tail,color,w)
   line(c,x,y,x,tail,'#fffdeb',w*.42)
   if(s.kind===4){disk(c,x,y,w*.9,'#e45223');disk(c,x,y,w*.58,'#fff3a7')}
  }
  c.restore()
 }
 player(g,waiting){
  if(!g.hp)return
  const c=this.c,u=this.rw*.01,t=this.time,px=this.w*.5+g.x*u
  const cols=columns(g.hp),rows=ceil(g.hp/cols),gap=spacing(cols)*u
  const h=min(this.h*.083,gap*2.04,16*u),dy=rows===1?0:min(h*.54,this.h*.092/(rows-1))
  const y=this.floor-(waiting?this.h*(this.wide?.073:.066):0)
  const sway=waiting?0:this.sway
  if(g.shield>0||g.ult>0||g.pick>0||g.join>0){
   c.drawImage(g.ult>0||g.pick>0?flare:frost,px-u*22,y-h*1.42,u*44,h*2+dy*rows)
  }
  // Draw every recruit. The front rank lines up with the moving projectiles.
  for(let j=0;j<g.hp;j++){
   const row=floor(j/cols),i=j%cols
   const file=i===0?0:ceil(i/2)*(i%2?-1:1)
   const lead=j===0,fresh=g.join>0&&j>=g.hp-g.added
   // The front rank stays on its firing axes. The rear ranks trail a turn slightly.
   const trail=clamp(-sway*min(row*1.14,4.1),-36.25-g.x,36.25-g.x)
   const X=px+file*gap+trail*u,Y=y+row*dy+abs(file)*h*.074+(fresh?g.join*h*.47:0)
   const height=h*(lead?1.13:1),phase=t*(waiting?4:11)+j*1.41
   const key=(lead?0:4)+floor(phase)%4
   shadow(c,X,Y,height*.66,height*.23)
   if(fresh)c.drawImage(frost,X-height*.45,Y-height,height*.9,height)
   const bounce=abs(sin(phase*PI/2))*height*.034
   if(row>0&&abs(sway)>.045){
    c.save();c.translate(X,Y-bounce);c.rotate(sway*.085)
    sprite(c,'run'+key,0,0,height);c.restore()
   }else sprite(c,'run'+key,X,Y-bounce,height)
   if(!waiting&&row===0&&g.fire>.02){
    c.save();c.globalCompositeOperation='lighter'
    effect(c,1,X,Y-height*.93,height*(g.fire*1.7+.083));c.restore()
   }
  }
 }
}
