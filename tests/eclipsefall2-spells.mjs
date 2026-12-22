// Run with node tests/eclipsefall2-spells.mjs (Node 22.7+).
// Exercise the real host simulation without a browser, network, or player saves.
import assert from 'node:assert/strict'
import {create} from '../eclipsefall2/sim.js'
import {spells,relics,finds} from '../eclipsefall2/grimoire.js?v=arc1'
import {ground,clear,toward} from '../eclipsefall2/levels.js'

const dt=1/60,clone=o=>JSON.parse(JSON.stringify(o))
const place=(p,o,x=0,z=0)=>Object.assign(p,{x:o.x+x,y:o.y,z:o.z+z})
function run(g,frames,input={},partner={}){
 const events=new Set()
 for(let i=0;i<frames;i++){
  g.step(dt,i?[{},{}]:[input,partner])
  for(const e of g.s.events)events.add(e)
 }
 return [...events]
}
const mage=(j,duo=false)=>create({roles:[1,0],spells:[0,j],slots:[[0,j,-1]],slot:[1]},duo)
const collect=(g,o)=>{
 const p=g.s.players[0]
 place(p,o)
 g.step(dt)
 assert.equal(p.target,'find')
 assert.ok(p.prompt.every(Boolean))
 const events=run(g,1,{use:true})
 assert.ok(events.some(e=>e.type==='learn'&&e.value===o.id&&e.kind===o.kind))
 assert.ok(events.some(e=>e.type==='msg'&&e.who===-1&&e.text.every(Boolean)))
}

// Legacy saves preserve the world by prop index. Invalid or unavailable gear
// can never be granted by an equipment request or malformed loadout.
{
 const original=create().S
 original.worlds[0].props[3]=1
 original.money=519
 for(const k of ['roles','spells','slots','slot','relics','charms'])delete original[k]
 const g=create(clone(original),true)
 assert.deepEqual(g.S.roles,[0,1])
 assert.deepEqual(g.S.worlds,original.worlds)
 assert.equal(g.s.money,519)
 assert.deepEqual(g.s.players[1].slots,[0,-1,-1])
 for(const bad of ['charm:0:1','slot:1:1','slot:0:-1','slot:1:0','role:2','up:0','warp:1',null,{},'role:1x']){
  assert.equal(g.configure(1,bad),false)
 }
 const corrupt=create({spells:[-1,1,1,2,1e4],relics:[0,0,5,6],slots:[[1,1,1],[0,10,0]],charms:[[9,0],[5,5]],slot:[3,2]},true)
 assert.deepEqual(corrupt.S.spells,[0,1,2])
 assert.deepEqual(corrupt.S.slots,[[0,1,-1],[0,-1,-1]])
 assert.deepEqual(corrupt.S.charms,[[-1,0],[5,-1]])
 assert.deepEqual(corrupt.S.slot,[0,0])
}

// Verify every site sits on a connected floor, clear of traps and doors.
// Access checks use the completed level because some routes require seals.
let progress={roles:[0,1]},count=0,maxBytes=0
for(let zone=0;zone<18;zone++){
 const g=create({...progress,zone},true),{M,s}=g
 const open=M.props.map(()=>1)
 assert.equal(finds(M).length,zone%3===0?2:1)
 for(const o of finds(M)){
  assert.equal(ground(M,o.x,o.y,o.z),o.y)
  assert.ok(toward(M,M.start,o,open))
  assert.ok(!M.props.some(t=>t.type==='hazard'&&Math.hypot(o.x-t.x,o.y-t.y,o.z-t.z)<t.radius))
  collect(g,o)
  assert.ok(s[o.kind+'s'].includes(o.id))
  if(!zone)assert.ok(s.players.every(p=>(o.kind==='spell'?p.slots:p.relics).includes(o.id)))
  count++
 }
 progress=clone(g.S)
 maxBytes=Math.max(maxBytes,JSON.stringify(s).length)
}
assert.equal(count,24)
assert.equal(progress.spells.length,19)
assert.equal(progress.relics.length,6)
assert.equal(relics.length,6)
{
 const g=create({...progress,zone:0},true)
 const [blade,caster]=g.s.players
 for(const o of finds(g.M)){
  place(blade,o)
  g.step(dt)
  assert.notEqual(blade.target,'find')
 }
 place(blade,g.M.start)
 g.step(dt,[{}, {cmd:'slot:1:18'}])
 assert.deepEqual(caster.slots,[0,18,2])
 assert.deepEqual(blade.slots,[0,1,2])
 assert.ok(g.configure(1,'slot:2:18'))
 assert.deepEqual(caster.slots,[0,2,18])
 g.step(dt,[{}, {cycle:true}])
 assert.equal(caster.slot,1)
 assert.ok(g.configure(1,'slot:1:-1'))
 assert.equal(caster.slot,0)
 assert.ok(g.configure(0,'charm:0:2'))
 assert.equal(blade.maxSp,121)
 assert.equal(caster.maxSp,97)
 const resumed=create(clone(g.S),true)
 assert.deepEqual(resumed.s.players[1].slots,caster.slots)
 assert.deepEqual(resumed.s.players[0].relics,blade.relics)
}

