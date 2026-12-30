// The site and Playroom speak eight languages. Older games only understand
// "zh"/"en", so keep their preference separate from the site language.
;(() => {
  'use strict'
  const names=Object.freeze({zh:'简体中文',en:'English',es:'Español',pt:'Português (Brasil)',fr:'Français',de:'Deutsch',ja:'日本語',ko:'한국어'})
  const tags={zh:'zh-Hans',pt:'pt-BR'}
  const key='ggb.locale.v2',legacy='ggb.language.v1'
  const parse=value=>{
    const code=String(value||'').toLowerCase().split(/[-_]/)[0]
    return Object.hasOwn(names,code)?code:null
  }
  const legacyCode=code=>code==='zh'?'zh':'en'
  function get(){
    const path=parse(location.pathname.split('/')[1])
    if(path)return path
    const query=new URLSearchParams(location.search)
    const override=parse(query.get('ggbLocale'))||parse(query.get('ggbLang'))
    if(override)return override
    for(const k of [key,legacy])for(const storage of ['localStorage','sessionStorage']){
      try{const val=parse(window[storage].getItem(k));if(val)return val}catch{}
    }
    return parse(navigator.language)||navigator.languages?.map(parse).find(Boolean)||'en'
  }
  function set(code){
    code=parse(code)
    if(!code)return
    for(const storage of ['localStorage','sessionStorage']){
      try{
        window[storage].setItem(key,code)
        window[storage].setItem(legacy,legacyCode(code))
        return true
      }catch{}
    }
  }
  function gameQuery(id,code=get()){
    code=parse(code)||'en'
    if(id==='fun'||id.startsWith('fun-'))return 'ggbLang='+code
    const gameCode=legacyCode(code)
    return 'ggbLang='+gameCode+(gameCode===code?'':'&ggbLocale='+code)
  }
  globalThis.GGBLocale=Object.freeze({get,set,key,names,gameQuery,legacyCode,tag:code=>tags[code]||code})
})()
