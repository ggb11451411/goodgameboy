import {TOTAL,volumes,beyond,volume,isBoss,bossId,trialText,finale} from './campaign.js?v=270'
import {heroes,waters,cards,relics,suit,suits,ranks} from './cards.js?v=270'
import {foes,tales,has,heal,intent,playCard,endTurn} from './battle.js?v=270'
import {voyage,locations,options,enter,finishNode,resolve,collect,events,rest,buy,take,score,eventEffect,migrate,restartSea,enlist,pending} from './voyage.js?v=270'
import {icon as I,rose} from './symbols.js?v=270'
import {unlock,soundSetting,scene,fx} from './sound.js?v=270'

const $=q=>document.querySelector(q),bar=$('#bar'),stage=$('#stage'),sheet=$('#sheet'),content=$('#content'),game=$('#game')
const key='ggb.saltbound.v2',roman=['I','II','III','IV','V','VI','VII','VIII','IX','X']
let lang=0,s=null,user={log:[],best:0,wins:0,muted:false,music:true,seen:[],how:false},local=true
let title=true,setup=false,hero=0,mode=1,daily='',selected=-1,locked=false,picking=null,filter=0,book='cards',forgeView=false
let toastTimer,hover=-1,down=null,drag=null,lastInput=0
const t=(zh,en)=>lang?en:zh, name=x=>x[lang],desc=x=>x[lang+2],n2=n=>String(n).padStart(2,'0')
const money=v=>`<span class="coin">${I('gold')}${v}</span>`
const act=()=>s?.act||0, ongoing=()=>s&&!['won','lost'].includes(s.screen)
const resumable=()=>ongoing()||s?.screen==='lost'&&!!s.checkpoint
const region=()=>volumes[volume(s)]
const trail=()=>t('第 '+(volume(s)+1)+' 卷','VOL. '+roman[volume(s)])+' · '+name(region())+'  /  '+n2(Math.min(s.step+1,TOTAL))+' / '+TOTAL
const view=()=>setup?'setup':title?'title':s.screen
// The common GGB consent script samples this only when allowed and in focus.
window.ggbIsPlaying=()=>!!(ongoing()&&!title&&!setup&&!sheet.open&&lastInput&&performance.now()-lastInput<90000)
const btn=(a,label,cl='',disabled=false)=>`<button type="button" class="${cl}" data-a="${a}" ${disabled?'disabled':''}>${label}</button>`
const small=(a,i,l)=>`<button class="ib" data-a="${a}" title="${l}" aria-label="${l}">${I(i)}</button>`
function save(){
 try{localStorage.setItem(key,JSON.stringify({user,s}))}
 catch{if(local){local=false;notify(t('本机禁止存储，离开后进度将丢失','Storage unavailable. Progress lasts this session.'))}}
}
function restore(){
 try{
  const prev=JSON.parse(localStorage.getItem(key)||localStorage.getItem('ggb.saltbound.v1'))
  if(prev){Object.assign(user,prev.user);s=migrate(prev.s)}
 }catch{local=false}
}
function notify(msg){
 const e=$('#toast');e.textContent=msg;e.classList.add('show');clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>e.classList.remove('show'),2300)
}
function modal(heading,body,cl=''){
 sheet.className=cl;content.innerHTML=`<div class="mHead"><h2>${heading}</h2>${small('close','close',t('关闭','Close'))}</div><div class="mBody">${body}</div>`
 if(!sheet.open)sheet.showModal()
 content.scrollTop=0
}
function close(){if(sheet.open)sheet.close();picking=null}
function ending(){
 if(!s||!['won','lost'].includes(s.screen)||s.recorded)return
 s.recorded=true
 user.log.unshift({hero:s.hero,mode:s.mode,score:score(s),won:s.screen==='won',daily:s.daily,steps:s.step,total:TOTAL,enemy:s.b?.id,seed:s.seed})
 user.log=user.log.slice(0,18);user.best=Math.max(score(s),user.best);if(s.screen==='won')user.wins++
}
function paint(keep=false){
 ending();save();selected=hover=-1
 const old=stage.scrollTop,v=view(),main=title||setup
 game.dataset.view=v;game.dataset.act=main?0:act()%3
 const vol=main?0:volume(s)
 game.style.setProperty('--seay',vol?((vol-1)%3)*50+'%':main?'0%':(act()%3)*50+'%')
 game.style.setProperty('--water',vol?'url(charts'+Math.ceil(vol/3)+'.webp)':'url(waters.webp)')
 if(vol)game.style.setProperty('--tint',volumes[vol][4]);else game.style.removeProperty('--tint')
 game.dataset.mood=vol?(act()%3):0
 game.dataset.form=v==='battle'&&s.b.id===44?s.b.form+1:0
 game.classList.toggle('bossFight',v==='battle'&&isBoss(s.b.id))
 scene(v==='battle'&&isBoss(s.b.id)?'boss':v,vol,Number(game.dataset.form))
 bar.innerHTML=`${main?(setup?btn('title',I('home')+t('返回','Back'),'flat'):`<a href="/#games" class="flat lobby">${I('home')}<b>GGB</b><span>${t('游戏大厅','Arcade')}</span></a>`):
 `${small('pause','menu',t('菜单','Menu'))}<button data-a="route" class="flat chapter">${I('chart')}<b>${n2(Math.min(TOTAL,s.step+1))} / ${TOTAL}</b><span>${name(waters[act()])}</span></button>
 <span class="flex"></span><span class="health">${I('hp')}${s.hp}<small>/${s.max}</small></span>${money(s.gold)}
 ${btn('deck',I('deck')+s.deck.length,'flat pack')}${btn('relics',I('chest')+(s.relics.length+pending(s)),'flat pack')}`}
 ${main?'<span class="flex"></span>':''}
 ${main?btn('lang',t('EN','中文'),'ib language'):''}
 ${small('mute',user.muted?'mute':'sound',t('切换声音','Toggle audio'))}
 ${small('help','help',t('航海手册','How to play'))}`
 const pages={title:home,setup:choose,map:chartPage,battle:combat,reward:rewardPage,port:market,haven:haven,event:eventPage,chest:treasure,landfall:landfall,charter:charter,lost:result,won:result}
 stage.innerHTML=pages[v]();stage.scrollTop=keep?old:0
 if(v==='battle'){fitBadges();updatePreview()}
}
function sprite(set,id,size,cl=''){
 const x=id%size*100/(size-1),y=Math.floor(id/size)*100/(size-1)
 return `<span aria-hidden="true" class="sprite ${set} ${cl}" style="--n:${size};--x:${x}%;--y:${y}%"></span>`
}
const portrait=(id,cl='')=>sprite('captains',id,3,cl)
const sea=(id,cl='')=>sprite('sea',id,4,cl)
const foeArt=(id,cl='')=>id<12?sea(id,cl):id<18?portrait(id>=15?id-12:id-6,cl):id<45?sprite('wardens'+(1+Math.floor((id-18)/9)),(id-18)%9,3,cl):sprite('outriders',id-45,4,cl)
const suitArt=(id,cl='')=>sprite('deck'+(1+Math.floor(id%48/16)),id%16,4,cl)
function card(id,action='',cl='',dis=false){
 const c=cards[id],rare=c.rare,u=id>=48
 return `<button class="card ${cl} r${rare} ${u?'forged':''}" ${action?'data-a="'+action+'"':'tabindex="-1"'} data-card="${id}" ${dis?'disabled':''}>
 <span class="illustration">${suitArt(id)}<span class="cost">${c.cost}</span>${c.once?`<i class="once">${t('限','1×')}</i>`:''}</span>
 <span class="paper"><strong>${name(c.name)}${u?'+':''}</strong><span>${name(c.desc)}</span></span>
 <i class="grade"></i></button>`
}
function home(){
 const cont=resumable()
 return `<section class="splash">
 <div class="overline"><i></i>${I('compass')}<i></i></div>
 <h1>${t('雾海牌局','Saltbound')}</h1>
 <div class="subtitle">${t('S A L T B O U N D','A VOYAGE IN CARDS')}</div>
 <div class="motif"><i></i><b></b><i></i></div>
 <div class="homeMenu">
 ${cont?btn('resume',I('ship')+`<span>${s.screen==='lost'?t('重返海域','Retry sea'):t('继续航行','Continue')}<small>${name(heroes[s.hero])} · ${name(waters[s.act])} ${(s.screen==='lost'?s.checkpoint.state.step:s.step)+1}/${TOTAL}</small></span>`+I('next'),'primary long'):''}
 ${btn('new',I(cont?'plus':'ship')+`<span>${t(cont?'新航程':'开始航行',cont?'New voyage':'Set sail')}</span>`+I('next'),(cont?'secondary':'primary')+' long')}
 <div class="pair">${btn('daily',I('sun')+t('每日航线','Daily sail'))}${btn('book',I('book')+t('航海日志','Logbook'))}</div>
 </div></section>
 <div class="folio"><span>${t('十卷远航  ·  270 个航点','10 VOLUMES  ·  270 STOPS')}</span><i></i><span>GGB &nbsp; / &nbsp; II</span></div>`
}
const heading=(k,h,small='')=>`<div class="heading"><div class="eyebrow">${k}</div><h2>${h}</h2>${small?'<p>'+small+'</p>':''}</div>`
function choose(){
 const presets=[t('额外 12 生命，每战后恢复 3 生命，适合初航。','+12 HP, heal 3 after battles. A forgiving first trip.'),t('标准航程。每过 3 回合，敌人增加 2 火力。','Standard voyage. Enemies gain 2 power every 3 turns.'),t('敌人生命和伤害更高，每 3 回合增加 3 火力。','Stronger enemies with +3 power every 3 turns.')]
 return `<section class="page embark">
 ${heading(daily?t('每日航线','DAILY VOYAGE')+' · '+daily:t('10 卷  ·  30 片海域  ·  270 站','10 VOLUMES  ·  30 SEAS  ·  270 STOPS'),daily?t('今日掌舵者','Captain of the day'):t('选择船长','Choose your captain'))}
 <div class="heroGrid">${heroes.map((h,i)=>btn('captain:'+i,portrait(i)+`<div><h3>${name(h)}<small>${I('hp')}${h[4]+(mode===0?12:0)}</small></h3><p>${desc(h)}</p></div><i>${I('check')}</i>`,'hero '+(i===hero?'chosen':''),!!daily&&i!==hero)).join('')}</div>
 <div class="segments">${ranks.map((r,i)=>btn('mode:'+i,name(r),mode===i?'active':'',!!daily&&mode!==i)).join('')}</div>
 <p class="hint">${daily?t('全球同日使用相同船长、难度和种子。','Same captain, difficulty and seed worldwide today.'):presets[mode]}</p>
 <div class="pair foot">${btn('starter',I('deck')+t('初始牌组','Starter deck'))}${btn('start',t('启航','Embark')+I('next'),'primary')}</div>
 </section>`
}
const island=`<svg class="coast" preserveAspectRatio="none" viewBox="0 0 900 360"><defs>
 <pattern id="rhumb" width="50" height="50" patternUnits="userSpaceOnUse"><path stroke="#98bbad" opacity=".12" d="M0 50V0H50" fill="none"/></pattern>
 <g id="land"><path d="M-20 -10H310L284 8 261 12 247 25 231 26 219 31 190 21 156 27 132 21 108 36 103 55 87 61 90 77 80 86 66 82 60 93 37 88 34 109 13 115 26 137 14 152 10 173 -10 192Z"/><path d="M126 64l13-15 21 2 6 6-25 12zm-67 52 12 5-12 18-5-6z"/></g></defs>
 <rect width="100%" height="100%" fill="url(#rhumb)"/>
 <g stroke="#d2b572" opacity=".23" fill="none"><path d="M32 0l868 260M0 180l830 180M190 360 900 40M810 0 0 253M0 345 760 0M50 0l350 360M445 0l455 360"/></g>
 ${['','translate(900 360) rotate(180)','translate(900 0) scale(-.56 .55)','translate(0 360) scale(.64 -.62)'].map(x=>`<g transform="${x}" stroke-linejoin="round"><use href="#land" fill="none" stroke="#87a899" stroke-width="22" opacity=".09"/><use href="#land" fill="none" stroke="#87a899" stroke-width="10" opacity=".18"/><use href="#land" fill="#314c44" stroke="#9e966e" opacity=".7"/></g>`).join('')}
 </svg>`
