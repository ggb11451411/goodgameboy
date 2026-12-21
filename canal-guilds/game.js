import * as R from './rules.js'
import {icon,token,worker,town,playSound} from './pieces.js?v=rooms2'

const $=id=>document.getElementById(id)
const safeRead=(k,d=null)=>{try{return JSON.parse(localStorage.getItem('ggb.cg.'+k))??d}catch{return d}}
const store=(k,v)=>{try{localStorage.setItem('ggb.cg.'+k,JSON.stringify(v));return true}catch{return false}}
const dlg=$('sheet'), root=$('game'), panel=$('paper')
const defaults={seats:3,humans:1,rounds:8,level:1}
let online=null,s,opts,playing=false,muted=safeRead('mute',false),timer,toastTimer,activeView='',fast=safeRead('fast',false),savedOK=true
let english=false, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const t=(zh,en)=>english?en:zh
const words=(zh,en)=>t(zh,en).split('|')
const good=j=>words('茶|绸|瓷|钱','Tea|Silk|Ware|Cash')[j]
const place=k=>words('茶山|织坊|瓷窑|钱庄|会馆|东市|杭州|苏州|扬州','Tea hills|Weavers|Kilns|Bank|Guildhall|Market|Hangzhou|Suzhou|Yangzhou')[k]
const city=j=>place(6+j)
const house=i=>words('沈记|陆记|顾记','Shen|Lu|Gu')[i]
const who=i=>online?i===online.you?t("你","You"):t("好友","Friend"):i>=s.opts.humans?t('电脑','CPU'):s.opts.humans===1?t('你','You'):'P'+(i+1)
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
const hand=()=>online?!s.over&&s.turn===online.you:R.human(s)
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
  if(lesson||online)return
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
  const resumeButton=btn(resume?'resume':'start',icon('ship')+(resume?t('继续行商','Resume'):t('单机开局','Play locally'))+icon('next'),'primary')
  const first=!safeRead('learned')
  const lessonButton=btn('lesson',icon('book')+t('新手教学','Tutorial'),'light')
  const netButton=btn('online',icon('friends')+t('好友联机','Play online'),'light netBtn')
  $('title').innerHTML=`<div class="titlecopy">
    <div class="overline"><i></i>${t('德 式 桌 游','EUROGAME')}<i></i></div>
    <h1 aria-label="${t('江南行商','Canal Guilds')}"><span>江南行商</span><em>商<br>印</em></h1>
    <div class="roman">Canal Guilds</div>
    <div class="launch">
    ${first?btn('lesson',icon('book')+t('新手教学','Learn to play')+icon('next'),'primary'):resumeButton}
    ${first?btn(resume?'resume':'start',icon('ship')+(resume?t('继续行商','Resume'):t('单机开局','Play locally')),'light'):lessonButton}
    ${netButton}
    ${btn('setup',icon('gear')+(resume?t('另开新局','New game'):t('对局设置','Set up')),'light')}
    ${btn('rules',icon('scroll')+t('规则速查','Rulebook'),'light')}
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
  const player=online?online.you:s.opts.humans===1?0:s.turn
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
  const human=hand(),focus=online?online.you:s.opts.humans===1?0:s.turn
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
  $('news').innerHTML=`<strong class="next clan${s.turn}">${s.over?t('已结算','Final'):online?human?t('轮到你','Your move'):t('等'+house(s.turn),house(s.turn)+"'s turn"):human?s.opts.humans===1?t('轮到你','Your move'):house(s.turn)+t('行动',"'s turn"):house(s.turn)+t('思考中','…')}</strong>
    ${btn('journal',text,'report',`aria-label="${t('行动记录','Move history')}"`)}
    ${human?tool('advice','hint',t('请教掌柜','Hint')):online?tool('menu','friends',t('好友房','Online room')):tool('skip','fast',t('快进','Skip'))}`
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
  if(lesson||online||!playing||s.over||hand()||dlg.open||document.hidden)return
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
function actionRow(m,extra=''){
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
  if(!hand()){notify(online?t('等'+house(s.turn)+'行动，你可以先查看账簿。','Waiting for '+house(s.turn)+'. You can review the ledger.'):t('电脑正在行动，点快进可跳过等待。','CPU is playing. Tap skip to speed up.'));return}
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
     `<div class="list">${ms.map(x=>actionRow(x,x.id===hint?.id?'suggested':'')).join('')}</div>`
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
  const headline=winners.length>1?t('并列第一','Shared victory'):(online?first===online.you:first===0&&s.opts.humans===1)?t('你赢了','You win'):t('江南首商','Master merchant')
  show('end',t('终局清点','Final scores'),`<div class="winner">${icon('crown')}<div><span>${headline}</span><h3>${name}</h3></div>${pts(R.score(s,first).sum)}</div>`+
   accounting(true)+charter()+`<p class="sub">${t('同分比余钱，再同分则并列。','Unspent cash breaks ties, then victory is shared.')}</p><div class="duo">`+
   (online?netFinal():btn('again',t('同局重赛','Same deal'),'light')+btn('new',t('再来一局','New deal'),'primary')+'</div>'+
   btn('title',t('返回主菜单','Title screen'),'text wide')),'final',false)
}

function menu(){
  if(online)return roomMenu()
  show('menu',t('江南行商','Canal Guilds'),`<div class="menu-body"><p class="sub">${fmt(s.opts)}</p>`+
   btn('close',t('继续行商','Resume'),'primary wide')+
   (!online?btn('lesson',icon('book')+t('新手教学','Tutorial'),'light wide'):'')+
   btn('journal',icon('scroll')+t('行动记录','Move history'),'light wide')+
   btn('toggle',icon(muted?'mute':'sound')+(muted?t('开启音效','Enable audio'):t('关闭音效','Mute audio')),'light wide')+
   (s.opts.humans<s.opts.seats?btn('pace',icon('fast')+t('电脑速度 · ','CPU speed · ')+(fast?t('快','Fast'):t('标准','Normal')),'light wide'):'')+
   (s.opts.humans===1&&s.log.length?btn('undo',icon('undo')+t('撤回上一步','Undo my last move'),'light wide'):'')+
   btn('title',t('回到主菜单','Title screen'),'light wide')+
   `<a href="/" class="text wide">${icon('back')}${t('返回 GGB 大厅','Back to arcade')}</a><p class="sub">${savedOK?t('已自动保存在本机','Saved on this device'):t('本机存储不可用','Local storage unavailable')}</p></div>`,'mini')
}
function leave(){
  if(activeView==='lessonEnd')return finishLesson('title')
  if(connecting||online&&closeRoomPanel())return
  if(s?.over&&playing){end();return}
  closePanel();schedule()
}
function choose(action){
  if(lesson)return lessonTap(action)
  if(handleRoom(action))return
  const [cmd,a,b]=action.split(':')
  if(!['start','resume','move','sound','again','new'].includes(cmd))sound('tap')
  switch(cmd){
    case 'setup':settings();break
    case 'lesson':beginLesson(playing?'resume':'title');break
    case 'start':safeRead('learned')?start():beginLesson('start');break
    case 'resume':safeRead('learned')?resume():beginLesson('resume');break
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
  initRoom()
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-do]')
    if(el&&!el.disabled)choose(el.dataset.do)
    else if(e.target===dlg&&activeView!=='pass'&&activeView!=='end')leave()
  })
  dlg.addEventListener('cancel',e=>{e.preventDefault();if(activeView!=='end')leave()})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&lesson&&!dlg.open){e.preventDefault();finishLesson();return}
    if(e.key==='Escape'&&playing&&!dlg.open&&!s.over){e.preventDefault();menu()}
  })
  document.addEventListener('visibilitychange',schedule)
  window.ggbIsPlaying=()=>playing&&!s.over&&activeView!=='menu'
  const pre=new Image();pre.src='town.webp'
}

let lesson=null
const lessonItems=()=>[
  ['view:0',t('你经营的是沈记','You run House Shen'),
   t(`每季有 3 名伙计，每次派 1 人。交船单赚分，总分最高就赢。开局的 1 分来自手里的 3 钱。`,`You have 3 workers per season. Spend one per turn. Deliver orders for points. Highest score wins.`),t('先看船单','See the orders')],
  ['site:6',t('第一单，送去杭州','First delivery to Hangzhou'),
   t(`杭州要 2 茶、1 绸，能赚 6 分。你手里只有 1 茶、1 绸，差 1 茶。`,`The order pays 6 points for 2 tea and 1 silk. You have 1 of each, so you need 1 more tea.`),t('点亮框里的杭州船单','Tap the Hangzhou order')],
  ['site:0',t('派第一个伙计采茶','Send a worker for tea'),
   t(`春天多收 1 茶。派 1 人就能拿到 3 茶，仓库里的茶会从 1 变成 4。`,`Spring gives 1 extra tea. Collect 3 with one worker. Your stock will go from 1 to 4.`),t('点茶山，再确认派驻','Tap Tea hills, then place a worker')],
  ['site:1',t('对手抢先占了织坊','Your rival claimed the weavers'),
   t('陆记刚把绿色伙计派到了织坊，这一季别人就不能用了。还好你已有 1 绸。','Lu placed a green worker here. Only one house can use this site per season. You already have the silk you need.'),t('去交货','Make the delivery')],
  ['site:6',t('船单变绿了','Your order is ready'),
   t('派第 2 人交货。你会得到 6 分、1 钱和一枚杭州商印。每座城商印最多的商号还有加分。','Use your second worker to earn 6 points, 1 cash and a Hangzhou seal. Leading in a city earns bonus points.'),t('点杭州，再点交货发船','Tap Hangzhou and deliver')],
  ['site:4',t('最后一人，去开茶庄','Invest your last worker'),
   t('你现在有 4 钱，正好开一家茶庄。马上拿 2 分，以后每季自动得 1 茶。','You have 4 cash. Build a tea house for 2 points now and 1 tea at the start of every season.'),t('点会馆，选择茶庄','Tap Guildhall and build a tea house')],
  ['view:0',t('夏天到了，伙计回来了','A new season begins'),
   t('茶庄自动送来了 1 茶。你又有 3 人能派了。亮框里是你的库存和预估总分。','Your tea house produced 1 tea and all 3 workers returned. Your inventory shows the new stock and projected score.'),t('看看分数怎么算','See how you scored')]
]
function beginLesson(after='title'){
  if(online||lesson)return
  clearTimeout(timer);closePanel()
  lesson={after,old:s,step:0,invite:after==='online'?$('invite')?.value:''}
  s=R.fresh({seats:2,humans:1,level:0,rounds:4},14)
  $('toast').hidden=true
  playing=true;root.classList.add('ingame','learning')
  $('entry').hidden=$('title').hidden=true;$('table').hidden=false
  render(true);sound('start')
  showStep()
}
function showStep(){
  closePanel()
  const list=lessonItems(),i=lesson.step
  const [key,heading,copy,hint]=list[i]
  const aside=$('coach')
  $('halo').hidden=aside.hidden=false
  for(const b of $('table').querySelectorAll('button'))b.inert=b.dataset.do!==key
  aside.innerHTML=`<div class="coach-top"><b>${t('新手教学','Tutorial')} · ${i+1} / ${list.length}</b>${btn('skipLesson',t('跳过教学','Skip tutorial'))}</div>
  <h2>${heading}</h2><p>${copy}</p>${[0,3,6].includes(i)?btn('nextLesson',hint,'primary wide'):`<strong>${icon('hint')}${hint}</strong>`}`
  alignLesson()
  aside.focus({preventScroll:true})
}
function alignLesson(){
  if(!lesson||$('coach').hidden)return
  const key=lessonItems()[lesson.step][0],node=$('table').querySelector('[data-do="'+key+'"]')
  if(!node)return
  const target=(node.querySelector('.plate')||node).getBoundingClientRect()
  const cw=root.clientWidth,ch=root.clientHeight,box=$('coach'),r=$('table').getBoundingClientRect()
  const center=(target.left+target.right)/2,top=target.top-(lesson.step===3?32:0)
  Object.assign($('halo').style,{top:top-5+'px',left:target.left-5+'px',width:target.width+10+'px',height:target.bottom-top+10+'px'})
  const edge=12,w=box.offsetWidth,h=box.offsetHeight
  const x=Math.min(Math.max(r.left+edge,center-w/2),r.right-w-edge)
  let y=top>h+36?top-h-23:target.bottom+24,left=x
  if(y+h>ch-edge){
    const alt=target.left>w+40?target.left-w-24:target.right+w+32<cw?target.right+24:null
    if(alt!==null){left=alt;y=(ch-h)/2}
    else y=top>ch-target.bottom?top-h-12:target.bottom+12
  }
  Object.assign(box.style,{top:Math.max(edge,Math.min(y,ch-edge-h))+'px',left:left+'px'})
}
function lessonTap(action){
  const i=lesson.step
  if(action==='skipLesson')return finishLesson()
  if(action==='close')return leave()
  if(action==='finishLesson')return finishLesson('title')
  if(action==='playLesson')return finishLesson(lesson.after==='title'?(lesson.old&&!lesson.old.over?'resume':'start'):lesson.after)
  if(action.startsWith('move:')&&activeView==='action'){
    if(action!==({2:'move:0:0',4:'move:6:0',5:'move:4:0'})[i])return
    const k=+action.split(':')[1]
    if(!R.play(s,k,0))return
    const m=s.log.at(-1)
    R.play(s,({2:1,4:3,5:5})[i],0)
    sound(k===6?'sail':k===4?'build':'drop')
    render(i===5)
    reward(m,$('table').querySelector('[data-do="site:'+k+'"]'))
    lesson.step++;showStep()
    return
  }
  if(action!==lessonItems()[i][0]&&action!=='nextLesson')return
  if(i===1&&action!=='nextLesson'){
    show('action',t('杭州船单','Hangzhou order'),
      `${bag(s.players[0])}<div class="shipment"><span>${t('需要','Cost')}</span><div class="pack">${goods(s.orders[0].cost)}</div>${pts(6)}</div>
      <p class="shortfall">${t('还缺','Missing')} ${res(0,1)} ${good(0)}</p>`+
      btn('nextLesson',t('去茶山补货','Find tea'),'primary wide'),'mini')
  }else if(i===2||i===4)inspect(i===2?0:6)
  else if(i===5){
    const build=R.choices(s).find(m=>m.k===4&&m.id===0)
    show('action',t('会馆 · 开第一家分号','Build your first branch'),bag(s.players[0])+
     `<p class="sub">${t('这次先开茶庄，正式对局有 6 种分号可选。','Try the tea house. The full game has 6 branches.')}</p>`+
     actionRow(build,'suggested'),'mini')
  }else if(i===6){
    const d=R.score(s,0)
    $('coach').hidden=$('halo').hidden=true
    show('lessonEnd',t('第一季完成','First season complete'),
      `<div class="lessonResult">${crest(0)}${t('沈记 · 当前预估','Shen · projected score')}${pts(d.sum)}</div>`+
      [0,1,3,7].map((j,z)=>`<div class="line">${words('杭州船单|茶庄|杭州商印领先|4 件余货','Delivery|Tea house|Hangzhou lead|4 spare goods')[z]}${pts(d.parts[j])}</div>`).join('')+
      `<p class="sub">${t('别人也能争杭州。下一手，先看哪张船单能交，再决定去哪里拿货。拿不准时点灯泡。','Rivals can take the lead in Hangzhou. Check orders first, then gather what you lack. Tap the light bulb for a hint.')}</p>`+
      btn('playLesson',lesson.after==='online'?t('回到好友联机','Back to online play'):lesson.after==='resume'||(lesson.after==='title'&&lesson.old&&!lesson.old.over)?t('回到原局','Resume game'):t('开始正式对局','Play a full game'),'primary wide')+
      btn('finishLesson',t('返回主菜单','Main menu'),'text wide'),'mini',false)
  }else{lesson.step++;showStep()}
}
function finishLesson(next=lesson.after){
  store('learned',true)
  const invite=lesson.invite;s=lesson.old;lesson=null
  root.classList.remove('learning')
  $('coach').hidden=$('halo').hidden=true
  closePanel()
  if(next==='start')start()
  else if(next==='resume')resume()
  else {startPage();if(next==='online')onlinePanel(invite)}
}
window.addEventListener('resize',alignLesson)
document.fonts?.ready.then(alignLesson)


// Online play uses a separate, resumable session. No seat keys in invites.
const roomConfig={seats:2,rounds:4}
let connecting=false
const validCode=v=>typeof v==='string'&&/^\d{6}$/.test(v)
const msgFor=reason=>({
  gone:t('房间已关闭或过期，请让房主重新开房。','Room closed or expired. Ask the host for a new code.'),
  full:t('这个席位已有人，请向房主索取新的邀请码。','Seat taken. Ask the host for another invite.'),
  version:t('房间版本不同，请刷新再试。','Room version changed. Refresh and try again.'),
  code:t('请输入六位数字房间码。','Enter a six-digit room code.'),
  key:t('无法恢复这个席位，请重新开房。','Seat expired. Create a new table.'),
  wrong:t('这个房间不属于《江南行商》，请核对房间码。','This code belongs to a different game.'),
  busy:t('建房繁忙，请重试。','Please try again in a moment.')
})[reason]||t('暂时连不上房间，请检查网络后重试。','Could not reach the room. Check your connection and try again.')
const err=reason=>Object.assign(Error(reason),{reason})
const roomKey='ggb.cg.active'
function recovery(auto=false){
  try{
    const v=JSON.parse(sessionStorage.getItem(roomKey))||(!auto&&safeRead('lastRoom'))
    if(v?.transport===transport&&Date.now()-v.saved<86400000&&validCode(v.code))return v
  }catch{}
}
function remember(r){
  const v={transport,code:r.code,auth:r.auth,data:r.data,saved:Date.now()}
  try{sessionStorage.setItem(roomKey,JSON.stringify(v))}catch{}
  store('lastRoom',v)
}
function forget(r){
  try{if(recovery(true)?.code===r.code)sessionStorage.removeItem(roomKey)}catch{}
  if(JSON.stringify(safeRead('lastRoom')?.auth)===JSON.stringify(r.auth))store('lastRoom',null)
}
function onlinePanel(code='',error=''){
  const group=(k,title,rng)=>`<fieldset><legend>${title}</legend><div class="segments">${rng.map(n=>btn('table:'+k+':'+n,
    k==='seats'?t(n+' 人',n+' players'):t(n+' 季',n+' seasons'),'',`aria-pressed="${roomConfig[k]===n}"`)).join('')}</div></fieldset>`
  const prev=recovery()
  show('online',icon('friends')+t('好友联机','Play online'),
   `<div class="netForm">${prev&&!code?btn('rejoin',t('重连房间 ','Rejoin ')+prev.code,'light wide rejoin'):''}
    <label for="invite">${t('有房间码？','Have a code?')}</label>
    <div class="joinRow"><input type="text" autocomplete="off" inputmode="numeric" enterkeyhint="go" id="invite" placeholder="${t('六位房间码','6-digit code')}" value="${validCode(code)?code:''}">
    ${btn('join',t('加入房间','Join'),'primary')}</div>
    <p role="status" class="red" id="joinError">${error}</p>
    <h3>${t('或自己开房','Or host a game')}</h3>
    ${group('seats',t('总人数（含自己）','Players including you'),[2,3])}
    ${group('rounds',t('对局长度','Game length'),[4,8,12])}
    ${btn('host',icon('friends')+t('创建房间','Create room'),'light netBtn wide')}
    <p class="sub">${t('人数到齐自动开局。第一次玩？','Starts when everyone joins. First game?')} ${btn('roomLesson',t('先学一季','Try the tutorial'))}</p></div>`,'mini')
  $('invite').oninput=e=>{const f=e.target;f.value=f.value.normalize('NFKC').replace(/\D/g,'').slice(0,6)}
  $('invite').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();choose('join')}}
}
function initRoom(){
  const url=new URL(location.href),code=url.searchParams.get('room')
  if(code!==null){
    url.searchParams.delete('room')
    history.replaceState(history.state,'',url)
    onlinePanel(code,validCode(code)?'':msgFor('code'))
  }else if(recovery(true))openRoom('rejoin')
}
function roomStatus(msg){
  const el=$('netStatus')
  if(el)el.textContent=msg
  else if(playing&&online){
    const bar=$('news').querySelector('.report')
    if(bar)bar.textContent=msg
  }
}
async function request(url,body){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000)
  try{
    const res=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body),credentials:'omit',
      signal:ctrl.signal,cache:'no-store',keepalive:body.op==='leave'})
    const data=await res.json()
    if(!res.ok||data.error)throw err(data.error||'offline')
    return data
  }finally{clearTimeout(timer)}
}
async function openRoom(op){
  if(online||connecting)return
  const code=op==='join'?$('invite')?.value.trim():'',old=op==='rejoin'?recovery():null
  if(op==='join'&&!validCode(code)){$('joinError').textContent=msgFor('code');$('invite').focus();return}
  if(op==='rejoin'&&!old)return onlinePanel()
  connecting=true
  show('opening',t('好友联机','Play online'),`<p class="sub">${t('正在连接房间…','Connecting to room…')}</p>`,'mini',false)
  try{
    const room=await connectTable(code,old)
    online=room
    room.live=false;room.since=Date.now()
    if(room.data)accept(room,room.data,true)
    else {remember(room);waiting(room)}
    poll(room,0)
  }catch(e){
    if(old&&['key','gone','version'].includes(e.reason))forget(old)
    online=null;onlinePanel(code,msgFor(e.reason))
  }finally{connecting=false}
}
function waiting(r){
  const d=r.data,n=d?.count||1,size=d?.seats||2
  const tip=r.host?(r.codes.length===1?t('把房间码或邀请链接发给好友。','Send a code or invitation link to a friend.'):
    t('每位好友各用一个码，分别发给两人。','Send a different code to each friend.')):t('已入座，请等待其他玩家。','You’re in. Waiting for the others.')
  show('waiting',icon('friends')+t('等待开局','Waiting room'),
    `<div class="netWait"><div class="roomLine"><b>${d?house(d.you)+' · '+t('你','You'):t('正在入座','Joining…')}</b><b>${d?n+' / '+size+t(' 人',' seats')+' · '+d.rounds+t(' 季',' seasons'):''}</b></div>
    <p class="sub">${tip}</p>`+(r.host?r.codes.map((code,i)=>`<div class="ticket">${r.peers?.has(i)?'<div class="joined">✓ '+house(i+1)+' · '+t('已入座','Joined')+'</div>':''}
      <button class="number" data-do="copy:${i}" aria-label="${t('复制房间码','Copy code')} ${code}">${code}</button>
      <div class="duo">${btn('copy:'+i,t('复制房间码','Copy code'),'light')}${btn('link:'+i,t('复制邀请链接','Copy link'),'light')}</div></div>`).join(''):'')+
    `<p class="sub" id="netStatus" role="status">${t('人数到齐自动开局。请保持页面打开，等候限 10 分钟。','Keep this page open. Games start when full. Invites expire in 10 minutes.')}</p>
    ${btn('quitRoom',t('退出房间','Leave room'),'text wide')}</div>`,'mini',false)
}
async function copyRoom(i,link){
  const room=online,code=room?.codes[i]
  if(!validCode(code))return
  const url=new URL('/canal-guilds/',location.origin)
  url.searchParams.set('room',code)
  const value=link?url.href:code
  try{
    await navigator.clipboard.writeText(value)
    if(room===online&&activeView==='waiting')roomStatus(link?t('已复制链接，发给好友就能加入。','Link copied. Share it with a friend.'):t('已复制房间码。','Room code copied.'))
  }catch{
    if(room!==online||activeView!=='waiting')return
    const f=document.createElement('input')
    f.className='manualCopy';f.value=value;f.readOnly=true
    $('netStatus').replaceChildren(t('长按复制','Hold to copy'),f)
    f.focus();f.select()
  }
}
function roomMenu(){
  const d=online.data
  show('menu',icon('friends')+t('好友联机','Online room'),`<div class="menu-body">
    <p class="sub">${house(online.you)} · ${d.seats+t(' 人',' seats')} · ${d.rounds+t(' 季',' seasons')} · ${t('第 ','Game ')+d.game+t(' 局','')}</p>`+
    btn('close',t('继续行商','Resume'),'primary wide')+
    btn('journal',icon('scroll')+t('行动记录','Move history'),'light wide')+
    btn('rules',icon('book')+t('规则速查','Rulebook'),'light wide')+
    btn('toggle',icon(muted?'mute':'sound')+(muted?t('开启音效','Enable audio'):t('关闭音效','Mute audio')),'light wide')+
    btn('askQuit',t('退出房间','Leave room'),'text wide')+`<p class="sub" id="netStatus" role="status">${t('保持页面打开。断线后请在 90 秒内刷新重连，单机进度独立保存。','Keep this page open. If disconnected, reload within 90 seconds to reconnect. Local saves are separate.')}</p></div>`,'mini')
}
function netFinal(){
  const d=online.data,v=d.votes.includes(online.you)
  return btn('rematch',(v?t('等待好友','Waiting'):t('再来一局','Play again'))+' '+d.votes.length+'/'+d.seats,'primary',v?'disabled':'')+
   btn('quitRoom',t('退出房间','Leave room'),'light')+'</div><p id="netStatus" class="sub" role="status"></p>'
}
function closeRoomPanel(){
  if(activeView==='waiting'||activeView==='opening')return true
  if(activeView==='askQuit'){menu();return true}
  return false
}
function quitRoom(reason=''){
  const r=online
  if(!r)return
  clearTimeout(r.timer);online=null
  disconnect(r);forget(r)
  s=load();opts={...(s?.opts||defaults)}
  $('toast').hidden=true
  startPage()
  if(reason)show('closed',t('房间已关闭','Room closed'),`<p class="sub">${reason}</p>`+
    btn('online',t('重新联机','Play online'),'primary wide')+btn('close',t('返回主菜单','Main menu'),'text wide'),'mini')
}
function handleRoom(action){
  const [cmd,a,b]=action.split(':')
  if(connecting)return true
  if(!online){
    switch(cmd){
      case 'online':onlinePanel();return true
      case 'table':roomConfig[a]=+b;onlinePanel($('invite').value);return true
      case 'host':case 'join':case 'rejoin':openRoom(cmd);return true
      case 'roomLesson':beginLesson('online');return true
    }
    return false
  }
  switch(cmd){
    case 'link':case 'copy':copyRoom(+a,cmd==='link');break
    case 'askQuit':
      show('askQuit',t('退出房间？','Leave room?'),`<p class="sub">${t('退出将结束所有人的这场对局。','Leaving ends this game for everyone.')}</p>`+
       btn('close',t('继续对局','Keep playing'),'primary wide')+btn('quitRoom',t('确认退出','Leave room'),'text wide'),'mini');break
    case 'quitRoom':quitRoom();break
    case 'move':
      if(playing&&hand()&&!online.pending&&activeView==='action'){
        closePanel();submitMove(online,{op:'move',k:+a,id:+b,at:s.log.length,game:online.data.game})
      }
      break
    case 'rematch':
      if(s?.over&&!online.pending&&!online.data.votes.includes(online.you))submitMove(online,{op:'again',at:s.log.length,game:online.data.game})
      break
    case 'site':case 'advice':
      if(!online.pending)return false
      notify(t('正在同步这一步…','Syncing your move…'));break
    case 'close':case 'sound':case 'toggle':case 'menu':case 'rules':case 'journal':case 'ledger':case 'charter':case 'view':return false
  }
  return true
}

function replayTable(d){
  const {seats,rounds,seed,you,log,votes,game,count}=d
  if(![2,3].includes(seats)||![4,8,12].includes(rounds)||!Number.isInteger(seed)||!Number.isSafeInteger(game)||game<1||
     !Number.isInteger(you)||you<0||you>=seats||!Number.isInteger(count)||count<1||count>seats||
     !Array.isArray(log)||log.length>108||!Array.isArray(votes)||votes.length>seats||
     votes.some(i=>!Number.isInteger(i)||i<0||i>=seats))throw err('version')
  const board=R.fresh({seats,rounds,humans:seats,level:1},seed)
  for(const a of log)if(!Array.isArray(a)||a.length!==2||!R.play(board,a[0],a[1]))throw err('version')
  return board
}
function accept(r,d,initial=false){
  if(r!==online)return
  if(d.ended>=0)return quitRoom(t('有玩家离开了房间。','A player left this game.'))
  const last=r.data
  if(!initial&&last&&d.rev<=last.rev)return
  const board=replayTable(d)
  r.data=d;r.you=d.you;remember(r)
  if(d.count<d.seats)return waiting(r)
  const begin=!r.live||last?.game!==d.game
  r.live=true
  const previous=s
  s=board
  if(begin){
    closePanel();playing=true;root.classList.add('ingame')
    $('entry').hidden=$('title').hidden=true;$('table').hidden=false
    render(true);sound('start')
    notify(t(`你是${house(r.you)}。${hand()?'轮到你了。':'等'+house(s.turn)+'先行动。'}`,`You play ${house(r.you)}. ${hand()?'Your move.':house(s.turn)+' plays next.'}`))
  }else if(s.log.length!==previous.log.length){
    const act=s.log.at(-1),changed=s.round!==previous.round
    if(activeView==='action')closePanel()
    $('toast').hidden=true
    render(changed)
    if(['ledger','journal','charter'].includes(activeView))ledger(activeView)
    if(activeView==='profile')closePanel()
    const anchor=$('table').querySelector('[data-do="site:'+act.k+'"]')
    if(anchor&&!changed){anchor.classList.add('land');reward(act,anchor)}
    sound(act.k>=6?'sail':act.k===4?'build':'drop')
    if(changed&&!s.over)notify(label(s.round)+' · '+seasonInfo())
  }
  if(s.over){if(!previous?.over)sound('win');end()}
}
function poll(r,delay){
  if(r!==online)return
  clearTimeout(r.timer)
  if(r.busy){r.urgent=true;return}
  r.timer=setTimeout(async()=>{
    if(r!==online)return
    r.busy=true
    try{
      await syncTable(r)
      if(online!==r)return
      if(r.offline){
        r.offline=false
        if(r.live){render();notify(t('房间连接已恢复','Reconnected'))}
        else roomStatus(t('房间连接已恢复','Reconnected'))
      }
    }catch(e){
      if(online!==r)return
      if(['gone','key','wrong','version','full'].includes(e.reason))return quitRoom(msgFor(e.reason))
      r.offline=true;roomStatus(t('连接中断，正在重连…','Reconnecting…'))
    }finally{
      r.busy=false
      if(online===r){
        const urgent=r.urgent
        r.urgent=false
        poll(r,urgent?0:document.hidden?2500:r.offline?1800:r.pending?430:r.live?850:1150)
      }
    }
  },delay)
}
document.addEventListener('visibilitychange',()=>{if(online&&!document.hidden)poll(online,0)})
window.addEventListener('online',()=>{if(online)poll(online,0)})


// Reuse the arcade's two-seat relay. The host keeps one private channel
// per guest and publishes a complete move log, never seat credentials.
const transport='canal/1'
const channel=body=>request('https://iron-vow-rainfall.glitteringlatch32.chatgpt.site/api/room',{v:4,...body})
const draw=()=>crypto.getRandomValues(new Uint32Array(1))[0]
function disconnect(r){
  for(const auth of r.auth)channel({...auth,op:'leave'}).catch(()=>{})
}
async function connectTable(code,old){
  const auth=old?.auth||[],host=old?auth[0].side===0:!code
  try{
    if(!old){
      for(let i=0;i<(host?roomConfig.seats-1:1);i++){
        const x=await channel(host?{op:'create'}:{op:'join',code})
        if(!validCode(x.code)||typeof x.key!=='string')throw err('version')
        auth.push({code:x.code,key:x.key,side:host?0:1})
      }
    }
    const data=old?.data||(host?{...roomConfig,game:1,you:0,rev:1,ended:-1,seed:draw(),count:1,log:[],votes:[]} : null)
    const room={host,auth,codes:auth.map(a=>a.code),code:auth[0].code,data,peers:new Set(),last:[],stamps:[]}
    if(old){
      for(const a of auth){
        if(typeof a.key!=='string'||!validCode(a.code))throw err('key')
      }
    }
    return room
  }catch(e){
    if(!old)disconnect({auth})
    throw e
  }
}
// Only the indicated house may place a worker at this exact turn. Replaying
// the log gives each client the same inventory, legal actions and final score.
function applyRequest(r,i,m){
  const d=r.data
  if(!m||d.count!==d.seats||d.game!==m.game||d.log.length!==m.at)return
  const board=replayTable(d)
  const next={...d,rev:d.rev+1}
  if(m.op==='again'){
    if(!board.over||d.votes.includes(i))return
    next.votes=d.votes.concat(i)
    if(next.votes.length===d.seats)Object.assign(next,{seed:draw(),game:d.game+1,votes:[],log:[]})
  }else{
    if(m.op!=='move'||board.turn!==i||!R.play(board,m.k,m.id))return
    next.log=d.log.concat([[m.k,m.id]])
  }
  accept(r,next)
  poll(r,0)
}
function submitMove(r,m){
  if(r.host)return applyRequest(r,0,m)
  r.pending=m
  roomStatus(t('正在同步…','Sending…'))
  poll(r,0)
}
async function syncTable(r){
  const now=Date.now()
  const states=await Promise.all(r.auth.map(async (auth,j)=>{
    const envelope=r.host?{state:{...r.data,you:j+1}}:{input:r.pending||null}
    const packet=JSON.stringify({app:transport,stamp:now,...envelope})
    return channel({...auth,op:'sync',packet})
  }))
  if(online!==r)return
  let slow=false
  for(const [j,b] of states.entries()){
    if(!b.paired||!b.packet){
      if(!r.host&&now-r.since>18000)throw err('gone')
      continue
    }
    let m
    try{m=JSON.parse(b.packet)}catch{throw err('wrong')}
    if(!m||m.app!==transport)throw err('wrong')
    if(r.stamps[j]!==m.stamp){r.stamps[j]=m.stamp;r.last[j]=now}
    if(now-r.last[j]>10500)slow=true
    if(r.host){
      r.peers.add(j)
      if(r.peers.size+1>r.data.count){
        accept(r,{...r.data,count:r.peers.size+1,rev:r.data.rev+1})
        r.urgent=true
      }
      if(r.data.count===r.data.seats)applyRequest(r,j+1,m.input)
    }else{
      const d=m.state,old=r.data
      if(!d||!Number.isSafeInteger(d.rev)||![1,2].includes(d.you))throw err('version')
      if(old&&(d.rev<old.rev||d.game<old.game))continue
      if(old&&d.game===old.game&&(d.seats!==old.seats||d.rounds!==old.rounds||d.seed!==old.seed||
        old.log.some(([k,id],l)=>d.log?.[l]?.[0]!==k||d.log[l][1]!==id)))throw err('version')
      if(r.pending&&(d.game!==r.pending.game||d.log.length>r.pending.at||d.votes.includes(d.you)))r.pending=null
      accept(r,d)
    }
  }
  if(slow)roomStatus(t('好友暂时离线，等待重连…','Waiting for a friend to reconnect…'))
  else if(r.slow){if(r.live)render();else waiting(r)}
  r.slow=slow
}

GGB.start({
 '江南行商 · Canal Guilds | Good Game Boy':'Canal Guilds | Good Game Boy',
 '江南行商，一款水乡题材的德式桌游。派伙计采茶、织绸、烧瓷，开分号、抢船单、争三城商印。跟着新手教学上手，单机、同屏或凭六位房间码与好友联机。':'Play Canal Guilds, a worker placement game in Jiangnan. Trade tea, silk and porcelain, build branches and compete for city seals in the tutorial, solo, on one device or online with a room code.'
},init)
