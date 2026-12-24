'use strict';
// A run has a persistent itinerary. Only the two roads across a fork can see its middle site.
const widths=[1,2,3,1,2,3,2,1];
function roadsFrom(s,row,next){
 let a=widths[s],b=widths[s+1];
 if(a===1||b===1)return true;
 return Math.abs((row/(a-1))-(next/(b-1)))<=.501
}
function fillAtlas(){
 if(R.itinerary){
  // Correct any save resumed between the atlas launch and its migration fix.
  if(R.exclusive==null&&R.stage!=='chart')restoreRoomPin();
  return
 }
 // Derive a stable itinerary until the v1 run next commits a checkpoint.
 let n=R.seed??(R.stage==='chart'?Math.floor(Math.random()*4294967296):
  (Math.floor(R.seconds*1000)+R.plan*73+R.depth*137+R.w*2917)>>>0);R.seed=n;
 const randInt=k=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*k)};
 R.path??=[];
 let floorBag=[];
 R.itinerary=range(48).map(d=>{
  const z=d>>3,s=d%8,alt=randInt(2),god=randInt(10),entrance=[1,3,5,7,10,9][z];
  if(!s)floorBag=range(ruins.length).filter(j=>j!==entrance);
  return range(widths[s]).map(i=>{
   if(s===3||s===7)return {bid:2*z+(s===7?1:0),task:0,risk:false,plan:0,waves:1};
   if(z===3&&s===5&&i===1)return {bid:12,task:0,risk:false,plan:0,waves:1};
   let rest=s===2&&i===1,elite=s>0&&i===(alt?widths[s]-1:0);
   let task=s===0?8:d===1?(elite?1:5):elite?[0,1,3,4][(d+z+alt)%4]:[2,5,6,7,3,0,1][(d*3+i+z+alt)%7];
   let waves=[8,2,5,6,7].includes(task)?1:task===1?2:2+(z>1&&s!==0?1:0);
   let formMap=s===0?entrance:rest?0:floorBag.splice(randInt(floorBag.length),1)[0];
   return {bid:-1,plan:randInt(20),formMap,task,risk:elite,god:(god+3*i)%10,reward:elite?3:1+randInt(2),waves,rest}
  })
 });
 if(R.stage!=='chart')R.legacyUntil=R.depth;
 if(R.stage!=='chart')R.path[R.depth]??=R.secret&&R.depth===29?1:0;
 if(R.stage!=='chart')restoreRoomPin();
 if(R.stage==='gate'&&R.routes){
  let d=R.depth+1;
  if(d<48){
   let col=R.itinerary[d],open=range(col.length).filter(i=>!i||!(col[i].bid===12)).filter(i=>!(d%8)||roadsFrom(d%8-1,R.path[R.depth],i));
   R.routes.filter(r=>r.bid<0).slice(0,open.length).forEach((r,j)=>{col[open[j]]={...r,formMap:r.plan%ruins.length,waves:r.task===2?1:r.waves}})
  }
 }
}
function restoreRoomPin(){
 const d=R.depth,arr=R.itinerary[d],row=R.path[d]??0;
 if(!arr?.[row])return;
 const shape=R.formMap??R.plan%ruins.length;
 // Retain the current room, including its enemy objective, waves and rewards.
 // Past routes did not exist in v1. Only mark steps that have a known selection.
 if(d===29&&R.secret&&R.stage!=='battle'){R.path[d]=1;return}
 const old=arr[row];
 if(R.bid<0&&!R.rest&&old.formMap!==shape){
  for(let i=d;i<8*(1+(d>>3));i++)for(let o of R.itinerary[i]){
   if(o!==old&&!o.rest&&o.bid<0&&o.formMap===shape)o.formMap=old.formMap??shape
  }
 }
 arr[row]={...old,task:R.task,bid:R.bid,plan:R.plan,formMap:shape,waves:R.waves,risk:!!R.risk,
  god:R.god??old.god??0,reward:R.reward??0,rest:!!R.rest};
 R.path[d]=row
}
function stageRoutes(d){
 return R.itinerary[d].map((o,i)=>({...o,row:i})).filter(o=>d%8===0||roadsFrom(d%8-1,R.path[d-1]||0,o.row))
}
const mapIcon='M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15M16 6v15';
const skullIcon='M5 15C0 11 4 2 12 2s12 9 7 13l-3 2v4H8v-4zM8 10a1 1 0 1 0 0 .1M16 10a1 1 0 1 0 0 .1M12 17v4';
function sigil(o){
 if(o.bid===12)return 'soul';
 if(o.bid>=0)return skullIcon;
 if(o.rest)return 'M2 12h20l-4 6H6l-4-6M6 21h12M14 2q-4 2-2 4t-2 4M7 5q-3 2-1 4M18 5q-3 2-1 4';
 if(o.risk)return 'fire';if(o.task===8)return 'book';
 return [0,'M12 1v22M1 12h22M21 12a9 9 0 1 0 0 .1M15 12a3 3 0 1 0 0 .1','soul','dash',6,'M6 21h12M12 14v7M7 14l-2-8 7-4 7 4-2 8zM12 6v5', 'M5 22V3l14 3-14 7','M3 17h18l-3-6q0-9-6-9t-6 9zM9 20q3 4 6 0'][o.task]
}
function roadName(o){return o.bid>=0?L(bosses[o.bid][0]):o.rest?L('旅人营火|Wayside fire'):L(ruins[o.formMap??o.plan%12][0])}
function roadTint(o){return o.bid===12?'#ddabff':o.bid>=0?'#ffd57d':o.rest?'#8fe3c6':o.risk?'#ff8c68':'#ffdda0'}
function roadInfo(o,z){
 if(o.bid===12)return R.seals<3?L('暗门 · 需要 3 枚精英印记|Hidden · Needs 3 elite seals'):L('镜中决斗 · 复活 +1，解锁归名|Mirror duel · Revive & the Roll of Names');
 if(o.bid>=0)return L(bosses[o.bid][4]);
 if(o.rest)return L('休战 · 疗伤、重铸或换取一封遗书|Truce · Heal, reforge or take a letter');
 if(o.task===8)return L(crossings[z][0])+' · '+L(crossings[z][2]);
 return L(o.task===3?omens[z]:goals[o.task])+' · '+(o.risk?L('精英印记|Elite seal')+' +1 · ':'')+(schools[o.god]?L(schools[o.god][0])+' · ':'')+L(['神赐|Boon','回复 16|Heal 16','金币 +42|42 gold','生命 +6|6 life'][o.reward])
}
function graph(z,focus,select,inspect){
 let at=z*8,paths='',pins='';
 function point(s,i){
  let v=widths[s],x=6+s*88/7,y=v===1?[48,0,0,54,0,0,0,46][s]:v===2?[29,71][i]:[15,50,85][i];
  return [x,y]
 }
 for(let s=0;s<8;s++){
  let d=at+s;
  for(const [i,o] of R.itinerary[d].entries()){
   let [x,y]=point(s,i),past=R.path[d]===i,live=d===focus&&(R.path[d]!=null?past:s===0||roadsFrom(s-1,R.path[d-1]||0,i)),off=o.bid===12&&R.seals<3;
   if(s)for(let j=0;j<widths[s-1];j++)if(roadsFrom(s-1,j,i)){
    let done=past&&R.path[d-1]===j,lit=live&&R.path[d-1]===j,peek=select?.d===d-1&&select.i===j;
    let [a,b]=point(s-1,j);
    paths+='<path class="'+(done?'taken':lit?'lit':peek?'peek':'')+'" d="M'+a*6+' '+b*3.4+' C'+(a+5)*6+' '+b*3.4+' '+(x-5)*6+' '+y*3.4+' '+x*6+' '+y*3.4+'"/>'
   }
   let chosen=select?.d===d&&select.i===i;
   pins+=btn(icon(off?'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4':past&&d<focus?'M3 12l6 6L21 5':sigil(o)),
    ()=>inspect(d,i),'pin'+(past?' visited':'')+(live?' near':'')+(chosen?' seen':'')+(off?' sealed':''),false,
    'style="left:'+x+'%;top:'+y+'%;--pin:'+roadTint(o)+'" aria-label="'+(s+1)+' · '+roadName(o)+'"')
  }
 }
 return '<div class="region z'+z+'"><svg class="roads" viewBox="0 0 600 340" preserveAspectRatio="none">'+paths+'</svg>'+pins+'</div>'
}
function drawChart(z,focus,select=null,back=null){
 fillAtlas();
 const choosing=!back,rows=stageRoutes(focus),active=z===Math.floor(focus/8);
 let sel=select||{d:active?focus:8*z,i:active?(R.path[focus]??rows[0].row):0},o=R.itinerary[sel.d][sel.i];
 let inspect=(d,i)=>drawChart(z,focus,{d,i},back);
 let onSite=back&&R.path[focus]!=null;
 let isNow=active&&sel.d===focus&&(onSite?sel.i===R.path[focus]:rows.some(q=>q.row===sel.i));
 page(choosing?'gate':'chartView',()=>{
  let tabs='<nav class="chapters">'+numerals.map((v,i)=>btn(v,()=>drawChart(i,focus,null,back),'realmTab '+(i===z?'here':'')+(i===Math.floor(focus/8)?' now':''),false,'aria-label="'+L(realms[i])+'"')).join('')+'</nav>';
  let heading='<div class="mapTitle"><div>'+kicker(L('六境舆图|ATLAS')+'　/　'+(focus+1)+' · 48')+'<h2>'+L(realms[z])+'</h2></div>'+
   (back?backBtn(back):btn(icon('book')+L('行记|Log'),()=>logbook(()=>drawChart(z,focus,sel,back))))+'</div>';
  let pick='<div class="exits">'+rows.map(q=>{
   let off=q.bid===12&&R.seals<3;
   return btn('<i>'+icon(sigil(q))+'</i><div><strong>'+roadName(q)+'</strong><p>'+roadInfo(q,z)+'</p></div>'+icon('next'),()=>followRoad(q,focus),'road'+(q.row===sel.i&&isNow?' light':''),off,'style="--pin:'+roadTint(q)+'"')
  }).join('')+'</div>';
  let detail='<div class="preview">'+small((sel.d%8+1)+' / 8　'+(isNow?(onSite?L('当前位置|Here'):L('可达|Open')):R.path[sel.d]===sel.i?L('足迹|Trail'):L('侦察|Scout')))+'<strong>'+roadName(o)+'</strong>'+para(roadInfo(o,z))+(R.leaves?.[sel.d]?Fragments.line(R.leaves[sel.d]):'')+'</div>';
  return '<div class="cartography" style="--tone:'+colors[z]+'"><div>'+heading+tabs+graph(z,focus,sel,inspect)+
   '<div class="legend">'+icon('fire')+L('精英|Elite')+icon(skullIcon)+L('首领|Boss')+icon(sigil({rest:true}))+L('营火|Rest')+'<span>'+L('印记 |Seals ')+R.seals+' / 3</span></div></div><div class="routeMenu">'+
   '<div class="account">'+hpText()+'</div>'+
   (!isNow||back?detail:'')+
   (choosing&&active?small(focus?L('选择去路|Choose a path'):L('铜铃初响|THE FIRST TOLL'))+pick:
    !active?footer(goBtn(L('返回当前位置|Return to trail'),()=>drawChart(focus>>3,focus,null,back))):btn(icon('book')+L('同行者与约定|Promises'),()=>logbook(()=>drawChart(z,focus,sel,back))))+
   (active&&choosing&&isNow?(focus===R.replyAt?Fragments.line(R.reply):focus===0?para(L('点地名出发。淡金色标记处留有字迹。|Tap a route. Pale gold marks a note.')):''):'')+
   '</div></div>'
 },'atlasBox')
}
function gates(){
 let d=R.stage==='chart'?0:R.depth+1;
 drawChart(d>>3,d)
}
function atlasPause(){
 if(mode!=='battle')return;
 drawChart(Z,R.depth,null,battle)
}
function makeGates(){
 R.stage='gate';commitRun();gates()
}
function followRoad(o,d){
 if(o.bid===12&&R.seals<3)return;
 if(o.bid===12&&!o.confirmed){
  page('reflection',()=>center(L(bosses[12][0]),L('倒生林  /  暗门|WEALD  /  HIDDEN'))+
    scene(11,L(people[11][0]),L(gateLines[12]),L(wardBook[12][1]))+
    footer(backBtn(gates)+goBtn(L('走入镜中|Enter the mirror'),()=>followRoad({...o,confirmed:true},d))),'narrow');return
 }
 R.path[d]=o.row;R.depth=d;Z=d>>3;S=d%8;hero=arms[R.w];
 Object.assign(R,{god:-1,reward:0,rest:false,formMap:0},o);
 if(o.rest){R.stage='camp';commitRun();camp();return}
 R.stage='battle';commitRun();if(o.bid>=0)Cinema.play(o.bid,false,enter);else enter()
}
function school(){
 page('school',()=>center(L('开刃|First temper'),L(hero[0])+'　/　'+L('本轮招式|TECHNIQUE'),L('二选一，持续至本次征途结束。|Choose a technique for this ascent.'))+
 Fragments.line()+deck(styles[R.w].map(([n,d],i)=>btn(icon(R.w)+title(L(n))+para(L(d))+small(L('刻入遗兵|Imprint')+'　→'),()=>{
  R.style=i;afterGift()
 },'card',false,'style="--c:'+hero[7]+'"')),'two'),'narrow',true)
}
function camp(){
 let z=Z;
 const acts=[
  ['包扎伤口|Tend wounds','回复 45 生命，补充 12 护盾。|Heal 45 and gain 12 ward.',()=>{heal(45);R.shield=Math.min(60,R.shield+12)}],
  ['重铸遗兵|Reforge',L(styles[R.w][R.style===0?1:0][0])+' · '+L(styles[R.w][R.style===0?1:0][1]),()=>R.style=R.style===0?1:0],
  ['拆开遗书|Unseal the letter','读信，获得两次重掷和一枚记忆。|Read a letter. Gain two rerolls and a memory.',()=>{R.rerolls+=2;unique(R.letters,z);unique(db.echoes,z)}]
 ];
 page('camp',()=>center(L('旅人营火|Wayside fire'),L(realms[z]),hpText())+Fragments.line()+deck(acts.map(([n,d,f],i)=>btn(title(L(n))+para(L(d)),()=>{
  f();Fragments.rememberRoom();db.best=Math.max(db.best,R.depth+1);
  if(i===2){R.stage='letter';commitRun();readLetter()}
  else afterGift()
 },'card'))),'narrow')
}
function readLetter(){
 page('letter',()=>scene(Z*2,L(letters[Z][0]),L(letters[Z][1]))+footer(goBtn(L('收起遗书|Keep letter'),afterGift)),'narrow')
}