const nodeName=n=>['fight','elite','boss'].includes(n.kind)?name(foes[n.id]):name(locations[n.kind])
function mapDrawing(readonly=false){
 const base=s.act*9,rows=s.route.slice(base,base+9),enabled=options(s)
 const pos=n=>[6.4+(n.step-base)*10.9,18+32*n.lane+Math.sin(n.step*13+n.lane*2+s.seed)*4.2]
 let links='',nodes=''
 for(const row of rows)for(const n of row){
  if(!n)continue
  const [x,y]=pos(n),done=s.path[n.step]?.lane===n.lane,av=enabled.includes(n)&&!s.node,cl=av?'ready':done?'done':n.step<s.step?'behind':''
  for(const prev of rows[n.step-base-1]||[]){
   if(!prev||Math.abs(n.lane-prev.lane)>1)continue
   const [x0,y0]=pos(prev)
   links+=`<line x1="${x0}%" y1="${y0}%" x2="${x}%" y2="${y}%" class="${s.path[prev.step]?.lane===prev.lane&&(done||av)?'sailed':''}"/>`
  }
  nodes+=`<button type="button" class="node ${cl} ${n.kind}" style="left:${x}%;top:${y}%" aria-label="${nodeName(n)}" title="${nodeName(n)}" ${av&&!readonly?'data-a="enter:'+n.lane+'"':'disabled'}>${I(done?'check':n.kind)}</button>`
 }
 return `<div class="parchment">${island}${rose}<svg class="routes">${links}</svg>${nodes}</div>`
}
const hints=()=>({fight:t('胜利后选牌、拿金币','Cards and coin'),elite:t('强敌 · 额外遗物','Hard fight · Relic'),boss:t('守海者 · 击败它','Guardian of the sea'),port:t('购牌、精简、修理','Trade and refit'),haven:t('恢复生命或强化','Heal or forge'),event:t('风险与机遇','A difficult choice'),chest:t('挑选一件遗物','Choose a relic')})
function chartPage(){
 const choices=options(s),first=s.step===0
 return `<section class="page chart">
 ${heading(trail(),name(waters[s.act]))}
 ${mapDrawing()}
 <p class="hint">${first?t('点亮的航点可以前往。赢下第一场海战，航线就会分岔。','Sail to a lit port. Your route splits after the first battle.'):volume(s)?desc(region()):t('选择下一站，同一列只能前往一处。','Choose one stop in the next column.')}</p>
 <div class="choices">${choices.map(n=>btn('enter:'+n.lane,`${I(n.kind)}<span><strong>${nodeName(n)}</strong><small>${hints()[n.kind]}</small></span>${I('next')}`,'choice '+n.kind)).join('')}</div>
 </section>`
}

