'use strict';
const $=id=>document.getElementById(id), N=Number(location.pathname.includes('nocturne')||location.hash==='#night'),G=BOOKS[N],K='ggb.letters.v1.'+N;
let icons={
letter:'M2 5h20v14H2z M2 6l10 8 10-8 M2 19l7-7 M22 19l-7-7',
fly:'M2 10L22 2l-8 20-4-8-8-4z M10 14L22 2',
quill:'M3 21l13-13 M6 18l1-8 8-8c8-2 8 5 5 8l-4 4-5 1 2 2-7 1z',
book:'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',
save:'M5 3h12l4 4v14H3V3z M8 3v6h8V3 M7 20v-7h10v7',
load:'M4 3h16v18l-8-5-8 5z',
picture:'M3 4h18v16H3z M3 17l5-5 4 4 4-6 5 7 M8 8h.2',
settings:'M2 5h4m4 0h12M2 12h12m4 0h4M2 19h5m4 0h11 M6 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M14 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M7 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
on:'M3 9H7l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
off:'M3 9H7l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z M18 3v6m-3-3h6',
sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
history:'M4 10a8.5 8.5 0 1 1 1 7M3 5v6h6 M12 7v5l4 2',
auto:'M6 4l13 8-13 8z',
skip:'M2 5l9 7-9 7zM12 5l9 7-9 7z',
menu:'M3 5h18M3 12h18M3 19h18',
hide:'M2 12q10-15 20 0-10 15-20 0M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
close:'M5 5l14 14M5 19L19 5',
lock:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3',
home:'M2 11l10-9 10 9 M5 9v12h14V9 M10 21v-7h4v7',
back:'M3 10h12a6 6 0 1 1 0 12M3 10l6 6M3 10l6-6',
heart:'M12 21C-8 8 6-2 12 7c6-9 20 1 0 14z'
};
const ic=k=>k?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>':'';
const btn=(id,text,icon='',extra='')=>'<button data-go="'+id+'" '+extra+'>'+ic(icon)+text+'</button>';
const iconBtn=(id,k,name)=>btn(id,'',k,'aria-label="'+name+'" title="'+name+'"');
const art=id=>'/letters/art/'+N+id+'.webp';
const chars='abcdef', names=G.cast.map(c=>c[0]), E=G.ends;
const scenes={};
for(const chunk of G.script.trim().split(/^::/m).filter(Boolean)){
 const [head,...rows]=chunk.trim().split('\n'),[id,title,to]=head.split('|');
 let bg=0,face='',lines=[],options=[];
 for(let r of rows.map(x=>x.trim()).filter(Boolean)){
  if(r.startsWith('@')){bg=Number(r[1]);face=r.slice(2);continue}
  if(r.startsWith('?')){let [caption,dest,value='0']=r.slice(1).split('|');options.push({caption,dest,value:+value});continue}
  let who='',requires='';
  if(r.startsWith('[[')){requires=r.slice(2,r.indexOf(']]'));r=r.slice(r.indexOf(']]')+2)}
  if(r[1]===':'){who=({a:names[0],b:names[1],c:names[2],m:G.me,x:G.npc,l:'信笺',r:'录音'})[r[0]];r=r.slice(2)}
  lines.push({who,body:r,bg,face,requires})
 }
 if(scenes[id])throw Error('Duplicate '+id);
 scenes[id]={id,title,to,lines,options}
}
// An older cached launcher may still be open when the new engine loads.
if(!$('naming')){
 const dlg=document.createElement('dialog');dlg.id='naming';dlg.setAttribute('aria-labelledby','nameHeading');$('game').append(dlg)
}
const init=()=>({slots:{},seen:{},pics:{},ends:{},starts:{},prefs:{voice:90,vol:55,amb:27,fx:42,speed:32,wait:24,font:21,only:true,muted:false,still:false}});
let db=init(),playing=false,s,mode='',timer,typing=false,hiddenUI=false,mPanel='',confirmAction,toastTime,hasStorage=true,activeTrack=-1,ac;
// v1 saves point into the shorter script. Remap positions and read markers once,
// leaving new lines unread and preserving previous branches and ending flags.
function upgrade(d){
 if(d.prefs&&d.prefs.voice===undefined)d.prefs.voice=90;
 if(d.edition===2)return d;
 const position=(id,idx)=>G.oldLines?.[id]?.[idx]??idx;
 for(const state of [...Object.values(d.slots).map(v=>v.state),...Object.values(d.starts),...Object.values(d.ends)]){
  state.idx=position(state.id,state.idx);
  for(const h of state.hist)h[1]=position(h[0],h[1])
 }
 const seen={};
 for(const [k,v] of Object.entries(d.seen)){
  let [id,n]=k.split('.');
  if(Object.hasOwn(scenes,id)&&Number.isInteger(+n))seen[id+'.'+position(id,+n)]=v
 }
 d.seen=seen;d.edition=2;return d
}
try{let stored=JSON.parse(localStorage.getItem(K));db=upgrade(stored||db)}catch(e){db.edition=2;hasStorage=false}
let P=db.prefs;
const clone=o=>JSON.parse(JSON.stringify(o));
// Keep the script immutable. Older saves lack a player field and retain their original name.
const segmenter=typeof Intl!=='undefined'&&typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
const glyphs=text=>segmenter?Array.from(segmenter.segment(text),g=>g.segment):Array.from(text);
const cleanName=raw=>typeof raw==='string'?raw.normalize('NFC').replace(/[\p{Cc}\p{Cf}\u2028\u2029\u2800\u3164\uffa0]/gu,'').replace(/\s+/gu,' ').trim():'';
const validName=name=>typeof name==='string'&&name.length<=96&&name===cleanName(name)&&/[^\p{M}\s]/u.test(name)&&glyphs(name).length<=12;
const savedName=state=>validName(state?.player)?state.player:G.me;
const playerName=()=>savedName(s??db.slots.auto?.state??db);
const personalize=text=>text.includes(G.me)?text.split(G.me).join(playerName()):text;
const escapeText=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function namedLine(l){
 return {...l,who:l.who===G.me?playerName():l.who,body:personalize(l.body)}
}
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').hidden=true,2300)}
function persist(){try{localStorage.setItem(K,JSON.stringify(db));return true}catch(e){if(hasStorage){hasStorage=false;toast('浏览器未允许存储，请在设置里导出存档')}return false}}
const amb=new Audio('/letters/art/'+(4+N)+'.mp3');amb.loop=true;amb.preload='metadata';
const opening=new Audio('/letters/art/'+N+'opening.mp3');opening.preload='none';
const sounds=[new Audio('/letters/art/'+N+'.mp3'),new Audio('/letters/art/3.mp3')];sounds.forEach(a=>{a.loop=true;a.preload='metadata'});
// Offset and duration are milliseconds in a small, independently decodable MP3.
const cues=window.letterVoices?.[N]||{},hasVoices=!!window.letterVoices?.[N];
const samples=N?['intro.32','intro.26','intro.21']:['silence.3','fork.2','intro.27'];
const decoded=new Map(), buses=new Map();
let speech=null,voiceFinish=0;
function context(){
 if(!ac){
  ac=new(window.AudioContext||window.webkitAudioContext)();
  // Use a gain node for volume on mobile Safari, where media.volume can be read-only.
  for(const a of [...sounds,amb,opening]){
   try{
    const gain=ac.createGain(),stream=ac.createMediaElementSource(a);
    stream.connect(gain);gain.connect(ac.destination);buses.set(a,{stream,gain});a.volume=1
   }catch{}
  }
  levels()
 }
 if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
 return ac
}
function levels(){
 const duck=speech?.source?.buffer ? .23 : 1;
 function level(a,value){
  const bus=buses.get(a);
  if(bus){
   const param=bus.gain.gain;
   param.cancelScheduledValues(ac.currentTime);
   param.setTargetAtTime(value,ac.currentTime,duck===1 ? .12 : .022)
  }else a.volume=value
 }
 sounds.forEach(a=>level(a,P.vol/100*(playing&&s?.id==='prologue' ? .24 : 1)*duck));
 level(amb,(P.amb??27)/100*duck);
 level(opening,P.fx/100*duck)
}
async function loadVoice(file){
 if(decoded.has(file)){
  const entry=decoded.get(file);decoded.delete(file);decoded.set(file,entry);return entry
 }
 const ctx=context();
 const controller=new AbortController();
 const request=(async()=>{
  const timeout=setTimeout(()=>controller.abort(),12000);
  try{
   const res=await fetch('/letters/voice/'+file+'.mp3',{signal:controller.signal});
   if(!res.ok)throw Error('voice unavailable');
   const data=await res.arrayBuffer();
   return await ctx.decodeAudioData(data)
  }finally{clearTimeout(timeout)}
 })();
 decoded.set(file,request);
 if(decoded.size>3)decoded.delete(decoded.keys().next().value);
 try{return await request}catch(e){if(decoded.get(file)===request)decoded.delete(file);throw e}
}
function warmNext(){
 if(!hasVoices||P.muted||!P.voice||document.hidden||mode==='skip'||window.navigator?.connection?.saveData)return;
 let sc=current(),idx=s.idx;
 for(let j=0;j<5;j++){
  if(++idx>=sc.lines.length){
   if(!scenes[sc.to])return;
   sc=scenes[sc.to];idx=0
  }
  if(!available(sc.lines[idx]))continue;
  const item=cues[sc.id+'.'+idx];
  if(item){
   if(!decoded.has(item[0]))loadVoice(item[0]).catch(()=>{});
   return
  }
 }
}
function markVoice(job,state){
 if(job.button){
  job.button.dataset.play=state;
  if(job.demo)job.button.setAttribute('aria-pressed',String(state!==''))
 }
}
function stopVoice(done=false){
 const job=speech;speech=null;
 if(!job)return;
 clearTimeout(job.timeout);markVoice(job,'');
 if(job.source){
  const {source,gain}=job;
  source.onended=null;
  if(!done){
   gain.gain.setTargetAtTime(0,ac.currentTime,.005);
   try{source.stop(ac.currentTime+.027)}catch{}
  }else if(!job.demo)voiceFinish=Date.now();
  levels()
 }
}
async function say(id,demo=false,explicit=false){
 stopVoice();voiceFinish=0;
 const item=cues[id];
 if(!item||document.hidden||(!demo&&(mode==='skip'||P.muted||!P.voice))){
  if(explicit&&!demo)toast('请在设置中打开女主配音和声音');
  return
 }
 const button=demo?$('sample'+samples.indexOf(id)):$('voiceLine');
 const job=speech={id,button,demo};
 markVoice(job,'wait');
 job.timeout=setTimeout(()=>{if(speech===job){stopVoice();if(demo||explicit)toast('配音加载超时，请再点一次')}},demo?12000:6000);
 try{
  const ctx=context(),[file,start,length]=item;
  const buffer=await loadVoice(file);
  if(job!==speech||document.hidden)return;
  if(ctx.state!=='running'){
   await ctx.resume();
   if(job!==speech)return
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffer;gain.gain.value=(demo?(P.voice||90):P.voice)/100;
  source.connect(gain);gain.connect(ctx.destination);
  job.source=source;job.gain=gain;clearTimeout(job.timeout);
  job.timeout=setTimeout(()=>{if(job===speech)stopVoice()},length+1600);
  source.onended=()=>{if(job===speech)stopVoice(true)};
  levels();source.start(0,start/1000,length/1000);markVoice(job,'on')
 }catch{
  if(job===speech){stopVoice();if(demo||explicit)toast('暂时无法播放，请再点一次')}
 }
}
function drawSpeaker(){
 const who=line().who;
 if(!cues[key()]){$('speaker').textContent=who;return}
 $('speaker').innerHTML=btn('say',escapeText(who)+ic('on'),'','id="voiceLine" title="重听这句" aria-label="重听'+escapeText(who)+'的这句对白"')
}
function audition(){
 const list=G.cast.map(([name,age,role],j)=>{
  const [scene,i]=samples[j].split('.'),quote=scenes[scene].lines[+i].body;
  return btn('sample:'+j,
   '<span class="portrait"><img src="'+art(chars[j])+'" alt=""></span>'+
   '<span class="quote"><b>'+name+'</b><small>'+role+'</small><span>「'+escapeText(quote)+'」</span></span>'+
   '<span class="listen">'+ic('auto')+'<i></i><i></i><i></i><i></i></span>','',
   'class="voiceCard" id="sample'+j+'" aria-pressed="false" aria-label="试听'+name+'"')
 }).join('');
 const enter=playing?btn('close','回到故事','book','class="primary"'):db.slots.auto?btn('continue','继续故事','book','class="primary"'):btn('begin','开始故事','quill','class="primary"');
 panel('voices','配音试听','<div class="takes"><p>'+G.title+'　·　原创中文合成配音</p><div class="cast">'+list+'</div><div class="actions"><a href="/'+(N?'summer':'nocturne')+'/?voices=1">'+ic(N?'sun':'moon')+BOOKS[1-N].title+'</a>'+enter+'</div></div>')
}
function track(i=activeTrack<0?0:activeTrack){
 if(activeTrack!==i){sounds.forEach(a=>a.pause());activeTrack=i}
 levels();
 if(P.muted||document.hidden||!P.amb||i===1||!playing)amb.pause();else if(amb.paused)amb.play().catch(()=>{});
 const audio=sounds[i];
 if(P.muted||!P.vol||document.hidden)audio.pause();
 else if(audio.paused)audio.play().catch(()=>{});
}
function fx(big=false){
 if(P.muted||!P.fx)return;
 try{
  context();
  let len=big?.21:.055,buf=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),samples=buf.getChannelData(0);
  for(let j=0;j<samples.length;j++){let x=j/samples.length;samples[j]=(Math.random()*2-1)*Math.exp(-x*5)*(big?Math.sin(11*x):1)}
  let src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();src.buffer=buf;filter.type='bandpass';filter.frequency.value=big?2200:1200;gain.gain.value=P.fx/105;src.connect(filter);filter.connect(gain);gain.connect(ac.destination);src.start()
 }catch{}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopVoice();stop();if(playing)ready();opening.pause();amb.pause();sounds.forEach(a=>a.pause())}else if(activeTrack>=0)track()});
