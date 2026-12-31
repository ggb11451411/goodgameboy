// Run with node tests/playroom-returns.cjs. Isolate browser storage and mock the wire.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const script=f=>fs.readFileSync(path.join(__dirname,'..','fun',f),'utf8')
const ctx=vm.createContext({})
for(const f of ['list.js','../ui/catalog.js'])vm.runInContext(script(f),ctx)
const slugs=vm.runInContext('Object.values(games).filter(g=>g.mini&&(g.mode&ONLINE)).map(g=>g.art)',ctx)
const games=Object.fromEntries(slugs.map(k=>[k,{net:'fast'}]))
function client(storage,slug){
 const events=[]
 const origin='https://goodgameboy.com'
 const prefix='ggb.fun.'
 const registered={...games}
 // In fun/index.html, beat.js registers its game after net.js runs cleanup.
 delete registered.beat
 const c=vm.createContext({
  location:{origin,pathname:'/fun/'},URL,AbortSignal,crypto:require('node:crypto'),
  document:{addEventListener(){},querySelector(){return null}},games:registered,id:slug,G:games[slug],
  room:null,variant:0,stitched:[],clamp:()=>0,pageLang(){},route(){},modal(s){c.dialog=s},setup(){},
  S:null,paused:false,root:{},clearControls(){},raf:0,waitAI:0,cancelAnimationFrame(){},setTimeout(){},
  localStorage:{
   get length(){return storage.size},
   key:i=>prefix+[...storage.keys()][i],
   removeItem:k=>storage.delete(k.slice(prefix.length))
  },
  action:(_,k,v)=>k+' '+v,p:x=>x,t:x=>x,title:k=>k,toast(){},confirm:()=>true,
  read:(k,d)=>storage.get(k)??d,save:(k,v)=>storage.set(k,v),setInterval(){},clearTimeout,clearInterval,
  fetch:async(url,init)=>{
   const msg=JSON.parse(init.body)
   events.push(msg)
   if(c.status)return {ok:false,status:c.status}
   const data=msg.op==='create'?{code:'12456',epoch:1}:msg.op==='close'?{closed:true}:{game:slug,epoch:2}
   return {ok:true,json:async()=>data}
  }
 })
 vm.runInContext(script('net.js'),c)
 registered.beat=games.beat
 const poll=c.poll
 c.poll=()=>{}
 return {c,events,poll}
}
async function interrupted(host){
 const storage=new Map(),code='12456',key='seat.'+code
 const first=client(storage,'beat')
 await first.c.launchRoom(host?undefined:code)
 const original=storage.get(key)
 // Waiting for the other player is also time spent in the room.
 first.c.room.savedAt-=46000
 original.expires-=46000
 first.c.pulseRoom(first.c.room)
 assert(storage.get(key).expires>original.expires)
 // Sync may reject the old tab even before the new tab finishes entering.
 first.c.status=404
 await first.poll(first.c.room)
 assert.equal(first.c.room,null)
 assert.match(first.c.dialog,/reenter 12456/)
 const next=client(storage,'beat')
 next.c.status=409
 await next.c.launchRoom(code)
 assert.equal(next.c.room,null)
 assert.equal(storage.get(key).key,original.key)
 assert.match(next.c.dialog,/reenter 12456/)
 next.c.status=0
 await next.c.launchRoom(code)
 assert.equal(next.c.room.host,host)
 assert.equal(next.c.room.key,original.key)
 assert.equal(next.events[1].op,host?'return':'join')
 // Neither a delayed epoch change nor pagehide from an obsolete tab can
 // overwrite the active tab's seat or send a late leave on its behalf.
 const current=client(storage,'beat')
 await current.c.launchRoom(code)
 const activeStamp=current.c.room.stamp
 next.c.resetPair(next.c.room,next.c.room.epoch+1)
 next.c.disconnect()
 assert.equal(storage.get(key).stamp,activeStamp)
 assert.equal(next.events.length,2)
 current.c.disconnect()
 const expired=client(storage,'beat')
 expired.c.status=404
 await expired.c.launchRoom(code)
 assert.equal(expired.c.returnButton('beat'),'')
}
async function run(){
 for(const host of [true,false])await interrupted(host)
 for(const slug of slugs){
  for(const host of [true,false]){
   const storage=new Map()
   const first=client(storage,slug)
   await first.c.launchRoom(host?undefined:'12456')
   const start=first.events[0]
   assert.equal(start.op,host?'create':'join')
   assert.equal(start.roomV,3)
   assert.match(start.tab,/^[a-f0-9]{32}$/)
   assert.notEqual(start.tab,start.key)
   assert(!vm.runInContext('inviteURL()',first.c).includes(start.key))
   first.c.disconnect()
   assert.equal(first.events[1].op,'leave')
   const next=client(storage,slug)
   assert.equal(next.c.returnButton(slug),'reenter 12456')
   await next.c.launchRoom('12456')
   const resume=next.events[0]
   assert.equal(resume.op,host?'return':'join')
   assert.equal(resume.key,start.key)
   assert.notEqual(resume.tab,start.tab)
   await next.c.closeRoom()
   if(host){
    assert.equal(next.events[1].op,'close')
    assert.equal(next.c.returnButton(slug),'')
   }else assert.equal(next.events.length,1)
  }
 }
 console.log('Playroom returns OK for both seats in',slugs.length,'games')
}
run().catch(e=>{console.error(e);process.exitCode=1})