function rule(m){
 let b=s.b
 if(m.task){
  const left=m.task==='damage'?Math.max(0,m.n-b.before+b.hp):m.task==='hits'?Math.max(0,m.n-(b.hits||0)):0
  let tip=m.task==='damage'?t('再打掉 '+left+' 生命','Deal '+left+' more HP'):m.task==='hits'?t('再命中 '+left+' 次',left+' more hits'):name(trialText(m))
  return m.canceled?'✓ '+name(trialText(m)):tip+t('打断',' to stop')
 }
 if(m.canceled)return t('已打断！','Interrupted!')
 if(m.stop)return t('再打掉 '+Math.max(0,m.stop-b.before+b.hp)+' 生命打断','Deal '+Math.max(0,m.stop-b.before+b.hp)+' more HP to stop')
 if(m.echo)return t('本回合双倍可打断','Echo now to stop')
 if(m.royal)return b.guard?t('破甲使伤害减半','Break armor to halve'):t('已破甲 · 伤害减半','Armor broken · ½ damage')
 return [m.guard&&t('护甲 +','Armor +')+m.guard,m.rage&&t('火力 +','Power +')+m.rage,m.heal&&t('恢复 ','Heal ')+m.heal,m.fog&&t('少抽 1 张','Draw −1'),m.cleanse&&t('清除一半毒','Halve poison'),m.theft&&t('偷取 8 金','Steal 8')].filter(Boolean).join(' · ')
}
function statuses(rival){
 const b=s.b
 return (rival?[
  ['poison','毒','Poison'],['mark','标记','Mark'],['weak','虚弱','Weak'],['rage','火力','Power']
 ]:[['power','火力','Power'],['thorns','反伤','Thorns'],['fort','堡垒','Fort'],['moon','暗月','Moon'],['coat','淬毒','Coat'],['keep','留甲','Keep'],['next','蓄能','Charge'],['light','引航','Draw'],['wing','庇护','Wings'],['flag','黑旗','Flag'],['sun','日轮','Sun']]).filter(([k])=>b[k]>0)
}
function fitBadges(){
 if(!s||view()!=='battle')return
 for(const el of stage.querySelectorAll('.badges')){
  const attrs=statuses(el.closest('.foe')),more=el.querySelector('i')
  let n=Math.min(3,attrs.length)
  for(const item of el.querySelectorAll('span'))item.hidden=false
  more.textContent=attrs.length>n?'+'+(attrs.length-n):''
  while(n>1&&el.scrollWidth>el.clientWidth+1){
   el.children[--n].hidden=true
   more.textContent='+'+(attrs.length-n)
  }
 }
}
addEventListener('resize',fitBadges)
function fighter(rival){
 const b=s.b,hp=rival?b.hp:s.hp,max=rival?b.max:s.max,guard=rival?b.guard:b.block,attrs=statuses(rival)
 return `<button class="fighter ${rival?'foe':'self'}" data-a="${rival?'enemy':'player'}">
 <span class="frame">${rival?foeArt(b.id):portrait(s.hero)}<i></i><span class="armor">${I('block')}<b>${guard}</b></span></span>
 <strong>${rival?name(foes[b.id]):name(heroes[s.hero])}${rival&&b.id===44?' '+roman[b.form]:rival&&b.phase?' II':''}</strong>
 <span class="life"><i style="width:${100*hp/max}%"></i><b>${hp} / ${max}</b></span>
 <span class="badges">${attrs.slice(0,3).map(([k,z,e])=>`<span class="${k}">${t(z,e)} ${k==='poison'&&b.venomLimit&&b.poison>b.venomLimit?b.venomLimit+'↑':b[k]}</span>`).join('')}<i></i></span>
 </button>`
}
function combat(){
 const b=s.b,m=intent(s),ready=b.tide===4
 return `<section class="battle">
 <div class="duel">
 ${fighter(false)}
 <div class="face">
 <div class="round">${b.id===44?(b.form+1)+'/3 · ':''}${t('回合','TURN')} ${n2(b.turn)}</div>
 <button class="intent ${m.d?'attack':''}" data-a="enemy">
 <span>${t('敌方意图','INTENT')}</span>
 <strong>${name(m.name)}</strong>
 <b>${m.d?I('fight')+m.d+(m.h>1?' × '+m.h:''):m.canceled?I('check'):I('helm')}</b>
 <small>${rule(m)}</small></button>
 <div class="forecast"></div>
 </div>
 ${fighter(true)}
 </div>
 <div class="console">
 <span class="energy">${I('en')}<b>${b.en}</b><small>${t('能量','Energy')}</small></span>
 <button data-a="tide" class="tide ${ready?'high':''}">${I('wave')}<span>${[0,1,2,3,4].map(i=>`<i class="${i<b.tide?'full':i===b.tide?'on':''}"></i>`).join('')}</span><b>${ready?t('本张双倍','ECHO NOW'):t('第 5 张双倍','5th echoes')}</b></button>
 ${btn('end',t('结束回合','End turn')+I('next'),'end '+(b.played>=12||!b.hand.some(id=>cards[id].cost<=b.en)?'primary':''))}
 </div>
 <div class="hand len${b.hand.length}">${b.hand.map((id,i)=>card(id,'play:'+i,'held '+(cards[id].cost>b.en||b.played>=12?'expensive':''))).join('')||`<p class="hint">${t('手牌已空，请结束回合。','No cards left. End your turn.')}</p>`}</div>
 <div class="tools">${btn('draw',I('deck')+t('抽牌堆','Draw')+' '+b.draw.length,'flat')}<span class="prompt"></span>${btn('discard',t('弃牌堆','Discard')+' '+b.discard.length+I('deck'),'flat')}</div>
 </section>`
}
function updatePreview(){
 if(view()!=='battle')return
 const b=s.b,i=selected>=0?selected:hover,m=intent(s),pred=Math.max(0,m.total-b.block),lethal=Math.min(b.poison,b.venomLimit??999)>=b.hp
 const line=$('.prompt'),report=$('.forecast')
 report.innerHTML=lethal?t('毒发致命','Lethal poison'):m.d?`<span class="${pred?'warn':'good'}">${pred?t('预计失血 ','Lose ')+pred+(lang?' HP':''):t('完全格挡','Blocked')}</span>`:''
 stage.querySelectorAll('.held').forEach((el,j)=>el.classList.toggle('selected',selected===j))
 if(b.played>=12){line.textContent=t('本回合已出 12 张，请结束回合','12 cards played. End turn.');return}
 if(i>=0&&b.hand[i]!=null){
  const id=b.hand[i],c=cards[id]
  if(c.cost>b.en){line.textContent=t('能量不足','Not enough energy');return}
  const test={...s,relics:[...s.relics],b:JSON.parse(JSON.stringify(b))}
  const r=playCard(test,i)
  const result=[b.hp>test.b.hp?t('敌人 −','Foe −')+(b.hp-test.b.hp)+' HP':'',b.guard>test.b.guard?t('破甲 ','Strip ')+(b.guard-test.b.guard):'',r.heal?t('自身 ','Self ')+(r.heal>0?'+':'')+r.heal+' HP':'',r.block?'+'+r.block+t(' 甲',' armor'):'',r.tox?'+'+r.tox+t(' 毒',' poison'):''].filter(Boolean).join(' · ')
  line.innerHTML=selected>=0?btn('cast',t('打出','Play')+' '+(result||name(c.name)),'cast primary'):result||name(c.desc)
 }else{
  const none=!b.hand.some(id=>cards[id].cost<=b.en)
  line.textContent=none?t('可结束回合','Ready to end turn'):matchMedia('(pointer:coarse)').matches?t('点选再点出牌，或向上拖动','Tap twice or drag up'):t('点击或按 1–7 出牌 · 空格结束回合','Click or press 1–7 to play · Space ends turn')
 }
}
function rewardPage(){
 const w=s.win
 return `<section class="page reward">
 ${heading(w.special?t('来自深处的礼物','GIFT FROM THE DEEP'):t('海战胜利','VICTORY')+'  ·  '+name(foes[s.b.id]),t('挑选一张牌','Choose a card'))}
 ${w.special?'':`<div class="grants">${money('+'+w.gold)}${w.heal?'<span class="health">'+I('hp')+'+'+w.heal+'</span>':''}${w.item!=null?btn('relics',I('chest')+name(relics[w.item]),'flat'):''}</div>`}
 <div class="spread">${w.offers.map((id,i)=>card(id,'take:'+i)).join('')}</div>
 ${btn('take:-1',t('跳过，获得 ','Skip for ')+money(15),'secondary')}
 </section>`
}
function trinket(id){
 const r=relics[id]
 return suitArt(r[4],'relicArt')+`<span><strong>${name(r)}</strong><small>${desc(r)}</small></span>`
}
function treasure(){
 const supplies=s.items.some(x=>x>=47)
 return `<section class="page narrow">${heading(t('打捞上岸','SALVAGE'),supplies?t('选择战利品','Choose your spoils'):t('选择一件遗物','Choose a relic'),supplies?t('补给在下一场战斗自动使用，同类每战消耗一份。','Supplies are used automatically, one of each per battle.'):t('效果持续到本次航程结束。','Lasts for the rest of this voyage.'))}
 <div class="relicList">${s.items.map((id,i)=>btn('collect:'+i,trinket(id)+I('next'),'relic')).join('')||btn('collect:0',t('收下 45 金币','Take 45 gold'),'primary')}</div></section>`
}
const taskName=k=>({cut:t('移除一张牌','Remove a card'),forge:t('强化一张牌','Forge a card'),copy:t('复制一张牌','Copy a card'),heal:t('恢复 18 生命','Heal 18 HP')})[k]
const possible=k=>!(k==='cut'&&s.deck.length<=5||k==='forge'&&!s.deck.some(x=>x<48)||k==='heal'&&s.hp===s.max)
function market(){
 return `<section class="page market">
 ${heading(t('自由港','FREE PORT'),t('夜潮黑市','Night Market'))}
 <div class="stock">
 <div class="spread">${s.shop.slice(0,3).map(({n,sold,p},i)=>`<div>${card(n,'buy:'+i,'',sold)}${btn('buy:'+i,sold?t('已售','Sold'):money(p),'quote',sold||s.gold<p)}</div>`).join('')}</div>
 <div class="wares">${s.shop.map(({k,sold,p,n},i)=>i<3?'':btn('buy:'+i,(k==='relic'?trinket(n):taskName(k))+(sold?I('check'):money(p)),k==='relic'?'relic':'service',sold||!possible(k)||p>s.gold)).join('')}</div></div>
 ${btn('leave',t('离开黑市','Leave market')+I('next'),'primary')}</section>`
}
function illustrated(pic,k,h,body,actions){
 return `<section class="page"><div class="story">${pic}<div>${heading(k,h,body)}<div class="stack">${actions}</div></div></div></section>`
}
function haven(){
 return illustrated(sea(13),t('灯塔','LIGHTHOUSE'),t('靠岸休整','Safe harbor'),t('灯芯只够亮一晚。你可以休息，也可以去铁匠铺。','Oil for one night. Spend it at the inn or at the forge.'),
 btn('rest',I('hp')+t('恢复生命','Rest')+`<small>+${Math.min(s.max-s.hp,rest(s))} HP</small>`,'secondary',s.hp>=s.max)+btn('forge',I('plus')+taskName('forge'),'primary',!possible('forge'))+btn('leave',t('继续航行','Sail on'),'flat'))
}
function eventLine(f){
 return [f.supply?name(relics[f.supply]):'',f.heal?t('生命 +','HP +')+f.heal:'',f.hurt?t('生命 −','HP −')+f.hurt:'',f.pay?money('−'+f.pay):'',f.gold?money('+'+f.gold):'',f.relic?t('遗物','Relic'):'',f.rare?t('稀有牌三选一','Rare draft'):'',f.max?t('生命上限 +','Max HP +')+f.max:'',f.forge?taskName('forge'):''].filter(Boolean).join(' · ')
}
function eventPage(){
 const e=events[s.event]
 return illustrated(e[4]<0?foeArt(-e[4]):sea(e[4]),t('海上奇遇','ENCOUNTER'),name(e),desc(e),e[5].map(([z,en,f],i)=>btn('event:'+i,t(z,en)+'<small>'+eventLine(f)+'</small>','secondary',f.hurt>=s.hp||f.pay>s.gold||(!f.gold&&!possible(Object.keys(f)[0])))).join('')+btn('leave',t('不作停留','Pass by'),'flat'))
}
function charter(){
 const v=volume(s),base=20+(v-1)*3
 return `<section class="page narrow charter">
 ${heading(t('第 '+(v+1)+' 卷  ·  远航特权','VOL. '+roman[v]+'  ·  CHARTER'),name(region()),name(beyond[s.act-3][2]))}
 <div class="regional">${I('compass')}${desc(region())}</div>
 <p class="hint">${(s.hero===1?t('完全格挡额外反伤 '+(2*v+4)+'。','Block a hit fully to reflect '+(2*v+4)+'. '):'')+t('选择一项特权，持续至第 270 站。','Choose one permanent bonus for the rest of your journey.')}</p>
 <div class="relicList">${[0,1,2].map(n=>btn('enlist:'+n,trinket(base+n)+I('next'),'relic')).join('')}</div></section>`
}
function landfall(){
 const lines=[null,t('灯盏在身后熄灭。沉船间，早已死去的舰队正在升帆。','The lantern fades. Between half-sunken hulls a dead fleet raises sail.'),t('沉冠落海，血月升起。你终于听清鲸歌里藏着的求救声。','A crown sinks, a red moon rises. Inside the whale song you hear a cry for help.')]
 const story=act()>=3?name(beyond[act()-3][2]):lines[act()]
 return illustrated(act()>=3?foeArt(bossId(act())):sea(s.act===1?6:15),trail(),name(waters[s.act]),story,`<p>${t('已抵达存档点。生命 ','Checkpoint reached. HP ')}${s.hp} / ${s.max}</p>`+btn('leave',t('继续航行','Sail onward')+I('next'),'primary'))
}
function atlas(){
 let v=volume(s)
 const pages=volumes.map((x,i)=>{
  const n=Math.min(27,Math.max(0,s.step-i*27))
  return `<div class="worldRow ${i===v?'here':''} ${n===27?'past':''}">${foeArt(17+3*i,'tiny')}<span><strong>${roman[i]} · ${name(x)}</strong><small>${waters.slice(i*3,i*3+3).map(name).join(' · ')}</small></span><b>${n}/27</b></div>`
 })
 modal(t('十卷海图','World chart')+' · '+s.step+'/'+TOTAL,`<div class="atlas">${pages.join('')}</div>`+btn('route',I('chart')+t('当前海域','Local chart'),'secondary'),'wide')
}
function result(){
 const won=s.screen==='won',last=won?[t('日冕落海。你砍断最后一根金线，失踪的船队跟着红帆穿过晨雾。','The crown sinks. You cut the final thread. The lost fleet follows your red sail through the dawn.'),t('你在王座下敲响潜钟。三十片海域的船钟同时回应。每个亡魂都找到了回家的船。','You ring the bell beneath the throne. Thirty seas answer. Every lost soul has a ship home.'),t('你唱完古鲸遗失的最后一节歌。王座在潮声中瓦解，十卷海图上第一次出现了陆地。','You sing the whale’s last verse. The throne dissolves in the surf and land appears on all ten charts.')][s.hero]:t('止步于','Lost to ')+' '+name(foes[s.b.id])+' · '+name(waters[s.act])
 return illustrated(won?portrait(s.hero):foeArt(s.b.id),name(ranks[s.mode])+'  ·  '+(s.daily||name(region())),won?t('十卷归航','Homeward'):t('长眠深海','Lost at sea'),last,
 `<div class="records"><span><b>${s.step}/${TOTAL}</b>${t('航点','Stops')}</span><span><b>${s.echoes}</b>${t('双倍','Echoes')}</span><span><b>${score(s)}</b>${t('得分','Score')}</span></div>`+(!won&&s.checkpoint?btn('restart',t('从第 '+(s.checkpoint.state.step+1)+' 站重试','Retry from stop '+(s.checkpoint.state.step+1)),'primary'):'')+btn('retry',t('从第 1 站重开','Restart at stop 1'),won?'primary':'secondary')+btn('title',t('回到标题','Main menu'),'flat'))
}

