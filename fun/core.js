'use strict'
const $=id=>document.getElementById(id),root=$('root'),sheet=$('sheet'),url=new URL(location.href)
const read=(key,alt)=>{try{return JSON.parse(localStorage.getItem('ggb.fun.'+key))??alt}catch{return alt}}
const save=(key,value)=>{try{localStorage.setItem('ggb.fun.'+key,JSON.stringify(value))}catch{}}
const seq=(n,fn=i=>i)=>Array.from({length:n},(_,i)=>fn(i)),fill=(n,v=0)=>seq(n,()=>v)
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const choose=(a,score)=>a.map(x=>[x,score(x)+Math.random()*.001]).sort((u,v)=>v[1]-u[1])[0]?.[0]
const catalog=Object.fromEntries(lineup.map(e=>[e[0],e])),games={},colors=['#69f5cf','#ff9269'],tint=i=>i?'coral':'mint'
const playLanguages=window.GGBLocale?.names||{zh:'简体中文',en:'English'}
function initialLanguage(){
 if(window.GGBLocale)return window.GGBLocale.get()
 const override=url.searchParams.get('ggbLang')
 if(override==='zh'||override==='en')return override
 try{const pref=localStorage.getItem('ggb.language.v1');if(pref==='zh'||pref==='en')return pref}catch{}
 return read('lang',globalThis.navigator?.language?.slice(0,2))==='zh'?'zh':'en'
}
let playCode=initialLanguage()
let en=playCode!=='zh'
const t=(zh,us)=>window.GGBPlayText?window.GGBPlayText(playCode,zh,us):en?us:zh
const localizedGame=key=>window.GGBLibrary?.[playCode]?.['fun-'+key]
const title=key=>localizedGame(key)?.name||catalog[key][en?3:2]
const rules=key=>localizedGame(key)?.rule||catalog[key][en?5:4]
const category=i=>localizedGame(lineup.find(g=>g[1]===i)?.[0])?.genre||categories[i][+en]
const guidePath=key=>playCode==='zh'?'/guides/fun-'+key+'/':playCode==='en'?'/en/guides/fun-'+key+'/':'/'+playCode+'/guides/?game=fun-'+key
const lobbyPath=()=>'/'+playCode+'/'
const languageControl=()=>'<button type="button" class="play-lang" data-do="lang" aria-haspopup="dialog" aria-label="'+t('语言','Language')+' · '+playLanguages[playCode]+'"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="9"/><ellipse cx="10" cy="10" rx="4" ry="9"/><path d="M1 10h18"/></svg>'+(playCode==='zh'?'中文':playCode.toUpperCase())+'</button>'
function chooseLanguage(){
 modal('<h2>'+t('语言','Language')+'</h2><div class="play-languages">'+Object.entries(playLanguages).map(([code,name])=>'<button type="button" data-do="choose-lang" data-val="'+code+'" lang="'+(window.GGBLocale?.tag(code)||code)+'" aria-pressed="'+(playCode===code)+'">'+name+'</button>').join('')+'</div>'+action(t('取消','Cancel'),'close'))
}
function applyLanguage(code){
 if(!Object.hasOwn(playLanguages,code))return
 playCode=code;en=code!=='zh';save('lang',code);window.GGBLocale?.set(code)
 id?setup(id,false):lobby()
 window.ggbRefreshConsent?.()
}
let predicting=false,id='',G,S=null,mode='local',paused=false,silent=read('mute',false),sound,filter=-2,waitAI=0,raf=0,prev=0,rev=0,privateSeat=-1,variant=0,room=null
const bot=()=>mode==='bot',guest=()=>!!room&&!room.host,online=()=>!!room,me=()=>guest()?1:0
const side=i=>cup?'P'+cup.queue[i]:i===1&&bot()?t('电脑','CPU'):['P1','P2','P3','P4'][i]||'P'+(i+1)
const player=i=>'<b class="c'+i+'">'+side(i)+'</b>'
const action=(label,k,v='',cls='')=>'<button type="button" data-do="'+k+'" data-val="'+v+'" class="'+cls+'">'+label+'</button>'
const btn=(label,v='',cls='')=>action(label,'act',v,cls)
const stack=body=>'<div class="stack">'+body+'</div>',group=body=>'<div class="group">'+body+'</div>',p=body=>'<p>'+body+'</p>'
const muted=()=>silent?t('静音','Muted'):t('音效','Sound')
function ping(f=520,d=.052,vol=.035){
 if(predicting||silent||!sound||sound.state!=='running')return
 const o=sound.createOscillator(),g=sound.createGain(),a=sound.currentTime
 o.type='sine';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.68,a+d)
 g.gain.setValueAtTime(vol,a);g.gain.exponentialRampToValueAtTime(.0001,a+d)
 o.connect(g);g.connect(sound.destination);o.start();o.stop(a+d+.01)
}
function unlock(){if(silent)return;try{sound??=new (window.AudioContext||window.webkitAudioContext)();if(sound.state==='suspended')sound.resume().catch(()=>{})}catch{}}
let notice
function toast(msg){$('note').textContent=msg;clearTimeout(notice);notice=setTimeout(()=>$('note').textContent='',2300)}
function modal(html){sheet.innerHTML=stack(html);if(!sheet.open)sheet.showModal()}
function closeSheet(){if(sheet.open)sheet.close();sheet.innerHTML=''}
const guide=()=>cup&&['ice','pong'].includes(id)?t('拖动球拍，先得 3 分。','Drag to play. Three points to win.'):(G.rules?.()||rules(id))
function pageLang(){document.documentElement.lang=window.GGBLocale?.tag(playCode)||playCode;document.title=(id?title(id):t('双人小游戏 · 同屏对战、好友房与聚会游戏','Playroom – Local and online party games'))+' · GGB'}
function route(key){
 if(location.protocol==='file:')return
 const u=new URL(location.href);u.search='';u.hash='';if(key)u.searchParams.set('game',key)
 u.searchParams.set('ggbLang',playCode);history.replaceState(null,'',u)
}
const header=()=>'<header><a class="logo" href="'+lobbyPath()+'"><i>GGB</i> '+t('游戏大厅','Arcade')+'</a><div class="row">'+action(t('加入房间','Join room'),'join')+languageControl()+'</div></header>'
const seats=k=>k==='hint'?'4+':k==='spy'?'3–12':k==='draw'?'2+':k==='pin'?'1':games[k]?.bot||games[k]?.cpu||games[k]?.solo?'1–2':'2'
function stop(){if(S&&!S.end)checkpoint();cancelAnimationFrame(raf);clearTimeout(waitAI);paused=false;S=null;privateSeat=-1;closeSheet();if(room)disconnect();root.className='';window.scrollTo(0,0)}
const quickPicks=['beat','turbo','tug','signal','vault','echo','weave','salvo','stacker','fuse','mole']
const isDuel=k=>!!games[k]?.net&&!games[k]?.onlySolo
function collection(n){
 const last=read('recent',[])
 let list=lineup.filter(([k,c])=>n===-1||n===-2&&isDuel(k)||n===-3&&quickPicks.includes(k)||c===n||n===4&&last.includes(k))
 const priority=n===4?last:n===-2?['beat','turbo','ice','tug','pool','signal','salvo','pong','chess','weave','vault','mole','echo','stacker','guard','fuse','five']:null
 if(priority){
  const pos=k=>priority.includes(k)?priority.indexOf(k):priority.length
  list.sort(([a],[b])=>pos(a)-pos(b))
 }
 return list
}
function lobby(n=filter){
 stop();cup=null;series=null;id='';pageLang();route('');filter=n
 const list=collection(n)
 const tabs=[[t('双人','For two'),-2],[t('手速','Reflex'),-3],...categories.map((a,i)=>[category(i),i]),[t('最近','Recent'),4],[t('全部','All'),-1]]
 const count=collection(-2).length
 const card=([key,cat])=>{
  const mode=cat===1?t('传手机','Pass & play'):key==='pin'?t('单人','Solo'):['guard','drift'].includes(key)?t('合作','Co-op'):t('对战','Versus')
  return '<button class="game" data-do="open" data-val="'+key+'"><img alt="" loading="lazy" src="'+funArt(key)+'"><span class="tag">'+seats(key)+t(' 人','P')+' · '+mode+'</span><strong>'+title(key)+'</strong><small>'+rules(key).split(/[。.]/)[0]+'</small></button>'
 }
 root.innerHTML=header()+returnButton()+'<section class="hero" style="background-image:linear-gradient(99deg,#0d122dee,transparent 80%),url('+funArt('banner')+')"><div class="eyebrow">GGB　/　PLAYROOM</div><h1>'+t('双人小游戏','Two-player games')+'</h1>'+p(t(count+' 款双人游戏，同屏或联机。',count+' games for two. One screen or online.'))+
  '<div class="row">'+action(t('同屏三胜赛','First to 3'),'series','','prime')+action(t('好友淘汰赛','Knockout cup'),'cup','','compact')+'</div></section>'+
  '<div class="tabs">'+tabs.map(([l,k])=>action(l,'filter',k,k===n?'active':'')).join('')+'</div>'+
  '<div class="shelf"><h2>'+tabs.find(a=>a[1]===n)[0]+' <i>'+list.length+'</i></h2>'+(list.length?action('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h2c6 0 7 12 14 12h2m-4-4 4 4-4 4M3 18h2q3 0 5-4m4-5q2-3 5-3h2m-4-4 4 4-4 4"/></svg>'+t('随机一局','Shuffle'),'random','','shuffle'):'')+'</div>'+
  '<section class="cards">'+list.map(card).join('')+'</section>'+(list.length?'':p(t('玩过的游戏会出现在这里。','Games you play will appear here.')))
 const rail=root.querySelector('.tabs'),tab=rail.querySelector('.active')
 rail.scrollLeft=Math.max(0,tab.offsetLeft-rail.clientWidth/2+tab.offsetWidth/2)
}
function setup(key,reset=true){
 stop();cup=null;series=null;id=key;G=games[id];if(reset)variant=0;pageLang();route(id)
 const solo=G.solo||G.bot||G.cpu,party=catalog[id][1]===1
 const local=party?t('传手机开始','Pass & play'):t('双人同屏','Two on one screen')
 const focus=key===url.searchParams.get('game')?url.searchParams.get('mode'):null
 const remote=G.net&&focus==='online',single=solo&&focus==='solo'
 const localButton=!G.onlySolo?action(local,'local','',remote||single?'':'prime'):''
 const soloButton=solo?action(G.bot||G.cpu?t('挑战电脑','Play CPU'):t('单人挑战','Solo'),'bot','',G.onlySolo||single?'prime':''):''
 const roomButtons=G.net?'<div class="duo">'+action(t('创建房间','Host room'),'host','',remote?'prime':'')+action(t('输入房号','Join room'),'join')+'</div>'+directOption():''
 const choices=remote?roomButtons+localButton+soloButton:single?soloButton+localButton+roomButtons:localButton+soloButton+roomButtons
 if(G.setup)return G.setup({localButton,soloButton,roomButtons,remote,single})
 const opt=G.options?.map((names,i)=>action(t(...names),'variant',i,variant===i?'active':'')).join('')
 root.innerHTML='<header>'+action(t('全部游戏','All games'),'home')+group(action(muted(),'mute')+languageControl())+'</header><section class="setup"><img src="'+funArt(id)+'" alt=""><div class="eyebrow">'+category(catalog[id][1])+'　 /　'+seats(id)+t(' 人','P')+'</div><h1>'+title(id)+'</h1>'+p(guide())+(opt?group(opt):'')+(loadSave()?action(t('继续上次对局','Resume last game'),'restore','','warm'):'')+
 (id==='spy'?'<label>'+t('人数','Players')+' <select id="players">'+seq(10,i=>'<option '+(i===2?'selected':'')+'>'+(i+3)+'</option>').join('')+'</select></label>':'')+
 stack((G.net?returnButton(id):'')+choices+'<a class="action center" href="'+guidePath(id)+'">'+t('玩法与技巧','How to play')+'</a>'+action(t('分享这款游戏','Share game'),'share','','subtle')+'<a class="action center" href="'+lobbyPath()+'">'+t('返回 GGB 大厅','Back to GGB')+'</a>')+'</section>'
}
function match(m){
 mode=m;privateSeat=-1;closeSheet();paused=false;window.scrollTo(0,0);rev++;cancelAnimationFrame(raf);clearTimeout(waitAI)
 S={turn:0,score:[0,0],end:null,tick:0,round:1}
 G.init?.();dropSave();mount();refresh();prev=performance.now();raf=requestAnimationFrame(loop)
}
let roundReported=false
const roundMode=()=>online()?'online':bot()?'solo':'local'
function mount(){
 roundReported=false
 if(location.hostname==='goodgameboy.com'){
  const code='fun-'+id
  window.ggbFunStats?.(code,catalog[id][2])
  try{
   const recent=JSON.parse(localStorage.getItem('ggb.app.recent.v1')||'[]')
   localStorage.setItem('ggb.app.recent.v1',JSON.stringify([code,...recent.filter(k=>k!==code)].slice(0,22)))
  }catch{}
 }
 save('recent',[id,...read('recent',[]).filter(k=>k!==id)].slice(0,12))
 root.className='play'
 root.innerHTML='<header>'+action(t('退出','Exit'),'exit')+'<strong>'+title(id)+(series?' · '+series.points.join('–'):'')+(online()?'<small id="linkState"></small>':'')+'</strong>'+action(t('暂停','Pause'),'pause')+'</header><div id="score"></div><section id="stage"></section><p id="tips"></p>'
 if(G.draw)initCanvas()
 if(room)statusRoom(room)
 $('tips').textContent=(online()?t('你是 ','You are ')+side(me())+' · ':'')+guide()
}
function hud(mid='',sc=S.score){
 const html=G.turnBar?.(mid)??'<div class="bar"><span class="c0">'+side(0)+'　<b>'+sc[0]+'</b></span><em>'+mid+'</em><span class="c1"><b>'+sc[1]+'</b>　'+side(1)+'</span></div>'
 const panel=$('score')
 if(panel._shown!==html){panel._shown=html;panel.innerHTML=html}
}
function turnHud(sub=''){hud((sub?sub+' · ':'')+t('轮到 ','Turn ')+player(S.turn))}
function finish(w,msg=''){if(S.end)return;S.end={w,msg};ping(w<0?200:890,.25)}
function compare(extra=''){finish(Math.sign(S.score[1]-S.score[0])===0?-1:+(S.score[1]>S.score[0]),extra)}
function result(){
 const {w,msg}=S.end;if(cup)return cupResult(w);if(series)return seriesResult(w)
 // Count a finished table once, on the host only. Rendering a result again is not a second round.
 if(!guest()&&!roundReported)roundReported=!!window.ggbRoundStat?.('playroom_finish',roundMode())
 if(G.result)return G.result()
 const heading=w===2?t('合作成功','Team win'):w===3?t('本局结束','Game over'):w<0?t('平局','Draw'):side(w)+t(' 获胜',' wins')
 const best=id==='pin'||(mode==='bot'&&['mole','turbo','vault','weave','stacker','tug'].includes(id))
 const record='best.'+id+(variant?'.'+variant:'')
 if(best)save(record,Math.max(read(record,0),S.score[0]))
 modal('<div class="eyebrow">'+title(id)+'</div><h2>'+heading+'</h2>'+(!['guard','pin','drift'].includes(id)&&S.score.every(Number.isFinite)&&S.score.some(Boolean)?'<div class="big">'+S.score.join(' : ')+'</div>':'')+p(window.GGBPlayResult?.(playCode,id,msg)??msg)+(G.summary?.()||'')+(best?p(t('个人最高 ','Best ')+read(record,0)):'')+
 (guest()?p(t('等待房主再来一局','Waiting for the host')):action(t('再来一局','Rematch'),'again','','prime'))+(online()?roomActions(room):'')+action(t('换个游戏','Change game'),'home'))
}
function pass(label,next){
 $('stage').innerHTML='<div class="private"><div class="eyebrow">'+t('请传递设备','Pass the device')+'</div><h2>'+label+'</h2>'+next+'</div>'
}
function refresh(){
 if(!S)return
 if(!G.draw){
  turnHud()
  if(G.hidden&&mode==='local'&&privateSeat!==S.turn&&!S.end)pass(player(S.turn),action(t('只有我在看','Ready to reveal'),'reveal','','prime'))
  else G.view()
 }else G.draw()
 if(S.end){dropSave();result();return}
 clearTimeout(waitAI)
 if(bot()&&S.turn===1&&G.bot&&!paused)waitAI=setTimeout(()=>{if(!S||S.end||paused||S.turn!==1)return;const x=G.bot();if(x!=null)dispatch(x,1)},460)
}
function dispatch(x,from=mode==='local'?S?.turn:me()){
 if(!S||S.end||paused)return
 if(guest()){
  if(S.turn===1&&!room.pending){
   queueTurn(room,String(x))
  }
  return
 }
 if(!G.free&&from!==S.turn)return
 if(G.hidden&&mode==='local'&&privateSeat!==S.turn)return
 const old=S.turn
 if(G.act?.(String(x),from)===false)return
 if(old!==S.turn)privateSeat=-1
 rev++;ping(390+160*S.turn);refresh();syncNow()
}
function pause(leave=false){
 if(!S||S.end)return
 paused=true;clearTimeout(waitAI);clearControls()
 if(room){room.mine=true;netPause()}
 if(G.hidden&&mode==='local'){privateSeat=-1;refresh()}
 modal('<h2>'+t('已暂停','Paused')+'</h2>'+p(guide())+action(t('继续','Resume'),'resume','','prime')+action(muted(),'mute')+(online()?roomActions(room):action(t('重新开始','Restart'),'again')+action(leave?t('确认退出','Leave game'):t('返回选单','Exit to menu'),cup||series?'home':'back')))
}
function resume(){
 closeSheet();if(room){room.mine=false;netPause();if(room.theirs){waiting();return}}
 paused=false;prev=performance.now();refresh()
}
function loop(now){
 if(!S)return
 let dt=Math.min(60,Math.max(0,now-prev));prev=now
 if(!paused&&!S.end){
  if(!guest()&&G.frame){
   S.tick+=dt;while(dt>0&&!S.end){const step=Math.min(dt,8.33334);G.frame(step/1000);dt-=step}
   if(S.end){rev++;refresh();syncNow()}
  }
  if(G.draw&&(!room||!guest()))G.draw()
  if(room)netFrame(now)
 }
 raf=requestAnimationFrame(loop)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S&&!S.end){if(!paused)pause();checkpoint()}})
