/* Original Undertow score, underwater ambience and sampled effects. */
(() => {
  'use strict';
  const base = new URL('audio/', document.currentScript?.src || document.baseURI);
  const loopSeconds = { undertow: 22 * 4 * 60 / 90, pressure: 11.75 };
  const files = ['bite', 'gem', 'hurt', 'boost', 'splash', 'pulse', 'boss', 'undertow', 'pressure'];
  const cooldown = { bite:.075, big:.15, gem:.07, click:.045, boost:.42, splash:.32, hurt:.24, pulse:.5, level:.45, death:1, boss:3 };
  const samples = new Map(), loops = {}, lastPlay = {};
  let ctx, master, scoreTone, effects, unlocked = false, enabled = true, paused = false;
  let depth = 0, surge = 0, danger = false, nextMix = 0, voices = 0;
  const unit = v => Math.max(0, Math.min(1, Number(v) || 0));
  const vary = spread => 1 + (Math.random() * 2 - 1) * spread;
  const audible = () => enabled && !document.hidden;

  function mix() {
    if (!ctx) return;
    const now = ctx.currentTime;
    nextMix = now + .12;
    master.gain.setTargetAtTime(audible() ? .9 : 0, now, .022);
    effects.gain.setTargetAtTime(paused ? .15 : 1, now, .045);
    scoreTone.frequency.setTargetAtTime(paused ? 720 : 12000 - depth * 9300, now, .35);
    const music = loops.undertow, water = loops.pressure;
    if (music) {
      music.amp.gain.setTargetAtTime(paused ? .06 : (danger ? .32 : .245) + .04 * surge, now, .25);
      music.source.playbackRate.setTargetAtTime(danger && !paused ? 1.105 : 1, now, .8);
    }
    if (water) {
      water.amp.gain.setTargetAtTime(paused ? .055 : .21 + .11 * depth + .08 * surge, now, .2);
      water.source.playbackRate.setTargetAtTime(1 - .18 * depth + .16 * surge, now, .2);
    }
  }

  function loop(name, buffer) {
    const source = ctx.createBufferSource(), amp = ctx.createGain();
    // Half a second of tiled handles on either side keeps codec padding out.
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = .5;
    source.loopEnd = .5 + loopSeconds[name];
    amp.gain.value = 0;
    source.connect(amp);
    amp.connect(name === 'undertow' ? scoreTone : master);
    loops[name] = { source, amp };
    source.start(0, source.loopStart);
    mix();
  }

  function load(name) {
    if (!samples.has(name)) {
      const file = new URL(name + (loopSeconds[name] ? '.mp3' : '.wav'), base);
      const pending = fetch(file).then(res => {
        if (!res.ok) throw Error(res.status);
        return res.arrayBuffer();
      }).then(bytes => new Promise((resolve, reject) => {
        ctx.decodeAudioData(bytes, resolve, reject);
      })).then(buffer => {
        if (loopSeconds[name]) loop(name, buffer);
        return buffer;
      }).catch(() => {
        // An offline or unsupported file should never stop the game.
        samples.delete(name);
        return null;
      });
      samples.set(name, pending);
    }
    return samples.get(name);
  }

  function unlock() {
    unlocked = true;
    if (!audible()) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!ctx) {
        ctx = new Audio();
        master = ctx.createGain();
        master.gain.value = 0;
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -7;
        limiter.knee.value = 6;
        limiter.ratio.value = 8;
        limiter.attack.value = .004;
        limiter.release.value = .13;
        master.connect(limiter);
        limiter.connect(ctx.destination);
        scoreTone = ctx.createBiquadFilter();
        scoreTone.type = 'lowpass';
        scoreTone.Q.value = -.5;
        scoreTone.connect(master);
        effects = ctx.createGain();
        effects.connect(master);
        mix();
        // Play a silent frame while activation is still valid on iOS.
        const tap = ctx.createBufferSource();
        tap.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
        tap.connect(master);
        tap.start();
        files.forEach(load);
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch (_) { /* audio disabled by platform */ }
  }

  function play(name) {
    if (!ctx || !master || !audible() || !Object.hasOwnProperty.call(cooldown, name)) return;
    const ui = name === 'click' || name === 'death' || name === 'level';
    if (paused && !ui) return;
    const now = performance.now() / 1000;
    if (now - lastPlay[name] < cooldown[name]) return;
    lastPlay[name] = now;
    function fire(sample, volume, rate, delay = 0, trim = 0) {
      load(sample).then(buffer => {
        if (!buffer || !audible() || (paused && !ui) || voices >= 18 ||
            performance.now() / 1000 - now > .35) return;
        const source = ctx.createBufferSource(), amp = ctx.createGain();
        source.buffer = buffer;
        source.playbackRate.value = rate;
        amp.gain.value = volume;
        const start = ctx.currentTime + delay;
        if (trim) {
          amp.gain.setValueAtTime(volume, start + trim * .45);
          amp.gain.exponentialRampToValueAtTime(.0001, start + trim);
        }
        source.connect(amp);
        amp.connect(ui ? master : effects);
        voices++;
        source.onended = () => { voices--; source.disconnect(); amp.disconnect(); };
        source.start(start);
        if (trim) source.stop(start + trim);
      });
    }
    switch (name) {
      case 'bite': fire('bite', .45, vary(.145)); break;
      case 'big': fire('bite', .54, .78 * vary(.09)); fire('hurt', .28, .91, .045); break;
      case 'gem': fire('gem', .68, vary(.085)); break;
      case 'click': fire('gem', .39, 1.55, 0, .115); break;
      case 'boost': fire('boost', .46, 1.09 * vary(.06)); break;
      case 'hurt': fire('hurt', .61, vary(.08)); break;
      case 'level': fire('gem', .68, 1.14); fire('pulse', .32, 1.34, .09); break;
      case 'pulse': fire('pulse', .46, 1); break;
      case 'death': fire('hurt', .49, .73); fire('splash', .41, .59, .08); break;
      case 'boss': fire('boss', .56, .96); break;
      case 'splash': fire('splash', .57, vary(.12)); break;
    }
  }

  function set(on) {
    enabled = !!on;
    if (enabled && unlocked) unlock();
    mix();
  }
  function pause(value) {
    if (paused === !!value) return;
    paused = !!value;
    mix();
  }
  function update(depth01, boost01, boss) {
    const changed = !!boss !== danger;
    depth = unit(depth01);
    surge = unit(boost01);
    danger = !!boss;
    if (ctx && (changed || ctx.currentTime >= nextMix)) mix();
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (!document.hidden && enabled) unlock();
    mix();
  });
  window.OceanAudio = { unlock, set, play, update, pause };
})();
