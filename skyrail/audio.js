// SKYRAIL • "Trade Winds" — original 16-bar loop and pocket sampler.
// All samples are generated locally. One shared audio context, no network tracks.
(() => {
  'use strict';
  let ctx, music, fxBus, leadBus, keysBus, motor;
  let musicEnabled = true, fxEnabled = true, state = 'menu';
  let pace = 0, area = 0, boosted = false, timer = null, tick = 0, nextTime = 0;
  const samples = Object.create(null), last = Object.create(null);
  const TAU = Math.PI * 2, rate = 32000;
  const {sin, exp, pow, min, max, floor, tanh} = Math;
  const bank = Object.create(null);

  // Render an instrument once at its root pitch. Play different notes via
  // AudioBufferSource playbackRate, keeping the game loop free of audio DSP.
  function record(name, seconds, render) {
    const size = floor(seconds * rate);
    bank[name] = { size, render, pcm: new Float32Array(size), lo:0, hi:0,
      old:0, index:0, seed: 1027 + size };
  }
  function synth(b, count) {
    const {size, render, pcm} = b;
    const end = min(size,b.index + count);
    let {lo, hi, old, seed} = b;
    for (let i = b.index; i < end; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const t = i / rate, n = seed / 2147483648 - 1;
      lo += (n - lo) * .062;
      hi += (n - hi) * .52;
      const s = render(t, n - old, hi - lo, lo);
      pcm[i] = s * min(1, i / 28, (size - i) / 360);
      old = n;
    }
    Object.assign(b, {lo,hi,old,seed,index:end});
  }
  function sample(name) {
    if (samples[name]) return samples[name];
    const b = bank[name];
    if (!b || !ctx) return;
    if (b.index < b.size) synth(b, b.size);
    const buffer = ctx.createBuffer(1, b.size, rate);
    buffer.getChannelData(0).set(b.pcm);
    delete bank[name];
    return (samples[name] = buffer);
  }

  // Warm the bank in short idle slices. No AudioContext or playback until input.
  function warm() {
    const start = performance.now();
    const list = Object.values(bank);
    for (const b of list) {
      while (b.index < b.size) {
        synth(b, 4096);
        if (performance.now() - start >= 4) {
          if (window.requestIdleCallback) window.requestIdleCallback(warm, {timeout:80});
          else setTimeout(warm, 14);
          return;
        }
      }
    }
  }
  function makeBank() {
    record('kick', .39, (t,n) => {
      const p = TAU * (50*t + 3.3*(1-exp(-44*t)));
      return tanh(1.5*sin(p))*exp(-10*t) + .2*n*exp(-430*t);
    });
    record('snare', .28, (t,n,b) => {
      const p = TAU * (183*t + .45*(1-exp(-80*t)));
      return (.63*sin(p)+.28*sin(1.79*p))*exp(-33*t)
        + (b*.88+n*.15)*exp(-15*t) * (t < .009 ? .68 : 1);
    });
    record('hat', .41, (t,n,b) =>
      (.37*n+.48*b+.115*sin(33086*t)*sin(15842*t))*exp(-12*t));
    record('splash', 1.05, (t,n,b) =>
      (n*.32+b*.68)*(.78+.22*sin(109*t))*exp(-4.1*t));
    record('bass', 1.1, t => {
      const p = TAU * (73.4162*t + .09*(1-exp(-70*t)));
      const edge = exp(-9*t);
      return tanh(1.09*sin(p) + (.4+.34*edge)*sin(2*p)
        + .29*edge*sin(3*p)+.13*edge*sin(5*p)) * min(1,t*285)*exp(-2.5*t);
    });
    record('keys', 1.5, t => {
      const p = 1643.842*t;
      return (.68*sin(p+.64*exp(-8*t)*sin(2.005*p))
        + .22*sin(p*.997) + .14*sin(3.009*p)*exp(-7*t))
        * min(1,t*135)*exp(-2.7*t);
    });
    record('reed', 1.65, t => {
      const p = 3287.684*t + min(1,t*3)*sin(31*t)*.33;
      return (.55*sin(p+.39*sin(p)*exp(-7*t)) + .27*sin(.996*p)
        + .15*sin(2.003*p)+.075*sin(3*p))*min(t*91,1)*exp(-1.7*t);
    });
    record('bell', .8, t => {
      const p = 3287.684*t;
      return (.69*sin(p)+.2*sin(2.003*p)+.115*sin(3.98*p)*exp(-12*t))
        * min(t*245,1)*exp(-6.4*t);
    });
    record('gust', .62, (t,n,b,l) =>
      (l*1.85+b*.33)*min(1,t*8)*exp(-6*t)*(.78+.22*sin(19*t)));
    // Turbine spool-up and sustained pair of slightly detuned engines.
    record('ignite',.53,(t,n,b,l) => {
      const p=TAU*(444*t-28*(1-exp(-13*t)));
      return (.39*sin(p)+.13*sin(2.02*p)+l*2.22+b*.41)
        *min(1,t*30)*exp(-5*t);
    });
    record('turbine',1.5,(t,n,b,l) => {
      const drift=.28*sin(TAU*4*t)+.1*sin(TAU*12*t);
      const whine=.135*sin(TAU*440*t+drift)+.075*sin(TAU*444*t-drift);
      return (1.89*l+.31*b+whine+.23*sin(TAU*110*t+drift))
        *(.85+.11*sin(TAU*2*t)+.04*sin(TAU*18*t));
    });
    // Deck pop, axle click and a brittle shatter for the one-hit save.
    record('deck',.24,(t,n,b,l) =>
      (.49*sin(TAU*237*t)+.41*sin(TAU*389*t)+.74*b+1.37*l)*exp(-38*t)
      + .16*n*exp(-120*t));
    record('snap',.38,(t,n,b,l) => {
      const r=t*TAU;
      return (.58*b+.29*n+1.43*l)*exp(-11*t)
        + (.21*sin(1501*r)+.18*sin(1764*r)+.11*sin(2657*r))*exp(-19*t);
    });
    record('hit', .59, (t,n,b,l) =>
      .9*sin(TAU*(39*t+.94*(1-exp(-83*t))))*exp(-12*t)
      + (l*1.51+b*.43)*exp(-8*t)+.14*n*exp(-43*t));
    record('hop', .26, (t,n,b) =>
      (sin(TAU*(277*t+1130*t*t))*.61 + b*.12)*min(t*50,1)*exp(-13*t));
    record('chime', .59, t => {
      const p = 3287.684*t;
      return (.67*sin(p+.31*sin(2*p)*exp(-23*t))+.25*sin(2.01*p)
        +.07*sin(4.17*p))*min(t*420,1)*exp(-9*t);
    });
    record('pass', 1.52, (t,n,b,l) => {
      // Air rush and twin horn with a short Doppler drop on approach.
      const u = t < .55 ? t : .55 + .86*(t-.55) + .011*(1-exp(-13*(t-.55)));
      const horn = (.48*sin(1935*u)+.36*sin(2418*u)+.11*sin(3870*u))
        * min(t*19,1)*min(1,max(0,(.63-t)*6));
      const env = exp(-3.9*Math.abs(t-.59));
      return horn*.64 + (l*2.15+b*.26)*env*(.72+.28*sin(t*67));
    });
  }

  if (window.AudioContext || window.webkitAudioContext) { makeBank(); warm(); }

  function gainTo(out, level) {
    const g = ctx.createGain();
    g.gain.value = level;
    g.connect(out);
    return g;
  }
  function smooth(bus, value, tau) {
    const now = ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setTargetAtTime(value,now,tau);
  }
  function spread(input, pan, delaySeconds) {
    let dst = music;
    if (ctx.createStereoPanner) {
      dst = ctx.createStereoPanner();
      dst.pan.value = pan;
      dst.connect(music);
    }
    input.connect(dst);
    const delay = ctx.createDelay(1), low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 3100;
    delay.delayTime.value = delaySeconds;
    input.connect(delay);
    delay.connect(low);
    const send = gainTo(music,.17);
    let echo = send;
    if (ctx.createStereoPanner) {
      echo = ctx.createStereoPanner();
      echo.pan.value = -pan*2.3;
      echo.connect(send);
    }
    low.connect(echo);
  }

  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!ctx) {
        ctx = new Audio({latencyHint:'interactive'});
        // Touch browsers need a start() during the unlocking gesture.
        const start = ctx.createBufferSource();
        start.buffer = ctx.createBuffer(1,1,ctx.sampleRate);
        start.connect(ctx.destination);
        start.start();
        const limit = ctx.createDynamicsCompressor();
        limit.threshold.value = -7;
        limit.knee.value = 5;
        limit.ratio.value = 10;
        limit.attack.value = .002;
        limit.release.value = .13;
        limit.connect(ctx.destination);
        music = gainTo(limit,0);
        fxBus = gainTo(limit,fxEnabled ? .88 : 0);
        leadBus = ctx.createGain();
        keysBus = ctx.createGain();
        spread(leadBus,.14,.329);
        spread(keysBus,-.22,.206);
        ctx.onstatechange = sync;
        sync();
      }
      if (ctx.state !== 'running') {
        const p = ctx.resume();
        if (p && p.catch) p.catch(() => {});
      }
    } catch (_) { /* A device without a usable audio output can still play. */ }
  }

  function play(name, when, level, pitch = 1, bus = fxBus, sustain = 0) {
    const data = sample(name);
    if (!data) return;
    const source = ctx.createBufferSource(), env = ctx.createGain();
    source.buffer = data;
    source.playbackRate.value = pitch;
    env.gain.value = level;
    source.connect(env);
    env.connect(bus);
    source.start(when);
    if (sustain > 0 && sustain < data.duration / pitch) {
      const release = min(.105,sustain*.48);
      env.gain.setValueAtTime(level,when+sustain);
      env.gain.exponentialRampToValueAtTime(.0001,when+sustain+release);
      source.stop(when+sustain+release+.005);
    }
    // One-shots have finite buffers with no retained references.
  }
  // One continuous voice per flight. Muting, death, pausing or leaving the
  // game all release the source, even when the frame loop is suspended.
  function syncMotor() {
    const flying = ctx && fxBus && state==='play' && boosted && fxEnabled &&
      ctx.state==='running';
    if (flying && !motor) {
      const source = ctx.createBufferSource(), env = gainTo(fxBus,0);
      source.buffer = sample('turbine');
      source.loop = true;
      source.connect(env);
      source.start();
      smooth(env,.255,.058);
      motor = {source,env};
    } else if (!flying && motor) {
      const {source,env} = motor;
      const tau = state==='play' && fxEnabled ? .038 : .009;
      smooth(env,0,tau);
      source.stop(ctx.currentTime+tau*7);
      motor = null;
    }
  }
  const semis = n => pow(2,n/12);
  function chord(notes, time, volume, duration, instrument='keys') {
    notes.forEach((n,i) => play(instrument,time+i*.005,volume,
      semis(n-(instrument==='keys' ? 60 : 72)),keysBus,duration));
  }

  // Root, four-note voicing, and a syncopated melody [sixteenth, pitch, length].
  // Dmaj9 and Amaj9 alternate with short secondary dominants.
  const score = [
    [38,[54,61,64,69], [[0,76,3],[3,78,2],[6,81,4],[11,76,2],[14,73,2]]],
    [40,[56,62,66,71], [[1,74,2],[4,76,4],[10,71,2],[12,73,3]]],
    [37,[52,59,64,68], [[0,73,3],[4,71,2],[7,68,2],[10,71,3],[14,73,2]]],
    [42,[57,61,64,68], [[2,76,3],[6,73,2],[8,69,5]]],
    [35,[54,57,61,62], [[0,69,2],[3,71,2],[6,73,2],[8,74,3],[13,78,3]]],
    [40,[56,62,66,71], [[2,76,4],[8,74,2],[10,71,2],[13,68,3]]],
    [33,[56,61,64,71], [[0,69,6],[8,76,2],[11,73,2],[14,71,2]]],
    [45,[55,61,64,69], [[2,69,3],[6,67,2],[8,69,3],[13,73,2]]],
    [38,[54,61,64,69], [[0,78,4],[6,81,2],[9,85,2],[12,81,3]]],
    [40,[56,61,64,71], [[1,80,3],[5,76,2],[8,73,3],[12,71,3]]],
    [37,[52,59,64,68], [[0,68,2],[4,71,2],[6,73,4],[12,76,3]]],
    [42,[57,61,64,68], [[1,78,3],[6,76,2],[8,73,4],[13,69,2]]],
    [35,[54,57,61,62], [[0,71,4],[6,73,2],[8,74,3],[11,78,2],[14,81,2]]],
    [40,[56,62,66,71], [[0,80,3],[4,76,2],[7,74,2],[10,71,3],[14,68,2]]],
    [33,[56,61,64,71], [[0,69,5],[6,73,2],[9,76,5]]],
    [45,[55,61,64,69], [[0,76,2],[3,73,2],[6,69,4],[12,71,2],[14,73,2]]]
  ];
  function musicTick(index, at, d) {
    const bar = floor(index/16)%16, k = index%16;
    const [root,notes,melody] = score[bar];
    const late = at + (k%2 ? d*.095 : 0);
    const fill = bar%4===3;
    const night = area===2, gold = area===1;
    if (k===0 || k===6 || k===10 || (k===8 && (bar%2 || night))
        || (k===3 && (night || boosted)) || (k===14 && fill)) {
      play('kick',late,k===0 ? .48:.39,1,music);
    }
    if (k===4 || k===12) play('snare',at+.006,.32,1,music);
    if ((k===7 && bar%2) || (fill && (k===11 || k===15)) ||
        (k===14 && bar%8===7)) play('snare',late,.117,1.09,music);
    if (k%2===0 || (boosted && k%4===3) || (k===15 && bar%2===0)) {
      const open = k===14 && !fill;
      play('hat', late, open ? .121:k%4===2 ? .105:k%2===0 ? .068:.05,
        open ? .9:1.026+.035*(k%3),music,open ? .195:.046);
    }
    if (!k && !(bar%8)) play('splash',at,.184,1,music);
    const bass = k===0?[root,3.8]:k===6?[root+12,1.3]:
      k===8?[root,1.5]:k===10?[root+7,1.68]:
      k===13?[root+12,1.4]:k===15 && fill?[score[(bar+1)%16][0]-1,.85]:null;
    if (bass) play('bass',late,.238,semis(bass[0]-38),music,d*bass[1]);
    if (k===0 || k===7 || k===10 || (k===14 && !fill)) {
      chord(notes,late,night ? .056:.074,d*(k===0?3.45:k===7?1.4:1.92));
    }
    const note = melody.find(m => m[0]===k);
    if (note) {
      play(gold?'keys':'reed',late,gold ? .199:.16,
        semis(note[1]-(gold?60:72)),leadBus,note[2]*d*.84);
      if (boosted || (night && k%4===0)) {
        play('bell',late+.008,.075,semis(note[1]-60),leadBus,note[2]*d);
      }
    }
    if ((night && k%2===0) || (gold && k%4===2) || (boosted && k%2)) {
      const n = notes[[2,0,1,3,1,0,3,2][floor(k/2)]];
      play('bell',late,.069,semis(n-60),keysBus,d*1.46);
    }
  }

  function schedule() {
    const now = ctx.currentTime;
    if (nextTime < now-.04) nextTime = now+.012;
    while (nextTime <= now+.135) {
      const d = 15/(127+pace*16+(boosted?5:0));
      musicTick(tick,nextTime,d);
      tick = (tick+1)%256;
      nextTime += d;
    }
  }
  function sync() {
    if (!ctx || !music) return;
    syncMotor();
    const active = state==='play' && musicEnabled &&
      ctx.state!=='suspended' && ctx.state!=='interrupted' && ctx.state!=='closed';
    smooth(music,active ? .69:0,active ? .068:.03);
    if (active && timer===null) {
      nextTime = ctx.currentTime+.028;
      schedule();
      timer = setInterval(schedule,36);
    } else if (!active && timer!==null) {
      clearInterval(timer);
      timer = null;
    }
  }
  function configure(m,s) {
    musicEnabled = !!m;
    fxEnabled = !!s;
    if (fxBus) smooth(fxBus,fxEnabled ? .88:0,.012);
    sync();
  }
  function mode(next) {
    if (state===next) return;
    state = next;
    if (next==='dead' || next==='menu') { tick = 0; boosted = false; }
    sync();
  }
  function step(speed, zone, boost) {
    pace = max(0,min(1,((Number(speed)||13)-13)/19));
    area = (zone|0)%3;
    const flying = !!boost && state==='play';
    if (flying !== boosted) {
      boosted = flying;
      syncMotor();
    }
  }

  const limits = {coin:.038, switch:.045, near:.11, train:1.15, land:.12, level:.23, tier:.38};
  const scale = [81,83,85,88,90,88,85,83];
  function fx(name, n = 0) {
    if (!ctx || !fxEnabled || !fxBus) return;
    const t = ctx.currentTime;
    if (t-(last[name]??-10) < (limits[name]||.018)) return;
    last[name] = t;
    const hit = (key,v,p=1,at=0,len=0) => play(key,t+at,v,p,fxBus,len);
    const glint = (notes, spacing, volume=.26, offset=0, voice='chime') =>
      notes.forEach((note,i) => hit(voice, volume,semis(note-72),offset+spacing*i));
    switch(name) {
      case 'click':
        hit('hat',.083,1.27,0,.032);
        hit('bell',.2,1.34,0,.063);
        break;
      case 'start':
        hit('gust',.36,1.34);
        glint([69,76,81,85],.066,.21);
        break;
      case 'jump':
        hit('hop',.26);
        hit('gust',.31,1.78);
        break;
      case 'slide':
        hit('gust',.51,.94);
        hit('snare',.081,.67,0,.122);
        break;
      case 'switch':
        hit('gust',.37,2.32);
        break;
      case 'coin': {
        const i = max(0,(n|0)-1)%8;
        const p = semis(scale[i]-72);
        hit('chime',.205,p);
        hit('bell',.085,p*1.5,.043);
        if (i===7) hit('bell',.132,semis(21),.086);
        break;
      }
      case 'item':
        glint([73,76,81,85,88],.049,.25);
        hit('gust',.28,.84);
        break;
      case 'jet':
        hit('hit',.39,1.41,0,.081);
        hit('ignite',.56,1,.022);
        glint([69,76,81],.058,.174,.078,'bell');
        break;
      case 'board':
        hit('deck',.53,1.04);
        hit('deck',.29,1.66,.072);
        hit('gust',.42,1.51,.024);
        hit('hop',.135,.76,.068);
        break;
      case 'break':
        hit('hit',.42,1.3);
        hit('snap',.45,1.07,.014);
        hit('deck',.34,.76,.079);
        hit('snap',.22,1.68,.127);
        break;
      case 'tier':
        hit('kick',.25,1.48);
        hit('gust',.31,1.8);
        glint([62,69,74],.052,.245,0,'bell');
        hit('chime',.17,semis(9),.109);
        break;
      case 'shield':
        hit('hit',.43,1.2);
        glint([88,81,78,73],.056,.215,.012,'bell');
        break;
      case 'crash':
        hit('hit',.66,.88);
        hit('snare',.335,.79,.019);
        hit('splash',.183,.72);
        glint([57,52,49,45],.117,.26,.12,'keys');
        break;
      case 'turn':
        hit('gust',.45,.67);
        glint([64,69,73],.066,.16,.015,'bell');
        break;
      case 'near':
        hit('gust',.47,1.18);
        hit('bell',.18,1.495,.085);
        break;
      case 'train':
        hit('pass',.255);
        break;
      case 'level':
        glint([69,73,76,81,85,88],.075,.229);
        glint([69,76,81],.015,.135,.56,'bell');
        break;
      case 'revive':
        hit('gust',.46,.58);
        glint([57,64,69,73,76,81,85],.057,.24,0,'bell');
        break;
      case 'land':
        hit('hit',.24,1.84,0,.094);
        break;
      case 'buy':
        glint([76,81,85],.058,.266);
        hit('bell',.165,.84,.124);
        break;
    }
  }
  window.railAudio = {unlock, configure, mode, step, fx};
})();
