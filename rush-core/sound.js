export class AudioBus{
 constructor(prefs){this.prefs=prefs;this.cache={};this.last={};this.active=false}
 async init(){
  if(!this.ctx){
   let C=window.AudioContext||window.webkitAudioContext
   if(!C)return
   this.ctx=new C()
   let mix=this.ctx.createDynamicsCompressor()
   mix.threshold.value=-12;mix.ratio.value=5;mix.connect(this.ctx.destination)
   this.master=this.ctx.createGain();this.master.connect(mix)
   this.bgm=this.ctx.createGain();this.bgm.connect(mix)
   for(let k of ['foley','roar','ost'])fetch(this.prefs.tank&&k==='ost'?'/ironrush/storm.mp3':'/deadshift/assets/'+k+'.mp3').then(r=>r.arrayBuffer()).then(b=>this.ctx.decodeAudioData(b)).then(buf=>{
    this.cache[k]=buf
    if(k==='ost'){
     const v=this.ctx.createBufferSource();v.buffer=buf;v.loop=true;v.connect(this.bgm);v.start();this.song=v
    }
   }).catch(()=>{})
  }
  this.ctx.resume().catch(()=>{});this.update()
 }
 update(){
  if(!this.ctx)return
  let c=this.ctx,t=c.currentTime
  this.bgm.gain.setTargetAtTime(this.prefs.sound&&this.prefs.music&&this.active?(this.slow?.075:.23):0,t,.18)
  this.master.gain.setTargetAtTime(this.prefs.sound?.75:0,t,.018)
 }
 music(active,slow=false){this.active=active;this.slow=slow;this.update()}
 cue(k,st,sec,rate,gain,gate,gap){
  let b=this.cache[k],c=this.ctx
  if(!b||!this.prefs.sound||!c)return
  let t=c.currentTime
  if(this.last[gate]!=null&&t-this.last[gate]<gap)return
  this.last[gate]=t
  let v=c.createBufferSource(),g=c.createGain()
  v.buffer=b;v.playbackRate.value=rate
  g.gain.setValueAtTime(gain,t);g.gain.setTargetAtTime(.0001,t+sec*.6/rate,.045)
  v.connect(g);g.connect(this.master);v.start(t,st,sec)
 }
 tone(hz,to,dur,vol,wave='sine',wait=0){
  const c=this.ctx;if(!c||!this.prefs.sound)return
  let t=c.currentTime+wait,v=c.createOscillator(),g=c.createGain()
  v.frequency.value=hz;v.type=wave;v.frequency.exponentialRampToValueAtTime(to,t+dur)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
  v.connect(g);g.connect(this.master);v.start(t);v.stop(t+dur+.01)
 }
 play(k,d={}){
  if(!this.ctx||!this.prefs.sound)return
  switch(k){
   case 'shot':
    this.cue('foley',.287,.45,[1.17,.73,1.38][d.g]+Math.random()*.095,d.g===0?.32:.52,'gun',.052)
    this.tone(d.g===2?1580:133,d.g===2?115:38,d.g===2?.28:.125,.13,d.g===2?'triangle':'sine')
    break
   case 'spit':case 'wave':this.cue('roar',.02,2.9,1.1,.16,'wave',3);break
   case 'boss':case 'rage':this.cue('roar',.02,2.8,.81,.72,'big',1.8);break
   case 'blast':case 'slam':
    this.cue('foley',4.98,1.66,.84+Math.random()*.31,d.src===7?.58:.31,'boom',.18);break
   case 'bolt':this.tone(1560,83,.35,.075,'sawtooth');break
   case 'ice':this.tone(265,1900,.4,.072,'triangle');break
   case 'reload':this.cue('foley',.3,.23,1.9,.18,'load',.35);break
   case 'loaded':this.tone(389,664,.11,.082,'triangle');break
   case 'damage':this.cue('foley',.29,.7,.5,.64,'wall',.13);break
   case 'cast':if(d.e.boss)this.tone(188,421,.72,.14,'triangle');break
   case 'break':this.tone(1050,370,.23,.09,'triangle');break
   case 'strike':this.tone(319,1060,.4,.13,'triangle');break
   case 'click':this.tone(750,290,.076,.19,'triangle');break
   case 'equip':case 'equipped':this.tone(392,896,.19,.13,'triangle');break
   case 'pick':this.tone(777,1170,.25,.11);this.tone(1280,1770,.21,.08,'sine',.09);break
   case 'evolve':this.tone(248,1050,.61,.14,'triangle');break
   case 'end':this.tone(300,d.win?1400:50,1.2,.16,'triangle');break
  }
 }
}
