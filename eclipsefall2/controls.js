import {vial} from './flask.js?v=temple4'
import {spells} from './grimoire.js?v=temple4'
const sin=Math.sin,cos=Math.cos
const delta=(a,b)=>Math.atan2(sin(a-b),cos(a-b))
const touch=document.querySelector('#touch'),world=document.querySelector('#world')
export function controls({T,playing,menu,settings}){
 const keys=new Set(),holds=new Map(),ptr=new Map(),holdTime=215
 const input={yaw:Math.PI,pitch:.195,lock:-1,mobile:matchMedia('(any-pointer:coarse)').matches}
 let impulses={},sx=0,sz=0,prevWheel=0,cycle=0
 const buttons=[
 ['attack','斩','Cut',.16,.95],['roll','滚','Roll',1.67,.01],['parry','弹','Parry',1.69,1.63],
 ['lock','锁','Lock',1.29,2.92],['use','取','Act',2.88,1.09],
 ['heal','饮','Drink',-1.05,3.25],['cycle','换术','Cycle',.01,2.92],['swap','换瓶','Swap',-1.05,4.58]]
 touch.innerHTML='<button id="interact" hidden></button><div id="stick"><i></i></div>'+buttons.map(([key,zh,en,x,y])=>'<button data-k="'+key+'" style="'+(x>=0?'right:calc(var(--r) + '+x+' * var(--u))':'left:calc(var(--l) + '+(-x-1)+' * var(--u))')+';bottom:calc(var(--b) + '+y+' * var(--u))">'+T(zh,en)+'</button>').join('')
 const stick=touch.querySelector('#stick'),thumb=stick.firstChild,use=touch.querySelector('[data-k=use]')
 const cut=touch.querySelector('[data-k=attack]'),swap=touch.querySelector('[data-k=cycle]')
 const hint=touch.querySelector('#interact'),roll=touch.querySelector('[data-k=roll]')
 const drink=touch.querySelector('[data-k=heal]'),switcher=touch.querySelector('[data-k=swap]')
 use.hidden=swap.hidden=switcher.hidden=true
 swap.setAttribute('aria-label',T('切换法术','Cycle spells'))
 document.body.classList.toggle('mobile',input.mobile)
 // A single threshold separates roll and sprint. Cancelling a touch never rolls.
 function down(id,at){holds.set(id,{at,since:performance.now()})}
 function up(id,at,cancelled=false){
  const start=holds.get(id)
  holds.delete(id)
  if(start!=null&&!cancelled&&!start.sprinting&&at-start.at<holdTime&&playing())trigger('roll')
  if(!holds.size)roll.classList.remove('sprint')
 }
 const bind={KeyJ:'attack',KeyR:'heal',KeyT:'swap',KeyE:'use',KeyQ:'lock',KeyF:'parry',KeyC:'cycle'}
 function trigger(k){
  if(k==='cycle'&&swap.hidden||k==='swap'&&switcher.hidden)return
  if(k==='lock')cycle=input.lock>=0?-1:1
  else {
   impulses[k]=true
   if(k==='use'&&input.mobile){
    for(const node of [hint,use]){
     node.classList.remove('respond')
     void node.offsetWidth
     node.classList.add('respond')
    }
   }
  }
 }
 function move(e){
  const entry=ptr.get(e.pointerId)
  if(entry?.id==='stick'){
   const r=stick.getBoundingClientRect(),rad=r.width*.43
   let x=(e.clientX-r.x-r.width/2)/rad,y=(e.clientY-r.y-r.height/2)/rad,len=Math.max(1,Math.hypot(x,y))
   sx=x/len;sz=-y/len
   thumb.style.transform='translate('+sx*rad+'px,'+(-sz*rad)+'px)'
  }else if((document.pointerLockElement===world||entry?.id==='aim')&&playing()&&input.lock<0){
   const mouse=e.pointerType==='mouse',gain=settings.sens*(mouse?.0026:4.2/Math.min(innerWidth*1.6,Math.max(innerWidth,innerHeight)))
   const dx=mouse?e.movementX:e.clientX-entry.x,dy=mouse?e.movementY:e.clientY-entry.y
   input.yaw-=dx*gain;input.pitch=Math.min(.98,Math.max(-.22,input.pitch+dy*gain*.76))
   if(entry){entry.x=e.clientX;entry.y=e.clientY}
  }
 }
 function press(e){
  if(!playing())return
  if(e.pointerType==='touch'&&!input.mobile){input.mobile=true;document.body.classList.add('mobile')}
  const node=e.target.closest('button,#stick')||world
  let id=node===hint?'use':node.dataset.k||node.id
  if(node===world){
   id='aim'
   if(e.pointerType==='mouse'){
    if(e.button===1)trigger('lock')
    else if(e.button===2)trigger('parry')
    else if(e.button===0){
     if(!document.pointerLockElement&&world.requestPointerLock&&!input.mobile)try{world.requestPointerLock()?.catch(()=>{})}catch{}
     trigger('attack')
    }
   }
  }else if(id!=='stick'){
   if(id==='roll')down(e.pointerId,e.timeStamp)
   else trigger(id)
   node.classList.add('pressed')
  }
  ptr.set(e.pointerId,{id,node,x:e.clientX,y:e.clientY})
  try{node.setPointerCapture(e.pointerId)}catch{}
  if(id==='stick')move(e)
  e.preventDefault()
 }
 function release(e){
  const p=ptr.get(e.pointerId)
  if(p?.id==='stick'){sx=sz=0;thumb.style.transform=''}
  if(p?.id==='roll')up(e.pointerId,e.timeStamp,e.type!=='pointerup')
  p?.node.classList.remove('pressed');ptr.delete(e.pointerId)
 }
 world.oncontextmenu=e=>e.preventDefault()
 world.onpointerdown=touch.onpointerdown=press
 // VoiceOver and keyboard activation can deliver click without a pointer.
 for(const node of [use,hint,cut,swap,drink,switcher])node.onclick=e=>{
  if(!e.detail&&!e.pointerType&&playing()&&!node.hidden)trigger(node.dataset.k||'use')
 }
 addEventListener('pointermove',move)
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])addEventListener(ev,release)
 world.addEventListener('wheel',e=>{if(playing()&&performance.now()-prevWheel>190){
  if(input.lock>=0)cycle=2
  prevWheel=performance.now()
 }},{passive:true})
 addEventListener('keydown',e=>{
  const k=e.code
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='INPUT'&&k!=='Escape')return
  if(['Escape','KeyM','KeyP','Tab','KeyI'].includes(k)){if(menu(k==='KeyI'?'bag':k==='KeyM'||k==='Tab'?'atlas':'pause'))e.preventDefault();return}
  if(!playing())return
  if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()
  keys.add(k)
  if(k==='Space'||k==='KeyK')down(k,e.timeStamp)
  if(bind[k])trigger(bind[k])
 })
 addEventListener('keyup',e=>{
  keys.delete(e.code)
  if(e.code==='Space'||e.code==='KeyK')up(e.code,e.timeStamp)
 })
 function clear(){
  sx=sz=cycle=0;impulses={};keys.clear();holds.clear();ptr.clear()
  roll.classList.remove('sprint')
  use.hidden=hint.hidden=true
  thumb.style.transform=''
  touch.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))
  if(document.pointerLockElement)document.exitPointerLock?.()
 }
 input.clear=clear
 input.reset=p=>{clear();input.lock=-1;input.yaw=p.yaw;input.pitch=.195}
 addEventListener('blur',clear)
 input.command=cmd=>{impulses.cmd=cmd}
 let lastSpell=null
 function flask(p){
  const blue=p.selectedBlue,n=blue?p.blueFlasks:p.flasks,cap=blue?p.maxBlue:p.maxRed
  const other=blue?p.flasks:p.blueFlasks,max=blue?p.maxRed:p.maxBlue
  const full=blue?p.mp>=p.maxMp:p.hp>=p.maxHp,mark=[blue,n,cap,other,max,full].join('/')
  if(drink.dataset.mark===mark)return
  drink.dataset.mark=mark
  drink.dataset.state=!n?'empty':full?'full':'ready'
  drink.classList.toggle('azure',blue)
  const name=blue?T('蓝元素瓶','Azure flask'):T('红元素瓶','Crimson flask')
  drink.setAttribute('aria-label',T('饮用','Drink ')+name+' '+n+'/'+cap)
  drink.innerHTML=vial('worn',blue,n,cap)+'<strong>'+n+'</strong><small>'+(blue?'MP':'HP')+'</small>'
  switcher.hidden=!max||!p.role
  if(!switcher.hidden){
   switcher.classList.toggle('azure',!blue)
   switcher.setAttribute('aria-label',blue?T('切换至红元素瓶','Select crimson flask'):T('切换至蓝元素瓶','Select azure flask'))
   switcher.innerHTML=vial('spare',!blue,other,max)+'<span>'+T('换瓶','Swap')+'</span>'
  }
 }
 function buttonsFor(p){
  const mage=p.role===1,ready=!mage&&p.rear>=0&&p.hp>0
  if(swap.hidden===mage){
   swap.hidden=!mage
   touch.classList.toggle('mage',mage)
   cut.classList.remove('rear','spent')
   cut.removeAttribute('aria-label')
   lastSpell=null
  }
  flask(p)
  if(!mage){
   const label=ready?T('背刺','Stab'):T('斩','Cut')
   if(cut.textContent!==label){cut.textContent=label;cut.classList.toggle('rear',ready)}
   return
  }
  const spell=spells[p.slots[p.slot]]||spells[0]
  if(lastSpell!==spell){
   lastSpell=spell
   cut.setAttribute('aria-label',T('施放','Cast ')+T(...spell.name))
   touch.style.setProperty('--rune','#'+spell.color.toString(16).padStart(6,'0'))
  }
  const cast=p.casting>=0?T('吟','…'):p.cd>0?(Math.ceil(p.cd*10)/10).toFixed(1)+'s':T('术','Cast')
  if(cut.textContent!==cast)cut.textContent=cast
  cut.classList.toggle('spent',p.casting>=0||p.cd>0||p.mp<spell.cost||p.sp<spell.sp||spell.type==='mend'&&!p.flasks)
 }
 input.frame=(s,p,dt)=>{
  buttonsFor(p)
  let b=input.lock>=0?s.enemies[input.lock]:null
  const range=e=>Math.hypot(e.x-p.x,e.z-p.z,(e.y-p.y)*1.7)
  if(!b||b.hp<=0||range(b)>24||p.hp<=0||cycle===-1){input.lock=-1;b=null}
  if(cycle>0){
   let best=Infinity,idx=-1
   s.enemies.forEach((e,i)=>{
    let d=range(e)
    if(d>20||e.hp<=0||Math.abs(e.y-p.y)>4.1||i===input.lock)return
    let score=d+5*Math.abs(delta(Math.atan2(e.x-p.x,e.z-p.z),input.yaw))-(e.active?3:0)
    if(score<best){idx=i;best=score}
   })
   if(idx!==-1){input.lock=idx;b=s.enemies[idx]}
   else if(!b)input.yaw=p.yaw
  }
  cycle=0
  if(b){
   input.yaw+=delta(Math.atan2(b.x-p.x,b.z-p.z),input.yaw)*(1-Math.exp(-dt*14))
   input.pitch+=(Math.min(.56,Math.max(.03,.19+.25/Math.max(1,range(b))-(b.y+(b.lift||0)-p.y)*.081))-input.pitch)*(1-Math.exp(-dt*8))
  }
  const key=k=>keys.has(k)?1:0
  if(!b)input.yaw+=dt*2*(key('KeyZ')-key('KeyV'))
  let f=sz+key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown'),r=sx+key('KeyD')+key('ArrowRight')-key('KeyA')-key('ArrowLeft')
  const len=Math.hypot(f,r)
  if(len<.13)f=r=0
  else if(len>1){f/=len;r/=len}
  const {yaw,lock}=input
  let run=!!(key('ShiftLeft')||key('ShiftRight'))
  for(const start of holds.values())if(performance.now()-start.since>=holdTime){run=true;start.sprinting=true}
  roll.classList.toggle('sprint',run&&len>=.13)
  const available=!!(p.prompt&&p.hp>0)
  if(use.hidden===available)use.hidden=hint.hidden=!available
  if(available){
   const title=p.target==='revive'?T('救','Aid'):p.target==='fire'?T('息','Rest'):(p.target==='find'||p.target==='loot')?T('拾','Take'):T('用','Act')
   const caption=Array.isArray(p.prompt)?T(...p.prompt):p.prompt
   if(use.textContent!==title)use.textContent=title
   if(hint.textContent!==caption){hint.textContent=caption;use.setAttribute('aria-label',caption)}
  }
  return {x:sin(yaw)*f-cos(yaw)*r,z:cos(yaw)*f+sin(yaw)*r,yaw,lock,run}
 }
 input.take=()=>{const a=impulses;impulses={};return a}
 return input
}
