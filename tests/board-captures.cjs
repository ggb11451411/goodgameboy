// Run with node tests/board-captures.cjs. Exercise the game scripts without a browser or live rooms.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const elements={},storage=new Map()
const ctx=vm.createContext({
 window:{scrollTo(){}},URL,location:new URL('https://example.test/fun/?ggbLang=en'),performance,
 addEventListener(){},requestAnimationFrame(){},cancelAnimationFrame(){},clearTimeout,setTimeout(){},
 document:{addEventListener(){},getElementById(k){return elements[k]??={dataset:{},addEventListener(){},showModal(){}}}},
 sessionStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)}
})
const run=code=>vm.runInContext(code,ctx)
for(const file of ['list','core','board','net']){
 run(fs.readFileSync(path.join(__dirname,'../fun',file+'.js'),'utf8'))
}
function start(game){
 run(`room=null;id='${game}';G=games[id];S={turn:0,score:[0,0],end:null};mode='local';G.init();refresh()`)
}
const state=()=>JSON.parse(run('JSON.stringify(S)'))
const play=(...moves)=>moves.forEach(move=>run(`dispatch('${move}')`))
const rows=()=>elements.stage.innerHTML.split(/<div class="board /)[0]
const captures=seat=>run('captureRow('+seat+')')
function asGuest(){
 run("S=JSON.parse(JSON.stringify(safeState()));room={host:false};mode='net';refresh()")
 assert.match(rows(),/data-seat="0"/)
 assert(run('safeSnapshot(S)'))
}

start('chess')
assert.match(rows(),/data-seat="1"/)
play('52:36','11:27','36','36:35') // Select, then try an illegal move.
assert.deepEqual(state().trophies,[[],[]])
play('27','3:27')
assert.deepEqual(state().trophies,[[-1],[1]])
assert.match(captures(0),/Black Pawn × 1/)
assert.match(captures(1),/White Pawn × 1/)
run('checkpoint();S=null;restoreGame()')
assert.deepEqual(state().trophies,[[-1],[1]])
asGuest()
assert.match(rows(),/Black Pawn × 1/)
assert.match(elements.stage.innerHTML,/data-val="63"/)
run("room=null;match('local')")
assert.deepEqual(state().trophies,[[],[]])
assert.doesNotMatch(elements.stage.innerHTML,/class="capture-set"/)

play('52:36','8:16','36:28','11:27','28:19') // e5 takes d6 en passant
assert.deepEqual(state().trophies,[[-1],[]])
assert.equal(state().a[27],0)
start('chess')
play('48:40','12:28','40:32','28:36','51:35','36:43')
assert.deepEqual(state().trophies,[[],[1]])
start('chess')
play('52:36','12:28','62:45','1:18','61:34','6:21','60:62')
assert.equal(state().notation,'O-O')
assert.deepEqual(state().trophies,[[],[]])

start('chess')
run('S.a.fill(0);S.a[9]=1;S.a[0]=-4;S.a[2]=-4;S.a[7]=-6;S.a[60]=6')
play('9:0')
assert.deepEqual(state().trophies,[[],[]])
assert.match(elements.stage.innerHTML,/class="promote"/)
play('p2','2:0')
assert.deepEqual(state().trophies,[[-4],[2]]) // Capture the promoted knight, not a pawn.
assert.match(captures(1),/White Knight × 1/)

start('jump')
run('S.a.fill(0);S.a[42]=1;S.a[35]=-2;S.a[21]=-1')
play('42:28')
assert.equal(state().lock,28)
assert.match(captures(0),/Black king × 1/)
play('28:14')
assert.deepEqual(state().trophies,[[-2,-1],[]])
assert.deepEqual(state().score,[2,0])
assert.match(elements.sheet.innerHTML,/Black checker × 1/)
assert.match(elements.sheet.innerHTML,/Black king × 1/)
start('jump')
run('delete S.trophies;S.score[0]=3')
assert.match(captures(0),/Black checker × 3/)

start('go')
play(9,0,10,1,2)
assert.deepEqual(state().score,[2,0])
assert.match(captures(0),/White stone × 2/)
play('pass','pass')
assert.deepEqual(state().score,[81,5.5])
assert.match(elements.sheet.innerHTML,/White stone × 2/)
asGuest()
assert.match(captures(0),/White stone × 2/)
assert.doesNotMatch(captures(1),/class="capture-set"/)
start('five')
assert.doesNotMatch(elements.stage.innerHTML,/capture-row/)
assert.match(elements.score.innerHTML,/class="bar"/)
console.log('Captures OK: chess, checkers, Go, saves, guest view, rematch and non-capturing boards')
