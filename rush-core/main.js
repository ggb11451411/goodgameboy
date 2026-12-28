import {Scene,load} from './paint.js?v=ir3'
import {Run} from './battle.js?v=ir3'
import {WIDTH,slot,lane} from './lanes.js?v=ir3'
import {ROUTES,UPG,WPN,clamp,costs} from './mission.js'
import {AudioBus} from './sound.js'
const $=id=>document.getElementById(id),cv=$('world'),id=document.body.dataset.id,tank=id==='ironrush',mode=+tank
const storage='ggb.'+id+'.sprint.2'
const pad=n=>('0'+n).slice(-2)
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const old=tank?null:read('ggb.deadshift.v1',null)
const refund=Array.isArray(old?.profile?.mods)?old.profile.mods.slice(0,3).reduce((a,b)=>a+[0,50,150,310,550,910][clamp(b|0,0,5)],0):0
const user=read(storage,{mods:[0,0,0],coins:refund+Math.max(0,Number(old?.profile?.coins)||0),open:0,level:0,top:[],endless:0,played:0,alert:old?.profile?true:false,sound:old?.prefs?.sound??true,music:old?.prefs?.music??true,shake:old?.prefs?.shake??!matchMedia('(prefers-reduced-motion:reduce)').matches})
let local=true,en=(new URLSearchParams(location.search).get('ggbLang')||user.lang||'zh')==='en'
function save(){try{localStorage.setItem(storage,JSON.stringify(user))}catch{local=false}}
const tr=(a,b)=>en?b:a,loc=p=>p[+en]
let stage=clamp(user.level|0,0,Math.min(11,user.open)),scene,run,state='loading',panel='',last=0,acc=0,drag=null,key={},clock=0,ticket=0,done=0,lastHit=0
const prefs={tank,sound:user.sound,music:user.music},audio=new AudioBus(prefs)
const icons={
 book:'M4 4h6l2 2 2-2h6v15h-6l-2 2-2-2H4z M12 6v15',
 gear:'M6 4 9 5 10 2H14L15 5 18 4 21 8 19 10 19 14 21 16 18 20 15 19 14 22H10L9 19 6 20 3 16 5 14 5 10 3 8Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 close:'M5 5 19 19 M5 19 19 5',go:'M6 3 21 12 6 21Z',pause:'M7 5H9V19H7Z M15 5H17V19H15Z',
 next:'M9 5 16 12 9 19',swap:'M3 8 7 4M3 8 7 12M3 8H18M21 16 17 12M21 16 17 20M21 16H6',
 maps:'M2 5 8 3 16 6 22 4V19L16 21 8 18 2 20Z M8 4V17 M16 7V20',
 boost:'M3 18 12 12 21 18M3 11 12 5 21 11',coins:'M12 2 21 7 21 17 12 22 3 17 3 7Z M9 10H15V15H9Z',
 kill:'M8 21H16V18C23 15 22 3 12 3S1 15 8 18Z M7 11 10 12 8 13 Z M17 11 14 12 16 13Z M12 18V21',
 cross:'M12 1V7M12 17V23M1 12H7M17 12H23 M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0',
 ice:'M12 2V22M3 7 21 17M3 17 21 7M9 4 12 7 15 4M9 20 12 17 15 20M3 10 7 9 6 5M18 19 17 15 21 14M3 14 7 15 6 19M18 5 17 9 21 10',
 flash:'M13 2 3 14H11L10 22 21 9H13Z',drag:'M2 12H22M7 7 2 12 7 17M17 7 22 12 17 17'
}
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['go','pause','flash'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
function btn(action,txt,cls='',disabled=false){return '<button data-a="'+action+'" class="'+cls+'"'+(disabled?' disabled':'')+'>'+txt+'</button>'}
function set(k,v){let el=$(k);if(el._value!==v){el.innerHTML=v;el._value=v}}
function toast(msg,ms=1800){$('toast').hidden=false;$('toast').textContent=msg;clearTimeout(ticket);ticket=setTimeout(()=>$('toast').hidden=true,ms)}
function levelName(n){return n>11?tr('无尽 · ','Endless · ')+(n-11):ROUTES[mode][2*n+(+en)]}
function setup(){
 document.documentElement.lang=tr('zh-Hans','en')
 let h=tank?tr('钢铁<em>洪流</em>','IRON <em>RUSH</em>'):tr('尸潮<em>突围</em>','DEAD<em>SHIFT</em>')
 set('name','<span>'+h+'</span><small>'+(tank?tr('IRON RUSH','ARMORED RUN'):tr('DEADSHIFT','HIGHWAY RUN'))+'</small>')
 let b=(a,k,t,both=false)=>document.querySelectorAll('[data-a="'+a+'"]').forEach(el=>{
  if(el.closest('#modal')||el.id==='map')return
  el.setAttribute('aria-label',t);el.innerHTML=icon(k)+(both?t:'')
 })
 b('guide','book',tr('玩法','How to play'));b('settings','gear',tr('设置','Settings'));b('boost','boost',tr('改装','Upgrades'),true)
 b('maps','maps',tr('关卡','Stages'),true);b('go','go',tank?tr('启动战车','ROLL OUT'):tr('开始突围','RUN'),true)
 b('pause','pause',tr('暂停','Pause'))
 set('map','<strong>'+pad(stage+1)+'</strong> '+levelName(stage)+icon('next'));$('map').setAttribute('aria-label',tr('切换关卡','Select stage'))
 set('tip',icon('drag')+(tank?tr('点按或拖动换道 · 只打正前方','Tap or drag · Fire straight ahead'):tr('左右拖动开始 · 自动开火','Drag to start · Auto-fire')))
 set('bolt',icon(tank?'flash':'ice'))
}
function prepare(){
 run=new Run(tank,stage,user.mods,events,en,stage>11?Math.floor(Math.random()*100000):0)
 scene.reset();scene.shake=user.shake
}
function home(){
 backPlay=false;state='home';panel='';drag=null;key={};$('home').hidden=false;$('play').hidden=$('modal').hidden=true;$('toast').hidden=true
 audio.music(false);prepare();setup()
 if(user.alert){toast(tr('旧版零件已转入，共 '+user.coins+' 枚','Parts carried over: '+user.coins),3400);user.alert=false;save()}
}
function go(fresh=true){
 if(!scene)return
 if(fresh||state!=='home'||stage>=12)prepare()
 audio.init();audio.music(true);audio.play('loaded');$('home').hidden=$('modal').hidden=true;$('play').hidden=false
 state='play';panel='';done=0;key={};acc=0;last=performance.now();$('toast').hidden=true;lastHit=0
 set('route','<b>'+(stage<12?pad(stage+1):'∞ '+(stage-11))+'</b> '+levelName(stage));set('ability',run.ability)
 hud()
}
function events(k,d){
 if(k==='end'){audio.play('end',d);audio.music(false);done=.62;settle(d.win);drag=null;return}
 scene.emit(k,d)
 if(k==='cast'){audio.play(tank?'strike':'ice');audio.play('blast',{src:7})}
 else if(k==='reward'){audio.play('pick');audio.play('blast',{src:7})}
 else if(k==='pass'){
  if(d.n>0&&run.time-lastHit>.105){audio.cue('foley',.29,.09,1.6+run.power%7*.09,.16,'gate',.09);audio.tone(500+run.power%9*27,1080,.12,.075,'triangle');lastHit=run.time}
 }else if(k==='hurt'){audio.play('damage')}
 else if(k==='boom')audio.play('blast',{src:d.r>16?7:0})
 else if(k==='warn')audio.play('cast',{e:{boss:1}})
 else if(k==='boss'||k==='shot'||k==='evolve')audio.play(k,d)
}
function hud(){
 let g=run,p=clamp(g.dist/g.finish,0,1)
 $('bar').style.transform='scaleX('+p+')'
 set('progress',Math.floor(p*100)+'%');set('kill',icon('kill')+g.kills)
 set('pickup',icon(tank?'flash':'cross')+(tank?tr('火力 ','PWR ')+g.power:tr('小队 ','TEAM ')+g.hp))
 set('combo',g.combo>5&&!g.boss?'<b>'+g.combo+'</b> '+tr('连杀','COMBO'):'')
 set('stat',tank?g.hp+'<small>/ '+g.max+' '+tr('装甲','HP')+'</small>':g.hp+'<small>'+tr('人存活','ALIVE')+'</small>')
 set('detail',tank?[tr('侦察坦克','Scout'),tr('双管重坦','Twin guns'),tr('四联主炮','Quad guns')][g.rank]+' · '+tr('支援 ','Allies ')+g.allies.reduce((s,v)=>s+v,0):loc(WPN[g.gun])+' Lv.'+g.weaponLv)
 $('foe').hidden=!g.boss
 if(g.boss){let b=g.boss;set('bossTitle','<strong>'+g.bossName+'</strong><b>'+Math.max(0,Math.ceil(b.hp/b.max*100))+'% · '+Math.max(0,Math.ceil(38-b.elapsed))+'s</b>');$('bossHP').style.transform='scaleX('+clamp(b.hp/b.max,0,1)+')'}
 let full=g.energy>=99.99
 $('fill').style.transform='scaleY('+g.energy*.01+')'
 set('charge',full?tr('释放','FIRE'):Math.floor(g.energy)+'%');$('special').classList.toggle('ready',full)
 let hint=''
 if(g.boss&&g.boss.elapsed<2.8)hint=tank?tr('切到首领所在道开火 · 躲开红区','Fire in the boss’s lane · Dodge red zones'):tr('跟住首领开火，躲开红色区域','Track the boss. Dodge the red lanes.')
 else if(stage===0&&!g.boss){
   if(g.time<2.55)hint=tank?tr('点左道穿门 · 炮弹只打当前道','Tap left for power · Shots stay in your lane'):tr('向右穿蓝门 · 增加队员','Move right through blue to gain allies')
   else if(g.time<4.45)hint=tank?tr('切到右道 · 打碎直升机墙','Switch right to break the gunship wall'):tr('切向两侧 · 打爆轮胎换枪','Move to a side and shoot the tires')
   else if(g.time<8.4&&tank)hint=tr('贴边走蓝门修甲 · 橙门加更多火力','Outer blue repairs · Orange boosts firepower')
 }
 $('hint').hidden=!hint;if(hint)set('hint',hint)
}
function dialog(name,title,sub,body,close=true){
 state='panel';panel=name;drag=null;key={}
 const box=$('screen')
 box.innerHTML='<div class="eyebrow">'+sub+'</div><h2>'+title+'</h2>'+(close?'<button aria-label="'+tr('返回','Back')+'" data-a="back" class="sq x">'+icon('close')+'</button>':'')+body
 box.setAttribute('aria-label',title);$('modal').hidden=false;box.scrollTop=0
}
function stack(...items){return '<div class="stack">'+items.join('')+'</div>'}
function guide(){
 let list=tank?[
  ['↔',tr('点按或左右拖动换道。坦克和援军只沿当前车道直射。换道后，已发射的炮弹仍沿原道飞行。','Tap or drag to switch lanes. Your tank and allies fire straight down one lane. Rounds already fired stay in their lane.')],
  ['+1',tr('橙门加更多火力。贴外沿过蓝门，额外修 2 点装甲。火力到 10、35 时换装双管、四联主炮。','Orange gives more power. Move to the edge for blue gates to repair 2 armor. Guns evolve at 10 and 35 power.')],
  ['▦',tr('对准方块墙开火，击碎后召来直升机、火箭车或机甲。撞上未打碎的墙会受损。','Destroy tiled walls to recruit gunships, missile trucks or mechs. An intact wall hurts you.')],
  ['100%',tr('点右下角连续轰炸当前道。切到首领所在道开火，避开红区，38 秒内击败它。','Tap bottom right to bombard your lane. Switch to the boss’s lane to fire. Dodge red zones and beat it within 38s.')]
 ]:[
  ['↔',tr('拖动小队，脚下队长的位置决定过哪扇门。主枪朝前自动射击，冰弩手能冻住僵尸。','Drag your squad. Your leader chooses the gate. Auto-fire clears the road, and the ice archer freezes enemies.')],
  ['+9',tr('蓝门加人，红门减人。带「击破」的门打到 0 变成 +16。小队上限 99 人。','Blue adds allies. Red removes them. Shoot a BREAK gate down to zero for +16. Squad limit 99.')],
  ['100',tr('对准轮胎打到 0，立刻换枪。同种武器重复拾取会升级。避开路障，打爆油桶清场。','Shoot tires down to zero to equip a gun. Duplicates level it up. Avoid barricades and blast fuel drums.')],
  ['100%',tr('点右下角发动寒冰箭雨。首领战要对准目标，避开红区，38 秒内击败它。','Unleash a frost volley at bottom right. Stay on target and dodge red zones. Beat the boss in 38s.')]
 ]
 dialog('guide',tr('作战手册','Field guide'),tank?'IRON RUSH':'DEADSHIFT',list.map(([h,t])=>'<div class="hintbox"><span>'+h+'</span>'+t+'</div>').join('')+'<p class="footnote">'+tr('键盘 A / D 或 ← → 移动，空格放技能，P 暂停。','Move with A / D or ← →, Space for ability, P to pause.')+'</p>'+stack(btn(backPlay?'resume':'go',tr('进入战斗','To battle'),'main')))
}
let backPlay=false
function maps(){
 let cells=''
 for(let i=0;i<12;i++)cells+=btn('lv'+i,'<small>'+pad(i+1)+(user.top[i]?' ✓':'')+'</small>'+levelName(i),i===stage?'current':user.top[i]?'done':'',user.open<i)
 dialog('maps',tr('选择关卡','Choose a stage'),'01 — 12','<p>'+tr('击败关底首领后解锁下一关。','Beat a stage boss to unlock the next stage.')+'</p><div class="grid">'+cells+'</div>'+stack(btn('lv12',tr('无尽挑战','Endless')+(user.open<12?' · '+tr('通关后开启','Finish stage 12'):user.endless?' · '+user.endless:''),'',user.open<12)))
}
function boost(){
 const desc=tank?[tr('初始装甲 +10','Starting armor +10'),tr('主炮伤害 +8.5%','Cannon damage +8.5%'),tr('充能速度 +8%，持续时间 +0.22 秒','Charge +8%, duration +0.22s')]:[tr('出发时额外增加 1 人','Start with one more ally'),tr('主枪伤害 +8.5%','Weapon damage +8.5%'),tr('充能速度 +8%，持续时间 +0.22 秒','Charge +8%, duration +0.22s')]
 const rows=UPG[mode].map((name,i)=>{
  const lv=user.mods[i],maxed=lv>=costs.length
  return '<div class="line"><div><b>'+loc(name)+' <span class="accent">Lv.'+lv+'</span></b><p>'+desc[i]+'</p></div>'+btn('up'+i,maxed?tr('满级','MAX'):icon('coins')+costs[lv],'',maxed)+'</div>'
 })
 dialog('boost',tr('永久改装','Workshop'),'WORKSHOP','<div class="statline">'+tr('可用零件','Parts')+'<span>'+user.coins+'</span></div>'+rows.join('')+'<p class="footnote">'+tr('战斗结束后按击杀和战利品发放零件。','Earn parts from kills and supplies after every run.')+'</p>'+stack(btn('go',tr('出发','Start'),'main')))
}
function settings(){
 let rows=[['sound',tr('音效','Sound')],['music',tr('背景音乐','Music')],['shake',tr('画面震动','Camera shake')],['lang',tr('语言','Language')]].map(([k,title])=>'<div class="line"><b>'+title+'</b>'+btn('pref'+k,k==='lang'?tr('简体中文','English'):user[k]?tr('开启','On'):tr('关闭','Off'))+'</div>')
 dialog('settings',tr('设置','Settings'),'GGB',rows.join('')+'<p class="footnote">'+(local?tr('进度保存在此浏览器。','Progress saves in this browser.'):tr('本地存储不可用，进度仅本次有效。','Storage is unavailable. Session only.'))+'</p>'+stack(btn('back',tr('完成','Done'),'main'),backPlay?'':'<a href="/">GGB · '+tr('返回大厅','Arcade')+'</a>'))
}
function summary(){
 let g=run
 return '<div class="summary">'+[[g.kills,tr('击杀','Kills')],[g.peak,tr('最高连杀','Max combo')],[g.opened,tank?tr('载具墙','Walls'):tr('武器箱','Crates')]].map(([n,s])=>'<div><span>'+n+'</span><small>'+s+'</small></div>').join('')+'</div>'
}
function pause(){
 if(state!=='play'||run.mode!=='run')return
 backPlay=true;audio.music(false);paused()
}
function paused(){
 dialog('pause',tr('战斗暂停','Paused'),levelName(stage),summary()+stack(btn('resume',icon('go')+tr('继续','Resume'),'main'),'<div class="row">'+btn('guide',tr('玩法','Guide'))+btn('settings',tr('设置','Settings'))+'</div>',btn('go',tr('重新开始','Restart')),btn('home',tr('退出本局','Quit run'))),false)
}
function resume(){state='play';panel='';backPlay=false;$('modal').hidden=true;last=performance.now();audio.init();audio.music(true)}
function back(){if(panel==='pause')resume();else if(backPlay)paused();else home()}
function settle(win){
 let g=run;user.played++;user.coins+=g.earned
 if(win){
  if(stage<12){
   user.top[stage]=Math.max(user.top[stage]||0,g.score)
   user.open=Math.max(user.open,stage+1);user.level=Math.min(stage+1,11)
  }else user.endless=Math.max(user.endless,stage-11)
 }
 save()
}
function results(){
 let g=run,win=g.mode==='won';backPlay=false
 let info=win?(stage===11?tr('全部关卡已突破，无尽挑战已开启。','Campaign complete. Endless unlocked.'):tr('通关用时 ','Clear time ')+Math.floor(g.time)+'s'):g.boss?(g.boss.elapsed>38?tr('时间耗尽。跟住首领的位置开火。','Time out. Follow the boss to keep hitting it.'):tr('避开红色预警，再横移反打。','Evade the red lanes, then return fire.')):tank?tr('先叠火力，再打墙叫援军。蓝门可以修甲。','Build power, then break a wall. Blue gates repair armor.'):tr('队长对准蓝门，避开路障。红桶能一次带走整群。','Aim for blue gates. Destroy fuel drums to wipe out the horde.')
 dialog('report',win?tr('突围成功','Victory'):tr('突围失败','Overrun'),levelName(stage),summary()+'<div class="statline">'+tr('得分 ','Score ')+g.score+'<span>'+tr('零件 +','Parts +')+g.earned+'</span></div><p class="footnote">'+info+'</p>'+stack(win?btn('next',stage===11?tr('挑战无尽','Go endless'):tr('下一关','Next stage'),'main'):btn('go',tr('再来一次','Retry'),'main'),'<div class="row">'+(win?btn('go',tr('重打','Replay')):btn('boost',tr('改装','Upgrade')))+btn('home',tr('返回','Home'))+'</div>'),false)
}
function action(a){
 if(!a||!scene)return
 if(a==='special'){if(state==='play'&&run.mode==='run'&&!run.use())toast(tr('击杀和过门可充能','Charge up with kills and gates'),900);return}
 if(a==='go'||a==='next'){if(a==='next')stage++;backPlay=false;go();return}
 if(a==='pause'){pause();return}
 if(a==='resume'){resume();return}
 if(a==='back'){back();return}
 if(a==='home'){backPlay=false;stage=clamp(user.level,0,11);home();return}
 if(a==='guide'){guide();return}
 if(a==='settings'){settings();return}
 if(a==='maps'){maps();return}
 if(a==='boost'){boost();return}
 if(a.startsWith('lv')){
  let n=+a.slice(2);if(n>user.open)return;stage=n
  if(stage<12){user.level=n;save()}home();return
 }
 if(a.startsWith('up')){
  let i=+a.slice(2),cost=costs[user.mods[i]]
  if(cost<=user.coins){user.coins-=cost;user.mods[i]++;save();audio.play('pick');boost()}
  else toast(tr('还差 '+(cost-user.coins)+' 个零件','Need '+(cost-user.coins)+' more parts'))
  return
 }
 if(a.startsWith('pref')){
  let p=a.slice(4)
  if(p==='lang'){en=!en;user.lang=tr('zh','en');run.en=+en;setup();set('ability',run.ability);set('route','<b>'+pad(stage+1)+'</b> '+levelName(stage))}
  else {user[p]=!user[p];prefs[p]=user[p];scene.shake=user.shake;audio.update()}
  save();settings()
 }
}
document.addEventListener('click',e=>{let a=e.target.closest('button[data-a]');if(a&&!a.disabled)action(a.dataset.a)})
cv.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag||!scene)return
 let launch=state==='home'
 if(launch){backPlay=false;go(false)}
 if(state!=='play'||run.mode!=='run')return
 cv.setPointerCapture(e.pointerId)
 if(tank){
  const p=clamp(1-(scene.floor-e.clientY)*scene.k/scene.sy,.5,1)
  const tap=clamp((e.clientX-scene.w/2)*100/(scene.rw*p),-44,44)
  // Allow a thumb to start a relative drag low on screen without moving the tank on touch-down.
  const relative=e.pointerType!=='mouse'&&e.clientY>=scene.h*.61&&!launch
  if(!relative)run.target=slot(tap)
  drag={id:e.pointerId,x:e.clientX,base:relative?run.target:tap,touch:e.pointerType!=='mouse',tap:relative?tap:null,start:e.timeStamp}
  return
 }
 let base=run.x
 if(e.pointerType==='mouse'||e.clientY<scene.h*.61){
   let p=clamp(1-(scene.floor-e.clientY)*scene.k/scene.sy,.5,1)
   base=run.target=clamp((e.clientX-scene.w/2)*100/(scene.rw*p),-44,44)
 }
 drag={id:e.pointerId,x:e.clientX,base,touch:e.pointerType!=='mouse'}
})
cv.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||state!=='play')return
 if(tank&&drag.tap!=null){
  if(Math.abs(e.clientX-drag.x)<7)return
  drag.tap=null
 }
 let gain=100*(drag.touch?1.4:1)/scene.rw,raw=drag.base+(e.clientX-drag.x)*gain
 if(Math.abs(raw)>44){drag.base=clamp(raw,-44,44);drag.x=e.clientX}
 run.target=tank?slot(raw):clamp(raw,-44,44)
})
for(let type of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(type,e=>{
 if(drag?.id!==e.pointerId)return
 if(type==='pointerup'&&drag.tap!=null&&e.timeStamp-drag.start<350)run.target=slot(drag.tap)
 drag=null
})
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||!scene)return
 let k=e.key.toLowerCase()
 if(k==='p'||e.key==='Escape'){
  if(!e.repeat){if(state==='play')pause();else if(state==='panel'&&panel!=='report')back()}
  return
 }
 if(state==='panel')return
 if(['arrowleft','arrowright','a','d',' ','enter'].includes(k)){
  if(e.target.closest?.('button')&&state==='home'&&[' ','enter'].includes(k))return
  e.preventDefault()
  if(state==='home')go(false)
  else if(k===' '&&!e.repeat)action('special')
  if(tank&&['arrowleft','arrowright','a','d'].includes(k)){
   const dir=k==='a'||k==='arrowleft'?-1:1
   if(!e.repeat)run.target=slot((lane(run.target)+dir)*WIDTH)
  }else key[k]=1
 }
})
document.addEventListener('keyup',e=>{delete key[e.key.toLowerCase()]})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();last=performance.now()})
window.addEventListener('blur',()=>{key={};drag=null;pause()})
window.addEventListener('resize',()=>{scene?.resize();drag=null})
function loop(t){
 let dt=clamp((t-last)*.001,0,.13);last=t
 if(state==='play'){
  if(run.mode==='run'){
   acc+=dt;let dir=+(!!(key.arrowright||key.d))-(!!(key.arrowleft||key.a))
   if(!tank&&dir)run.target=clamp(run.target+dir*dt*92,-44,44)
   while(acc>=1/60){run.tick(1/60);acc-=1/60}
   hud()
  }else if((done-=dt)<=0){results()}
  scene.render(run,dt,false)
 }else if(state==='home'){
  clock+=dt;if(clock>.032){scene.render(run,clock,true);clock=0}
 }
 requestAnimationFrame(loop)
}
async function boot(){
 try{
  await load(tank);scene=new Scene(cv,tank);$('splash').hidden=true;home();scene.render(run,0,true);last=performance.now();requestAnimationFrame(loop)
 }catch(err){console.error(err);$('splash').innerHTML='<b>'+tr('加载中断','Load interrupted')+'</b><button id="reload">'+tr('重新加载','Reload')+'</button>';$('reload').onclick=()=>location.reload()}
}
boot()