function apply(){
 document.body.classList.toggle('night',!!N);document.body.classList.toggle('still',P.still);
 document.documentElement.style.setProperty('--size',P.font+'px');
 $('tools').innerHTML=(hasVoices?btn('voices','配音试听','on','class="tryVoice"'):'')+iconBtn('sound',P.muted||sounds[activeTrack]?.paused!==false?'off':'on',P.muted||sounds[activeTrack]?.paused!==false?'开启声音':'静音')+(document.fullscreenEnabled||document.webkitFullscreenEnabled?iconBtn('full','full','切换全屏'):'');
}
sounds.forEach(a=>{a.onplaying=apply;a.onpause=apply});
$('flakes').innerHTML=Array.from({length:22},()=>'<i style="--x:'+Math.random()*128+'%;--w:'+(5+Math.random()*10)+'px;--t:'+(10+Math.random()*15)+'s;--d:-'+Math.random()*30+'s"></i>').join('');
document.title=G.title+' · GGB 双笺';
$('brand').innerHTML=ic('letter')+'GGB <span>返回大厅</span>';
$('switcher').innerHTML='<a href="'+(N?'/summer/':'/nocturne/')+'">'+ic(N?'sun':'moon')+BOOKS[1-N].title+'</a>';
$('lettering').innerHTML='<b>'+G.title.slice(0,2)+'</b><strong>'+G.title.slice(2)+'</strong><small>'+ic(N?'moon':'fly')+'</small><i>'+G.en+'</i>';
function paint(bg,face=''){
 if($('world').dataset.bg!==String(bg)){
  $('world').dataset.bg=bg;let layer=document.createElement('div');if(bg==='cover')layer.className='cover';else if(bg>=4)layer.className='event';
  layer.style.backgroundImage='url('+art(bg)+')';$('world').append(layer);
  while($('world').children.length>2)$('world').firstChild.remove();
  setTimeout(()=>{if(layer!==$('world').lastChild)layer.remove()},600)
 }
 if($('actor').dataset.face!==face){
  $('actor').dataset.face=face;
  $('actor').innerHTML=face?'<img alt="'+names[chars.indexOf(face)%3]+'" src="'+art(face)+'" class="'+(chars.indexOf(face)>2?'close':'')+'">':'';
 }
}
if(!$('coldOpen')){
 const card=document.createElement('div');card.id='coldOpen';card.setAttribute('aria-hidden','true');$('play').prepend(card)
}
function title(){
 stopVoice();opening.pause();
 stop();playing=false;closeModal();s=null;paint('cover');$('game').classList.remove('reading');$('title').hidden=false;$('play').hidden=true;$('finish').hidden=true;
 const cont=!!db.slots.auto;
 $('mainmenu').innerHTML=btn(cont?'continue':'new',cont?'继续故事':'开始故事',cont?'book':'quill')+btn(cont?'new':'load',cont?'新的故事':'读取存档',cont?'quill':'load')+btn('gallery','回忆鉴赏','picture')+btn('settings','系统设置','settings');
 $('stamp').innerHTML=cont?btn('load','读取存档','load'):('已收集结局　'+Object.keys(db.ends).length+' / 7');
 apply();if(activeTrack>=0)track(0)
}
const complete=()=>[0,2,4].every(n=>db.ends[n]||db.ends[n+1]);
const current=()=>scenes[s.id],line=()=>namedLine(current().lines[s.idx]),key=()=>s.id+'.'+s.idx;
function snap(slot){db.slots[slot]={state:clone(s),time:Date.now()};persist()}
function start(id='prologue',player=playerName()){s={id,idx:0,score:0,hist:[],player};openStory()}
function chooseName(fresh){
 const box=$('naming'),currentName=playerName(),replace=fresh&&!!db.slots.auto;
 const title=fresh?'写下你的名字':'修改主角名字';
 const note=replace?'开始后将覆盖自动存档，手动存档和回忆会保留。':fresh?'稍后可在系统设置中改名。':'改名不会覆盖手动存档和快速存档。';
 box.innerHTML=`<form id="nameForm" autocomplete="off">
   <div class="postmark"><span>${N?'灰鸦城 · 死信局':'海岬大学 · 广播台'}</span><i>${ic(N?'moon':'fly')}</i></div>
   <h2 id="nameHeading"><label for="heroName">${title}</label></h2>
   <div class="signature">${ic('quill')}<input id="heroName" type="text" placeholder="${G.me}" autocapitalize="off" spellcheck="false" enterkeyhint="done" maxlength="96" aria-describedby="nameHint nameError" dir="auto"><small id="nameCount"></small></div>
   <p id="nameSample"></p>
   <p id="nameHint">留空使用「${G.me}」。${note}</p>
   <p id="nameError" role="alert" hidden></p>
   <div class="actions"><button type="button" id="nameBack">取消</button><button class="primary" type="submit">${ic('letter')}${fresh?'开始故事':'确认改名'}</button></div>
 </form>`;
 const input=$('heroName'),error=$('nameError');
 input.value=currentName===G.me?'':currentName;
 function preview(){
  const name=cleanName(input.value),size=glyphs(name).length;
  $('nameCount').textContent=size+' / 12';
  const invalid=name&&!validName(name);
  input.setAttribute('aria-invalid',invalid?'true':'false');
  error.hidden=!invalid;error.textContent=invalid?(size>12?'名字最多写 12 个字。':'请填入可显示的名字。'):'';
  const shown=invalid?'……':name||G.me;
  $('nameSample').textContent=N?'「致夜班邮差 '+shown+'，请本人签收。」':'「'+shown+'，今晚的最后一首歌，送给你。」';
  return invalid?null:shown
 }
 input.oninput=preview;preview();
 $('nameBack').onclick=()=>box.close();
 const viewport=window.visualViewport;
 function fit(){
  if(!viewport)return;
  box.style.setProperty('--visible-height',viewport.height+'px');
  box.style.setProperty('--visible-top',viewport.offsetTop+'px')
 }
 box.onclose=()=>{viewport?.removeEventListener('resize',fit);viewport?.removeEventListener('scroll',fit)};
 let composing=false;
 box.oncancel=e=>{if(composing)e.preventDefault()};
 input.oncompositionstart=()=>composing=true;input.oncompositionend=()=>{composing=false;preview()};
 $('nameForm').onsubmit=e=>{
  e.preventDefault();if(composing)return;
  const name=preview();if(!name){input.focus();return}
  box.close();
  if(fresh){start('prologue',name);return}
  if(s)s.player=name;
  if(db.slots.auto)db.slots.auto.state.player=name;else db.player=name;
  if(playing){
   drawSpeaker();reveal();if(s.id==='prologue'&&!$('coldOpen').hidden){if(N)$('coldOpen').querySelector('strong').textContent=name;else $('onAir').textContent=(s.idx<2?'校庆特辑　／　':'正在直播　／　')+name}
  }
  persist();closeModal();toast('主角名字已更新')
 };
 fit();viewport?.addEventListener('resize',fit);viewport?.addEventListener('scroll',fit);
 box.showModal();input.focus({preventScroll:true});input.select()
}
function openStory(){stop();playing=false;closeModal();playing=true;hiddenUI=false;$('play').style.opacity='1';$('play').style.pointerEvents='';$('title').hidden=true;$('finish').hidden=true;$('play').hidden=false;$('game').classList.add('reading');show()}
function stop(){mode='';clearTimeout(timer);if(typing&&s)reveal();refreshBar()}
function refreshBar(){
 $('bar').innerHTML=btn('history','回看','history')+btn('auto',mode==='auto'?'停止':'自动','auto',mode==='auto'?'class="active"':'')+btn('skip',mode==='skip'?'停止':'快进','skip',mode==='skip'?'class="active"':'')+btn('save','保存','save')+btn('load','读取','load')+btn('hide','隐藏','hide')+btn('menu','菜单','menu')
}
function reveal(){clearTimeout(timer);typing=false;$('line').textContent=line().body;$('cue').hidden=false}
function pathNumber(){return /^[abc](_|[123]$)/.test(s.id)?'abc'.indexOf(s.id[0]):-1}
function available(l,limit=s.hist.length){
 return !l.requires||s.hist.some(([id],j)=>j<limit&&id===l.requires)
}
const routeAnswers=()=>s.hist.filter(([id,n,v,p])=>p>=0&&id!=='fork'&&id!=='prologue').length;
function bonds(){
 let i=pathNumber();if(i<0)return '';
 let answers=routeAnswers(),total=answers>=2&&!s.hist.some(([id])=>id.endsWith('_walk'))?3:4;
 return '<div class="bond">'+ic('heart')+names[i]+'　'+(N?'信任':'心意')+' '+s.score+' / '+total+'　·　已选 '+answers+' / '+total+'</div>'
}
function firstScene(){
 const card=$('coldOpen'),isOpen=s.id==='prologue';
 card.hidden=!isOpen||s.idx===current().lines.length-1;
 if(!isOpen){if(!opening.paused)opening.pause();if(card.innerHTML)card.innerHTML='';return}
 if(!s.idx&&!P.muted&&P.fx&&mode!=='skip'){
  levels();opening.currentTime=0;opening.play().catch(()=>{})
 }
 if(card.hidden)return;
 if(N){
  card.innerHTML='<div class="receipt"><b>灰鸦城　·　死信局</b><span>死亡通知</span><strong>'+escapeText(playerName())+'</strong><small>第 七 次 投 递　／　限 本 人 签 收</small><i>死信</i></div>'
 }else{
  if(!s.idx||!card.innerHTML)card.innerHTML='<div class="radio"><div><b>● ON AIR</b><small>海岬之声　FM 97.6</small></div><div class="signal">'+Array.from({length:38},(_,i)=>'<i style="--h:'+(10+Math.floor(Math.abs(Math.sin(i*3.67)*Math.cos(i*.22))*88))+'%;--time:'+(210+i%7*82)+'ms"></i>').join('')+'</div><strong id="onAir"></strong></div>';
  $('onAir').textContent=(s.idx<2?'校庆特辑　／　':'正在直播　／　')+playerName()
 }
}
function show(){
 stopVoice();voiceFinish=0;clearTimeout(timer);const l=line(),sc=current(),read=!!db.seen[key()];
 if(mode==='skip'&&P.only&&!read){mode='';toast('遇到未读内容，已停止快进')}
 if(!s.idx&&!db.starts[s.id])db.starts[s.id]=clone(s);
 if(l.bg>=4||l.face)db.pics[l.face||l.bg]=1;
 paint(l.bg,l.face);firstScene();track(sc.to?.startsWith('!')||sc.id==='truth'||l.bg>=4||chars.indexOf(l.face)>2?1:0);
 $('hud').innerHTML='<span id="scene">'+ic('letter')+sc.title+'<small>'+G.places[l.bg]+'</small></span>'+iconBtn('quick','save','快速保存')+iconBtn('settings','settings','系统设置');
 drawSpeaker();if(cues[key()])say(key());warmNext();
 $('line').scrollTop=0;$('line').textContent='';$('cue').hidden=true;$('options').innerHTML='';refreshBar();typing=false;
 snap('auto');
 const letters=glyphs(l.body);let n=0;
 function writeText(){
  if(P.speed&&mode!=='skip'&&n<letters.length){typing=true;$('line').textContent+=letters[n++];timer=setTimeout(writeText,P.speed);return}
  reveal();ready()
 }
 writeText()
}
function ready(){
 db.seen[key()]=1;persist();
 let sc=current();
 if(sc.options.length&&!sc.lines.slice(s.idx+1).some(l=>available(l))){
  mode='';refreshBar();$('cue').hidden=true;
  $('options').innerHTML=sc.options.map((o,j)=>o.dest==='truth'&&!complete()?'':btn('pick:'+j,o.caption)).join('');return
 }
 if(mode)timer=setTimeout(()=>advance(true),mode==='skip'?90:P.wait*100+line().body.length*31)
}
function toggle(m){
 if(typing){reveal();ready()}if($('options').children.length){toast('请先做出选择');return}
 clearTimeout(timer);
 if(mode===m){mode='';refreshBar();return}
 mode=m;refreshBar();if(m==='skip')advance(true);else ready()
}
function hide(){stop();ready();hiddenUI=!hiddenUI;$('play').style.opacity=hiddenUI?'0':'1';$('play').style.pointerEvents=hiddenUI?'none':''}
function advance(fromTimer=false){
 if(!playing||mPanel||!$('ask').hidden)return;
 if(fromTimer&&mode==='auto'&&(speech||Date.now()-voiceFinish<340)){
  timer=setTimeout(()=>advance(true),100);return
 }
 if(hiddenUI){hide();return}
 if(!fromTimer&&mode){stop();ready();return}
 if(typing){reveal();ready();return}
 if($('options').children.length)return;
 let next=s.idx+1;while(next<current().lines.length&&!available(current().lines[next]))next++;
 if(next<current().lines.length){s.idx=next;show()}
 else if(current().to.startsWith('!'))end(+current().to.slice(1));
 else go(current().to);
}
function go(id,pick=-1){
 s.hist.push([s.id,s.idx,s.score,pick]);if(pick>=0)s.score+=current().options[pick].value;
 if(id.includes('/'))id=id.split('/')[s.score>=(routeAnswers()>=4?3:2)?0:1];
 s.id=id;s.idx=0;show()
}
function jump(j,k){
 let h=s.hist;if(j<h.length){[s.id,,s.score]=h[j];s.hist=h.slice(0,j)}
 s.idx=k;openStory()
}
function rewind(){
 if(!s)return;
 for(let i=s.hist.length-1;i>=0;i--)if(s.hist[i][3]>=0){jump(i,s.hist[i][1]);return}
 toast('还没有做过选择')
}
function end(n){
 stopVoice();stop();playing=false;$('play').hidden=true;db.ends[n]=clone(s);persist();$('finish').hidden=false;
 $('finish').innerHTML='<div class="ending"><small>'+ (n===6?'TRUE END':names[n>>1]+'　·　'+(n%2?'另一封信':'恋爱结局'))+'</small><h2>'+E[n][0]+'</h2><p>'+E[n][1]+'</p><small>已收集 '+Object.keys(db.ends).length+' / 7</small><div class="endactions">'+(complete()&&n!==6?btn('truth','隐藏终章','letter','class="primary"'):'')+btn('letter:'+n,'读回信','letter')+(s.hist.some(h=>h[3]>=0)?btn('rewind','重选','back'):'')+btn('routes','章节','book')+btn('home','标题','home')+'</div></div>'
}
function ask(msg,fn){stopVoice();stop();confirmAction=fn;$('ask').hidden=false;$('ask').innerHTML='<div class="panel"><p>'+msg+'</p><div class="actions">'+btn('no','取消')+btn('yes','确定','','class="primary"')+'</div></div>'}
function closeModal(){
 if(mPanel==='voices'&&location.search?.includes('voices=1')){
  try{
   const url=new URL(location.href);url.searchParams.delete('voices');history.replaceState(history.state,'',url)
  }catch{}
 }
 stopVoice();mPanel='';$('modal').hidden=true;$('modal').innerHTML='';if(playing&&s&&!typing)ready()}
