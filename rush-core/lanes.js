// Iron Rush. The two seams on the bridge are at 1/3 and 2/3 of its width.
export const WIDTH=100/3
export const lane=x=>x < -WIDTH/2 ? -1 : x > WIDTH/2 ? 1 : 0
export const center=x=>lane(x)*WIDTH
// Both halves of a gate pair belong to the same outside lane.
export const slot=x=>Math.abs(x)>=38?Math.sign(x)*42:lane(x)*30
const bound=(v,l,r)=>Math.max(l,Math.min(r,v))
export function muzzle(x,offset){
 const c=center(x)
 return bound(x+offset,c-WIDTH/2+1,c+WIDTH/2-1)
}
export function escortX(x,i){
 return bound(muzzle(x,[-7.8,9,-9][i]),-46,46)
}
// No target or lateral velocity is stored on a round, even for escorts.
export function launch(g,x,kind,damage,primary=false){
 g.shells.push({x,z:0,lane:lane(g.x),kind,damage,primary})
}
export function advanceShells(g,dt){
 const rounds=g.shells
 for(let i=rounds.length-1;i>=0;i--){
  const s=rounds[i],next=s.z+dt*(s.kind===8?220:320)
  let hit=null,near=Infinity
  // Sweep the entire step, accepting the first solid object on this line.
  for(const a of g.active){
   if(!a.alive||a.type==='gate'||a.z<0||a.z>next+3||a.z<s.z-3)continue
   if(a.type!=='block'&&lane(a.x)!==s.lane)continue
   const radius=a.type==='mob'?a.r+2.3:a.w?a.w*.5:a.r
   if(Math.abs(a.x-s.x)>radius||a.z>=near)continue
   hit=a;near=a.z
  }
  if(!hit){
   s.z=next
   if(next>g.cap)rounds.splice(i,1)
   continue
  }
  rounds.splice(i,1)
  const a=hit,k=s.kind
  if(a.type==='block'){
   g.emit('boom',{x:s.x,z:near,r:3})
   continue
  }
  const d=s.damage*(a.type==='wall'&&!s.primary ? .32 : 1)
  g.hit(a,d,k===8?3:0)
  if(k!==7)g.explode(s.x,near,k===6?6.8:k===8?14:10,d*.63)
  if(g.mode!=='run')break
 }
}
