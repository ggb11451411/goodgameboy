const ggbT = globalThis.GGB?.t ?? (text => text);
// All combat runs in 1/120 s steps. Directions are relative to the local player's view.
const {sin,cos,atan2,hypot,min,max,PI}=Math
export const titles=[ggbT('第一局'),ggbT('第二局'),ggbT('第三局'),ggbT('第四局'),ggbT('决胜局')]
import {heroes,idOf} from './roster.js'
export const weapons=[1,0,2,3,4,5].map(i=>heroes[i].weapon)
const stats=()=>({hits:0,parries:0,blocks:0,avoids:0,whiffs:0})
const fresh=(hero,ai)=>({hero,k:heroes[hero].k,ai,weapon:heroes[hero].weapon,x:0,z:ai?-1.38:1.38,angle:ai?0:PI,dir:ai?0:1,hp:100,stamina:100,posture:0,rest:0,brace:0,action:null,pace:0,stride:0,lateral:0,forward:1,move:[0,0],buffer:null})
const timer=(kind,duration,dir=1)=>({kind,duration,t:0,dir})
export const separation=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const attacking=a=>a?.kind==='attack'&&!a.resolved
export const dodgeCost=32,rushCost=46
export const forward=([x,z])=>z>.32&&z>Math.abs(x)*.85
export const canRush=(f,slack=0)=>f.action?.kind==='dodge'&&f.action.dz>.64&&f.action.t<=.32+slack&&forward(f.move)
export const parryWindow=.16
// Only network bouts use this allowance. A host tell must travel out and a
// response back; a visitor's input has already spent one leg in transit.
export function transit(seconds){
 return Number.isFinite(seconds)&&seconds>.095?min(.65,seconds+.025):0
}
export function cueTime(a,visitor=false){
 return a.wind-a.t-(visitor?(a.travel||0):0)
}
export const fakeWindow=a=>a.training?.51:Math.min(.26,a.wind*.52)
export class Duel{
 constructor(knight,level,emit=()=>{},rng=Math.random,other,online=false){
  this.ids=[idOf(knight),idOf(other??(idOf(knight)===0?1:0))];this.online=online
  this.knight=knight;this.level=level;this.emit=emit;this.rng=rng
  this.wins=[0,0];this.tallies=[stats(),stats()];this.stats=this.tallies[0]
  this.round()
 }
 round(){
  this.index=this.wins[0]+this.wins[1]
  this.list=[fresh(this.ids[0],false),fresh(this.ids[1],true)]
  this.player=this.list[0];this.enemy=this.list[1]
  this.phase='intro';this.elapsed=0;this.stop=0;this.finish=null;this.winner=null
  this.ai={delay:.68,react:null,follow:false,orbit:this.rng()>.5?1:-1,next:0,last:-1,repeat:0,same:0,seenDir:-1,read:null,study:0}
  this.emit('intro',this.player,titles[this.index])
 }
 change(f,dir){
   if(![0,1,2].includes(dir)||dir===f.dir)return false
   const a=f.action
   f.dir=dir
   if(attacking(a)&&a.t<=fakeWindow(a)){
     f.action={...timer('feint',.122,a.dir),progress:a.t/a.wind,wind:a.wind}
     f.stamina=min(100,f.stamina+f.weapon.cost-14);f.rest=.54;f.buffer=null;this.emit('feint',f);return true
   }
   return false
 }
 command(kind,f=this.player,slack=0){
  if(this.phase!=='play'||!['attack','dodge'].includes(kind))return false
  if(kind==='dodge'&&canRush(f,slack)){
    if(f.stamina<rushCost-dodgeCost)return false
    const covered=f.weapon.evade*(1-cos(PI*min(1,f.action.t/.32)))*.5
    f.stamina-=rushCost-dodgeCost;f.rest=1.31;f.buffer=null
    const wind=.322+(this.online?transit(this.rtt)*(f.ai?.5:1):0)
    f.action={...timer('rush',wind+.548,f.dir),angle:f.angle,wind,distance:1.25-.62*covered,resolved:false}
    this.emit('rush',f);return true
  }
  if(this.start(f,kind))return true
  const a=f.action
  if(a&&a.duration-a.t<.135)f.buffer={kind,life:.142}
  return false
 }
 start(f,kind){
  if(f.action||!['attack','dodge'].includes(kind))return false
  f.buffer=null
  const cost=kind==='dodge'?dodgeCost:f.weapon.cost
  if(f.stamina<cost)return false
  f.stamina-=cost;f.rest=kind==='dodge'?.91:f.weapon.wind+f.weapon.recover+.115
  if(kind==='dodge'){
   let [dx,dz]=f.move
   if(hypot(dx,dz)<.18){dx=0;dz=-1}
   let n=hypot(dx,dz)
   f.action={...timer('dodge',f.k?.486:.425),dx:dx/n,dz:dz/n,angle:f.angle}
   this.emit('dodge',f);return true
  }
  const w=f.weapon,travel=this.online?transit(this.rtt)*(f.ai?.5:1):0
  const wind=w.wind+travel+(f.ai&&!this.online?[.154,.081,.026][this.level]:0)
  f.action={...timer('attack',wind+w.recover,f.dir),wind,travel,rule:w,angle:f.angle,resolved:false,whoosh:false}
  this.emit('wind',f,kind)
  return true
 }
 push(f,dx,dz,angle=f.angle){
   f.x+=sin(angle)*dz-cos(angle)*dx;f.z+=cos(angle)*dz+sin(angle)*dx
 }
 confine(){
   const [p,e]=this.list
   for(let i=0;i<3;i++){
     const d=separation(p,e)
     if(d<1.13){
       const v=(1.13-d)*.5,theta=d<.001?p.angle:atan2(e.x-p.x,e.z-p.z)
       this.push(p,0,-v,theta);this.push(e,0,v,theta)
     }
     for(let f of this.list){
       const r=hypot(f.x,f.z)
       if(r>4.38){f.x*=4.38/r;f.z*=4.38/r}
     }
   }
   for(let f of this.list){let other=f.ai?p:e;f.angle=atan2(other.x-f.x,other.z-f.z)}
 }
 interrupt(f,kind,duration,dir){
  f.action=timer(kind,duration,dir);f.buffer=null
  if(f.ai){this.ai.delay=duration+.065;this.ai.follow=false}
 }
 breakGuard(g,dir){
   g.posture=100;g.brace=1.77
   this.interrupt(g,'broken',1.365+(this.online?transit(this.rtt):0),dir)
   this.push(g,0,-.145);this.emit('break',g);this.stop=.093
 }
 shoulder(f,g){
   const a=f.action,b=g.action
   a.resolved=true
   // A committed attack always catches the charge. No parry or invulnerability.
   if(separation(f,g)>1.52||cos(f.angle-a.angle)<.79||b?.kind==='dodge'){
     this.tallies[+f.ai].whiffs++
     if(b?.kind==='dodge')this.tallies[+g.ai].avoids++
     this.emit('miss',f);return
   }
   if(attacking(b)){a.duration=max(a.duration,a.t+b.wind-b.t+.133);return}
   if(!b||b.kind==='block'){
     a.duration=a.wind+.284;this.breakGuard(g,a.dir)
   }else if(b.kind==='rush'&&!b.resolved){
     this.interrupt(g,'recoil',.51,b.dir);this.interrupt(f,'recoil',.51,a.dir)
     this.emit('clash',f);this.stop=.09
   }
 }
 impact(f,g){
   const a=f.action,b=g.action,d=separation(f,g),dir=a.dir,w=a.rule
   a.resolved=true
   const evade=b?.kind==='dodge'&&b.t>=.02&&b.t<=.307
   if(evade||d>w.range||cos(f.angle-a.angle)<.79){
     a.duration=a.wind+w.miss;a.missed=true
     this.tallies[+f.ai].whiffs++
     if(evade)this.tallies[+g.ai].avoids++
     this.emit(evade?'evade':'miss',f)
     if(f.ai)this.ai.delay=.14
     return
   }
   if(attacking(b)&&b.dir===dir&&b.t<=parryWindow+(b.tolerance||0)){
     g.posture=max(0,g.posture-42);g.stamina=min(100,g.stamina+9)
     this.interrupt(g,'parry',.203,dir)
     this.interrupt(f,'recoil',.946,dir)
     this.push(f,0,-.108)
     this.tallies[+g.ai].parries++
     if(g.ai&&!this.online){this.ai.follow=true;this.ai.delay=.264}
     this.emit('parry',g);this.stop=.109;return
   }
   if(!b&&g.dir===dir){
     a.blocked=true;this.interrupt(g,'block',.188,dir)
     this.push(g,0,f.k?-.128:-.061)
     a.duration=a.wind+(f.k?.501:.346)
     this.tallies[+g.ai].blocks++
     g.posture=min(100,g.posture+w.posture);g.brace=1.77
     if(g.posture>=100){this.breakGuard(g,dir);return}
     this.emit('block',g);this.stop=.058;return
   }
   if(b?.kind==='broken')g.posture=g.brace=0
   g.hp=max(0,g.hp-w.damage)
   this.tallies[+f.ai].hits++
   this.push(g,0,f.k?-.203:-.099)
   this.interrupt(g,'hurt',f.k?.303:.202,dir)
   if(g.ai&&this.rng()<[.16,.54,.72][this.level])this.ai.delay+=f.k?.292:.21
   this.emit('hit',f,w.damage);this.stop=f.k?.088:.053
   if(!g.hp){
     this.interrupt(g,'down',Infinity,dir)
     this.phase='ko';this.elapsed=0;this.winner=f
     this.wins[+f.ai]++
     for(let x of this.list){x.move=[0,0];x.stride=0;x.buffer=null}
     this.emit('ko',f)
   }
 }
 act(f,dt){
   let a=f.action
   f.rest=max(0,f.rest-dt);f.brace=max(0,f.brace-dt)
   if(!f.rest&&!a)f.stamina=min(100,f.stamina+dt*30)
   if(!f.brace&&a?.kind!=='broken')f.posture=max(0,f.posture-dt*22)
   if(a&&a.t>=a.duration){
     if(a.kind==='broken')f.posture=f.brace=0
     a=f.action=null
   }
   if(f.buffer){
     if(!a)this.start(f,f.buffer.kind)
     else if((f.buffer.life-=dt)<=0)f.buffer=null
   }
   a=f.action
   let [x,z]=f.move,n=hypot(x,z),walk=!a?min(1,n):0
   f.stride+=(walk-f.stride)*dt*20
   if(walk>.01){
     f.lateral=x/n;f.forward=z/n
     const speed=f.weapon.speed*(f.ai&&!this.online?.81:1)*(1-.16*max(0,-f.forward))
     f.pace+=speed*dt*walk*5.31
     this.push(f,f.lateral*walk*speed*.956*dt,f.forward*walk*speed*dt)
   }
   if(!a)return
   a.t+=dt
   if(a.kind==='dodge'){
     const speed=f.weapon.evade*PI/(2*.32)*max(0,sin(PI*min(1,a.t/.32)))
     this.push(f,dt*a.dx*speed,dt*a.dz*speed,a.angle)
   }else if(a.kind==='rush'&&!a.resolved){
     this.push(f,0,dt*a.distance*PI/(2*a.wind)*max(0,sin(PI*a.t/a.wind)),a.angle)
   }else if(attacking(a)){
     if(a.t<a.wind*.53)a.angle=f.angle
     let q=a.t/a.wind
     if(q>.45&&q<1)this.push(f,0,dt*a.rule.advance*PI/.55*.5*sin((q-.45)/.55*PI)/a.wind,a.angle)
     if(!a.whoosh&&q>.684){a.whoosh=true;this.emit('swing',f)}
   }
 }
 think(dt){
   let ai=this.ai,f=this.enemy,g=this.player,d=separation(f,g),level=this.level,rand=this.rng
   let a=f.action,b=g.action
   ai.delay-=dt;ai.next-=dt;ai.study-=dt
   if(b?.resolved&&b!==ai.read){
      ai.same=b.dir===ai.seenDir&&ai.study>0?ai.same+1:1
      ai.study=2.44;ai.seenDir=b.dir;ai.read=b
   }
   f.move=[0,0]
   if(a){
     if(a.charge&&a.t>.135){f.move=[0,1];this.command('dodge',f);return}
     if(a.fake&&a.t>=fakeWindow(a)*.85&&!a.resolved){
       this.change(f,(a.dir+1+Math.floor(rand()*2))%3)
       ai.delay=.155;ai.follow=true
     }
     return
   }
   if(f.stamina<f.weapon.cost){
     if(attacking(b)&&b.t>.21)this.change(f,b.dir)
     if(d<2.65)f.move=[ai.orbit*.2,-.64]
     return
   }
   if(b?.kind==='broken'&&d<=f.weapon.range+f.weapon.advance){this.start(f,'attack');return}
   if(b?.kind==='rush'&&!b.resolved&&b.t>[.36,.21,.153][level]&&d<2.4){this.start(f,'attack');return}
   const predict=ai.study>0&&ai.same>=2&&level>0
   if(predict)this.change(f,ai.seenDir)
   if(ai.next<=0){
     ai.orbit=rand()<.5?-1:1;ai.next=.49+rand()*1.06
     if(!predict&&!b&&rand()<.55)this.change(f,Math.floor(rand()*3))
   }
   const reach=f.weapon.range+f.weapon.advance
   if(attacking(b)&&d<g.weapon.range+g.weapon.advance+.34){
     if(ai.react!==b){
       ai.react=b;ai.roll=rand()*(predict&&b.dir===ai.seenDir?.33:1);ai.reaction=([.29,.19,.128][level]+rand()*.114)*(predict?.78:1)
     }
     if(b.t<ai.reaction&&(predict||ai.roll<[.14,.36,.62][level]))return
     if(b.t>=ai.reaction){
       if(ai.roll<[.145,.342,.565][level]){
         this.change(f,b.dir)
         if(ai.roll<[.008,.088,.192][level]&&b.wind-b.t<.136&&d<reach)this.start(f,'attack')
         return
       }
       if(ai.roll>1-[.022,.072,.136][level]&&d<2.21&&b.wind-b.t<.237){
          f.move=[ai.orbit,-.33];this.start(f,'dodge');ai.delay=.509;return
       }
     }
   }
   if(ai.delay<=0&&ai.follow){
     ai.follow=false
     if(d<reach){this.start(f,'attack');ai.delay=.94+rand()*.46;return}
   }
   // A repeated tell encourages patience. Changing sides or feinting defeats the read.
   if(predict&&ai.study>1.577&&!ai.follow&&!b?.missed&&b?.kind!=='recoil'&&d<reach){
     if(f.k&&d<1.987&&!attacking(b))f.move=[ai.orbit*.18,-.63]
     return
   }
   if(d>reach-.12){f.move=[ai.orbit*.18,d>reach+.32?1:.81];return}
   if(ai.delay>0){
     let ideal=f.weapon.range-.2
     f.move=[ai.orbit*.48,max(-.51,min(.45,(d-ideal)*1.48))];return
   }
   if(level>0&&b?.missed&&b.duration-b.t>.39){
     this.change(f,(g.dir+1)%3);this.start(f,'attack');ai.delay=1.18;return
   }
   if(!b&&level>0&&d<2.5&&f.stamina>=rushCost+f.weapon.cost&&rand()<(g.posture>30?.31:.091)){
     f.move=[0,1];this.start(f,'dodge');f.action.charge=true;ai.delay=.97;return
   }
   let dir=Math.floor(rand()*3)
   if(dir===g.dir&&rand()<[.1,.43,.67][level])dir=(dir+1)%3
   if(dir===ai.last&&ai.repeat>0)dir=(dir+1)%3
   ai.repeat=dir===ai.last?ai.repeat+1:0;ai.last=dir
   this.change(f,dir)
   this.start(f,'attack')
   if(rand()<[0,.114,.269][level])f.action.fake=true
   ai.delay=f.action.duration+[.682,.346,.178][level]+rand()*[.68,.38,.22][level]
 }
 decide(execute){
  if(this.phase!=='choice'&&!(this.phase==='ko'&&this.winner?.ai))return
  this.phase='end';this.elapsed=0;this.finish=execute?'execute':'mercy'
  const w=this.winner
  w.action=execute?{...timer('execute',1.57,1),wind:w.k?.91:.715}:timer('mercy',.48)
  this.emit(this.finish,w)
 }
 aftermath(dt){
   const w=this.winner,l=w.ai?this.player:this.enemy
   if(w.action&&(w.action.t+=dt)>w.action.duration&&this.phase==='ko')w.action=null
   l.action.t+=dt
   if(this.phase==='ko'){
     let d=separation(w,l)
     if(d>1.29)this.push(w,0,min(dt*1.95,d-1.29))
     if(this.elapsed>1.015){
       if(w.ai&&!this.online)this.decide(this.rng()<.56)
       else{this.phase='choice';this.elapsed=0;this.emit('choice',w)}
     }
   }else if(this.phase==='choice'&&this.online&&this.elapsed>=8){
     this.decide(false)
   }else if(this.phase==='end'){
     if(this.finish==='execute'&&this.elapsed>w.action.wind&&l.action.kind==='down'){
       l.action=timer('fallen',Infinity);this.emit('finish',w);this.stop=.094
     }
     if(this.finish==='mercy'&&this.elapsed<.44)this.push(w,0,-dt*.59)
     if(this.elapsed>w.action.duration){
       this.phase='salute';this.elapsed=0
       w.action=timer('bow',w.k?2.51:2.83)
       this.emit('bow',w)
     }
   }else if(this.phase==='salute'){
     if(this.elapsed<.44)this.push(w,0,-dt*.77*sin(PI*this.elapsed/.44))
     if(w.hero===1&&this.elapsed>.9&&!w.action.sheathed){w.action.sheathed=true;this.emit('sheathe',w)}
     if(this.elapsed>w.action.duration){this.phase='result';this.elapsed=0;this.emit('result',w)}
   }else if(this.phase==='result'&&this.elapsed>1.19){
     if(this.wins.includes(3)){this.phase='summary';this.emit('summary',w)}
     else this.round()
   }
 }
 update(dt){
   if(this.stop>0){this.stop-=dt;return}
   this.elapsed+=dt
   if(this.phase==='summary')return
   if(this.phase==='intro'){
     if(this.elapsed>=(this.online?3:1.52)){this.phase='play';this.elapsed=0;this.emit('begin',this.player)}
     return
   }
   if(this.phase!=='play'){this.aftermath(dt);return}
   if(!this.online)this.think(dt)
   for(let f of this.list)this.act(f,dt)
   this.confine()
   const ready=this.list.filter(f=>attacking(f.action)&&f.action.t>=f.action.wind)
   if(ready.length===2&&separation(...ready)<min(...ready.map(f=>f.weapon.range))){
     for(let f of ready){this.interrupt(f,'recoil',.415,f.action.dir);this.push(f,0,-.105)}
     this.emit('clash',this.player);this.stop=.083
   }else for(let f of ready){
     if(this.phase==='play'&&attacking(f.action))this.impact(f,f.ai?this.player:this.enemy)
   }
   for(let f of this.list){
     const a=f.action
     if(this.phase==='play'&&a?.kind==='rush'&&!a.resolved&&a.t>=a.wind)this.shoulder(f,f.ai?this.player:this.enemy)
   }
   this.confine()
 }
}
