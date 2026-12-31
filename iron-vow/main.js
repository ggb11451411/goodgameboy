const ggbT = globalThis.GGB?.t ?? (text => text);
import {heroes} from './roster.js'
import {enter} from './link.js?v=rejoin1'
import {Challenger,Referee,mirror} from './versus.js'
let room=null,remote=null,hostGame=null,visitor=null,series=0,locked=false,joining=0,bot=-1
import {build,render,resolution,clang,adjust} from './stage.js?perf=1'
import {Duel,parryWindow,fakeWindow,cueTime,canRush,dodgeCost,rushCost} from './duel.js'
import {Practice,lessons} from './practice.js'
import {unlock,volume,sound,suspend,score} from './sound.js'
const $=id=>document.getElementById(id),body=document.body,buttons=(id)=>[...$(id).querySelectorAll('button')]
const {min,max,abs,sin,cos,random,hypot,PI}=Math
const touchDevice=()=>navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
const prefs={hero:0,level:1,sounds:1,music:1,quality:1,shakes:1,controls:1}
try{const saved=JSON.parse(localStorage.getItem('ironvow1'));for(let k in prefs)if(Number.isInteger(saved?.[k])&&saved[k]>=0&&saved[k]<=(k==='hero'?5:['sounds','shakes'].includes(k)?1:2))prefs[k]=saved[k]}catch{}
function save(){try{localStorage.setItem('ironvow1',JSON.stringify(prefs))}catch{}}
let mode='home',panel='',duel=null,rotation=.46,time=0,hit=0,shake=0,feedback=0,cine=0,speed=0,tipTimer
let demo={k:true,x:0,z:0,angle:.43,dir:1},held=new Set(),stick=[0,0],joyId=null,guardId=null,spinId=null,spinX=0,mouse=[0,0],mouseTime=0
const menuButtons=[...document.querySelectorAll('.startActions button')]
let selected=0,muted=false,lessonIndex=null
function highlightHome(i){
 selected=(i+menuButtons.length)%menuButtons.length
 menuButtons.forEach((b,j)=>b.classList.toggle('selected',j===selected))
}
menuButtons.forEach((b,j)=>b.onpointerenter=()=>highlightHome(j))
const playing=()=>mode==='arena'&&!panel&&!frozen()&&duel?.phase==='play'
const name=f=>heroes[f.hero].name
function tip(s){
 $('toast').hidden=false;$('toast').textContent=s;clearTimeout(tipTimer);tipTimer=setTimeout(()=>$('toast').hidden=true,2100)
}
function resetInput(){
 if(visitor)visitor.vector=[0,0]
 held.clear();joyId=guardId=spinId=null;mouse=[0,0];stick=[0,0]
 $('stick').firstChild.style.transform=''
 $('pad').classList.remove('pressed')
 if(duel){duel.player.move=[0,0];duel.player.buffer=null}
}
function screen(s){
 mode=s;body.dataset.mode=s
 for(let id of ['home','arena','select'])$(id).hidden=s!==id
 body.classList.remove('playing','training','finale')
 lessonIndex=null
 $('drill').hidden=$('choice').hidden=true
 $('announce').textContent=$('event').textContent=''
 for(let el of document.querySelectorAll('.teach'))el.classList.remove('teach')
 $('hurt').style.opacity=0;modal('');resetInput()
}
function modal(id){
 if(panel==='online'&&id!=='online')joining++
 panel=id;$('veil').hidden=!id
 for(let child of $('panel').children)if(child.id!=='close')child.hidden=child.id!==id+'Panel'
 $('close').hidden=id==='summary'||id==='trained'
 updateScore()
 $('panel').scrollTop=0
 resetInput()
}
function close(){
 if(panel==='trained'){select();return}
 if(panel==='summary')return
 if(panel==='pause'||mode!=='arena')modal('')
 else modal('pause')
}
function pause(){if(mode==='arena'&&!panel&&duel.phase!=='summary')modal('pause')}
function updateScore(){
 score(panel==='summary'||panel==='trained'?'bow':panel?'pause':mode!=='arena'?'home':
       duel?.practice?'practice':duel?.phase==='play'?'battle':duel?.phase==='intro'?'intro':'bow')
}
function setTouch(force=false){
 const on=prefs.controls===2||(prefs.controls===1&&(touchDevice()||force))
 if(body.classList.toggle('touch',on)&&lessonIndex!==null)$('task').textContent=lessons[lessonIndex][2]
 else if(!on&&lessonIndex!==null)$('task').textContent=lessons[lessonIndex][1]
}
function mixAudio(){
 const audible=!muted&&(prefs.sounds||prefs.music)
 volume(audible,prefs.sounds,prefs.music)
 $('audio').querySelector('use').setAttribute('href',audible?'#sound':'#mute')
 $('audio').title=audible?ggbT('关闭声音'):ggbT('开启声音')
}
function highlight(id,i){
 buttons(id).forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)})
}
function set(id,i){
 if(id==='devices'){guide(i);return}
 prefs[id]=i
 if(id==='hero'){
   const h=heroes[i];demo.k=h.k;demo.hero=i;rotation=.46;speed=0
   $('land').textContent=h.land;$('warrior').dataset.land=h.land
   $('warrior').textContent=name(demo)
   const w=h.weapon
   $('style').textContent=w.label+'　·　'+h.style
   $('attributes').textContent=(w.range>2.3?ggbT('超长'):w.range>2?ggbT('长距'):ggbT('短距'))+ggbT('　伤害 ')+w.damage+ggbT('　压架势 ')+w.posture+ggbT('　耗精 ')+w.cost
 }else if(id==='sounds'||id==='music'){
   muted=false;mixAudio()
 }else if(id==='quality')resolution(i)
 else if(id==='controls')setTouch()
 highlight(({hero:'heroes',level:'levels'})[id]||id,i)
}
function guide(i){
 highlight('devices',i)
 const table=[[ggbT('移动'),'WASD',ggbT('左摇杆')],[ggbT('换向'),ggbT('鼠标划动 / 方向键'),ggbT('在出刀区左、上、右滑')],[ggbT('出刀'),ggbT('左键 / J'),ggbT('点按出刀')],[ggbT('闪避'),ggbT('空格'),ggbT('点按闪避')]]
 $('guide').innerHTML=table.map(a=>'<div>'+a[0]+'<b>'+a[i+1]+'</b></div>').join('')
}
$('heroes').innerHTML=heroes.map(h=>'<button title="'+h.land+' · '+h.weapon.label+'"><svg><use href="#'+h.icon+'"/></svg>'+h.short+'</button>').join('')
for(let id of [...Object.keys(prefs),'devices']){
 let group=({hero:'heroes',level:'levels'})[id]||id
 buttons(group).forEach((b,j)=>b.onclick=()=>{set(id,j);save();if(id==='sounds'||id==='music')unlock()})
 set(id,prefs[id]??+touchDevice())
}
document.addEventListener('pointerdown',e=>{unlock();if(e.pointerType==='touch')setTouch(true)},{capture:true})
document.addEventListener('click',e=>{if(e.target.closest('button')&&mode!=='arena')sound('click')},true)
$('audio').onclick=()=>{
 if(!prefs.sounds&&!prefs.music){set('sounds',1);set('music',1);save()}
 else muted=!muted
 mixAudio();unlock();sound('click')
}
$('full').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
  else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen()
  else tip(ggbT('请横屏游玩，或添加到主屏幕'))
 }catch{tip(ggbT('浏览器未允许全屏，请横屏游玩'))}
}
$('options').onclick=$('opts').onclick=()=>modal('settings')
for(const b of document.querySelectorAll('.help'))b.onclick=()=>{guide(+body.classList.contains('touch'));modal('help')}
document.querySelector('.settings').onclick=()=>modal('settings')
for(let id of ['ok','got','close','resume'])$(id).onclick=close
$('pause').onclick=pause
function select(){
 if(room){home();return}
 highlightHome(0);build();duel=null;rotation=.46;speed=0;screen('select')
}
$('choose').onclick=$('ready').onclick=$('skip').onclick=select
$('homeBtn').onclick=$('exit').onclick=$('leavePractice').onclick=home
for(let b of document.querySelectorAll('.leave'))b.onclick=select
function start(training){
 build();duel=null;screen('arena');cine=shake=hit=feedback=acc=0
 if(training){
   body.classList.add('playing','training')
   $('drill').hidden=false
   duel=new Practice(prefs.hero,signal)
 }else{
   const pool=heroes.filter(h=>h.hero!==prefs.hero)
   duel=new Duel(prefs.hero,prefs.level,signal,Math.random,bot<0?pool[Math.floor(random()*pool.length)].hero:bot)
   refreshHud()
 }
 updateScore()
}
$('fight').onclick=()=>room?$('prepared').click():start(false)
$('again').onclick=()=>room?restoreLobby():start(false)
$('train').onclick=$('repeat').onclick=()=>start(true)
function lesson(index){
 resetInput();lessonIndex=index
 const data=lessons[index]
 $('count').textContent='0'+(index+1)+' / 0'+lessons.length
 $('subject').textContent=data[0]
 $('task').textContent=data[body.classList.contains('touch')?2:1]
 $('progress').innerHTML=lessons.map((l,i)=>'<i class="'+(i<index?'won':i===index?'on':'')+'"></i>').join('')
 for(let k of ['dodge','stick','pad'])$(k).classList.toggle('teach',k===({attack:'pad',right:'pad'}[data[3]]||data[3]))
 msg('')
}
$('execute').onclick=()=>finish(true)
$('spare').onclick=()=>finish(false)
const gauges=['pbar','ebar','trainingMeter'].map(id=>{
 const rail=$(id).querySelector('.rail')
 return {rail,energy:rail.querySelector('.energy b'),strain:rail.querySelector('.strain b')}
})
function resources(){
 const p=duel.player
 function draw(i,f,g=f){
   const {rail,energy,strain}=gauges[i]
   const e=Math.floor(f.stamina),s=Math.round(g.posture)
   if(rail.e!==e){
     rail.e=e;energy.style.transform='scaleX('+e/100+')'
     rail.classList.toggle('low',e<dodgeCost)
   }
   if(rail.s!==s){
     rail.s=s;strain.style.transform='scaleX('+s/100+')'
     rail.classList.toggle('danger',s>=75)
   }
 }
 if(duel.practice)draw(2,p,duel.lesson>=6?duel.enemy:p)
 else {draw(0,p);draw(1,duel.enemy)}
 $('dodge').classList.toggle('prime',canRush(p)&&p.stamina>=rushCost-dodgeCost)
 $('dodge').classList.toggle('tired',!canRush(p)&&p.stamina<dodgeCost)
 $('pad').classList.toggle('tired',p.stamina<p.weapon.cost)
}
function refreshHud(){
 for(let i=0;i<2;i++){
   const b=$(i?'ebar':'pbar'),f=duel.list[i]
   b.querySelector('strong').textContent=name(f)
   b.querySelector('span').textContent=f.hp
   for(let el of b.querySelector('.hp').children)el.style.width=f.hp+'%'
   b.querySelector('.wins').innerHTML=[0,1,2].map(j=>'<i class="'+(duel.wins[i]>j?'won':'')+'"></i>').join('')
 }
}
function msg(text,color='#ffe2ae',t=.64){
 $('event').textContent=text;$('event').style.color=color;feedback=t
}
function signal(s,f,v){
 sound(s,f?.k)
 const a=$('announce')
 if(s==='lesson'){lesson(v);return}
 if(s==='learned'){
   $('progress').children[v].className='won'
   msg([ggbT('距离合适'),ggbT('出刀命中'),ggbT('格挡成功'),ggbT('闪避成功'),ggbT('收刀成功'),ggbT('完美弹反'),ggbT('架势击破'),ggbT('冲撞成功')][v],'#ffe2a4',.97)
   return
 }
 if(s==='coach'){msg(v,'#ffe1ad',1.23);return}
 if(s==='complete'){body.classList.remove('playing');modal('trained');return}
 if(s==='bow'){updateScore();msg('');return}
 if(s==='intro'){
   $('round').firstChild.textContent=v
   a.textContent=v;$('choice').hidden=true;msg('')
   body.classList.remove('playing','finale');resetInput();cine=0;score('intro')
   if(duel)refreshHud()
 }
 if(s==='begin'){body.classList.add('playing');a.textContent='';score('battle')}
 if(s==='rush')msg(f.ai?ggbT('冲撞 · 出刀拦截'):ggbT('冲撞'),f.ai?'#ff9c74':'#f2ce86',.38)
 if(s==='break'){
   msg(f.ai?ggbT('破防 · 追击'):ggbT('架势崩溃'),f.ai?'#ffdc88':'#ff8a62',.87);shake=.134
   clang({x:f.x,y:1.26,z:f.z},'parry')
 }
 if(s==='miss'&&!f.ai)msg(ggbT('挥空 · 后摇'),'#ffc69b',.53)
 if(s==='evade')msg(f.ai?ggbT('闪避'):ggbT('对手闪避'))
 if(s==='feint')msg(f.ai?ggbT('对手变招'):ggbT('收刀'),'#eee4cf',.41)
 if(['hit','finish','parry','block','clash'].includes(s)){
   let p=duel.player,e=duel.enemy
   let target=f.ai?p:e
   if(s==='hit'||s==='finish'){
     const d=s==='hit'?v:35
     shake=d*.004
     if(f.ai)hit=1
     if(s==='hit')msg(f.ai?ggbT('受击  −')+v:ggbT('命中  ')+v,f.ai?'#ff8864':'#ffedba')
     clang({x:target.x,y:s==='hit'?1.32:.87,z:target.z},s)
   }else{
     clang({x:(p.x+e.x)/2,y:1.38,z:(p.z+e.z)/2},s==='clash'?'block':s)
     shake=s==='parry'?.12:.043
     const label={parry:ggbT('完美弹反'),block:ggbT('格挡'),clash:ggbT('拼刀')}[s]
     msg((f.ai?ggbT('对手'):'')+label,f.ai?'#ffc5ad':'#ffe1a3',s==='parry'?.84:.51)
   }
   refreshHud()
 }
 if(s==='ko'){score('bow');body.classList.remove('playing');body.classList.add('finale');msg('');resetInput();refreshHud()}
 if(s==='choice'){
   if(f.ai)a.textContent=ggbT('等待好友选择…')
   else $('choice').hidden=false
 }
 if(s==='execute'||s==='mercy'){$('choice').hidden=true;a.textContent='';msg('')}
 if(s==='result')a.textContent=f.ai?ggbT('此局落败'):ggbT('此局胜利')
 if(s==='summary'){
   a.textContent='';$('verdict').textContent=f.ai?ggbT('败北'):ggbT('胜利')
   $('match').textContent=(room?ggbT('好友约战'):[ggbT('入门'),ggbT('普通'),ggbT('高手')][prefs.level])+ggbT('  ·  对决结束')
   $('score').textContent=duel.wins.join('  :  ')
   let {hits,blocks,parries}=duel.stats
   $('stats').innerHTML=[[ggbT('命中'),hits],[ggbT('格挡'),blocks],[ggbT('弹反'),parries]].map(([label,n])=>'<span><b>'+n+'</b>'+label+'</span>').join('')
   if(room)room.active=false
   modal('summary')
 }
}
for(let id of ['player','enemy']){
 $(id).innerHTML='<b></b><svg viewBox="0 0 100 100"><path d="M12 32 26 41 26 63 46 82 15 68Z"/><path d="M22 24 50 6 78 24 50 19Z"/><path d="M88 32 74 41 74 63 54 82 85 68Z"/><circle cx="50" cy="48" r="2.5" fill="white"/></svg>'
}
function markers(pos){
 const [p,e]=duel.list
 for(let i=0;i<2;i++){
   const f=duel.list[i],el=$(i?'enemy':'player'),a=f.action
   const ready=a?.rule&&!a.resolved,dir=a?.rule?a.dir:f.dir
   let cl='reticle',label=''
   if(a?.kind==='broken'){cl+=' locked';label=ggbT('破防')}
   else if(a?.kind==='rush'&&!a.resolved){cl+=' threat';label=ggbT('冲撞')}
   else if(ready&&i){
     const remaining=cueTime(a,!!visitor)
     const perfect=remaining<=parryWindow&&remaining>=0
     cl+=perfect?' perfect':' threat'
     label=[ggbT('左'),ggbT('上'),ggbT('右')][dir]
     if(perfect&&duel.practice)label=duel.lesson===3?ggbT('闪避'):duel.lesson===5?ggbT('出刀'):label
   }else if(a?.missed||['recoil','hurt'].includes(a?.kind)){
     cl+=' locked';label=a?.missed?ggbT('后摇'):a?.kind==='hurt'?'':ggbT('失衡')
   }else if(i===0&&ready&&a.t<fakeWindow(a)&&duel.practice&&duel.lesson===4)label=ggbT('换向')
   if(el.className!==cl)el.className=cl
   if(el.firstChild.textContent!==label)el.firstChild.textContent=label
   let xy=pos[i]
   el.style.left=max(9,min(91,xy[0]+(i?2.7:-2.7)))+'%'
   el.style.top=max(23,min(68,xy[1]+(i?-3:5)))+'%'
   const paths=el.lastChild.children
   for(let n=0;n<3;n++)paths[n].classList.toggle('lit',dir===n)
 }
 if(+$('pad').dataset.dir!==p.dir)$('pad').dataset.dir=p.dir
}
function direction(d){
 if(mode==='arena'&&!panel&&!frozen()&&['intro','play'].includes(duel?.phase)){
   if(visitor){visitor.send('dir',d,duel,room.ping/1000);duel.player.dir=d;room.flush()}
   else duel.change(duel.player,d)
 }
}
const keys={KeyJ:'attack',Space:'dodge'}
const dirs={ArrowUp:1,ArrowLeft:0,ArrowRight:2}
function cmd(k){
 if(!playing())return
 movement()
 const p=duel.player
 const rush=k==='dodge'&&canRush(p)
 const cost=k==='attack'?p.weapon.cost:rush?rushCost-dodgeCost:dodgeCost
 if((!p.action||rush)&&p.stamina<cost){msg(ggbT('精力不足'),'#ffc584',.54);return}
 if(visitor){visitor.send(k,null,duel,room.ping/1000);room.flush()}else duel.command(k)
}
function movement(){
 const axes=[stick[0]+held.has('KeyD')-held.has('KeyA'),stick[1]+held.has('KeyW')-held.has('KeyS')]
 if(visitor)visitor.vector=axes;duel.player.move=axes
}
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 unlock()
 let k=e.code
 if(k==='Escape'&&!e.repeat){
   if(panel)close();else if(mode==='arena')pause();else if(mode==='select')home()
   return
 }
 if(panel)return
 if(duel?.phase==='choice'){
   if(k==='Enter'||k==='KeyJ'){$('execute').click();e.preventDefault()}
   if(k==='Space'){$('spare').click();e.preventDefault()}
   return
 }
 if(mode!=='arena'){
   if(mode==='home'){
     if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();highlightHome(selected+(k==='ArrowDown'?1:-1));sound('click')}
     if(k==='Enter'&&!e.repeat&&(e.target===body||menuButtons.includes(e.target))){e.preventDefault();menuButtons[selected].click()}
   }else if(k==='Enter'&&e.target===body)$('fight').click()
   return
 }
 if(k in keys||k in dirs||['KeyW','KeyA','KeyS','KeyD'].includes(k)){
   e.preventDefault()
   if(e.repeat)return
   held.add(k)
   if(k in keys)cmd(keys[k])
   if(k in dirs)direction(dirs[k])
 }
})
window.addEventListener('keyup',e=>held.delete(e.code))
window.addEventListener('blur',()=>{resetInput();if(!room)pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!room)pause();if(room){resetInput();room.flush()}suspend(document.hidden)})
body.addEventListener('contextmenu',e=>e.preventDefault())
body.addEventListener('pointerdown',e=>{
 if(panel||e.target.closest('button,#stick,.config'))return
 if(mode==='select'){spinId=e.pointerId;spinX=e.clientX;speed=0;body.setPointerCapture(e.pointerId)}
 if(!playing()||e.pointerType!=='mouse')return
 if(e.button===0){mouse=[0,0];cmd('attack')}
})
body.addEventListener('pointermove',e=>{
 if(e.pointerId===spinId){
   let d=e.clientX-spinX;spinX=e.clientX;rotation+=d*.013;speed=d*.003;return
 }
 if(!playing()||e.pointerType!=='mouse'||joyId!==null||guardId!==null||e.target.closest('#touch,button'))return
 if(e.timeStamp-mouseTime>116)mouse=[0,0]
 mouseTime=e.timeStamp;mouse[0]+=e.movementX;mouse[1]+=e.movementY
 const active=duel.player.action
 const changing=active?.kind==='attack'&&active.t<=fakeWindow(active)
 if(hypot(...mouse)>(changing?36:18)){
   let [x,y]=mouse
   if(y<-abs(x)*.73)direction(1)
   else if(abs(x)>abs(y)*.5)direction(x<0?0:2)
   mouse=[0,0]
 }
})
const joy=$('stick')
function joystick(e){
 const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 const size=r.width*.307,d=max(size,hypot(x,y))
 stick=[x/d,-y/d];joy.firstChild.style.transform='translate('+stick[0]*size+'px,'+-stick[1]*size+'px)'
}
joy.onpointerdown=e=>{if(joyId!==null)return;joyId=e.pointerId;joy.setPointerCapture(joyId);joystick(e)}
joy.onpointermove=e=>{if(joyId===e.pointerId)joystick(e)}
// A tap strikes. Sliding on the same pad raises a guard without a second attack input.
const pad=$('pad')
let origin,swiped=false
function swipe(x,y){
 if(y<-abs(x)*.773)direction(1)
 else if(abs(x)>abs(y)*.47)direction(x>0?2:0)
}
pad.onpointerdown=e=>{
 if(guardId!==null||!playing())return
 e.preventDefault()
 guardId=e.pointerId;pad.setPointerCapture(guardId)
 origin=[e.clientX,e.clientY];swiped=false;pad.classList.add('pressed')
 const rect=pad.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
 if(hypot(x,y)>rect.width*.338&&y<rect.height*.163){swiped=true;swipe(x,y)}
}
pad.onpointermove=e=>{
 if(e.pointerId!==guardId)return
 const x=e.clientX-origin[0],y=e.clientY-origin[1]
 if(hypot(x,y)>12){swiped=true;swipe(x,y)}
}
pad.onpointerup=e=>{
 if(guardId!==e.pointerId)return
 if(!swiped)cmd('attack')
}
$('dodge').onpointerdown=e=>{e.preventDefault();cmd('dodge')}
function release(e){
 if(e.pointerId===joyId){joyId=null;stick=[0,0];joy.firstChild.style.transform=''}
 if(e.pointerId===guardId){guardId=null;pad.classList.remove('pressed')}
 if(e.pointerId===spinId)spinId=null
}
for(let type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,release)
const weather=$('weather'),ctx=weather.getContext('2d')
const sparks=Array.from({length:80},()=>[random(),random(),random()*3+.6,random()*25])
function atmosphere(dt){
 let w=innerWidth,h=innerHeight
 if(weather.width!==w||weather.height!==h){weather.width=w;weather.height=h}
 ctx.clearRect(0,0,w,h)
 ctx.fillStyle='#ddd7c9'
 for(let d of sparks){
   let [x,y,s,u]=d
   y-=dt*.032*s;x+=dt*.016*cos(u+time*.74)*s
   if(y<.01){x=random();y=1.01}
   d[0]=x;d[1]=y
   ctx.globalAlpha=(.26+.23*sin(u+time*3))
   ctx.beginPath();ctx.ellipse(x*w,y*h,s*.29,s*.52,.56,0,PI*2);ctx.fill()
 }
 ctx.globalAlpha=1
}
let last=performance.now(),acc=0
const tick=1/120
// Keep the duel clock moving if a visible embedded browser delays animation callbacks.
// There is only ever one animation callback and one cancellable timer outstanding.
let delayed=0
function pump(fallback=false){
 if(!fallback)requestAnimationFrame(animateFrame)
 clearTimeout(delayed)
 const now=performance.now()
 if((!panel||room)&&!document.hidden&&mode!=='home'){
   delayed=setTimeout(fallbackFrame,fallback?40:62)
   if(now-last<6)return
 }
 frame(now)
}
function animateFrame(){pump()}
function fallbackFrame(){pump(true)}
window.ggbIsPlaying = () => !!(playing());
function frame(now){
 if(document.hidden||(panel&&(!room||mode!=='arena'||panel==='summary'))){last=now;return}
 if(mode==='home'&&now-last<30)return
 const dt=min(.085,max(0,(now-last)/1000));last=now
 time+=dt
 if(mode==='select'){
   if(spinId===null){rotation+=speed;speed*=Math.exp(-dt*6.8)}
   demo.angle=rotation+.063*sin(.81*time)
   render([demo],time,dt,true)
 }
 if(mode==='arena'){
   if(!panel)movement()
   let old=duel.player.pace
   const tell=duel.enemy.action
   const drillSlow=duel.practice&&!duel.done&&[3,5].includes(duel.lesson)&&tell?.rule&&!tell.resolved&&tell.wind-tell.t<=.213
   if(!frozen()){
     if(visitor)visitor.display(duel,dt)
     else{
       if(room)duel.rtt=room.ping/1000
       acc+=dt*(drillSlow?.258:1)
       while(acc>=tick){duel.update(tick);acc-=tick}
     }
   }
   if(duel.phase==='play'&&Math.floor(old/PI)!==Math.floor(duel.player.pace/PI))sound('step')
   if(duel.phase==='intro'){
     if(room&&duel.elapsed>.61)$('announce').textContent=duel.elapsed>2.66?ggbT('拔刀'):Math.ceil(3-duel.elapsed)
     else if(!room&&duel.elapsed>1.169)$('announce').textContent=ggbT('拔刀')
   }
   if(duel.phase==='choice'&&duel.player===duel.winner){
     const title=room?ggbT('对手已倒地　·　')+max(0,Math.ceil(8-duel.elapsed)):ggbT('对手已倒地')
     if($('downLabel').textContent!==title)$('downLabel').textContent=title
   }
   if((feedback-=dt)<=0&&$('event').textContent)$('event').textContent=''
   let finish=['choice','ko','end','salute','result'].includes(duel.phase)
   cine+=((finish?1:0)-cine)*min(1,dt*3.4)
   hit*=Math.exp(-dt*5);shake*=Math.exp(-dt*13)
   $('hurt').style.opacity=hit
   const pos=render(duel.list,time,dt,false,prefs.shakes?shake:0,cine)
   resources()
   if(playing())markers(pos)
 }
 atmosphere(dt)
 if(mode==='arena'&&!panel)adjust(dt)
}
requestAnimationFrame(animateFrame)

