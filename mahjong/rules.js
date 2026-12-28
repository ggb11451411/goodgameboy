// 四川麻将 · 血战到底. Only view() crosses the room boundary.
// Tiles 0…8 are 万, 9…17 筒, 18…26 条. Seats go clockwise in index order.
const seats = [0,1,2,3], suits = [0,1,2], winds = '东南西北', kinds = '万筒条'
const suit = t => Math.floor(t/9)
const tileName = t => '一二三四五六七八九'[t%9] + kinds[suit(t)]
const sort = hand => hand.sort((a,b) => a-b)
const count = (hand,t) => hand.reduce((n,x) => n+(x===t),0)
function freq(hand) {
  const a = Array(27).fill(0)
  for (const t of hand) ++a[t]
  return a
}
const remove = (hand,t) => hand.splice(hand.indexOf(t),1)
const active = g => seats.filter(i => !g.players[i].win)
const unanswered = () => [null,null,null,null]
function announce(g,type,seat,text,tile) {
  g.last = {type,seat,text}
  if (tile != null) g.last.tile = tile
  g.log.push(text)
}
function pick(n) {
  const api = globalThis.crypto
  const r = api?.getRandomValues ? api.getRandomValues(new Uint32Array(1))[0] / 4294967296 : Math.random()
  return Math.floor(r*n)
}
export function create({dealer=0,round=1,scores=[0,0,0,0]}={}) {
  const wall = Array.from({length:108},(_,i) => i%27)
  for (let k=wall.length-1;k>0;k--) {
    const j = pick(k+1)
    ;[wall[k],wall[j]] = [wall[j],wall[k]]
  }
  const players = seats.map(i => ({
    hand:sort(wall.splice(0,13)), discards:[], melds:[], score:scores[i], delta:0,
    lack:-1, win:null, passed:false
  }))
  const g = {seq:0,round,dealer,turn:dealer,players,wall,phase:'exchange',
    answers:unanswered(),direction:0,incoming:[[],[],[],[]],drawn:null,
    offer:null,afterKong:false,ledger:[],last:null,log:[],reason:''}
  announce(g,'start',dealer,winds[dealer]+'家坐庄 · 换三张')
  return g
}

// For the leftmost nonempty rank, the only legal groups starting there
// are a triple or a run. Try both: greedy triplet removal loses some hands.
function groups(a,j=0) {
  while (j<27 && !a[j]) ++j
  if (j===27) return true
  if (a[j]>=3) {
    a[j]-=3
    const ok=groups(a,j)
    a[j]+=3
    if (ok) return true
  }
  if (j%9<7 && a[j+1] && a[j+2]) {
    --a[j]; --a[j+1]; --a[j+2]
    const ok=groups(a,j)
    ++a[j]; ++a[j+1]; ++a[j+2]
    if (ok) return true
  }
  return false
}
function scoreHand(p,hand,extras=[]) {
  if (hand.length!==14-p.melds.length*3 || hand.some(t=>suit(t)===p.lack)) return null
  const a=freq(hand)
  const seven=!p.melds.length && a.every(n=>n%2===0)
  const triples=a.every(n=>n===0||n===3||n===2) && a.filter(n=>n===2).length===1
  if (!seven && !triples) {
    let ok=false
    for (let t=0;!ok && t<27;++t) {
      if (a[t]<2) continue
      a[t]-=2
      ok=groups(a)
      a[t]+=2
    }
    if (!ok) return null
  }
  for (const m of p.melds) a[m.tile]+=m.type==='peng'?3:4
  if (a.some(n=>n>4)) return null
  const tags=[seven?'七对':triples?'碰碰胡':'平胡']
  let fan=seven?2:triples?1:0
  if (a.every((n,t)=>!n || suit(t)===suit(hand[0]))) {tags.push('清一色'); fan+=2}
  if (p.melds.length===4) {tags.push('金钩钓'); ++fan}
  const roots=a.filter(n=>n===4).length
  if (roots) {tags.push(roots+'根'); fan+=roots}
  tags.push(...extras)
  fan=Math.min(4,fan+extras.length)
  return {tags,fan,unit:2**fan}
}
function winningTiles(p,hand) {
  const wins=[]
  if (hand.length!==13-p.melds.length*3 || hand.some(t=>suit(t)===p.lack)) return wins
  for (let t=0;t<27;++t) {
    if (suit(t)===p.lack) continue
    const s=scoreHand(p,[...hand,t])
    if (s) wins.push({tile:t,...s})
  }
  return wins
}
export function waits(v,tile) {
  const p=v.players[v.me]
  if (p.lack<0 || p.win) return []
  const hand=p.hand.slice()
  if (tile!=null) {
    if (!hand.includes(tile)) return []
    remove(hand,tile)
  }
  return winningTiles(p,hand).map(w=>w.tile)
}

