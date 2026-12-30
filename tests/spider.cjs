// Run with node tests/spider.cjs from the site root. No browser or network needed.
'use strict'
const assert=require('node:assert/strict')
const R=require('../spider/rules.js')
const {Game,rank,suit,legal,canDeal,score,won,play,hints}=R
let seed=6312
const next=()=>((seed=seed*16807%2147483647)-1)/2147483646
function verify(s) {
  const ids=[...s.cols.flat(),...s.stock,...s.done.flat()]
  assert.equal(ids.length,104)
  assert.equal(new Set(ids).size,104)
  assert.equal(s.stock.length%10,0)
  assert.equal(s.cols.length,10)
  for (const run of s.done) {
    assert.equal(run.length,13)
    assert.equal(new Set(run.map(id=>suit(id,s.suits))).size,1)
    run.forEach((id,i)=>assert.equal(rank(id),13-i))
  }
  for(const [i,c] of s.cols.entries()) {
    assert(s.hidden[i]>=0 && s.hidden[i]<=Math.max(0,c.length-1))
    assert.equal(c.length-R.first(s,i)===13,false)
  }
}
for (const n of [1,2,4]) {
  const game=new Game(n,R.shuffle(next))
  const start=game.state
  assert.deepEqual(start.cols.map(c=>c.length),[6,6,6,6,5,5,5,5,5,5])
  assert.deepEqual(start.hidden,[5,5,5,5,4,4,4,4,4,4])
  assert.equal(score(start),500)
  assert.equal(start.stock.length,50)
  for(let i=0;i<13;i++)for(let s=0;s<n;s++) {
    assert.equal(game.deck.filter(id=>rank(id)===i+1&&suit(id,n)===s).length,8/n)
  }
  for (const action of [[0,3,1],[0,5,0],[0,5,10],[1,-1,5],[-1,0,1],[0.4,0,3],null,[],['0',4,1]]) assert(!game.move(action))
  for(let r=0;r<5;r++){
    const prev=game.state
    assert(game.move('deal'))
    game.state.cols.forEach((c,i)=>assert.equal(c.at(-1),prev.stock[i]))
    assert.equal(game.state.stock.length,40-r*10)
    verify(game.state)
  }
  assert(!game.move('deal'))
  assert.equal(score(game.state),495)
  assert(game.undo())
  const {game:copy,elapsed}=Game.load(game.save(51000))
  assert.equal(elapsed,51000)
  assert.deepEqual(game.state,copy.state)
  assert(copy.redo())
  assert.equal(copy.state.stock.length,0)
  while(game.canUndo) game.undo()
  assert.deepEqual(game.state,start)
  assert(!game.undo())
  assert(game.move(hints(game.state)[0]))
  assert(!game.canRedo)
  assert.deepEqual(start,new Game(n,game.deck).state)
}
for(const raw of ['null','{}','bogus',new Game().save(-10),JSON.stringify({cursor:0,actions:[],elapsed:0,suits:1,deck:Array(104).fill(4)})]){
  assert.throws(()=>Game.load(raw))
}
// Partial fixtures for ordering, empty-column and automatic removal edge cases.
function position(cols,stock=[],done=[],suits=4){
  const piles=Array.from({length:10},(_,i)=>cols[i]||[])
  return {suits,cols:piles,hidden:Array(10).fill(0),stock,done,moves:0}
}
const mixed=position([[8,7,19],[20],[9],[21]])
assert(!legal(mixed,[0,0,2])) // 9♠, 8♠, 7♥ cannot move as one
assert(legal(mixed,[0,2,1]))
assert(legal(mixed,[0,2,4]))
assert(!legal(mixed,[0,2,2]))
const same=play(mixed,[0,2,1])
assert(legal(same,[0,0,2]))
assert(legal(same,[0,0,4]))
const open=play(same,[0,0,4])
assert.deepEqual(open.cols[4],[8,7])
assert.equal(open.hidden[0],0)
assert(!canDeal({...open,stock:Array(10).fill(1)}))
const run=n=>Array.from({length:13},(_,i)=>13*n+12-i)
const reveal=position([[50,0],[...run(0).slice(0,12)]])
reveal.hidden[0]=1
const cleared=play(reveal,[0,1,1])
assert.equal(cleared.hidden[0],0)
assert.equal(reveal.hidden[0],1)
assert.equal(score(cleared),599)
assert.deepEqual(cleared.done,[run(0)])
assert.equal(cleared.cols[1].length,0)
const incomplete=position([[13],run(0).slice(0,12)])
assert(!play(incomplete,[0,0,1]).done.length)
const simultaneous=position([run(0).slice(0,12),run(1).slice(0,12),...[2,3,4,5,6,7,8,9].map(x=>[26+x])],[0,13,50,51,52,53,54,55,56,57])
assert.deepEqual(play(simultaneous,'deal').done,[run(0),run(1)])
const almost=position([[91],run(7).slice(0,12)],[],Array.from({length:7},(_,i)=>run(i)))
const victory=play(almost,[0,0,1])
verify(victory)
assert(won(victory))
assert.deepEqual(hints(victory),[])
assert.equal(score(victory),1299)
const dead=position(Array.from({length:10},(_,i)=>[12+13*(i%8)]))
assert.deepEqual(hints(dead),[])
let actions=0
for (const n of [1,2,4]) for (let k=0;k<30;k++){
  const g=new Game(n,R.shuffle(next))
  for (let step=0;step<110;step++){
    const moves=hints(g.state)
    if (!moves.length) break
    for(const m of moves) assert(legal(g.state,m))
    const m=moves[Math.floor(next()*Math.min(moves.length,4))]
    assert(g.move(m))
    verify(g.state)
    actions++
    if (next()<.09) g.undo()
  }
  assert.deepEqual(g.state,Game.load(g.save(0)).game.state)
}
console.log('Spider rules, save/replay, auto-clear and win checks passed. Random actions:',actions)
