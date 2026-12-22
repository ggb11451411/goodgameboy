import {carry} from './trials.js?v=bond3'
import {pilots} from './flight.js?v=bond3'
import {spawn,move,team,fixed,die} from './oath.js?v=bond3'
import {clamp} from './campaign.js?v=bond3'
const coords=['x','y','z','u','v','w','angle']
const q=x=>Math.round(x*1000)/1000
const encode=(p,t)=>[Math.floor(t),...coords.map(k=>q(p[k])),+p.g,+p.skill,p.down||0,p.call,0,+!!p.shield]
const valid=a=>Array.isArray(a)&&a.length===14&&a.every(Number.isFinite)&&Math.abs(a[1])<256&&Math.abs(a[3])<50&&Math.abs(a[2])<50
const decode=a=>({x:a[1],y:a[2],z:a[3],u:a[4],v:a[5],w:a[6],angle:a[7],g:!!a[8],skill:!!a[9],down:a[10],call:a[11],shield:a[13]})
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export class Trail{
 constructor(){this.frames=[];this.delta=65;this.jitter=0;this.last=-1;this.sent=-1;this.offset=Infinity}
 push(samples,now){
   if(!Array.isArray(samples)||!samples.length||samples.length>10||!samples.every(valid))return false
   const stamp=samples.at(-1)[0]
   if(stamp<=this.sent)return false
   if(this.last>=0){
     const diff=now-this.last
     if(diff<660){
       this.delta+=.22*(diff-this.delta)
       this.jitter+=.23*(Math.abs(diff-this.delta)-this.jitter)
     }
   }
   this.offset=Math.min(now-stamp,this.offset+1)
   for(const a of samples){
     if(a[0]>this.sent&&a[0]<=stamp){this.frames.push({t:a[0],p:decode(a)});this.sent=a[0]}
   }
   this.frames=this.frames.slice(-18)
   this.last=now
   return true
 }
 show(p,now,dt,flight=false){
   if(!this.frames.length)return
   // Render a short distance behind the best observed clock. Even a relay
   // packet can contain several distinct points of a fast jump or air dash.
   const delay=clamp(this.delta*.77+this.jitter*.8,34,170)
   const t=now-this.offset-delay
   this.play=Math.max(this.play??t,t)
   while(this.frames.length>1&&this.frames[1].t<=this.play)this.frames.shift()
   const [a,b]=this.frames
   let target={...a.p}
   if(b){
     const f=clamp((this.play-a.t)/(b.t-a.t),0,1)
     for(const k of coords)target[k]+=f*(k==='angle'?turn(a.p[k],b.p[k]):b.p[k]-a.p[k])
     if(f>.5)for(const k of ['g','down','call','skill','shield'])target[k]=b.p[k]
   }else if(!target.down){
     const lead=Math.min(target.skill?.035:.076,Math.max(0,this.play-a.t)*.001)
     target.x+=lead*target.u
     if(flight)target.y-=lead*target.w
     else target.z+=lead*target.w
     if(!flight&&!target.g)target.y+=lead*(target.v-12*lead)
   }
   const dx=target.x-p.x,dy=target.y-p.y,dz=target.z-p.z
   const speed=target.skill?24:Math.max(11,Math.hypot(target.u,target.v,target.w)+3)
   const k=Math.min(1-Math.exp(-dt*41),Math.min(.44,speed*dt)/Math.max(.001,Math.hypot(dx,dy,dz)))
   p.x+=dx*k;p.y+=dy*k;p.z+=dz*k;p.angle+=turn(p.angle,target.angle)*Math.min(1,dt*23)
   for(const key of ['u','v','w','g','down','call','skill','shield'])p[key]=target[key]
 }
}
const numeric=['airT','ring','score','miss','stage','press','elapsed','charge','hits','bossT','strain','sail','left','right','dead','epoch','falls','shards','clear']
function sane(s,map){
 return s&&(s.pattern==null||Number.isInteger(s.pattern)&&s.pattern>=0&&s.pattern<=5)&&
  (s.targets==null||Array.isArray(s.targets)&&s.targets.length===2&&s.targets.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(v=>Number.isFinite(v)&&Math.abs(v)<7)))&&
  Number.isInteger(s.miss)&&s.miss<=3&&numeric.every(k=>Number.isFinite(s[k])&&s[k]>=0)&&Number.isInteger(s.stage)&&s.stage<map.trials.length&&
  Number.isSafeInteger(s.epoch)&&Number.isInteger(s.hits)&&s.hits<=5&&typeof s.open==='boolean'&&typeof s.win==='boolean'&&
  typeof s.flight==='boolean'&&s.sail<=1&&['','reset','chain','fall','wind','strike','ruin'].includes(s.death)
}
// Both players simulate their own body immediately. Only the host settles
// gates, shared deaths, mission progress and victory. Epochs fence old packets.
export class Pair{
 constructor(g,role,run){
   this.g=g;g.network=true;this.role=role;this.run=run;this.reset()
 }
 reset(){
   this.epoch=this.g.state.epoch;this.frames=[];this.track=new Trail()
   this.ready=false;this.lastWorld=-1;this.lastPing=0;this.hostClock=null;this.paused=false
 }
 sample(now){
   const frame=encode(this.g.players[this.role],now)
   if(!this.frames.length||frame[0]-this.frames.at(-1)[0]>=25)this.frames.push(frame)
   if(this.frames.length>9)this.frames.shift()
 }
 packet(now,paused){
   this.sample(now)
   const {g,role}=this
   return {bond:2,edition:3,run:this.run,n:g.map.n,epoch:g.state.epoch,frames:this.frames,
      paused,world:role?undefined:{s:{...g.state},t:q(g.t)}}
 }
 receive(data,now,latency=0){
   if(data.run!==this.run||data.n!==this.g.map.n||!Number.isSafeInteger(data.epoch)||data.epoch<this.epoch)return
   const {g,role}=this
   if(role){
     const a=data.world
     if(!a||!sane(a.s,g.map)||a.s.epoch!==data.epoch||!Number.isFinite(a.t)||a.t<0)return
     const old=g.state,stamp=data.frames?.at(-1)?.[0]
     if(!Number.isFinite(stamp)||data.epoch===this.epoch&&stamp<=this.lastWorld)return
     g.state={...a.s}
     carry(g,old,g.state,true)
     if(data.epoch!==this.epoch){
       this.reset()
       g.players=g.state.flight?pilots():[0,1].map(i=>spawn(g.map,g.state.stage,i))
       g.fx?.(g.state.flight&&!old.flight?'depart':'back',g.players[1]);g.t=a.t
     }else{
       if(g.state.score>old.score)g.fx?.('gate',g.players[1])
       if(!old.dead&&g.state.dead)g.fx?.('die',g.players[1])
       if(!old.win&&g.state.win)g.fx?.('win',g.players[1])
       if(old.stage!==g.state.stage)g.fx?.('save',g.players[1])
       if(old.hits<g.state.hits)g.fx?.(g.map.trials[g.state.stage].eye?'pierce':'toll',g.players[1])
       else if(!old.open&&g.state.open)g.fx?.('open',g.players[1])
       if(old.shards!==g.state.shards&&!g.state.win)g.fx?.('collect',g.players[1])
     }
     this.lastWorld=stamp;this.hostClock={now,t:a.t+Math.min(.17,latency*.0005)}
   }else if(data.epoch!==this.epoch)return
   this.paused=!!data.paused
   if(this.track.push(data.frames,now)){
     this.ready=true
     // Death is latched until the next epoch. Do not wait for interpolation.
     const code=data.frames.at(-1)[10]
     if(!role&&!g.state.flight&&(code===1||code===2))die(g,code===1?'fall':'strike')
   }
 }
 update(input,now,dt=fixed){
   const {g,role}=this,me=g.players[role],other=g.players[1-role]
   if(!g.state.dead&&!g.state.win){
     const drift=this.hostClock?this.hostClock.t+(now-this.hostClock.now)/1000-g.t:0
     g.t+=dt*(1+clamp(drift*.98,-.13,.13))
     if(role&&g.state.flight)g.state.airT+=dt
     else if(role&&g.state.bossT>0&&!g.state.open)g.state.bossT+=dt
     this.track.show(other,now,dt,g.state.flight)
     move(g,role,input,dt)
     if(other.call!==this.lastPing){this.lastPing=other.call;g.fx?.('ping',other)}
     if(input.call)g.fx?.('ping',me)
   }
   if(!role){
     if(input.reset)die(g)
     team(g,dt)
     if(this.epoch!==g.state.epoch)this.reset()
   }
   this.sample(now)
 }
}
