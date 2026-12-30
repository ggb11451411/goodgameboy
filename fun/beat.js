// Beat Me · The table owns the round. Input, sound and playback stay local.
'use strict'
;(()=>{
 const R=BeatRules
 const voices=['#54d7ff','#ff7461']
 const titleText=()=>title('beat')
 const button=(k,label,cl='')=>'<button type="button" class="'+cl+'" data-bm="'+k+'">'+label+'</button>'
 const icon=(name,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+({
  back:'M15 5 8 12l7 7',forward:'M9 5l7 7-7 7',sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 6q6 6 0 12',
  off:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',star:'m12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1z',
  play:'M7 4v16l13-8Z',stop:'M6 6h12v12H6Z',beats:'M2 10v4m4-8v12m4-16v20m4-14v8m4-11v14m4-10v6',
  share:'M12 15V2m-4 4 4-4 4 4M5 10H3v11h18V10h-2',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
  two:'M9 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0M1 19v-1a5 5 0 0 1 10 0v1M21 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0M13 19v-1a5 5 0 0 1 10 0v1',
  cpu:'M4 7h16v12H4zM12 7V3m-2 0h4M8 12v2m8-2v2M1 11v4m22-4v4',
  close:'M5 5l14 14M5 19 19 5',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 11v5m4-5v5'
 })[name]+'"/></svg>'
 const padName=j=>bot()&&j===1?t('电脑','CPU'):'P'+(j+1)
 const level=()=>variant===1?1:0
 const precision=()=>variant?t('精准','Tight'):t('标准','Standard')
 let ui=null,fan=null,samples=null
 const pads=()=>Array.from(root.querySelectorAll('[data-drum]'))
 const isBeat=()=>id==='beat'&&G===games.beat
 const current=u=>u===ui&&isBeat()&&S&&!paused&&!S.end&&$('bm-desk')===u.desk
 const getBank=()=>{
  const a=read('beat.book',[])
  return Array.isArray(a)?a.filter(x=>R.valid(x)&&x.length>=4).slice(0,24):[]
 }
 const stored=a=>getBank().some(x=>R.encode(x)===R.encode(a))
 const mark=a=>(stored(a)?'★ '+t('已收藏','Saved'):'☆ '+t('收藏节奏','Save beat'))
 const label=(a,k)=>a?.length?(a.length+t(' 拍',' taps')+' · '+(a.at(-1)/1000).toFixed(2)+' s'):k
 const scrollTop=()=>window.scrollTo(0,0)
 function setup({remote,single,roomButtons}){
  clean()
  root.className='bm-start'
  const local=action(icon('two')+t('双人同屏','Share a screen')+icon('forward'),'local','','bm-startPlay'+(!remote&&!single?' bm-main':''))
  const solo=action(icon('cpu')+t('挑战电脑','Play CPU')+icon('forward'),'bot','','bm-startPlay'+(single?' bm-main':''))
  const links='<div class="bm-links">'+button('book',icon('star',17)+t('收藏夹','Saved'))+
   '<a href="'+t('','/en')+'/guides/fun-beat/">'+icon('book',17)+t('玩法','Guide')+'</a>'+
   action(icon('share',17)+t('分享','Share'),'share')+'</div>'
  root.innerHTML='<header>'+action(icon('back',16)+t('双人小游戏','Playroom'),'home')+
   '<div class="row">'+button('audio',audioLabel())+action(t('EN','中文'),'lang')+'</div></header>'+
   '<section class="bm-menu"><div class="bm-poster"><img src="'+funArt('beat')+'" alt=""><div class="bm-brand"><b>BEAT<span> ME</span></b><i>GGB &nbsp; / &nbsp; 02P</i></div></div>'+
   '<div class="bm-info"><h1>'+titleText()+'</h1><p>'+t('先把自己出的节奏敲对，再让对方接招。','Make a beat. Prove you can repeat it. Then it’s their turn.')+'</p>'+
   '<div class="bm-brief"><b>3 s</b>'+t('出题','to create')+'<i></i><b>4–8</b>'+t('拍','taps')+'<i></i>'+t('先得 <b>5</b> 分','First to <b>5</b>')+'</div>'+
   '<div class="bm-level">'+[0,1].map(j=>action((j?t('精准','Tight'):t('标准','Standard'))+' <small>±'+R.TOL[j]+' ms</small>','variant',j,variant===j?'chosen':'')).join('')+'</div>'+
   '<div class="stack">'+returnButton('beat')+(loadSave()?action(t('继续上次对局','Resume match'),'restore','','warm'):'')+
   (remote?roomButtons+local+solo:(single?solo+local:local+solo)+roomButtons)+'</div>'+links+'</div></section>'
 }
 function audioLabel(){
  const off=silent||sound&&sound.state!=='running'
  return icon(off?'off':'sound',17)+(silent?t('静音','Muted'):off?t('开声音','Enable'):t('音效','Sound'))
 }
 // Transient, membrane and short band of noise. No mic and no audio uploads.
 function strike(j,at=0){
  if(silent||sound?.state!=='running')return
  const ac=sound,start=Math.max(ac.currentTime,at)
  if(!samples){
   samples=ac.createBuffer(1,Math.floor(ac.sampleRate*.11),ac.sampleRate)
   const data=samples.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  if(!fan){fan=ac.createGain();fan.gain.value=.68;fan.connect(ac.destination)}
  function tone(src,peak,duration){
   const g=ac.createGain()
   g.gain.setValueAtTime(.0001,start)
   g.gain.linearRampToValueAtTime(peak,start+.002)
   g.gain.exponentialRampToValueAtTime(.0001,start+duration)
   src.connect(g);g.connect(fan)
   src.start(start);src.stop(start+duration+.01)
  }
  const freq=j?170:109
  for(const [pitch,vol,d] of [[1,.86,.33],[1.59,.24,.15],[2.12,.1,.084]]){
   const o=ac.createOscillator()
   o.frequency.setValueAtTime(freq*pitch*1.95,start)
   o.frequency.exponentialRampToValueAtTime(freq*pitch,start+.026)
   o.frequency.exponentialRampToValueAtTime(freq*pitch*.81,start+d)
   tone(o,vol,d)
  }
  const noise=ac.createBufferSource()
  noise.buffer=samples;noise.playbackRate.value=j?1.22:.88;tone(noise,j?.23:.14,.075)
 }
 function hush(){
  if(fan){fan.disconnect();fan=null}
 }
 // A disconnected stage can never submit a delayed action into a new round.
 function clean(){
  stopReplay()
  if(ui){cancelAnimationFrame(ui.raf);clearTimeout(ui.wait);ui=null}
  hush()
 }
 const scoreLed=j=>'<span class="bm-leds" aria-label="'+S.score[j]+' / 5">'+seq(5,i=>'<i class="'+(i<S.score[j]?'on':'')+'"></i>').join('')+'</span>'
 function pad(j){
  const who=online()&&me()===j?t('你','You')+' · '+padName(j):padName(j)
  return '<div class="bm-zone bm-z'+j+'" data-seat="'+j+'">'+
   '<div class="bm-rail"><b>'+who+'</b>'+scoreLed(j)+'</div>'+
   '<button class="bm-pad" type="button" aria-label="'+who+t(' 鼓面',' drum')+'" data-drum="'+j+'">'+
   '<span class="bm-rim"><span class="bm-mesh"><span class="bm-pulse"></span>'+icon('beats',44)+'<strong></strong></span></span>'+
   '</button><div class="bm-post"><span class="bm-holes"></span><b>'+S.score[j]+'</b></div></div>'
 }
 function padText(u,j,s){
  const b=u.pads[j].querySelector('strong')
  if(b.textContent!==s)b.textContent=s
 }
 function flash(u,j){
  const pad=u.pads[j]
  pad.classList.add('bm-hit')
  // Restart short hit effects without forcing layout between two fast taps.
  for(const anim of pad.getAnimations?.({subtree:true})||[]){
   if(anim.animationName?.startsWith('bm-')){anim.currentTime=0;anim.play()}
  }
 }
 function stamp(u,txt,detail){
  u.cue.textContent=txt
  u.detail.textContent=detail
 }
 function live(){
  clean()
  const a=S.turn, write=S.phase==='write', remote=online()&&a!==me(), auto=bot()&&a===1
  const far=online()?1-me():1
  const text=write?t('出题','Set a beat'):S.phase==='proof'?t('自证','Prove it'):t('接招','Copy it')
  root.className='play bm-live'
  $('score').innerHTML=''
  const phase=padName(a)+' · '+text
  stage('<div id="bm-desk" class="'+(mode==='local'?'bm-local ':'')+(a===far?'bm-away ':'')+'bm-turn'+a+'">'+
   pad(far)+'<div class="bm-screen"><div class="bm-meter"><div class="bm-strip"><b>R'+String(S.round).padStart(2,'0')+'</b><span>'+phase+'</span><small>±'+R.TOL[level()]+' ms</small></div>'+
   '<div class="bm-panel"><div class="bm-head"><b id="bm-cue" aria-live="polite"></b><span id="bm-time"></span></div>'+
   '<svg id="bm-scope" viewBox="0 0 340 46" preserveAspectRatio="none" aria-hidden="true"></svg><div class="bm-foot"><span id="bm-detail"></span><b id="bm-count"></b></div></div></div></div>'+pad(1-far)+'</div>')
  const u=ui={a,auto,remote,write,phase,desk:$('bm-desk'),pads:[],taps:[],cue:$('bm-cue'),detail:$('bm-detail'),
   scope:$('bm-scope'),count:$('bm-count'),time:$('bm-time'),limit:write?R.WRITE:R.REPEAT,status:'listen',at:0}
  for(const p of pads()){
   const j=+p.dataset.drum
   u.pads[j]=p
   p.disabled=j!==a||auto||remote
   padText(u,j,j===a?t('听示范','Listen'):t('等待','Wait'))
   p.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();tap(u,e.timeStamp)}
   p.onclick=e=>{if(!e.detail&&e.isTrusted)tap(u,e.timeStamp)}
  }
  if(write)ready(u)
  else demo(u)
 }
 function ready(u){
  if(!current(u))return
  const a=u.a,n=u.write?'4–8':S.target.length
  if(u.remote){
   u.status='watch';u.taps=[]
   stamp(u,t('等待 '+padName(a)+' 落拍','Waiting for '+padName(a)),t('敲完后同步整段节奏','The full take syncs after the last hit'))
   padText(u,a,t('对方回合','Their turn'))
   scope(u,0);return
  }
  if(u.auto){
   u.status='computer'
   stamp(u,t('电脑演奏','CPU playing'),t('听听它的节奏','Listen to the pattern'))
   padText(u,a,t('演奏中','Playing'))
   const seq=R.cpu(S,level())
   play(u,seq,a,()=>submit(u,seq),false)
   return
  }
  u.status='armed'
  u.taps=[]
  const name=u.write?t('敲 4–8 下','Tap 4–8 times'):t('敲回这 '+n+' 拍','Repeat all '+n+' taps')
  stamp(u,name,u.write?t('第一下起算，3 秒内完成','First hit starts the 3 s clock'):t('第一拍不限时，跟住间隔','Start when ready. Match the gaps.'))
  u.desk.classList.add('bm-armed')
  padText(u,a,u.write?t('敲我出题','Tap to start'):t('轮到你了','Your turn'))
  scope(u,0)
 }
 function demo(u){
  // A lobby invitation can navigate into the room without an audio gesture.
  // Let that player hear the entire pattern before their first attempt.
  if(!silent&&!u.auto&&!u.remote&&sound?.state!=='running'&&!u.prompted){
   u.prompted=true;u.status='prompt'
   stamp(u,t('点鼓听原拍','Tap to listen'),t('听完示范后再跟敲','Listen, then play it back'))
   padText(u,u.a,t('听原拍','Listen'))
   scope(u,0);return
  }
  u.status='listen'
  stamp(u,t('听原拍','Listen first'),t('亮起后再敲','Wait for the pad to light up'))
  play(u,S.target,S.setter,()=>ready(u),true)
 }
 // Schedule all strikes on the audio clock, even if rendering misses a frame.
 function play(u,take,j,done,reference){
  u.taps=[]
  const lag=reference?420:520
  const audio=sound?.state==='running'&&!silent?sound:null
  const t0=performance.now()+lag, a0=audio?audio.currentTime+lag/1000:0
  if(audio)for(const x of take)strike(j,a0+x/1000)
  const frame=()=>{
   if(!current(u)){if(u===ui)clean();return}
   const time=audio&&audio.state==='running'?(audio.currentTime-a0)*1000:performance.now()-t0
   while(u.taps.length<take.length&&time>=take[u.taps.length]){
    u.taps.push(take[u.taps.length]);flash(u,j)
   }
   scope(u,Math.max(0,time))
   if(time<take.at(-1)+410)u.raf=requestAnimationFrame(frame)
   else done()
  }
  frame()
 }
 function scope(u,elapsed){
  const ref=u.write?[]:S.target, line=u.taps, demo=u.status==='listen'
  const full=u.write?R.WRITE:R.REPEAT
  const playing=demo||u.status==='computer'||u.status==='record'
  const x=v=>6+328*v/full
  if(line.length!==u.drawn||u.status!==u.shown){
   u.drawn=line.length;u.shown=u.status
   const marks=(a,y,k)=>a.map((v,i)=>'<path stroke="'+k+'" stroke-width="3" stroke-linecap="round" d="M'+x(v)+' '+(y-8)+'v16"/><path stroke="'+k+'" opacity=".6" d="M'+(x(v)-3)+' '+(y-4)+'v8m6-7v6"/>').join('')
   u.scope.innerHTML='<path stroke="#7bcdf52a" stroke-width="1" d="'+seq(33,i=>'M'+(6+10.25*i)+' 0v46').join('')+'M0 23h340M0 11h340M0 35h340"/>'+
    (!u.write?marks(demo?line:ref,11,'#ffe3a2'):'')+
    (demo?'':marks(line,u.write?23:34,voices[u.a]))+
    '<path id="bm-needle" d="M0 1v44" stroke="#fff" stroke-width="1.25" opacity="'+(playing?1:0)+'"/>'
   u.needle=$('bm-needle')
   u.count.textContent=line.length+' / '+(u.write?8:ref.length)
  }
  if(playing)u.needle.setAttribute('transform','translate('+x(Math.min(elapsed,full))+')')
  const clock=u.status==='watch'?'···':demo?t('示范','DEMO'):Math.max(0,(full-elapsed)/1000).toFixed(2)+' s'
  if(clock!==u.time.textContent)u.time.textContent=clock
 }
 function tap(u,when){
  if(!current(u)||sheet.open||room?.pending)return
  if(u.status==='prompt'){
   unlock();u.status='opening'
   u.wait=setTimeout(()=>{if(current(u))demo(u)},120)
   return
  }
  if(!['armed','record'].includes(u.status))return
  unlock()
  const now=performance.now()
  // Keep the original input timestamp even if the renderer was busy.
  // Older WebKit versions provide epoch time instead of time since navigation.
  if(when>1e12)when-=performance.timeOrigin
  if(!Number.isFinite(when)||when<0||when>now+50)when=now
  if(!u.taps.length){
   u.at=when;u.status='record'
   stamp(u,u.write?t('正在录拍','Recording'):t('保持节奏','Keep time'),u.write?t('至少 4 下，满 8 下自动结束','At least 4 hits. Stops at 8.'):t('跟随金色标记','Follow the gold marks'))
  }
  const ms=4*Math.round((when-u.at)/4)
  if(u.taps.length&&ms-u.taps.at(-1)<R.MIN)return
  if(ms>u.limit)return timeout(u)
  u.taps.push(ms)
  strike(u.a);flash(u,u.a)
  if(!silent&&navigator.vibrate)try{navigator.vibrate(9)}catch{}
  padText(u,u.a,String(u.taps.length))
  if(u.taps.length===1)record(u)
  if(u.taps.length===(u.write?8:S.target.length))submit(u,u.taps)
  else if(u.write&&u.taps.length>=4)u.detail.textContent=t('可继续敲，倒计时结束自动提交','Keep tapping or let time run out')
 }
 function record(u){
  if(!current(u)||u.status!=='record')return
  const dt=Math.max(0,performance.now()-u.at)
  scope(u,dt)
  // Let queued input arrive. tap() still enforces the exact deadline.
  if(dt>=u.limit+100)timeout(u)
  else u.raf=requestAnimationFrame(()=>record(u))
 }
 function timeout(u){
  if(!current(u)||u.status!=='record')return
  if(u.write&&u.taps.length<4){
   ready(u)
   stamp(u,t('不足 4 拍，再试一次','Need 4 taps. Try again.'),t('未扣分 · 敲鼓重新开始','No penalty. Tap to restart.'))
  }else submit(u,u.taps)
 }
 function submit(u,take){
  if(!current(u)||room?.pending||u.status==='sent')return
  u.status='sent'
  cancelAnimationFrame(u.raf)
  scope(u,take.at(-1))
  u.desk.classList.remove('bm-armed')
  stamp(u,t('收拍','Take complete'),guest()?t('正在同步…','Syncing…'):t('已记录','Captured'))
  padText(u,u.a,'✓')
  u.wait=setTimeout(()=>{if(current(u))dispatch(R.encode(take),u.a)},220)
 }
 // Compare aligned first hits on a common time axis. Detail is per gap,
 // so a late tap followed by an accurate interval won't count twice.
 function track(name,a,key,color,ref){
  const wave=(list,y,col,size)=>list.map(v=>'<path d="M'+(5+v/3450*310)+' '+(y-size)+'v'+(2*size)+'" stroke="'+col+'" stroke-width="3.4" stroke-linecap="round"/>').join('')
  const graph='<svg viewBox="0 0 320 36" preserveAspectRatio="none" class="bm-lines" aria-hidden="true">'+
   '<path d="M5 18H315" stroke="#b3c6dd55"/>'+wave(ref,18,'#ffd99760',16)+wave(a,18,color,9)+'</svg>'
  return button('play-'+key,icon('play',18)+'<span>'+name+'</span>'+graph+'<b>'+a.length+'</b>','bm-track')
 }
 function insight(r){
  const a=r.reply.length?r.reply:r.proof,q=R.grade(r.target,a,level())
  const name=r.reply.length?padName(1-r.setter):padName(r.setter)
  if(q.short)return name+t(' 少敲了 '+(r.target.length-a.length)+' 拍', ' missed '+(r.target.length-a.length)+' taps')
  const ms=q.diff[q.worst]
  if(q.ok)return name+t(' 接招成功，最大间隔误差 '+Math.abs(ms)+' ms',' matched it. Largest gap error '+Math.abs(ms)+' ms')
  return (r.reply.length?'':t('自证失败 · ','Proof missed · '))+name+
    t(' 第 '+(q.worst+1)+' 拍'+(ms>0?'慢了 ':'快了 '),' hit '+(q.worst+1)+(ms>0?' late by ':' early by '))+Math.abs(ms)+' ms'
 }
 function validRound(r){
  return r&&[0,1].includes(r.setter)&&[0,1].includes(r.winner)&&R.valid(r.target)&&r.target.length>=4&&
   R.valid(r.proof,R.REPEAT)&&Array.isArray(r.reply)&&(!r.reply.length||R.valid(r.reply,R.REPEAT))&&
   r.reply.length<=r.target.length&&r.proof.length<=r.target.length
 }
 const gameType=()=>bot()?'cpu':online()?'net':'local'
 function streak(){
  const key='beat.wins.'+gameType(),known=read(key,{})
  if(known?.stamp===S.stamp)return known.count
  if(online()&&known?.code!==room.code)return tally(0)
  return tally(known?.w===S.end.w?Number(known.count)||0:0)
  function tally(n){
   const count=n+1
   save(key,{stamp:S.stamp,w:S.end.w,count,code:room?.code})
   return count
  }
 }
 function review(num=S.rounds.length-1){
  clean()
  const r=S.rounds[num]
  if(!validRound(r))return
  const over=S.end, win=over?+S.end.w:r.winner
  const winner=padName(win),turn=padName(S.turn)
  root.className='play bm-review'
  $('score').innerHTML=''
  if(over){
   closeSheet()
   const header=root.querySelector('header')
   header.firstElementChild.outerHTML=action(t('返回','Back'),'back')
   header.lastElementChild.outerHTML=button('audio',audioLabel())
  }
  const next=over?(guest()?p(t('等待房主再来一局','Waiting for a rematch')):action(t('再来一局','Play again'),'again','','bm-main'))+
    (online()?button('room',t('房间选项','Room options')):'')+action(t('返回选单','Back to menu'),'back','','subtle'):
    online()&&me()!==S.turn?p(t('等待 '+turn+' 开始下一回合','Waiting for '+turn+' to start')):btn(t('下一回合 · '+padName(1-S.setter)+' 出题','Next · '+padName(1-S.setter)+' sets'),'next','bm-main')
  const numWon=over?streak():0
  stage('<div class="bm-log" style="--winner:'+voices[win]+'"><div class="bm-result">'+
   '<div class="bm-kicker">'+(over?t('终场','MATCH END'):t('第 '+S.round+' 回合','ROUND '+S.round))+
   '　/　'+precision()+(numWon>1?'　/　'+t(numWon+' 连胜',numWon+' IN A ROW'):'')+'</div>'+
   '<h2>'+winner+(over?t(' 获胜',' wins'):' +1')+'</h2>'+
   '<div class="bm-points"><b>'+padName(0)+'</b><em>'+S.score[0]+'</em><span>–</span><em>'+S.score[1]+'</em><b>'+padName(1)+'</b></div></div>'+
   '<div class="bm-logbody"><div class="bm-seek">'+button('prev',icon('back'),num?'':'bm-hide')+
   '<b>'+t('回看','RECAP')+'　'+(num+1)+' / '+S.rounds.length+'　·　'+padName(r.winner)+' +1</b>'+
   button('next',icon('forward'),num+1<S.rounds.length?'':'bm-hide')+'</div>'+
   '<p>'+insight(r)+'</p>'+
   track(t('原拍','Beat'),r.target,'target','#ffdc8f',r.target)+
   track(padName(r.setter)+t(' 自证',' proof'),r.proof,'proof',voices[r.setter],r.target)+
   (r.reply.length?track(padName(1-r.setter)+t(' 接招',' copy'),r.reply,'reply',voices[1-r.setter],r.target):'')+
   '<div class="bm-mark">'+button('fav',mark(r.target))+'<small>'+t('金线为原拍','Gold marks the beat')+'</small></div></div>'+
   '<div class="bm-next">'+next+'</div></div>')
  ui={rec:r,num}
  scrollTop()
 }
 function library(){
  clean()
  const items=getBank()
  modal('<div class="bm-kicker">BEAT ME　/　'+items.length+' · 24</div><h2>'+t('节奏收藏','Saved beats')+'</h2>'+
   p(t('本机保存最近收藏的 24 段节奏。点声轨试听。','The last 24 saves stay on this device. Tap a track to listen.'))+
   (items.length?items.map((a,i)=>'<div class="bm-saved">'+track(label(a),a,i,voices[0],a)+
    button('remove-'+i,icon('trash',17)+'<span>'+t('移除','Remove')+'</span>')+'</div>').join(''):p(t('在每回合的回看页点「收藏节奏」。','Save a beat from any round recap.')))+action(t('返回','Back'),'close','','prime'))
 }
 function replay(b,a,j){
  const same=b.classList.contains('bm-singing')
  stopReplay()
  if(same||!a?.length)return
  const start=(sound?.currentTime||0)+.07
  for(const x of a)strike(j,start+x/1000)
  b.classList.add('bm-singing')
  const bar=b.querySelector('.bm-lines')
  const anim=bar.animate?.([{backgroundPosition:'0% 50%'},{backgroundPosition:'100% 50%'}],{duration:3450,delay:70})
  const timer=setTimeout(stopReplay,a.at(-1)+350)
  playing={b,anim,timer}
 }
 let playing=null
 function stopReplay(){
  if(!playing)return
  playing.b.classList.remove('bm-singing')
  playing.anim?.cancel()
  clearTimeout(playing.timer);playing=null
  hush()
 }
 function view(){
  if(!Array.isArray(S.rounds)||S.rounds.length>9||!Number.isInteger(S.round)||![0,1].includes(S.turn)||
   ![0,1].includes(S.setter)||!['write','proof','reply','review'].includes(S.phase)||
   !S.score.every(x=>Number.isInteger(x)&&x>=0&&x<=5)||
   (S.phase!=='write'&&(!R.valid(S.target)||S.target.length<4)))return
  if(S.phase==='review')review()
  else live()
 }
 const matchKey=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)
 games.beat={net:true,cpu:true,setup,view,result(){},options:[['标准','Standard'],['精准','Tight']],
  init(){R.init(S);S.stamp=matchKey()},
  act(x){
   if(!R.act(S,x,level()))return false
   // In solo play the human controls when to dismiss the recap.
   if(bot()&&S.phase==='review')S.turn=0
   return true
  }
 }
 document.addEventListener('keydown',e=>{
  if(!isBeat()||!S||paused||S.end||sheet.open||!ui?.desk||e.altKey||e.metaKey||e.ctrlKey)return
  if(!['Space','KeyQ','KeyJ'].includes(e.code))return
  e.preventDefault()
  if(!e.repeat&&(e.code==='Space'||ui.a===Number(e.code==='KeyQ')))tap(ui,e.timeStamp)
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-bm]')
  if(!b||!isBeat())return
  const k=b.dataset.bm
  if(k==='audio'){
   if(!silent&&sound?.state==='suspended')unlock()
   else{silent=!silent;save('mute',silent)}
   if(silent)stopReplay()
   else{unlock();ping()}
   b.innerHTML=audioLabel();return
  }
  unlock()
  if(k==='book')return library()
  if(k==='room')return modal(roomActions(room)+button('dismiss',t('返回','Back')))
  if(k==='dismiss')return closeSheet()
  if(k.startsWith('remove-')){
   const a=getBank(),i=+k.slice(7)
   a.splice(i,1);save('beat.book',a);library();return
  }
  if(k.startsWith('play-')){
   const key=k.slice(5),r=ui?.rec
   const a=r?r[key]:getBank()[+key]
   if(silent){toast(t('已静音，请先开启音效','Sound muted. Turn sound on first.'));return}
   replay(b,a,r?r.setter^(key==='reply'?1:0):0)
   return
  }
  if(!ui?.rec)return
  if(k==='fav'){
   const a=ui.rec.target
   const next=getBank().filter(b=>R.encode(a)!==R.encode(b))
   const add=!stored(a)
   if(add)next.unshift(a)
   save('beat.book',next.slice(0,24))
   if(stored(a)!==add)toast(t('请允许本地存储','Allow local storage to save'))
   b.textContent=mark(a)
  }else if(k==='prev'||k==='next')review(ui.num+(k==='prev'?-1:1))
 })
 document.addEventListener('click',e=>{
  if(!isBeat())return
  const d=e.target.closest('[data-do]')?.dataset.do
  if(['back','home','pause','exit','again','close','act','mute','lang','variant'].includes(d))stopReplay()
  if(['back','home','exit','pause','again'].includes(d))clean()
 },true)
 sheet.addEventListener('close',stopReplay)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&isBeat()){if(S?.end)stopReplay();else clean()}})
})()
