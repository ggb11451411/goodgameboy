import {clamp} from './campaign.js'
// The pilot steers left/right. The second courier controls lift.
export function pilots(){
 return [0,1].map(()=>({x:0,y:3,z:0,u:0,v:0,w:0,angle:Math.PI,g:false,skill:false,hang:false,swing:null,call:0,shield:0}))
}
export const gates=g=>3+Math.floor(g.map.ch/4)
export function gate(g){
 const s=g.state,ch=g.map.ch
 const t=Math.max(0,s.airT-1.5),period=5.4-ch*.21,index=Math.floor(t/period),k=t/period-index
 const path=[[-3.14,1.92],[3.13,4.55],[-1.86,4.1],[2.42,1.62],[-3.32,3.46],[.6,2.77],[3.86,3.2],[-.53,1.22],[.21,4.88],[-2.66,2.14]]
 const [x,y]=path[(ch*3+index*(ch%3===2?3:1))%path.length]
 const dx=ch>=3?.64*Math.sin((index+k)*4.77):0,dy=ch>=6?.62*Math.sin((index+k)*4.25+ch):0
 const r=1.78-ch*.062
 const cx=(ch%2?-x:x)+dx,cy=y+dy
 return {x:cx,y:cy,z:(k-.78)*period*8,index,k,r,lined:Math.hypot(g.players[0].x-cx,g.players[1].y-cy)<r}
}
export function steer(g,who,input,dt){
 const p=g.players[who]
 if(who){
   p.w+=clamp((input.z||0)*5.96-p.w,-dt*36,dt*36)
   p.y=clamp(p.y-p.w*dt,.5,5.77)
 }else{
   p.u+=clamp((input.x||0)*6.9-p.u,-dt*40,dt*40)
   p.x=clamp(p.x+p.u*dt,-5.29,5.29)
 }
}
export function fly(g,dt){
 const s=g.state
 s.airT+=dt
 const r=gate(g)
 if(s.ring>r.index)return
 if(r.k>=.7&&r.k<=.9&&r.lined){
   s.ring=r.index+1;s.score++
   g.fx?.('gate',r)
   if(s.score===gates(g)){
     s.win=true
     if(!s.falls)s.shards|=4
     g.fx?.('win',g.players[0])
   }
 }else if(r.k>.9){
   s.ring=r.index+1;s.miss++
   g.fx?.('hit',g.players[0])
   if(s.miss>=3){s.dead=1.3;s.death='wind';s.falls++;g.fx?.('die',g.players[0])}
 }
}
