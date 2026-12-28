// Run with node tests/echo-twelve.cjs. No browser or package install required.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const scripts=['engine','chambers'].map(n=>fs.readFileSync(path.join(__dirname,'../echo-twelve',n+'.js'),'utf8'))
const {ET,rooms}=vm.runInNewContext(scripts.join('\n')+'\n;({ET,rooms})')
// One string per room. Spaces seal a recording. w waits 2s, h steps off
// the switch, and l/r identify the two receivers before transformations.
const recipes=['1 E','1 E','1 2 E','1 2 E','1 2 E','+OE','1 +OE','+l+rE','1 +O2 E','1 +l+rE','1 E','1 +OE','1 E','1 2 E','w1 E','+O1 E','1 2wh E','1 +O2 E','1 +O2 E','+l1wh +r2 E']
let tests=0,errors=0
for(let [i,l] of rooms.entries()){
  assert(l.map.split('/').length===9&&l.map.split('/').every(r=>r.length===9),i+' size')
  for(let rt=0;rt<8;rt++){
    let g=new ET.Session(l,rt),base=new ET.Session(l),loops=recipes[i].split(' '),times=[]
    try{
      assert(g.spots('S').length===1&&g.spots('E').length===1)
      for(let loop of loops){
        for(const x of loop){
          if(x==='w'){g.startClock();for(let frame=0;frame<120;frame++)g.tick();continue}
          let id=x==='h'?(i===16?20:1):'lr'.includes(x)?base.spots('O')['lr'.indexOf(x)]:base.map.indexOf(x)
          let idx=ET.transformMap('.'.repeat(id)+'X'+'.'.repeat(80-id),rt).indexOf('X')
          assert(g.tap(idx),'no route from '+g.p+' to '+x+' at '+idx)
          while(g.active&&(g.path.length||g.moving))g.tick()
          assert(g.p===idx,'stuck at '+g.p+' going to '+idx+' '+x+' time '+g.t+' queued '+g.path.join(' '))
          for(let frame=0;frame<17;frame++)g.tick()
        }
        times.push(g.t/60)
        if(!loop.endsWith('E'))assert(g.record())
      }
      assert.equal(g.status,'won');assert.equal(g.attempt,l.par)
      if(!rt)console.log(i+1,l.name[1],times.map(x=>x.toFixed(1)).join(' / '))
      tests++
    }catch(e){console.log('FAIL',i+1,'R',rt,e.message,l.map);errors++;break}
  }
}
console.log(tests,'scenarios passed,',errors,'failures')
if(errors)process.exit(1)

assert.equal(tests,160)
const s=new ET.Session(rooms[0])
assert.equal(s.tap(s.map.indexOf('E')),false)
for(let i=0;i<3;i++){
  s.tap(s.start)
  for(let t=0;t<ET.LIMIT;t++)s.tick()
  assert.equal(s.status,i===2?'over':'cycle')
  if(i<2)assert(s.record())
}
s.reset()
assert.equal(s.attempt,3)
assert.equal(s.t,0)
s.undo()
assert.equal(s.attempt,2)
for(let n=0;n<365;n++){
  const d=ET.daily(new Date(Date.UTC(2026,0,1+n)).toISOString().slice(0,10))
  assert(d.index>=6&&d.index<rooms.length)
  assert(d.transform>=0&&d.transform<8)
}