function botLabel(){
 $('botHero').textContent=ggbT('对手　')+(bot<0?ggbT('随机战士'):heroes[bot].name)
}
$('botHero').onclick=e=>{
 const b=e.currentTarget.getBoundingClientRect()
 bot=(bot+1+(e.detail&&e.clientX<b.left+.35*b.width?6:1))%7-1
 botLabel()
}
function onlinePanel(code=''){
 modal('online');$('roomCode').value=code
 $('roomMsg').textContent=code?ggbT('收到挑战，点「加入房间」应战'):''
 $('create').disabled=$('join').disabled=false
}
$('friends').onclick=()=>onlinePanel()
$('roomCode').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,5)}
$('joinRoom').onsubmit=e=>{e.preventDefault();connect($('roomCode').value)}
$('create').onclick=()=>connect('')
function restoreLobby(){
 locked=false;duel=null;room.active=false;screen('select')
 $('digits').textContent=room.code
 $('digits').href=new URL('./',location.href).href+'#join='+room.code
 $('botConfig').hidden=true;$('private').hidden=false
 $('homeBtn').lastChild.textContent=ggbT('退出房间')
 $('netStatus').hidden=$('lag').hidden=true
 rotation=.46;speed=0
 statusRoom()
}
function disconnect(){
 const closing=room;room=null;closing?.close()
 locked=false;remote=hostGame=visitor=null;series=0
 $('botConfig').hidden=false;$('private').hidden=true
 $('homeBtn').lastChild.textContent=ggbT('返回')
 $('netStatus').hidden=$('lag').hidden=true
 $('pause').setAttribute('aria-label',ggbT('暂停'))
 $('pauseTitle').textContent=ggbT('暂停')
 $('again').textContent=ggbT('再战一场');$('reselect').hidden=false
 buttons('heroes').forEach(b=>b.disabled=false)
 $('ebar').querySelector('small').textContent='AI'
}
function home(){disconnect();duel=null;highlightHome(0);screen('home')}
function drop(text){const code=room?.code;home();onlinePanel(code);$('roomMsg').textContent=text}
async function connect(code){
 const ticket=++joining
 $('roomMsg').textContent=code?ggbT('正在加入…'):ggbT('正在创建…')
 $('create').disabled=$('join').disabled=true
 try{
   const link=await enter(code)
   if(ticket!==joining||panel!=='online'){link.close(!link.returning);return}
   build();room=link;series=0;remote=null;hostGame=visitor=null
   $('pause').setAttribute('aria-label',ggbT('对战菜单'))
   $('pauseTitle').textContent=ggbT('对决继续中')
   $('ebar').querySelector('small').textContent=ggbT('好友')
   $('again').textContent=ggbT('回房间再战');$('reselect').hidden=true
   restoreLobby()
   room.run(outgoing,incoming,drop,statusRoom)
 }catch(e){
   if(ticket!==joining||panel!=='online')return
   $('create').disabled=$('join').disabled=false
   $('roomMsg').textContent=e.reason?e.message:ggbT('房间暂时连不上，请检查网络后重试')
 }
}
$('digits').onclick=e=>{e.preventDefault();$('invite').click()}
$('invite').onclick=async()=>{
 if(!room)return
 const code=room.code,url=$('digits').href
 try{
   await navigator.clipboard.writeText(url)
   tip(ggbT('邀请链接已复制，发给好友即可'))
 }catch{
   try{
     if(!navigator.share)throw Error()
     await navigator.share({title:ggbT('刃契 · 好友约战'),url})
   }catch(e){if(e.name!=='AbortError')tip(ggbT('请把房间号 ')+code+ggbT(' 发给好友'))}
 }
}
$('prepared').onclick=()=>{
 if(!room||!remote||mode!=='select')return
 locked=!locked
 statusRoom();tryBegin();room.flush()
}
function outgoing(){
 const pkt={h:prefs.hero,r:locked,i:series}
 if(room.host)pkt.world=hostGame?.pack()
 else if(visitor){pkt.q=visitor.commands;pkt.m=visitor.vector}
 return pkt
}
function incoming(pkt,reconnected){
 if(reconnected){
   series=0;hostGame=visitor=remote=null
   restoreLobby();return
 }
 if(!Number.isInteger(pkt.h)||!heroes[pkt.h]||!Number.isSafeInteger(pkt.i))return
 remote={hero:pkt.h,ready:pkt.r===true,i:pkt.i}
 if(room.host){
   if(series===pkt.i&&mode==='arena'&&hostGame)hostGame.receive(pkt.q,pkt.m)
   tryBegin()
 }else if(pkt.world){
   if(pkt.i===series+1&&mode==='select'){
     const sim=mirror(pkt.world)
     if(!sim)return
     series=pkt.i;netScreen();visitor=new Challenger();duel=sim
   }
   if(pkt.i===series&&mode==='arena'&&visitor){
     visitor.apply(duel,pkt.world,signal)
     if(duel.player.hp!==+$('pbar').querySelector('span').textContent||
        duel.enemy.hp!==+$('ebar').querySelector('span').textContent)refreshHud()
   }
 }
}
function netScreen(){
 locked=false;room.active=true;duel=null;cine=shake=hit=feedback=acc=0
 screen('arena');$('netStatus').hidden=false
}
function tryBegin(){
 if(!room?.host||!remote?.ready||!locked||remote.i!==series||mode!=='select'||room.stalled||room.away)return
 series++;netScreen()
 hostGame=new Referee(prefs.hero,remote.hero,signal);duel=hostGame.duel
 refreshHud();updateScore()
}
function frozen(){
 return !!room&&(document.hidden||room.stalled||room.away||(room.host&&remote?.i!==series))
}
function statusRoom(){
 if(!room)return
 const {paired,ping,direct,stalled,away}=room
 const info=direct?ggbT('好友直连'):paired?ggbT('房间转发 · 延迟较高'):ggbT('房间等候时间 10 分钟')
 const net=info+(ping&&paired&&mode==='arena'?'　'+ping+' ms':'')
 function show(id,s){if($(id).textContent!==s)$(id).textContent=s}
 if(mode==='select'){
   show('qualityNet',net)
   show('rival',!remote?(paired?ggbT('好友正在连接…'):ggbT('等待好友加入…')):
     ggbT('好友　')+heroes[remote.hero].name+'　'+(stalled?ggbT('连接中断'):away?ggbT('暂离'):remote.i!==series?ggbT('结算中'):remote.ready?ggbT('已准备'):ggbT('未准备')))
   let on=remote?.ready?'yes':'no'
   if($('rival').dataset.on!==on)$('rival').dataset.on=on
   $('prepared').disabled=!remote||stalled||away
   $('prepared').classList.toggle('lock',locked)
   show('prepared',locked?ggbT('已准备　·　点击取消'):!remote?ggbT('等待好友'):ggbT('准备'))
   for(const b of buttons('heroes'))if(b.disabled!==locked)b.disabled=locked
 }else if(mode==='arena'){
   show('netStatus',net)
   $('lag').hidden=!frozen()
   show('lag',stalled?ggbT('连接不稳，等待恢复…'):away?ggbT('好友暂离，等待返回…'):ggbT('等待好友载入…'))
 }
}
function finish(execute){
 if(!duel||duel.phase!=='choice'||duel.winner!==duel.player)return
 if(visitor){visitor.send('choice',execute);room.flush()}
 else duel.decide(execute)
}
function checkInvitation(){
 const join=location.hash.match(/^#join=(\d{5})$/)
 if(!join||room||mode!=='home')return
 onlinePanel(join[1])
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
window.addEventListener('hashchange',checkInvitation)
window.addEventListener('pagehide',()=>{if(room){room.close(false);home()}})
const lobbyInvite=window.GGBRoom?.take('iron-vow')
if(lobbyInvite){onlinePanel(lobbyInvite);connect(lobbyInvite)}
else if(new URLSearchParams(location.search).get('mode')==='friends'&&!location.hash)onlinePanel()
checkInvitation()
