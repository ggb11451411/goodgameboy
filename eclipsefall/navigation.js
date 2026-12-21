import {H} from './levels.js?v=vow9'
const along=(x,z,s)=>(x-s.x)*s.dx+(z-s.z)*s.dz
const across=(x,z,s)=>Math.abs((x-s.x)*s.dz-(z-s.z)*s.dx)
const floor=Math.floor, round=Math.round,abs=Math.abs

// The centre and the edge of the footprint sample the same deck. A cell on
// another floor is never considered a landing, even if it has identical XZ.
export function height(M,x,z,y,step=.65){
 const level=round(y/H)
 if(abs(y-H*level)<step&&M.tile(x,z,level))return H*level
 for(const s of M.stairs){
   const t=along(x,z,s)
   if(t<0||t>s.len||across(x,z,s)>s.w*.5)continue
   const h=s.y+H*t/s.len
   if(abs(h-y)<=step)return h
 }
 return NaN
}
export function nearPort(o,q,half=.32){
 return abs(o.y-q.y)<.8&&abs(along(o.x,o.z,q))<half&&across(o.x,o.z,q)<q.w/2+.05
}
export function navigation(M,g){
 const {S,p}=g
 function closed(q,out=false){
   if(S.stage>q.stage)return false
   return out||S.stage<q.stage||!!g.boss||g.remaining(q.stage).length>0||!!g.sealed?.(q.stage)
 }
 function point(x,z,y){
   const h=height(M,x,z,y)
   if(!Number.isFinite(h))return NaN
   for(const o of M.shutters)if((!o.done||o.delay>.16)&&Math.abs(o.y-h)<.5&&nearPort({x,z,y:h},o,.24))return NaN
   for(const q of M.gates){
     if(abs(q.y-h)>.65)continue
     if(abs(along(x,z,q))<.23&&across(x,z,q)<q.w*.5+.1&&closed(q))return NaN
     if(abs(along(x,z,q.out))<.23&&across(x,z,q.out)<q.w*.5+.1&&closed(q,true))return NaN
   }
   if(!M.zone&&h===0&&abs(x)<8&&((abs(z+6.75)<.48&&abs(x)>3.03)||(Math.min(abs(z-7.5),abs(z-18))<.42&&abs(x)>1.82)))return NaN
   return h
 }
 function surface(e,x,z,r=.235){
   const h=point(x,z,e.y)
   if(!Number.isFinite(h))return NaN
   if(e.warden&&Math.hypot(x-M.bell.x,z-M.bell.z)>6.15)return NaN
   if(!r)return h
   // Signed distance to the nearest exposed corner. Internal tile seams have
   // no collider. Probe the round rim, not a shrunken rectangle per corridor.
   for(const [u,v] of rim)if(!Number.isFinite(point(x+u*r,z+v*r,h)))return NaN
   return h
 }
 function place(e,x,z){
   const h=surface(e,x,z)
   if(!Number.isFinite(h))return false
   e.x=x;e.z=z;e.y=h;e.layer=round(h/H)
   return true
 }
 const rim=[[1,0],[-1,0],[0,-1],[0,1],[.707,.707],[.707,-.707],[-.707,.707],[-.707,-.707]]
 function move(e,a,n){
   const ticks=Math.max(1,Math.ceil(abs(n)/.15)),u=Math.sin(a)*n/ticks,v=-Math.cos(a)*n/ticks
   for(let i=0;i<ticks;i++){
     const x=e.x+u,z=e.z+v
     if(place(e,x,z))continue
     let slid=false
     if(abs(u)>1e-6)slid=place(e,x,e.z)
     if(abs(v)>1e-6)slid=place(e,e.x,z)||slid
     if(slid)continue
     // Guide a shoulder around a lip when the centre already clears the turn.
     if(Number.isFinite(point(x,z,e.y))){
       const push=Math.hypot(u,v)
       for(const s of [-1,1]){
         if(Number.isFinite(surface(e,x-v*s*.7,z+u*s*.7))){place(e,x-v*s*.7,z+u*s*.7);break}
         const px=x-v*s*.26/push,pz=z+u*s*.26/push
         if(Number.isFinite(surface(e,px,pz))&&place(e,e.x-v*s,e.z+u*s))break
       }
     }
   }
 }
 function clearPath(a,b){
   const dy=b.y-a.y,d=Math.hypot(b.x-a.x,b.z-a.z)
   if(abs(dy)>d*.51+.28)return false
   let h=a.y
   const n=Math.max(1,Math.ceil(d/.32))
   for(let j=1;j<=n;j++){
     h=point(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n,h)
     if(!Number.isFinite(h))return false
   }
   return abs(h-b.y)<.4
 }
 // Keep the view above the same stair or on the same storey. At an outside
 // corner, gently pull the camera in before it crosses the masonry.
 function cameraLimit(cx,cz,dx,dz,r){
   let h=p.y
   for(let d=.14;d<=r;d+=.145){
     const x=cx+dx*d,z=cz+dz*d
     const next=point(x,z,h)
     if(!Number.isFinite(next)||next>p.y+1.8)return Math.max(.63,d-.22)
     h=next
   }
   return r
 }
 return {surface,closed,move,clearPath,cameraLimit}
}
