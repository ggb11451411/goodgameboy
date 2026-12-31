import {create,step,view,pending,botAction,hint,waits} from './rules.js'
import {face} from './tiles.js'
import {createNet} from './net.js?v=rejoin1'

const q=s=>document.querySelector(s), root=q('#mj'), params=new URLSearchParams(location.search)
const read=(k,d=null)=>{try{return JSON.parse(localStorage.getItem('ggb.shu.v1.'+k))??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem('ggb.shu.v1.'+k,JSON.stringify(v))}catch{}}
const safe=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const assets=new URL('./',import.meta.url).href
const home='https://goodgameboy.com/'+(params.get('ggbLang')==='en'?'en/':'')
const site='https://ggb-mahjong.glitteringlatch32.chatgpt.site'
const net=createNet(receive,toast,/^(www\.)?goodgameboy\.com$/i.test(location.hostname)?site+'/api/room':'/api/room')
const winds='东南西北', suits='万筒条', suit=t=>Math.floor(t/9), tileName=t=>'一二三四五六七八九'[t%9]+suits[suit(t)]
const names=['我','竹影','临江','听松'], signed=n=>n>0?'+'+n:String(n)
const format=i=>room?safe(room.seats[i]?.name||winds[i]+'家'):names[i]
const opts={exchange:'换三张',lack:'定缺',play:'出牌',claim:'响应',over:'结算'}
const moves={peng:'碰',gang:'杠',an:'暗杠',bu:'补杠',hu:'胡',pass:'过'}
let v=null, mine=null, room=null, me=0, solo=null, botTimer, toastTimer, animTimer
let selected=[], order=[], modal='', busy=false, speed=read('speed',1), sound=read('sound',true), ctx
let nick=read('name','牌友'+Math.floor(Math.random()*900+100)), invite=params.get('room')||''
let stored=read('save'), record=read('record',{rounds:0,wins:0,best:0})
const icons={
 close:'M5 5l14 14M5 19 19 5', back:'M14 5 7 12l7 7',
 user:'M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 add:'M2 20v-1q0-5 7-5t7 5v1M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 7v6m-3-3h6',
 join:'M4 10v11h16V10M2 10l10-8 10 8m-13 11v-8h6v8',
 book:'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 5q6 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
 history:'M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l3 2', copy:'M9 9h12v12H9zM15 6V3H3v12h3',
 tips:'M9 21h6M9 17c0-4-4-4-4-9a7 6.5 0 1 1 14 0c0 5-4 5-4 9z',
 play:'M6 3.5 20 12 6 20.5z',check:'M3 12l6 6L21 5', redo:'M20 4v6h-6m6 0a8.5 8.5 0 1 0 0 6',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'
}
const icon=k=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const key=(op,title,id=op)=>`<button class="key" data-op="${op}" aria-label="${title}" title="${title}">${icon(id)}</button>`
const button=(op,txt,cls='',disabled=false)=>`<button class="btn ${cls}" data-op="${op}" ${disabled?'disabled':''}>${txt}</button>`
const allFaces=Array.from({length:27},(_,t)=>face(t))
const tile=(t,c='')=>`<i class="tile ${c} ${t==null?'back':''}" ${t==null?'aria-hidden="true"':'title="'+tileName(t)+'"'}>${allFaces[t]||''}</i>`
const fan=()=>`<div class="fan" aria-hidden="true">${tile(18)}${tile(13)}${tile(4)}</div>`
function toast(msg){
 if(q('#dialog').open){
  const notice=q('#dialog .error')
  if(notice){notice.textContent=msg;notice.scrollIntoView({block:'nearest'});return}
 }
 q('#msg').textContent=msg
 q('#msg').classList.add('show')
 clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>q('#msg').classList.remove('show'),2300)
}
function unlock(){
 if(!sound)return
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch{}
}
// Short resonances and a filtered impact model the different sounds of picking up and placing a tile.
function fx(type='tap'){
 if(!sound||!ctx)return
 const hit=(delay,gain,pitch)=>{
  const at=ctx.currentTime+delay
  const n=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.034),ctx.sampleRate)
  const d=n.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-7*i/d.length)
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
  s.buffer=n;f.type='bandpass';f.frequency.value=pitch*3.4;g.gain.value=gain
  s.connect(f).connect(g).connect(ctx.destination);s.start(at)
  for(const [r,len,am] of [[.46,.076,.38],[1,.084,.48],[2.76,.043,.32],[4.15,.04,.11]]){
   const o=ctx.createOscillator(),a=ctx.createGain()
   o.frequency.value=pitch*r;a.gain.setValueAtTime(gain*am,at);a.gain.exponentialRampToValueAtTime(.0001,at+len)
   o.connect(a).connect(ctx.destination);o.start(at);o.stop(at+len)
  }
 }
 if(type==='deal'){for(let i=0;i<12;i++)hit(i*.033,.105,480+Math.random()*420)}
 else if(type==='tap')hit(0,.10,1040)
 else if(type==='pick')hit(0,.15,825)
 else{hit(0,.24,565+Math.random()*40);hit(.024,.15,820);if(type!=='discard')hit(.13,.21,590)}
}
function header(game=false){
 return `<header>${game||room?key('back','离开牌桌'):`<a class="brand" href="${home}" aria-label="GGB 游戏大厅">${icon('back')}<img src="${assets}ggb.svg" alt="GGB"></a>`}
 ${game?`<span class="mode">${room?'房间 '+room.code:'单人练习'}<em></em>第 ${v.round} 局</span>`:''}
 <span class="spacer"></span>${room&&!room.online?'<span class="warning">重连中</span>':''}
 ${game?key('history','牌局记录')+(solo?`<button class="key speed" data-op="speed" title="电脑速度">${speed}×</button>`:''):''}
 ${game?key('book','玩法说明'):`<button data-op="book" class="guide">${icon('book')}玩法</button>`}
 ${key('sound',sound?'关闭音效':'开启音效',sound?'sound':'mute')}
 ${document.fullscreenEnabled?key('expand','切换全屏'):''}</header>`
}
function menu(){
 const has=stored?.phase&&stored.phase!=='over'
 return `${header()}<div class="menu">
 <h1><img src="${assets}gold.webp" alt="四川麻将"><b>血战<br>到底</b></h1>
 ${fan()}
 <div class="choices">
 ${button(has?'continue':'solo',icon('play')+(has?'继续单人局':'单人开局'),'primary entry')}
 <div class="row">${button('create',icon('add')+'创建房间','entry')}${button('join',icon('join')+'加入房间','entry')}</div>
 <div class="extra">${net.saved()?`<button data-op="resume">${icon('redo')}返回房间 ${net.saved()}</button>`:''}
 ${has?'<button data-op="restart">重新发牌</button>':''}
 ${!net.saved()&&!has?'<span>四人血战</span><i></i><span>换三张</span><i></i><span>定缺</span>':''}</div>
 </div></div>`
}
function lobby(){
 const n=room.seats.filter(s=>s&&!s.bot&&s.online).length
 return `${header()}<section class="room panel"><h2>好友房</h2>
 <p>把五位房间码发给朋友</p>
 <button class="code" data-op="copy">${room.code}${icon('copy')}</button>
 <div class="chairs">${room.seats.map((s,i)=>`<div class="chair ${s?'':'empty'}"><strong>${winds[i]}</strong><span>${s?format(i):'空位'}</span><small>${s?(!s.online?'离线':(me===i?'我 · ':'')+(room.host===i?'房主':'已入座')):'电脑补位'}</small></div>`).join('')}</div>
 ${room.host===me?button('start',n<2?'等待好友入座':'开始游戏 · '+n+' 人','primary entry',n<2):'<p>等待房主开局</p>'}
 ${button('share','复制邀请链接','entry')}</section>`
}
function handOrder(){
 const a=mine.hand.slice()
 if(v.drawn!=null){a.splice(a.indexOf(v.drawn),1);a.push(v.drawn)}
 return a
}
function melds(p){
 return p.melds.map(m=>`<span class="set">${tile(m.type==='an'?null:m.tile)}${tile(m.tile)}${tile(m.type==='an'?null:m.tile)}${m.type!=='peng'?tile(m.tile,'stack'):''}</span>`).join('')
}
function side(i){
 const p=v.players[i],pos=(i-me+4)%4
 const title=p.win?('胡 · '+p.win.order):v.phase==='exchange'||v.phase==='lack'?(p.ready?'已选':''):p.lack<0?'':'缺'+suits[p.lack]
 const active=!p.win&&(v.phase==='play'?v.turn===i:v.phase==='claim'?i===me&&v.actions.length:!p.ready)
 const robot=room?room.seats[i]?.bot:i!==me
 return `<button class="seat pos${pos} ${active?'active':''} ${p.win?'won':''}" data-op="detail-${i}">
 <strong>${winds[i]}${v.dealer===i?'<i>庄</i>':''}</strong>
 <span><b>${i===me?'我':format(i)}</b><small>${robot?'电脑 ':room&&room.seats[i]?.auto?'托管 ':''}${signed(p.score)}</small></span>
 ${title?`<em>${title}</em>`:''}</button>`
}
function rack(i){
 const p=v.players[i]
 return `<div class="rack rack${(i-me+4)%4}">${melds(p)}${(p.hand||Array(p.count).fill(null)).map(t=>tile(t)).join('')}${p.win&&p.win.from!==i?tile(p.win.tile,'winTile'):''}</div>`
}
function river(i){
 const a=v.players[i].discards
 const last=v.last?.type==='discard'&&v.last.seat===i
 const at=(i-me+4)%4
 return `<div class="river river${at}"><div style="--cols:${a.length>18?8:6};--shrink:${a.length>24?0.75:a.length>18?0.86:1}">${a.map((t,j)=>tile(t,(last&&j===a.length-1?'latest ':'')+(selected.length&&order[selected[0]]===t?'match':''))).join('')}</div></div>`
}
function dial(){
 return `<div class="dial">${[0,1,2,3].map(k=>`<b class="wind w${k} ${v.turn===(me+k)%4?'lit':''}">${winds[(me+k)%4]}</b>`).join('')}<strong>${v.left}</strong><small>余牌</small></div>`
}
function deadline(){return room&&v.actions.length?'<time></time>':''}
function exchange(){
 const choosing=!!v.actions.length, change=v.phase==='exchange', rec=choosing&&!change?hint(v).suit:-1
 const give=change?selected.map(j=>order[j]):v.incoming
 return `<section class="choose">
 <h2>${opts[v.phase]}${deadline()}</h2>
 <p>${!choosing?'已选好，等待其他玩家…':change?'选三张同花色的牌，和另一家交换':'选一门先打完，手里有这门牌就不能胡'}</p>
 ${change?`<div class="slots">${[0,1,2].map((k)=>`<button data-op="slot-${k}" aria-label="取消第${k+1}张">${give[k]!=null?tile(give[k]):'＋'}</button>`).join('')}</div>`:`<div class="received">从${['','上家','对家','下家'][v.direction]}换入 ${give.map(t=>tile(t)).join('')}</div>`}
 <div class="row">${choosing?(change?button('hint',icon('tips')+'推荐')+button('exchange','确认交换','primary',give.length!==3):[0,1,2].map(k=>button('lack-'+k,'缺'+suits[k]+`<small>${order.filter(t=>suit(t)===k).length} 张${rec===k?' · 推荐':''}</small>`,rec===k?'primary lack':'lack')).join('')):`<span>${v.players.filter(p=>p.ready).length} / 4 已选</span>`}</div></section>`
}
function cards(){
 const ex=v.phase==='exchange'
 const drawn=v.drawn!=null
 const playable=new Set(v.actions.filter(a=>a.type==='discard').map(a=>a.tile))
 const inflow=v.incoming.slice()
 return `<div class="myhand">${order.map((t,j)=>{
  const k=inflow.indexOf(t), incoming=k!==-1
  if(incoming)inflow.splice(k,1)
  const can=ex?(!selected.length||suit(t)===suit(order[selected[0]])):!playable.size||playable.has(t)
  const active=selected.includes(j)
  const isNew=drawn&&j===order.length-1
  return `<button class="handcard ${active?'selected':''} ${can?'':'dim'} ${isNew?'drawn':''} ${incoming?'new':''}" aria-label="${tileName(t)}${isNew?' 新摸':''}" aria-pressed="${active}" data-op="card-${j}">${tile(t)}</button>`
 }).join('')}</div>`
}