function details(rows){
 return '<div class="details">'+rows.map(([h,d])=>`<div><strong>${h}</strong><p>${d}</p></div>`).join('')+'</div>'
}
function help(){
 modal(t('航海手册','Sailing guide'),details([
 [t('十卷远航','Ten volumes'),t('10 卷共 30 片海域、270 个航点。每 9 站迎战首领，换海域时恢复 28% 生命。点上方航点数字查看海图。','10 volumes, 30 seas, 270 stops. A boss every 9 stops. Heal 28% on entering a new sea. Tap the stop counter for your charts.')],
 [t('海域存档点','Checkpoints'),t('战败可以从本海域起点重试。牌组、金币、遗物会恢复到刚进入海域时的状态。','After defeat, retry from the start of this sea with your previous deck, gold and relics.')],
 [t('特权与补给','Charters and supplies'),t('从第 2 卷起，每卷选择一项长期特权。普通遗物收集完后可领补给，每战自动消耗每类各一份。点头像查看本卷规则。','From volume 2, choose a lasting bonus each volume. After the relic pool runs out, supplies are used once per type per fight. Tap a portrait to see local rules.')],
 [t('打断与终局','Interrupts and the finale'),t('结束回合时满足招式下方条件可打断它。第 2 卷起，未打断会让敌人清除一半毒。最终首领有三条独立血条，换阶段时你恢复 12 生命、重新抽牌，敌人毒层减半。','Meet the shown condition at turn end to interrupt. From volume 2, missed interrupts halve poison. The final foe has three life bars. Each transition heals you 12, redraws your hand and halves enemy poison.')],
 [t('先看敌方意图','Read intent first'),t('中间是本回合敌人要做的事。每回合基础抽 5 张、3 能量，左上角数字是费用。打空敌人生命即可获胜。','The center shows the enemy’s next action. Start turns with 5 cards and 3 energy. Pay the top-left cost. Reduce enemy HP to zero.')],
 [t('第 5 张双倍','Every 5th card echoes'),t('进度跨回合保留。打出第 5 张只付一次能量，所有效果执行两次，包括失去生命。每场重新计数。','Tide carries between turns. Every fifth card resolves twice for one energy cost, including HP loss. Resets each battle.')],
 [t('护甲与伤害','Armor and damage'),t('护甲先吸收伤害，己方剩余护甲在回合交替时清空，敌甲保留至下次敌人行动前。火力增加每击伤害，反伤在每次挨打时直接扣敌人生命。','Armor absorbs damage and expires after the opponent acts. Power adds damage per hit. Thorns hurt the attacker on each hit, even when blocked.')],
 [t('毒、标记、虚弱','Poison, mark, weaken'),t('敌人行动前损失等于毒层的生命，再减 1 层毒。第 2 卷起首领单次毒发上限为该阶段最大生命的 25%（向上取整）。标记让攻击增伤 50%，虚弱让敌人攻击降低 30%（四舍五入，最低 1）。持续回合包括当前回合。','Poison bypasses armor before the enemy acts, then drops by 1. From volume 2 each boss takes up to 25% of phase HP per tick (rounded up). Mark boosts hits by 50%. Weak reduces attacks by 30% (rounded, minimum 1). Counts include this turn.')],
 [t('抽牌、弃牌和限用','Draw, discard and one-use'),t('结束回合弃掉手牌。抽空牌库会洗回弃牌。手牌上限 7 张，每回合至多打 12 张。带「限」的牌每战用一次，带 + 的牌已经强化。','Discard your hand at turn end. An empty deck reshuffles discards. Hold up to 7 cards. Play up to 12 per turn. A 1× card is spent for this fight. A + card is forged.')],
 [t('操作与存档','Controls and saves'),t('触屏点选后再点一次或上拖。鼠标点击直接出牌。键盘 1–7 出牌，空格结束回合。点击双方头像查看状态。进度保存在本浏览器。','Tap a card twice or drag it up. Click or use 1–7 to play, Space to end turn. Inspect portraits for statuses. This browser holds one autosave.')],
 [t('航海得分','Voyage score'),t('航点 30，胜场 50，精英额外 100，每次双倍 5，通关 1000，另加剩余生命。','30 per stop, 50 per victory, 100 extra per elite, 5 per echo, 1000 for clearing plus remaining HP.')]
 ])+btn('close',t('知道了','Got it'),'primary'))
}
function info(who){
 const b=s.b,isEnemy=who==='enemy',a=isEnemy?foes[b.id]:heroes[s.hero],m=intent(s)
 const rows=[[isEnemy?t('海怪志','Bestiary'):t('船长特性','Captain trait'),isEnemy?name(tales[b.id]):desc(a)]]
 if(isEnemy){
  rows.push([name(m.name),[m.d?m.d+' × '+m.h+' HP':'',rule(m)].filter(Boolean).join(' · ')])
  if(s.mode)rows.push([name(ranks[s.mode]),t('每 3 回合，敌人增加 ','Every 3 turns, enemy power increases by ')+(s.mode+1)])
 }
 if(volume(s)){
  rows.push([name(region()),desc(region())])
  if(!isEnemy&&s.hero===1)rows.push([t('深潜反震','Hull shock'),t('额外保留 '+volume(s)+' 甲。完全格挡每击额外反伤 ','Keep '+volume(s)+' extra armor. Each fully blocked hit reflects ')+(4+2*volume(s))])
  if(isEnemy&&b.venomLimit)rows.push([t('毒伤上限','Poison damage cap'),t('每回合最多 ','At most ')+b.venomLimit+t(' 点，毒层仍可累积。',' each turn. Stacks still accrue.')])
  if(isEnemy&&m.task)rows.push([t('失手惩罚','Missed interrupt'),t('清除敌人一半毒层。','Half of the enemy’s poison is removed.')])
 }
 if(isEnemy&&isBoss(b.id)&&b.id>=18)rows.push([t('打断条件','Interrupts'),(b.id===44?finale.flat():a[3]).filter(m=>m.task).map(m=>name(m.name)+' · '+name(trialText(m))).join(' / ')])
 rows.push(...statuses(isEnemy).map(([k,z,e])=>[t(z,e),b[k]]))
 modal(name(a),details(rows)+btn('help',I('help')+t('状态说明','Rules'),'secondary'))
}
function gallery(list,action='inspect',deckMode=false){
 return `<div class="gallery">${list.map((id,i)=>card(id,action+':'+(deckMode?i:id),'',action==='chooseCard'&&picking?.type==='forge'&&id>=48)).join('')}</div>`
}
function showDeck(type){
 let list,what,extra=''
 if(type==='discard'){
  list=s.b.discard;what=t('弃牌堆','Discard pile')
  if(s.b.spent.length)extra='<h3>'+t('本场已用尽','Spent')+'</h3>'+gallery(s.b.spent)
 }else if(type==='draw'){list=s.b.draw.slice().sort((a,b)=>a-b);what=t('抽牌堆 · 顺序隐藏','Draw · order hidden')}
 else if(type==='starter'){list=heroes[hero][5];what=name(heroes[hero])}
 else{list=s.deck;what=t('我的牌组','My deck')}
 modal(what+' · '+list.length,gallery(list)+extra,'wide')
}
function journal(){
 const labels={cards:t('卡牌','Cards'),items:t('遗物','Relics'),foes:t('海怪','Bestiary'),log:t('战绩','Records')}
 let body=`<div class="segments tabs">${Object.keys(labels).map(k=>btn('tab:'+k,labels[k],book===k?'active':'')).join('')}</div>`
 if(book==='cards')body+=`<div class="filter">${suits.map((x,i)=>btn('filter:'+i,name(x),filter===i?'highlight':'flat')).join('')+btn('plus',t('强化','Forged')+' +',forgeView?'highlight':'flat')}</div>`+gallery(Array.from({length:12},(_,i)=>Math.floor(i/4)*16+filter*4+i%4+(forgeView?48:0)))
 if(book==='items')body+=`<div class="collection">${relics.map((_,i)=>`<div class="relic">${trinket(i)}</div>`).join('')}</div>`
 if(book==='foes')body+=`<div class="collection">${foes.map((x,i)=>`<div class="relic">${foeArt(i,'relicArt')}<span><strong>${name(x)}</strong><small>${name(tales[i])}</small></span></div>`).join('')}</div>`
 if(book==='log')body+=`<p>${t('通关次数 ','Victories ')}${user.wins} &nbsp; · &nbsp; ${t('最高分 ','Best ')}${user.best}</p>`+user.log.map(x=>`<div class="logline">${portrait(x.hero,'tiny')}<span>${name(heroes[x.hero])} · ${name(ranks[x.mode])}<small>${x.daily||('#'+x.seed)} · ${x.steps}/${x.total||27}</small></span><b>${x.won?I('medal'):''} ${x.score}</b></div>`).join('')
 modal(t('航海日志','Logbook'),body,'wide')
}
function selectCard(type,src,index){
 if(!possible(type))return
 picking={type,src,index}
 modal(taskName(type),`<p>${t('选择后可以确认操作。','Choose a card to review.')}</p>`+gallery(s.deck,'chooseCard',true),'wide')
}
function pickConfirm(i){
 const {type}=picking;picking.card=i
 const id=s.deck[i]
 modal(taskName(type),`<div class="compare">${card(id)}${type==='forge'?I('next')+card(id+48):''}</div><div class="pair">${btn('repick',t('重选','Back'))}${btn('confirm',t('确认','Confirm'),'primary')}</div>`)
}
function confirmPick(){
 const {type,src,index,card:i}=picking
 if(src==='port')buy(s,index)
 if(type==='cut')s.deck.splice(i,1)
 if(type==='forge'&&s.deck[i]<48)s.deck[i]+=48
 if(type==='copy')s.deck.push(s.deck[i])
 if(src!=='port')finishNode(s)
 close();fx('shop');paint()
}
function settings(){
 modal(t('航行暂停','Paused'),`<div class="stack">
 ${btn('resume',I('play')+t('继续','Resume'),'primary')}
 ${btn('music',I('sound')+t('背景音乐','Music')+' · '+(user.music?t('开','On'):t('关','Off')))}
 ${btn('title',I('home')+t('回到标题','Main menu'))}
 <a class="secondary" href="/#games">GGB &nbsp; · &nbsp; ${t('游戏大厅','Arcade')}</a>
 <p>${local?t('每一步都自动保存在本浏览器。','Progress saved in this browser.'):t('无法写入本机，离开会丢失进度。','Storage blocked. Progress is temporary.')}</p></div>`)
}
function begin(seed=crypto.getRandomValues(new Uint32Array(1))[0]){
 s=voyage(hero,mode,seed,daily);title=setup=false;close();fx('start');paint()
}
function emit(label,side,style=''){
 const node=$(side)
 if(!node)return
 const box=node.getBoundingClientRect(),el=document.createElement('div')
 el.className='impact '+style;el.textContent=label;el.style.left=box.left+box.width*.5+'px';el.style.top=box.top+box.height*.44+'px'
 $('#fx').append(el);setTimeout(()=>el.remove(),930)
}
function flash(target,type){
 $(target)?.classList.add(type);setTimeout(()=>$(target)?.classList.remove(type),350)
}
function fly(i,rival,echo){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const el=stage.querySelectorAll('.held')[i],dest=$(rival?'.foe .frame':'.self .frame')
 if(!el?.animate||!dest)return
 const a=el.getBoundingClientRect(),b=dest.getBoundingClientRect()
 const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2
 for(let n=0;n<(echo?2:1);n++){
  const f=el.cloneNode(true)
  f.classList.remove('selected','dragging');f.removeAttribute('data-a');f.tabIndex=-1
  Object.assign(f.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',pointerEvents:'none',boxShadow:echo?'0 0 18px #ffcc6d':''})
  $('#fx').append(f)
  const tilt=(rival?1:-1)*(n?-10:10)
  const anim=f.animate([{opacity:.86,transform:'none'},{opacity:.75,offset:.42,transform:`translate(${x*.38}px,${y*.6}px) rotate(${tilt}deg) scale(.72)`},{opacity:0,transform:`translate(${x}px,${y}px) rotate(${tilt*2}deg) scale(.08)`}],{duration:310,delay:n*75,easing:'ease-out',fill:'both'})
  anim.onfinish=()=>f.remove()
 }
}
function afterBeat(report,enemy=false){
 const b=s.b,won=b.hp<=0&&s.hp>0,lost=!s.hp,form=b.form
 resolve(s);ending();save()
 if(won||lost||enemy){
  locked=true
  setTimeout(()=>{
   locked=false;paint()
   if(b.form!==form){fx('boss');notify([null,t('锁链苏醒 · 第二阶段','Chains awaken · Phase II'),t('击碎日冕 · 最终阶段','Break the crown · Final phase')][b.form]);return}
   if(lost||won){fx(lost?'lost':'win');return}
   fx('deal')
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)stage.querySelectorAll('.held').forEach((el,i)=>el.animate?.([{opacity:.05,transform:'translate(12px,22px) rotate(4deg)'},{opacity:1,transform:'none'}],{duration:165,delay:26*i,easing:'ease-out',fill:'backwards'}))
   if(b.turn===b.phase){fx('boss');notify(t('古鲸蜕变 · 清除标记与虚弱，毒层减半','Phase II · Marks & weak cleared, poison halved'))}
  },enemy?530:440)
 }else paint()
}
function cast(i){
 if(locked||view()!=='battle')return
 const b=s.b,id=b.hand[i],c=cards[id]
 if(b.played>=12){notify(t('本回合已达 12 张上限','12-card turn limit'));return}
 if(!c||c.cost>b.en){notify(t('能量不足','Not enough energy'));return}
 const initial=b.hp,{hits,echo,block,heal:delta,tox}=playCard(s,i)
 fly(i,!!(hits.length||tox||c.weak||c.mark),echo)
 if(c.d)fx([1,18,35].includes(id%48)?'fire':'cut')
 else fx(tox?'poison':block?'block':'shop')
 if(hits.length){emit(initial>b.hp?'−'+(initial-b.hp)+(hits.length>1?' · '+hits.length+t('击',' hits'):''):t('格挡','BLOCK'),'.foe','hit');flash('.foe','struck')}
 if(tox)emit('+'+tox+' '+t('毒','Poison'),'.foe','poisonFx')
 if(block)emit('+'+block+' '+t('甲','Armor'),'.self','shieldFx')
 if(delta)emit((delta>0?'+':'')+delta+' HP','.self',delta>0?'poisonFx':'lossFx')
 if(echo){fx('echo');emit(t('潮汐双倍','ECHO ×2'),'.face','echoFx')}
 afterBeat()
 if(view()==='battle'&&hits.length)flash('.foe','struck')
}
function pass(){
 if(view()!=='battle'||locked)return
 const b=s.b,r=endTurn(s)
 if(r.poison){fx('poison');emit('−'+r.poison,'.foe','poisonFx')}
 if(r.lost){fx('hurt');emit('−'+r.lost,'.self','hit');flash('.self','struck')}
 else if(r.m.d&&b.hp>0){fx('block');emit(t('格挡','BLOCK'),'.self','shieldFx')}
 if(r.thorns)emit('−'+r.thorns,'.foe','hit')
 afterBeat(r,true)
}
function handle(action,e){
 if(locked||!action)return
 const [op,arg]=action.split(':'),i=Number(arg)
 if(!['play','end','cast','mute'].includes(op))fx('ui')
 switch(op){
 case 'mute':user.muted=!user.muted;soundSetting(user.muted,user.music);save();bar.querySelector('[data-a=mute]').innerHTML=I(user.muted?'mute':'sound');if(!user.muted)fx('ui');return
 case 'music':user.music=!user.music;soundSetting(user.muted,user.music);save();settings();return
 case 'lang':{const url=new URL(location.href);url.searchParams.set('ggbLang',lang?'zh':'en');location.replace(url);return}
 case 'close':close();return
 case 'title':close();setup=false;title=true;break
 case 'pause':settings();return
 case 'resume':
  if(s.screen==='lost'&&s.checkpoint)s=restartSea(s)
  close();title=setup=false;break
 case 'restart':s=restartSea(s);close();title=setup=false;fx('start');break
 case 'enlist':enlist(s,i);fx('start');break
 case 'atlas':atlas();return
 case 'help':help();return
 case 'book':journal();return
 case 'tab':book=arg;journal();return
 case 'filter':filter=i;journal();return
 case 'plus':forgeView=!forgeView;journal();return
 case 'starter':case 'deck':case 'draw':case 'discard':showDeck(op);return
 case 'inspect':{
  const k=i%48;modal(name(cards[k].name),`<div class="compare">${card(k)}${I('next')}${card(k+48)}</div><p>${name(suits[suit(k)])} · ${name([['基础','Basic'],['普通','Common'],['精良','Fine'],['稀有','Rare']][cards[k].rare])} ${cards[k].once?t(' · 每战限用一次',' · Once per battle'):''}</p>`+btn('prevList',t('返回','Back'),'secondary'));return}
 case 'prevList':if(title&&!setup)journal();else showDeck(setup?'starter':stage.dataset.pile||'deck');return
 case 'new':case 'daily':{
  setup=true;daily=op==='daily'?new Date().toISOString().slice(0,10):''
  hero=daily?Math.floor(Date.now()/86400000)%3:0;mode=1;break}
 case 'mode':mode=i;paint(true);return
 case 'captain':hero=i;paint(true);return
 case 'start':
  if(resumable()){
   modal(t('开始新航程？','Replace your save?'),`<p>${t('这会覆盖当前航程，航海日志仍会保留。','Your current voyage will be replaced. Logbook records stay.')}</p><div class="pair">${btn('close',t('返回','Back'))}${btn('begin',t('确认启航','Set sail'),'primary')}</div>`);return
  }
  // fall through
 case 'begin':begin(daily?Number(daily.replaceAll('-','')):undefined);return
 case 'retry':
  hero=s.hero;mode=s.mode;daily=s.daily
  if(s.screen==='lost'&&s.checkpoint){
   modal(t('重新开始整条航线？','Restart the full journey?'),'<p>'+t('这将覆盖本海域存档点。','This replaces your current checkpoint.')+'</p><div class="pair">'+btn('close',t('返回','Back'))+btn('fullRetry',t('从头开始','Restart'),'primary')+'</div>');return
  }
  begin(s.seed);return
 case 'fullRetry':begin(s.seed);return
 case 'route':modal(name(waters[s.act]),mapDrawing(true)+`<div class="legend">${Object.entries(locations).map(([k,v])=>'<span>'+I(k)+name(v)+'</span>').join('')}</div><p>${desc(region())}</p>`+btn('atlas',I('compass')+t('十卷海图','World chart'),'primary'),'wide');return
 case 'relics':modal(t('随身遗物','Relics'),`<div class="relicList">${s.stores.map((n,i)=>n?`<div class="relic">${trinket(47+i)}<b>×${n}</b></div>`:'').join('')+s.relics.slice().reverse().map(id=>`<div class="relic">${trinket(id)}</div>`).join('')||t('在遗宝、精英战和黑市中寻找遗物。','Find relics in caches, elite battles and markets.')}</div>`);return
 case 'enter':{
  enter(s,i)
  if(s.screen==='battle'){
   const id=s.b.id
   fx(isBoss(id)?'boss':'fight');paint()
   if(!user.how){
    user.how=true;save()
    modal(t('第一场海战','Your first battle'),details([
     [t('先看中间的敌方意图','Read the center'),t('敌人将在你结束回合后行动。护甲挡伤害，剩余通常会清空。','The enemy acts when you end your turn. Armor blocks damage and usually resets.')],
     [t('每回合 3 能量','3 energy per turn'),t('左上角数字是费用。手机点选后再点或上拖，电脑单击。','Cost is at top left. Tap twice or drag up on mobile. Click on desktop.')],
     [t('第 5 张牌效果双倍','Every fifth card echoes'),t('进度可以留到下回合。双倍时只扣一次能量。','Charges carry into the next turn. You pay only once.')]
    ])+btn('close',t('开战','Fight'),'primary'))
   }else if(isBoss(id)&&!user.seen.includes(id)){
    user.seen.push(id);save();modal(name(foes[id]),(id<18?`<p>${name(tales[id])}</p>`:`${foeArt(id,'previewBoss')}<p>${id===44?t('共有三条血。每破一条，恢复 12 生命并重抽手牌。','Three lives. Break one to heal 12 and redraw.'):t('满足条件可打断对应招式，失手时敌人会清除一半毒。','Meet these conditions to interrupt. A missed interrupt halves poison.')}</p>`+details((id===44?finale.flat():foes[id][3]).filter(m=>m.task).map(m=>[name(m.name),name(trialText(m))])))+btn('close',t('迎战','Fight'),'primary'))
   }
   return
  }
  break}
 case 'player':case 'enemy':info(op);return
 case 'tide':help();return
 case 'play':
  if(!e||e.pointerType==='mouse'||(!e.pointerType&&!matchMedia('(pointer:coarse)').matches)||selected===i)cast(i)
  else{selected=i;updatePreview();fx('ui')}return
 case 'cast':if(selected>=0)cast(selected);return
 case 'end':pass();return
 case 'take':take(s,i);fx('shop');break
 case 'collect':collect(s,s.items[i]);finishNode(s);fx('shop');break
 case 'leave':if(s.screen==='landfall')s.screen='map';else finishNode(s);break
 case 'rest':heal(s,rest(s));finishNode(s);fx('shop');break
 case 'forge':selectCard('forge','haven');return
 case 'buy':{
  const item=s.shop[i];if(item.p>s.gold){notify(t('金币不足','Not enough gold'));return}
  if(item.k==='forge'||item.k==='cut'){selectCard(item.k,'port',i);return}
  buy(s,i);fx('shop');paint(true);return}
 case 'event':{
  const f=events[s.event][5][i][2],kind=Object.keys(f)[0]
  if(['cut','copy','forge'].includes(kind)){selectCard(kind,'event');return}
  eventEffect(s,f);fx('shop');break}
 case 'chooseCard':pickConfirm(i);return
 case 'repick':selectCard(picking.type,picking.src,picking.index);return
 case 'confirm':confirmPick();return
 default:return
 }
 paint()
}

