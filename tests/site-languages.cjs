// Run with node tests/site-languages.cjs from the repository.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const map=new Map()
const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
const ctx=vm.createContext({URLSearchParams,location:new URL('https://goodgameboy.com/'),navigator:{language:'fr-CA'},localStorage:storage,sessionStorage:storage})
ctx.window=ctx
for(const file of ['ui/locale.js','ui/copy.js','fun/list.js','ui/catalog.js','ui/library-l10n.js','fun/locale.js']){
 vm.runInContext(read(file),ctx,{filename:file})
}
const {GGBLocale:locale,GGBCopy:copy,GGBLibrary:translations}=ctx
const codes=Object.keys(locale.names)
assert.equal(codes.length,8)
assert.equal(locale.get(),'fr')
const games=vm.runInContext('Object.values(games)',ctx)
for(const language of codes){
 const home=read(language+'/index.html')
 assert.ok(home.includes('<html lang="'+locale.tag(language)+'">'))
 assert.ok(home.includes('rel="canonical" href="https://goodgameboy.com/'+language+'/"'))
 for(const alt of codes)assert.ok(home.includes('hreflang="'+locale.tag(alt)+'" href="https://goodgameboy.com/'+alt+'/"'))
 locale.set(language)
 ctx.location=new URL('https://goodgameboy.com/')
 assert.equal(locale.get(),language)
 const base=language==='zh'?'zh':'en'
 assert.equal(storage.getItem('ggb.language.v1'),base)
 ctx.location=new URL('https://goodgameboy.com/'+language+'/?ggbLang='+(language==='en'?'zh':'en'))
 assert.equal(locale.get(),language)
 for(const g of games){
  const url=new URL('https://goodgameboy.com/'+(g.mini?'fun':g.id)+'/?'+locale.gameQuery(g.id,language))
  assert.equal(url.searchParams.get('ggbLang'),g.mini?language:base)
  ctx.location=url
  assert.equal(locale.get(),language)
  if(base===language)continue
  const item=translations[language][g.id]
  for(const k of ['name','genre','hook','pitch',...(g.mini?['rule']:[])]){
   assert.ok(item?.[k]?.trim(),[language,g.id,k].join(' / '))
  }
  assert.equal(typeof item.sub,'string')
 }
 if(language!==base){
  assert.notEqual(copy(language,'Join room'),'Join room')
  assert.match(copy(language,'Explore all {n} games',{n:games.length}),new RegExp(String(games.length)))
  assert.notEqual(ctx.GGBPlayText(language,'语言','Language'),'Language')
  assert.ok(read(language+'/guides/index.html').includes('/ui/guides-world.js'))
 }
}
ctx.location=new URL('https://goodgameboy.com/?ggbLang=pt-BR')
assert.equal(locale.get(),'pt')
// Mobile reload, restoring an earlier tab, and invitations from older clients.
ctx.performance={getEntriesByType:()=>[{type:'reload'}]}
ctx.history={state:{ggbPicked:'zh'}}
for(const language of codes){
 locale.set(language)
 const previous=language==='zh'?'fr':'zh'
 ctx.history.state.ggbPicked=previous
 for(const old of ['/'+previous+'/','#games','/spider/?ggbLang='+previous,'/fun/?game=chess&ggbLang='+previous,'/fun/?join=12345&ggbLang='+previous]){
  ctx.location=new URL('https://goodgameboy.com'+(old.startsWith('#')?'/':'')+old)
  assert.equal(locale.get(),language)
  locale.remember(previous)
  assert.equal(locale.manual(),language)
  assert.equal(storage.getItem(locale.key),language)
 }
 // An explicitly visited language page keeps its own language on reload.
 ctx.history.state.ggbPicked=language
 ctx.location=new URL('https://goodgameboy.com/'+previous+'/')
 assert.equal(locale.get(),previous)
}
ctx.location=new URL('https://goodgameboy.com/?ggbLang=not-a-code')
map.clear()
storage.setItem('ggb.language.v1','zh')
assert.equal(locale.get(),'zh')
assert.equal(storage.getItem('ggb.analytics.v1'),null)
storage.getItem=storage.setItem=()=>{throw Error('storage blocked')}
assert.doesNotThrow(()=>locale.set('de'))
assert.equal(locale.get(),'fr')
console.log('Language routes, storage, game links and translations passed for '+games.length+' games and '+codes.length+' languages.')
