// Run with node tests/chess-result-locale.cjs. Old peers send translated text.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const ctx={window:{}}
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../fun/locale.js'),'utf8'),ctx)
const {GGBPlayText:label,GGBPlayResult:result}=ctx.window
const codes=['en','zh','es','pt','fr','de','ja','ko']
const reasons=[
 ['无子可动，逼和','Stalemate'],
 ['将死','Checkmate'],
 ['子力不足','Insufficient material'],
 ['五十回合未推进','Fifty moves without progress'],
 ['三次重复局面','Threefold repetition']
]
for(const reason of reasons){
 for(const guest of codes){
  const own=label(guest,...reason)
  const expected=result(guest,'chess',own)
  if(reason[1]==='Stalemate'){
   assert.notEqual(expected,own)
   assert.ok(expected.includes(guest==='zh'?'逼和':own))
  }else assert.equal(expected,own)
  for(const host of codes){
   const wire=label(host,...reason)
   assert.equal(result(guest,'chess',wire),expected)
   assert.equal(result(guest,'go',wire),wire)
  }
 }
}
assert.match(result('en','chess','无子可动，逼和'),/no legal move.*not in check/)
assert.match(result('zh','chess','Stalemate'),/没有任何合法走法.*没有被将军/)
assert.equal(result('en','chess','custom'),'custom')
console.log('Chess result messages passed for all 8×8 host and player language pairs.')
