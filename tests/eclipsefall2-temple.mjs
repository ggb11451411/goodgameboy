// Run with node tests/eclipsefall2-temple.mjs. No browser or live room needed.
import assert from 'node:assert/strict'
import {create} from '../eclipsefall2/sim.js'
import {level,move,obstructed,ground,clear} from '../eclipsefall2/levels.js'
import {spells,finds} from '../eclipsefall2/grimoire.js'
import {gear,BOSS,GUARD,CROW,BELL,rollPiece,protection} from '../eclipsefall2/harness.js'
const tick=(g,n=1,input=[])=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const press=(g,cmd,side=0)=>tick(g,1,side?[{},{[cmd]:true}]:[{[cmd]:true}])
const place=(o,x,y,z,yaw=Math.PI)=>Object.assign(o,{x,y,z,yaw})
const isolate=(g,keep)=>g.s.enemies.forEach(e=>{if(!keep.includes(e))e.hp=0})
const clone=o=>JSON.parse(JSON.stringify(o))
for(let n=0;n<spells.length;n++){
 const m=spells[n],g=create({roles:[1],spells:[n],slots:[[0,n,-1]],slot:[n?1:0]})
 const p=g.s.players[0]
 assert(m.cost>0&&m.len>=1.05)
 p.hp-=25;p.mp=m.cost-1
 press(g,'attack');tick(g,75)
 assert.equal(p.mp,m.cost-1)
 assert(!g.s.events.some(e=>e.type==='magic'))
 p.mp=m.cost;press(g,'attack');tick(g,Math.ceil(m.len*60)+2)
 assert.equal(p.mp,0,m.name[1])
 assert.equal(g.s.events.filter(e=>e.type==='magic').length,1)
 tick(g,120);assert.equal(p.mp,0)
}
{
 const g=create({roles:[1]}),p=g.s.players[0]
 press(g,'melee');assert.equal(p.action,'idle')
 tick(g,360,[{attack:true}]);assert(p.mp>=76,'no more than six releases in six seconds')
 console.log('Six seconds of held repeated taps:',(100-p.mp)/4,'casts')
 const q=create({roles:[1],spells:[1],slots:[[0,1,-1]]})
 press(q,'attack');press(q,'cycle');tick(q,50)
 assert.equal(q.s.players[0].mp,96,'switching spells cannot change committed cost')
}
{
 const g=create({roles:[1,1]},true),[p,q]=g.s.players
 assert(!g.configure(0,'blue:3'))
 press(g,'use');assert(p.camp)
 assert(g.configure(0,'blue:2'));assert.equal(p.maxRed,1)
 assert(!g.configure(0,'blue:4'))
 press(g,'use',1);assert(q.camp)
 assert(g.configure(1,'blue:3'));assert(q.selectedBlue)
 assert.equal(p.maxBlue,2)
 g.step(.02,[{cmd:'leave:0'},{cmd:'leave:0'}])
 p.hp=10;p.mp=10
 press(g,'swap');assert(p.selectedBlue);assert.equal(p.blueFlasks,2)
 press(g,'heal');tick(g,15);press(g,'swap');tick(g,42)
 assert.deepEqual([p.hp,p.mp,p.flasks,p.blueFlasks],[10,70,1,1])
 press(g,'heal');tick(g,56);assert.equal(p.hp,52);assert.equal(p.flasks,0)
 assert(g.configure(0,'role:0'));assert.equal(p.flasks,1);assert.equal(p.maxBlue,0)
 assert(g.configure(0,'role:1'));assert.equal(p.mp,70);assert.equal(p.blueFlasks,1)
 const saved=create(clone(g.S),true)
 assert.deepEqual(saved.s.players.map(o=>o.maxBlue),[2,3])
}
for(const [boss,variant,cutoff] of [[-1,0,.05],[0,0,.5],[1,1,.5],[2,0,.5]]){
 let counts=[0,0,0,0],j=0
 for(let i=0;i<10000;i++){
  let seq=[i/10000,(j%4+.5)/4],drop=rollPiece({boss,variant},0,()=>seq.shift())
  if(drop>=0){counts[drop%4]++;j++}
 }
 assert.equal(j,10000*cutoff)
 assert(counts.every(c=>c===j/4))
}
for(let boss of [-1,0,1,2]){
 const g=create(null,true,()=>.01),[p,q]=g.s.players,e=g.s.enemies.find(e=>e.boss===boss)
 isolate(g,[e]);e.hp=1
 place(e,0,0,0,0);place(p,0,0,1.5)
 press(g,'attack');tick(g,36)
 assert.equal(e.hp,0)
 assert.equal(g.s.loot.length,1)
 const id=g.s.loot[0].id
 assert.equal(id,boss<0?e.variant*4:(BOSS+boss)*4)
 assert.equal(create(clone(g.S),true).s.loot[0].id,id)
 press(g,'use');tick(g,5)
 assert(g.s.armory.includes(id));assert.equal(g.s.loot.length,0)
 assert(!g.configure(0,'armor:1:'+id))
 assert(!g.configure(0,'armor:0:999'))
 assert(g.configure(1,'armor:0:'+id));assert.equal(p.armor[0],-1)
 assert(g.configure(0,'armor:0:'+id));assert.equal(q.armor[0],id)
 const copy=create(clone(g.S),true)
 assert.deepEqual(copy.s.players.map(p=>p.armor[0]),[id,id])
 assert(g.configure(0,'armor:0:-1'));assert.equal(p.protection.def,0)
}
function duel(variant,mage=0,range=2,armor=[]){
 const g=create({roles:[mage],armory:armor,armor:[armor]})
 const p=g.s.players[0],e=g.s.enemies.find(e=>e.boss===-1&&e.variant===variant)
 const t=g.M.tiles[g.M.mobs[g.s.enemies.indexOf(e)].tile]
 isolate(g,[e]);place(p,t.x,t.y,t.z+range);place(e,t.x,t.y,t.z,0)
 return {g,p,e}
}
{
 let {g,p,e}=duel(GUARD)
 press(g,'attack');tick(g,22);assert.equal(e.hp,e.maxHp);assert(e.poise>0)
 ;({g,p,e}=duel(GUARD,1,6))
 press(g,'attack');tick(g,60);assert.equal(e.hp,e.maxHp);assert.equal(p.mp,96)
 ;({g,p,e}=duel(GUARD,0))
 place(p,e.x,e.y,e.z-1.6,0);press(g,'attack');assert.equal(p.action,'backstab')
 ;({g,p,e}=duel(CROW))
 press(g,'attack');tick(g,25);assert.equal(e.hp,e.maxHp);assert.equal(p.rear,-1)
 tick(g,69);assert(e.lift<.5)
 place(p,e.x,e.y,e.z+1.43);press(g,'attack');tick(g,23);assert(e.hp<e.maxHp)
 ;({g,p,e}=duel(CROW,1,7))
 press(g,'attack');tick(g,56);assert(e.hp<e.maxHp)
 ;({g,p,e}=duel(BELL,0,5))
 const ally=g.s.enemies.find(e=>e.boss===-1&&e.variant===0)
 place(ally,e.x+3,e.y,e.z);ally.hp=20;tick(g,117);assert(ally.hp>20)
}
{
 const bare=duel(0),set=[36,37,38,39],heavy=duel(0,0,2,set)
 for(const {g} of [bare,heavy])tick(g,182)
 assert(heavy.p.hp>bare.p.hp);assert(heavy.p.protection.penalty>0)
 assert.equal(gear.length,260)
 assert.equal(protection(set).load,heavy.p.protection.load)
}
{
 const m=level(0),open=m.props.map(()=>1),rooms=m.tiles.filter(t=>t.kind!=='bridge')
 assert.equal(rooms.length,40)
 assert.equal(m.fires.length,2)
 for(const o of [...m.props,...m.mobs,...m.duo,...m.fires,...m.bosses,...finds(m)]){
  assert(!obstructed(m,o.x,o.y,o.z,.32))
  assert(Math.abs(ground(m,o.x,o.y,o.z)-o.y)<.01)
 }
 for(const a of rooms)for(const id of a.next){
  const t=m.tiles[id],b=m.tiles[t.next.find(n=>n!==a.id)]
  const body={...a}
  move(m,body,b.x-a.x,b.z-a.z,open)
  assert(Math.hypot(body.x-b.x,body.y-b.y,body.z-b.z)<.1,'bridge '+a.id+' -> '+b.id)
  if(t.door>=0)assert(!clear(m,a,b,[]))
 }
 const reachable=(red,white,boss)=>{
  const seen=new Set([0]),stack=[0]
  while(stack.length){
   const from=stack.pop()
   for(const k of m.tiles[from].next){
    const t=m.tiles[k],door=m.props[t.door]
    if(seen.has(k)||door&&(door.need===-1&&t.next[0]!==from||door.need===3&&!red||door.need===4&&!white||door.need===0&&!boss||door.need===2))continue
    stack.push(k);seen.add(k)
   }
  }
  return seen
 }
 const [red,white]=m.props.filter(o=>o.type==='lever').map(o=>o.tile)
 const [a,b]=m.bosses.map(o=>o.tile)
 assert(reachable(false,false,false).has(red))
 assert(!reachable(false,false,false).has(a))
 assert(reachable(true,false,false).has(a))
 assert(!reachable(true,false,false).has(white))
 assert(reachable(true,false,true).has(white))
 assert(!reachable(true,false,true).has(b))
 assert(reachable(true,true,true).has(b))
 for(let j=0;j<2;j++){
  const g=create(),p=g.s.players[0],f=g.M.fires[j]
  place(p,f.x,f.y,f.z);press(g,'use');assert.equal(g.s.anchor,j+3)
  const copy=create(clone(g.S),true)
  for(const q of copy.s.players){
   assert(Math.hypot(q.x-f.x,q.z-f.z)<2)
   assert(!m.props.some(o=>o.type==='hazard'&&Math.hypot(q.x-o.x,q.y-o.y,q.z-o.z)<o.radius+.4))
  }
 }
 console.log('Walked every bridge in both directions, verified seals, boss gates and both new fires')
}
{
 const m=level(0)
 for(const spot of [m.blocks[1],{x:1200,y:0,z:0},m.tiles[4]]){
  const {x,y,z}=spot,g=create({lost:{zone:0,x,y,z,money:453}})
  const {lost}=g.s
  assert.equal(lost.money,453)
  assert.equal(lost.x,spot===m.tiles[4]?x:m.start.x)
  assert.equal(lost.z,spot===m.tiles[4]?z:m.start.z)
 }
 const g=create({roles:[1,1]},true),[p,q]=g.s.players
 isolate(g,[])
 const lever=g.M.props.find(o=>o.type==='lever')
 place(p,lever.x,lever.y,lever.z)
 p.blueFlasks=q.blueFlasks=0
 press(g,'use');tick(g,6)
 assert.equal(p.blueFlasks,1);assert.equal(q.blueFlasks,1)
 p.blueFlasks=0;press(g,'use');tick(g,6);assert.equal(p.blueFlasks,0)
}
for(let zone=0;zone<18;zone++){
 for(let duo of [false,true]){
  const g=create({zone},duo)
  tick(g,5)
  assert(g.s.enemies.every(e=>Number.isFinite(e.hp)&&Number.isFinite(e.y)))
  assert(JSON.stringify(g.s).length<45000)
  assert(g.s.enemies.some(e=>e.boss<0&&e.variant===CROW))
 }
}
console.log('All Eclipsefall II temple checks passed')
