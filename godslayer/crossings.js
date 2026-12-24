'use strict';
// Entering each realm is a short continuous journey across the field.
// The previous witnesses determine the ally and reward waiting at the far end.
const crossings=[
 ['铜铃渡桥|Carry the bell','拾起铜铃|Take the bell','把铃送到对岸|Reach the far tower','铁链还拴着棺盖。先帮我砍断它。|The lid is chained. Help me cut it loose.','听见了吗？东塔里，还有一个我。|Hear that? Another me in the far tower.','她在你掌心写了一个「家」字。|She traces “home” in your palm.'],
 ['夜渡|Night passage','解开渡船的缆索|Free the ferry','赶在潮前靠岸|Reach the landing','没有船夫。是谁在水下替我们撑篙？|No boatman. Who is pushing us from below?','潮水来了，跟着那盏灯！|The tide! Follow the lantern!','那只破铃响了三声。码头上的绳索自己松开了。|Three chimes. The ropes slip loose by themselves.'],
 ['盗火入炉|Steal a coal','从风箱取火|Light the coal','带火点燃王炉|Ignite the furnace','有个人在炉子里喊冷。|Someone inside the furnace is shivering.','跑，脚下的铁要化了！|Run. The iron is melting beneath us!','披风缝里的线冒了烟。上面绣着你的姓氏。|Your cloak smolders along a seam embroidered with your family name.'],
 ['根下旧坟|Below the roots','找到旧日墓碑|Find the old stone','到树根下安葬|Bury it at the roots','往年这个时候，我都来这里给你除草。|Every year I come here and pull weeds for you.','小心，根须会追着脚印长。|Look out. Roots follow your tracks.','碑角歪了。你好像已经扶正过它千百次。|The stone tilts. You have righted it a thousand times.'],
 ['亡星引路|A star to steer by','拾取陨星|Take the fallen star','让星光归位|Restore its orbit','天上缺的那一颗，正好掉在我家门口。|The missing star landed on our doorstep.','星光会拐弯。留意脚下！|Starlight turns corners. Mind your feet!','两片星图叠合，你看清了一条被刮掉的细线。|The two charts overlap. A scraped-out stroke appears.'],
 ['列王的葬礼|Funeral of kings','取回礼冠|Take the crown','送抵日落门|Reach the gate of dusk','他们把两把椅子并排放好。一把大，一把小。|Two chairs side by side. One large and one small.','替我们抬棺的人来了。|Here come our pallbearers.','你把礼冠倒扣在地上。露水一滴滴落进来。|You turn the crown upside down. Dew gathers inside it.']
];
function crossingLine(s){
 mission.say=L(s);mission.until=elapsed+3.5
}
function beginCrossing(){
 if(R.task!==8)return;
 mission.tag=land.anchors.slice(1).map(q=>({x:q.x,y:q.y}));
 mission.safe=false;mission.ticks=0;
 crossingLine(crossings[Z][3])
}
function cargoTarget(){
 return mission.count===0&&foes.length?null:mission.tag[mission.count]
}
function cargoStep(dt){
 const m=mission,q=cargoTarget(),story=crossings[Z];
 if(m.count===0){
  if(!q)return;
  if(!m.safe){m.safe=true;notice(L(story[1]),1.6);ring(q,154,colors[Z])}
  if(dist(P,q)>69)return;
  m.count=1;ring(P,156,colors[Z]);tone('perfect');crossingLine(story[4]);
  const end=m.tag[1],lineup=[[1,2,4],[9,10,12,7],[18,14,15,16],[23,25,26,21],[31,30,29,32],[35,38,37,39,34]][Z];
  const tiles=land.tiles.filter(b=>!b.span&&dist(P,b)>167&&rocks.every(r=>dist(b,r)>52)).sort((a,b)=>dist(a,end)-dist(b,end));
  for(let i=0;i<lineup.length;i++){
   let b=tiles[i]||end,e=spawn(lineup[i],{x:b.x,y:b.y});
   if(i===0||Z>=2&&i===1){e.tag=true;e.hp=e.max*=1.5}
  }
  if(Z>0&&R.choices?.[Z*2-1]===0){shield(12);label(P,L('同行 · 护盾|ALLY · WARD'),'#89ffe8',true)}
  trigger(8,nearest(P));return
 }
 if(m.count>1)return;
 m.ticks-=dt;
 if(m.ticks<=0){
  m.ticks=[4,2.6,1.5,2.9,3.3,3.4][Z];
  if(Z===2)warn(P,78,.95,12,{pool:true});
  else if(Z===5)warn(q,289,1.24,15,{inner:104});
  else hazard()
 }
 if(dist(P,q)<82&&!foes.some(e=>e.hp>0&&e.tag)){
  m.count=2;ring(q,218,colors[Z]);sparks(P,'#ffe783',28);crossingLine(story[5])
 }
}
function cargoCaption(){
 if(!mission||R.task!==8)return '';
 if(!mission.count&&foes.length)return L('击退守军|Defeat the guards');
 if(mission.count===1&&foes.some(e=>e.tag))return L('击杀金印守卫|Slay the marked guards');
 return L(crossings[Z][mission.count===0?1:2])
}
function cargoDraw(){
 if(!mission||R.task!==8||mission.count!==1)return;
 const x=P.x-34*P.look,y=P.y-54+6*sin(clock*5);
 glow(x,y,37,colors[Z]);gem(x,y,6,13,'#ffcf71');gem(x,y,3,10,'#fffbd2');
 if(Z===0){
  g.strokeStyle='#f9d49b';g.lineWidth=2.7;g.beginPath();g.arc(x,y,10,pi,2*pi);g.stroke();beam(x-12,y+3,x+12,y+3,'#efbd7d',4)
 }
}
function fieldVoice(){
 const line=mission?.untilLocal>elapsed?mission.local:R.task===8&&mission&&mission.until>elapsed?mission.say:'';
 const el=$('voice');
 if(line!==el.textContent)el.textContent=line;
 el.hidden=!line
}
