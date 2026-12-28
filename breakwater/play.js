(()=>{
'use strict';
const $=id=>document.getElementById(id);
const cabinet=$('cabinet'),title=$('title'),veil=$('veil'),panel=$('panel'),touch=$('touch'),rotate=$('rotate'),util=$('utilities');
let saved={stage:0,hi:0,mute:false,arcade:false,auto:false,unlocked:0,won:false};
try{Object.assign(saved,JSON.parse(localStorage.getItem('ggb.breakwater.1')||'{}'))}catch(e){}
function keep(){try{localStorage.setItem('ggb.breakwater.1',JSON.stringify(saved))}catch(e){}}
const num=n=>String(n).padStart(2,'0'),keyset=new Set(),zones=Campaign.zones;
let game=null,mode='title',selection=0,panelIndex=0,backAction=null,visibleBtns=[],padEdge=0,accum=0,lastT=0;
let touchOn=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1,turned=false;
window.ggbIsPlaying=()=>mode==='play'&&!turned&&!!game&&!game.outcome;
const btns=[$('duo'),$('solo'),$('zones'),$('help')];
const padInputs=[0,0],taps=[0,0],touches=new Map();
const maps=[
 {KeyA:1,KeyD:2,KeyW:4,KeyS:8,KeyJ:16,KeyK:32,KeyL:64,KeyI:128,Space:32},
 {ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,Digit1:16,Digit2:32,Digit3:64,Digit0:128,Numpad1:16,Numpad2:32,Numpad3:64,Numpad0:128,Comma:16,Period:32,Slash:64,ShiftRight:128}
];
for(let i=0;i<32;i++){
  const mote=document.createElement('i'),w=(Math.random()*.22+.075).toFixed(2)+'cqw';
  mote.style.cssText='left:'+Math.random()*97+'%;width:'+w+';height:'+w+';animation-duration:'+(3+Math.random()*6)+'s;animation-delay:-'+Math.random()*9+'s';
  $('sparks').append(mote);
}
function applySound(){
  Sfx.mute(saved.mute);$('sound').innerHTML='<svg><use href="#'+(saved.mute?'mute':'volume')+'"/></svg>';
  $('sound').setAttribute('aria-label',saved.mute?'打开声音':'关闭声音');
}
function toggleSound(){saved.mute=!saved.mute;applySound();keep();Sfx.sound('move')}
const canFull=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
async function fullscreen(){
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else {let el=document.documentElement;await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)}
  }catch(e){}
}
$('sound').onclick=toggleSound;$('full').onclick=fullscreen;
$('pauseGame').onclick=()=>pause();$('goBack').onclick=()=>home();
function setMenu(n,beep=true){
  selection=(n+4)%4;
  btns.forEach((b,i)=>{b.classList.toggle('selected',i===selection);b.classList.toggle('chosen',i===selection)});
  if(beep)Sfx.sound('move');
}
function refresh(){
  $('record').textContent=String(saved.hi).padStart(6,'0');
  $('stageLabel').textContent='ST. '+num(saved.stage+1)+'   '+zones[saved.stage][0]+(saved.arcade?'  /  街机':'');
}
function clearKeys(){
  keyset.clear();touches.clear();taps.fill(0);
  for(let el of touch.children)el.releaseHeld?.();
  for(let el of touch.querySelectorAll('.pressed'))el.classList.remove('pressed');
  for(let el of touch.querySelectorAll('.stick b'))el.style.transform='';
}
function home(){
  if(game){saved.hi=Math.max(game.score,saved.hi);keep()}
  game=null;mode='title';turned=false;title.inert=false;clearKeys();refresh();setMenu(0,false);
  cabinet.classList.remove('playing');title.hidden=false;veil.hidden=true;panel.replaceChildren();rotate.hidden=true;
  touch.hidden=true;util.hidden=false;$('pauseGame').hidden=true;$('sound').hidden=false;$('full').hidden=!canFull;
  Sfx.music(false);backAction=null;
}
function play(){
  clearKeys();mode='play';title.hidden=true;veil.hidden=true;panel.replaceChildren();backAction=null;
  cabinet.classList.add('playing');util.hidden=false;$('pauseGame').hidden=false;$('sound').hidden=true;$('full').hidden=true;
  cabinet.classList.toggle('mobile',touchOn);touch.hidden=!touchOn;lastT=0;accum=0;
  Sfx.score(game);Render.draw(game);orient();
}
function start(count,stage=saved.stage,leg=0,score=0){
  saved.stage=stage;keep();
  game=new Run(stage,count,saved.arcade,leg,score);buildTouch();play();Sfx.sound('go');
}
function orient(){
  turned=mode==='play'&&innerHeight>innerWidth;
  rotate.hidden=!turned;
  if(mode==='play'){Sfx.music(!turned);if(turned)clearKeys();accum=lastT=0}
}
window.addEventListener('resize',orient);
function updatePanel(n,sound=true){
  panelIndex=(n+visibleBtns.length)%visibleBtns.length;
  visibleBtns.forEach((b,i)=>b.classList.toggle('active',i===panelIndex));
  if(sound)Sfx.sound('move');
}
function dialog(kicker,headline,html,actions,back,wide=false,idx=0){
  clearKeys();mode='panel';title.inert=true;touch.hidden=true;util.hidden=true;rotate.hidden=true;veil.hidden=false;backAction=back;
  panel.className=wide?'wide':'';
  panel.innerHTML='<div class="eyebrow">'+kicker+'</div><h2 id="panelTitle">'+headline+'</h2>'+html+'<div class="actions"></div>';
  for(let [text,fn] of actions){
    const b=document.createElement('button');b.textContent=text;b.onclick=()=>{Sfx.sound('move');fn()};panel.lastElementChild.append(b);
  }
  visibleBtns=Array.from(panel.querySelectorAll('button:not(:disabled)'));
  visibleBtns.forEach((b,i)=>b.onpointerenter=e=>{if(e.pointerType==='mouse'&&i!==panelIndex)updatePanel(i,false)});
  updatePanel(idx,false);
}
function guide(back=home){
  const cols=['玩家','方向','开火','跳跃','爆破','定点','1P','WASD','J','K','L','I','2P','方向键','1','2','3','0'];
  let grid='<div class="keys">'+cols.map((s,i)=>i<6?'<b>'+s+'</b>':'<span class="'+(i<12?'cyan':'orange')+'">'+s+'</span>').join('')+'</div>';
  let info='<p>按住开火连射，按住跳跃连跳。按住下方向键趴下，同时按跳跃键可穿过钢架。<br>按住定点键，用方向键原地瞄准。按 P 暂停。</p>'+
    '<p>两人轮流击中首领可增加 20% 伤害。靠近倒地的队友即可救援，每人每段一次。</p>'+
    '<p>手机双人自动开火，各用一侧摇杆。手柄用左摇杆移动，A 跳跃，X 开火，B 爆破，LB 定点。单手柄双人时手柄控制 2P。</p>';
  dialog('FIELD MANUAL','操作说明',grid+info, [['知道了',back]],back,true);
}
function chooseZone(){
  const grid=zones.map((z,i)=>'<button data-zone="'+i+'" '+(i>saved.unlocked?'disabled':'')+'><b>'+num(i+1)+'</b>'+z[0]+(i>saved.unlocked?'  · 锁':'')+'</button>').join('');
  dialog('SELECT SECTOR','选择战区','<div class="grid">'+grid+'</div><p>每个战区包含两段路线。击破关底首领后，下一战区会在本机解锁。</p>',
    [[saved.arcade?'难度 · 街机　每命 1 格装甲':'难度 · 突击　每命 3 格装甲',()=>{saved.arcade=!saved.arcade;keep();chooseZone();updatePanel(visibleBtns.length-2,false)}],['返回标题',home]],home,true,saved.stage);
  panel.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{saved.stage=+b.dataset.zone;keep();Sfx.sound('move');home()});
}
function pause(index=0){
  if(!game||game.outcome)return;
  Sfx.music(false);
  let opts=[['继续突击',play],['操作说明',()=>guide(()=>pause(1))],
   ['键盘 / 手柄自动开火　'+(saved.auto?'开':'关'),()=>{saved.auto=!saved.auto;keep();pause(2)}],
   ['声音　'+(saved.mute?'关':'开'),()=>{toggleSound();pause(3)}],
   ['重试本段',()=>start(game.count,game.stage,game.leg)],['返回标题',home]];
  dialog('PAUSED  /  ST. '+num(game.stage+1)+'-'+(game.leg+1),game.zone[0],
    '<p>'+game.count+' 人　·　'+(game.arcade?'街机':'突击')+'　·　得分 '+game.score+'</p>',opts,play);
}
function finish(){
  const won=game.outcome==='win',fail=game.outcome==='lost';
  saved.hi=Math.max(saved.hi,game.score);
  if(!fail){
    saved.unlocked=Math.max(saved.unlocked,Math.min(11,game.stage+1));
    saved.stage=won?0:game.stage+1;if(won)saved.won=true;
  }
  keep();Sfx.music(false);
  const headline=fail?'小队失联':won?'赤蚀消散':game.zone[0]+'  作战完成';
  const next=()=>start(game.count,game.stage+1,0,game.score);
  let content='<p>击破 '+game.kills+'　·　得分 '+game.score+'　·　用时 '+Math.floor(game.elapsed/60)+' 分 '+Math.floor(game.elapsed%60)+' 秒</p>';
  if(won)content+='<p>海底的潮核终于熄灭。十二座灯塔依次亮起，第一艘救援船驶进了外港。</p>';
  let options=fail?[['重试本段',()=>start(game.count,game.stage,game.leg)],['从本关开始',()=>start(game.count,game.stage)]]:
    won?[['再战一次',()=>start(game.count,0)]]:[['进入下一战区　'+zones[saved.stage][0],next]];
  dialog(fail?'MISSION FAILED':won?'MISSION COMPLETE':'SECTOR CLEAR',headline,content,[...options,['返回标题',home]],home);
}
btns[0].onclick=()=>start(2);btns[1].onclick=()=>start(1);btns[2].onclick=chooseZone;btns[3].onclick=()=>guide();
btns.forEach((b,i)=>b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&selection!==i)setMenu(i)}));
function nav(key){
  if(mode==='play'){
    if(key==='back'||key==='pause')pause();return;
  }
  if(mode==='title'){
    if(key==='next')setMenu(selection+1);
    if(key==='prev')setMenu(selection-1);
    if(key==='ok')btns[selection].click();
  }else{
    if(key==='back'||key==='pause'){if(backAction)backAction();return}
    if(key==='ok'){visibleBtns[panelIndex].click();return}
    if(key==='next'||key==='prev')updatePanel(panelIndex+(key==='next'?1:-1));
  }
}
const navigate={ArrowDown:'next',ArrowRight:'next',KeyS:'next',KeyD:'next',ArrowUp:'prev',ArrowLeft:'prev',KeyW:'prev',KeyA:'prev',KeyJ:'ok',Enter:'ok',Space:'ok',Escape:'back',KeyP:'pause'};
document.addEventListener('keydown',e=>{
  let k=e.code;if(e.target.closest?.('a')&&k==='Enter')return;if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(!(navigate[k]||maps[0][k]||maps[1][k]||k==='KeyM'||k==='KeyF'))return;
  e.preventDefault();if(e.repeat)return;Sfx.start();
  if(k==='KeyM'){toggleSound();return}
  if(k==='KeyF'&&canFull){fullscreen();return}
  if(mode!=='play'||k==='Escape'||k==='KeyP'){
    if(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&(!panel.contains(e.target)||e.target===visibleBtns[panelIndex])&&(!btns.includes(e.target)||e.target===btns[selection])&&(k==='Enter'||k==='Space'))e.target.click();
    else nav(navigate[k]);return;
  }
  keyset.add(k);for(let j=0;j<game.count;j++)taps[j]|=maps[j][k]||0;
});
document.addEventListener('keyup',e=>keyset.delete(e.code));
function idle(){
  clearKeys();if(mode==='play'&&!turned)pause();
}
window.addEventListener('blur',idle);document.addEventListener('visibilitychange',()=>{if(document.hidden)idle()});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
document.addEventListener('pointerdown',e=>{
  Sfx.start();
  if(!touchOn&&e.pointerType==='touch'){
    touchOn=true;cabinet.classList.add('mobile');if(mode==='play'){buildTouch();touch.hidden=false}
  }
},true);
function buildTouch(){
  touches.clear();touch.replaceChildren();touch.className=game.count===2?'pair':'single';
  for(let id=0;id<game.count;id++){
    for(let [kind,bit,label] of [['stick',0,''],['jump',32,'跳'],['bomb',64,'爆破'],['fire',16,'射击']]){
      if(kind==='fire'&&game.count===2)continue;
      const el=document.createElement('div');el.className=(bit?'action ':'')+kind+' p'+id;
      el.innerHTML=bit?label:'<i>▲</i><i>▶</i><i>▼</i><i>◀</i><b>'+(id+1)+'P</b>';
      touch.append(el);let hold=null;el.releaseHeld=()=>{hold=null};
      const stick=e=>{
        const r=el.getBoundingClientRect(),x=(e.clientX-r.x)/r.width-.5,y=(e.clientY-r.y)/r.height-.5;
        let n=Math.hypot(x,y),s=Math.min(.316,n)/(n||1);
        el.lastElementChild.style.transform='translate('+(s*x*r.width)+'px,'+(s*y*r.height)+'px)';
        const flags=n<.081?0:((abs(x)/n>.399?(x>0?2:1):0)|(abs(y)/n>.399?(y>0?8:4):0));
        touches.set(e.pointerId,{id,flags});
      };
      el.onpointerdown=e=>{
        e.preventDefault();if(hold!=null)return;
        hold=e.pointerId;el.setPointerCapture(hold);el.classList.add('pressed');
        if(bit){touches.set(hold,{id,flags:bit});taps[id]|=bit}else stick(e);
      };
      el.onpointermove=e=>{if(hold===e.pointerId&&!bit)stick(e)};
      el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
        if(hold!==e.pointerId)return;
        touches.delete(hold);hold=null;el.classList.remove('pressed');if(!bit)el.lastElementChild.style.transform='';
      };
    }
  }
}
function pads(){
  padInputs.fill(0);let edges=0;
  let list=[];try{list=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch(e){}
  for(let i=0;i<Math.min(2,list.length);i++){
    const g=list[i],key=n=>g.buttons[n]?.pressed,a=g.axes[0]||0,b=g.axes[1]||0;
    const dir=(a<-.37||key(14)?1:0)|(a>.37||key(15)?2:0)|(b<-.37||key(12)?4:0)|(b>.37||key(13)?8:0);
    let j=game?.count===2&&list.length===1?1:i;
    padInputs[j]=dir|(key(2)||key(7)?16:0)|(key(0)?32:0)|(key(1)?64:0)|(key(4)?128:0);
    edges|=dir|(key(0)?16:0)|(key(1)?32:0)|(key(9)?64:0);
  }
  const pressed=edges&~padEdge;padEdge=edges;
  if(!pressed)return;
  if(pressed&64){if(mode==='title')nav('ok');else nav('pause')}
  else if(mode!=='play'){
    if(pressed&16)nav('ok');else if(pressed&32)nav('back');else if(pressed&5)nav('prev');else if(pressed&10)nav('next');
  }
}
function gather(){
  const m=[0,0];
  for(let j=0;j<game.count;j++){
    m[j]=padInputs[j]|taps[j];taps[j]=0;
    for(let k of keyset)m[j]|=maps[j][k]||0;
    if(saved.auto||(touchOn&&game.count===2))m[j]|=16;
  }
  for(let v of touches.values())m[v.id]|=v.flags;
  return m;
}
const dt=1/120;
function frame(now){
  pads();
  if(mode==='play'&&!turned){
    const delta=lastT?clamp((now-lastT)/1000,0,.10):dt;lastT=now;accum+=delta;
    if(accum>=dt){
      const inputs=gather();
      while(accum>=dt&&!game.outcome){game.step(dt,inputs);accum-=dt}
      Sfx.score(game);Render.draw(game);if(game.outcome)finish();
    }
  }
  requestAnimationFrame(frame);
}
applySound();home();requestAnimationFrame(frame);
})();
