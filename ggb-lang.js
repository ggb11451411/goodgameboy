// Shared by the arcade and game entry points. Never rewrite a room URL.
window.GGB = (() => {
  const key = 'ggb.language.v1', root = document.documentElement;
  const get = () => {
    const override = new URLSearchParams(location.search).get("ggbLang");
    if (override === "en" || override === "zh") return override;
    for (const storage of ['localStorage','sessionStorage']) {
      try {
        const lang = window[storage].getItem(key);
        if (lang === 'zh' || lang === 'en') return lang;
      } catch {}
    }
    return null;
  };
  function remember(lang) {
    for (const storage of ['localStorage','sessionStorage']) {
      try { window[storage].setItem(key,lang); return; } catch {}
    }
  }
  let active, messages;
  const t = text => active === 'en' ? messages[text] ?? text : text;
  function translateMarkup() {
    // Translate only authored text before the game creates names, codes and scores.
    const attrs = ['aria-label','aria-roledescription','title','placeholder','alt','content','href'];
    for (const el of document.querySelectorAll('*')) {
      if (['SCRIPT','STYLE','NOSCRIPT'].includes(el.tagName)) continue;
      for (const attr of attrs) {
        const value = el.getAttribute(attr);
        if (value && Object.hasOwn(messages,value)) el.setAttribute(attr,t(value));
      }
      for (const child of el.childNodes) {
        if (child.nodeType !== 3) continue;
        const value = child.data.trim();
        if (value && Object.hasOwn(messages,value)) child.data = child.data.replace(value,()=>t(value));
      }
    }
  }
  function picker(choose, cancel) {
    const host = document.createElement('div');
    host.id = 'ggb-picker';
    const shadow = host.attachShadow({mode:'open'});
    shadow.innerHTML = `
<style>
*{box-sizing:border-box}
dialog{--accent:#d0fc46;display:flex;flex-direction:column;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;margin:0;padding:0;overflow:auto;color:#fafafa;background:#101216;font:500 16px/1.4 system-ui,"PingFang SC","Microsoft Yahei",sans-serif;touch-action:manipulation}
dialog::backdrop{background:#101216}
.art{position:fixed;inset:0;pointer-events:none;background:linear-gradient(90deg,#080a0ef2 0%,#090c11ad 38%,transparent 76%),linear-gradient(0deg,#080a10c9,transparent 50%,#0a10171a),url('/iron-vow/key.webp') 68% 18%/cover no-repeat}
section{position:relative;display:flex;flex-direction:column;align-items:start;justify-content:center;min-height:min-content;flex:1;margin-left:9vw;padding:46px 0 max(46px,env(safe-area-inset-bottom));width:min(520px,80vw)}
.brand{display:flex;gap:12px;align-items:center;font:900 13px/1.04 Arial,sans-serif;letter-spacing:.06em}
img{width:108px}
h1{font-size:clamp(38px,4.1vw,74px);letter-spacing:.035em;line-height:1.18;margin:clamp(36px,7vh,85px) 0 10px;font-weight:750}
p{margin:0 0 clamp(26px,5vh,62px);font-size:clamp(19px,1.75vw,28px);color:#d8dbe0;font-weight:450;letter-spacing:-.015em}
.choices{display:flex;gap:14px;width:100%;max-width:450px}
button{font:650 clamp(17px,1.25vw,22px)/1.2 system-ui,sans-serif;color:white;display:flex;align-items:center;justify-content:space-between;cursor:pointer;flex:1;gap:10px;padding:0 1.15em;height:clamp(60px,5vw,80px);border:1px solid #ffffff66;border-radius:9px;background:#15191fd6;touch-action:manipulation;transition:background .15s,color .15s}
button svg{width:21px;stroke:var(--accent);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
button:focus-visible{outline:2px solid white;outline-offset:4px}
button:hover,button:active{color:#10130c;background:var(--accent);border-color:var(--accent)}
button:hover svg,button:active svg{stroke:currentColor}
@media(max-width:850px) and (orientation:portrait){
.art{background:linear-gradient(0deg,#080a0f 2%,#0a0b10f0 29%,#07091070 51%,transparent 72%),url('/iron-vow/key.webp') 85% 0/auto 72% no-repeat}
section{width:86%;margin:auto;padding: max(5vh,env(safe-area-inset-top)) 0 max(8vh,env(safe-area-inset-bottom));justify-content:end}
.brand{margin-bottom:auto;text-shadow:0 1px 5px #000}.brand img{width:86px}
h1{font-size:clamp(36px,10vw,60px);margin-top:28vh}p{margin-bottom:30px}
.choices{max-width:none;gap:11px}button{padding:0 .85em;font-size:clamp(15px,4.6vw,22px)}
}
@media(max-height:500px){section{padding:20px 0;margin-left:7vw;width:60%}.brand img{width:80px}h1{margin:21px 0 4px;font-size:32px}p{font-size:17px;margin-bottom:22px}button{height:48px;font-size:16px}}
</style>
<dialog aria-labelledby="pickTitle pickSub">
 <div class="art"></div>
 <section>
  <div class="brand"><img src="/ggb.svg" alt="GGB"><span>GOOD<br>GAME BOY</span></div>
  <h1 id="pickTitle" lang="zh-Hans">选择语言</h1>
  <p id="pickSub" lang="en">Choose your language</p>
  <div class="choices">
   <button lang="zh-Hans" value="zh">简体中文</button>
   <button lang="en" value="en">English</button>
  </div>
 </section>
</dialog>`;
    const panel = shadow.querySelector('dialog');
    for (const button of panel.querySelectorAll('button')) {
      button.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>');
      button.onclick = () => {
        remember(button.value);
        panel.close();
        host.remove();
        choose(button.value);
      };
    }
    panel.oncancel = e => {
      if (!cancel) e.preventDefault();
      else { host.remove(); cancel.focus(); }
    };
    document.body.append(host);
    panel.showModal();
  }
  function start(dictionary, launch) {
    messages = dictionary;
    const enter = lang => {
      active = lang;
      if (new URLSearchParams(location.search).has('ggbLang')) {
        remember(lang);
        const url = new URL(location.href);
        url.searchParams.delete('ggbLang');
        history.replaceState(history.state, '', url);
      }
      root.lang = lang === 'en' ? 'en' : 'zh-Hans';
      if (lang === 'en') translateMarkup();
      const swap = document.getElementById('ggb-language');
      if (swap) {
        swap.querySelector('span').textContent = lang === 'en' ? '中文' : 'English';
        swap.setAttribute('aria-label',lang === 'en' ? 'Change language · 中文' : '切换语言 · English');
        swap.onclick = () => picker(next => {
          if (next !== active) {
            if (get() === next) location.reload();
            else {
              const url = new URL(location.href);
              url.searchParams.set('ggbLang',next);
              location.replace(url);
            }
          }
        },swap);
      }
      delete root.dataset.langPending;
      launch();
    };
    const lang = get();
    if (lang) enter(lang);
    else picker(enter);
    addEventListener('pageshow', e => {
      if (e.persisted && get() && (get() !== active)) location.reload();
    });
  }
  return {start, t};
})();