document.addEventListener('contextmenu',e=>{if(S)e.preventDefault()})
sheet.addEventListener('cancel',e=>{e.preventDefault();if(S?.end){result();return}if(S&&paused&&!room?.theirs)resume();else if(!S){if(room&&id)setup(id,false);else{if(room)disconnect();cup=null;series=null;closeSheet()}}})
async function shareLink(link){
 try{if(navigator.share)await navigator.share({title:'Good Game Boy',url:link})
 else{await navigator.clipboard.writeText(link);toast(t('链接已复制','Link copied'))}}
 catch(e){if(e.name!=='AbortError')prompt(t('复制链接','Copy link'),link)}
}
const gameURL=()=> (location.protocol==='file:'?'https://goodgameboy.com/fun/':location.origin+location.pathname)+'?game='+id
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return
 const {do:k,val:v}=b.dataset;unlock();if(k!=='act')ping()
 switch(k){
 case 'cup':chooseCup();break
 case 'bracket':cup={queue:shuffle(seq(+$('count').value,i=>i+1)),round:1,next:[],log:[]};cupRound();break
 case 'duel':startDuel();break
 case 'advance':advanceCup();break
 case 'open':setup(v);break
 case 'home':lobby();break
 case 'back':setup(id);break
 case 'filter':lobby(+v);break
 case 'random':setup(pick(collection(filter))[0]);break
 case 'series':beginSeries();break
 case 'round':id=series.draw[0];G=games[id];variant=0;pageLang();match('local');break
 case 'lang':chooseLanguage();break
 case 'choose-lang':applyLanguage(v);break
 case 'variant':variant=+v;setup(id,false);break
 case 'bot':case 'local':match(k);break
 case 'act':dispatch(v);break
 case 'reveal':privateSeat=S.turn;refresh();break
 case 'again':if(!guest()){
  if(S?.end&&roundReported&&!cup)window.ggbRoundStat?.('playroom_rematch',roundMode())
  match(mode);syncNow()
 }break
 case 'restore':restoreGame();break
 case 'exit':case 'pause':pause(k==='exit');break
 case 'resume':resume();break
 case 'mute':silent=!silent;save('mute',silent);b.textContent=muted();unlock();ping();break
 case 'share':shareLink(gameURL());break
 case 'join':if(onMain)location.assign(lobbyPath()+'#join');else joinSheet();break
 case 'host':launchRoom();break
 case 'reenter':launchRoom(v);break
 case 'dissolve':closeRoom();break
 case 'copyRoom':copyRoomLink();break
 case 'enter':launchRoom($('code').value.trim());break
 case 'invite':shareLink(inviteURL());break
 case 'close':if(room)disconnect();closeSheet();break
 }
})

