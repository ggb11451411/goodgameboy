import {rng,shuffled,clamp,tone,fit} from '../duet/core.js'
const pairs=s=>s.split('|').map(x=>x.split('/'))
const goals=pairs('歼灭守军/Clear the garrison|点燃三座烽台/Light all three beacons|守住城头/Hold the walls|两人抵达北门/Reach both north gates|斩首/Slay the commander')
const names=pairs('剑士/Sword|猎犬/Hound|弓兵/Bow|铁砧/Maul|祭司/Priest|领主/Lord')
const bosses=pairs('刽子手/The Headsman|雾中狼/White Fang|赤袍主教/Cardinal|冰冠骑士/Ice Crown|守墓人/Gravekeeper|无王之王/Hollow King')
const skills=pairs('横斩/Cleave|撞盾/Bash|坚守/Guard|劲弩/Bolt|缚足/Snare|急救/Mend')
export const meta={
 id:'ravenhold',name:['鸦堡','Ravenhold'],type:['双人战棋','Co-op tactics'],per:5,
 tag:['一人举盾破阵，一人架弩掩护。赶在最后一座烽台熄灭前，夺回鸦堡。','Break their line with a shield. Cover the breach with a crossbow. Retake the keep before the last fire dies.'],
 roles:pairs('持盾骑士/Shield knight|巡林弩手/Ranger'),
 chapters:pairs('灰墙/Ash Wall|犬林/Houndwood|红修道院/Red Abbey|霜隘/Frost Pass|葬鸦地/Carrion Vale|黑王座/Black Throne'),
 levels:pairs('雨中南门/South Gate|孤烟/Smoke Signal|守夜/Night Watch|绞架坡/Gallows Hill|断头台/The Block|犬吠/Hounds|湿松林/Pine Smoke|狩猎号角/Hunting Horn|旧兽径/Cold Trail|白牙/White Fang|窃经者/Thieves|三座祭坛/Altars|晚祷/Vespers|红廊/Red Gallery|焚经台/Pyre|冻湖/Frozen Lake|风雪塔/Storm Tower|长夜/Long Night|穿冰/Thin Ice|白盔/White Helm|万骨坑/Bone Pit|灯下人/Grave Fires|无碑墓/Unmarked|吊桥/Lift Bridge|守墓人/Undertaker|入瓮/Portcullis|余烬/Last Fires|落鸦/Ravenfall|王阶/King’s Stair|无王之王/Hollow King'),
 story:pairs('南门的吊桥在夜里断了。有人从城内砍断了铁链。/The bridge fell overnight. Someone cut the chains from inside.|林中猎犬认出了你的气味。它们曾替先王守夜。/The hounds know your scent. They once guarded the old king.|主教将死者的名字从祷书里撕去，塞进铠甲。/The cardinal tears names from the book of the dead and hides them in suits of armour.|湖底传来敲击声。陷入冰下的士兵还在行军。/Below the ice, the drowned battalion is still marching.|一块新立的墓碑，刻着你们两个人的名字。/A fresh stone bears both your names.|王座空着。黑色铠甲里传出了你自己的声音。/The throne is empty. Your voice calls from inside the black armour.'),
 ending:['弩手割断最后一根王旗的绳索。骑士把盾立在门外，城门从此不再上锁。','The ranger cuts down the last banner. The knight props the gate open with his shield. It will never lock again.'],
 first:[['点蓝色格移动。贴近敌人横斩，撞盾可取消敌人本轮攻击。','Move on blue tiles. Cleave up close or bash to cancel an attack.'],['点金色格移动。劲弩射程三格，缚足能中断敌人的攻击。','Move on gold. Shoot within three tiles or snare to interrupt.']],
 gear:[
 [[['长剑','Sword'],['横斩伤害 +1。','Cleave deals +1.']],[['塔盾','Pavise'],['生命 +6，坚守多挡 2 点伤害。','+6 HP. Guard absorbs 2 more.']],[['战锤','Hammer'],['撞盾伤害 +3。','Bash deals +3.']]],
 [[['鹰眼','Eagle'],['劲弩射程增加一格。','One extra tile of range.']],[['猎弩','Hunter'],['劲弩伤害 +1。','Bolt deals +1.']],[['药师','Medic'],['急救多回复 4 点，冷却更短。','Mend heals 4 more with a shorter cooldown.']]]
 ],
 help:[
 [['同时行动','Act together'],['每人每轮有 3 行动点。点周围格走一步花 1 点。普通攻击花 2 点，选择技能后点目标，点「结束」锁定，双方都结束才轮到敌军。','Both get 3 AP. Moving one space costs 1, an attack costs 2. Pick a skill then a target. Enemies act after both press End.']],
 [['红色预警','Enemy intent'],['红色斜线是敌人本轮攻击格。打断、击杀或走开都能避伤。弓兵远射，猎犬走两格，祭司会治疗。地火每轮伤害 2 点。','Striped tiles are about to be hit. Dodge, stun or kill. Hounds move twice, bows shoot from afar and priests heal. Fire deals 2 per turn.']],
 [['联手','Combos'],['弩手先射击标记敌人，骑士接横斩多打 3 点。撞盾击退，撞墙额外伤害。坚守和急救可点自己或附近队友。','Bolts mark targets. Cleave marked enemies for +3. Bash into obstacles for extra damage. Target yourself or your partner with guard or mend.']],
 [['救援','Recovery'],['队友倒下后，靠近一格点其棋子消耗 2 点救起。急救也可远程救起。两人都倒下才失败。','Stand next to a fallen ally and tap them for a 2 AP rescue, or use Mend from range. Both must fall for defeat.']]
 ]
}
const lanes=[[16,18,30,32,38],[8,12,24,29,33,44],[15,17,19,36,40],[10,22,26,38,42,48],[9,11,28,34,37,39],[8,12,22,26,36,40]]
const chapterRules=pairs('剑士逼近，弓兵远射。/Swords advance and archers fire.|猎犬会迅速包抄。/Hounds can flank at speed.|火堆灼伤双方，祭司会回血。/Fire burns both teams. Priests heal.|每隔三轮，一排冰刺落下。/Every third round ice hits a row.|每三轮有援军从北方赶来。/Reinforcements every third round.|冰雨与援军交替来袭。/Watch for storms and reinforcements.')
const bossRules=pairs('重斧横扫身边两格/Two-tile axe sweep|狼王突进并召唤猎犬/Leaps and calls hounds|主教施放十字火雨/Calls a cross of flames|骑士冻结整列/Knight freezes a column|守墓人召回亡者/Summons lost soldiers|王每轮切换攻击方式/Changes attacks every turn')
const x=p=>p%7,y=p=>Math.floor(p/7),cells=Array.from({length:56},(_,i)=>i)
const dist=(a,b)=>Math.max(Math.abs(x(a)-x(b)),Math.abs(y(a)-y(b)))
const near=(p,r=1)=>cells.filter(q=>q!==p&&dist(p,q)<=r)
const unit=(s,p)=>[...s.h,...s.e].find(a=>a.p===p)
const free=(s,p)=>p>=0&&p<56&&!s.rock.includes(p)&&!unit(s,p)
const rounds=s=>7+(s.c>>1)
function goal(s){
 const g=goals[s.mode]
 return s.mode===1?g.map(k=>k+' '+(3-s.bon.length)+'/3'):s.mode===2?g.map(k=>k+' '+Math.min(s.turn,rounds(s))+'/'+rounds(s)):s.mode===4?bosses[s.c]:g
}
export function brief(n){
 const c=n/5|0,i=n%5
 return goals[i].map((v,j)=>v+' · '+(i===4?bossRules[c][j]:chapterRules[c][j]))
}
export function summary(s){
 return [`第 ${s.turn} 轮 · 击倒 ${s.kills} 人 · 救援 ${s.saves} 次`,`Round ${s.turn} · ${s.kills} defeated · ${s.saves} rescues`]
}
function spawn(s,p,k){
 const hp=[7,5,5,11,6,25+s.c*3][k]+Math.floor(s.c/2)
 s.e.push({p,k,hp,max:hp,id:++s.id,stun:0,zone:[],mark:0})
}
export function make(n,g=[0,0]){
 const c=n/5|0,mode=n%5,r=rng(n*2311+377)
 const s={n,c,mode,g,id:0,turn:1,kills:0,saves:0,bon:mode===1?[1,27,28]:[],exits:mode===3?[1,5]:[],
  rock:lanes[(n+c*2)%6].map(p=>c%2?y(p)*7+6-x(p):p).filter(p=>![1,5,27,28,24].includes(p)&&!(mode===4&&p===10)),
  fire:[],ice:[],h:[],e:[],fx:[],steps:0,result:0}
 for(let i=0;i<2;i++){
  const max=i?15:21+(g[0]===1?6:0)
  s.h.push({p:i?54:50,hp:max,max,ap:3,guard:0,cd:[0,0,0],done:false})
 }
 const spots=shuffled([0,3,6,7,9,11,13,15,19,21,25,31,35],r).filter(p=>free(s,p))
 if(mode===4)spawn(s,10,5)
 const types=[[0,2,0,1,2,0,3],[1,0,1,2,1,3,2],[0,4,2,0,3,2,1],[3,0,2,1,3,4,2],[1,4,3,0,2,1,0],[3,2,4,1,3,0,2]][c]
 const count=[5,4,4,5,3][mode]+(c>=3?1:0)
 for(let i=0;i<count;i++)spawn(s,spots[i],types[(i+mode)%types.length])
 if(c>=2)s.fire=shuffled(cells.filter(p=>p>=14&&p<42&&free(s,p)&&!s.bon.includes(p)),r).slice(0,c===2?5:3)
 plan(s);return s
}
function closest(s,p){
 return s.h.filter(a=>a.hp>0).sort((a,b)=>dist(a.p,p)-dist(b.p,p)||a.hp-b.hp)[0]
}
function plan(s){
 s.ice=[]
 if((s.c===3||s.c===5)&&s.turn%3===0)s.ice=cells.filter(p=>y(p)===y(s.h[s.turn%2].p))
 for(const e of s.e){
  e.zone=[];e.stun=0
  const a=closest(s,e.p)
  if(!a)continue
  const d=dist(a.p,e.p)
  if(e.k===5){
   const style=s.c===5?(s.turn-1)%5:s.c
   if(style===0&&d<=2)e.zone=near(e.p,2)
   if(style===1&&d<=2)e.zone=[a.p,...near(a.p)]
   if(style===2)e.zone=cells.filter(p=>(x(p)===x(a.p)||y(p)===y(a.p))&&dist(p,a.p)<=2)
   if(style===3)e.zone=cells.filter(p=>x(p)===x(a.p))
   if(style===4)e.zone=s.h.map(h=>h.p)
  }else if(d<=[1,1,3,1,2][e.k])e.zone=e.k===3?near(e.p):[a.p]
 }
}
function fx(s,p,text,color){s.fx.push([p,text,color,++s.steps]);s.fx=s.fx.slice(-9)}
function damage(s,a,n){
 if(!a||a.hp<=0)return
 n=Math.max(0,n-(a.guard||0));a.hp=Math.max(0,a.hp-n)
 fx(s,a.p,'−'+n,'#ffd3bb')
 if(a.k!=null&&a.hp<=0){s.e.splice(s.e.indexOf(a),1);s.kills++}
 if(a.hp<=0&&a.ap!=null){a.done=true;a.ap=0}
}
function finish(s){
 if(s.h.every(a=>!a.hp))s.result=-1
 else if([s.e.length===0,!s.bon.length,s.turn>rounds(s),s.h.every(a=>a.hp&&s.exits.includes(a.p)),!s.e.some(e=>e.k===5)][s.mode])s.result=1
}
function enemies(s){
 for(const e of [...s.e]){
  if(e.stun)continue
  if(e.zone.length){
   for(const a of s.h)if(e.zone.includes(a.p))damage(s,a,[3,2,2,5,2,5][e.k])
  }else for(let j=0;j<(e.k===1||e.k===5&&s.c===1?2:1);j++){
   const a=closest(s,e.p)
   if(!a||dist(e.p,a.p)<=1)break
   const choices=near(e.p).filter(p=>free(s,p))
   const score=p=>dist(p,a.p)*3+(s.fire.includes(p)?2:0)+Math.abs(x(p)-x(a.p))*.1
   choices.sort((p,q)=>score(p)-score(q))
   if(choices.length)e.p=choices[0]
  }
  if(e.k===4){
   const ally=s.e.filter(a=>a!==e&&dist(a.p,e.p)<=3&&a.hp<a.max).sort((a,b)=>a.hp-b.hp)[0]
   if(ally){ally.hp=Math.min(ally.max,ally.hp+2);fx(s,ally.p,'+2','#9ddcb3')}
  }
 }
 for(const a of [...s.e,...s.h])if(s.fire.includes(a.p)||s.ice.includes(a.p))damage(s,a,2)
 const reinforcements=s.mode===2||s.mode===4&&[1,4,5].includes(s.c)||s.c>=4&&s.mode!==0
 if(reinforcements&&s.turn%(s.mode===2?2:3)===0&&s.e.length<9){
  const p=[3,0,6,7,13].find(p=>free(s,p));if(p!=null)spawn(s,p,s.c===1?1:s.turn%3)
 }
 s.turn++
 for(const h of s.h){h.guard=0;h.ap=h.hp?3:0;h.done=!h.hp;h.cd=h.cd.map(n=>Math.max(0,n-1))}
 for(const e of s.e)e.mark=Math.max(0,e.mark-1)
 plan(s);finish(s)
}
const cost=[2,2,1,2,2,1]
export function options(s,i,skill){
 const h=s.h[i],a=s.h[1-i],k=skill+3*i,out={}
 if(s.result||h.done||!h.hp)return out
 if(h.ap>=1&&skill===0)for(const p of near(h.p))if(free(s,p))out[p]='move'
 if(h.ap>=2&&!a.hp&&dist(a.p,h.p)<=1)out[a.p]='rescue'
 if(h.ap<cost[k]||h.cd[skill])return out
 if(skill===2){
  for(const ally of s.h)if(dist(ally.p,h.p)<=(i?3:1)&&(i||ally.hp))out[ally.p]='support'
 }else{
  const range=i?3+Number(s.g[1]===0&&skill===0):1
  for(const e of s.e)if(dist(e.p,h.p)<=range)out[e.p]='attack'
 }
 return out
}
export function action(s,i,[op,p,j,turn]){
 if(s.result||turn!==s.turn||s.h[i].hp<=0)return
 const h=s.h[i],a=s.h[1-i]
 if(op==='end'){h.done=!h.done;if(s.h.every(a=>a.done))enemies(s);return}
 if(op!=='use'||!Number.isInteger(p)||![0,1,2].includes(j))return
 const use=options(s,i,j)[p]
 if(!use)return
 if(use==='move'){
  h.p=p;h.ap--
  if(s.bon.includes(p)){s.bon.splice(s.bon.indexOf(p),1);fx(s,p,'✦','#ffc978');h.hp=Math.min(h.max,h.hp+3)}
 }else if(use==='rescue'){
  h.ap-=2;a.hp=6;a.done=false;a.ap=1;s.saves++;fx(s,p,'+6','#c4edaf')
 }else{
  const k=j+3*i,target=unit(s,p)
  h.ap-=cost[k];h.cd[j]=[0,3,2,0,3,s.g[1]===2?2:3][k]
  if(k===0){
   const mark=target.mark;target.mark=0
   damage(s,target,5+Number(s.g[0]===0)+(mark?3:0))
   for(const e of [...s.e])if(e!==target&&dist(e.p,h.p)<=1)damage(s,e,2)
  }
  if(k===1||k===4){
   target.stun=1;target.zone=[]
   let power=k===1?3+3*Number(s.g[0]===2):3
   if(k===1){
    const tx=2*x(p)-x(h.p),ty=2*y(p)-y(h.p)
    if(tx>=0&&tx<7&&ty>=0&&ty<8&&free(s,tx+ty*7))target.p=tx+ty*7
    else power+=3
   }
   damage(s,target,power)
  }
  if(k===2){target.guard=s.g[0]===1?6:4;fx(s,p,'◆','#a1d9ff')}
  if(k===3){target.mark=2;damage(s,target,4+Number(s.g[1]===1))}
  if(k===5){
   if(!target.hp){s.saves++;target.done=false;target.ap=1}
   const heal=s.g[1]===2?8:4
   target.hp=Math.min(target.max,target.hp+heal);fx(s,p,'+'+heal,'#ace3b2')
  }
 }
 finish(s)
}

