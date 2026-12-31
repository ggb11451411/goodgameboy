import {dealIn,canAnimateDeal,handPositions,settleHand} from '../ggb-deal.js?v=deal2'
import {create,step,view,moves,analyze,rank,sorted} from './rules.js?v=deal2'
import {botAction} from './brain.js'
import {createNet} from './network.js'
const $=s=>document.querySelector(s), root=$('#ddz')
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const money=x=>x.toLocaleString('en-US'), gain=x=>(x>0?'+':'')+money(x)
const get=k=>{try{return JSON.parse(localStorage.getItem('ddz.ggb.2.'+k))}catch{}}
const put=(k,x)=>{try{localStorage.setItem('ddz.ggb.2.'+k,JSON.stringify(x))}catch{}}
const api=/^(www\.)?goodgameboy\.com$/i.test(location.hostname)?'https://ggb-doudizhu.glitteringlatch32.chatgpt.site/api/room':'/api/room'
const net=createNet(receive,toast,api)
let sound=get('sound')??true,name=get('name')||'牌友'+Math.floor(Math.random()*900+100),local=get('save')||null
let room=null,g=null,me=0,choice=[],hintIndex=0,options=[],pending=false,modal='',savedInvite='',botTimer,flashTimer,ctx,drag
const suits=['♠','♥','♣','♦'],labels='0 1 2 3 4 5 6 7 8 9 10 J Q K A 2 小 大'.split(' ')
const icons={
 music:'M9 17V5l12-3v13M9 9l12-3M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
 quiet:'M9 17V9m2-4 10-3v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M3 3l18 18',
 back:'M20 12H4m7-7-7 7 7 7',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 sound:'M11 4 5.5 9H2v6h3.5l5.5 5zM15 8q4 4 0 8m3-11q7 7 0 14',mute:'M11 4 5.5 9H2v6h3.5l5.5 5zM16 10l5 5m0-5-5 5',
 copy:'M8 8h13v13H8zM16 5V3H3v13h2',pen:'m3 21 1-5L17 3l4 4L8 20zM14 6l4 4',
 user:'M4 21v-2q0-5 8-5t8 5v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 people:'M2 20v-2q0-4 7-4t7 4v2M13 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q6 3.5 0 7M18 14q4 1 4 5',
 history:'M4 9a9 9 0 1 1 0 6m0-11v6h5m3-3v6l3 2',close:'M5 5l14 14M19 5 5 19',
 left:'m9 6 6 6-6 6',card:'m11 5 9 2-3 14-9-2zm-5 11-4-1 4-13 8 2'
}
const icon=x=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[x]}"/></svg>`
const coin='<i class="coin" aria-hidden="true"></i>'
const wallet=n=>`<b class="wallet">${coin}${money(n)}</b>`
const avatar=i=>`<i class="avatar av${i}"></i>`
const btn=(id,label,cl='',off=false)=>`<button type="button" data-do="${id}" class="btn ${cl}" ${off?'disabled':''}>${label}</button>`
const key=(id,label,symbol)=>`<button class="key" data-do="${id}" title="${label}" aria-label="${label}">${icon(symbol||id)}</button>`
let music=get('music')??sound, song, soundtrack, musicVolume, loadingSong=false, loadFailed=false
let dealing=false, stopDeal, showingLast=false, finishTimer, countFrame

