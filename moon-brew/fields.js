import {at,box,tile,oval,spark,put,herb,herbColors,sheet,glow,ink,ivory,gold,mint,clamp,dist,r,fl,min,max,abs,sin,cos,TAU} from '../pocket-town/px.js'
import {bed,cartSprite} from './garden.js?v=harvest1'

const prices=[45,125,240,430,670,940,1340,1750]
const limits=[1,2,3,4,6,8]
const positions=[18,-38,74]
const plot=(row,slot,j)=>({row,slot,j,x:(row%2?1:-1)*(80+62*fl(row/2)),y:positions[slot]})
const base=Array.from({length:6},(_,j)=>plot(j%2,fl(j/2),j))
const rows=prices.map((_,n)=>positions.map((_,i)=>plot(n+2,i,6+3*n+i)))
const cart={x:0,y:163}
const noteScale=[392,494,587,659,784,988,1175,1319,1568]

export function fields(k,plants,cropCount,yieldAmt,growth,isMoon,goTo){
 const {s,p,L,lv,tag,zone,open,pop,toast,btn,card,img,noteBox}=k
 // The original two custom beds become the middle beds of the first two extensions.
 if(s.rows==null){
  const plan=s.plan,old=s.cool
  s.rows=s.area>=3?2:0
  s.plan=Array(24).fill(-1)
  s.cool=Array(30).fill(0)
  for(let i=0;i<6;i++)s.cool[i]=old[i]||0
  for(let i=0;i<s.rows;i++){
   seed(i)
   s.plan[i*3]=plan[i];s.cool[6+i*3]=old[i+6]||0
  }
  s.market=0;s.trading=false
 }
 function seed(n){
  for(const a of rows[n])s.plan[a.j-6]=(fl(n/2)*3+n%2+a.slot+1)%cropCount()
 }
 let activeBeds=[]
 function beds(){
  if(activeBeds.length!==size())activeBeds=base.slice(0,cropCount()).concat(...rows.slice(0,s.rows))
  return activeBeds
 }
 const kind=a=>a.j<6?a.j:s.plan[a.j-6]
 const cap=()=>6+2*s.area+s.rows+lv('basket')*3+2*k.perk(0)
 const size=()=>cropCount()+3*s.rows
 const allowed=()=>limits[s.area]
 const canBuy=()=>s.rows<allowed()&&s.money>=prices[s.rows]
 const best=i=>beds().filter(a=>kind(a)===i).sort((a,b)=>{
  // Prefer a ripe strip over a single plant if it is near enough to save a trip.
  const cost=a=>s.cool[a.j]*160+dist(p,a)-(a.j>=6?80:0)
  return cost(a)-cost(b)
 })[0]
 let paint=-1,chainTotal=0,streak=0,chainUntil=0,flights=[],wave=null,unfold=null
 const atlas=new Map()
 function sprite(i,frame){
  let key=i*16+frame
  if(!atlas.has(key))atlas.set(key,sheet(68,56,()=>bed({x:34,y:50},frame*.54,frame>=8,frame/8,i)))
  return atlas.get(key)
 }
 function purchase(){
  if(s.rows>=allowed())return
  const n=s.rows++
  seed(n);paint=-1
  const target=rows[n][0]
  unfold={row:target.row,start:s.t+max(.05,dist(p,target)/155-.55)}
  goTo(target,'visit')
  toast(L('新田开垦！点任意一格连收三块','New strip! Tap one bed to reap three.'),3.2)
 }
 function order(){
  const count=cropCount(),qty=min(14,3+s.area+s.rows),start=(s.market*5+s.area)%count
  const needs=Array.from({length:count>=4?3:2},(_,j)=>[(start+j)%count,max(2,qty-j)])
  const reward=r(needs.reduce((sum,[i,n])=>sum+n*(4+i*.45),0)*(1+.18*s.area+.1*s.cycle))
  return {needs,reward}
 }
 const shortage=()=>order().needs.find(([i,n])=>s.stock[i]<n)
 function target(){
  const next=shortage()
  return next?best(next[0]):cart
 }
 function manifest(){
  return order().needs.map(([i,n])=>plants[i]+' '+min(s.stock[i],n)+'/'+n).join(' · ')
 }
 function ship(){
  if(!s.rows||shortage())return
  const {needs,reward}=order()
  for(const [i,n] of needs)s.stock[i]-=n
  s.market++;s.trading=false
  k.earn(reward,cart,L('花市','Market'))
  for(let j=0;j<7;j++)pop({x:cart.x+12*(j-3),y:cart.y},'',herbColors[needs[j%needs.length][0]],6,26+abs(j-3)*3)
  k.persist();k.refresh()
 }
 function marketTask(){
  const a=target(),m=shortage()
  return [m?('leaf'+m[0]):'money',m?L('花市 · 采集','Market · Pick ')+plants[m[0]]+' ×'+(m[1]-s.stock[m[0]]):L('装车出货','Ship herbs'),
    m?L('采齐送到南门花车','Gather herbs for the south cart'):L('去南门花车 · ','South cart · ')+order().reward+L(' 金',' coins'),()=>goTo(a),a]
 }
 function visitCart(){
  if(!s.trading){open('beds');return}
  goTo(target())
 }
 function expand(){
  const n=s.rows
  const h=noteBox(L('开垦三块相连的药田，横向跑过即可一并收割。','Open three connected beds. Run across a strip to harvest them together.'))
  return [L('开垦新田','Open a strip'),h+k.buy(prices[n],purchase,'wide ok')+btn(L('返回','Back'),()=>open('beds'),'wide weak')]
 }
 function panel(){
  let n=s.rows,total=size(),price=prices[n],h=''
  if(n<allowed()){
   let side=L(n%2?'东':'西',n%2?'East ':'West ')+(fl(n/2)+1)
   h+=card('leaf1',L('开垦','Open ')+side+L('区 · +3 块',' · +3 beds'),L('连收整列，单种仓容 +1','Reap a strip at once. +1 storage per herb.'),k.buy(price,purchase,'ok'),'selected')
  }else h+=noteBox(n===8?L('全园 30 块已开垦','All 30 beds cultivated'):L('晋升下一座花园，解锁更多土地。','Reach the next garden to open more land.'))
  if(n){
   h+=card('money',L('南门花市','South market')+' · '+order().reward+L(' 金',' coins'),manifest(),
    btn(shortage()?L('去采集','Gather'):L('去装车','Ship'),()=>{s.trading=true;goTo(target())},'ok'))
   if(s.trading)h+=btn(L('返回药铺订单','Track potion orders'),()=>{s.trading=false;k.cancel();k.close()},'wide weak')
  }
  h+='<h3>'+L('药田分布','Field map')+' · '+total+'/30</h3>'
  h+='<div class="field-grid">'
  for(let slot of [1,0,2]){
   for(let row of [8,6,4,2,0,-1,1,3,5,7,9]){
    if(row===-1){h+='<span>'+img(['potion','shop','money'][[1,0,2].indexOf(slot)])+'</span>';continue}
    let a=row<2?base[slot*2+row]:rows[row-2][slot]
    if(row<2?a.j>=cropCount():row-2>=n){
     h+=row-2===n&&n<allowed()?btn('+',()=>{open('expand')},'soil soon'):'<span class="soil"></span>'
     continue
    }
    let i=kind(a)
    const action=()=>{
     if(paint<0){goTo(a);return}
     if(i!==paint){
      s.plan[a.j-6]=paint;s.cool[a.j]=growth()
      k.persist();k.refresh()
     }
     open('beds',true)
    }
    h+=btn(img('leaf'+i),action,'soil '+(row<2?'core ':'')+(s.cool[a.j]?'sprout ':''),paint>=0&&row<2)
   }
  }
  h+='</div>'
  if(n){
   h+='<p>'+L('横穿药田连收多列。选种后点外围地块改种，中央两列固定。','Run across strips to chain harvests. Choose a seed to replant outer beds. The two inner strips are permanent.')+'</p>'
   h+='<div class="navrow seeds">'+btn(L('前往','Walk'),()=>{paint=-1;open('beds',true)},paint<0?'ok':'weak')
   h+=plants.slice(0,cropCount()).map((label,i)=>btn(img('leaf'+i)+label,()=>{paint=paint===i?-1:i;open('beds',true)},paint===i?'ok':'weak')).join('')+'</div>'
  }else h+='<p>'+L('开垦第一列药田后可自由改种，并向南门花市整车供货。','Open a strip to replant beds and sell bulk herbs at the south gate.')+'</p>'
  return [L('开垦与种植','Fields'),h]
 }
 function harvest(a,quiet=false){
  const strip=a.row<2?[a]:[a,...rows[a.row-2].filter(b=>b!==a)]
  let hits=0
  for(let b of strip){
   let i=kind(b),n=min(cap()-s.stock[i],yieldAmt())
   if(n<=0||s.cool[b.j]>0)continue
   const delay=hits++*.105
   // Book the entire stroke atomically. Only the visual wave is staggered.
   s.stock[i]+=n;s.cool[b.j]=growth()
   if(s.t>chainUntil){streak=0;chainTotal=0}
   streak++;chainTotal+=n;chainUntil=s.t+3.5
   if(streak>1)s.delay=max(0,s.delay-.65)
   flights.push({a:b,i,n,t:s.t+delay})
   k.note(noteScale[min(streak-1,8)],.33,.12,delay)
   k.note(noteScale[min(streak-1,8)]*2,.2,.045,delay+.05)
  }
  if(!hits){if(quiet)return;toast(s.cool[a.j]>0?L('还在生长，试试月华','Still growing. Try Moonlight.'):L('藤篮已满，去炼药或装车','Basket full. Brew or ship herbs.'));return}
  if(streak>=3)pop(p,'',gold,12,15)
  if(streak>=6&&fl(streak/6)!==fl((streak-hits)/6)){
   for(let i=0;i<4;i++)k.note([784,988,1175,1568][i],.44,.07,.21+i*.06)
  }
  k.refresh()
 }
 function bloom(){
  wave={t:s.t,x:p.x,y:p.y}
  for(let i=0;i<6;i++)k.note(noteScale[i+2],.6,.055,i*.065)
 }
 function update(dt){
  paint=-1
  for(let a of beds())s.cool[a.j]=max(0,s.cool[a.j]-dt)
  if(wave&&s.t-wave.t>1.45)wave=null
  if(unfold&&s.t-unfold.start>1.5)unfold=null
  flights=flights.filter(f=>s.t-f.t<.8)
 }
 function effects(){
  for(let f of flights){
   let u=(s.t-f.t)/.8
   if(u<0)continue
   let col=herbColors[f.i],a=f.a
   if(!f.shown){f.shown=true;pop(a,'+'+f.n,col,8,31)}
   for(let j=-1;j<2;j++){
    let v=clamp((u-.08*(j+1))*1.2,0,1)
    if(v>=1)continue
    let x=(a.x+17*j)*(1-v)+p.x*v,y=a.y*(1-v)+p.y*v-18-(38-j*9)*sin(v*3.14)
    glow(x,y,11,col+'70')
    at(x,y,()=>herb(0,0,f.i),.72,.72)
    spark(x-3,y-12,col,2)
   }
  }
 }
 function draw(t,focus){
  if(wave){
   const radius=(s.t-wave.t)*545
   for(let j=0;j<164;j++){
    let x=wave.x+cos(TAU*j/164)*radius,y=wave.y+sin(TAU*j/164)*radius*.63
    if(abs(x-k.cam.x)<k.w*.5+10&&abs(y-k.cam.y)<k.h*.5+10)spark(x,y,j%3?mint:ivory,j%4?1:3)
   }
  }
  let list=beds()
  for(let a of list){
   if(abs(a.x-k.cam.x)>k.w/2+45||abs(a.y-k.cam.y)>k.h/2+64)continue
   let i=kind(a),col=herbColors[i],time=s.cool[a.j],x=a.x,y=a.y
   const reveal=unfold?.row===a.row?s.t-unfold.start-.17*((a.slot+2)%3):2
   if(reveal<0)continue
   let pulse=wave?s.t-wave.t-dist(wave,a)/545:2
   let flash=min(reveal,pulse<0?2:pulse)
   if(flash<.8){
    glow(x,y-16,48,col+'a8')
    for(let j=0;j<10;j++)spark(x+sin(j*19+flash)*27,y-7-64*flash-abs(j-5)*5,j%2?gold:ivory,j%3?1:2)
   }
   let frame=time?clamp(fl(8*(1-time/growth())),0,7):8+fl(t*3+a.j)%6
   let jump=flash<.4?sin(flash*7.85)*8:0
   if(focus===a){oval(x,y-15,33,19,gold);glow(x,y-19,40,'#ffe9667a')}
   put(sprite(i,frame),x-34,y-50-jump)
   if(!time&&a.j>=6){
    let y1=y-41+3*sin(t*3+a.j)
    spark(x+20*cos(a.j*27+t),y1,ivory,1)
   }
   if(!time&&isMoon()){glow(x,y-24,30,'#ffe07f55');spark(x+sin(t*3+a.j)*17,y-36,gold,2)}
   if(time){box(x-22,y-6,44,3,ink);box(x-21,y-5,42*clamp(1-time/growth(),0,1),1,mint)}
   if(a===focus||(!s.rows&&a.j<2))tag(a,plants[i]+(time?' '+Math.ceil(time)+'s':''),x,y-49,{icon:'leaf'+i,dim:time>0})
   zone(a,x,y-17,30,26,()=>goTo(a))
  }
  if(s.rows<allowed()){
   let a=rows[s.rows][0],x=a.x,y=a.y
   tile(x-23,y-24,46,23,'#784762','#432348','#c58d79')
   for(let j=-1;j<=1;j++){box(x+j*12-4,y-17,9,3,'#35223c');box(x+j*12-4,y-12,9,3,'#35223c')}
   tag(a,L('开垦','Open')+' +3',x,y-37,{icon:'leaf1',hot:canBuy(),fn:()=>open('beds')})
   zone(a,x,y-12,30,26,()=>open('beds'))
  }
  if(s.rows){
   cartSprite(cart,t,!shortage())
   tag(cart,L('花市','Market'),0,cart.y+16,{icon:'money',hot:!shortage(),fn:visitCart})
   zone(cart,0,cart.y-10,42,24,visitCart)
  }
 }
 function overlay({g,w,h,letter,font,bubble}){
  const left=chainUntil-s.t
  if(streak<3||left<=0)return
  const cx=w/2,cy=h<=540?h-81:h-148
  const label=L('连收 ','Chain ×')+streak+'   +'+chainTotal
  const accent=streak>=9?'#ffda57':mint
  g.save()
  g.globalAlpha=min(1,left*3)
  font(h<=540?16:19)
  let width=g.measureText(label).width+42
  bubble(cx,cy,width,35,'#211533ef',accent,12)
  letter(label,cx,cy-2,accent)
  g.fillStyle=accent
  g.fillRect(cx-width/2+13,cy+11,(width-26)*left/3.5,3)
  g.restore()
 }
 function reset(){flights=[];wave=unfold=null;streak=0;chainUntil=0;s.trading=false;paint=-1}
 return {beds,kind,cap,best,size,canBuy,panel,expand,target,manifest,marketTask,cart,ship,harvest,bloom,update,draw,effects,overlay,reset}
}
