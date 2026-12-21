import {pilgrimage,tr} from './pilgrimage.js?v=hearth10'
import {mapFor} from './levels.js?v=hearth10'
import {navigation,height,nearPort} from './navigation.js?v=vow9'
export {mapFor}
import {cutPath,strikes} from './combat.js?v=steel6'
const ggbT = globalThis.GGB?.t ?? (text => text);
export const lands=[
 [ggbT('断钟王城'),'CITADEL OF BELLS',ggbT('城门开启的那夜，守门人亲手拔了钟舌。')],
 [ggbT('葬潮号残骸'),'THE DROWNED VIGIL',ggbT('冰海封住了这艘归航的船。底舱的水手仍守着最后一班岗。')],
 [ggbT('绯叶祠'),'VERMILION SHRINE',ggbT('献血者在树上系一缕红线。如今，整片林子都红了。')],
 [ggbT('幽晶墓窟'),'VIOLET SEPULCHRE',ggbT('死者的梦从矿脉里长了出来。')],
 [ggbT('熔锁炉庭'),'CINDER FOUNDRY',ggbT('王命铸师将太阳钉在天空。第十二枚钉，是他的心。')],
 [ggbT('蚀天王座'),'THE LAST MERIDIAN',ggbT('你终于知道，谁在用手掌遮住最后一束光。')]
]
export const weapons=[
 [ggbT('誓卫直剑'),ggbT('均衡连斩，弹反后迅速接处决。'),31,2.64,.45,15,24],
 [ggbT('断钟巨刃'),ggbT('挥刀较慢，破势和单击伤害最高。'),51,3.16,.76,29,42],
 [ggbT('逐日长枪'),ggbT('出手快，突刺远，横向判定窄。'),26,3.62,.44,14,17]
]
export const rings=[
 [ggbT('旧钟舌'),ggbT('弹反回 10 点生命')],[ggbT('引灯芯'),ggbT('血瓶上限 +1')],[ggbT('狼牙'),ggbT('精力上限 +30')],[ggbT('霜铁'),ggbT('格挡精力消耗减半')],
 [ggbT('赤绳'),ggbT('第三击回复 7 点生命')],[ggbT('落英'),ggbT('翻滚消耗减少 8 点')],[ggbT('紫晶簇'),ggbT('处决伤害 +60%')],[ggbT('守梦骨'),ggbT('生命上限 +50')],
 [ggbT('炉心'),ggbT('滚攻与跑攻伤害 +30%')],[ggbT('锈锁环'),ggbT('削韧 +35%')],[ggbT('王之瞳'),ggbT('满血时伤害 +30%')],[ggbT('残日'),ggbT('濒死时伤害 +65%')]
]
export const names=[ggbT('无声守门人 · 铎'),ggbT('引灯主教 · 维兰'),ggbT('雪原猎王 · 戈尔'),ggbT('白夜剑圣 · 伊蕾'),ggbT('刽子手 · 赤官'),ggbT('祠主 · 绯羽'),ggbT('深眠祭司 · 索拉'),ggbT('幽晶猎手 · 镜'),ggbT('熔铁巨匠 · 雷沃'),ggbT('锁刑公 · 荆'),ggbT('负日者 · 弥迦'),ggbT('蚀日君王 · 奥兰'),ggbT('失誓卫兵'),ggbT('弃甲斧手'),ggbT('巡城枪卫'),ggbT('盲眼祭司')]
// Damage, range, anticipation, recovery, stamina damage. Boss decks change after half health.
export const moves={
 cut:[ggbT('斩'),17,2.67,.63,.73,21],axe:[ggbT('断首'),26,3.16,1.13,1.15,46],stab:[ggbT('突刺'),19,3.88,.78,.82,29],
 fire:[ggbT('魂火'),19,12,1.04,1.26,23],sweep:[ggbT('回身斩'),21,3.7,.78,.65,31],rush:[ggbT('冲锋'),23,8,.9,1.05,40],
 flash:[ggbT('连斩'),14,3.14,.48,.43,19],smash:[ggbT('裂地'),29,4.2,1.18,1.34,50],
 wave:[ggbT('震波'),22,8,1.1,1.05,35],rain:[ggbT('星坠'),27,14,.92,1.16,50],fan:[ggbT('扇火'),18,13,.95,.96,31],
 nova:[ggbT('近身爆裂'),32,4.8,1.43,1.24,60],line:[ggbT('焚径'),25,12,1.05,1.22,49],crown:[ggbT('日冕'),28,15,1.45,1.28,50],
 shade:[ggbT('影袭'),22,6,.82,.82,32],scythe:[ggbT('血轮'),21,5,1.01,1.08,29]
}
export const decks=[
 ['cut axe sweep','rush cut flash smash'],['fire rain cut','fan rain wave fire'],
 ['stab rush stab','rush flash stab wave'],['cut flash sweep','flash flash axe shade'],
 ['axe smash cut','line smash sweep axe'],['stab scythe flash','scythe rush flash stab scythe'],
 ['rain fire wave','rain fan rain nova'],['shade cut flash','shade sweep shade flash'],
 ['smash line axe','line wave smash nova'],['rush axe wave','scythe line rush smash'],
 ['fan crown fire','crown rain fan wave'],['cut rush axe sweep','shade flash crown smash rush fan'],
 ...['cut cut','axe cut','stab stab','fire fire'].map(d=>[d,d])
].map(pair=>pair.map(s=>s.split(' ')))
export const unblock=new Set(['nova','smash','line','rain','wave','crown','scythe'])
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.y??0)-(b.y??0))
export const angle=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
export const diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export function fresh(){return {zone:0,stage:0,checkpoint:24,xp:0,level:[0,0,0],weapon:0,found:[],equipped:[],read:[],keys:[],lost:null,ng:0,deaths:0,kills:0,parries:0,seconds:0,ending:0}}
export function init(save,fx=()=>{}){
 const S=save, M=mapFor(S.zone),has=id=>S.equipped.includes(id)
 // Map old linear checkpoints onto the equivalent encounter and preserve keys,
 // loot, upgrade levels and lost currency. New anchors remember their storey.
 const cleared=S.ng?12:S.zone*2+S.stage
 S.crowns??=Array.from({length:cleared},(_,i)=>i+1)
 const boon=id=>S.crowns.includes(id)
 const gate=M.gates[S.stage],previous=M.gates[S.stage-1]
 const fallback=previous?.respawn||M.start
 let anchor=S.anchor?.zone===S.zone&&S.anchor.stage===S.stage?S.anchor:null
 // Old saves either used a linear checkpoint or a point 4 m before the fog.
 // Keep earned mechanism flags, but never revive at an undefeated boss's door.
 const oldGate=gate&&(anchor?anchor.x===gate.x-4*gate.dx&&anchor.z===gate.z-4*gate.dz:S.checkpoint===-38-S.stage*66)
 const exit=previous?.out
 if(oldGate||exit&&anchor?.x===exit.x-3*exit.dx&&anchor.z===exit.z-3*exit.dz)anchor=fallback
 if(!anchor)anchor=!S.zone&&!S.stage&&S.checkpoint===0?{x:0,z:0,layer:0,y:0,yaw:0}:fallback
 const setAnchor=a=>S.anchor={zone:S.zone,stage:S.stage,x:a.x,z:a.z,y:a.y,layer:a.layer,yaw:a.yaw||0}
 if(!Number.isFinite(height(M,anchor.x,anchor.z,anchor.y)))anchor=fallback
 setAnchor(anchor)
 if(!S.zone&&!S.stage&&anchor.z===0){
   const watch=M.spawns.find(e=>e.z===1.2)
   watch.z=-4.6;watch.face=0
 }
 S.urns??=[];S.bells??=[]
 const bell=M.bell
 bell.lit=S.bells.includes(S.zone)
 // Rebuild only the fires earned in this run. NG+ retains crowns, not bonfires.
 const kindle=o=>M.shrines.push(o.fire)
 if(bell.lit)kindle(bell)
 for(const room of M.gates)if(room.stage<S.stage)kindle(room)
 for(const o of M.urns)o.broken=S.urns.includes(o.id)
 if(S.lost&&(!Number.isFinite(S.lost.y)||!Number.isFinite(height(M,S.lost.x,S.lost.z,S.lost.y)))){
    S.lost={...S.anchor,xp:S.lost.xp}
 }
 const spawn=(v)=>({...v,hp:1,maxhp:1,post:0,maxpost:100,action:'idle',time:0,dur:1,wait:0,yaw:0,idx:0,speed:0,variant:0,inv:0,phase:0,poise:0,alert:false})
 const p=spawn({...S.anchor,kind:0});p.yaw=S.anchor.yaw
 const enemies=M.spawns.map(v=>{
   const e=spawn(v);e.boss=e.kind<=12;e.yaw=v.face??(e.z===1.2?0:Math.PI);e.home={x:e.x,z:e.z,y:e.y,layer:e.layer}
   // A fixed grade per half-realm, independent of the player's allocation.
   e.rank=S.zone*2+v.stage
   e.hp=e.maxhp=Math.round((e.boss?665+e.rank*225:80+e.rank*33+(e.kind===14?22:0))*(1+S.ng*.34))
   e.maxpost=e.boss?146+e.rank*16:69+e.rank*8
   if(v.key){e.maxhp=Math.round(e.maxhp*1.32);e.hp=e.maxhp;e.maxpost*=1.26}
   if(v.warden){
     e.maxhp=Math.round(e.hp*2.45);e.maxpost*=1.32
     e.hp=0;e.gone=true
   }
   if(v.stage<S.stage||v.key&&S.keys.includes(v.id)){e.hp=0;e.gone=true}
   return e
 })
 const warden=enemies.find(e=>e.warden)
 const trials=['axe cut sweep','stab rush stab sweep','flash cut flash rush','fire rain fan nova','smash axe line cut','stab flash sweep shade'].map(s=>s.split(' '))
 const g={S,M,p,enemies,fx,lock:null,boss:null,events:[],hazards:[],down:false,t:0,freeze:0,guard:false,queued:'',qtime:0,combo:0,comboEnd:0,interact:null,grace:0,active:true}
 g.refill=()=>{
   p.hp=p.maxhp=125+S.level[0]*18+(has(7)?50:0);p.sp=p.maxsp=100+S.level[1]*11+(has(2)?30:0);p.flasks=3+(has(1)?1:0)+Number(bell.lit)+Number(boon(2));p.regen=0
 }
 g.refill()
 const say=(msg)=>fx('say',msg), saveNow=()=>fx('save')
 const remaining=i=>enemies.filter(e=>e.key&&e.stage===i&&e.hp>0)
 g.remaining=remaining
 const {surface,closed,move,clearPath,cameraLimit}=navigation(M,g)
 Object.assign(g,{closed,move,clearPath,cameraLimit})
 pilgrimage(g,fx,oldGate)
 const ready=i=>!remaining(i).length&&!g.sealed(i)
 function act(e,s,d=1){e.action=s;e.time=0;e.dur=d;e.hit=false}
 const busy=e=>!['idle','guard','run','sprint'].includes(e.action)
 function closest(r=13,face=p.yaw){
   let choice=null,w=r+4
   for(const e of enemies)if(live(e)){
     let d=dist(e,p),score=d+Math.abs(diff(angle(p,e),face))*1.23
     if(d<=r&&score<w&&clearPath(p,e)){w=score;choice=e}
   }
   return choice
 }
 g.target=closest
 g.queue=k=>{
   if(g.down)return
   if(k==='lock'){g.lock=g.lock?null:closest(18);if(!g.lock)say(ggbT('自由视角'));return}
   if(k==='use'){interact();return}
   if(!['dodge','attack','heal'].includes(k))return
   if(g.queued==='dodge'&&g.qtime>=g.t&&k==='attack'){g.followRoll=true;return}
   g.followRoll=false
   g.queued=k;g.qtime=g.t+(k==='attack'&&p.action==='dodge'?.55:.3)
 }
 function interact(){
   let o=g.interact
   if(!o||g.down||busy(p))return
   if(o.type==='mechanism'){g.useFixture(o.obj);return}
   if(o.type==='bell'){
     bell.active=true;g.interact=null
     Object.assign(warden,{...warden.home,hp:warden.maxhp,gone:false,post:0,idx:0,wait:1.15,alert:true,yaw:angle(warden.home,p),move:null})
     act(warden,'idle');g.lock=warden;fx('toll',warden)
     say(ggbT('守钟人苏醒 · 离开钟堂将重置挑战'));return
   }
   if(o.type==='rest'){
     const q=o.respawn||M.start
     S.spent=false;setAnchor(q);saveNow();fx('rest');return
   }
   if(o.type==='next'){fx('next');return}
   if(o.type==='read'){S.read.push(o.id);S.xp+=125+S.zone*40;saveNow();fx('lore',o.id)}
   if(o.type==='item'){
     S.found.push(o.id)
     if(S.equipped.length<2)S.equipped.push(o.id)
     saveNow();fx('loot',o.id)
   }
   g.interact=null
 }
 function die(e){
   e.hp=0;act(e,'dead',1.25);fx('death',e)
   if(e===p){
     S.spent=false;g.down=true;S.deaths++;if(S.xp>0||S.lost)S.lost=S.xp>0?{x:p.x,z:p.z,y:p.y,layer:p.layer,xp:S.xp}:null
     S.xp=0;saveNow();return
   }
   if(g.lock===e)g.lock=null
   const award=e.boss?280+e.kind*54:42+S.zone*15+(e.key?25:0)
   S.kills++;S.xp+=award;fx('xp',award)
   if(e.warden){
     bell.lit=true;bell.active=false;S.bells.push(S.zone);p.flasks++;kindle(bell)
     S.xp+=100+S.zone*25;fx('toll',bell)
     say(tr('守钟人已败 · 血瓶上限 +1 · 钟旁余火已燃','Warden slain · +1 flask · Ember lit beside the bell'));saveNow()
   }
   if(e.key){S.keys.push(e.id);say(remaining(e.stage).length?ggbT('封印已破 · 尚余一名执印者'):ggbT('封印解除 · 雾门已开'));saveNow()}
   if(e.boss){
     bell.active=false
     const repeat=boon(e.kind)
     if(!repeat)S.crowns.push(e.kind)
     S.prize={id:e.kind,award,repeat}
     S.spent=false;g.grantAt=g.t+1.15
     const room=M.gates[e.stage];kindle(room)
     S.stage=e.stage+1;setAnchor(room.respawn);g.boss=null;g.hazards=[];g.grace=1.3;g.refill()
     enemies.filter(a=>a.stage===e.stage&&a.hp>0).forEach(a=>{a.hp=0;a.gone=true})
     saveNow();fx('victory',e);say(tr('场内余火已燃 · 已记录复活点','Arena ember lit · Checkpoint set'))
   }
 }
 function breakPoise(e){act(e,'broken',e.boss?2.4:1.95);e.post=e.maxpost;fx('break',e)}
 function hitEnemy(e,raw,post,ex=false){
   if(e.hp<=0)return
   const damage=Math.round(raw*(1+.105*S.level[2])*(boon(12)?1.15:1)*(has(10)&&p.hp>=p.maxhp?1.3:1)*(has(11)&&p.hp<p.maxhp*.33?1.65:1))
   e.alert=true;e.hp-=damage;fx('hit',{e,damage,ex});g.freeze=ex?.107:.045
   if(e.hp<=0){die(e);return}
   if(ex){act(e,'hit',.65);e.post=0;e.wait=.75;return}
   if(e.action==='broken')return
   // Windups brace against small hits. Parries and recovery punishes retain full poise damage.
   const braced=(e.boss||e.warden)&&e.move&&!e.hit&&['attack','heavy','cast'].includes(e.action)
   e.post+=post*(has(9)?1.35:1)*(braced?.48:1);e.poise=2.75
   if(e.post>=e.maxpost)breakPoise(e)
   else if(!e.boss&&!e.warden&&e.kind!==14&&(!busy(e)||post>35)){act(e,'hit',.29);e.wait=.15}
 }
 function hurt(e,m,physical=false){
   if(g.down||g.grace>0||e.hp<=0)return
   if(p.inv>1e-7){
     if(p.action==='dodge'&&!p.evaded){p.evaded=true;fx('evade',p)}
     return
   }
   const blockable=!unblock.has(m),front=Math.abs(diff(angle(p,e),p.yaw))<1.55
   if(blockable&&front&&p.action==='parry'&&p.time<=.245){
     p.sp=Math.min(p.maxsp,p.sp+28+(boon(1)?12:0));p.inv=.27;S.parries++
     if(has(0))p.hp=Math.min(p.maxhp,p.hp+10)
     if(physical){
       e.post+=e.maxpost*.57;e.poise=5
       if(e.post>=e.maxpost||!e.boss)breakPoise(e)
       else{act(e,'hit',.76);e.wait=.5}
     }else hitEnemy(e,72,50)
     fx('parry',p);g.freeze=.087;return
   }
   let damage=moves[m][1]*(.76+(e.rank??(S.zone*2+S.stage))*.17+S.ng*.22)*(e.boss?1.34:1)*(e.phase?1.09:1)
   if(blockable&&front&&(p.action==='guard'||p.action==='parry')){
     p.sp-=moves[m][5]*(has(3)?.5:1)*(boon(9)?.75:1);p.regen=.65
     if(p.sp>0){fx('guard',p);p.inv=.19;move(p,angle(e,p),.16);return}
     p.sp=0;say(ggbT('精力耗尽'))
   }
   p.hp-=Math.round(damage);p.inv=.55;fx('hurt',p)
   if(p.hp<=0&&boon(11)&&!S.spent){
     S.spent=true;p.hp=1;p.inv=1.35
     saveNow();fx('heal',p);say(tr('誓物护命 · 重燃后恢复','Death averted · Rest to renew'))
   }
   if(p.hp<=0){die(p);return}
   act(p,'hit',.31);g.combo=0;g.comboEnd=0;p.rollUntil=p.sprintUntil=0
   move(p,angle(e,p),.23)
 }
 function spend(n){p.sp=Math.max(0,p.sp-n);p.regen=.47}
 const live=e=>Math.abs(e.y-p.y)<2.25&&e.hp>0&&e.stage===S.stage&&(g.boss?e===g.boss:!e.boss)
 g.backTarget=()=>{
   if(g.boss||g.down||busy(p)||p.rollUntil>g.t||p.sprintUntil>g.t)return null
   let best=2.38,victim=null
   for(const e of enemies){
     if(!live(e)||e.boss||e.action==='broken'||e.action==='pinned'||e.rearUntil>g.t)continue
     const d=dist(p,e)
     if(d>best||Math.abs(diff(angle(e,p),e.yaw))<2.24||Math.abs(diff(angle(p,e),p.yaw))>1.25||!clearPath(p,e))continue
     victim=e;best=d
   }
   return victim
 }
 function shatter(o){
   o.broken=true;fx('pot',o)
   if(o.rich&&!S.urns.includes(o.id)){
     const reward=22+S.zone*9
     S.urns.push(o.id);S.xp+=reward;saveNow()
     say(ggbT('金瓮碎片')+'  +'+reward+ggbT(' 余烬'))
   }
 }
 function player(dt,io){
   if(g.lock&&(!live(g.lock)||dist(g.lock,p)>21||!clearPath(p,g.lock)))g.lock=null
   const w=weapons[S.weapon],locked=g.lock,walking=io.mag>.07,a=io.angle
   p.regen-=dt
   if(g.t>g.qtime){g.queued='';g.followRoll=false}
   let key=g.queued
   const sprinting=walking&&io.sprint&&!io.guard&&p.sp>0&&!(p.exhausted>g.t)
   if(busy(p)&&p.time>=p.dur)act(p,'idle')
   if(key==='attack'&&p.action==='dodge'&&p.time>=.435)act(p,'idle')
   if(key==='dodge'&&strikes.has(p.action)&&p.time>=p.dur*.74)act(p,'idle')
   if(!busy(p)){
     if(locked)p.yaw=angle(p,locked)
     else if(walking)p.yaw+=diff(a,p.yaw)*Math.min(1,dt*20)
     else if(io.guard)p.yaw=io.yaw
     if(key){
       g.queued=''
       const attack=key==='attack',rolling=attack&&p.rollUntil>g.t,running=attack&&!rolling&&(p.sprintUntil>g.t||sprinting)
       let target=locked||closest(w[3]+(running?2.7:1),io.yaw)
       if(!locked&&target&&Math.abs(diff(angle(p,target),walking?a:io.yaw))>1.48&&!rolling)target=null
       const execute=attack&&target?.action==='broken'&&dist(p,target)<3.35&&clearPath(p,target)
       const rear=attack&&!rolling&&!running&&!execute&&g.backTarget()
       const cost=key==='dodge'?(has(5)?16:24):attack?rear?16:w[5]+(running?6:rolling?3:0):0
       if(execute){
         act(p,'execute',.89);p.inv=1.02;p.target=target;p.yaw=angle(p,target);target.time=0;fx('execute',target)
       }else if(p.sp<cost)say(ggbT('精力不足'))
       else if(key==='dodge'){
         p.roll=walking?a:locked?p.yaw+Math.PI:io.yaw;p.yaw=p.roll
         act(p,'dodge',.53);p.inv=Math.max(p.inv,.4);p.rollUntil=g.t+.81;p.evaded=false
         g.comboEnd=0;spend(cost);fx('dodge')
         if(g.followRoll){g.queued='attack';g.qtime=g.t+.55;g.followRoll=false}
       }else if(key==='heal'){
         if(p.flasks&&p.hp<p.maxhp)act(p,'heal',1.18);else say(p.flasks?ggbT('生命已满'):ggbT('血瓶已空'))
       }else if(rear){
         act(p,'backstab',1.14);p.inv=1.14;p.target=rear;p.yaw=angle(p,rear);p.variant=0;g.comboEnd=0
         rear.yaw=p.yaw;rear.alert=true;rear.move=null;rear.chain=null;rear.rearUntil=g.t+3.2
         act(rear,'pinned',1.14);spend(cost);fx('backstab',rear)
       }else if(attack){
         p.yaw=target?angle(p,target):walking?a:rolling?p.roll:io.yaw
         g.combo=!rolling&&!running&&g.t<g.comboEnd?(g.combo+1)%3:0;p.variant=g.combo
         act(p,rolling?'rollAttack':running?'runAttack':'attack',w[4]*(rolling?.86:running?1.12:g.combo===2?1.22:1))
         g.comboEnd=g.t+p.dur+.4;p.targets=new Set();p.rollUntil=0;p.sprintUntil=0;p.whiff=false;p.sounded=false
         spend(cost)
       }
     }
     if(!busy(p)){
       p.action=io.guard?'guard':sprinting?'sprint':walking?'run':'idle'
       p.speed=walking?io.mag*(io.guard?.48:1):0
       p.strafe=walking?diff(a,p.yaw):0
       if(sprinting){
         p.sp=Math.max(0,p.sp-dt*(boon(3)?8.4:12));p.regen=.38;p.sprintUntil=g.t+.15
         if(!p.sp)p.exhausted=g.t+1.5
       }
       if(walking)move(p,a,p.speed*(sprinting?8.3:5.08)*dt)
     }
   }
   const f=p.time/p.dur,roll=p.action==='rollAttack',run=p.action==='runAttack'
   if(p.regen<=0&&!busy(p)&&p.action!=='sprint')p.sp=Math.min(p.maxsp,p.sp+dt*(p.action==='guard'?15:36))
   if(p.action==='dodge'){
     move(p,p.roll,(1-f)*dt*13.3)
     for(const o of M.urns)if(!o.broken&&dist(o,p)<.93&&clearPath(p,o))shatter(o)
   }
   if(p.action==='heal'&&f>.69&&!p.hit){p.hit=true;p.flasks--;p.hp=Math.min(p.maxhp,p.hp+Math.ceil(p.maxhp*(boon(7)?.6:.45)));fx('heal',p)}
   if(p.action==='backstab'||p.action==='execute'){
     const back=p.action==='backstab',victim=p.target
     if(f<.48)move(p,p.yaw,Math.min(dt*5.6,Math.max(0,dist(p,victim)-(back?1.17:1.52))))
     if(!p.hit&&f>=.48){
       p.hit=true
       if(back)fx('stabHit',victim)
       if(!back&&boon(5))p.hp=Math.min(p.maxhp,p.hp+25)
       hitEnemy(victim,(back?(98+w[2]*1.6)*(boon(8)?1.3:1):155)*(has(6)?1.6:1),0,true)
     }
     return
   }
   if(!strikes.has(p.action))return
   if(!p.sounded&&f>=.255){p.sounded=true;fx(roll?'rollStrike':run?'runStrike':'swing')}
   if(f>(run?0:.13)&&f<.52)move(p,p.yaw,dt*(run?3.75:roll?2.4:1.17)/p.dur)
   if(f>.69&&!p.whiff){p.whiff=true;if(!p.hit)fx('miss')}
   if(f<.31||f>.69)return
   const path=cutPath(p.action,S.weapon,p.variant,f)
   const touches=(e,r)=>{
     const d=dist(p,e),da=Math.abs(diff(angle(p,e),p.yaw+path.yaw))
     return d<w[3]+r+(run?.28:0)&&da<(path.thrust?.21:.30)+Math.atan2(.47+r,Math.max(.45,d))&&
       (!path.thrust||f>=.435&&f<=.565)&&(!path.down||f>=.425)&&clearPath(p,e)
   }
   if(S.zone===5)g.shatterIdols(touches)
   for(const o of M.urns)if(!o.broken&&touches(o,0)){shatter(o);p.hit=true}
   for(const e of enemies)if(live(e)&&!p.targets.has(e)&&touches(e,e.boss?.54:0)){
     if(!p.targets.size&&has(4)&&g.combo===2)p.hp=Math.min(p.maxhp,p.hp+7)
     p.hit=true;p.targets.add(e)
     const mult=roll||run?(roll?1.09:1.32)*(has(8)?1.3:1):g.combo===2?1.48:1
     hitEnemy(e,w[2]*mult*(roll&&boon(4)?1.2:run&&boon(10)?1.25:1),w[6]*(run?1.53:roll?1.14:g.combo===2?1.38*(boon(6)?1.4:1):1))
   }
   if(g.boss)for(const sun of g.suns||[])if(sun.live&&touches(sun,.1)){
     sun.live=false;p.hit=true;fx('burst',{...sun,r:2});say(ggbT('日核破碎'));hitEnemy(g.boss,75,18);if(!g.boss)break
   }
 }
 function danger(e,m,x,z,r,delay,a=0,len=0){
   g.hazards.push({e,m,x,z,y:e.y,layer:e.layer,r,delay,a,len,t:0})
 }
 function launch(e,m){
   const d=dist(e,p),a=e.yaw
   if(!clearPath(e,p))return
   if(m==='fire'||m==='fan'){
     for(const off of m==='fan'?[-.52,-.26,0,.26,.52]:[0])danger(e,m,e.x,e.z,.3,2.7,a+off)
   }else if(m==='wave')danger(e,m,e.x,e.z,.12,2)
   else if(m==='rush'||m==='shade'){
     let n=Math.min(dist(e.aim,e)-.93,m==='rush'?7:5)
     for(let j=0;j<15;j++)move(e,a,n/15)
     if(dist(e,p)<2.55&&Math.abs(diff(angle(e,p),a))<1.55)hurt(e,m,true)
   }else if(!unblock.has(m)&&d<=moves[m][2]+(e.boss?.68:.13)&&Math.abs(diff(angle(e,p),a))<(m==='stab'?.52:m==='sweep'?2.7:1.32))hurt(e,m,true)
   fx('strike',e)
 }
 function tickHazards(dt){
   g.hazards=g.hazards.filter(h=>{
     if(h.e.hp<=0)return false
     h.t+=dt
     if(h.m==='fire'||h.m==='fan'){
       h.x+=Math.sin(h.a)*dt*8.6;h.z-=Math.cos(h.a)*dt*8.6
       const surfaceY=height(M,h.x,h.z,h.y)
       if(!Number.isFinite(surfaceY)||Math.abs(surfaceY-h.e.y)>2.4||!clearPath(h.e,{...h,y:surfaceY}))return false
       h.y=surfaceY
       if(dist(h,p)<.66){hurt(h.e,h.m);return false}
     }else if(h.m==='wave'){
       h.r=h.t*7
       if(Math.abs(dist(h,p)-h.r)<.33&&!h.touched&&Math.abs(h.y-p.y)<1.8&&clearPath(h,p)){h.touched=true;hurt(h.e,h.m)}
     }else if(h.t>=h.delay){
       const da=diff(angle(h,p),h.a),n=dist(h,p),dz=n*Math.cos(da)
       if(Math.abs(h.y-p.y)<2.1&&clearPath(h,p)&&(h.len?dz>-.35&&dz<h.len&&Math.abs(n*Math.sin(da))<=h.r:n<h.r+.15))hurt(h.e,h.m)
       fx('burst',h)
     }
     return h.t<h.delay
   })
 }
 function enemy(e,dt){
   const d=dist(p,e),a=angle(e,p),k=e.kind
   if(e.boss&&e!==g.boss||g.boss&&g.boss!==e||e.stage!==S.stage||!e.boss&&d>22||Math.abs(e.y-p.y)>3.6)return
   if(!e.boss&&!busy(e)&&!clearPath(e,p)){e.action='idle';e.speed=0;return}
   if(!e.alert&&!e.boss){
     const hearing=p.action==='sprint'?7.5:strikes.has(p.action)||p.action==='dodge'?4.8:1.22
     if(d>(k===16?12:9.1)||d>hearing&&Math.abs(diff(a,e.yaw))>1.64||!clearPath(e,p)){e.notice=0;return}
     if(hearing===1.22&&Math.abs(diff(a,e.yaw))>2.24){
       e.notice=(e.notice||0)+dt
       if(e.notice<.36)return
     }
   }
   e.alert=true;e.wait-=dt;e.poise-=dt;e.speed=0
   if(e.action==='broken'){
     if(e.time>=e.dur){e.post=0;act(e,'idle');e.wait=.4}
     return
   }
   if(e.poise<=0)e.post=Math.max(0,e.post-7*dt)
   if(busy(e)){
     if(e.move&&['cast','attack','heavy'].includes(e.action)&&!e.hit){
       if(e.time<e.wind*.6&&!['rush','shade','line','scythe'].includes(e.move))e.yaw+=diff(a,e.yaw)*Math.min(1,dt*9)
       if(e.time>=e.wind){e.hit=true;launch(e,e.move)}
     }
     if(e.time>=e.dur){
       // Follow up only completed swings. A parry or posture break cancels the chain.
       if(e.chain&&e.hit&&d<4.15)e.follow=e.chain
       e.chain=null;act(e,'idle');e.move=null
     }
     return
   }
   if(e.boss&&!e.phase&&e.hp<=e.maxhp*.5){
     e.phase=1;e.idx=0;e.follow=null;act(e,'cast',1.5);e.move=null;fx('phase',e)
     if(k===12){const q=M.gates[1];g.suns=[[-8,-6],[7,-6],[0,8]].slice(g.idols).map(([x,z])=>({x:x+q.cx,z:z+q.cz,y:q.y,layer:q.layer,live:true}));g.eclipse=g.t+3.5}
     else danger(e,'nova',e.x,e.z,4,1.45)
     return
   }
   // The broken mainmast cuts across the captain's line of sight. Round
   // its two nearest corners instead of pushing against the foot of the mast.
   if(k===4&&!clearPath(e,p)){
     const nodes=[[-3,-35],[3,-35],[-3,-41],[3,-41]].map(([x,z])=>({x,z,y:e.y}))
     let goal=null,best=Infinity
     for(const u of nodes)if(dist(u,e)>.26&&clearPath(e,u)){
       for(const v of nodes)if(clearPath(u,v)&&clearPath(v,p)){
         const length=dist(e,u)+dist(u,v)+dist(v,p)
         if(length<best){goal=u;best=length}
       }
     }
     if(goal){e.action='run';e.speed=.8;e.yaw=angle(e,goal);move(e,e.yaw,dt*4.1);return}
   }
   const turn=(e.boss?7.2:k===14?2.75:4.05)*dt
   e.yaw+=clamp(diff(a,e.yaw),-turn,turn)
   if(Math.abs(diff(a,e.yaw))>.46){e.action='idle';return}
   const deck=e.warden?trials[S.zone]:decks[k-1][e.phase], next=deck[e.idx%deck.length]
   // Commit to a visible counter-swing if the player stays close. At range,
   // punish repeated retreats with a telegraphed charge instead of walking forever.
   if(d>4.25)e.follow=null
   const chase=e.boss&&!e.follow&&d>5.1&&d<8&&moves[next][2]<5&&g.t>=(e.chaseAt||0)
   const m=e.follow||(chase?'rush':next),cfg=moves[m]
   let reach=cfg[2]+(e.boss?.26:-.15)
   if(e.wait<=0&&d<=reach){
     const follow=e.follow;e.follow=null
     if(chase)e.chaseAt=g.t+6
     else if(!follow)e.idx++
     e.variant=1-e.variant;e.move=m;e.aim={x:p.x,z:p.z,y:p.y}
     let cast=['wave','rain','nova','line','fan','fire','crown','scythe'].includes(m)
     e.wind=cfg[3]*(e.phase?.92:1)*(1.085-e.rank*.013)
     if(e.boss&&!follow){
       if(m==='cut'||m==='rush'||m==='shade')e.chain='sweep'
       else if(m==='stab'||(e.phase&&m==='axe'))e.chain='flash'
       else if(['fire','fan','rain'].includes(m)&&d<3.6)e.chain='wave'
     }
     if(!e.boss&&k!==16&&!follow&&e.rank>3&&e.idx%3===0)e.chain=k===15?'cut':'sweep'
     const recovery=(e.chain?.23:follow?.92:cfg[4])*(1.12-e.rank*.019)
     act(e,cast?'cast':cfg[1]>22?'heavy':'attack',e.wind+recovery);e.wait=e.dur+(e.chain?0:e.boss?.09:.38)
     if(m==='smash'||m==='nova')danger(e,m,e.x,e.z,cfg[2],e.wind)
     if(m==='line'||m==='crown')for(let j=0;j<(m==='line'?1:6);j++)danger(e,m,e.x,e.z,1.15,e.wind,a+j*Math.PI/3,19)
     if(m==='rain'){danger(e,m,p.x,p.z,2.15,e.wind);if(e.phase)for(let s of [-1,1])danger(e,m,p.x+s*3.5,p.z-1,1.9,e.wind+.28)}
     if(m==='scythe')for(let j=0;j<9;j++)danger(e,m,e.x+Math.cos(j*.698)*4.1,e.z+Math.sin(j*.698)*4.1,1.72,e.wind)
     fx('warn',e)
   }else if(d>Math.max(1.75,reach-.25)){
     e.action='run';e.speed=.74;move(e,a,dt*(e.boss?(e.phase?4.67:4.05):2.98))
   }else e.action='idle'
 }
 function vicinity(){
   g.interact=null;let i=S.stage
   if(g.boss){
     if(g.suns?.some(o=>o.live)){
       if(g.t>=g.eclipse){g.eclipse=g.t+4.6;for(const o of g.suns)if(o.live)danger(g.boss,'line',o.x,o.z,1,1.32,angle(o,p),27)}
     }
   }else{
     if(i<2){
       const gate=M.gates[i]
       const depth=(p.x-gate.x)*gate.dx+(p.z-gate.z)*gate.dz
       if(ready(i)&&depth>=.5&&nearPort(p,gate,1.4)){
         g.boss=enemies.find(e=>e.boss&&e.stage===i);g.lock=g.boss;g.boss.alert=true;g.boss.wait=1.2
         g.hazards=[];fx('boss',g.boss)
       }
     }
     const near=(o,type,label,r=2.55)=>{if(dist(o,p)<=r&&clearPath(p,o))g.interact={...o,type,label}}
     if(!bell.lit&&bell.stage===i){
       if(!bell.active)near(bell,'bell',ggbT('鸣钟 · 挑战守钟人'),2.5)
       else if(dist(bell,p)>7.6){
         bell.active=false;warden.hp=0;warden.gone=true
         if(g.lock===warden)g.lock=null
         g.hazards=g.hazards.filter(h=>h.e!==warden)
         say(ggbT('钟声消散 · 可再次鸣钟'))
       }
     }
     for(const o of M.shrines)near(o,'rest',ggbT('休整与强化'),o.hearth?2.3:3.25)
     for(let o of M.treasures)if(!S.found.includes(o.id))near(o,'item',ggbT('拾取遗物'))
     for(let o of M.marks)if(!S.read.includes(o.id))near(o,'read',ggbT('聆听碑文'))
     g.offer()
     if(i===2)near(M.exit,'next',S.zone===5?ggbT('触碰残日'):ggbT('前往')+lands[S.zone+1][0],6.2)
   }
   if(S.lost&&dist(p,S.lost)<2.3&&clearPath(p,S.lost)){S.xp+=S.lost.xp;say(ggbT('寻回 ')+S.lost.xp+ggbT(' 余烬'));S.lost=null;saveNow();fx('heal',p)}
 }
 g.step=(dt,io)=>{
   if(g.freeze>0){g.freeze-=dt;return}
   g.t+=dt
   for(const a of [p,...enemies]){a.time+=dt;a.inv-=dt;if(a.hp<=0&&a.time>1.35)a.gone=true}
   if(g.down)return
   S.seconds+=dt;g.grace-=dt
   if(S.prize&&g.grantAt&&g.t>=g.grantAt){
     g.grantAt=0;fx('award',S.prize)
     if(!g.active)return
   }
   g.stepFixtures(dt,()=>{
     if(!g.down&&p.inv<=0&&g.grace<=0){
       p.hp=Math.max(1,p.hp-Math.ceil(p.maxhp*.095));fx('hurt',p)
     }
   })
   for(const vent of M.vents){
     if(vent.off){vent.phase=0;continue}
     const f=(g.t+vent.offset)%4.6
     vent.phase=f
     if(f>=3.78&&f<4.28&&!vent.fired&&dist(p,vent)<vent.r+.12){
       vent.fired=true
       hurt({hp:1,...vent},'wave')
     }
     if(f<3.78)vent.fired=false
   }
   if(g.down)return
   player(dt,io);vicinity()
   if(!g.active)return
   for(const e of enemies){
     if(e.hp<=0)continue
     enemy(e,dt)
     if(g.down)return
     if(e.boss&&g.boss!==e||e.stage!==S.stage||g.boss&&g.boss!==e)continue
     let gap=(e.boss?1.44:1.03)-dist(p,e)
     if(gap>0&&p.action!=='dodge'){
       const push=e.alert?.48:0
       move(e,angle(p,e),gap*push);move(p,angle(e,p),gap*(1-push))
     }
     for(const b of enemies)if(e.id>b.id&&b.hp>0&&!b.boss&&b.stage===e.stage&&dist(b,e)<1)move(e,angle(b,e),dt*1.7)
   }
   tickHazards(dt)
 }
 g.remaining=remaining
 return g
}
