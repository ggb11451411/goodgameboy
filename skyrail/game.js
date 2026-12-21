(()=>{
'use strict'
const $=id=>document.getElementById(id),audio=window.railAudio,view=$('view'),fx=$('fx'),ctx=fx.getContext('2d'),
 int=v=>Math.floor(v).toLocaleString('en-US'),icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>',
 text=(id,val)=>{const el=$(id);if(el.textContent!==String(val))el.textContent=String(val)};
const key='skyrail.save.v1';
const profile={coins:0,earned:0,record:0,distance:0,skin:0,owns:[0],runs:0,claimed:[],music:true,sfx:true,shake:!matchMedia('(prefers-reduced-motion: reduce)').matches,hd:true,english:false,mute:false,dodges:0,roofs:0,turns:0,items:0,total:0};
let canSave=true;
try{let saved=JSON.parse(localStorage.getItem(key)||'null');if(saved)Object.assign(profile,saved)}catch(e){canSave=false}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(profile))}catch(e){canSave=false}}
const tr=(cn,en)=>profile.english?en:cn, touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const items={
 shield:['护盾','Shield','#56e7ff'],boost:['飞行冲刺','Jet dash','#ff8252'],magnet:['磁铁','Magnet','#ff4265'],double:['双倍奖励','Double','#b986ff'],inv:['无敌','Immune','#ffd722']
};
const tasks=[
 ['distance',120,35,'单局跑过 120 米','Run 120 m in one go'],
 ['earned',80,60,'累计收集 80 枚金币','Collect 80 coins'],
 ['roofs',4,75,'登上 4 次车顶','Reach 4 train roofs'],
 ['dodges',15,90,'跳跃或下滑穿过 15 道路障','Clear 15 hurdles or signs'],
 ['turns',3,110,'通过 3 个岔路口','Pass 3 junctions'],
 ['items',20,150,'拾取 20 个道具','Grab 20 power-ups'],
 ['distance',1000,200,'单局跑过 1,000 米','Run 1,000 m in one go'],
 ['total',8000,300,'累计奔跑 8,000 米','Run 8,000 m total'],
 ['record',20000,400,'单局拿到 20,000 分','Score 20,000 points']
];
let world,run,phase='menu',modal='',backTo='',age=0,clock=0,crash=0,impact=0,
 before=0,paid={},flashTime=0,badgeEnd=0,boosterKey='',pointers=new Map(),particles=[],snackId,
 lastTime=performance.now(),lastDraw=0,resize=true,nextKilometer=500,preview=profile.skin;
