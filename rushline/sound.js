let ac,bus,noise,beat=0,next=0;
export let enabled=true;
try{enabled=localStorage.rushSound!=='off'}catch{}
export function unlock(){
 if(!enabled)return;
 try{
   if(!ac){
     ac=new (window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.gain.value=.42;bus.connect(ac.destination);
     noise=ac.createBuffer(1,ac.sampleRate*.66,ac.sampleRate);
     const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   }
   if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{}
}
export function toggle(){enabled=!enabled;try{localStorage.rushSound=enabled?'on':'off'}catch{}unlock();if(ac)bus.gain.setTargetAtTime(enabled?.42:0,ac.currentTime,.02);play('tap')}
function note(f,end,duration,gain,type='sine',delay=0){
 const at=ac.currentTime+delay,g=ac.createGain(),o=ac.createOscillator();
 o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+duration);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(gain,at+.006);
 g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);g.connect(bus);o.start(at);o.stop(at+duration+.04)
}
function wind(f,dur,gain,end=220,delay=0){
 const at=ac.currentTime+delay,g=ac.createGain(),o=ac.createBufferSource(),b=ac.createBiquadFilter();
 o.buffer=noise;b.type='bandpass';b.frequency.setValueAtTime(f,at);b.frequency.exponentialRampToValueAtTime(end,at+dur);b.Q.value=.83;
 g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(gain,at+.014);g.gain.exponentialRampToValueAtTime(.001,at+dur);
 o.connect(b);b.connect(g);g.connect(bus);o.start(at);o.stop(at+dur)
}
export function play(id){
 if(!enabled||!ac||document.hidden)return;
 switch(id){
 case 'tap':note(560,880,.1,.15,'triangle');note(220,110,.09,.16);break;
 case 'jump':wind(350,.21,.38,2400);note(245,530,.17,.15,'triangle');break;
 case 'double':case 'spring':wind(540,.24,.52,4200);note(480,1150,.24,.17,'triangle');note(210,810,.17,.1);break;
 case 'dash':case 'boost':wind(5500,.43,.57);note(185,32,.37,.39,'triangle');wind(400,.28,.43,2000,.09);break;
 case 'hit':case 'bump':case 'fall':wind(3300,.44,.7);note(119,25,.49,.42,'sawtooth');break;
 case 'smash':case 'strike':note(180,38,.25,.54);wind(1200,.36,.85);note(830,350,.32,.13,'square');break;
 case 'slide':case 'drop':wind(3200,.32,.4);break;
 case 'land':note(98,39,.11,.19);wind(900,.1,.18);break;
 case 'gem':note(1174,1450,.13,.09);break;
 case 'charge':note(880,1320,.24,.11);break;
 case 'ready':note(522,510,.19,.26,'triangle');break;
 case 'go':note(990,1046,.46,.3);wind(210,.55,.5,4100);beat=0;next=0;break;
 case 'win':case 'lose':(id==='win'?[392,587,784,988,1174]:[492,440,392,294]).forEach((n,i)=>note(n,n,.6,.27,'triangle',.105*i));break;
 }
}
export function music(){
 if(!ac||!enabled||document.hidden||ac.currentTime<next)return;
 const b=beat++%64,base=[110,87.31,130.81,98][Math.floor(b/16)],dur=.119;
 next=Math.max(next+dur,ac.currentTime+.083);
 if(!(b%4))note(130,40,.23,.32);
 if(b%8===4)wind(2500,.155,.19,880);
 if(b%2)wind(8300,.06,.07,6400);
 if([0,3,6,8,10,12,15].includes(b%16))note(base,base*.95,.22,.17,'triangle');
 if(b%4===2){let n=base*[4,6,8,6,4,6,9,8][(b>>2)%8];note(n,n,.31,.049,'triangle');note(n,n,.26,.022,'triangle',.18)}
}
