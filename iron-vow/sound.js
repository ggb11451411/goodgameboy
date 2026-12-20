let ctx,master,noise,enabled=true,fx=true,music=1,scene='home',musicGain,drumGain,bus
let scoreReady=false,loading=false
const target=(node,v,s)=>{if(!node)return;node.gain.setTargetAtTime(v,ctx.currentTime,s)}
export function volume(on,effects,level){
 enabled=!!on;fx=!!effects;music=level
 if(ctx){target(bus,enabled?1:0,.021);target(master,fx?.54:0,.022);score(scene)}
}
export function score(state){
 scene=state
 const v=[0,.48,.84][music]
 const quiet=state==='pause'||state==='practice'
 target(musicGain,v*(quiet?.424:state==='bow'?.82:1),music?.25:.04)
 target(drumGain,v*(state==='battle'?.86:state==='intro'?.42:0),music?.157:.04)
}
async function soundtrack(){
 if(loading||scoreReady||!music||!enabled)return
 loading=true
 try{
   const tracks=await Promise.all(['oath','march'].map(async file=>{
     const res=await fetch(file+'.mp3')
     if(!res.ok)throw Error(file)
     return ctx.decodeAudioData(await res.arrayBuffer())
   }))
   const instant=ctx.currentTime+.03
   for(let i=0;i<2;i++){
     let src=ctx.createBufferSource()
     src.buffer=tracks[i];src.loop=true;src.loopEnd=Math.min(tracks[i].duration,i?32:64)
     src.connect(i?drumGain:musicGain);src.start(instant)
   }
   scoreReady=true
 }catch(err){console.warn('Music load failed',err.message)}
 finally{loading=false}
}
export function unlock(){
 if(!enabled)return
 try{
   if(!ctx){
     ctx=new (window.AudioContext||window.webkitAudioContext)()
     bus=ctx.createGain();bus.connect(ctx.destination)
     master=ctx.createGain();master.gain.value=fx?.54:0;master.connect(bus)
     musicGain=ctx.createGain();drumGain=ctx.createGain()
     for(let n of [musicGain,drumGain]){n.gain.value=0;n.connect(bus)}
     score(scene)
     noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
     let data=noise.getChannelData(0)
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
     for(let [freq,vol] of [[4300,.027],[600,.054],[111,.103]]){
       const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
       f.type='bandpass';f.frequency.value=freq;g.gain.value=vol
       n.buffer=noise;n.loop=true;n.connect(f);f.connect(g);g.connect(master);n.start()
     }
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   soundtrack()
 }catch{}
}

export function suspend(pause){if(ctx){if(pause)ctx.suspend().catch(()=>{});else unlock()}}
function tone(hz,end,vol,life,wait=0,type='sine'){
 const t=ctx.currentTime+wait,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+life)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+life)
 o.connect(g);g.connect(master);o.start(t);o.stop(t+life+.01)
}
function hiss(hz,end,vol,life,rise=.012){
 let t=ctx.currentTime,n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 n.buffer=noise;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(end,t+life)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.exponentialRampToValueAtTime(.001,t+life)
 n.connect(f);f.connect(g);g.connect(master);n.start(t,Math.random());n.stop(t+life)
}
export function sound(s,knight=true){
 if(!ctx||!enabled||!fx||ctx.state!=='running')return
 if(s==='step'){hiss(402,113,.34,.177);tone(88,53,.09,.145);hiss(4788,713,.103,.237)}
 if(s==='click'){tone(450,260,.14,.106);tone(1850,1810,.043,.176);hiss(4900,400,.2,.077)}
 if(['intro','result','summary'].includes(s)){
   hiss(152,53,.66,1.13);tone(124,38,.66,1.7);tone(71,57,.32,1.46,.14)
   for(let v of [146.8,220,293.6,329.6])tone(v,v*.993,.063,3,.05,'triangle')
 }
 if(s==='begin'||s==='execute'){hiss(810,7317,.49,.6,.27);tone(1088,1060,.053,1.2,.19);tone(2510,2483,.04,1.46,.21)}
 if(s==='swing'){
   hiss(knight?1760:3860,knight?103:613,knight?.89:.71,knight?.395:.238,knight?.125:.068)
   if(knight)tone(123,47,.196,.35);else tone(2910,1946,.029,.307)
 }
 if(s==='rush')hiss(515,104,.81,.39,.16)
 if(s==='break'){hiss(617,93,.95,.44,.22);s='parry'}
 if(s==='dodge'||s==='feint')hiss(920,137,.61,.32,.084)
 if(s==='learned'||s==='complete'){
   for(let [i,note] of (s==='complete'?[293.66,440,587.33,880]:[440,659.25]).entries())tone(note,note*.998,.138,.84,.085*i)
 }
 if(s==='bow'){hiss(2847,456,.26,.37);tone(147,146,.122,1.85);tone(220,219,.097,2.38)}
 if(s==='sheathe'){hiss(1840,5350,.45,.19);tone(1293,1249,.133,.306,.085);tone(361,208,.175,.099,.093)}
 if(s==='wind')hiss(876,4201,.09,.223,.055)
 if(s==='hit'||s==='finish'){
   hiss(2360,156,.83,.28);tone(152,33,.83,.43);tone(267,94,.21,.27,0,'triangle')
   if(s==='finish')tone(79,39,.74,1.6)
 }
 if(['clash','block','parry'].includes(s)){
   const factor=s==='parry'?1.19:.91+Math.random()*.09
   hiss(9307,2304,.8,.26);tone(214,76,.38,.27)
   for(let [i,v] of [576,817,1287,2138,2911,4722,5824].entries())tone(v*factor,v*factor*.994,.207/(1+i*.27),(s==='parry'?2.18:1.03)*(.68+Math.random()*.39))
 }
}
