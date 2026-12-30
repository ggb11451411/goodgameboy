// Run with node tests/beat.cjs. All timing values are local to one drum pad.
'use strict'
const assert=require('node:assert/strict')
const R=require('../fun/beat-rules.js')
function make(){
 const s={score:[0,0],end:null}
 R.init(s)
 return s
}
const max=[0,100,300,700,1500,1800,2000,3000],a=[0,300,500,900]
const x=R.encode(a)
assert.equal(R.encode(max).length,14)
assert.deepEqual(R.decode(R.encode(max)),max)
assert.deepEqual(R.decode(R.encode([0])),[0])
assert.deepEqual(R.decode(R.encode([0,3448]),R.REPEAT),[0,3448])
for(const v of ['',null,1,{},'0','z0','--','00','0o','zz','0p'.repeat(8),R.encode([0,3004])]){
 assert.equal(R.decode(v),null)
}
for(const v of [[],[1,302],[0,101],[0,96],[0,3004],max.concat(3100)])assert.equal(R.valid(v),false)
for(const [i,t] of R.TOL.entries()){
 // Later intervals line up even when the player shifted a prior strike.
 const within=R.grade(a,[0,300+t,500+t,900+t],i)
 assert.equal(within.ok,true);assert.deepEqual(within.diff,[0,t,0,0])
 assert.equal(R.grade(a,[0,300,500,900-t-4],i).ok,false)
 assert.equal(R.grade(a,a.slice(0,-1),i).ok,false)
}
assert(R.grade(a,[0,300,500,1000],0).ok)
assert(!R.grade(a,[0,300,500,1000],1).ok)
const s=make(),act=v=>R.act(s,v,0)
for(const v of ['z','next','',R.encode([0,300,500])])assert.equal(act(v),false)
assert.equal(s.phase,'write')
assert(act(x));assert.equal(s.phase,'proof');assert.equal(s.turn,0)
assert(!act(R.encode(max)))
assert(act('z'));assert.deepEqual(s.score,[0,1]);assert.equal(s.rounds[0].reply.length,0)
assert(!act(x));assert(act('next'));assert.equal(s.setter,1)
assert(act(x)&&act(x));assert.equal(s.turn,0);assert.equal(s.phase,'reply')
assert(act(x));assert.deepEqual(s.score,[1,1])
assert(act('next')&&act(x)&&act(x)&&act(R.encode([0,304,500,760])))
assert.deepEqual(s.score,[2,1])
// The longest possible match runs to nine rounds. Restore after each point.
let match=make()
for(let n=0;n<9;n++){
 const j=n%2
 assert.equal(match.setter,j)
 for(const v of [x,x,'z'])assert(R.act(match,v,1))
 assert.equal(match.rounds[n].winner,j)
 match=JSON.parse(JSON.stringify(match))
 if(n<8){assert(!match.end);assert(R.act(match,'next',1))}
}
assert.deepEqual(match.score,[5,4]);assert.equal(match.end.w,0)
assert(!R.act(match,'next',1));assert(!R.act(match,x,1))
// Exercise both CPU difficulties against the very same room codec.
let seed=239
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(let n=0;n<2000;n++){
 const s=make(),v=n%2
 for(let i=0;i<3&&s.phase!=='review';i++){
  const t=R.cpu(s,v,random),m=R.encode(t)
  assert(/^[a-z0-9]{1,14}$/.test(m))
  assert(R.valid(t,i?R.REPEAT:R.WRITE))
  assert.deepEqual(R.decode(m,i?R.REPEAT:R.WRITE),t)
  assert(R.act(s,m,v))
 }
 assert.equal(s.phase,'review')
 assert.equal(s.score[0]+s.score[1],1)
}
console.log('Beat Me OK: 4–8 taps, gap tolerances, proof, steal, timeout, 5–4 finish, 2,000 CPU rounds')
