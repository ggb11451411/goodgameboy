'use strict';
const JetFX = (() => {
  // Render short mono cues once. Holding thrust uses a single loop and no timers.
  const sr = 24000, TAU = Math.PI * 2, sin = Math.sin;
  let ctx, bus, silent = false, jetVoice = null, thrustIndex = 0;
  const bank = new Map(), voices = new Set(), last = new Map();
  const beats = [0, .14, .28, .49, .68, .89, 1.02, 1.21, 1.44, 1.61, 1.74, 1.91, 2.11, 2.35, 2.51, 2.66, 2.84, 3.07, 3.23, 3.42];

  function cook(id) {
    if (bank.has(id)) return bank.get(id);
    const seconds = {jet:3.6,tap:.12,start:.53,paper:.40,shield:.72,pop:.32,hit:.66,win:1.42,final:2.24}[id];
    if (!seconds) return;
    const buf = ctx.createBuffer(1, Math.round(sr * seconds), sr), wave = buf.getChannelData(0);
    let seed = 774592;
    function noise() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 2147483648 - 1;
    }
    function add(at, len, fn) {
      const base = Math.round(at*sr), count = Math.min(Math.round(len*sr), wave.length-base);
      for (let i=0; i<count; i++) wave[base+i] += fn(i/sr, i/count);
    }
    function chirp(at,f0,f1,len,amp,bright=0) {
      let phase=0;
      add(at,len,(t,u)=>{
        phase+=TAU/sr*(f0+(f1-f0)*(2*u-u*u));
        return amp*Math.min(1,t*350)*(1-u)**2*(sin(phase)+bright*sin(2*phase));
      });
    }
    function bell(at,f,d=.32,amp=.28) {
      chirp(at,f*1.006,f,d,amp,.14);
      chirp(at,f*2.997,f*3,d*.34,amp*.09);
    }
    function fizz(at,len,amp,cut) {
      let low=0,low2=0;
      add(at,len,(t,u)=>{
        low+=cut*(noise()-low);low2+=cut*.23*(low-low2);
        return (low-low2)*Math.min(1,t*85)*(1-u)**2*amp;
      });
    }
    function bubble(at,f,amp) {
      chirp(at,f,f*1.94,.084,amp,.14);
      chirp(at+.003,f*.74,f*.52,.062,amp*.55);
    }
    if(id==='jet') {
      for(let j=0;j<beats.length;j++) {
        const at=beats[j], len=((beats[j+1]||seconds)-at)*(.94+.04*noise());
        const f=98+noise()*23, end=.58+.11*noise(), wobble=18+noise()*4;
        let phase=0,air=0;
        add(at,len,(t,u)=>{
          const flip=sin(TAU*wobble*t+1.1*sin(29*t)), n=noise();
          const env=Math.min(1,t*140,(1-u)*5)*(.8+.18*flip);
          phase+=TAU*f/sr*(1.25+(end-1.25)*u+.17*flip+.09*n);
          air+=.19*(n-air);
          // A flapping reed with enough upper harmonics for small phone speakers.
          const rasp=.36*sin(phase)+.26*sin(phase*2+.4*flip)+.19*sin(phase*3)+.11*sin(phase*5+.3)+.08*sin(phase*7);
          return env*(rasp+.27*air)*.67;
        });
        if(j%3!==1)bubble(at+.013,215+noise()*68,.116);
        if(j%3===0)bubble(at+.063,330+noise()*72,.085);
      }
    } else if(id==='tap') {
      chirp(0,680,344,.085,.34,.12);
    } else if(id==='start') {
      [330,493.88,659.26].forEach((f,i)=>bell(i*.093,f,.29,.27));
    } else if(id==='paper') {
      fizz(0,.14,.30,.63);
      bell(.008,554.37,.23,.31);bell(.08,830.61,.29,.24);
    } else if(id==='shield') {
      [262,392,524,659,784].forEach((f,i)=>bubble(.063*i,f,.23));
      bell(.24,987.77,.46,.2);
    } else if(id==='pop') {
      bubble(0,363,.44);bubble(.045,640,.19);fizz(.018,.21,.4,.65);
    } else if(id==='hit') {
      fizz(0,.17,.48,.57);chirp(0,166,57,.26,.52,.36);
      chirp(.065,481,138,.44,.26,.14);bubble(.42,175,.2);
    } else {
      let bass=0,hiss=0;
      add(0,1.37,(t,u)=>{
        const w=noise(), env=sin(u*Math.PI);
        bass+=.055*(w-bass);hiss+=(.13+.32*env)*(w-hiss);
        return env*(.57*bass+.19*hiss)*(.89+.11*sin(17*t));
      });
      for(let i=0;i<15;i++)bubble(.18+i*.07,300+noise()*168,.09);
      const notes=id==='final'?[392,493.88,587.33,784,659.25,784,987.77,1174.66]:[392,493.88,587.33,784];
      notes.forEach((f,i)=>{
        const at=.08+.142*i, end=i===notes.length-1;
        bell(at,f,end?.69:.33,.33);
        if(end||i%2===0)bell(at,f*.5,end?.77:.27,.21);
        if(end&&id==='final'){bell(1.47,1567.98,.68,.21);bell(1.47,784,.74,.19)}
      });
    }
    bank.set(id,buf);return buf;
  }

  function unlock() {
    try {
      if(!ctx||ctx.state==='closed') {
        const Engine = window.AudioContext || window.webkitAudioContext;
        if(!Engine)return;
        ctx = new Engine();
        bus=ctx.createGain(); bus.gain.value=silent?0:.39; bus.connect(ctx.destination);
        const warm=ctx.createBufferSource();
        warm.buffer=ctx.createBuffer(1,1,ctx.sampleRate);warm.connect(bus);warm.start();
      }
      if(ctx.state!=='running'&&ctx.resume)ctx.resume()?.catch?.(()=>{});
    } catch (_) {}
  }
  function finish(v) {
    if(!v||v.stopping||!ctx)return;
    v.stopping=true;
    try{
      const now=ctx.currentTime;
      v.level.gain.cancelScheduledValues(now);
      v.level.gain.setTargetAtTime(0,now,.009);
      v.src.stop(now+.049);
    }catch(_){}
  }
  function launch(id,rate=1,offset=0) {
    if(!ctx||!bus||silent||ctx.state==='closed')return null;
    const buf=cook(id); if(!buf)return null;
    const src=ctx.createBufferSource(), level=ctx.createGain();
    src.buffer=buf; src.loop=id==='jet';src.playbackRate.value=rate;
    level.gain.value=src.loop?.70:1;
    src.connect(level);level.connect(bus);
    const v={src,level};
    src.onended=()=>{voices.delete(v);src.disconnect();level.disconnect()};
    src.start(0,offset); voices.add(v);return v;
  }
  function jet(on) {
    try {
      if(!on){finish(jetVoice);jetVoice=null;return}
      if(jetVoice||silent||!ctx)return;
      const at=beats[thrustIndex++*7%beats.length];
      jetVoice=launch('jet',.95+.13*Math.random(),at);
    } catch (_) {}
  }
  function mute(on) {
    silent=!!on;
    if(silent){jet(false);voices.forEach(finish)}
    try{if(ctx&&bus)bus.gain.setTargetAtTime(silent?0:.39,ctx.currentTime,.008)}catch(_){}
  }
  function play(id,k=1) {
    if(!ctx||silent||id==='jet')return;
    try{
      const now=ctx.currentTime;
      if(now-(last.get(id)??-10)<.042)return;
      last.set(id,now);
      launch(id,id==='paper'?([1,1.189207,1.498307][k-1]||1):1);
    }catch(_){}
  }
  return {unlock,mute,jet,play};
})();
