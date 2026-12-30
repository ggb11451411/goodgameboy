// Run with node tests/room-codes.cjs. No live rooms or browser needed.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const source=read('ggb-room.js'),values=new Map(),origin='https://goodgameboy.com'
const sessionStorage={
 getItem:k=>values.get(k)??null,
 setItem:(k,v)=>values.set(k,v),
 removeItem:k=>values.delete(k)
}
let next,time=1000
function page(url=new URL(origin+'/zh/')){
 const location=new URL(url)
 location.assign=x=>{next=new URL(x)}
 const history={replaceState:(_,title,p)=>{location.href=new URL(p,origin).href}}
 const window={}
 vm.runInNewContext(source,{window,sessionStorage,location,history,URL,Date:{now:()=>time},crypto:require('node:crypto')})
 assert(!location.hash,'Invitation fragment should not survive navigation')
 return window.GGBRoom
}
const lobby=page()
for(const code of ['01234','123456','1234','1A234',' 12345',12345,'１２３４５']){
 assert.equal(lobby.enter('fun-tug',code,'/fun/'),false)
}
assert(!lobby.enter('fun-tug','12345','https://example.com/'))
assert.equal(values.size,0)
assert(lobby.enter('fun-tug','12345','/fun/?game=tug'))
const invite=next
assert(!invite.search.includes('12345') && !invite.hash.includes('12345'))
assert.equal(page().take('fun-tug'),'')
const dest=page(invite)
assert.equal(dest.take('fun-turbo'),'')
assert.equal(dest.take('fun-tug'),'12345')
assert.equal(dest.take('fun-tug'),'')
assert.equal(page(invite).take('fun-tug'),'')
assert(lobby.enter('volt24','47821','/volt24/'))
time+=120001
assert.equal(page(next).take('volt24'),'')
const catalog=vm.createContext({})
for(const f of ['fun/list.js','ui/catalog.js'])vm.runInContext(read(f),catalog)
const online=vm.runInContext('allIDs.filter(id=>games[id].mode&ONLINE)',catalog)
for(const p of ['index.html','zh/index.html','en/index.html',...online.map(id=>(id.startsWith('fun-')?'fun':id)+'/index.html')]){
 assert(read(p).includes('/ggb-room.js'),p+' must load the invitation bridge')
}
const ranges=JSON.parse(read('ui/app.js').match(/const roomRanges=(.*)/)[1])
assert.equal(ranges.at(-1)[0],100000)
assert(ranges.every(([n,s],i)=>n>(ranges[i-1]?.[0]||10000)&&/^[a-z0-9-]+$/.test(s)))
assert.equal(new Set(ranges.map(x=>x[1])).size,ranges.length)
console.log('Room codes OK for',online.length,'catalog games and',ranges.length,'services')
