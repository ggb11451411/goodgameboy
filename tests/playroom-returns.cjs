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
 const c=vm.createContext({
  location:{origin,pathname:'/fun/'},URL,AbortSignal,crypto:require('node:crypto'),
  document:{addEventListener(){},querySelector(){return null}},games,id:slug,G:games[slug],
  room:null,variant:0,stitched:[],clamp:()=>0,pageLang(){},route(){},modal(){},setup(){},
  action:(_,k,v)=>k+' '+v,p:x=>x,t:x=>x,title:k=>k,toast(){},confirm:()=>true,
  read:(k,d)=>storage.get(k)??d,save:(k,v)=>storage.set(k,v),setInterval(){},clearTimeout,clearInterval,
  fetch:async(url,init)=>{
   const msg=JSON.parse(init.body)
   events.push(msg)
   const data=msg.op==='create'?{code:'12456',epoch:1}:msg.op==='close'?{closed:true}:{game:slug,epoch:2}
   return {ok:true,json:async()=>data}
  }
 })
 vm.runInContext(script('net.js'),c)
 c.poll=()=>{}
 return {c,events}
}
async function run(){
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
