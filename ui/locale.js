// The site and Playroom speak eight languages. Older games only understand
// "zh"/"en", so keep their preference separate from the site language.
;(() => {
  'use strict'
  const names=Object.freeze({zh:'简体中文',en:'English',es:'Español',pt:'Português (Brasil)',fr:'Français',de:'Deutsch',ja:'日本語',ko:'한국어'})
  const tags={zh:'zh-Hans',pt:'pt-BR'}
  const key='ggb.locale.v2',legacy='ggb.language.v1',choice='ggb.locale.picked.v1'
  const parse=value=>{
    const code=String(value||'').toLowerCase().split(/[-_]/)[0]
    return Object.hasOwn(names,code)?code:null
  }
  const legacyCode=code=>code==='zh'?'zh':'en'
  function read(k){
    for(const storage of ['localStorage','sessionStorage']){
      try{const value=parse(window[storage].getItem(k));if(value)return value}catch{}
    }
    return null
  }
  const manual=()=>read(choice)
  const preferred=()=>manual()||read(key)
  const navigation=()=>globalThis.performance?.getEntriesByType?.('navigation')?.[0]?.type
  const isRestore=()=>['reload','back_forward'].includes(navigation())
  // A freshly opened /de/ link may intentionally differ from a stored
  // language. Only an older history entry needs to follow a later choice.
  const changedSinceVisit=()=>navigation()==='back_forward'||globalThis.history?.state?.ggbPicked!==manual()
  const isLobby=()=>/^\/(?:[a-z]{2}\/)?(?:index\.html)?$/.test(location.pathname)
  function get(){
    const path=parse(location.pathname.split('/')[1])
    const query=new URLSearchParams(location.search)
    const override=parse(query.get('ggbLocale'))||parse(query.get('ggbLang'))
    const saved=preferred()
    // The same phone can reload an old URL after the picker has changed.
    // Do not let the sender of a game/room link choose a player's language.
    if(/^\/(fun|spider)\//.test(location.pathname)){
      if(query.has('join'))return saved||read(legacy)||browserLanguage()
      if(manual())return saved
    }
    if(isLobby()&&isRestore()&&manual()&&changedSinceVisit())return saved
    return path||override||saved||read(legacy)||browserLanguage()
  }
  function browserLanguage(){
    return parse(navigator.language)||navigator.languages?.map(parse).find(Boolean)||'en'
  }
  // Only a deliberate picker action writes the durable choice. Observing
  // the language of a landing page never overwrites an earlier selection.
  function remember(code,explicit=false){
    code=parse(code)
    if(!code||(!explicit&&manual()))return false
    for(const storage of ['localStorage','sessionStorage']){
      try{
        if(explicit)window[storage].setItem(choice,code)
        window[storage].setItem(key,code)
        window[storage].setItem(legacy,legacyCode(code))
        return true
      }catch{}
    }
    return false
  }
  const set=code=>remember(code,true)
  function gameQuery(id,code=get()){
    code=parse(code)||'en'
    if(id==='fun'||id.startsWith('fun-'))return 'ggbLang='+code
    const gameCode=legacyCode(code)
    return 'ggbLang='+gameCode+(gameCode===code?'':'&ggbLocale='+code)
  }
  globalThis.GGBLocale=Object.freeze({get,set,key,choice,manual,preferred,isRestore,changedSinceVisit,remember,names,gameQuery,legacyCode,tag:code=>tags[code]||code})
  // The static root fallback is Chinese. Keep it out of the first paint
  // when a different language is loading, but recover if a bundle fails.
  const doc=globalThis.document
  if(doc&&isLobby()&&doc.readyState==='loading'){
    const root=doc.documentElement, code=get()
    if(parse(root.lang)!==code){
      root.lang=tags[code]||code
      root.dataset.localeLoading=''
      const clear=()=>delete root.dataset.localeLoading
      doc.addEventListener('DOMContentLoaded',clear,{once:true})
      setTimeout(clear,4000)
    }
  }
})()
