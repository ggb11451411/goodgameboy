// One simulation, two views. Only the host advances the clock or computes a hit.
import {Duel,titles,transit,cueTime,parryWindow,fakeWindow,forward,canRush,dodgeCost,rushCost} from './duel.js'
import {heroes} from './roster.js'
const n=(x,a=-100,b=100)=>Number.isFinite(x)?Math.min(b,Math.max(a,x)):0
const q=x=>Math.round(x*1000)/1000
const axis=x=>q(n(x,-1,1))
export const moves=v=>Array.isArray(v)?[axis(v[0]),axis(v[1])]:[0,0]
const dir=d=>[0,1,2].includes(d)?2-d:1
const phases=['intro','play','ko','choice','end','salute','result','summary']
const kinds=['attack','feint','dodge','recoil','parry','block','hurt','down','fallen','execute','mercy','bow','rush','broken']
const sounds=['intro','begin','hit','swing','wind','parry','clash','block','dodge','miss','evade','feint','ko','choice','mercy','execute','finish','bow','sheathe','result','summary','rush','break']
function encode(f){
 const a=f.action
 return [q(f.x),q(f.z),q(f.angle),f.dir,f.hp,q(f.pace),q(f.stride),q(f.lateral),q(f.forward),
   !a?null:[kinds.indexOf(a.kind),q(a.t),isFinite(a.duration)?q(a.duration):0,a.dir,q(a.wind||0),q(a.dx||0),q(a.dz||0),q(a.progress||0),+!!a.resolved,+!!a.blocked,+!!a.missed,q(a.travel||0)],q(f.stamina),q(f.posture)]
}
export function snapshot(d,log,ack){
 const {hits,parries,blocks}=d.tallies[1]
 return {ids:d.ids,phase:d.phase,t:q(d.elapsed),index:d.index,w:d.wins.slice(),winner:d.winner?+d.winner.ai:-1,
         stats:[hits,parries,blocks],actors:d.list.map(encode),log:log.slice(-20),ack}
}
function reflect(f,s){
 const [x,z,ang,side,hp,pace,stride,lateral,forward,a,stamina,posture]=s
 f.goal=[n(x),n(z),n(ang)]
 if(!f.smoothed||Math.hypot(f.x-x,f.z-z)>1.1){[f.x,f.z,f.angle]=f.goal;f.smoothed=true}
 Object.assign(f,{dir:dir(side),hp:n(hp,0,100),stamina:n(stamina,0,100),posture:n(posture,0,100),pace:n(pace,0,1e9),stride:n(stride),lateral:n(lateral),forward:n(forward)})
 if(!Array.isArray(a)){f.action=null;return}
 const kind=kinds[a[0]]
 if(!kind)return
 if(f.action?.kind!==kind||a[1]<f.action.stamp-.015)f.action={kind}
 Object.assign(f.action,{stamp:n(a[1]),t:n(a[1]),duration:n(a[2])||Infinity,dir:dir(a[3]),wind:n(a[4]),
   dx:n(a[5]),dz:n(a[6]),progress:n(a[7]),resolved:!!a[8],blocked:!!a[9],missed:!!a[10],travel:n(a[11],0,.65),rule:kind==='attack'?f.weapon:null})
}
export class Challenger{
 constructor(clock=()=>performance.now()){this.clock=clock;this.commands=[];this.next=0;this.seen=0;this.vector=[0,0]}
 send(cmd,value,d,rtt=0){
   if(this.commands.length>=24)return
   const seq=++this.next
   // Preserve the local tap pair even if both inputs arrive in a single relay poll.
   let pair=0
   if(cmd==='dodge'&&forward(this.vector)){
     const time=this.clock()
     if(this.tap&&time-this.tap.time<=320)pair=this.tap.seq
     this.tap=pair?null:{seq,time}
   }else if(cmd!=='dir')this.tap=null
   this.commands.push([seq,cmd,value,moves(this.vector),pair])
   if(!d||d.phase!=='play')return
   // Anticipate our own pose, never a hit, health change or a remote action.
   // The next acknowledged snapshot always supersedes this animation.
   const f=d.player,a=f.action
   if(cmd==='dir'){
     f.dir=value
     if(a?.kind==='attack'&&!a.resolved&&a.dir!==value&&a.t<=fakeWindow(a))
       this.local={seq,action:{kind:'feint',duration:.122,dir:a.dir,t:0,wind:a.wind,progress:a.t/a.wind}}
   }else if(!a&&cmd==='attack'&&f.stamina>=f.weapon.cost){
     const wind=f.weapon.wind+.5*transit(rtt)
     this.local={seq,action:{kind:'attack',t:0,dir:f.dir,wind,rule:f.weapon,duration:wind+f.weapon.recover}}
   }else if(cmd==='dodge'&&pair&&a?.kind==='dodge'&&a.dz>.64&&forward(this.vector)&&f.stamina>=(this.local?rushCost:rushCost-dodgeCost)){
     const wind=.322+.5*transit(rtt)
     this.local={seq,action:{kind:'rush',t:0,dir:f.dir,wind,duration:wind+.548}}
   }else if(!a&&cmd==='dodge'&&f.stamina>=dodgeCost){
     const [x,y]=moves(this.vector),len=Math.hypot(x,y)
     this.local={seq,action:{kind:'dodge',t:0,dir:f.dir,dx:len>.18?x/len:0,dz:len>.18?y/len:-1,duration:f.k?.486:.425}}
   }
   if(this.local)f.action=this.local.action
 }
 apply(d,frame,signal){
   if(!phases.includes(frame.phase)||!Array.isArray(frame.actors)||!frame.actors.every(Array.isArray)||frame.actors.length!==2)return
   if(!Array.isArray(frame.stats)||!Array.isArray(frame.w)||!Array.isArray(frame.log))return
   if(frame.index!==d.index||frame.phase!=='play')this.tap=null
   if(frame.index!==d.index){d.list.forEach(f=>f.smoothed=false)}
   this.commands=this.commands.filter(([i])=>i>frame.ack)
   d.phase=frame.phase;d.elapsed=n(frame.t,0,1e7);d.index=n(frame.index,0,4)
   d.wins=[n(frame.w[1],0,3),n(frame.w[0],0,3)]
   d.stats={hits:n(frame.stats[0],0,1e6),parries:n(frame.stats[1],0,1e6),blocks:n(frame.stats[2],0,1e6)}
   d.winner=d.list[1-frame.winner]||null
   if(this.local){
     if(d.player.action===this.local.action)d.player.action=null
     if(frame.ack>=this.local.seq||d.phase!=='play')this.local=null
   }
   reflect(d.player,frame.actors[1]);reflect(d.enemy,frame.actors[0])
   if(this.local&&!['hurt','recoil','parry','block','broken'].includes(d.player.action?.kind))
     d.player.action=this.local.action
   else this.local=null
   if(['intro','play'].includes(d.phase)){
     for(const [,cmd,value] of this.commands)if(cmd==='dir')d.player.dir=value
   }
   for(let item of frame.log){
     if(!Array.isArray(item))continue
     const [i,s,seat,v]=item
     if(i<=this.seen||!sounds.includes(s))continue
     this.seen=i
     signal(s,d.list[1-seat]||d.player,s==='intro'?titles[d.index]:n(v))
   }
 }
 display(d,dt){
   for(const f of d.list){
     if(!f.goal)continue
     const v=1-Math.exp(-dt*38),[x,z,a]=f.goal
     f.x+=(x-f.x)*v;f.z+=(z-f.z)*v;f.angle+=Math.atan2(Math.sin(a-f.angle),Math.cos(a-f.angle))*v
     const u=f.action
     if(u&&u===this.local?.action){
       u.t=Math.min(u.t+dt,u.kind==='attack'?u.wind*.65:u.duration*.88)
     }else if(u)u.t=Math.min(u.stamp+.107,u.t+dt,u.kind==='attack'&&!u.resolved?u.wind:u.duration)
   }
 }
}
export class Referee{
 constructor(self,other,signal){
   this.log=[];this.seq=0;this.ack=0
   this.duel=new Duel(self,1,(s,f,v)=>{
     this.log.push([++this.seq,s,+f.ai,v]);if(this.log.length>20)this.log.shift()
     signal(s,f,v)
   },Math.random,other,true)
 }
 pack(){return snapshot(this.duel,this.log,this.ack)}
 receive(cmds,vector){
   const d=this.duel,f=d.enemy
   if(!Array.isArray(cmds))return
   for(const a of cmds.slice(0,24)){
     if(!Array.isArray(a)||a[0]!==this.ack+1)continue
     this.ack=a[0];const [,cmd,value,at,pair]=a
     if(cmd==='choice'&&d.phase==='choice'&&d.winner===f)d.decide(value===true)
     if(d.phase!=='play'&&d.phase!=='intro')continue
     if(cmd==='dir')d.change(f,dir(value))
     if(cmd==='attack'||cmd==='dodge'){
       f.move=moves(at)
       const tell=d.player.action
       // The host is authoritative. Extra time is bounded, applies only to the same
       // ongoing forward dodge, and cannot undo hits or resurrect a completed action.
       if(cmd==='dodge'&&pair!==undefined){
         if(pair===0){
           if(f.action?.kind!=='dodge'&&d.command(cmd,f))f.action.inputSeq=a[0]
         }else{
           const slack=Math.min(.14,.35*transit(d.rtt))
           if(pair===f.action?.inputSeq&&canRush(f,slack))d.command(cmd,f,slack)
         }
         continue
       }
       if(d.command(cmd,f)&&cmd==='attack'&&tell?.kind==='attack'&&tell.travel>0&&
          !tell.resolved&&tell.dir===f.dir&&cueTime(tell)<=parryWindow+.075){
         // Small allowance for a response that arrived before its predicted slot.
         f.action.tolerance=Math.min(.075,tell.travel*.2)
       }
     }
   }
   f.move=d.phase==='play'?moves(vector):[0,0]
 }
}
export function mirror(frame){
 if(!frame?.ids||!heroes[frame.ids[0]]||!heroes[frame.ids[1]])return null
 return new Duel(frame.ids[1],1,()=>{},Math.random,frame.ids[0],true)
}