let suppress=0
function clearDrag(){
 if(down?.el)down.el.classList.remove('dragging')
 if(drag){drag.remove();drag=null}
 down=null
}
document.addEventListener('pointerdown',e=>{
 lastInput=performance.now()
 unlock()
 if(e.isPrimary&&view()==='battle'&&!locked&&!sheet.open){
  const el=e.target.closest('.held')
  if(el)down={x:e.clientX,y:e.clientY,el,pid:e.pointerId,i:Number(el.dataset.a.split(':')[1])}
 }
},{passive:true})
document.addEventListener('pointermove',e=>{
 if(!down||locked||e.pointerId!==down.pid)return
 if(!drag&&down.y-e.clientY>12){
  const rect=down.el.getBoundingClientRect()
  drag=down.el.cloneNode(true);drag.classList.add('ghost');down.el.classList.add('dragging')
  drag.style.width=rect.width+'px';drag.style.height=rect.height+'px';$('#fx').append(drag)
  down.el.setPointerCapture(e.pointerId);selected=down.i;updatePreview()
 }
 if(drag){
  drag.style.left=e.clientX+'px';drag.style.top=e.clientY+'px';drag.classList.toggle('ready',down.y-e.clientY>48)
 }
})
document.addEventListener('pointerup',e=>{
 if(!down||e.pointerId!==down.pid)return
 const d=down,dragged=!!drag;clearDrag()
 if(dragged){suppress=performance.now()+180;if(d.y-e.clientY>48)cast(d.i)}
})
document.addEventListener('pointercancel',clearDrag)
document.addEventListener('click',e=>{
 if(performance.now()<suppress)return
 if(e.target===sheet){if(!content.contains(e.target))close();return}
 const el=e.target.closest('[data-a]')
 if(!el||el.disabled)return
 if(['deck','draw','discard'].includes(el.dataset.a))stage.dataset.pile=el.dataset.a
 handle(el.dataset.a,e)
})
stage.addEventListener('pointerover',e=>{
 if(e.pointerType==='mouse'&&view()==='battle'&&!locked){
  const c=e.target.closest('.held'),index=c?Number(c.dataset.a.split(':')[1]):-1
  if(hover!==index){hover=index;updatePreview()}
 }
})
document.addEventListener('keydown',e=>{
 lastInput=performance.now()
 if(e.ctrlKey||e.metaKey||e.altKey||locked||e.repeat||sheet.open)return
 if(e.key==='Escape'&&!title){clearDrag();settings();return}
 if(view()!=='battle')return
 if(e.key===' '||/^[1-7]$/.test(e.key)){
  e.preventDefault();unlock()
  if(e.key===' ')pass()
  else if(s.b.hand.length>=+e.key)cast(+e.key-1)
 }
})
function motes(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const c=$('#mist'),g=c.getContext('2d'),dots=Array.from({length:78},()=>[Math.random(),Math.random(),Math.random()])
 let last=0
 function loop(ms){
  requestAnimationFrame(loop)
  if(ms-last<40||document.hidden||sheet.open)return
  last=ms
  if(c.width!==c.clientWidth||c.height!==c.clientHeight){c.width=c.clientWidth;c.height=c.clientHeight}
  const w=c.width,h=c.height;g.clearRect(0,0,w,h);g.fillStyle='#ffda86'
  for(const [x,y,z] of dots){
   const p=(y+ms*(z*.00004+.000012))%1
   g.globalAlpha=(.23+.52*z)*Math.sin(Math.PI*p)
   g.beginPath();g.arc(((x+Math.sin(p*5+z*33)*.04+p*.12+1)%1)*w,h*(1-p),.45+z*1.12,0,7);g.fill()
  }
 }
 requestAnimationFrame(loop)
}
GGB.start({'雾海牌局 · Saltbound | Good Game Boy':'Saltbound | Good Game Boy','在 GGB 免费玩《雾海牌局》。穿越 10 卷、30 片海域、270 个航点，用每第五张牌的双倍效果挑战无潮之王。支持手机和电脑。':'Play Saltbound, a nautical roguelike deckbuilder on GGB. Every fifth card echoes. Sail 270 stops across 30 seas and face the Tide Tyrant.'},()=>{
 lang=Number(document.documentElement.lang==='en')
 restore();soundSetting(user.muted,user.music);paint();motes()
 for(const k of ['captains','waters','deck1','sea','deck2','deck3']){const img=new Image();img.src=k+'.webp'}
})