// No healing, refill, or loss of an irreplaceable last HP on class changes.
{
 const g=create({relics:[0],roles:[1,0]})
 const p=g.s.players[0]
 p.hp=1;p.sp=37;p.flasks=1;p.mp=19
 for(let n=0;n<12;n++){
  assert.ok(g.configure(0,'role:0'))
  assert.ok(g.configure(0,'role:1'))
  assert.deepEqual([p.hp,p.sp,p.flasks,p.mp],[1,37,1,19])
 }
 assert.ok(g.configure(0,'charm:0:0'))
 assert.equal(p.maxHp,128)
 assert.ok(g.configure(0,'charm:0:-1'))
 assert.equal(p.hp,1)
 p.hp=79
 for(let n=0;n<12;n++){
  g.configure(0,'charm:0:0')
  g.configure(0,'role:0')
  g.configure(0,'charm:0:-1')
  g.configure(0,'role:1')
  assert.equal(p.hp,79)
 }
 place(p,g.M.tiles[1])
 assert.equal(g.configure(0,'role:0'),false)
 assert.ok(!p.canRole&&p.canEquip)
 place(p,g.s.enemies[0],0,2)
 run(g,2)
 assert.ok(!g.configure(0,'charm:0:0'))
}

// Every entry has a distinct working effect. Start close to a live enemy
// for the mirror, cones, posture break, poison ticks and delayed explosion.
assert.equal(spells.length,19)
for(const [id,m] of spells.entries()){
 const g=mage(id),p=g.s.players[0],e=g.s.enemies[0]
 place(p,e,0,3.5)
 p.hp=70
 const events=run(g,225,{attack:true,lock:0})
 assert.equal(events.filter(e=>e.type==='magic'&&e.value===id).length,1,m.type)
 assert.ok(events.some(e=>e.type==='burst'&&e.value===id),m.type)
 if(m.power)assert.ok(e.hp<e.maxHp,m.type)
 if(m.cost)assert.ok(p.mp<p.maxMp,m.type)
 if(['ward','mirror','ferry'].includes(m.type))assert.ok(p.ward>0)
 if(m.type==='mirror')assert.ok(e.hp<e.maxHp)
 if(m.type==='mend'){assert.equal(p.flasks,2);assert.ok(p.hp>70)}
 if(m.type==='lotus')assert.equal(events.filter(e=>e.type==='burst').length,2)
 if(m.type==='venom')assert.ok(e.venom>0&&events.filter(e=>e.type==='hit').length>=3)
 if(m.type==='chord')assert.ok(events.some(e=>e.type==='break'))
 if(m.type==='slow'||m.type==='curse')assert.ok(e[m.type]>0)
 assert.ok([p.hp,p.sp,p.mp,p.cd,p.ward,e.hp].every(Number.isFinite))
}

// A running cast stays committed to its original spell when cycling. Its
// cooldown survives cycling and a blocked cast spends neither MP nor stamina.
{
 const g=mage(1),p=g.s.players[0]
 g.step(dt,[{attack:true}])
 run(g,55,{cycle:true})
 assert.equal(p.slot,0)
 assert.equal(p.mp,78)
 assert.ok(g.s.events.some(e=>e.type==='magic'&&e.value===1))
 run(g,1,{cycle:true})
 assert.ok(p.cd>0)
 const stamina=p.sp
 run(g,1,{attack:true})
 assert.ok(p.sp>=stamina&&p.mp===78&&p.casting<0)
 run(g,250)
 assert.ok(p.cd===0&&p.mp===p.maxMp)
 p.mp=0
 run(g,1,{attack:true})
 assert.ok(p.casting<0&&p.mp>=0)
}