const ready=(a,i)=>profile[a[0]]>=a[1]&&!profile.claimed.includes(i);
function sound(){
 audio.configure(profile.music&&!profile.mute,profile.sfx&&!profile.mute);
 $('volume').innerHTML=icon(profile.mute||(!profile.sfx&&!profile.music)?'mute':'sound')
}
function labels(){
 document.documentElement.lang=tr('zh-CN','en');
 document.title=tr('云轨疾驰 · SKYRAIL','Skyrail')+' | Good Game Boy';
 const back=tr('返回游戏大厅','Back to arcade');
 $('arcade').setAttribute('aria-label',back);$('arcade').title=back;
 view.setAttribute('aria-label',tr('云轨疾驰 3D','Skyrail 3D'));
 text('playText',tr('开始跑酷','PLAY'));text('taskText',tr('任务','Missions'));text('outfitText',tr('装扮','Outfits'));
 $('hint').innerHTML='<strong>?</strong><span>'+(touch?tr('滑动操作 · 玩法说明','Swipe to move · How to play'):tr('方向键 / WASD 操作','Arrow keys / WASD'))+'</span>';
 for(let [id,a,b] of [['volume','声音','Sound'],['prefs','设置','Settings'],['hold','暂停','Pause'],['hint','玩法说明','How to play']])$(id).setAttribute('aria-label',tr(a,b));
 text('record',int(profile.record));text('wallet',int(profile.coins));$('bell').hidden=!tasks.some(ready);
 $('record').parentElement.title=tr('最高分','Best score');$('wallet').parentElement.title=tr('金币','Coins');sound()
}
function snack(a,b){
 clearTimeout(snackId);$('snack').hidden=false;text('snack',tr(a,b));snackId=setTimeout(()=>$('snack').hidden=true,1600)
}
function unlock(){audio.unlock()}
function tap(){unlock();audio.fx('click')}
function hidePanel(){
 if(modal==='store')world.skin(profile.skin);
 $('pop').hidden=true;modal='';$('menu').inert=$('hud').inert=false;$('panel').innerHTML='';
}
function modalPanel(name,title,body,close=true){
 modal=name;let p=$('panel'),old=p.scrollTop;
 p.innerHTML='<h2>'+title+'</h2>'+(close?'<button class="close" aria-label="'+tr('关闭','Close')+'" data-op="close">'+icon('x')+'</button>':'')+body;
 $('pop').hidden=false;$('menu').inert=$('hud').inert=true;
 p.scrollTop=old;
}
const button=(action,name,cls='action')=>'<button class="'+cls+'" data-op="'+action+'">'+name+'</button>';
const arcadeLink=()=>'<a href="/" class="arcade-back">'+tr('返回游戏大厅','Back to arcade')+'</a>';
const currency=v=>'<span class="spend">'+icon('coin')+int(v)+'</span>';
function settings(){
 const row=(k,cn,en)=>'<div class="row">'+tr(cn,en)+button(k,profile[k]?tr('开','On'):tr('关','Off'),'pill'+(profile[k]?' on':''))+'</div>';
 modalPanel('settings',tr('设置','Settings'),
 '<div class="row">语言 / Language'+button('english',tr('中文','English'),'pill blue')+'</div>'+
 row('music','背景音乐','Music')+row('sfx','游戏音效','Sound effects')+row('hd','高清画面','High resolution')+row('shake','镜头晃动','Camera motion')+
 '<div class="row">'+tr('最远距离','Longest run')+'<b>'+int(profile.distance)+' m</b></div>'+
 button('help',tr('玩法说明','How to play'),'action blue')+
 (!canSave?'<p>'+tr('此浏览器无法保存进度','Saving is unavailable in this browser')+'</p>':''))
}
function help(){
 const row=(a,b,c)=>'<div class="row"><span>'+tr(a,b)+'</span><b>'+c+'</b></div>';
 modalPanel('help',tr('玩法说明','How to play'),
 row('左右换道','Change lanes','← → · A D')+row('上滑跳跃','Jump','↑ · W · '+tr('空格','Space'))+row('下滑或快速落地','Slide / dive','↓ · S')+row('暂停','Pause','Esc · P')+
 '<p>'+tr('橙色路障跳过去，蓝色横梁下滑穿过。列车和货箱要绕开，遇到斜坡可以跑上车顶。','Jump orange barriers and slide under blue signs. Dodge trains and crates. Take ramps to reach the roofs.')+'</p>'+
 '<p>'+tr('岔路口提前选边。左路走车顶，送磁铁。右路练跳滑，送双倍奖励。中间封路。','Pick a side at a fork. Left gives a magnet and rooftop routes. Right gives double rewards and hurdles. The middle is closed.')+'</p>'+
 '<p>'+tr('连捡 12 枚金币提高一档分数倍率，最高 5 倍。每局可花 25 枚金币复活一次。','Every 12 consecutive coins raises your score multiplier, up to ×5. Revive once per run for 25 coins.')+'</p>'+
 button('close',tr('知道了','Got it')))
}
function challenges(){
 const rows=tasks.map((a,i)=>{
  const [key,n,pr,cn,en]=a,count=Math.min(profile[key],n),done=profile.claimed.includes(i),active=ready(a,i);
  return '<div class="row"><div class="task">'+tr(cn,en)+'<small>'+int(count)+' / '+int(n)+'</small><div class="trail"><div style="width:'+count/n*100+'%"></div></div></div>'+
    (done?'<span>'+tr('已领取','Claimed')+'</span>':active?button('claim'+i,tr('领 ','Get ')+currency(pr),'pill on'):currency(pr))+'</div>'
 }).join('');
 modalPanel('tasks',tr('任务','Missions'),rows)
}
const suits=[['日光黄','Sunrise',0,'#ffbf23'],['海盐青','Lagoon',150,'#14d5bd'],['极速红','Rocket',380,'#ff4332'],['极光紫','Aurora',800,'#ae7dff']];
function store(){
 const rows=suits.map(([cn,en,price,col],i)=>{
  const has=profile.owns.includes(i),on=i===profile.skin;
  return '<div class="row"><button class="palette" data-op="preview'+i+'"><svg style="filter:drop-shadow(0 1px #112d50)" viewBox="0 0 64 64"><path fill="'+col+'" stroke="#1c335a" stroke-width="3" d="M21 6L7 14L1 31L14 37L17 31L15 55Q32 60 49 55L47 31L50 37L63 31L57 14L43 6Q32 17 21 6Z"/><path fill="#15325a" d="M17 7Q32 15 47 7L40 15L32 21L24 15M23 24L28 24L32 30L36 24L41 24L32 36Z"/></svg>'+tr(cn,en)+'</button>'+
  (on?'<span>'+tr('已穿戴','Equipped')+'</span>':button('skin'+i,has?tr('穿戴','Equip'):currency(price),'pill '+(has?'blue':'on')))+'</div>'
 }).join('');
 modalPanel('store',tr('装扮','Outfits'),currency(profile.coins)+rows+'<p>'+tr('点服装可试穿','Tap an outfit to preview')+'</p>')
}
function previewSuit(i){
 hidePanel();world.skin(i);modal='preview';$('menu').hidden=true;
 const el=document.createElement('div');el.id='try';el.innerHTML=button('back',tr('返回装扮','Back to outfits'),'action');document.body.appendChild(el);el.querySelector('button').onclick=()=>{tap();closeModal()}
}
function closeModal(){
 if(modal==='preview'){$('try').remove();world.skin(profile.skin);$('menu').hidden=false;store();return}
 if(modal==='result')return;
 if(modal==='help'&&backTo==='settings'){backTo='';settings();return}
 if(modal==='settings'&&phase==='pause'){pausePanel();return}
 if(modal==='pause'){resume();return}
 backTo='';hidePanel()
}
function commit(){
 const add=(p,v)=>{const n=Math.floor(v);profile[p]+=Math.max(0,n-(paid[p]||0));paid[p]=n};
 add('coins',run.coins);add('earned',run.coins);add('total',run.d);
 for(let k of ['roofs','items','turns','dodges'])add(k,run[k]);
 profile.record=Math.max(profile.record,Math.floor(run.score));profile.distance=Math.max(profile.distance,Math.floor(run.d));save()
}
function resetFx(){
 ctx.clearRect(0,0,fx.width,fx.height);impact=crash=flashTime=0;particles=[];badgeEnd=0;text('badges','');text('prompt','');$('boosts').innerHTML='';boosterKey='';pointers.clear();
}
function home(){
 if(phase==='pause')commit();
 hidePanel();phase='menu';resetFx();$('menu').hidden=false;$('hud').hidden=true;audio.mode('menu');labels();
 world.skin(profile.skin);run=new RailRun(0);age=0;clock=0;resize=true
}
function start(){
 unlock();if(phase==='pause')commit();
 hidePanel();resetFx();$('menu').hidden=true;$('hud').hidden=false;$('snack').hidden=true;
 before=profile.record;paid={};nextKilometer=500;run=new RailRun((Date.now()^Math.random()*4294967295)>>>0,event);
 if(profile.distance>=300&&profile.runs>1)run.remix();
 age=clock=0;profile.runs++;phase='play';audio.mode('play');audio.fx('start');lastTime=performance.now();hud();resize=true
}
function pause(){
 if(phase!=='play'&&phase!=='count')return;
 pointers.clear();phase='pause';audio.mode('pause');commit();pausePanel()
}
function pausePanel(){
 modalPanel('pause',tr('已暂停','Paused'),
 '<div class="stats"><span>'+int(run.d)+' m</span>'+currency(run.coins)+'<span>'+int(run.score)+tr(' 分',' pts')+'</span></div><div class="group">'+button('resume',icon('play')+tr('继续奔跑','Resume'))+button('restart',tr('重新开始','Restart'),'action alt')+button('prefs',tr('设置','Settings'),'action alt')+button('home',tr('返回主界面','Main menu'),'link')+arcadeLink()+'</div>',false)
}
function resume(){
 unlock();hidePanel();resetFx();phase='count';age=0;lastTime=performance.now();resize=true
}
function result(){
 commit();phase='dead';
 const messages={train:['提前换道，或沿斜坡跑上车顶','Switch lanes early or take a ramp.'],jump:['上滑跳过橙色路障','Jump over the orange barrier.'],duck:['下滑穿过蓝色横梁','Slide under the blue sign.'],gate:['岔路口要走左道或右道','Pick a side before the fork.'],ramp:['从斜坡正面跑上车顶','Enter at the foot of the ramp.'],block:['提前换道，避开货箱','Switch lanes to avoid crates.']};
 let [cn,en]=messages[run.crash]||messages.block;
 let revived=!run.revived&&profile.coins>=25;
 modalPanel('result',run.score>before+1?tr('新纪录！','New record!'):tr('本局结束','Run over'),
  '<div class="endnum"><strong>'+int(run.score)+'</strong><small>'+int(run.d)+' m '+currency(run.coins)+'<span>'+tr('最佳 ','Best ')+int(profile.record)+'</span></small></div>'+
  '<p>'+tr(cn,en)+'</p><div class="group">'+button('start',icon('play')+tr('再跑一次','Run again'))+
  (revived?button('revive',tr('复活','Revive')+currency(25),'action blue'):'')+button('home',tr('返回主界面','Main menu'),'action alt')+arcadeLink()+'</div>',false)
}
$('panel').addEventListener('click',e=>{
 const op=e.target.closest('[data-op]')?.dataset.op;if(!op)return;tap();
 if(['music','sfx','english','shake','hd'].includes(op)){
  profile[op]=!profile[op];if(op==='music'||op==='sfx')profile.mute=false;
  if(op==='english'){
   for(const storage of ['localStorage','sessionStorage']){
    try{window[storage].setItem('ggb.language.v1',tr('zh','en'));break}catch{}
   }
  }
  save();labels();settings();resize=true;return
 }
 if(op.startsWith('claim')){
  const i=+op.slice(5);if(ready(tasks[i],i)){
   profile.claimed.push(i);profile.coins+=tasks[i][2];audio.fx('buy');save();labels();challenges()
  }return
 }
 if(op.startsWith('preview')){previewSuit(+op.slice(7));return}
 if(op.startsWith('skin')){
  const i=+op.slice(4),price=suits[i][2];
  if(!profile.owns.includes(i)){
   if(profile.coins<price){snack('还差 '+(price-profile.coins)+' 枚金币',(price-profile.coins)+' more coins needed');return}
   profile.coins-=price;profile.owns.push(i);audio.fx('buy')
  }
  world.skin(profile.skin=i);save();labels();store();return
 }
 if(op==='revive'&&phase==='dead'&&profile.coins>=25&&run.revive()){
  profile.coins-=25;save();resume();return
 }
 if(op==='help')backTo=modal;
 ({close:closeModal,home,start,restart:start,resume,prefs:settings,help})[op]?.()
});
$('pop').onclick=e=>{if(e.target===$('pop')&&modal!=='pause')closeModal()};
for(const [id,fn] of Object.entries({outfits:store,quests:challenges,hold:pause,prefs:settings,hint:help,volume(){
 if(!profile.sfx&&!profile.music){profile.sfx=profile.music=true;profile.mute=false}
 else profile.mute=!profile.mute;
 sound();save()
}}))$(id).onclick=()=>{tap();fn()};
$('start').onclick=start;
function badge(val,len=.95){
 $('badges').classList.remove('pop');void $('badges').offsetWidth;
 text('badges',val);$('badges').classList.add('pop');badgeEnd=clock+len
}
function event(name,o){
 if(name==='coin'){
  audio.fx('coin',run.streak);
  burst(o.x,o.y,6,'#ffda28');
  if(run.streak%12===0)badge(run.streak+tr(' 连收',' streak')+'  ×'+run.combo,.74)
 }else if(name==='item'){
  audio.fx('item');burst(o.x,o.y,20,items[o.kind][2]);badge(tr(...items[o.kind]))
 }else if(name==='near'){audio.fx('near');burst(run.x,run.y+.5,5,'#fffcea')}
 else if(name==='shield'){audio.fx('shield');impact=.84;flashTime=.19;badge(tr('护盾抵挡','Shield save'));burst(run.x,1,22,'#45f5ff')}
 else if(name==='turn'){
  audio.fx('turn');badge((o<0?tr('车顶线','Rooftops'):tr('跨栏线','Hurdles'))+'  +250',1.24)
 }else if(name==='roof'){audio.fx('level');badge(tr('登上车顶  +80','Rooftop  +80'),.75)}
 else if(name==='crash'){
  phase='crash';age=0;impact=1;flashTime=.3;
  audio.fx('crash');audio.mode('dead');burst(run.x,run.y+1,27,'#ff8236');text('badges','');text('prompt','')
 }else audio.fx(name)
}
function burst(x,y,count,color){
 const [sx,sy]=world.project(x,y,0);
 for(let i=0;i<count;i++){
  const a=Math.random()*Math.PI*2,v=innerHeight*(.06+Math.random()*.27);
  particles.push({x:sx,y:sy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-65,t:.21+Math.random()*.19,color:i%3?color:'#fffccd',r:1.6+Math.random()*4})
 }
}
function effects(dt){
 ctx.clearRect(0,0,innerWidth,innerHeight);
 for(let p of particles){
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;p.vy+=dt*410;
  ctx.globalAlpha=Math.min(1,Math.max(0,6*p.t));ctx.fillStyle=p.color;
  const a=p.r;ctx.fillRect(p.x-a*.25,p.y-a,a*.5,a*2);ctx.fillRect(p.x-a,p.y-a*.25,a*2,a*.5)
 }
 particles=particles.filter(p=>p.t>0);ctx.globalAlpha=1;
 if((run.boost>0||run.speed>20&&profile.shake)&&phase==='play'){
  ctx.strokeStyle='#ffffffe6';
  for(let i=0;i<46;i++){
   const a=i*67.1,f=(clock*(1+i%6/10)+i*.728)%1,dx=innerWidth*Math.cos(a),dy=innerHeight*Math.sin(a);
   ctx.globalAlpha=Math.sin(f*Math.PI)*(run.boost?.52:Math.min(.16,(run.speed-20)*.018));ctx.lineWidth=1+i%4;
   ctx.beginPath();ctx.moveTo(innerWidth*.5+dx*(.32+f*.39),innerHeight*.43+dy*(.32+f*.39));ctx.lineTo(innerWidth*.5+dx*(.45+f*.39),innerHeight*.43+dy*(.45+f*.39));ctx.stroke()
  }
  ctx.globalAlpha=1
 }
 if(flashTime>0){ctx.globalAlpha=flashTime;ctx.fillStyle=run.dead?'#ff6b25':'#a2ffff';ctx.fillRect(0,0,innerWidth,innerHeight);ctx.globalAlpha=1;flashTime-=dt}
}
function hud(){
 text('points',String(Math.floor(run.score)).padStart(6,'0'));text('meters',int(run.d)+' M');text('coins',int(run.coins));
 text('combo',run.combo>1?'×'+run.combo:'');
 let active=Object.keys(items).filter(k=>run[k]),key=active.join('-')+profile.english;
 if(boosterKey!==key){
  $('boosts').innerHTML=active.map(k=>'<div class="power" style="--color:'+items[k][2]+'"><span></span><i></i></div>').join('');
  boosterKey=key
 }
 active.forEach((k,i)=>{
  const n=$('boosts').children[i],ratio=run[k]/({shield:1,boost:5.5,magnet:10,double:10,inv:3})[k];
  n.firstElementChild.textContent=tr(...items[k])+(k!=='shield'?' '+Math.ceil(run[k])+'s':'');
  n.lastElementChild.style.width=Math.min(1,ratio)*100+'%'
 });
 let tip='',d=run.d,early=profile.distance<260||profile.runs<3;
 if(run.fork-d<Math.max(46,run.speed*2.4))tip=tr('左道 · 磁铁　｜　右道 · 双倍','Left · Magnet   |   Right · Double');
 else if(early){
  if(d<18)tip=touch?tr('沿金币路线前进','Follow the coins'):tr('方向键或 WASD 操作','Arrows or WASD');
  else if(d>32&&d<41&&run.lane===0&&run.grounded)tip=touch?tr('上滑跳跃','Swipe up to jump'):tr('↑　跳跃','↑   Jump');
  else if(d>62&&d<73&&run.lane===0&&!run.slide)tip=touch?tr('下滑穿过横梁','Swipe down to slide'):tr('↓　下滑','↓   Slide');
  else if(d>84&&d<104)tip=touch?tr('右滑换道，沿斜坡上车顶','Swipe right for the ramp'):tr('→　换到右道，沿斜坡上车顶','→   Take the right ramp');
 }
 text('prompt',tip);
 if(clock>badgeEnd)text('badges','');
 if(d>=nextKilometer){badge(int(nextKilometer)+' M',1.24);audio.fx('level');nextKilometer+=500;commit()}
}
const keymap={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',Space:'U',ArrowDown:'D',KeyS:'D'};
addEventListener('keydown',e=>{
 const k=e.code;
 if(k==='Escape'||k==='KeyP'){
  e.preventDefault();if(e.repeat)return;
  if(modal)closeModal();else pause();return
 }
 if((k==='Space'||k==='Enter')&&phase!=='play'&&e.target.closest('button')&&e.target.matches(':focus-visible'))return;
 if((phase==='menu'&&!modal)||phase==='dead'){
  if((k==='Space'||k==='Enter')&&!e.repeat){e.preventDefault();start()}return
 }
 if(phase==='pause'&&modal==='pause'&&(k==='Space'||k==='Enter')){e.preventDefault();if(!e.repeat)resume();return}
 if(phase==='play'&&keymap[k]){e.preventDefault();if(!e.repeat)run.input(keymap[k])}
});
view.addEventListener('pointerdown',e=>{
 if(phase!=='play'||e.button!==0||pointers.size)return;
 e.preventDefault();unlock();view.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now(),done:false});
});
function swipe(e,end){
 const p=pointers.get(e.pointerId);if(!p||phase!=='play')return;
 e.preventDefault();const dx=e.clientX-p.x,dy=e.clientY-p.y,h=Math.abs(dx)>Math.abs(dy),dist=Math.max(Math.abs(dx),Math.abs(dy));
 if(!p.done&&dist>=Math.min(27,Math.max(14,innerWidth*.038))){
  run.input(h?dx>0?'R':'L':dy<0?'U':'D');p.done=true
 }
 if(end){if(!p.done&&performance.now()-p.t<275)run.input('U');pointers.delete(e.pointerId)}
}
view.onpointermove=e=>swipe(e,false);view.onpointerup=e=>swipe(e,true);
view.onpointercancel=e=>pointers.delete(e.pointerId);view.oncontextmenu=e=>e.preventDefault();
addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();lastTime=performance.now()});
addEventListener('blur',pause);addEventListener('pagehide',()=>{if(run&&phase!=='menu')commit()});
addEventListener('resize',()=>resize=true);
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden)return;
 const menu=phase==='menu';
 if(!resize&&(phase==='pause'||phase==='dead'||(menu&&now-lastDraw<(modal&&modal!=='preview'?360:world.gpu?32:58))))return;
 const dt=Math.min(.097,Math.max(0,(now-lastTime)/1000));lastTime=lastDraw=now;
 if(resize){
  const ratio=Math.min(1.6,devicePixelRatio||1);fx.width=innerWidth*ratio;fx.height=innerHeight*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);resize=false
 }
 age+=dt;
 if(phase==='play'){
  const tutor=profile.distance<85&&((run.d>32&&run.d<38.8&&run.grounded)||(run.d>62&&run.d<71&&!run.slide))&&run.lane===0;
  const elapsed=dt*(tutor?.74:1);clock+=elapsed;run.tick(elapsed);if(phase==='play')hud();audio.step(run.speed,run.zone,run.boost>0)
 }else if(phase==='crash'){
  crash=Math.min(1,age*2.6);if(age>.67)result()
 }else if(phase==='count'){
  text('prompt','');text('badges',Math.max(1,Math.ceil(3-age*1.8)));
  if(age>=1.67){phase='play';text('badges','');audio.mode('play');audio.fx('start')}
 }else if(menu)clock+=dt;
 world.draw(run,phase==='count'?0:dt,clock,menu,crash,profile,impact);
 if(!menu)effects(dt);impact=Math.max(0,impact-3.3*dt);
}
function init(){
 try{
  world=makeWorld(view,$('sky'),$('tint'));home();frame(performance.now());$('splash').hidden=true;
 }catch(err){
  console.error(err);$('splash').innerHTML='<span>SKYRAIL</span><p>游戏加载失败 · Load failed</p><button onclick="location.reload()">重新加载 / Reload</button>'
 }
}
if(window.GGB?.start){
 GGB.start({},()=>{profile.english=document.documentElement.lang==='en';init()})
}else init()
})();
