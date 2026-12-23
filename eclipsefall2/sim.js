import {gear,protection,rollPiece,CROW,GUARD,BELL} from './harness.js?v=temple4'
import {level,move,ground,toward,clear,obstructed} from './levels.js?v=temple4'
import {spells,relics,finds,supplies,cofferGift} from './grimoire.js?v=temple4'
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
 ['thrust',12,.37,.97,18],['slam',3.46,5.76,1.19,28],
 ['thrust',9.7,1.1,1.06,19],['slam',3.6,2.01,.94,23],['cast',8.6,PI*2,1.48,16]
]
const mobVital=[1,1.2,1.1,.78,.89,1.07,.84,1.34,.71,1.13,.82]
const attacking=new Set(['attack','thrust','spin','slam'])
const labels={fire:['休整与强化','Rest & strengthen'],revive:['援救同伴','Revive partner'],door:['开门','Open gate'],break:['击碎血陶','Break urn'],lever:['扳动机关','Pull lever'],chest:['打开宝匣','Open coffer'],lore:['读碑','Read tablet'],exit:['通往下一境','Cross over']}
const cmds=['parry','roll','heal','attack']
const worn=(p,id)=>p.relics.includes(id)
const focus=p=>worn(p,4)&&p.hp>0&&p.hp<p.maxHp*.4?1.2:1
const weight=p=>(worn(p,5)?1.22:1)*(p.incense?1.25:1)
const vitals={hp:'maxHp',sp:'maxSp'}
const book=o=>o.kind==='spell'?spells[o.id]:relics[o.id]
function migrate(S,duo){
 // Numeric IDs only. Preserve old world and prop arrays, equipped weapons, bloodstain and levels.
 const known=(a,table)=>Array.isArray(a)?a.filter(i=>Number.isInteger(i)&&i>=0&&i<table.length):[]
 S.spells=[...new Set([0,...known(S.spells,spells)])]
 S.relics=[...new Set(known(S.relics,relics))]
 const seats=[0,1]
 // Once only, credit the contents of coffers already opened in a legacy save.
 const credit=supplies.map(()=>0)
 if(!Array.isArray(S.packs)){
  S.worlds.slice(0,18).forEach((world,zone)=>{
   if(!world)return
   const map=level(zone)
   map.props.forEach((o,j)=>{if(o.type==='chest'&&world.props[j])credit[cofferGift(map,zone,j)]++})
  })
 }
 S.packs=seats.map(i=>supplies.map((_,n)=>{
  const count=S.packs?.[i]?.[n]
  return Number.isSafeInteger(count)?clamp(count,0,99):credit[n]
 }))
 S.votive=S.votive===true
 S.blue=seats.map(i=>{
  const n=S.blue?.[i]
  return Number.isInteger(n)&&n>=0&&n<=6?n:1
 })
 S.armory=[...new Set(known(S.armory,gear))]
 S.armor=seats.map(i=>Array.from({length:4},(_,k)=>{
  const id=S.armor?.[i]?.[k]
  return S.armory.includes(id)&&gear[id].slot===k?id:-1
 }))
 S.flask=seats.map(i=>S.flask?.[i]===1?1:0)
 S.roles=seats.map(i=>[0,1].includes(S.roles?.[i])?S.roles[i]:duo?i:0)
 function pair(owned,a){
  const first=owned.includes(a?.[0])?a[0]:-1
  return [first,owned.includes(a?.[1])&&a[1]!==first?a[1]:-1]
 }
 S.slots=seats.map(i=>[0,...pair(S.spells.slice(1),[S.slots?.[i]?.[1],S.slots?.[i]?.[2]])])
 S.charms=seats.map(i=>pair(S.relics,S.charms?.[i]))
 S.slot=seats.map(i=>[1,2].includes(S.slot?.[i])&&S.slots[i][S.slot[i]]>0?S.slot[i]:0)
}
const base=()=>({zone:0,furthest:0,lv:[0,0,0],money:0,weapons:[0,0],worlds:[],lost:null,deaths:0,kills:0,parries:0,won:false})
function body(o,kind,variant){
 return {...loc(o),yaw:o.yaw||0,hp:0,maxHp:0,kind,variant,action:'idle',u:0,speed:0,weapon:0,phase:1,flash:0}
}
export function create(save=null,duo=false,rng=Math.random){
 const S={...base(),...save}
 migrate(S,duo)
 const g={S,step,configure(index,cmd){
  if(!Number.isInteger(index)||!s.players[index]||typeof cmd!=='string')return false
  return configure(s.players[index],cmd)
 }}
 const state=new WeakMap()
 let M,s,w,drops,dt,boltId=0,seq=0,sequence=0,warningId=0,pending=[],clock=0
 function persist(){
  s.rev=++sequence
  Object.assign(s,{votive:S.votive,lv:S.lv,money:S.money,cost:760+S.lv.reduce((n,v)=>n+v,0)*35,kills:S.kills,deaths:S.deaths,parries:S.parries,furthest:S.furthest,won:S.won,lost:S.lost?.zone===s.zone?S.lost:null,anchor:w.anchor})
 }
 function event(type,o,who=-1,value=0,text=null){
  s.events.push({id:++seq,t:clock,type,...loc(o),who,value,text})
 }
 function say(p,zh,en){event('msg',p,p.variant,0,[zh,en])}
 function award(o,n){S.money+=n;event('gain',o,-1,n);persist()}
 // Keep charges attached to individual bottles while changing the cut
 // between blue and red. Repeated class or quota swaps cannot refill either.
 function allot(p,total,fill=false){
  const a=state.get(p)
  if(fill)a.charged=Array(total).fill(true)
  else {
   const sync=(start,end,left)=>{
    for(let i=start;i<end;i++)if(a.charged[i])left--
    for(let i=end-1;i>=start&&left;i--){
     if(left>0&&!a.charged[i]){a.charged[i]=true;left--}
     if(left<0&&a.charged[i]){a.charged[i]=false;left++}
    }
   }
   sync(0,p.maxBlue,p.blueFlasks)
   sync(p.maxBlue,p.maxFlasks,p.flasks)
   while(a.charged.length<total)a.charged.push(true)
  }
  p.maxFlasks=total
  p.maxBlue=p.role?min(total,S.blue[p.variant]):0
  p.maxRed=total-p.maxBlue
  p.selectedBlue=!!p.maxBlue&&(!p.maxRed||S.flask[p.variant]===1)
  p.blueFlasks=a.charged.slice(0,p.maxBlue).filter(Boolean).length
  p.flasks=a.charged.slice(p.maxBlue,total).filter(Boolean).length
 }
 function setStats(p,fill=false){
  let h=130+S.lv[0]*14+s.clears*2+s.side*3,st=105+S.lv[1]*5,b=3+Math.floor(s.side/6)
  if(p.role){h=round(.68*h);st=round(.78*st)}
  if(worn(p,0))h+=24
  if(worn(p,2))st+=16
  p.maxMp=p.role?100+S.lv[1]*4+s.clears+(worn(p,1)?25:0):0
  if(fill){
   p.mp=p.maxMp;p.hp=h;p.sp=st;p.cd=p.ward=0
   const a=state.get(p)
   a.mirror=0;a.cds.fill(0);a.reserves={};a.mana=null
  }else{
   p.hp=min(p.hp,h);p.sp=min(p.sp,st);p.mp=min(p.mp,p.maxMp)
  }
  p.maxHp=h;p.maxSp=st
  allot(p,b,fill)
 }
 // Share a single underlying fraction across both charm and class swaps.
 // Repeated conversions between rounded gauges must not generate HP or SP.
 function refit(p){
  const saved=state.get(p).reserves
  for(const k in vitals){
   const cap=p[vitals[k]]
   if(cap!==saved[k]?.cap||p[k]!==saved[k]?.value)saved[k]={ratio:p[k]/cap}
  }
  setStats(p)
  for(const k in vitals){
   const stat=saved[k]
   stat.cap=p[vitals[k]]
   stat.value=p[k]=max(k==='hp'&&stat.ratio>0?1:0,round(stat.ratio*stat.cap))
  }
 }
 function fire(n){return n<0?M.start:n<3?M.bosses[n]:M.fires?.[n-3]||M.start}
 function spawn(j){
  const o=fire(w.anchor),p=body(o,'player',j)
  if(w.anchor>=0)p.yaw+=PI
  move(M,p,(j?1:-1)*1.05*cos(p.yaw)+1.1*sin(p.yaw),(j?-1:1)*1.05*sin(p.yaw)+1.1*cos(p.yaw),s.props)
  Object.assign(p,{drinkBlue:false,armor:S.armor[j],protection:protection(S.armor[j]),pack:S.packs[j],incense:false,role:S.roles[j],slots:S.slots[j],slot:S.slot[j],relics:S.charms[j],casting:-1,canEquip:true,canRole:true,
   lock:-1,rear:-1,prompt:null,camp:false,target:'',rescue:0,weapon:S.weapons[j]||0})
  state.set(p,{cds:Array(spells.length).fill(0),inv:1.13,regen:0,timer:0,repeat:0,queue:'',intent:null,combo:0,end:0,parry:0,cool:0,acid:0,roll:0})
  setStats(p,true);return p
 }
 function spawnEnemy(o,boss=-1){
  const big=boss>=0,variant=big?(boss===2?s.zone:s.zone*2+boss):o.variant
  const e=body(o,big?boss===2?'side':'boss':'mob',variant)
  let grade=1+.196*s.zone+(boss===1?.145:0)
  const hp=round((big?[730,865,682][boss]*(1+.237*s.zone):93*mobVital[variant]*grade)*(duo?big?1.9:1.5:1))
  Object.assign(e,{boss,hp:big&&s.bosses[boss]?0:hp,maxHp:hp,poise:0,maxPoise:round((big?170+s.zone*5:73+s.zone*1.7)*(duo?big?1.55:1.22:1)),active:false,broken:0,skill:null})
  if(!big&&variant===CROW)e.lift=1.38
  if(!big&&variant===GUARD)e.guard=true
  if(e.hp===0){e.action='dead';e.u=1}
  state.set(e,{home:o,timer:0,wait:0,idx:0,rest:0,rage:0,hidden:0,last:-1,prey:-1,turns:0,cool:0,stagger:0})
  return e
 }
 function enemies(){
  pending=[];s.warnings=[];s.bolts=[]
  s.enemies=(duo?M.mobs.concat(M.duo||[]):M.mobs).map(o=>spawnEnemy(o)).concat(M.bosses.map((o,j)=>spawnEnemy(o,j)))
  s.enemies.forEach((e,i)=>state.get(e).idx=i)
 }
 function enter(z,travel=false){
  S.zone=z;S.furthest=max(S.furthest,z)
  M=g.M=level(z);drops=finds(M)
  // Resized walks and new walls must never swallow a legacy bloodstain.
  if(z===0&&S.lost?.zone===0){
   const {x,y,z:depth}=S.lost
   if(![x,y,depth].every(Number.isFinite)||abs(ground(M,x,y,depth)-y)>.1||obstructed(M,x,y,depth))
    Object.assign(S.lost,loc(M.start))
  }
  w=S.worlds[z]??={props:Array(M.props.length).fill(0),bosses:[0,0,0],anchor:-1}
  while(w.props.length<M.props.length)w.props.push(0)
  if(!Array.isArray(w.loot))w.loot=[]
  w.loot=w.loot.filter(item=>item&&Number.isInteger(item.id)&&gear[item.id]&&[item.x,item.y,item.z].every(Number.isFinite))
  const events=s?.events??[]
  s=g.s={zone:z,loot:w.loot,armory:S.armory,spells:S.spells,relics:S.relics,t:clock,duo,events,wipe:0,props:w.props,bosses:w.bosses,side:0,clears:0}
  for(const a of S.worlds)if(a){s.clears+=a.bosses[0]+a.bosses[1];s.side+=a.bosses[2]}
  if(travel)w.anchor=-1
  s.players=duo?[spawn(0),spawn(1)]:[spawn(0)]
  enemies();s.players.forEach(permissions);persist()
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
  // A partner may still be viewing the fire menu. That must not suppress
  // a new, successful rest request from the other seat.
  w.anchor=n;enemies()
  for(const q of s.players){q.incense=false;setStats(q,true)}
  persist()
  p.camp=true
  event('camp',p,p.variant,0,labels.fire)
 }
 function atFire(p){
  const close=o=>dist(p,o)<=3.6&&visible(p,o)
  return close(M.start)||M.fires?.some(close)||M.bosses.some((o,n)=>s.bosses[n]&&close(o))
 }
 function permissions(p){
  p.canEquip=p.hp>0&&state.get(p).timer<=0&&peaceful()
  p.canRole=p.canEquip&&atFire(p)
 }
 function configure(p,cmd){
  permissions(p)
  if(!p.canEquip)return false
  // Never trust the remote UI to enforce spell ownership or legal slot ranges.
  if(/^blue:[0-6]$/.test(cmd)){
   const n=Number(cmd[5])
   if(!p.role||!p.camp||!p.canRole||n>p.maxFlasks)return false
   S.blue[p.variant]=n
   allot(p,p.maxFlasks)
  }else if(/^armor:[0-3]:(-1|[0-9]{1,3})$/.test(cmd)){
   const [,slot,n]=cmd.split(':').map(Number)
   if(n!==-1&&(!S.armory.includes(n)||gear[n].slot!==slot))return false
   p.armor[slot]=n
   p.protection=protection(p.armor)
  }else if(/^use:[012]$/.test(cmd)){
   const n=Number(cmd[4])
   if(!p.pack[n]||n===0&&p.flasks>=p.maxRed||n===1&&p.incense||n===2&&S.votive)return false
   if(n===0)p.flasks++
   if(n===1)p.incense=true
   if(n===2)S.votive=true
   p.pack[n]--
   const item=supplies[n].name
   event('msg',p,n===2?-1:p.variant,0,['已使用 · '+item[0],'Used · '+item[1]])
  }else if(/^role:[01]$/.test(cmd)){
   if(!p.canRole)return false
   const next=Number(cmd[5])
   if(next===p.role)return true
   const a=state.get(p)
   if(p.role)a.mana=p.mp
   S.roles[p.variant]=p.role=next
   refit(p)
   if(p.role)p.mp=min(p.maxMp,a.mana??p.maxMp)
   p.cd=p.role?a.cds[p.slots[p.slot]]:0
  }else{
   const m=/^(slot|charm):([0-2]):(-1|[0-9]{1,2})$/.exec(cmd)
   if(!m)return false
   const magic=m[1]==='slot',i=Number(m[2]),id=Number(m[3])
   const arr=magic?p.slots:p.relics,known=magic?S.spells:S.relics
   if(i>=arr.length||magic&&(!i||!id)||id!==-1&&!known.includes(id))return false
   const old=arr.indexOf(id)
   if(id!==-1&&old>=0)arr[old]=arr[i]
   arr[i]=id
   if(p.slots[p.slot]<0)p.slot=S.slot[p.variant]=0
   p.cd=p.role?state.get(p).cds[p.slots[p.slot]]:0
   if(!magic)refit(p)
  }
  persist()
  return true
 }
 function command(p,cmd){
  if(cmd==='leave:0'){p.camp=false;return}
  if(typeof cmd==='string'&&/^(role|slot|charm|use|blue|armor):/.test(cmd)){
   if(!configure(p,cmd))say(p,'暂时无法更换','Cannot change that now')
   return
  }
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
   drops.forEach((o,j)=>{if(!collected(o))test(o,'find',j,3.1)})
   for(const o of w.loot)test(o,'loot',o.id,3.15)
   test(M.start,'fire',-1,3.6)
   M.fires?.forEach((o,j)=>test(o,'fire',j+3,3.6))
   M.bosses.forEach((o,j)=>{if(s.bosses[j])test(o,'fire',j,3.6)})
   for(let j=0;j<M.props.length;j++){
    const o=M.props[j]
    if(o.type==='hazard'||s.props[j]&&o.type!=='lore'||abs(o.x-p.x)>9)continue
    test(o,o.type,j,o.type==='door'?3.7:3.18)
   }
  }
  p.target=type;p.prompt=labels[type]||null;a.interact=idx
  if(type==='find'){
   const o=drops[idx],name=book(o).name
   p.prompt=[(o.kind==='spell'?'拾取法术 · ':'拾取遗物 · ')+name[0],'Take '+name[1]]
  }
  if(type==='loot'){
   const name=gear[idx].name
   p.prompt=['拾取 · '+name[0],'Take · '+name[1]]
  }
  if(type==='door')p.prompt=locked(p,M.props[idx])||labels.door
  if(type==='exit'&&s.zone===17)p.prompt=M.props[idx].text
  if(p.camp&&(type!=='fire'||!peaceful()))p.camp=false
 }
 const collected=o=>(o.kind==='spell'?S.spells:S.relics).includes(o.id)
 function collect(p,o){
  if(collected(o))return
  const magic=o.kind==='spell',name=book(o).name
  ;(magic?S.spells:S.relics).push(o.id)
  for(const q of s.players){
   const arr=magic?q.slots:q.relics,i=arr.indexOf(-1)
   if(i<0)continue
   arr[i]=o.id
   if(!magic)refit(q)
  }
  persist()
  event('learn',o,p.variant,o.id,name)
  s.events.at(-1).kind=o.kind
  event('msg',o,-1,o.id,[(magic?'习得法术 · ':'寻获遗物 · ')+name[0],(magic?'Spell learned · ':'Relic found · ')+name[1]])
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
   // One charge per seal, once per save. Resting cannot farm a lever.
   for(const q of s.players)if(q.role&&q.hp>0&&q.blueFlasks<q.maxBlue){
    q.blueFlasks++
    say(q,'补充蓝元素瓶','Blue flask refilled')
   }
   event('msg',o,-1,0,o.num===3?['赤印已解','Red seal released']:['白印已解','White seal released'])
  }else if(t==='break'){
   award(o,24+3*s.zone)
   if(j%4===1&&p.role&&p.blueFlasks<p.maxBlue){p.blueFlasks++;say(p,'补充蓝元素瓶','Blue flask refilled')}
   else if(j%4===1&&p.flasks<p.maxRed){p.flasks++;say(p,'补充红元素瓶','Recovered a flask')}
  }else if(t==='lore')award(o,72+7*s.zone)
  else if(t==='chest'){
   award(o,248+28*s.zone)
   const n=cofferGift(M,s.zone,j),name=supplies[n].name
   for(const q of s.players){
    if(q.role&&q.blueFlasks<q.maxBlue)q.blueFlasks++
    else q.flasks=min(q.maxRed,q.flasks+1)
    q.pack[n]++
   }
   event('msg',o,-1,0,['宝匣 · '+name[0]+' ×1  已入背包','Coffer · '+name[1]+' ×1 acquired'])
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
  else if(p.target==='loot'){
   const index=w.loot.findIndex(o=>o.id===a.interact)
   if(index<0)return false
   const [o]=w.loot.splice(index,1),name=gear[o.id].name
   S.armory.push(o.id)
   event('equip',o,p.variant,o.id)
   event('msg',o,-1,o.id,['收入背包 · '+name[0],'Acquired · '+name[1]])
   persist()
  }
  else if(p.target==='find')collect(p,drops[a.interact])
  else take(p,a.interact)
  return true
 }
 function dropArmor(e){
  const id=rollPiece(e,s.zone,rng)
  if(id<0)return
  const item=gear[id],name=item.name
  // No duplicate gear or unbounded ground piles during repeated rest cycles.
  if(S.armory.includes(id)||w.loot.some(o=>o.id===id)){
   const n=80+12*s.zone
   award(e,n)
   event('msg',e,-1,id,[name[0]+' · 重复折为血钱 +'+n,name[1]+' · Duplicate +'+n+' coins'])
   return
  }
  w.loot.push({...loc(e),id})
  event('drop',e,-1,id)
  event('msg',e,-1,id,['护甲掉落 · '+name[0],'Armour dropped · '+name[1]])
  persist()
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
    setStats(q);q.flasks=min(q.flasks+1,q.maxRed)
    q.hp=min(q.maxHp,q.hp+round(q.maxHp*.22))
   }
   const name=M.bosses[n].name
   event('boss',M.bosses[n],-1,n,[name[0]+(side?' · 获得血契':' · 篝火燃起'),name[1]+(side?' · Blood pact gained':' · Fire kindled')])
   award(e,(side?651:543)+s.zone*59)
  }
  dropArmor(e)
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
  if(p.role||p.hp<=0||p.sp<rearCost||a.timer>0)return -1
  let best=Infinity,id=-1
  for(let i=0;i<s.enemies.length;i++){
   if(p.lock>=0&&p.lock!==i)continue
   const e=s.enemies[i]
   if(e.boss>=0||e.lift>.62||e.hp<=0||e.broken>0||e.action==='pinned'||abs(e.x-p.x)>2.68||abs(e.y-p.y)>1.65)continue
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
   const val=round((96+blades[p.weapon][0]*1.55)*edgeScale()*focus(p)*cursed(e))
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
   if(e.lift>.72)continue
   if(blockedByShield(p,e,post*a.mult))continue
   const b=state.get(e),crit=e.broken>0
   const val=round(power*edgeScale()*a.mult*focus(p)*cursed(e)*(crit?3.35:1))
   e.hp-=val;e.flash=1;e.active=true;b.prey=p.variant;b.rage=2.3
   event(crit?'crit':'hit',e,p.variant,val)
   if(e.hp<=0){kill(p,e);continue}
   if(crit){
    e.poise=0;e.broken=0;b.cast=null;e.skill=null
    pending=pending.filter(o=>o.e!==e)
    act(e,'hurt',.59);b.stagger=2.7;a.inv=max(a.inv,.36)
   }else stagger(e,post*a.mult*weight(p))
  }
  M.props.forEach((o,j)=>{if(o.type==='break'&&!s.props[j]&&dist(p,o)<range&&inCone(o,half+.14)&&visible(p,o))take(p,j)})
 }
 // Spells and all hit registration run on the host. Only bolt positions and
 // stable IDs go on the wire, never references to the target or spell state.
 const cursed=e=>e.curse>0?1.3:1
 const targetable=e=>e.hp>0&&e.action!=='pinned'
 function heal(q,n){
  q.hp=min(q.maxHp,q.hp+round(q.maxHp*n))
  event('heal',q,q.variant)
 }
 // A raised tower shield stops direct frontal hits. Flank during the windup,
 // build posture against the shield or punish its deliberately long recovery.
 function blockedByShield(p,e,post){
  if(!e.guard||e.action==='hurt'||e.broken>0||abs(delta(face(e,p),e.yaw))>1.18)return false
  e.active=true;e.flash=.42
  event('block',e,p.variant)
  stagger(e,max(10,post*.88)*weight(p))
  if(e.broken)e.guard=false
  return true
 }
 function magicHit(p,e,power,post,direct=false){
  if(!targetable(e))return
  if(direct&&blockedByShield(p,e,post))return
  const a=state.get(e),value=round(power*.75*cursed(e))
  e.hp-=value;e.flash=1;e.active=true;a.prey=p.variant;a.rage=2.3
  event('hit',e,p.variant,value)
  if(e.hp<=0)kill(p,e)
  else if(post>0)stagger(e,post*weight(p))
 }
 function cycle(p,a){
  if(!p.role)return
  for(let i=1;i<3;i++){
   const n=(p.slot+i)%3,id=p.slots[n]
   if(id<0)continue
   p.slot=S.slot[p.variant]=n;p.cd=a.cds[id];persist()
   return
  }
  say(p,'拾取沿途的法术卷轴','Find scrolls along the way')
 }
 function chant(p,a,b){
  const id=p.slots[p.slot],m=spells[id],ally=s.players[1-p.variant]
  if(a.cds[id]>.001){say(p,'法术未就绪','Spell on cooldown');return}
  if(p.mp<m.cost){
   if(p.blueFlasks)say(p,'法力不足 · 饮用蓝元素瓶','Low MP · Drink a blue flask')
   else say(p,'法力不足 · 回余火补充','Out of MP · Rest at a fire')
   return
  }
  if(m.type==='mend'&&!p.flasks){say(p,'红元素瓶已空','Out of flasks');return}
  if(m.type==='ferry'&&ally?.hp<=0&&(dist(p,ally)>m.range||!visible(p,ally))){
   say(p,'请靠近倒下的同伴','Move closer to your fallen ally');return
  }
  if(!spend(p,m.sp))return
  a.locked=b;a.done=false;a.roll=0;a.end=0
  p.yaw=b?face(p,b):a.aim;p.casting=id
  act(p,'cast',m.len)
 }
 function release(p,a){
  const id=p.casting,m=spells[id],type=m.type,yaw=p.yaw,q=s.players[1-p.variant]
  const allies=s.players.filter(o=>o===p||o.hp>0&&dist(p,o)<=m.radius&&visible(p,o))
  if(type==='mend'&&(!p.flasks||allies.every(o=>o.hp>=o.maxHp))){
   say(p,'无需治疗','No healing needed');return
  }
  if(type==='ferry'&&q?.hp<=0&&(dist(p,q)>m.range||!visible(p,q)))return
  if(!p.role||p.mp<m.cost)return
  p.mp-=m.cost
  a.cds[id]=m.cd;p.cd=a.cds[p.slots[p.slot]]
  event('magic',p,p.variant,id)
  const burst=o=>event('burst',o,p.variant,id)
  if(type==='mend'||type==='ward'){
   if(type==='mend')p.flasks--
   for(const ally of allies){
    if(type==='mend')heal(ally,.63)
    else ally.ward=max(6,ally.ward)
    burst(ally)
   }
   return
  }
  if(type==='mirror'){p.ward=max(p.ward,4);a.mirror=4;burst(p);return}
  if(type==='ferry'){
   if(q?.hp<=0){resurrect(q,.5);burst(q)}
   else {p.ward=max(6,p.ward);p.sp=p.maxSp;burst(p)}
   return
  }
  const power=m.power*edgeScale()*focus(p)
  const reach=max(m.range,m.radius)
  const near=s.enemies.filter(e=>targetable(e)&&dist(p,e)<=reach&&visible(p,e))
  const arc=e=>abs(delta(face(p,e),yaw))
  const rank=e=>arc(e)*7+dist(p,e)
  const targets=near.filter(e=>arc(e)<.78||xz(p,e)<1.4).sort((a,b)=>rank(a)-rank(b))
  const lock=near.includes(a.locked)?a.locked:null,lead=lock||targets[0]
  if(lead)p.yaw=face(p,lead)
  if(type==='tide'||type==='chord'){
   burst(p)
   for(const e of near)magicHit(p,e,power,m.poise)
   if(type==='tide'&&near.length)heal(p,min(3,near.length)*.03)
   return
  }
  if(type==='needle'||type==='gust'){
   for(const e of near){
    const angle=abs(delta(face(p,e),p.yaw))
    if(type==='needle'?angle>PI/2||xz(p,e)*sin(angle)>1.28:angle>1.25)continue
    magicHit(p,e,power,m.poise,true);burst(e)
    if(type==='gust'&&e.boss<0&&e.hp>0)stride(e,face(p,e),2.7)
   }
   return
  }
  function launch(target,angle,spread=0){
   const bolt={x:p.x,y:p.y+1.21,z:p.z,spell:id,who:p.variant,id:++boltId}
   const mult=type==='maw'?1+1.8*(1-p.hp/p.maxHp):1
   state.set(bolt,{p,target,angle,spread,foot:p.y,left:m.range,damage:power*mult})
   s.bolts.push(bolt)
  }
  if(type==='eyes'){
   for(let i=-2;i<=2;i++)launch(lock||targets[(i+2)%max(1,targets.length)],p.yaw+i*.18,i*.19)
  }else if(type==='salt'){
   for(let i=-3;i<=3;i++)launch(null,p.yaw+i*.158)
  }else launch(lead,p.yaw)
 }
 function impact(b,o,hit){
  const {p,damage}=state.get(b),m=spells[b.spell]
  event('burst',o,p.variant,b.spell)
  if(m.type==='lotus'&&!hit)return
  if(m.type==='lotus'){
   s.events.at(-1).seed=true
   hit.lotus=2;state.get(hit).seed={p,damage,id:b.spell};return
  }
  for(const e of s.enemies){
   if(!targetable(e)||e!==hit&&(!m.radius||dist(o,e)>m.radius||!visible(o,e)))continue
   const a=state.get(e),heavy=m.type==='spine'&&(e.hp<e.maxHp*.3||e.broken>0)
   magicHit(p,e,damage*(heavy?3:1),m.poise,e===hit&&!m.radius)
   if(!e.hp)continue
   if(m.type==='curse')e.curse=8
   if(m.type==='slow')e.slow=7
   if(m.type==='venom'){
    if(!e.venom)a.tock=1
    e.venom=6;a.poison={p,power:damage*.59}
   }
  }
 }
 function advance(b){
  const a=state.get(b),m=spells[b.spell],t=a.target
  const d=min(a.left,dt*(m.type==='eclipse'?16:24))
  const aim=t&&targetable(t)
  if(aim){
   const drift=a.spread*max(0,1-(m.range-a.left)/3)
   a.angle=face(b,t)+drift
  }
  const start={...loc(b),y:a.foot},x=b.x+d*sin(a.angle),z=b.z+d*cos(a.angle),y=ground(M,x,a.foot,z)
  // Walk bolts over the same connected decks as players. A closed gate,
  // broken span or different storey stops the spell before it can deal damage.
  if(abs(y-a.foot)>.75||!visible(start,{x,y,z})){
   impact(b,start,null);return false
  }
  b.x=x;b.z=z;a.foot=y;a.left-=d
  b.y=y+(aim&&t.boss>=0?1.63:1.15)+(aim?t.lift||0:0)
  const o={x,y,z}
  for(const e of s.enemies){
   if(!targetable(e)||e.lift>.72&&e!==t||dist(o,e)>(e.boss>=0?1.12:.72)||!visible(o,e))continue
   impact(b,e,e);return false
  }
  if(a.left<=.001){impact(b,o,null);return false}
  return true
 }
 function afflictions(e){
  const a=state.get(e)
  if(e.lotus>0){
   e.lotus=max(0,e.lotus-dt)
   if(!e.lotus){
    const {p,damage,id}=a.seed
    event('burst',e,p.variant,id)
    for(const q of s.enemies)if(targetable(q)&&dist(q,e)<=spells[id].radius&&visible(q,e))magicHit(p,q,damage,spells[id].poise)
    a.seed=null
   }
  }
  if(e.hp<=0)return
  if(e.curse>0)e.curse=max(0,e.curse-dt)
  if(e.slow>0)e.slow=max(0,e.slow-dt)
  if(e.venom>0){
   e.venom=max(0,e.venom-dt);a.tock-=dt
   if(a.tock<=.0001){a.tock+=1;magicHit(a.poison.p,e,a.poison.power,0)}
  }
 }
 function resurrect(q,fraction){
  q.hp=round(q.maxHp*fraction);q.sp=q.maxSp
  const a=state.get(q);a.inv=2.02;a.timer=0;q.action='idle'
  event('revive',q,q.variant)
 }
 function dead(p){
  const a=state.get(p);a.queue='';a.intent=null
  p.hp=0;p.casting=-1;p.ward=a.mirror=0;p.canEquip=p.canRole=false;p.rear=-1;p.camp=false;p.prompt=null;p.rescue=0;act(p,'dead',1.12);event('death',p,p.variant)
  if(s.players.some(q=>q.hp>0))return
  s.wipe=3.1;S.deaths++
  if(S.votive){
   S.votive=false;persist()
   event('msg',p,-1,0,['护魂钱已碎 · 血钱保留','Votive Coin spent · coins kept'])
   return
  }
  S.lost=S.money?{...loc(p),zone:s.zone,money:S.money}:null
  S.money=0;persist()
 }
 function harm(p,e,value,red){
  const a=state.get(p)
  if(a.inv>0||p.action==='backstab'||p.hp<=0||s.wipe)return
  if(e&&!red&&p.action==='parry'&&a.parry>0&&abs(delta(face(p,e),p.yaw))<1.86){
   S.parries++;persist();a.inv=.43;a.parry=0
   if(worn(p,3))heal(p,.06)
   p.sp=min(p.maxSp,p.sp+17);stagger(e,e.maxPoise*(e.boss<0?1:.61));event('parry',p,p.variant);return
  }
  a.parry=0
  p.casting=-1
  const reflect=e&&a.mirror>0?value*2:0
  if(e)value=max(1,round(value*(1-(red?p.protection.res:p.protection.def)/100)))
  if(p.ward>0)value=max(1,round(value*.48))
  p.hp-=value;p.flash=1;p.camp=false;p.rescue=0;a.inv=e?.62:1.05
  event('hurt',p,p.variant,value)
  if(p.hp<=0)dead(p)
  else act(p,'hurt',.298)
  if(reflect){a.mirror=0;event('burst',e,p.variant,10);magicHit(p,e,reflect,20)}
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
  }else if(c==='attack'&&p.role){
   chant(p,a,b)
  }else if(c==='attack'&&!p.role){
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
   const blue=a.queuedBlue&&p.role
   if(blue&&p.mp>=p.maxMp)say(p,'法力已满','MP is full')
   else if(blue&&!p.blueFlasks)say(p,'蓝元素瓶已空','Out of blue flasks')
   else if(!blue&&p.hp>=p.maxHp)say(p,'气血已满','Health is full')
   else if(!blue&&!p.flasks)say(p,'红元素瓶已空','Out of red flasks')
   else{act(p,'heal',.88);a.done=false;p.drinkBlue=blue}
  }
 }
 function player(p,input,one){
  const a=state.get(p)
  tick(p,a)
  if(p.hp<=0)return
  a.inv-=dt;a.regen-=dt;a.parry-=dt;a.cool-=dt;a.roll-=dt;a.repeat-=dt
  a.mirror=max(0,a.mirror-dt);p.ward=max(0,p.ward-dt)
  for(let j=0;j<a.cds.length;j++)if(a.cds[j]>0)a.cds[j]=max(0,a.cds[j]-dt)
  if(p.role){
   p.cd=a.cds[p.slots[p.slot]]
   if(one&&input.cycle)cycle(p,a)
   if(one&&input.swap&&p.maxRed&&p.maxBlue){
    p.selectedBlue=!p.selectedBlue;S.flask[p.variant]=Number(p.selectedBlue)
    persist()
   }
  }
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
   if(cmd){a.queue=cmd;a.repeat=.295;if(cmd==='heal')a.queuedBlue=p.selectedBlue}
  }
  // Queue a counter as the roll ends, or dodge after a committed blade
  // has passed its hit frame. Neither branch cancels pre-hit commitment.
  if(p.action==='roll'&&p.u>.78&&a.queue==='attack')a.timer=0
  if((attacking.has(p.action)||p.casting>=0)&&a.done&&p.u>.73&&a.queue==='roll'&&p.sp>=23)a.timer=0
  if(a.timer<=0){
   a.victim=null;p.casting=-1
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
    if(walk){p.camp=false;stride(p,angle,p.speed*dt)}
   }
  }else if(p.action==='backstab'){
   backstab(p,a)
  }else if(p.action==='roll'){
   stride(p,p.yaw,dt*(p.u<.67?9.76:3.43))
  }else if(p.action==='heal'){
   if(!a.done&&p.u>=.64){
    a.done=true
    if(p.drinkBlue){
     if(p.blueFlasks>0&&p.mp<p.maxMp){
      p.blueFlasks--;p.mp=min(p.maxMp,p.mp+round(p.maxMp*.6));event('mana',p,p.variant)
     }
    }else if(p.flasks>0&&p.hp<p.maxHp){
     p.flasks--;heal(p,.48)
    }
   }
  }else if(p.action==='cast'&&p.casting>=0){
   if(!a.done&&p.u>=.55){a.done=true;release(p,a)}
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
    resurrect(q,.45)
   }
  }
  if(a.regen<=0&&a.timer<=0)p.sp=min(p.maxSp,p.sp+dt*(worn(p,2)?44:36)*(1-p.protection.penalty/100))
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
   if(kind===CROW){
    // Commit to one landing spot. A roll leaves the crow grounded and exposed.
    Object.assign(v,{z:d,r:2.28,arc:PI*2})
    path.push({t:.44,x:0,z:d,len:.57})
   }
   if(kind===GUARD){
    e.guard=true
    path.push({t:.54,x:0,z:min(1.35,d*.52),len:.34})
   }
   if(kind===BELL)Object.assign(v,{inner:2.45,r:8.6,red:true})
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
  const recovery=big?e.phase===2?.66:.84:kind===CROW?1.89:kind===GUARD?1.28:kind===BELL?1.66:kind===4?.64:.94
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
   if(e.boss<0&&e.variant===BELL){
    for(const q of s.enemies){
     if(q===e||q.boss>=0||q.hp<=0||q.hp>=q.maxHp||dist(e,q)>8.6||!visible(e,q))continue
     q.hp=min(q.maxHp,q.hp+round(.18*q.maxHp));event('heal',q)
    }
   }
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
  const flying=!big&&e.variant===CROW,shield=!big&&e.variant===GUARD
  if(shield)e.guard=e.hp>0&&!e.broken&&e.action!=='pinned'&&(a.cast?a.len-a.timer<.63:a.timer<=0)
  if(flying){
   const t=a.cast?a.len-a.timer:0
   const height=e.hp<=0||e.broken||e.action==='pinned'||e.action==='hurt'?0:
    a.cast?(t<.44?1.4+t*1.7:2.15*clamp((1.01-t)/.57,0,1)):1.43+.13*sin(clock*4+i)
   e.lift+=clamp(height-e.lift,-dt*6,dt*3.9)
  }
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
   const rank=len-(duo&&flying&&q.role?4:0)-(a.prey===q.variant&&a.rage>0?4.5:0)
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
  if(d<=range&&visible(e,p)&&a.wait<=0&&(!shield||abs(delta(face(e,p),e.yaw))<.63)){cast(e,a,p,d);return}
  let next=toward(M,e,p,s.props)
  e.action='idle';e.speed=0
  if(next){
   const turn=delta(face(e,next),e.yaw)
   e.yaw+=shield?clamp(turn,-2.1*dt,2.1*dt):turn*min(1,dt*10)
   if(d>max(1.56,range*.67)||next!==p){
    e.action='walk';e.speed=(big?3.51+e.phase*.44:2.96+e.variant%3*.27)*(e.slow>0?.35:1)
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
    if(overlap>0&&!(e.lift>.72))stride(p,face(e,p),min(overlap,dt*4.65))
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
  s.enemies.forEach(afflictions)
  if(s.bolts.length)s.bolts=s.bolts.filter(advance)
  s.enemies.forEach(enemy)
  resolve();separate()
  for(const p of s.players){p.rear=rearTarget(p);permissions(p)}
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