function loadSave(){
 try{
  const x=JSON.parse(sessionStorage.getItem('ggb.playroom.v2.'+id))
  return x&&x.id===id&&Date.now()-x.time<86400000&&!x.S.end&&['local','bot'].includes(x.mode)?x:null
 }catch{return null}
}
function checkpoint(){
 if(!S||S.end||online()||!id||G.noSave||catalog[id][1]===1||cup||series)return
 try{sessionStorage.setItem('ggb.playroom.v2.'+id,JSON.stringify({id,S,mode,variant,time:Date.now()}))}catch{}
}
function dropSave(){if(cup||series||online())return;try{sessionStorage.removeItem('ggb.playroom.v2.'+id)}catch{}}
function restoreGame(){
 const x=loadSave();if(!x)return
 mode=x.mode;S=x.S;variant=x.variant;privateSeat=-1;paused=false;mount();refresh();prev=performance.now();raf=requestAnimationFrame(loop)
}
addEventListener('pagehide',()=>{
 if(!room){checkpoint();return}
 // Do not disconnect on a brief app switch. A real navigation releases the tab.
 if(room.epoch&&id)stop()
})
addEventListener('pageshow',e=>{
 if(e.persisted&&!room&&!S&&!sheet.open){
  const chosen=window.GGBLocale?.manual?.()
  if(chosen){playCode=chosen;en=playCode!=='zh'}
  id?setup(id,false):lobby()
  window.ggbRefreshConsent?.()
 }
})
window.ggbIsPlaying=()=>!!S&&!S.end&&!paused
let cup=null
// A fixed pair plays different games until one player has three victories.
let series=null
function beginSeries(){
 const draw=shuffle(['turbo','tug','signal','echo','salvo','weave','stacker','vault','ice','pong','mole','coil','fuse'].filter(k=>games[k]))
 series={draw,points:[0,0],games:[]}
 showSeries()
}
function showSeries(){
 const {points,draw,games:log}=series,last=log.at(-1)
 const winner=points.findIndex(x=>x>=3),finished=winner>=0
 const next=draw[0]
 const team=i=>'<span class="c'+i+'">P'+(i+1)+' <b>'+points[i]+'</b></span>'
 const summary=last?title(last.game)+' · '+(last.w<0?t('平局','Draw'):side(last.w)+t(' 胜',' wins')):t('每局换游戏，先赢三局夺冠。','A different game each round. First to three wins.')
 modal('<div class="eyebrow">'+t('同屏三胜赛','FIRST TO THREE')+'</div><div class="matchline">'+team(0)+'<i>VS</i>'+team(1)+'</div>'+
  (finished?'<h2>'+side(winner)+t(' 夺冠！',' wins!')+'</h2>'+p(log.map(entry=>title(entry.game)+'　'+(entry.w<0?t('平局','Draw'):side(entry.w))).join('<br>'))+action(t('再赛一组','New series'),'series','','prime'):
  p(summary)+'<img alt="" src="'+funArt(next)+'"><h2>'+title(next)+'</h2>'+p(rules(next))+action(t('开始第 '+(log.length+1)+' 局','Play round '+(log.length+1)),'round','','prime'))+
  action(t('返回合集','Back to games'),'home'))
}
function seriesResult(w){
 if(series.last===S)return showSeries()
 series.last=S
 if(w===0||w===1)series.points[w]++
 const game=series.draw.shift();series.draw.push(game)
 series.games.push({game,w})
 showSeries()
}