// A closed gate blocks a locked bolt along the very same path that opens
// after the seal. Place both actors onto the real bridge slope.
for(const locked of [true,false]){
 const g=mage(0),{M,s}=g,p=s.players[0],e=s.enemies[0]
 const i=M.props.findIndex(o=>o.type==='door'),gate=M.props[i],t=M.tiles[gate.tile]
 s.props[i]=+!locked
 for(const [q,d] of [[p,-3],[e,3]]){
  place(q,t,t.axis==='x'?d:0,t.axis==='z'?d:0)
  q.y=t.y+t.dx*(q.x-t.x)+t.dz*(q.z-t.z)
 }
 assert.equal(clear(M,p,e,s.props),!locked)
 run(g,40,{attack:true,lock:0})
 assert.equal(e.hp===e.maxHp,locked)
}

// A guest can cast on the host, and the ordinary close-range revive and
// mage's dedicated melee/backstab input still work.
{
 const g=create({spells:[0,2,14],slots:[null,[0,2,14]],slot:[0,1]},true)
 const [p,q]=g.s.players
 run(g,55,{}, {attack:true})
 assert.ok(p.ward>0&&q.ward>0)
 p.hp=0;p.action='dead'
 run(g,85,{}, {cycle:true,attack:true})
 assert.equal(p.hp,Math.round(p.maxHp*.5))
 p.hp=0;p.action='dead'
 run(g,95,{}, {use:true})
 assert.equal(p.hp,Math.round(p.maxHp*.45))
 const e=g.s.enemies[0]
 place(q,e,-Math.sin(e.yaw)*1.6,-Math.cos(e.yaw)*1.6)
 q.yaw=e.yaw
 run(g,1,{}, {melee:true,yaw:q.yaw})
 assert.equal(q.action,'backstab')
 run(g,90)
 assert.ok(e.hp<=0)
 assert.ok(g.s.events.some(e=>e.type==='crit'&&e.who===1))
}
// Each coffer grants supplies once per seat. Owners spend separately, yet
// protection can be armed only once for the party, even on concurrent taps.
{
 const g=create(null,true)
 const chests=g.M.props.map((o,i)=>[i,o]).filter(([i,o])=>o.type==='chest')
 for(const [j,o] of chests){
  for(const p of g.s.players)place(p,o)
  g.step(dt,[{use:true},{use:true}])
  assert.ok(g.s.props[j])
 }
 const legacy=clone(g.S)
 delete legacy.packs
 const migrated=create(legacy,true)
 assert.deepEqual(migrated.S.packs,[[2,1,1],[2,1,1]])
 assert.deepEqual(g.S.packs,migrated.S.packs)
 const h=create(clone(migrated.S),true)
 const [p,q]=h.s.players
 assert.equal(h.configure(0,'use:0'),false)
 p.flasks--
 assert.ok(h.configure(0,'use:0'))
 assert.equal(p.flasks,p.maxFlasks)
 h.step(dt,[{cmd:'use:2'},{cmd:'use:2'}])
 assert.ok(h.s.votive)
 assert.deepEqual(p.pack,[1,1,0])
 assert.deepEqual(q.pack,[2,1,1])
 assert.ok(h.configure(1,'use:1'))
 assert.equal(h.configure(1,'use:1'),false)
 assert.ok(q.incense&&!p.incense)
 h.step(dt,[{use:true}])
 assert.equal(q.incense,false)
 const resumed=create(clone(h.S),true)
 assert.deepEqual(resumed.S.packs,[[1,1,0],[2,0,1]])
 assert.ok(resumed.s.votive)
 const e=resumed.s.enemies[0],cash=resumed.s.money
 for(const a of resumed.s.players){a.hp=1;place(a,e,0,1)}
 for(let i=0;i<1500&&!resumed.s.wipe;i++)resumed.step(dt)
 assert.ok(resumed.s.wipe>0)
 assert.equal(resumed.s.money,cash)
 assert.equal(resumed.s.votive,false)
}

console.log('Eclipsefall II passed.',count,'pickups,',spells.length,'spells. Largest sampled room snapshot',maxBytes,'characters.')
