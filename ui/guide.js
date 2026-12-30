'use strict'
// Keep direct links usable without scripts. Only counts and visibility depend on filtering.
;(()=>{
 const filters=document.getElementById('filters')
 if(filters){
  filters.hidden=false
  filters.addEventListener('click',e=>{
   const value=e.target.closest('button')?.dataset.filter
   if(!value)return
   let total=0
   for(const tile of document.querySelectorAll('.tile')){
    tile.hidden=value!=='0'&&!(Number(tile.dataset.mode)&Number(value))&&tile.dataset.style!==value
    if(!tile.hidden)total++
   }
   for(const button of filters.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.filter===value))
   document.getElementById('total').textContent=total
  })
 }
 document.addEventListener('click',e=>{
  const id=e.target.closest('a[data-game]')?.dataset.game
  if(!id||e.defaultPrevented)return
  try{
   const key='ggb.app.recent.v1',prior=JSON.parse(localStorage.getItem(key)||'[]')
   if(Array.isArray(prior))localStorage.setItem(key,JSON.stringify([id,...prior.filter(x=>x!==id)].slice(0,22)))
  }catch{}
  window.ggbLobbyLaunch?.(id,'guide')
 })
})()

// Keep the current game or collection selected across language changes.
// The original Chinese and English guides use static paths, the other
// languages share one catalogue renderer per language.
;(()=>{
 const previous=document.querySelector('header .lang')
 if(!previous)return
 const here=document.documentElement.lang.split('-')[0]
 const path=location.pathname.replace(/index\.html$/,'')
 const query=new URLSearchParams(location.search)
 const legacy=here==='zh'||here==='en'
 const fields=path.split('/').filter(Boolean)
 if(here!=='zh')fields.shift()
 const detail=document.querySelector('.hero a[data-game]')?.dataset.game
 const rawTopic=legacy?fields[0]:query.get('topic')
 const topic=['2-player-games','online-multiplayer','same-screen-games','soulslike-games','no-ads-games','math-games'].includes(rawTopic)?rawTopic:null
 const group=detail?'guides/'+detail:topic||'guides'
 const route=code=>{
  if(code==='zh'||code==='en')return (code==='en'?'/en/':'/')+group+'/'
  return '/'+code+'/guides/'+(detail?'?game='+detail:topic?'?topic='+topic:'')
 }
 function picker(){
  const locale=globalThis.GGBLocale
  if(!locale)return
  // Follow a later choice when a previous guide is restored from history.
  function followChoice(){
   const preferred=locale.manual?.()
   if(!preferred||preferred===here||!locale.changedSinceVisit?.())return false
   location.replace(route(preferred)+location.hash)
   return true
  }
  if(locale.isRestore?.()&&followChoice())return
  history.replaceState({...history.state,ggbPicked:locale.manual?.()},'',location.href)
  window.addEventListener('pageshow',event=>{if(event.persisted)followChoice()})
  const wrapper=document.createElement('label')
  wrapper.className='lang guide-language'
  const select=document.createElement('select')
  select.setAttribute('aria-label',({es:'Idioma',pt:'Idioma',fr:'Langue',de:'Sprache',ja:'言語',ko:'언어',zh:'语言',en:'Language'})[here])
  for(const [code,label] of Object.entries(locale.names)){
   const option=new Option(label,code,code===here,code===here)
   option.lang=locale.tag(code)
   select.add(option)
   const tag=locale.tag(code)
   let link=document.querySelector('link[rel="alternate"][hreflang="'+tag+'"]')
   if(!link){
    link=document.createElement('link')
    link.rel='alternate'
    link.hreflang=tag
    document.head.appendChild(link)
   }
   link.href='https://goodgameboy.com'+route(code)
  }
  const fallback=document.querySelector('link[rel=alternate][hreflang="x-default"]')
  if(fallback)fallback.href='https://goodgameboy.com'+route('zh')
  select.addEventListener('change',()=>{
   if(!Object.hasOwn(locale.names,select.value))return
   locale.set(select.value)
   location.replace(route(select.value))
  })
  window.addEventListener('pageshow',()=>{select.value=here})
  wrapper.innerHTML='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M3 12h18"/></svg>'
  const label=document.createElement('span')
  label.setAttribute('aria-hidden','true')
  label.textContent=here==='pt'?'Português':locale.names[here]
  wrapper.append(label,select)
  previous.replaceWith(wrapper)
 }
 if(globalThis.GGBLocale)picker()
 else{
  const script=document.createElement('script')
  script.src='/ui/locale.js?v=keep2'
  script.onload=picker
  document.head.appendChild(script)
 }
})()