function claims(g,i) {
  const p=g.players[i], {from,tile,rob}=g.offer
  if (p.win || i===from || suit(tile)===p.lack) return []
  const out=[]
  if (!p.passed && scoreHand(p,[...p.hand,tile])) out.push({type:'hu',tile})
  if (!rob && g.wall.length) {
    const n=count(p.hand,tile)
    if (n===3) out.push({type:'gang',tile})
    if (n>=2) out.push({type:'peng',tile})
  }
  if (out.length) out.push({type:'pass',tile})
  return out
}
function legal(g,i) {
  const p=g.players[i]
  if (!p || p.win || g.answers[i] || g.phase==='over') return []
  if (g.phase==='exchange') return [{type:'exchange'}]
  if (g.phase==='lack') return suits.map(suit=>({type:'lack',suit}))
  if (g.phase==='claim') return claims(g,i)
  if (g.turn!==i) return []
  const out=[], unique=[...new Set(p.hand)]
  if (g.drawn!=null) {
    if (scoreHand(p,p.hand)) out.push({type:'hu',tile:g.drawn})
    if (g.wall.length) {
      for (const tile of unique) {
        if (suit(tile)===p.lack) continue
        if (count(p.hand,tile)===4) out.push({type:'an',tile})
        if (p.melds.some(m=>m.tile===tile && m.type==='peng')) out.push({type:'bu',tile})
      }
    }
  }
  const forced=unique.some(t=>suit(t)===p.lack)
  for (const tile of unique) {
    if (!forced || suit(tile)===p.lack) out.push({type:'discard',tile})
  }
  return out
}
export function pending(g) {
  if (g.phase==='over') return []
  if (g.phase==='play') return [g.turn]
  return seats.filter(i=>!g.answers[i] && (g.phase!=='claim' || claims(g,i).length))
}
export function view(g,me) {
  if (!seats.includes(me)) throw new Error('座位无效')
  const {round,dealer,turn,phase,seq,reason,direction}=g
  const players=g.players.map((p,i)=>{
    const show=phase==='over' || i===me || !!p.win
    return {
      hand:show?p.hand.slice():null,count:p.hand.length,
      melds:p.melds.map(m=>({...m})),discards:p.discards.slice(),
      lack:p.lack,score:p.score,delta:p.delta,ready:!!g.answers[i],
      win:p.win?{...p.win,tags:p.win.tags.slice()}:null
    }
  })
  return {me,round,dealer,turn,phase,seq,reason,direction,players,
    left:g.wall.length,drawn:phase==='play' && turn===me?g.drawn:null,
    incoming:phase==='lack'?g.incoming[me].slice():[],
    offer:g.offer?{...g.offer}:null,actions:legal(g,me),
    last:g.last?{...g.last}:null,log:g.log.slice()}
}

