import {run} from '../pocket-town/play.js'
import {harbor,waves,school,boat,whirl,catchIcon,species} from './sea.js'
import {at,box,oval,tile,ink,ivory,gold,mint,spark,glow,star,crate,line,put,fl,r,max,min,abs,clamp,dist,sin,cos} from '../pocket-town/px.js'
run('tideport','tide',(k,fresh)=>{
 const {s,p,L,lv,perk,img,btn,card,upgrades,noteBox,tag,zone,open,toast,pop,ping,goto}=k
 const places=L(['海鸥湾','珊瑚海','蓝冰湾','落霞岛','沉船海峡','极光群岛'],['Gull Bay','Coral Sea','Ice Sound','Dusk Isle','Wreck Strait','Aurora Keys'])
 const names=L('青鳞鱼 赤鲷 金鱿 花鰆 赤钳蟹 剑旗鱼 银鳕 樱鲑 霜章鱼 焰鲈 翠甲蟹 赤枪鱼 星鲱 斑鲷 墨鱿 霞鳟 碧玉蟹 太阳旗鱼','Sprat Snapper Goldfin Wrasse Redclaw Marlin Cod Salmon Squid Emberfin Jadeclaw Swordfish Herring Bream Inkfin Trout Kingcrab Sunbill').split(' ')
 const unlocks=L(['浅海试航，学会起竿、看价和卖鱼','暗流漩涡和港口订单','寒潮，流冰区渔获溢价','落日鱼市，稀有品涨价','暴雨加长，沉船宝箱翻倍','极光下的旗鱼与无尽远航'],['Learn to fish and sell at two ports','Whirlpools and supply contracts','Cold fronts with rich catches','Rare fish get a sunset premium','Long storms and valuable wrecks','Catch sunbills and sail endlessly'])
 const ports=[{x:-69,y:-48,j:0,name:L('灯塔港','Beacon')},{x:330,y:168,j:1,name:L('珊瑚港','Coral')}]
 const points=[[75,24,0],[-128,65,1],[170,137,2],[332,3,1],[-301,-9,2],[-250,155,0],[489,112,2],[28,163,1],[207,-35,0],[-345,136,1],[476,-29,0]]
 const currents=[{x:25,y:83},{x:234,y:60},{x:-222,y:36},{x:395,y:101},{x:-122,y:156}]
 const treasure=[{x:132,y:-40},{x:-345,y:61},{x:521,y:171}]
 let phase=0,bg,cast=null,reel=0,lineTime=0,cool=0,dock=0,boatWind=0,slip=0,lock=0,prevWave=0
 if(fresh)Object.assign(s,{hold:[0,0,0],total:0,sales:0,caught:0,landed:0,best:Array(18).fill(0),book:Array(18).fill(0),shoals:[],chests:[],boost:0,cool:0,net:0,trips:0,perfect:0,orders:0,crewTimer:0})
 const idx=i=>s.area*3+i,speciesName=i=>names[idx(i)],logo=i=>'sea'+idx(i)
 const cap=()=>6+lv('cargo')*3+perk(0)*2,load=()=>s.hold.reduce((a,b)=>a+b,0),tide=()=>fl(s.t/45),storm=()=>s.area>=2&&s.t%64>(s.area>=4?44:53),cycle=()=>45-fl(s.t%45)
 function init(){
 bg=harbor(s.area)
 if(!s.shoals.length)s.shoals=points.map(([x,y,i],j)=>{
 if(j&&s.area){x+=r(sin(j*27+s.area*3)*19);y=clamp(y+r(21*cos(s.area*3+j)),-55,183)}
 return {x,y,i,left:5+(i===0?1:0),wait:0}
 })
 }
 const available=i=>s.shoals.filter(a=>a.left>0&&(i==null||a.i===i)).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 const currentsHere=()=>currents.slice(0,min(s.area,5))
 const slow=()=>currentsHere().some(a=>dist(a,p)<34)
 const price=(i,j)=>{
 let shift=(i+tide()+s.area)%3,bonus=(j===0?[1.40,.79,1.02]:[.86,1.63,1.23])[shift]
 return r([10,16,24][i]*bonus*(1+.22*s.area+.08*lv('market')+.12*perk(2)+s.cycle*.1)*(i===2&&s.area===3?1.25:1)*(storm()?1.28:1))
 }
 const contract=()=>{let n=s.orders+s.area;return {port:n%2,i:n%3,count:3+fl(s.area/2),amount:65+35*s.area}}
 function value(j){
 let m=contract(),bonus=s.area&&j===m.port&&s.hold[m.i]>=m.count?m.amount:0
 return s.hold.reduce((sum,n,i)=>sum+n*price(i,j),0)+bonus
 }
 function bestPort(){return ports[value(0)>=value(1)?0:1]}
 function dockAt(b){
 if(!load())return
 let amount=value(b.j),a=contract(),deal=s.area&&a.port===b.j&&s.hold[a.i]>=a.count
 s.total+=load();s.sales+=load();s.trips++;s.hold.fill(0)
 k.earn(amount,p,deal?L('委托','Contract'):'');if(deal)s.orders++
 if(clear())toast(L('海域目标达成，点航图启程','Goal reached! Open the chart.'))
 else toast((deal?L('委托完成 · ','Contract · '):b.name+' · ')+L('卖鱼 +','Sale +')+amount)
 dock=0
 }
 function unique(){return s.book.slice(s.area*3,s.area*3+3).filter(Boolean).length}
 function quota(){return {current:s.sales,need:[12,23,34,48,60,76][s.area]+s.cycle*8,label:L('已售渔获','Fish sold'),cost:[165,440,780,1450,2300,3400][s.area]+s.cycle*670,extra:L('本海域图鉴 ','Local species ')+unique()+'/3',extraOK:unique()===3}}
 function clear(){let q=quota();return q.current>=q.need&&s.money>=q.cost&&q.extraOK}
 function advance(end){s.sales=0;s.chests=[];s.shoals=[];s.hold.fill(0);cast=null;dock=reel=0;init()}
 const unit=()=>1+lv('net')*.18+perk(1)*.12
 const target=()=>.5+.21*sin((cast?.x||0)*.08+lineTime*1.3)
 const needle=()=>.5-.5*cos(lineTime*(2.65+(cast?.i||0)*.29))
 const radius=()=>.15+.017*lv('rod')+.01*perk(1)
 function record(i,q,manual=false){
 let n=idx(i),cm=r((17+s.area*8+i*24+Math.random()*29)*(manual?1.24:1))
 s.hold[i]+=q;s.caught+=q;s.book[n]+=q;s.best[n]=max(cm,s.best[n])
 }
 function hook(q,bonus){
 if(!cast||cast.left<=0||load()>=cap())return
 let a=cast,q2=min(cap()-load(),a.left,q)
 a.left-=q2;record(a.i,q2,bonus)
 if(bonus){s.perfect++;ping(2)}else ping(1)
 pop(p,(bonus?L('好竿！','Nice! '):'')+speciesName(a.i)+' +'+q2,bonus?gold:ivory,12,49)
 if(!a.left)a.wait=21-lv('bait')*2
 cast=null;lineTime=reel=0;cool=.38;k.refresh()
 if(load()>=cap())toast(L('满舱，点任务自动回港','Full hold · tap task to return'))
 }
 function skill(){
 if(cast&&cool<=0){
 let d=abs(needle()-target())
 if(d<=radius())hook((d<.047?3:2)+(lv('rod')>=5?1:0),true)
 else{cool=.62;ping(4);pop(p,L('脱钩','Miss'),'#ffa296',5,46);lineTime=0;reel*=.65}
 }else if(load()>=cap()&&!k.go){goto(bestPort())}
 else if(!s.cool&&!cast){s.boost=3.7;s.cool=13;ping(5);pop(p,L('全速','Boost'),mint)}
 }
 function update(dt){
 phase+=dt;cool=max(0,cool-dt);s.boost=max(0,s.boost-dt);s.cool=max(0,s.cool-dt)
 for(let a of s.shoals)if(!a.left){a.wait-=dt;if(a.wait<=0)a.left=5+(a.i===0?1:0)}
 for(let [j,a] of treasure.entries())if(!s.chests.includes(j)&&dist(p,a)<24){
 s.chests.push(j);k.earn((30+s.area*12)*(s.area>=4?2:1),a,L('沉船','Wreck'));s.cool=0
 }
 let pier=ports.find(o=>dist(o,p)<32)
 if(pier&&!k.moving&&load()){
 dock+=dt;if(dock>=.44)dockAt(pier)
 }else dock=0
 if(!k.moving&&load()<cap()&&cool<=0){
 let a=s.shoals.find(o=>o.left>0&&dist(p,o)<34)
 if(a){
 if(a!==cast){cast=a;lineTime=0;reel=0;ping(0)}
 lineTime+=dt;reel+=dt*unit()/(2.75+a.i*.36)
 if(reel>=1)hook(lv('net')>=4?2:1,false)
 }else{cast=null;reel=0}
 }else if(k.moving||load()>=cap()){cast=null;reel=0}
 if(lv('mate')&&load()<cap()&&!pier&&(s.net+=dt)>=14-2*lv('mate')){
 s.net=0;let i=fl(Math.random()*2);record(i,1);pop(p,L('船员 +1','Crew +1'),mint,4,40)
 }
 if(lv('fleet')&&(s.crewTimer+=dt)>17){s.crewTimer=0;k.earn(lv('fleet')*(10+s.area*5),p,L('船队','Fleet'))}
 }
 function goal(){
 if(clear()&&!load())return ['map',s.area===5?L('领取远航奖励','Claim voyage'):L('进入下一海域','Sail to new waters'),L('点此打开航图','Tap to open chart'),()=>open('map')]
 let port=bestPort(),q=quota(),first=s.total===0,missing=[0,1,2].find(i=>!s.book[idx(i)])
 if(load()&&(first||load()>=cap()||s.sales+load()>=q.need&&missing==null||!available()))return ['money',L('去','Sell at ')+port.name+L('卖鱼',''),L('预计收入 ','Est. ')+value(port.j)+L(' · 点此返航',' · Tap to sail'),()=>goto(port),port]
 let a=(s.total&&missing!=null?available(missing):null)||cast||available()||s.shoals[0]
 if(cast&&a===cast)return [logo(a.i),L('在绿色区域起竿','Reel in the green'),L('也可停船等自动收网','Or wait for the net'),()=>goto(a),a]
 return [logo(a.i),first?L('驶向第一群鱼','Find your first shoal'):L('寻找','Find ')+speciesName(a.i),L('点此出航 · 停船自动撒网','Tap to sail · stop to fish'),()=>goto(a),a]
 }
 function draw(){
 put(bg,-830,-472);waves(phase,k.cam.x,k.cam.y,k.w,k.h)
 for(let o of currentsHere())whirl(o,phase)
 for(let a of s.shoals){
 if(abs(a.x-k.cam.x)>k.w*.5+44||abs(a.y-k.cam.y)>k.h*.56+32)continue
 school(a,phase,idx(a.i),a===cast)
 let near=dist(a,p)<34
 if(a===cast){zone(a,a.x,a.y,29,24,skill);continue}
 if(!near||!load())tag(a,a.left?speciesName(a.i)+' ×'+a.left:Math.ceil(a.wait)+'s',a.x,a.y-27,{dim:!a.left,icon:logo(a.i)})
 zone(a,a.x,a.y,31,23)
 }
 for(let b of ports){
 let a=load()?b.name+' '+value(b.j):b.name
 tag(b,a,b.x,b.y+(b.j?38:-33),{icon:'money',progress:dist(b,p)<32&&load()?dock/.44:null})
 zone(b,b.x,b.y+(b.j?23:-23),55,44)
 }
 treasure.forEach((a,i)=>{if(s.chests.includes(i))return
 let x=a.x,y=a.y+sin(phase*2+i)*2;oval(x,y,13,4,'#0f546d88');tile(x-9,y-13,19,14,'#b76229','#70363b',gold);box(x-9,y-8,19,2,gold);box(x-2,y-9,4,5,gold);spark(x+7,y-16,gold,2);zone(a,x,y-5,18,18)})
 boat(p,load(),phase,k.moving,s.boost>0,lv('cargo'),lv('mate'),s.area)
 if(cast){let x=p.x+34*p.dir,y=p.y+9+sin(phase*4)*2;line(p.x+8*p.dir,p.y-25,p.x+31*p.dir,p.y-38,ink,2);line(p.x+31*p.dir,p.y-38,x,y,ivory);oval(x,y,4,3,'#cafff1');box(x-1,y-7,3,6,'#ef4144')}
 if(storm()){
 box(k.cam.x-k.w,k.cam.y-k.h,k.w*2,k.h*2,'#2f366043')
 for(let i=0;i<135;i++){let y=(i*47+phase*152)%550-285+k.cam.y,x=i*83%920-454+k.cam.x-y*.32;line(x,y,x-2,y+6,'#d7fffa88')}
 }
 }
 function overlay({g,w,h,z,ox,oy,bubble,letter,font,now}){
 if(!cast)return
 let ww=min(w*.59,235),x=w/2,y=clamp(oy+p.y*z+46,h*.56,h*.72)
 bubble(x,y,ww+18,32,'#173350',ink,12);bubble(x,y,ww,14,'#596278',null,4)
 bubble(x+(target()-.5)*ww,y,ww*radius()*2,14,mint,null,3)
 bubble(x+(target()-.5)*ww,y,ww*.094,14,gold,null,2)
 bubble(x+(needle()-.5)*ww,y,5,23,'#fff',ink,2)
 bubble(x-ww*.5+reel*ww*.5,y+12,max(1,reel*ww),3,'#b8eaff',null,1)
 }
 const upgradesList=[
 ['cargo','fish',L('扩建鱼舱','Cargo bay'),L('容量 +3，船体加宽','+3 hold capacity'),62,6],
 ['engine','bolt',L('柴油引擎','Engine'),L('航速 +18%','Travel speed +18%'),55,6],
 ['rod','star',L('平衡钓竿','Balanced rod'),L('扩大起竿绿区，满级额外 +1 尾','Wider green zone, +1 fish at max'),67,5],
 ['net','fish',L('拖网绞盘','Winch'),L('自动收网速度 +18%，4 级双倍','Net +18% speed, double from Lv.4'),82,6],
 ['market','money',L('冰鲜包装','Ice boxes'),L('每尾鱼基础售价 +8%','Base price +8%'),110,6],
 ['bait','heart',L('投饵浮标','Bait buoy'),L('鱼群补充时间减少 2 秒','Shoals return 2s sooner'),132,5,1],
 ['mate','shop',L('随船水手','Deckhand'),n=>L('离港每 '+(14-2*max(1,n))+' 秒自动钓 1 尾，升级减少间隔','Catch 1 fish every '+(14-2*max(1,n))+'s away from port. Upgrades shorten the wait.'),230,4,1],
 ['fleet','map',L('远洋副船','Second boat'),L('每 17 秒自动带回一笔收入','Extra sales every 17s'),430,5,2]]
 function panel(page){
 if(page==='shop')return [L('船坞','Shipyard'),noteBox(L('鱼舱 ','Hold ')+load()+'/'+cap()+' · '+L('累计出海 ','Voyages ')+s.trips)+upgrades(upgradesList)]
 if(page==='catch'){
 let h=noteBox(L('已记录物种 ','Species logged ')+s.best.filter(Boolean).length+'/18 · '+L('精准起竿 ','Good strikes ')+s.perfect)
 for(let i=0;i<18;i++){
 let m=s.book[i]
 if(!(i%3))h+='<h3>'+places[fl(i/3)]+'</h3>'
 h+=card(m?'sea'+i:'lock',m?names[i]:'???',m?L('钓到 '+m+' 尾 · 最大 '+s.best[i]+' 厘米',m+' caught · Best '+s.best[i]+' cm'):L('尚未发现','Undiscovered'),fl(i/3)===s.area?btn(L('追踪','Track'),()=>goto(available(i%3)||s.shoals.find(o=>o.i===i%3)),'weak'):'')
 }
 return [L('海洋图鉴','Catch log'),h]
 }
 let m=contract()
 let h=noteBox(L('行情还有 '+cycle()+' 秒变化 · 靠港自动清仓','New prices in '+cycle()+'s · Docking sells your hold'))
 if(s.area)h+=card(logo(m.i),m.port?ports[1].name:ports[0].name,L('整船包含 '+speciesName(m.i)+' ×'+m.count+'，额外奖励 '+m.amount,'Bring '+m.count+' '+speciesName(m.i)+' for '+m.amount+' extra coins'),btn(L('追踪','Find'),()=>goto(available(m.i)||s.shoals.find(o=>o.i===m.i))))
 for(let i=0;i<3;i++)h+=card(logo(i),speciesName(i)+' ×'+s.hold[i],ports[0].name+' '+price(i,0)+'  ·  '+ports[1].name+' '+price(i,1),btn(L('去钓','Fish'),()=>goto(available(i)||s.shoals.find(o=>o.i===i)),'weak'))
 h+='<h3>'+L('本船估价','Value at port')+'</h3>'
 for(let a of ports)h+=card('money',a.name+'  '+value(a.j),L('距离 ','Distance ')+r(dist(a,p))+' m',btn(L('靠港','Dock'),()=>goto(a),a===bestPort()?'ok':'weak'))
 h+=btn(L('查看 18 种鱼类图鉴','View catch log'),()=>open('catch'),'wide weak')
 let wreck=treasure.find((a,i)=>!s.chests.includes(i))
 if(wreck)h+=btn(L('搜寻沉船宝箱 ','Find a wreck ')+s.chests.length+'/3',()=>goto(wreck),'wide weak')
 return [L('双港鱼市','Fish market'),h]
 }
 function hud(){
 let q=quota(),sailing=k.go,fast=s.boost>0,full=load()===cap(),best=bestPort()
 let tip=cast?L('指针进绿区就按起竿 · 金区三倍','Reel in green · Triple in gold'):sailing?L('正在航行 · 拖动可接管','Sailing · drag to steer'):slow()?L('暗流减速 · 加速冲出','Whirlpool · boost to escape'):load()?L('整船估价 ','Cargo ')+value(best.j)+' · '+best.name:!s.total?L('拖动开船 · 点鱼群自动出航','Drag to sail · tap a shoal'):L('本区已售 ','Sold ')+s.sales+'/'+q.need+' · '+L('物种 ','Species ')+unique()+'/3'
 return {pack:'<span class="'+(full?'full':'')+'">'+img('fish')+load()+'/'+cap()+'</span>'+s.hold.map((n,i)=>'<span>'+img(logo(i))+n+'</span>').join(''),topic:(storm()?L('暴雨 +28%','Rain +28%'):L('换潮 ','Tide ')+cycle()+'s'),tip,
 skill:cast?L('起竿！','Reel!'):full&&!sailing?L('回港','Return'):fast?L('全速！','Full sail'):s.cool?Math.ceil(s.cool)+'s':L('加速','Boost'),
 mode:cast?'lit':!full&&s.cool?'wait':'',skillIcon:cast?'fish':full?'money':'bolt',shop:upgradesList.some(([id,,,,v,n,a=0])=>lv(id)<n&&s.area>=a&&s.money>=r(v*1.72**lv(id)))}
 }
 return {name:L('潮汐渔港','Tideport'),logo:'fish',tabs:L(['船坞','鱼市','航图'],['Shipyard','Market','Chart']),places,unlocks,
 perks:[['fish',L('货运专精','Cargo'),L('鱼舱容量 +2','Hold size +2')],['star',L('钓手直觉','Instinct'),L('自动收网速度 +12%，绿区更宽','Net speed +12% and a wider green zone')],['money',L('直供协议','Supplier'),L('每尾鱼基础售价 +12%','Base prices +12%')]],
 mapInfo:()=>L('每区发现三种鱼，完成交货量并攒够金币后启航。离开前自动按当前较高总价清仓。最后海域的无尽委托每次提高 10% 基础价。','Log three local species, hit the sales target and fund the voyage. Remaining fish sell at the better port on departure. Endless contracts add 10% to base prices.'),
 init,draw,overlay,goal,hud,panel,quota,skill,update,advance,depart:()=>{if(load())dockAt(bestPort())},idle:dt=>phase+=dt,
 speed:()=>96*(1+.18*lv('engine'))*(s.boost?2.14:(slow()?.46:1))*(storm()?.85:1),bounds:b=>{b.x=clamp(b.x,-370,540);b.y=clamp(b.y,-64,187)},
 icon:name=>{if(name.startsWith('sea')){catchIcon(+name.slice(3));return true}},
 help:()=>[
 ['fish',L('找一片鱼群','Find a shoal'),L('轻点鱼群或任务自动航行，停船会自动收网。鱼群耗尽会在原处恢复。','Tap a shoal or the task. Stop over fish to net them automatically. Empty shoals replenish.')],
 ['star',L('抓时机','Time your reel'),L('指针进入绿色时按起竿得两尾，金色得三尾，按早会脱钩。鱼舱装不下时只收剩余容量。','Reel in green for two fish or gold for three. Miss and the fish slips. Limited by hold room and shoal size.')],
 ['money',L('看价卖鱼','Compare prices'),L('每 45 秒换潮。打开鱼市选港，停在码头就会卖出整船。第二海域起，带够指定鱼到对应港口还有奖金。','Prices change every 45 seconds. Pick a dock at the market to sell the full hold. From area two, supply contracts pay a bonus.')],
 ['map',L('沉船与暗流','Wrecks & currents'),L('鱼市能定位沉船宝箱。加速可以摆脱暗流。下雨时鱼价上涨，但船速变慢。','Locate wrecks at the market. Boost through whirlpools. Rain raises prices but slows travel.')]]}
})
