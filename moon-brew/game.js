import {run} from '../pocket-town/play.js'
import {garden,pot,stand,cat} from './garden.js?v=harvest1'
import {fields} from './fields.js?v=harvest1'
import {at,box,tile,oval,herb,bottle,person,ink,ivory,gold,mint,glow,spark,star,put,r,sin,cos,max,min,abs,fl,ceil,clamp,dist} from '../pocket-town/px.js'
run('moon-brew','moon',(k,fresh)=>{
const {s,p,L,lv,perk,open,pop,toast,ping,card,btn,upgrades,noteBox,img,tag,zone}=k
const places=L(['新月林','薄雾溪','玫瑰谷','雪晶原','暮金山','满月城'],['New Moon','Mist Creek','Rose Vale','Snowfield','Amber Hill','Full Moon'])
const plants=L(['绯花','薄荷','蓝莓','金盏','紫苏','月莲'],['Rose','Mint','Berry','Sunbud','Perilla','Lotus'])
const names=L('心火 清梦 春息 星露 薄霜 深海 晨曦 清泉 落日 琥珀 绯霞 夜行 雾隐 星愿 幻梦 红月 复苏 凝光 辉日 月影 永夜','Heartfire Dream Dew Starlit Frost Abyss Dawn Spring Sunset Amber Blush Nightwalk Mist Wish Mirage Bloodmoon Bloom Prism Halo Shade Midnight').split(' ')
const unlocks=L(['绯花与薄荷 · 开垦第一列，解锁花市','蓝莓 · 药田可达 9 块','金盏 · 满月丰收，药田可达 13 块','紫苏 · 药田可达 17 块','月莲 · 21 张配方，药田可达 24 块','满月宴会 · 30 块药田与无尽大单'],['Rose and mint · First strip and market','Berries · Up to 9 beds','Sunbuds · Moon harvests, 13 beds','Perilla · Up to 17 beds','Lotus · All 21 potions, 24 beds','Moon banquet · 30 beds and endless orders'])
const guests=L(['旅人','守夜人','占星师','小猎手','驯兽师','诗人','船长','园丁','信使','药商'],['Traveler','Watcher','Stargazer','Hunter','Tamer','Bard','Captain','Gardener','Courier','Trader'])
const colors=['#ff5772','#77fcec','#b8e766','#76caff','#b5ebff','#6579f4','#ffad64','#a2f284','#ff886a','#ffc247','#ff77ca','#9080ef','#b6acff','#fed0f4','#a274d7','#ff5d94','#67f6a1','#89edff','#ffdc6c','#d389f5','#fffadd']
const pairs=[]
for(let i=0;i<6;i++)for(let j=0;j<=i;j++)pairs.push([j,i])
const cauldron={x:0,y:-27},counter={x:0,y:57}
const cropCount=()=>min(6,s.area+2),maxRecipe=()=>cropCount()*(cropCount()+1)/2
const recipeText=i=>pairs[i].map(a=>plants[a]).join(' + ')
const bottleKey=i=>'mix'+i,plantKey=i=>'leaf'+i
const current=()=>s.orders[s.selected]||s.orders[0],wanted=()=>s.pin>=0?s.pin:current().id
const isMoon=()=>s.area>=2&&s.t%64>48
const yieldAmt=()=>2+lv('sickle')+(isMoon()?2:0)
const growth=()=>max(3,9-.93*lv('fertile')-.48*perk(1))
const recipeSpeed=()=>1+.2*lv('pot')+.12*perk(1)+.10*lv('wisp')
const worth=id=>r((26+pairs[id][0]*4+pairs[id][1]*6)*(1+.15*s.area+.10*lv('bottle')+.12*perk(2)+s.cycle*.12))
const discovered=()=>s.unlocked.slice(0,maxRecipe()).filter(Boolean).length
let bg,phase=0,work=null,progress=0,helpCat={x:27,y:20,dir:1},brewLight=0,selection=[]
let intent=null,previous=null
if(fresh)Object.assign(s,{stock:Array(6).fill(0),cool:Array(8).fill(0),bottles:Array(21).fill(0),unlocked:Array(21).fill(0),orders:[],selected:0,pin:-1,sales:0,total:0,seq:0,plan:[0,1],aura:0,delay:0})
// Bottles include the carried batch. Only collecting from the rack changes the hand.
s.hand??=-1
const farm=fields(k,plants,cropCount,yieldAmt,growth,isMoon,goTo)
const {cap,kind:colorIndex}=farm
function newOrder(j){
 let n=++s.seq,count=maxRecipe(),id=-1
 if(s.area===0&&s.total===0&&j===0)id=1
 let other=s.orders.filter((a,m)=>a&&m!==j).map(a=>a.id)
 if(id<0)for(let i=0;i<count;i++)if(!s.unlocked[i]&&!other.includes(i)){id=i;break}
 if(id<0){
 let pool=Array.from({length:count},(_,b)=>b).filter(v=>!other.includes(v))
 id=pool[fl(Math.random()*pool.length)]
 }
 let qty=[1,1,1,2,2,4][s.area]
 if(s.area>=2&&n%4===0)qty++
 if(s.area===4&&n%2===0)qty++
 if(s.area===5&&n%5===0)qty=6
 let vip=s.area>=1&&n%5===0
 s.orders[j]={id,qty,vip,guest:n%guests.length,price:r(worth(id)*qty*(vip?1.6:1)),left:vip?32+lv('patience')*7:0}
}
function fillOrders(){for(let j=0;j<min(3,s.area+2);j++)if(!s.orders[j])newOrder(j)}
function init(){bg=garden(s.area);fillOrders();helpCat.x=36;helpCat.y=24}
const quota=()=>({label:L('已交订单','Filled'),current:s.sales,need:[6,11,16,22,29,36][s.area]+s.cycle*6,cost:[125,330,750,1380,2450,3850][s.area]+s.cycle*600,extra:L('配方图鉴 ','Recipes ')+discovered()+'/'+maxRecipe(),extraOK:discovered()===maxRecipe()})
function ready(){let q=quota();return q.current>=q.need&&s.money>=q.cost&&q.extraOK}
function advance(){s.sales=0;s.pin=-1;s.selected=0;s.orders=[];s.cool.fill(0);work=intent=previous=null;progress=0;farm.reset();init()}
const quantity=()=>s.pin<0?current().qty:(s.orders[findSale()]?.qty||1)
const output=()=>(work?.id===wanted()?work.output:null)??(s.aura>0?2:1)
const batches=()=>ceil(max(0,quantity()-s.bottles[wanted()])/output())
function missing(){
 let [a,b]=pairs[wanted()],n=batches()
 if(s.stock[a]<n*(a===b?2:1))return a
 return s.stock[b]<n?b:-1
}
function objective(){
 if(s.trading)return farm.target()
 if(!batches())return s.hand===wanted()?counter:cauldron
 const m=missing()
 return m<0?cauldron:farm.best(m)
}
function goal(){
 if(s.trading)return farm.marketTask()
 if(ready()&&s.pin<0&&s.hand<0&&batches()&&!work)return ['map',s.area===5?L('收取宴会奖励','Claim the reward'):L('解锁下一片花园','Unlock the next garden'),L('点此领取永久加成','Tap to expand'),()=>open('map')]
 let id=wanted(),a=objective(),o=current()
 let step=(!s.total&&s.pin<0&&id===1)
 if(a===counter)return ['money',(step?'5/5  ':'')+L('交付','Sell ')+names[id],L('去柜台 · ','Stall · ')+(s.pin>=0?estimate():payment(o))+L(' 金',' coins'),()=>goTo(a),a]
 if(a===cauldron){
  if(work)return [bottleKey(id),L('炼制中 · ','Brewing · ')+names[id],Math.floor(progress*100)+'%  ·  '+L('出炉后点取药','Collect when ready'),()=>{},a]
  if(!batches())return [bottleKey(id),(step?'4/5  ':'')+L('取药 · ','Collect ')+names[id]+' ×'+quantity(),L('点此从锅边取药','Tap to collect at the pot'),()=>goTo(a),a]
  return [bottleKey(id),(step?'3/5  ':'')+L('开炉 · ','Brew ')+names[id],recipeText(id)+' ×'+batches(),()=>goTo(a),a]
 }
 let h=colorIndex(a),remaining=batches()*pairs[id].filter(i=>i===h).length-s.stock[h]
 return [plantKey(h),(step?(h?'2/5  ':'1/5  '):'')+L('采集','Pick ')+plants[h]+(step?'':' ×'+remaining),s.cool[a.j]>0?L('生长中 · 用月华催熟','Growing · use Moonlight'):step?L('点这里带路，靠近采集','Tap to walk and gather'):names[id]+' · '+recipeText(id),()=>goTo(a),a]
}
function brew(){
 const id=wanted(),n=batches()
 if(!n||missing()!==-1)return
 for(let i of pairs[id])s.stock[i]-=n
 const made=min(n*output(),9-s.bottles[id])
 s.bottles[id]+=made
 const first=!s.unlocked[id]
 s.unlocked[id]+=made;brewLight=1
 pop(cauldron,names[id]+' +'+made,colors[id],18,64)
 if(first){toast(L('新配方 · ','Discovered · ')+names[id]+'   '+discovered()+'/'+maxRecipe());ping(3)}
 else ping(1)
 k.refresh()
}
function take(){
 if(batches()||s.hand===wanted())return
 s.hand=wanted()
 pop(p,L('已取药','Collected')+' ×'+quantity(),mint,9,46);ping(5);k.refresh()
}
const payment=o=>o.vip?(o.left<=0?r(o.price/1.6):r(o.price*(1+.15*lv('owl')))):o.price
function findSale(){return s.pin>=0?s.orders.findIndex(o=>o.id===s.pin&&s.bottles[o.id]>=o.qty):s.selected}
function estimate(){let sale=s.orders[findSale()];return sale?payment(sale):r(worth(s.pin)*.6)}
function sell(){
 let id=wanted(),j=findSale(),o=s.orders[j]
 if(s.hand!==id||s.bottles[id]<(o?o.qty:1))return
 let val=estimate()
 s.bottles[id]-=o?o.qty:1;s.hand=-1
 k.earn(val,counter,o?.vip&&o.left>0?L('急单','Rush'):'')
 if(o){s.sales++;s.total++;newOrder(j)}
 s.pin=-1
 let i=s.orders.findIndex(a=>s.bottles[a.id]>=a.qty)
 if(i===-1)i=s.orders.findIndex(a=>!s.unlocked[a.id])
 s.selected=i<0?0:i
 if(ready())toast(L('目标达成！点「花园」扩建','Ready! Expand in Garden.'))
 else if(farm.canBuy()&&!s.rows)toast(L('可以开垦了！点右上角「药田」','Tap Fields to open your first strip!'))
 else if(s.total===1&&o)toast(L('首单完成！攒 45 金开垦第一列药田','First order! Save 45 coins for a strip.'))
 k.refresh()
}
function skill(){
 if(s.delay>0)return
 if(work)work.output=2
 s.cool.fill(0);farm.bloom();s.aura=6;s.delay=27-2*lv('moon');ping(3)
 pop(p,L('月华 · 炼药双倍','Double brews'),mint,20,52);k.refresh()
}
// One visit, one action. A new target or a crossing of a station boundary is required.
function goTo(a,mode='use'){
 if(a===cauldron&&work?.id===wanted()&&!s.trading){k.close();return}
 intent={a,mode}
 work=null;progress=0
 k.goto(a)
}
function track(){
 s.trading=false
 const a=objective()
 // Selecting a customer can guide a walk, but cannot pick up or sell a bottle.
 goTo(a,a===cauldron||a===counter?'visit':'use')
}
function station(){
 if(dist(p,cauldron)<22)return cauldron
 if(dist(p,counter)<22)return counter
 if(s.rows&&dist(p,farm.cart)<22)return farm.cart
 return farm.beds().find(a=>dist(p,a)<24)
}
function use(a){
 if(a===cauldron){
  if(s.trading){toast(L('在配方簿选择药水订单','Choose a potion in Recipes'));return}
  if(!batches()){take();return}
  if(missing()>=0){toast(L('药草不足 · ','Need ')+plants[missing()]);return}
  s.hand=-1;work={id:wanted(),output:output()};progress=0
 }else if(a===counter){
  if(!s.trading&&objective()===counter)sell()
  else toast(L('先去锅边取药','Collect at the pot first'))
 }else if(a===farm.cart){
  if(s.trading&&farm.target()===a)farm.ship()
  else open('beds')
 }else farm.harvest(a)
}
function update(dt){
 phase+=dt;brewLight=max(0,brewLight-dt);s.delay=max(0,s.delay-dt);s.aura=max(0,s.aura-dt)
 farm.update(dt)
 for(let o of s.orders)if(o.left>0)o.left=max(0,o.left-dt)
 if(lv('cat'))k.move(helpCat,{x:p.x-20*p.dir,y:p.y+8},dt*(136+lv('cat')*8))
 let a=station()
 if(intent&&k.go!==intent.a&&(k.go||dist(p,intent.a)>.2))intent=null
 // A run to an outer bed cuts ripe strips along that side, never during a shop trip.
 if(intent?.mode==='use'&&intent.a.j>=6&&k.go&&a?.j>=6&&a.row!==intent.a.row&&a.row!==previous?.row&&a.x*intent.a.x>0)farm.harvest(a,true)
 if(intent&&!k.go){
  const requested=intent;intent=null
  if(requested.mode==='use'&&a===requested.a)use(a)
 }else if(!intent&&!k.go&&k.moving&&a?.j!=null&&a!==previous){
  farm.harvest(a,true)
 }
 previous=a
 if(work){
  if(a!==cauldron||s.trading||work.id!==wanted()||missing()>=0){
   work=null;progress=0
  }else{
   progress+=dt*recipeSpeed()/(1.2+.32*batches())
   if(progress>=1){brew();work=null;progress=0}
  }
 }
}
function draw(){
 put(bg,-800,-520)
 for(let j=0;j<63;j++){let x=sin(j*47)*360+sin(phase*.6+j)*12,y=sin(j*19)*133+cos(phase+j)*13,f=sin(phase*2+j*7)
 if(f>-.14){glow(x,y,6+f*4,'#ffd57159');if(f>.8)spark(x,y,'#fff280',1);else box(x,y,1,1,ivory)}
 }
 farm.draw(phase,objective())
 let id=wanted()
 pot(cauldron,phase,colors[id],brewLight>0||!!work)
 const stocked=s.bottles[id]&&s.hand!==id
 if(stocked){
  tile(19,-35,30,7,'#bb7658','#7a394b',gold)
  for(let i=0;i<min(s.bottles[id],3);i++)at(25+i*9,-41,()=>bottle(0,0,colors[id],id),.64,.64)
 }
 tag(cauldron,!batches()&&s.hand!==id?L('取药','Collect'):L('炼药锅','Brew'),0,-96,{icon:bottleKey(id),progress:work?progress:null,fn:()=>goTo(cauldron)})
 zone(cauldron,0,-46,48,33,()=>goTo(cauldron))
 if(lv('wisp')){let X=31+sin(phase*2)*6,Y=-65+cos(phase*2)*7;glow(X,Y,22,'#6bffde73');oval(X,Y,5,6,mint);box(X-2,Y,1,2,ink);box(X+2,Y,1,2,ink);spark(X+4,Y-6,ivory,2)}
 for(let i=0;i<s.orders.length;i++){
 let a=s.orders[i],x=(i-(s.orders.length-1)*.5)*36
 person(x,120,a.guest,phase,0,i===0?1:-1)
 tile(x-13,74,26,23,i===s.selected?gold:ivory,'#ad7498','#fff')
 at(x,88,()=>bottle(0,0,colors[a.id],a.id),.82,.82)
 if(a.left>0)star(x+8,76)
 zone(counter,x,102,17,21,()=>{s.selected=i;s.pin=-1;s.trading=false;intent=null;k.cancel();k.refresh();toast(guests[a.guest]+' · '+names[a.id]+' ×'+a.qty)})
 }
 stand(counter,phase)
 tag(counter,L('交付','Sell'),0,67,{icon:'money',hot:objective()===counter,fn:()=>goTo(counter)})
 zone(counter,0,62,40,21,()=>goTo(counter))
 if(lv('owl')){let x=53,y=66+sin(phase*3)*3;oval(x,y,8,10,ink);oval(x,y+2,6,7,'#91648b');for(let j of [-1,1]){oval(x+j*4,y-3,4,5,ivory);box(x+j*4-1,y-4,2,3,ink)}box(x-1,y,3,3,gold)}
 cat(helpCat,phase)
 if(s.aura){glow(p.x,p.y-22,43,'#a3ffda73');for(let j=0;j<8;j++)spark(p.x+sin(phase*3+j)*21,p.y-((phase*23+j*7)%49),mint)}
 person(p.x,p.y,3,phase,k.moving,p.dir,'witch')
 if(s.hand>=0)at(p.x+p.dir*12,p.y-14,()=>bottle(0,0,colors[s.hand],s.hand),.78,.78)
 farm.effects()
}
const goods=[
 ['cat','leaf1',L('随行黑猫','Trail cat'),L('跟随你穿过药田，每级移动速度 +5%','Follows you. +5% walking speed per level'),86,3],
 ['wisp','potion',L('炉火精灵','Fire wisp'),L('你开炉后，每级炼药速度 +10%','+10% speed per level when you brew'),195,3,1],
 ['owl','money',L('报时猫头鹰','Clock owl'),L('亲自按时交付急单，报酬 +15%','On-time rush deliveries earn +15%'),290,1,2],
 ['sickle','leaf0',L('银叶剪','Silver shears'),L('单次采收 +1','Harvest +1 per bed'),60,4],
 ['pot','potion',L('星砂锅','Stardust pot'),L('手动炼药速度 +20%','Brewing speed +20%'),58,6],
 ['fertile','leaf2',L('蚯蚓堆肥','Compost'),L('生长时间缩短，最快 3 秒','Quicker growth, minimum 3s'),84,5],
 ['basket','shop',L('藤篮','Wicker baskets'),L('每种药草容量 +3','Capacity +3 per herb'),78,5],
 ['bottle','money',L('彩晶药瓶','Cut crystal'),L('新订单基础售价 +10%','New orders +10% base price'),105,6],
 ['moon','bolt',L('月光石','Moonstone'),L('月华冷却减少 2 秒','Moonlight cooldown −2s'),131,5,1],
 ['patience','clock',L('长明烛','Everlight'),L('急单额外加时 7 秒','Urgent orders get 7s more'),119,4,1]]
function mixPage(){
 let selected=selection.length===2?pairs.findIndex(([x,y])=>x===min(...selection)&&y===max(...selection)):-1
 let h=noteBox(L('任选两味药草，允许同种。炼好后可直售，匹配到现有整单会按订单价交付。','Pick any two, even the same herb twice. Sell directly or fill a matching order.'))
 h+='<div class="navrow">'+plants.slice(0,cropCount()).map((n,i)=>btn(img(plantKey(i))+n,()=>{if(selection.length>=2)selection=[];selection.push(i);open('mix',true)},selection.includes(i)?'ok':'weak')).join('')+'</div>'
 let display=[0,1].map(i=>plants[selection[i]]||'…').join(' + ')
 h+=card(selected<0?'potion':bottleKey(selected),display,selected<0?L('选择两种材料','Choose two herbs'):s.unlocked[selected]?names[selected]:L('未知药水','New potion'),btn(L('追踪','Pin'),()=>{s.pin=selected;selection=[];track()},'',selected<0))
 h+=btn(L('返回订单','Back to orders'),()=>open('book'),'wide weak')
 return [L('自由炼药','Free mixing'),h]
}
function panel(page){
 if(page==='shop'){
 let h=noteBox(L('单种上限 ','Limit ')+cap()+L(' · 每次采收 ',' · Harvest ')+yieldAmt()+L(' · 生长 ',' · Growth ')+growth().toFixed(1)+'s')
 h+=btn(L('开垦、改种与花市','Fields and market')+' · '+farm.size()+'/30',()=>open('beds'),'wide')
 return [L('升级药铺','Apothecary'),h+upgrades(goods)]
 }
 if(page==='beds')return farm.panel()
 if(page==='expand')return farm.expand()
 if(page==='mix')return mixPage()
 let h=noteBox(L('委托 · 选一位顾客自动带路，急单到期会按原价收购。','Choose a guest to start. Expired rush orders still pay regular prices.'))
 for(let [j,o] of s.orders.entries()){
 let active=!s.trading&&s.pin<0&&s.selected===j
 h+=card(bottleKey(o.id),guests[o.guest]+' · '+names[o.id]+' ×'+o.qty+(o.left>0?' · '+ceil(o.left)+'s':''),recipeText(o.id)+' · '+L('现有 ','Stock ')+s.bottles[o.id]+' · '+payment(o)+L(' 金',' coins'),btn(active?L('出发','Go'):L('接单','Track'),()=>{s.pin=-1;s.selected=j;track()},active?'ok':'weak'),active?'selected':'')
 }
 h+=btn(L('自由炼药','Free mixing'),()=>{selection=[];open('mix')},'wide')+'<h3>'+L('配方图鉴 ','Potions ')+discovered()+'/21</h3>'
 for(let i=0;i<21;i++){
 let locked=i>=maxRecipe(),known=s.unlocked[i]>0
 h+=card(locked?'lock':bottleKey(i),known?names[i]+' ×'+s.bottles[i]:L('未知药水','Unknown potion'),locked?L('需要新药草','Requires new herbs'):recipeText(i)+' · '+L('已炼 ','Brewed ')+s.unlocked[i],locked?'':btn(s.bottles[i]?L('直售','Sell'):L('试炼','Brew'),()=>{s.pin=i;track()},'weak'))
 }
 return [L('订单与配方','Orders & recipes'),h]
}
function hud(){
 let id=wanted(),o=current(),q=quota(),t=objective()
 let tip=!s.total&&s.pin<0?L('绯花 + 薄荷 · 点任务带路','Rose + Mint · Tap your task'):names[id]+' ×'+(s.pin>=0?1:o.qty)+'  ·  '+recipeText(id)
 if(s.trading)tip=farm.manifest()
 else if(t===counter)tip=names[id]+' ×'+quantity()+L(' · 去柜台交付',' · Take to the stall')
 else if(!batches())tip=L('药水在锅边 · 点「取药」','Bottles ready · Tap Collect')
 else if(s.pin>=0)tip=L('自由炼药 · ','Free mix · ')+recipeText(id)
 else if(s.total)tip=(isMoon()?L('满月 ','Moon ')+ceil(64-s.t%64)+'s':L('订单 ','Orders ')+s.sales+'/'+q.need)+'  ·  '+tip
 if(s.rows&&s.market===0&&!s.trading&&p.x*p.x>120*120&&!k.go)tip=L('沿田横跑连收 · 药田里接花市单','Run across strips · Ship from Fields')
 if(k.go)tip=L('正在寻路 · 拖动接管','Walking · drag to steer')
 return {pack:s.stock.slice(0,cropCount()).map((v,i)=>'<span class="'+(v>=cap()?'full':'')+'">'+img(plantKey(i))+v+'</span>').join(''),
 topic:L('药田 ','Fields ')+farm.size()+'/30'+(farm.canBuy()?' +':''),eventIcon:'leaf1',tip,book:s.pin>=0||o.left>0,
 shop:goods.some(([id,,,,v,n=1,a=0])=>lv(id)<n&&s.area>=a&&s.money>=r(v*1.72**lv(id))),
 skill:s.aura?L('双倍 ','Double ')+ceil(s.aura)+'s':s.delay?ceil(s.delay)+'s':L('月华催熟','Moonlight'),skillIcon:'star',mode:s.aura?'lit':s.delay?'wait':''}
}
return {name:L('月光药铺','Moonbrew'),logo:'potion',tabs:L(['药铺','配方簿','花园'],['Shop','Recipes','Garden']),places,unlocks,
 perks:[['leaf1',L('药草仓库','Herb vault'),L('每种草药容量 +2','Capacity +2 per herb')],['star',L('星火亲和','Starlight'),L('缩短生长时间，手动炼药速度 +12%','Faster growth and +12% brew speed')],['money',L('王室特供','Royal seal'),L('订单基础售价 +12%','Base prices +12%')]],
 mapInfo:()=>L('每座花园需炼完当地全部配方并交付足够的订单。带着药材、药水和伙伴搬家。在满月城，每次无尽委托提高 12% 基础售价。','Brew all local recipes and fill orders to move with your herbs, potions and helpers. Each endless contract adds 12% to base prices.'),
 init,draw,goal,hud,update,panel,skill,quota,advance,overlay:farm.overlay,topicPanel:'beds',idle:dt=>phase+=dt,
 speed:()=>135*(1+.05*lv('cat'))+(s.aura>0?42:0),
 bounds:o=>{let reach=110+62*ceil(s.rows/2);o.x=clamp(o.x,-reach,reach);o.y=clamp(o.y,-47,s.rows?173:87)},
 camera:()=>({x:p.x*clamp(1-k.w/1200,.44,.97),y:p.y*(k.h<350?.89:.67)}),
 icon:name=>{if(name.startsWith('mix')){let j=+name.slice(3);bottle(0,3,colors[j],j);return true}if(name.startsWith('leaf')){herb(0,6,+name.slice(4));return true}},
 help:()=>[
 ['leaf0',L('连片收割','Reap a strip'),L('右上角「药田」可开垦、改种。点外围任一块，收下同列成熟药草。3.5 秒内连收可缩短月华冷却。','Open Fields to expand or replant. Tap one outer bed to reap its strip. Chain harvests within 3.5s to recharge Moonlight.')],
 ['potion',L('亲手开炉、取药','Brew and collect'),L('采齐整单材料后点锅，炼好再点取药。月华催熟全园，6 秒内每份原料出两瓶。','Gather enough for the order, tap the pot, then tap Collect. Moonlight ripens all beds and doubles output for 6s.')],
 ['book',L('药铺与花市','Stall and market'),L('取药后点柜台交付。配方簿可自由配药，零售按六折。扩田后点「药田」给南门花市送药草，花市不计药铺订单。','Tap the stall to deliver. Free mixes sell at 60% without an order. After expanding, ship herbs in Fields for coins. Only potion orders count for progress.')],
 ['star',L('随行伙伴','Helpers'),L('黑猫加快脚步，精灵加快开炉，猫头鹰增加急单报酬。采药、炼药、取药、送货都由你操作。','Cat boosts movement, wisp boosts brewing, owl boosts rush pay. You harvest, brew, collect and deliver.')]]}
})
