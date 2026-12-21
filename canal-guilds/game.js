import * as R from './rules.js'
import {icon,token,worker,town,playSound} from './pieces.js'

const $=id=>document.getElementById(id)
const safeRead=(k,d=null)=>{try{return JSON.parse(localStorage.getItem('ggb.cg.'+k))??d}catch{return d}}
const store=(k,v)=>{try{localStorage.setItem('ggb.cg.'+k,JSON.stringify(v));return true}catch{return false}}
const dlg=$('sheet'), root=$('game'), panel=$('paper')
const defaults={seats:3,humans:1,rounds:8,level:1}
let s,opts,playing=false,muted=safeRead('mute',false),timer,toastTimer,activeView='',fast=safeRead('fast',false),savedOK=true
let english=false, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const t=(zh,en)=>english?en:zh
const words=(zh,en)=>t(zh,en).split('|')
const good=j=>words('茶|绸|瓷|钱','Tea|Silk|Ware|Cash')[j]
const place=k=>words('茶山|织坊|瓷窑|钱庄|会馆|东市|杭州|苏州|扬州','Tea hills|Weavers|Kilns|Bank|Guildhall|Market|Hangzhou|Suzhou|Yangzhou')[k]
const city=j=>place(6+j)
const house=i=>words('沈记|陆记|顾记','Shen|Lu|Gu')[i]
const who=i=>i>=s.opts.humans?t('电脑','CPU'):s.opts.humans===1?t('你','You'):'P'+(i+1)
const season=i=>words('春|夏|秋|冬','Spring|Summer|Fall|Winter')[i%4]
const label=i=>t(['元年','二年','三年'][Math.floor(i/4)]+' · '+season(i),'Y'+(Math.floor(i/4)+1)+' · '+season(i))
const diff=i=>words('学徒|掌柜|大掌柜','Rookie|Trader|Expert')[i]
const building=id=>words('茶庄|绸庄|瓷行|船行|票号|园林','Tea house|Silk mill|China shop|Shipyard|Exchange|Garden')[id]
const desc=id=>id<3?t(`从下季起，每季得 1 ${good(id)}`,`Gain 1 ${good(id)} each season from next season`):[
  t('此后每次交船单多得 2 分','Earn 2 extra points on every future delivery'),
  t('从下季起，每季得 2 钱','Gain 2 cash each season from next season'),
  t('终局时，每座其他分号另加 1 分','At final scoring, gain 1 per other branch')
][id-3]
const mandate=()=>words('百业兴|通江海|巨舶来|一城名|市井旺|三城通','Enterprise|Voyages|Heavy cargo|Home port|Retail|Three seals')[s.decree]
const bonus=()=>[
  t('每座分号加 2 分','Gain 2 per branch'),t('每张已交船单加 1 分','Gain 1 per delivery'),
  t('每张运送至少 4 件货的船单加 3 分','Gain 3 per delivery of 4 or more goods'),
  t('商印最多的一座城，每枚印加 2 分','Gain 2 per seal in your strongest city'),
  t('东市每次零售加 3 分','Gain 3 per retail sale at the market'),
  t('每集齐一套三城商印额外加 4 分','Gain 4 extra per complete set of city seals')
][s.decree]
const scoreNames=()=>words('船单|分号|零售|三城领先|成套商印|园林加分|商会悬赏|余财','Deliveries|Branches|Retail|Port leads|Seal sets|Garden|Charter|Reserves')
const res=(j,n,sign=false)=>`<span class="res">${token(j,good(j))}<b>${sign?'+':''}${n}</b></span>`
const goods=(a,sign=false)=>a.map((n,j)=>n>0?res(j,n,sign):'').join('')
const wordRes=a=>a.map((n,j)=>n>0?n+' '+good(j):'').filter(Boolean).join(' · ')
const pts=n=>`<b class="points">${n} <small>${t('分','VP')}</small></b>`
const crest=i=>`<span class="crest clan${i}">${t(house(i)[0],house(i)[0])}</span>`
const btn=(action,text,cl='',extra='')=>`<button class="${cl}" data-do="${action}" ${extra}>${text}</button>`
const tool=(d,ic,txt,cl='')=>btn(d,icon(ic),`sq ${cl}`,`aria-label="${txt}" title="${txt}"`)
const fact=(title,body)=>`<section class="fact"><h3>${title}</h3><p>${body}</p></section>`
const hand=()=>R.human(s)
const sound=n=>{if(!muted)playSound(n)}
const fmt=o=>[
  o.humans===1?t('单人','Solo'):t(`${o.humans} 人同屏`,`${o.humans} local`),
  ...(o.humans<o.seats?[t(`${o.seats-o.humans} 位${diff(o.level)}`,`${o.seats-o.humans} ${diff(o.level)} CPU`) ]:[]),
  t(`${o.rounds} 季`,`${o.rounds} seasons`)
].join(' · ')
function notify(text,time=2200){
  clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false
  toastTimer=setTimeout(()=>$('toast').hidden=true,time)
}
function save(){
  const ok=store('session',{v:1,opts:s.opts,seed:s.seed,log:s.log.map(m=>[m.k,m.id])})
  if(!ok&&savedOK)notify(t('无法存档，请保持本页开启','Cannot save. Keep this tab open.'))
  savedOK=ok
}
function load(){
  try{
    const q=safeRead('session')
    if(q?.v!==1||![2,3].includes(q.opts.seats)||![4,8,12].includes(q.opts.rounds)||![0,1,2].includes(q.opts.level)||![1,2,3].includes(q.opts.humans)||q.opts.humans>q.opts.seats||!Number.isInteger(q.seed)||q.log.length>108)return
    const g=R.fresh(q.opts,q.seed)
    for(const [k,id] of q.log)if(!R.play(g,k,id))return
    return g
  }catch{}
}
function audioButton(){
  for(const el of document.querySelectorAll('[data-do="sound"]')){
    el.innerHTML=icon(muted?'mute':'sound')
    el.ariaLabel=el.title=muted?t('开启声音','Sound on'):t('静音','Mute')
  }
}
function seasonInfo(){
  return R.season(s)===3?t('每单 +1 分','All orders +1 VP'):place(R.season(s))+t('丰收 +1',' +1')
}
function particles(id,r=0){
  const el=$(id);el.dataset.s=r
  if(reduced)return
  const rand=R.random(40)
  el.innerHTML=Array.from({length:id==='dust'?14:22},()=>`<i style="left:${rand()*100}%;animation-delay:${-rand()*22}s;animation-duration:${9+rand()*12}s;opacity:${.32+rand()*.6}"></i>`).join('')
}
function startPage(){
  playing=false;clearTimeout(timer);closePanel()
  root.classList.remove('ingame')
  $('entry').hidden=$('title').hidden=false;$('table').hidden=true
  $('home').innerHTML=icon('back')+t('游戏大厅','Arcade')
  const resume=s&&!s.over
  const config=resume?s.opts:opts
  $('title').innerHTML=`<div class="titlecopy">
    <div class="overline"><i></i>${t('德 式 桌 游','EUROGAME')}<i></i></div>
    <h1 aria-label="${t('江南行商','Canal Guilds')}"><span>江南行商</span><em>商<br>印</em></h1>
    <div class="roman">Canal Guilds</div>
    <div class="launch">
    ${btn(resume?'resume':'start',icon('ship')+(resume?t('继续行商','Resume'):t('开局行商','Start game'))+icon('next'),'primary')}
    ${btn('setup',icon('gear')+(resume?t('另开新局','New game'):t('对局设置','Set up')),'light')}
    ${btn('rules',icon('book')+t('玩法说明','How to play'),'light')}
    </div>
    <div class="pref">${resume?label(s.round)+' · ':''}${fmt(config)}</div>
  </div>`
  audioButton();particles('dust',2)
}
function show(view,heading,body,extra='',close=true){
  clearTimeout(timer)
  activeView=view
  dlg.className=extra
  panel.innerHTML=`<div class="dhead"><h2 id="heading">${heading}</h2>${close?tool('close','quit',t('关闭','Close')):''}</div><div class="inside">${body}</div>`
  if(!dlg.open)dlg.showModal()
  panel.scrollTop=0;panel.querySelector('.inside').scrollTop=0
}
function closePanel(){
  activeView=''
  if(dlg.open)dlg.close()
}
function settings(){
  const group=(k,name,items)=>`<fieldset><legend>${name}</legend><div class="segments">${items.map(([v,l])=>btn('opt:'+k+':'+v,l,'',`aria-pressed="${opts[k]===v}"`)).join('')}</div></fieldset>`
  show('setup',t('对局设置','Table setup'),
   group('seats',t('商号总数','Seats'),[2,3].map(n=>[n,t(n+' 家',n+' houses')]))+
   group('humans',t('同屏玩家','Humans on this device'),Array.from({length:opts.seats},(_,j)=>[j+1,j?t((j+1)+' 人',j+1+' players'):t('单人','Solo')]))+
   (opts.seats>opts.humans?group('level',t('电脑对手','CPU rivals')+' × '+(opts.seats-opts.humans),[0,1,2].map(j=>[j,diff(j)])):'')+
   group('rounds',t('对局长度','Game length'),[4,8,12].map(n=>[n,t(n+' 季',n+' seasons')]))+
   `<p class="sub">${t('每家共派出 '+opts.rounds*3+' 名伙计。',opts.rounds*3+' placements per house. ')}${opts.humans>1?t('按屏幕提示轮流操作。','Pass the device on each turn.'):''}</p>`+
   (s&&!s.over?`<p class="red">${t('开新局会替换本机当前存档。','Starting a new game replaces your local save.')}</p>`:'')+
   btn('start',icon('ship')+t('开局行商','Start game'),'primary wide'))
}

