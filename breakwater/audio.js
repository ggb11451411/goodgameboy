const Sfx=(()=>{
  let ac,master,noise,blast,muted=false,running=false,last={},theme='undertow',song=new Audio('undertow.mp3');
  song.loop=true;song.preload="auto";song.volume=.42;
  function start(){
    if(!ac)try{
      ac=new (window.AudioContext||window.webkitAudioContext)();
      master=ac.createGain();master.gain.value=muted?0:.53;
      const lim=ac.createDynamicsCompressor();master.connect(lim);lim.connect(ac.destination);
      noise=ac.createBuffer(1,ac.sampleRate*.52,ac.sampleRate);
      const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      fetch('boom.mp3').then(r=>r.arrayBuffer()).then(data=>ac.decodeAudioData(data)).then(b=>blast=b).catch(()=>{});
    }catch(_){}
    if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
  }
  function music(on){
    running=on;
    if(on&&!muted)song.play().catch(()=>{});else song.pause();
  }
  function score(g){
    const target=g.boss?'titan':[1,3,4,5,7,9,10].includes(g.stage)?'midnight':'undertow';
    if(target===theme)return;
    theme=target;
    song.src=theme+'.mp3';song.volume=theme==='midnight'?.485:theme==='titan'?.40:.42;
    music(running);
  }
  function mute(v){
    muted=v;if(master)master.gain.value=v?0:.53;music(running);
  }
  function sound(k){
    if(!ac||muted||ac.state!=='running')return;
    let t=ac.currentTime;
    if(t-(last[k]??-1)<(k==='boom'?.06:k==='hit'?.075:.03))return;
    last[k]=t;
    function voice(n,hz,end,dur,level,delay=0){
      const u=t+delay,g=ac.createGain();let o;
      if(n==='noise'||n==='blast'){
        o=ac.createBufferSource();o.buffer=(n==='blast'&&blast)||noise;
        const f=ac.createBiquadFilter();f.type="lowpass";f.frequency.setValueAtTime(hz,u);f.frequency.exponentialRampToValueAtTime(end,u+dur);
        o.playbackRate.value=n==='blast'?.88+Math.random()*.27:1;
        o.connect(f);f.connect(g);
      }else{
        o=ac.createOscillator();o.type=n;o.frequency.setValueAtTime(hz,u);o.frequency.exponentialRampToValueAtTime(end,u+dur);o.connect(g);
      }
      g.gain.setValueAtTime(.001,u);g.gain.linearRampToValueAtTime(level,u+.003);
      g.gain.exponentialRampToValueAtTime(.001,u+dur);
      g.connect(master);o.start(u);o.stop(u+dur+.01);
    }
    if(k==='R'||k==='M'||k==='S'||k==='F'){
      const s=k==='S',f=k==='F',m=k==='M',vel=s?1.45:m?.75:f?.83:1;
      voice('noise',f?1600:7400,450,f?.25:s?.21:.11,.43*vel);
      voice('triangle',m?220:170,36,s?.22:.125,.54*vel);
      if(!f)voice('square',s?320:510,85,.056,.11*vel);
    }else switch(k){
      case 'L': case 'laser':voice('sawtooth',980,108,.2,.12);voice('sine',580,132,.18,.19);break;
      case 'boom':voice('blast',11000,1850,1.12,.78);voice('sine',102,29,.43,.62);break;
      case 'pop':voice('noise',4200,140,.28,.48);voice('triangle',138,29,.25,.48);break;
      case 'hit':voice('noise',4400,1250,.079,.23);voice('triangle',944,340,.045,.19);break;
      case 'hurt':voice('noise',7000,280,.39,.46);voice('sawtooth',275,38,.34,.23);break;
      case 'jump':voice('triangle',198,675,.145,.25);voice('noise',900,280,.11,.14);break;
      case 'pickup': [700,1049,1400].forEach((v,n)=>voice('square',v,v,.105,.11,n*.055));break;
      case 'enemy':voice('sawtooth',190,53,.15,.14);break;
      case 'launch':voice('noise',550,3100,.47,.52);break;
      case 'warn':voice('square',412,370,.32,.11);voice('square',412,370,.29,.11,.32);break;
      case 'clear': [386,515,648,772,1030].forEach((v,n)=>voice('triangle',v,v,.4,.32,n*.088));break;
      case 'move':voice('square',658,814,.063,.10);break;
      case 'go':voice('square',405,815,.14,.14);voice('square',776,1224,.125,.12,.1);break;
    }
  }
  return {start,sound,music,mute,score};
})();
