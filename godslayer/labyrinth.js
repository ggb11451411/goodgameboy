'use strict';
// Each rune is one floor tile. Holes are unwalkable, "=" is a narrow span.
// All three special anchors are on connected ground even without a dash.
const ruins=[
 ['断钟回廊|Broken Cloister',
 '..####....###..',
 '.##..###..####.',
 '##A..#B#==##C##',
 '###..###..#####',
 '.##...##....##.',
 '.####=########.',
 '..###.....###..'],
 ['双塔吊桥|Twin Bridges',
 '.####.....####.',
 '##A##=====####.',
 '#####.....###C#',
 '.###..#B#..####',
 '####..###..###.',
 '#####==#==#####',
 '..###.....####.'],
 ['十字墓园|Ossuary Cross',
 '....#####....',
 '....##B##....',
 '###...=...###',
 '#A####=####C#',
 '#####===#####',
 '.##...=...##.',
 '....#####....',
 '....#####....'],
 ['裂谷栈道|Riftwalk',
 '.###.....####.....',
 '#####....####==###',
 '#A####..##B#...#C#',
 '####.=====##...###',
 '..##......=.....##',
 '..####....=...####',
 '...####==#####.###',
 '.........#####....'],
 ['沉井|The Cistern',
 '..#########..',
 '.###..#..###.',
 '###...=...###',
 '#A#..#B#..#C#',
 '###..###..###',
 '.##...=...##.',
 '.####===####.',
 '...#######...'],
 ['九柱庭|Nine Piers',
 '###...###...###',
 '#A#===###===###',
 '###...###...###',
 '.=.....=.....=.',
 '####.#####.####',
 '####=##B##=##C#',
 '.###.#####.####',
 '..=....=....=..',
 '..###########..'],
 ['悬梯|The Steps',
 '.....#######.###',
 '.....###.###=#C#',
 '.###==##.#B#.###',
 '.#A#..##.###..#.',
 '.###..=....=..#.',
 '####==##...####.',
 '.###.###===####.',
 '......##....##..'],
 ['回潮环岛|The Atoll',
 '...####.####...',
 '..##A#####C##..',
 '.#####...#####.',
 '###...###...###',
 '###===#B#===###',
 '###...###...###',
 '.#####...#####.',
 '..###########..',
 '....#######....'],
 ['断首台|Scaffold',
 '###..###..###',
 '#A#..#B#..#C#',
 '###..###..###',
 '.=....=....=.',
 '#############',
 '.###########.',
 '...##...##...',
 '...#######...'],
 ['葬队长街|Procession',
 '.###.....###...####.',
 '#####...#####..#####',
 '#A###===##B##==###C#',
 '#####...###....#####',
 '..=.......=.....##..',
 '.#####==####==###...',
 '..####...###........'],
 ['无底书库|Endless Stacks',
 '.###...###..###',
 '.#A#...#B#==#C#',
 '.###...###..###',
 '..=.....=....=.',
 '###############',
 '##...##...##.##',
 '##===##===##.##',
 '##...##...#####'],
 ['月牙湾|Crescent',
 '########......',
 '##A######.....',
 '.###...##..###',
 '...=...##..#C#',
 '.####..##..###',
 '##B##..==...##',
 '#####..##...##',
 '..############',
 '......#######.']
];
const tile=92, margin=102;
let land=null, routeField=null, trailKey=-1, altarNodes=[],mission=null;
const tileId=(x,y)=>Math.floor((x-margin)/tile)+Math.floor((y-margin)/tile)*land.w;
function navigable(x,y){
 if(!land)return true;
 if(x<margin||x>=land.width-margin||y<margin||y>=land.height-margin)return false;
 return !!land.cells[tileId(x,y)]
}
function floorAt(x,y,r=9){
 return navigable(x-r,y-r)&&navigable(x+r,y-r)&&navigable(x-r,y+r)&&navigable(x+r,y+r)
}
function moor(o){
 if(!land){o.x=clamp(o.x,119,961);o.y=clamp(o.y,112,513);return o}
 if(!floorAt(o.x,o.y)){
  let best=Infinity,q;
  for(let b of land.tiles){let d=sq(b.x-o.x)+sq(b.y-o.y);if(d<best){best=d;q=b}}
  o.x=clamp(o.x,q.x-tile/2+12,q.x+tile/2-12);
  o.y=clamp(o.y,q.y-tile/2+12,q.y+tile/2-12)
 }
 return o
}
function travel(o,a,r){
 let dx=cos(a)*r,dy=sin(a)*r;
 if(!land){o.x+=dx;o.y+=dy;moor(o);return}
 // Dash and vault alone can cross a missing tile. Stop ordinary pushes at a lip.
 if(o===P&&(P.dash>0||P.vault>0)){
  o.x=clamp(o.x+dx,margin+10,land.width-margin-10);
  o.y=clamp(o.y+dy,margin+10,land.height-margin-10);return
 }
 let n=Math.ceil(Math.abs(r)/16);
 for(let j=0;j<n;j++){
  if(floorAt(o.x+dx/n,o.y))o.x+=dx/n;
  if(floorAt(o.x,o.y+dy/n))o.y+=dy/n
 }
}
function buildLand(){
 land=mission=null;trailKey=-1;altarNodes=[];
 if(R.bid>=0)return;
 const form=R.formMap??R.plan%ruins.length;
 let [name,...rows]=ruins[form];
 if(R.plan%2)rows=rows.map(s=>s.split('').reverse().join(''));
 if(R.plan%4>=2)rows.reverse();
 let w=rows[0].length,h=rows.length;
 land={name,w,h,width:w*tile+2*margin,height:h*tile+2*margin,cells:[],tiles:[],anchors:[],rows};
 rows.forEach((row,j)=>[...row].forEach((c,i)=>{
  if(c==='.')return;
  const b={x:margin+(i+.5)*tile,y:margin+(j+.5)*tile,i,j,span:c==='=',id:i+j*w};
  land.cells[b.id]=b;land.tiles.push(b);
  if('ABC'.includes(c))land.anchors['ABC'.indexOf(c)]=b
 }));
 for(const b of land.tiles){
  b.exits=[b.id-1,b.id+1,b.id-w,b.id+w].map(i=>land.cells[i]).filter(x=>x&&Math.abs(x.i-b.i)<=1)
 }
 const [a,b,c]=land.anchors;
 P.x=a.x;P.y=a.y;P.look=a.x<b.x?1:-1;P.a=P.look===1?0:pi;
 mission={count:0,step:0,tag:[],ticks:0,grace:0};
 if(R.task===5)mission.tag=[b,c,a].map(q=>({x:q.x,y:q.y}));
 if(R.task===6)mission.tag=[c,b].map(q=>({x:q.x,y:q.y}));
 if(R.task===7)mission.tag=[b,c].map(q=>({x:q.x,y:q.y}));
 let places=land.tiles.filter(q=>!q.span&&q.exits.length===4&&land.anchors.every(t=>dist(t,q)>tile*1.4));
 for(const [i,p] of places.entries()){
  if((i+R.plan)%4===0&&rocks.every(q=>dist(q,p)>170))
   rocks.push({x:p.x,y:p.y,r:23,hp:i%3?1:Infinity})
 }
 let choice=land.tiles.filter(q=>q.exits.length>=3&&dist(P,q)>190&&dist(P,q)<620&&rocks.every(t=>dist(t,q)>98)&&mission.tag.every(t=>dist(t,q)>100));
 if(choice.length)altar=choice[R.plan%choice.length];
 if(R.task===2)altarNodes=[b,c];
 if(typeof bakeFloor==='function')bakeFloor()
}
// Compute the reverse route once per player tile, shared by the entire pack.
function pursuit(e,target=P){
 if(!land)return dir(e,target);
 const goal=tileId(target.x,target.y),start=tileId(e.x,e.y);
 if(goal===start||!land.cells[goal]||!land.cells[start])return dir(e,target);
 let steps=Math.ceil(dist(e,target)/29),clear=true;
 for(let i=1;i<steps;i++)if(!floorAt(e.x+(target.x-e.x)*i/steps,e.y+(target.y-e.y)*i/steps,14)){clear=false;break}
 if(clear)return dir(e,target);
 if(trailKey!==goal){
  trailKey=goal;routeField=[];routeField[goal]=land.cells[goal];
  const open=[land.cells[goal]];
  for(let n=0;n<open.length;n++)for(const adj of open[n].exits){
   if(!routeField[adj.id]){routeField[adj.id]=open[n];open.push(adj)}
  }
 }
 let b=routeField[start];return b?dir(e,b):dir(e,target)
}
function staging(i,n){
 let pool=land.tiles.filter(q=>!q.span&&dist(q,P)>205&&rocks.every(b=>dist(b,q)>65)&&foes.every(b=>dist(b,q)>50));
 if(!pool.length)pool=land.tiles.filter(q=>dist(q,P)>155);
 // One vanguard immediately threatens the player. Reserve archers cover the objective.
 const focus=mission.tag[mission.count]||land.anchors[1];
 let rank=q=>i===0?Math.abs(245-dist(P,q)):i%3===1?dist(focus,q):Math.abs(443-dist(P,q));
 pool.sort((a,b)=>rank(a)-rank(b));
 let q=pool[(i*3+wave+R.plan)%Math.min(5,pool.length)]||land.anchors[2];return {x:q.x,y:q.y}
}
const goals=[
 '肃清守军|Clear the guard','只杀金印猎物|Kill the marked quarry','击碎两枚血晶|Shatter both crystals','避开机关，肃清守军|Avoid traps and clear guards','围攻，守住阵脚|Survive the siege',
 '依次闪过三座灯台|Dash through the three lamps','占领两座祭台|Claim both altars','夺回两口魂钟|Recover both bells'
];
function objective(){
 if(!mission)return '';
 let k=R.task;
 if(k===8)return cargoCaption();
 if(k===2)return L(goals[2])+'  '+(2-foes.filter(x=>x.node&&x.hp>0).length)+'/2';
 if(k===5||k===6||k===7){
  let s=L(goals[k])+'  '+mission.count+'/'+mission.tag.length;
  if(k===6&&mission.step>0)s+=' · '+Math.floor(100*mission.step/2.6)+'%';
  return s
 }
 return L(goals[k])+'   '+wave+'/'+R.waves
}
function missionTarget(){
 if(!mission)return null;
 if(R.task===8)return cargoTarget();
 if(R.task===2)return foes.find(e=>e.hp>0&&e.node);
 if(R.task===1)return foes.find(e=>e.hp>0&&e.tag);
 return mission.tag[mission.count]
}
function missionDone(){
 if(!mission)return !foes.length;
 if(R.task===2)return !foes.some(e=>e.node&&e.hp>0);
 if(R.task===1)return !foes.some(e=>e.tag&&e.hp>0);
 if(mission.tag.length)return mission.count===mission.tag.length;
 return !foes.length
}
function missionTick(dt){
 if(!mission||!mission.tag.length)return;
 if(R.task===8){cargoStep(dt);return}
 const q=missionTarget();if(!q)return;
 const d=dist(P,q);
 if(R.task===5&&d<61&&P.dash>0)mission.step=1;
 if(R.task===6)mission.step=clamp(mission.step+(d<98?dt:-dt*.2),0,2.6);
 if(R.task===7){
  const near=foes.some(e=>e.hp>0&&dist(e,q)<167);
  if(!near&&d<85)mission.step=1;
  else if(near&&d<175&&mission.grace<=0){mission.grace=2;notice(L('清开钟边守军|Drive guards away from the bell'),1.6)}
 }
 mission.grace-=dt;
 mission.ticks+=dt;
 if(mission.ticks>3.4&&foes.length<7){
  mission.ticks=0;
  const p=staging(0,1);spawn([2,10,14,25,32,35][Z],p)
 }
 if(mission.step>=(R.task===6?2.59:1)){
  mission.count++;mission.step=0;ring(q,196,'#ffe5a6');sparks(q,'#fff1a4',30);addU(9);tone('perfect');
  if(missionTarget()){warn(missionTarget(),113,1.55,12,{inner:58});if(foes.length<7)spawn([0,8,16,22,30,36][Z],staging(2,4))}
 }
}