function site(k){
  const occ=s.slots[k],open=R.free(s,k),first=s.priority===-1
  const detail=k<4?res(k,R.stock(s,k),true):
    k===4?t('开分号','Build'):`${first?icon('flag')+t('抢先手','First'):t('买卖','Trade')}`
  const tip=k<4?`+${R.stock(s,k)} ${good(k)}`:k===4?t('开分号','Open a branch'):t('买卖货物','Trade goods')
  const pegs=k===5?occ.slice(-3):occ
  const tag=pegs.map(i=>worker(i)).join('')+(k===5&&occ.length>3?`<small>+${occ.length-3}</small>`:'')
  const slot=k===4?`<span class="capacity">${occ.length}/${R.capacity(s,k)}</span>`:''
  return btn('site:'+k,`<div class="pegs">${tag}</div><div class="plate"><strong>${place(k)}</strong>${slot}<span class="profit">${detail}</span></div>`,'site s'+k+(open?'':' taken')+(R.season(s)===k&&k<3?' rich':''),`aria-label="${place(k)} · ${open?tip:t('已占','Taken')}"`)
}
function order(j){
  const player=s.opts.humans===1?0:s.turn
  const o=s.orders[j],p=s.players[player],k=j+6,owners=s.slots[k],missing=R.total(R.miss(p.res,o.cost)),done=owners.length
  const text=done?house(owners[0])+t('已运',' ✓'):missing?t('缺 '+missing+' 件','Need '+missing):t('可发船','Ship now')
  return btn('site:'+k,`${town(j)}
    <div class="order-title"><div class="city">${city(j)}</div>
    ${pts(done?s.log.find(m=>m.r===s.round&&m.k===k).points:R.shipping(s,player,j))}</div>
    <div class="need">${o.cost.map((n,x)=>n?`<span class="${p.res[x]<n&&!done?'short':''}">${res(x,n)}</span>`:'').join('')}</div>
    <div class="order-bottom"><span class="status">${done?worker(owners[0]):missing?'':icon('ship')}${text}</span>
    <span class="seals">${s.players.map((q,i)=>`<i class="clan${i}">${q.seals[j]}</i>`).join('')}</span></div>`,
    `order port${j} ${done?'filled':missing?'':'ready'}`,`aria-label="${city(j)} · ${wordRes(o.cost)} · ${text}"`)
}
function displayPlayer(i,focus){
  const p=s.players[i],score=R.score(s,i).sum
  return btn('view:'+i,`<div class="idline">${crest(i)}
    <div class="brand"><strong>${house(i)}</strong> <small>${who(i)}</small></div>
    ${s.priority===i&&R.left(s)?icon('flag'):''}
    <div class="crew">${[0,1,2].map(j=>j<p.workers?worker(i):`<i></i>`).join('')}</div>
    <span class="spacer"></span>${pts(score)}</div>
    <div class="inventory">${p.res.map((n,j)=>`<span>${res(j,n)}<small>${good(j)}</small></span>`).join('')}</div>`,
    `house clan${i} ${focus?'main':'rival'} ${s.turn===i?'turn':''}`,`aria-label="${house(i)} · ${score} ${t('预估分','projected points')} · ${t('查看商号','Open ledger')}"`)
}
function summary(m){
  const head=m.k<6?place(m.k):t('发往','To ')+place(m.k)
  const action=m.k===4?' · '+building(m.id):m.k===5&&R.total(m.take)?' '+goods(m.take)+' → ':' '
  return `<b class="clan${m.i}">${house(m.i)}</b> ${head}${action}<span class="pack">${goods(m.gain,true)}${m.points?pts('+'+m.points):''}</span>`
}
function render(renew=false){
  const human=hand(),focus=s.opts.humans===1?0:s.turn
  root.dataset.season=R.season(s)
  $('top').innerHTML=`${tool('menu','menu',t('菜单','Menu'))}
    <div class="calendar"><strong>${label(s.round)}</strong><span>${s.round+1} / ${s.opts.rounds}</span></div>
    <div class="perk">${seasonInfo()}</div>
    <div class="seasons">${Array.from({length:s.opts.rounds},(_,i)=>`<i class="${s.round===i?'now':s.round>i?'past':''}"></i>`).join('')}</div>
    <div class="spacer"></div>
    ${btn('ledger',icon('scroll')+`<span>${t('账簿','Ledger')}</span>`,'ledgerBtn',`aria-label="${t('账簿','Ledger')}"`)}
    ${tool('rules','book',t('规则','Rules'))}${tool('sound','sound',t('声音','Sound'),'audio')}`
  audioButton()
  if(renew)particles('weather',R.season(s))
  $('sites').innerHTML=Array.from({length:6},(_,k)=>site(k)).join('')
  $('docks').innerHTML=`<div class="dock-title"><h2>${icon('ship')}${t('码头船单','Orders')}</h2>
    ${btn('charter',icon('flag')+mandate(),'charter')}</div>
    ${[0,1,2].map(order).join('')}`
  const last=s.log.at(-1)
  const text=last?summary(last):t('点地图派伙计，或点船单交货。','Pick a site or deliver an order.')
  $('news').innerHTML=`<strong class="next clan${s.turn}">${s.over?t('已结算','Final'):human?s.opts.humans===1?t('轮到你','Your move'):house(s.turn)+t('行动',"'s turn"):house(s.turn)+t('思考中','…')}</strong>
    ${btn('journal',text,'report',`aria-label="${t('行动记录','Move history')}"`)}
    ${human?tool('advice','hint',t('请教掌柜','Hint')):tool('skip','fast',t('快进','Skip'))}`
  $('houses').innerHTML=[focus,...s.players.map((_,i)=>i).filter(i=>i!==focus)].map(i=>displayPlayer(i,i===focus)).join('')
  $('houses').dataset.seats=s.players.length
  $('scene').classList.toggle('waiting',!human)
}
function start(seed){
  s=R.fresh(opts,seed??Math.floor(Math.random()*4294967296))
  store('settings',s.opts)
  save();resume()
}
function resume(){
  closePanel();playing=true;root.classList.add('ingame')
  $('entry').hidden=$('title').hidden=true;$('table').hidden=false
  render(true);sound('start')
  if(s.log.length===0)notify(t('每季 3 名伙计。点亮的船单现在就能交。','Place 3 workers each season. Lit orders can ship now.'),3000)
  else if(s.opts.humans>1&&hand())passDevice()
  schedule()
}
function move(k,id){
  const r=s.round,old=s.turn
  if(!R.play(s,k,id))return
  closePanel();save()
  const changed=s.round!==r,act=s.log.at(-1)
  render(changed)
  const anchor=document.querySelector('[data-do="site:'+k+'"]')
  if(!changed&&anchor)anchor.classList.add('land')
  if(!s.over&&s.opts.humans===1)reward(act,anchor)
  $('toast').hidden=true
  if(s.over){sound('win');end();return}
  if(changed){
    const income=R.flow(R.current(s))
    const inflow=R.total(income)?t(' · 收入 ',' · Income ')+wordRes(income):''
    notify(label(s.round)+' · '+seasonInfo()+(hand()?inflow:''),1600)
  }
  sound(changed?'season':old>=s.opts.humans?'tap':k>=6?'sail':k===4?'build':k===5?'market':'drop')
  if(s.opts.humans>1&&hand()&&s.turn!==old)passDevice()
  schedule()
}
function reward(m,source){
  if(reduced||!source)return
  const target=$('houses').querySelector('.house.clan'+m.i)
  const from=source.querySelector('.plate')||source
  const a=from.getBoundingClientRect(),b=target.getBoundingClientRect()
  const chip=document.createElement('div')
  chip.className='prize clan'+m.i
  chip.innerHTML=(m.k===4?icon('branch'):m.k>=6?icon('ship'):'')+goods(m.gain,true)+(m.points?pts('+'+m.points):'')
  $('effect').appendChild(chip)
  const x=Math.max(4,Math.min(innerWidth-chip.offsetWidth-4,a.left+a.width*.5-chip.offsetWidth*.5))
  const y=a.top-10
  const runtime=fast&&m.i!==0?210:700
  chip.animate([
    {transform:'translate('+x+'px,'+y+'px) scale(.5)',opacity:0},
    {transform:'translate('+x+'px,'+(y-30)+'px)',opacity:1,offset:.21},
    {transform:'translate('+x+'px,'+(y-36)+'px)',opacity:1,offset:.55},
    {transform:'translate('+(b.left+(b.width-chip.offsetWidth)/2)+'px,'+b.top+'px) scale(.7)',opacity:0}
  ],{duration:runtime,easing:'ease-in-out'}).onfinish=()=>chip.remove()
}
function schedule(){
  clearTimeout(timer)
  if(!playing||s.over||hand()||dlg.open||document.hidden)return
  timer=setTimeout(()=>{
    if(!playing||s.over||hand()||dlg.open)return
    const m=R.recommend(s)
    move(m.k,m.id)
  },fast?230:820)
}
function passDevice(){
  $('toast').hidden=true
  show('pass',t('轮到','Turn of ')+house(s.turn),`<div class="pass clan${s.turn}">${worker(s.turn)}<strong>${who(s.turn)} · ${house(s.turn)}</strong><p>${label(s.round)} · ${seasonInfo()}</p>
    ${s.log.length?`<div class="last">${summary(s.log.at(-1))}</div>`:''}</div>`+
    btn('close',t('开始行动','Take turn'),'primary wide'),'mini',false)
}

