// Run with node tests/quick-input.cjs. Simulate a slow relay sending a burst twice.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const ctx=vm.createContext({
 location:{origin:'https://goodgameboy.com'},URL,document:{addEventListener(){}},addEventListener(){},
 mode:'net',games:{},multi:[],paused:false,variant:0,rev:2,bot:()=>false,
 clamp:(x,lo,hi)=>Math.max(lo,Math.min(hi,x)),seq:(n,f)=>Array.from({length:n},(_,i)=>f(i))
})
for(const file of ['net.js','quick.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../fun',file),'utf8'),ctx,{filename:file})
}
for(const game of ['turbo','tug']){
 const S=ctx.S={score:[0,0],tick:0,round:1}
 const r=ctx.room={modern:true,live:true,ack:0,rtt:150}
 ctx.id=game
 ctx.G=ctx.games[game]
 ctx.G.init()
 const count=a=>game==='turbo'?S.score[a]:S.pilots[a].power
 ctx.G.input(0,'down',160,350)
 assert.equal(count(0),0,'ignore input before the countdown')
 S.tick=S.startAt+1000
 for(let i=0;i<2;i++)ctx.G.input(0,'down',120+i*80,420)
 assert.equal(count(0),2,'two fingers in the same frame')
 const inputs=Array.from({length:7},(_,j)=>({a:1,k:'down',i:j+1,q:1,x:120,y:145,t:S.tick-800+j*70}))
 const packet={p:ctx.rev,inputs}
 ctx.takeInputs(r,packet)
 assert.equal(count(1),7,'a delayed packet must preserve every distinct tap')
 ctx.takeInputs(r,packet)
 assert.equal(count(1),7,'retransmitting the same packet must not add points')
 ctx.takeInputs(r,{p:ctx.rev,inputs:[{...inputs[0],i:8,y:420}]})
 assert.equal(count(1),7,'cannot touch the other seat')
 S.tick+=90
 ctx.takeInputs(r,{p:ctx.rev,inputs:[{...inputs[0],i:9,t:S.tick}]})
 assert.equal(count(1),8,'following packets still work')
 console.log(game,'OK')
}
