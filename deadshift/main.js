import {Siege,SKILLS,MAPS,GUNS,DUOS,LEVEL_COST,NAMES,clamp} from './engine.js'
import {Painter,loadArt} from './render.js'
import {AudioBus} from './audio.js'
import {icon,tile,$,pad,timeStr,sparks,set,width} from './ui.js'
const persistKey='ggb.deadshift.v1'
const prefs={sound:true,music:true,nums:true,shake:!matchMedia('(prefers-reduced-motion: reduce)').matches,lite:false}
const profile={coins:0,map:0,gun:0,mods:[0,0,0],win:[0,0,0],best:[0,0,0],scores:[0,0,0],kills:0}
let local=true
try{
 const saved=JSON.parse(localStorage.getItem(persistKey)||'{}')
 if(saved?.profile&&Array.isArray(saved.profile.best))Object.assign(profile,saved.profile)
 Object.assign(prefs,saved.prefs||{})
}catch{local=false}
function save(){
 try{localStorage.setItem(persistKey,JSON.stringify({prefs,profile}))}catch{local=false}
}
let b=null,screen='home',speed=1,loading=false,held=null,frame=0,last=performance.now(),carry=0,notifyTill=0,pickTime=0,paid=0,award=0,tracking=false,toastTimer,lastDraw=0,menuTick=0
const audio=new AudioBus(prefs),paint=new Painter($('field'),prefs)
const overlay=$('overlay'),panel=$('panel')
function showModal(open){
 overlay.hidden=!open
 $('home').inert=open
 $('battle').inert=open
}
for(let q of document.querySelectorAll('[data-ico]'))q.insertAdjacentHTML('afterbegin',icon(q.dataset.ico))
function refresh(){
 $('balance').textContent=profile.coins.toLocaleString('en-US')
 $('zone').textContent=MAPS[profile.map].name;$('zoneid').textContent=pad(profile.map+1)
 $('sound').innerHTML=icon(prefs.sound?'sound':'mute')
 $('sound').setAttribute('aria-label',prefs.sound?'关闭声音':'开启声音')
 document.querySelector('.zonebtn').style.backgroundImage='linear-gradient(90deg,#081216c2,#152328db),url(assets/zone'+profile.map+'.webp)'
}
function size(){
 $('embers').width=innerWidth;$('embers').height=innerHeight
 if(b){paint.resize(b.map);paint.draw(b)}
}
function toast(s){clearTimeout(toastTimer);set($('toast'),s);$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,1500)}
function message(a,small='',t=1.7){
 $('msg').innerHTML=a+(small?'<small>'+small+'</small>':'');$('msg').hidden=false;notifyTill=b.time+t
}
function home(){
 if(b&&b.mode!=='won'&&b.mode!=='lost')pay(false)
 b=null;held=null;speed=1;audio.music(false)
 screen='home';$('home').hidden=false;$('battle').hidden=true;showModal(false)
 refresh();size()
}
function pay(win){
 const amount=Math.max(0,b.reward-paid)
 paid+=amount;profile.coins+=amount;profile.kills+=b.kills-award;award=b.kills
 profile.best[b.map]=Math.max(profile.best[b.map],b.wave)
 profile.scores[b.map]=Math.max(profile.scores[b.map],b.points)
 if(win)profile.win[b.map]=Math.max(profile.win[b.map],b.hp===b.max?3:b.hp>=b.max*.5?2:1)
 save()
}
function clearAim(){
 if(b)b.aim=null
 held=null
}
function evt(k,d){
 if(!b)return
 if(k!=='hit'&&k!=='kill'&&k!=='trace')audio.play(k,d)
 paint.event(k,d,b)
 switch(k){
  case 'wave':message(b.endless?'无尽 · 第 '+d.n+' 波':'第 '+pad(d.n)+' 波',d.w===5?'精英正在接近':d.w===10?'首领来袭':d.n===1?MAPS[b.map].brief:'',d.n===1?1.55:1.05);break
  case 'pick':clearAim();showPick();break
  case 'boss':message((d.e.mini?'精英 · ':'首领 · ')+NAMES[d.e.t],MAPS[d.e.t-6].hint,2.5);break
  case 'rage':message('首领狂暴',['冲撞距离增加','孵化速度提高','装甲修复 · 三重锯轮'][d.e.t-6]);break
  case 'evolve':message('联动 · '+DUOS[d.i].name,DUOS[d.i].desc,2.65);break
  case 'clear':message('区域肃清',d.healed?'防线修复 +'+d.healed:'',1.18);break
  case 'tank':if(b.wave===1)message(['红色油桶','低温储罐','脉冲核心'][d.p.m],['点击引爆，留下燃烧区','点击引爆，冻结周围敌人','点击放电，击穿护甲'][d.p.m],2.65);break
  case 'detonate':notifyTill=0;break
  case 'end':clearAim();pay(d.win);result(d.win);break
  case 'strike':message('空中支援','覆盖轰炸',1.15);break
 }
}
async function start(){
 if(loading)return
 loading=true
 try{
  if(!tracking){toast('正在装填弹药…');await loadArt();tracking=true}
  $('toast').hidden=true
  paint.reset();b=null
  b=new Siege({gun:profile.gun,map:profile.map,mods:profile.mods.slice(),emit:evt})
  speed=1;paid=0;award=0;carry=0;frame=0;last=performance.now();notifyTill=0
  $('home').hidden=true;$('battle').hidden=false;showModal(false);screen='play'
  size();audio.music(true);syncGear();hud();evt('wave',{n:1,w:1})
  if(document.hidden)pause()
 }catch(err){console.error(err);toast('战场加载失败，请再试一次')}
 finally{loading=false}
}
function syncGear(){
 let l=b.skills.slice(0,6).map((v,i)=>v?'<span>'+tile(i)+'<b>'+v+'</b></span>':'').filter(Boolean)
 while(l.length<4)l.push('<span>+</span>')
 $('gear').innerHTML=l.join('');set($('weapon'),GUNS[b.gun].name)
}
function hud(){
 const wave=b.wave,hp=b.hp,boss=b.boss,air=b.charge>=100
 set($('stage'),pad(b.map+1));set($('stageName'),MAPS[b.map].name)
 set($('wave'),b.endless?'无尽 · '+wave+' 波':'波次 '+pad(wave)+' / 10')
 set($('kills'),b.kills);set($('lvl'),'LV.'+b.level)
 width($('xp'),b.xp/b.need);width($('hp'),hp/b.max)
 $('hp').classList.toggle('low',hp<=b.max*.29);set($('hpval'),hp+' / '+b.max)
 set($('rounds'),b.load>0?'换弹 '+b.load.toFixed(1):b.clip+' / '+b.mag)
 set($('speed'),speed+'×')
 $('strike').classList.toggle('ready',air);$('strike').style.setProperty('--charge',Math.floor(b.charge)+'%')
 set($('percent'),air?'就绪':Math.floor(b.charge)+'%')
 $('boss').hidden=!boss
 if(boss){
  width($('boss').querySelector('i'),boss.hp/boss.max)
  set($('bossname'),(boss.mini?'精英 · ':'')+NAMES[boss.t])
  set($('bossact'),boss.stun>0?'眩晕':boss.wind>0?['冲撞','孵化','锯轮'][boss.t-6]+' '+boss.wind.toFixed(1)+'s':(boss.angry?'狂暴  ':'')+Math.ceil(boss.hp/boss.max*100)+'%')
 }
 if(b.time>notifyTill)$('msg').hidden=true
 const combo=$('combo')
 combo.hidden=b.combo<6
 if(!combo.hidden&&combo.dataset.n!==String(b.combo)){
  combo.innerHTML=b.combo+'<small>连 杀</small>';combo.dataset.n=b.combo
 }
 if(air&&!b.readyAt)b.readyAt=b.time
 const reminder=b.aim?'集火中 · 主炮伤害 +18%':b.time<5?'按住敌人集火，松开自动射击':b.time<9?'击杀获得经验，升级时选择强化':b.time<70&&air&&b.time-b.readyAt<3?'空袭就绪，点击右下角呼叫支援':''
 set($('remind'),reminder)
}
function update(now){
 requestAnimationFrame(update)
 let delta=clamp((now-last)/1000,0,.13);last=now
 if(!b){
  if(!document.hidden&&overlay.hidden&&now-menuTick>40){sparks($('embers'),now*.001,prefs.lite);menuTick=now}
  return
 }
 if(b.mode!=='play')return
 carry=Math.min(.25,carry+delta*speed);let ran=0
 while(carry>=1/60&&b.mode==='play'&&ran<15){
  b.tick(1/60);carry-=1/60;ran++
 }
 if(ran){
  paint.move(ran/60,b);frame++
  if(!prefs.lite||now-lastDraw>=31||b.mode!=='play'){paint.draw(b);lastDraw=now}
  if(frame%3===0||b.mode!=='play')hud()
 }
}
function overlayPage(name,title,en,body,close='back',extra=''){
 clearAim();screen=name;showModal(true);panel.className=name+' '+extra
 panel.innerHTML='<header><div><small>'+en+'</small><h2>'+title+'</h2></div>'+(close?'<button class="square" data-act="'+close+'" aria-label="关闭">'+icon('close')+'</button>':'')+'</header><div class="content">'+body+'</div>'
 panel.scrollTop=0;panel.setAttribute('aria-label',title)
}
const stars=n=>'<span class="stars">'+[0,1,2].map(i=>'<span class="'+(n>i?'active':'')+'">'+icon('star')+'</span>').join('')+'</span>'
const btn=(act,name,cl='')=>'<button class="'+cl+'" data-act="'+act+'">'+name+'</button>'
function maps(){
 const body=MAPS.map((m,i)=>'<button class="sector '+(profile.map===i?'sel':'')+'" data-act="area'+i+'" style="--map:url(assets/zone'+i+'.webp)"><img class="chief" src="assets/attack'+(i+6)+'.webp" alt=""><div class="region"><small>0'+(i+1)+' / '+['普通','困难','极限'][i]+'</small><h3>'+m.name+'</h3><p>'+m.mod+'</p><div class="line">'+stars(profile.win[i])+'<span>'+(profile.best[i]?'最高 '+profile.best[i]+' 波':'未出战')+'</span></div></div></button>').join('')
 overlayPage('maps','选择战区','SECTORS',body+'<p class="foot">每区 10 波。守住防线后，可携带当前配装进入无尽模式。</p>')
}
function parts(){return '<span class="parts">'+icon('gearbit')+profile.coins+'</span>'}
function armory(){
 let i=profile.gun,g=GUNS[i]
 let options=GUNS.map((q,j)=>'<button class="cannon '+(i===j?'sel':'')+'" data-act="gun'+j+'" aria-pressed="'+(j===i)+'"><img src="assets/gun'+j+'.webp" alt=""><b>'+q.name+'</b><small>'+q.code+'</small></button>').join('')
 let upgrades=['火控系统','合金装甲','空袭信标'].map((name,i)=>{
  const l=profile.mods[i],cost=LEVEL_COST[l]
  return '<div class="line mod">'+tile([8,10,15][i])+'<div><b>'+name+' <em>Lv.'+l+'</em></b><p>'+['全部伤害 +6%','防线耐久 +85','击杀充能 +7.5%'][i]+' / 级</p></div><button data-act="upgrade'+i+'" '+(cost?'':'disabled')+'>'+(cost?icon('gearbit')+cost:'已满级')+'</button></div>'
 }).join('')
 overlayPage('armory','军械库','ARMORY','<div class="guns">'+options+'</div><div class="weaponinfo"><strong>已装备</strong> '+g.desc+'<p>单发 '+Math.round(g.d*(1+.06*profile.mods[0]))+'　 射速 '+(1/g.delay).toFixed(1)+'/秒　 弹匣 '+g.mag+' 发</p></div><h3 class="section">永久改装 '+parts()+'</h3>'+upgrades+'<p class="foot">击杀感染者获得零件，改装效果对所有主炮生效。</p>')
}
function guide(page=0){
 let tabs=['操作','联动','敌情'].map((v,i)=>btn('tab'+i,v,page===i?'sel':'')).join('')
 let body=[
  ['防守 10 波','自动瞄准最靠近防线的敌人。按住敌人可集火，主炮增伤 18%，松开恢复自动。弹匣打空会自动换弹。'],
  ['战场装置','每波会出现一个可点击的装置。高架油桶会引爆火场，货港储罐能冻结敌人，熔炉核心会放电破甲。等敌人聚集后再触发。'],
  ['打断蓄力','敌人头上出现黄条时，按住目标集火。红色倒计时结束前打空黄条，就能打断它的攻击。'],
  ['升级与联动','升级时三选一，最多装备 4 种辅助武器。每局可免费重选 3 次。两种配对武器都达到 2 级时自动联动。'],
  ['呼叫空袭','击杀和时间都会充能。满能量后，点击右下角的空袭按钮，从近到远轰炸整条战线。'],
  ['结算与记录','通关得一星，防线剩余至少一半得两星，满耐久得三星。通关可继续无尽模式。零件、改装和纪录保存在本机浏览器。'],
  ['快捷键','空格呼叫空袭，P 或 Esc 暂停，1 / 2 / 3 选技能，R 重选，F 切换速度，E 引爆战场装置。']
 ].map(([k,v])=>'<div class="info"><b>'+k+'</b><p>'+v+'</p></div>').join('')
 if(page===1)body=DUOS.map((p,i)=>'<div class="duo">'+tile(i+12)+'<div><b>'+p.name+'</b><strong>'+SKILLS[p.a][0]+' Ⅱ ＋ '+SKILLS[p.b][0]+' Ⅱ</strong><p>'+p.desc+'</p></div></div>').join('')+'<p class="foot">两种武器各升至 2 级即可触发，原有武器效果保留。</p>'
 if(page===2)body=NAMES.map((n,i)=>'<div class="foe"><img src="assets/zeds'+i+'.webp" alt=""><div><b>'+n+'</b><p>'+(['群体涌入，适合用火场封路。','耐久稍高，容易掩护后排。','身穿橙衣，跑得快，留意战场两侧。','先破盾再击杀。磁轨炮和电击对盾更有效。','停在远处喷酸。蓄力时优先集火。','快速横移，冰冻可以阻止突袭。'][i]||MAPS[i-6].hint)+'</p></div></div>').join('')
 overlayPage('guide','作战手册','FIELD MANUAL','<div class="tabs">'+tabs+'</div>'+body)
}
function settings(){
 const opts=[['sound','游戏声音'],['music','战斗音乐'],['nums','伤害数字'],['shake','屏幕震动'],['lite','精简特效']]
 const list=opts.map(([k,v])=>'<button class="opt" data-act="pref_'+k+'" role="switch" aria-checked="'+prefs[k]+'">'+v+'<i></i></button>').join('')
 overlayPage('settings','系统设置','SETTINGS',list+'<p class="foot">'+(local?'设置与进度保存在此浏览器。':'无法使用本地存储，关闭页面后进度会丢失。')+'</p>')
}
function linkHint(id){
 const ix=DUOS.findIndex(d=>d.a===id||d.b===id)
 if(ix<0)return id<10?'主炮强化':'后勤支援'
 const d=DUOS[ix],alt=d.a===id?d.b:d.a
 if(b.pairs[ix])return '已联动 · '+d.name
 if(b.skills[alt]>=2&&b.skills[id]===1)return '激活 · '+d.name
 if(b.skills[alt]===0&&b.skills.filter((n,i)=>n&&i<6).length>=(b.skills[id]?4:3))return '辅助武器'
 return '联动 · '+SKILLS[alt][0]+' Ⅱ'
}
function showPick(){
 pickTime=performance.now();audio.music(true,true)
 const cards=b.draft.map((i,k)=>{
  let s=SKILLS[i],lv=b.skills[i]+1,link=linkHint(i)
  return '<button class="choice '+(link.startsWith('激活')?'gold':'')+'" data-act="pick'+k+'">'+tile(i)+'<span class="words"><span class="line"><b>'+s[0]+'</b><em>'+(lv===1?'新':('Lv.'+lv))+'</em></span><span class="explain">'+s[lv]+'</span><strong>'+link+'</strong></span></button>'
 }).join('')
 overlayPage('pick','选择强化','LEVEL UP  /  LV.'+pad(b.level),'<div class="choices">'+cards+'</div><div class="rerow"><span>选择后继续战斗</span><button data-act="reroll" '+(b.rerolls>0?'':'disabled')+'>'+icon('swap')+'重选 '+b.rerolls+'</button></div>','')
}
function resume(){
 b.mode=screen='play';showModal(false);last=performance.now();carry=0;clearAim();audio.music(true)
}
function pause(){
 if(!b||b.mode!=='play')return
 b.mode='paused';audio.music(false);pauseMenu()
}
function pauseMenu(){
 const build=b.skills.map((v,i)=>v?'<div>'+tile(i)+'<span>'+SKILLS[i][0]+' Lv.'+v+'</span></div>':'').join('')
 const links=DUOS.filter((d,i)=>b.pairs[i]).map(d=>d.name).join(' · ')
 overlayPage('pause','战斗暂停','PAUSED',summary()+'<h3 class="section">'+b.weapon.name+' · Lv.'+b.level+'</h3><div class="build">'+(build||'<p>击杀敌人升级后选择强化。</p>')+'</div>'+(links?'<div class="foot">'+links+'</div>':'')+'<div class="stack">'+btn('resume',icon('play')+'继续战斗','primary')+'<div class="minor line">'+btn('settings','设置')+btn('guide','手册')+btn('retreat','撤离')+'</div></div>','resume')
}
function summary(){
 return '<div class="summary">'+[[b.wave,'波次'],[b.kills,'击杀'],[b.peak,'最高连杀'],[timeStr(b.time),'用时']].map(([n,s])=>'<div><b>'+n+'</b><small>'+s+'</small></div>').join('')+'</div>'
}
function result(win){
 audio.music(false)
 let stats=b.stats.map((v,i)=>({v,name:i===0?b.weapon.name:i===7?'空袭':i===8?'战场装置':SKILLS[i-1][0]})).filter(q=>q.v>0).sort((a,b)=>b.v-a.v),total=stats.reduce((s,d)=>s+d.v,0)
 let report=stats.slice(0,4).map(d=>'<div class="performance"><span>'+d.name+'</span><div class="meter"><i style="width:'+100*d.v/total+'%"></i></div><b>'+Math.round(100*d.v/total)+'%</b></div>').join('')
 let hint=b.endless?'已守至第 '+b.wave+' 波':win?'携带当前强化和耐久继续作战，额外获得 2 次重选。':MAPS[b.map].hint
 const starsHtml=win?stars(b.hp===b.max?3:b.hp>=b.max*.5?2:1):''
 overlayPage('result',win?'防守成功':b.endless?'无尽战报':'防线失守',MAPS[b.map].name+' / '+(win?'VICTORY':'AFTER ACTION'),starsHtml+summary()+'<div class="line score"><b>'+b.points.toLocaleString('en-US')+' 分</b><span>零件 +'+paid+' '+icon('gearbit')+'</span></div>'+report+'<p class="foot">'+hint+'</p><div class="stack">'+(win?btn('more','继续无尽','primary'):btn('restart','再次出战','primary'))+'<div class="line minor">'+(win&&b.map<2?btn('next','下一战区'):'')+btn('home','返回基地')+'</div></div>','')
}
function back(){
 if(b&&b.mode==='paused'){if(screen==='pause')resume();else pauseMenu()}
 else if(!b){screen='home';showModal(false)}
}
function action(s){
 if(loading)return
 audio.init().catch(()=>{})
 if(s!=='sound'&&s!=='pref_sound'&&s!=='strike')audio.play('click')
 let i=Number(s.slice(-1))
 if(s.startsWith('area')){profile.map=i;save();refresh();back()}
 else if(s.startsWith('gun')){profile.gun=i;armory();save()}
 else if(s.startsWith('upgrade')){
  let cost=LEVEL_COST[profile.mods[i]]
  if(!cost)return
  if(cost>profile.coins){toast('还差 '+(cost-profile.coins)+' 个零件');return}
  profile.coins-=cost;profile.mods[i]++;save();armory();refresh();audio.play('equip')
 }
 else if(s.startsWith('tab'))guide(i)
 else if(s.startsWith('pref_')||s==='sound'){
  let k=s==='sound'?s:s.slice(5);prefs[k]=!prefs[k];audio.update();refresh();save()
  if(k==='lite')size()
  if(s!=='sound')settings()
  if(prefs.sound)audio.play('equip')
 }
 else if(s.startsWith('pick')&&b?.mode==='pick'){
  if(performance.now()-pickTime<150||b.draft[i]===undefined)return
  b.choose(i);syncGear();resume();hud()
 }
 else switch(s){
  case 'maps':maps();break
  case 'armory':armory();break
  case 'guide':guide();break
  case 'settings':settings();break
  case 'back':back();break
  case 'play':case 'restart':start();break
  case 'next':profile.map=(profile.map+1)%MAPS.length;save();start();break
  case 'pause':pause();break
  case 'resume':if(b?.mode==='paused')resume();break
  case 'retreat':
   overlayPage('confirm','撤离战区','EVACUATION','<p>当前强化将清空，本局可带回 '+b.reward+' 个零件。</p><div class="stack">'+btn('resume','继续战斗','primary')+btn('home','确认撤离')+'</div>','back');break
  case 'speed':if(b?.mode==='play'){speed=speed===1?1.5:speed===1.5?2:1;hud()}break
  case 'strike':if(b?.mode==='play'){if(b.charge>=100)b.strike();else toast('空袭充能中 · '+Math.floor(b.charge)+'%')}break
  case 'reroll':if(b?.mode==='pick')b.reroll();break
  case 'more':if(b?.mode==='won'){b.more();resume();hud()}break
  case 'home':home();break
 }
}
document.addEventListener('click',e=>{
 let btn=e.target.closest('button')
 if(btn&&!overlay.hidden&&!panel.contains(btn))return
 if(btn&&!btn.disabled)action(btn.dataset.act)
 else if(e.target===overlay&&!['pick','result'].includes(screen))back()
})
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 let k=e.key.toLowerCase()
 if(k==='escape'||k==='p'){
  if(screen==='play')action('pause')
  else if(!['pick','result'].includes(screen))back()
 }else if(screen==='pick'){
  if(['1','2','3'].includes(k))action('pick'+(Number(k)-1))
  if(k==='r')action('reroll')
 }else if(screen==='play'){
  if(k===' '){e.preventDefault();action('strike')}
  if(k==='f')action('speed')
  if(k==='e')b.detonate()
 }else if(screen==='home'&&k==='enter'&&document.activeElement===document.body)action('play')
})
const field=$('field')
field.addEventListener('pointerdown',e=>{
 if(!b||b.mode!=='play'||held!==null)return
 e.preventDefault()
 const p=paint.pointer(e),q=b.canister
 if(q&&Math.hypot((p.x-q.x)*paint.sx,p.y-q.y)<Math.max(35,40*paint.scale)){
  b.detonate();return
 }
 held=e.pointerId;field.setPointerCapture(held);b.aim=p
})
field.addEventListener('pointermove',e=>{if(held===e.pointerId&&b?.mode==='play')b.aim=paint.pointer(e)})
for(let k of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(k,e=>{if(e.pointerId===held)clearAim()})
field.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();audio.music(false)}})
window.addEventListener('blur',()=>{clearAim();pause()})
window.addEventListener('resize',size);window.addEventListener('pageshow',size)
refresh();size();requestAnimationFrame(update)
window.addEventListener('load',()=>{loadArt().then(()=>tracking=true).catch(()=>{})})
