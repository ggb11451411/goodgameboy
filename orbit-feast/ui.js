'use strict'
const $=id=>document.getElementById(id),pad=$('pad'),knob=$('knob'),panel=$('modal'),radar=$('radar').getContext('2d')
async function readCity(name){
 const res=await fetch('./'+name+'.bin')
 if(!res.ok)throw Error('Map '+name+' HTTP '+res.status)
 const data=new Response(res.body.pipeThrough(new DecompressionStream('gzip')))
 return data.json()
}
const localImages=Object.fromEntries(arenas.flatMap((a,i)=>[a.art,'board'+i]).map(key=>[key,'./'+key+'.webp']))
const profileKey='ggb-orbit-6' ,fmt=n=>n.toLocaleString('en-US')
let profile={records:arenas.map(()=>[]),sound:true},pointer=null,ax=0,ay=0,audio=null,soundOn=true,audioAt=0,lastUI=0,lastFrame=0,scoreUntil=0,scoreMsg='',bannerUntil=0,prevSec=180,firstMove=false
try{
 let data=JSON.parse(localStorage.getItem(profileKey))
 if(Array.isArray(data?.records)){profile=data;profile.records=arenas.map((_,i)=>Array.isArray(data.records[i])?data.records[i]:[])}
}catch{}
skin=skins[profile.skin]?profile.skin:0
arena=arenas[profile.arena]?profile.arena:0
soundOn=profile.sound!==false
function save(){
 Object.assign(profile,{arena,skin,sound:soundOn})
 try{localStorage.setItem(profileKey,JSON.stringify(profile))}catch{}
}
function skinOrb(k){
 const c=cssColor(k),d='#'+skins[k][2].toString(16).padStart(6,'0')
 let bits=''
 for(let j=0;j<24;j++){
  let a=j*TAU/24,r=[27+j*1.22,52+Math.sin(7*j)*6,51+j%2*9,52+8*Math.sin(3*a),53+8*Math.cos(5*a),55,52+7*Math.sin(4*a),54][k]
  if(k===5&&j%2)continue
  let w=[3,6,5,4,7,10,5,5][k]
  bits+='<i style="width:'+w+'%;height:'+w+'%;left:'+(50+r*Math.sin(a)-w/2)+'%;top:'+(50+r*Math.cos(a)-w/2)+'%;transform:rotate('+(-j*15+45)+'deg);background:'+(j%3?c:d)+'"></i>'
 }
 return '<div class="orb" style="--c:'+c+';--d:'+d+'"><b>'+bits+'</b></div>'
}
function lobbyCards(){
 $('city').textContent=arenas[arena].name
 $('maps').firstChild.style.backgroundImage='url('+localImages['board'+arena]+')'
 $('preview').innerHTML=$('mini').innerHTML=skinOrb(skin)
 $('skinName').textContent=skins[skin][0]
 $('tags').innerHTML=actors.map(a=>'<div style="--c:'+cssColor(a.skin)+'"><span>'+a.name+'</span></div>').join('')
}
function showDialog(eye,title,body,close=true){
 $('eyebrow').textContent=eye;$('heading').textContent=title
 $('content').innerHTML=body;$('dismiss').hidden=!close
 panel.querySelector('section').classList.toggle('cities',mode==='maps');panel.hidden=false;panel.querySelector('section').scrollTop=0
}
function dismiss(){
 if(mode==='over'||mode==='load')return
 panel.hidden=true
 if(mode==='pause'){mode='play';lastFrame=performance.now();if(soundOn)audio?.resume()}
 else mode='lobby'
}
function release(){pointer=null;stickX=stickY=0;knob.style.transform=''}
function clearInput(){release();keys={}}
function lobby(){
 clearInput();resetWorld();mode='lobby'
 panel.hidden=$('hud').hidden=$('loading').hidden=true
 $('lobby').hidden=$('speaker').hidden=false
 lobbyCards();scene(0);lastFrame=performance.now()
}
async function loadArena(k){
 if(mode==='load'&&GEO&&$('loading').hidden===false)return
 mode='load';$('loading').hidden=false;panel.hidden=true;$('lobby').hidden=true
 $('status').textContent=ggbT('正在载入')+arenas[k].name
 try{
  const spec=arenas[k]
  const data=await readCity(spec.file)
  GEO=data;arena=k;initScene();lobby();save()
 }catch(e){console.error(e);$('status').innerHTML=ggbT('地图载入失败　<button id="retry">重试</button>　<a href="/#games">返回大厅</a>');$('retry').onclick=()=>{mode='retry';loadArena(k)}}
}
function pickMap(){
 mode='maps'
 showDialog(ggbT('城市竞技场　/　15'),ggbT('切换地图'),arenas.map((a,i)=>'<button data-map="'+i+'" class="mapCard '+(i===arena?'choice':'')+'" style="background-image:linear-gradient(90deg,#101535ed,#15143175 50%,#13133227),url('+localImages['board'+i]+')">'+a.name+'<span>'+a.area+ggbT('</span><span>本机最高　')+fmt(profile.records[i][0]?.score||0)+'</span></button>').join(''))
}
function pickSkin(){
 mode='skins'
 showDialog(ggbT('黑洞外观　/　08'),ggbT('切换皮肤'),'<div class="swatches">'+skins.map(([n],i)=>'<button data-skin="'+i+'" class="'+(i===skin?'choice':'')+'">'+skinOrb(i)+n+'</button>').join('')+'</div>')
}
function records(){
 mode='records'
 let html=arenas.map((a,i)=>{
 let best=profile.records[i][0]
 return '<div class="record">'+a.name+'<strong>'+(best?fmt(best.score)+ggbT(' 分'):ggbT('待上榜'))+'</strong><small>'+(best?ggbT('本局第 ')+best.rank+ggbT(' 名　·　击败 ')+best.kos+ggbT(' 次　·　')+best.date:a.area)+'</small></div>'
 }).join('')
 showDialog(ggbT('本机战绩'),ggbT('各地图最高分'),html+ggbT('<p>每局结束后，按得分记录这台设备上的最佳表现。</p>'))
}
function info(){
 mode='info'
 showDialog(ggbT('都市竞技场'),ggbT('比赛规则'),ggbT('<p>拖动屏幕或摇杆移动，电脑使用 WASD 或方向键。和 6 名人机对战 180 秒，按分数排名。同分时比较击败次数。</p><small>吞得越多，长得越大</small><p>从 3 米开局。先找路锥和行人，再沿街卷走汽车，最后吞下整栋楼。每吃一样都能得分，攒够分数，洞口会一下子变大。同一档里的黑洞一样大，高分的黑洞不会更小。</p><small>从楼底下穿过去</small><p>黑洞要宽到能装下整片楼底。贴着墙角擦过，楼只会晃动。让洞口移到楼底中央，失去支撑的楼就会歪倒滑进洞里。大楼碰到洞沿会顿一下。</p><small>瞄准对手的中心</small><p>同样大的黑洞相撞会弹开。大洞要罩住小洞的大部分才能吞掉它，大小越接近，越得对准中心。擦边可以逃走。绿名可以追，红名要躲。</p><p>被吞后保留分数和大小，2 秒后复活。复活后的 3 秒内双方无法互吞。</p><p>树木和建筑整局只出现一次。车流和行人至少 26 秒后恢复，固定道具至少 46 秒，中心广场附近再延迟 36 秒。</p><small>地图与署名</small><p>道路和地块依据的建筑轮廓取自 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>，按 <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL 1.0</a> 提供。游戏将部分地块分成多栋楼，楼高经过估算和压缩，车辆、行人与街景道具为模拟。金色线内为比赛区。下方为各城市的地图数据下载（JSON，gzip 压缩）。</p><p>')+arenas.map(a=>'<a href="'+('./'+a.file+'.bin')+'" download="'+a.file+'.json.gz">'+a.name+'</a> '+a.span*2+ggbT(' 米')).join('　')+ggbT('</p><p>GGB 城市版　·　基于 <a href="https://orbit-feast-6b1128.alivebroom4.chatgpt.site/" rel="noopener" target="_blank">黑洞大作战 5.0</a> 改编</p><details><summary>Three.js 许可</summary><pre style="white-space:pre-wrap;font-size:12px">The MIT License\n\nCopyright © 2010-2023 three.js authors\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in\nall copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN\nTHE SOFTWARE.\n</pre></details><p></p>'))
}
function rows(list,full=false){
 return list.map((a,i)=>{
 if(!full&&i>=3&&(a.i!==0||!list.slice(0,3).every(v=>v.i)))return ''
 return '<div class="row '+(!a.i?'me':'')+'"><b>'+(i+1)+'</b><i style="--c:'+cssColor(a.skin)+'"></i>'+a.name+'<span class="diameter">'+a.d.toFixed(1)+' m</span>'+(full?ggbT('<em>击败 ')+a.kos+'</em>':'')+'<strong>'+fmt(a.score)+'</strong></div>'
 }).join('')
}
function standings(end=false){
 if(!end&&mode!=='play')return
 clearInput()
 let list=ranking(),rank=list.indexOf(player)+1,best=profile.records[arena][0]?.score||0
 if(end){
  let table=profile.records[arena]
  table.push({score:player.score,kos:player.kos,rank,date:new Date().toLocaleDateString(document.documentElement.lang)})
  table.sort((a,b)=>b.score-a.score||a.rank-b.rank||b.kos-a.kos);table.length=Math.min(5,table.length);save()
 }else mode='pause'
 let title=end?(rank===1?ggbT('你是冠军！'):ggbT('本局第 ')+rank+ggbT(' 名')):ggbT('比赛暂停')
 let buttons=ggbT('<div class="commands"><button id="home">游戏菜单</button><button class="primary" id="')+(end?'again':'resume')+'">'+(end?ggbT('再来一局'):ggbT('继续比赛'))+'</button></div>'
 let detail=(end&&player.score>best?ggbT('刷新本机纪录　'):'')+ggbT('已吞 ')+fmt(player.count)+ggbT(' 个　·　击败 ')+player.kos+ggbT(' 次　·　被吞 ')+player.deaths+ggbT(' 次')
 showDialog(arenas[arena].name+'　/　'+(end?ggbT('终场排名'):$('time').textContent),title,rows(list,true)+'<p>'+detail+'</p>'+buttons+(end?'':ggbT('<button id="back">重新开始</button>')),!end)
 $('content').insertAdjacentHTML('beforeend',ggbT('<a class="ghome" href="/#games">返回 Good Game Boy</a>'))
 $('home').onclick=lobby
 if(end)$('again').onclick=startMatch
 else{$('resume').onclick=dismiss;$('back').onclick=startMatch}
}
function tone(f,duration=.105,gain=.06,ratio=1.45,kind='sine',delay=0){
 if(!audio||!soundOn)return
 let t=audio.currentTime+delay,n=audio.createOscillator(),v=audio.createGain()
 n.type=kind;n.frequency.setValueAtTime(f,t);n.frequency.exponentialRampToValueAtTime(f*ratio,t+duration)
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(gain,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+duration)
 n.connect(v);v.connect(audio.destination);n.start();n.stop(t+duration+.02)
}

