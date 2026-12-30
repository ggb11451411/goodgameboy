// Good Game Boy • GA4. Only configure with the adult site administrator's
// web stream ID. Keep enhanced measurement off for multiplayer invitation URLs.
(() => {
  'use strict';
  const id = 'G-RP50LZ64CV';
  if (!/^G-[A-Z0-9]{6,20}$/.test(id) || location.origin !== 'https://goodgameboy.com') return;
  const {page, label} = document.currentScript.dataset;
  const lobby = page === 'lobby';
  // Use only a fixed, page-authored canonical path. Never include a URL query or hash.
  const route = document.currentScript.dataset.route || '/';
  if (lobby && !/^\/(?:[a-z0-9-]+\/){0,3}$/.test(route)) return;
  const path = lobby ? route : '/' + page + '/';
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
  // Only static identifiers from the catalog, never room details, search terms or player data.
  if (lobby) window.ggbLobbyLaunch = (game_id, placement) => {
    if (!enabled || !/^[a-z][a-z0-9-]{1,39}$/.test(game_id)) return;
    if (['hero','editor','recent','new','together','library','awards','saved','guide'].includes(placement))
      tag('event','lobby_launch',{game_id,placement});
  };
  if (page === 'fun') window.ggbRoundStat = (event, play_mode) => {
    if (!enabled || !/^fun-[a-z]{2,10}$/.test(params.game_id)) return false;
    if (!['playroom_finish','playroom_rematch'].includes(event) ||
        !['solo','local','online'].includes(play_mode)) return false;
    tag('event',event,{game_id:params.game_id,play_mode});
    return true;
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
  // Consent is also shown outside the lobby, without its scripts.
  const translated = {
  "Allow gameplay analytics?": ["¿Permitir estadísticas de juego?", "Permitir estatísticas de jogo?", "Autoriser les statistiques de jeu ?", "Spielstatistiken erlauben?", "プレイ状況の分析を許可しますか？", "게임 이용 분석을 허용할까요?"],
  "Google Analytics uses cookies to measure visits, referrals, play time, launches and replays. No ads. Declining won’t affect play. Change this in the lobby.": ["Google Analytics usa cookies para medir visitas, procedencia, tiempo de juego, partidas y repeticiones. Sin anuncios. Puedes jugar aunque rechaces y cambiar tu elección en el menú principal.", "O Google Analytics usa cookies para medir visitas, origens, tempo de jogo, partidas e repetições. Sem anúncios. Você pode jogar mesmo se recusar e mudar de ideia no lobby.", "Google Analytics utilise des cookies pour mesurer les visites, leur provenance, le temps de jeu, les parties lancées et rejouées. Sans publicité. Tu peux refuser et jouer quand même. Modifie ton choix dans le menu principal.", "Google Analytics erfasst mit Cookies Besuche, Zugriffsquellen, Spielzeit, Spielstarts und Wiederholungen. Keine Werbung. Du kannst auch bei Ablehnung spielen und deine Wahl in der Lobby ändern.", "Google Analytics は Cookie を使って訪問数、流入元、プレイ時間、開始回数、再プレイ回数を集計します。広告はありません。拒否しても遊べます。ロビーで変更できます。", "Google Analytics가 쿠키를 사용해 방문 수, 유입 경로, 플레이 시간, 게임 시작 및 재시작 횟수를 집계합니다. 광고는 없습니다. 거부해도 플레이할 수 있으며 로비에서 설정을 변경할 수 있습니다."],
  "Privacy": ["Privacidad", "Privacidade", "Confidentialité", "Datenschutz", "プライバシー", "개인정보 보호"],
  "Decline": ["Rechazar", "Recusar", "Refuser", "Ablehnen", "拒否する", "거부"],
  "Allow": ["Permitir", "Permitir", "Autoriser", "Erlauben", "許可する", "허용"],
  "Analytics settings": ["Ajustes de estadísticas", "Configurações de análise", "Réglages des statistiques", "Statistikeinstellungen", "アクセス解析の設定", "분석 설정"]
};
  const tr = (zh,eng) => {
    const requested = !lobby && page !== 'fun' && new URLSearchParams(location.search).get('ggbLocale');
    const lang = requested || document.documentElement.lang.split('-')[0];
    const i = ['es','pt','fr','de','ja','ko'].indexOf(lang);
    return lang === 'zh' ? zh : translated[eng]?.[i] ?? eng;
  };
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
    strong{font-size:15px}p{margin:5px 0 10px;color:#d2d7dd}nav{display:flex;gap:10px;flex-wrap:wrap}
    @media(max-width:520px){aside{font-size:13px;padding:12px}nav button{min-height:42px}}
    :host([inline]){display:block;margin:20px 0 0}
    :host([inline]) aside{position:static;box-shadow:none;background:#191b20;border-color:#373a40;max-width:none;max-height:none}
    :host([inline]) .prefs{display:none}
    @media(min-width:820px){
      :host([inline]) aside:not([hidden]){display:grid;grid-template-columns:1fr 250px;align-items:center;column-gap:20px}
      :host([inline]) p{margin-bottom:0}
      :host([inline]) nav{grid-column:2;grid-row:1/3}
    }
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
  function place(inline) {
    if (!lobby) return;
    host.toggleAttribute('inline',inline);
    const social = document.querySelector('#app .social');
    if (inline && social) social.after(host);
    else document.querySelector('main')?.appendChild(host);
  }
  const choose = consent => {
    try { localStorage.setItem(key,consent); } catch {}
    panel.hidden = true;
    place(false);
    if (consent === 'yes') enable(); else stop();
  };
  el('#yes').onclick = () => choose('yes');
  el('#no').onclick = () => choose('no');
  function show() {
    el('strong').textContent = tr('允许游玩统计吗？','Allow gameplay analytics?');
    el('span').textContent = tr('允许 Google Analytics 使用 Cookie 统计来源、人数、时长、开局和重玩。无广告，拒绝也能玩。可在大厅更改。','Google Analytics uses cookies to measure visits, referrals, play time, launches and replays. No ads. Declining won’t affect play. Change this in the lobby.');
    el('a').textContent = tr('隐私说明','Privacy');
    el('#no').textContent = tr('拒绝','Decline');
    el('#yes').textContent = tr('允许','Allow');
    panel.hidden = false;
  }
  prefs.onclick = () => { place(false); show(); };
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
    else if (value !== 'no') { place(true); show(); }
    if (lobby || page === 'fun') window.ggbRefreshConsent = () => {
      prefs.textContent = tr('游玩统计设置','Analytics settings');
      if (!panel.hidden) { place(host.hasAttribute('inline')); show(); }
    };
  }
  addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    panel.hidden = true;
    if (!gpc) place(false);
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

