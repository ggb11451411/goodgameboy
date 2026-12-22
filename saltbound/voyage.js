import {redraw,contract,expedition} from './crossings.js?v=shoal1'
import {volume,bossId,isBoss,isElite,TOTAL} from './campaign.js?v=270'
import {encounters} from './encounters.js?v=270'
import {heroes,cards,relics,suit} from './cards.js?v=270'
import {shuffle,random,has,heal,startBattle,shiftForm} from './battle.js?v=shoal1'
export const locations={
 expedition:['远征','Expedition'],fight:['遭遇','Battle'],elite:['精英','Elite'],boss:['首领','Boss'],haven:['灯塔','Haven'],port:['黑市','Market'],event:['奇遇','Mystery'],chest:['遗宝','Cache']
}
export const events=[
 ['潮下的钟','Sunken Bell','钟在水下敲了十三下。潜水员递给你一根将断的绳。','Thirteen bells ring underwater. A diver offers you a fraying rope.',14,
  [['亲自下潜','Dive in',{hurt:9,relic:1}],['卖掉坐标','Sell the bearings',{gold:38}]]],
 ['无主的筏','Empty Raft','酒桶旁放着一张写有你名字的悬赏令。','Someone has pinned your bounty notice to a cask of rum.',13,
  [['收下补给','Take the supplies',{heal:16}],['搜查暗格','Break the false bottom',{gold:60,hurt:4}]]],
 ['换骨匠','The Carver','一副鲸骨，一柄凿刀。匠人只肯改一次。','A rib of whalebone and a chisel. The carver will make just one cut.',12,
  [['加固龙骨','Brace the keel',{max:7}],['磨快钢刃','Hone your steel',{forge:1}]]],
 ['盐商的赌局','Salt Wager','他把金杯扣在桌上，笑着等你出价。','He places a golden cup face down and waits for your stake.',5,
  [['押上金币','Make a wager',{pay:24,rare:1}],['拿走筹码','Cash out',{gold:28}]]],
 ['银雾号','Silver Mist','一艘和你的船一模一样的空船擦肩而过。','An exact copy of your ship drifts alongside. Her decks are deserted.',6,
  [['复制一张牌','Copy a card',{copy:1}],['遗忘一张牌','Forget a card',{cut:1}]]],
 ['旅鸥的信','Gull Post','来信只有一张纸条。上面写着，别来找我。','A single scrap of paper. “Do not come looking for me.”',0,
  [['烧掉信件','Burn the letter',{heal:12,gold:18}],['循迹追去','Follow the trail',{hurt:6,rare:1}]]],
 ['焚帆祭','Festival of Ash','岛民将旧帆送入火口，向海讨回失物。','Old sails fall into the crater. The sea gives up what it took.',15,
  [['献上旧帆','Burn a sail',{cut:1}],['加入庆典','Join the feast',{max:5,gold:25}]]],
 ['潮汐医师','Surgeon','他能让死人重新呼吸，却很少问他们是否愿意。','He lends breath to the dead. He rarely asks them first.',9,
  [['接受医治','Buy treatment',{pay:30,heal:32}],['以血易物','Trade blood',{hurt:8,relic:1}],['谢绝','Walk away',{gold:10}]]],
 ['瞭望台','Lookout','望远镜里，明天的你正向这里挥手。','Through the glass, your future self waves back.',13,
  [['招手回应','Wave back',{forge:1}],['剪断缆绳','Cut the line',{gold:42}]]],
 ['溺王的贡品','King’s Tribute','神龛里的珍宝散发出冰凉的气息。','A cold draft seeps out of the treasure in the shrine.',14,
  [['交换遗物','Trade for a relic',{pay:52,relic:1}],['拾取散币','Pick up loose change',{gold:46}]]],
 ['异色灯火','Red Lantern','窗边那盏红灯，只在涨潮时为迷途者点亮。','The red lantern guides the lost, but only at high tide.',12,
  [['补给一次','Take shelter',{heal:18}],['问路','Ask directions',{copy:1}]]],
 ['最后的拍卖','Last Auction','拍卖师为一张浸湿的海图敲响了木槌。','The hammer falls on a waterlogged chart.',1,
  [['拍下海图','Bid on the chart',{pay:25,rare:1}],['出售货物','Sell your cargo',{gold:50}],['修补船身','Patch the hull',{max:6}]]]
]
events.push(...encounters)
const range=n=>Array.from({length:n},(_,i)=>i)
export function voyage(hero,mode,seed,daily=''){
 const max=heroes[hero][4]+[12,0,0][mode]
 const s={v:2,stores:[0,0,0],retries:0,hero,mode,seed,daily,rng:seed,max,hp:max,gold:52,deck:heroes[hero][5].slice(),relics:[],
  step:0,act:0,path:[],kills:0,elites:0,plays:0,echoes:0,screen:'map',events:shuffle({rng:seed},range(12)),used:[],route:[]}
 for(let act=0;act<3;act++){
  let ids=shuffle(s,[0,1,2,3].map(id=>id+4*act))
  const layout=[['.f.','f?p','h!$','.f.','p?h','?$p','f!f','ph?','.B.'],['.f.','p?f','f$h','p!f','?hp','.f.','f!?','$hp','.B.'],['.f.','?pf','hp!','f$f','p?h','f!?','.f.','ph$','.B.']][act]
  // Side paths rotate by sea. The middle route always links both sides.
  for(let i=0;i<9;i++){
   let row=[...layout[i]]
   if([1,2,3,4,5,6,7].includes(i)&&random(s)<.5)row.reverse()
   if(!row.includes('.')&&(i===3||i===4||i===7)&&random(s)<.45)row=[row[1],row[2],row[0]]
   
   const id=ids[[0,1,2,2,3,0,3,1,0][i]]
   s.route.push(row.map((c,lane)=>{
    if(c==='.')return null
    let kind=({f:'fight','!':'elite','?':'event',p:'port',h:'haven','$':'chest',B:'boss'})[c]
    
    // Two distinct opponents on a fork.
    let enemy=c==='f'&&row.indexOf(c)!==lane?ids[(ids.indexOf(id)+1)%4]:id
    if(kind==='elite')enemy=12+act
    if(kind==='boss')enemy=15+act
    return {kind,id:enemy,lane,step:s.route.length}
   }))
  }
 }
 expand(s);redraw(s);checkpoint(s)
 return s
}
// Use a separate random stream for the new maps. It must not change any
// shuffle, active hand or event of an old save in the first 27 stops.
function expand(s){
 const rand={rng:(s.seed^0x56a71d3b)>>>0}
 const enemies=[
  [45,0,2,8,11,4],[46,3,10,9,45,11],[47,7,3,2,46,8],
  [48,5,6,47,8,10],[49,4,5,7,48,9],[50,9,1,6,49,7],
  [51,11,10,45,2,50],[52,3,9,11,51,6],[53,10,52,50,8,46]
 ]
 for(let act=3;act<TOTAL/9;act++){
  const vol=Math.floor(act/3)-1
  const [lead,...pool]=enemies[vol],ids=shuffle(rand,pool)
  ids.splice(act%3,0,lead)
  ids.push([6,5,9,2,11,3,6,1,4][vol])
  const elite=[54,55,56,57,58,59,60,59,60][vol]
  const second=[12,14,13,54,55,56,57,58,59][vol]
  const forks=shuffle(rand,['p?f','$fh','f!p','hf?','f?$','f!h'])
  // Two required fights, one chance to resupply immediately before the boss.
  const rows=['.f.',...forks.slice(0,5),'ph'+(random(rand)<.45?'?':'$'),'.B.']
  rows.splice(3+Math.floor(random(rand)*3),0,'.f.')
  let cursor=0
  for(const row of rows){
   const step=s.route.length
   const order=row.includes('.')?[...row]:shuffle(rand,[...row])
   s.route.push(order.map((c,lane)=>{
    if(c==='.')return null
    const kind=({f:'fight','!':'elite','?':'event',p:'port',h:'haven','$':'chest',B:'boss'})[c]
    const id=c==='B'?bossId(act):c==='!'?(act%3===1?second:elite):c==='f'?ids[cursor++%ids.length]:0
    return {kind,id,lane,step}
   }))
  }
 }
}
function land(s){
 s.act=Math.floor(s.step/9)
 heal(s,Math.ceil(s.max*.28))
 if(s.step%27===0){
  const start=12+(volume(s)-1)*3
  // Regional encounters are drawn first, in a repeatable shuffled order.
  const last=s.eventHistory||[]
  const older=range(start).filter(j=>!last.includes(j))
  s.events=shuffle(s,older).concat(shuffle(s,[start,start+1,start+2]))
  s.screen='charter'
 }else s.screen='landfall'
 checkpoint(s)
}
export function migrate(s){
 if(s?.v===2){
   // Keep every fork of the current sea intact, including saved battles.
   if(!s.crossings&&s.route?.length===TOTAL){
     redraw(s,s.act+1)
     if(s.checkpoint?.state)s.checkpoint.state.crossings=1
   }
   return s
 }
 if(s?.v!==1||s.route?.length!==27)return null
 s.v=2;s.stores=[0,0,0];s.retries=0
 expand(s)
 redraw(s,Math.min(30,s.act+1))
 if(s.screen==='won'&&s.step===27){
  delete s.recorded
  land(s)
 }else if(s.screen!=='lost')checkpoint(s)
 return s
}
// A sea checkpoint contains the exact original forks (including the unclaimed
// elite), random stream, current choices, deck and money. Never nest checkpoints.
export function checkpoint(s){
 const {checkpoint,route,...rest}=s,base=s.act*9
 s.checkpoint={base,rows:JSON.parse(JSON.stringify(route.slice(base,base+9))),state:JSON.parse(JSON.stringify(rest))}
}
export function restartSea(s){
 const cp=s.checkpoint
 if(!cp)return null
 const route=s.route.slice()
 route.splice(cp.base,9,...JSON.parse(JSON.stringify(cp.rows)))
 const next={...JSON.parse(JSON.stringify(cp.state)),route,checkpoint:cp,retries:(s.retries||0)+1}
 return next
}
export function enlist(s,i){
 if(s.screen!=='charter'||i<0||i>2)return
 const id=20+(volume(s)-1)*3+i
 collect(s,id)
 s.screen='map'
}
export const pending=s=>s.stores.reduce((x,y)=>x+y,0)
export const options=s=>(s.route[s.step]||[]).filter(n=>n&&Math.abs(n.lane-(s.path.at(-1)?.lane??1))<=1)
function relicDraw(s,n){
 const pool=shuffle(s,range(20).filter(i=>!s.used.includes(i)))
 if(pool.length<n)pool.push(...shuffle(s,[47,48,49]))
 return pool.slice(0,n)
}
export function collect(s,i){
 if(i==null){s.gold+=45;return}
 if(i>=47){s.stores[i-47]++;return}
 if(s.used.includes(i))return
 s.used.push(i);s.relics.push(i)
 if(i===6){s.max+=12;heal(s,12)}
 if(i===12){
  s.gold+=60
  if(s.shop)for(const item of s.shop)if(!item.sold)item.p=price(s,item.p)
 }
 if(i===27){s.max+=22;heal(s,22)}
 if(i===45)s.max+=30
}
export function deal(s,rare=false){
 let result=[]
 for(let i=0;i<3;i++){
  const p=random(s),r=(rare&&i===0)||p<.10?3:(p<.48||rare?2:1)
  let pool=range(48).filter(n=>cards[n].rare===r&&!result.some(j=>j%48===n))
  const aligned=pool.filter(n=>suit(n)===s.hero)
  if(i===0&&aligned.length&&random(s)<.72)pool=aligned
  result.push(shuffle(s,pool)[0])
 }
 return result
}
export const price=(s,n)=>Math.round(n*(has(s,12)?.8:1))
export const rest=s=>Math.round(s.max*.26)+(has(s,10)?12:0)
export function enter(s,lane){
 const node=options(s).find(x=>x.lane===lane)
 if(!node||s.screen!=='map')return
 s.node=node;s.path.push(node)
 // A slain elite cannot return in this sea.
 if(node.kind==='elite')for(let j=s.step+1;j<(s.act+1)*9;j++)for(const n of s.route[j]){
  if(n?.kind==='elite'){n.kind='event';n.id=14}
 }
 switch(node.kind){
 case 'fight': case 'elite':case 'boss': startBattle(s,node.id);contract(s);break
 case 'expedition':expedition(s,node.id);break
 case 'haven':s.screen='haven';break
 case 'chest':s.screen='chest';s.items=relicDraw(s,3);break
 case 'port':
  s.screen='port'
  s.shop=deal(s).map((n,i)=>({n,k:'card',p:price(s,[0,33,50,69][cards[n].rare])}))
  for(const n of relicDraw(s,1))s.shop.push({k:'relic',n,p:price(s,n<47?115:39)})
  s.shop.push({k:'cut',p:price(s,40)},{k:'forge',p:price(s,45)},{k:'heal',p:price(s,29)});break
 case 'event':
  if(!s.events.length)s.events=shuffle(s,range(12+volume(s)*3).filter(j=>j!==s.event))
  s.event=s.events.pop();s.eventHistory=[...(s.eventHistory||[]),s.event].slice(-10);s.screen='event';break
 }
}
export function finishNode(s){
 s.step++;delete s.b;delete s.items;delete s.node;delete s.shop;delete s.win
 if(s.step===TOTAL){s.screen='won';return}
 s.act=Math.floor(s.step/9);s.screen='map'
 if(s.step%9===0)land(s)
}
// Commit victory only after the full player card or enemy turn has resolved.
export function resolve(s){
 const b=s.b
 if(s.hp<=0){s.screen='lost';return}
 if(b.hp>0)return
 if(shiftForm(s))return
 const elite=isElite(b.id),boss=isBoss(b.id)
 s.kills++;if(elite)s.elites++
 if(s.step===TOTAL-1){finishNode(s);return}
 const gold=(boss?55:elite?44:20)+Math.floor(random(s)*10),hp=s.hp
 s.gold+=gold;heal(s,(has(s,5)?4:0)+(s.mode===0?3:0))
 const offers=deal(s,boss||elite)
 if(has(s,11)||random(s)<Math.min(.48,.15+.06*s.act))offers[0]+=48
 const item=elite?relicDraw(s,1)[0]:null
 if(item!=null)collect(s,item)
 s.win={objective:!!b.contract&&b.contract.progress>=b.contract.need,gold,heal:s.hp-hp,offers,item,boss}
 s.screen='reward'
}
export function take(s,i){
 if(i<0)s.gold+=15
 else s.deck.push(s.win.offers[i])
 if(s.win.boss){
  s.items=relicDraw(s,3);s.screen='chest';delete s.b;delete s.win
 }else finishNode(s)
}
export function buy(s,i){
 const item=s.shop[i]
 if(!item||item.sold||item.p>s.gold)return
 s.gold-=item.p;item.sold=true
 if(item.k==='card')s.deck.push(item.n)
 if(item.k==='relic')collect(s,item.n)
 if(item.k==='heal')heal(s,18)
}
export function eventEffect(s,f){
 if(f.supply)collect(s,f.supply)
 if(f.pay)s.gold-=f.pay
 if(f.gold)s.gold+=f.gold
 if(f.hurt)s.hp-=f.hurt
 if(f.max)s.max+=f.max
 if(f.max||f.heal)heal(s,f.max||f.heal)
 if(f.relic){s.items=relicDraw(s,2);s.screen='chest'}
 else if(f.rare){
  s.win={gold:0,heal:0,offers:deal(s,true),special:true};s.screen='reward'
 }else finishNode(s)
}
export const score=s=>s.step*30+s.kills*50+s.elites*100+s.echoes*5+(s.screen==='won'?1000:0)+s.hp
