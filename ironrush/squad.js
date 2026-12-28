// The bridge and its camera use the same 100-unit cross section.
import {rng,clamp,names} from '../rush-core/mission.js'
import {makeCourse} from './course.js?v=sq4'
const WIDTH=100/3 // Spacing of supply rows and boss hazards only.
// Keep the widest volley and the outside soldiers inside the bridge.
export const bound=x=>clamp(x,-36.25,36.25)
export function span(n){
 const files=columns(n)
 return (files-1)*spacing(files)*.5+1.5
}
export const touchingGate=(g,a)=>Math.abs(g.x-a.x)<=a.w*.5+span(g.hp)-.75
export const guns=[
 ['突击步枪','Rifle'],['六管机枪','Minigun'],['齐射霰弹枪','Volley gun'],
 ['穿甲磁轨炮','Railgun'],['高爆火箭筒','Rockets']
]
const interval=[.163,.087,.278,.29,.32]
const ratio=[1,1.52,1.81,2.03,2.23]
const velocity=[310,345,305,440,230]
// Let each wave get clear of the top HUD before the first impacts.
const reach=110
const {min,max,abs,ceil,floor}=Math
export function columns(n){return n<3?1:n<=9?3:n<=24?5:n<=49?7:9}
export function spacing(cols){return cols===3?8.4:cols===5?5.55:cols===7?3.98:3}
export class Run{
 constructor(bridge,level,mods=[0,0,0],emit=()=>{},en=false,seed=0){
  this.tank=bridge // Select the existing bridge scenery and enemy sprite scale.
  this.level=level;this.mods=mods;this.en=+en;this.emit=emit
  this.rand=rng(527+level*233+seed);this.diff=level<12?level:12+(level-12)*1.75
  this.speed=18+min(6,level*.45);this.cap=165;this.dist=0;this.distVis=0
  this.x=this.target=this.vx=this.time=this.uid=0
  this.hp=6+mods[0];this.max=99;this.peakSize=this.hp
  this.kills=this.combo=this.chain=this.peak=this.score=this.opened=this.gates=this.earned=0
  this.gun=0;this.inventory=[1,0,0,0,0]
  this.cd=this.fire=this.ult=this.shield=this.join=this.pick=0;this.energy=40
  this.shells=[];this.items=[];this.strike=[];this.mode='run';this.boss=null
  this.grace=[15,11,8][level]??4
  makeCourse(this)
 }
 tr(zh,en){return this.en?en:zh}
 get power(){return this.hp}
 get foe(){return 3+this.level%3}
 get bossName(){return names[this.foe][this.en]}
 get weaponLv(){return this.inventory[this.gun]}
 get ability(){return this.tr('全队集火','RAPID FIRE')}
 get rate(){return interval[this.gun]*(this.ult>0?.6:1)}
 get strength(){
  const n=this.hp
  return (6+min(n,50)*.54+max(0,n-50)*.24)*12*(1+this.mods[1]*.085)*ratio[this.gun]*(1+(this.weaponLv-1)*.18)
 }
 pop(t,x,z,color='#ffe474',big=false){this.emit('pop',{t,x,z,color,big})}
 gain(n){this.energy=min(100,this.energy+n*(1+.08*this.mods[2]))}
 admit(){
  while(this.cursor<this.items.length&&this.items[this.cursor].z-this.dist<=this.cap){
   const a=this.items[this.cursor++];a.z-=this.dist
   if(a.type==='mob')a.rally=Math.round(a.x/WIDTH)*WIDTH
   this.active.push(a)
  }
 }
 use(){
  if(this.energy<99.99||this.mode!=='run'||this.ult>0)return false
  this.energy=0;this.ult=4+this.mods[2]*.22;this.cd=0
  this.emit('cast',{ice:false,x:this.x})
  this.pop(this.ability,this.x,18,'#fff3a3',true)
  return true
 }
 end(win){
  if(this.mode!=='run')return
  this.mode=win?'won':'lost'
  if(win)this.score+=800+this.level*40+this.hp*6
  this.earned=floor(this.kills/12+this.opened*4+this.gates*.65+(win?42:0))
  this.emit('end',{win})
 }
 lose(n){
  if(this.mode!=='run'||this.shield>0||this.time<this.grace)return
  const loss=min(this.hp,ceil(n))
  this.hp-=loss;this.combo=0;this.shield=this.level<3?1.2:.7
  this.emit('hurt',{n:loss});this.pop('−'+loss,this.x,5,'#ff846b',true)
  if(this.hp<=0)this.end(false)
 }
 recruit(a){
  const n=min(a.n,this.max-this.hp)
  this.hp+=n;this.peakSize=max(this.hp,this.peakSize);this.gates++
  this.score+=5*a.n;this.gain(n?3:5);this.join=.36;this.added=n
  this.emit('pass',{x:a.x,w:a.w,n,hot:false})
  this.pop(n?'+'+n:this.tr('满编','FULL'),a.x,12,'#95ffff',true)
 }
 hit(a,d){
  if(!a.alive||this.mode!=='run')return
  const before=a.hp
  a.hp-=d;a.hit=.065
  if(a.type==='box'&&ceil(before*4/a.max)!==ceil(a.hp*4/a.max))this.emit('chips',a)
  if(a.hp>0)return
  a.alive=false
  if(a.type==='mob'){
   this.kills++;this.combo++;this.chain=1.6;this.peak=max(this.peak,this.combo)
   this.score+=(a.elite?20:5)+min(10,floor(this.combo/10));this.gain(a.elite?1.5:.36)
   this.emit('kill',a)
  }else if(a.type==='box'){
   this.opened++;this.gun=a.gun;this.inventory[this.gun]=min(4,this.weaponLv+1)
   this.score+=100;this.gain(14);this.pick=.65;this.cd=0
   this.emit('reward',a)
   this.pop(guns[a.gun][this.en]+'  Lv.'+this.weaponLv,a.x,22,'#ffdd79',true)
  }else if(a.type==='boss'){
   this.emit('boom',{x:a.x,z:a.z,r:28});this.end(true)
  }
 }
 volley(){
  const kind=this.gun,cols=columns(this.hp),step=spacing(cols)
  // Every rank adds damage. Parallel files share a fixed forward axis.
  const count=kind===2?cols*2:cols
  const damage=this.strength*interval[kind]*(this.ult>0?1.34:1)/count
  for(let j=0;j<count;j++){
   const file=kind===2?j>>1:j
   const offset=(file-(cols-1)/2)*step+(kind===2?(j%2?-1:1)*1.15:0)
   this.shells.push({kind,x:this.x+offset,z:0,damage,
    boosted:this.ult>0,pierced:kind===3?[]:null})
  }
  this.fire=.08;this.emit('shot',{g:[0,0,1,2,1][kind]})
 }
 advanceShots(dt){
  const shots=this.shells
  for(let i=shots.length-1;i>=0;i--){
   const s=shots[i],next=min(reach,s.z+velocity[s.kind]*dt)
   let nearest=null
   for(const a of this.active){
    if(!a.alive||a.type==='gate'||a.z<0||a.z>next+1.7||a.z<s.z-2)continue
    if(abs(s.x-a.x)>(a.type==='mob'?a.r+1.72:a.r))continue
    if(s.pierced?.includes(a))continue
    if(!nearest||a.z<nearest.z)nearest=a
   }
   if(!nearest){
    s.z=next
    if(s.z>=reach)shots.splice(i,1)
    continue
   }
   const a=nearest
   this.hit(a,s.damage)
   if(s.kind===4){
    this.emit('boom',{x:s.x,z:a.z,r:8})
    for(const b of this.active){
     if(b===a||b.type!=='mob'||!b.alive)continue
     if((b.x-s.x)**2+(b.z-a.z)**2<9**2)this.hit(b,s.damage*.65)
    }
   }
   if(s.pierced&&a.type==='mob'&&s.pierced.length<4){
    s.pierced.push(a);s.damage*=.88
    // Finish this step before moving on, including tightly packed rows.
    i++;continue
   }
   shots.splice(i,1)
   if(this.mode!=='run')break
  }
 }
 bossStart(){
  this.dist=this.finish;this.shells.length=0
  const hp=roundHP(this.diff)
  this.boss={type:'boss',alive:true,x:0,z:91,r:14,hp,max:hp,hit:0,t:6+this.level%3,elapsed:0,next:3.5,step:0,travel:0}
  this.active=[this.boss];this.emit('boss',this.boss)
 }
 warn(x,delay){
  this.strike.push({x:clamp(x,-WIDTH,WIDTH),w:WIDTH,left:delay,duration:delay,kind:this.foe})
 }
 bossUpdate(dt){
  const a=this.boss,easy=this.level<3,rage=a.hp<a.max*.4
  a.elapsed+=dt;a.z=max(63,a.z-16*dt)
  const dwell=max(2.05,3.75-this.diff*.122)*(rage?.84:1)
  a.travel+=dt/dwell
  const i=floor(a.travel)%4,p=clamp((a.travel%1-.81)/.19,0,1)
  const path=[0,1,0,-1,0]
  a.x=WIDTH*(path[i]+(path[i+1]-path[i])*p*p*(3-2*p))
  a.next-=dt
  if(a.next<=0){
   const step=a.step++,aim=this.x,delay=easy?1.95:1.48
   if(this.foe===3){
    this.warn(aim,delay)
    if(rage&&!easy)this.warn(aim+(aim>0?-WIDTH:WIDTH),delay+1.08)
   }else if(this.foe===4){
    for(let j=-2;j<=2;j++){
     const hp=12+this.diff*2,x=a.x+j*4.7
     this.active.push({type:'mob',alive:true,x,rally:a.x,z:48+abs(j)*2,t:5,r:2.8,
      hp,max:hp,phase:j,hit:0,frost:0,v:easy?13:16})
    }
    this.warn(aim,delay)
   }else{
    const safe=[-1,0,1,0][step%4]
    for(const j of [-1,0,1])if(j!==safe)this.warn(j*WIDTH,delay+.25)
   }
   this.emit('warn',a);a.next=easy?4.3:rage?2.84:3.48
  }
  for(let i=this.strike.length-1;i>=0;i--){
   const s=this.strike[i];s.left-=dt
   if(s.left>0)continue
   this.emit('boom',{x:s.x,z:2,r:15,ice:this.foe===4})
   if(abs(this.x-s.x)<=s.w*.5)this.lose(easy?2:max(3,this.hp*.115))
   this.strike.splice(i,1)
  }
 }
 tick(dt){
  if(this.mode!=='run')return
  this.time+=dt
  for(const k of ['ult','fire','shield','join','pick','chain'])this[k]=max(0,this[k]-dt)
  if(!this.chain)this.combo=0
  this.gain(dt*(this.boss?6:1.75))
  this.target=bound(this.target)
  // Dampen fine finger jitter without making a fast swipe chase a spring.
  const delta=this.target-this.x
  const follow=1-Math.exp(-dt*(38+min(54,abs(delta)*3.4)))
  const dx=abs(delta)<.025?delta:delta*follow
  this.x+=dx;this.vx=dx/dt
  const step=this.speed*dt
  this.distVis+=step*(this.boss?.22:1)
  if(!this.boss){
   this.dist+=step
   for(const a of this.active)a.z-=step*(a.sled?.52:1)
   this.admit()
   if(this.dist>=this.finish)this.bossStart()
  }else this.bossUpdate(dt)
  if(this.mode!=='run')return
  for(const a of this.active){
   if(!a.alive)continue
   if(a.hit>0)a.hit-=dt
   if(a.type==='mob'){
    a.z-=a.v*dt
    if(a.z<42&&a.rally!=null)a.x+=clamp(a.rally-a.x,-1,1)*dt*2.65
    if(a.z<=1){
     if(abs(a.x-this.x)<span(this.hp)+a.r*.5)this.lose(a.elite?3:1)
     a.alive=false
    }
   }else if(a.type==='gate'&&a.z<=0){
    if(touchingGate(this,a))this.recruit(a)
    a.alive=false
   }else if(a.type==='box'&&a.z<=0)a.alive=false
   if(this.mode!=='run')return
  }
  this.cd-=dt
  if(this.cd<=0){this.volley();this.cd+=this.rate}
  this.advanceShots(dt)
  for(let i=this.active.length-1;i>=0;i--)if(!this.active[i].alive)this.active.splice(i,1)
 }
}
function roundHP(diff){return Math.round(4400+diff*1190+diff*diff*37)}
