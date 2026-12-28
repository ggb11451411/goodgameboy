'use strict';
const screenEl=$('screen');
let heldBoost=null,lastHud=-1,chartAfter='home',prev=0;
function resize(){
 W=innerWidth;H=innerHeight;D=db.quality?Math.max(1,Math.min(devicePixelRatio||1,2.2,Math.sqrt(2800000/(W*H)))):1;
 c.canvas.width=W*D;c.canvas.height=H*D;c.setTransform(D,0,0,D,0,0);if(run)updateCamera(0,true)
}
function change(dest){
 const from=scene;if(dest==='map')chartAfter=from==='play'?'play':from==='pause'?'pause':from==='book'?'book':'home';
 if(dest==='home'){run=null;SFX.update(0,0,false)}
 if(dest==='shark')sharkView=db.selected;
 if(dest==='settings')returnScene=run?'pause':'home';
 if(dest==='book'&&from!=='map')tabIndex=0;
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
 if(scene==='play')hud();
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
 const a=$('chart'),k=a.getContext('2d');k.save();k.scale(.1,.1);k.fillStyle='#0c3650';k.fillRect(0,0,14400,5200);
 for(let j=0;j<8;j++){
  const x=j<6?j%3*4800:(j-6)*7200,y=j<3?0:j<6?1500:3300;
  k.fillStyle=seaColors[j]+'a8';k.fillRect(x,y,j<6?4800:7200,j<3?1500:j<6?1800:1900)
 }
 Reef.mini(k);
 if(waypoint>=0){const path=guide.route(run?run.p:Reef.sites[spawn],waypoint);k.save();k.beginPath();for(const pt of path)k.lineTo(pt.x,pt.y);k.lineWidth=36;k.strokeStyle='#aaffda';k.setLineDash([75,47]);k.stroke();k.restore()}
 Reef.sites.forEach((s,i)=>{
  const b=dens.includes(i),color=b?'#ff9964':db.sites.includes(i)?'#67ffda':'#f1f7ff';circle(k,s.x,s.y,188,'#051727');circle(k,s.x,s.y,178,color,26);
  if(waypoint===i)circle(k,s.x,s.y,272,'#ffc35f',29);k.font='bold 213px sans-serif';k.textAlign='center';k.fillStyle=color;k.fillText(i+1,s.x,s.y+74)
 });
 const p=run?run.p:Reef.sites[spawn];k.translate(p.x,p.y);k.fillStyle='#ffdf75';k.beginPath();k.moveTo(0,-175);k.lineTo(-140,-390);k.lineTo(140,-390);k.closePath();k.fill();k.restore()
}
function hud(){
 const g=run;lastHud=g.t;
 const write=(id,t)=>{const o=$(id);if(o.textContent!==''+t)o.textContent=t};
 const bar=(name,n)=>document.querySelector(name+' .bar b').style.transform='scaleX('+clamp(n)+')';
 write('tier',T('捕食 ','BITE ')+power());bar('.hp',g.hp/g.max);bar('.stamina',g.energy/100);
 $('rage').style.transform='scaleX('+(g.fury?g.fury/7:g.rage/100)+')';
 write('score',num(g.score));
 write('area',tx(zones[g.zone])+'  ·  '+Math.max(0,Math.floor(g.p.y*.1))+'m');
 write('combo',g.fury?T('狂猎 ','FRENZY ')+Math.ceil(g.fury)+'s':g.combo>1?g.combo+' '+T('连击','COMBO')+'  ×'+Math.min(6,1+Math.floor(g.combo/5)):mode===1?Math.ceil(150-g.t)+'s':'');
 $('bossbar').style.display=g.near>=0?'block':'none';
 if(g.near>=0){const b=g.bosses[g.near];document.querySelector('#bossbar strong').textContent=tx(lords[g.near])+'  '+Math.ceil(b.hp)+' / '+b.max;bar('#bossbar',b.hp/b.max)}
 write('pingCd',g.sonar?Math.ceil(g.sonar):'');write('skillCd',g.cd?Math.ceil(g.cd):'');
 document.querySelector('.act.boost').classList.toggle('active',g.boost);
 const hint=(isTouch?T('左侧拖动游动，按住闪电冲刺','Drag left to swim • Hold ⚡ to boost'):T('鼠标 / WASD 游动　空格冲刺　E 技能　Q 声呐','Mouse / WASD swim   •   Space boost   •   E skill   •   Q sonar'));
 write('touchHelp',g.hp/g.max<.21?T('生命垂危，快捕食！','Low health! Eat now!'):g.t<6?hint:g.t<11?T('靠近自动捕食，橙标冲刺吃，红标先避开','Auto bite • Boost for amber • Avoid red'):g.t<16?T('按海图选择目标，跟随箭头探索','Choose a destination on the chart'):mode===1?Math.ceil(150-g.t)+' s':'')
}
function back(){
 if(scene==='play')change('pause');
 else if(scene==='pause')change('play');
 else if(scene==='map')change(chartAfter);
 else if(scene==='settings')change(returnScene);
 else if(scene!=='mutation'&&scene!=='home')change('home')
}
function act(a){
 const [cmd,arg]=a.split('-'),i=Number(arg);
 if(!['boost','skill','ping','audio'].includes(cmd))sound('click');
 switch(cmd){
  case 'start':if(checkpoint&&scene==='home')change('restore');else start();break;
  case 'newrun':checkpoint=null;start();break;
  case 'continue':{
   if(!checkpoint){change('home');break}
   run=checkpoint.state;mode=checkpoint.mode;waypoint=checkpoint.waypoint;spawn=checkpoint.spawn;
   db.selected=run.id;updateCamera(0,true);drawWorld();
   change(checkpoint.choice?'mutation':'play');break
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
  case 'mutate':if(scene==='mutation'&&run.choices.includes(i)){run.mods.push(i);if(i===2){run.max+=45;run.hp=run.max}change('play');sound('level')}break;
  case 'skill':activate();return;
  case 'ping':sonar();return;
  case 'boost':return;
  default:change(a)
 }save()
}
function point(e){return {x:e.clientX,y:e.clientY}}
function down(e){
 SFX.unlock();const button=e.target.closest('button');
 if(scene!=='play')return;
 if(button){
  if(button.dataset.do==='boost'){heldBoost=e.pointerId;thrust=true;button.setPointerCapture(e.pointerId)}
  return
 }
 if(e.pointerType==='mouse'){mouseBoost=true;aim=point(e)}
 else if(!stick){stick={...point(e),id:e.pointerId,dx:0,dy:0};aim=null;screenEl.setPointerCapture(e.pointerId)}
}
function move(e){
 if(scene!=='play')return;
 if(e.pointerType==='mouse'){if(!e.target.closest('button'))aim=point(e);return}
 if(stick&&e.pointerId===stick.id){
  const x=e.clientX-stick.x,y=e.clientY-stick.y,f=Math.max(1,Math.hypot(x,y)/45);
  stick.dx=x/f;stick.dy=y/f;if(f>1){stick.x=e.clientX-stick.dx;stick.y=e.clientY-stick.dy}
 }
}
function up(e){
 if(heldBoost===e.pointerId){thrust=false;heldBoost=null}
 if(stick&&e.pointerId===stick.id)stick=null;
 if(e.pointerType==='mouse')mouseBoost=false
}
function key(e){
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&scene==='play')e.preventDefault();
 if(e.repeat)return;SFX.unlock();keys[e.code]=true;
 if(e.code==='Escape')back();
 else if(e.code==='KeyM'&&(scene==='play'||scene==='map'))scene==='play'?change('map'):back();
 else if(scene==='play'){
  if(e.code==='KeyE')activate();if(e.code==='KeyQ')sonar();if(e.code==='KeyP')back();
  if(e.code.startsWith('Arrow')||['KeyW','KeyS','KeyA','KeyD'].includes(e.code))aim=null
 }
}
function loop(now){
 const dt=clamp((now-prev)/1000,0,.06);prev=now;clock+=dt;
 if(scene==='play'){
  let left=dt;while(left>.00001&&scene==='play'){const h=Math.min(left,1/45);step(h);left-=h}
  updateCamera(dt);drawWorld();
  if(scene==='play'&&(lastHud<0||run.t-lastHud>.047)){hud();SFX.update(clamp(run.p.y/4600),+run.boost,run.near>=0)}
 }else if(!run){
  if(now-renderTick>33){renderTick=now;c.clearRect(0,0,W,H);motes(clock,true);if(scene==='shark')tank()}
 }
 requestAnimationFrame(loop)
}
window.addEventListener('resize',resize);
window.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
window.addEventListener('keydown',key);window.addEventListener('keyup',e=>{keys[e.code]=false});
screenEl.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(b&&!b.disabled)act(b.dataset.do);
 if(e.target.id==='chart'){
  const r=e.target.getBoundingClientRect(),p={x:(e.clientX-r.left)/r.width*14400,y:(e.clientY-r.top)/r.height*5200};
  const j=Reef.sites.map((s,i)=>[i,dist(p,s)]).sort((a,b)=>a[1]-b[1])[0];if(j[1]<545)act('site-'+j[0])
 }
});
window.addEventListener('contextmenu',e=>e.preventDefault());
function interrupted(){if(scene==='play')change('pause');halt();save()}
window.addEventListener('blur',interrupted);document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupted()});
window.addEventListener('pagehide',save);
resize();SFX.set(db.on);paintUI();requestAnimationFrame(loop)
