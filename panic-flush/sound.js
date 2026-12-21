// Procedural foley and pitched cues. No network, samples or timers.
const SFX = (() => {
  let ac, bus, master, noise, bubbles, pressure, jet, silent = false;
  const last = Object.create(null);
  const clamp = n => Math.max(0, Math.min(1, Number(n) || 0));
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  const ready = () => ac && bus && !silent && ac.state !== 'closed';

  function unlock() {
    try {
      if (!ac) {
        const Engine = window.AudioContext || window.webkitAudioContext;
        if (!Engine) return;
        ac = new Engine();
        bus = ac.createGain();
        master = ac.createGain();
        master.gain.value = silent ? 0 : .76;
        const limiter = ac.createDynamicsCompressor();
        limiter.threshold.value = -14;
        limiter.knee.value = 8;
        limiter.ratio.value = 5;
        limiter.attack.value = .004;
        limiter.release.value = .14;
        bus.connect(limiter);
        limiter.connect(master);
        master.connect(ac.destination);

        // A soft, short reflection against the tiles.
        const wall = ac.createDelay(.2), wet = ac.createGain(), lp = ac.createBiquadFilter();
        wall.delayTime.value = .064;
        wet.gain.value = .14;
        lp.type = 'lowpass';
        lp.frequency.value = 3500;
        bus.connect(wall);
        wall.connect(lp);
        lp.connect(wet);
        wet.connect(limiter);
        wet.connect(wall);

        const sr = ac.sampleRate, n = Math.round(sr * 1.83);
        noise = ac.createBuffer(1, n, sr);
        bubbles = ac.createBuffer(1, n, sr);
        const hiss = noise.getChannelData(0), water = bubbles.getChannelData(0);
        for (let i = 0; i < n; i++) hiss[i] = rand(-1, 1);
        // Overlapping resonant droplets rise in pitch as their air pockets collapse.
        for (let k = 0; k < 132; k++) {
          const start = Math.floor(rand(0, n)), hz = rand(400, 2200);
          const peak = rand(.028, .21), rate = rand(50, 145);
          for (let i = 0; i < .074 * sr; i++) {
            const t = i / sr;
            water[(start + i) % n] += peak * Math.exp(-rate * t)
              * Math.sin(2 * Math.PI * hz * t * (1 + 4 * t));
          }
        }
        // Start a silent frame while still inside the input gesture on mobile.
        const frame = ac.createBufferSource();
        frame.buffer = ac.createBuffer(1, 1, sr);
        frame.connect(bus);
        frame.start();
      }
      if (ac.state !== 'running' && ac.state !== 'closed') {
        const pending = ac.resume();
        if (pending && pending.catch) pending.catch(() => {});
      }
    } catch (_) {
      bus = null;
    }
  }

  function oscillator(type, hz) {
    const source = ac.createOscillator();
    source.type = type;
    source.frequency.value = hz;
    return source;
  }
  function sample(buffer, rate = 1) {
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.playbackRate.value = rate;
    return source;
  }
  function filter(source, hz, q) {
    const band = ac.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = hz;
    band.Q.value = q;
    source.connect(band);
    return band;
  }
  function oneShot(source, output, start, len, peak, attack, endParam, endValue) {
    const v = ac.createGain(), end = start + len;
    v.gain.setValueAtTime(0, start);
    v.gain.linearRampToValueAtTime(peak, start + attack);
    v.gain.exponentialRampToValueAtTime(.0001, end);
    if (endParam) {
      endParam.setValueAtTime(endParam.value, start);
      endParam.exponentialRampToValueAtTime(endValue, end);
    }
    output.connect(v);
    v.connect(bus);
    source.start(start);
    source.stop(end + .012);
    source.onended = () => { source.disconnect(); output.disconnect(); v.disconnect(); };
  }
  function tone(t, hz, dest, len, peak, type = 'sine', attack = .005) {
    const osc = oscillator(type, hz);
    oneShot(osc, osc, t, len, peak, attack, osc.frequency, dest);
  }
  function air(t, hz, dest, len, peak, attack = .01, q = .72) {
    const source = sample(noise, rand(.9, 1.12)), band = filter(source, hz, q);
    oneShot(source, band, t, len, peak, attack, band.frequency, dest);
  }
  function plip(t, hz, peak) {
    tone(t, hz, hz * 1.83, .097, peak, 'sine', .003);
    tone(t, hz * .66, hz * .48, .06, peak * .36);
  }
  function spray(t, amount) {
    air(t, 1650, 4650, .19, amount * .42);
    air(t + .014, 850, 300, .4, amount * .44, .035);
    for (let i = 0; i < 7; i++) {
      plip(t + .015 + i * rand(.021, .042), rand(320, 1260), amount * rand(.038, .092));
    }
  }
  function flush(t) {
    air(t, 480, 1020, .94, .57, .21);
    air(t + .14, 2150, 760, 1.04, .25, .16);
    air(t + .4, 830, 195, 1.03, .51, .21);
    const gulp = sample(bubbles, .52);
    oneShot(gulp, gulp, t + .16, 1.1, .46, .36, gulp.playbackRate, .23);
    [270, 205, 145, 228].forEach((f, i) => plip(t + .64 + i * .094, f, .1));
  }
  function play(id, value = 0) {
    if (!ready()) return;
    try {
      const t = ac.currentTime, x = clamp(value);
      // Impacts from neighboring drops can occur on the same physics tick.
      const cooldown = id === 'splash' ? .115 : id === 'rim' ? .09 : id === 'wind' ? .45 : .038;
      if (last[id] != null && t - last[id] < cooldown) return;
      last[id] = t;
      switch (id) {
        case 'tap':
          tone(t, 850, 395, .073, .13, 'triangle', .002);
          tone(t, 360, 230, .054, .1);
          break;
        case 'charge':
          tone(t, 168, 327, .125, .104, 'triangle');
          air(t, 620, 1200, .17, .11);
          break;
        case 'release':
          air(t, 620, 2850, .24, .29 + .12 * x, .022);
          tone(t, 320 + x * 185, 117, .17, .112, 'triangle');
          plip(t + .013, 370 + x * 155, .107);
          break;
        case 'rim': {
          const f = rand(720, 796) + 70 * x;
          air(t, 4200, 1890, .046, .19, .002);
          tone(t, f * .51, f * .47, .103, .112, 'triangle', .002);
          tone(t, f, f * .996, .38, .095, 'sine', .002);
          tone(t, f * 2.39, f * 2.38, .283, .046, 'sine', .002);
          tone(t, f * 3.66, f * 3.64, .15, .023, 'sine', .001);
          break;
        }
        case 'splash':
          spray(t, .62 + x * .38);
          break;
        case 'hit':
          plip(t, 245, .17);
          tone(t + .038, 784, 784, .23, .118, 'triangle');
          tone(t + .122, 1175, 1175, .32, .09);
          break;
        case 'miss':
          tone(t, 285, 172, .22, .135, 'triangle', .018);
          tone(t + .118, 207, 79, .4, .159, 'triangle', .021);
          plip(t + .31, 146, .087);
          break;
        case 'lose':
          [370, 330, 277, 196].forEach((f, i) => {
            const start = t + .147 * i;
            tone(start, f, f * (i === 3 ? .54 : .94), i === 3 ? .68 : .26, .126, 'triangle', .022);
            tone(start, f * .5, f * .42, .32, .101);
          });
          plip(t + .89, 187, .092);
          break;
        case 'win':
        case 'final': {
          flush(t);
          const notes = id === 'win' ? [523, 659, 784, 1047] : [523, 659, 784, 1047, 988, 1175, 1319, 1568];
          notes.forEach((hz, i) => {
            const a = t + .103 * i + .04;
            tone(a, hz, hz, .37, .12, 'triangle');
            tone(a, hz / 2, hz / 2, .39, .071);
          });
          if (id === 'final') {
            [523, 659, 784, 1047].forEach((f, i) => tone(t + 1 + i * .038, f, f, 1.22, .093, 'triangle'));
            spray(t + .955, .7);
          }
          break;
        }
        case 'bounce':
          tone(t, 205, 615 + x * 200, .218, .16, 'triangle');
          tone(t + .061, 441, 196, .135, .084);
          break;
        case 'wind':
          air(t, 352 + x * 199, 1310, .63, .22, .112, 1.77);
          air(t + .175, 1190, 351, .68, .212, .106, 2.2);
          break;
      }
    } catch (_) {}
  }

  // Sustained cues use persistent nodes, never a fresh oscillator per frame.
  function layer() {
    const v = ac.createGain(), t = ac.currentTime, sources = [];
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(1, t + .045);
    v.connect(bus);
    return {
      add(src, amount, output = src) {
        const g = ac.createGain();
        g.gain.value = amount;
        output.connect(g);
        g.connect(v);
        sources.push(src);
        src.start(t);
        return g;
      },
      stop() {
        const now = ac.currentTime;
        v.gain.cancelScheduledValues(now);
        v.gain.setValueAtTime(Math.min(1, (now - t) / .045), now);
        v.gain.linearRampToValueAtTime(0, now + .045);
        sources[0].onended = () => v.disconnect();
        for (const src of sources) src.stop(now + .056);
      }
    };
  }
  function charge(value) {
    if (!ready()) return;
    try {
      if (value < 0) {
        if (pressure) pressure.stop();
        pressure = null;
        return;
      }
      const x = clamp(value), hz = 152 * Math.pow(3.85, x);
      if (!pressure) {
        pressure = layer();
        pressure.main = oscillator('triangle', hz);
        pressure.high = oscillator('sine', hz * 1.011);
        pressure.level = pressure.add(pressure.main, .047);
        pressure.add(pressure.high, .019);
        const breath = sample(noise);
        pressure.swell = filter(breath, hz * 2, 2.2);
        pressure.add(breath, .066, pressure.swell);
      }
      if (Math.abs(pressure.value - x) < .0025) return;
      pressure.value = x;
      const t = ac.currentTime;
      pressure.main.frequency.setTargetAtTime(hz, t, .024);
      pressure.high.frequency.setTargetAtTime(hz * 1.011, t, .024);
      pressure.level.gain.setTargetAtTime(.043 + x * .028, t, .035);
      pressure.swell.frequency.setTargetAtTime(hz * 2, t, .034);
    } catch (_) {}
  }
  function stream(on) {
    if (!ready() || !!jet === !!on) return;
    try {
      if (!on) {
        jet.stop();
        jet = null;
        return;
      }
      jet = layer();
      const fast = sample(noise), spray = sample(noise, .75);
      jet.add(fast, .09, filter(fast, 3450, .82));
      jet.add(spray, .16, filter(spray, 1010, .89));
      jet.add(sample(bubbles, rand(.82, 1.06)), .34);
    } catch (_) {}
  }
  function mute(on) {
    if (on) {
      charge(-1);
      stream(false);
    }
    silent = !!on;
    if (master) {
      try { master.gain.setTargetAtTime(silent ? 0 : .76, ac.currentTime, .008); }
      catch (_) {}
    }
  }
  return { unlock, mute, play, charge, stream };
})();
