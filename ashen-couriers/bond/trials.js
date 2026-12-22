// The crossing is a physical part of the level. Only the host advances it.
// A guest carries its own feet by the exact deck delta on each host update.
export function carry(g,old,next,remote=false){
 const tr=g.map.trials[next.stage]
 if(tr.key!=='N')return
 const deck=g.map.blocks[tr.deck],x=tr.moor+tr.travel*next.sail
 const dx=x-deck.x
 deck.x=x
 if(old?.epoch===next.epoch)g.players.forEach((p,i)=>{
   if((remote?i===1:i===0||!g.network)&&p.g&&p.ground===tr.deck)p.x+=dx
 })
}
export function stations(g,tr){
 const s=g.state,k=Math.min(tr.legs-1,Math.floor(s.sail*tr.legs+.00001)),deck=g.map.blocks[tr.deck]
 return [0,1].map(i=>{
   const side=(i?-1:1)*tr.flip
   const [x,z]=[[0,1.83],[1.98,0],[-.92,-1.71],[-1.94,.87],[1.26,1.63]][k]
   return {x:deck.x+x*side,y:deck.y,z:z*side,who:i}
 })
}
export const aboard=(p,a)=>p.g&&Math.abs(p.y-a.y)<.4&&Math.hypot(p.x-a.x,p.z-a.z)<1.32
export function gong(g,tr){
 const j=Math.min(g.state.hits,tr.bells.length-1)
 return g.map.blocks[tr.bells[j]]
}
export function lantern(g,tr){
 const j=Math.min(g.state.hits,tr.beacons.length-1)
 return tr.beacons[j]
}
export const inDisc=(p,b,r)=>Math.hypot(p.x-b.x,p.z-b.z)<r
export function pendulum(tr,time){
 const a=1.24*Math.sin(time*tr.speed+tr.offset),d=6.2
 return {x:tr.x,y:tr.y+6.79-d*Math.cos(a),z:d*Math.sin(a),a}
}
export function ordeal(g,tr,dt,die){
 const s=g.state,ps=g.players
 const ch=g.map.ch
 const strike=pos=>{s.hits++;s.charge=0;g.fx?.('toll',pos)}
 switch(tr.key){
 case 'N':{
   const pads=stations(g,tr)
   const ok=pads.every((a,i)=>aboard(ps[i],a))
   s.press=+ok
   if(!ok)return
   const leg=Math.floor(s.sail*tr.legs+.00001)
   s.sail=Math.min((leg+1)/tr.legs,s.sail+dt/(tr.legs*1.34))
   carry(g,s,s)
   if(s.sail>=(leg+1)/tr.legs)strike(g.map.blocks[tr.deck])
   s.open=s.sail>=1
   break
 }
 case 'I':{
   if(Math.max(...ps.map(p=>p.x))>tr.start+3.7)s.press=1
   if(!s.press)return
   // Switching knights never sacrifices the parked knight to the tide.
   const slow=Math.min(...ps.map(p=>p.x))-tr.start
   s.elapsed+=dt*(3.05+.15*ch)
   if(g.solo)s.elapsed=Math.min(s.elapsed,Math.max(0,slow+1.15))
   if(slow<s.elapsed-2.6)return die(g,'ruin')
   if(slow>tr.run-4.15)s.open=true
   break
 }
 case 'G':{
   const bell=gong(g,tr)
   const ok=ps.map(p=>p.y>bell.y+.63&&inDisc(p,bell,2.68))
   if(g.solo){
     if(ok[0])s.press|=1
     if(ok[1])s.press|=2
   }else{
     if(ok[0])s.left=.49
     if(ok[1])s.right=.49
     s.left=Math.max(0,s.left-dt);s.right=Math.max(0,s.right-dt)
   }
   if(g.solo?s.press===3:s.left>0&&s.right>0){
     strike(bell);s.left=s.right=s.press=0
     s.open=s.hits===tr.bells.length
   }
   break
 }
 case 'E':{
   const a=lantern(g,tr)
   if(inDisc(ps[a.who],a,1.18)&&ps[a.who].g){
     strike(a)
     s.open=s.hits===tr.beacons.length
   }
   break
 }
 case 'Y':{
   // The chain itself has to carry the light. Retreating never advances it.
   const [a,b]=ps,orb=light(g,tr)
   const ux=b.x-a.x,uz=b.z-a.z,len=ux*ux+uz*uz
   const f=((orb.x-a.x)*ux+(orb.z-a.z)*uz)/(len||1)
   const lit=f>.1&&f<.9&&len>6.25&&Math.hypot(a.x+f*ux-orb.x,a.z+f*uz-orb.z)<1.52
   s.press=+lit
   if(lit)s.sail=Math.min(1,s.sail+dt/(5.4+ch*.19))
   s.open=s.sail>=1
   break
 }
 }
}
export function light(g,tr){
 const k=g.state.sail
 return {x:tr.start+3+tr.length*k,y:tr.y+1,z:tr.flip*1.69*Math.sin(k*Math.PI*tr.waves)}
}
export const freshTrials=()=>({sail:0,left:0,right:0})
