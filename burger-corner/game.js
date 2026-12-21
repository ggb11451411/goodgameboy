import {run} from '../pocket-town/play.js'
import {scene,machine,car,item,counter} from './diner.js'
import {at,box,rect,oval,shadow,sign,bun,ink,gold,mint,ivory,spark,star,glow,person,rng,put,tile,r,sin,cos,fl,abs,min,max,dist,clamp} from '../pocket-town/px.js'
run('burger-corner','burger',(k,fresh)=>{
const {s,p,L,lv,perk,img,btn,buy,card,noteBox,upgrades,tag,zone,open,goto,pop,ping,toast}=k
const places=L(['落日街','海滨栈道','球场外街','星光影院','中央车站','天际餐厅'],['Sunset St','Boardwalk','Stadium','Star Cinema','Central','Sky Diner'])
const names=L(['牛肉柜','煎台','组装台','汽水机','炸锅','咖啡机','冰淇淋'],['Beef','Grill','Stack','Soda','Fryer','Coffee','Sundae'])
const goods=L(['生牛肉','肉饼','汉堡','汽水','薯条','咖啡','冰淇淋'],['Beef','Patty','Burger','Soda','Fries','Coffee','Sundae'])
const unlocks=L(['开张营业，学习从取肉到出餐','汽水机和第二个窗口','炸薯条，迎接球迷团体单','咖啡机，开放第三个窗口','甜筒和加价套餐','美食评论家到店，无尽经营'],['Learn the counter from beef to burger','Soda machine and a second till','Fries and large orders','Coffee and a third till','Sundaes and premium meals','Food critics and endless service'])
const machines=[-72,0,72,-144,144,-216,216].map((x,i)=>({x,y:-25,i}))
const tills=[0,-112,112].map((x,j)=>({x,y:49,j})),num=()=>1+(s.area>0)+(s.area>=3),last=()=>min(6,s.area+2)
let bg,phase=0,work=-1,progress=0,staff=[],customers=[],bus=0,clock=0
if(fresh)Object.assign(s,{stock:Array(7).fill(0),orders:[],sales:0,served:0,policy:1,combo:0,best:0,lastServe:-30,lost:0,boost:0,cool:0,meal:0,seq:0,staffTime:[0,0,0,0]})
const cap=()=>3+lv('bag')*2+perk(0),rush=()=>s.area>=1&&s.t%74>54
const priceFactor=()=>[.85,1,1.38][s.policy]*(1+.15*s.area+.12*s.cycle+.09*lv('menu')+.12*perk(2))
function order(j){
 let a=++s.seq,big=s.area>=2&&a%5===0,vip=s.area===5&&a%4===0
 let parts=Array(7).fill(0);parts[2]=1+(big?1:0)+(vip?1:0)
 let extras=s.area&&a%4!==0?min(last()-2,1+fl(Math.random()*max(1,s.area-1))+(big?1:0)):0
 if(!s.sales&&s.area>0){extras=1;parts[last()]=1;extras--}
 for(let i=0;i<extras;i++){let n=3+fl(Math.random()*(last()-2));if(parts[n]>=3)n=n>=last()?3:n+1;parts[n]++}
 let price=parts.reduce((n,v,i)=>n+v*[0,0,25,10,14,17,20][i],0)
 let patience=(s.policy===2?27:s.policy===1?43:62)+extras*7+8*lv('seat')+(big?12:0)
 s.orders[j]={parts,tip:r(price*.22),price:r(price*priceFactor()*(vip?2:big?1.25:1)),time:patience,max:patience,vip,big,skin:a%11,entry:0}
}
function init(){bg=scene(s.area);for(let i=0;i<num();i++)if(!s.orders[i])order(i);staff=Array.from({length:4},(_,i)=>({x:0,y:-6+i*12,dir:1,act:null}));customers=[]}
const quota=()=>({label:L('本店出餐','Served here'),current:s.sales,need:[5,10,16,22,28,35][s.area]+s.cycle*5,cost:[100,295,690,1350,2200,3400][s.area]+s.cycle*700})
function advance(endless){s.sales=0;s.orders=[];s.combo=0;s.staffTime=[0,0,0,0];progress=0;work=-1;init()}
const ready=()=>{let q=quota();return q.current>=q.need&&s.money>=q.cost}
function pick(i){goto(machines[i])}
function need(j){return s.orders[j].parts.findIndex((n,i)=>n>s.stock[i])}
function target(){
 let j=0,best=-1e6
 for(let x=0;x<num();x++){let o=s.orders[x],score=(need(x)<0?999:0)+(o.vip?70:0)-o.time/(o.max||1)*100;if(score>best){best=score;j=x}}
 let i=need(j)
 if(i===2)i=s.stock[1]?2:s.stock[0]?1:0
 return [i,j]
}
function goal(){
 if(ready())return ['map',s.area===5?L('领取无尽奖励','Claim your reward'):L('开下一家店','Open a new diner'),L('点此选扩建加成','Tap to expand'),()=>open('map')]
 let [i,j]=target(),o=s.orders[j],a=tills[j]
 if(i<0)return ['item2',L('去 '+(j+1)+' 号窗出餐','Serve at till '+(j+1)),L('点这里送餐，收入 ','Tap to collect ')+o.price,()=>goto(a),a]
 let how=L(['取牛肉','煎肉饼','叠汉堡','接汽水','炸薯条','冲咖啡','做甜筒'],['Pick up beef','Grill a patty','Stack a burger','Pour soda','Fry potatoes','Brew coffee','Make a sundae'])
 return ['item'+i,(s.served?'':(i+1)+'/4  ')+how[i],!s.served?L('点这里带路，靠近自动做','Tap to walk and work'):(j+1)+L(' 号窗 · ',' · ')+goods[max(i,2)]+' '+s.stock[max(i,2)]+'/'+o.parts[max(i,2)]+L('  ·  点此带路',' · Tap to go'),()=>pick(i),machines[i]]
}
const canWork=i=>s.stock[i]<cap()&&(!(i===1||i===2)||s.stock[i-1]>0)
const cooldown=i=>[.47,.86,.56,.6,.82,.7,.85][i]/(1+.24*lv('speed')+.14*perk(1))
function make(i,o,manual){
 if(!canWork(i))return
 let q=min(cap()-s.stock[i],i===0?1+lv('meat'):i>=3?1+lv('drinks'):1)
 if(i===1||i===2)s.stock[i-1]--
 s.stock[i]+=q
 if(manual){ping(i===1?5:1);pop(o,'+'+q+' '+goods[i],ivory,6,31)}else pop(o,'',mint,3,16)
 k.refresh()
}
function serve(j,o,manual){
 let ord=s.orders[j]
 if(need(j)>=0){if(manual&&k.t-clock>5&&s.t-s.lastServe>4){clock=k.t;toast(L('还缺 ','Need ')+goods[need(j)]+L(' · 点任务带路',' · tap your task'),1.6)}return}
 ord.parts.forEach((v,i)=>s.stock[i]-=v)
 s.combo=s.t-s.lastServe<16?s.combo+1:1;s.best=max(s.best,s.combo);s.lastServe=s.t;clock=s.t+9
 let value=r((ord.price+(ord.time>ord.max*.52?ord.tip:0))*(1+.05*min(10,s.combo-1))*(rush()?1.5:1))
 k.earn(value,o,s.combo>=2?'×'+s.combo:'');s.sales++;s.served++;s.meal+=ord.parts[2]
 if(!manual)pop(tills[j],'',mint,6,8)
 if(ready())toast(L('达成营业目标！点「分店」扩建','Target reached! Open Branches.'),3)
 else if(s.served===1)toast(L('首单完成！继续出餐，攒钱开分店','First sale! Save for another diner.'),3)
 customers.push({x:tills[j].x,y:106,skin:ord.skin,dir:1,age:0})
 order(j);k.refresh()
}
function worker(i,dt){
 let a=staff[i],job=null
 if(!lv('crew'+i))return
 if(i===0)job=canWork(1)?machines[1]:canWork(0)?machines[0]:null
 if(i===1&&canWork(2))job=machines[2]
 if(i===2){let j=s.orders.findIndex((o,x)=>need(x)===-1);if(j>=0)job=tills[j]}
 if(i===3){let x=machines.find(m=>m.i>=3&&m.i<=last()&&s.orders.some(o=>o.parts[m.i]>s.stock[m.i]));if(x)job=x}
 a.act=job
 let dest=job?{x:job.x+(i%2?-17:17),y:job.y+(i===2?-4:7)}:{x:(i%2?1:-1)*(92+fl(i/2)*44),y:21}
 a.walk=!k.move(a,dest,dt*(63+lv('team')*13))
 if(!job||a.walk){s.staffTime[i]=0;return}
 s.staffTime[i]+=dt
 if(s.staffTime[i]>(i===2?1.35:1.7)/(1+lv('team')*.24)){s.staffTime[i]=0;i===2?serve(job.j,a,false):make(job.i,a,false)}
}
function update(dt){
 phase+=dt;s.cool=max(0,s.cool-dt);s.boost=max(0,s.boost-dt)
 for(let j=0;j<num();j++){
 let o=s.orders[j];o.entry=min(1,o.entry+dt*1.55)
 if(s.served>=3&&(o.time-=dt)<=0){s.lost++;s.combo=0;order(j);pop(tills[j],L('离开','Left'),'#ff8d88',6,7)}
 }
 for(let a of customers){a.age+=dt;a.y+=dt*41;a.x+=dt*(a.x>=0?24:-24)}
 customers=customers.filter(a=>a.age<2.1)
 let machineAt=machines.find(m=>m.i<=last()&&dist(p,m)<23)
 if(machineAt&&canWork(machineAt.i)){
 let i=machineAt.i;if(work!==i){progress=0;work=i}
 progress+=dt*(s.boost>0?2.7:1)/cooldown(i)
 if(progress>=1){progress-=1;make(i,p,true)}
 }else{progress=0;work=-1}
 for(let j=0;j<num();j++)if(dist(p,tills[j])<25)serve(j,p,true)
 for(let i=0;i<4;i++)worker(i,dt)
}
function draw(){
 put(bg,-550,-450)
 for(let j=0;j<3;j++)car(((phase*44+243*j)%760-380)*(j%2?1:-1),j%2?277:302,j)
 for(let i of [-1,1])for(let j of [0,1]){let X=i*(j?186:76);if(j||s.served>0)person(X+27*i,158,3+j+(i+1),phase,0,-i);person(X-26*i,203,5+j,phase,0,i)}
 for(let a of machines){
 let {x,y,i}=a;if(i>last()+1)continue
 const locked=i>last(),active=work===i
 machine(a,phase,locked,active,lv('speed'))
 let fn=locked?()=>open('map'):()=>pick(i)
 zone(a,x,y-21,32,38,fn)
 if(!locked){oval(x,y+5,21,7,active?'#ffb839b0':'#f09d4b60');box(x-13,y+4,26,1,'#ffffffba');tag(a,names[i],x,y-70,{icon:'item'+i,progress:active?progress:null,fn})}
 else tag(a,L('扩建','Expand'),x,y-36,{icon:'lock',dim:true,fn})
 }
 for(let a of tills.slice(0,num())){
 let {x,y,j}=a,o=s.orders[j];counter(x,y+34,s.area)
 for(let i=2;i>=0;i--)person(x+sin(i*4)*3,y+60+i*23+(i?0:(1-o.entry)*12),(o.skin+i)%11,phase,i?0:o.entry<1,-1)
 let parts=o.parts.flatMap((n,i)=>Array(n).fill(i)),width=parts.length*16+12
 at(x,y+57,()=>{
 tile(-width/2,-18,width,21,o.vip?'#fff08b':ivory,'#c89368','#fff')
 parts.forEach((id,i)=>at(-width/2+13+i*16,-9,()=>item(id),.78,.78))
 if(s.served>=3){box(-width/2+2,0,width-4,3,ink);box(-width/2+3,0,(width-6)*o.time/o.max,2,o.time/o.max<.28?'#fc5356':mint)}
 })
 tag(a,(j+1)+L(' 号窗',' · Till'),x,y+22,{hot:need(j)<0,icon:need(j)<0?'money':''})
 zone(a,x,y+25,38,49)
 }
 for(let a of customers)person(a.x,a.y,a.skin,phase,1,a.x>0?1:-1)
 for(let a of staff)if(lv('crew'+staff.indexOf(a)))person(a.x,a.y,1,phase,a.walk,a.dir,'cap')
 if(s.boost>0){glow(p.x,p.y-13,30,'#ff973bab');for(let i=0;i<5;i++)spark(p.x+sin(phase*7+i)*16,p.y-(i*7+phase*41)%43,gold)}
 person(p.x,p.y,0,phase,k.moving,p.dir,'chef',s.stock[2])
 let h=p.y-44+sin(phase*4)*1.5
 for(let i=0;i<5;i++)box(p.x-5+i,h+i,11-i*2,1,ink)
 for(let i=0;i<3;i++)box(p.x-3+i,h+1+i,7-i*2,1,gold)
}
const guide=()=>[
 ['item0',L('从左到右备餐','Work left to right'),L('在牛肉柜取肉，去煎台煎熟，再到组装台叠汉堡。多站一会就会多做几份，每种材料都有独立容量。','Collect beef, grill patties and stack burgers. Stay longer for batches. Each item has its own capacity.')],
 ['item2',L('整单出餐','Fill a whole order'),L('凑齐气泡里的餐品，走近对应窗口自动出餐。前 3 单客人不会走。16 秒内连续出餐，每次多赚 5%，最高 50%。','Bring every item in the bubble to a till. The first three guests wait forever. Serve within 16s to build a combo worth up to 50% more.')],
 ['shop',L('雇员分工','Build a team'),L('先雇煎台师傅和配餐员。员工共用库存。点订单可调整新客单价，价格越高等待越短。','Hire a griller and stacker first. The team shares stock. Change prices in Orders. High prices shorten wait times.')],
 ['map',L('开分店','New locations'),L('每家店达成出餐量、存够金币即可扩建。每轮高峰有 20 秒收入加成。','Serve enough guests and set aside expansion funds. Earn extra during 20-second rushes.')]
]
const crew=[
 ['crew0','item1',L('煎台师傅','Grill cook'),L('自动取肉、煎肉','Collects beef and grills patties'),65],
 ['crew1','item2',L('配餐员','Stacker'),L('自动把肉饼装成汉堡','Builds burgers from patties'),120],
 ['crew2','money',L('收银员','Cashier'),L('自动送出备齐的订单','Serves complete orders'),235,1,1],
 ['crew3','item4',L('小食师傅','Sides cook'),L('按订单准备饮品和小食','Prepares requested sides'),320,1,1]]
const tools=[
 ['speed','bolt',L('快手厨具','Quick tools'),L('自己制作速度 +24%','Your prep speed +24%'),45,6],
 ['bag','item0',L('冷藏架','Cold shelf'),L('每种库存 +2','Each capacity +2'),50,5],
 ['meat','item1',L('批量进货','Bulk beef'),L('每次取肉 +1','Beef per pickup +1'),48,4],
 ['menu','book',L('招牌酱汁','Secret sauce'),L('新订单基础售价 +9%','New orders +9% base price'),75,7],
 ['seat','heart',L('舒适等候区','Lounge'),L('新顾客耐心 +8 秒','Patience +8s'),95,4,1],
 ['drinks','item3',L('双排机','Double line'),L('饮品小食每次多做一份','One more side per batch'),110,3,1],
 ['team','item2',L('员工培训','Training'),L('员工走路和工作提速','Faster staff and cooking'),135,6]]
function panel(page){
 if(page==='shop')return [L('餐厅升级','Diner upgrades'),noteBox(L('每种食材可存 ','Capacity per item ')+cap()+L(' 份 · 资金也要留给扩建',' · Save coins for expansion'))+upgrades(crew)+'<h3>'+L('厨房设备','Kitchen')+'</h3>'+upgrades(tools)]
 let h=noteBox(L('已售汉堡 ','Burgers sold ')+s.meal+'　'+L('最高连单 ','Best combo ')+s.best+'　'+L('流失 ','Lost ')+s.lost)
 s.orders.forEach((o,j)=>{let i=need(j);h+=card('item2',(j+1)+L(' 号窗 · ',' · Till · ')+o.price+L(' 金',' coins')+(o.vip?L(' · 评论家',' · Critic'):'')+(s.served>=3?' · '+Math.ceil(o.time)+'s':''),o.parts.map((a,i)=>a?goods[i]+' '+min(s.stock[i],a)+'/'+a:'').filter(Boolean).join(' · '),btn(i===-1?L('出餐','Serve'):L('备餐','Prep'),()=>i===-1?goto(tills[j]):pick(i===2?s.stock[1]?2:s.stock[0]?1:0:i),i<0?'ok':''))})
 h+='<h3>'+L('定价 · 下位顾客生效','Pricing for new guests')+'</h3><div class="navrow">'+L(['平价','标准','精品'],['Budget','Regular','Deluxe']).map((v,i)=>btn(v,()=>{s.policy=i;open('book',true)},i===s.policy?'ok':'weak')).join('')+'</div><p>'+L('平价收入 85%，耐心 62 秒。标准 100%，43 秒。精品 138%，27 秒。复杂套餐会额外加时。','Budget 85% / 62s, Regular 100% / 43s, Deluxe 138% / 27s. Complex orders get extra time.')+'</p>'+btn(L('玩法说明','How to play'),()=>open('help'),'wide weak')
 return [L('订单与定价','Orders & pricing'),h]
}
function hud(){
 let q=quota(),tip=L('点任务带路 · 拖动或 WASD 移动','Tap your task · Drag or use WASD')
 if(k.go)tip=L('正在赶路 · 拖动可接管','Walking · drag to steer')
 else if(work>=0)tip=names[work]+' · '+s.stock[work]+'/'+cap()+L('  站住可连续制作','  Stay to batch')
 else if(s.served>0)tip=L('本店出餐 ','Served here ')+s.sales+'/'+q.need+'  ·  '+L('扩建 ','Expand ')+q.cost+(s.t-s.lastServe<=16&&s.combo>1?'　×'+s.combo:'')
 return {pack:s.stock.slice(0,last()+1).map((v,i)=>'<span class="'+(v===cap()?'full':'')+'">'+img('item'+i)+v+'</span>').join(''),topic:rush()?L('高峰 ×1.5 ','Rush ×1.5 ')+Math.ceil(74-s.t%74)+'s':s.area?L('高峰前 ','Rush in ')+Math.ceil(54-s.t%74)+'s':L('出餐 ','Served ')+s.sales+'/'+q.need,tip,shop:[...crew,...tools].some(([a,,,b,n,m=1,f=0])=>s.area>=f&&lv(a)<m&&s.money>=r(n*1.72**lv(a))),skill:s.boost?L('爆发 ','Rush ')+Math.ceil(s.boost)+'s':s.cool?Math.ceil(s.cool)+'s':L('快手模式','Turbo'),mode:s.boost?'lit':s.cool?'wait':''}
}
return {name:L('汉堡街角','Burger Corner'),logo:'burger',places,unlocks,tabs:L(['升级','订单','分店'],['Upgrades','Orders','Branches']),
 perks:[['item0',L('大胃王','Bulk prep'),L('每种库存上限 +1','All capacities +1')],['bolt',L('厨艺精进','Master cook'),L('手动制作速度 +14%','Prep speed +14%')],['money',L('黄金地段','Prime location'),L('新订单基础售价 +12%','Base price +12%')]],
 mapInfo:()=>L('前往下一家店时保留库存、升级和员工。天际餐厅每次完成无尽委托，基础售价再提高 12%。','Keep inventory, upgrades and staff. Each Sky Diner contract adds 12% to base prices.'),
 init,draw,update,goal,quota,panel,advance,hud,help:guide,idle:dt=>phase+=dt,
 icon:n=>{if(n.startsWith('item')){item(+n.slice(4));return true}},
 speed:()=>s.boost?182:112,bounds:o=>{let w=min(244,108+max(s.area,1)*36);o.x=clamp(o.x,-w,w);o.y=clamp(o.y,-25,49)},
 camera:()=>({x:p.x*clamp(1-k.w/730,.33,.82),y:p.y*.21}),
 skill:()=>{if(s.cool)return;s.boost=6;s.cool=24;ping(3);pop(p,L('制作 ×2.7','Prep ×2.7'),gold);k.refresh()}}
})
