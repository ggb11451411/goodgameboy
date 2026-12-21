// A small live score. Sound is created only after an input gesture.
let ac,main,noise,beat=0,last=0,cooldown={};
export const sound={
 muted:false,
 init(){
   if(this.muted)return;
   try{
     if(!ac){
       ac=new (window.AudioContext||window.webkitAudioContext)();
       main=ac.createGain();main.gain.value=.44;main.connect(ac.destination);
       noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
       const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     }
     if(ac.state==='suspended')ac.resume().catch(()=>{});
   }catch{}
 },
 mute(v){this.muted=v;if(!v)this.init();if(main)main.gain.value=v?0:.44},
 cue(ev){
   if(!ac||this.muted||!main||document.hidden)return;
   const now=ac.currentTime;
   if(now<(cooldown[ev]||0))return;
   cooldown[ev]=now+(['bolt','zap','frost','boom','kill'].includes(ev)?.11:.035);
   switch(ev){
     case 'tap':tone(560,.07,.13,'sine',410);break;
     case 'build':notes([392,523,784],.062,.23,.13);hit(230,.13,.3);break;
     case 'sell':notes([523,392],.07,.2,.15);break;
     case 'bolt':hit(3200,.055,.115);tone(500,.07,.05,'triangle',140);break;
     case 'boom':hit(620,.42,.46);tone(112,.36,.36,'sine',25);break;
     case 'launch':tone(155,.15,.13,'triangle',61);break;
     case 'frost':notes([1047,1397],.04,.22,.045);break;
     case 'zap':hit(4600,.14,.14);tone(620,.105,.048,'sawtooth',160);break;
     case 'kill':tone(813+Math.random()*240,.14,.065,'sine',1470);break;
     case 'wave':notes([196,294,392],.13,.55,.16);break;
     case 'clear':notes([440,554,659,880],.1,.36,.13);break;
     case 'wall':notes([220,330,440,660,880,1320],.04,.55,.155);hit(1400,.65,.2);break;
     case 'leak':tone(290,.44,.25,'triangle',54);break;
     case 'loss':notes([294,277,220,165,110],.22,1,.19);break;
     case 'win':notes([262,330,392,523,659,784,1047],.126,1,.19);break;
   }
 },
 music(boss){
   if(!ac||!main||this.muted||ac.currentTime<last)return;
   last=ac.currentTime+(boss?.275:.385);const j=beat++%64;
   const root=[146.83,116.54,174.61,130.81,146.83,116.54,130.81,110][Math.floor(j/8)];
   if(j%4===0){tone(root/2,1.66,.17,'sine');tone(root,1.23,.06,'triangle');if(boss)hit(260,.32,.39)}
   const n=[0,7,12,15,19,15,12,7][j%8];
   if(j%2===0||boss||j%7===0)tone(root*2**(n/12),.68,.052,'triangle');
 }
};
function envelope(src,dur,vol,at){
 const env=ac.createGain();env.gain.value=.0001;
 env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(vol,at+.008);env.gain.exponentialRampToValueAtTime(.0001,at+dur);
 src.connect(env);env.connect(main);
}
function tone(freq,dur,v,type='sine',end=freq,delay=0){
 const o=ac.createOscillator(),now=ac.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(end,now+dur);
 envelope(o,dur,v,now);o.start(now);o.stop(now+dur+.01);
}
function notes(arr,gap,dur,v){arr.forEach((freq,i)=>tone(freq,dur,v,'triangle',freq,i*gap))}
function hit(freq,dur,v){
 const now=ac.currentTime,source=ac.createBufferSource(),filter=ac.createBiquadFilter();
 source.buffer=noise;filter.type='lowpass';filter.frequency.value=freq;source.connect(filter);envelope(filter,dur,v,now);source.start();source.stop(now+dur);
}
