import {dealIn,canAnimateDeal,handPositions,settleHand} from '../ggb-deal.js?v=deal2'
import {create,apply,rank,suit,group,sortHand,points,describe,hint,bids,leading} from './engine.js?v=deal2'
import {read,save,connect} from './network.js?v=pair5a'

const $=x=>document.querySelector(x)
const root=$('#eighty')
root.innerHTML='<main id="stage"></main><dialog id="sheet" aria-label="牌桌菜单"></dialog><div id="toast" role="status"></div>'
const stage=$('#stage'), sheet=$('#sheet')
const params=new URLSearchParams(location.search)
const symbols=['♠','♥','♣','♦','王'], colors=['黑桃','红桃','梅花','方块','主牌']
const label=r=>['','','2','3','4','5','6','7','8','9','10','J','Q','K','A','小','大'][r]
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const seatIds=[0,1,2,3]
const net=connect(receive,toast)
let game=null, online=null, me=0, selected=new Set(), displayLast=false, lastTimer, botTimer, noteTimer
let screen='home', swipe=null, sound=read('sound')!==false, quick=!!read('fast'), ac, audioBuf, modal=''
let seats=[], lastTap=0, dealing=false, stopDeal
function cancelDeal(){
  stopDeal?.();stopDeal=null;dealing=false
}
function finishDeal(sort=true){
  if(!dealing)return
  const before=sort?handPositions('#hand [data-id]'):null
  cancelDeal()
  draw()
  settleHand('#hand [data-id]',before)
  scheduleBot()
}
function startDeal(){
  cancelDeal()
  if(game.phase!=='bid'||game.bid||game.passes||!canAnimateDeal()){
    draw(); scheduleBot();return
  }
  clearTimeout(botTimer)
  dealing=true
  draw()
  const counts=seatIds.map(i=>i===me?$('.myinfo small'):$('.pos'+rel(i)+' .who small'))
  try{
    stopDeal=dealIn({
      source:$('.shoe'),targets:seatIds.map(i=>i===me?null:$('.player.pos'+rel(i))),
      cards:Array.from(document.querySelectorAll('#hand [data-id]')),me,first:game.dealer,quick:!online&&quick,
      count(i,n){counts[i].textContent=(i!==me&&ally(i)?'队友 · ':'')+n+' 张'},
      tick:()=>tap('paper'),done:finishDeal
    })
  }catch{finishDeal(false)}
}
const paths={
  sound:'<path d="M11 4 5 9H2v6h3l6 5ZM15 8q4 4 0 8M18 5q7 7 0 14"/>',
  mute:'<path d="M11 4 5 9H2v6h3l6 5ZM16 9l6 6m0-6-6 6"/>',
  help:'<path d="M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1Zm0 0v14"/>',
  leave:'<path d="M14 5 7 12l7 7"/>',
  room:'<path d="M12 4v16M4 12h16"/>',
  join:'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm12 1h1m4 0h1m-6 5h1m4 0h1" stroke-width="2.2"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>',
  time:'<path d="M3 11a9 9 0 1 1 2 7M3 6v6h6m3-5v5l4 2"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
  hint:'<path d="M9 17h6c0-4 4-4 4-9a7 7 0 0 0-14 0c0 5 4 5 4 9ZM10 21h4"/>',
  eye:'<path d="M1 12q11-17 22 0-11 17-22 0Z"/><circle cx="12" cy="12" r="3"/>'
}
const icon=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[k]+'</svg>'
const btn=(a,t,cls='',disabled=false,aria='')=>'<button class="'+cls+'" data-act="'+a+'" '+(disabled?'disabled ':'')+(aria?'aria-label="'+aria+'"':'')+'>'+t+'</button>'
const round=(a,i,t)=>btn(a,icon(i),'round',false,t)
const name=i=>i===me?'你':esc(seats[i]?.name||'空位')
const ally=i=>i%2===me%2
const rel=i=>(i-me+4)%4
const sum=ids=>ids.reduce((a,v)=>a+points(v),0)
const rankSuit=id=>rank(id)>14?label(rank(id))+'王':colors[suit(id)]+label(rank(id))
function toast(text){
  const n=$('#toast')
  if(sheet.open)sheet.appendChild(n)
  else root.appendChild(n)
  n.textContent=text;n.className='show'
  clearTimeout(noteTimer);noteTimer=setTimeout(()=>n.className='',2350)
}
// Short filtered paper and felt sounds, generated locally on first interaction.
function enableAudio(){
  if(!sound)return
  try{
    if(!ac){
      ac=new (window.AudioContext||window.webkitAudioContext)()
      audioBuf=ac.createBuffer(1,Math.ceil(ac.sampleRate*.2),ac.sampleRate)
      const data=audioBuf.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    }
    if(ac.state==='suspended')ac.resume().catch(()=>{})
  }catch{}
}
function tap(type='pick'){
  if(!ac||!audioBuf||!sound||ac.state!=='running')return
  for(let i=0;i<(type==='play'?2:1);i++){
    const t=ac.currentTime+i*.025
    const src=ac.createBufferSource(),f=ac.createBiquadFilter(),amp=ac.createGain()
    src.buffer=audioBuf;f.type='bandpass';f.frequency.value=(type==='pick'?2600:!i&&type==='play'?300:1150)+Math.random()*350
    f.Q.value=.9
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(type==='paper'?.071:type==='pick'?.095:.24,t+.004)
    amp.gain.exponentialRampToValueAtTime(.0001,t+(type==='paper'?.084:type==='pick'?.06:.17))
    src.connect(f).connect(amp).connect(ac.destination);src.start(t)
  }
}
function fan(){
  return '<div class="fan" aria-hidden="true">'+[['5','♣'],['10','♥'],['K','♠']].map(([r,s],i)=>
    '<div class="artcard c'+i+'"><b>'+r+'<small>'+s+'</small></b><em>'+s+'</em><b>'+r+'<small>'+s+'</small></b></div>').join('')+'</div>'
}
function header(){
  const home=screen==='home'
  const back=home?'<a class="brand" href="https://goodgameboy.com/" aria-label="返回 GGB 大厅">GGB</a>':
    btn('exit',icon('leave')+(online?'房间 '+online.code:'单人练习'),'back')
  return '<header>'+back+'<div class="tools">'+(!home&&game&&!online?btn('speed',quick?'快放':'常速','speed'):'')+
    (!home&&game?.last?round('last','time','看上一墩'):'')+round('sound',sound?'sound':'mute',sound?'关闭音效':'开启音效')+
    btn('help',icon('help')+'<span>玩法</span>','guide',false,'玩法')+'</div></header>'
}
function home(){
  cancelDeal()
  clearTimeout(botTimer);clearTimeout(lastTimer);displayLast=false
  screen='home';online=null;game=null;me=0
  selected.clear()
  const code=net.resume(), old=read('solo')
  stage.className='home'
  stage.innerHTML=header()+'<section class="welcome"><div class="logotype"><h1>80<span>分</span></h1>'+
    '<div class="sub"><i></i>四人升级 · 拖拉机<i></i></div></div>'+fan()+
    '<div class="choices"><div class="twins">'+btn('create',icon('room')+'创建房间','gold')+
    btn('join',icon('join')+'加入房间','ivory')+'</div>'+
    btn('practice',icon('person')+(old?'继续练习':'单人练习'),'ghost')+
    (code?btn('resume','回到房间 '+esc(code),'textlink'):'<p>对家组队　·　两人即可开局，电脑补位</p>')+
    '</div></section>'
}
function close(){
  if($('#toast')?.parentElement===sheet)root.appendChild($('#toast'))
  sheet.close();sheet.innerHTML='';modal=''
  scheduleBot()
}
function popup(kind,title,html){
  if($('#toast')?.parentElement===sheet)root.appendChild($('#toast'))
  modal=kind
  sheet.innerHTML='<div class="pophead"><h2>'+title+'</h2>'+round('close','close','关闭')+'</div>'+html
  if(!sheet.open)sheet.showModal()
}
function form(kind,code=''){
  const createRoom=kind==='create'
  popup(kind,createRoom?'创建房间':'加入房间',
    '<form id="enter"><label>昵称<input name="nick" placeholder="随便起个名字" autocomplete="off" maxlength="12" value="'+esc(read('nick')||'')+'"></label>'+
    (createRoom?'<p>把房间码发给朋友。第二位进房的朋友默认坐你对面，开局前可以换座。</p>':
    '<label>五位房间码<input required name="code" inputmode="numeric" placeholder="00000" pattern="[0-9]{5}" maxlength="5" autocomplete="one-time-code" value="'+esc(code)+'"></label>')+
    '<button class="gold wide" type="submit">'+(createRoom?'创建好友房':'入座')+'</button></form>')
}
root.addEventListener('submit',e=>{
  e.preventDefault()
  const data=new FormData(e.target), name=data.get('nick').trim(), code=data.get('code')?.trim()
  save('nick',name)
  if(modal==='join'&&code===net.resume()&&read('seat.'+code))net.send('sync',{code})
  else net.send(modal,{name,code})
})
function receive(x){
  if(!x){
    close(); home();return
  }
  const old=online
  if(!old && params.has('room'))history.replaceState(null,'',location.pathname+'?mode=online')
  const fresh=!old||!old.game&&x.game||old.game?.number!==x.game?.number||old.game?.phase==='result'&&x.game?.phase!=='result'
  if(fresh || x.game?.phase==='result'&&old?.game?.phase!=='result'){
    close();selected.clear();displayLast=false;clearTimeout(lastTimer)
  }
  online=x;me=x.me;seats=x.seats;game=x.game
  if(dealing)cancelDeal()
  if(!game)return lobby()
  if(fresh&&old&&game.phase==='bid')return startDeal()
  if(!fresh&&old.rev!==x.rev){
    const previous=old.game
    if(previous.hands[me].length!==game.hands[me].length)selected.clear()
    if(game.count>previous.count)showTrick()
    if(game.phase==='play'&&game.trick.length){displayLast=false;tap('play')}
    if(game.turn===me&&previous.turn!==me&&document.visibilityState==='visible')navigator.vibrate?.(20)
  }
  draw()
}
function lobby(){
  screen='lobby';stage.className='lobby'
  const num=seats.filter(Boolean).length
  stage.innerHTML=header()+'<section class="waiting"><div class="sub"><i></i>好友房 · '+num+' / 4<i></i></div>'+
    btn('copy',online.code+icon('copy'),'code',false,'复制房间码 '+online.code)+
    '<div class="share">'+btn('copy','复制房间码')+'<i></i>'+btn('invite','复制邀请链接')+'</div><div class="places">'+seatIds.map(i=>{
      const s=seats[i]
      return btn('seat-'+i,'<small>'+['南','东','北','西'][i]+' · '+['自己','下家','队友','上家'][rel(i)]+'</small><strong>'+
      (s?esc(s.name):'坐这里')+'</strong><span>'+(s?(i===online.host?'房主':'已入座'):'空位')+'</span>','place p'+rel(i)+(s?' taken':'')+(ally(i)?' ally':''),!!s)
    }).join('')+'<div class="compass">对家<br>组队</div></div>'+
    '<p>'+(online.offline?'网络不稳，正在重连…':'点空位换座，开局后电脑补齐空位')+'</p>'+
    (online.host===me?btn('start',num<2?'等待好友加入':'开始对局','wide gold',num<2||online.offline):'<div class="waitmsg">等待房主开局</div>')+'</section>'
}
function solo(fresh=false){
  close();me=0;online=null
  seats=['我','青松','白鹤','流云'].map((name,i)=>({name,bot:!!i}))
  const saved=!fresh&&read('solo')
  clearTimeout(lastTimer);cancelDeal()
  game=saved||create()
  selected.clear();displayLast=false
  if(!saved)return startDeal()
  draw();scheduleBot()
}
function scheduleBot(){
  clearTimeout(botTimer)
  if(!game||dealing||online||game.phase==='result'||game.turn===me||displayLast||sheet.open)return
  botTimer=setTimeout(()=>submit(hint(game,game.turn),game.turn),quick?220:game.phase==='bury'?1100:710)
}
function trickDuration(){return game.phase==='result'?2200:!online&&quick?640:1490}
function showTrick(){
  clearTimeout(lastTimer)
  displayLast=true
  const hold=trickDuration()
  lastTimer=setTimeout(()=>{displayLast=false;draw();scheduleBot()},hold)
}
function submit(action,i=me){
  if(!game||displayLast||dealing)return
  if(online){
    return net.send(action.type==='next'?'next':'act',{action})
  }
  const n=game.count
  const err=apply(game,i,action)
  if(err)return toast(err)
  if(i===me)selected.clear()
  if(action.type==='next')return startDeal()
  tap('play')
  if(game.count>n)showTrick()
  draw();scheduleBot()
}

