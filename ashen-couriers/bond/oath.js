import {pilots,steer,fly} from './flight.js'
import {route,clamp,dist,floorAt,lang} from './campaign.js'
export const fixed=1/120
export const norm=(x,z)=>{const m=Math.max(1,Math.hypot(x,z));return {x:x/m,z:z/m}}
const ease=(a,b,d)=>a+clamp(b-a,-d,d)
const blank={x:0,z:0}
export function spawn(map,index,role){
 const block=map.blocks[map.trials[index].base]
 return {x:block.x-(role?.11:1.68),y:block.y,z:role?-1.25:1.25,u:0,v:0,w:0,angle:1.32,g:true,ground:map.trials[index].base,grace:.12,
   dash:0,cool:0,used:false,buffer:0,pose:0,skill:false,stun:0,shield:.93,hang:false,swing:null,call:0}
}
export function start(level,solo=false){
 const map=route(level)
 return {map,solo,t:0,players:[spawn(map,0,0),spawn(map,0,1)],state:{flight:false,airT:0,ring:0,score:0,miss:0,stage:0,open:false,press:0,elapsed:0,charge:0,hits:0,bossT:0,
   strain:0,hang:0,dead:0,death:'',revive:0,epoch:0,falls:0,shards:0,clear:0,win:false}}
}
export function exists(l,s){
 return !l.gate||l.part<s.stage||(l.part===s.stage&&(s.open||s.press===1))
}
export function solid(l,s,role){
 return (l.owner==null||l.owner===role)&&exists(l,s)
}
export function surface(g,p,who,y,time=g.t){
 let id=-1,top=-99
 for(let j=0;j<g.map.blocks.length;j++){
  const l=floorAt(g.map.blocks[j],time)
  if((!solid(l,g.state,who)&&j!==p.rescuedOn)||l.y>y+.143||l.y<top)continue
  const dx=Math.abs(p.x-l.x)-l.w/2,dz=Math.abs(p.z-l.z)-l.d/2
  if(dx<.12&&dz<.12&&dx+dz<.083){id=j;top=l.y}
 }
 return id
}
export const current=g=>g.map.trials[g.state.stage]
export function limit(g){
 const seg=current(g),s=g.state
 if(seg.key==='W')return 5.85
 if(seg.key==='B'&&g.map.ch>=5&&!s.open)return 8.55-.3*(s.hits%3)
 return g.map.limit
}
export const gap=g=>dist(...g.players)
export const onPad=(p,pad)=>p.g&&Math.abs(p.y-pad.y)<.26&&Math.hypot(p.x-pad.x,p.z-pad.z)<1.22
export const storm=(l,t)=>(t+l.storm)%4.5
export const pulse=g=>{
 const {map,state:s}=g,ch=map.ch
 // Select once per wind-up. A hit during the warning never changes its hitbox.
 const type=ch===9?[4,6,5,8,9][s.pattern??0]:ch
 const period=(g.solo?1.3:1)*(4.85-ch*.133)
 const clock=s.bossT%period
 const aim=Math.floor(s.bossT/period)+ch
 const hot=clock>period-.36
 return {type,hot,warning:clock>period-1.64,phase:clock/period,side:aim%2?1:-1}
}
export function eye(g){
 const seg=current(g),s=g.state
 if(!seg.eye||s.open)return
 let {x,y,z}=seg.eye
 if(seg.key==='M'||seg.key==='O'){
   z=seg.flip*Math.sin(g.t*(seg.key==='O'?1.1:.8))*1.21
   if(seg.key==='O')x+=1.26*Math.cos(g.t*1.1)
 }
 if(seg.key==='B'){
   const points=[[0,0],[2,1.75],[-2.14,-1.32],[1.1,-1.64],[0,0]]
   const [a,b]=points[s.hits]||points[0]
   x+=a;z+=b*(g.map.ch%2?-1:1)
   if(g.map.ch>=3)x+=.68*Math.sin(s.bossT*(g.map.ch>6?1.38:.8))
 }
 return {x,y,z}
}
// Later wardens demand a particular formation around the weak point.
export function formation(g){
 const j=g.map.ch,i=g.state.hits
 if(current(g).key!=='B'||j<2)return null
 const rows=[null,null,[1,1,0],[0,1,0],[2,0,1],[1,2,0,1],[2,1,2,0],[3,0,1,3],[2,3,1,0],[1,2,0,3,1]]
 const k=rows[j][i]
 return [[0,1],[1,0],[.707,.707],[.707,-.707]][k]
}
export function bossBlade(g){
 const n=g.map.ch,seg=current(g)
 if(seg.key!=='B'||g.state.open||!(n===6||n===8||n===9&&g.state.hits>1))return
 return {x:seg.eye.x,y:seg.eye.y-1,z:0,r:3.69,speed:n===6?1.16:n===8?-1.27:1.5}
}
export function blades(g){
 const seg=current(g),b=bossBlade(g)
 return b?[b]:seg.spins
}
export function cuts([a,b],node,line){
 if(!node||a.hang||b.hang)return false
 const u=b.x-a.x,v=b.z-a.z,d=u*u+v*v
 if(d<4.55**2||line&&Math.abs(line[0]*u+line[1]*v)<Math.sqrt(d)*.8)return false
 const k=((node.x-a.x)*u+(node.z-a.z)*v)/d
 return k>.21&&k<.79&&Math.hypot(a.x+u*k-node.x,a.z+v*k-node.z)<1.07&&Math.abs(a.y+1+(b.y-a.y)*k-node.y)<1.22
}
// The telegraph and the damage check share the same ground mask.
export function exposed(g,x,z,attack=pulse(g)){
 const {type,side}=attack,r=Math.hypot(x,z)
 switch(type){
 case 0:return true
 case 1:return z*side>-.1
 case 2:return Math.abs(x)<2.45
 case 3:return Math.abs(x+side*z)<2.45
 case 4:return Math.abs(z+side*1.6)<2.36
 case 5:return g.state.targets?.some(([u,v])=>Math.hypot(u-x,v-z)<2.18)??false
 case 6:return x*side>.04
 case 7:return r>2.35&&r<4.87
 case 8:return Math.abs(x)<1.52||Math.abs(z)<1.52
 case 9:return r>2.86
 default:return false
 }
}
function underAttack(g,p){
 const seg=current(g),s=g.state
 if(seg.key!=='B'||s.open||!s.bossT)return false
 const a=pulse(g)
 if(!a.hot||p.y>seg.eye.y-.52)return false
 const x=p.x-seg.eye.x,z=p.z
 return Math.abs(x)<=6.35&&exposed(g,x,z,a)
}
function hit(g,p){
 if(p.shield>0||p.dash||p.stun)return
 p.u=-3.92;p.w=p.z>0?-1.38:1.38;p.v=5.35;p.shield=1.61;p.stun=.26;p.g=false;p.ground=-1;p.grace=0
 g.fx?.('hit',p)
}
// A fall never repositions an avatar. A rescue is a short ballistic arc and
// only a confirmed team death starts a new position history.
export function reel(p,q){
 if(!p.hang||!q.g)return false
 p.swing={a:[p.x,p.y,p.z],b:[q.x,q.y,q.z],t:0}
 p.hang=false;p.shield=2;p.g=false;p.used=true;return true
}
export function move(g,who,input=blank,dt=fixed){
 const {map,state:s,players,t}=g,seg=current(g),p=players[who],q=players[1-who]
 if(s.dead||s.win||p.hang)return
 if(s.flight)return steer(g,who,input,dt)
 const fx=name=>g.fx?.(name,p)
 const d=norm(input.x||0,input.z||0),dx=d.x,dz=d.z
 if(p.swing){
   const r=p.swing,k=clamp((r.t+=dt)/.82,0,1)
   const pos=i=>r.a[i]+(r.b[i]-r.a[i])*k
   p.x=pos(0);p.z=pos(2);p.y=pos(1)+Math.sin(k*Math.PI)*3.85
   if(k>=1){
     p.swing=null;p.v=p.u=p.w=0;p.used=false;p.grace=.15
     // Rescue onto a colour-locked surface is safe until the next jump.
     const i=surface(g,p,1-who,p.y)
     if(i>=0&&map.blocks[i].owner===1-who&&Math.abs(map.blocks[i].y-p.y)<.16){
       p.g=true;p.ground=i;p.rescuedOn=i
     }
   }
   return
 }
 if(input.call)p.call++
 p.pose=Math.max(0,p.pose-dt);p.cool=Math.max(0,p.cool-dt)
 p.stun=Math.max(0,p.stun-dt);p.shield=Math.max(0,p.shield-dt)
 const ground=map.blocks[p.ground]
 if(!p.g||p.ground!==p.rescuedOn)p.rescuedOn=null
 if(p.g&&(!ground||!solid(ground,s,who)&&p.ground!==p.rescuedOn)){p.g=false;p.ground=-1}
 if(p.g&&ground?.freq){
   const l=floorAt(ground,t),prev=floorAt(ground,t-dt)
   p.x+=l.x-prev.x;p.z+=l.z-prev.z;p.y+=l.y-prev.y
 }
 if(Math.hypot(dx,dz)>.08&&!p.stun&&!p.dash){
   const angle=Math.atan2(dx,dz)-p.angle
   p.angle+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*22)
 }
 if(p.g){p.grace=.13;p.used=false}else p.grace-=dt
 p.buffer=input.jump?.148:Math.max(0,p.buffer-dt)
 if(p.buffer>0&&(p.g||p.grace>0)&&!p.stun&&!p.dash){
   p.v=8.85;p.g=false;p.grace=p.buffer=0;p.ground=-1;fx('jump')
 }else if(who&&(input.skill||input.jump)&&!p.used&&!p.stun){
   p.v=p.g?12.42:9.37;p.g=false;p.grace=p.buffer=0;p.ground=-1;p.used=true;p.pose=.49;fx('gust')
 }
 if(!who&&input.skill&&!p.cool&&!p.used&&!p.stun){
   const a=Math.hypot(dx,dz)>.1?Math.atan2(dx,dz):Math.PI/2
   p.angle=a;p.dash=.247;p.cool=.65;p.pose=.311;p.used=true;p.g=false;p.grace=0;p.ground=-1
   p.u=Math.sin(a)*17.6;p.w=Math.cos(a)*17.6;p.v=Math.max(p.v,0);fx('dash')
 }
 const old=p.y
 if(p.dash>0){
   p.dash=Math.max(0,p.dash-dt)
   if(!p.dash){p.u*=.34;p.w*=.34}
 }else{
   if(!p.stun){
     const acc=(p.g?53:40)*dt
     p.u=ease(p.u,dx*6.04,acc);p.w=ease(p.w,dz*6.04,acc)
   }
   p.v-=24*dt;p.y+=p.v*dt
 }
 // A taut chain resists outward running but never cancels a jump or snaps a player.
 const length=dist(p,q),out=((p.x-q.x)*p.u+(p.z-q.z)*p.w)/Math.max(.1,length)
 if(out>0&&length>limit(g)*.86&&p.g&&!q.hang){
   const a=clamp((length/limit(g)-.86)*3.3,0,.55)*out/length
   p.u-=(p.x-q.x)*a;p.w-=(p.z-q.z)*a
 }
 p.x+=p.u*dt;p.z+=p.w*dt
 const sealed=!s.open&&['D','S','X','K','A','F','C','M','O','B'].includes(seg.key)
 const right=sealed?seg.edge-.18:map.blocks[seg.exit].x+2.91
 p.x=clamp(p.x,map.blocks[seg.base].x-3.12,right)
 const idx=surface(g,p,who,old)
 const l=idx<0?null:floorAt(map.blocks[idx],t)
 if(l&&p.y<=l.y+.006&&p.v<=0&&!p.dash){
   if(!p.g&&p.v<-4)fx('land')
   p.g=true;p.y=l.y;p.v=0;p.ground=idx
 }else{p.g=false;p.ground=-1}
 p.skill=p.pose>0
 if(!(g.solo&&who!==g.control&&p.g)){
   for(const b of blades(g)){
     const a=t*b.speed,x=p.x-b.x,z=p.z-b.z
     if(Math.abs(x*Math.sin(a)+z*Math.cos(a))<.25&&Math.hypot(x,z)<b.r+.1&&p.y-b.y<.43&&p.y>=b.y-.2)hit(g,p)
   }
   if(p.g&&l?.storm!=null&&storm(l,t)>3.94)hit(g,p)
   if(underAttack(g,p))hit(g,p)
 }
 if(p.y<map.blocks[seg.base].y-2.85){
   p.hang=true;p.g=false;p.u=p.v=p.w=p.pose=p.dash=0;p.skill=false;fx('fall')
 }
}
export function die(g,reason='reset'){
 const s=g.state
 if(s.dead||s.win)return
 s.death=reason;s.dead=1.3;s.falls++;g.fx?.('die',g.players[0])
}
export function restart(g){
 const s=g.state,epoch=s.epoch+1
 Object.assign(s,{dead:0,death:'',epoch,strain:0,hang:0,press:0,elapsed:0,open:false,hits:0,bossT:0,pattern:0,targets:null,charge:0,clear:0})
 if(s.flight)Object.assign(s,{airT:0,ring:0,score:0,miss:0})
 g.players=s.flight?pilots():[0,1].map(i=>spawn(g.map,s.stage,i))
 g.fx?.('back',g.players[0])
}
export function team(g,dt=fixed){
 const {map,state:s,players:ps}=g,seg=current(g)
 if(s.win)return
 if(s.dead){
   s.dead-=dt
   if(s.dead<=0)restart(g)
   return
 }
 if(s.flight)return fly(g,dt)
 if(ps.some(p=>p.hang)){
   s.hang+=dt
   if(ps.every(p=>p.hang)||s.hang>(g.solo?5.6:3.65))return die(g,'fall')
   return
 }
 s.hang=0
 if(ps.some(p=>p.swing))return
 const excess=gap(g)-limit(g)
 s.strain=clamp(s.strain+(excess>0?1:-3.5)*dt,0,map.grace+.01)
 if(s.strain>=map.grace)return die(g,'chain')
 if(excess>0)return
 for(let i=0;i<2;i++){
   if(!(s.shards&(1<<i))&&ps.some(p=>Math.hypot(p.x-map.shards[i].x,p.z-map.shards[i].z,p.y+1-map.shards[i].y)<1.06)){
     s.shards|=1<<i;g.fx?.('collect',map.shards[i])
   }
 }
 const exit=map.blocks[seg.exit]
 if(!s.open){
   const pads=seg.pads.map(p=>onPad(ps[p.who],p))
   switch(seg.key){
    case 'H':
      s.press=pads[0]?1:0
      s.open=pads[0]&&pads[1]
      break
    case 'K':
      if(!s.press&&pads[0]){s.press=1;s.elapsed=g.solo?9:3.7}
      if(s.press){
        s.elapsed=Math.max(0,s.elapsed-dt)
        if(pads[1]&&s.elapsed>0)s.open=true
        if(!s.elapsed)s.press=0
      }
      break
    case 'C':case 'M':case 'O':case 'B':{
      if(seg.key==='B'&&ps.some(p=>p.x>seg.eye.x-5.65)){
        const previous=pulse(g)
        s.bossT+=dt
        const a=pulse(g)
        if(!a.warning)s.pattern=s.hits
        else if(!previous.warning&&a.type===5){
          s.targets=ps.map(p=>[clamp(p.x-seg.eye.x,-5.48,5.48),clamp(p.z,-4.78,4.78)])
        }
      }
      const active=cuts(ps,eye(g),formation(g))
      s.charge=clamp(s.charge+dt*(active?1:-.7),0,.46)
      if(s.charge>=.46){
        g.fx?.('pierce',eye(g));s.hits++;s.charge=0
        if(s.hits===(seg.hits||1))s.open=true
      }
      break
    }
    default: s.open=pads.every(Boolean)
   }
   if(s.open){s.press=0;s.elapsed=0;if(seg.pads.length||seg.eye)g.fx?.('open',exit)}
 }
 const last=s.stage===map.trials.length-1
 const together=ps.every(p=>p.g&&Math.abs(p.y-exit.y)<.21&&Math.abs(p.x-exit.x)<(last?2.08:2.73)&&Math.abs(p.z)<(last?1.98:3.11))
 if(!s.open||!together){s.clear=0;return}
 if((s.clear+=dt)<(last?.48:.105))return
 if(last){
   if(seg.key==='B'){
     s.epoch++;s.flight=true;s.clear=0;g.players=pilots();g.fx?.('depart',g.players[0]);return
   }
   if(!s.falls)s.shards|=4
   s.win=true;g.fx?.('win',exit)
 }else{
   Object.assign(s,{stage:s.stage+1,open:false,press:0,charge:0,bossT:0,hits:0,elapsed:0,clear:0})
   g.fx?.('save',exit)
 }
}
export function advance(g,inputs,dt=fixed){
 if(!g.state.dead&&!g.state.win){
   g.t+=dt
   for(let j=0;j<2;j++){
     move(g,j,inputs[j],dt)
     if(inputs[j]?.call&&reel(g.players[1-j],g.players[j]))g.fx?.('save',g.players[j])
   }
 }
 team(g,dt)
}
