// Good Game Boy • GA4. Only configure with the adult site administrator's
// web stream ID. Keep enhanced measurement off for multiplayer invitation URLs.
(() => {
  'use strict';
  const id = 'G-RP50LZ64CV';
  if (!/^G-[A-Z0-9]{6,20}$/.test(id) || location.origin !== 'https://goodgameboy.com') return;
  const {page, label} = document.currentScript.dataset;
  const lobby = page === 'lobby';
  const path = lobby ? '/' : '/' + page + '/';
  if (location.pathname.replace(/index\.html$/, '') !== path || window.ggbStatsLoaded) return;
  window.ggbStatsLoaded = true;
  const key = 'ggb.analytics.v1';
  const disable = 'ga-disable-' + id;
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const gpc = navigator.globalPrivacyControl === true;
  let enabled = false, initialized = false, started = false, active = false;
  let last = 0, pending = 0, timer = 0, away = false, lastActive = 0;
  const params = {game_id: page, game_name: label};
  function tag() { (window.dataLayer = window.dataLayer || []).push(arguments); }
  // Never pass the current location, URL parameters, room code, hash, name
  // or custom game data to GA4. Retain just the referring site's origin.
  function referrer() {
    try {
      const url = new URL(document.referrer);
      return /^https?:$/.test(url.protocol) ? url.origin + '/' : '';
    } catch { return ''; }
  }
  function flush() {
    if (!enabled || !pending) return;
    const seconds = Math.round(pending) / 1000;
    pending = 0;
    if (seconds > 0) tag('event','game_play_time',{...params,play_seconds:seconds,value:seconds});
  }
  function sample(forceStop = false) {
    if (!enabled || lobby) return;
    const now = performance.now();
    const delta = now - last;
    last = now;
    let playing = false;
    if (!forceStop && !away && !document.hidden && document.hasFocus()) {
      try { playing = window.ggbIsPlaying?.() === true; } catch { /* between scenes */ }
    }
    // Charge only the elapsed portion since the preceding active sample.
    // Exclude browser freezes, background throttling and system sleep.
    if (active && delta > 0 && delta < 2000) pending += delta;
    active = playing;
    if (!active || pending >= 30000) flush();
    if (active && (!started || now-lastActive >= 1800000)) {
      started = true;
      tag('event','game_start',{...params});
    }
    if (active) lastActive = now;
  }
  if (page === 'fun') window.ggbFunStats = (slug, name) => {
    if (!/^fun-[a-z]{2,10}$/.test(slug) || params.game_id === slug) return;
    sample(true);
    params.game_id = slug;
    params.game_name = name;
    started = false;
  };
  function enable() {
    if (enabled || gpc) return;
    enabled = true;
    window[disable] = false;
    const permissions = {analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied'};
    tag('consent', initialized ? 'update' : 'default', permissions);
    if (!initialized) {
      initialized = true;
      tag('js', new Date());
      const meta = {page_location:location.origin + path,page_referrer:referrer(),
        page_title:label + ' | Good Game Boy'};
      tag('config', id, {...meta, send_page_view:false, allow_google_signals:false,
        allow_ad_personalization_signals:false, cookie_domain:'goodgameboy.com'});
      tag('event','page_view',meta);
      const js = document.createElement('script');
      js.async = true;
      js.referrerPolicy = 'origin';
      js.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.appendChild(js);
    }
    if (!lobby) {
      sample();
      timer = setInterval(sample, 250);
    }
  }
  function stop() {
    enabled = false;
    window[disable] = true;
    clearInterval(timer);
    pending = 0;
    active = started = false;
    if (initialized) tag('consent','update',{analytics_storage:'denied'});
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      try { document.cookie = name+'=; Max-Age=0; Path=/; Domain=goodgameboy.com; Secure'; } catch {}
    }
  }
  // Explicit opt-in. No Google library, measurement pings or analytics cookies
  // until a visitor chooses Allow. The lobby provides a persistent way back.
  const en = () => document.documentElement.lang.startsWith('en');
  const tr = (zh,eng) => en() ? eng : zh;
  const host = document.createElement('div');
  host.id = 'ggb-stats-choice';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
    :host{all:initial;font:14px/1.5 system-ui,sans-serif;color:#edf0f4}
    [hidden]{display:none!important}button{font:inherit;color:inherit;cursor:pointer;
    background:#242a32;border:1px solid #656c75;border-radius:7px;padding:9px 16px;touch-action:manipulation}
    button:focus-visible,button:hover{border-color:#d0fc46;color:#d0fc46}
    aside{box-sizing:border-box;position:fixed;inset:auto 12px max(12px,env(safe-area-inset-bottom));
    z-index:2147483645;margin:auto;max-width:480px;padding:16px;border:1px solid #53575c;
    background:#11151bf7;border-radius:14px;box-shadow:0 8px 40px #0008;max-height:85dvh;overflow:auto}
    strong{font-size:16px}p{margin:5px 0 12px;color:#d2d7dd}nav{display:flex;gap:10px}
    nav button{flex:1;font-weight:600}.prefs{display:block;margin:14px auto 28px;color:#c3c9d1;background:transparent;font-size:13px}
    a{color:#d0fc46}
  </style><button class="prefs" hidden></button>
  <aside hidden aria-labelledby="ggb-consent-title"><strong id="ggb-consent-title"></strong>
  <p><span></span> <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer"></a></p>
  <nav><button id="no"></button><button id="yes"></button></nav></aside>`;
  for (const type of ['pointerdown','pointerup','keydown','keyup','click']) {
    host.addEventListener?.(type,e => e.stopPropagation());
  }
  const el = s => root.querySelector(s);
  const panel = el('aside'), prefs = el('.prefs');
  const choose = consent => {
    try { localStorage.setItem(key,consent); } catch {}
    panel.hidden = true;
    if (consent === 'yes') enable(); else stop();
  };
  el('#yes').onclick = () => choose('yes');
  el('#no').onclick = () => choose('no');
  function show() {
    el('strong').textContent = tr('允许游玩统计吗？','Allow gameplay analytics?');
    el('span').textContent = tr('同意后，Google Analytics 会使用 Cookie 统计访问来源、玩家人数和游玩时长。不开启广告功能。拒绝不影响游戏，随时可在大厅底部更改。','With your permission, Google Analytics uses cookies to measure traffic sources, players and play time. Ads features are off. Declining won’t affect play. Change this at the bottom of the lobby.');
    el('a').textContent = tr('隐私说明','Privacy');
    el('#no').textContent = tr('拒绝','Decline');
    el('#yes').textContent = tr('允许','Allow');
    panel.hidden = false;
  }
  prefs.onclick = show;
  function mount() {
    if (gpc) return;
    const main = lobby && document.querySelector('main');
    (main || document.body).appendChild(host);
    if (lobby) {
      prefs.textContent = tr('游玩统计设置','Analytics settings');
      prefs.hidden = false;
    }
    const value = read();
    if (value === 'yes') enable();
    else if (value !== 'no') show();
  }
  addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    panel.hidden = true;
    if (read()==='yes') enable(); else stop();
  });
  addEventListener('pagehide', () => { away = true; sample(true); });
  addEventListener('pageshow', e => {
    away = false;
    if (e.persisted && read()!=='yes') stop();
    sample();
  });
  addEventListener('blur', () => sample(true));
  addEventListener('focus', () => sample());
  document.addEventListener('visibilitychange', () => sample(document.hidden));
  if (document.documentElement.hasAttribute('data-lang-pending')) {
    const watch = new MutationObserver(() => {
      if (document.documentElement.hasAttribute('data-lang-pending')) return;
      watch.disconnect();
      mount();
    });
    watch.observe(document.documentElement,{attributes:true,attributeFilter:['data-lang-pending']});
  } else mount();
})();