function card(id,hand=false,muted=false){
  const g=game,r=rank(id),s=suit(id),sym=r>14?'王':symbols[s], main=group(g,id)===4
  const red=s===1||s===3||r===16
  const chosen=hand&&selected.has(id)
  const cl='paper'+(red?' red':'')+(main?' trump':'')+(chosen?' chosen':'')+(muted?' muted':'')
  const index='<b>'+label(r)+'</b><i>'+sym+'</i>'
  const mark='<em>'+(main?'主':points(id)?'·'+points(id):'')+'</em>'
  const body=index+mark+'<span>'+(r>14?'★':sym)+'</span>'
  return hand?'<button class="'+cl+'" data-id="'+id+'" aria-label="'+rankSuit(id)+(main?' 主牌':'')+'" aria-pressed="'+chosen+'">'+body+'</button>':
    '<div class="'+cl+'">'+body+'</div>'
}
function pile(ids){
  return '<div class="pile" style="--n:'+Math.max(1,ids.length-1)+'">'+ids.map(id=>card(id)).join('')+'</div>'
}
function status(){
  const g=game
  const trump=g.trump===-1?'待定':g.trump===4?'无主':symbols[g.trump]
  return '<div class="score"><div>级牌 <b>'+label(g.level)+'</b></div><div>主 <b class="'+([1,3].includes(g.trump)?'coral':'')+'">'+trump+'</b></div>'+
    '<div class="meter">闲家 <strong>'+g.score+'</strong> / 80<i style="width:'+Math.min(100,g.score/80*100)+'%"></i></div>'+
    btn('level','第 '+g.number+' 局 <span>局况</span>','levels')+'</div>'
}
function portrait(i){
  const g=game,active=!dealing&&i===g.turn&&!displayLast, dealer=g.dealer===i&&(g.phase!=='bid'||g.bid||g.number>1)
  return '<div class="player pos'+rel(i)+(active?' current':'')+(ally(i)?' partner':'')+'">'+
    '<div class="crest"><strong>'+['南','东','北','西'][i]+'</strong>'+(dealer?'<em>庄</em>':'')+'</div>'+
    '<div class="who"><b>'+name(i)+'</b><small>'+(i===me+2||i===me-2?'队友 · ':'')+g.hands[i].length+' 张</small></div></div>'
}
function bidText(b){
  if(b.power>2)return (b.power===4?'双大王':'双小王')+'无主'
  return symbols[b.suit]+label(game.level)+(b.power===2?' 一对':'')
}
function prompt(){
  const g=game, mine=g.turn===me
  if(dealing)return '轮流发牌 · 每家 25 张，留底 8 张'
  if(online?.offline)return '网络不稳，正在重连…'
  if(displayLast)return name(g.last.winner)+' 拿下这一墩 · '+g.last.points+' 分'
  if(g.phase==='bid'){
    if(!mine)return '等 '+name(g.turn)+' 亮主'
    return bids(g,me).length?(g.bid?'轮到你反主，也可以不反':'选一种花色亮主，或选择不亮'):(g.bid?'没有更大的组合，点「不反」':'没有可亮的级牌，点「不亮」')
  }
  if(g.phase==='bury')return mine?'选 8 张埋底，尽量少埋分牌':'庄家 '+name(g.dealer)+' 正在埋底'
  if(!mine)return '等 '+name(g.turn)+' 出牌'
  if(!g.trick.length)return '你先出，单张、对子、连对或甩牌'
  const lead=g.trick[0].cards,col=group(g,lead[0]),n=g.hands[me].filter(id=>group(g,id)===col).length
  return n?'跟 '+colors[col]+' · '+describe(g,lead)+' '+lead.length+' 张'+(n<lead.length?'，缺 '+(lead.length-n)+' 张可垫牌':''):
    '缺'+colors[col]+'，可垫牌'+(col===4?'':'或用主牌毙')+' · 共 '+lead.length+' 张'
}
function court(){
  const g=game,plays=displayLast?g.last.plays:g.trick
  let center='',played=''
  if(dealing){
    center='<div class="auction"><div class="shoe"></div></div>'
  } else if(displayLast||g.phase==='play'){
    const winner=displayLast?g.last.winner:leading(g)
    const total=sum(plays.flatMap(p=>p.cards))
    center='<div class="center"><small>第 '+(g.count+Number(!displayLast))+' 墩</small><strong>'+total+' <small>分</small></strong></div>'
    played=plays.map((p,j)=>'<div class="played pos'+rel(p.seat)+(p.seat===winner?' high':'')+(j===plays.length-1?' new':'')+'">'+
      pile(p.cards)+'<small>'+(p.failed?'甩牌失败':p.seat===winner?(displayLast?'收牌':'最大'):j===0?'首出':'')+'</small></div>').join('')
  } else {
    const bid=g.bid
    const faces=bid?Array.from({length:Math.min(bid.power,2)},()=>bid.power===4?53:bid.power===3?52:bid.suit*13+g.level-2):g.shown!==null?[g.shown]:null
    center='<div class="auction">'+(faces?pile(faces):'<div class="backs"><i></i><i></i><i></i></div>')+
      '<b>'+(bid?name(bid.seat)+' 亮了 '+bidText(bid):faces?'翻底定主':'首家亮主')+'</b><small>'+(g.phase==='bury'?'庄家拿底 · 扣回 8 张':bid?'连续 '+g.passes+' 家未反主':'每人 25 张 · 底牌 8 张')+'</small></div>'
  }
  return '<section class="court">'+seatIds.filter(i=>i!==me).map(portrait).join('')+center+played+'</section>'
}
function actionRow(){
  const g=game
  if(dealing)return btn('skip','跳过发牌','ghost')
  if(displayLast||g.turn!==me)return ''
  if(g.phase==='bid'){
    const list=bids(g,me)
    return btn('pass',g.bid?'不反':'不亮',list.length?'ghost':'gold')+list.map((b,i)=>btn('bid-'+i,bidText(b),'gold')).join('')
  }
  return btn('cancel','重选','ghost',!selected.size)+btn('hint',icon('hint')+(g.phase==='bury'?'帮我选':'提示'),'ghost')+
    btn('play','出牌','gold',true)
}
function hand(){
  const g=game, list=dealing?g.hands[me]:sortHand(g,g.hands[me])
  const w=Math.min(1180,stage.clientWidth), compressed=matchMedia('(max-height:510px) and (orientation:landscape)').matches
  const space=w-parseFloat(getComputedStyle(stage).paddingLeft)-parseFloat(getComputedStyle(stage).paddingRight)-(w>650?26:0)
  const cw=compressed?42:w>=850?70:w>=540?57:w<366?42:48
  const rowLimit=Math.max(9,Math.floor((space-cw)/(compressed?18:w>=850?30:w<365?19:22))+1)
  const n=Math.ceil(list.length/Math.max(1,Math.ceil(list.length/rowLimit)))
  const col=g.trick.length?group(g,g.trick[0].cards[0]):-1
  const must=g.turn===me&&col>=0&&g.hands[me].filter(id=>group(g,id)===col).length>=g.trick[0].cards.length
  let html=''
  for(let i=0;i<list.length;i+=n){
    const row=list.slice(i,i+n)
    const delta=Math.min(cw-4,(space-cw)/Math.max(1,row.length-1))
    html+='<div class="line" style="--delta:'+delta+'px">'+row.map(id=>card(id,true,must&&group(g,id)!==col)).join('')+'</div>'
  }
  const role=dealing?'接牌中':g.phase==='bid'&&!g.bid&&g.number===1?'亮主中':g.dealer===me?'庄家':ally(g.dealer)?'帮庄':'闲家'
  return '<div class="myinfo"><b>我 · '+role+'</b><small>'+list.length+' 张</small><span id="pick"></span>'+
    (g.phase==='play'&&g.dealer===me?btn('bottom',icon('eye')+'底牌','see'):'')+'</div>'+
    '<section id="hand" style="--cw:'+cw+'px">'+html+'</section>'
}
function selection(){
  if(!game||!$('#pick'))return
  const g=game,n=selected.size, bury=g.phase==='bury'
  const cards=Array.from(selected)
  const can=$('[data-act=cancel]'),play=$('[data-act=play]')
  if(can)can.disabled=!n
  if(play){
    play.disabled=bury?n!==8:!n||!!g.trick.length&&n!==g.trick[0].cards.length
    play.textContent=bury?'埋底 '+n+'/8':'出牌'+(n?' '+n:'')
  }
  $('#pick').textContent= dealing?'':n?(bury?'已选 '+n+'/8':describe(g,cards)+' · '+n+' 张')+(sum(cards)?' · '+sum(cards)+' 分':''):
    (g.phase==='bid'?'金边为主牌':g.turn===me&&!displayLast?'点选或横滑多选':'')
  for(const el of document.querySelectorAll('#hand button')){
    const yes=selected.has(+el.dataset.id)
    el.classList.toggle('chosen',yes);el.setAttribute('aria-pressed',String(yes))
  }
}
function draw(){
  if(!game)return
  swipe=null
  screen='game'
  const g=game
  if(!online)save('solo',g)
  if(g.phase==='result'&&!displayLast)return end()
  const mine=!dealing&&g.turn===me&&!displayLast
  const controls=actionRow()
  stage.className='playing'+(mine?' myturn':'')+(displayLast?' taking':'')
  stage.innerHTML=header()+status()+court()+
    '<div class="prompt" role="status">'+prompt()+'<span id="timer"></span></div>'+
    '<div class="acts">'+(controls||'<span class="pending">'+(displayLast?(ally(g.last.winner)?'我方':'对方')+'收牌':g.phase==='bid'?'轮流亮主':g.phase==='bury'?'庄家选牌':(g.trick.length?'第 '+(g.trick.length+1)+' 家出牌':'等待出牌'))+'</span>')+'</div>'+hand()
  selection();clock()
  if(displayLast)collectTrick()
}
// Let the whole trick sit on the felt before gathering it toward the winner.
function collectTrick(){
  if(!canAnimateDeal())return
  const target=rel(game.last.winner)
  const to=(target?$('.player.pos'+target):$('#hand')).getBoundingClientRect()
  const piles=Array.from(document.querySelectorAll('.played'))
  const rects=piles.map(el=>el.getBoundingClientRect())
  const hold=trickDuration()
  const duration=hold<1000?165:330
  piles.forEach((el,i)=>{
    const r=rects[i],x=to.left+to.width/2-r.left-r.width/2,y=to.top+to.height/2-r.top-r.height/2
    el.animate([{translate:'0px 0px',scale:1,opacity:1},{translate:x+'px '+y+'px',scale:.45,opacity:0}],
      {duration,delay:hold-duration-10,fill:'forwards',easing:'cubic-bezier(.55,.03,.7,.86)'})
  })
}
function clock(){
  const node=$('#timer')
  if(dealing||!node||!online?.until||displayLast||online.seats[game.turn].auto)return
  node.textContent=' · '+Math.max(0,Math.ceil((online.until-Date.now())/1000))+'s'
}
setInterval(clock,500)
function levels(){
  const g=game
  return '<div class="pairline">'+[me%2,1-me%2].map((t,i)=>'<div><small>'+(i?'对方':'我方')+' · '+(t===g.dealer%2?'庄方':'闲方')+'</small><strong>'+
    (g.result&&g.result.before[t]!==g.levels[t]?label(g.result.before[t])+' → ':'')+label(g.levels[t])+'</strong></div>').join('')+'</div>'
}
function end(){
  const g=game,r=g.result
  stage.className='result'
  stage.innerHTML=header()+'<section class="summary"><div class="sub"><i></i>第 '+g.number+' 局 · '+(r.champion?'全场结束':'结算')+'<i></i></div>'+
    '<h1>'+(ally(r.winner)?'我方':'对方')+(r.champion?'通关':r.winner===g.dealer%2?'守庄':'上庄')+'</h1>'+
    '<p>闲家共拿 <b>'+g.score+' 分</b> · '+(r.champion?'打 A 成功':r.up?'胜方升 '+r.up+' 级':'换庄不升级')+'</p>'+levels()+
    '<p>底牌 '+sum(g.bottom)+' 分 · '+(r.multiple?'闲家抠底 × '+r.multiple+'，加 '+r.bonus+' 分':'庄方守底')+'</p>'+
    pile(g.bottom)+'<p>'+(r.champion?'再开一场，从 2 开始':'下局由 '+name(r.nextDealer)+' 坐庄，打 '+label(g.levels[r.winner]))+'</p>'+
    (!online||online.host===me?btn('next',r.champion?'再开一场':'下一局','gold wide'):'<div class="waitmsg">等房主开下一局</div>')+
    btn('last','回看最后一墩','textlink')+'</section>'
}
function review(){
  const l=game.last
  popup('last','第 '+game.count+' 墩 · '+l.points+' 分',l.plays.map((p,j)=>
    '<div class="review"><b>'+name(p.seat)+(p.seat===l.winner?' · 收牌':'')+'<small>'+(j===0?'首出 · ':'')+(p.failed?'甩牌失败':describe(game,p.cards))+'</small></b>'+pile(p.cards)+'</div>').join(''))
}
function rules(){
  popup('help','80分怎么玩','<article><h3>你和对面是一队</h3><p>两副牌共 108 张，每人 25 张，底牌 8 张。闲家要抢到 <b>80 分</b> 才能上庄，庄家和队友要把闲家压在 80 分以下。5 算 5 分，10 和 K 各算 10 分。</p>'+
    '<p>每局把 108 张牌随机洗一次，从首家起轮流发 25 圈，最后 8 张留底。真人和电脑按同一顺序拿牌，不按牌力重发。发完后自动理牌。</p>'+
    '<h3>① 亮主，庄家埋底</h3><p>首局打 2，先亮的人坐庄。亮哪门级牌，哪门就是主。单张级牌可被同花色的一对级牌反主，双小王更高，双大王最高。用双王定主时，只有级牌和王是主牌。没人亮就翻底定主。庄家拿底，再选 8 张扣下。</p>'+
    '<h3>② 跟牌，抢下这一墩</h3><p>庄家先出，之后每墩由赢家先出。每人都出一样多的牌。先跟同门，有连对跟连对，有对子跟对子；同门不足就全跟上，用其他牌补足。缺门时可用同牌型的全主牌压过副牌。</p>'+
    '<p>例如打 2、红桃为主时，♠8 ♠8 ♠9 ♠9 是拖拉机。级牌从原来的花色中跳过。也能甩同门多组牌，如果别人能压住其中一组，就只出被压的小组，不罚分。</p>'+
    '<p>主牌从大到小为大王、小王、主级牌、其他级牌、主花色 A 到 2。相同大小先出为大。金边标主牌，点选或横滑多选，再点出牌。提示只帮你选牌。</p>'+
    '<h3>③ 抠底与升级</h3><p>闲家赢末墩，底分按首家最长组合翻倍。单张 ×2、对子 ×4、两连对 ×8，每多一对再翻倍。闲家 0 分庄方升 3 级，5–35 分升 2 级，40–75 分升 1 级。80 分换庄，之后每多 40 分闲方升 1 级。守庄由对家接庄，换庄由下家接庄。打 A 守庄成功就通关。</p>'+
    '<p>联机时每手有 75 秒，埋底 100 秒，超时电脑代出。刷新后用原浏览器回房。主动离开对局会让电脑接手。</p></article>'+btn('close','知道了','gold wide'))
}

