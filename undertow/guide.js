'use strict';
// A reverse flood from the selected marker lets the player stray from a suggested route.
const guide=(()=>{
 const S=86,cols=Math.floor(Reef.W/S),rows=Math.floor(Reef.H/S),N=cols*rows;
 let grid=null,target=-1,next=null;
 const node=i=>({x:i%cols*S+S/2,y:Math.floor(i/cols)*S+S/2});
 function closest(p,reachable=false){
  const x=Math.floor(p.x/S),y=Math.floor(p.y/S);let best=-1,m=Infinity;
  for(let j=Math.max(y-6,0);j<=Math.min(y+5,rows-1);j++)for(let i=Math.max(x-4,0);i<=Math.min(x+4,cols-1);i++){
   const k=i+j*cols;
   if(!grid[k]||reachable&&next[k]===-1)continue;
   const d=dist(node(k),p);if(d<m){m=d;best=k}
  }
  return best
 }
 function build(j){
  if(!grid){
   grid=new Uint8Array(N);
   for(let i=0;i<N;i++){const p=node(i);grid[i]=+!Reef.solid(p.x,p.y,82)}
  }
  target=j;next=new Int32Array(N).fill(-1);
  const goal=closest(Reef.sites[j]);if(goal<0)return;
  const q=new Int32Array(N);q[0]=goal;next[goal]=goal;
  let head=0,end=1;
  while(head<end){
   const k=q[head++];
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    const nb=k+dx+dy*cols;
    if(k%cols+dx<0||k%cols+dx>=cols||!grid[nb]||next[nb]!==-1||!grid[k+dx]||!grid[k+dy*cols])continue;
    next[nb]=k;q[end++]=nb
   }
  }
 }
 function clear(a,b,r){
  const n=Math.ceil(dist(a,b)/18);
  for(let i=1;i<=n;i++)if(Reef.solid(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,r))return false;
  return true
 }
 function route(p,j,short=false){
  if(j<0)return [];
  const end=Reef.sites[j];
  if(j!==target)build(j);
  let k=closest(p,true),a=[p];
  while(k>=0&&a.length<1200){a.push(node(k));if(k===next[k])break;k=next[k]}
  a.push(end);
  let out=[p],idx=0;
  if(short){
   let n=1;while(n+1<a.length&&n<14&&clear(p,a[n+1],Math.min(64,length()*.168)))n++;
   return [p,...a.slice(n)]
  }
  while(idx<a.length-1){
   let cutoff=idx+1;
   for(let n=idx+2;n<a.length;n++){
    if(!clear(a[idx],a[n],idx===0?Math.min(64,run?length()*.168:64):72))break;cutoff=n
   }
   out.push(a[cutoff]);idx=cutoff
  }
  return out
 }
 function direct(){
  const g=run,p=g.p;
  if(!g.path||g.routeId!==waypoint||g.t>=g.checkAt){
   g.checkAt=g.t+.34;g.routeId=waypoint;g.path=route({...p},waypoint,true);
  }
  let total=0;
  for(let i=1;i<g.path.length;i++)total+=dist(g.path[i-1],g.path[i]);
  const mark=g.path.slice(1).find(o=>dist(p,o)>69)||g.path.at(-1);
  return {...mark,total}
 }
 return {route,direct}
})();
