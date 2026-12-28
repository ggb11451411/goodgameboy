// One deterministic, fixed-step clock for all three timelines.
const ET = (() => {
  'use strict'
  const RATE=60, LIMIT=12*RATE, STEP=10, DIRS=[-9,1,9,-1]
  const nearby=(a,b)=>b>=0&&b<81&&Math.abs(a%9-b%9)+Math.abs((a/9|0)-(b/9|0))===1
  const on=(echo,t)=>echo.track[Math.min(t,echo.end)]
  const digit=k=>k.toUpperCase()==='A'?'1':'2'
  const dayKey=(now=new Date())=>[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
  function daily(date){
    const n=Math.floor(Date.parse(date+'T00:00:00Z')/86400000)
    // A different physical layout every day within a two-week rotation.
    const index=6+(n*9+2)%14, transform=(Math.floor(n/14)+n*3)%8
    return {index,transform}
  }
  function transformMap(map,r){
    const a=map.split('/').join('').split(''), b=[]
    for(let i=0;i<81;i++){
      let x=i%9,y=i/9|0
      if(r&1)x=8-x
      if(r&2)y=8-y
      if(r&4)[x,y]=[y,x]
      b[x+9*y]=a[i]
    }
    return b.join('')
  }
  class Session {
    constructor(level,r=0){
      this.level=level
      this.map=transformMap(level.map,r)
      this.start=this.map.indexOf('S')
      this.spots=k=>[...this.map].flatMap((v,i)=>v===k?[i]:[])
      this.sockets=this.spots('O')
      this.warps=this.spots('T')
      this.echoes=[]
      this.reset()
    }
    reset(){
      this.t=0; this.p=this.start; this.carry=false; this.moving=null
      this.active=false; this.status='ready'; this.path=[]; this.want=null
      this.target=null; this.track=[this.p]; this.full=[false]; this.deposits=[]
      this.power=new Set(); this.events=[]; this.keys=0
      this.updatePads()
    }
    get attempt(){return this.echoes.length+1}
    get done(){return this.sockets.every(i=>this.power.has(i))}
    get cost(){return this.echoes.reduce((s,e)=>s+e.end,this.t)}
    updatePads(){
      const plate=i=>this.map[i]==='1'?1:this.map[i]==='2'?2:0
      const was=this.keys
      this.keys=this.echoes.reduce((m,e)=>m|plate(on(e,this.t)),plate(this.p))
      if(was!==this.keys)this.events.push(['door',this.p])
    }
    gate(k,t=this.t){
      if(k==='F')return this.done
      if(k==='~')return t%180>=90
      if(!'AaBb'.includes(k))return true
      const held=!!(this.keys&Number(digit(k)))
      return k===k.toUpperCase()?held:!held
    }
    // Plan through a currently shut gate only when a replay can open it.
    possible(k){
      if(k==='~'||this.gate(k))return true
      if(k==='F')return this.sockets.every(i=>this.power.has(i)||this.echoes.some(e=>e.deposits.some(d=>d[1]===i)))
      if(k==='a'||k==='b')return true
      return this.echoes.some(e=>e.track.indexOf(this.map.indexOf(digit(k)),Math.min(this.t,e.end))!==-1)
    }
    warp(i){return this.map[i]==='T'?this.warps[1-this.warps.indexOf(i)]:i}
    route(to){
      const from=this.moving?this.warp(this.moving.to):this.p
      if(to===from)return []
      const q=[[from,[]]],seen=new Set([from])
      for(let n=0;n<q.length;n++){
        const [p,route]=q[n]
        for(const dir of DIRS){
          const i=p+dir
          if(!nearby(p,i)||this.map[i]==='#'||!this.possible(this.map[i]))continue
          const next=this.warp(i), path=route.concat(i)
          if(i===to||next===to)return path
          if(!seen.has(next)){seen.add(next);q.push([next,path])}
        }
      }
      return null
    }
    startClock(){
      if(this.status==='ready'){this.status='run';this.active=true}
    }
    tap(to){
      if(to<0||to>80||this.map[to]==='#')return false
      this.want=null
      const route=this.route(to)
      if(!route){this.events.push(['locked',to]);return false}
      this.path=route; this.target=route.length?to:null
      this.startClock()
      return true
    }
    walk(dir){
      this.path=[]; this.target=null; this.want=dir; this.startClock()
    }
    arrive(i){
      this.p=this.warp(i)
      const k=this.map[i]
      if(k==='T')this.events.push(['warp',this.p])
      else if(k==='+'&&!this.carry){this.carry=true;this.events.push(['get',i])}
      else if(k==='O'&&this.carry&&!this.power.has(i)){
        this.carry=false;this.power.add(i);this.deposits.push([this.t,i]);this.events.push(['power',i])
      } else this.events.push(['step',i])
      if(!this.path.length)this.target=null
    }
    tick(held=0){
      if(!this.active)return
      if(!this.moving){
        const d=this.want||held
        const to=d?this.p+d:this.path[0]
        if(to!=null&&nearby(this.p,to)&&this.map[to]!=='#'&&this.gate(this.map[to])){
          this.moving={from:this.p,to,start:this.t}
          if(!d)this.path.shift()
        }
        this.want=null
      }
      this.t++
      for(const e of this.echoes){
        for(const [t,i] of e.deposits)if(t===this.t&&!this.power.has(i)){
          this.power.add(i); this.events.push(['power',i])
        }
      }
      if(this.moving&&this.t-this.moving.start===STEP){this.arrive(this.moving.to);this.moving=null}
      this.updatePads()
      this.track.push(this.p);this.full.push(this.carry)
      if(this.map[this.p]==='E'&&this.done&&!this.moving){
        this.status='won';this.active=false
      }else if(this.t===LIMIT){
        this.status=this.attempt<3?'cycle':'over';this.active=false
      }
    }
    record(){
      if(this.attempt>=3||!this.t||this.status==='won')return false
      const {t:end,track,full,deposits}=this
      // Final position stays occupied for the rest of the 12-second loop.
      this.echoes.push({end,track,full,deposits})
      this.reset()
      return true
    }
    undo(){this.echoes.pop();this.reset()}
  }
  return {Session,dayKey,daily,transformMap,nearby,on,digit,RATE,LIMIT,STEP}
})()