export function mount({$,t,en,side:i,send,local,swap,get,toast}){
 const W=700,H=810,S=90,X=35,Y=45
 $('board').innerHTML='<canvas width="1050" height="1215" id="world"></canvas>'
 $('side').innerHTML=`<div id="task" class="me"></div><div id="health"></div><div class="actions" id="abilities"><button id="act0"></button><button id="act1"></button><button id="act2"></button><button class="main" id="end"></button>${local?'<button id="swap">'+t('切换角色','Swap role')+'</button>':''}</div><div class="rule" id="hint"></div><div class="rule desk">${t('红纹是下一轮的攻击范围。点敌人查看类型。两人点结束后，敌军才会行动。','Stripes show incoming attacks. Tap a distant enemy for intel. Enemies move once both press End.')}</div>`
 const cv=$('world'),c=cv.getContext('2d'),pieces=new Image(),bg=new Image()
 bg.src='court.webp';pieces.src='pieces.webp';c.scale(1.5,1.5)
 const resize=()=>fit(cv,W,H);resize();const observer=new ResizeObserver(resize);observer.observe($('board'))
 const colors=['#8fd5ff','#f9cd73','#ff7871'],mine=colors[i]
 const hints=pairs('点亮格移动，点邻敌横斩。/Move on lit squares or cleave an adjacent foe.|点相邻敌人，击退并打断。/Knock back and stun an adjacent enemy.|点自己或相邻队友，格挡本轮伤害。/Guard yourself or an adjacent ally.|点亮格移动，点红圈敌人射击。/Move on lit squares or shoot a red ring.|选择红圈目标，打断其攻击。/Stun a target in a red ring.|点你或三格内的搭档，治疗或复活。/Heal or revive an ally within 3 tiles.')
 let sel=0,turn=-1,update='',last=0,positions={},fx=[],lastFx=0
 if(local)$('swap').onclick=swap
 $('end').onclick=()=>{send('end',0,0,get().turn);tone(165,.2,'triangle')}
 for(let j=0;j<3;j++)$('act'+j).onclick=()=>{sel=j;update=''}
 cv.onpointerdown=e=>{
  const rect=cv.getBoundingClientRect(),cx=Math.floor(((e.clientX-rect.left)/rect.width*W-X)/S),cy=Math.floor(((e.clientY-rect.top)/rect.height*H-Y)/S)
  if(cx<0||cy<0||cx>6||cy>7)return
  const p=cx+cy*7,s=get(),u=unit(s,p),a=options(s,i,sel)[p]
  if(a){send('use',p,sel,s.turn);sel=0;update='';tone(a==='move'?200:130,.17,'triangle',.09,.25);return}
  if(u&&u.k!=null)toast(t(u.k===5?bosses[s.c]:names[u.k])+' · HP '+u.hp+' · '+(u.stun?t('已晕眩','Stunned'):u.zone.length?t('准备攻击','Attacking'):t('准备移动','Moving')))
  else toast(t(s.h[i].done?['已结束，等待搭档','Waiting for partner']:['点高亮格，或选择技能','Tap a lit tile or select a skill']))
 }
 const text=(str,x,y,size,fill='#fff')=>{c.fillStyle=fill;c.font='bold '+size+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeStyle='#090907';c.strokeText(str,x,y);c.fillText(str,x,y)}
 const ring=(x,y,r,color,w=2)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 const tx=p=>X+x(p)*S+S/2,ty=p=>Y+y(p)*S+S/2
 function portrait(k,x,y,r){
  c.save();c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#121113';c.shadowBlur=12;c.shadowColor='#000';c.fill();c.shadowBlur=0;c.clip()
  const len=pieces.naturalWidth/3
  if(len)c.drawImage(pieces,(k%3)*len,Math.floor(k/3)*len,len,len,x-r,y-r,r*2,r*2)
  c.restore()
 }
 function draw(s,dt,time){
  const h=s.h[i],ally=s.h[1-i]
  if(turn!==s.turn){if(turn>0)tone(115,.32,'sawtooth',.035,.33);turn=s.turn;sel=0}
  const tag=[turn,h.ap,h.hp,h.done,ally.hp,ally.done,s.steps,sel,s.bon.length].join()
  if(update!==tag){
   update=tag
   $('task').textContent=t(goal(s))+'　·　'+t('回合 ','Turn ')+turn
   $('health').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:${mine}">${t(meta.roles[i])}　${h.hp}/${h.max}</b><b>${h.ap} AP</b><small>${ally.done?t('搭档已结束','Ally done'):t('搭档','Ally')+' '+ally.hp+' HP'}</small></div>`
   $('hint').textContent=h.hp===0?t('等待队友靠近救援','Waiting for rescue'):h.done?t('等待搭档结束行动','Waiting for partner'):!h.ap?t('点「结束」确认本轮行动。','Press End to confirm.'):t(hints[i*3+sel])
   for(let j=0;j<3;j++){
    const k=i*3+j,b=$('act'+j)
    b.textContent=t(skills[k])+' · '+(h.cd[j]?t('冷却 ','CD ')+h.cd[j]:cost[k]+' AP')
    b.disabled=h.done||!!h.cd[j]||h.ap<(j?cost[k]:1);b.className=j===sel?'on':''
   }
   $('end').textContent=h.done?t('取消结束','Undo end'):t('结束行动','End turn');$('end').disabled=!h.hp
  }
  if(time-last<28)return
  const delta=Math.min(1,(time-last)/110);last=time
  if(bg.naturalWidth)c.drawImage(bg,0,0,W,H)
  c.fillStyle=['#0b182440','#10311c44','#5c231843','#5183aa35','#321b3947','#1b0b0b4c'][s.c];c.fillRect(0,0,W,H)
  const targets=options(s,i,sel),danger=new Set(s.e.flatMap(e=>e.zone))
  for(const p of cells){
   const a=tx(p),b=ty(p)
   c.fillStyle=targets[p]==='move'?mine+'45':(p%2?'#0003':'#0001')
   c.fillRect(a-44,b-44,88,88);c.strokeStyle=targets[p]==='move'?mine:'#dbd0b652';c.lineWidth=targets[p]==='move'?2:1;c.strokeRect(a-44,b-44,88,88)
   if(danger.has(p)||s.ice.includes(p)){
    const col=s.ice.includes(p)?'#66ccff':'#ff5848'
    c.fillStyle=col+'44';c.fillRect(a-43,b-43,86,86);c.strokeStyle=col+'90';c.lineWidth=3
    for(let j=-70;j<=70;j+=14){c.beginPath();c.moveTo(a-42+Math.max(0,j),b+42+Math.min(0,j));c.lineTo(a+42+Math.min(0,j),b-42+Math.max(0,j));c.stroke()}
   }
   if(s.rock.includes(p)){portrait(8,a,b,35);ring(a,b,35,'#969389',2)}
   if(s.fire.includes(p)||s.bon.includes(p)||s.exits.includes(p)){
    c.save();c.shadowBlur=20;c.shadowColor='#ffad50';text(s.fire.includes(p)?'♨':s.bon.includes(p)?'✦':'♜',a,b,45+Math.sin(time*.005)*3,s.fire.includes(p)?'#ff6d3b':'#ffda6a');c.restore()
   }
   if(targets[p]==='move')ring(a,b,7,mine,3)
  }
  for(const a of [...s.e,...s.h]){
   const k=a.k!=null?a.k+2:s.h.indexOf(a),id=k<2?'h'+k:'e'+a.id,r=k===7?34:30,col=colors[Math.min(k,2)]
   const pos=positions[id]??=[tx(a.p),ty(a.p)]
   pos[0]+=(tx(a.p)-pos[0])*delta;pos[1]+=(ty(a.p)-pos[1])*delta
   const [xx,yy]=pos
   if(k===i||targets[a.p])ring(xx,yy,40,targets[a.p]==='attack'?'#ff8175':k===i?mine:'#bde89f',3+Math.sin(time*.005))
   c.save();if(!a.hp)c.globalAlpha=.44
   portrait(k,xx,yy-4,r);ring(xx,yy-4,r,col,3);c.restore()
   c.fillStyle='#130e0b';c.fillRect(xx-32,yy+22,64,9);c.fillStyle=col;c.fillRect(xx-30,yy+24,60*a.hp/a.max,5)
   text(a.hp||'+',xx+23,yy+20,22,a.hp?'#fff':'#8affba')
   if(a.mark||a.guard||a.stun||k===i)text(a.stun?'×':a.mark?'✦':a.guard?'◆':'▼',xx-24,yy-25,21,a.stun?'#fff':'#ffe39c')
  }
  for(const [p,label,col,n] of s.fx)if(n>lastFx){fx.push([p,label,col,time]);lastFx=n;tone(label.startsWith('−')?140:410,.13,'triangle',.045)}
  fx=fx.filter(f=>time-f[3]<820)
  for(const [p,v,col,start] of fx){const life=(time-start)/820;c.globalAlpha=1-life**2;text(v,tx(p),ty(p)-6-50*life,31,col);c.globalAlpha=1}
  for(let j=0;j<47;j++){const q=(time*.021*(1+j%4)+j*127)%H;c.fillStyle=s.c===3?'#fff9':'#ffcb7785';c.fillRect((j*211+Math.sin(q*.012+j)*13)%W,s.c===3?q:H-q,2,3)}
 }
 return {draw,destroy(){observer.disconnect()}}
}