function panel(key,title,html){stopVoice();opening.pause();if(playing){stop();ready()}mPanel=key;$('modal').hidden=false;$('modal').innerHTML='<div class="panel"><div class="panelhead"><h2>'+title+'</h2>'+iconBtn('close','close','关闭')+'</div><div class="content">'+html+'</div></div>'}
function slots(save=false){
 let slots=save?['quick']:['auto','quick'];for(let j=1;j<=9;j++)slots.push(''+j);
 let html='<div class="grid">'+slots.map(x=>{
  const t=db.slots[x],st=t?.state,sc=st&&scenes[st.id],l=sc?.lines[st.idx];
  return btn((save?'store:':'read:')+x,(l?'<img src="'+art(l.bg)+'" alt="">':'')+'<span><b>'+({auto:'自动存档',quick:'快速存档'}[x]||'存档 0'+x)+'</b><small>'+(l?'<span class="saveName">'+escapeText(savedName(st))+'</span>'+sc.title+'<br>'+new Date(t.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+'　'+(st.idx+1)+'/'+sc.lines.length:'空白')+'</small></span>','',!save&&!l?'disabled':'')
 }).join('')+'</div>';
 panel(save?'save':'load',save?'保存进度':'读取进度',html)
}
function historyPanel(){
 let html='<div class="actions">'+btn('rewind','回到上次选择','back')+'</div><p class="about">点选任意一句，回到那一刻。</p><div class="log">';
 [...s.hist,[s.id,s.idx,s.score,-1]].forEach(([id,n,score,pick],j)=>{
  let sc=scenes[id];for(let k=0;k<=n;k++){if(!available(sc.lines[k],j))continue;let l=namedLine(sc.lines[k]);html+=btn('jump:'+j+':'+k,'<b>'+escapeText(l.who||sc.title)+'</b>'+escapeText(l.body)+(k===n&&pick>=0?'<small>选择了「'+sc.options[pick].caption+'」</small>':''),'','class="entry"')}
 });
 panel('history','对话回看',html+'</div>');let el=document.querySelector('.content');el.scrollTop=el.scrollHeight
}
const tabs=[['gallery','插画'],['profiles','人物'],['routes','章节'],['ends','结局与信'],['music','音乐']];
function album(tab){
 let html='<div class="tabs">'+tabs.map(([id,t])=>btn(id,t,'',tab===id?'class="on"':'')).join('')+'</div>';
 let list=[];
 function tile(id,img,name,detail,ok,cls=''){
  let pic=ok?'<img class="'+cls+'" src="'+art(img)+'" alt="">':'<div class="sealed">'+ic('lock')+'</div>';
  list.push(btn(id,pic+'<span><b>'+name+'</b><small>'+detail+'</small></span>','',ok?'':'disabled'))
 }
 if(tab==='gallery'){
  tile('view:cover','cover',G.title,'主视觉',true);tile('view:mobile','mobile',G.title,'竖版插画',true);
  for(let j=4;j<8;j++)tile('view:'+j,j,db.pics[j]?G.places[j]:'尚未解锁',j===7?'隐藏终章':names[j-4]+' · 恋爱结局',!!db.pics[j]);
  for(let j=0;j<4;j++)tile('view:'+j,j,G.places[j],'场景',true)
 }
 if(tab==='profiles'){
  G.cast.forEach(([name,age,role,info],j)=>tile('profile:'+j,chars[j],name+'　'+age+' 岁',role,true,'person'))
 }
 if(tab==='ends'){
  html+='<p class="about">结局 '+Object.keys(db.ends).length+' / 7　·　'+(complete()?'隐藏终章已开启。':'三条人物线各达成任一结局后，解锁隐藏终章。')+'</p>';
  E.forEach(([name],j)=>tile('letter:'+j,db.ends[j]?scenes[db.ends[j].id].lines.at(-1).bg:0,db.ends[j]?name:'未送达',j===6?'隐藏终章':names[j>>1]+(j%2?' · 另一封信':' · 恋爱结局'),!!db.ends[j]))
 }
 if(tab==='routes'){
  html+='<div class="log">'+btn('new','从新序幕开始','quill','class="outline"')+(complete()?btn('truth','隐藏终章 · '+scenes.truth.title,'letter','class="outline"'):'')+
  Object.keys(scenes).filter(id=>db.starts[id]&&(/^[abc]([123]|_walk)$/.test(id)||id==='intro'||id==='fork')).map(id=>btn('chapter:'+id,(/^[abc]/.test(id)?names['abc'.indexOf(id[0])]+'　':'')+scenes[id].title,'book','class="entry"')).join('')+'</div><p class="about">从首次进入章节时的状态重读。想改写后续，可从更早的章节做出不同选择。</p>'
 }
 if(tab==='music')html+='<div class="log">'+G.tracks.map((t,i)=>btn('track:'+i,t+(i===activeTrack&&!P.muted?'　·　播放中':''),'on','class="entry"')).join('')+'</div><p class="about">切换场景后，音乐将跟随剧情。可在系统设置单独调节音量。</p>';
 panel(tab,'回忆鉴赏',html+'<div class="grid">'+list.join('')+'</div>')
}
function settings(){
 const range=(k,l,min,max,step,flip=false)=>'<label>'+l+'<input type="range" data-setting="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+(flip?max-P[k]:P[k])+'"></label>';
 const check=(k,l)=>'<label>'+l+'<input type="checkbox" data-setting="'+k+'" '+(P[k]?'checked':'')+'></label>';
 const identity='<div class="row"><div>主角名字<b class="playerName">'+escapeText(playerName())+'</b></div>'+btn('rename','修改名字','quill','class="outline"')+'</div>';
 panel('settings','系统设置','<div class="settings">'+identity+(hasVoices?range('voice','女主配音',0,100,1)+'<div class="row"><small>点对话框里的名字可重听。</small>'+btn('voices','配音试听','on','class="outline"')+'</div>':'')+range('vol','背景音乐',0,100,1)+range('amb','环境声音',0,100,1)+range('fx','翻页音效',0,100,1)+range('font','对话字号',16,28,1)+range('speed','文字速度 · 最右为瞬显',0,80,1,true)+range('wait','自动播放间隔',6,60,1)+check('only','快进时跳过已读，遇到新内容停止')+check('still','减少动态效果')+check('muted','静音')+'<div class="actions">'+btn('export','导出存档')+btn('import','导入存档')+btn('reset','恢复默认设置')+'</div><p>'+ (hasStorage?'进度只保存在当前浏览器。':'当前浏览器不能持久保存，请及时导出。')+'两部作品的存档互相独立。导出文件包含主角名字、全部存档、结局、插画和设置。</p><p>轻点画面或按空格推进。H 隐藏对话框，A 自动，F 快进，L 回看，Q 快存，Esc 返回。对话回看可跳转。全体恋爱角色均为成年人。</p></div>')
}
function fileOut(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({game:K,data:db})],{type:'application/json'}));a.download=G.title+'-存档.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function fileIn(){
 let f=document.createElement('input');f.type='file';f.accept='.json,application/json';
 f.onchange=async()=>{
  try{
   if(!f.files[0]||f.files[0].size>3000000)throw Error();
   let {game,data:d}=JSON.parse(await f.files[0].text());
   if(game!==K||(d.player!==undefined&&!validName(d.player)))throw Error();
   upgrade(d);
   const valid=(id,i)=>typeof id==='string'&&Object.hasOwn(scenes,id)&&Number.isInteger(i)&&!!scenes[id].lines[i];
   function state(v){return (v.player===undefined||validName(v.player))&&valid(v.id,v.idx)&&Number.isInteger(v.score)&&Array.isArray(v.hist)&&v.hist.length<70&&v.hist.every(([id,i,x,p])=>valid(id,i)&&Number.isInteger(x)&&Number.isInteger(p)&&p>=-1&&p<scenes[id].options.length)}
   if(!Object.entries(d.slots).every(([k,v])=>/^(auto|quick|[1-9])$/.test(k)&&state(v.state)&&Number.isFinite(v.time))||!Object.entries(d.starts).every(([id,v])=>state(v)&&v.id===id)||!Object.entries(d.ends).every(([k,v])=>state(v)&&scenes[v.id].to==='!'+k))throw Error();
   if(![d.pics,d.seen,d.slots,d.starts,d.ends,d.prefs].every(z=>z&&z.constructor===Object))throw Error();
   if(!Object.entries(init().prefs).every(([k,v])=>typeof d.prefs[k]===typeof v&&(typeof v==='boolean'||(d.prefs[k]>=0&&d.prefs[k]<=100))))throw Error();
   ask('用备份替换本作的全部本地进度？',()=>{db=d;P=db.prefs;persist();title();toast('存档已导入')})
  }catch{toast('存档无效，或来自另一部作品')}
 };f.click()
}
function menu(){panel('menu',G.title,bonds()+'<div class="log">'+[['history','对话回看'],['rewind','回到上次选择'],['save','保存进度'],['load','读取进度'],['gallery','回忆鉴赏'],['settings','系统设置'],['home','返回标题'],['lobby','返回游戏大厅']].map(([k,t])=>btn(k,t,'','class="entry"')).join('')+'</div>')}
function act(cmd){
 let [k,x,y]=cmd.split(':'),n=Number(x);
 if(k==='yes'||k==='no'){$('ask').hidden=true;if(k==='yes')confirmAction();else if(playing)ready();return}
 if(!$('ask').hidden)return;
 if(tabs.some(a=>a[0]===k))return album(k);
 switch(k){
 case 'voices':audition();break;
 case 'begin':closeModal();chooseName(true);break;
 case 'sample':if(speech?.demo&&speech.id===samples[n])stopVoice();else say(samples[n],true);break;
 case 'say':if(playing&&!mPanel)say(key(),false,true);break;
 case 'full':if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement);break;
 case 'sound':stopVoice();P.muted=!P.muted&&activeTrack>=0&&!sounds[activeTrack].paused;if(!P.muted&&!P.vol)P.vol=55;track();persist();apply();break;
 case 'new':chooseName(true);break;
 case 'rename':chooseName(false);break;
 case 'continue':s=clone(db.slots.auto.state);openStory();break;
 case 'truth':if(complete())start('truth');break;
 case 'home':title();break;
 case 'lobby':location.assign('/#letters');break;
 case 'pick':{const opt=current().options[n];if(!opt||opt.dest==='truth'&&!complete())return;go(opt.dest,n);break}
 case 'skip':case 'auto':toggle(k);break;
 case 'hide':hide();break;
 case 'rewind':rewind();break;
 case 'jump':jump(n,+y);break;
 case 'menu':menu();break;
 case 'settings':settings();break;
 case 'close':closeModal();break;
 case 'save':case 'load':slots(k==='save');break;
 case 'quick':snap('quick');toast(hasStorage?'已快速保存':'已暂存，请导出备份');break;
 case 'store':{const commit=()=>{snap(x);closeModal();toast(hasStorage?'进度已保存':'已暂存，请导出备份')};if(db.slots[x])ask('覆盖这个存档？',commit);else commit();break}
 case 'read':{let load=()=>{s=clone(db.slots[x].state);openStory()};if(playing)ask('读取存档并离开当前进度？',load);else load();break}
 case 'history':historyPanel();break;
 case 'chapter':ask('从本章开头重读并更新自动存档？',()=>{s={...clone(db.starts[x]),player:playerName()};openStory()});break;
 case 'view':mPanel='view';$('modal').innerHTML='<div class="viewer"><img src="'+art(x)+'" alt="插画"><div class="actions">'+btn('gallery','返回鉴赏','picture')+btn('close','关闭','close')+'</div></div>';break;
 case 'profile':{let [name,age,role,info]=G.cast[n];panel('profile',name+'  ·  '+age+' 岁','<p>'+role+'</p><p class="about">'+info+'</p><div class="grid">'+[chars[n],chars[n+3]].map((c,i)=>btn('profile:'+x+':'+i,i&&!db.pics[c]?'<div class="sealed">'+ic('lock')+'</div>':'<img class="person" src="'+art(c)+'" alt="'+name+'">','',i&&!db.pics[c]?'disabled':'')).join('')+'</div><p class="about">'+G.hints[n]+'</p><div class="actions">'+btn('profiles','人物列表')+'</div>');if(y!==undefined){$('modal').innerHTML='<div class="viewer"><img src="'+art(chars[n+3*(+y)])+'" alt="'+name+'"><div class="actions">'+btn('profile:'+n,'返回人物','book')+'</div></div>'}break}
 case 'letter':panel('letter',E[n][0],'<div class="letter">'+escapeText(personalize(E[n][2]))+'</div><div class="actions">'+btn('replay:'+n,'重读结局','book')+btn('ends','信件列表')+'</div>');break;
 case 'replay':s={...clone(db.ends[n]),player:playerName(),idx:0};openStory();break;
 case 'track':P.muted=false;if(!P.vol)P.vol=55;track(n);persist();album('music');break;
 case 'reset':db.prefs=P=init().prefs;persist();apply();track();settings();break;
 case 'import':fileIn();break;
 case 'export':fileOut();break
 }
}
// iOS can suspend Web Audio on calls and app switches.
document.addEventListener('pointerdown',()=>{
 if(ac&&(ac.state==='suspended'||ac.state==='interrupted'))ac.resume().catch(()=>{})
},{passive:true});
document.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.setting;if(!k)return;
 P[k]=el.type==='checkbox'?el.checked:k==='speed'?80-Number(el.value):Number(el.value);apply();persist();track()
});
document.addEventListener('change',e=>{if(e.target.dataset.setting==='fx')fx(true)});
document.addEventListener('click',e=>{
 if($('naming').open||e.target.closest('#naming'))return;
 if(!e.composedPath().includes($('game')))return;
 const el=e.target.closest('button[data-go]');
 if(hiddenUI){hide();return}
 if(el){
  let k=el.dataset.go;
  if(!k.startsWith('sample:')&&k!=='say'&&k!=='voices'){
   if(!P.muted||k==='sound')try{context()}catch{}
   if(k!=='sound'&&activeTrack<0)track(0);
   fx(k.startsWith('pick')||k==='new')
  }
  act(k);return
 }
 if(e.target===$('modal')){closeModal();return}
 if(!mPanel&&playing&&$('ask').hidden){if(!typing)fx();advance()}
});
document.addEventListener('keydown',e=>{
 if($('naming').open||e.isComposing)return;
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT'&&e.key!=='Escape')return;
 if(e.key==='Escape'){if(!$('ask').hidden)act('no');else if(mPanel)closeModal();else if(hiddenUI)hide();else if(playing)menu();return}
 if(mPanel||!playing||!$('ask').hidden)return;
 let k=e.key.toLowerCase();
 if(hiddenUI){hide();return}
 if([' ','enter','arrowright'].includes(k)){if(k==='enter'&&e.target.tagName==='BUTTON')return;e.preventDefault();advance();return}
 const action={h:'hide',a:'auto',f:'skip',l:'history',q:'quick',arrowleft:'history'}[k];if(action){e.preventDefault();act(action)}
});
title();if(hasVoices&&new URLSearchParams(location.search).get('voices')==='1')audition();if(!hasStorage)toast('存储不可用，请在设置里导出进度')

window.ggbIsPlaying=()=>playing&&!$('naming').open&&!mPanel&&$('ask').hidden&&!document.hidden;
