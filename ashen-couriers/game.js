const ggbT=globalThis.GGB?.t ?? (s=>s);
import {World} from './world.js';
import {fresh,step,goal} from './physics.js';
import {stages,count,clamp,progress} from './routes.js';
import {readSeat,storeSeat,forgetSeat} from './seat.js';
const arcadeServer=document.querySelector('meta[name="courier-server"]')?.content||'';
const $=id=>document.getElementById(id),show=(k,v=true)=>$(k).hidden=!v,txt=(k,v)=>{if($(k).textContent!==v)$(k).textContent=v};
let ctx=null,volume=true,beat=0,nextBeat=0;
const read=(k,local=false)=>{try{return JSON.parse((local?localStorage:sessionStorage).getItem('cc2-'+k))}catch{return null}};
const keep=(k,v,local=false)=>{try{(local?localStorage:sessionStorage).setItem('cc2-'+k,JSON.stringify(v))}catch{}};
function enableSound(){
 if(!volume)return;
 try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC()}if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
}
function note(freq,len=.25,amp=.065,delay=0,type="sine",end=0){
 if(!ctx||!volume||document.hidden||ctx.state!=='running')return;
 const start=ctx.currentTime+delay,g=ctx.createGain(),o=ctx.createOscillator();
 o.type=type;o.frequency.setValueAtTime(freq,start);
 if(end)o.frequency.exponentialRampToValueAtTime(end,start+len*.86);
 g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(amp,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+len);
 o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+len+.05)
}
function chord(a,step=.084,gain=.07){a.forEach((n,i)=>note(440*Math.pow(2,(n-69)/12),.48,gain,i*step))}
function music(){
 if(!ctx||ctx.currentTime<nextBeat||!session||level===7||!volume||document.hidden)return;
 const root=[38,34,31,33,38,41,34,33][Math.floor(beat/12)%8]-(level>=4?2:0);
 const f=440*Math.pow(2,(root-69)/12);
 nextBeat=ctx.currentTime+(level===6?.29:.462);
 if(beat%12===0){
  note(f,6.9,.058,0,'sine',f*.996);note(f*1.501,5.63,.027,.327,'triangle');
  note(f*.5,5.4,.074,.07,'sine');note(f*3.001,5.1,.014,1.1,'sine',f*3.02)
 }
 if(beat%6===3){
  const k=[1.5,1.19,1,1.122,1,1.19,1.122,.891][Math.floor(beat/6)%8];
  note(f*3*k,3.6,.019,0);note(f*6.03*k,2.14,.008,.04);
 }
 if(level>2&&beat%4===0){note(92,.85,.08,0,'sine',31);note(152,.19,.018,.07,'triangle',45)}
 beat++
}
volume=read('mute',true)!==true;$('sound').classList.toggle('off',!volume);
$('sound').onclick=()=>{
 volume=!volume;keep('mute',!volume,true);$('sound').classList.toggle('off',!volume);
 if(volume){enableSound();chord([72,76,79])}else if(ctx)ctx.suspend().catch(()=>{})
};
$('expand').onclick=async()=>{try{
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
 else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
 else toast(ggbT('横屏游玩视野更宽，可添加到主屏幕打开'))
}catch{toast(ggbT('当前浏览器不支持全屏，请横屏游玩'))}};
function fx(key,x,y,z){
 if(!world)return;
 switch(key){
 case 'jump':note(109,.213,.074,0,'triangle',51);note(682,.18,.011,.024,'sine',591);world.burst(x,y,z,1,4,.41);break;
 case 'gust':note(176,.67,.049,0,'triangle',407);note(352,.79,.035,.081,'sine',641);world.burst(x,y,z,3,20,1);break;
 case 'dash':note(344,.24,.05,0,'triangle',58);world.burst(x,y,z,2,19,.88);break;
 case 'save':chord([60,67,76],.07,.045);world.burst(x,y,z,0,6,.64);break;
 case 'land':note(127,.31,.082,0,'triangle',39);note(581,.22,.02,.015,'sine',447);world.burst(x,y,z,1,4,.32);break;
 case 'hit':note(182,.31,.086,0,'triangle',52);world.flash('#ffc6a6');world.burst(x,y,z,4);break;
 case 'back':chord([72,64,67],.08);world.burst(x,y,z,1,21);hud(ggbT('已回到落脚点'),1100);break;
 case 'ping':chord([81,88],.11);world.ages[role]=performance.now()+2050;world.burst(x,y,z,role+2,9);break;
 }
}
let toastId,hudId;
function toast(v,ms=2750){clearTimeout(toastId);txt('toast',v);show('toast');toastId=setTimeout(()=>show('toast',false),ms)}
function hud(v,ms=1950){clearTimeout(hudId);txt('message',v);$('message').classList.add('show');hudId=setTimeout(()=>$('message').classList.remove('show'),ms)}
let session=null,world,role=0,level=-1,players=[],flags=0,duo=false,total=0,peer=null,peerMs=0,peerAway=false;
let lastRemote=0,prevPing=0,targetStart=0,offset=0,rtt=0,seq=0,lastSync=0,round=0,modal='',busy=false,pollTimer=0,wasLost=false;
let pressed={},buttons={},stick={x:0,z:0},tick=performance.now(),rendering=false;
const online=()=>session&&level>=0&&level<=6;
function clearInput(){pressed={};buttons={};stick={x:0,z:0};$('nub').style.transform='none'}
function closeCard(){
 if(modal==='join'&&!session&&location.search)history.replaceState(null,'',location.pathname);
 if((modal==='win'&&level===7)||modal==='clear')return;
 modal='';show('curtain',false);clearInput();document.activeElement?.blur?.()
}
function card(name,title,html,canClose=true){
 clearInput();modal=name;txt('title',title);$('content').innerHTML=html;show('close',canClose);show('curtain');$('curtain').scrollTop=0;
}
$('close').onclick=closeCard;$('curtain').onclick=e=>{if(e.target===$('curtain'))closeCard()};
function guide(){
 enableSound();note(567);
 card('guide',ggbT('双人操作指南'),
 ggbT('<p>一人创建房间，把五位联机码发给朋友。另一人加入后，两位信使自动出发。</p>')+
 ggbT('<p class="callout"><b>烬卫 · 房主</b>　跳起后按 E 冲刺跨过宽沟，负责金色日印。</p>')+
 ggbT('<p class="callout blue"><b>霜卫 · 队友</b>　空中再跳一次，或按 E 高跳，负责蓝色月印。</p>')+
 ggbT('<p>WASD 或方向键移动，空格跳跃，F 呼叫，R 回到落脚点。手机横屏用摇杆和右侧按键。</p>')+
 ggbT('<p>两人到祭坛旁会合。残印可以顺路收集。最后一程共同驾驶翼艇。</p>')+
 ggbT('<button class="big yellow" id="got">知道了</button>'));
 $('got').onclick=closeCard;
}
$('help').onclick=$('helpbottom').onclick=guide;
function gameMenu(){
 if(!online())return;
 if(session.trial){
  card('menu',ggbT('首关试跑'),ggbT('<p>点切换按钮或按 Q 操作另一人。让烬卫和霜卫分别站上日印和月印，一起通过吊桥。</p><button class="big yellow" id="back">继续试跑</button><button class="big white" id="detail">操作指南</button><button class="link" id="leave">返回主菜单</button>'));
  $('back').onclick=closeCard;$('detail').onclick=guide;$('leave').onclick=()=>leave(false);return
 }
 card('menu',ggbT('旅程菜单'),ggbT('<p>联机码　<b>')+session.code+'</b> · '+(role?ggbT('霜卫'):ggbT('烬卫'))+'</p>'+
 ggbT('<p>联机世界仍在运行</p><button class="big yellow" id="back">继续游戏</button>')+
 ggbT('<button class="big white" id="invite2">复制邀请链接</button>')+
 ggbT('<button class="big white" id="checkpoint">回到落脚点</button>')+
 ggbT('<button class="link" id="detail">操作指南</button>　　 <button class="link danger" id="leave">离开房间</button>'));
 $('detail').onclick=guide;$('back').onclick=closeCard;$('invite2').onclick=share;
 if(level===6)show('checkpoint',false);
 else if(level>0){
  const restart=document.createElement('button');restart.className='link';restart.textContent=ggbT('回到本关起点');
  restart.onclick=()=>{players[role].cp=0;closeCard();buttons.reset=true};
  $('leave').after(document.createElement('br'),restart)
 }
 $('checkpoint').onclick=()=>{closeCard();buttons.reset=true};
 $('leave').onclick=()=>{
  card('quit',ggbT('确认离开？'),'<p>'+(role?ggbT('离开后，队友可邀请其他玩家加入。'):ggbT('你是房主。离开后本次旅程将结束，房间会关闭。'))+ggbT('</p><button class="big yellow" id="stay">留在房间</button><button class="link danger" id="quit">确认离开</button>'));
  $('stay').onclick=closeCard;$('quit').onclick=()=>leave()
 }
}
$('menu').onclick=gameMenu;
function win(){
 chord([60,64,67,72,76,79,84],.125);clearInput();
 let prev=read('best',true)||0;keep('best',Math.max(prev,total),true);
 card('win',ggbT('信已送达'),ggbT('<p>第六道封印碎裂，王城终于听见了回音。</p><p class="callout blue" style="text-align:center">共寻回 ')+total+ggbT(' / 18 枚残印</p>')+
 ggbT('<p>“钟声停了三百年。你们的信，终于到了。”</p>')+
 (role?ggbT('<p>等待房主开启下一次旅程</p>'):ggbT('<button class="big yellow" id="again">再度启程</button>'))+ggbT('<button class="link" id="done">返回主菜单</button>'),false);
 $('done').onclick=()=>leave();
 if(!role)$('again').onclick=async()=>{try{const s=await call({...session,op:'again'});if(s.level!==1)toast(ggbT('等队友重新加入后再出发'));else apply(s,true)}catch(e){toast(e.message)}}
}
function restoreButton(){
 const s=readSeat('cc2-flight');
 show('restore',!!s);if(s)txt('restore',ggbT('回到房间  ')+s.code);
 $('restore').onclick=()=>{if(s)connect('resume',s)};
}
function joinForm(code=''){
 card('join',ggbT('加入房间'),ggbT('<form id="entry"><p>输入朋友发来的五位联机码</p><input type="text" id="entrycode" placeholder="12345" aria-label="五位联机码" required inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="5"><p id="reason" role="alert" class="danger" hidden></p><button id="connect" type="submit" class="big yellow">进入房间</button></form>'));
 const box=$('entrycode');box.value=code;box.oninput=()=>{box.value=box.value.normalize('NFKC').replace(/\D/g,'').slice(0,5);show('reason',false)};
 $('entry').onsubmit=e=>{
  e.preventDefault();const c=box.value;
  if(!/^[0-9]{5}$/.test(c)){txt('reason',ggbT('联机码由五位数字组成'));show('reason');return}
  const prev=readSeat('cc2-flight',c);
  if(prev)connect('resume',prev);else connect('join',{code:c})
 };
 if(!code)box.focus()
}
$('host').onclick=()=>connect('new');$('join').onclick=()=>{enableSound();note(541);joinForm()};
async function copy(value,success){
 try{await navigator.clipboard.writeText(value);toast(success)}catch{
  card('copy',ggbT('复制给朋友'),ggbT('<p>长按或选中下方内容复制</p><input aria-label="邀请内容" id="manualcopy" readonly><button class="big yellow" id="copied">完成</button>'));
  $('manualcopy').value=value;$('manualcopy').select();$('copied').onclick=closeCard
 }
}
function share(){if(session)copy(location.origin+location.pathname+'?room='+session.code,ggbT('邀请链接已复制'))}
$('share').onclick=share;$('codecopy').onclick=()=>copy(session.code,ggbT('联机码已复制'));
async function call(data){
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),data.op==='sync'?4200:10000);
 try{
  const r=await fetch(arcadeServer+'/api/flight',{method:'POST',credentials:'omit',headers:{'Content-Type':arcadeServer?'text/plain':'application/json'},body:JSON.stringify(data),cache:'no-store',signal:abort.signal});
  const msg=await r.json();
  if(!r.ok||msg.error)throw Object.assign(new Error((msg.error?ggbT(msg.error):'')||ggbT('服务器暂时不可用')),{status:r.status});
  return msg
 }catch(e){if(e.status)throw e;throw new Error(ggbT('网络连接中断，请稍后再试'))}finally{clearTimeout(timeout)}
}
const newKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
// A delayed or lost response must not cost a seat. Use one key for the entire handshake.
async function openRoom(request){
 const start=Date.now(),backoff=[450,1150];
 for(let attempt=0;;attempt++){
  const sent=Date.now();
  try{
   const state=await call(request);
   return {state,elapsed:Date.now()-sent}
  }catch(e){
   if((e.status&&e.status<500)||attempt>=backoff.length||Date.now()-start>6500)throw e;
   await new Promise(resolve=>setTimeout(resolve,backoff[attempt]))
  }
 }
}
async function connect(op,prev={}){
 if(busy||session)return;enableSound();chord([45,52],.11,.064);busy=true;
 $('host').disabled=$('join').disabled=$('restore').disabled=true;
 const start=$('host').innerHTML;
 if(op==='new')txt('host',ggbT('创建中…'));
 if($('connect')){$('connect').disabled=true;txt('connect',ggbT('连接中…'))}
 const key=prev?.key||newKey();
 try{
  const {state:s,elapsed}=await openRoom({op,key,code:prev?.code});rtt=elapsed;offset=s.now-Date.now()+rtt*.5;
  if(!world)world=new World();
  session={code:s.code,key,role:s.role};role=s.role;level=-1;peer=null;lastRemote=0;seq=Date.now()*100;prevPing=0;peerAway=false;wasLost=false;
  storeSeat('cc2-flight',JSON.stringify(session));round++;lastSync=performance.now();closeCard();
  if(location.search)history.replaceState(null,'',location.pathname);
  $('root').dataset.mode='game';show('cover',false);show('field');show('menu');txt('code',s.code);
  apply(s,true);schedule(50);tick=performance.now();if(!rendering){rendering=true;requestAnimationFrame(frame)}
 }catch(e){
  if(session)leave(false);
  if(op==='resume'&&[403,404,409,410].includes(e.status)){forgetSeat('cc2-flight',prev);restoreButton()}
  if($('reason')&&modal==='join'){txt('reason',e.message);show('reason')}else toast(e.status?e.message:e.message===ggbT('网络连接中断，请稍后再试')?e.message:ggbT('无法载入游戏，请刷新重试'),4300);
  console.warn('connect',e.message)
 }finally{
  busy=false;$('host').innerHTML=start;$('host').disabled=$('join').disabled=$('restore').disabled=false;
  if($('connect')){$('connect').disabled=false;txt('connect',ggbT('进入房间'))}
 }
}
// The short practice scene uses the same physics and art, without claiming an online seat.
function trial(){
 if(session||busy)return;
 try{
  enableSound();if(!world)world=new World();
  const now=Date.now();
  session={trial:true};level=-1;role=0;offset=0;peer=null;round++;lastSync=tick=performance.now();
  closeCard();$('root').dataset.mode='game';show('cover',false);show('field');show('menu');show('status',false);show('swap');show('ping',false);
  apply({level:1,flags:0,total:0,start:now,now,duo:true,players:[null,null],seen:[now,now]},true);
  switchTrial(0);
  if(location.search)history.replaceState(null,'',location.pathname);
  if(!rendering){rendering=true;requestAnimationFrame(frame)}
 }catch(e){leave(false);toast(ggbT('首关加载失败，请刷新页面重试'));console.warn(e)}
}
function switchTrial(next){
 if(!session?.trial||modal)return;
 clearInput();role=next;
 $('swap').innerHTML=ggbT('<kbd>Q</kbd>切换到')+(role?ggbT('烬卫'):ggbT('霜卫'));
 $('power').style.background=role?'#2d465bd9':'#6f411eda';
 txt('powertxt',role?ggbT('高跳'):ggbT('冲刺'));
 $('keys').innerHTML=ggbT('<kbd>WASD</kbd>移动 <kbd>空格</kbd>跳跃 <kbd>E</kbd>')+(role?ggbT('高跳'):ggbT('冲刺'))+ggbT(' <kbd>R</kbd>复位');
 hud(ggbT('试跑　·　当前操控')+(role?ggbT('霜卫'):ggbT('烬卫')),1300);chord(role?[55,62]:[50,57],.095,.043)
}
$('trial').onclick=trial;$('swap').onclick=()=>switchTrial(1-role)
function leave(tell=true){
 const old=session;session=null;level=-1;round++;clearTimeout(pollTimer);clearInput();modal='';closeCard();show('field',false);show('menu',false);show('cover');$('root').dataset.mode='home';
 show('status');show('ping');show('swap',false);
 if(tell)forgetSeat('cc2-flight',old);
 restoreButton();
 if(tell&&old&&!old.trial)call({...old,op:'leave'}).catch(()=>{})
}
function clock(){return (Date.now()+offset-targetStart)/1000}
function apply(s,init=false){
 const prev=level;const swap=s.level!==level||s.start!==targetStart;
 if(swap){
  level=s.level;targetStart=s.start;flags=s.flags;total=s.total;peer=null;lastRemote=0;prevPing=0;clearInput();peerAway=false;
  if(modal){modal='';closeCard()}
  if(level===7){win();return}
  const scene=stages[level];world.init(level);world.flash('#27221e');
  players=[0,1].map(i=>{
    const pl=s.players[i],a=fresh(i,level,pl?.cp||0);
    if(init&&pl&&pl.y>=-.1){Object.assign(a,pl);a.ground=a.cp||0;a.grace=pl.g?.13:0}
    return a
  });
  txt('number',level?'0'+level:'✦');txt('area',scene.name);
  show('objective',level>0);show('stage');
  $('power').style.background=role?'#2d465bd9':'#6f411eda';txt('powertxt',level===6?ggbT('呼叫'):role?ggbT('高跳'):ggbT('冲刺'));
  show('jump',level!==6);show('power',level!==6);
  $('keys').innerHTML=level===6?(role?ggbT('<kbd>W S</kbd>升降'):ggbT('<kbd>A D</kbd>左右'))+ggbT('<kbd>F</kbd>呼叫'):ggbT('<kbd>WASD</kbd>移动 <kbd>空格</kbd>跳跃 <kbd>E</kbd>')+(role?ggbT('高跳'):ggbT('冲刺'))+ggbT(' <kbd>F</kbd>呼叫 <kbd>R</kbd>复位');
  if(level>0){
    hud((prev>0&&!init?ggbT('信已送达　'):'')+scene.name+ggbT('　·　你是')+(role?ggbT('霜卫'):ggbT('烬卫')),2400);
    chord([38,45,50,57,65],.18,.038)
  }else{hud(ggbT('等待时可以自由练习，好友加入后自动出发'),3600)}
 }
 if(level===7)return;
 if(!swap&&s.flags!==flags){
  if(count(s.flags)>count(flags)){chord(level===6?[67,72,76,81,84]:[79,84,88],.072);if(level===6)hud(ggbT('击碎封印　')+count(s.flags)+' / 3',1500)}
  if((s.flags&3)!==(flags&3)){chord([43,50,55,62],.152,.064);if((s.flags&3)===3)hud(ggbT('封印已解开'),1500)}
 }
 flags=s.flags;total=s.total;duo=s.duo;
 if(level===0)txt('letters',ggbT('自由练习'));
 else if(swap||$('letters').dataset.f!==String(s.flags)){
  const icon=$('mailtarget').innerHTML;
  $('letters').innerHTML=[4,8,16].map(k=>'<span class="'+((s.flags&k)?'lit':'empty')+'">'+icon+'</span>').join('');
  $('letters').dataset.f=String(s.flags)
 }
 const mate=1-role,remote=s.players[mate];
 let inactive=!s.duo||s.now-s.seen[mate]>6800;
 if(s.duo&&remote&&remote.seq!==lastRemote){
  if(lastRemote&&remote.ping!==prevPing){
   world.ages[mate]=performance.now()+2200;world.burst(remote.x,remote.y+.4,remote.z,2+mate);chord([83,88],.109);hud(ggbT('队友在呼叫你'),1300)
  }
  prevPing=remote.ping;lastRemote=remote.seq;
  if(!peer||Math.hypot(remote.x-players[mate].x,remote.z-players[mate].z)>6.3)Object.assign(players[mate],remote);
  peer=remote;peerMs=performance.now()
 }
 if(level>0&&inactive&&!peerAway)hud(ggbT('队友连接中断，等待重连…'),3500);
 if(level>0&&!inactive&&peerAway)hud(ggbT('队友已回来'),1600);
 peerAway=inactive;
 show('room',!s.duo||inactive);if(inactive)document.querySelector('.wait').lastChild.textContent=level&&s.duo?ggbT('等待队友重连'):ggbT('等待好友加入');
 show('objective',level>0&&!inactive);
}
const compact=(p)=>{const r=n=>Math.round(n*1000)/1000;return{x:r(p.x),y:r(p.y),z:r(p.z),u:r(p.u),v:r(p.v),w:r(p.w),angle:r(p.angle),g:p.g,skill:p.skill,
 cp:p.cp,pose:p.pose|0,ping:p.ping,seq:++seq}};