function bag(p){
  return `<div class="bag">${p.res.map((n,j)=>`<span>${res(j,n)} ${good(j)}</span>`).join('')}</div>`
}
function action(m,extra=''){
  const p=R.current(s),owned=m.k===4&&p.built.includes(m.id),cost=R.total(m.take),need=R.miss(p.res,m.take)
  let a=''
  if(m.k===4)a=`<span><b>${building(m.id)}</b><small>${desc(m.id)}</small></span>`
  if(m.k===5)a=`<b>${m.id<4?t('进货','Stock'):m.id<7?t('购入','Buy'):t('零售','Sell')}</b>`
  return btn('move:'+m.k+':'+m.id,`${a}
    <span class="trade">${cost?goods(m.take):''}${cost?'<i>→</i>':''}${goods(m.gain,!cost)}${m.points?pts('+'+m.points):''}</span>
    ${m.ok?icon('next'):`<small>${owned?t('已有','Owned'):R.total(need)?t('缺 ','Short ')+wordRes(need):t('满','Full')}</small>`}`,
    'tradeRow '+extra,m.ok?'':'disabled')
}
function blocked(k){
  const owners=s.slots[k].map(i=>house(i)).join(' / ')
  return `<div class="occupied">${s.slots[k].map(worker).join('')}<b>${owners}</b></div><p class="sub">${k<6?t('本季已派驻，下一季重新开放。','Taken for this season. Opens again next season.'):t('船单已经交付，下季换新。','Already delivered. A new order arrives next season.')}</p>`+btn('close',t('返回棋盘','Back to board'),'light wide')
}
function inspect(k,hint=null){
  if(!hand()){notify(t('电脑正在行动，点快进可跳过等待。','CPU is playing. Tap skip to speed up.'));return}
  const p=R.current(s),ms=R.choices(s,s.turn,true).filter(m=>m.k===k),m=ms[0]
  let head=place(k),body='',cl='mini'
  const cta=(title)=>btn('move:'+k+':0',worker(s.turn)+title,'primary wide')
  if(!R.free(s,k))body=blocked(k)
  else if(k<4){
    const num=R.stock(s,k),rain=k<3&&k===R.season(s)
    const unlock=s.orders.flatMap((o,j)=>!s.slots[j+6].length&&!R.paid(p.res,o.cost)&&R.paid(R.add(p.res,m.gain),o.cost)?[city(j)]:[])
    body=`<div class="vista-top area${k}"></div><div class="exchange">${res(k,p.res[k])}<span>→</span>${res(k,p.res[k]+num)}</div>
      <p class="sub">${t('派 1 名伙计，获得 ','Send a worker for ')}<b>${num} ${good(k)}</b>${rain?t('（含丰收 +1）',' (harvest +1)'):''}${s.store[k]?t(' · 积存 +',' · Carry +')+s.store[k]:''}</p>
      ${unlock.length?`<p class="linkhint">${icon('ship')}${t('备齐船单','Ready next')} · ${unlock.join(' / ')}</p>`:''}
      ${cta(t('确认派驻','Place worker'))}`
  }else if(k===4||k===5){
    cl='list-sheet'
    const market=k===5
    head+=market?' · '+t('自由交易','Trade'):' · '+t('开分号','Build')
    const desc=market?(s.priority<0?t('本季首位入市，额外得 1 钱','First visit earns 1 extra cash')+(R.left(s)?t('并抢到下季先手。',' and the next lead.'):t('。','.'))+t('已计入下方报价。',' Included below.'):t('每次交易派 1 名伙计，不限席位。','Spend 1 worker per trade. Always open.')):
    t('每季每家限建一次。每种分号只能开一家。','Build once per season. One copy of each branch per house.')
    ms.sort((a,b)=>a.id-b.id)
    if(hint)ms.sort((a,b)=>(b.id===hint.id)-(a.id===hint.id))
    body=`${bag(p)}<p class="sub">${desc}</p>`+
     `<div class="list">${ms.map(x=>action(x,x.id===hint?.id?'suggested':'')).join('')}</div>`
  }else{
    const j=k-6,o=s.orders[j],need=R.miss(p.res,m.take)
    head+=t('船单',' order')
    const details=[t('基础 ','Base ')+o.value,...(o.bonus?[t('加价 +','Aged +')+o.bonus]:[]),...(R.season(s)===3?[t('冬季 +1','Winter +1')]:[]),...(p.built.includes(3)?[t('船行 +2','Shipyard +2')]:[])]
    body=`<div class="watermark">${town(j)}</div>${bag(p)}
    <div class="shipment"><span>${t('交付','Spend')}</span><div class="pack">${goods(m.take)}</div></div>
    <div class="shipment"><span>${t('收获','Earn')}</span><div class="pack">${pts('+'+m.points)}${res(3,1,true)}<em class="seal">${t(city(j)[0],city(j).slice(0,2))}</em> ×1</div></div>
    <div class="sub">${details.join(' · ')}</div>
    <div class="race">${s.players.map((q,i)=>`<span>${crest(i)} ${q.seals[j]}${i===s.turn&&m.ok?' → '+(q.seals[j]+1):''}</span>`).join('')}</div>
    <p class="sub">${t('该城商印最多得 5 分，并列各得 2 分。','Most seals here earn 5 VP. Tied leaders get 2 each.')}</p>
    ${m.ok?cta(t('交货发船','Deliver order')):`<p class="shortfall">${t('还缺 ','Need ')}${goods(need)}</p>${btn('close',t('去备货','Back to board'),'light wide')}`}`
  }
  if(hint){
    head=t('掌柜建议 · ','Hint · ')+head
    const reason=k>=6?t('趁商印还没被对手拿走，先兑现这单。','Secure this order and its city seal before a rival does.'):k===4&&hint.id<3?t('趁剩余季数还多，提早增加稳定产出。','Collect recurring income while many seasons remain.'):k===4?t('把手里的钱变成分号收益。','Turn spare cash into branch bonuses.'):k===5?t('东市不限席位，能灵活调整货物。','The market can rebalance your stock.'):t('先拿下紧缺资源，这一处每季只有一个席位。','Lock in this stock. The site admits only one worker per season.')
    body=`<p class="advice">${reason}</p>`+body
  }
  show('action',head,body,cl+(k>=6?' shipment-sheet':''))
}

