import assert from 'node:assert/strict'
import { dealCards } from '../ggb-deck.js'
import { create as eighty, points, hint, apply } from '../eighty/engine.js'
import { create as ddz, step, view } from '../doudizhu/rules.js'
import { botAction } from '../doudizhu/brain.js'

// Force a rejected sample, a refill and an identity shuffle. The final
// group is never distributed, even when a different player leads the deal.
const source = crypto.getRandomValues
try {
  let calls = 0
  crypto.getRandomValues = words => {
    if (!calls++) words.fill(0xffffffff)
    else for (let i=0;i<words.length;i++) words[i]=Math.max(0,10-i)
    return words
  }
  const d=dealCards(3,3,2,1)
  assert.equal(calls,2)
  assert.deepEqual(d,{hands:[[2,5,8],[0,3,6],[1,4,7]],first:1,bottom:[9,10]})
  // A player's identity and whether they are a bot cannot affect a deal.
  crypto.getRandomValues = words => words.fill(13)
  const first=ddz(['A','B','C'])
  const mix=ddz([{name:'bot',bot:true},{name:'D'},{name:'robot',bot:true}])
  assert.deepEqual(first.players.map(p=>p.hand),mix.players.map(p=>p.hand))
  assert.deepEqual(first.bottom,mix.bottom)
} finally { crypto.getRandomValues = source }

const runs=Number(process.env.DEALS)||100000
const counts=Array.from({length:5},()=>new Uint32Array(108))
const stats=counts.map(()=>({kings:0,scores:0,pairs:0}))
const seen=new Uint32Array(108)
for(let r=1;r<=runs;r++){
  const g=eighty()
  const piles=g.hands.concat([g.bottom])
  for(let i=0;i<5;i++){
    const hand=piles[i],rec=stats[i]
    assert.equal(hand.length,i===4?8:25)
    for(const id of hand){
      assert.ok(Number.isInteger(id)&&id>=0&&id<108)
      assert.notEqual(seen[id],r)
      seen[id]=r
      counts[i][id]++
      if(id%54>=52)rec.kings++
      if(id>=54&&hand.includes(id-54))rec.pairs++
      rec.scores+=points(id)
    }
  }
}
for(let i=0;i<5;i++){
  const p=(i===4?8:25)/108
  const z=Math.max(...Array.from(counts[i],n=>Math.abs(n-runs*p)/Math.sqrt(runs*p*(1-p))))
  assert.ok(z<7,'seat/card frequency outlier')
  console.log('seat',i,'mean jokers',stats[i].kings/runs,'points',stats[i].scores/runs,'pairs',stats[i].pairs/runs,'max deviation (sigma)',z.toFixed(2))
}
for(let i=0;i<100;i++){
  const g=eighty()
  for(let j=0;j<130&&g.phase!=='result';j++){
    const me=g.turn
    const redacted={...g,hands:g.hands.map((h,k)=>me===k?h:[]),bottom:[]}
    const a=hint(g,me)
    assert.deepEqual(a,hint(redacted,me))
    assert.equal(apply(g,me,a),'')
  }
  assert.equal(g.phase,'result')
  assert.equal(apply(g,0,{type:'next'}),'')
  assert.equal(g.number,2)
  assert.equal(new Set([...g.hands.flat(),...g.bottom]).size,108)
}
for(let i=0;i<30;i++){
  let g=ddz(['A',{name:'B',bot:true},'C'])
  assert.equal(new Set([...g.players.flatMap(p=>p.hand),...g.bottom]).size,54)
  for(let j=0;j<3;j++)g=step(g,{type:'bid',value:0})
  assert.equal(g.deal,2)
  for(let j=0;j<220&&g.phase!=='over';j++){
    const v=view(g,g.turn)
    assert.ok(v.players.every(p=>p.id===g.turn||!p.hand.length))
    g=step(g,botAction(v))
  }
  assert.equal(g.phase,'over')
  assert.deepEqual(g.last.cards,g.history.at(-1).cards)
  assert.equal(g.players.reduce((n,p)=>n+p.chips,0),30000)
}
console.log('PASS',runs,'deals, 100 Tractor games, 30 landlord games')
