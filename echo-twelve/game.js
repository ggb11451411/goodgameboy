(() => {
'use strict'
const $=id=>document.getElementById(id), action=id=>document.querySelector('[data-do="'+id+'"]')
const pad=n=>String(n).padStart(2,'0')
const tr=(zh,en)=>english?en:zh,local=pair=>pair[Number(english)]
const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
const save=k=>{try{localStorage.setItem('ggb.echo12.v1',JSON.stringify(k));return true}catch{return false}}
let data={best:{},muted:false},english=false
try{
 const old=JSON.parse(read('ggb.echo12.v1'))
 if(old&&typeof old.best==='object'&&old.best)data=old
}catch{}
const qs=new URLSearchParams(location.search)
english=((document.body.dataset.offline&&data.lang)||qs.get('ggbLang')||read('ggb.language.v1')||data.lang||'zh')==='en'
const permanent=save(data)
let session=null,level=0,daily='',mode='menu',overlay='',parentOverlay='',queuedSeal=false
let pausedAt=0,acc=0,frame=0,lastDraw=0,toastId=0,guide=-1,goalKey='',winRecord=null,held=0,drag=null
const board=createDeck($('world'))
window.ggbIsPlaying=()=>mode==='play'&&!overlay&&session?.active===true&&!document.hidden
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const chapters=[['重启协议','REBOOT'],['能源网','POWER GRID'],['相位井','PHASE WELLS'],['悖论区','PARADOX']]
const count=()=>rooms.filter((_,i)=>data.best[i]).length
const next=()=>{const n=rooms.findIndex((_,i)=>!data.best[i]);return n<0?0:n}
const time=t=>(t/60).toFixed(2)
const now=()=>performance.now()/1000

// Original short mechanical foley. Only unlocked from a user gesture.
let audio,bus,staticNoise
function wake(){
 if(data.muted)return
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)()
   bus=audio.createGain();bus.gain.value=.44;bus.connect(audio.destination)
   staticNoise=audio.createBuffer(1,audio.sampleRate*1.1|0,audio.sampleRate)
   const d=staticNoise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function sound(type){
 if(!audio||data.muted||!bus||document.hidden)return
 const hit=(shape,from,to,length,amp,delay=0)=>{
  const t=audio.currentTime+delay,v=audio.createGain()
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(amp,t+.007)
  v.gain.exponentialRampToValueAtTime(.0001,t+length);v.connect(bus)
  let src,p
  if(shape==='noise'){
   src=audio.createBufferSource();src.buffer=staticNoise
   const filter=audio.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.4
   p=filter.frequency;src.connect(filter);filter.connect(v)
  }else{src=audio.createOscillator();src.type=shape;p=src.frequency;src.connect(v)}
  p.setValueAtTime(from,t);p.exponentialRampToValueAtTime(to,t+length)
  src.start(t);src.stop(t+length+.012)
 }
 switch(type){
  case 'step':hit('noise',900,240,.077,.12);hit('sine',109,54,.078,.09);break
  case 'door':case 'power':
   hit('sine',150,38,.45,.58);hit('noise',400,2700,.34,.38);hit('noise',2550,213,.18,.42,.11)
   hit('sine',620,605,.27,.065,.14);break
  case 'seal':case 'warp':
   hit('noise',200,4650,.55,.7);hit('triangle',92,1290,.47,.2);hit('sine',180,32,.57,.42,.14);hit('noise',2800,250,.29,.36,.19);break
  case 'win':
   hit('noise',1200,160,.84,.61);hit('sine',108,38,.92,.53);hit('triangle',420,880,.7,.12);hit('sine',1800,1610,1,.049,.08);break
  case 'over':case 'locked':hit('triangle',166,50,.28,.31);hit('noise',1400,160,.16,.18);break
  case 'get':hit('sine',359,1130,.24,.17);hit('noise',3200,1220,.18,.12);break
  case 'tick':hit('sine',940,860,.105,.12);break
  default:hit('noise',3100,760,.125,.27);hit('sine',290,116,.085,.19)
 }
}
function soundUI(){
 for(const b of document.querySelectorAll('[data-do=sound]')){
  b.innerHTML='<i class="eq"><b></b><b></b><b></b><b></b></i>'
  b.classList.toggle('muted',data.muted)
  b.setAttribute('aria-label',data.muted?tr('打开音效','Enable sound'):tr('关闭音效','Mute'))
  b.setAttribute('aria-pressed',String(!data.muted))
 }
}
function menu(){
 mode='menu';session=null;closeModal();stopInput()
 $('play').hidden=true;$('menu').hidden=false
 document.documentElement.lang=tr('zh-Hans','en')
 document.title=tr('十二秒同谋','Echo Twelve')+' · Good Game Boy'
 $('home').href='/?ggbLang='+tr('zh','en')
 if(location.protocol==='file:'||document.body.dataset.offline)$('home').hidden=true
 action('lang').textContent=tr('EN','中文')
 $('kicker').textContent=tr('时间循环　 /　单人解谜','TIME LOOP　 /　SOLO PUZZLE')
 $('title').innerHTML=tr('十二秒<b>同谋</b>','ECHO <b>TWELVE</b>')
 $('subtitle').textContent=tr('Echo Twelve','Twelve seconds')
 $('tagline').innerHTML=tr('你有 12 秒。<br>时间归零后，过去的你会回来帮忙。','You have 12 seconds.<br>When time resets, your past self returns to help.')
 action('start').firstElementChild.textContent=count()===0?tr('开始行动','Start mission'):count()===20?tr('重新挑战','Play again'):tr('继续行动','Continue')+'　'+pad(next()+1)
 action('levels').innerHTML='<i class="pixels"></i>'+tr('选择关卡','Chambers')
 action('daily').innerHTML='<i class="sun"></i>'+tr('每日挑战','Daily')
 action('guide').textContent=tr('玩法说明　?','How to play　?')
 $('stat').textContent=permanent?pad(count())+' / 20　'+tr('已通过','CLEARED'):tr('本次进度仅保存在内存','SESSION SAVE ONLY')
 soundUI();resize()
}
function start(i,date=''){
 stopInput();closeModal();level=i;daily=date;mode='play';goalKey='';winRecord=null
 $('menu').hidden=true;$('play').hidden=false
 session=new ET.Session(rooms[i],date?ET.daily(date).transform:0)
 $('roomName').textContent=local(rooms[i].name)
 $('sector').textContent=date?tr('每日','DAILY')+' / '+date:pad(i+1)+' / 20　'+local(chapters[i/5|0])
 $('world').setAttribute('aria-label',tr('时间实验室，点击目的地或滑动行走','Time lab. Tap to move or swipe to walk.'))
 action('pause').setAttribute('aria-label',tr('暂停','Pause'))
 action('hint').setAttribute('aria-label',tr('解谜提示','Hint'))
 action('undo').innerHTML='<i>↶</i>'+tr('撤回留影','Undo echo')
 action('retry').innerHTML='<i>↻</i>'+tr('重试本轮','Retry')
 $('keys').innerHTML=tr('点击或方向键移动　·　空格留影<br>R 重试　 Z 撤回　 Esc 暂停','Click / WASD to move · Space to seal<br>R retry · Z undo · Esc pause')
 if(matchMedia('(pointer:coarse)').matches)$('keys').innerHTML=tr('点击目的地或按住滑动移动','Tap a destination or drag to move')
 clearNotice();hud();board.load(session);board.draw(now(),guide);acc=0;frame=performance.now()
}
function clearNotice(){clearTimeout(toastId);$('notice').classList.remove('up')}
function toast(message){
 clearNotice();$('notice').textContent=message;$('notice').classList.add('up')
 toastId=setTimeout(clearNotice,1500)
}
function stopInput(){held=0;drag=null;queuedSeal=false}
function rewind(effect=true){
 stopInput();clearNotice();acc=0;goalKey=''
 if(effect){
  sound('seal');$('flash').classList.remove('rewind');void $('flash').offsetWidth;$('flash').classList.add('rewind')
 }
 hud();board.draw(now(),guide)
}
function seal(){
 const r=session
 if(r.attempt===3){show('last');return}
 if(!r.t){toast(tr('先踩住开关或完成一段动作','Move to a switch or make a move first'));return}
 if(r.moving){
  queuedSeal=true;held=0
  if(r.path.length)toast(tr('到达后自动留影','Sealing on arrival'))
  return
 }
 if(r.record())rewind()
}
function finish(){
 stopInput()
 const r=session, k=daily?'d'+daily:level,prev=data.best[k], score=[r.attempt,r.cost]
 const better=!prev||prev[0]>score[0]||prev[0]===score[0]&&prev[1]>score[1]
 if(better){data.best[k]=score;save(data)}
 winRecord={better,best:data.best[k],score}
 sound('win');show('won')
}

function hud(){
 const r=session,p=r.map[r.p],e=r.echoes.length,n=r.sockets.length,
  key=[r.status,e,p,r.power.size,Number(r.carry),r.keys,Number(r.moving!=null),r.path[0]??'-'].join(':')
 const left=ET.LIMIT-r.t, display=String(Math.ceil(left*100/60)).padStart(4,'0')
 $('clock').textContent=display.slice(0,2)+'.'+display.slice(2)
 $('meter').classList.toggle('alert',left<=180)
 const bars=$('tracks').children
 bars[3].style.left=100*r.t/ET.LIMIT+'%'
 bars[e].style.setProperty('--length',100*r.t/ET.LIMIT+'%')
 if(goalKey===key)return
 goalKey=key
 for(let j=0;j<3;j++){
  bars[j].classList.toggle('current',e===j)
  bars[j].style.setProperty('--length',100*(r.echoes[j]?.end??(j===e?r.t:0))/ET.LIMIT+'%')
 }
 $('loops').textContent=tr('时间线 ','LOOP ')+(e+1)+' / 3'
 action('undo').disabled=!e
 action('retry').disabled=r.status==='ready'
 const plate=p==='1'||p==='2',placed=r.deposits.length>0
 const pending=r.echoes.flatMap(v=>v.deposits.filter(d=>d[0]>r.t).map(d=>d[1]))
 const powered=r.sockets.every(i=>r.power.has(i)||pending.includes(i))
 const release=(level===16&&p==='2'||level===19&&p==='1')
 const button=action('seal')
 button.innerHTML=e===2?tr('本轮选项','Loop options'):'<i>◉</i>'+tr('留影','Seal echo')
 button.classList.toggle('ready',e<2&&plate&&!release)
 let goal=tr('穿过绿色出口','Reach the green exit'),how=tr('点击目的地或按住滑动。第一步开始计时。','Tap a tile or drag to walk. Move to start the clock.')
 guide=-1
 if(n&&!powered){
  goal=tr('为接收器供电','Charge the sockets')+'　'+r.power.size+' / '+n
  how=r.carry?tr('已携带核心。走到空心菱形上放入。','Core loaded. Walk to an empty diamond.'):tr('走到金色晶体上取电，一次携带一块。','Walk to the gold crystal. Carry one core at a time.')
  if(level===5||level===7)guide=r.carry?r.sockets.find(i=>!r.power.has(i)):r.map.indexOf('+')
 }else if(r.map.includes('1')&&!e){
  goal=tr('留下一个分身','Leave an echo')
  how=tr('找到数字开关，踩住后点「留影」。','Stand on a numbered switch, then seal an echo.')
  if(level<5||level===10)guide=r.map.indexOf('1')
 }else if(r.map.includes('2')&&e===1){
  goal=tr('分头控制两道门','Hold both switches')
  how=tr('在另一个开关处留影，给第三轮开路。','Seal on the other switch for your final loop.')
  if(level===2)guide=r.map.indexOf(r.map[r.echoes[0].track.at(-1)]==='1'?'2':'1')
 }else if(e){
  how=tr('点出口。走到门前会等分身开门。','Tap the exit. You will wait at the door for your echo.')
  if(level<5)guide=r.map.indexOf('E')
 }
 if(n&&powered&&!r.done&&e===2){
  goal=tr('分身正在供电','Echo power incoming')
  how=tr('向出口移动，门前会自动等待。','Head for the exit. You will wait for power.')
 }
 if(level===0&&!e&&!plate){
  goal=tr('第一步 · 踩住 1 号开关','Step 1 · Stand on switch 1')
  how=tr('点青色圆盘即可走过去，第一步开始计时。','Tap the cyan disc to walk there. Moving starts the clock.')
 }
 if(level===0&&e){goal=tr('第二步 · 点击绿色出口','Step 2 · Tap the green exit');how=tr('分身会照原路走，帮你踩住开关。','Your echo will retrace your steps and hold 1.')}
 if(!e&&!r.t&&r.map.includes('T'))how=tr('紫色双环互通，走进去即可传送。','The violet rings are linked. Step in to teleport.')
 if(!e&&!r.t&&r.map.includes('~'))how=tr('红闸每 1.5 秒切换，点远处可自动等候。','Shutters change every 1.5 s. Tap beyond to wait.')
 if(!e&&!r.t&&r.map.includes('a'))how=tr('斜杠门与同号普通门开关相反。','Striped doors close when their number is held.')
 if(placed&&r.done&&e<2&&r.map.includes('2'))how=tr('电力已接通。找找还有哪道门需要分身。','Power online. Check which switch still needs an echo.')
 if(level===14&&!e&&!r.t)how=tr('点脚下可以原地等待。太早踩 1 会锁住近路。','Tap yourself to wait. Holding 1 too early locks the route.')
 if(plate&&e<2&&!r.moving&&!r.path.length){
  goal=tr('已踩住 '+p+' 号开关','Holding switch '+p)
  how=tr('点「留影」，分身会守到第 12 秒。','Seal now. Your echo will hold until 12 seconds.')
  if(release)how=tr('稍等，再走开一格才留影。斜杠门需要松开开关。','Wait, then step off before sealing. The striped door needs a release.')
  guide=-1
 }else if(!r.moving&&e<2&&((level===16&&r.track.includes(r.map.indexOf('2')))||(level===19&&r.track.includes(r.map.indexOf('1'))))){
  goal=tr('已松开开关','Switch released')
  how=tr('现在可以留影，分身会按时松开。','Seal now to replay the release.')
 }
 if(!r.moving&&r.path.length&&!r.gate(r.map[r.path[0]])){
  goal=tr('等待通行','Waiting at gate')
  how=tr('门一开就自动通过。路线不对可点重试。','You will cross as soon as it opens. Retry to change course.')
  const door=r.map[r.path[0]]
  if((door==='a'||door==='b')&&!r.echoes.some(v=>v.track.slice(r.t).some(i=>r.map[i]!==ET.digit(door))&&r.map[v.track[Math.min(r.t,v.end)]]===ET.digit(door))){
   goal=tr('斜杠门被锁住了','Striped door locked')
   how=tr('撤回留影，推迟踩开关或让分身走开。','Undo an echo. Delay the switch or step off it.')
  }
 }
 $('goal').textContent=goal;$('how').textContent=how
}
function show(which){
 if(which==='hint'||which==='guide'||which==='levels')parentOverlay=overlay
 overlay=which;pausedAt=now();stopInput();clearNotice()
 const r=session,title=which==='won'||which==='over',back=mode==='play'?tr('继续','Resume'):tr('返回','Back')
 const btn=(a,txt,pri=false)=>'<button data-do="'+a+'"'+(pri?' class="primary"':'')+'>'+txt+'</button>'
 const para=(txt,cl='')=>'<p class="'+cl+'">'+txt+'</p>'
 const record=z=>z?tr(z[0]+' 轮 · ','Loops '+z[0]+' · ')+time(z[1])+' s':tr('暂无','None')
 let heading='',body='',opts='',tag=''
 if(which==='levels'){
  heading=tr('选择关卡','Chambers')
  for(let j=0;j<4;j++){
   body+='<div class="chapter">'+pad(j+1)+'　'+local(chapters[j])+'</div><div class="levels">'
   for(let i=j*5;i<j*5+5;i++){
    const b=data.best[i]
    body+='<button data-do="room" data-level="'+i+'" class="'+(b?'cleared ':'')+(i===(r&&!daily?level:next())?'selected':'')+'" title="'+local(rooms[i].name)+'">'+pad(i+1)+'<em>'+(b?'✓ '+b[0]+'×':'·')+'</em></button>'
   }
   body+='</div>'
  }
  body+=para(tr('全部关卡可直接挑战。数字下方为最少轮数。','All chambers are open. A check shows your best loop count.'))
 }else if(which==='guide'||which==='hint'){
  heading=which==='guide'?tr('行动指南','Field manual'):tr('实验提示','Chamber hint')
  if(which==='hint')body+=para(local(r.level.hint),'keyline')
  for(const txt of [
   tr('点击目的地自动行走，也可以按住滑动或用 WASD、方向键。第一步开始计时，点脚下可原地等待。','Tap a destination, drag to steer or use WASD / arrows. Move to start. Tap your own tile to wait.'),
   tr('踩住数字开关可开启同号门。点「留影」或按空格，分身就会重演你的动作，最后停在原地。每轮 12 秒，最多三轮。','Switches open matching doors. Seal an echo with Space or the button. It repeats your moves and holds at the end. Three loops, 12 seconds each.'),
   tr('实心金晶取电，空心菱形供电。所有接收器点亮后，走到三道绿箭头处撤离。','Collect gold cores and fill empty diamonds. Light all sockets and reach the green chevrons.'),
   tr('紫环传送。红闸会定时放行。带斜杠的门在踩住同号开关时关闭。','Violet rings teleport. Red gates open on a timer. Striped gates close when their switch is held.'),
   tr('重试只清除本轮。撤回会移除最近的分身。纪录先看轮数，同轮数再比总用时。','Retry clears this loop. Undo removes the last echo. Fewer loops wins, then less total time.')
  ])body+=para(txt)
  opts=btn('close',tr('明白了','Got it'),true)
 }else if(which==='daily'){
  const key=ET.dayKey(),d=ET.daily(key)
  tag=key;heading=tr('每日挑战','Daily challenge')
  body=para(local(rooms[d.index].name)+'　/　'+tr('变体 ','Variant ')+(d.transform+1),'keyline')+
   para(tr('每天按本地日期轮换一个关卡变体。单独保存最佳成绩。','A rotating chamber variant based on the local date. Daily records are separate.'))+
   para(tr('今日最佳　','Today’s best　')+record(data.best['d'+key]))
  opts=btn('today',tr('开始挑战','Play daily'),true)
 }else if(which==='won'){
  tag=daily||('CHAMBER '+pad(level+1)+' / 20')
  heading=daily?tr('今日挑战完成','Daily cleared'):count()===20?tr('全 20 关完成','All 20 cleared'):tr('撤离成功','Extracted')
  const {score,best,better}=winRecord
  body='<div class="score">'+score[0]+' <span>'+tr('轮','LOOPS')+'</span> '+time(score[1])+' <span>SEC</span></div>'+
   para((better?tr('新纪录　','New best　'):tr('最佳　','Best　'))+record(best),'keyline')+
   para(tr('目标 '+r.level.par+' 轮。用时为所有录制轮次与最终轮的总和。','Target '+r.level.par+' loops. Time includes all sealed loops and the final run.'))
  if(!permanent)body+=para(tr('当前浏览器无法持久保存进度。','This browser cannot store progress.'))
  if(!daily&&count()<20)opts+=btn('next',tr('下一关','Next chamber'),true)
  opts+=btn('again',tr('再来一次','Play again'),daily||count()===20)+btn('menu',tr('返回主菜单','Main menu'))
 }else if(which==='over'||which==='last'){
  heading=which==='over'?tr('时间耗尽','Time expired'):tr('最后一轮','Final loop')
  body=para(tr('已保存两个分身。重试第三轮会保留它们。','Two echoes sealed. Retrying keeps them both.'))
  opts=btn(which==='over'?'retry':'close',which==='over'?tr('重试第三轮','Retry last loop'):back,true)+btn('undo',tr('撤回上个分身','Undo last echo'))+btn('again',tr('重开本关','Restart chamber'))+btn('menu',tr('返回主菜单','Main menu'))
 }else{
  heading=tr('时间暂停','Paused')
  tag=daily||('CHAMBER '+pad(level+1)+' / 20')
  body=para(local(r.level.name)+'　·　'+tr('最佳 ','Best ')+record(data.best[daily?'d'+daily:level]))
  opts=btn('close',back,true)+btn('again',tr('重开本关','Restart chamber'))+btn('guide',tr('玩法说明','How to play'))+btn('levels',tr('选择关卡','Chambers'))+btn('menu',tr('返回主菜单','Main menu'))
 }
 $('modal').innerHTML=(tag?'<small>'+tag+'</small>':'')+'<div class="top"><h2>'+heading+'</h2>'+(title?'':'<button class="icon" data-do="close" aria-label="'+back+'">×</button>')+'</div>'+body+(opts?'<div class="options">'+opts+'</div>':'')
 $('veil').hidden=false;$('modal').scrollTop=0;$('modal').focus({preventScroll:true})
 $('play').inert=$('menu').inert=true
}
function closeModal(){
 $('veil').hidden=true;$('play').inert=$('menu').inert=false
 overlay='';parentOverlay='';frame=performance.now()
}
function dismiss(){
 if(overlay==='won'||overlay==='over')return
 const old=parentOverlay;closeModal()
 if(old==='pause')show('pause')
}

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return
 const a=b.dataset.do
 if(a==='sound'){
  data.muted=!data.muted;save(data);wake()
  if(bus)bus.gain.value=data.muted?0:.44
  if(!data.muted&&audio)audio.resume().catch(()=>{})
  soundUI();sound('ui');return
 }
 wake();if(!['seal','undo','retry'].includes(a))sound('ui')
 switch(a){
  case 'lang':
   english=!english;data.lang=tr('zh','en');save(data)
   try{localStorage.setItem('ggb.language.v1',data.lang)
    if(location.protocol!=='file:')history.replaceState(null,'','?ggbLang='+data.lang)
   }catch{}
   menu();break
  case 'start':start(next());break
  case 'room':start(Number(b.dataset.level));break
  case 'today':{const key=ET.dayKey();start(ET.daily(key).index,key);break}
  case 'again':start(level,daily);break
  case 'next':start(level<19&&!data.best[level+1]?level+1:next());break
  case 'menu':menu();break
  case 'close':dismiss();break
  case 'seal':seal();break
  case 'retry':closeModal();session.reset();rewind();break
  case 'undo':closeModal();session.undo();rewind();break
  default:show(a)
 }
})
$('veil').addEventListener('click',e=>{if(e.target===$('veil'))dismiss()})
const keys={ArrowUp:-9,KeyW:-9,ArrowDown:9,KeyS:9,ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='Escape'){
  e.preventDefault();if(!e.repeat){if(overlay)dismiss();else if(session)show('pause')}return
 }
 if(overlay||!session)return
 if(keys[e.code]||['KeyR','Space','KeyZ','KeyH'].includes(e.code)){
  e.preventDefault()
  if(e.repeat)return
  wake()
  if(keys[e.code]){queuedSeal=false;held=keys[e.code];session.walk(held)}
  else if(e.code==='Space')seal()
  else if(e.code==='KeyR'){session.reset();rewind()}
  else if(e.code==='KeyZ'&&session.echoes.length){session.undo();rewind()}
  else if(e.code==='KeyH')show('hint')
 }
})
window.addEventListener('keyup',e=>{if(held===keys[e.code])held=0})
const world=$('world')
world.addEventListener('contextmenu',e=>e.preventDefault())
world.addEventListener('pointerdown',e=>{
 if(e.button!==0||overlay||!session||drag)return
 wake();queuedSeal=false;world.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
})
world.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse')board.point(board.hit(e))
 if(!drag||e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y,dist=Math.hypot(dx,dy)
 if(dist<12){if(drag.moved)held=0;return}
 const d=Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):Math.sign(dy)*9
 if(!drag.moved||d!==held){session.walk(d);drag.moved=true;held=d}
 if(dist>37){drag.x=e.clientX-dx*34/dist;drag.y=e.clientY-dy*34/dist}
})
world.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId||!session||overlay)return
 const to=board.hit(e)
 if(!drag.moved&&to>=0){
  if(session.map[to]==='#')board.fx('locked',to,now())
  else if(!session.tap(to)){
   sound('locked')
   toast(session.map.includes('F')&&!session.done?tr('路径封锁，检查开关和电力','Blocked. Check switches and power.'):tr('路被挡住了，先让分身踩开关','Blocked. Send an echo to the switch.'))
  }else{clearNotice();sound('ui')}
 }
 held=0;drag=null
})
world.addEventListener('pointercancel',()=>{held=0;drag=null})
world.addEventListener('pointerleave',()=>board.point(-1))
function suspend(){
 if(session&&!overlay&&session.active)show('pause')
 stopInput()
}
window.addEventListener('blur',suspend)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)suspend()
 frame=performance.now()
})
const rain=$('rain'),rg=rain.getContext('2d')
function resize(){
 if(mode==='menu'){rain.width=innerWidth;rain.height=innerHeight}
 else if(session){board.resize();board.draw(overlay?pausedAt:now(),guide)}
}
addEventListener('resize',resize)
new ResizeObserver(()=>{if(mode==='play')resize()}).observe(world)
function mist(t){
 const w=rain.width,h=rain.height
 rg.clearRect(0,0,w,h)
 for(let i=1;i<90;i++){
  const y=h-(i*347.14+t*(7+i%32))%h,x=(i*109.21+18*Math.sin(t*.5+i))%w
  if(w>h&&x<w*.42)continue
  rg.globalAlpha=.2+.18*Math.sin(t*2+i)
  rg.fillStyle=i%4?'#ffb14a':'#73eee5'
  rg.fillRect(x,y,1+i%2,1+(i%4))
 }
 rg.globalAlpha=1
}
function animate(ms){
 requestAnimationFrame(animate)
 const elapsed=ms-frame;frame=ms
 if(document.hidden||overlay)return
 if(mode==='menu'){
  if(!reduce&&ms-lastDraw>42){mist(ms/1000);lastDraw=ms}
  return
 }
 const r=session
 if(!r)return
 if(elapsed>900&&r.active){suspend();return}
 if(!r.active&&ms-lastDraw<(reduce?150:40))return
 lastDraw=ms
 if(r.active){
  acc+=Math.max(0,elapsed)*.06
  while(acc>=1&&r.active){
   acc--;r.tick(held)
   if(r.t>=540&&r.t<720&&r.t%60===0)sound('tick')
   if(queuedSeal&&!r.moving&&!r.path.length&&r.status==='run'){seal();break}
  }
 }
 for(const [kind,i] of r.events){
  if(kind!=='locked')sound(kind)
  board.fx(kind,i,ms/1000)
 }
 r.events.length=0;hud();board.draw(ms/1000,guide)
 if(r.status==='won'){finish();return}
 if(r.status==='cycle'){
  r.record();rewind();toast(tr('时间归零，已自动留影','Time reset · Echo sealed'))
 }else if(r.status==='over'){sound('over');show('over')}
}
menu();requestAnimationFrame(animate)
})()
