import {landmark,effects,landing,guardian} from './works.js?v=bond3'
// Keep the couriers' original knight meshes, lit stonework and 3D renderer.
import {Painter,build,PI,tau,cos,sin,mult,mix} from '../engine.js?perf=1'
import {Air} from '../atmosphere.js?perf=1'
import {gate,gates} from './flight.js?v=bond3'
import {plane,eclipse,spark,distant,character,themes,terrain,circle,pad,stamp,propeller,lightning} from '../models.js'
import {lang,clamp,floorAt} from './campaign.js?v=bond3'
import {exposed,current,exists,onPad,eye,gap,limit,cuts,formation,blades,pulse,storm,surface} from './oath.js?v=bond3'
const el=id=>document.getElementById(id)
const sunder=(g,k)=>g.state.dead>0&&Math.abs(k-.5)<(1.09-g.state.dead)*.65
const amber=0xffb859,frost=0x98daff,red=0xff542f,gilt=0xc78c49,white=0xffedb8
const rings=[amber,frost,white,red,0x977860,0x98ffe2].map(c=>circle(1,.045,c))
const shadow=build(m=>{
 for(let i=0;i<8;i++)for(let j=0;j<24;j++){
   let a=j*PI/12,k=m.put(cos(a)*.071*i,.009,sin(a)*.053*i,mix(0x121115,0x444140,(i/7)**3))
   if(i&&!j)m.strip(k-24,k,24)
 }
})
const diamond=build(m=>{
 for(const side of [-1,1])for(let j=0;j<6;j++){
   const pt=i=>[cos(i*PI/3)*.37,0,sin(i*PI/3)*.37]
   m.face([pt(j),pt(j+1),[0,side*.76,0]],mult(0xff6454,.71+.32*(j%3)+side*.1))
   m.rod(pt(j),[0,side*.81,0],.021,white,4)
 }
})
const shard=build(m=>{
 for(let k of [-1,1]){
  m.rod([0,0,0],[k*.33,.07,0],.036,gilt,5)
  m.rod([k*.33,.07,0],[k*.4,.24,0],.036,gilt,5)
 }
 m.rod([0,0,0],[0,1.39,0],.078,white,5,.002)
 m.rod([0,0,0],[0,-.49,0],.048,gilt,5)
 m.orb(0,-.53,0,.078,.094,.066,amber,6,4)
})
// Blackened steel links have a bright inner rim. Every second link twists.
const links=[amber,0xf5d086,white,0xc0dfeb,frost,red].map(c=>build(m=>{
 for(let j=0;j<10;j++){
   const pt=i=>[.084*cos(i*tau/10),0,.168*sin(i*tau/10)]
   m.rod(pt(j),pt(j+1),.026,mult(c,.82+.36*sin(j*.64)),4)
 }
}))
const trail=build(m=>m.box(0,0,0,.049,.039,.47,0xd7bc91))
const flare=build(m=>m.box(0,.02,0,.045,.028,.94,0xff6749))
const crown=[0,1,2,3,4,5,6,7,8,9].map(n=>build(m=>{
 if(guardian(m,n))return
 const bronze=n%3===0?0xb9945f:n%3===1?0x986444:0x8196b2,base=n%3===0?0x474451:0x353941
 const hot=n===2||n===4||n===7?frost:red
 m.orb(0,.39,0,1.65,1.84,1.34,base,14,10)
 for(let j=0;j<12;j++){
  const a=j*PI/6
  m.group(0,.43,0,a,0,0,1,()=>{
    m.box(0,.33,1.264,.46,1.29,.175,mult(base,1.41),.08)
    const h=(j%3===0?1.47:.81)+.21*(n%4)
    m.rod([0,.8,1.3],[0,.78+h,1.54],.215,bronze,6,.01)
  })
 }
 for(let k of [-1,1]){
  m.face([[0,-1.54,1.09],[k*1.36,-.7,1],[k*1.56,.46,1.16],[0,.13,1.48]],base)
  m.face([[0,.1,1.57],[k*1.33,.47,1.28],[k*1.19,-.13,1.41],[0,-.36,1.62]],0x17151b)
  m.rod([k*.15,-.11,1.641],[k*1.11,.195,1.43],.061,hot,6,.016)
  m.rod([0,.09,1.62],[k*1.6,.57,1.29],.139,bronze,5,.019)
  for(let j=0;j<3;j++){
    let x=(1.27+j*.174)*k,h=1.54+j*.38
    m.rod([x,.56,.27],[x*1.65,1.21,.13],.32-j*.06,bronze,7,.13)
    m.rod([x*1.65,1.21,.13],[x*1.72,h+.27+n*.1,-.16],.148,gilt,7,.008)
    m.rod([k*(.31+.224*j),-1.25+.124*j,1.39],[k*(.31+.25*j),-.41+.071*j,1.48],.078,0x16191f,4)
  }
 }
 m.rod([0,-1.51,1.3],[0,1.47,1.56],.073,bronze,5,.176)
 m.rod([0,1.47,1.56],[0,2.71,1.49],.18,bronze,5,.01)
 m.orb(0,.92,1.73,.164,.35,.11,hot,6,5)
}))
function pin(R,key,x,y,z,show=true,txt=''){
 const l=el(key),[left,top,d]=R.point(x,y,z)
 l.hidden=!(show&&left>3&&left<R.W-3&&top>0&&top<R.H&&d>.36)
 if(!l.hidden){
   if(l.textContent!==txt)l.textContent=txt
   l.style.transform='translate3d('+left.toFixed(1)+'px,'+top.toFixed(1)+'px,0) translate(-50%,-100%)'
 }
}
export class Scene{
 constructor(){
   this.budget=window.GGBFrameBudget();this.R=new Painter(el('play'));this.air=new Air(this.R);this.frame=0
   this.isles=[];this.mist=[];this.ping=[-10,-10]
 }
 init(g){
   this.map=g.map
   const th=this.map.theme
   el('field').dataset.zone=g.map.skyline
   this.land=landmark(g.map.skyline,g.map.n)
   this.meshes=[];this.cam=null;this.ping=[-10,-10];this.mist=[]
   this.isles=[distant(th,0),distant(th,1)]
 }
 burst(p,color=0,n=13){
   for(let j=0;j<n;j++){
     const a=tau*Math.random(),d=.66+2.68*Math.random()
     this.mist.push({x:p.x,y:p.y+.46,z:p.z,u:cos(a)*d,v:1.8+Math.random()*3.4,w:sin(a)*d,life:.34+Math.random()*.59,color})
   }
   if(this.mist.length>112)this.mist.splice(0,this.mist.length-112)
 }
 chain(g){
   const R=this.R,[p,q]=g.players,t=g.t,d=gap(g),f=d/limit(g),hot=f>=1
   const sag=clamp(1.05-f*1.12,.05,.57),n=clamp(Math.ceil(d/.239),4,82)
   const tension=!!eye(g)&&cuts(g.players,eye(g),formation(g))
   const sample=k=>[p.x+(q.x-p.x)*k,p.y+1.12+(q.y-p.y)*k-(tension?.12:sag)*4*k*(1-k),p.z+(q.z-p.z)*k]
   for(let i=0;i<n;i++){
     const k=(i+.5)/n,[x,y,z]=sample(k),a=sample(i/n),b=sample((i+1)/n)
     const col=hot?5:f>.83?0:Math.min(4,Math.floor(k*5))
     const yaw=Math.atan2(b[0]-a[0],b[2]-a[2])
     const pitch=Math.atan2(a[1]-b[1],Math.hypot(a[0]-b[0],a[2]-b[2]))
     if(!sunder(g,k))R.draw(links[col],x,y,z,yaw,1.07,pitch,(i%2)*PI*.5+.29*sin(t*2+k*PI))
     if(i%4===1)this.air.glow(x,y,z,.57,hot?0:2,hot||tension?.37:.106)
   }
   for(let k of [0,.5]){
     const [x,y,z]=sample((t*.57+k)%1)
     R.draw(spark[hot?4:1],x,y,z,0,.137)
     this.air.glow(x,y,z,.48,hot?0:2,.35,3)
   }
 }
 scenery(g){
   const {R,cam}=this,th=g.map.theme
   const cx=Math.round(cam.x/17)
   for(let j=cx-1;j<=cx+1;j++){
     const x=17*j+6.5,z=-13+(j%2)*1.54
     if(Math.abs(cam.x-x)<23){
       const sail=g.map.skyline===4
       if(Math.abs(j)%2===1){
         R.draw(this.isles[Math.abs(j%3)%2],x,-3.4+sin(j*3.4),-12,.6,1.38,0,0,.56)
         continue
       }
       R.draw(this.land,x+(sail?-3:0),-1.94+sin(j*7+th)*1.12+(sail?.26*sin(g.t+j):0),-8.59+(j%2)*1.33,.13*cos(j*3.141),1.13,0,sail?.063*sin(.6*g.t+j):0,.29)
     }
   }
 }
 warden(g,seg){
   const s=g.state,j=g.map.ch,R=this.R,{x,z,y}=seg.eye,t=g.t
   const rise=s.open?-5:2.38+.29*sin(t*1.61)
   if(!s.open){
     const {hot,warning,phase,side,type}=pulse(g)
     R.draw(crown[j],x,y+rise,-6.79,.13*sin(t*.83),1+.058*sin(t*1.48),warning?.11:-.022,j===6?t*.48:j===0?.24*sin(t*2):.024*sin(t))
     R.draw(rings[4],x,y+rise,-7,0,3.27,PI/2)
     for(let k=0;k<18;k++){
       let a=k*tau/18+.14*t
       R.draw(shard,x+3.26*cos(a),y+rise+3.26*sin(a),-6.89,0,.67,0,a+PI/2)
     }
     for(let k of [-1,1])this.air.glow(x+k*.51,y+rise,-5.23,warning?1.53:.76,j%3===2?1:0,hot?.9:.47,3)
     if(warning){
       for(let i=-5;i<=5;i++)for(let k=-4;k<=4;k++){
         if(!exposed(g,i,k,{type,side}))continue
         R.draw(flare,x+i,y-.869,z+k,0,.99)
         if(hot)R.draw(spark[4],x+i,y-.56,z+k,0,.24)
       }
       if(type===5)for(const [a,b] of s.targets||[]){
         R.draw(rings[3],x+a,y-.85,b,0,2.18)
         R.draw(rings[3],x+a,y-.83,b,0,Math.max(.13,5.1*(1-phase)))
         if(hot)R.draw(lightning,x+a,y-1,b,t*5,1.36)
       }
       if(type===7||type===9)for(const r of type===7?[2.35,4.87]:[2.86])R.draw(rings[3],x,y-.81,0,0,r)
       if(type!==5)for(let i=-2;i<=2;i++){
         const a=i*(type===2?.9:type===3?1.76:2.32)
         const b=type===1?2.6*side:type===3?-a*side:type===4?-side*1.6:type===9?-3.11:0
         if(!exposed(g,a,b,{type,side}))continue
         R.draw(rings[3],x+a,y-.816,b,0,1.29-phase*.6)
         if(hot)R.draw(lightning,x+a,y-1,b,t*5+i,.94)
       }
     }
   }
 }
 flight(g,dt){
   const {R,air}=this,s=g.state,[a,b]=g.players,r=gate(g),t=s.airT,ratio=R.el.clientWidth/R.el.clientHeight
   const x=a.x,y=b.y
   for(const id of ['name0','name1','rune0','rune1'])el(id).hidden=true
   this.cam={x:0,y:3,z:0,d:11.33,pitch:.201,focal:Math.min(1,ratio*.66)}
   R.begin(this.cam,themes[g.map.theme][1]);air.begin(6,t);R.actors=[]
   const scale=2.62-s.score*.16
   R.draw(eclipse,.81*sin(t*.41),4.1,-36,0,scale,0,t*.06)
   for(let i=0;i<16;i++){
     const angle=t*.21+tau*i/16
     air.glow(.81*sin(t*.41)+2.46*scale*cos(angle),4.1+2.46*scale*sin(angle),-35.88,scale*1.2,i%5===0?1:0,.27)
   }
   for(let i=0;i<4;i++){
     const z=-48+(t*8+i*13)%52
     for(const side of [-1,1])R.draw(this.isles[i%2],side*8.68,-1.91,z,side*1.57,.69,0,0,.38-z*.008)
   }
   for(let i=0;i<25;i++){
     const z=-52+(t*8+i*2.19)%54
     for(const side of [-1,1])R.draw(trail,6.13*side,.15,z,0,1.52)
   }
   const aim=el('aim');aim.hidden=s.ring>r.index
   if(!aim.hidden){
     const [sx,sy]=R.point(r.x,r.y,0)
     aim.style.transform='translate('+sx+'px,'+sy+'px) translate(-50%,-50%)'
     aim.style.borderColor=r.lined?'#a0ffde':'#ffdda3'
     R.draw(rings[0],r.x,r.y,r.z,0,r.r+.17,PI/2)
     R.draw(rings[r.lined?5:2],r.x,r.y,r.z+.068,0,r.r,PI/2)
     for(let i=0;i<16;i++){
       const theta=t+tau*i/16
       R.draw(spark[i%2],r.x+cos(theta)*(r.r+.22),r.y+sin(theta)*(r.r+.22),r.z,0,.11)
     }
   }
   if(s.score&&r.index<s.ring){
     R.draw(rings[2],x,y,-2-46*(r.k-.7),0,2+7*(r.k-.7),PI/2)
   }
   const bank=clamp(a.u*.045,-.32,.32),lift=clamp(b.w*.031,-.166,.166)
   R.draw(plane,x,y,0,0,.87,lift,-bank)
   for(let i=0;i<2;i++){
     const side=i?1:-1
     character(R,i,{x:x+.56*side,y:y+.04-side*.55*bank,z:-.18,u:0,w:0,angle:PI,g:true},t,.72,true)
     air.glow(x+side*1.66,y,.72,.74,i,.49,3)
   }
   R.end();air.render()
 }
 draw(g,role,dt){
   if(g.map!==this.map)this.init(g)
   // Both the platform and flight passes use the same responsive buffer.
   if(window.ggbIsPlaying?.()&&this.budget.sample(dt))this.R.renderScale=this.budget.scale
   if(g.state.flight)return this.flight(g,dt)
   el('aim').hidden=true
   const {R,air}=this,{players:ps,map,state:s,t}=g,[p,q]=ps,seg=current(g),th=map.theme
   const ratio=Math.max(.34,R.el.clientWidth/R.el.clientHeight),narrow=ratio<.93
   const span=Math.abs(p.x-q.x),deep=Math.abs(p.z-q.z),boss=seg.key==='B'&&!s.open&&p.x>seg.eye.x-8.7
   const focus=map.blocks[seg.exit].x
   const x=(p.x+q.x)*.5+(boss?.47:clamp((focus-Math.max(p.x,q.x))*.34,0,narrow?1.4:2.13))
   const y=(Math.max(p.y,-.28)+Math.max(q.y,-.28))*.32+(boss?2.56:1.19)
   const pitch=boss?.554:.563
   const width=Math.max(narrow?10.86:13.2,8.45+span*1.18+deep*.45,boss?15:0)
   const cam={x,y,z:(p.z+q.z)*.29,d:1.21*Math.max(boss?13.55:9.35+deep*.36+Math.min(4,Math.abs(p.y-q.y))*.46,width/ratio),pitch,focal:1.21}
   if(!this.cam)this.cam=cam
   else for(let k of Object.keys(cam))this.cam[k]+=(cam[k]-this.cam[k])*(1-Math.exp(-dt*(k==='d'?5.8:5.23)))
   R.begin(this.cam,themes[th][1]);air.begin(th===3?4:th+1,t);R.actors=ps;this.frame++
   this.scenery(g)
   for(let j=0;j<map.blocks.length;j++){
     const block=map.blocks[j]
     if(Math.abs(block.x-this.cam.x)>this.cam.d*ratio*.526+block.w*.5+2.5)continue
     if(!exists(block,s)){
       if(block.breakAt!=null){
         const delta=s.elapsed-block.breakAt
         if(block.part===s.stage&&delta<2.9)R.draw(this.meshes[j]??=landing(block,map.skyline,map.n)||terrain(block,th,j),block.x,block.y-1.21*delta*delta,block.z,0,1,.17*delta,.48*delta)
         continue
       }
       for(let i=0;i<block.w/.65;i++)R.draw(trail,block.x-block.w*.5+.32+.65*i,block.y-.1,block.z,PI/2,.76)
       continue
     }
     const l=floorAt(block,t)
     let mesh=this.meshes[j]??=landing(block,map.skyline,map.n)||terrain(block,th,j)
     R.draw(mesh,l.x,l.y,l.z)
     for(let [x,y,z,v]of mesh.lights)air.glow(l.x+x,l.y+y,l.z+z,v,l.owner||0,.47,v>1.4?3:1)
     if(l.owner!=null){
       R.draw(rings[l.owner],l.x,l.y+.03,l.z,0,1.31)
       air.glow(l.x,l.y+.1,l.z,1.3,l.owner,.31,2)
     }
     if(l.storm!=null){
       const k=storm(l,t)
       if(k>2.58){
         for(let n=0;n<3;n++)R.draw(rings[3],l.x,l.y+.082,l.z,0,1.77-((t*1.8+n*.5)%1.5))
         air.glow(l.x,l.y+.03,l.z,1.74,0,.55,2)
         if(k>3.94)R.draw(lightning,l.x,l.y+.1,l.z,t*3,1)
       }
     }
     if(j===seg.exit){
       const r=s.stage===map.trials.length-1?2.06:2.61
       R.draw(rings[s.open?5:4],l.x,l.y+.079,l.z,0,r)
       R.draw(rings[s.open?2:4],l.x,l.y+.075,l.z,0,r-.13+.061*sin(t*3))
       air.glow(l.x,l.y+.04,l.z,r,s.open?1:0,.14,2)
     }
   }
   effects(this,g,seg)
   if(seg.key==='B')this.warden(g,seg)
   for(const b of blades(g))R.draw(propeller,b.x,b.y+.027,b.z,t*b.speed,b.r*.991)
   const node=eye(g)
   if(node){
     const {x,y,z}=node
     const axis=formation(g)
     if(axis)for(const side of [-1,1]){
       const dx=axis[0]*side,dz=axis[1]*side
       R.draw(rings[2],x+dx*2.85,y-.89,z+dz*2.85,0,.79+.049*sin(t*4))
       for(let j=0;j<4;j++)R.draw(spark[1],x+dx*(1.25+j*.32),y-.88,z+dz*(1.25+j*.32),0,.08)
     }
     R.draw(diamond,x,y+.081*sin(t*3),z,t*1.88,.81)
     R.draw(rings[s.charge?5:3],x,y-.86,z,0,1.01-s.charge)
     R.draw(rings[2],x,y,z,0,.82-s.charge*.49,PI/2)
     air.glow(x,y,z,1.41,s.charge?1:0,.49,3)
   }
   for(let i=0;i<2;i++){
     const a=seg.pads[i]
     el('rune'+i).hidden=true
     if(!a)continue
     const live=s.open||onPad(ps[a.who],a)||(s.press&&i===0)
     R.draw(pad[live?2:a.who],a.x,a.y+.023,a.z)
     R.draw(rings[live?5:a.who],a.x,a.y+.084,a.z,0,1.12+.039*cos(t*4))
     air.glow(a.x,a.y+.15,a.z,1.25,live?2:a.who,live?.22:.35,2)
     el('rune'+i).className='rune p'+a.who
     pin(R,'rune'+i,a.x,a.y+.67,a.z,!live&&ps.every(p=>Math.hypot(p.x-a.x,p.z-a.z)>1.13),
       a.who?lang('霜','Frost'):lang('烬','Ember'))
   }
   for(let i=0;i<2;i++)if(!(s.shards&(1<<i))){
     const a=map.shards[i]
     if(Math.abs(a.x-this.cam.x)>20)continue
     R.draw(stamp,a.x,a.y+.115*sin(t*3),a.z,.62*sin(t*1.83),1,0,.15*cos(t*1.86))
     air.glow(a.x,a.y,a.z,.88,0,.33,3)
   }
   this.chain(g)
   for(let i=0;i<2;i++){
     const a=ps[i],idx=surface(g,a,i,a.y)
     const raised=seg.pads.some(v=>onPad(a,v))
     if(idx>=0){
       const h=floorAt(map.blocks[idx],t).y
       R.draw(shadow,a.x,h+(raised?.181:.089),a.z,0,clamp(.93-(a.y-h)*.15,.46,.93))
     }
     if(a.skill&&this.frame%2===1)this.burst(a,i+2,1)
     character(R,i,s.dead?{...a,g:false,y:a.y-3.3*(1.04-s.dead)**2,angle:a.angle+(1-s.dead)*1.09}:raised?{...a,y:a.y+.16}:a,t)
     if(a.shield>0||a.skill)air.glow(a.x,a.y+.93,a.z,1.13,i,.32)
     const mate=ps[1-i],close=Math.abs(a.x-mate.x)<1.5&&Math.abs(a.z-mate.z)<4.06
     const mark=this.ping[i]>t?lang('这里','Here'):i?lang('霜','Frost'):lang('烬','Ember')
     pin(R,'name'+i,a.x+(close?(i?.58:-.58):0),a.y+2.41+(close&&i?.29:0),a.z,true,(role===i?'◆ ':'')+mark)
   }
   for(let j=this.mist.length-1;j>=0;j--){
     const a=this.mist[j];a.life-=dt
     if(a.life<=0){this.mist.splice(j,1);continue}
     a.x+=a.u*dt;a.y+=a.v*dt;a.z+=a.w*dt;a.v-=9*dt
     R.draw(spark[a.color],a.x,a.y,a.z,t*4,Math.min(.108,a.life*.38))
   }
   R.end();air.render()
 }
}
