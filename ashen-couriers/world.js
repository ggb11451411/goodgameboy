const ggbT=globalThis.GGB?.t ?? (s=>s);
import {Painter,build,PI,tau,cos,sin,mult,hex,mix} from './engine.js';
import {stages,active,clamp,on,ring,count} from './routes.js';
import {field,surface,storm} from './physics.js';
import {Air} from './atmosphere.js';
import {spark,random,distant,character,themes,terrain,circle,pad,stamp,propeller,plane,eclipse,lightning} from './models.js';
const el=k=>document.getElementById(k);
const disks=[circle(1,.016,0xffd989),circle(1,.048,0xff4b23),circle(1,.029,0xffe2ae),circle(1,.011,0xa9cbe3),circle(1,.052,0xd68a34)];
const lineMesh=[0xf1c268,0x8b694b,0x4c565f,0x938574].map(c=>build(({box})=>box(0,0,0,.019,.014,.36,c)));
const shadow=build(m=>{
 for(let i=0;i<=10;i++){
  const r=.053*i;
  for(let j=0;j<24;j++){
   const a=j*PI/12,x=r*cos(a),z=r*sin(a)*.692;
   let k=m.put(x,.004,z,mix(0x0e0c10,0x3c3837,.52*Math.pow(i/10,2)));
   if(i&&j===0)m.strip(k-24,k,24)
  }
 }
});
function setLabel(k,value){
 const a=el(k);if(a.textContent!==value)a.textContent=value;
}
function pin(R,k,x,y,z,visible=true){
 const o=el(k),[sx,sy,depth]=R.point(x,y,z);
 const show=visible&&sx>4&&sx<R.W-4&&sy>0&&sy<R.H&&depth>.4;
 o.hidden=!show;
 if(show)o.style.transform='translate3d('+sx.toFixed(1)+'px,'+sy.toFixed(1)+'px,0) translate(-50%,-100%)';
}
export class World{
 constructor(){
  this.R=new Painter(el('play'));this.air=new Air(this.R);this.level=-1;this.cam=null;this.particles=[];this.ages=[0,0];
  this.frame=0;this.lastF=0;this.star=random(55);this.fps=[];
 }
 init(level){
  this.level=level;this.cam=null;this.particles=[];this.lastF=0;this.ages=[0,0];this.bolt=null;
  const s=stages[level],th=s.theme,c=themes[th];
  el('field').dataset.theme=String(th);el('field').dataset.stage=String(level);
  this.platforms=s.land.map((l,j)=>terrain(l,th,j));
  this.isles=Array.from({length:2},(_,j)=>distant(th,j));
  for(let k of ['name0','name1','pad0','pad1','mailtarget','flytarget'])el(k).hidden=true;
 }
 burst(x,y,z,color,n=14,size=1){
  for(let j=0;j<n;j++){
    const a=Math.random()*tau,speed=.9+Math.random()*2.6;
    this.particles.push({x,y,z,u:cos(a)*speed*size,v:(1+Math.random()*3.3)*size,w:sin(a)*speed*size,life:.35+Math.random()*.6,color:color===-1?j%6:color});
  }
  if(this.particles.length>140)this.particles.splice(0,this.particles.length-140)
 }
 flash(c){
  let e=el('flash');e.style.background=c;e.style.opacity=0;e.style.animation='none';void e.offsetWidth;e.style.animation='fade .5s ease-out'
 }
 backdrop(t,th){
  const R=this.R,{x:cx}=this.cam;
  if(this.level===6){
   for(let i=0;i<4;i++){
    const z=-48+((t*8+i*13)%52);
    for(const sign of [-1,1])R.draw(this.isles[i%2],sign*8.3,-1.81,z,sign*1.57,.68,0,0,.36-z*.008)
   }
   return
  }
  for(let j=-1;j<4;j++){
   const x=j*16+6.8,z=-10+(j%2)*1.94;
   if(Math.abs(cx-x)<19)R.draw(this.isles[(j+2)%2],x,-5.2-sin(j*4.88)*.773,z,.32*cos(j*3.141),1.19,0,0,.581)
  }
 }
 draw(level,f,ps,role,t,dt,duo){
  const R=this.R,s=stages[level],th=s.theme;this.frame++;
  const p=ps[role],q=duo?ps[1-role]:p;
  const ratio=el('play').clientWidth/el('play').clientHeight;
  const narrow=ratio<.94;
  const cam=s.flight?{x:0,y:3,z:0,d:10.7,pitch:.216,focal:Math.min(1,ratio*.67)}:
   {x:(p.x+q.x)*.5+(level?Math.min(narrow?1.19:1.75,Math.max(.1,(s.land.at(-1).x-Math.max(p.x,q.x))*.35)):0),
    y:Math.max(1.3,(Math.max(-.15,p.y)+Math.max(-.15,q.y))*.349+1.287),z:(p.z+q.z)*.32,d:0,pitch:narrow?.494:.428,focal:1.26};
  if(!s.flight){
   const span=Math.abs(p.x-q.x),deep=Math.abs(p.z-q.z);
   cam.d=cam.focal*Math.max(8.73+deep*.21+Math.abs(Math.max(-1,p.y)-Math.max(-1,q.y))*.46,(Math.max(narrow?9.25:12.5,(narrow?7.05:9.64)+span*1.157)+deep*.342)/ratio);
  }
  if(!this.cam)this.cam=cam;
  else for(let k of Object.keys(cam))this.cam[k]+=(cam[k]-this.cam[k])*(1-Math.exp(-dt*(k==='d'?6.9:5.2)));
  R.begin(this.cam,themes[th][1]);this.air.begin(level,t);
  R.actors=duo?ps:[p];this.backdrop(t,th);
  if(s.flight)this.flight(f,ps,t);
  else this.platformsDraw(level,s,f,ps,role,t,duo);
  for(let i=this.particles.length-1;i>=0;i--){
   const e=this.particles[i];e.life-=dt;if(e.life<=0){this.particles.splice(i,1);continue}
   e.x+=e.u*dt;e.y+=e.v*dt;e.z+=e.w*dt;e.v-=dt*8.4;
   R.draw(spark[e.color],e.x,e.y,e.z,t*4,Math.min(.079,e.life*.27))
  }
  R.end();this.air.render();this.lastF=f;
  if(!R.gl&&this.frame%100===0&&this.fps.length){
   let ms=this.fps.reduce((a,b)=>a+b,0)/this.fps.length;
   if(ms>37&&R.quality>.54)R.quality*=.78;else if(ms<20&&R.quality<1)R.quality=Math.min(1,R.quality+.09);
   this.fps=[];
  }
  this.fps.push(dt*1000);if(this.fps.length>160)this.fps.shift();
 }
 platformsDraw(level,s,f,ps,role,t,duo){
  const R=this.R,land=field(s,f,t),th=s.theme;
  for(let j=0;j<land.length;j++){
   const l=land[j],base=s.land[j];
   const radius=this.cam.d/R.cam.focal*R.W/R.H*.59+base.w*.64+2.3;
   if(Math.abs(this.cam.x-base.x)>radius)continue;
   if(l){
    R.draw(this.platforms[j],l.x,l.y,l.z);
    for(let [a,b,c,v] of this.platforms[j].lights){
     this.air.glow(l.x+a,l.y+b,l.z+c,v,0,.5,v>1.4?3:1)
    }
    if(l.storm!=null){
     const time=storm(l,t);
     if(time>2.28)for(let b=0;b<3;b++)R.draw(disks[1],l.x,l.y+.08,l.z,0,1.75-((t*1.75+b*.53)%1.52));
     if(time>2.28)this.air.glow(l.x,l.y+.06,l.z,1.66,0,.43,2);
     if(time>3.59){R.draw(lightning,l.x,l.y+.1,l.z,t*3,1);this.air.glow(l.x,l.y+.76,l.z,1.73,1,.82)}
    }
    if(l.kind==='post'&&level){
      const ok=(f&3)===3;
      R.draw(disks[ok?2:0],l.x,l.y+.054,l.z,0,2.09);
      R.draw(disks[ok?2:0],l.x,l.y+.054,l.z,0,1.82+.093*sin(t*4));
      pin(R,'mailtarget',l.x,l.y+2.67+sin(t*3)*.083,l.z-1.32,true);
    }
   }else if(base.kind==='wood'){
    const n=Math.ceil(base.w/.74);
    for(let i=0;i<n;i++)R.draw(lineMesh[3],base.x+base.w*((i+.5)/n-.5),base.y-.16+.05*sin(i+t*3),base.z,0,.55)
   }
  }
  for(let [x,y,z,r,speed] of s.spin){
   // Thin shafts rotate with the same world-space angle used for collision.
   R.draw(propeller,x,y+.055,z,t*speed,r*.96)
  }
  for(let j=0;j<s.pads.length;j++){
   const [x,y,z]=s.pads[j],lit=f&(1<<j),live=on(ps[j],s.pads[j]);
   R.draw(pad[lit?2:j],x,y+.008,z);
   R.draw(disks[lit?2:live?0:3],x,y+.052,z,0,1.04+.044*(1+cos(t*3)));
   this.air.glow(x,y+.11,z,1.08,lit?2:j,lit?.27:live?.35:.19,2);
   setLabel('pad'+j,j?ggbT('霜卫'):ggbT('烬卫'));
   pin(R,'pad'+j,x,y+.79+.071*sin(t*3),z,!lit&&!live&&ps.every(p=>Math.hypot(p.x-x,p.z-z)>1.32));
   if(lit&&!(this.lastF&(1<<j)))this.burst(x,y+.2,z,5,24)
  }
  for(let j=0;j<s.stamps.length;j++){
    const [x,y,z]=s.stamps[j],flag=4<<j;
    if(f&flag){if(!(this.lastF&flag))this.burst(x,y,z,0,13);continue}
    R.draw(stamp,x,y+.114*sin(t*2.65+j),z,.61*sin(t*2.03+j),.92,0,.14*cos(t*2+j));
    this.air.glow(x,y+.114*sin(t*2.65+j),z,.74,0,.226,3);
    for(let i=0;i<4;i++){const d=i*1.57+t*2;R.draw(spark[i%2],x+.61*cos(d),y+.43*sin(d),z+.2,.2,.045)}
  }
  for(let i=0;i<2;i++){
   const a=ps[i],off=!duo&&i!==role;
   if(off){el('name'+i).hidden=true;continue}
   const k=surface(a,land,a.y+.18,0);
   if(k>=0){
    const h=land[k].y,dy=Math.max(0,a.y-h);
    const raised=s.pads.some(([x,y,z])=>Math.abs(y-h)<.23&&Math.hypot(x-a.x,z-a.z)<1);
    R.draw(shadow,a.x,h+(raised?.161:land[k].kind==="clock"?.08:.022),a.z,0,clamp(.91-dy*.155,.47,.91))
   }else if(a.y<-.5){
    R.draw(disks[1],a.x,-.29,a.z,0,.5);
   }
   if(a.skill&&this.frame%2===0)this.burst(a.x,a.y+.29,a.z,i+2,1,.4);
   if(a.shield>0)R.draw(disks[0],a.x,a.y+.13,a.z,0,.72);
   const rise=k>=0&&land[k].y+.055>=a.y&&s.pads.some(([x,y,z])=>Math.abs(y-a.y)<.12&&Math.hypot(x-a.x,z-a.z)<1.03);
   character(R,i,rise?{...a,y:a.y+.137}:a,t);
   if(a.skill)this.air.glow(a.x,a.y+1.27,a.z,.98,i,.27);
   const other=ps[1-i];
   const close=duo&&Math.abs(a.x-other.x)<1.14&&Math.abs(a.z-other.z)<1.3;
   const overlap=duo&&!close&&Math.abs(a.x-other.x)<1.23&&a.z>other.z&&a.z-other.z<4.31;
   const dx=overlap?(a.x>=other.x?1.07:-1.07):(close?(i?-.49:.49):0);
   const ping=this.ages[i]>performance.now();
   setLabel('name'+i,ping?ggbT('来这里！'):i===role?ggbT('我 · ')+(i?ggbT('霜卫'):ggbT('烬卫')):i?ggbT('霜卫'):ggbT('烬卫'));
   pin(R,'name'+i,a.x+dx,a.y+(i?2.39:2.54)+(close&&i?.49:0),a.z,true)
  }
 }
 flight(f,ps,t){
  const R=this.R,a=ps[0],b=ps[1],x=a.x,y=b.y,sx=clamp(a.u*.046,-.34,.34),sy=clamp(b.w*.027,-.13,.13);
  const r=ring(t),n=count(f);
  const cloudX=2*sin(.62*t),cloudY=3.5+sin(1.8*t);
  const jolt=this.bolt&&t-this.bolt.start>.6&&t-this.bolt.start<.99?.27*sin(t*47):0;
  R.draw(eclipse,cloudX,cloudY,-37,0,2.77-n*.23,0,.11*sin(t)+jolt);
  const eclipseSize=2.77-n*.23;
  for(let j=0;j<19;j++){
    let a=t*.145+j*tau/19;
    this.air.glow(cloudX+2.49*eclipseSize*cos(a),cloudY+2.49*eclipseSize*sin(a),-36.59,eclipseSize*1.42,j%4===0?2:0,.191+.058*sin(t*2+.713*j));
  }
  for(let j=0;j<21;j++){
   const k=j%2?-1:1,z=-51+((t*8+3.5*j)%56);
   R.draw(lineMesh[0],6.4*k,0,z,0,1.72);
   R.draw(spark[1],k*6.4,.05,z,0,.117)
  }
  if(!((f>>>8)>r.n)&&r.z<7.5){
   R.draw(disks[4],r.x,r.y,r.z,0,1.79,PI*.5);R.draw(disks[0],r.x,r.y,r.z+.08,0,1.55,PI*.5);
   for(let j=0;j<15;j++){const v=t+j*tau/15;R.draw(spark[j%2],r.x+cos(v)*1.9,r.y+sin(v)*1.9,r.z,0,.087)}
   const [px,py]=R.point(r.x,r.y,0);let k=el('flytarget');k.hidden=false;k.style.transform='translate('+px+'px,'+py+'px) translate(-50%,-50%)';
   k.style.borderColor=Math.hypot(x-r.x,y-r.y)<1.61?'#baf8ef':'#ffda96';
  }else el('flytarget').hidden=true;
  if(n!==count(this.lastF)){this.burst(x,y,0,-1,42,1.6);this.flash('#e4be88');this.bolt={start:t,x,y}}
  if(this.bolt){
   let k=(t-this.bolt.start)/.74;
   if(k>1.41)this.bolt=null;
   else if(k>1){
    if(!this.bolt.hit){this.bolt.hit=true;this.burst(cloudX,cloudY,-31,-1,48,3.75)}
    R.draw(disks[0],cloudX,cloudY,-31,0,4+21*(k-1),PI/2)
   }else{
    for(let j=0;j<10;j++){
     const a=Math.max(0,k-j*.023);
     const bx=this.bolt.x*(1-a)+cloudX*a,by=this.bolt.y*(1-a)+cloudY*a+4*sin(PI*a);
     R.draw(spark[j%2],bx,by,-31*a,0,(1-j*.09)*(.51+a*.94))
    }
   }
  }
  R.draw(plane,x,y,0,0,.84,sy,-sx);
  for(let i=0;i<2;i++){
    const px=x+.55*(i?1:-1),py=y+.038-(i?1:-1)*sx*.55;
    character(R,i,{x:px,y:py,z:-.19,u:0,w:0,angle:PI,g:true},t,.72,true);
    if(this.frame%2===0)this.burst(px+(i?1:-1)*1.47,py,.99,2+i,1,.24);
  }
 }
}
