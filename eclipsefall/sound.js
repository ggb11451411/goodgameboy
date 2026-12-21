let voices=0,ac,mix,noise,beat=0,tick=0,muted=false
export function sound(on=true){
 muted=!on
 if(!ac){
  try{
   ac=new AudioContext();mix=ac.createGain();const limit=ac.createDynamicsCompressor()
   limit.threshold.value=-9;limit.knee.value=5;limit.ratio.value=14;limit.attack.value=.002;limit.release.value=.14
   mix.connect(limit);limit.connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate*1.6,ac.sampleRate)
   const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  }catch{return}
 }
 ac.resume().catch(()=>{});mix.gain.value=muted?0:.53
}
function note(hz,to,t,vol,shape='sine',delay=0,attack=.01){
 if(!ac||muted||voices>=32)return
 const when=ac.currentTime+delay,env=ac.createGain()
 let n,tail
 if(shape==='noise'){
   n=ac.createBufferSource();n.buffer=noise;n.loop=true
   tail=ac.createBiquadFilter();tail.type='bandpass';tail.frequency.setValueAtTime(hz,when);tail.frequency.exponentialRampToValueAtTime(to,when+t);n.connect(tail)
 }else{
   n=ac.createOscillator();n.type=shape;n.frequency.setValueAtTime(hz,when);n.frequency.exponentialRampToValueAtTime(to,when+t);tail=n
 }
 tail.connect(env);env.gain.setValueAtTime(.0001,when);env.gain.linearRampToValueAtTime(vol,when+attack);env.gain.exponentialRampToValueAtTime(.0001,when+t)
 env.connect(mix);voices++;n.onended=()=>{voices--};n.start(when,shape==="noise"?Math.random():0);n.stop(when+t+.02)
}
function bell(hz,v=1){for(let i of [1,2.02,3.51,4.7])note(hz*i,hz*i*.995,2.8/i,.16*v/i,'sine')}
export function sfx(s,weapon=0){
 if(!ac||muted)return
 const p=(.95+Math.random()*.1)*([1,.69,1.25][weapon]||1)
 const rasp=(a,b,t,v,d=0,r=.004)=>note(a*p,b*p,t,v,'noise',d,r)
 const thump=(v,d=0)=>note(162*p,43,.3,v,'sine',d,.003)
 const steel=(v,d=0)=>{
   for(const i of [1,1.63,2.83])note(915*p*i,902*p*i,.49/i,v/i,'sine',d,.002)
 }
 if(['swing','rollStrike','runStrike','miss','backstab'].includes(s)){
   const thrust=s==='backstab'||weapon===2,t=(thrust?.17:.31)/p
   if(s==='rollStrike')rasp(670,2400,.2,.22,0,.044)
   if(s==='runStrike')thump(.21)
   rasp(thrust?3000:1200,174,t,.33,.018,t*.29)
   rasp(540,3200,t*.7,.18,.013,t*.35)
   if(s!=='miss')steel(.032,t*.36)
 }
 if(s==='toll'){bell(131,.88);bell(196,.55);thump(.22)}
 if(s==='pot'){rasp(5300,640,.2,.25);rasp(2410,510,.17,.17,.07);note(794,670,.15,.056,'sine')}
 if(s==='evade'){rasp(3400,570,.24,.12);note(1042,1770,.15,.043,'sine')}
 if(s==='dodge'){
   rasp(1450,290,.33,.26,0,.086)
   thump(.19,.16);rasp(3200,740,.24,.16,.18)
 }
 if(['hit','hurt','burst','strike','stabHit'].includes(s)){
   thump(.45);rasp(s==='hurt'?980:3150,151,.24,.43)
   if(s==='hit'||s==='strike')steel(.12)
   if(s==='stabHit'){
     rasp(5300,260,.42,.39,.036,.031)
     thump(.32,.084);steel(.116,.09)
     rasp(690,2600,.21,.19,.28,.062)
   }
 }
 if(['parry','guard','break'].includes(s)){
   rasp(6500,1900,.26,.4);thump(.31)
   if(s==='parry'){steel(.18);bell(1320,1.2)}
   else if(s==='break'){steel(.12);rasp(4500,180,.49,.39,.078);thump(.28,.114)}
   else steel(.115)
 }
 if(s==='step'||s==='sprint'){
   const v=s==='sprint'?1:.52
   note(134*p,58,.153,.17*v,'sine',0,.004)
   rasp(1700,480,.11,.17*v);rasp(3700,1600,.107,.072*v,.043)
 }
 if(s==='heal'||s==='loot'||s==='rest'||s==='savepoint')for(let i=0;i<3;i++)note(330*1.25**i,330*1.25**i,1.4,.12,'sine',i*.13)
 if(s==='boss'||s==='phase'||s==='death'||s==='victory'){bell(s==='victory'?293:73);note(90,33,2,.32);note(770,92,1.85,.22,'noise')}
 if(s==='click')note(820,580,.14,.09,'triangle')
}
export function score(boss,zone){
 if(!ac||muted||ac.currentTime<beat)return
 const interval=boss?.34+(boss%3)*.038:1.22
 beat=ac.currentTime+interval
 const f=(boss?[49,55,61.74,65.4,73.42,82.4][(boss-1)%6]:[55,65.4,73.42,49,61.74,82.4][zone])*(boss?.89:1)
 const seq=boss?[0,0,7,3,0,12,10,7,0,2,3,7,8,7,3,-2]:[0,7,3,7,8,3,2,-2]
 const n=f*2**(seq[tick%seq.length]/12)
 if(tick%4===0){
   for(let r of [1,1.006,1.5,2.99])note(f*r,f*r*.993,interval*6,.053,'triangle',0,.46)
   if(boss)note(144,37,.46,.32)
 }
 note(n*2,n*2.004,interval*3,boss?.086:.043,'sine',0,.19)
 if(tick%8===2)bell(n*4,.32)
 if(boss&&tick%2===0)note(92,39,.3,.24)
 tick++
}
