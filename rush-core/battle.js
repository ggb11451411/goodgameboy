import {clamp,rng,makeCourse,WPN,ALLY,names} from './mission.js'
import {lane,center,muzzle,escortX,launch,advanceShells} from './lanes.js?v=ir3'
const abs=Math.abs,min=Math.min,max=Math.max
export class Run{
 constructor(tank,level,mods=[0,0,0],emit=()=>{},en=false,seed=0){
  this.tank=tank;this.level=level;this.mods=mods;this.en=+en;this.event=emit
  this.rand=rng(527+level*233+seed);this.diff=level<12?level:12+(level-12)*1.75
  this.x=0;this.target=0;this.speed=tank?23:19;this.vx=0;this.dist=0;this.distVis=0;this.uid=0;this.time=0
  this.hp=tank?120+mods[0]*10:2+mods[0];this.max=tank?this.hp:99;this.power=tank?1:this.hp
  this.kills=0;this.combo=0;this.chain=0;this.peak=0;this.score=0;this.opened=0;this.gates=0;this.earned=0
  this.gun=0;this.energy=40;this.ult=0;this.burst=0;this.cd=0;this.iceCd=.53;this.fire=0;
  this.shells=[];this.strike=[];this.items=[];this.allies=[0,0,0];this.assistCD=[0,0,0];this.shield=0;this.cold=0
  this.mode='run';this.boss=null;this.weaponLv=1;this.lastGate=-1
  makeCourse(this)
 }
 get rank(){return this.power>=35?2:this.power>=10?1:0}
 get damage(){return (1+this.mods[1]*.085)*(this.tank?11+this.power*.245:9+Math.pow(this.hp,.59)*1.62)*(this.ult>0?1.55:1)}
 get interval(){return (this.tank?.162-min(70,this.power)*.00075:[.14,.085,.27,.28,.33][this.gun])*(this.ult>0?.67:1)}
 get foe(){return this.level%3+(this.tank?3:0)}
 get bossName(){return names[this.foe][this.en]}
 get cap(){return this.tank?165:161}
 get ability(){return this.tank?(this.en?'LANE SALVO':'单道轰炸'):(this.en?'BLIZZARD':'寒冰箭雨')}
 tr(c,e){return this.en?e:c}
 emit(k,o){this.event(k,o)}
 pop(t,x,z,color='#ffe474',big=false){this.emit('pop',{t,x,z,color,big})}
 admit(){while(this.cursor<this.items.length&&this.items[this.cursor].z-this.dist<=this.cap){
   const a=this.items[this.cursor++];a.z-=this.dist;this.active.push(a)
 }}
 gain(n){this.energy=min(100,this.energy+n*(1+.08*this.mods[2]))}
 use(){
  if(this.energy<99.99||this.mode!=='run')return false
  this.energy=0;this.ult=3.6+this.mods[2]*.22;this.emit('cast',{ice:!this.tank,x:this.x});this.burst=this.tank?7:3
  if(!this.tank){this.cold=this.ult;for(let a of this.active)if(a.type==='mob')a.frost=this.cold}
  this.pop(this.ability,this.x,21,'#adfaff',true)
  return true
 }
 lose(n,hard=false){
  if(this.mode!=='run'||this.shield>0&&!hard)return
  n=Math.ceil(n);this.hp=max(0,this.hp-n);this.shield=hard?.44:(this.tank?.266:.34);this.combo=0
  if(!this.tank)this.power=this.hp
  this.emit('hurt',{n});this.pop('−'+n,this.x,7,'#ff8268',true)
  if(this.hp<=0)this.end(false)
 }
 end(win){
  if(this.mode!=='run')return
  this.mode=win?'won':'lost'
  this.score+=win?Math.round((300+this.level*25)+this.hp*4):0
  this.earned=Math.floor(this.kills/(this.tank?24:6)+this.opened*4+this.gates/(this.tank?6:2)+(win?36:0))
  this.emit('end',{win})
 }
 cross(a){
  if(!a.alive||this.lastGate===a.group)return
  if(abs(this.x-a.x)>a.w*.5+.0001)return
  this.lastGate=a.group
  a.alive=false
  let n=a.n
  if(a.kind==='x')n=this.hp
  if(a.kind==='/')n=-Math.ceil(this.hp/2)
  if(a.kind==='!')n=a.lock<=0?16:-8
  if(this.tank){
   let old=this.power;this.power=clamp(old+n,1,200)
   if(a.rail&&!a.hot)this.hp=min(this.max,this.hp+2)
   if(n<0)this.lose(8,true)
   if(old<10&&this.power>=10||old<35&&this.power>=35){
    this.emit('evolve',{rank:this.rank,x:this.x});this.pop(this.rank===1?this.tr('双管重坦','TWIN TURRET'):this.tr('四联主炮','QUAD CANNON'),this.x,16,'#ffeb8b',true)
   }
  }else{
   if(n<0)this.lose(-n,true)
   else {this.hp=min(99,this.hp+n);this.power=this.hp}
  }
  if(n>0){this.score+=5;this.gates++;this.gain(a.rail?1:5)}
  if(n>0||this.tank)this.pop((n>0?'+':'')+n,this.x,6,n<0?'#ff7354':a.hot?'#ffbf52':'#bcfaff',!a.rail)
  this.emit('pass',{x:a.x,w:a.w,n,hot:a.hot})
 }
 hit(a,d,src=0){
  if(!a?.alive||d<=0||this.mode!=='run')return
  if(a.type==='boss'&&a.elapsed<.68)return
  if(a.type==='gate'){
   if(a.lock>0){a.lock-=d;a.hit=.1;if(a.lock<=0){this.emit('reward',{x:a.x,z:a.z,lock:true});this.pop('+16',a.x,a.z,'#89f2ff')}}
   return
  }
  const before=a.hp
  a.hp-=d;a.hit=.075
  if(a.type==='wall'&&Math.ceil(before/a.max*10)!==Math.ceil(a.hp/a.max*10))this.emit('chips',a)
  if(a.hp>0){
   if(a.type==='mob'&&src===2)a.frost=1.2
   return
  }
  a.alive=false
  if(a.type==='mob'){
   this.kills++;this.combo++;this.chain=1.4;this.peak=max(this.combo,this.peak)
   this.score+=(a.elite?15:4)+min(10,this.combo/10|0)
   this.gain(this.tank?.19:1.05)
   this.emit('kill',a)
  }else if(a.type==='box'||a.type==='wall'){
   this.opened++;this.score+=100;this.gain(12)
   if(a.type==='box'){
    this.weaponLv=this.gun===a.gun?min(4,this.weaponLv+1):1
    this.gun=a.gun
    this.pop(WPN[a.gun][this.en]+' Lv.'+this.weaponLv,a.x,max(15,a.z-8),'#ffdb5c',true)
   }else{
    this.allies[a.unit]++;this.power=min(200,this.power+6);this.hp=min(this.max,this.hp+14)
    this.pop(ALLY[a.unit][this.en]+' +1',a.x,max(19,a.z-12),'#ffed8b',true)
   }
   this.emit('reward',a)
  }else if(a.type==='drum'){
   this.explode(a.x,a.z,24,170+this.diff*12,0)
  }else if(a.type==='boss'){this.emit('boom',{x:a.x,z:a.z,r:33});this.score+=500;this.end(true)}
 }
 explode(x,z,r,d,src=0){
  this.emit('boom',{x,z,r,ice:src===2,salvo:this.tank&&src===3})
  for(let a of this.active){
   if(!a.alive||a.type==='gate'||a.type==='block'||abs(a.z-z)>r)continue
   if(this.tank&&lane(a.x)!==lane(x))continue
   if((a.x-x)**2+(a.z-z)**2<r*r)this.hit(a,a.type==='wall'||a.type==='box'?d*.4:d,src)
  }
 }
 // Only the Deadshift squad has assisted aim.
 aim(x,side=false,main=false){
  let best=null,b=1e6
  for(let a of this.active){
   if(!a.alive||a.z>111||a.z<-1||a.type==='block'||(a.type==='gate'&&!(a.lock>0)))continue
   let dx=abs(x-a.x),m=a.type==='mob',boss=a.type==='boss',crate=a.type==='box'||a.type==='wall'||a.type==='gate'
   if(side&&crate)continue
   if(!boss){
    const range=m?(side?36:53):(a.type==='drum'?52:70)
    if(a.z>range)continue
   }
   let d
   if(boss){if(dx>21&&!side)continue;d=61+dx*.27}
   else if(crate){
    if(dx>(a.w*.5+3))continue
    d=(main?-64:15)+a.z*.19
   }else{
    if(!side&&m&&dx>14+max(0,(28-a.z)*.88))continue
    d=a.z*.66+dx*(side?.7:1.45)-(a.type==='drum'&&dx<11?34:0)
    if(a.z<16&&dx<9)d-=45
   }
   if(d<b){b=d;best=a}
  }
  return best
 }
 projectile(x,origin,d,kind,side=false,main=false){
  const a=this.aim(x,side,main)
  let tx=a?a.x:x,tz=a?a.z:56
  this.emit('beam',{x,origin,tx,tz,kind,target:a})
  if(!a)return
  if((a.type==='wall'||a.type==='box'||a.type==='gate')&&!main)d*=.32
  if(a.type==='boss'&&abs(this.x-a.x)>21)d*=.48
  if(kind===4){
    this.hit(a,d)
    this.explode(tx,tz,14,d*.63)
  }else if(kind===3||kind===5){
    let num=0;this.hit(a,d,kind===5?2:0)
    for(let e of this.active){
     if(e!==a&&e.alive&&e.type==='mob'&&abs(e.x-tx)<(kind===5?6:4)&&e.z<67&&e.z>tz-5){
      this.hit(e,d*.85,kind===5?2:0);if(++num>=6)break
     }
    }
  }else this.hit(a,d)
 }
 fireVolley(){
  this.fire=.1;let d=this.damage
  if(!this.tank){
   let kind=this.gun,boost=1+(this.weaponLv-1)*.23
   this.projectile(this.x,0,d*[1,1,2.5,3.3,2.65][kind]*boost,kind,false,true)
   if(kind===2)for(let j of [-2,-1,1,2])this.projectile(this.x+j*4,0,d*1.22*boost,kind)
   let n=min(8,Math.floor(this.hp/3))
   for(let i=0;i<n;i++){
    let x=clamp(this.x+(i%2?1:-1)*(5+4*(i>>1)),-46,46)
    this.projectile(x,-1-(i>>1)*1.5,d*(kind===1?.37:kind===0?.58:1.02),kind===3&&i===0?3:0,i%3===2)
   }
  }else{
   let count=[1,2,4][this.rank]
   for(let i=0;i<count;i++){
    const x=muzzle(this.x,(i-(count-1)/2)*3.8)
    launch(this,x,6,d*(i?.67:1),i===0)
   }
  }
  this.emit('shot',{g:this.tank?1:this.gun===3?2:this.gun===4?1:0})
 }
 // All telegraphs are resolved against the player's actual centre at impact.
 bossStart(){
  this.dist=this.finish;this.shells.length=0
  let hp=(this.tank?13000:8450)*(1+this.diff*.167)
  this.boss={type:'boss',alive:true,x:0,orig:0,z:85,r:15,hp,max:hp,hit:0,t:6+this.foe%3,elapsed:0,next:1.25,step:0}
  this.active=this.active.filter(a=>a.type==='mob'&&a.alive&&a.z>0)
  this.active.push(this.boss);this.emit('boss',this.boss)
 }
 warn(x,w,delay,kind){
  this.strike.push({x,w,left:delay,duration:delay,kind})
 }
 bossUpdate(dt){
  const a=this.boss
  a.elapsed+=dt
  let q=a.hp<a.max*.45,spd=q?1.25:1,k=this.foe
  a.z=max(49,a.z-22*dt)
  if(this.tank){
   // Stay in each lane long enough to line up a shot, then visibly cross over.
   a.travel=(a.travel||0)+dt*spd/(1.94-(k%3)*.12)
   const i=Math.floor(a.travel)%4,t=clamp((a.travel%1-.73)/.27,0,1),path=[0,32,0,-32,0]
   a.x=path[i]+(path[i+1]-path[i])*t*t*(3-2*t)
  }else a.x=Math.sin(a.elapsed*(.9+k%3*.13))*(q?25:18)
  a.next-=dt*spd
  if(a.next<=0){
   let i=a.step++,x=this.x,s=i%2?1:-1
   if(k===0){
    this.warn(x,30,1.24,0);if(q)this.warn(x+29*s,22,1.62,0)
   }else if(k===1||k===4){
    for(let j=0;j<(this.tank?12:7);j++){
     let dx=j/(this.tank?11:6)*86-43
     this.active.push({type:'mob',alive:true,x:dx,z:44+this.rand()*7,t:5,r:3,v:k===4?27:19,hp:18+this.diff*4,max:18+this.diff*4,phase:j,frost:0,hit:0})
    }
    this.warn(x,20,1.12,1);if(q||k===4)this.warn(-x,20,1.55,1)
   }else if(k===2){
    for(let j=0;j<3;j++)this.warn(s*(-35+30*j),22,1.08+j*.48,2)
   }else if(k===3){
    this.warn(x,21,.98,3);this.warn(clamp(x-s*24,-37,37),22,1.34,3);if(q)this.warn(-x,18,1.7,3)
   }else{
    let gap=[-32,0,32,0][i%4]
    for(let j of [-32,0,32])if(j!==gap)this.warn(j,32,1.47,4)
   }
   this.emit('warn',a);a.next=[2.3,2.7,3.55,2.15,2.45,2.15][k]
  }
  for(let u of this.strike){
   u.left-=dt
   if(u.left<=0){
    this.emit('boom',{x:u.x,z:3,r:u.w*.66,ice:k===4})
    if(abs(u.x-this.x)<u.w*.5)this.lose(this.tank?32+this.diff*1.65:max(this.hp*.24,7+this.diff*.75))
   }
  }
  this.strike=this.strike.filter(u=>u.left>0)
 }
 tick(dt){
  if(this.mode!=='run')return
  this.time+=dt;this.chain-=dt
  if(this.chain<=0)this.combo=0
  for(let k of ['ult','fire','cold','shield'])this[k]=max(0,this[k]-dt)
  this.gain(dt*(this.boss?5:1.95))
  let limit=dt*(this.tank?216:144)
  let dx=clamp(this.target-this.x,-limit,limit)
  this.x=clamp(this.x+dx,-44,44);this.vx+=(dx/dt-this.vx)*min(1,dt*12)
  const step=(this.speed+min(10,this.diff*.65))*dt
  this.distVis+=this.boss?step*.23:step
  if(!this.boss){
   this.dist+=step
   for(let a of this.active)a.z-=step*(a.sled?(this.tank?.46:.7):1)
   this.admit()
   if(this.dist>=this.finish)this.bossStart()
  }else this.bossUpdate(dt)
  if(this.mode!=='run')return
  for(let a of this.active){
   if(!a.alive)continue
   if(a.hit>0)a.hit-=dt
   if(a.type==='mob'){
    a.frost=max(0,a.frost-dt)
    if(!a.frost){
     if(a.ambush&&a.z<61)a.x+=clamp(this.x-a.x,-1,1)*dt*22
     a.z-=a.v*dt
     let chase=a.z<(this.tank?47:41)
     if(this.tank){
      const mid=center(a.x)
      const drift=chase?clamp((center(this.x)===mid?this.x:mid)-a.x,-1,1)*5:Math.sin(this.time*3.7+a.phase)*2.2
      a.x=clamp(a.x+drift*dt,mid-16,mid+16)
     }else a.x+=chase?clamp(this.x-a.x,-1,1)*dt*9*(a.t===5?1.55:1):Math.sin(this.time*3.7+a.phase)*dt*2.2
    }
    if(a.z<=2){
     if(abs(a.x-this.x)<(this.tank?9:6+min(14,this.hp*.44))){this.lose(this.tank?(a.elite?13:5):a.elite?4:1);a.alive=false}
     else if(a.z<-5)a.alive=false
    }
   }else if(a.type==='gate'&&a.z<=0){this.cross(a);a.alive=false}
   else if(a.z<=1&&a.type!=='boss'&&a.type!=='gate'){
    if(abs(a.x-this.x)<a.w*.5+1){
     if(a.type==='block')this.lose(this.tank?34:max(2,this.hp*.44),true)
     if(a.type==='wall'||a.type==='box')this.lose(this.tank?18:3,true)
     if(a.type==='drum')this.lose(this.tank?24:3,true)
    }
    a.alive=false
   }
   if(this.mode!=='run')return
  }
  // Hold new fire during a lane change. Shots in flight keep their own x.
  const ready=!this.tank||abs(this.x-this.target)<.01
  this.cd-=dt
  if(this.cd<=0){
   if(ready){this.fireVolley();this.cd+=this.interval}
   else this.cd=0
  }
  this.iceCd-=dt
  if(!this.tank&&this.hp>=2&&this.iceCd<=0){
   this.projectile(clamp(this.x+5,-45,45),-3,19+this.mods[1]*3,5,true)
   this.iceCd=this.ult>0?.28:1.32
  }
  if(this.tank)for(let i=0;i<3;i++){
   this.assistCD[i]-=dt
   if(ready&&this.allies[i]>0&&this.assistCD[i]<=0){
    launch(this,escortX(this.x,i),7+i,(1+.35*(this.allies[i]-1))*[24,67,34][i])
    this.assistCD[i]=[.103,.54,.275][i]
   }
  }
  if(this.tank)advanceShells(this,dt)
  if(ready&&this.burst>0&&this.ult<(this.tank?this.burst*.5+.15:this.burst*1.17+.2)){
   this.burst--
   let z=this.boss?this.boss.z:(17+this.burst*11),x=this.tank?center(this.x):this.boss?this.boss.x:0
   this.explode(x,z,this.tank?29:44,this.tank?142:83,this.tank?3:2)
  }
  if(this.mode==='run'&&this.boss&&this.boss.elapsed>38)this.lose(999,true)
  for(let i=this.active.length-1;i>=0;i--)if(!this.active[i].alive)this.active.splice(i,1)
 }
}

