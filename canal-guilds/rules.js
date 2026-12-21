// Canal Guilds. The rules are deterministic from the deal and subsequent moves.
// Resource order is tea, silk, porcelain, coins. Each contract pile belongs to a city.
export const COST=[4,4,4,5,3,6], VP=[2,2,2,1,2,7]
export const total=a=>a.reduce((s,x)=>s+x,0)
const copy=a=>JSON.parse(JSON.stringify(a))
export const count=s=>s.players.length
const pile=(k,n)=>[0,1,2,3].map(j=>j===k?n:0)
export function random(seed){
  let n=seed>>>0
  return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
function shuffle(a,rng){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
export const add=(a,b)=>a.map((x,i)=>x+b[i])
export const paid=(a,b)=>a.every((x,i)=>x>=b[i])
export const miss=(goods,order)=>order.map((n,i)=>Math.max(0,n-goods[i]))
export const current=s=>s.players[s.turn]
export const human=s=>!s.over&&s.turn<s.opts.humans
export const left=s=>s.opts.rounds-s.round-1
export const season=s=>s.round%4
export const rankOrder=s=>s.players.map((p,i)=>i).sort((a,b)=>score(s,b).sum-score(s,a).sum||s.players[b].res[3]-s.players[a].res[3])
export function fresh(opts,seed){
  const rng=random(seed)
  const decrees=shuffle([0,1,2,3,4,5],rng)
  const decks=[[],[],[]]
  // Every deal offers a local, a medium and a long-haul order in different cities.
  for(let i=0;i<opts.rounds;i++){
    const sizes=shuffle([2,3,4+(i>0&&rng()<.4?1:0)],rng)
    sizes.forEach((size,city)=>{
      const cost=[0,0,0,0]
      let first=city,second=(city+(rng()<.5?1:2))%3
      if(i>0&&rng()<.32) [first,second]=[second,first]
      cost[first]++;cost[i===0&&size===2?second:rng()<.72?second:first]++
      for(let j=2;j<size;j++) cost[rng()<.38?first:Math.floor(rng()*3)]++
      if(Math.max(...cost)>3){cost[first]--;cost[second]++}
      const value=[0,0,4,6,9,12][size]+(Math.max(...cost)===3?1:0)
      decks[city].push({cost,value,bonus:0})
    })
  }
  const s={v:1,opts:{...opts},seed,round:0,leader:0,turn:0,step:0,priority:-1,over:false,
    decree:decrees[0],decks,orders:decks.map(a=>a.shift()),slots:Array.from({length:9},()=>[]),
    store:[0,0,0,0],log:[],players:Array.from({length:opts.seats},()=>({
      res:[1,1,1,3],seals:[0,0,0],built:[],workers:3,ships:0,realty:0,market:0,
      bulk:0,retail:0
    }))}
  return s
}
export const stock=(s,k)=>(k===3?4:2)+(k===season(s)&&k!==3?1:0)+s.store[k]
export const capacity=(s,k)=>k===5?Infinity:k===4?s.players.length-1:1
export const free=(s,k,i=s.turn)=>s.slots[k].length<capacity(s,k)&&(k!==4||!s.slots[k].includes(i))
export const shipping=(s,i,j)=>{
  const o=s.orders[j],p=s.players[i]
  return o.value+o.bonus+Number(season(s)===3)+(p.built.includes(3)?2:0)
}
export const flow=p=>[0,1,2,4].map(id=>p.built.includes(id)?(id===4?2:1):0)
export function prize(s,p){
  const n=[p.built.length,total(p.seals),p.bulk,Math.max(...p.seals),p.retail,Math.min(...p.seals)][s.decree]
  return Math.min(8,[2,1,3,2,3,4][s.decree]*n)
}
export function score(s,i){
  const p=s.players[i]
  const ports=p.seals.map((n,j)=>{
    if(!n||s.players.some(q=>q.seals[j]>n))return 0
    return s.players.some(q=>q!==p&&q.seals[j]===n)?2:5
  })
  const parts=[p.ships,p.realty,p.market,total(ports),Math.min(...p.seals)*4,
    p.built.includes(5)?p.built.length-1:0,prize(s,p),
    Math.floor(p.res[3]/3)+Math.floor(total(p.res.slice(0,3))/4)]
  return {parts,ports,sum:total(parts)}
}
// Every legal choice includes its full cost and immediate reward. The UI and AI
// obtain their choices from the same list. The market is never blocked.
export function choices(s,i=s.turn,all=false){
  if(s.over||!s.players[i].workers)return []
  const a=[],p=s.players[i]
  function put(k,id,take=[0,0,0,0],gain=[0,0,0,0],points=0){
    const ok=free(s,k,i)&&paid(p.res,take)&&!(k===4&&p.built.includes(id))
    if(ok||all)a.push({k,id,take,gain,points,ok})
  }
  for(let k=0;k<4;k++)put(k,0,undefined,pile(k,stock(s,k)))
  for(let j=0;j<6;j++)put(4,j,pile(3,COST[j]),undefined,VP[j])
  const first=s.priority<0?1:0
  for(let j=0;j<4;j++)put(5,j,undefined,add(pile(j,j===3?2:1),pile(3,first)))
  for(let j=0;j<3;j++){
    const pair=[1,1,1,first];pair[j]=0
    put(5,4+j,pile(3,2),pair)
    put(5,7+j,pile(j,2),pile(3,1+first),3)
    put(6+j,0,s.orders[j].cost,pile(3,1),shipping(s,i,j))
  }
  return a
}
function settle(s,m){
  const i=s.turn,p=s.players[i],{k,id,gain,take,points}=m
  p.res=add(p.res,gain).map((x,j)=>x-take[j])
  if(k===4){p.built.push(id);p.realty+=points}
  if(k===5){
    if(s.priority<0)s.priority=i
    p.market+=points
    if(id>=7)p.retail++
  }
  if(k>=6){p.seals[k-6]++;p.ships+=points;if(total(take)>=4)p.bulk++}
  s.slots[k].push(i);p.workers--
}
function advance(s){
  s.step++
  s.turn=(s.turn+1)%s.players.length
  if(s.step<s.players.length*3)return
  if(!left(s)){s.over=true;return}
  s.round++;s.step=0
  s.leader=s.turn=(s.priority<0?(s.leader+1)%s.players.length:s.priority)
  s.priority=-1
  for(let k=0;k<4;k++)s.store[k]=s.slots[k].length?0:Math.min(2,s.store[k]+1)
  for(let j=0;j<3;j++){
    if(s.slots[j+6].length)s.orders[j]=s.decks[j].shift()
    else s.orders[j].bonus=Math.min(3,s.orders[j].bonus+1)
  }
  s.slots=s.slots.map(()=>[])
  for(const p of s.players){p.res=add(p.res,flow(p));p.workers=3}
}
export function play(s,k,id){
  const m=choices(s).find(x=>x.k===k&&x.id===id)
  if(!m)return false
  s.log.push({...m,r:s.round,i:s.turn})
  settle(s,m);advance(s);return true
}
export function replay(s,n=s.log.length){
  const game=fresh(s.opts,s.seed)
  for(const m of s.log.slice(0,n))if(!play(game,m.k,m.id))throw Error('Move not legal')
  return game
}
// A rival prices scarce cargo, future income and contested seals. The expert
// also checks opponents' immediate opportunities after each placement.
const shortage=(p,o)=>total(miss(p.res,o.cost))
function value(s,i){
  const p=s.players[i],turns=left(s)*3+p.workers,rem=left(s)
  const {parts,sum}=score(s,i)
  if(!turns)return sum
  let v=sum-parts[7]-parts[3]*Math.min(.67,turns*.075)
  const goods=p.res.slice(0,3),money=p.res[3]
  const remaining=Math.min(1,turns/3)
  v+=total(goods.map(n=>Math.min(2,n)*1.42+Math.max(0,n-2)*.83))*remaining
  v+=Math.min(6,money)*.76+Math.max(0,money-6)*.37
  if(turns<3)v+=parts[7]*(1-remaining)
  const soon=s.orders.map((o,j)=>!s.slots[6+j].length?
    Math.max(0,shipping(s,i,j)*.5-shortage(p,o)*2.25):0)
  v+=Math.max(...soon)*.78
  if(s.priority===i&&rem)v+=1.35
  for(const b of p.built){
    v+=b<3?Math.min(rem*1.23,7.4):b===3?Math.min(rem*1.58,10):b===4?Math.min(rem*1.08,6.4):0
  }
  return v
}
function shadow(s,i,m){
  // No draws in the search. Only the public board and the current stocks matter.
  const next={...s,turn:i,slots:s.slots.map(a=>a.slice()),players:s.players.slice()}
  next.players[i]=copy(s.players[i])
  settle(next,m)
  return next
}
function weight(s,i,m,expert){
  const next=shadow(s,i,m)
  let v=value(next,i)
  const p=next.players[i],rem=left(s)
  if(m.k>=6){
    const j=m.k-6
    if(!rem||expert)for(const [id,q] of s.players.entries()){
      if(i!==id)v+=(score(s,id).ports[j]-score(next,id).ports[j])*(rem===0?.85:.34)
    }
    if(rem)v+=expert?1.7:.65
  }
  if(m.k===5&&m.id>=7&&rem)v-=.7
  if(m.k===4&&m.id<3&&rem&&s.players[i].res[m.id]<2)v+=.5
  if(expert){
    if(m.k===4&&m.id===3&&rem>1)v+=Math.min(3,rem*.6)
    if(m.k===4&&m.id===4&&rem>1)v+=.5
    const others=s.players.map((q,id)=>id).filter(j=>j!==i&&s.players[j].workers)
    if(m.k>=6&&others.some(j=>paid(s.players[j].res,m.take)))v+=1.5
    if(p.workers){
      const follow=choices(next,i).filter(x=>x.k>=6||x.k===4||x.k===5&&x.id>=7)
      let best=0
      for(const x of follow){
        let gain=value(shadow(next,i,x),i)-value(next,i)
        if(x.k>=6&&others.some(j=>paid(s.players[j].res,x.take)))gain*=.26
        best=Math.max(best,gain)
      }
      v+=.36*best
    }
  }
  return v
}
export function recommend(s,level=s.opts.level){
  const rng=random(s.seed+7193*s.log.length+997*s.turn)
  const moves=choices(s)
  if(level<2&&rng()<(level===0?.27:.07))return moves[Math.floor(rng()*moves.length)]
  let top=-Infinity,best
  for(const m of moves){
    const v=weight(s,s.turn,m,level===2)+rng()*[5.3,3.15,.5][level]
    if(v>top){best=m;top=v}
  }
  return best
}
