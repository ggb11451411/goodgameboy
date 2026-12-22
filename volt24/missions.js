// Volt 24 · each room teaches a family of optional bonuses.
// Select the objective *from* a legal route, never impose one on a random hand.
(() => {
  'use strict'
  const rooms = [
    ['金阶','Gilt Stairs'], ['镜廊','Mirror Hall'], ['双月','Twin Moons'],
    ['钟楼','Bell Tower'], ['绯幕','Velvet'], ['青焰','Blue Flame'],
    ['黑曜','Obsidian'], ['回声','Echo'], ['星轨','Starfall'],
    ['高塔','Spire'], ['午夜','Midnight'], ['天穹','Zenith']
  ]
  const themes = [
    ['选对符号','Choose an operator'], ['重复与变化','Repeats & variety'], ['两两配对','Pair the cards'],
    ['分步命中','Step by step'], ['避开禁用符号','Skip a symbol'], ['奇偶变奏','Odd & even'],
    ['突破 24','Cross 24'], ['符号回响','Echo a symbol'], ['追踪数字','Chase a number'],
    ['步步攀升','High numbers'], ['双重条件','Two conditions'], ['三步连奏','Three moves']
  ]
  const plan = [
    ['end','first','use','bookends'],
    ['twice','different','repeat','types'],
    ['pair','firstValue','pairEnd','pairPoint'],
    ['first','middle','secondValue','bookends'],
    ['skip','different','skip','skipEnd'],
    ['firstParity','even','secondParity','parity'],
    ['over','middle','under','overEnd'],
    ['repeat','twice','outer','sameStart'],
    ['point','firstValue','secondValue','pointEnd'],
    ['over','peak','climb','peakEnd'],
    ['pairEnd','skipEnd','overEnd','pointEnd'],
    ['types','peakEnd','parity','sequence']
  ]
  const signs = ['+','−','×','÷']
  const merges = (xs,i,j,v) => {
    const rest = xs.slice()
    rest.splice(Math.max(i,j),1)
    rest[Math.min(i,j)] = v
    return rest
  }

  // Ordered operands for − and ÷. Keep the same compacted card indices
  // used on the board, including when the player chooses the right card first.
  function paths(ranks) {
    const out = [], stack = []
    function visit(xs) {
      for (let i=0;i<xs.length;i++) for (let j=0;j<xs.length;j++) {
        if (i===j) continue
        const a=xs[i], b=xs[j]
        for (const op of signs) {
          if (i>j && (op==='+'||op==='×')) continue
          const n = op==='+' ? a+b : op==='−' ? a-b : op==='×' ? a*b : a/b
          if (n<=0 || !Number.isInteger(n) || (xs.length===2 && n!==24)) continue
          stack.push({i,j,op})
          if (xs.length===2) out.push(stack.slice())
          else visit(merges(xs,i,j,n))
          stack.pop()
        }
      }
    }
    visit(ranks)
    return out
  }

  function logOf(ranks,path) {
    let xs=ranks.map(n=>({value:Point24.num(n),size:1}))
    return path.map(({i,j,op:sign})=>{
      const step={sign,value:Point24.op(xs[i].value,sign,xs[j].value),size:xs[i].size+xs[j].size}
      xs=merges(xs,i,j,step)
      return step
    })
  }
  const equal=(v,n)=>v.n===n*v.d
  const parity=v=>v.d===1 ? Math.abs(v.n%2) : -1
  const high=v=>v.n>24*v.d
  const normalize=t=>typeof t==='string'?{kind:'end',a:t}:t

  // The same tests grade both the positive integer proof used at deal time
  // and the player's exact rational arithmetic, including negatives.
  function met(target,log) {
    if (!target || log.length!==3 || !equal(log[2].value,24)) return false
    const {kind,a,b}=normalize(target)
    const [x,y,z]=log.map(s=>s.sign), ops=[x,y,z]
    const p=log[0].value, q=log[1].value
    const pairs=log[1].size===2, over=high(p)||high(q)
    const point=n=>equal(p,n)||equal(q,n)
    switch(kind) {
      case 'first': return x===a
      case 'middle': return y===a
      case 'end': return z===a
      case 'use': return ops.includes(a)
      case 'skip': return !ops.includes(a)
      case 'bookends': return x===a && z===b
      case 'twice': return ops.filter(op=>op===a).length===2
      case 'different': return new Set(ops).size===3
      case 'types': return new Set(ops).size===a
      case 'repeat': return x===y || y===z
      case 'outer': return x===z
      case 'sameStart': return x===a && y===a
      case 'pair': return pairs
      case 'pairEnd': return pairs && z===a
      case 'pairPoint': return pairs && point(a)
      case 'firstValue': return equal(p,a)
      case 'secondValue': return equal(q,a)
      case 'point': return point(a)
      case 'skipEnd': return !ops.includes(a) && z===b
      case 'firstParity': return parity(p)===a
      case 'secondParity': return parity(q)===a
      case 'even': return parity(p)===0 && parity(q)===0
      case 'parity': return parity(p)===a && parity(q)===b
      case 'over': return over
      case 'under': return p.n<24*p.d && q.n<24*q.d
      case 'overEnd': return over && z===a
      case 'peak': return high(p)&&equal(p,a) || high(q)&&equal(q,a)
      case 'climb': return p.n*q.d<q.n*p.d && high(q)
      case 'pointEnd': case 'peakEnd': return point(a) && z===b
      case 'sequence': return ops.join('')===a
      default: return false
    }
  }

  function label(target,en=false) {
    const {kind,a,b}=normalize(target)
    const name=n=>en?(n?'odd':'even'):(n?'奇数':'偶数')
    const text=(cn,eng)=>en?eng:cn
    switch(kind) {
      case 'first': return text('第一步用 '+a,'Start with '+a)
      case 'middle': return text('第二步用 '+a,'Step 2 uses '+a)
      case 'end': return text('最后一步用 '+a,'End with '+a)
      case 'use': return text('至少用一次 '+a,'Use '+a+' at least once')
      case 'skip': return text('全程不用 '+a,'Avoid '+a)
      case 'bookends': return text(a+' 开头，'+b+' 收尾','Start with '+a+', end with '+b)
      case 'twice': return text('恰好用两次 '+a,'Use '+a+' exactly twice')
      case 'different': return text('三步符号都不同','Use 3 different operators')
      case 'types': return text('只用 '+a+' 种符号','Use exactly '+a+' operator'+(a===1?'':'s'))
      case 'repeat': return text('连续两步用同一符号','Same symbol twice in a row')
      case 'outer': return text('首尾两步用同一符号','Same first and last operator')
      case 'sameStart': return text('前两步都用 '+a,'Use '+a+' on steps 1 and 2')
      case 'pair': return text('先把四张牌两两配对','Merge two separate pairs')
      case 'pairEnd': return text('先两两配对，'+a+' 收尾','Form two pairs, end with '+a)
      case 'pairPoint': return text('两两配对，一对得 '+a,'Two pairs, one makes '+a)
      case 'firstValue': return text('第一步算出 '+a,'Make '+a+' on step 1')
      case 'secondValue': return text('第二步算出 '+a,'Make '+a+' on step 2')
      case 'point': case 'peak': return text('前两步中算出 '+a,'Make '+a+' within 2 steps')
      case 'skipEnd': return text('不用 '+a+'，最后用 '+b,'Avoid '+a+', end with '+b)
      case 'firstParity': return text('第一步得'+name(a),'Step 1 makes an '+name(a)+' number')
      case 'secondParity': return text('第二步得'+name(a),'Step 2 makes an '+name(a)+' number')
      case 'even': return text('前两步都得偶数','Both steps 1 and 2 are even')
      case 'parity': return text('前两步 '+name(a)+' → '+name(b),'Steps 1–2 · '+name(a)+' → '+name(b))
      case 'over': return text('中途算出比 24 大的数','Go above 24 before the end')
      case 'under': return text('前两步都小于 24','Stay below 24 for 2 steps')
      case 'overEnd': return text('中途超过 24，'+a+' 收尾','Go above 24, end with '+a)
      case 'climb': return text('第二步超过第一步和 24','Step 2 beats step 1 and 24')
      case 'pointEnd': case 'peakEnd': return text('中途算出 '+a+'，'+b+' 收尾','Make '+a+', end with '+b)
      case 'sequence': return text('依次用 ','In order ')+a.split('').join(' → ')
    }
  }

  function options(kind,log) {
    const [x,y,z]=log.map(step=>step.sign), ops=[x,y,z]
    const [p,q]=log.map(step=>step.value.n)
    switch(kind) {
      case 'first': return [{kind,a:x}]
      case 'middle': return [{kind,a:y}]
      case 'end': case 'pairEnd': case 'overEnd': return [{kind,a:z}]
      case 'use': case 'twice': return ops.map(a=>({kind,a}))
      case 'skip': case 'skipEnd': return signs.filter(a=>!ops.includes(a)).map(a=>({kind,a,b:z}))
      case 'bookends': return [{kind,a:x,b:z}]
      case 'types': return [{kind,a:new Set(ops).size}]
      case 'sameStart': return [{kind,a:x}]
      case 'firstValue': return [{kind,a:p}]
      case 'secondValue': return [{kind,a:q}]
      case 'point': case 'pointEnd': case 'pairPoint': case 'peak': case 'peakEnd':
        return [p,q].filter(n=>!kind.startsWith('peak')||n>24).map(a=>({kind,a,b:z}))
      case 'firstParity': case 'parity': return [{kind,a:p%2,b:q%2}]
      case 'secondParity': return [{kind,a:q%2}]
      case 'sequence': return [{kind,a:ops.join('')}]
      default: return [{kind}]
    }
  }

  function deal(hand,rng=Math.random,seen=[],opening=false) {
    if (opening && hand===1) return {ranks:[13,7,8,4],target:{kind:'end',a:'×'}}
    const index=(hand-1)%48, room=Math.floor(index/4), turn=index%4
    const kind=plan[room][turn]
    const level=hand>48 ? 4+Math.floor(rng()*3) : 1+Math.floor(room/2)
    // Start another shuffle only after all 1,346 positive integer hands.
    const used=seen.slice(seen.length-seen.length%1346)
    let best=null, quality=-1
    // A meaningful choice between multiple solutions is preferable. Some
    // harder hands have a single solution, so bound the search on mobile.
    const tries=Math.min(7,1346-used.length)
    for (let trial=0;trial<tries;trial++) {
      const ranks=Point24.deal(level,rng,used)
      used.push(ranks.slice().sort((a,b)=>a-b).join(','))
      const logs=paths(ranks).map(path=>logOf(ranks,path))
      const possible=new Map()
      for (const log of logs) for (const t of options(kind,log)) {
        if (met(t,log)) possible.set(label(t),t)
      }
      const choices=[...possible.values()]
      const distinct=choices.filter(t=>logs.some(log=>!met(t,log)))
      const score=distinct.length?2:choices.length?1:0
      if (score>quality) {
        const list=distinct.length?distinct:choices
        const target=list.length?list[Math.floor(rng()*list.length)]:options(turn===3||room>=10?'bookends':'point',logs[0])[0]
        best={ranks,target}
        quality=score
        if (quality===2) break
      }
    }
    return best
  }

  globalThis.VoltMissions={deal,met,label,rooms,themes,paths}
})()