let noiseBed=null
const lastRumble={}
function impactSound(type,o){
 if(!audio||!soundOn)return
 const t=audio.currentTime
 if(t-(lastRumble[type]??-1)<.125)return
 lastRumble[type]=t
 if(!noiseBed){
  noiseBed=audio.createBuffer(1,Math.ceil(audio.sampleRate*.75),audio.sampleRate)
  const samples=noiseBed.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 const release=type==='crack',knock=type==='scrape'
 const length=knock?.14:release?.31+Math.min(.21,o.h*.006):.34
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),amp=audio.createGain()
 src.buffer=noiseBed
 filter.type='lowpass'
 filter.frequency.setValueAtTime(release?1850:knock?2400:480,t)
 filter.frequency.exponentialRampToValueAtTime(knock?580:95,t+length)
 amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(knock?.095:release?.185:.157,t+.012)
 amp.gain.exponentialRampToValueAtTime(.0001,t+length)
 src.connect(filter).connect(amp).connect(audio.destination)
 src.start(t);src.stop(t+length)
 if(release)tone(clamp(136-o.h,81,132),length,.108,.37,'triangle')
 else if(knock)tone(151,.115,.062,.35,'triangle')
 else tone(97,.31,.11,.39)
}
function enableAudio(){
 if(!soundOn)return
 try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{soundOn=false;icon()}
}
function icon(){
 $('speaker').setAttribute('aria-pressed',String(soundOn))
 $('waves').setAttribute('d',soundOn?'M16 9q3 3 0 6M19 6q6 6 0 12':'m16 10 5 5m0-5-5 5')
}
function banner(msg,duration=2){
 $('banner').textContent=msg;bannerUntil=clock+duration
}
eventSink.emit=(type,a,b,points)=>{
 if(type==='crack'||type==='scrape'||type==='drop'){impactSound(type,a);return}
 if(type==='growth'){
  const note=246.94*2**([0,3,7,10,12,10,7,3][(b-1)%8]/12)
  tone(162,.23,.135,.32,'sine')
  tone(note,.17,.074,1.51,'triangle',.025)
  tone(note*1.5,.24,.058,1.34,'sine',.095)
  audioAt=clock
 }else if(type==='eat'){
  scoreUntil=clock+.53;scoreMsg=(chain>=3?ggbT('连吞 ×')+chain+'　':'')+'+'+b
  if(!a.p&&clock-audioAt>.065){
   if(a.type==='car'||a.type==='bus'){tone(155,.145,.085,.43,'triangle');tone(307,.085,.044,.48,'sine',.04)}
   else tone(203*2**((Math.min(chain,10)-1)/12),.105,.071,1.96)
   audioAt=clock
  }
 }else if(type==='bump')tone(89,.13,.046,.43,'triangle')
 else if(type==='duel'){
  if(!a.i){banner(ggbT('你吞掉了 ')+b.name+'　+'+points,1.8);tone(325,.46,.11,2);tone(488,.4,.06,2.25)}
  else if(!b.i){tone(234,.62,.11,.2,'triangle');scoreUntil=0;bannerUntil=0}
  else if(clock>bannerUntil&&alive(player))banner(a.name+ggbT(' 吞掉了 ')+b.name,1.28)
 }else if(type==='life'&&!a.i){tone(227,.35,.085,2.8);bannerUntil=0}
 else if(type==='end'){tone(392,.95,.09,2);tone(587,.86,.053,2);standings(true)}
}
function startMatch(){
 enableAudio();clearInput();resetWorld();mode='play';firstMove=false
 scoreUntil=bannerUntil=audioAt=0;prevSec=180;$('banner').textContent=''
 panel.hidden=$('lobby').hidden=true;$('hud').hidden=false
 scene(0);paintHUD();labels();tone(313,.29,.07,2)
 lastFrame=lastUI=performance.now()
}
function steerPointer(e){
 if(e.pointerId!==pointer)return
 let x=e.clientX-ax,y=e.clientY-ay,t=Math.max(pad.clientWidth*.28,Math.hypot(x,y))
 stickX=x/t;stickY=y/t
 knob.style.transform='translate('+stickX*pad.clientWidth*.25+'px,'+stickY*pad.clientHeight*.25+'px)'
}

