let ac,mix,noise,beat=0,tick=0,muted=false
export function sound(on=true){
 muted=!on
 if(!ac){
  try{
   ac=new AudioContext();mix=ac.createGain();mix.connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate*1.6,ac.sampleRate)
   const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  }catch{return}
 }
 ac.resume().catch(()=>{});mix.gain.value=muted?0:.53
}
function note(hz,to,t,vol,shape='sine',delay=0,attack=.01){
 if(!ac||muted)return
 const when=ac.currentTime+delay,env=ac.createGain()
 let n,tail
 if(shape==='noise'){
   n=ac.createBufferSource();n.buffer=noise;n.loop=true
   tail=ac.createBiquadFilter();tail.type='bandpass';tail.frequency.setValueAtTime(hz,when);tail.frequency.exponentialRampToValueAtTime(to,when+t);n.connect(tail)
 }else{
   n=ac.createOscillator();n.type=shape;n.frequency.setValueAtTime(hz,when);n.frequency.exponentialRampToValueAtTime(to,when+t);tail=n
 }
 tail.connect(env);env.gain.setValueAtTime(.0001,when);env.gain.linearRampToValueAtTime(vol,when+attack);env.gain.exponentialRampToValueAtTime(.0001,when+t)
 env.connect(mix);n.start(when);n.stop(when+t+.02)
}
function bell(hz,v=1){for(let i of [1,2.02,3.51,4.7])note(hz*i,hz*i*.995,2.8/i,.16*v/i,'sine')}
export function sfx(s){
 if(!ac||muted)return
 if(s==='swing'||s==='dodge')note(210,2400,.28,.24,'noise',.03,.12)
 if(s==='hit'||s==='hurt'||s==='burst'||s==='strike'){
   note(167,37,.3,.52);note(s==='hurt'?980:3100,151,.27,.51,'noise')
   if(s==='hit')note(766,427,.19,.092,'triangle')
 }
 if(s==='parry'||s==='guard'||s==='break'){note(7200,2100,.26,.48,'noise');bell(s==='guard'?670:1150,1.7);note(144,54,.4,.36)}
 if(s==='heal'||s==='loot'||s==='rest'||s==='savepoint')for(let i=0;i<3;i++)note(330*1.25**i,330*1.25**i,1.4,.12,'sine',i*.13)
 if(s==='boss'||s==='phase'||s==='death'||s==='victory'){bell(s==='victory'?293:73);note(90,33,2,.32);note(770,92,1.85,.22,'noise')}
 if(s==='click')note(820,580,.14,.09,'triangle')
 if(s==='step')note(130,75,.14,.137,'noise')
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