function unlock(){
 if(!sound&&!music)return
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)()
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
  syncMusic()
 }catch{}
}
// Decode once, after a gesture. A gain node also works on phones where
// changing HTMLMediaElement.volume is ignored. Audio never blocks a move.
function syncMusic(){
 if(!ctx)return
 if(!music||document.hidden||(!room&&!g)){
  if(soundtrack){
   musicVolume.gain.setTargetAtTime(0,ctx.currentTime,.025)
   soundtrack.stop(ctx.currentTime+.14)
   soundtrack=null
  }
  return
 }
 if(!song){
  if(loadingSong||loadFailed)return
  loadingSong=true
  fetch(new URL('./teahouse.mp3',import.meta.url)).then(r=>{
   if(!r.ok)throw new Error('audio')
   return r.arrayBuffer()
  }).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
   song=buffer;loadingSong=false;syncMusic()
  }).catch(()=>{loadingSong=false;loadFailed=true;if(music&&(room||g))toast('配乐加载失败，点音符可重新开启')})
  return
 }
 if(!soundtrack){
  soundtrack=ctx.createBufferSource();soundtrack.buffer=song;soundtrack.loop=true
  musicVolume=ctx.createGain();musicVolume.gain.value=0
  soundtrack.connect(musicVolume).connect(ctx.destination)
  soundtrack.start()
 }
 musicVolume.gain.setTargetAtTime(showingLast ? .14 : g?.phase==='over' ? .22 : .42,ctx.currentTime,.105)
}
function toggleAudio(id){
 if(id==='sound')sound=!sound
 else{music=!music;loadFailed=false}
 const on=id==='sound'?sound:music, label=id==='sound'?'音效':'配乐'
 put(id,on)
 const b=$('[data-do='+id+']')
 b.innerHTML=icon(id==='sound'?(on?'sound':'mute'):(on?'music':'quiet'))
 b.title=(on?'关闭':'开启')+label
 b.setAttribute('aria-label',b.title)
 unlock();syncMusic()
 if(id==='sound')fx()
 toast(label+(on?'已开启':'已关闭'))
}
function endDeal(){
 stopDeal?.();stopDeal=null;dealing=false
}
function finishDeal(sort=true){
 if(!dealing)return
 const before=sort?handPositions('.handcard'):null
 endDeal();render()
 settleHand('.handcard',before)
 scheduleBot(650)
}
function launchDeal(){
 const seats=[0,1,2], side=i=>i===(me+1)%3?'.east':'.west'
 const counts=seats.map(i=>i===me?$('#selected'):$(side(i)+' .counts b'))
 try{
  stopDeal=dealIn({source:$('.shoe'),targets:seats.map(i=>i===me?null:$(side(i)+' .portrait')),
   cards:Array.from(document.querySelectorAll('.handcard')),me,first:g.start,
   count(i,n){counts[i].textContent=i===me?n+' 张手牌':String(n)},
   tick:()=>fx('paper'),done:finishDeal})
 }catch{finishDeal(false)}
}
function scheduleBot(delay){
 clearTimeout(botTimer)
 if(room||!g||dealing||g.turn<0||g.turn===me)return
 const next=g
 botTimer=setTimeout(()=>{if(g===next&&!room)act(botAction(view(g,g.turn)))},delay)
}
function fx(tag='tap'){
 if(!ctx||!sound)return
 const whoosh=(length,cut,amp,time=0)=>{
  const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*length),ctx.sampleRate),data=b.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.min(i/66,1)*(1-i/data.length)**2
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),vol=ctx.createGain()
  src.buffer=b;f.type='lowpass';f.frequency.value=cut;vol.gain.value=amp
  src.connect(f).connect(vol).connect(ctx.destination);src.start(ctx.currentTime+time)
 }
 const pop=(freq,end,sec,amp,t=0)=>{
  const o=ctx.createOscillator(),v=ctx.createGain(),start=ctx.currentTime+t
  o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(end,start+sec)
  v.gain.setValueAtTime(0.0001,start);v.gain.linearRampToValueAtTime(amp,start+0.004);v.gain.exponentialRampToValueAtTime(.0001,start+sec)
  o.connect(v).connect(ctx.destination);o.start(start);o.stop(start+sec+.01)
 }
 if(tag==='paper')whoosh(.095,3600,.142)
 else if(tag==='deal')for(let i=0;i<9;i++)whoosh(.075,4800,.14,i*.043)
 else if(tag==='play'){whoosh(.19,4100,.22);pop(230,70,.16,.21,.04)}
 else if(tag==='bomb'){whoosh(.85,780,.64);pop(125,24,.78,.5)}
 else if(tag==='chips'){for(let i=0;i<6;i++){pop(2200+i*217,2070+i*209,.2,.042,i*.06);whoosh(.03,6100,.15,i*.06)}}
 else{whoosh(.049,3300,.14);pop(800,290,.05,.07)}
}
root.innerHTML=`<div id="scene"></div><main id="screen"></main><div id="popup"></div><div role="status" id="flash"></div>`
function toast(message){clearTimeout(flashTimer);const el=$('#flash');el.textContent=message;el.classList.add('show');flashTimer=setTimeout(()=>el.classList.remove('show'),2350)}
function top(){
 return `<header>${!g&&!room?'<a class="brand" href="https://goodgameboy.com/">'+icon('back')+' GGB</a>':key('back','离开牌桌')+'<span class="tag">'+(room?'房间 '+room.code:'单人')+(g?' · 第 '+g.round+' 局':'')+'</span>'}
 <div class="tools">${g?key('history','牌局记录'):''}${key('music',music?'关闭配乐':'开启配乐',music?'music':'quiet')}${key('sound',sound?'关闭音效':'开启音效',sound?'sound':'mute')}${key('help','规则','book')}</div></header>`
}
function card(c,kind=''){
 if(c<0)return '<span class="card back"><i>♠</i></span>'
 const r=rank(c),joker=r>15,suit=joker?'王':suits[c%4],pick=kind==='handcard'
 return `<${pick?'button':'span'} class="card ${kind} ${c%2?'red':''} ${joker?'joker':''} ${choice.includes(c)&&pick?'chosen':''}" ${pick?'data-card="'+c+'" aria-pressed="'+choice.includes(c)+'" aria-label="'+(joker?labels[r]+'王':suit+labels[r])+'"':''}><b class="corner ${r===10?'ten':''}">${labels[r]}<i>${suit}</i></b><em>${joker?'♛':suit}</em>${kind==='hero'?'<b class="corner flip">'+labels[r]+'<i>'+suit+'</i></b>':''}</${pick?'button':'span'}>`
}
const stack=(n,cl)=>`<div class="stack ${cl}">${Array.from({length:n},(_,i)=>`<i style="bottom:${i*.094}em"></i>`).join('')}</div>`
function render(){
 syncMusic()
 const home=!room&&!g
 root.className=home?'home':g?'gaming':'waiting'
 const v=$('#screen')
 if(home){
  v.innerHTML=top()+`<section class="welcome">
   <div class="heading"><h1 aria-label="斗地主"></h1><div class="subtitle">经 典 三 人 场</div></div>
   <div class="fan" aria-hidden="true">${[47,44,45].map((c,i)=>card(c,'hero hero'+i)).join('')}${stack(4,'blue')}${stack(6,'redchips')}${stack(2,'goldchips')}</div>
   <div class="entry">
    <button class="profile" data-do="rename">${avatar(0)}<strong>${esc(name)}</strong>${icon('pen')}<span></span>${wallet(local?.players?.[0]?.chips??10000)}</button>
    <div class="modes">${btn('solo',icon('user')+(local&&local.phase!=='over'?'继续对局':'单人开局'),'gold huge')}${btn('friends',icon('people')+'好友联机','jade huge')}</div>
    <div class="note">${net.saved()?'好友房 '+net.saved()+' 可重连':'底分 100　·　初始筹码 10,000'}</div>
   </div></section>`
  return
 }
 if(!g){waiting();return}
 const my=g.players[me],myTurn=g.turn===me,bid=g.phase==='bid',over=g.phase==='over'
 const prev=(me+2)%3,next=(me+1)%3
 const players=i=>{
  const p=g.players[i],s=room?.seats[i],active=!dealing&&g.turn===i
  return `<div class="person ${active?'active':''} ${i===me?'self':''}"><div class="portrait">${avatar(i)}${g.landlord<0?'':role(i)}</div><div class="persontext"><strong>${i===me?'我':esc(p.name)}</strong>${wallet(p.chips)}
   ${i===me?'':`<div class="counts ${p.count<=2?'warn':''}">${icon('card')}<b>${p.count}</b><small>${s&&!s.online?'掉线':p.bot?'电脑':''}</small></div>`}</div></div>`
 }
 const recent=i=>{const a=g.actions[i]
  if(dealing)return ''
  if(g.turn===i)return `<span class="thinking">${bid?'叫分':'思考'}中<b>…</b></span>`
  if(!a||a.type==='play')return ''
  return `<span class="said">${a.type==='pass'?'不出':a.value?a.value+' 分':'不叫'}</span>`
 }
 let status=''
 if(dealing)status='每人 17 张 · 留底 3 张'
 else if(over)status='本局结束'
 else if(bid)status=myTurn?'轮到你叫分':'等待叫分'
 else if(!g.last)status=myTurn?'你先出牌':esc(g.players[g.turn].name)+' 先出牌'
 else status=myTurn?'轮到你出牌':'等待出牌'
 const badge=room&&!dealing&&!over?`<b id="clock"></b>`:''
 const buttons=dealing?btn('skip','跳过发牌'):over?btn('result','查看结算','gold'):!myTurn?`<span class="standby">${!bid&&g.actions[me]?.type==='pass'?'你已不出':bid&&my.bid!==null?'你'+(my.bid?'叫了 '+my.bid+' 分':'不叫'):'可以提前选牌'}</span>`:bid?[0,1,2,3].map(n=>btn('bid'+n,n===0?'不叫':n+' 分',n===3?'gold':'',n>0&&n<=g.bid)).join(''): (g.last?btn('pass','不出'):btn('clear','重选'))+btn('hint','提示','jade')+btn('play','出牌','gold',true)
 let action=g.last
 const center=dealing?'<div class="shoe"></div>':action?`<div class="played"><div>${g.leader===me?'我':esc(g.players[g.leader].name)} · ${action.name}</div>${line(action.cards)}</div>`:`<div class="watermark"><div>♠</div>GGB</div>`
 v.innerHTML=top()+`<div class="board">
 <div class="tablecloth"></div>
 <div class="kitty"><div>${(bid?[-1,-1,-1]:g.bottom).map(c=>card(c)).join('')}</div><span>底分 ${g.bid?100*g.bid:100}　倍数 ×${g.mult}</span></div>
 <div class="rival west">${players(prev)}${recent(prev)}</div><div class="rival east">${players(next)}${recent(next)}</div>
 <div class="center">${center}</div>
 <div class="bottom">
 <div class="turn ${myTurn?'mine':''}">${room&&!room.online?'正在重连…':status}${badge}</div>
 <div class="buttons">${buttons}</div>
 <div class="hand"></div>
 <div class="footer">${players(me)}<div id="selected"></div><button data-do="counter" class="counter">记牌器</button></div>
 </div></div>`
 layoutHand();clock()
}
function role(i){return `<span class="role ${i===g.landlord?'lord':''}">${i===g.landlord?'地主':'农民'}</span>`}
function line(cards){
 const n=cards.length
 return `<div class="pile" style="--n:${n};--parts:${1+(n-1)*.46}">${cards.map(c=>card(c)).join('')}</div>`
}
function layoutHand(){
 const el=$('.hand');if(!el||!g)return
 const hand=g.players[me].hand,w=el.clientWidth,H=el.clientHeight
 const h=dealing?(g.drawOrder??hand):g.phase==='bid'?sorted(hand):hand
 let rows=[h]
 if(w<650&&h.length>Math.floor(w/27)&&H>123){
  let j=Math.ceil(h.length/2)
  for(let k of [j,j+1,j-1,j+2,j-2])if(k>=h.length-11&&k<=11&&rank(h[k-1])!==rank(h[k])){j=k;break}
  rows=[h.slice(0,j),h.slice(j)]
 }
 const height=Math.min(H/(rows.length===2?1.64:1),160)
 const cw=Math.min(height*.712,w/Math.max(1,1+(Math.max(...rows.map(a=>a.length))-1)*.385))
 const gap=Math.min(cw*.89,(w-cw)/Math.max(1,Math.max(...rows.map(a=>a.length))-1))
 el.style.setProperty('--cw',cw+'px')
 el.style.setProperty('--gap',gap+'px')
 el.innerHTML=rows.map((a,i)=>`<div class="row">${a.map(c=>card(c,'handcard')).join('')}</div>`).join('')
 updateChoice()
}
function updateChoice(){
 for(const b of document.querySelectorAll('[data-card]')){
  const yes=choice.includes(+b.dataset.card);b.classList.toggle('chosen',yes);b.setAttribute('aria-pressed',yes)
 }
 const play=$('[data-do=play]'),label=$('#selected')
 if(!g||!label||dealing)return
 const legit=choice.length&&analyze(choice,g.last)
 if(play)play.disabled=!legit||pending
 const a=legit||analyze(choice)
 label.textContent=choice.length?(a?a.name:'已选 '+choice.length+' 张'):(g.players[me].count+' 张手牌')
 if(!legit&&choice.length&&play&&a)label.textContent='压不住'
}
function clock(){
 const el=$('#clock');if(!el)return
 el.textContent=room?.deadline?Math.max(0,Math.ceil((room.deadline-Date.now())/1000))+'s':''
}
setInterval(clock,300)
window.addEventListener('resize',()=>{if(dealing)finishDeal(false);else if(g)layoutHand()})
window.ggbIsPlaying=()=>!!g&&g.phase!=='over'

