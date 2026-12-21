import {level,move,ground,toward,clear} from './levels.js'
import {technique} from './skills.js'
const {sin,cos,hypot,atan2,PI,min,max,abs,round,ceil}=Math
const clamp=(v,a,b)=>Math.min(b,max(a,v)),finite=v=>Number.isFinite(v)?v:0
const delta=(a,b)=>atan2(sin(a-b),cos(a-b))
const face=(p,q)=>atan2(q.x-p.x,q.z-p.z),xz=(p,q)=>hypot(p.x-q.x,p.z-q.z),dist=(p,q)=>hypot(p.x-q.x,p.z-q.z,p.y-q.y)
const loc=({x,y,z})=>({x,y,z})
const blades=[ // power, reach, half angle, recovery cycle, stamina, posture damage
 [32,2.68,1.43,.443,15,23],[55,3.18,1.52,.728,27,43],[28,3.8,.77,.412,14,19]
]
const moves=[
 ['attack',2.87,2.3,.64,17],['slam',3.27,1.86,1,26],['thrust',4.21,1.07,.78,19],
 ['cast',10,0,1.14,19],['attack',2.84,2.05,.52,14],['spin',3.73,5.3,.85,21],
 ['thrust',12,.37,.97,18],['slam',3.46,5.76,1.19,28]
]
const mobVital=[1,1.2,1.1,.78,.89,1.07,.84,1.34]
const attacking=new Set(['attack','thrust','spin','slam'])
const labels={fire:['休整与强化','Rest & strengthen'],revive:['援救同伴','Revive partner'],door:['开门','Open gate'],break:['击碎血陶','Break urn'],lever:['扳动机关','Pull lever'],chest:['打开宝匣','Open coffer'],lore:['读碑','Read tablet'],exit:['通往下一境','Cross over']}
const cmds=['parry','roll','heal','attack']
const base=()=>({zone:0,furthest:0,lv:[0,0,0],money:0,weapons:[0,0],worlds:[],lost:null,deaths:0,kills:0,parries:0,won:false})
function body(o,kind,variant){
 return {...loc(o),yaw:o.yaw||0,hp:0,maxHp:0,kind,variant,action:'idle',u:0,speed:0,weapon:0,phase:1,flash:0}
}
export function create(save=null,duo=false){
 const S={...base(),...save}
 const g={S,step}
 const state=new WeakMap()
 let M,s,w,dt,seq=0,sequence=0,warningId=0,pending=[],clock=0
 function persist(){
  s.rev=++sequence
  Object.assign(s,{lv:S.lv,money:S.money,cost:760+S.lv.reduce((n,v)=>n+v,0)*35,kills:S.kills,deaths:S.deaths,parries:S.parries,furthest:S.furthest,won:S.won,lost:S.lost?.zone===s.zone?S.lost:null,anchor:w.anchor})
 }
 function event(type,o,who=-1,value=0,text=null){
  s.events.push({id:++seq,t:clock,type,...loc(o),who,value,text})
 }
 function say(p,zh,en){event('msg',p,p.variant,0,[zh,en])}
 function award(o,n){S.money+=n;event('gain',o,-1,n);persist()}
 function setStats(p,fill=false){
  let h=130+S.lv[0]*14+s.clears*2+s.side*3,st=105+S.lv[1]*5,b=3+Math.floor(s.side/6)
  p.hp=fill?h:(p.hp<=0?0:p.hp+h-p.maxHp);p.maxHp=h
  p.sp=fill?st:min(st,p.sp+st-p.maxSp);p.maxSp=st
  p.flasks=fill?b:p.flasks+b-p.maxFlasks;p.maxFlasks=b
 }
 function spawn(j){
  const o=w.anchor<0?M.start:M.bosses[w.anchor],p=body(o,'player',j)
  if(w.anchor>=0)p.yaw+=PI
  move(M,p,(j?1:-1)*1.05*cos(p.yaw)+1.1*sin(p.yaw),(j?-1:1)*1.05*sin(p.yaw)+1.1*cos(p.yaw),s.props)
  Object.assign(p,{lock:-1,rear:-1,prompt:null,camp:false,target:'',rescue:0,weapon:S.weapons[j]||0})
  state.set(p,{inv:1.13,regen:0,timer:0,repeat:0,queue:'',intent:null,combo:0,end:0,parry:0,cool:0,acid:0,roll:0})
  setStats(p,true);return p
 }
 function spawnEnemy(o,boss=-1){
  const big=boss>=0,variant=big?(boss===2?s.zone:s.zone*2+boss):o.variant
  const e=body(o,big?boss===2?'side':'boss':'mob',variant)
  let grade=1+.196*s.zone+(boss===1?.145:0)
  const hp=round((big?[730,865,682][boss]*(1+.237*s.zone):93*mobVital[variant]*grade)*(duo?big?1.9:1.5:1))
  Object.assign(e,{boss,hp:big&&s.bosses[boss]?0:hp,maxHp:hp,poise:0,maxPoise:round((big?170+s.zone*5:73+s.zone*1.7)*(duo?big?1.55:1.22:1)),active:false,broken:0,skill:null})
  if(e.hp===0){e.action='dead';e.u=1}
  state.set(e,{home:o,timer:0,wait:0,idx:0,rest:0,rage:0,hidden:0,last:-1,prey:-1,turns:0,cool:0,stagger:0})
  return e
 }
 function enemies(){
  pending=[];s.warnings=[]
  s.enemies=M.mobs.map(o=>spawnEnemy(o)).concat(M.bosses.map((o,j)=>spawnEnemy(o,j)))
  s.enemies.forEach((e,i)=>state.get(e).idx=i)
 }
 function enter(z,travel=false){
  S.zone=z;S.furthest=max(S.furthest,z)
  M=g.M=level(z)
  w=S.worlds[z]??={props:Array(M.props.length).fill(0),bosses:[0,0,0],anchor:-1}
  const events=s?.events??[]
  s=g.s={zone:z,t:clock,duo,events,wipe:0,props:w.props,bosses:w.bosses,side:0,clears:0}
  for(const a of S.worlds)if(a){s.clears+=a.bosses[0]+a.bosses[1];s.side+=a.bosses[2]}
  if(travel)w.anchor=-1
  s.players=duo?[spawn(0),spawn(1)]:[spawn(0)]
  enemies();persist()
  if(travel)event('zone',M.start,-1,z,M.name)
 }
 function act(o,name,len){
  const a=state.get(o)
  o.action=name;o.u=0;o.speed=0;a.len=len;a.timer=len
 }
 const visible=(p,e)=>clear(M,p,e,s.props)
 function stride(p,yaw,len){move(M,p,sin(yaw)*len,cos(yaw)*len,s.props)}
 function spend(p,n){
  if(p.sp<n){say(p,'气力不足','Not enough stamina');return false}
  p.sp-=n;state.get(p).regen=.58;return true
 }
 function peaceful(){return !s.enemies.some(e=>e.hp>0&&e.active)}
 function together(p){return s.players.every(q=>p===q||dist(p,q)<11&&visible(p,q))}
 function camp(p,n){
  if(!peaceful()){say(p,'战斗中无法休整','Still in combat');return}
  if(!together(p)){say(p,'等同伴靠近篝火','Gather at the fire');return}
  if(s.players.some(q=>q.hp<=0)){say(p,'请先救助同伴','Revive your partner first');return}
  if(!s.players.some(q=>q.camp)){
   w.anchor=n;enemies()
   for(const q of s.players)setStats(q,true)
   persist()
  }
  p.camp=true
  event('camp',p,p.variant,0,labels.fire)
 }
 function command(p,cmd){
  if(!p.camp||!peaceful()||typeof cmd!=='string')return
  let n=Number(cmd.split(':')[1])
  if(!Number.isInteger(n)||n<0)return
  if(cmd.startsWith('up:')&&n<3){
   if(S.lv[n]>=18){say(p,'已达上限','Already at maximum');return}
   if(S.money<s.cost){say(p,'血钱不足','Not enough blood coins');return}
   S.money-=s.cost;S.lv[n]++
   for(const q of s.players)setStats(q,true)
   persist();event('open',p)
  }else if(cmd.startsWith('warp:')&&n<=S.furthest){
   if(!together(p)){say(p,'同伴离得太远','Gather your party');return}
   enter(n,true)
  }
 }
 // Project onto the full gate panel, including its ends on a sloping bridge.
 // A closed door blocks line-of-sight to its own centre; use its floor instead.
 const doorSide=(p,o)=>(p.x-o.x)*sin(o.yaw)+(p.z-o.z)*cos(o.yaw)
 function doorRange(p,o){
  const t=M.tiles[o.tile],x=p.x-o.x,z=p.z-o.z
  if(abs(p.y-o.y-x*t.dx-z*t.dz)>.82)return Infinity
  const edge=max(0,abs(x*cos(o.yaw)-z*sin(o.yaw))-o.width/2)
  return hypot(doorSide(p,o),edge)
 }
 // Derive both the hint and permission directly from the authoritative world.
 function locked(p,o){
  if(o.need===-1)return doorSide(p,o)>0?null:['从此侧无法打开','Does not open from this side']
  if(o.need>=0&&o.need<3)return s.bosses[o.need]?null:o.text
  if(M.props.some((b,j)=>b.type==='lever'&&b.num===o.need&&s.props[j]))return null
  return o.need===3?['赤印未解','Red seal intact']:['白印未解','White seal intact']
 }
 function prompt(p){
  const a=state.get(p)
  let type='',idx=-1,best=Infinity
  function test(o,t,id,r){
   const d=t==='door'?doorRange(p,o):dist(p,o)
   const sticky=p.target===t&&a.interact===id
   if(d>r+(sticky?.4:0)||d>=best)return
   if(t!=='door'&&!visible(p,o))return
   best=d;type=t;idx=id
  }
  let q=s.players[1-p.variant]
  if(q?.hp<=0&&dist(p,q)<2.85&&visible(p,q))type='revive'
  else {
   test(M.start,'fire',-1,3.6)
   M.bosses.forEach((o,j)=>{if(s.bosses[j])test(o,'fire',j,3.6)})
   for(let j=0;j<M.props.length;j++){
    const o=M.props[j]
    if(o.type==='hazard'||s.props[j]&&o.type!=='lore'||abs(o.x-p.x)>9)continue
    test(o,o.type,j,o.type==='door'?3.7:3.18)
   }
  }
  p.target=type;p.prompt=labels[type]||null;a.interact=idx
  if(type==='door')p.prompt=locked(p,M.props[idx])||labels.door
  if(type==='exit'&&s.zone===17)p.prompt=M.props[idx].text
  if(p.camp&&(type!=='fire'||!peaceful()))p.camp=false
 }
 function take(p,j){
  const o=M.props[j],t=o.type,fresh=!s.props[j]
  if(t==='exit'){
   if(!s.bosses[0]||!s.bosses[1]){say(p,'两位守关者尚未尽灭','Both wardens must fall');return}
   if(!peaceful()||!together(p)||s.players.some(q=>q.hp<=0)){say(p,'脱离战斗并在此会合','Leave combat and regroup');return}
   if(s.zone===17){
    S.won=true;persist()
    event('win',p,-1,s.side,s.side===18?['十八盏火照进地狱。今日，所有人一起醒来。','Eighteen fires reach the underworld. Today all its souls awaken.']:['人间有了天亮的时辰。暗处仍有人等你带火归来。','Dawn returns to the living. In the dark, the lost still wait for your flame.'])
   }else enter(s.zone+1,true)
   return
  }
  if(t==='lore')event('lore',o,p.variant,0,o.text)
  if(!fresh)return
  if(t==='door'){
   if(doorRange(p,o)>4.1)return
   const reason=locked(p,o)
   if(reason){say(p,...reason);return}
  }
  s.props[j]=1;persist();event(t==='break'?'break':'open',o)
  if(t==='door'){
   if(o.need<0)say(p,'门闩落地 · 捷径贯通','The latch falls. Shortcut unlocked.')
   else say(p,'封门已开','Gate unsealed')
  }else if(t==='lever'){
   event('msg',o,-1,0,o.num===3?['赤印已解','Red seal released']:['白印已解','White seal released'])
  }else if(t==='break'){
   award(o,24+3*s.zone)
   if(j%4===1&&p.flasks<p.maxFlasks){p.flasks++;say(p,'寻得一剂血药','Recovered a flask')}
  }else if(t==='lore')award(o,72+7*s.zone)
  else if(t==='chest'){
   award(o,248+28*s.zone)
   for(const q of s.players)q.flasks=min(q.maxFlasks,q.flasks+1)
   say(p,'血钱入袋 · 补充一剂血药','Blood coins and one flask')
  }
 }
 // A press is independent of the combat buffer. Pin the intended prop so
 // recovery, a relay tick or another press cannot consume it as a different action.
 function requestUse(p,a){
  prompt(p)
  a.intent={target:p.target,idx:a.interact,until:clock+max(.22,a.timer+.33)}
 }
 function use(p,a){
  const v=a.intent
  if(!v)return false
  if(v.until<clock){a.intent=null;return false}
  prompt(p)
  if(v.target&&(p.target!==v.target||a.interact!==v.idx)){
   a.intent=null
   if(v.target!=='door'||!s.props[v.idx])say(p,'请靠近后再试','Move closer to interact')
   return false
  }
  if(!p.target)return false
  a.intent=null;a.queue='';p.camp=false
  if(p.target==='revive'){act(p,'cast',1.4);p.rescue=.01}
  else if(p.target==='fire')camp(p,a.interact)
  else take(p,a.interact)
  return true
 }
 function kill(p,e){
  const b=state.get(e)
  e.hp=0;e.active=false;e.skill=null;e.broken=0;act(e,'dead',1.03)
  b.cast=null;b.captor=null;S.kills++
  pending=pending.filter(o=>o.e!==e)
  if(e.boss<0)award(e,55+s.zone*6+e.variant*2)
  else {
   let n=e.boss,side=n===2
   s.bosses[n]=1;w.anchor=n
   if(side)s.side++;else s.clears++
   for(const q of s.players)if(q.hp>0){
    setStats(q);q.flasks=min(q.flasks+1,q.maxFlasks)
    q.hp=min(q.maxHp,q.hp+round(q.maxHp*.22))
   }
   const name=M.bosses[n].name
   event('boss',M.bosses[n],-1,n,[name[0]+(side?' · 获得血契':' · 篝火燃起'),name[1]+(side?' · Blood pact gained':' · Fire kindled')])
   award(e,(side?651:543)+s.zone*59)
  }
 }
 function stagger(e,n){
  const a=state.get(e)
  e.poise+=n;a.cool=3.35
  if(e.poise<e.maxPoise||e.broken>0)return
  e.poise=e.maxPoise;e.broken=e.boss<0?1.55:1.87;e.skill=null
  a.cast=null;pending=pending.filter(o=>o.e!==e)
  act(e,'hurt',e.broken);event('break',e)
 }
 // The host reserves one victim at attack start. No facing re-check at
 // impact: a turning AI or a second player's strike cannot steal the stab.
 const rearCost=16,rearTime=1.05,edgeScale=()=>1+S.lv[2]*.095+(s.clears+s.side)*.025
 function rearTarget(p,press=false){
  const a=state.get(p)
  if(p.hp<=0||p.sp<rearCost||a.timer>0)return -1
  let best=Infinity,id=-1
  for(let i=0;i<s.enemies.length;i++){
   if(p.lock>=0&&p.lock!==i)continue
   const e=s.enemies[i]
   if(e.boss>=0||e.hp<=0||e.broken>0||e.action==='pinned'||abs(e.x-p.x)>2.68||abs(e.y-p.y)>1.65)continue
   const b=state.get(e),d=dist(e,p)
   if(d>2.68||b.rearUntil>clock||b.stagger>0)continue
   const behind=abs(delta(face(e,p),e.yaw))
   if(behind<(d<1.6?1.97:2.09))continue
   const aim=face(p,e),angle=min(abs(delta(aim,p.yaw)),abs(delta(aim,a.aim??p.yaw)))
   if(!(press&&i===p.rear)&&angle>(d<1.6?1.78:1.42))continue
   const score=d+angle*.24+(PI-behind)*.26
   if(score<best&&visible(p,e)){id=i;best=score}
  }
  return id
 }
 function pin(p,a,e){
  const b=state.get(e)
  spend(p,rearCost)
  p.yaw=face(p,e);p.rear=-1
  a.victim=e;a.done=false;a.inv=max(a.inv,rearTime);a.roll=0;a.end=0
  act(p,'backstab',rearTime)
  b.cast=null;b.captor=p;b.rearUntil=clock+3.4;b.prey=p.variant;b.rage=3.2
  e.active=true;e.skill=null;e.poise=0
  act(e,'pinned',rearTime)
  pending=pending.filter(h=>h.e!==e)
 }
 function backstab(p,a){
  const e=a.victim
  if(!e||e.hp<=0||state.get(e).captor!==p)return
  if(p.u<.44){
   // Slide on the real floor. Use a negative step at body contact to
   // leave enough space for the weapon without moving the victim.
   stride(p,p.yaw,clamp(xz(p,e)-1.2,-4*dt,5*dt))
   e.yaw+=delta(p.yaw,e.yaw)*min(1,dt*15)
  }else if(!a.done){
   a.done=true
   const val=round((96+blades[p.weapon][0]*1.55)*edgeScale())
   e.hp-=val;e.flash=1
   event('crit',e,p.variant,val,['背刺','Backstab'])
   if(e.hp<=0)kill(p,e)
  }
 }
 function strike(p,a){
  const [power,reach,half,,,post]=blades[p.weapon]
  const thrust=p.action==='thrust',sweep=p.action==='spin'
  const range=reach+(thrust?.45:0)
  const inCone=(o,angle)=>abs(delta(face(p,o),p.yaw))<angle||xz(p,o)<.6
  for(const e of s.enemies){
   if(e.hp<=0||e.action==='pinned'||dist(p,e)>range+(e.boss>=0?.44:0)||!inCone(e,sweep?2.96:thrust?.82:half)||!visible(p,e))continue
   const b=state.get(e),crit=e.broken>0
   const val=round(power*edgeScale()*a.mult*(crit?3.35:1))
   e.hp-=val;e.flash=1;e.active=true;b.prey=p.variant;b.rage=2.3
   event(crit?'crit':'hit',e,p.variant,val)
   if(e.hp<=0){kill(p,e);continue}
   if(crit){
    e.poise=0;e.broken=0;b.cast=null;e.skill=null
    pending=pending.filter(o=>o.e!==e)
    act(e,'hurt',.59);b.stagger=2.7;a.inv=max(a.inv,.36)
   }else stagger(e,post*a.mult)
  }
  M.props.forEach((o,j)=>{if(o.type==='break'&&!s.props[j]&&dist(p,o)<range&&inCone(o,half+.14)&&visible(p,o))take(p,j)})
 }
 function dead(p){
  const a=state.get(p);a.queue='';a.intent=null
  p.hp=0;p.rear=-1;p.camp=false;p.prompt=null;p.rescue=0;act(p,'dead',1.12);event('death',p,p.variant)
  if(s.players.some(q=>q.hp>0))return
  s.wipe=3.1;S.deaths++
  S.lost=S.money?{...loc(p),zone:s.zone,money:S.money}:null
  S.money=0;persist()
 }
 function harm(p,e,value,red){
  const a=state.get(p)
  if(a.inv>0||p.action==='backstab'||p.hp<=0||s.wipe)return
  if(e&&!red&&p.action==='parry'&&a.parry>0&&abs(delta(face(p,e),p.yaw))<1.86){
   S.parries++;persist();a.inv=.43;a.parry=0
   p.sp=min(p.maxSp,p.sp+17);stagger(e,e.maxPoise*(e.boss<0?1:.61));event('parry',p,p.variant);return
  }
  a.parry=0
  p.hp-=value;p.flash=1;p.camp=false;p.rescue=0;a.inv=e?.62:1.05
  event('hurt',p,p.variant,value)
  if(p.hp<=0)dead(p)
  else act(p,'hurt',.298)
 }
 function tick(o,a){
  o.flash=max(0,o.flash-dt*7)
  if(a.timer<=0)return
  a.timer=max(0,a.timer-dt);o.u=1-a.timer/a.len
 }
 function action(p,a,c,angle,walk,running,b){
  a.queue=''
  if(c==='parry'){
   if(a.cool<=0){a.parry=.185;a.cool=.42}
   return
  }
  a.parry=0
  if(c==='roll'&&spend(p,23)){
   p.yaw=walk?angle:(b?p.yaw+PI:p.yaw)
   act(p,'roll',.536);a.inv=.348;a.roll=.88
   event('roll',p,p.variant)
  }else if(c==='attack'){
   const target=rearTarget(p,true)
   if(target>=0){pin(p,a,s.enemies[target]);return}
   const [,,,len,cost]=blades[p.weapon]
   const roll=a.roll>0,sprint=running&&!roll
   if(!spend(p,cost+(roll?2:sprint?5:0)))return
   if(!b){
    let chosen=null,rank=9
    for(const e of s.enemies){
     const d=dist(p,e),ang=abs(delta(face(p,e),p.yaw))
     if(e.hp>0&&d<4.3&&ang<1.17&&d+ang<rank&&visible(p,e)){chosen=e;rank=d+ang}
    }
    if(chosen)p.yaw=face(p,chosen)
   }
   a.combo=a.end>clock&&!roll&&!sprint?(a.combo+1)%3:0
   const fin=a.combo===2
   a.mult=(fin?1.42:roll?1.23:sprint?1.34:1)
   a.lunge=roll?1.03:sprint?1.83:fin?.89:.51
   const mode=roll?'spin':sprint?'thrust':fin?p.weapon===2?'spin':'slam':p.weapon===2?'thrust':'attack'
   act(p,mode,len*(roll?.9:fin?1.18:1))
   a.roll=0;a.end=clock+a.len+.495;a.done=false
  }else if(c==='heal'){
   if(p.hp>=p.maxHp)say(p,'气血已满','Health is full')
   else if(!p.flasks)say(p,'血药已尽','Out of flasks')
   else{act(p,'heal',.88);a.done=false}
  }
 }
 function player(p,input,one){
  const a=state.get(p)
  tick(p,a)
  if(p.hp<=0)return
  a.inv-=dt;a.regen-=dt;a.parry-=dt;a.cool-=dt;a.roll-=dt;a.repeat-=dt
  if(one&&input.cmd){command(p,input.cmd);if(p!==s.players[p.variant])return}
  const x=clamp(finite(input.x),-1,1),z=clamp(finite(input.z),-1,1),len=hypot(x,z)
  if(a.wind&&p.sp>=min(36,p.maxSp*.32))a.wind=false
  const walk=len>.1,angle=atan2(x,z),running=walk&&input.run&&p.sp>4&&!a.wind
  const b=Number.isInteger(input.lock)&&s.enemies[input.lock]?.hp>0&&dist(p,s.enemies[input.lock])<=25?s.enemies[input.lock]:null
  p.lock=b?input.lock:-1
  a.aim=Number.isFinite(input.yaw)?input.yaw:p.yaw
  if(a.repeat<=0)a.queue=''
  if(one){
   if(input.use)requestUse(p,a)
   const cmd=cmds.find(k=>input[k])
   if(cmd){a.queue=cmd;a.repeat=.295}
  }
  // Queue a counter as the roll ends, or dodge after a committed blade
  // has passed its hit frame. Neither branch cancels pre-hit commitment.
  if(p.action==='roll'&&p.u>.78&&a.queue==='attack')a.timer=0
  if(attacking.has(p.action)&&a.done&&p.u>.73&&a.queue==='roll'&&p.sp>=23)a.timer=0
  if(a.timer<=0){
   a.victim=null
   p.yaw=b?face(p,b):walk&&a.parry<=0&&!input.parry?angle:Number.isFinite(input.yaw)?input.yaw:p.yaw
   p.action=walk?running?'run':'walk':'idle'
   const used=a.intent&&use(p,a)
   if(used){
    if(p!==s.players[p.variant])return
    p.speed=0
    if(a.timer<=0)p.action='idle'
   }else if(a.queue){p.camp=false;action(p,a,a.queue,angle,walk,running,b)}
   if(a.parry>0&&a.timer<=0){p.action='parry';p.u=1-a.parry/.185}
   if(a.timer<=0&&!used){
    p.speed=walk?(running?7.73:4.73)*min(1,len):0
    if(running&&s.enemies.some(e=>e.active&&dist(p,e)<22)){
     p.sp=max(0,p.sp-dt*10.5);a.regen=.39
     if(p.sp<=4)a.wind=true
    }
    if(walk)stride(p,angle,p.speed*dt)
   }
  }else if(p.action==='backstab'){
   backstab(p,a)
  }else if(p.action==='roll'){
   stride(p,p.yaw,dt*(p.u<.67?9.76:3.43))
  }else if(p.action==='heal'){
   if(!a.done&&p.u>=.64){p.flasks--;p.hp=min(p.maxHp,p.hp+round(p.maxHp*.48));event('heal',p,p.variant);a.done=true}
  }else if(p.action==='cast'){
   let q=s.players[1-p.variant]
   if(!q||q.hp>0||dist(p,q)>3){a.timer=0;p.rescue=0}
   else p.rescue=p.u
  }else if(p.action!=='hurt'){
   if(p.u<=.5)stride(p,p.yaw,a.lunge*2*dt/a.len)
   if(p.u>=.55&&!a.done){a.done=true;event('swing',p,p.variant);strike(p,a)}
  }
  if(p.rescue&&p.action!=='cast'){
   p.rescue=0
   let q=s.players[1-p.variant]
   if(q&&q.hp<=0&&dist(p,q)<3&&p.hp>0){
    q.hp=round(q.maxHp*.45);q.sp=q.maxSp
    let b=state.get(q);b.inv=2.02;b.timer=0;q.action='idle'
    event('revive',q,q.variant)
   }
  }
  if(a.regen<=0&&a.timer<=0)p.sp=min(p.maxSp,p.sp+dt*36)
  if(p.hp<=0)return
  if(s.lost&&dist(p,s.lost)<2.61&&visible(p,s.lost)){
   let n=s.lost.money;S.lost=null;award(p,n);say(p,'寻回血钱','Blood coins reclaimed')
  }
  for(const o of M.props){
   if(o.type!=='hazard'||clock%(o.period||1)>=(o.on||1)||a.inv>0||dist(p,o)>o.radius)continue
   harm(p,null,round(p.maxHp*(o.damage||.14)),true)
  }
  if(p.hp>0)prompt(p)
 }
 // This layer alone schedules damage. Both clients render the exact same
 // origin, inner/outer radii, angle and impact progress used by the host.
 function cast(e,a,p,d){
  let zones,path=[],action,damage
  const kind=e.variant,big=e.boss>=0
  e.yaw=face(e,p)
  if(big){
   const j=s.zone*3+e.boss
   let n=a.last<0?(d>4.8?1:0):e.phase===2&&(a.turns%3===0||a.turns%3===2&&a.last===0)&&a.last!==2?2:a.last===1?0:a.last===0?1:d>4?1:0
   a.last=n;a.turns++
   const m=technique(j,n,d,e.phase)
   zones=m.zones;path=m.path;action=m.action;e.skill=m.name
   damage=(e.boss===2?22:e.boss===1?23:21)*(1+s.zone*.148)*(duo?1.16:1)*(e.phase===2?1.08:1)
  }else{
   const [name,r,arc,t,power]=moves[kind]
   action=name;damage=power*(1+s.zone*.139)*(duo?1.12:1)
   const v={t,r,x:0,z:0,yaw:0,inner:0,arc,red:kind===7,low:kind===5||kind===7}
   if(kind===3)Object.assign(v,{z:d,r:1.98,arc:PI*2,red:true})
   zones=[v]
   if(kind===4)zones.push({...v,t:t+.56,yaw:-.31,arc:2.59,r:r+.44})
  }
  const o=loc(e),yaw=e.yaw,local=(x,z)=>({x:o.x+cos(yaw)*x+sin(yaw)*z,y:o.y,z:o.z-sin(yaw)*x+cos(yaw)*z})
  const beats=[]
  for(const z of zones){
   const pos=local(z.x,z.z)
   const h=ground(M,pos.x,e.y+.86,pos.z)
   if(abs(h-e.y)<2.3)pos.y=h
   const warn={id:++warningId,art:big?s.zone*9+e.boss*3+a.last:-1,...pos,yaw:yaw+z.yaw,r:z.r,arc:z.arc,inner:z.inner,u:0,red:z.red,low:z.low,hit:false}
   pending.push({w:warn,e,at:clock+z.t,dur:min(z.t,1.07),damage:round(damage*(z.red&&big?1.22:1))})
   beats.push(z.t)
  }
  const times=beats.sort((a,b)=>a-b).filter((v,j,arr)=>!j||v-arr[j-1]>.29)
  const recovery=big?e.phase===2?.66:.84:kind===4?.64:.94
  a.cast={now:0,beats:times,path:path.map(r=>({...r,...local(r.x,r.z)}))}
  act(e,action,max(...beats)+recovery)
  event('cast',e)
 }
 function resolve(){
  s.warnings=[]
  for(const h of pending){
   const {e,w,at,damage}=h,r=at-clock
   if(e.hp<=0||!state.get(e).cast||r>h.dur||r<-.19)continue
   w.u=clamp(1-r/h.dur,0,1);s.warnings.push(w)
   if(w.hit||r>0)continue
   w.hit=true
   if((state.get(e).fx||0)<=clock){event('impact',w);state.get(e).fx=clock+.14}
   for(const p of s.players){
    if(p.hp<=0||abs(p.y-w.y)>max(3,w.r*.55))continue
    const d=xz(w,p)
    if(d>w.r||d<w.inner||d>.15&&abs(delta(face(w,p),w.yaw))>w.arc/2||!visible(e,p))continue
    harm(p,e,damage,w.red)
   }
  }
  pending=pending.filter(h=>h.at>clock-.19&&h.e.hp>0&&state.get(h.e).cast)
 }
 function enemy(e,i){
  const a=state.get(e),big=e.boss>=0
  if(e.action==='pinned'){
   const owner=a.captor
   if(owner?.action==='backstab'&&state.get(owner).victim===e){
    e.u=owner.u;e.flash=max(0,e.flash-dt*7);return
   }
   a.captor=null;a.timer=0;a.wait=.36;e.action='idle'
  }
  tick(e,a)
  if(e.hp<=0)return
  a.wait-=dt;a.cool-=dt;a.rage-=dt;a.stagger-=dt
  if(a.cool<0)e.poise=max(0,e.poise-dt*13.2)
  if(e.broken>0){
   e.broken=max(0,e.broken-dt)
   if(!e.broken)e.poise=0
   return
  }
  if(a.timer>0){
   if(a.cast){
    const c=a.cast,elapsed=a.len-a.timer
    for(const r of c.path){
     if(elapsed<=r.t||c.now>=r.t+r.len)continue
     const f=clamp((elapsed-max(c.now,r.t))/(r.len+r.t-max(c.now,r.t)),0,1)
     move(M,e,(r.x-e.x)*f,(r.z-e.z)*f,s.props)
    }
    if(e.action!=='cast'){
     let j=c.beats.findIndex(b=>b>elapsed),prev=j===0?0:c.beats[j<0?c.beats.length-1:j-1],next=j<0?a.len:c.beats[j]
     let frac=(elapsed-prev)/(next-prev)
     e.u=j===0?frac*.55:j<0?.55+.45*frac:(.55+frac)%1
    }
    c.now=elapsed
   }
   return
  }
  if(a.cast){a.cast=null;e.skill=null;a.wait=big?.18:.31}
  if(big&&e.phase===1&&e.hp<=.53*e.maxHp){
   e.phase=2;a.turns=0;a.last=1;event('phase',e);act(e,'cast',.62);return
  }
  let p=null,d=1e4,score=Infinity
  for(const q of s.players){
   const len=dist(q,e)
   if(q.hp<=0||len>(e.active?22:big?13:10.8)||abs(q.y-e.y)>5||dist(q,a.home)>(big?17:21))continue
   if(!e.active&&(len>(big?12.45:9.35)||!visible(e,q)))continue
   if(!e.active&&!big&&abs(delta(face(e,q),e.yaw))>1.96)continue
   const rank=len-(a.prey===q.variant&&a.rage>0?4.5:0)
   if(rank<score){p=q;score=rank;d=len}
  }
  if(!p){
   if(e.active){
    a.hidden+=dt
    if(a.hidden>.81){
     e.active=false;e.hp=e.maxHp;e.poise=0;e.phase=1;a.turns=0;a.last=-1
    }
   }
   e.action='idle';e.speed=0
   if(!e.active&&dist(e,a.home)>.19){
    const path=toward(M,e,a.home,s.props)
    if(path){e.yaw=face(e,path);e.action='walk';e.speed=3.76;stride(e,e.yaw,dt*e.speed)}
   }else if(!e.active)e.yaw=a.home.yaw||0
   return
  }
  a.hidden=0
  if(!e.active){a.wait=.32;e.active=true}
  let range=big?(a.last===1&&!(e.phase===2&&a.turns%3===0)?3.92:9.94):moves[e.variant][1]-.49
  if(d<=range&&visible(e,p)&&a.wait<=0){cast(e,a,p,d);return}
  let next=toward(M,e,p,s.props)
  e.action='idle';e.speed=0
  if(next){
   e.yaw+=delta(face(e,next),e.yaw)*min(1,dt*10)
   if(d>max(1.56,range*.67)||next!==p){
    e.action='walk';e.speed=big?3.51+e.phase*.44:2.96+e.variant%3*.27
    stride(e,face(e,next),e.speed*dt)
   }
  }
 }
 function separate(){
  for(const p of s.players){
   if(p.hp<=0||p.action==='roll'||p.action==='backstab')continue
   for(const e of s.enemies){
    if(e.hp<=0||abs(e.x-p.x)>1.7||abs(p.y-e.y)>1.6)continue
    const overlap=(e.boss>=0?1.24:.89)-xz(p,e)
    if(overlap>0)stride(p,face(e,p),min(overlap,dt*4.65))
   }
  }
 }
 function sub(inputs,one){
  s.t=clock+=dt
  if(s.events.length&&clock-s.events[0].t>2.3)s.events=s.events.filter(e=>clock-e.t<=2.3)
  if(s.wipe>0){
   for(const p of s.players)tick(p,state.get(p))
   s.wipe=max(0,s.wipe-dt)
   if(!s.wipe)enter(s.zone)
   return
  }
  const snap=s
  for(const [i,p] of s.players.entries()){
   player(p,inputs[i]||{},one)
   if(s!==snap||s.wipe)return
  }
  s.enemies.forEach(enemy)
  resolve();separate()
  for(const p of s.players)p.rear=rearTarget(p)
 }
 function step(delta,inputs=[]){
  const len=clamp(finite(delta),0,.25),n=max(1,ceil(len*65));dt=len/n
  for(let j=0;j<n;j++)sub(inputs,j===0)
  return s
 }
 enter(S.zone)
 s.players.forEach(prompt)
 return g
}
