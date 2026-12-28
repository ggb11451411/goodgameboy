'use strict';
const screenEl=$('screen');
let heldBoost=null,lastHud=-1,chartAfter='home',prev=0;
// Only reduce the render target on sustained misses. Keep input, simulation,
// sprite textures, CSS and exact camera coordinates independent of resolution.
let maxD=1,frameSum=0,frameN=0,recover=0;
function buffer(d){
 D=d;
 c.canvas.width=Math.round(W*D);c.canvas.height=Math.round(H*D);
 c.setTransform(D,0,0,D,0,0)
}
function budget(dt){
 if(!db.quality||maxD<=1||run.t<.9||dt<=0)return;
 frameSum+=dt;frameN++;
 if(frameSum<1.4)return;
 const ms=frameSum*1000/frameN;
 if(ms>25&&D>1){buffer(Math.max(1,D*(ms>39?.74:.88)));recover=0}
 else if(ms<18.7&&D<maxD){if(++recover>=4){buffer(Math.min(maxD,D*1.12));recover=0}}
 else recover=0;
 frameSum=frameN=0
}
function warmShark(){
 const id=db.selected;
 const prepare=()=>{
  if(scene!=='home'||!window.Fauna||id!==db.selected)return;
  const img=document.createElement('canvas');img.width=224;img.height=128;
  const k=img.getContext('2d');if(!k)return;
  k.translate(112,64);Fauna.shark(k,Sharks[id][3]*(1+.015*(level(id)-1)),0,id,0,0,db.skins[id]);
  Fauna.fish(k,54,0,1);Fauna.fish(k,46,0,0);
  img.width=img.height=1
 };
 if(typeof requestIdleCallback==='function')requestIdleCallback(prepare,{timeout:800});
 else setTimeout(prepare,140)
}
function resize(){
 if(scene==='play'&&(W!==innerWidth||H!==innerHeight)){
  releaseStick();thrust=false;heldBoost=null
 }
 W=innerWidth;H=innerHeight;maxD=db.quality?Math.max(1,Math.min(devicePixelRatio||1,2.2,Math.sqrt(2800000/(W*H)))):1;
 frameN=frameSum=recover=0;buffer(maxD);if(run)updateCamera(0,true)
}
function change(dest){
 const from=scene;if(dest!==from)$('toast').classList.remove('show');if(dest==='map')chartAfter=from==='play'?'play':from==='pause'?'pause':from==='book'?'book':'home';
 if(dest==='home'){run=null;SFX.update(0,0,false);warmShark()}
 if(dest==='shark')sharkView=db.selected;
 if(dest==='settings')returnScene=run?'pause':'home';
 if(dest==='book'&&from!=='map')tabIndex=0;
 if(guardTimer)clearTimeout(guardTimer);guardTimer=0;simulated=0;
 scene=dest;halt();heldBoost=null;
 SFX.pause(!!run&&scene!=='play');save();paintUI()
}
function paintUI(keep=false){
 const scr=screenEl.querySelector('.scroll'),sy=keep&&scr?scr.scrollTop:0;
 $('app').className=scene+(run?' diving':'');
 document.documentElement.lang=db.en?'en':'zh-CN';
 const content=({home,play:gameHud,shark:sharkPage,task:questPage,book:bookPage,map:mapPage,settings,evolve:evolution})[scene]||overlay;
 screenEl.innerHTML=content();lastHud=-1;
 if(sy)screenEl.querySelector('.scroll').scrollTop=sy;
 if(scene==='play'){
  simulated=prev?Math.max(prev,performance.now()):0;
  slowDisplay=false;if(!guardTimer)guardTimer=setTimeout(checkFrame,40);
  document.querySelector('.act.boost').setAttribute('aria-label',T('按住冲刺','Hold to boost'));hud()}
 if(scene==='map')drawChart();
 if(scene==='shark'){
  document.querySelectorAll('[data-shark]').forEach((el,i)=>{const k=el.getContext('2d');k.translate(92,55);Fauna.shark(k,157,1,i,0,0,db.skins[i])});
  const rail=document.querySelector('.sharkRail'),sel=rail.querySelector('.chosen');rail.scrollLeft=sel.offsetLeft-rail.offsetLeft-rail.offsetWidth/2+sel.offsetWidth/2
 }
 if(scene==='book')document.querySelectorAll('[data-species]').forEach((el,i)=>{const k=el.getContext('2d');k.translate(200,84);if(tabIndex)Fauna.boss(k,187,1,i,.5);else Fauna.fish(k,Math.min(217,[1,3,7].includes(i)?152:217),1,i)});
}
function tank(){
 const el=$('sharkCanvas');if(!el)return;
 const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;
 if(el.width!==Math.floor(w*D)||el.height!==Math.floor(h*D)){el.width=w*D;el.height=h*D}
 const k=el.getContext('2d');k.setTransform(D,0,0,D,0,0);k.clearRect(0,0,w,h);
 k.translate(w*.49,h*.5+sin(clock*1.3)*6);k.rotate(.04*sin(clock*.87));
 Fauna.shark(k,Math.min(w*.78,h*1.7),clock*.75,sharkView,clamp(sin(clock*1.6)-.6),0,db.skins[sharkView]);
}
function drawChart(){
 const a=$('chart'),k=a.getContext('2d');k.save();k.scale(a.width/Reef.W,a.height/Reef.H);k.fillStyle='#0c3650';k.fillRect(0,0,Reef.W,Reef.H);
 for(let j=0;j<8;j++){
  const x=j<6?j%3*12000:(j-6)*18000,y=j<3?0:j<6?2200:4900;
  k.fillStyle=seaColors[j]+'a8';k.fillRect(x,y,j<6?12000:18000,j<3?2200:j<6?2700:2900)
 }
 Reef.mini(k);
 for(const [a,b] of Reef.beaches){
  k.fillStyle='#ffe9ad';k.fillRect(a,0,b-a,91)
 }
 if(waypoint>=0){const path=guide.route(run?run.p:Reef.sites[spawn],waypoint);k.save();k.beginPath();for(const pt of path)k.lineTo(pt.x,pt.y);k.lineWidth=74;k.strokeStyle='#aaffda';k.setLineDash([152,87]);k.stroke();k.restore()}
 Reef.sites.forEach((s,i)=>{
  const b=dens.includes(i),color=b?'#ff9964':db.sites.includes(i)?'#67ffda':'#f1f7ff';circle(k,s.x,s.y,385,'#051727');circle(k,s.x,s.y,363,color,49);
  if(waypoint===i)circle(k,s.x,s.y,530,'#ffc35f',62);k.font='bold 413px sans-serif';k.textAlign='center';k.fillStyle=color;k.fillText(i+1,s.x,s.y+145)
 });
 const p=run?run.p:Reef.sites[spawn];k.translate(p.x,p.y);k.fillStyle='#ffdf75';k.beginPath();k.moveTo(0,340);k.lineTo(-280,765);k.lineTo(280,765);k.closePath();k.fill();k.restore()
}
function hud(){
 const g=run;lastHud=g.t;
 const write=(id,t)=>{const o=$(id);if(o.textContent!==''+t)o.textContent=t};
 const bar=(name,n)=>document.querySelector(name+' .bar b').style.transform='scaleX('+clamp(n)+')';
 write('tier',T('捕食 ','BITE ')+power());bar('.hp',g.hp/g.max);document.querySelector('.hp').classList.toggle('hungry',g.starving>.05);bar('.stamina',g.energy/100);
 $('rage').style.transform='scaleX('+(g.fury?g.fury/7:g.rage/100)+')';
 write('score',num(g.score));
 write('area',tx(zones[g.zone])+'  ·  '+Math.max(0,Math.floor(g.p.y*.1))+'m');
 write('combo',g.fury?T('狂猎 ','FRENZY ')+Math.ceil(g.fury)+'s':g.combo>1?g.combo+' '+T('连击','COMBO')+'  ×'+Math.min(6,1+Math.floor(g.combo/5)):'');
 $('bossbar').style.display=g.near>=0?'block':'none';
 if(g.near>=0){const b=g.bosses[g.near];document.querySelector('#bossbar strong').textContent=tx(lords[g.near])+'  '+Math.ceil(b.hp)+' / '+b.max;bar('#bossbar',b.hp/b.max)}
 const rush=document.querySelector('.act.boost');
 rush.classList.toggle('active',g.boost);rush.classList.toggle('empty',g.spent);
 rush.style.setProperty('--charge',Math.floor(g.energy*3.6)+'deg');
 const hint=isTouch?T('左摇杆游动 · 按住闪电冲刺','Left stick to swim · Hold ⚡ to boost'):T('鼠标或 WASD 游动 · 按住左键或空格冲刺','Mouse or WASD to swim · Hold click or Space to boost');
 const tutorial=db.run<=2&&g.t<8;
 const tip=g.hp/g.max<.21?T('快捕食！','Feed now!'):g.starving>.7&&g.t%6<2?T('饥饿 · 进食恢复生命','Hungry · Eat to heal'):tutorial?(g.t<4?hint:g.p.y<530&&g.zone===0?T('向上冲刺跃出海面 · 沿岸有泳客','Boost up to breach · Swimmers along the coast'):T('对准猎物 · 橙标冲刺吃 · 红标避开','Aim at prey · Boost for amber · Avoid red')):g.t-g.growthAt<1.15?T('体型成长','Growth'):g.t-g.goldAt<1.5?T('鎏金鱼群','Golden shoal'):'';
 write('touchHelp',tip);
 write('haul',num(g.coins));
 write('timer',mode===1?Math.max(0,Math.ceil(150-g.t))+' s':'');
}
function back(){
 if(scene==='play')change('pause');
 else if(scene==='pause')change('play');
 else if(scene==='map')change(chartAfter);
 else if(scene==='settings')change(returnScene);
 else if(scene!=='home')change('home')
}
function act(a){
 const [cmd,arg]=a.split('-'),i=Number(arg);
 if(!['boost','ping','audio'].includes(cmd))sound('click');
 switch(cmd){
  case 'start':if(checkpoint&&scene==='home')change('restore');else start();break;
  case 'newrun':checkpoint=null;start();break;
  case 'continue':{
   if(!checkpoint){change('home');break}
   run=restoreDive(checkpoint.state);mode=checkpoint.mode;waypoint=checkpoint.waypoint;spawn=checkpoint.spawn;
   db.selected=run.id;updateCamera(0,true);drawWorld();
   change('play');break
  }
  case 'resume':change('play');break;
  case 'leave':run.hit='';finish(false);break;
  case 'back':back();break;
  case 'lang':db.en=1-db.en;paintUI(true);break;
  case 'audio':db.on=!db.on;SFX.set(db.on);if(db.on){SFX.unlock();sound('click')}paintUI(true);break;
  case 'quality':db.quality=1-db.quality;resize();paintUI(true);break;
  case 'shake':db.shake=!db.shake;paintUI(true);break;
  case 'choose':mode=i;change('home');break;
  case 'select':case 'next':case 'prev':sharkView=cmd==='select'?i:(sharkView+(cmd==='next'?1:9))%10;paintUI(true);break;
  case 'skin':if(db.owned.includes(sharkView)){db.skins[sharkView]=i;paintUI(true)}break;
  case 'buy':{
   const j=sharkView,s=Sharks[j];if(!db.owned.includes(j)){
    if(!eligible(j)||db.coins<s[7])return;
    db.coins-=s[7];db.owned.push(j);sound('level')
   }db.selected=j;change('home');notice(tx(s[0])+T(' 已出战',' equipped'));break
  }
  case 'upgrade':if(db.up[i]<5&&db.coins>=price(i)){db.coins-=price(i);db.up[i]++;paintUI(true);sound('level')}break;
  case 'exchange':if(db.pearl){db.pearl--;db.coins+=120;paintUI(true);sound('gem')}break;
  case 'tab':tabIndex=i;paintUI(true);break;
  case 'claim':{const q=quests[i];if(q[1]()>=q[2]&&add(db.quests,i)){db.coins+=q[3];db.pearl+=q[4];paintUI(true);sound('gem')}break}
  case 'site':case 'target':{
   const s=Reef.sites[i],n=db.en?s.en:s.zh;
   if(!run&&cmd==='site'&&db.sites.includes(i)){spawn=i;if(waypoint===i)waypoint=-1;notice(T('出发点 · ','Start · ')+n)}
   else{waypoint=waypoint===i?-1:i;notice(waypoint<0?T('已取消导航','Waypoint removed'):T('导航 · ','Track · ')+n)}
   if(cmd==='site')paintUI(true);else change('map');break
  }
  case 'ping':if(scene==='map'&&run)change('play');sonar();return;
  case 'boost':return;
  default:change(a)
 }save()
}
function point(e){return {x:e.clientX,y:e.clientY}}
function steer(e){
 // Clamp the thumb, never the origin. Returning along the same path gives
 // the same input even if the finger has travelled well outside the ring.
 const x=e.clientX-stick.x,y=e.clientY-stick.y,r=Math.hypot(x,y);
 const scale=stick.range/Math.max(stick.range,r);
 stick.dx=x*scale;stick.dy=y*scale;
 stick.power=clamp((r/stick.range-.15)/.85);
 stick.pad.firstElementChild.style.transform='translate3d('+stick.dx+'px,'+stick.dy+'px,0)'
}
function releaseStick(){
 if(!stick)return;
 stick.pad.classList.remove('active');
 stick.pad.firstElementChild.style.transform='';
 stick=null
}
function down(e){
 beforeInput(e);
 SFX.unlock();if(scene!=='play')return;
 const b=e.target.closest('button');
 if(b){
  if(b.dataset.do!=='boost'||heldBoost!==null)return;
  thrust=true;heldBoost=e.pointerId;
  b.setPointerCapture?.(e.pointerId);
 }else if(e.pointerType==='mouse'){mouseBoost=true;aim=point(e)}
 else if(!stick){
  const pad=$('joystick');if(!pad)return;
  const rect=pad.getBoundingClientRect(),radius=rect.width/2;
  const x=rect.left+radius,y=rect.top+radius;
  if(Math.hypot(e.clientX-x,e.clientY-y)>radius+12)return;
  stick={pad,x,y,id:e.pointerId,range:radius*.64};aim=null;
  pad.setPointerCapture?.(e.pointerId);
  pad.classList.add('active');steer(e)
 }
}
function move(e){
 beforeInput(e);if(scene!=='play')return;
 if(e.pointerType==='mouse'){
  if(!stick&&!e.target.closest('button')&&heldBoost===null)aim=point(e);return
 }
 if(stick&&stick.id===e.pointerId)steer(e)
}
function up(e){
 beforeInput(e);
 if(heldBoost===e.pointerId){thrust=false;heldBoost=null}
 if(stick&&e.pointerId===stick.id)releaseStick();
 if(e.pointerType==='mouse')mouseBoost=false
 // Secondary touches don't synthesize a click on many mobile browsers.
 if(scene==='play'&&e.type==='pointerup'&&e.pointerType==='touch'&&!e.isPrimary){
  const b=e.target.closest('.hudBtns button');
  if(b&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))act(b.dataset.do)
 }
}
function key(e){
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&scene==='play')e.preventDefault();
 if(e.repeat)return;beforeInput(e);SFX.unlock();keys[e.code]=true;
 if(e.code==='Escape')back();
 else if(e.code==='KeyM'&&(scene==='play'||scene==='map'))scene==='play'?change('map'):back();
 else if(scene==='play'){
  if(e.code==='KeyQ')sonar();if(e.code==='KeyP')back();
  if(e.code.startsWith('Arrow')||['KeyW','KeyS','KeyA','KeyD'].includes(e.code))aim=null
 }
}
// Advance to the timestamp of each input transition, before changing the controls.
// A press and release between two renders still contributes its full duration.
let simulated=0,guardTimer=0,slowDisplay=false;
function advanceTo(now){
 if(scene!=='play'||now<=simulated)return;
 if(!simulated)simulated=prev||now;
 let left=Math.min(.25,(now-simulated)/1000);
 simulated=now;
 while(left>.00001&&scene==='play'){
  const h=Math.min(left,1/60);step(h);updateCamera(h);left-=h
 }
}
function beforeInput(e){
 if(scene!=='play'||!e.timeStamp)return;
 const time=e.timeStamp>1e12?performance.now():e.timeStamp;
 if(e.type!=='pointermove'||time-simulated>12)advanceTo(time)
}
// Use the same monotonic clock for slow displays. No catch-up after a pause,
// missing tab or screen lock. Fast displays don't need the extra callbacks.
function checkFrame(){
 guardTimer=0;
 if(scene!=='play'||document.hidden)return;
 const now=performance.now();
 if(now-simulated>34)advanceTo(now);
 if(scene==='play'&&(slowDisplay||now-prev>32))guardTimer=setTimeout(checkFrame,34)
}
function loop(now){
 const dt=clamp((now-prev)/1000,0,.10);clock+=dt;
 if(scene==='play'){
  advanceTo(now);
  slowDisplay=dt>.042;
  if(!guardTimer&&slowDisplay)guardTimer=setTimeout(checkFrame,34);
  budget(dt);drawWorld();
  if(scene==='play'&&(lastHud<0||run.t-lastHud>.047)){hud();SFX.update(clamp(run.p.y/6900),+run.boost,run.near>=0)}
 }else if(!run){
  if(now-renderTick>33){renderTick=now;c.clearRect(0,0,W,H);motes(clock,true);if(scene==='shark')tank()}
 }
 prev=now;
 requestAnimationFrame(loop)
}
window.addEventListener('resize',resize);
window.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);window.addEventListener('lostpointercapture',up);
window.addEventListener('keydown',key);window.addEventListener('keyup',e=>{beforeInput(e);keys[e.code]=false});
screenEl.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(b&&!b.disabled)act(b.dataset.do);
 if(e.target.id==='chart'){
  const r=e.target.getBoundingClientRect(),p={x:(e.clientX-r.left)/r.width*Reef.W,y:(e.clientY-r.top)/r.height*Reef.H};
  const j=Reef.sites.map((s,i)=>[i,dist(p,s)]).sort((a,b)=>a[1]-b[1])[0];if(j[1]<1090)act('site-'+j[0])
 }
});
window.addEventListener('contextmenu',e=>e.preventDefault());
function interrupted(){if(scene==='play')change('pause');halt();save()}
window.addEventListener('blur',interrupted);document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupted()});
window.addEventListener('pagehide',save);
resize();SFX.set(db.on);paintUI();warmShark();requestAnimationFrame(loop)