function controls(){
 $('maps').onclick=pickMap;$('skins').onclick=pickSkin;$('history').onclick=records;$('help').onclick=info
 $('pause').onclick=$('ranking').onclick=()=>standings()
 $('startBtn').onclick=startMatch;$('dismiss').onclick=dismiss
 panel.onclick=e=>{
  if(e.target===panel){dismiss();return}
  let button=e.target.closest('button');if(!button)return
  let k=button.dataset.skin,m=button.dataset.map
  if(k!=null){skin=+k;save();resetWorld();lobbyCards();dismiss()}
  if(m!=null){if(+m===arena)dismiss();else loadArena(+m)}
 }
 $('speaker').onclick=()=>{soundOn=!soundOn;enableAudio();save();icon();tone(420)}
 icon()
 canvas.onpointerdown=e=>{
 if(pointer!==null||mode!=='play')return
 pointer=e.pointerId;canvas.setPointerCapture(pointer)
 let r=pad.getBoundingClientRect();ax=r.left+r.width/2;ay=r.top+r.height/2
 if(Math.hypot(e.clientX-ax,e.clientY-ay)>r.width*.68){ax=e.clientX;ay=e.clientY}
 steerPointer(e)
 }
 canvas.onpointermove=steerPointer
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===pointer)release()}
 
 window.onkeydown=e=>{
 if(e.code==='Escape'&&!e.repeat){if(mode==='play')standings();else dismiss()}
 if(mode==='play'&&/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)){keys[e.code]=true;e.preventDefault()}
 }
 window.onkeyup=e=>{delete keys[e.code]}
 window.onresize=()=>{if(GEO&&mode!=='load'){sizeScene();scene(0);if(mode==='play')labels()}}
 function interrupt(){clearInput();if(mode==='play')standings()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()})
 window.onblur=interrupt
}
// Cache the fixed road paths by city. Dynamic players and bounds stay live.
let radarCity,roadTiles
function roadsForRadar(){
 if(radarCity===GEO)return roadTiles
 const tiles=new Map()
 for(const road of GEO.roads){
  if(road.type==='footway'||!road.p.length)continue
  const [[x,y]]=road.p,key=Math.floor(x/64)+','+Math.floor(y/64)
  if(!tiles.has(key))tiles.set(key,{path:new Path2D(),x:Math.floor(x/64)*64+32,y:Math.floor(y/64)*64+32})
  const tile=tiles.get(key)
  tile.path.moveTo(x,y)
  for(const [px,py] of road.p)tile.path.lineTo(px,py)
 }
 radarCity=GEO;roadTiles=Array.from(tiles.values())
 return roadTiles
}
function minimap(){
 let ctx=radar
 ctx.clearRect(0,0,210,210)
 ctx.save();ctx.translate(105,105)
 let range=Math.min(span*1.3,95+player.d*3.4),s=100/range
 ctx.rotate(.485)
 if(range<3500){
 ctx.save();ctx.scale(s,s);ctx.translate(-player.x,-player.y)
 ctx.strokeStyle='#ffffff48';ctx.lineWidth=2/s
 const roads=new Path2D()
 for(const tile of roadsForRadar()){
  if(Math.abs(tile.x-player.x)<=range+172&&Math.abs(tile.y-player.y)<=range+172)roads.addPath(tile.path)
 }
 ctx.stroke(roads);ctx.restore()
 }
 ctx.strokeStyle='#ffffff2e';ctx.lineWidth=2
 for(let r of [45,92]){ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke()}
 ctx.beginPath();ctx.moveTo(0,-105);ctx.lineTo(0,105);ctx.moveTo(-105,0);ctx.lineTo(105,0);ctx.stroke()
 ctx.strokeStyle="#ffcf77";ctx.strokeRect((centerX-span-player.x)*s,(centerY-span-player.y)*s,2*span*s,2*span*s)
 for(let a of actors){if(!alive(a))continue
 let x=(a.x-player.x)*s,y=(a.y-player.y)*s,t=Math.max(Math.hypot(x,y)/91,1)
 ctx.beginPath();ctx.arc(x/t,y/t,a.i?clamp(4+6*a.d/player.d,5,15):10,0,TAU);ctx.fillStyle=cssColor(a.skin);ctx.fill();ctx.strokeStyle=a.i?'#14142b':'#fff';ctx.lineWidth=3;ctx.stroke()
 }
 ctx.restore()
}
let previousRows=''
const pointerFine=matchMedia('(pointer:fine)')
function hudText(id,value){
 const el=$(id)
 if(el.textContent!==value)el.textContent=value
}
function paintHUD(nowUI=performance.now()){
 let sec=Math.max(0,Math.ceil(seconds-clock)),board=ranking()
 hudText('time',String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'))
 $('timerPanel').classList.toggle('rush',sec<=15)
 $('timeRatio').style.transform='scaleX('+(1-clock/seconds)+')'
 if(sec<prevSec&&sec<=10&&sec>0)tone(sec<4?840:600,.135,.08,1)
 prevSec=sec
 const updated=rows(board)
 if(updated!==previousRows){$('live').innerHTML=updated;previousRows=updated}
 hudText('score',fmt(player.score))
 hudText('place',ggbT('排名  #')+(board.indexOf(player)+1))
 hudText('eaten',ggbT('击败 ')+player.kos+ggbT(' 次'))
 hudText('mass',ggbT('直径 ')+player.d.toFixed(1)+' m')
 const burstAge=clock-player.jumpAt
 const glow=burstAge<.42?Math.sin(Math.PI*(burstAge/.42)**.67):0
 $('mass').style.transform=glow?'scale('+(1+.12*glow)+')':''
 $('mass').style.color=glow?'#fff1a6':''
 if(stickX||stickY||Object.values(keys).some(Boolean))firstMove=true
 $('hint').hidden=firstMove||clock>7
 hudText('hint',pointerFine.matches?ggbT('WASD · 方向键'):ggbT('拖动摇杆移动'))
 if(alive(player)&&clock<player.shield)hudText('banner',ggbT('复活保护　')+Math.ceil(player.shield-clock)+ggbT(' 秒'))
 else if(clock>=bannerUntil)hudText('banner','')
 if(alive(player))hudText('revive','')
 else $('revive').innerHTML=ggbT('被 ')+player.killer+ggbT(' 吞掉了<small>')+Math.ceil(player.out-clock)+ggbT(' 秒后复活</small>')
 if(nowUI-lastUI>(cityBudget.level>=2?125:70)||mode==='over'||clock===0){minimap();lastUI=nowUI}
}
function labels(){
 let dy=H/fieldHeight,top=leader()
 hudText('pop',clock<scoreUntil?scoreMsg:'')
 $('pop').style.top=(H*.5-player.d*dy*.47-27-(.53-scoreUntil+clock)*32)+'px'
 for(let a of actors){
  let el=$('tags').children[a.i]
  proj.set(a.x,ringHeight(a.d),a.y).project(camera)
  let x=(1+proj.x)*W/2,y=(1-proj.y)*H/2,w=a.d*dy
  el.hidden=!alive(a)||proj.z>1||x< -w||x>W+w||y< -w||y>H+w
  if(!el.hidden){
   el.style.left=x+'px';el.style.top=y+'px';el.style.width=w+'px';el.style.height=w*viewCos+'px'
   el.classList.toggle('protect',clock<a.shield)
   el.classList.toggle('leader',a===top)
   el.classList.toggle('edible',canHunt(player,a))
   el.classList.toggle('danger',canHunt(a,player))
   const caption=(a===top?'♛ ':'')+a.name+'   '+fmt(a.score)+'  ·  '+a.d.toFixed(1)+' m'
   if(el.firstChild.textContent!==caption)el.firstChild.textContent=caption
   if(a.i){
    const safe=Math.min(80,W*.23)
    el.firstChild.style.left=w/2+clamp(x,safe,W-safe)-x+'px'
   }
   el.firstChild.hidden=!a.i||Math.hypot(x-W/2,y-H/2)<w*.3+14
  }
 }
}
window.ggbIsPlaying = () => !!(mode==='play' && alive(player));
function frame(ts){
 let dt=Math.max(0,(ts-lastFrame)/1000)
 if(mode==='play'||(mode==='lobby'&&dt>=(glCtx?.04:.085))){
  if(mode==="play"&&cityBudget.sample(dt))sizeScene()
  lastFrame=ts;advance(dt)
  if(mode==='play'||mode==='over'){
   scene(Math.min(.09,dt));labels()
   paintHUD(ts)
  }else scene(Math.min(dt,.14))
 }
 requestAnimationFrame(frame)
}
controls();loadArena(arena);requestAnimationFrame(frame)