function pay(g,from,to,amount) {
  const a=g.players[from],b=g.players[to]
  a.score-=amount; a.delta-=amount
  b.score+=amount; b.delta+=amount
}
function finish(g,reason) {
  g.phase='over'; g.drawn=null; g.offer=null; g.answers=unanswered()
  g.reason=reason
  announce(g,'over',g.turn,reason)
}
function settleDraw(g) {
  const remaining=active(g), pigs=[], ready=[], cold=[]
  for (const i of remaining) {
    const p=g.players[i]
    if (p.hand.some(t=>suit(t)===p.lack)) {pigs.push(i); continue}
    const w=winningTiles(p,p.hand)
    if (w.length) ready.push({i,max:Math.max(...w.map(x=>x.unit))})
    else cold.push(i)
  }
  for (const {from,to,amount} of g.ledger) {
    if (!cold.includes(to) && !pigs.includes(to)) continue
    pay(g,to,from,amount)
    g.log.push(winds[to]+'家退杠分给'+winds[from]+'家 '+amount)
  }
  for (const i of pigs) {
    const others=seats.filter(j=>!pigs.includes(j))
    for (const j of others) pay(g,i,j,16)
    g.log.push(winds[i]+'家花猪，赔付 '+16*others.length)
  }
  for (const {i,max} of ready) {
    for (const j of cold) pay(g,j,i,max)
    g.log.push(winds[i]+'家听牌 · 查大叫 +'+max*cold.length)
  }
  finish(g,'牌墙摸完 · 流局')
}
function draw(g,i,afterKong=false) {
  if (!g.wall.length) {settleDraw(g); return}
  g.turn=i; g.phase='play'; g.afterKong=afterKong
  g.drawn=afterKong?g.wall.shift():g.wall.pop()
  const p=g.players[i]
  p.hand.push(g.drawn); sort(p.hand); p.passed=false
}
function drawNext(g,after) {
  if (active(g).length<=1) {finish(g,'三家已胡 · 血战结束'); return}
  let i=(after+1)%4
  while (g.players[i].win) i=(i+1)%4
  draw(g,i)
}
function win(g,i,tile,from,rob=false) {
  const p=g.players[i], self=from===i
  const extra=[]
  if (self) extra.push('自摸')
  if (rob) extra.push('抢杠胡')
  else if (g.afterKong) extra.push(self?'杠上花':'杠上炮')
  if (!g.wall.length) extra.push('海底')
  const {tags,fan,unit}=scoreHand(p,self?p.hand:[...p.hand,tile],extra)
  const payers=self?active(g).filter(j=>j!==i):[from]
  const points=unit*payers.length
  for (const j of payers) pay(g,j,i,unit)
  p.win={from,tile,order:5-active(g).length,points,tags,fan}
  const source=self?'自摸':(rob?'抢杠胡':'胡')+'（'+winds[from]+'家）'
  announce(g,'hu',i,winds[i]+'家'+source+tileName(tile)+' · '+tags.join(' ')+' +'+points,tile)
}
function kong(g,i,type,tile,from) {
  const p=g.players[i],n={an:4,gang:3,bu:1}[type]
  for (let k=0;k<n;k++) remove(p.hand,tile)
  if (type==='bu') p.melds.find(m=>m.tile===tile && m.type==='peng').type='bu'
  else p.melds.push({type,tile,from})
  const payers=type==='gang'?[from]:active(g).filter(j=>j!==i)
  const amount=type==='bu'?1:2
  for (const j of payers) {
    pay(g,j,i,amount)
    g.ledger.push({from:j,to:i,amount})
  }
  const name={gang:'直杠',an:'暗杠',bu:'补杠'}[type]
  announce(g,type,i,winds[i]+'家'+name+tileName(tile)+' +'+amount*payers.length,tile)
  draw(g,i,true)
}
function resolve(g) {
  const {tile,from,rob}=g.offer, answers=g.answers
  const order=[1,2,3].map(k=>(from+k)%4)
  const winners=order.filter(i=>answers[i]?.type==='hu')
  for (const i of order) {
    if (answers[i] && answers[i].type!=='hu' && claims(g,i).some(a=>a.type==='hu')) g.players[i].passed=true
  }
  g.offer=null; g.answers=unanswered()
  if (winners.length) {
    if (rob) {
      remove(g.players[from].hand,tile)
      g.players[from].discards.push(tile)
    }
    for (const i of winners) win(g,i,tile,from,rob)
    drawNext(g,winners.length===1?winners[0]:from)
  } else if (rob) kong(g,from,'bu',tile,from)
  else {
    const i=order.find(j=>answers[j]?.type==='gang'||answers[j]?.type==='peng')
    if (i==null) {drawNext(g,from); return}
    g.players[from].discards.pop()
    if (answers[i].type==='gang') {kong(g,i,'gang',tile,from); return}
    const p=g.players[i]
    remove(p.hand,tile); remove(p.hand,tile)
    p.melds.push({type:'peng',tile,from})
    g.phase='play'; g.turn=i; g.drawn=null; g.afterKong=false
    announce(g,'peng',i,winds[i]+'家碰'+tileName(tile),tile)
  }
}
function exchange(g) {
  g.direction=1+pick(3)
  for (const i of seats) {
    const a=g.answers[i].tiles
    for (const t of a) remove(g.players[i].hand,t)
    g.incoming[(i+g.direction)%4]=a
  }
  for (const i of seats) {
    g.players[i].hand.push(...g.incoming[i]); sort(g.players[i].hand)
  }
  g.answers=unanswered(); g.phase='lack'
  announce(g,'exchange',g.dealer,'换给'+['','下家','对家','上家'][g.direction]+' · 请选择定缺')
}
function validate(g,i,a) {
  if (!seats.includes(i) || !a || typeof a!=='object') throw new Error('无效操作')
  const option=legal(g,i).find(b=>b.type===a.type && b.tile===a.tile && b.suit===a.suit)
  if (!option) throw new Error('当前不能这样出牌')
  if (option.type==='exchange') {
    if (!Array.isArray(a.tiles) || a.tiles.length!==3) throw new Error('请选择三张牌')
    const copy=g.players[i].hand.slice()
    for (const t of a.tiles) {
      if (!copy.includes(t) || suit(t)!==suit(a.tiles[0])) throw new Error('请选择同一花色的三张手牌')
      remove(copy,t)
    }
    option.tiles=sort(a.tiles.slice())
  }
  return option
}
export function step(g,i,action) {
  const a=validate(g,i,action), p=g.players[i]
  ++g.seq
  if (g.phase!=='play') {
    g.answers[i]=a
    if (pending(g).length) return g
    if (g.phase==='exchange') exchange(g)
    else if (g.phase==='lack') {
      for (const j of seats) g.players[j].lack=g.answers[j].suit
      g.answers=unanswered()
      announce(g,'lack',g.dealer,'定缺完成 · '+winds[g.dealer]+'家先出牌')
      draw(g,g.dealer)
    } else resolve(g)
    return g
  }
  const {type,tile}=a
  if (type==='hu') {
    win(g,i,tile,i)
    drawNext(g,i)
  } else if (type==='an') kong(g,i,type,tile,i)
  else {
    if (type==='discard') {
      remove(p.hand,tile); p.discards.push(tile)
      announce(g,'discard',i,winds[i]+'家打出'+tileName(tile),tile)
    } else announce(g,'bu',i,winds[i]+'家尝试补杠'+tileName(tile),tile)
    g.offer={from:i,tile,rob:type==='bu'}; g.drawn=null; g.phase='claim'
    if (!pending(g).length) resolve(g)
  }
  return g
}

