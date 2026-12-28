// Run with node tests/lobby.cjs from a checkout. No browser or network required.
'use strict'
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const file=name=>path.join(__dirname,'..',name)
const read=name=>fs.readFileSync(file(name),'utf8')
const present=name=>assert.ok(fs.statSync(file(name)).size>0,name)
const context=vm.createContext({})
for(const name of ['fun/list.js','ui/catalog.js'])vm.runInContext(read(name),context,{filename:name})
const {games,allIDs,genres,libraryOrder,features,featuredCovers,findGames,SOLO,LOCAL,ONLINE,lineup}=
 vm.runInContext('({games,allIDs,genres,libraryOrder,features,featuredCovers,findGames,SOLO,LOCAL,ONLINE,lineup})',context)
const fallback=[...read('index.html').matchAll(/<article data-id="([^"]+)"/g)].map(m=>m[1]).filter(k=>k!=='fun')
const expected=[...fallback,...lineup.map(([k])=>'fun-'+k)]
assert.deepEqual([...libraryOrder].sort(),expected.sort(),'Every published game should appear exactly once')
assert.equal(allIDs.length,expected.length)
for(const id of allIDs){
 const g=games[id]
 assert.ok(g.tags.length&&g.tags.every(k=>Object.hasOwn(genres,k)),id+' tags')
 assert.ok(g.mode>=1&&g.mode<=7,id+' modes')
 if(g.mode&(LOCAL|ONLINE))assert.ok(g.style,id+' group play style')
 for(const title of g.name)assert.ok(findGames(allIDs,0,'',title).includes(id),id+' title '+title)
 present((g.mini?'fun':id)+'/index.html')
 if(g.novel)present('letters/art/'+g.art+'.webp')
 else if(!g.mini)for(const lang of ['zh','en'])present('covers/'+lang+'/'+id+'.webp')
}
for(const [id,art] of features){assert.ok(games[id],id);present(art)}
const pinned=['eclipsefall','emberblade','eclipsefall2','volt24']
assert.deepEqual(Array.from(features,f=>f[0]),pinned,'Keep the four permanent home games in order')
for(let i=0;i<pinned.length;i++){
 assert.deepEqual([...featuredCovers(i)],pinned.filter((_,n)=>n!==i),'Always show the other three games')
}
assert.ok(libraryOrder.includes('zero-hour'),'Zero Hour still belongs in the library')
for(const key of Object.keys(genres))assert.ok(findGames(allIDs,0,key).length,key)
const matching=(m,n,style='',q='')=>findGames(libraryOrder,m,'',q,style,n)
assert.ok(matching(ONLINE,6).includes('volt24'))
assert.ok(!matching(ONLINE,7).includes('volt24'))
for(const mode of [LOCAL,ONLINE]){
 assert.ok(matching(mode,3).includes('canal-guilds'))
 assert.ok(!matching(mode,4).includes('canal-guilds'))
 assert.ok(matching(mode,2,'coop').includes('zero-hour'))
}
assert.ok(!matching(LOCAL,2).includes('fun-spy'))
assert.ok(matching(LOCAL,12,'party').includes('fun-spy'))
assert.ok(!matching(LOCAL,3).includes('fun-hint'))
assert.ok(matching(SOLO,1).includes('fun-pin'))
assert.ok(!matching(ONLINE,2).includes('fun-pin'))
for(const [q,id] of [['鲨鱼','undertow'],['双人联机','fun-ice'],['双人同屏','fun-xo'],['谁是卧底','fun-spy'],['air hockey','fun-ice']])
 assert.ok(matching(0,0,'',q).includes(id),q)
console.log('Lobby OK:',allIDs.length,'games,',Object.keys(genres).length,'genres. Solo, shared, online:',...[SOLO,LOCAL,ONLINE].map(mode=>matching(mode,0).length))
