// Load in <head> immediately after the viewport, before the game starts.
(() => {
  'use strict';
  const root = document.documentElement;
  const game = document.currentScript.hasAttribute('data-game');
  const viewport = document.querySelector('meta[name="viewport"]');
  const locked = viewport.content;
  const view = window.visualViewport;
  const surface = 'canvas#view,canvas#world,canvas#play,canvas#screen,#touch,#hints [data-cmd]';
  const style = document.createElement('style');
  style.textContent = `
    html,body { touch-action:${game ? 'none' : 'manipulation'} !important }
    a,button,[role="button"] { touch-action:manipulation }
    @media (any-pointer:coarse) {
      input:not([type="range"]):not([type="checkbox"]):not([type="radio"]),textarea,select {
        font-size:max(16px,1em) !important;
      }
    }
    ${game ? `
      html,body { overscroll-behavior:none; -webkit-touch-callout:none }
      :where(#storage,#nameGate,#panel,#card,#curtain,.card,#modal section,#content,#dialog) {
        touch-action:pan-y !important; overscroll-behavior:contain;
      }
      :where(${surface},#touch *,#hints [data-cmd] *) {
        touch-action:none !important; -webkit-user-select:none; user-select:none;
      }
      html[data-ggb-zoomed],html[data-ggb-zoomed] body,
      html[data-ggb-zoomed] body * { touch-action:manipulation !important }
      html[data-ggb-zoomed] body.play #touch *,
      html[data-ggb-zoomed] body.play #touch { touch-action:none !important }
      @supports (touch-action:pinch-zoom) {
        html[data-ggb-zoomed] body.play #world { touch-action:pinch-zoom !important }
      }
    ` : ''}
  `;
  document.head.append(style);

  const options = {capture:true, passive:false};
  function cancel(e) { if (e.cancelable) e.preventDefault(); }
  // Leave text editing, click activation and Pointer Events intact.
  window.addEventListener('dblclick', e => {
    if (!e.target.closest?.('input,textarea,[contenteditable]')) cancel(e);
  }, options);
  if (!game) return; // The lobby still allows scrolling and intentional pinch zoom.

  // Safari may restore a zoomed page from history. Permit a pinch back to 1x
  // instead of trapping the player or reloading an in-progress game.
  let recovering = false;
  function syncScale() {
    const zoomed = !!view && view.scale > 1.01;
    if (zoomed === recovering) return;
    recovering = zoomed;
    root.toggleAttribute('data-ggb-zoomed', zoomed);
    viewport.content = zoomed
      ? 'width=device-width,initial-scale=1,minimum-scale=1,viewport-fit=cover'
      : locked;
  }
  view?.addEventListener('resize', syncScale);
  window.addEventListener('pageshow', syncScale);
  syncScale();

  function blockGesture(e) {
    if (!recovering) cancel(e);
  }
  for (const type of ['gesturestart','gesturechange','gestureend'])
    window.addEventListener(type, blockGesture, options);

  // These controls use pointerdown/move/up. Cancel the compatibility
  // gestures on every tap without throttling inputs or synthesizing clicks.
  let lastEnd = -Infinity;
  const native = 'a,button,input,textarea,select,label,summary,canvas#map,[contenteditable],[role="button"],#ggb-picker';
  function onTouch(e) {
    if (recovering || !e.cancelable) return;
    if (e.type === 'touchend') {
      const rapid = e.timeStamp - lastEnd < 380;
      lastEnd = e.timeStamp;
      if (rapid && !e.target.closest?.(native)) return cancel(e);
    }
    if (e.touches.length > 1 || e.target.closest?.(surface)) cancel(e);
  }
  for (const type of ['touchstart','touchmove','touchend'])
    window.addEventListener(type, onTouch, options);
})();