function choose(ids,undo){
  selected=new Set(undo||[])
  for(const id of ids){
    if(swipe?.remove)selected.delete(id)
    else if(game.phase!=='bury'||selected.size<8)selected.add(id)
  }
  selection()
}
function chooseOne(id){
  if(!game||game.phase==='bid'||displayLast||game.phase==='result')return
  if(selected.has(id))selected.delete(id)
  else if(game.phase!=='bury'||selected.size<8)selected.add(id)
  else return toast('已选 8 张，先取消一张再换牌')
  tap();selection()
}
root.addEventListener('pointerdown',e=>{
  enableAudio()
  const card=e.target.closest('#hand [data-id]')
  if(!card||!e.isPrimary||displayLast||game.phase==='bid'||online?.offline)return
  const id=+card.dataset.id
  const cards=Array.from(card.parentElement.children)
  const bounds=cards.map(el=>el.getBoundingClientRect().left)
  swipe={pointer:e.pointerId,remove:selected.has(id),start:cards.indexOf(card),items:cards.map(el=>+el.dataset.id),bounds,before:new Set(selected),last:id}
  card.setPointerCapture(e.pointerId)
  chooseOne(id)
})
root.addEventListener('pointermove',e=>{
  if(!swipe||swipe.pointer!==e.pointerId)return
  const {bounds,items,start,before}=swipe
  let i=bounds.length-1
  while(i>0&&bounds[i]>e.clientX)i--
  if(swipe.last===items[i])return
  swipe.last=items[i]
  choose(items.slice(Math.min(start,i),Math.max(start,i)+1),before)
  if(Date.now()-lastTap>50){tap();lastTap=Date.now()}
})
root.addEventListener('pointerup',()=>swipe=null)
root.addEventListener('pointercancel',()=>{
  if(swipe){selected=swipe.before;swipe=null;selection()}
})
root.addEventListener('click',async e=>{
  const el=e.target.closest('[data-act]')
  if(!el){
    const c=e.target.closest('#hand [data-id]')
    if(c&&e.detail===0)chooseOne(+c.dataset.id)
    return
  }
  const a=el.dataset.act
  if(el.disabled||root.classList.contains('busy')&&!['help','sound'].includes(a))return
  if(a!=='sound')tap()
  if(a==='skip')finishDeal(false)
  if(a==='close')close()
  if(a==='help')rules()
  if(a==='sound'){
    sound=!sound;save('sound',sound)
    if(sound){enableAudio();tap()}
    el.innerHTML=icon(sound?'sound':'mute');el.setAttribute('aria-label',sound?'关闭音效':'开启音效')
  }
  if(a==='speed'){
    quick=!quick;save('fast',quick);el.textContent=quick?'快放':'常速';scheduleBot()
  }
  if(a==='practice'||a==='fresh')solo(a==='fresh')
  if(a==='resume')net.send('sync',{code:net.resume()})
  if(a==='create'||a==='join')form(a)
  if(a==='start')net.send('start')
  if(a.startsWith('seat-'))net.send('seat',{seat:+a.slice(-1)})
  if(a==='copy'||a==='invite'){
    const invite=new URL(location.origin+location.pathname)
    invite.searchParams.set('room',online.code)
    const value=a==='copy'?online.code:invite.href
    const title=a==='copy'?'房间码':'邀请链接'
    try{await navigator.clipboard.writeText(value);toast(title+'已复制')}
    catch{popup('copy','复制'+title,'<input readonly value="'+esc(value)+'">');sheet.querySelector('input').select()}
  }
  if(a==='bottom')popup('bottom','已埋底牌 · '+sum(game.bottom)+' 分',pile(game.bottom))
  if(a==='last')review()
  if(a==='level')popup('level','第 '+game.number+' 局',levels()+'<p>当前打 '+label(game.level)+'，'+
    (game.trump===-1?'正在亮主':game.trump===4?'无主':colors[game.trump]+'为主')+'。闲家已拿 '+game.score+' 分。</p>'+
    (game.phase==='bid'&&!game.bid&&game.number===1?'':'<p>'+name(game.dealer)+' 坐庄，'+name((game.dealer+2)%4)+' 帮庄。</p>')+
    btn('help','详细玩法','ghost wide'))
  if(a==='exit')popup('exit',online?'离开房间？':'暂停练习',online?
    '<p>'+(game?'主动离桌会由电脑接管你的座位，不能再坐回原位。':'离开后可以凭房间码重新加入。')+'</p>'+btn('leave','离开房间','ghost wide')+btn('close','留在牌桌','gold wide'):
    '<p>进度会自动保存在这台设备上。</p>'+btn('leave','返回首页','ghost wide')+btn('fresh','重新发牌','ghost wide')+btn('close','继续练习','gold wide'))
  if(a==='leave'){
    if(online)net.send('leave')
    else {close();home()}
  }
  if(a==='pass')submit({type:'pass'})
  if(a.startsWith('bid-'))submit(bids(game,me)[+a.slice(4)])
  if(a==='cancel'){selected.clear();selection()}
  if(a==='hint')choose(hint(game,me).cards)
  if(a==='play')submit({type:game.phase,cards:Array.from(selected)})
  if(a==='next')submit({type:'next'})
})
sheet.addEventListener('cancel',e=>{e.preventDefault();close()})
document.addEventListener('keydown',e=>{
  if(sheet.open||!game||e.repeat||e.target.closest('button'))return
  if(e.key==='Escape'){selected.clear();selection()}
  if(e.key==='Enter')$('[data-act=play]')?.click()
})
let resize
window.addEventListener('resize',()=>{
  clearTimeout(resize);resize=setTimeout(()=>{if(dealing)finishDeal(false);else if(game)draw()},100)
})
home()
const incoming=window.GGBRoom?.take('eighty')
if(incoming){form('join',incoming);$('#enter').requestSubmit()}
else if(/^[0-9]{5}$/.test(params.get('room')||''))form('join',params.get('room'))
else if(params.get('mode')==='solo')solo()
else if(params.get('mode')==='online'&&net.resume())net.send('sync',{code:net.resume()})