const charter=()=>`<div class="charter-info">${icon('flag')}<b>${mandate()}</b><span>${bonus()}${t('，上限 8 分。',', up to 8 VP.')}</span></div>`
const tabs=select=>`<div class="tabs">${['ledger','journal','charter'].map((v,i)=>btn(v,words('计分|记录|商印','Scores|Moves|Seals')[i],select===v?'on':'')).join('')}</div>`
function accounting(final=false){
  const names=scoreNames()
  const values=s.players.map((p,i)=>R.score(s,i))
  const row=c=>'<tr>'+c.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
  return `<table class="accounts"><thead>${row([final?t('结算','Final'):t('即刻结算','If ended now'),...s.players.map((p,i)=>btn('view:'+i,crest(i)+house(i)) )])}</thead><tbody>
   ${names.map((name,j)=>row([name,...values.map(v=>v.parts[j])])).join('')}
   ${row([t('合计','Total'),...values.map(v=>v.sum)])}</tbody></table>`
}
function ledger(type='ledger'){
  let content=''
  if(type==='ledger'){
    content=accounting()+`<p class="sub">${t('分数含暂时领先奖励。点商号查看仓库与分号。','Scores include provisional leads. Tap a house to inspect it.')}</p>`+charter()
  }else if(type==='charter'){
    content=charter()+`<div class="races">${s.orders.map((o,j)=>`<div class="city-race">${town(j)}<strong>${city(j)}</strong>
       ${s.players.map((p,i)=>`<span>${crest(i)} ${p.seals[j]} <small>+${R.score(s,i).ports[j]}</small></span>`).join('')}</div>`).join('')}</div>`+
    fact(t('每城争先','City majority'),t('每交一单拿一枚该城商印。每城独自领先得 5 分，并列第一且有商印者各得 2 分。','Deliver to gain a city seal. A city leader earns 5 VP, or 2 each if tied with at least 1 seal.'))+
    fact(t('三城成套','Sets'),t('杭州、苏州、扬州各一枚为一套。每套另得 4 分，仍可参与每城排名。','Each set of Hangzhou, Suzhou and Yangzhou seals adds 4 VP. These seals still count toward majorities.'))
  }else{
    let last=-1
    const moves=s.log.slice().reverse().map(m=>{
      const title=m.r!==last?`<h3>${label(m.r)}</h3>`:''
      last=m.r
      return title+'<p>'+summary(m)+'</p>'
    }).join('')
    content=`<div class="journal">${moves||t('本局尚未派出伙计。','No placements yet.')}</div>`
  }
  show(type,t('商行账簿','Guild ledger'),tabs(type)+content)
}
function profile(i){
  const p=s.players[i],points=R.score(s,i)
  show('profile',crest(i)+house(i)+' · '+who(i),`${bag(p)}
    <div class="race">${p.seals.map((n,j)=>`<span>${city(j)} <b>×${n}</b></span>`).join('')}</div>
    <div class="line">${t('每季入账','Season income')}<span class="pack">${goods(R.flow(p),true)||'—'}</span></div>
    <div class="line">${t('已开分号','Branches')}<b>${p.built.length} / 6</b></div>
    <div class="owned">${p.built.map(b=>fact(building(b),desc(b))).join('')}</div>
    <div class="line">${mandate()}<b>${R.prize(s,p)} / 8</b></div>
    <div class="line">${s.over?t('总分','Total'):t('预计总分','Projected')}${pts(points.sum)}</div>`+
    btn(s.over?'end':'ledger',icon('scroll')+t('查看总账','All scores'),'light wide'))
}
function rules(){
  const o=playing?s.opts:opts
  const info=[
    [t('一季怎么走','Your turn'),t(`每季每家有 3 名伙计，按沈、陆、顾的座次循环，每次派 1 人。${o.rounds} 季结束后总分最高获胜。`, `Take turns placing one of your 3 workers each season in seating order. Highest score after ${o.rounds} seasons wins.`)],
    [t('先看船单，再拿货','Check orders before gathering'),t('点亮的船单可以直接交。其余按图标备货。派 1 人交货，获得牌面分数、1 钱和该城商印。每张船单每季只能交一次，未交的下季多 1 分，最多多 3 分。','Lit orders are ready. Spend 1 worker and the pictured goods for the shown points, 1 cash and a city seal. Each order ships once per season. Unfilled orders gain 1 VP per season, up to 3.')],
    [t('抢占产地','Compete for goods'),t('茶山、织坊、瓷窑每处产 2 件货，钱庄产 4 钱，每季各限 1 人。闲置一季多积 1，最多积 2。春茶、夏绸、秋瓷各多产 1，冬季每单加 1 分。','Tea hills, weavers and kilns yield 2 goods. The bank yields 4 cash. Each takes one worker. Idle sites bank 1 extra per season, up to 2. Spring tea, summer silk and fall ware yield 1 extra. Winter orders earn 1 extra VP.')],
    [t('开分号或抢先手','Invest or lead'),t('会馆可花钱开分号，两人局每季 1 席，三人局 2 席，每家每季限开一座。东市不限人数，可以进货、买货或零售。首位入市者多得 1 钱并在下季先手，若无人入市则先手顺延。','Build a branch at the guildhall. Two houses share one space, three share two. Build at most once per house each season. Market trades never run out. First visitor earns 1 extra cash and leads next season. Otherwise the lead rotates.')],
    [t('商印与悬赏','Seals and charter'),t('每城商印最多得 5 分，有印且并列第一各得 2 分。每集齐三城各一枚另得 4 分。开局抽取一条商会悬赏，点账簿查看，最多加 8 分。','Each city awards 5 VP to the leader, or 2 to each tied leader with seals. Each three-city set adds 4. The shared charter deals up to 8 more points. See the ledger.')],
    [t('终局清点','Final scoring'),t('另计园林分，每剩 3 钱得 1 分，每剩 4 件货得 1 分。同分时余钱多者胜，再同分则共享胜利。棋盘分数按此刻结算估算，商印排名变化会使分数回落。','Add garden bonuses, 1 VP per 3 unspent cash and 1 per 4 spare goods. Ties go to the richest, then share victory. Live projections can drop if another house takes a city lead.')]
  ]
  show('rules',t('行商手册','How to play'),`<div class="key">${[0,1,2,3].map(i=>`<span>${token(i,good(i))}${good(i)}</span>`).join('')}</div>`+
    info.map(([a,b],i)=>fact((i+1)+' · '+a,b)).join('')+
    btn('close',t('知道了','Got it'),'primary wide'))
}
function end(){
  const first=R.rankOrder(s)[0]
  const winners=s.players.map((p,i)=>i).filter(i=>R.score(s,i).sum===R.score(s,first).sum&&s.players[i].res[3]===s.players[first].res[3])
  const name=winners.map(house).join(' · ')
  const headline=winners.length>1?t('并列第一','Shared victory'):first===0&&s.opts.humans===1?t('你赢了','You win'):t('江南首商','Master merchant')
  show('end',t('终局清点','Final scores'),`<div class="winner">${icon('crown')}<div><span>${headline}</span><h3>${name}</h3></div>${pts(R.score(s,first).sum)}</div>`+
   accounting(true)+charter()+`<p class="sub">${t('同分比余钱，再同分则并列。','Unspent cash breaks ties, then victory is shared.')}</p><div class="duo">`+
   btn('again',t('同局重赛','Same deal'),'light')+btn('new',t('再来一局','New deal'),'primary')+'</div>'+
   btn('title',t('返回主菜单','Title screen'),'text wide'),'final',false)
}

