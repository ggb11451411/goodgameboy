import {cards} from './cards.js'
export function random(s){
 // The saved state covers shuffles, encounters, spoils and market offers.
 s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0
 return s.rng/4294967296
}
export function shuffle(s,x){
 const a=x.slice()
 for(let i=a.length-1;i>0;i--){
  let j=Math.floor(random(s)*(i+1));[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
export const has=(s,n)=>s.relics.includes(n)
export const heal=(s,n)=>s.hp=Math.min(s.max,s.hp+n)
const A=(z,e,d=0,h=1,o={})=>({name:[z,e],d,h,...o})
const peck=A('俯冲','Dive',7),strike=A('劈砍','Hack',9),grow=A('怒吼','Roar',0,1,{rage:3}),
 brace=A('铁壁','Bunker',0,1,{guard:11,rage:2}),bite=A('撕咬','Bite',12),hiss=A('嘶鸣','Hiss',5,1,{fog:1}),
 whirl=A('漩涡','Maelstrom',7,3),crash=A('巨浪','Deluge',19)
export const foes=[
 ['噬骨鸥','Bone Gull',34,[peck,A('啄击','Peck',4,2),grow,bite]],
 ['沉船水手','Wreckhand',39,[strike,brace,A('双斩','Cleave',6,2)]],
 ['裂颚鳗','Rift Eel',42,[hiss,bite,A('蓄电','Charge',0,1,{rage:2,guard:7}),A('电弧','Arc',5,3)]],
 ['火伞母','Ember Bell',46,[A('灼触','Scald',4,2),A('浮游','Drift',6,1,{guard:9}),A('炸裂','Burst',17)]],
 ['断桅鲨','Mastbreaker',66,[A('猎食','Hunt',13),grow,A('血口','Rend',9,2),bite]],
 ['索债人','Collector',69,[A('征税','Tax',11,1,{theft:8}),brace,A('索命','Claim',17),hiss]],
 ['亡灵舰','Ghost Ship',78,[A('齐射','Volley',5,3),A('装填','Reload',0,1,{guard:14,rage:3}),crash]],
 ['三首蛇','Hydra',80,[A('再生','Regrow',10,1,{heal:7}),A('三袭','Snap',6,3),A('蜕皮','Molt',8,1,{cleanse:1,guard:8})]],
 ['珊瑚卫士','Reef Guard',103,[A('铁拳','Iron Fist',14,1,{guard:12}),crash,A('矛阵','Pikes',6,3),brace]],
 ['盲眼先知','Blind Seer',96,[A('迷雾','Shroud',12,1,{fog:1}),A('祷告','Prayer',7,1,{heal:13,rage:3}),A('裁决','Judgment',24)]],
 ['夜翼龙','Dusk Drake',114,[A('龙焰','Blaze',8,2),A('升空','Ascend',0,1,{rage:4,guard:10}),A('坠落','Impact',28),whirl]],
 ['风暴之瞳','Storm Eye',116,[whirl,A('凝望','Gaze',9,1,{fog:1,cleanse:1}),A('惊雷','Thunder',24)]],
 ['铁礁将军','Ironclaw',78,[A('横扫','Sweep',10,1,{guard:9}),A('钳击','Pincer',7,2),brace,A('碎骨','Crush',20)]],
 ['失语海妖','Mute Siren',118,[A('挽歌','Dirge',11,1,{fog:1}),A('引魂','Lure',7,2,{heal:8}),A('尖啸','Shriek',22),A('沉眠','Slumber',0,1,{guard:12,rage:4})]],
 ['千腕主宰','The Kraken',169,[A('鞭笞','Flay',6,4),A('潜行','Submerge',11,1,{guard:18,cleanse:1}),A('绞杀','Constrict',27),A('狂潮','Storm',5,4,{rage:2})]],
 ['提灯巨口','Lantern Maw',124,[A('诱灯','Lure',10),A('吸气','Inhale',6,1,{guard:5}),A('吞船','Devour',26,1,{stop:18}),A('甩尾','Lash',6,2,{rage:1})]],
 ['沉冠提督','Drowned King',211,[A('王盾','Crownguard',11,1,{guard:18}),A('处刑','Execute',13,2,{royal:1}),A('亡魂列阵','Muster',6,3),A('再临','Return',9,1,{rage:2,heal:8})]],
 ['负月古鲸','Moonbearer',320,[A('鲸歌','Whalesong',14,1,{fog:1}),whirl,A('葬潮','Undertow',34,1,{echo:1}),A('潜渊','Drown',12,1,{guard:16,rage:2})]]
]
const last=[A('月碎','Moonfall',8,3),A('灭世','Extinction',44,1,{echo:1}),A('血海','Red Sea',17,1,{rage:3,heal:10})]
export const tales=[
 ['没能返航的水手，化作了第一群海鸟。','They say the first seabirds were sailors who never came home.'],
 ['他守了七十年夜班。换岗的人一直没来。','Seventy years on watch, still waiting to be relieved.'],
 ['浪底的蓝光，往往比雷声先到。','Blue light runs beneath the swell before the thunder.'],
 ['别把会游动的火光当成港口。','A moving light is rarely a harbor.'],
 ['水手往断桅上刻下它的齿数。没有人刻完。','No one has lived to carve the last tooth into the mast.'],
 ['他收走的金币上，铸着你的侧脸。','The coins he takes bear your profile.'],
 ['空甲板上，一百门炮一齐转向你。','On an empty deck a hundred cannons turn as one.'],
 ['三张嘴，却只有一个名字。','Three mouths and only one name.'],
 ['废弃的铠甲，在海床上长出了心脏。','An abandoned suit of armor grew a heart on the seabed.'],
 ['他曾预言红月，代价是一双眼睛。','He traded his sight for a glimpse of the red moon.'],
 ['每次振翅，灯塔便暗去一座。','With every wingbeat another lighthouse goes dark.'],
 ['海水在看着你。','The ocean looks back.'],
 ['被甲的巨钳善于在攻击时竖起护甲。','A plated claw builds armor while it strikes.'],
 ['她的挽歌会让你下回合少抽一张。','Her dirge costs you one draw next turn.'],
 ['千腕的连击惧怕反伤，潜渊时会清除一半毒层。','Thorns punish its many arms. Submerging halves poison.'],
 ['吞船时，单回合打掉 18 生命就能打断它。','Deal 18 HP damage on the Devour turn to interrupt it.'],
 ['王盾会为处刑蓄力。打光它的护甲，处刑伤害减半。','Break the royal armor before Execute to halve the damage.'],
 ['在葬潮或灭世回合触发双倍，打断巨鲸。半血后它会蜕变。','Echo during Undertow or Extinction to stop it. At half health it transforms.']
]
export function draw(s,n){
 const b=s.b
 while(n-->0&&b.hand.length<7){
  if(!b.draw.length){
   if(!b.discard.length) break
   b.draw=shuffle(s,b.discard);b.discard=[]
  }
  b.hand.push(b.draw.pop())
 }
}
export function startBattle(s,id){
 const max=Math.round(foes[id][2]*[.88,1.10,1.28][s.mode]*(id<12?1+(s.step%9)*.033:1))
 s.b={id,max,hp:max,guard:0,block:(s.hero===1?4:0)+(has(s,1)?9:0),tide:has(s,3)?2:0,
  turn:0,draw:shuffle(s,s.deck),hand:[],discard:[],spent:[],mark:+has(s,8),weak:0,poison:has(s,4)?5:0,
  next:0,light:0,wing:0,power:+has(s,0),coat:0,moon:0,flag:0,keep:s.hero===1?4:0,thorns:has(s,9)?3:0,
  fort:0,sun:0,rage:0,phase:0,fog:0,echoes:0}
 s.screen='battle';startTurn(s)
}
function startTurn(s){
 const b=s.b
 b.turn++;b.played=0;b.attacked=false;b.brewed=false;b.echoed=false;b.before=b.hp
 if(b.id===17&&!b.phase&&b.hp<=b.max/2){
  b.phase=b.turn;b.poison=Math.floor(b.poison/2);b.guard+=12;b.mark=b.weak=0
 }
 b.en=3+b.next+b.sun+Number(has(s,2)&&b.turn===1)+Number(has(s,15)&&b.turn%3===0);b.next=0
 b.block+=b.fort
 if(b.moon)poison(s,b.moon)
 draw(s,5+b.light+(b.turn===1&&has(s,13)?2:0)-b.fog);b.fog=0
}
export function intent(s){
 const b=s.b,list=b.phase?last:foes[b.id][3],m=list[(b.turn-(b.phase||1))%list.length]
 let canceled=!!((m.stop&&b.before-b.hp>=m.stop)||(m.echo&&b.echoed))
 let d=m.d===0||canceled?0:Math.max(1,Math.round((m.d+b.rage)*[.88,1.13,1.32][s.mode]*(b.weak?.7:1)*(m.royal&&!b.guard?.5:1)))
 return {...m,canceled,d,total:d*m.h}
}
function wound(s,n){
 s.hp=Math.max(0,s.hp-n)
 if(!s.hp&&has(s,19)){
  s.relics.splice(s.relics.indexOf(19),1);s.hp=25
 }
}
function poison(s,n){
 const b=s.b,bonus=s.hero===2&&!b.brewed
 b.poison=Math.min(999,b.poison+n+Number(has(s,17))+(bonus?2:0))
 if(bonus)b.block+=1
 b.brewed=true
}
export function playCard(s,index){
 const b=s.b,id=b.hand[index],c=cards[id]
 if(!c||b.en<c.cost||!s.hp||b.hp<=0)return false
 b.hand.splice(index,1);b.en-=c.cost
 const echo=b.tide===4,first=c.d&&!b.attacked
 b.tide=(b.tide+1)%5
 if(first){b.attacked=true;b.power+=b.flag}
 if(echo){b.echoed=true;b.echoes++;s.echoes++}
 let hits=[],oldHp=s.hp,oldBlock=b.block,oldPoison=b.poison
 for(let n=0;n<=Number(echo)&&s.hp>0;n++){
  if(c.hurt)wound(s,c.hurt)
  if(!s.hp)break
  if(c.b)b.block+=c.b+(has(s,16)?1:0)
  if(c.shatter)b.guard=0
  if(c.d){
   const raw=c.d+b.power+(first&&s.hero===0?4:0)+(c.bash?b.block:0)+(c.fang?b.poison:0)+(c.combo||0)*b.played
   const damage=Math.floor(raw*(b.mark?1.5:1)*(c.kill&&b.hp*2<=b.max?2:1))
   for(let i=0;i<(c.h||1);i++){
    let lost=Math.max(0,damage-b.guard);hits.push(lost)
    b.guard=Math.max(0,b.guard-damage);b.hp-=lost
    if(b.coat)poison(s,b.coat)
    b.block+=b.wing
   }
  }
  if(c.hook&&b.poison)draw(s,1)
  if(c.tox)poison(s,c.tox)
  if(c.rot)b.poison=Math.min(999,b.poison*2)
  if(c.heal)heal(s,c.heal)
  if(c.redeal){b.discard.push(...b.hand);b.hand=[]}
  if(c.forge)b.hand=b.hand.map(x=>x<48?x+48:x)
  if(c.draw)draw(s,c.draw)
  if(c.energy)b.en+=c.energy
  if(c.gold)s.gold+=c.gold
  if(c.surge)b.tide=4
  for(let k of ['next','mark','weak','power','thorns','keep','fort','flag','wing','coat','light','sun','moon'])if(c[k])b[k]+=c[k]
 }
 if(echo&&s.hero===0)b.block+=4
 if(echo&&has(s,7))b.block+=6
 if(echo&&has(s,18))draw(s,1)
 b.played++;s.plays++
 if(b.played===3&&has(s,14)){b.hp-=6;hits.push(6)}
 b.hp=Math.max(0,b.hp)
 b[c.once?'spent':'discard'].push(id)
 return {hits,echo,block:b.block-oldBlock,heal:s.hp-oldHp,tox:b.poison-oldPoison,id}
}
export function endTurn(s){
 const b=s.b,m=intent(s),report={m,lost:0,poison:b.poison,thorns:0}
 b.hp=Math.max(0,b.hp-b.poison);b.poison=Math.max(0,b.poison-1)
 if(b.hp<=0)return report
 b.guard=0
 for(let i=0;i<m.h&&m.d&&s.hp>0&&b.hp>0;i++){
  const lost=Math.max(0,m.d-b.block)
  wound(s,lost);report.lost+=lost;b.block=Math.max(0,b.block-m.d)
  b.hp=Math.max(0,b.hp-b.thorns);report.thorns+=b.thorns
 }
 if(!s.hp||!b.hp)return report
 if(m.cleanse)b.poison=Math.floor(b.poison/2)
 if(m.theft)s.gold=Math.max(0,s.gold-m.theft)
 if(m.heal)b.hp=Math.min(b.max,b.hp+m.heal)
 b.rage+=(m.rage||0)+(b.turn%3===0&&s.mode?s.mode+1:0);b.guard=m.guard||0;b.fog=m.fog||0
 b.block=Math.min(b.keep,b.block);b.weak=Math.max(0,b.weak-1);b.mark=Math.max(0,b.mark-1)
 b.discard.push(...b.hand);b.hand=[]
 startTurn(s)
 return report
}
