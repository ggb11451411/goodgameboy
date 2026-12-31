'use strict'
const API='https://tonight-by-the-bay.glitteringlatch32.chatgpt.site/api/room'
const $=el, root=$('app'), topbar=$('top'), content=$('content'), sheet=$('sheet')
const base='bay.us.v1.', read=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(base+k))??d}catch{return d}}
function save(k,d){try{localStorage.setItem(base+k,JSON.stringify(d));return true}catch{return false}}
const settings={mute:false,motion:!lowMotion,speed:1,names:Cast.slice(),...read('settings',{})}
const clean=(v,back)=>String(v??'').replace(/[^a-zA-Z0-9\u3400-\u9fff\u3041-\u30ff_· -]/g,'').trim().slice(0,8)||back
const name=i=>clean(settings.names?.[i],Cast[i])
const fmt=s=>String(s).replaceAll('{A}',name(0)).replaceAll('{B}',name(1))
const icons={
 boat:'<path d="m2 10 10 4.5L22 10l-5 8H7zM6 11.8 12 4l6 7.8M12 4v10M3 21c2 0 2-1 4-1s3 1 5 1 3-1 5-1 2 1 4 1"/>',
 star:'<path fill="currentColor" stroke="none" d="M12 0Q13 10.7 22 12 13 13.3 12 24 11 13.3 2 12 11 10.7 12 0Z"/>',
 heart:'<path d="M12 21S2.5 15 2.5 8.5C2.5 3 9 1.4 12 6.5 15 1.4 21.5 3 21.5 8.5 21.5 15 12 21 12 21Z"/>',
 pair:'<circle cx="8" cy="8" r="3.2"/><path d="M2 20v-2a6 5 0 0 1 12 0v2M15 5a3 3 0 1 1 0 6M16 14a5 5 0 0 1 6 5v1"/>',
 add:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/>',
 link:'<path d="M8 9H3v12h12v-5M9 15l12-12M11 3h10v10"/>',
 join:'<path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6M15.5 11v2M3 8h9M3 12h6M3 16h9"/>',
 solo:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-1a8 6 0 0 1 16 0v1"/>',
 screen:'<rect x="2" y="4" width="20" height="15" rx="2"/><path d="M12 4v15M6 10v3M18 10v3"/>',
 sound:'<path d="M9 18V5l11-2v13M9 9l11-2"/><ellipse cx="5.8" cy="18.5" rx="3.2" ry="2.5"/><ellipse cx="16.8" cy="16" rx="3.2" ry="2.5"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6"/>',
 gear:'<path d="M4 7h7m5 0h4M4 17h3m5 0h8"/><circle cx="13.5" cy="7" r="2.5"/><circle cx="9.5" cy="17" r="2.5"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"/>',
 album:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="15.5" cy="8.5" r="1.7"/><path d="m3 17 6-6 6 6 3-3 3 3"/>',
 pen:'<path d="m4 15 12-12a3.5 3.5 0 0 1 5 5L9 20l-6 1zM14 5l5 5"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>',
 play:'<path d="m7 4 12 8-12 8z"/>',
 skip:'<path d="m3 5 10 7-10 7ZM14 6l8 6-8 6Z"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 back:'<path d="M4 5v6h6M5 10a8 8 0 1 1 1 8"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M4 16H3V4a1 1 0 0 1 1-1h11v1"/>'
}
const ico=k=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'
const btn=(act,label,icon='',cls='',param='')=>'<button data-act="'+act+'" data-val="'+param+'" class="'+cls+'">'+(icon?ico(icon):'')+label+'</button>'
const orb=(act,icon,title)=>'<button class="orb" aria-label="'+title+'" title="'+title+'" data-act="'+act+'">'+ico(icon)+'</button>'
const soundBtn=()=>orb('music',settings.mute?'mute':'sound',settings.mute?'打开音乐':'关闭音乐')
let view='home',modal='',game=null,room=null,state=null,onlineBusy=false,waitTimer=0,notifyTimer=0,typing=0,autoTimer=0,auto=false,writing=false,fullText='',choiceLock=false,epoch=0
let gallery=read('gallery',{art:{cover:1},ends:{}}), backs=[]
const unlock=a=>{if(!gallery.art[a]){gallery.art[a]=1;save('gallery',gallery)}}
const speaker=i=>i<2?name(i):i===2?'旁白':game?.mode==='local'?'心声':name(game?.side||0)+' · 心声'
const tint=i=>i===0?'icy':'warm'
let motif=null, audioBus=null
const soundCache={}
function audioReady(){
 if(!audioBus){
  try{audioBus=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
 }
 if(audioBus.state==='suspended')audioBus.resume().catch(()=>{})
}
function prepareCue(idx){
 const src=['wave','tower','bell'][idx]
 if(!audioBus||!src)return
 if(!soundCache[src])soundCache[src]=fetch(src+'.mp3').then(res=>res.arrayBuffer()).then(data=>audioBus.decodeAudioData(data)).catch(()=>null)
 return soundCache[src]
}
let cueGen=0
function stopCue(){
 cueGen++
 if(motif){try{motif.stop()}catch{}motif=null}
}
async function cue(idx){
 stopCue()
 if(settings.mute||document.hidden)return
 const stamp=cueGen
 const data=await prepareCue(idx)
 if(!data||cueGen!==stamp||settings.mute||document.hidden)return
 motif=audioBus.createBufferSource()
 motif.buffer=data
 motif.connect(audioBus.destination);motif.start()
}
const theSong=new Audio('night.mp3')
theSong.loop=true;theSong.volume=.57;theSong.preload='none'
let track='night', started=false
function music(t=track){
 if(track!==t){track=t;theSong.src=t+'.mp3'}
 if(settings.mute||document.hidden){theSong.pause();stopCue();return}
 if(started&&theSong.paused)theSong.play().catch(()=>{})
}
document.addEventListener('pointerdown',()=>{started=true;audioReady();if(theSong.paused)music()},{passive:true})
function toast(t){clearTimeout(notifyTimer);$('toast').textContent=t;$('toast').classList.add('visible');notifyTimer=setTimeout(()=>$('toast').classList.remove('visible'),3000)}
function setView(v){view=v;root.dataset.view=v}
function openPanel(type,title,body,wide=false,exit='dismiss'){
 modal=type;sheet.innerHTML='<section class="panel '+(wide?'wide':'')+'" role="dialog" aria-modal="true" aria-label="'+title+'"><header><h2>'+title+'</h2>'+ (exit?'<button class="close" data-act="'+exit+'" aria-label="关闭">'+ico('close')+'</button>':'')+'</header>'+body+'</section>'
 sheet.hidden=false;topbar.inert=true;content.inert=true;clearTimeout(autoTimer)
}
function dismiss(){sheet.hidden=true;sheet.innerHTML='';modal='';topbar.inert=false;content.inert=false;if(auto&&view==='talk'&&!writing)planAuto()}
function stopText(){clearTimeout(typing);clearTimeout(autoTimer);writing=false}
function goHome(){
 lost=0;stopCue();
 epoch++;stopText();stopFilm(false);clearTimeout(waitTimer);auto=false;room=null;state=null;game=null;onlineBusy=false;choiceLock=false;dismiss()
 music('night');paint('cover');setView('home')
 topbar.innerHTML='<div class="brand">'+ico('boat')+'双人恋爱视觉小说</div><div class="tools">'+soundBtn()+orb('settings','gear','游戏设置')+'</div>'
 let has=read('solo')||read('local')||netRead()
 content.innerHTML='<div class="home"><h1 class="logo" aria-label="下一关，还是你"><span>下一关<i class="comma">，</i></span><span class="two">还是你</span>'+ico('star').replace('class="icon"','class="icon shimmer"')+'</h1><div class="sub">Still You, Next Level</div><div class="start">'+btn('roles','创建房间','pair','big','net')+btn('join','输入联机码','join','alt')+'<div class="smallways">'+btn('roles','单人剧情','solo','','solo')+'<i class="sep"></i>'+btn('local','同屏双人','screen')+'</div></div></div><div class="bottom"><div class="tools">'+btn('album','回忆相册','album')+(has?btn('resume','继续游戏','back'):btn('names','角色昵称','pen'))+'</div><span class="code">18 — 25</span></div>'
 primeArt('school');primeArt('lab')
}
const namesForm=()=>'<div class="group"><label>男主昵称<input id="aname" placeholder="程屿" autocomplete="off" value="'+name(0)+'" maxlength="8"></label><label>女主昵称<input id="bname" placeholder="林晚" autocomplete="off" value="'+name(1)+'" maxlength="8"></label></div><p class="note">仅在这台设备上显示，可随时修改。留空使用默认名。</p>'
function preferences(namesOnly=false){
 const opts=namesOnly?'':'<div class="setting">背景音乐'+btn('soundIn',settings.mute?'关':'开')+'</div><div class="setting">文字速度'+btn('speed',['慢','标准','即时'][settings.speed])+'</div><div class="setting">动态过场'+btn('motion',settings.motion?'开':'关')+'</div>'
 openPanel(namesOnly?'names':'settings',namesOnly?'角色昵称':'游戏设置',opts+namesForm()+btn('savePrefs','完成','','big')+(!namesOnly?btn('help','玩法说明','book','weak'):''))
}
function recordNames(){
 settings.names=[clean($('aname').value,Cast[0]),clean($('bname').value,Cast[1])];save('settings',settings)
}
function help(){
 openPanel('help','怎么玩','<p>两个人各用一台设备打开同一网址。房主选择角色建房，另一人输入五位码，核对会面词后开场。</p><p>对话时先听对方说完，再选一句话回应。遇到「同时选择」，两边提交后才会一起揭晓。你们可以按自己的速度读，选择时彼此等一等。</p><p>也可以同屏两人操作，或者单人扮演一个角色。同屏时同看一块屏幕。昵称、相册和阅读进度只保存在本机。</p><p class="note">轻触画面继续。空格推进，数字键选台词，Esc 打开菜单。自动阅读会在选项前停下。</p>'+btn('dismiss','知道了','','big'))
}
function roles(mode){
 const desc=mode==='net'?'另一人进房后自动扮演另一位角色。':'从你选的角色出发，对方会接你的话。'
 openPanel('roles',mode==='net'?'选择你的角色':'单人剧情','<p class="note">'+desc+'</p>'+[0,1].map((s)=>btn('role','<img src="'+artUrl(s?'scarf':'arch')+'" alt=""><span class="'+tint(s)+'"><strong>'+name(s)+'</strong><small>'+(s?'声音设计 · 她':'游戏制作 · 他')+'</small></span>','','role',mode+s)).join('')+btn('names','修改本机昵称','pen','weak'))
}
function resumePanel(){
 let v=netRead(),a=read('solo'),b=read('local')
 const localBtn=(g,l)=>g?btn('continue',l+' · '+chapters[Math.floor(g.i/3)].name,'play','alt',g.mode):''
 openPanel('resume','继续游戏',(v?btn('reenter','联机房间 · '+v.code,'pair','big'):'')+localBtn(a,'单机')+localBtn(b,'同屏')+'<p class="note">本机自动存档。联机房间在最后一次操作 12 小时后过期。</p>'+(v?btn('forget','清除本机联机记录','','weak'):''))
}
function album(){
 openPanel('album','回忆相册','<p class="note">场景 '+Object.keys(gallery.art).length+' / '+Object.keys(albums).length+'　·　结局 '+Object.keys(gallery.ends).length+' / 4</p><div class="album">'+Object.keys(albums).map(a=>gallery.art[a]?btn('picture','<img src="'+artUrl(a)+'" alt="">'+albums[a],'','photo',a):'<div class="photo"><div class="locked">'+ico('lock')+'</div>尚未遇见</div>').join('')+'</div>'+ends.map((e,i)=>'<div class="trophy">'+ico(gallery.ends[i]?'star':'lock')+'<div>'+(gallery.ends[i]?e.name+'<small>'+e.line+'</small>':['回到最初的地方','两张出海的船票','零点的约定','五次同时选择中，至少四次心意相通，最后一次也要一致'][i])+'</div></div>').join(''),true)
}
function photo(a){
 if(!gallery.art[a])return
 modal='picture'
 sheet.innerHTML='<div class="picView"><img src="'+artUrl(a)+'" class="showpic" alt="'+albums[a]+'">'+btn('album','回到相册','album')+'</div>'
}
function pauseMenu(){
 const net=game?.mode==='net'
 openPanel('pause','暂停一下',btn('dismiss','继续剧情','play','big')+btn('review','对话回看','book','alt')+btn('album','回忆相册','album','alt')+btn('settings','游戏设置','gear','alt')+(net?'<p class="center note">房间 '+room.code+' · '+name(game.side)+' 视角<br>阅读进度独立，选项会等另一位玩家。</p>':'')+btn('home','保存并返回标题','','weak')+(net&&room.host?btn('closeAsk','解散房间','','weak'):''))
}
function review(){
 if(!game)return
 let lines=[]
 for(let i=0;i<=game.i;i++){
  let before=scenes[i].pre(game.hist),after=game.hist[i]?montage(game.hist,i):[]
  if(i===game.i&&game.part==='pre')before=before.flatMap(q=>visibleLine(q)).slice(0,game.pos+1)
  if(i===game.i&&game.part==='after')after=after.flatMap(q=>visibleLine(q)).slice(0,game.pos+1)
  lines.push(...before,...after)
 }
 openPanel('review','对话回看','<div class="history">'+lines.flatMap(q=>visibleLine(q)).map(q=>'<div><b class="'+tint(q[1])+'">'+who(q[1])+'</b>'+fmt(q[2])+'</div>').join('')+'</div>',true)
 const scroller=sheet.firstChild;scroller.scrollTop=scroller.scrollHeight
}
function fresh(mode,side){return {mode,side,i:0,pos:0,part:'pre',hist:[],pending:[null,null],seed:Math.floor(Math.random()*971)}}
function storeGame(){
 if(!game)return
 if(game.mode==='net'){if(room)save('seat.'+room.code+'.'+room.side,game)}
 else save(game.mode,game)
}
function startLocal(mode,side,force=false){
 const old=read(mode)
 if(old&&!force&&old.part!=='end'){
  openPanel('replace','有未读完的故事','<p>上次读到「'+chapters[Math.floor(old.i/3)].name+'」。重新开始会覆盖这个模式的进度。</p>'+btn('continue','接着读','play','big',mode)+btn('restart','重新开始','','alt',mode+side));return
 }
 dismiss();game=fresh(mode,side);startChapter()
}
function visibleLine(q){
 if(q[1]!==3||q.length<4)return [q]
 if(game.mode==='local')return [[q[0],4,q[2]],[q[0],5,q[3]]]
 return [[q[0],3,q[2+game.side]]]
}
function pages(){const s=scenes[game.i];return(game.part==='pre'?s.pre(game.hist):montage(game.hist,game.i)).flatMap(visibleLine)}
function who(n){return n>=4?name(n-4)+' · 心声':speaker(n)}
function chapterNow(){return Math.floor(game.i/3)}
function nav(){
 const k=chapterNow(),ch=chapters[k]
 const trackbar=chapters.map((_,i)=>'<i class="'+(k===i?'now':k>i?'filled':'')+'"></i>').join('')
 const tag=game.mode==='net'?' · '+room.code:game.mode==='local'?' · 同屏':''
 topbar.innerHTML='<div class="place"><div class="track">'+trackbar+'</div><div style="min-width:0"><b>'+ch.name+'</b><small>'+ch.time+tag+'</small></div></div><div class="tools">'+soundBtn()+orb('pause','menu','剧情菜单')+'</div>'
}
function startChapter(){
 const k=chapterNow();game.pos=0;game.part='pre';storeGame();nav();setView('film')
 music(k===4||k===2?'stage':'night')
 const q=pages()[0];paint(q[0]);if(k===0&&settings.motion)cue(0);if(k===1&&settings.motion)cue(1);primeArt(scenes[game.i].art)
 beginFilm(k,()=>draw())
}
function draw(){
 stopText()
 if(game.part==='choose'){return showGate()}
 if(game.part==='end'){return finishScreen(false)}
 let list=pages()
 const q=list[game.pos]
 if(!q)return
 setView('talk');nav()
 let [art,n,t]=q
 paint(art);unlock(art);if(list[game.pos+1])primeArt(list[game.pos+1][0])
 fullText=fmt(t)
 if(game.hist[2]&&((game.i===2&&game.part==='after'&&game.pos===2)||(game.i===13&&game.part==='pre'&&game.pos===0)))cue(game.hist[2][1])
 const col=(n===0||n===4||n===3&&game.side===0)?'icy':'warm'
 const suffix=game.mode==='local'?'双人':name(game.side)+'视角'
 content.innerHTML='<div id="talk" role="button" tabindex="0" aria-label="继续阅读"><div class="desk"><div class="byline '+col+'">'+ico(n===2?'boat':n>2?'heart':'star')+who(n)+'<i></i><b>'+suffix+'</b></div><div class="words" id="words"></div><div class="readers"><div class="tools">'+btn('review','回看','book')+btn('auto',auto?'停止':'自动',auto?'pause':'play',auto?'active':'')+btn('fast','到选项','skip')+'</div><button data-act="next">继续<span class="nextMark"></span></button></div></div></div>'
 const node=$('words');let nchar=0
 function write(){node.textContent=fullText.slice(0,++nchar);if(nchar<fullText.length){writing=true;typing=setTimeout(write,settings.speed===0?55:25)}else{writing=false;planAuto()}}
 if(settings.speed===2||lowMotion){node.textContent=fullText;planAuto()}else write()
 storeGame()
}
function planAuto(){clearTimeout(autoTimer);if(auto&&!modal&&!writing&&view==='talk')autoTimer=setTimeout(next,Math.min(5600,1400+100*fullText.length))}
function next(){
 if(onlineBusy||film||modal||view!=='talk')return
 if(writing){stopText();$('words').textContent=fullText;planAuto();return}
 const list=pages()
 if(game.pos+1<list.length){game.pos++;draw();return}
 if(game.part==='pre'){game.part='choose';game.pos=0;showGate();return}
 if(game.i===scenes.length-1){return finishScreen(true)}
 game.i++;game.pos=0;game.part='pre';game.pending=[null,null]
 if(game.i%3===0)startChapter();else draw()
}
function fast(){
 stopText()
 if(game.part==='after'){
  if(game.i===scenes.length-1)return finishScreen(true)
  game.i++;game.pending=[null,null]
 }
 game.part='choose';game.pos=0
 music([2,4].includes(chapterNow())?'stage':'night')
 showGate()
}
function finishScreen(animate){
 stopText();auto=false;game.part='end';storeGame()
 let k=finish(game.hist),e=ends[k]
 gallery.ends[k]=1;save('gallery',gallery)
 const end=()=>{
  setView('end');paint(e.art);unlock(e.art)
  topbar.innerHTML='<div class="brand">'+ico('boat')+'下一关，还是你</div><div class="tools">'+soundBtn()+'</div>'
  content.innerHTML='<div class="fin"><div class="ink">Our ending</div><h2>'+e.name+'</h2><p>'+e.line+'</p><p class="note">'+name(0)+' 与 '+name(1)+'　·　'+tie(game.hist)+' 次心意相通</p><div class="group">'+btn('review','回看故事','book','alt')+btn('album','回忆相册','album','big')+'</div>'+btn('home','返回标题')+'</div>'
 }
 if(animate){music('stage');beginFilm(k,end,true)}else end()
}
function noticeWaiting(text){
 return '<div class="waiting">'+text+'<span class="dots"> ···</span></div>'
}
function choices(side,submitted,other,split=false){
 const s=scenes[game.i], responding=s.lead===1-side, waitForLine=responding&&other==null
 const lead='<div class="cue '+tint(side)+'">'+name(side)+' · '+(s.lead===2?'同时选择':responding?'接话':'先说')+'</div>'
 const reply=responding&&!waitForLine?'<div class="reply"><span class="'+tint(1-side)+'">'+name(1-side)+'</span>　「'+fmt(opts(game.i,1-side,null)[other])+'」</div>':''
 let html=''
 if(submitted!=null){
  html=noticeWaiting(split?'已选好，等另一位':'已提交，等'+name(1-side)+'回应')
  if(!split)html='<div class="reply">'+fmt(opts(game.i,side,other)[submitted])+'</div>'+html
 }else if(waitForLine)html=noticeWaiting('等'+name(1-side)+'先说')
 else {
  html=reply+'<div class="qName">'+s.ask[side]+'</div>'+opts(game.i,side,other).map((txt,k)=>btn('pick','<i></i><span>'+fmt(txt)+'</span>','','choice',side+':'+k)).join('')
 }
 return '<div class="question">'+lead+html+'</div>'
}
function cpu(side){
 const i=game.i
 const n=(game.seed*13+23*i+side)%5
 if(scenes[i].lead===2&&n<3&&game.pending[1-side]!=null)return game.pending[1-side]
 if(i===0&&side===0&&game.pending[1]===2)return 0
 return (n+i+game.seed)%3
}
function showGate(){
 stopText();auto=false
 if(game.hist[game.i]){game.part='after';game.pos=0;draw();return}
 if(game.mode==='net'&&state?.history?.length>game.i){resolveRound(state.history[game.i]);return}
 setView('choice');nav()
 const s=scenes[game.i],side=game.side
 if(game.i===2&&!settings.mute)[0,1,2].forEach(prepareCue)
 const p=game.pending
 let cards=''
 if(game.mode==='net'){
  p[side]=state?.mine??null;p[1-side]=state?.line??null
 }else if(game.mode==='solo'&&s.lead===1-side&&p[1-side]==null)p[1-side]=cpu(1-side)
 let which=side
 if(game.mode==='local'){
  if(s.lead===2)cards='<div class="split">'+choices(0,p[0],null,true)+choices(1,p[1],null,true)+'</div>'
  else which=p[s.lead]==null?s.lead:1-s.lead
 }
 const a=s.lead===2?s.art:s.faces[1-which]
 paint(a);unlock(a)
 content.innerHTML='<div class="ask">'+(cards||choices(which,p[which],p[1-which]))+'</div>'
 storeGame()
 if(game.mode==='net')pollSoon(200)
}
function resolveRound(pair){
 if(!game||game.part!=='choose')return
 game.hist[game.i]=[...pair];game.part='after';game.pos=0;game.pending=[null,null];draw()
}
async function choose(val){
 if(view!=='choice'||choiceLock||onlineBusy||modal)return
 const [side,v]=val.split(':').map(Number)
 const s=scenes[game.i],p=game.pending
 if(p[side]!=null||s.lead===1-side&&p[1-side]==null||(game.mode!=='local'&&side!==game.side))return
 if(game.mode==='net'){
  const i=game.i
  choiceLock=true;content.querySelectorAll('.choice').forEach(b=>b.disabled=true)
  try{await updateRoom('vote',{round:i,value:v})}finally{
   choiceLock=false
   if(game?.part==='choose'&&game.i===i&&!modal)showGate()
  }
  return
 }
 p[side]=v
 if(game.mode==='solo'&&p[1-side]==null)p[1-side]=cpu(1-side)
 if(p.every(x=>x!=null))resolveRound(p)
 else showGate()
}
function tabSeat(){try{return JSON.parse(sessionStorage.getItem(base+'activeRoom'))}catch{return null}}
function keepRoom(r){
 try{sessionStorage.setItem(base+'activeRoom',JSON.stringify(r))}catch{}
 save('net',r)
}
function netRead(code){
 return [tabSeat(),read('net')].find(r=>r?.key&&/^\d{5}$/.test(r.code)&&r.expires>Date.now()&&(!code||r.code===code))
}
const apiErrors={missing:'没找到房间，请核对五位码或重新建房。',full:'房间已有人了。请让房主核对席位。',seat:'席位已失效，请重新输入联机码。',rate:'进房太频繁，稍后再试。',wait:'先等对方说完。',phase:'请先等房主开场。',code:'请输入五位数字。',server:'房间服务暂时不可用，请稍后再试。',busy:'房间正在同步，请再试一次。'}
async function send(r,op,data={}){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),8500)
 try{
  const res=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({op,code:r.code,key:r.key,...data}),mode:'cors',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ac.signal})
  if(!res.ok)throw new Error('network')
  const x=await res.json();if(x.error)throw new Error(x.error)
  if(!x.closed&&(!Array.isArray(x.history)||!Number.isInteger(x.rev)))throw new Error('network')
  return x
 }finally{clearTimeout(timer)}
}
const msg=e=>apiErrors[e.message]||'没有连上房间，请检查网络再试。'
function newKey(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')}
function joinUI(code=''){
 openPanel('join','输入联机码','<p>请另一位玩家在「创建房间」里选好角色，把五位联机码发给你。</p><input inputmode="numeric" autocomplete="off" pattern="[0-9]*" aria-label="五位联机码" class="codebox" id="pin" maxlength="5" placeholder="00000" value="'+code+'">'+btn('enter','加入房间','pair','big')+'<p class="note center">无需账号，只把房间码发给约好的人。</p>')
 $('pin').focus();$('pin').oninput=e=>e.target.value=e.target.value.replace(/\D/g,'').slice(0,5)
}
function forgetRoom(r=room||netRead()){
 if(!r)return
 const slot='seat.'+r.code+'.'+r.side
 if(read(slot)?.key===r.key)save(slot,null)
 if(read('net')?.key===r.key)save('net',null)
 try{if(tabSeat()?.key===r.key)sessionStorage.removeItem(base+'activeRoom')}catch{}
}
async function beginRoom(op,side,code){
 if(onlineBusy)return
 const old=netRead(code)||netRead(),id=++epoch
 if(op==='join'&&old?.code===code)op='read'
 if(op!=='read'&&old&&!side?.force){
  const data=op+'|'+(side??0)+'|'+(code||'')
  openPanel('switch','还有一个联机存档','<p>切换房间后，这台设备将不再保留原房间的席位。</p>'+btn('reenter','回到 '+old.code,'pair','big')+btn('switch','切换到新房间','','alt',data));return
 }
 if(op==='read'&&!old){toast('没有可恢复的房间');return goHome()}
 const r=op==='read'?old:{key:newKey(),code,side:side?.side??side}
 onlineBusy=true
 openPanel('loading','正在连接',noticeWaiting(op==='create'?'正在创建双人房间':'正在核对席位'),false,'home')
 try{
  const response=await send(r,op,{side:r.side})
  if(id!==epoch)return
  room=r;state=null;onlineBusy=false;syncRoom(response);pollSoon(1000)
 }catch(e){
  if(id!==epoch)return
  onlineBusy=false
  if(op==='read'&&['missing','seat'].includes(e.message)){forgetRoom(r);goHome()}
  else if(op==='join')joinUI(code)
  else if(op==='create')roles('net')
  else resumePanel()
  toast(msg(e))
 }
}
function waitingRoom(){
 const host=room.host,other=1-room.side
 let body='<p class="center note">你扮演 '+name(room.side)+'　·　对方扮演 '+name(other)+'</p><div class="roomnum">'+room.code.slice(0,3)+' '+room.code.slice(3)+'</div>'
 if(state.phase===0){
  body+=noticeWaiting('等待另一人输入联机码')+btn('invite','复制网址和联机码','copy','big')+'<p class="note">把邀请发给对方。进房后你们会看到同一个会面词，核对后再开始。</p>'
 }else{
  body+='<div class="stamp center">会面词　<b>'+state.stamp+'</b></div>'
  body+=host?'<p>请确认对方屏幕上显示相同的会面词。</p>'+btn('accept','确认是对方，开始','pair','big')+btn('reject','换人，重开席位','','alt'):noticeWaiting('请把会面词告诉房主，等房主确认')
 }
 body+=btn(host?'closeAsk':'leaveRoom',host?'解散房间':'离开房间','','weak')
 openPanel('room',state.phase===0?'联机码':host?'有人加入了':'已加入房间',body,false,'home')
}
function syncRoom(x){
 if(!room||x.rev<(state?.rev??-1))return
 const diff=state?.rev!==x.rev
 state=x
 Object.assign(room,{code:x.code,host:x.host,side:x.side,expires:x.expires});if(diff)keepRoom(room)
 if(x.phase!==2){if(diff&&modal!=='closeAsk')waitingRoom();return}
 if(!game){
  dismiss()
  let g=read('seat.'+x.code+'.'+x.side)
  if(g&&g.key===room.key&&g.i<=x.history.length){
   game=g;game.hist=x.history.slice(0,g.i+(g.part==='after'||g.part==='end'?1:0))
   music([2,4].includes(chapterNow())?'stage':'night')
   draw()
  }else{
   game=fresh('net',room.side);game.key=room.key
   if(x.history.length){
    game.hist=x.history;game.i=game.hist.length-1;game.part='after';music([2,4].includes(chapterNow())?'stage':'night');draw()
   }else startChapter()
  }
 }else if(diff&&view==='choice'&&!modal)showGate()
}
let lost=0
function pollSoon(ms){
 clearTimeout(waitTimer);if(!room||game?.part==='end')return
 waitTimer=setTimeout(poll,ms)
}
async function poll(){
 const r=room;if(!r||game?.part==='end')return
 if(onlineBusy||document.hidden)return pollSoon(1200)
 try{
  const x=await send(r,'read');if(room!==r)return
  if(lost>=2)toast('已重新连上房间')
  lost=0;syncRoom(x)
 }catch(e){
  if(room!==r)return
  if(['missing','seat'].includes(e.message)){forgetRoom();goHome();toast(msg(e));return}
  if(++lost===2)toast('正在重新连接，进度会保留。')
 }
 if(room===r)pollSoon(lost?Math.min(6500,1300*lost):!game?1400:view==='choice'?950:4500)
}
async function updateRoom(op,data={}){
 const r=room;if(!r||onlineBusy)return
 onlineBusy=true;clearTimeout(waitTimer)
 try{
  const x=await send(r,op,{...data,rev:state.rev})
  if(room!==r)return
  if(x.closed){forgetRoom();goHome();return}
  syncRoom(x)
 }catch(e){
  if(r!==room)return
  if(['missing','seat'].includes(e.message)){forgetRoom();goHome()}
  toast(msg(e))
 }finally{if(room===r){onlineBusy=false;pollSoon(750)}}
}
async function copyInvite(){
 const text='一起玩《下一关，还是你》\n'+location.origin+location.pathname+'\n联机码 '+room.code+'，打开后点「输入联机码」。'
 try{await navigator.clipboard.writeText(text);toast('已复制网址和联机码')}catch{
  const input=document.createElement('textarea');input.value=text;input.readOnly=true;input.style.cssText='width:100%;font-size:16px;height:106px;background:#182747;color:white;user-select:text';sheet.firstChild.append(input);input.select();toast('请复制下方邀请文字')
 }
}
function leavePanel(){
 if(['loading','room'].includes(modal))return goHome()
 if(modal==='closeAsk'&&!game)return waitingRoom()
 if(modal==='picture')return album()
 dismiss()
 if(view==='choice')showGate()
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button')
 if(!b){
  if(e.target===sheet)return leavePanel()
  if(e.target.closest('#talk')&&!modal)next()
  return
 }
 if(modal&&!sheet.contains(b)||film&&!b.closest('#cinema'))return
 if(!started){started=true;audioReady();music()}
 const a=b.dataset.act,v=b.dataset.val
 switch(a){
 case 'music':settings.mute=!settings.mute;save('settings',settings);music();b.outerHTML=soundBtn();return
 case 'settings':return preferences()
 case 'names':return preferences(true)
 case 'help':recordNames();return help()
 case 'soundIn':case 'motion':case 'speed':
  recordNames();if(a==='motion')settings.motion=!settings.motion
  if(a==='soundIn'){settings.mute=!settings.mute;music();const m=topbar.querySelector('[data-act=music]');if(m)m.outerHTML=soundBtn()}
  if(a==='speed')settings.speed=(settings.speed+1)%3
  save('settings',settings);return preferences()
 case 'savePrefs':recordNames();dismiss();if(game)draw();else goHome();return
 case 'album':return album()
 case 'picture':return photo(v)
 case 'pause':return pauseMenu()
 case 'home':return goHome()
 case 'dismiss':return leavePanel()
 case 'review':return review()
 case 'roles':return roles(v)
 case 'role':return v.startsWith('net')?beginRoom('create',+v.at(-1)):startLocal('solo',+v.at(-1))
 case 'local':return startLocal('local',0)
 case 'restart':return startLocal(v.slice(0,-1),+v.at(-1),true)
 case 'resume':return resumePanel()
 case 'continue':game=read(v);dismiss();music([2,4].includes(chapterNow())?'stage':'night');return draw()
 case 'skip':stopCue();return stopFilm()
 case 'next':return next()
 case 'fast':return fast()
 case 'auto':
  auto=!auto;b.innerHTML=ico(auto?'pause':'play')+(auto?'停止':'自动');b.classList.toggle('active',auto);planAuto();return
 case 'pick':return choose(v)
 case 'join':return joinUI()
 case 'enter':{const pin=$('pin').value;if(!/^\d{5}$/.test(pin)){toast('请输入五位数字');$('pin').focus();return}return beginRoom('join',null,pin)}
 case 'switch':{let [op,side,code]=v.split('|');return beginRoom(op,{force:true,side:+side},code||undefined)}
 case 'reenter':return beginRoom('read')
 case 'invite':return copyInvite()
 case 'accept':case 'reject':return updateRoom(a)
 case 'closeAsk':return openPanel('closeAsk','解散这个房间？','<p>两位玩家都将离开，无法再用原房间码继续。已解锁的相册会保留。</p>'+btn('closeRoom','确认解散','','alt')+btn('dismiss','取消','','big'))
 case 'closeRoom':return updateRoom('close')
 case 'leaveRoom':return updateRoom('leave')
 case 'forget':return openPanel('forget','清除联机记录？','<p>本机将无法恢复该席位。房间仍会在最后一次操作 12 小时后失效。</p>'+btn('clear','确认清除','','alt'))
 case 'clear':forgetRoom();return goHome()
 }
})
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
 if(e.key==='Escape'){
  if(modal)leavePanel();else if(film)stopFilm();else if(game)pauseMenu();return
 }
 if(modal){if(modal==='join'&&e.key==='Enter')sheet.querySelector('[data-act="enter"]').click();return}
 if(e.target.tagName==='BUTTON'&&[' ','Enter'].includes(e.key))return
 if([' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();if(film)stopFilm();else next()}
 if(view==='choice'&&/^[1-6]$/.test(e.key)){let q=content.querySelectorAll('.choice');q[+e.key-1]?.click()}
})
document.addEventListener('visibilitychange',()=>{music();if(!document.hidden&&room)pollSoon(40)})
window.addEventListener('online',()=>pollSoon(30))
goHome();requestAnimationFrame(tick)
const incoming=window.GGBRoom?.take('bay')
if(incoming)beginRoom('join',null,incoming)