function menu(){
  show('menu',t('江南行商','Canal Guilds'),`<div class="menu-body"><p class="sub">${fmt(s.opts)}</p>`+
   btn('close',t('继续行商','Resume'),'primary wide')+
   btn('journal',icon('scroll')+t('行动记录','Move history'),'light wide')+
   btn('toggle',icon(muted?'mute':'sound')+(muted?t('开启音效','Enable audio'):t('关闭音效','Mute audio')),'light wide')+
   (s.opts.humans<s.opts.seats?btn('pace',icon('fast')+t('电脑速度 · ','CPU speed · ')+(fast?t('快','Fast'):t('标准','Normal')),'light wide'):'')+
   (s.opts.humans===1&&s.log.length?btn('undo',icon('undo')+t('撤回上一步','Undo my last move'),'light wide'):'')+
   btn('title',t('回到主菜单','Title screen'),'light wide')+
   `<a href="/" class="text wide">${icon('back')}${t('返回 GGB 大厅','Back to arcade')}</a><p class="sub">${savedOK?t('已自动保存在本机','Saved on this device'):t('本机存储不可用','Local storage unavailable')}</p></div>`,'mini')
}
function leave(){
  if(s?.over&&playing){end();return}
  closePanel();schedule()
}
function choose(action){
  const [cmd,a,b]=action.split(':')
  if(!['start','resume','move','sound','again','new'].includes(cmd))sound('tap')
  switch(cmd){
    case 'setup':settings();break
    case 'start':start();break
    case 'resume':resume();break
    case 'opt':
      opts[a]=+b;opts.humans=Math.min(opts.seats,opts.humans)
      settings()
      panel.querySelector('[data-do="'+action+'"]')?.focus()
      break
    case 'close':leave();break
    case 'rules':rules();break
    case 'menu':menu();break
    case 'journal':case 'ledger':case 'charter':ledger(cmd);break
    case 'view':profile(+a);break
    case 'end':end();break
    case 'title':opts={...s.opts};startPage();break
    case 'site':inspect(+a);break
    case 'advice':if(hand()){const m=R.recommend(s,2);inspect(m.k,m)}break
    case 'move':if(playing&&hand()&&activeView==='action')move(+a,+b);break
    case 'again':case 'new':opts={...s.opts};start(cmd==='again'?s.seed:undefined);break
    case 'sound':muted=!muted;store('mute',muted);audioButton();sound('pick');break
    case 'toggle':muted=!muted;store('mute',muted);audioButton();menu();break
    case 'pace':fast=!fast;store('fast',fast);menu();break
    case 'skip':
      while(!s.over&&!hand()){const m=R.recommend(s);R.play(s,m.k,m.id)}
      save();render(true)
      if(s.over){sound('win');end()}else if(s.opts.humans>1)passDevice()
      break
    case 'undo':{
      const idx=s.log.map(m=>m.i).lastIndexOf(0)
      if(idx>=0&&s.opts.humans===1){s=R.replay(s,idx);save();closePanel();render(true)}
      break
    }
  }
}
function init(){
  english=document.documentElement.lang.startsWith('en')
  s=load()
  opts={...(s?.opts??defaults)}
  startPage()
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-do]')
    if(el&&!el.disabled)choose(el.dataset.do)
    else if(e.target===dlg&&activeView!=='pass'&&activeView!=='end')leave()
  })
  dlg.addEventListener('cancel',e=>{e.preventDefault();if(activeView!=='end')leave()})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&playing&&!dlg.open&&!s.over){e.preventDefault();menu()}
  })
  document.addEventListener('visibilitychange',schedule)
  window.ggbIsPlaying=()=>playing&&!s.over&&activeView!=='menu'
  const pre=new Image();pre.src='town.webp'
}
GGB.start({
 '江南行商 · Canal Guilds | Good Game Boy':'Canal Guilds | Good Game Boy',
 '江南行商，一款水乡题材的德式桌游。派伙计采茶、织绸、烧瓷，开分号、抢船单、争三城商印。可单人挑战电脑，也可在同一台设备上轮流对弈。':'Play Canal Guilds, a worker placement game in Jiangnan. Trade tea, silk and porcelain, build branches and compete for city seals against the CPU or local friends.'
},init)
