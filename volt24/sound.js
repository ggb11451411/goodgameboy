// VOLT 24 • short synth voices and an optional, clocked 16th-note backing track.
globalThis.VoltAudio = (() => {
  'use strict'
  let ctx, fx, band, noise, key, pulse, timer, step, next, armed = false, active = true, music = false
  const hz = n => 440 * 2 ** ((n - 69) / 12)
  function setup(){
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    ctx = new AC({latencyHint:'interactive'})
    fx = ctx.createGain()
    band = ctx.createGain()
    const limit = ctx.createDynamicsCompressor(), master = ctx.createGain()
    limit.threshold.value = -11
    limit.knee.value = 10
    limit.ratio.value = 12
    limit.attack.value = .002
    limit.release.value = .10
    master.gain.value = .86
    fx.connect(limit)
    band.connect(limit)
    limit.connect(master).connect(ctx.destination)
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .32), ctx.sampleRate)
    const data = noise.getChannelData(0)
    for(let i=0;i<data.length;i++) data[i] = Math.random()*2-1
    const timbre = harmonics => ctx.createPeriodicWave(new Float32Array(harmonics.length), Float32Array.from(harmonics))
    key = timbre([0,1,.36,.15,.07,.02,.04])
    pulse = timbre([0,1,.13,.36,.06,.18,.04,.12,.03,.08])
    volume()
  }
  function volume(){
    fx.gain.setTargetAtTime(active ? .94 : 0,ctx.currentTime,.006)
    band.gain.setTargetAtTime(music ? .53 : 0,ctx.currentTime,.025)
  }
  function voice(bus, at, wave, start, end, length, strength, attack=.003){
    const amp = ctx.createGain()
    let src, out
    if(wave==='noise'){
      src = ctx.createBufferSource()
      src.buffer = noise
      out = ctx.createBiquadFilter()
      out.type = 'bandpass'
      out.Q.value = .78
      out.frequency.setValueAtTime(start,at)
      out.frequency.exponentialRampToValueAtTime(end,at+length)
      src.connect(out)
    } else {
      src = out = ctx.createOscillator()
      if(typeof wave==='string') src.type = wave
      else src.setPeriodicWave(wave)
      src.frequency.setValueAtTime(start,at)
      if (end !== start) src.frequency.exponentialRampToValueAtTime(end,at+length*.72)
    }
    amp.gain.setValueAtTime(0,at)
    amp.gain.linearRampToValueAtTime(strength,at+attack)
    amp.gain.exponentialRampToValueAtTime(.0001,at+length)
    out.connect(amp).connect(bus)
    src.start(at)
    src.stop(at+length+.005)
  }
  function play(name,n=0){
    if(!ctx || !active || document.hidden) return
    const time = ctx.currentTime+.004
    const v = (w,a,b,len,vol,dt=0) => voice(fx,time+dt,w,a,b,len,vol)
    const ping = (note,dt=0,vol=.21,len=.24,w=key) => v(w,hz(note),hz(note),len,vol,dt)
    const air = (pitch,len,vol,dt=0) => v('noise',pitch,pitch*.6,len,vol,dt)
    const bass = (power=.32) => { v('sine',165,46,.18,power); ping(40,.012,power*.64,.38,key) }
    switch(name){
      case 'tap':
        v(key,474,680,.073,.19); air(2600,.045,.12); break
      case 'op':
        v(pulse,685,930,.075,.14); ping(83,.026,.10,.088); break
      case 'merge': {
        const a = [64,64,67,71][n] || 64
        v('triangle',214,86,.115,.27); air(1700,.077,.21)
        ping(a,.015,.20,.19); ping(a+12,.055,.14,.17,pulse); break
      }
      case 'undo':
        v('triangle',640,282,.125,.24); air(1350,.08,.14); break
      case 'deal':
        for(let i=0;i<4;i++){
          air(3400-i*320,.095,.19,.045*i)
          v('triangle',230+i*20,99+i*16,.076,.14,.045*i)
        }
        break
      case 'hint':
        ping(71); ping(78,.09,.15,.32); break
      case 'miss':
        v(pulse,195,125,.155,.18)
        v('triangle',159,92,.235,.21,.095); break
      case 'hit':
        bass(); air(2200,.24,.22)
        v(pulse,247,988,.15,.16)
        ;[64,71,76].forEach((a,i)=>ping(a,i*.043,.19,.33))
        break
      case 'tick': {
        const k = Math.max(0,Math.min(10,n|0))
        const a = [64,67,69,71,74,76,79,81,83,86,88][k]
        v('triangle',222+k*15,88+k*4,.10,.19+k*.012)
        air(2400+240*k,.052,.13+k*.009)
        ping(a,0,.2,.205,pulse); ping(a+12,.031,.085,.16,'sine')
        if(k>=3) ping(a-12,.012,.14,.24)
        break
      }
      case 'cash':
        bass(.46); air(5300,.28,.21)
        ;[52,59,64,71,76,83,88].forEach((a,i)=>ping(a,i*.032,.233-.015*i,.58,i<3?pulse:key))
        break
      case 'upgrade':
        ;[71,74,78,81].forEach((a,i)=>ping(a,i*.067,.18,.42,i%2?key:pulse))
        break
      case 'finish':
        bass(.4); air(4600,.29,.21)
        ;[64,67,71,76,79,83,86,88].forEach((a,i)=>ping(a,i*.074,.20,.48,i%2?key:pulse))
        ;[40,52,59,67,71,76].forEach(a=>ping(a,.524,.17,1.15))
    }
  }

  // E minor, octaves on the offbeats, swung hats and short electric piano stabs.
  const chords = [[40,55,59,62,66],[36,55,59,62,64],[33,55,60,64,71],[35,54,57,62,66]]
  const beat = 60/110/4
  function sequence(){
    if (!music || document.hidden || ctx.state!=='running') return
    if (next < ctx.currentTime) next = ctx.currentTime+.01
    while(next < ctx.currentTime+.13){
      const s = step%16, bar = Math.floor(step/16)%16, t = next+(s%2?.015:0)
      const [root,...keys] = chords[Math.floor(bar/2)%4]
      const drum = (w,a,b,d,p) => voice(band,t,w,a,b,d,p)
      const note = (w,n,d,p,dt=0)=>voice(band,t+dt,w,hz(n),hz(n),d,p,.008)
      if(s===0 || s===10 || (s===7 && bar%2)) drum('sine',116,43,.19,.32)
      if(s===4 || s===12){
        drum('noise',2600,1150,.15,.21)
        drum('triangle',225,174,.12,.10)
      }
      if (!(s%2) || (s===15 && bar%2)) drum('noise',8800,6500,s===14 ? .13 : .047,s%4 ? .084 : .048)
      if([0,3,6,10,14].includes(s)){
        const n = root+(s===3 || s===14 && bar%2 ? 12 : s===6 ? 7 : 0)
        note(key,n,s===0 || s===10 ? .47 : .24,.245)
      }
      if(s===2 || s===9 || (s===13 && bar%2===0)){
        keys.forEach((a,i)=>note('triangle',a,s===9 ? .55 : .30,.085,.009*i))
      }
      if(bar%2 && (s===6 || s===8 || s===11 || s===15 && bar%4===3)){
        const index = (bar + [0,1,3,2][[6,8,11,15].indexOf(s)])%4
        note(key,keys[index]+12,.36,.07)
        note('sine',keys[index]+12,.29,.027,beat*3)
      }
      next += beat
      step++
    }
  }
  function sync(){
    if(!ctx) return
    if(document.hidden || !music){
      clearInterval(timer)
      timer = null
    }
    if(document.hidden){
      if(ctx.state==='running') ctx.suspend().catch(()=>{})
      return
    }
    if(ctx.state!=='running') ctx.resume().catch(()=>{})
    if(music && !timer){
      step = 0
      next = ctx.currentTime+.03
      sequence()
      timer = setInterval(sequence,40)
    }
  }
  function unlock(){
    armed = true
    try {
      if(!ctx && (music || active)) setup()
      sync()
    } catch {} // Sound is optional on restricted devices.
  }
  function set(sfxOn,musicOn){
    active=!!sfxOn
    music=!!musicOn
    if(ctx) { volume(); sync() }
    else if(armed) unlock()
  }
  document.addEventListener('visibilitychange',sync)
  return {unlock,set,play}
})()
