// Map coordinates describe the long and short axes. Portrait uses the same distances.
export const seas = [
 ['青苔湾','Mossbay'],['烬枫群岛','Cinder Isles'],['极霜峡','Rimefjord'],['荧夜沼','Glowfen'],['蚀月岬','Moonfall']
];
export const stages = [
 // Each digit pair is a bend. Extra channels join at the same beacon.
 ['归港','Homecoming','02 22 21 41 44 64 62 82'],
 ['老盐道','Salt Road','04 14 11 31 33 53 51 71 74 84'],
 ['松针林','Pinewood','01 21 24 44 41 61 63 83'],
 ['弯刀滩','Cutlass Sands','03 23 21 61 63 43 45 75 72 82'],
 ['双桅港','Twin Masts','01 31 33 63 61 81','04 54 53 63 61 81'],
 ['甲壳堡','Shell Keep','03 13 11 41 44 64 61 81'],
 ['赤松岸','Red Shore','01 31 35 55 51 71 73 83'],
 ['火山径','Lava Trail','04 24 20 50 53 33 35 75 72 82'],
 ['绯叶桥','Crimson Span','01 21 23 43 41 71 73 83','05 15 13 43 45 75 73 83'],
 ['回流池','Undertow','02 12 14 74 71 31 32 52 53 83'],
 ['灰石隘口','Ash Pass','00 20 22 62 64 84','05 35 32 62 64 84'],
 ['沉船坞','Wreck Wharf','04 14 11 31 33 63 60 80 82','00 40 43 63 60 80 82'],
 ['冰牙湾','Frostbite','02 12 15 35 30 60 64 84'],
 ['雪松谷','Fir Valley','04 34 31 11 10 60 63 43 45 85 83'],
 ['裂冰口','The Rift','01 11 14 54 52 72 74 84','04 24 21 71 74 84'],
 ['静水长堤','Stillwater','01 41 43 23 25 65 61 81'],
 ['碎镜滩','Shatterglass','00 20 23 63 61 81','05 45 41 61 81'],
 ['极夜哨所','Night Watch','01 31 34 64 60 80 82','04 14 12 52 55 75 72 82'],
 ['萤石港','Firefly Pier','03 23 21 51 55 75 72 82'],
 ['暮光岛','Dusk Isle','00 30 33 63 61 81','05 25 22 42 44 74 71 81'],
 ['水蛇湾','Sea Serpent','05 15 11 31 34 54 50 70 73 83'],
 ['幽灯渡','Wisp Ferry','01 51 54 74 72 82','04 24 22 62 60 80 82'],
 ['残月环','Broken Halo','02 12 10 60 65 25 22 42 43 83'],
 ['雾王墓','Mist Tomb','00 20 22 42 44 74 71 81','05 35 31 61 63 83 81'],
 ['黑沙涡','Black Spiral','03 13 10 70 75 35 32 52 53 83'],
 ['无星港','Starless','01 21 24 64 61 81','05 45 40 70 71 81'],
 ['倒悬塔','Inversion','00 50 54 84','02 22 25 65 64 84','05 15 11 71 74 84'],
 ['碎潮桥','Breaker Bridge','01 41 44 14 15 75 72 82','04 24 20 60 62 82'],
 ['日蚀之眼','Eclipse Eye','00 30 34 64 62 82','03 13 11 71 72 82','05 55 52 82'],
 ['最后一盏灯','The Last Light','00 20 23 53 50 70 72 82','02 12 15 65 62 82','05 35 31 61 64 84 82']
];
export function rng(seed) {
 let s=seed>>>0;
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
export const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
export function lineDist(p,a,b) {
 const x=b.x-a.x,y=b.y-a.y;
 const f=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
 return Math.hypot(p.x-a.x-f*x,p.y-a.y-f*y);
}
export function at(path,d) {
 const k=clamp(d,0,path.length-1),i=Math.floor(k);
 return mix(path[i],path[Math.min(path.length-1,i+1)],k-i);
}
function curve(points) {
 const arr=[points[0]];
 for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],l=dist(a,b);
   for(let j=1;j<Math.round(l/50);j++)arr.push(mix(a,b,j/Math.round(l/50)));
   arr.push(b);
 }
 let chain=arr;
 for(let k=0;k<3;k++){
   let next=[chain[0]];
   for(let j=1;j<chain.length;j++)next.push(mix(chain[j-1],chain[j],.27),mix(chain[j-1],chain[j],.73));
   next.push(chain.at(-1));chain=next;
 }
 let part=0,result=[chain[0]];
 for(let i=1;i<chain.length;i++){
   const a=chain[i-1],b=chain[i],d=dist(a,b);
   for(let n=1-part;n<=d;n++)result.push(mix(a,b,n/d));
   part=(part+d)%1;
 }
 return result;
}
export function mapFor(id) {
 const rand=rng(765+id*123);
 const grid=Array.from({length:9},(_,x)=>Array.from({length:6},(_,y)=>({
   x:40+50*x+(rand()-.5)*6,y:35+50*y+(rand()-.5)*6
 })));
 const routes=stages[id].slice(2).map(str=>curve(str.split(' ').map(([i,j])=>grid[i][j])));
 const goal=routes[0].at(-1);
 const gates=routes.map(p=>p[0]),points=routes.flatMap(path=>path.filter((_,i)=>!(i%5)));
 const pads=[];
 for(const p of grid.flat()){
   const near=points.map(q=>dist(p,q)),d=Math.min(...near);
   if(d<40||d>74||dist(p,goal)<54||gates.some(g=>dist(g,p)<47))continue;
   const weight=near.reduce((a,l)=>a+Math.max(0,1-l/105),0)+rand()*3;
   pads.push({...p,weight});
 }
 const places=[];
 while(pads.length && places.length<Math.min(7+Math.floor(id/6)+routes.length,12)){
   pads.sort((a,b)=>b.weight-a.weight);
   const p=pads.shift();places.push(p);
   for(const q of pads)q.weight*=Math.min(1,(dist(q,p)/112)**2);
 }
 return {id,zone:Math.floor(id/6),routes,goal,gates,places,points,
   gold:155+Math.floor(id/3)*15+(routes.length-1)*50,
   waves:5+Math.floor(id/3)+(id%6===5?1:0),boss:id%6===5};
}
export const enemies=[
 // zh, en, hp, movement, gold, damage, trait
 ['潮灵','Wisp',38,24,6,1,'随潮而来的幽魂。','Common spirits of the tide.'],
 ['疾爪','Runner',28,45,5,1,'跑得快，怕冰霜。','Fast. Weak to frost.'],
 ['铁壳蟹','Ironclad',114,18,10,2,'甲壳减免一半弩箭伤害。','Armor halves bolt damage.'],
 ['灯水母','Moon Jelly',64,21,9,1,'每两秒治疗附近的其他敌人。','Heals nearby allies every 2s.'],
 ['雾鳐','Mist Ray',78,32,8,1,'周期隐身，光墙能让它现形。','Fades in and out. A light wall reveals it.'],
 ['孵潮者','Brood',128,19,11,2,'死亡时分裂成三只幼体。','Splits into three fry on death.'],
 ['幼潮','Fry',19,39,1,1,'数量多，适合用炮火清理。','A swarm. Try shelling the group.'],
 ['冰牙','Icefang',106,33,9,2,'不受冰塔减速影响。','Immune to frost tower slow.'],
 ['潮卫','Sentinel',222,17,16,3,'为附近的其他敌人减伤 30%。','Shields nearby allies for 30%.'],
 ['钳王','King Claw',1400,13,60,10,'每 6 秒缩入甲壳，短时间大幅减伤。','Retreats into its shell every 6s.'],
 ['赤帆船长','Red Captain',1860,15,70,10,'每隔数秒放出一队疾爪。','Sends runners ahead every few seconds.'],
 ['凛冬之眼','Winter Eye',2240,16,80,10,'周期冻结射程内最近的一座塔。','Periodically freezes the nearest tower.'],
 ['溺亡祭司','Drowned Oracle',2780,14,100,10,'不断治疗自身和身边的敌人。','Restores its own health and nearby allies.'],
 ['蚀月君王','Moon Eater',3300,14,150,10,'半血时唤出分身，加速并获得护盾。','At half health, summons shadows, speeds up and gains a shield.']
];
export const towers=[
 // Tier triples are [damage,range,interval]. Final tier branches are independent.
 {name:['连弩','Ballista'],color:'#ffc856',tip:['射速快，优先清理快敌','Fast single-target bolts'],cost:[60,75,125,145],
 tiers:[[10,103,.54],[19,113,.48],[16,118,.45],[66,157,.83]],
 forks:[['齐射','Volley','同时攻击 3 个目标','Hits 3 targets at once'],['重弩','Harpoon','破甲，对首领双倍伤害','Pierces armor. Double vs bosses']]},
 {name:['火炮','Mortar'],color:'#ff8557',tip:['爆炸伤害，无视甲壳','Blasts groups through armor'],cost:[90,100,160,170],
 tiers:[[33,100,1.72],[59,109,1.6],[74,113,1.5],[48,122,1.4]],
 forks:[['震地','Quake','爆炸范围扩大，短暂击晕','Large blasts stun briefly'],['焚地','Firestorm','留下持续燃烧的火池','Leaves burning ground']]},
 {name:['霜塔','Frost'],color:'#76e6ff',tip:['范围减速，拖住敌群','Slows a group on impact'],cost:[75,85,130,155],
 tiers:[[8,88,1.05],[15,97,.95],[26,107,.91],[20,113,.86]],
 forks:[['极寒','Deep freeze','周期冻结范围内敌人','Periodically freezes nearby foes'],['脆冰','Shatter','被命中的敌人多受 45% 伤害','Targets take 45% more damage']]},
 {name:['雷塔','Storm'],color:'#cda4ff',tip:['闪电在 3 个敌人间跳跃','Chain lightning hits 3 foes'],cost:[115,115,170,195],
 tiers:[[19,93,1.13],[32,107,1.02],[41,119,.88],[62,112,.95]],
 forks:[['雷网','Arc net','闪电最多击中 7 个目标','Jumps to 7 targets'],['过载','Overload','命中时附加最大生命伤害','Adds damage based on max health']]}
];