function waiting(){
 const list=Array.from({length:3},(_,i)=>{
  const s=room.seats[i]
  return `<div class="seat">${s?avatar(i)+'<span>'+esc(s.name)+'<small>'+(i===room.me?'我 · ':'')+(s.online?(i===0?'房主':'已入座'):'离线')+'</small></span>'+wallet(s.chips):'<i class="vacant">＋</i>等待好友'}</div>`
 }).join('')
 $('#screen').innerHTML=top()+`<div class="waitbox panel">
 <h2>好友房</h2><button class="code" data-do="copy">${room.code} ${icon('copy')}</button>
 <p class="centertext">点击复制房间码，发给好友</p>${list}
 <p class="centertext">${room.online?(room.seats.length===3?'三人已到齐':'两人即可开局，空位由电脑补齐'):'连接中断，正在重试'}</p>
 <div class="rowbtn">${btn('invite','复制邀请')+btn('start',room.host?'开始游戏':'等待房主','gold',!room.host||room.seats.length<2||room.seats.some(p=>!p.online))}</div>
 </div>`
}
function dialog(type,title,html){
 modal=type
 $('#popup').innerHTML=`<div class="shade"><section class="panel" role="dialog" aria-modal="true" aria-label="${title}">${key('close','关闭')}<h2>${title}</h2>${html}</section></div>`
}
function close(){cancelAnimationFrame(countFrame);modal='';$('#popup').innerHTML=''}
function friends(){
 const existing=net.saved()
 dialog('friends','好友联机',`<div class="centertext">联机筹码　${wallet(net.balance())}</div>
 <label>昵称<input id="nick" maxlength="10" value="${esc(name)}" autocomplete="off"></label>
 ${existing?btn('resume','重连房间 '+existing,'jade stretch'):btn('create','创建房间','gold stretch')}
 <div class="divider">或加入好友的房间</div>
 <div class="rowbtn"><input type="text" inputmode="numeric" placeholder="五位房间码" id="code" value="${savedInvite}" maxlength="5" autocomplete="off">${btn('join','加入','jade')}</div>
 <p class="centertext">2–3 人游玩，缺一人由电脑补位。<br>单人与联机筹码分别保存。</p>`)
}
function help(){
 dialog('help','斗地主规则',`<h3>先出完的一方赢</h3>
 <p>每人 17 张，另留 3 张底牌。依次叫 1、2、3 分或不叫，叫分要比上一位高。最高分当地主，拿底牌并先出。叫到 3 分直接当地主，全不叫就重发。</p>
 <p>两位农民是队友，任意一位先出完就一起赢。接牌时要出同牌型、同张数、点数更大的牌。两人连续不出，上一位出牌者可重新选牌型。</p>
 <h3>牌型与大小</h3><p>大王 ＞ 小王 ＞ 2 ＞ A ＞ K … ＞ 3。单张、对子、三张、三带一、三带一对都可以出。</p>
 <p>顺子至少 5 张，连对至少 3 对，飞机至少 2 组三张。以上连续部分不能含 2 或王。飞机每组三张可各带一张或一对，也能不带。四带二带两张单牌或两对。单牌可成对，带对须不同点数。</p>
 <p>四张同点数单独出是炸弹，能压普通牌。双王一起出是王炸，最大。四带二不算炸弹。</p>
 <h3>筹码怎么算</h3><p>每人初始 10,000 枚。每位农民与地主结算 100 × 叫分 × 倍数，地主收付两份。每次炸弹、王炸都翻倍。地主赢且农民都没出过牌为春天，农民赢且地主只出过一手为反春，也翻倍。</p>
 <p>例如叫 2 分、出一次炸弹，地主赢得 800 枚，两位农民各扣 400 枚。输家最多扣到零，地主余额不足时两位农民平分，先出完者得余数。下局归零者免费补到 10,000 枚。</p>
 <h3>牌桌操作</h3><p>音符控制配乐《茶馆对局》，喇叭控制出牌音效。结算时可以回看最后一手。</p><p>点选或划过手牌，点出牌确认。再次点牌取消选择，点牌桌空白处清空。连续点提示可换牌。记牌器统计你手牌和已出牌以外的牌。</p>
 <p>联机时每次有 45 秒，超时电脑代出，离线 60 秒后托管。回原浏览器可重连。中途主动离桌扣当前一份分值，地主扣两份，最多扣至零。筹码仅用于记分，不能充值、兑换或转让。请在同一浏览器继续游玩。</p>${btn('close','知道了','gold stretch')}`)
}
function details(type){
 if(type==='history'){
 const l=g.history.slice().reverse().map(a=>`<div class="record"><strong>${a.seat===me?'我':esc(g.players[a.seat].name)}</strong><span>${a.combo?a.combo.name:a.type==='pass'?'不出':a.value?a.value+' 分':'不叫'}</span>${a.cards?short(a.cards):''}</div>`).join('')
 dialog('history','牌局记录',l||'<p class="centertext">还没有出牌记录</p>')
 }else{
 const remain=Array(18).fill(4);remain[16]=remain[17]=1
 for(const c of [...g.players[me].hand,...g.history.flatMap(a=>a.cards||[])])remain[rank(c)]--
 dialog('counter','记牌器',`<div class="track">${remain.map((n,i)=>i<3?'':`<span class="${n===0?'dim':''}">${labels[i]}${i>15?'王':''}<b>${n}</b></span>`).reverse().join('')}</div><p class="centertext">已扣除你的手牌与全桌已出牌</p>`)
 }
}
function short(cards){return '<div class="short">'+cards.map(c=>'<b class="'+(c%2?'red':'')+'">'+labels[rank(c)]+'</b>').join('')+'</div>'}
function playerName(i){return i===me?'你':esc(g.players[i].name)}
function finalCards(){
 const cards=g.last.cards
 const rows=cards.length<=10?[cards]:[cards.slice(0,Math.ceil(cards.length/2)),cards.slice(Math.ceil(cards.length/2))]
 return `<div class="last-cards" aria-label="最后一手">${rows.map(line).join('')}</div>`
}
function summaryLine(){
 const r=g.result
 return `<div class="finish-who">${role(r.winner)} <strong>${playerName(r.winner)}</strong><span>${g.last.name} · ${g.last.cards.length} 张</span></div>`
}
function spotMarkup(){
 const r=g.result, special=['bomb','rocket'].includes(g.last.type)
 const direction=['south','eastward','westward'][(r.winner-me+3)%3]
 return `<section class="closing ${direction} ${special?'blast':''}" role="status">
   <div class="closing-light"></div><div class="finishing">
    <div class="last-label">最后一手</div>${summaryLine()}${finalCards()}
    <div class="finish-claim">${r.landlordWon?'地主':'农民'}胜出${r.spring?' · '+r.spring:''}　×${g.mult}</div>
    ${btn('result','查看结算','go-score')}
   </div></section>`
}
function endFinale(){
 clearTimeout(finishTimer);cancelAnimationFrame(countFrame)
 showingLast=false
 $('.closing')?.remove()
 $('.board')?.classList.remove('finishing-now')
 syncMusic()
}
function timeFinale(){
 clearTimeout(finishTimer)
 if(document.hidden||!showingLast)return
 const wait=2400+Math.min(900,Math.max(0,g.last.cards.length-4)*90)+(g.result.spring?300:0)
 finishTimer=setTimeout(()=>{if(showingLast&&!document.hidden)result(true)},wait)
}
document.addEventListener('visibilitychange',()=>{
 syncMusic()
 if(showingLast)timeFinale()
})
window.addEventListener('pagehide',()=>{if(ctx?.state==='running')ctx.suspend().catch(()=>{})})
window.addEventListener('pageshow',()=>{if(ctx)unlock()})
function showFinale(){
 if(g?.phase!=='over'||!g.last)return
 close()
 clearTimeout(flashTimer);$('#flash').classList.remove('show')
 showingLast=true;syncMusic()
 const board=$('.board')
 board.classList.add('finishing-now')
 board.insertAdjacentHTML('beforeend',spotMarkup())
 fx(['bomb','rocket'].includes(g.last.type)?'bomb':'play')
 timeFinale()
}
function syncReady(){
 if(!room||modal!=='result')return
 room.seats.forEach((s,i)=>{
  const mark=$('[data-ready="'+i+'"]')
  if(mark)mark.textContent=s.ready?' ✓':''
 })
 const btn=$('[data-do=next]')
 btn.disabled=!!room.seats[me].ready
 btn.textContent=btn.disabled?'等其他人准备':'再来一局'
}
function result(animate=false){
 if(g?.phase!=='over')return
 endFinale()
 const r=g.result,myWins=r.landlordWon===(g.landlord===me)
 const change=r.deltas[me]
 const pretty=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 const title=myWins?'你赢了':'本局惜败'
 const moneyRows=g.players.map((p,i)=>`<div class="settle ${i===me?'my-score':''}" style="--row:${i}">
  ${role(i)}<span>${playerName(i)}<b data-ready="${i}"></b></span><strong class="${r.deltas[i]<0?'loss':''}">${gain(r.deltas[i])}</strong>${wallet(p.chips)}</div>`).join('')
 dialog('result',title,`<div class="total ${myWins?'':'loss'}">${coin}<span id="payout" aria-label="${gain(change)}">${gain(change)}</span></div>
 <div class="decisive">
  ${summaryLine()}${finalCards()}
  <button data-do="replay" class="watch">${icon('history')} 回看最后一手</button>
 </div>
 <p class="mathline">${r.landlordWon?'地主':'农民'}胜 · ${g.bombs} 次炸弹或王炸${r.spring?' · '+r.spring:''}<br>每份 100 × ${g.bid} × ${g.mult} = ${money(r.unit)} 枚${r.capped?'<br>筹码不足，按余额结算':''}</p>
 ${moneyRows}
 <details><summary>查看剩余手牌</summary>${g.players.filter(p=>p.count).map(p=>'<p>'+esc(p.name)+' · 剩 '+p.count+' 张</p>'+short(p.hand)).join('')}</details>
 ${g.players[me].chips===0?'<p>下局免费补充 10,000 枚筹码</p>':''}
 <div class="rowbtn">${btn('exit','离桌')+btn('next','再来一局','gold')}</div>`)
 const panel=$('#popup .panel')
 panel.classList.add('scorecard',myWins?'won':'lost')
 syncReady()
 if(animate)fx('chips')
 if(!pretty)return
 panel.classList.add('arrive')
 const payout=$('#payout'),begin=performance.now()
 function count(now){
  if(!payout.isConnected)return
  const k=Math.min(1,Math.max(0,(now-begin-120)/710))
  payout.textContent=gain(k===1?change:Math.round(change*(1-(1-k)**3)))
  if(k<1)countFrame=requestAnimationFrame(count)
 }
 count(begin)
}
function receive(next){
 const old=g,prevRev=room?.rev
 room=next;me=room?.me??0
 if(room&&prevRev==null){close();savedInvite='';if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}}
 if(!room||!room.game){
  endDeal();g=null;endFinale();close();render();return
 }
 if(prevRev===room.rev&&old){
  if(!showingLast&&!dealing&&old.phase!=='over')render()
  return
 }
 setGame(room.game)
}
function setGame(next,resumed=false){
 const old=g,fresh=!old||old.round!==next.round||old.deal!==next.deal
 g=next;drag=null;hintIndex=0;options=[]
 // Ready, leave and heartbeat updates must not restart the finishing move,
 // reset a scroll position or settle the same hand a second time.
 if(!fresh&&old.phase==='over'&&g.phase==='over'){syncReady();return}
 endDeal();endFinale();clearTimeout(botTimer)
 if(fresh||old?.turn===me||old?.phase!==g.phase||g.phase==='over')choice=[]
 else choice=choice.filter(c=>g.players[me].hand.includes(c))
 if(!room){local=g;put('save',local)}
 if(fresh||old?.phase!==g.phase&&modal==='result')close()
 dealing=fresh&&!resumed&&g.phase==='bid'&&!g.history.length&&canAnimateDeal()
 render()
 if(g.phase==='over'){showFinale();return}
 const a=g.history.at(-1)
 if(fresh){
  if(!resumed&&g.deal>1)toast('全员不叫，重新发牌')
  else if(!resumed&&g.supplements[me])toast('已免费补充 10,000 枚筹码')
  if(dealing){launchDeal();return}
 }else if(old.phase==='bid'&&g.phase==='play'){
  $('.board').classList.add('turnup')
  fx('deal');toast((g.landlord===me?'你':g.players[g.landlord].name)+'成为地主，收下三张底牌')
 }else if(a?.type==='play'){
  const side=['south','eastward','westward'][(a.seat-me+3)%3]
  $('.played')?.classList.add('land',side)
  if(['bomb','rocket'].includes(a.combo.type)){fx('bomb');toast(a.combo.name+'！倍数 ×'+g.mult)}
  else{fx('play');if(g.players[a.seat].count<=2)toast(g.players[a.seat].name+' 还剩 '+g.players[a.seat].count+' 张')}
 }else fx()
 if(modal==='history'||modal==='counter')details(modal)
 scheduleBot(fresh?850:old.phase==='bid'&&g.phase==='play'?1400:820+Math.random()*410)
}
async function request(operation){
 if(pending)return
 pending=true;root.classList.add('loading');updateChoice()
 try{await operation()}finally{pending=false;root.classList.remove('loading');updateChoice()}
}
function act(action){
 if(room)return request(()=>net.act(action))
 try{setGame(step(g,action))}catch(e){toast(e.message)}
}
function solo(){
 me=0
 if(local){
  local.players[0].name=name
  setGame(local.phase==='over'?step(local,{type:'next'}):local,local.phase!=='over')
 }else setGame(create([{name},{name:'钱掌柜',bot:true},{name:'红袖',bot:true}],{start:0}))
}
function hint(){
 if(!options.length)options=moves(g.players[me].hand,g.last)
 if(!options.length){toast('没有能压过的牌，点「不出」即可');return}
 if(!hintIndex){const a=botAction(view(g,me));if(a.type==='pass'&&g.last){
  toast(g.landlord!==me&&g.leader!==g.landlord?'队友在领出，可以留牌不压':'这手可以不出，留住大牌')
 }else if(a.type==='play'){
  const index=options.findIndex(o=>o.cards.length===a.cards.length&&o.cards.every(c=>a.cards.includes(c)))
  if(index>0)options.unshift(...options.splice(index,1))
 }}
 choice=options[hintIndex++%options.length].cards.slice();updateChoice()
}
function readName(){
 const value=$('#nick')?.value.replace(/[\x00-\x1f<>&"'\x60]/g,'').trim()
 if(value){name=value;put('name',name)}
}
function copy(value){
 const fallback=()=>dialog('copy','长按复制',`<input readonly value="${esc(value)}">`)
 if(!navigator.clipboard)return fallback()
 navigator.clipboard.writeText(value).then(()=>toast('复制成功，发给好友即可'),fallback)
}
function leave(){
 if(room)return request(()=>net.leave())
 clearTimeout(botTimer);endDeal();g=null;endFinale();choice=[];close();render()
}
function command(id){
 if(pending)return
 if(id==='music'||id==='sound'){toggleAudio(id);return}
 if(id==='skip'){finishDeal(false);return}
 if(showingLast&&!['back','result'].includes(id))return
 if(dealing&&!['back','help','close','exit'].includes(id))return
 fx()
 if(id==='help')help()
 if(id==='close')close()
 if(id==='solo')solo()
 if(id==='friends')friends()
 if(id==='rename')dialog('name','修改昵称',`<input id="nick" maxlength="10" value="${esc(name)}">${btn('save','保存','gold stretch')}`)
 if(id==='save'){readName();close();render()}
 if(id==='resume')request(()=>net.resume())
 if(id==='create'){readName();request(()=>net.create(name))}
 if(id==='join'){
  const c=$('#code').value.trim();readName()
  if(!/^[1-9]\d{4}$/.test(c))return toast('请输入五位房间码')
  if(net.saved()===c){
   savedInvite=c;dialog('same','已在这个房间',`<p>重连原来的座位，或在当前标签页使用独立的访客座位。</p>${btn('resume','重连原座位','gold stretch')+btn('guest','以访客加入','stretch')}`)
  }else request(()=>net.join(c,name))
 }
 if(id==='guest')request(()=>net.join(savedInvite,name,true))
 if(id==='copy')copy(room.code)
 if(id==='invite')copy(location.origin+location.pathname+'#'+room.code)
 if(id==='start')request(()=>net.start())
 if(id==='back'){
  if(!room||!g||g.phase==='over')return leave()
  const cost=Math.min(g.players[me].chips,100*Math.max(1,g.bid)*g.mult*(g.landlord===me?2:1))
  dialog('leave','退出本局？',`<p>现在离桌将扣除 ${money(cost)} 枚筹码，由电脑接手。结算后离桌不额外扣除。</p><div class="rowbtn">${btn('exit','确认离桌')+btn('close','继续玩','gold')}</div>`)
 }
 if(id==='exit')leave()
 if(id==='next')room?request(()=>net.ready()):act({type:'next'})
 if(id==='result')result(showingLast)
 if(id==='replay'&&g?.phase==='over')showFinale()
 if(id==='history'||id==='counter')details(id)
 if(!g||me!==g.turn)return
 if(id.startsWith('bid'))act({type:'bid',value:+id.at(-1)})
 if(id==='hint')hint()
 if(id==='clear'){choice=[];updateChoice()}
 if(id==='play'&&choice.length&&analyze(choice,g.last))act({type:'play',cards:choice.slice()})
 if(id==='pass')act({type:'pass'})
}
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(b){command(b.dataset.do);return}
 if(e.target.classList.contains('shade'))return close()
 if(!dealing&&g?.phase!=='over'&&e.detail===0&&e.target.closest('[data-card]')){const c=+e.target.closest('[data-card]').dataset.card;choice=choice.includes(c)?choice.filter(x=>x!==c):choice.concat(c);updateChoice()}
 if(g&&!modal&&e.target.closest('.center,.tablecloth,.turn,.watermark')){choice=[];updateChoice()}
})
root.addEventListener('keydown',e=>{
 unlock()
 if(e.key==='Escape')close()
 if(e.key==='Enter'&&e.target.id==='code')command('join')
 if(e.key==='Enter'&&modal==='name'&&e.target.id==='nick')command('save')
})
function swipe(index){
 const {ids,start,before,remove}=drag
 const a=ids.slice(Math.min(start,index),Math.max(start,index)+1)
 choice=remove?before.filter(c=>!a.includes(c)):[...new Set(before.concat(a))]
 updateChoice()
}
root.addEventListener('pointerdown',e=>{
 unlock()
 const b=e.target.closest('[data-card]')
 if(!b||!e.isPrimary||!g||dealing||g.phase==='over'||pending)return
 e.preventDefault();root.setPointerCapture(e.pointerId)
 const elements=Array.from(b.parentElement.children),ids=elements.map(el=>+el.dataset.card)
 drag={ids,start:ids.indexOf(+b.dataset.card),id:e.pointerId,before:choice.slice(),remove:choice.includes(+b.dataset.card),x:elements.map(el=>el.getBoundingClientRect().left)}
 swipe(drag.start);fx()
})
root.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const i=Math.max(0,drag.x.findLastIndex(x=>x<=e.clientX))
 if(drag.last!==i){swipe(i);drag.last=i}
})
for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,()=>{drag=null})
const mode=new URLSearchParams(location.search).get('mode')
savedInvite=location.hash.match(/^#(\d{5})$/)?.[1]||''
render()
const incoming=window.GGBRoom?.take('doudizhu')
if(incoming){savedInvite=incoming;friends();command(net.saved()===incoming?'resume':'join')}
else if(savedInvite||mode==='online')friends()
else if(mode==='solo')solo()