// The adviser sees only the same public information as the player. Rank
// candidates by shanten, then improve the number of unseen useful tiles.
// A suit pattern holds [melds, pairs + two-tile runs, hasPair].
const suitCache=new Map()
function shapes(a,start) {
  let key=0
  for (let k=start;k<start+9;++k) key=key*5+a[k]
  const known=suitCache.get(key)
  if (known) return known
  if (!key) return [[0,0,0]]
  let i=start
  while (!a[i]) ++i
  const best=[]
  function add(m,u,h) {
    for (const [x,y,z] of shapes(a,start)) {
      const entry=[x+m,y+u,z||h], k=2*entry[0]+entry[2]
      if (!best[k] || best[k][1]<entry[1]) best[k]=entry
    }
  }
  --a[i]; add(0,0,0)
  if (a[i] && a[i]!==3) {--a[i]; add(0,1,1); ++a[i]}
  if (a[i]>=2) {a[i]-=2; add(1,0,0); a[i]+=2}
  const next=i-start<8 && a[i+1], far=i-start<7 && a[i+2]
  if (next) {--a[i+1]; add(0,1,0); ++a[i+1]}
  if (far) {--a[i+2]; add(0,1,0); ++a[i+2]}
  if (next && far) {
    --a[i+1]; --a[i+2]; add(1,0,0); ++a[i+1]; ++a[i+2]
  }
  ++a[i]
  const out=best.filter(Boolean)
  if (suitCache.size>=8192) suitCache.clear()
  suitCache.set(key,out)
  return out
}
function distance(a,lack,open) {
  // Only two suits are useful after declaring the missing suit.
  const s1=shapes(a,(lack+1)%3*9), s2=shapes(a,(lack+2)%3*9)
  let d=8
  if (!open) {
    d=6
    for (let t=0;t<27;++t) if (suit(t)!==lack) d-=a[t]>>1
  }
  for (const x of s1) for (const y of s2) {
    const m=open+x[0]+y[0], h=x[2]||y[2]
    const partial=Math.min(4-m,x[1]+y[1]-h)
    d=Math.min(d,8-2*m-h-partial)
  }
  return d
}
function visible(v) {
  const seen=Array(27).fill(0)
  for (const p of v.players) {
    if (p.hand) for (const t of p.hand) ++seen[t]
    for (const t of p.discards) ++seen[t]
    for (const m of p.melds) seen[m.tile]+=m.type==='peng'?3:4
  }
  return seen
}
function isolated(a,t) {
  let cost=a[t]>1?(a[t]>2?9:6):0
  for (const d of [-2,-1,1,2]) {
    if (suit(t+d)===suit(t) && a[t+d]) cost+=Math.abs(d)===1?2:1
  }
  return Math.abs(t%9-4)-cost
}
function discardChoice(v,options) {
  const p=v.players[v.me], a=freq(p.hand), seen=visible(v)
  const open=p.melds.length
  let best=-Infinity, choice
  for (const option of options) {
    const t=option.tile
    let value=isolated(a,t)
    if (suit(t)!==p.lack) {
      --a[t]
      const d=distance(a,p.lack,open)
      let useful=0
      for (let k=0;k<27;++k) {
        if (seen[k]>=4 || suit(k)===p.lack) continue
        ++a[k]
        if (distance(a,p.lack,open)<d) useful+=4-seen[k]
        --a[k]
      }
      ++a[t]
      value+=useful*4-d*500
    }
    value+=seen[t]
    if (v.left<18) {
      for (const q of v.players) {
        if (q!==p && !q.win && (q.lack===suit(t)||q.discards.includes(t))) value+=3
      }
    }
    if (value>best) {best=value; choice=option}
  }
  return choice
}
export function hint(v) {
  if (!v.actions.length) return null
  const p=v.players[v.me], a=freq(p.hand)
  if (v.phase==='exchange') {
    const candidates=suits.map(s=>p.hand.filter(t=>suit(t)===s)).filter(h=>h.length>=3)
    const h=candidates.sort((x,y)=>x.length-y.length)[0]
    return {type:'exchange',tiles:sort(h.sort((x,y)=>isolated(a,y)-isolated(a,x)).slice(0,3))}
  }
  if (v.phase==='lack') {
    const rank=s=>distance(a,s,0)*6+p.hand.filter(t=>suit(t)===s).length
    return v.actions.slice().sort((x,y)=>rank(x.suit)-rank(y.suit))[0]
  }
  const find=type=>v.actions.find(a=>a.type===type)
  const hu=find('hu')
  if (hu) return hu
  const open=p.melds.length, d=distance(a,p.lack,open)
  for (const action of v.actions) {
    const {type,tile}=action
    if (type!=='an' && type!=='bu' && type!=='gang' && type!=='peng') continue
    const post=a.slice()
    post[tile]-={an:4,bu:1,gang:3,peng:2}[type]
    const next=distance(post,p.lack,open+(type==='bu'?0:1))
    if (type==='peng') {
      if (next<d && d>0) return action
    } else if (next<=d || d>1) return action
  }
  return find('pass') || discardChoice(v,v.actions.filter(a=>a.type==='discard'))
}
export const botAction=(g,i)=>hint(view(g,i))
