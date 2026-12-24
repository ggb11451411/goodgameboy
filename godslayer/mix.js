'use strict';
// One decoded effects bank. Voices always reference slices of recorded audio.
let audio,master;
const Mix=(()=>{
 const clips={"cut":[0.0,0.33],"hit":[0.397,0.462],"clang":[0.926,0.391],"dash":[1.384,0.35],"blunt":[1.801,0.462],"rock":[2.33,0.78],"bolt":[3.177,0.38],"art":[3.624,1.66],"click":[5.351,0.15],"thud":[5.568,1.318],"toll":[6.954,1.796],"twang":[8.818,1.49],"chain":[10.375,1.04],"whale":[11.482,1.72],"crash":[13.269,1.7],"vent":[15.036,2.83],"lock":[17.933,0.47],"silk":[18.47,1.58],"hoof":[20.117,0.77],"clunk":[20.954,0.58],"glass":[21.601,0.861],"wing":[22.529,1.25],"growl":[23.846,1.74],"unsheathe":[25.653,1.313],"axe":[27.033,0.52],"ping":[27.62,0.525],"forge":[28.213,1.165],"gun":[29.445,1.17],"snap":[30.682,0.321],"rustle":[31.07,0.49],"wave":[31.627,2.07],"pierce":[33.764,0.355],"punch":[34.186,0.35],"sting":[34.603,0.38],"wood":[35.05,0.545],"spark":[35.662,0.532],"heavy":[36.261,0.91]};
 const calls=['toll','twang','chain','whale','forge','vent','silk','hoof','glass','wing','growl','crash','unsheathe'];
 const hits=['clunk','snap','gun','wave','axe','lock','rustle','hoof','ping','clang','thud','rock','axe'];
 let buffers={},tasks={},voices=new Set(),next={},bed=null,duck,serial=0,cueUntil=0,lastHit=-1;
 function fetchBank(id){
  if(!audio||buffers[id]||tasks[id]||typeof fetch!=='function')return;
  tasks[id]=fetch(id+'.mp3'+(id==='steel'?'?v=2':'')).then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()})
    .then(data=>audio.decodeAudioData(data)).then(b=>buffers[id]=b).catch(()=>{delete tasks[id]})
 }
 function start(){
  if(!db.sound)return;
  try{
   if(!audio){
    audio=new (window.AudioContext||window.webkitAudioContext)();
    master=audio.createGain();master.gain.value=.46;
    const limit=audio.createDynamicsCompressor();limit.threshold.value=-9;limit.ratio.value=6;limit.knee.value=7;limit.attack.value=.003;limit.release.value=.15;
    master.connect(limit);limit.connect(audio.destination);
    duck=audio.createGain();duck.connect(master)
   }
   if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{});
   fetchBank('steel');fetchBank('vigil')
  }catch{}
 }
 function voice(name,vol=1,rate=1,x=540,delay=0,cut=0,priority=false){
  if(!audio||!db.sound||document.hidden||!buffers.steel||!clips[name])return;
  let now=audio.currentTime,key=(priority?'!':'')+name;
  if(now<next[key]||voices.size>(priority?17:9))return;
  next[key]=now+(priority?.052:.081);
  const [offset,len]=clips[name],s=audio.createBufferSource(),v=audio.createGain();
  const dur=Math.min(cut||len,len)/rate,at=now+delay;
  s.buffer=buffers.steel;s.playbackRate.value=rate;s.connect(v);
  v.gain.setValueAtTime(vol,at);v.gain.setValueAtTime(vol,at+dur*.8);
  v.gain.linearRampToValueAtTime(0,at+dur);
  if(audio.createStereoPanner&&x!==540){
   let pan=audio.createStereoPanner();pan.pan.value=clamp((x-540)/780,-.56,.56);v.connect(pan);pan.connect(master)
  }else v.connect(master);
  s.onended=()=>voices.delete(s);voices.add(s);s.start(at,offset,dur*rate)
 }
 function cue(id,x=540,impact=false,name){
  if(!audio||!db.sound)return;
  const n=audio.currentTime;
  cueUntil=Math.max(cueUntil,n+(impact?.23:.43));
  if(!impact&&duck){
   duck.gain.cancelScheduledValues(n);duck.gain.setTargetAtTime(.45,n,.04);duck.gain.setTargetAtTime(1,n+.48,.19)
  }
  voice(name||(impact?hits:calls)[id],impact?.93:1.02,impact?.91:1,x,0,impact?1.25:1.45,true)
 }
 function tone(t){
  if(!audio||!db.sound)return;
  const w=R?.w,rate=[1,.94,1.12,.78,1.26,1.06,1.04,.85][w]||1;
  const v=rate*[1,.977,1.045,.945,1.018][serial++%5],x=P?.x||540;
  // Preserve attack information in dense combos. A hit replaces the
  // leading edge of the next identical hit, rather than stacking clicks.
  const quiet=audio.currentTime<cueUntil?.42:1;
  const swing=['cut','dash','bolt','dash','cut','rustle','cut','dash'][w]||'cut';
  const contact=['hit','pierce','wood','punch','sting','spark','punch','blunt'][w]||'hit';
  switch(t){
   case 'strike':case 'crit':{
    const dt=audio.currentTime-lastHit,crit=t==='crit';
    if(dt<(crit?.078:.114))break;
    lastHit=audio.currentTime;
    const amp=(crit?.64:.53)*quiet*(dt<.215?.61:1);
    voice(contact,amp,v,x);
    if(crit)voice(w===6||w===3?'heavy':w===2?'pierce':w===4?'hit':w===5?'glass':'axe',amp*.63,v,x,.021);
    break
   }
   case 'cut':voice(swing,(w===4?.28:.39)*quiet,v,x);break;
   case 'shot':voice(swing,.48*quiet,v,x);break;
   case 'dash':voice('dash',.59,.75,x);voice('rustle',.29,1.6,x,0,.23);break;
   case 'perfect':voice('clang',1,.96,x,0,0,true);voice('ping',.92,1.18,x,.036,0,true);break;
   case 'break':voice('rock',.81,.87,x);voice('glass',.59,.87,x,.052);break;
   case 'win':voice('toll',.62,1.32);break;
   case 'hurt':voice('blunt',1,.75,x);voice('snap',.65,.71,x);break;
   case 'wrath':voice('crash',.9,.75);voice('unsheathe',.8,1.26);break;
   case 'art':voice('art',.66*quiet,v,x);break;
   case 'death':voice('thud',1,.65);voice('toll',.65,.74);break;
   default:voice('click',.4,1.09)
  }
 }
 function score(){
  if(bed||!buffers.vigil||!db.sound||mode!=='battle'||document.hidden)return;
  bed=audio.createBufferSource();bed.buffer=buffers.vigil;bed.loop=true;
  let v=audio.createGain();v.gain.setValueAtTime(0,audio.currentTime);
  v.gain.linearRampToValueAtTime(boss?2.15:1.3,audio.currentTime+.68);
  bed.connect(v);v.connect(duck);bed.start(0,((R.depth*5+elapsed)%buffers.vigil.duration))
 }
 function stop(){
  if(bed){bed.stop();bed=null}
  for(let s of voices)s.stop();
  voices.clear();next={};lastHit=-1;cueUntil=0
 }
 return {start,cue,tone,score,stop,ward:id=>cue(id,540,false,id===12?'ping':null)}
})();
const {start:audioStart,tone,score}=Mix;
