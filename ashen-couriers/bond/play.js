import {pilots,gates} from './flight.js?v=bond3'
import {spawn,start,advance,current,limit,gap,die,fixed} from './oath.js?v=bond3'
import {clamp,lang as L,region,title,letter,enemy,rival,book} from './campaign.js?v=bond3'
import {Pair} from './linkplay.js?v=bond3'
import {Scene} from './scene.js?v=bond3'
import {enter} from './room.js?v=pair5a'
import {objective,how,roleName} from './guide.js?v=bond3'
const $=k=>document.getElementById(k)
const text=(k,v)=>{const e=$(k);if(e.textContent!==v)e.textContent=v}
const show=(k,v=true)=>$(k).hidden=!v
const action=(id,label,primary=false)=>'<button class="action '+(primary?'primary':'')+'" id="'+id+'">'+label+'</button>'
const note=v=>'<p class="note">'+v+'</p>'
const two=n=>String(n).padStart(2,'0')
let save={unlocked:1,marks:{},muted:false},selected=1,context,room=null,live=false,run=0,g,pair,scene,mode,me,modal='',busy=false,timer,hintTimer,old,acc=0,freeze='',allClear=false
const saveKey='ggb.ashen-couriers.bond.1'
try{
 const p=JSON.parse(localStorage.getItem(saveKey))
 if(p?.marks&&Number.isInteger(p.unlocked)&&p.unlocked>=1&&p.unlocked<=60)save=p
}catch{}
selected=save.unlocked
const saveIt=()=>{try{localStorage.setItem(saveKey,JSON.stringify(save))}catch{}}
const bits=v=>[1,2,4].map(mask=>v&mask?'◆':'◇').join(' ')
const tally=()=>Object.values(save.marks).reduce((n,v)=>n+Number(!!(v&1))+Number(!!(v&2))+Number(!!(v&4)),0)
const summary=()=>text('summary',two(selected)+' / 60　'+region(selected)+' · '+title(selected))
function unlock(){
 if(save.muted)return
 try{
   if(!context)context=new (window.AudioContext||window.webkitAudioContext)()
   if(context.state==='suspended')context.resume().catch(()=>{})
 }catch{}
}
function sound(f,end,duration=.25,level=.055,delay=0,type='sine'){
 if(!context||save.muted||document.hidden||context.state!=='running')return
 const o=context.createOscillator(),v=context.createGain(),t=context.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(level,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(v);v.connect(context.destination);o.start(t);o.stop(t+duration+.03)
}
function chord(...hz){hz.forEach((f,i)=>sound(f,f*.998,.87,.055,i*.102))}
let beat=0,nextBeat=0
function music(){
 if(!context||context.currentTime<nextBeat||!g||save.muted||modal||freeze||document.hidden||g.state.win)return
 const boss=current(g).key==='B'&&!g.state.flight
 const root=[38,34,31,33,38,41,34,33][Math.floor(beat/12)%8]-(g.map.ch%4)
 const f=440*Math.pow(2,(root-69)/12)
 nextBeat=context.currentTime+(boss?.281:g.state.flight?.356:.454)
 if(beat%12===0){
   sound(f,f*.996,6.9,.045);sound(f*1.5,f*1.495,5.63,.022,.327,'triangle')
   sound(f*.5,f*.5,5.4,.06,.07);sound(f*3.001,f*3.02,5.1,.012,1.1)
 }
 if(beat%6===3){
   const k=[1.5,1.19,1,1.122,1,1.19,1.122,.891][Math.floor(beat/6)%8]
   sound(f*3*k,f*3*k,3.6,.019);sound(f*6.03*k,f*6*k,2.14,.008,.04)
 }
 if((boss||g.map.ch>2)&&beat%4===0){sound(92,31,.85,.064);sound(152,45,.19,.018,.07,'triangle')}
 if(g.state.flight&&beat%2===0)sound(f*6,f*5.99,.62,.022)
 beat++
}
$('mute').classList.toggle('off',save.muted)
$('mute').onclick=()=>{save.muted=!save.muted;if(save.muted)context?.suspend().catch(()=>{});saveIt();$('mute').classList.toggle('off',save.muted);unlock();music();sound(370,551)}
function info(msg,ms=1400){
 clearTimeout(timer);text('toast',msg);show('toast');timer=setTimeout(()=>show('toast',false),ms)
}
function error(msg){
 clearTimeout(hintTimer);text('error',msg);show('error');hintTimer=setTimeout(()=>show('error',false),3600)
}
function fx(key,p){
 switch(key){
 case 'depart':scene.cam=null;scene.mist=[];release();chord(196,294,392,587);info(L('穿过光环，漏掉三次将重飞','Fly through the rings. Three misses restart the flight'),2500);break
 case 'gate':chord(440,660,880);break
 case 'jump':sound(159,62,.24,.061,0,'triangle');scene.burst(p,1,3);break
 case 'gust':sound(185,577,.57);scene.burst(p,3,13);break
 case 'dash':sound(371,54,.29,.054,0,'triangle');scene.burst(p,2,15);break
 case 'land':sound(132,42,.24,.058,0,'triangle');scene.burst(p,1,4);break
 case 'fall':sound(311,66,.66);break
 case 'hit':sound(152,35,.39,.115,0,'triangle');scene.burst(p,4,16);break
 case 'ping':scene.ping[g.players.indexOf(p)]=g.t+1.58;chord(773,942);break
 case 'pierce':chord(329,659,987);scene.burst(p,4,45);break
 case 'open':chord(220,329,440,659);scene.burst(p,0,26);break
 case 'collect':chord(587,880);scene.burst(p);break
 case 'save':chord(329,440,659);scene.burst(p,3,24);music();break
 case 'toll':chord(294,440,587,880);scene.burst(p,2,23);break
 case 'die':release();for(const a of g.players)scene.burst(a,4,28);sound(260,29,1.15,.12,0,'triangle');sound(91,36,1.2,.12,.12);break
 case 'back':scene.cam=null;scene.mist=[];chord(220,329);release();break
 case 'win':chord(196,294,392,587,784);break
 }
}
let keys=new Set(),pads=[{},{}],stick={x:0,z:0},pointer=null
const pressed=code=>+keys.has(code)
function release(){
 keys.clear();pads=[{},{}];pointer=null;stick={x:0,z:0};$('nub').style.transform=''
}
const actions={Space:'jump',KeyE:'skill',ShiftLeft:'skill',KeyF:'call',KeyK:'jump',KeyL:'skill',KeyJ:'call'}
const arrows=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown']
function swap(){
 if(!g||mode!=='solo'||modal||g.state.dead||g.state.flight)return
 me=1-me;g.control=me;release();chord(me?492:329);labels()
}
$('swap').onclick=swap
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='Escape'){
   if(e.repeat)return
   if(modal&&!$('close').hidden)close()
   else if(g&&!modal)pause()
   return
 }
 if(!g||modal||freeze)return
 const k=e.code
 if(!arrows.includes(k)&&!actions[k]&&!['KeyD','KeyA','KeyS','KeyW','KeyQ','KeyR'].includes(k))return
 e.preventDefault()
 if(e.repeat)return
 if(k==='KeyQ')return swap()
 if(k==='KeyR'){if(!room||room.host)die(g);return}
 keys.add(k)
 if(actions[k])pads[mode==='dual'&&['KeyK','KeyL','KeyJ'].includes(k)?1:me][actions[k]]=true
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',release)
document.addEventListener('visibilitychange',()=>{release();old=performance.now();if(!document.hidden)unlock();music()})
for(const [k,v] of [['skill','skill'],['jump','jump'],['signal','call']])$(k).onpointerdown=e=>{
 e.preventDefault();if(!modal&&!freeze)pads[me][v]=true;unlock()
}
const joy=$('joystick')
function drag(e){
 if(e.pointerId!==pointer)return
 const b=joy.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,r=b.width*.34,d=Math.hypot(x,z)
 stick=d<4?{x:0,z:0}:{x:x/Math.max(r,d),z:z/Math.max(r,d)}
 $('nub').style.transform='translate('+stick.x*r+'px,'+stick.z*r+'px)'
}
joy.onpointerdown=e=>{if(pointer!==null)return;e.preventDefault();pointer=e.pointerId;joy.setPointerCapture(pointer);drag(e)}
joy.onpointermove=drag
joy.onlostpointercapture=joy.onpointercancel=joy.onpointerup=e=>{if(e.pointerId===pointer){pointer=null;stick={x:0,z:0};$('nub').style.transform=''}}
function controls(i){
 const both=mode==='solo'&&g.state.flight
 if(mode!=='dual'&&i!==me&&!both)return {x:0,z:0}
 const kb1=mode!=='dual'||!i,kb2=mode!=='dual'||i
 const x=kb1*(pressed('KeyD')-pressed('KeyA'))+kb2*(pressed('ArrowRight')-pressed('ArrowLeft'))+(i===me||both?stick.x:0)
 const z=kb1*(pressed('KeyS')-pressed('KeyW'))+kb2*(pressed('ArrowDown')-pressed('ArrowUp'))+(i===me||both?stick.z:0)
 let result={x,z,...pads[i]};pads[i]={};return result
}
function card(kind,cap,body,closable=true){
 release();modal=kind;text('cap',cap);$('content').innerHTML=body;show('close',closable);show('curtain')
 document.querySelector('.card').scrollTop=0;music()
}
function close(){
 release();modal='';show('curtain',false);document.activeElement?.blur();music()
}
$('close').onclick=close
$('curtain').onclick=e=>{if(e.target===$('curtain')&&!$('close').hidden)close()}
function help(){
 card('help',L('共命誓约','Soulbind'),how()+action('back',L('知道了','Got it'),true))
 $('back').onclick=close
}
$('guide').onclick=help
$('select').onclick=()=>{
 card('picker',L('选择关卡','Choose level'),'<p id="pickerView"></p><p class="letter" hidden id="letter"></p><div id="picker"></div>'+note(L('每行一章，末格为守关战。','One chapter per row. Each ends with a guardian.')+'　◆ '+tally()+' / 180')+action('go',L('确认关卡','Select'),true))
 let choice=selected
 const display=()=>{
   text('pickerView',two(choice)+'　'+region(choice)+' · '+title(choice))
   const end=Math.ceil(choice/6)*6
   const read=Object.hasOwn(save.marks,end)
   show('letter',read);if(read)text('letter',letter(end))
   document.querySelectorAll('#picker button').forEach((b,j)=>b.setAttribute('aria-current',j+1===choice))
 }
 book.forEach((_,j)=>{
   const n=j+1,b=document.createElement('button');b.disabled=n>save.unlocked
   b.innerHTML=two(n)+'<small>'+bits(save.marks[n]||0)+'</small>';b.title=title(n)
   b.onclick=()=>{choice=n;display()};$('picker').append(b)
 })
 display()
 $('go').onclick=()=>{selected=choice;summary();close()}
}
$('practice').onclick=()=>{
 unlock()
 card('local',L('本地游玩','Local play'),'<p>'+two(selected)+' · '+title(selected)+'</p>'+
 action('alone',L('单人切换','Solo · switch knights'),true)+note(L('按 Q 或点切换键，轮流控制两人。','Press Q or tap Swap to change knights.'))+
 action('duo',L('双人同屏','Two players · one keyboard'))+note(L('共用键盘。烬卫用 WASD，霜卫用方向键。','Share a keyboard. Ember uses WASD, Frost uses arrows.')))
 $('alone').onclick=()=>launch(selected,'solo')
 $('duo').onclick=()=>launch(selected,'dual')
}
function labels(){
 const frost=me===1
 $('skill').querySelector('span').textContent=frost?L('高跳','Vault'):L('冲刺','Dash')
 $('skill').classList.toggle('ice',frost)
 text('swap',L('切换 · ','Swap · ')+roleName(1-me))
 show('swap',mode==='solo')
 text('area',title(g.map.n));text('number',two(g.map.n))
 text('controls',mode==='dual'?L('烬卫  WASD  空格 / E / F　　 霜卫  方向键  K / L / J','Ember  WASD  Space / E / F     Frost  Arrows  K / L / J'):
   L('WASD  移动　空格  跳跃　E  ','WASD  Move    Space  Jump    E  ')+(frost?L('高跳','Vault'):L('冲刺','Dash'))+L('　F  示意','    F  Ping')+(mode==='solo'?L('　Q  切换','    Q  Swap'):''))
}
let buzz=0
function hud(){
 const s=g.state,map=g.map,seg=current(g),radius=limit(g),d=gap(g)
 remember()
 $('field').toggleAttribute('data-flight',s.flight)
 if(s.flight){
   const who=mode==='solo'?L('左右转向，上下升降','Steer and climb'):mode==='dual'?L('烬卫转向，霜卫升降','Ember steers, Frost climbs'):me?L('霜卫 · 上下升降','Frost · Adjust altitude'):L('烬卫 · 左右转向','Ember · Steer')
   text('objective',who+'　'+s.score+' / '+gates(g))
   text('section',L('翼艇  ','Flight  ')+'◆ '.repeat(3-s.miss)+'◇ '.repeat(s.miss))
   text('controls',mode==='dual'?L('烬卫  A D　　霜卫  ↑ ↓','Ember  A D      Frost  ↑ ↓'):mode==='solo'?L('A D  转向　W S  升降','A D  Steer    W S  Altitude'):me?'W S   /   ↑ ↓':'A D   /   ← →')
 }else{
 text('section',(s.stage+1)+' / '+map.trials.length+'　'+bits(s.shards))
 text('objective',objective(g,me,mode))
 text('length',d.toFixed(1)+' / '+radius.toFixed(1)+' m')
 $('bar').style.transform='scaleX('+clamp(d/radius,0,1).toFixed(3)+')'
 $('tether').classList.toggle('hot',d>radius*.86||!!s.dead)
 const remain=s.strain>0?map.grace-s.strain:0
 text('time',remain>0?remain.toFixed(1)+'s':'')
 if(remain>0&&g.t>buzz){sound(462,235,.16,.058);buzz=g.t+clamp(remain*.32,.133,.55)}
 }
 const boss=!s.flight&&seg.key==='B'&&!s.open
 show('boss',boss&&$('toast').hidden)
 if(boss){
   text('bossName',enemy(map.n))
   const hp=seg.hits+'-'+s.hits
   if($('hp').dataset.id!==hp){
     $('hp').dataset.id=hp;$('hp').innerHTML=Array.from({length:seg.hits},(_,i)=>'<i class="'+(i<seg.hits-s.hits?'':'spent')+'"></i>').join('')
   }
 }
 text('status',room?(room.direct?L('直连','Direct'):L('转发','Relay'))+' · '+(room.ping||'—')+' ms':'')
 const f=freeze|| (s.dead?(s.death==='wind'?L('翼艇失速 · 重新起飞','Stalled · Relaunching'):s.death==='chain'?L('锁链断裂','Chain broken'):s.death==='fall'?L('一人坠落 · 两人同殒','One falls, both perish'):s.death==='strike'?L('命脉已断 · 两人同殒','Struck down together'):s.death==='ruin'?L('被崩塌吞没 · 两人同殒','Buried together'):L('返回落脚点','Returning to checkpoint')):'')
 show('fade',!!f)
 if(f&&$('fade').firstChild.textContent!==f)$('fade').firstChild.textContent=f
}
function launch(n,kind,id=run+1,origin=null){
 unlock();if(!scene)scene=new Scene()
 mode=kind;run=id;me=room&&!room.host?1:0
 g=start(n,kind==='solo');g.fx=fx;g.control=me
 if(origin&&Number.isInteger(origin.stage)&&g.map.trials[origin.stage]){
   const s=g.state
   s.epoch=1;s.stage=origin.stage;s.shards=(origin.shards|0)&3;s.falls=Math.max(0,origin.falls|0)
   s.flight=!!origin.flight&&current(g).key==='B';s.open=s.flight
   g.players=s.flight?pilots():[0,1].map(i=>spawn(g.map,s.stage,i))
 }
 pair=room?new Pair(g,me,run):null
 allClear=false;freeze='';buzz=0
 show('home',false);show('field');show('toast',false);show('error',false)
 show('ggb-language',false);document.body.classList.add('play')
 close();labels();scene.init(g);hud()
 old=performance.now();acc=0
 if(!live){live=true;requestAnimationFrame(loop)}
 if(origin)info(g.state.flight?L('重连成功，重新起飞','Reconnected. Relaunching'):L('重连成功，已返回共同落脚点','Reconnected at the shared checkpoint'),2700)
 else if(n===1)info(kind==='solo'?L('踩住金印，切换到霜卫踩蓝印','Hold gold. Swap to Frost and hold blue'):
   L('一人倒下，两人同死。别落下队友。','One falls, both die. Stay together.'),2300)
 else info(two(n)+'　'+region(n)+' · '+title(n),1850)
}
let lastSave=''
function readSeat(key='cc3-seat'){
 try{
    const p=JSON.parse(sessionStorage.getItem(key))
    if(p&&/^[0-9]{5}$/.test(p.code)&&p.key)return p
 }catch{}
 return null
}
function remember(){
 if(!room)return
 const {stage,shards,falls,flight}=g?.state||{}
 const item=JSON.stringify({...room.auth,run,n:g?.map.n||selected,stage,shards,falls,flight})
 if(lastSave===item)return
 try{sessionStorage.setItem('cc3-seat',item);lastSave=item}catch{}
}
function forget(){
 try{sessionStorage.removeItem('cc3-seat')}catch{}
 lastSave=''
}
function restore(){
 const seat=readSeat()||readSeat('cc2-flight')
 show('restore',!!seat)
 if(!seat)return
 text('restore',L('回到房间 ','Resume room ')+seat.code)
 $('restore').onclick=()=>readSeat()?connect(seat.code):location.assign('./classic.html?room='+seat.code)
}
function home(notify=true){
 const link=room;room=null;link?.close(notify!==false);if(link&&notify!==false)forget();restore();pair=null;g=null;freeze='';run=0
 close();show('home');show('field',false);show('ggb-language');document.body.classList.remove('play');summary();music()
 if(location.search||location.hash)history.replaceState(null,'',location.pathname)
}
function pause(){
 if(!g||modal)return
 unlock()
 const primary=L('继续','Resume')
 card('pause',region(g.map.n)+' · '+title(g.map.n),
  (room?note(L('房间号　','Room ')+room.code+' · '+roleName(me)):'')+
  action('resume',primary,true)+(!me||!room?action('reset',L('两人回到落脚点','Reset both to checkpoint')):'')+
  action('howto',L('操作指南','How to play'))+action('expand',L('切换全屏','Toggle fullscreen'))+
  '<button id="end" class="secondary">'+(room?L('离开房间','Leave room'):L('返回选关','Main menu'))+'</button>')
 $('resume').onclick=close
 if($('reset'))$('reset').onclick=()=>{close();die(g)}
 $('howto').onclick=help
 $('end').onclick=()=>{
   if(!room)return home()
   card('confirm',L('离开房间？','Leave room?'),'<p>'+L('本次联机会结束，已解锁的关卡会保留。','This session will end. Unlocked levels stay on this device.')+'</p>'+action('stay',L('留下','Stay'),true)+action('quit',L('离开','Leave')))
   $('stay').onclick=close;$('quit').onclick=home
 }
 $('expand').onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
   catch{error(L('此浏览器请横屏游玩','Rotate your device for a wider view'))}
 }
}
$('pause').onclick=pause
function complete(){
 allClear=true
 const n=g.map.n,s=g.state,final=n===book.length
 save.marks[n]=(save.marks[n]||0)|s.shards
 save.unlocked=Math.max(save.unlocked,Math.min(n+1,book.length));selected=final?n:n+1;saveIt()
 const head=final?L('信已送达','Delivered'):rival(n)?L('信件送达 · ','Delivered · ')+region(n):L('誓约未断','Oath kept')
 card('win',head,'<p>'+two(n)+' · '+title(n)+'　'+bits(s.shards)+'</p>'+
 (rival(n)?'<p class="letter">'+letter(n)+'</p>':'')+
 note(L('共命失败 ','Shared deaths ')+s.falls+'　◆ '+tally()+' / 180')+
 (final?'<p>'+L('旧王城的钟声沉寂了三百年。你们把最后一封信送回钟楼时，灰烬里终于传来了回音。','For three centuries the old city lay silent. As you deliver the last letter to the belfry, a bell answers through the ash.')+'</p>':'')+
 (room&&!room.host?note(L('等待房主选择下一关','Waiting for the host')):
  (final?'':action('next',L('下一关 · ','Next · ')+title(n+1),true))+action('retry',L('重玩本关','Replay level')))+
  '<button class="secondary" id="homeBtn">'+L('返回主菜单','Main menu')+'</button>',false)
 if(room?.host){
   const winId=run
   for(const k of ['next','retry'])if($(k))$(k).disabled=true
   room.flush()
   setTimeout(()=>{if(winId===run&&modal==='win')for(const k of ['next','retry'])if($(k))$(k).disabled=false},2800)
 }
 $('homeBtn').onclick=home
 if($('next'))$('next').onclick=()=>launch(n+1,mode)
 if($('retry'))$('retry').onclick=()=>launch(n,mode)
}
function connectBox(code=''){
 card('join',L('加入共命房间','Join Soulbind'),'<form id="joinform"><input id="code" aria-label="'+L('五位房间号','Room code')+'" required placeholder="12345" maxlength="5" pattern="[0-9]{5}" inputmode="numeric" spellcheck="false" autocomplete="off">'+
 note(L('请输入五位联机码。直连会向对方显示网络地址，请只与信任的好友联机。','Enter a five-digit code. A direct connection can share IP addresses. Play with trusted friends.'))+
 '<button class="action primary" id="submit" type="submit">'+L('加入房间','Join room')+'</button></form>')
 $('code').value=code;$('code').oninput=()=>{$('code').value=$('code').value.normalize('NFKC').replace(/\D/g,'').slice(0,5)}
 $('joinform').onsubmit=e=>{e.preventDefault();connect($('code').value)}
 if(!code)$('code').focus()
}
$('join').onclick=()=>connectBox()
$('host').onclick=()=>{
 unlock()
 card('create',L('与好友共命','Play together'),'<p>'+two(selected)+' · '+title(selected)+'</p>'+
 note(L('把五位房间号发给好友。直连可能显示彼此的网络地址，只邀请信任的人。','Share the five-digit room code. Direct connections may expose IP addresses. Only invite trusted friends.'))+
 action('submit',L('创建房间','Create room'),true))
 $('submit').onclick=()=>connect()
}
async function connect(code){
 if(busy||room)return
 const saved=readSeat(),previous=code&&saved?.code===code?saved:null
 busy=true;unlock()
 if(!$('submit'))card('rejoin',L('回到房间','Resume room'),action('submit','…'),false)
 show('close',false);$('submit').disabled=true;text('submit',L('连接中…','Connecting…'))
 try{
   const link=await enter(code,previous)
   room=link;link.active=false
   let matched=null
   if(!previous)remember()
   card('waiting',link.host?L('等待好友加入','Waiting for friend'):L('正在加入','Joining'),
     '<b id="inviteCode">'+link.code+'</b>'+note(L('灰烬信使 · 五位联机码','Ashen Couriers · Room code'))+
     (link.host?action('copy',L('复制邀请链接','Copy invite link'),true):'')+action('cancel',L('取消','Cancel')),false)
   if($('copy'))$('copy').onclick=async()=>{
     const url=location.origin+location.pathname+'?room='+link.code
     try{await navigator.clipboard.writeText(url);text('copy',L('已复制','Copied'))}
     catch{const input=document.createElement('input');input.readOnly=true;input.value=url;input.style.cssText='font:14px system-ui;letter-spacing:0';$('copy').replaceWith(input);input.select()}
   }
   $('cancel').onclick=home
   link.run(()=>{
     if(!g)return {bond:2,edition:3,run:0}
     const packet=pair.packet(performance.now(),!!modal&&modal!=='win')
     if(!link.host)packet.finished=g.state.win
     return packet
   },data=>{
     if(room!==link)return
     if(data.bond!==2||data.edition!==3){
       home();error(L('游戏版本不同，请双方刷新页面','Version mismatch. Both players should refresh.'));return
     }
     link.active=true
     if(link.host&&!g){
       const n=previous?.n
       launch(Number.isInteger(n)&&n>0&&n<=60?n:selected,'online',Math.max(1,(previous?.run|0)+1),previous)
     }else if(link.host&&matched&&matched!==data.client&&!g.state.win){
       launch(g.map.n,'online',run+1,g.state)
     }
     matched=data.client
     if(!link.host&&data.run>run&&Number.isSafeInteger(data.run)&&Number.isInteger(data.n)&&data.n>=1&&data.n<=60&&data.world)launch(data.n,'online',data.run)
     if(link.host&&g.state.win&&data.run===run&&data.finished&&modal==='win'){
       for(const k of ['next','retry'])if($(k))$(k).disabled=false
     }
     const first=pair&&!pair.ready
     pair?.receive(data,performance.now(),link.ping)
     if(first&&!link.host&&pair.ready&&data.world?.s?.epoch===1&&g.t<.5){
       info(g.state.flight?L('重连成功，重新起飞','Reconnected. Relaunching'):L('重连成功，已返回共同落脚点','Reconnected at the shared checkpoint'),2700)
     }
   },msg=>{if(room===link){home(false);error(msg)}},()=>{})
 }catch(e){
   if(e.reason==='classic'){location.assign('./classic.html?room='+code);return}
   if(previous&&e.reason==='gone'){forget();restore()}
   if(room)home(false)
   else close()
   error(e instanceof TypeError?L('暂时连不上房间，请稍后重试','Connection failed. Please retry.'):e.message)
 }finally{busy=false}
}
function waiting(now){
 if(!room)return ''
 if(!pair?.ready)return L('等待双方就绪…','Waiting for both players…')
 if(room.away||pair.paused)return L('队友已暂停','Partner paused')
 if(room.stalled||now-room.lastRx>800)return L('网络不稳 · 已暂停','Connection lost · Paused')
 return ''
}
window.ggbIsPlaying=()=>!!g&&!modal&&!freeze&&!g.state.dead&&!g.state.win
function loop(now){
 if(!g){live=false;return}
 const dt=clamp((now-old)*.001,0,.09);old=now
 const wait=waiting(now)
 if(freeze!==wait){freeze=wait;release();acc=0;music()}
 if(!modal&&!freeze&&!document.hidden){
   music();acc+=dt
   while(acc>=fixed){
     acc-=fixed
     if(pair){
       if(!pair.ready)break
       pair.update(controls(me),now-acc*1000)
     }else advance(g,[controls(0),controls(1)])
   }
   if(!allClear&&g.state.win)complete()
 }
 if(!modal||!scene.cam||g.state.win&&!allClear){
   scene.draw(g,me,dt);hud()
 }
 if(g.state.win&&!allClear)complete()
 requestAnimationFrame(loop)
}
addEventListener('pagehide',()=>{if(room)home(false)})
summary();restore()
const params=new URLSearchParams(location.search),invite=params.get('room')?.toUpperCase()
const incoming=window.GGBRoom?.take('ashen-couriers')
if(incoming){connectBox(incoming);connect(incoming)}
else if(invite&&/^[0-9]{5}$/.test(invite)){
 connectBox(invite);history.replaceState(null,'',location.pathname)
}else if(params.get('mode')==='join')connectBox()
else if(params.get('practice')==='1')launch(1,'solo')
