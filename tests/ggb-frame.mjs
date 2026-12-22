// node tests/ggb-frame.mjs
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const env = {window:{}, document:{hidden:false}}
runInNewContext(readFileSync(new URL('../ggb-frame.js',import.meta.url),'utf8'),env)
const budget=env.window.GGBFrameBudget()
function feed(count,dt) {
  for(let i=0;i<count;i++) {
    const before=budget.scale
    assert.equal(budget.sample(dt),before!==budget.scale)
  }
}
feed(1800,1/120)
feed(1440,1/60)
feed(2,.09)
feed(120,1/60)
assert.equal(budget.scale,1)
// A slow encounter long after the first 360 frames must still adapt.
feed(60,1/30)
assert.equal(budget.level,1)
feed(30,1/60)
assert.equal(budget.level,1)
feed(400,1/30)
assert.equal(budget.level,4)
assert.equal(budget.scale,.58)
feed(80,1/60)
assert.equal(budget.level,4)
feed(1800,1/60)
assert.equal(budget.level,0)
env.document.hidden=true
feed(900,.05)
env.document.hidden=false
feed(30,1)
assert.equal(budget.scale,1)
feed(50,.04)
assert.ok(budget.scale<1)
budget.reset()
assert.equal(budget.scale,1)
for(const game of ['eclipsefall','eclipsefall2','iron-vow','ashen-couriers','orbit-feast','skyrail']){
  const html=readFileSync(new URL('../'+game+'/index.html',import.meta.url),'utf8')
  assert.equal(html.split('/ggb-frame.js?').length,2,game)
}
console.log('Passed: stable 60/120 Hz, spikes, late slowdown, floor, recovery, background, reset and six entry points.')