function playable(j){return v.actions.some(a=>a.type==='discard'&&a.tile===order[j])}
function actions(){
 const sel=selected[0], t=order[sel]
 const discarding=v.actions.some(a=>a.type==='discard')
 const needed=order.some(t=>suit(t)===mine.lack)
 const listen=waits(v,discarding?t:undefined)
 const message=mine.win?'已胡牌，观战中':v.phase==='claim'?(v.actions.length?(winds[v.offer.from]+'家'+(v.offer.rob?'补杠':'打出')+tileName(v.offer.tile)):'等待其他玩家…'):
 discarding?(sel!=null?'再点一次打出'+tileName(t):needed?'先打完'+suits[mine.lack]+'牌':'轮到你出牌'):winds[v.turn]+'家出牌中'
 let buttons=v.actions.map((a,i)=>{
  if(a.type==='discard')return ''
  let label=a.type==='hu'&&v.phase==='play'?'自摸':moves[a.type]
  if(a.type==='an'||a.type==='bu')label+=tileName(a.tile)
  return button('action-'+i,label,a.type==='hu'?'winbtn':a.type==='pass'?'':'primary')
 }).join('')
 if(discarding)buttons+=button('hint',icon('tips')+'提示')+button('discard',sel==null?'出牌':'打 '+tileName(t),'primary',sel==null)
 if(mine.win&&solo)buttons+=button('fast','直接结算')
 return `<div class="toolbar">
 <div class="prompt">${v.actions.length&&v.offer?tile(v.offer.tile):''}${listen.length&&v.phase!=='claim'?`<button data-op="waits" class="listens">${discarding?'打出后听':'听'} ${listen.slice(0,5).map(x=>tile(x)).join('')}${listen.length>5?'…':''}</button>`:message}${deadline()}</div>
 <div class="row">${buttons}</div></div>`
}
function results(){
 return `<section class="panel summary"><h2>${v.reason}</h2>
 <div class="scoreline"><span>第 ${v.round} 局</span><span>本局</span><span>总分</span></div>
 ${v.players.map((p,i)=>({p,i})).sort((a,b)=>b.p.delta-a.p.delta).map(({p,i})=>`<button data-op="detail-${i}" class="scoreline ${i===me?'self':''}"><span><b>${winds[i]} · ${format(i)}${i===me&&room?'（我）':''}</b><small>${p.win?('第'+p.win.order+'胡 · '+p.win.tags.join(' ')+' · '+p.win.fan+'番'):'未胡'}</small></span><b class="${p.delta>0?'positive':''}">${signed(p.delta)}</b><b>${p.score}</b></button>`).join('')}
 <div class="row">${button('back',room?'离开':'返回首页')}${button('history','牌局记录')}${!room||room.host===me?button('start','再来一局','primary'):'<span>等待房主开局</span>'}</div></section>`
}
function board(){
 const opening=v.phase==='exchange'||v.phase==='lack', title=v.last?.text||''
 return `${header(true)}<div class="playfield ${opening?'opening':''}">
 <div class="felt"></div>
 ${v.phase==='over'?results():`
 <div class="surface">${[1,2,3].map(k=>rack((me+k)%4)+side((me+k)%4)).join('')}
 ${opening?exchange():`<div class="center">${dial()}${v.players.map((p,i)=>river(i)).join('')}</div>
 <button class="last" data-op="history">${title}</button>`}</div>
 <div class="bottom">
 <div class="info">${side(me)}<div class="declared">${melds(mine)}</div>${opening?'':actions()}</div>
 ${cards()}</div>`}</div>`
}
function paint(){
 q('#screen').className=v?'table':'welcome'
 q('#screen').innerHTML=v?board():room?lobby():menu()
 tick()
}
function paintHand(){
 const sel=q('.myhand')
 if(!sel)return
 sel.outerHTML=cards()
 if(q('.choose'))q('.choose').outerHTML=exchange()
 if(q('.toolbar'))q('.toolbar').outerHTML=actions()
 document.querySelectorAll('.river .tile').forEach(el=>el.classList.toggle('match',selected.length>0&&el.title===tileName(order[selected[0]])))
 tick()
}
function tick(){
 const timer=q('time')
 if(timer&&room){
  const s=Math.max(0,Math.ceil((room.deadline-Date.now())/1000))
  timer.textContent=s+'s'
  timer.classList.toggle('warning',s<=5)
 }
}
function showView(next){
 const old=v
 v=next;me=v?.me??room?.me??0
 mine=v?.players[me]
 if(!old||!v||v.round!==old.round||v.phase!==old.phase||v.phase!=='exchange'&&v.seq!==old.seq||old.actions.length&&!v.actions.length)selected=[]
 order=v?handOrder():[]
 if(!v||v.phase==='over'&&old?.phase!=='over'||old&&old.round!==v.round)close()
 if(v&&(!old||old.round!==v.round||v.phase==='lack'&&old.phase==='exchange'))fx('deal')
 else if(v?.last&&old?.log?.length!==v.log.length){
  const l=v.last
  if(l.type==='discard'||moves[l.type])fx(l.type)
  const news=v.log.slice(old?.log?.length||0).filter(s=>/胡|自摸|家碰|家直杠|家补杠|家暗杠/.test(s))
  if(news.length&&v.phase!=='over'){
   const e=q('#call');e.innerHTML=news.map(s=>`<b>${s}</b>`).join('');e.classList.add('show')
   clearTimeout(animTimer);animTimer=setTimeout(()=>e.classList.remove('show'),1400)
  }
 }
 if(v?.phase==='over')q('#call').classList.remove('show')
 paint()
 if(!v||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(v.phase==='exchange'&&(!old||old.round!==v.round)){
  q('.myhand').querySelectorAll('.handcard').forEach((el,i)=>el.animate([{opacity:0,transform:'translate(0,40%)'},{opacity:1,transform:'none'}],{duration:185,delay:i*23,fill:'backwards'}))
 }
 if(v.last?.type==='discard'&&old?.log.length!==v.log.length)flyTile()
 if(v.drawn!=null&&v.seq!==old?.seq)q('.drawn')?.animate([{transform:'translateY(-45%)',opacity:.3},{transform:'none',opacity:1}],{duration:205,easing:'ease-out'})
}
// Show the face upright for an instant before settling in its rotated river.
function flyTile(){
 const target=q('.latest'), pos=(v.last.seat-me+4)%4, seat=q('.pos'+pos)
 if(!target||!seat)return
 const b=target.getBoundingClientRect(), s=(pos?seat:q('.myhand')).getBoundingClientRect()
 const fly=document.createElement('div')
 fly.className='flying';fly.innerHTML=tile(v.last.tile)
 const size=Math.max(36,Math.min(innerWidth*.13,innerHeight*.12,80))
 fly.style.setProperty('--tw',size+'px')
 q('#screen').append(fly)
 const x=b.x+b.width/2,y=b.y+b.height/2
 const startX=s.left+s.width/2,startY=s.top+s.height/2
 const midX=x*.76+startX*.24,midY=y*.76+startY*.24
 const place=(x,y,r=0,z=1)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+r+'deg) scale('+z+')'
 target.style.visibility='hidden'
 const dur=solo?Math.min(640,690/(mine.win?3:speed)):610
 const flight=fly.animate([{transform:place(startX,startY,-7,.5),opacity:.3},
 {transform:place(midX,midY,0,1.03),opacity:1,offset:.23},
 {transform:place(midX,midY,0,1),offset:.68},
 {transform:place(x,y,[0,-90,180,90][pos],target.offsetWidth/size)}],{duration:dur,easing:'ease-out'})
 flight.onfinish=()=>{target.style.visibility='';fly.remove()}
}
function receive(r){
 room=r
 if(r&&(modal==='create'||modal==='join'))close()
 showView(r?.game??null)
}
function progress(){
 clearTimeout(botTimer)
 if(!solo)return
 if(solo.phase==='over'){
  record.rounds++;if(solo.players[0].win)record.wins++
  record.best=Math.max(record.best,solo.players[0].delta)
  save('record',record);stored=null
 }else stored=solo
 save('save',stored)
 showView(view(solo,0))
 const list=pending(solo)
 if(!list.length||list.includes(0))return
 const dur=solo.phase==='claim'?390:solo.phase==='play'?760:350
 botTimer=setTimeout(()=>{
  if(!solo)return
  for(const i of list)step(solo,i,botAction(solo,i))
  progress()
 },Math.max(90,dur/(mine.win?3:speed)))
}
function single(resume=false,next=false){
 close();clearTimeout(botTimer)
 let options={}
 if(next&&solo){
  const first=solo.players.findIndex(p=>p.win?.order===1)
  options={dealer:first>=0?first:(solo.dealer+1)%4,scores:solo.players.map(p=>p.score),round:solo.round+1}
 }
 solo=resume&&stored?stored:create(options)
 progress()
}
function exit(){
 clearTimeout(botTimer);solo=null;room=null
 q('#call').classList.remove('show')
 showView(null)
}
async function send(fn){
 if(busy)return
 busy=true;root.classList.add('busy')
 try{return await fn()}finally{busy=false;root.classList.remove('busy')}
}
function act(a){
 if(!a||busy)return
 if(room)return send(()=>net.act(a))
 step(solo,me,a);progress()
}
function discard(){
 const i=selected[0]
 if(playable(i))act(v.actions.find(a=>a.type==='discard'&&a.tile===order[i]))
}
function select(i){
 if(!v.actions.length)return
 if(v.phase==='exchange'){
  if(selected.includes(i))selected=selected.filter(j=>j!==i)
  else if(selected.length&&suit(order[selected[0]])!==suit(order[i])){selected=[i];toast('已改选'+suits[suit(order[i])]+'，再选两张同花色')}
  else if(selected.length>=3)return toast('已选三张，点选中的牌可取消')
  else selected.push(i)
 }else if(v.phase==='play'){
  if(!playable(i))return toast('定缺后要先打完'+suits[mine.lack]+'牌')
  if(selected[0]===i)return discard()
  selected=[i]
 }else return
 fx('pick');paintHand()
}
function recommend(){
 const a=hint(v)
 if(!a)return
 if(a.type==='exchange'){
  selected=[]
  for(const t of a.tiles)selected.push(order.findIndex((x,i)=>x===t&&!selected.includes(i)))
 }else if(a.type==='discard')selected=[order.lastIndexOf(a.tile)]
 else return toast('推荐'+(a.type==='hu'?'胡牌':moves[a.type]+tileName(a.tile)))
 paintHand()
}
function close(){modal='';q('#dialog').close();q('#dialog').innerHTML=''}
function popup(k){
 modal=k
 let title,body
 if(k==='book'){
  title='血战到底'
  body=`<div class="notes">
  ${record.rounds?'<p>本机单人记录 · '+record.rounds+' 局 · 胡牌 '+record.wins+' 次 · 单局最高 +'+record.best+'</p>':''}
  <h3>先换三张，再定缺</h3>
  <p>四人用万、筒、条共 108 张牌。选三张同花色的手牌，随机决定交换方向。再选一门定缺，只要手里还有这门牌，出牌时就必须先打它。</p>
  <h3>怎样胡牌</h3>
  <p>凑出四组牌和一对将，或七个对子。每组可以是同花色的顺子、三张相同的刻子或杠。可以碰、杠，不能吃。点一下选中手牌，再点一次或按出牌键打出。</p>
  <div class="example">${[0,1,2,14,14,14,11,11].map((t,j)=>tile(t,j===3||j===6?'gap':'')).join('')}</div>
  <p>示例依次为顺子、刻子和将。选中手牌时可以看打出去后听什么牌。点玩家名可查看已打的牌和碰杠。</p>
  <h3>胡牌后，其他人接着打</h3>
  <p>允许一炮多响和抢补杠。放过一次能胡的炮，自己下次摸牌前不能再接炮。第三家胡牌或牌墙摸完时结算。</p>
  <h3>计分</h3>
  <p>平胡 1 分，每番翻倍，4 番封顶。七对、清一色各加 2 番。碰碰胡、金钩钓、每根、自摸、杠上花、杠上炮、抢杠胡和海底各加 1 番。点炮由出牌者付分，自摸由未胡的其余各家付分。</p>
  <p>直杠收点杠者 2 分。暗杠和补杠向未胡的每家分别收 2 分和 1 分。流局时未听及花猪退杠分，花猪向每个非花猪赔 16 分，未听者按听牌者可胡的最高基础分赔付。</p>
  <h3>好友房</h3><p>用五位码邀请朋友，2 到 4 人开局，空位补电脑。超时由电脑代打。断线后可用原浏览器返回房间。单人局自动保存在本机。</p></div>`
 }else if(k==='create'||k==='join'){
  const j=k==='join'
  title=j?'加入房间':'创建房间'
  body=`<form><label>牌桌昵称<input id="nick" autocomplete="nickname" maxlength="10" value="${safe(nick)}" required></label>
  ${j?`<label>五位房间码<input id="code" type="text" autocomplete="off" inputmode="numeric" placeholder="输入房间码" maxlength="5" pattern="[0-9]{5}" value="${safe(invite.slice(0,5))}" required></label>`:'<p>邀请 1–3 位朋友，空位由电脑补齐。</p>'}
  ${net.saved()?'<p>进入新房间会替换本机的重连记录。</p>':''}
  ${button('connect',j?'加入房间':'创建房间','primary entry')}</form>`
 }else if(k==='restart'||k==='leave'){
  const restarting=k==='restart'
  title=restarting?'重新发牌？':'离开房间？'
  body=`<p>${restarting?'当前保存的单人局将被新牌局替换。':v&&v.phase!=='over'?'离开后电脑会接手，你将无法返回本局。':'你将退出当前好友房。'}</p><div class="row">${button('close','取消')}${button(restarting?'solo':'leave',restarting?'重新发牌':'确认离开','primary')}</div>`
 }else if(k==='history'){
  title='牌局记录'
  body=`<div class="history">${[...v.log].reverse().map(t=>`<div>${safe(t)}</div>`).join('')}</div>`
 }else if(k==='waits'){
  const list=waits(v,order[selected[0]])
  title='听牌'
  body=`<div class="detail">${list.map(t=>tile(t)).join('')}</div><p>${list.map(tileName).join('、')}</p>`
 }else if(k.startsWith('detail-')){
  const i=+k.split('-')[1],p=v.players[i]
  title=winds[i]+'家 · '+format(i)
  body=`<p>${p.lack<0?'尚未定缺':'缺'+suits[p.lack]} · ${signed(p.score)} 分 ${p.win?' · '+p.win.tags.join(' ')+' +'+p.win.points:''}</p>
  ${p.hand?`<h3>手牌</h3><div class="detail">${p.hand.map(t=>tile(t)).join('')}${p.win&&p.win.from!==i?tile(p.win.tile,'winTile'):''}</div>`:''}
  ${p.melds.length?`<h3>碰杠</h3><div class="detail">${melds(p)}</div>`:''}
  <h3>已打出 · ${p.discards.length} 张</h3><div class="detail">${p.discards.map(t=>tile(t)).join('')}</div>`
 }
 const d=q('#dialog')
 d.innerHTML=`<section>${key('close','关闭')}<h2>${title}</h2>${body}<div role="status" class="error"></div></section>`
 if(!d.open)d.showModal()
 if(k==='join'&&!invite)q('#code').focus()
}
async function connect(){
 const form=q('form')
 if(!form?.reportValidity())return
 nick=q('#nick').value.trim()
 if(!nick){q('#nick').focus();return}
 save('name',nick)
 const j=modal==='join'
 if(j)invite=q('#code').value
 if(j&&net.saved(invite)===invite)return send(()=>net.resume(invite))
 await send(()=>j?net.join(invite,nick):net.create(nick))
}
async function copy(str){
 try{await navigator.clipboard.writeText(str);toast('已复制')}
 catch{window.prompt('长按复制',str)}
}
function operate(op){
 if(!op||busy)return
 const [key,id]=op.split('-'),i=Number(id)
 if(key!=='card'&&key!=='slot'&&key!=='discard')fx()
 switch(key){
  case 'close':return close()
  case 'sound':sound=!sound;save('sound',sound);if(sound){unlock();fx()}return paint()
  case 'expand':return (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('当前浏览器不支持全屏'))
  case 'speed':speed=speed===1?2:speed===2?3:1;save('speed',speed);return paint()
  case 'back':return room?popup('leave'):exit()
  case 'solo':return single()
  case 'continue':return single(true)
  case 'connect':return connect()
  case 'resume':return send(()=>net.resume())
  case 'copy':return copy(room.code)
  case 'share':return copy('https://goodgameboy.com/mahjong/?room='+room.code)
  case 'leave':return send(()=>net.leave())
  case 'start':return room?send(()=>net.start()):single(false,true)
  case 'card':return select(i)
  case 'slot':if(selected[i]!=null)select(selected[i]);return
  case 'exchange':return act({type:'exchange',tiles:selected.map(j=>order[j])})
  case 'lack':return act({type:'lack',suit:i})
  case 'hint':return recommend()
  case 'discard':return discard()
  case 'action':return act(v.actions[i])
  case 'fast':
   if(solo&&mine.win){
    for(let k=0;k<350&&solo.phase!=='over';k++){
     const s=pending(solo)[0];step(solo,s,botAction(solo,s))
    }
    progress()
   }
   return
  default:return popup(op)
 }
}
root.innerHTML='<div id="screen"></div><div id="call"></div><div id="msg" role="status"></div><dialog class="panel" id="dialog"></dialog>'
root.addEventListener('pointerdown',unlock,{passive:true})
root.addEventListener('click',e=>{
 if(e.target===q('#dialog'))return close()
 const b=e.target.closest('button[data-op]')
 if(!b||b.disabled)return
 e.preventDefault()
 operate(b.dataset.op)
})
root.addEventListener('submit',e=>{e.preventDefault();connect()})
q('#dialog').addEventListener('cancel',e=>{e.preventDefault();close()})
document.addEventListener('keydown',e=>{
 if(modal||!v||e.repeat||busy)return
 if(e.key==='Escape') {selected=[];paintHand()}
 if(e.key==='Enter'&&selected.length&&v.phase==='play'){e.preventDefault();discard()}
 if(e.key===' '&&v.phase==='claim'&&v.actions.length){e.preventDefault();act(v.actions.find(a=>a.type==='pass'))}
})
paint()
setInterval(tick,300)
const incoming=window.GGBRoom?.take('mahjong')
if(incoming)invite=incoming
if(/^[1-9]\d{4}$/.test(invite)){
 if(net.saved(invite)===invite)send(()=>net.resume(invite))
 else {popup('join');if(incoming)connect()}
}else if(params.get('mode')==='solo')single(!!stored)
