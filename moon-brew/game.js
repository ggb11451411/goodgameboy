import {run} from '../pocket-town/play.js'
import {garden,bed,pot,stand,cat} from './garden.js'
import {at,box,rect,tile,oval,shadow,herbColors,herb,leaf,bottle,person,ink,ivory,gold,mint,TAU,glow,spark,star,put,r,sin,cos,max,min,abs,fl,ceil,clamp,dist} from '../pocket-town/px.js'
run('moon-brew','moon',(k,fresh)=>{
const {s,p,L,lv,perk,open,pop,toast,ping,card,btn,upgrades,noteBox,img,goto,tag,zone}=k
const places=L(['新月林','薄雾溪','玫瑰谷','雪晶原','暮金山','满月城'],['New Moon','Mist Creek','Rose Vale','Snowfield','Amber Hill','Full Moon'])
const plants=L(['绯花','薄荷','蓝莓','金盏','紫苏','月莲'],['Rose','Mint','Berry','Sunbud','Perilla','Lotus'])
const names=L('心火 清梦 春息 星露 薄霜 深海 晨曦 清泉 落日 琥珀 绯霞 夜行 雾隐 星愿 幻梦 红月 复苏 凝光 辉日 月影 永夜','Heartfire Dream Dew Starlit Frost Abyss Dawn Spring Sunset Amber Blush Nightwalk Mist Wish Mirage Bloodmoon Bloom Prism Halo Shade Midnight').split(' ')
const unlocks=L(['绯花和薄荷，认识三种配方','蓝莓丛和三张新配方','金盏花，满月时双倍收成','紫苏，开辟两块自选药田','月莲，解锁全部 21 张配方','满月宴会，大份委托和无尽订单'],['Rose and mint · 3 recipes','Berries · 3 new recipes','Sunbuds · double moon harvests','Perilla · two custom beds','Lotus · all 21 potions','Moon banquet · large endless orders'])
const guests=L(['旅人','守夜人','占星师','小猎手','驯兽师','诗人','船长','园丁','信使','药商'],['Traveler','Watcher','Stargazer','Hunter','Tamer','Bard','Captain','Gardener','Courier','Trader'])
const colors=['#ff5772','#77fcec','#b8e766','#76caff','#b5ebff','#6579f4','#ffad64','#a2f284','#ff886a','#ffc247','#ff77ca','#9080ef','#b6acff','#fed0f4','#a274d7','#ff5d94','#67f6a1','#89edff','#ffdc6c','#d389f5','#fffadd']
const pairs=[]
for(let i=0;i<6;i++)for(let j=0;j<=i;j++)pairs.push([j,i])
const cauldron={x:0,y:-27},counter={x:0,y:57}
const plots=[[-84,-3],[84,-3],[-155,-38],[155,-38],[-171,59],[171,59],[-245,7],[245,7]].map(([x,y],j)=>({x,y,j}))
const cropCount=()=>min(6,s.area+2),maxRecipe=()=>cropCount()*(cropCount()+1)/2
const useBeds=()=>plots.filter(a=>a.j<cropCount()||a.j>=6&&s.area>=3)
const colorIndex=a=>a.j<6?a.j:s.plan[a.j-6]
const recipeText=i=>pairs[i].map(a=>plants[a]).join(' + ')
const bottleKey=i=>'mix'+i,plantKey=i=>'leaf'+i
const current=()=>s.orders[s.selected]||s.orders[0],wanted=()=>s.pin>=0?s.pin:current().id
const isMoon=()=>s.area>=2&&s.t%64>48,cap=()=>6+lv('basket')*3+2*perk(0),yieldAmt=()=>min(6,2+lv('sickle')+(isMoon()?2:0))
const growth=()=>max(3,9-.93*lv('fertile')-.48*perk(1)),recipeSpeed=()=>1+.2*lv('pot')+.12*perk(1)
const worth=id=>r((26+pairs[id][0]*4+pairs[id][1]*6)*(1+.15*s.area+.10*lv('bottle')+.12*perk(2)+s.cycle*.12))
const discovered=()=>s.unlocked.slice(0,maxRecipe()).filter(Boolean).length
let bg,phase=0,work=null,progress=0,helpCat={x:27,y:20,dir:1},familiar=null,brewLight=0,notice=0,selection=[],turn=0
if(fresh)Object.assign(s,{stock:Array(6).fill(0),cool:Array(8).fill(0),bottles:Array(21).fill(0),unlocked:Array(21).fill(0),orders:[],selected:0,pin:-1,sales:0,total:0,seq:0,plan:[0,1],aura:0,delay:0,catWait:0,owlWait:0,wispWait:0,renew:0})
function newOrder(j){
 let n=++s.seq,count=maxRecipe(),id=-1
 if(s.area===0&&s.total===0&&j===0)id=1
 let other=s.orders.filter((a,m)=>a&&m!==j).map(a=>a.id)
 if(id<0)for(let i=0;i<count;i++)if(!s.unlocked[i]&&!other.includes(i)){id=i;break}
 if(id<0){
 let pool=Array.from({length:count},(_,b)=>b).filter(v=>!other.includes(v))
 id=pool[fl(Math.random()*pool.length)]
 }
 let qty=1+(s.area>1&&n%4===0?1:0)+(s.area===5&&n%3===0?1:0)
 let vip=s.area>=1&&n%5===0
 s.orders[j]={id,qty,vip,guest:n%guests.length,price:r(worth(id)*qty*(vip?1.6:1)),left:vip?32+lv('patience')*7:0}
}
function fillOrders(){for(let j=0;j<min(3,s.area+2);j++)if(!s.orders[j])newOrder(j)}
function init(){bg=garden(s.area);fillOrders();helpCat.x=36;helpCat.y=24}
const quota=()=>({label:L('已交订单','Filled'),current:s.sales,need:[6,11,16,22,29,36][s.area]+s.cycle*6,cost:[125,330,750,1380,2450,3850][s.area]+s.cycle*600,extra:L('配方图鉴 ','Recipes ')+discovered()+'/'+maxRecipe(),extraOK:discovered()===maxRecipe()})
function ready(){let q=quota();return q.current>=q.need&&s.money>=q.cost&&q.extraOK}
function advance(){s.sales=0;s.pin=-1;s.selected=0;s.orders=[];s.cool.fill(0);work=familiar=null;progress=0;init()}
function missing(id){
 let [a,b]=pairs[id];if(s.stock[a]<(a===b?2:1))return a
 if(s.stock[b]<1)return b
 return -1
}
function getBed(i){return useBeds().filter(a=>colorIndex(a)===i).sort((a,b)=>s.cool[a.j]-s.cool[b.j]||dist(p,a)-dist(p,b))[0]}
function objective(){
 let o=current(),id=wanted()
 if(s.pin<0&&s.bottles[id]>=o.qty)return counter
 if(s.pin>=0&&s.bottles[id])return counter
 let m=missing(id)
 return m<0?cauldron:getBed(m)
}
function goal(){
 if(ready())return ['map',s.area===5?L('收取宴会奖励','Claim the reward'):L('解锁下一片花园','Unlock the next garden'),L('点此选择永久加成','Tap to expand'),()=>open('map')]
 let id=wanted(),a=objective(),o=current()
 let step=(!s.total&&s.pin<0&&id===1)
 if(a===counter)return ['money',(step?'4/4  ':'')+L('交付','Sell ')+names[id],L('点此去柜台 · ','Tap to sell · ')+(s.pin>=0?estimate():payment(o))+L(' 金',' coins'),()=>goto(a),a]
 if(a===cauldron)return [bottleKey(id),(step?'3/4  ':'')+L('炼制','Brew ')+names[id],recipeText(id)+L(' · 点此开炉',' · Tap to brew'),()=>goto(a),a]
 let h=colorIndex(a)
 return [plantKey(h),(step?(h? '2/4  ':'1/4  '):'')+L('采集','Pick ')+plants[h],s.cool[a.j]>0?L('生长中 · 可用月华催熟','Growing · use Moonlight'):step?L('点这里带路，靠近采集','Tap to walk and gather'):names[id]+' · '+recipeText(id),()=>goto(a),a]
}
function harvest(a,actor,show=true){
 let i=colorIndex(a),n=min(cap()-s.stock[i],yieldAmt())
 if(!n||s.cool[a.j]>0)return
 s.stock[i]+=n;s.cool[a.j]=growth()
 pop(actor,show?plants[i]+' +'+n:'',herbColors[i],9,show?40:18)
 if(show)ping(1)
 k.refresh()
}
function brew(id,actor,show=true){
 if(missing(id)!==-1||s.bottles[id]>=9)return
 for(let i of pairs[id])s.stock[i]--
 let n=1+(s.aura>0?1:0);n=min(n,9-s.bottles[id]);s.bottles[id]+=n
 let fresh=!s.unlocked[id];s.unlocked[id]+=n;brewLight=1
 pop(actor,show?names[id]+' +'+n:'',colors[id],14,45)
 if(fresh){toast(L('新配方 · ','Discovered · ')+names[id]+'   '+discovered()+'/'+maxRecipe());ping(3)}
 else if(show)ping(1)
 k.refresh()
}
const payment=o=>o.vip&&o.left<=0?r(o.price/1.6):o.price
function findSale(){return s.pin>=0?s.orders.findIndex(o=>o.id===s.pin&&s.bottles[o.id]>=o.qty):s.selected}
function estimate(){let sale=s.orders[findSale()];return sale?payment(sale):r(worth(s.pin)*.6)}
function sell(other=false){
 let id=wanted(),j=findSale(),o=s.orders[j]
 if(o&&s.bottles[id]<o.qty||!o&&!s.bottles[id])return
 let val=estimate()
 s.bottles[id]-=o?o.qty:1
 k.earn(val,counter,o?.vip&&o.left>0?L('急单','Rush'):'')
 if(o){s.sales++;s.total++;newOrder(j)}
 s.pin=-1
 let i=s.orders.findIndex(a=>s.bottles[a.id]>=a.qty)
 if(i===-1)i=s.orders.findIndex(a=>!s.unlocked[a.id])
 s.selected=i<0?0:i
 if(ready())toast(L('目标达成！点「花园」扩建','Ready! Expand in Garden.'))
 else if(s.total===1&&o)toast(L('首单完成！在配方簿里自由配药','First order! Try free mixing in Recipes.'))
 k.refresh()
}
function skill(){
 if(s.delay>0)return
 s.cool.fill(0);s.aura=6;s.delay=27-2*lv('moon');ping(3)
 pop(p,L('月华 · 炼药双倍','Double brews'),mint,20,52);k.refresh()
}
function update(dt){
 phase+=dt;notice-=dt;brewLight=max(0,brewLight-dt);s.delay=max(0,s.delay-dt);s.aura=max(0,s.aura-dt)
 for(let i=0;i<8;i++)s.cool[i]=max(0,s.cool[i]-dt)
 for(let o of s.orders)if(o.left>0)o.left=max(0,o.left-dt)
 let o=current(),id=wanted(),a=useBeds().find(a=>dist(p,a)<25)
 if(!a&&dist(p,cauldron)<23)a=cauldron
 if(!a&&dist(p,counter)<24)a=counter
 if(work!==a){progress=0;work=a}
 if(a){
 if(a===cauldron){
 if((s.pin>=0?s.bottles[id]<1:s.bottles[id]<o.qty)&&missing(id)===-1){
 progress+=dt*recipeSpeed()/1.6
 if(progress>=1){progress=0;brew(id,cauldron)}
 }else progress=0
 }else if(a===counter){
 if(objective()===counter){progress+=dt*2.7;if(progress>=1){progress=0;sell()}}else progress=0
 }else if(!s.cool[a.j]&&s.stock[colorIndex(a)]<cap()){progress+=dt*2;if(progress>=1){progress=0;harvest(a,p)}}else progress=0
 }
 if(lv('cat')){
 let need=missing(wanted())
 if(!familiar||s.cool[familiar.j]>0||s.stock[colorIndex(familiar)]>=cap()){
 familiar=useBeds().filter(a=>!s.cool[a.j]&&s.stock[colorIndex(a)]<cap()).sort((a,b)=>(colorIndex(a)===need?-5:0)-(colorIndex(b)===need?-5:0)+s.stock[colorIndex(a)]-s.stock[colorIndex(b)])[0]
 s.catWait=0
 }
 if(familiar&&k.move(helpCat,{x:familiar.x+12,y:familiar.y+6},dt*(46+lv('cat')*11))&&(s.catWait+=dt)>1.3/lv('cat')){
 harvest(familiar,helpCat,false);familiar=null;s.catWait=0
 }
 }
 if(lv('wisp')&&s.pin===-1&&objective()===cauldron){if((s.wispWait+=dt)>3.8/lv('wisp')){brew(wanted(),cauldron,false);s.wispWait=0}}else s.wispWait=0
 if(lv('owl')&&s.pin===-1&&objective()===counter){if((s.owlWait+=dt)>3.1){sell(true);s.owlWait=0}}else s.owlWait=0
}
function draw(){
 put(bg,-800,-520)
 for(let j=0;j<63;j++){let x=sin(j*47)*360+sin(phase*.6+j)*12,y=sin(j*19)*133+cos(phase+j)*13,f=sin(phase*2+j*7)
 if(f>-.14){glow(x,y,6+f*4,'#ffd57159');if(f>.8)spark(x,y,'#fff280',1);else box(x,y,1,1,ivory)}
 }
 let list=useBeds(),locked=plots[cropCount()]
 for(let a of list){
 let i=colorIndex(a),time=s.cool[a.j]
 bed(a,phase,time<=0,1-time/growth(),i);tag(a,plants[i]+(time>0?' '+ceil(time)+'s':''),a.x,a.y-51,{icon:plantKey(i),progress:time?1-time/growth():a===work&&progress?progress:null,dim:time>0})
 zone(a,a.x,a.y-14,31,29)
 }
 if(cropCount()<6&&locked){let a=locked;tile(a.x-24,a.y-23,48,19,'#4c335f',ink,'#956398');tag(a,L('扩建','Expand'),a.x,a.y-31,{icon:'lock',fn:()=>open('map'),dim:true});zone(a,a.x,a.y-12,28,26,()=>open('map'))}
 let id=wanted()
 pot(cauldron,phase,colors[id],brewLight>0||work===cauldron)
 tag(cauldron,L('炼药锅','Brew'),0,-96,{icon:bottleKey(id),progress:work===cauldron&&progress?progress:null})
 zone(cauldron,0,-46,26,33)
 if(lv('wisp')){let X=31+sin(phase*2)*6,Y=-65+cos(phase*2)*7;glow(X,Y,22,'#6bffde73');oval(X,Y,5,6,mint);box(X-2,Y,1,2,ink);box(X+2,Y,1,2,ink);spark(X+4,Y-6,ivory,2)}
 let o=current()
 for(let i=0;i<s.orders.length;i++){
 let a=s.orders[i],x=(i-(s.orders.length-1)*.5)*36
 person(x,120,a.guest,phase,0,i===0?1:-1)
 tile(x-13,74,26,23,i===s.selected?gold:ivory,'#ad7498','#fff')
 at(x,88,()=>bottle(0,0,colors[a.id],a.id),.82,.82)
 if(a.left>0)star(x+8,76)
 zone(counter,x,102,17,21,()=>{s.selected=i;s.pin=-1;k.refresh();toast(guests[a.guest]+' · '+names[a.id]+' ×'+a.qty)})
 }
 stand(counter,phase)
 tag(counter,L('交付','Sell'),0,67,{icon:'money',hot:objective()===counter})
 zone(counter,0,62,40,21)
 if(lv('owl')){let x=53,y=66+sin(phase*3)*3;oval(x,y,8,10,ink);oval(x,y+2,6,7,'#91648b');for(let j of [-1,1]){oval(x+j*4,y-3,4,5,ivory);box(x+j*4-1,y-4,2,3,ink)}box(x-1,y,3,3,gold)}
 cat(helpCat,phase)
 if(s.aura){glow(p.x,p.y-22,43,'#a3ffda73');for(let j=0;j<8;j++)spark(p.x+sin(phase*3+j)*21,p.y-((phase*23+j*7)%49),mint)}
 person(p.x,p.y,3,phase,k.moving,p.dir,'witch')
 if(s.bottles[id])at(p.x+p.dir*12,p.y-14,()=>bottle(0,0,colors[id],id),.78,.78)
}
const goods=[
 ['cat','leaf1',L('采药黑猫','Herbalist cat'),L('优先采订单所需药草，升级加快跑动','Collects herbs, prioritizing your recipe'),86,3],
 ['wisp','potion',L('炉火精灵','Fire wisp'),L('材料齐全时自动炼订单药，升级更快','Brews tracked orders automatically'),195,3,1],
 ['owl','money',L('信使猫头鹰','Courier owl'),L('自动交付当前顾客的订单','Delivers the tracked order'),290,1,2],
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
 h+=card(selected<0?'potion':bottleKey(selected),display,selected<0?L('选择两种材料','Choose two herbs'):s.unlocked[selected]?names[selected]:L('未知药水','New potion'),btn(L('追踪','Pin'),()=>{s.pin=selected;selection=[];goto(objective())},'',selected<0))
 h+=btn(L('返回订单','Back to orders'),()=>open('book'),'wide weak')
 return [L('自由炼药','Free mixing'),h]
}
function panel(page){
 if(page==='shop'){
 let h=noteBox(L('单种上限 ','Limit ')+cap()+L(' · 每次采收 ',' · Harvest ')+yieldAmt()+L(' · 生长 ',' · Growth ')+growth().toFixed(1)+'s')
 if(s.area>=3)h+=btn(L('调整两块自选药田','Choose crops for two extra beds'),()=>open('beds'),'wide')
 return [L('升级药铺','Apothecary'),h+upgrades(goods)]
 }
 if(page==='beds'){
 let h=noteBox(L('改种后需要重新生长，基础药田保持不变。','Extra beds regrow after replanting. Base crops stay available.'))
 for(let j of [0,1])h+='<h3>'+L(j?'东药田':'西药田',j?'East bed':'West bed')+'</h3><div class="navrow">'+plants.slice(0,cropCount()).map((n,i)=>btn(img(plantKey(i))+n,()=>{if(i!==s.plan[j]){s.plan[j]=i;s.cool[6+j]=growth()}open('beds',true)},s.plan[j]===i?'ok':'weak')).join('')+'</div>'
 return [L('自选药田','Extra beds'),h]
 }
 if(page==='mix')return mixPage()
 let h=noteBox(L('委托 · 选一位顾客自动带路，急单到期会按原价收购。','Choose a guest to start. Expired rush orders still pay regular prices.'))
 for(let [j,o] of s.orders.entries()){
 let active=s.pin<0&&s.selected===j
 h+=card(bottleKey(o.id),guests[o.guest]+' · '+names[o.id]+' ×'+o.qty+(o.left>0?' · '+ceil(o.left)+'s':''),recipeText(o.id)+' · '+L('现有 ','Stock ')+s.bottles[o.id]+' · '+payment(o)+L(' 金',' coins'),btn(active?L('出发','Go'):L('接单','Track'),()=>{s.pin=-1;s.selected=j;goto(objective())},active?'ok':'weak'),active?'selected':'')
 }
 h+=btn(L('自由炼药','Free mixing'),()=>{selection=[];open('mix')},'wide')+'<h3>'+L('配方图鉴 ','Potions ')+discovered()+'/21</h3>'
 for(let i=0;i<21;i++){
 let locked=i>=maxRecipe(),known=s.unlocked[i]>0
 h+=card(locked?'lock':bottleKey(i),known?names[i]+' ×'+s.bottles[i]:L('未知药水','Unknown potion'),locked?L('需要新药草','Requires new herbs'):recipeText(i)+' · '+L('已炼 ','Brewed ')+s.unlocked[i],locked?'':btn(s.bottles[i]?L('直售','Sell'):L('试炼','Brew'),()=>{s.pin=i;goto(objective())},'weak'))
 }
 return [L('订单与配方','Orders & recipes'),h]
}
function hud(){
 let id=wanted(),o=current(),q=quota(),t=objective()
 let tip=!s.total&&s.pin<0?L('绯花 + 薄荷 · 点任务带路','Rose + Mint · Tap your task'):names[id]+' ×'+(s.pin>=0?1:o.qty)+'  ·  '+recipeText(id)
 if(t===counter)tip=names[id]+' ×'+s.bottles[id]+L(' · 去柜台交付',' · Take to the stall')
 else if(s.pin>=0)tip=L('自由炼药 · ','Free mix · ')+recipeText(id)
 if(k.go)tip=L('正在寻路 · 拖动接管','Walking · drag to steer')
 return {pack:s.stock.slice(0,cropCount()).map((v,i)=>'<span class="'+(v>=cap()?'full':'')+'">'+img(plantKey(i))+v+'</span>').join(''),
 topic:isMoon()?L('满月丰收 ','Full moon ')+ceil(64-s.t%64)+'s':L('订单 ','Orders ')+s.sales+'/'+q.need,tip,book:s.pin>=0||o.left>0,
 shop:goods.some(([id,,,,v,n=1,a=0])=>lv(id)<n&&s.area>=a&&s.money>=r(v*1.72**lv(id))),
 skill:s.aura?L('双倍 ','Double ')+ceil(s.aura)+'s':s.delay?ceil(s.delay)+'s':L('月华催熟','Moonlight'),skillIcon:'star',mode:s.aura?'lit':s.delay?'wait':''}
}
return {name:L('月光药铺','Moonbrew'),logo:'potion',tabs:L(['药铺','配方簿','花园'],['Shop','Recipes','Garden']),places,unlocks,
 perks:[['leaf1',L('药草仓库','Herb vault'),L('每种草药容量 +2','Capacity +2 per herb')],['star',L('星火亲和','Starlight'),L('缩短生长时间，手动炼药速度 +12%','Faster growth and +12% brew speed')],['money',L('王室特供','Royal seal'),L('订单基础售价 +12%','Base prices +12%')]],
 mapInfo:()=>L('每座花园需炼完当地全部配方并交付足够的订单。带着药材、药水和伙伴搬家。在满月城，每次无尽委托提高 12% 基础售价。','Brew all local recipes and fill orders to move with your herbs, potions and helpers. Each endless contract adds 12% to base prices.'),
 init,draw,goal,hud,update,panel,skill,quota,advance,idle:dt=>phase+=dt,
 speed:()=>119+(s.aura>0?42:0),bounds:o=>{let reach=[115,176,185,269,269,269][s.area];o.x=clamp(o.x,-reach,reach);o.y=clamp(o.y,-42,68)},
 camera:()=>({x:p.x*clamp(1-k.w/800,.46,.94),y:p.y*.33}),
 icon:name=>{if(name.startsWith('mix')){let j=+name.slice(3);bottle(0,3,colors[j],j);return true}if(name.startsWith('leaf')){herb(0,6,+name.slice(4));return true}},
 help:()=>[
 ['leaf0',L('在花圃采药','Harvest'),L('点药田自动采收，几秒后原地长好。月华能立即催熟所有药草，并让接下来 6 秒炼药产量翻倍。','Tap beds to gather. Herbs grow back. Moonlight ripens all beds and doubles brews for 6 seconds.')],
 ['potion',L('炼制药水','Brew potions'),L('按配方采两份草药，走到炼药锅自动制作。两份相同药草也能搭配。','Gather two ingredients and approach the pot. The same herb twice also makes a potion.')],
 ['book',L('交给顾客','Sell to guests'),L('走到柜台自动交付已追踪订单。配方簿能切换顾客，也能自由选材。未匹配整单的自由药水按基础价的 60% 出售，不计入订单。','Deliver at the stall. Switch guests or mix freely in Recipes. Direct sales pay 60% and only matched orders count.')],
 ['star',L('养成伙伴','Helpers'),L('黑猫采药，精灵炼药，猫头鹰送货。自由炼药时后两位等你完成操作。','The cat harvests, the wisp brews and the owl sells. The latter two pause during free mixing.')]]}
})
