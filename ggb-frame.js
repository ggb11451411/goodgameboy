// Only renderers consume this signal. No device fingerprinting, persistence,
// changes to the game clock, or polling while the browser is idle.
window.GGBFrameBudget = function () {
  const scales = [1, .88, .76, .66, .58];
  let step = 0, seconds = 0, frames = 0, missed = 0;
  let pressure = 0, headroom = 0, hold = 0;
  function clear() {
    seconds = frames = missed = pressure = headroom = 0;
  }
  return {
    get level() { return step },
    get scale() { return scales[step] },
    reset() { clear(); step = hold = 0 },
    sample(dt) {
      // Ignore background tabs and discontinuities such as a resumed game.
      if (document.hidden || !(dt > 0 && dt < .25)) { clear(); return false }
      if (hold > 0) { hold -= dt; return false }
      seconds += Math.min(.060, dt);
      frames++;
      if (dt > .022) missed++;
      if (seconds < .75 || frames < 12) return false;
      const mean = seconds / frames, fraction = missed / frames;
      seconds = frames = missed = 0;
      pressure = mean > .021 && fraction > .24 ? pressure + 1 : 0;
      headroom = mean < .0185 && fraction < .08 ? headroom + 1 : 0;
      // Two slow windows to reduce load, eight good ones to restore detail.
      // A lone shader compile, save, or dropped frame cannot change quality.
      if (pressure >= 2 && step < scales.length - 1) step++;
      else if (headroom >= 8 && step > 0) step--;
      else return false;
      clear(); hold = .65;
      return true;
    }
  };
};
