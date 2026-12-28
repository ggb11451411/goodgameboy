'use strict';
const $=id=>document.getElementById(id), ctx=$('ocean').getContext('2d'), TAU=Math.PI*2,
sin=Math.sin,cos=Math.cos,abs=Math.abs,clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),
rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
towards=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),rotateBy=(a,b)=>Math.atan2(sin(b-a),cos(b-a)),
SFX=window.OceanAudio||{set(){},play(){},pause(){},update(){},unlock(){}},
sound=name=>SFX.play(name),num=n=>Math.floor(n).toLocaleString('en-US'),
saveKey='ggb.undertow.1';
const fresh=()=>({en:0,on:true,shake:true,quality:1,selected:0,owned:[0],xp:Array(10).fill(0),skins:Array(10).fill(0),coins:0,pearl:0,total:0,best:0,sprint:0,run:0,chain:0,depth:0,sites:[],bio:[],boss:[],quests:[],up:[0,0,0,0],chests:0,breach:0,frenzy:0,wrecks:0});
let db=fresh();
try{db=Object.assign(db,JSON.parse(localStorage.getItem(saveKey)||'{}'))}catch{}
let noSave=false;
const lobbyLang=new URLSearchParams(location.search).get("ggbLang");if(["zh","en"].includes(lobbyLang))db.en=+(lobbyLang==="en");
let checkpoint=db.dive||null;delete db.dive;
function save(){
 try{
  if(run&&scene==='result')checkpoint=null;
  else if(run&&run.hp>0&&scene!=='home'&&mode!==2){
   const state={...run,fx:[],pops:[],path:null};
   checkpoint={state,mode,waypoint,spawn}
  }
  localStorage.setItem(saveKey,JSON.stringify({...db,dive:checkpoint}))
 }catch{noSave=true}
}
const T=(a,b)=>db.en?b:a,tx=s=>s.split('|')[+db.en]||s.split('|')[0],add=(a,i)=>{if(!a.includes(i)){a.push(i);return true}return false};
const Sharks=[
// name, trait, description, length, speed, power, hp, price, condition, requirement, goal
['蓝鲨|Blue shark','近岸巡游|Coastal hunter','轻巧灵活，适合沿珊瑚礁追逐鱼群。|A nimble hunter for the shallows.',152,284,1,105,0,()=>1,'初始伙伴|First companion',1],
['黑鳍礁鲨|Blacktip','长途追击|Pursuit','冲刺耐力消耗降低 20%。|Uses 20% less stamina when boosting.',172,308,2,120,0,()=>db.total,'累计捕食|Prey eaten',18],
['尖吻鲭鲨|Shortfin mako','极速|Sprinter','冲刺加速快，最高游速领先。|The fastest shark at full sprint.',186,352,2,128,360,()=>db.chain,'最高连击|Best chain',8],
['路标双髻鲨|Scalloped hammer','广角猎手|Wide sweep','宽吻能咬住从两侧擦过的猎物。|A wider bite catches passing prey.',208,286,3,145,560,()=>db.sites.length,'发现地标|Landmarks',4],
['虎鲨|Tiger shark','杂食猎手|Scavenger','每次捕食多恢复 20% 生命。|Each meal restores 20% more health.',232,290,4,166,870,()=>db.bio.length,'记录物种|Species found',10],
['大白鲨|Great white','巨颚|Crushing jaws','对大型首领的撕咬伤害增加 25%。|Bites deal 25% more damage to bosses.',260,307,5,190,1400,()=>db.boss.length,'击败不同首领|Distinct bosses',1],
['格陵兰睡鲨|Greenland shark','深水适应|Deep diver','下潜不受深海压力影响。|Immune to deep water pressure.',275,262,5,244,1800,()=>db.depth,'最大深度 · 米|Max depth · m',380],
['锯齿巨鲨|Ripsaw','锯齿|Serrated teeth','一次冲撞即可摧毁巡逻艇和潜航器。|Breaks patrols with one ram.',306,304,6,235,2400,()=>db.chests,'收集宝箱|Chests opened',12],
['熔核王鲨|Obsidian leviathan','耐热鳞甲|Heat shield','能直接穿过喷发的海底热泉。|Can cross erupting volcanic vents unharmed.',336,310,7,260,3150,()=>db.boss.length,'击败不同首领|Distinct bosses',3],
['冥光帝鲨|Abyss monarch','深渊巨口|Apex predator','捕食等级最高，冲刺穿过鱼群可吞下大型猎物。|Highest bite tier. Plough through shoals and large prey.',382,343,8,286,4300,()=>db.boss.length,'击败全部首领|All bosses',4]
];
const species=['沙丁鱼|Sardine','蝶鱼|Butterflyfish','蓝鳍金枪鱼|Bluefin tuna','河豚|Pufferfish','狮子鱼|Lionfish','鳐鱼|Ray','绿海龟|Sea turtle','紫水母|Jellyfish','赤鱿|Squid','梭鱼|Barracuda','海豹|Seal','剑鱼|Swordfish','灯笼鱼|Anglerfish','海鳗|Moray','皇带鱼|Oarfish','腔棘鱼|Coelacanth'];
const lengths=[46,54,97,59,78,116,92,68,114,144,138,195,130,180,280,154],
needs=[1,1,2,2,3,3,2,3,2,3,3,5,4,5,6,4],
schools=[[0,0,1,1,2,3,6,5,4,9],[0,2,6,7,8,9,11,5,1,0],[0,2,10,10,11,8,6,0,9],[1,2,4,5,7,8,9,13,6],[0,7,7,8,8,12,13,5,2],[2,4,9,11,12,13,15,8],[0,8,12,12,14,15,13,2],[8,12,13,14,15,15,11,7,2]],
zones=['日冕珊瑚湾|Sunlit Lagoon','沉船藻海|Nightjar Kelp','极光冰峡|Aurora Fjord','溺城遗迹|The Drowned City','幽灯洞窟|Lantern Grotto','沸血火山|Boiling Caldera','鲸落海沟|Whalefall Trench','无光裂隙|The Black Rift'],
lords=['铁甲潮王|Ironclad','永夜乌贼|Nightfall','霜脊海龙|Frostwyrm','噬星者|Star Eater'],dens=[7,9,5,15],
modes=['生存狩猎|Survival','限时夺分|Score rush','自由探索|Free dive'],
upgrade=['咬合力|Bite force','游速|Swim speed','耐力|Stamina','代谢|Metabolism'],
upDesc=['每级提升 12% 首领伤害，满级增加一级捕食。|+12% boss damage per level. Max adds one bite tier.','每级提升 5% 巡游速度。|+5% speed per level.','每级提升 15% 冲刺时长。|+15% boost per level.','每级减少 8% 饥饿消耗。|−8% hunger per level.'];
const quests=[
['第一次出猎|The first hunt',()=>db.total,10,100,1,'累计捕食|Prey eaten'],['潜水员|Free diver',()=>db.depth,150,180,1,'最大深度 · 米|Max depth · m'],['冲破海面|Skyward',()=>db.breach,3,140,1,'跃出海面|Breaches'],['潮汐连锁|Chain reaction',()=>db.chain,12,230,1,'最高连击|Best chain'],['寻宝猎人|Treasure hunter',()=>db.chests,4,320,2,'宝箱|Chests'],['破浪者|Wavebreaker',()=>db.frenzy,4,350,2,'触发狂猎|Frenzies'],['挑衅巨兽|Giant slayer',()=>db.boss.length,1,600,3,'不同首领|Distinct bosses'],['迁徙之路|Migration',()=>db.sites.length,9,720,3,'地标|Landmarks'],['生物学家|Biologist',()=>db.bio.length,16,900,4,'物种|Species'],['深海主宰|Apex hunter',()=>db.boss.length,4,2000,6,'不同首领|Distinct bosses'],['制图师|Cartographer',()=>db.sites.length,17,1500,5,'地标|Landmarks'],['进化之巅|Evolution',()=>db.owned.length,10,2500,8,'已拥有鲨鱼|Sharks owned']];
quests.push(["破甲猎手|Hull breaker",()=>db.wrecks,5,580,3,"冲毁巡逻艇或潜航器|Ram patrols"]);
const level=i=>Math.min(10,1+Math.floor(Math.sqrt(db.xp[i]/24))),price=i=>125*(1+db.up[i])**2,eligible=i=>Sharks[i][8]()>=Sharks[i][10],ready=()=>quests.filter((q,i)=>q[1]()>=q[2]&&!db.quests.includes(i)).length;
let W=0,H=0,D=1,scene='home',mode=0,run=null,spawn=0,waypoint=-1,clock=0,camera={x:0,y:0,w:0,h:0,scale:1},keys={},pointer=null,stick=null,thrust=false,mouseBoost=false,aim=null,sharkView=0,returnScene='home',tabIndex=0;
function restoreDive(g){
 // Keep inventory, location and run progress from earlier releases.
 if(g.mods?.includes(2)){
  g.max=Math.max(1,g.max-45);g.hp=Math.min(g.hp,g.max);
 }
 for(const k of ['choices','mods','challenge','story','skill','cd'])delete g[k];
 if(g.seaVersion!==2){
  function move(o,r){
   o.x*=Reef.W/14400;o.y*=Reef.H/5200;
   Reef.resolve(o,r)
  }
  move(g.p,Math.min(64,Sharks[g.id][3]*.26));
  for(const o of g.foes)move(o,20);
  for(const o of g.mines)move(o,32);
  for(const o of g.loot)move(o,25);
  for(const b of g.bosses){
   const home=Reef.sites[dens[b.i]];
   b.x=b.hx=home.x;b.y=b.hy=home.y;b.active=false;b.phase=0;b.t=2
  }
  g.shots=[];g.fleet=null;g.seaVersion=2;g.lastMeal=g.t;g.starving=0;g.near=-1;
  g.zone=g.oldZone=Reef.biome(g.p.x,g.p.y);delete g.zoneAt
 }
 if(!g.swimmers&&window.Surface)Surface.init(g);
 g.hit='';g.boost=false;g.spent=false;g.p.vx=g.p.vy=0;g.bite=0;g.inv=Math.max(g.inv,1.1);
 g.p.omega=g.p.bank=g.p.motion=g.p.surge=g.seek=g.jaw=0;
 g.p.facing=cos(g.p.a)<0?-1:1;
 g.mouth={x:g.p.x,y:g.p.y};
 g.path=null;g.banked=g.bosses.every(b=>b.hp<=0);
 return g
}
const isTouch=navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse)').matches;
const pics={};for(const s of ['lagoon','wreck','vent','abyss','coast']){const p=new Image();p.src=s+'.webp';pics[s]=p}
function record(){return mode!==2}
function notice(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(notice.id);notice.id=setTimeout(()=>$('toast').classList.remove('show'),1800)}
function halt(){keys={};aim=stick=pointer=null;thrust=mouseBoost=false}
function grow(){return Math.min(6,Math.floor(Math.sqrt(run.eaten/8)))}
function length(){return Sharks[run.id][3]*(1+.077*grow()+.015*(level(run.id)-1))}
const power=()=>Sharks[run.id][5]+Math.floor(grow()/2)+(db.up[0]>=5?1:0);
const wild=()=>run.fury>0;
function edible(e){return wild()||e.need<=power()||run.boost&&e.need===power()+1}
function markBio(i){if(record())add(db.bio,i)}
