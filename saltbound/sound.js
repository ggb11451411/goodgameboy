// Ship timbers, brushed noise, a low bowed drone and a slowly changing minor melody.
// Sound is created only inside a gesture and everything shares one limiter.
let ctx,master,room,noise,scoreBeat=0,nextBeat=0,active='menu',off=false,music=true
function note(hz,dur,level,type='sine',delay=0,target=0,rise=.01){
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(hz,t)
 if(target)o.frequency.exponentialRampToValueAtTime(target,t+dur*.7)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+rise)
 g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(g);g.connect(master)
 if(hz>120)g.connect(room)
 o.start(t);o.stop(t+dur+.05)
}
function wash(hz,end,dur,amp,delay=0,attack=.015,sharp=1){
 const t=ctx.currentTime+delay,o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 f.type='bandpass';f.Q.value=sharp;f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(end,t+dur*.78)
 o.buffer=noise;o.loop=true
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+attack)
 g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.01)
}
// Each volume has a harmonic cycle and a short answering figure. The final
// crown shares its pulse with the battle, tightening as the life bars break.
let seaIndex=0,crown=0
const modes=[
 [0,-4,3,-2,0,-7,-4,-5],[2,-3,-1,2,-5,-1,-3,-5],
 [-2,-2,1,0,-2,3,1,-4],[0,5,3,0,-5,0,-2,-5],
 [-3,0,-3,0,-5,-2,-5,-4],[0,1,5,1,0,-4,-5,1],
 [-5,-2,-4,-7,-5,-4,-7,-9],[0,-2,0,3,5,3,0,-2],
 [2,5,-2,2,-5,2,5,0],[0,-1,-5,-4,0,1,-4,-5]
]
const answers=[[7,12,3],[12,10,7],[3,0,7],[7,5,3],[0,7,12],[1,7,5],[3,2,0],[12,7,10],[7,14,12],[0,3,1]]
function score(){
 if(!ctx||ctx.state!=='running'||off||!music||document.hidden)return
 const boss=active==='boss',fight=active==='battle'||boss,dt=(boss?.33:fight?.435:.64)*[1,1.07,.92,1.04,.96,.99,1.13,.94,1.08,1][seaIndex]-.022*crown
 if(nextBeat<ctx.currentTime)nextBeat=ctx.currentTime+.025
 while(nextBeat<ctx.currentTime+.24){
  let d=nextBeat-ctx.currentTime,i=scoreBeat++,j=i%8,k=Math.floor(i/8)%8
  const bass=73.42*2**((boss&&!seaIndex?modes[9]:modes[seaIndex])[k]/12)
  if(!j){
   note(bass,dt*10,.093,'triangle',d,0,.35)
   note(bass*1.501,dt*9,.052,'sine',d+.13,0,.42)
   wash(325,105,dt*8,.13,d,dt*2,.55)
  }
  const scale=(k%2?[2,3,4,4.995,6,4.995,4,3]:[3,4,4.76,6,8,6,4.76,4])
  if(j===0||j===3||j===6||(fight&&j%2===0)){
   const n=bass*scale[(j+(k%3)*2)%8]
   note(n,1.48,.038,'triangle',d);note(n*2.005,.68,.012,'sine',d+.01)
  }
  if(fight&&(j===0||j===4||j===5||(boss&&j%2===0))){
   note(104,.5,.14,'sine',d,40);wash(420,75,.35,.1,d)
  }
  if(boss&&j===7)wash(3400,920,.32,.035,d)
  if(seaIndex&&k%2===1&&[1,4,7].includes(j)){
   const n=bass*4*2**(answers[seaIndex][(j-1)/3]/12)
   note(n,dt*3,.023,seaIndex===4?'triangle':'sine',d,0,.04)
  }
  if(crown>=2&&j%2===1)wash(1770,190,.24,.038,d,.02)
  if(crown===3&&j===0)note(bass/2,dt*7,.11,'triangle',d,0,.1)
  nextBeat+=dt
 }
}
export function unlock(){
 if(!ctx)try{
  ctx=new (window.AudioContext||window.webkitAudioContext)()
  const limiter=ctx.createDynamicsCompressor()
  master=ctx.createGain();master.gain.value=off?0:.74;master.connect(limiter);limiter.connect(ctx.destination)
  const delay=ctx.createDelay(),feedback=ctx.createGain();delay.delayTime.value=.205;feedback.gain.value=.28
  room=ctx.createGain();room.gain.value=.19;room.connect(delay);delay.connect(master);delay.connect(feedback);feedback.connect(delay)
  noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
  const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  setInterval(score,130)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)ctx.suspend().catch(()=>{});else if(!off)ctx.resume().catch(()=>{})})
 }catch{return}
 if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
}
export function soundSetting(muted,play){off=muted;music=play;if(master)master.gain.setTargetAtTime(off?0:.74,ctx.currentTime,.02)}
export function scene(name,vol=0,form=0){
 const type=['battle','boss','won','lost'].includes(name)?name:'sea'
 if(type!==active||seaIndex!==vol||crown!==form){
  active=type;seaIndex=vol;crown=form;scoreBeat=0;nextBeat=0
 }
}
export function fx(name){
 if(!ctx||off)return
 const bell=(f,t=0,v=.075)=>{note(f,1.45,v,'sine',t);note(f*2.02,.64,v*.52,'sine',t);note(f*3.37,.32,v*.24,'sine',t)}
 switch(name){
 case 'ui':note(460,.095,.047,'triangle',0,275);wash(1600,500,.095,.055);break
 case 'start':bell(293);bell(440,.19);wash(280,1500,1.2,.16,.01,.22);break
 case 'fight':note(116,1.4,.19,'triangle',0,41);wash(450,60,1.6,.46);break
 case 'boss':note(56,2.8,.27,'triangle',0,32);note(104,2.5,.16,'triangle',0,55);wash(1100,65,2.5,.44);bell(146,.34);break
 case 'deal':for(let i=0;i<5;i++)wash(2800,800,.13,.115,i*.047);break
 case 'fire':note(148,.55,.39,'sine',0,33);wash(2600,110,.67,.61);wash(500,70,1,.42,.05);break
 case 'cut':wash(720,7000,.24,.39,0,.042);wash(3000,250,.22,.27,.06);note(177,.28,.23,'triangle',.06,45);note(1880,.34,.045,'sine',.05,1120);break
 case 'hurt':note(104,.43,.33,'sine',0,34);wash(460,65,.6,.63);wash(3000,320,.26,.3);break
 case 'block':note(280,.6,.14,'triangle',0,175);bell(735,.018,.09);wash(2800,620,.18,.16);break
 case 'poison':wash(5600,900,.58,.175);for(let i=0;i<5;i++)note(210+i*40,.15,.09,'sine',i*.052,630+i*70);break
 case 'echo':for(let i=0;i<4;i++)bell([293.67,440,587.33,880][i],i*.078);wash(170,1500,1,.27,.01,.21);break
 case 'win':case 'shop':(name==='win'?[293.67,349,440,587.33,880]:[659,988]).forEach((f,i)=>bell(f,i*.112));break
 case 'lost':[293,220,174.6,146].forEach((f,i)=>note(f,1.75,.13,'triangle',i*.26,0,.14));break
 }
}