// A local knockout cup. A tie replays the same pairing, byes carry forward.
const cupList=['turbo','tug','signal','vault','echo','weave','salvo','stacker','ice','pong','coil','mole','fuse','tiles','xo','check','five']
function chooseCup(){
 modal('<div class="eyebrow">GGB CUP</div><h2>'+t('好友淘汰赛','Knockout cup')+'</h2>'+p(t('一台设备，2–12 人。每场抽一款小游戏，两人对决，赢家晋级。平局重赛。','One device, 2–12 players. Win a random duel to advance. Replay a draw.'))+
 '<label>'+t('参赛人数 ','Players ')+'<select id="count">'+seq(11,i=>'<option '+(i===2?'selected':'')+'>'+(i+2)+'</option>').join('')+'</select></label>'+
 action(t('随机分组','Draw pairs'),'bracket','','prime')+action(t('取消','Cancel'),'close'))
}
function cupRound(){
 if(cup.queue.length<2){
  cup.queue=shuffle([...cup.next,...cup.queue]);cup.next=[]
  if(cup.queue.length===1){
   modal('<div class="eyebrow">GGB CUP</div><div class="big">🏆 P'+cup.queue[0]+'</div><h2>'+t('本场冠军','Cup champion')+'</h2>'+p(cup.log.join('<br>'))+action(t('返回','Done'),'home','','prime'));return
  }
  cup.round++
 }
 cup.key=pick(cupList.filter(k=>k!==cup.key))
 modal('<div class="eyebrow">GGB CUP　/　'+cup.round+'</div><img src="'+funArt(cup.key)+'" alt=""><h2>'+title(cup.key)+'</h2>'+group(player(0)+' vs '+player(1))+p(['ice','pong'].includes(cup.key)?t('拖动球拍，先得 3 分。','Drag to play. First to three.'):rules(cup.key))+
 (cup.queue.length>2?p(t('候场 ','Waiting ')+cup.queue.slice(2).map(x=>'P'+x).join(' · ')):'')+
 action(t('开赛','Play'),'duel','','prime')+action(t('退出淘汰赛','Leave cup'),'home'))
}
function cupResult(w){
 const txt=w<0?t('平局，双方重赛','Draw · Replay'):side(w)+t(' 晋级',' advances')
 modal('<div class="eyebrow">GGB CUP</div><h2>'+txt+'</h2>'+action(w<0?t('重赛','Replay'):t('下一场','Continue'),w<0?'duel':'advance','','prime')+action(t('结束比赛','End cup'),'home'))
}
function advanceCup(){
 const w=S.end.w
 cup.log.push(title(cup.key)+' · '+side(0)+' vs '+side(1)+'　◆ '+side(w))
 cup.next.push(cup.queue[w]);cup.queue.splice(0,2);cupRound()
}
function startDuel(){id=cup.key;G=games[id];variant=0;pageLang();match('local')}