function schedule(delay){clearTimeout(pollTimer);pollTimer=setTimeout(sync,delay)}
async function sync(){
 if(!session)return;
 const n=round,ts=Date.now(),before=performance.now(),oldLevel=level;
 try{
  const p=players[role]||fresh(role,0);
  const s=await call({...session,op:'sync',level,player:compact(p)});
  if(!session||n!==round)return;
  if(oldLevel!==level){schedule(40);return}
  const sample=Date.now()-ts;
  rtt=Math.round(.76*rtt+.24*sample);
  const measured=s.now-Date.now()+sample/2;
  if(Math.abs(offset-measured)>1850)offset=measured;else if(sample<rtt*1.55+70)offset+=.14*(measured-offset);
  lastSync=performance.now();apply(s);
  if(wasLost){wasLost=false;hud(ggbT('已恢复连接'),1150)}
  txt('latency',rtt+' ms');
  const resting=players.every(a=>a.g&&Math.abs(a.u)+Math.abs(a.w)<.02&&!a.skill);
  const delay=level===0?878:level===7?1750:document.hidden?925:level===6?95:peerAway?610:resting?222:110;
  schedule(Math.max(18,delay-(performance.now()-before)))
 }catch(e){
  if(n!==round||!session)return;
  if([403,404,409,410].includes(e.status)){forgetSeat('cc2-flight',session);leave(false);toast(e.message,4200);return}
  wasLost=true;txt('latency',ggbT('正在重连…'));schedule(820)
 }
}
function interpolate(dt){
 if(!peer||!duo)return;
 const p=players[1-role],d=Math.min(.134,(performance.now()-peerMs)*.001),k=1-Math.exp(-dt*18);
 const ahead=peer.g?d*.69:d;
 const v={x:peer.x+peer.u*ahead,y:peer.y+(level===6?-peer.w*d:peer.g?0:peer.v*d-12*d*d),z:peer.z+(level===6?0:peer.w*ahead)};
 for(let key of ['x','y','z'])p[key]+=(v[key]-p[key])*k;
 const dif=peer.angle-p.angle;p.angle+=Math.atan2(Math.sin(dif),Math.cos(dif))*k;
 for(let key of ['u','v','w','g','skill','pose','ping'])p[key]=peer[key]
}
const btns={Space:'jump',KeyE:'skill',ShiftLeft:'skill',KeyF:'ping',KeyR:'reset'};
addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  e.preventDefault();if(!e.repeat){if(modal)closeCard();else if(online())gameMenu()}return
 }
 if(!online()||modal||e.ctrlKey||e.metaKey||e.altKey)return;
 if(session.trial&&e.code==='KeyQ'){e.preventDefault();if(!e.repeat)switchTrial(1-role);return}
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft',...Object.keys(btns)].includes(e.code)){
  e.preventDefault();pressed[e.code]=true;
  if(!e.repeat&&btns[e.code])buttons[btns[e.code]]=true
 }
});
addEventListener('keyup',e=>{pressed[e.code]=false});
addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{
 clearInput();tick=performance.now();if(!document.hidden&&session)enableSound()
});
for(let [k,b]of [['jump','jump'],['power','skill'],['ping','ping']]){
 $(k).onpointerdown=e=>{e.preventDefault();buttons[b]=true;enableSound()};
}
let pointer=null;
const joy=$('joystick');
function drag(e){
 if(e.pointerId!==pointer)return;
 e.preventDefault();const r=joy.getBoundingClientRect(),px=e.clientX-r.left-r.width*.5,pz=e.clientY-r.top-r.height*.5;
 const mag=Math.hypot(px,pz),max=r.width*.335;
 if(mag<3)stick={x:0,z:0};else stick={x:px/Math.max(max,mag),z:pz/Math.max(max,mag)};
 $('nub').style.transform='translate('+stick.x*max+'px,'+stick.z*max+'px)'
}
joy.onpointerdown=e=>{if(pointer!==null)return;pointer=e.pointerId;joy.setPointerCapture(pointer);drag(e)};
joy.onpointermove=drag;joy.onpointercancel=joy.onlostpointercapture=joy.onpointerup=e=>{if(pointer===e.pointerId){pointer=null;stick={x:0,z:0};$('nub').style.transform='none'}};
function controls(){
 let x=Number(!!(pressed.KeyD||pressed.ArrowRight))-Number(!!(pressed.KeyA||pressed.ArrowLeft))+stick.x;
 let z=Number(!!(pressed.KeyS||pressed.ArrowDown))-Number(!!(pressed.KeyW||pressed.ArrowUp))+stick.z;
 let norm=Math.max(1,Math.hypot(x,z));let keys={x:x/norm,z:z/norm,...buttons};buttons={};return keys
}
window.ggbIsPlaying = () => !!(online() && world && level>0 && !modal && !peerAway && clock()>=0 && (session.trial || performance.now()-lastSync<4600));
function frame(now){
 if(!session){rendering=false;return}
 let dt=clamp((now-tick)*.001,.001,.089);tick=now;
 if(online()&&world){
  const t=level?clock():now*.001;
  if(session.trial)lastSync=now;
  if(now-lastSync>2850)txt('latency',ggbT('正在重连…'));
  const input=controls(),steps=Math.ceil(dt*110),move={x:input.x,z:input.z};
  const canPlay=t>=0&&now-lastSync<4600;
  if(canPlay)for(let j=0;j<steps;j++)step(players[role],role,level,flags,t-dt+(j+1)*dt/steps,dt/steps,j?move:input,fx);
  if(session.trial){
   const other=1-role;
   for(let j=0;j<steps;j++)step(players[other],other,1,flags,t-dt+(j+1)*dt/steps,dt/steps,{x:0,z:0},()=>{});
   const r=progress(1,flags,...players,t);
   if((flags&3)!==(r.flags&3)){hud(ggbT('封印已解开'),1500);chord([43,50,55,62])}
   if(flags!==r.flags){
    if(count(flags)!==count(r.flags))chord([79,84,88],.072);
    const icon=$('mailtarget').innerHTML;
    $('letters').innerHTML=[4,8,16].map(k=>'<span class="'+((r.flags&k)?'lit':'empty')+'">'+icon+'</span>').join('')
   }
   flags=r.flags;
   if(r.done&&!modal){
    card('clear',ggbT('首关已通过'),ggbT('<p>寻回 ')+count(flags)+ggbT(' / 3 枚残印。邀请朋友，联机继续六关旅程。</p><button class="big yellow" id="home">返回主菜单</button>'),false);
    $('home').onclick=()=>leave(false)
   }
  }else interpolate(dt);
  music();
  txt('objective',level===6?(role?ggbT('霜卫控制升降'):ggbT('烬卫控制左右'))+ggbT('，对准虚线圆穿过金环　')+count(flags)+'/3':goal(level,flags,players,t));
  world.draw(level,flags,players,role,Math.max(0,t),dt,duo)
 }
 requestAnimationFrame(frame)
}
function init(){
 $('root').dataset.ready='yes';
 for(let j=0;j<56;j++){
  let e=document.createElement('i');let s=.9+Math.random()*2.6;
  e.style.cssText='left:'+Math.random()*99+'%;top:'+Math.random()*93+'%;width:'+s+'px;height:'+(s*1.4)+'px;animation-delay:-'+(Math.random()*9)+'s;animation-duration:'+(4.4+Math.random()*5)+'s';
  $('glints').append(e)
 }
 const q=new URLSearchParams(location.search).get('room')?.toUpperCase();
 restoreButton();const incoming=window.GGBRoom?.take('classic');
 if(incoming){joinForm(incoming);$('entry').requestSubmit()}
 else if(q&&/^[0-9]{5}$/.test(q))joinForm(q);
 else if(new URLSearchParams(location.search).get('mode')==='join')joinForm();
 else if(new URLSearchParams(location.search).get('practice')==='1')trial();
}
init();
