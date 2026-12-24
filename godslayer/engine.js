'use strict';
const $=s=>document.getElementById(s);
const slot='ggb.godslayer.1',defaults=['KeyW','KeyS','KeyA','KeyD','KeyJ','Space','KeyK','KeyL','Escape','KeyF'];
const read=(k)=>{try{return localStorage.getItem(k)}catch{return null}};
let db={ash:0,ranks:Array(10).fill(0),deaths:0,best:0,won:[],entries:[],rescued:[],medals:[],discover:[],log:[],codex:[],weapon:0,form:0,heat:0,bindings:[...defaults],sound:true,shake:true,left:false,quality:0,auto:true, ...JSON.parse(read(slot)||'{}')};
if(db.bindings.length<defaults.length)db.bindings.push(['KeyF','KeyE','KeyQ','KeyR','ShiftLeft','KeyV','KeyB','KeyC','KeyT','KeyG'].find(k=>!db.bindings.includes(k)));
db.chronicle??=[];db.memory??=[];db.echoes??=[];
const query=new URLSearchParams(location.search);
let en=(query.get('ggbLang')||db.lang||read('ggb.language.v1')||(navigator.language.startsWith('en')?'en':'zh'))==='en';
function L(s){return s.split('|')[+en]||s.split('|')[0]}
let rehearsal=false;
function save(){if(rehearsal)return;try{localStorage.setItem(slot,JSON.stringify(db))}catch{$('storage').hidden=false}}
let mode='home',R,P,Z,S,pack,hero,foes=[],fx=[],shots=[],warnings=[],fields=[],after=[],rocks=[],wave,waitWave,elapsed,clock=0,hitPause,rumble,flash,combo,chain,ttl,boss,storm,cleared,queue,killList,perfect,slow,endTime,tip,tipTime,visitTick,bestHit;
let held={},press={},stick={x:0,y:0},pointer=null;
const pi=Math.PI,tau=2*pi,cos=Math.cos,sin=Math.sin,rand=n=>Math.random()*n,ri=n=>Math.floor(rand(n)),choose=a=>a[ri(a.length)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sq=x=>x*x;
const dir=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),delta=(a,b)=>Math.atan2(sin(a-b),cos(a-b)),polar=(p,a,r)=>({x:p.x+cos(a)*r,y:p.y+sin(a)*r});
const limit=o=>moor(o);
const rank=i=>db.ranks[i];
const pick=(arr,n)=>{let a=[...arr],b=[];while(n--&&a.length)b.push(a.splice(ri(a.length),1)[0]);return b};
const range=n=>Array.from({length:n},(_,i)=>i);
const today=()=>new Date().toISOString().slice(0,10);
const clone=a=>JSON.parse(JSON.stringify(a));
const nearest=(p,exclude=[])=>{
  let best=null,d=1e6;for(let e of foes)if(e.hp>0&&!exclude.includes(e)){
   const score=dist(e,p)*(e.bound&&p===P&&dist(e,p)<hero[3]+e.r?.58:1);
   if(score<d){best=e;d=score}
  }return best
 };
const move=(o,a,r)=>travel(o,a,r);
function resolve(o){
 for(let b of rocks)if(b.hp>0){
  let d=dist(b,o),r=b.r+o.r;
  if(d<r)move(o,dir(b,o),r-d+1)
 }
}
function addU(n){P.u=Math.min(100,P.u+n*(1+.08*rank(4)+(R.salt?.35:0)))}
function heal(n){R.hp=Math.min(R.max,R.hp+n)}
function shield(n){P.shield=Math.min(60,P.shield+n)}
function notice(s,t=2){tip=s;tipTime=t}
function effect(kind,p,c,duration,extra={}){if(fx.length<600)fx.push({kind,x:p.x,y:p.y,c,t:duration,d:duration,...extra})}
const ring=(p,r,c,t=.32)=>effect('ring',p,c,t,{r});
const label=(p,s,c='#fff2ca',big=false)=>effect('text',{x:p.x+rand(20)-10,y:p.y-46},c,.68,{s,big});
function sparks(p,c,n=10,s=225){for(let i=0;i<n;i++)effect('dust',p,c,.17+rand(.32),{a:rand(tau),speed:rand(s)+25})}
function arc(p,a,r,w,c,t=.19){effect('arc',p,c,t,{r,a,w})}
function link(p,b,c){effect('ray',p,c,.21,{b:{x:b.x,y:b.y},jit:range(7).map(()=>rand(26)-13)})}
function later(t,f,owner){after.push({t,f,owner})}
function circle(p,r,damage,c,opt={}){ring(p,r,c);for(let e of foes)if(e.hp>0&&dist(p,e)<r+e.r)hit(e,damage,opt)}
function ground(p,r,c,t,f){fields.push({x:p.x,y:p.y,r,c,t,f,next:0})}
function power(){return (1+.05*rank(8))*(1+.045*R.depth+R.faith)}
function spell(i,p,str){
 const c=schools[i][1],v=power()*str,a={x:p.x,y:p.y},e=p.hp>0&&p!==P?p:nearest(a);
 if(!e)return;
 const near=(r,f)=>{ring(a,r,c);for(let x of foes)if(x.hp>0&&dist(a,x)<r+x.r)f(x)};
 switch(i){
 case 0:{let z=e,prev={x:a.x-30,y:a.y-180},seen=[];while(z&&seen.length<3){link(prev,z,c);hit(z,24*v);seen.push(z);prev=z;z=nearest(prev,seen);if(z&&dist(z,prev)>314)break}break}
 case 1:near(96,x=>{hit(x,15*v);x.burn=2;x.fire=Math.max(x.fire||0,5*v)});sparks(a,c,14);break;
 case 2:near(141,x=>{hit(x,19*v);if(x.chill>0)x.stun=Math.max(x.stun,x.boss?.16:.84);x.chill=2.5});break;
 case 3:hit(e,24*v);e.bleed=(e.bleed||0)+1;sparks(e,c);if(e.bleed>=3){e.bleed=0;circle(e,140,76*v,c);label(e,L('血爆|RUPTURE'),c,true)}break;
 case 4:near(177,x=>{hit(x,27*v);move(x,dir(a,x),x.boss?0:48)});break;
 case 5:ground(a,126,c,1.45,(x,o)=>{hit(x,6*v);if(!x.boss)move(x,dir(x,o),Math.min(dist(x,o),27))});break;
 case 6:near(119,x=>{x.toxin=Math.min((x.toxin||0)+5*v,42*power());x.poison=3;hit(x,7*v)});break;
 case 7:effect('sun',e,c,.42,{r:74});hit(e,30*v);e.mark=3;break;
 case 8:for(let j=-1;j<=1;j++)bullet(a,dir(a,e)+j*1.6,440,13*v,c,{track:1,life:1.28});break;
 case 9:near(94,x=>{hit(x,25*v);x.stun=Math.max(x.stun,x.boss?.08:.48);x.fray=3});break;
 }
}
function trigger(id,o){
 if(!o||P.timers[id]>0)return;
 P.timers[id]=Math.max(rites[id][2],id===1?.5:id===12?.68:0);
 for(let b of pack[id]){
  if(b<150)spell(b%10,o,rites[id][3]*(1+.65*(R.gifts[b]-1)));
  else{let a=b%10,k=Math.floor((b-150)/10);spell(a,o,1.65);spell((a+k+1)%10,o,1.65);ring(o,181,'#ffdd8a');addU(3)}
 }
}
function hurt(d,src){
 if(R.hp<=0||cleared||deflect(src))return;
 if(P.dash>0){
  if(!perfect){perfect=true;slow=.17;addU(19);if(R.sail)shield(5);P.art=Math.max(0,P.art-1);P.dashCD=Math.min(.25,P.dashCD);label(P,L('看破|PERFECT'),'#abfbff',true);trigger(11,nearest(P));tone('perfect');ring(P,125,'#aaf6ff')}
  return
 }
 if(P.inv>0)return;
 let n=Math.ceil(d*(1+.055*Z)*(1+R.heat*.12)*(R.heat<0?.68:1)*(1-R.armor)),cost=Math.max(0,n-P.shield);
 R.fallenTo=(src?.melee||src?.owner||src?.actor)?.name||boss?.name||omens[Z];P.shield=Math.max(0,P.shield-n);R.hp=Math.max(0,R.hp-cost);P.inv=.76;rumble=8;flash=.29;addU(11);tone('hurt');chain=0;ttl=0;
 label(P,cost?'-'+cost:L('格挡|WARD'),'#ff866c',true);sparks(P,'#e84736');if(src)move(P,dir(src,P),14);
 trigger(7,nearest(P));
 if(!R.hp&&R.lives){R.lives--;heal(Math.ceil(R.max*.5));P.inv=2.5;notice(L('死而复生|Rekindled'));ring(P,240,'#ffe87e')}
}
function hit(e,n,opt={}){
 if(!e||e.hp<=0||e.guard>0)return;
 const {direct=false,crit=false}=opt;
 n=brokenPower(e,n,opt);if(e.boss&&trial)n*=.12;
 n=Math.max(1,Math.round(n*(e.fray>0?1.18:1)*(e.mark>0?1.27:1)*(crit?2.15+R.critPower:1)*(1+.007*Math.min(chain,40))));
 if(R.task===2&&!e.node&&foes.some(x=>x.node&&x.hp>0))n=Math.ceil(n*.56);
 e.hp-=n;e.blink=.085;bestHit=Math.max(bestHit,n);
 if(direct||crit||e.text<=0){label(e,(crit?'✦ ':'')+n,crit?'#ffcd58':direct?'#fff6df':'#b9e7ff',crit);e.text=.19}
 if(e.boss&&!e.phase&&e.hp<e.max*.49)e.hp=e.max*.49; if(e.hp<=0)killList.push(e);
 if(direct){
  chain++;ttl=2.2;R.record=Math.max(chain,R.record);P.hits++;addU(R.w===4?1.15:1.95);
  if(!e.boss&&!e.heavy&&e.charge<=0&&e.attack<=0)e.stun=Math.max(e.stun,.067);
  if(opt.knock&&!e.boss&&!e.node)move(e,dir(P,e),opt.knock);
  trigger(0,e);if(crit)trigger(6,e);
  if(P.echo){P.echo=false;trigger(13,e)}
  if(P.hits%8===0){trigger(12,e);if(R.w===6&&R.f===2)shield(6)}
  if(crit||opt.fin){rumble=Math.max(rumble,crit?5:3);hitPause=Math.max(hitPause,.038)}
  sparks({x:e.x,y:e.y-24},crit?'#ffba3b':hero[7],crit?12:5);tone(crit?'crit':'strike')
 }
}
function reap(){
 while(killList.length){
  const e=killList.shift();if(e.dead)continue;e.dead=true;
  sparks({x:e.x,y:e.y-32},e.boss?'#ffe099':'#f5643b',e.boss?42:15);ring(e,e.r*2.1,'#faba72');
  if(e.node)continue;
  if(!e.boss)unique(db.codex,e.heavy?'e'+e.elite:'m'+e.type);
  R.kills++;R.gold+=Math.ceil((e.boss?25:e.heavy?8:3)*(1+rank(9)*.1));addU(5);
  trigger(5,e);if(e.boss){e.outcome=wardResult();trial=null;trigger(11,nearest(e));hitPause=.15;rumble=5}
  if(!e.boss&&(e.type===16||e.type===27))warn(e,72,.68,9);
 }
 foes=foes.filter(e=>e.hp>0);
}
function bullet(p,a,s,n,c,options={}){shots.push({x:p.x,y:p.y,a,s,n,c,life:1.45,age:0,r:9,seen:[],...options})}
function direct(e,n,fin=false,knock=0,crush=false){
 let chance=R.crit+.02*rank(3)+(R.w===4&&R.f===1&&dist(P,e)<105?.28:0)+(P.fury>0?.18:0);
 hit(e,n,{direct:true,crit:Math.random()<Math.min(.8,chance),fin,knock,crush,bypass:crush})
}
function might(){return (1+.04*rank(1)+.024*R.depth+R.str)*(R.f===0?1.13:1)*(P.fury>0?1.26:1)}
function aim(){let e=nearest(P);return pointer&&(!db.auto||!e)?dir(P,pointer):e?dir(P,e):P.a}
function attack(){
 if(P.reply>0&&nearest(P)){riposte(dir(P,nearest(P)));return}
 let w=R.w,f=R.f,a=aim(),r=hero[3],width=hero[6],fin=++combo>=(w===4?5:w===6?4:3),rush=P.follow>0;
 P.a=a;P.look=cos(a)<0?-1:1;P.swing=.21;P.follow=0;P.cd=hero[5]*(fin?1.2:1)/(1+Math.min(.58,R.speed)+(P.fury>0?.21:0));P.turn=combo%2?1:-1;
 if(fin)combo=0;
 let n=hero[4]; // arm data is reach, damage, interval, arc
 const powerHit=n*might()*(fin?1.78:1)*(rush?(R.hunt?2:1.48):1),c=hero[7],e=nearest(P);
 tone(w===2||w===5?'shot':'cut');styledCut(a,fin,rush);
 if(!width){
  let count=w===2&&f===1?3:w===5&&f===2?2:1;
  for(let i=0;i<count;i++)bullet(P,a+(i-(count-1)/2)*.21,w===2?810:485,powerHit*(count===3?.52:count===2?.7:1)*(w===2&&fin&&R.style===0?1.55:1),c,{crush:w===2&&fin&&R.style===0,track:w===5,life:1.45,arrow:w===2,direct:true,fin,pierce:w===2?fin:f===1,explode:w===2&&f===2});
 }else{
  if(e&&dist(e,P)>68)move(P,a,Math.min(dist(e,P)-61,rush?56:w===4?23:13));
  if(w===3&&f===1||rush&&w===7)width=pi;
  if(fin&&w!==1)width=Math.min(pi,width*1.48);
  arc(P,a,r,width,c,w===3?.31:.19);
  if(w===1)effect('thrust',P,c,.17,{a,r});
  let landed=false;
  for(let x of foes){
   let d=dist(x,P);if(d>r+x.r||d>28&&Math.abs(delta(dir(P,x),a))>width+Math.asin(Math.min(1,x.r/d)))continue;
   direct(x,powerHit*(w===1&&f===1&&d>=132?2:1),fin,w===6&&fin?64:fin?17:3);landed=true;
   if(w===6&&f===1&&fin&&!x.boss)x.stun=1;
   if(w===7&&!x.boss&&d>90)move(x,dir(x,P),26)
  }
  if(landed){hitPause=Math.max(hitPause,w===3?.056:.019);if(w===7&&f===2&&fin)heal(2)}
  if(w===0&&f===2&&fin&&e)spell(0,e,1.45);
  if(w===4&&f===2)bullet(P,a,660,powerHit*.48,c,{arrow:true,life:.57});
  if(w===3&&f===2)circle(P,211,22*might(),c);
 }
 if(fin)trigger(1,e)
}
function art(){
 const w=R.w,f=R.f,a=aim(),v=might()*(1+R.skill),c=hero[7],target=nearest(P)||polar(P,a,170),to={x:target.x,y:target.y};
 P.art=3.9*(1-Math.min(R.haste,.35));P.swing=.25;P.a=a;P.look=cos(a)<0?-1:1;P.inv=Math.max(.15,P.inv);rumble=4;tone('art');trigger(2,target);styledArt(to,v);
 switch(w){
 case 0:for(let i=-1;i<=1;i++)bullet(P,a+i*.35,595,79*v,c,{r:32,wave:true,pierce:true,back:f===1,life:1.26,direct:true,crush:true});break;
 case 1:P.inv=.39;P.vault=.21;P.va=a;P.blast=f===2;P.swept=[];break;
 case 2:ground(to,145,c,1.65,x=>hit(x,25*v));for(let i=0;i<30;i++)later(i*.05,()=>effect('rain',polar(to,rand(tau),rand(135)),c,.26,{r:120}));break;
 case 3:P.spin=1.34;P.spinTick=0;P.inv=.52;break;
 case 4:P.inv=.31;
  if(dist(P,to)<590&&target.hp>0)Object.assign(P,limit(polar(to,R.style===1&&!target.node?target.face+pi:a+pi,44)));
  else Object.assign(P,limit(polar(P,a,368)));for(let i=0;i<7;i++)later(i*.074,()=>{let x=nearest(P);if(x&&dist(x,P)<236){arc(P,dir(P,x),dist(x,P)+16,.71,c);direct(x,(i===6?41:20)*v,false,0,i===6)}});break;
 case 5:ground(to,190,c,2.32,(x,b)=>{hit(x,14*v);if(!x.boss)move(x,dir(x,b),Math.min(36,dist(x,b)))});break;
 case 6:for(let i=0;i<6;i++)later(.07*i,()=>{let p=limit(polar(to,a,68*(i-1)));effect('sun',p,c,.36,{r:75});circle(p,93,64*v,c)});break;
 case 7:for(let j=f===1?-1:0;j<=(f===1?1:0);j++)bullet(P,a+.39*j,580,96*v,c,{r:44,disc:true,pierce:true,back:true,life:1.41,direct:true,crush:true});break
 }
}
function wrath(){
 P.u=0;P.fury=4;P.inv=.72;hitPause=.088;rumble=13;shots=shots.filter(s=>!s.bad);ring(P,237,'#fff3af',.69);tone('wrath');effect('sun',P,'#fff1aa',.63,{r:230});
 notice(L('神 怒   ·   暴击强化|WRATH   ·   CRITICAL SURGE'),1.25);
 for(let e of foes)if(dist(e,P)<237+e.r){breakGuard(e,33);hit(e,89*might(),{bypass:true})}
 trigger(9,nearest(P));later(.37,()=>trigger(9,nearest(P)))
}

// Telegraphs snapshot their geometry at cast time. The exact same shape is drawn and tested.
function warn(p,r,t,n,extra={}){
 let h={x:p.x,y:p.y,r,t,d:t,n,...extra};warnings.push(h);return h
}
function line(p,a,len,width,t,n,extra={}){return warn(p,width,t,n,{line:true,a,len,...extra})}
function inside(h,p){
 let d=dist(h,p);if(h.line){
  let u=delta(dir(h,p),h.a),x=d*cos(u);
  return x>=-7&&x<=h.len+7&&Math.abs(d*sin(u))<h.r+5
 }
 return d<h.r+5&&(!h.inner||d>h.inner-5)
}
function cast(e,k){
 let a=dir(e,P),n=e.boss?17:e.heavy?13:10,t=e.boss?.78:.64,p={x:P.x,y:P.y},o={x:e.x,y:e.y},red='#ff6748',f=e.phase?1:0;
 let fan=(count,spread,speed=225,base=a,opts={})=>{for(let i=0;i<count;i++)bullet(e,base+(i-(count-1)*.5)*spread,speed,n,red,{bad:true,life:3.2,owner:e,amber:k!=='orbit'&&k!=='ring'&&k!=='wave',...opts})};
 let rush=(l,delay=t)=>{let b=dir(e,P);e.shining=elapsed+delay;line(e,b,l,21,delay,n,{actor:e,charge:true,amber:true})};
 let mark=(q,r=75,d=t,opts={})=>warn(q,r,d,n,opts);
 let cross=(q,off=0,d=.98)=>{for(let j=0;j<4;j++)line(q,off+j*pi/2,900,17,d,n)};
 let summon=(idx,at)=>{if(foes.length<11)spawn(idx,limit(at))};
 e.face=e.a=a;e.attack=t;e.look=cos(a)<0?-1:1;
 switch(k){
 case 'cut':case 'pinch':e.shining=elapsed+.56;mark(polar(e,a,35),k==='cut'?63:78,.56,{amber:true,melee:e});break;
 case 'slam':mark(e,e.boss?151:106,.8);break;
 case 'burst':mark(e,132,.66);break;
 case 'bolt':case 'fan':case 'web':case 'ring':case 'orbit':
  later(.46,()=>{
   if(k==='ring')fan(e.boss?18:10,tau/(e.boss?18:10),174);
   else if(k==='orbit')fan(8,tau/8,172,a,{curve:1.06});
   else if(k==='bolt')fan(1,0,323);
   else fan(k==='web'?3:e.boss?9:5,.226,223,a,{web:k==='web'})
  },e);break;
 case 'rush':rush(231);break;
 case 'longrush':rush(394,.82);break;
 case 'snipe':e.shining=elapsed+.88;line(e,a,918,12,.88,n+2,{amber:true,melee:e});break;
 case 'line':e.shining=elapsed+.71;line(e,a,e.boss?600:235,32,.71,n,{amber:true,melee:e});break;
 case 'mark':mark(p);break;
 case 'pull':mark(p,128,.81,{pull:o});break;
 case 'root':case 'pool':case 'bloom':
  for(let j=0;j<(k==='root'?4:k==='pool'?2:5);j++)mark(k==='root'?polar(p,a,76*(j-1)):j?polar(p,tau*j/4,113):p,60,.88+j*.16,{pool:k==='pool'});break;
 case 'wave':for(let j=0;j<2+f;j++)later(j*.58+.47,()=>fan(7,.18,205,a+j*.14),e);break;
 case 'summon':for(let j=0;j<2;j++)summon([0,8,16,22,30,36][Z],polar(o,pi*j,103));break;
 case 'heal':later(.54,()=>{for(let b of foes)if(!b.boss&&!b.node&&b.hp>0){b.hp=Math.min(b.max,b.hp+b.max*.21);link(e,b,'#b8ff97')}},e);break;
 case 'step':{let at=limit(polar(p,a,110));ring(at,51,'#ab92ec',.56);later(.54,()=>{Object.assign(e,at);mark(at,104,.62)},e);break}
 case 'cross':cross(p,a);break;
 case 'bell':mark(e,267,1.06,{inner:104});if(f)mark(e,390,1.51,{inner:264});break;
 case 'peal':mark(e,119,.66);mark(e,240,1.13,{inner:124});mark(e,375,1.6,{inner:246});break;
 case 'lances':case 'guns':{
  let gap=k==='lances'&&e.ref===1?3:ri(k==='guns'?5:8);
  if(k==='guns'){for(let j=0;j<5;j++)if(j!==gap)line({x:60,y:150+j*83},0,957,30,.91+j*.081,n)}
  else for(let j=0;j<8;j++)if(j!==gap)line({x:176+j*105,y:64},pi/2,513,39,1.08,n);
  break}
 case 'cage':mark(p,272,1.21,{inner:76});later(1.2,()=>mark(p,91,.65),e);break;
 case 'breach':mark(p,118,1.15);e.dive=1.1;later(1.1,()=>{Object.assign(e,p);fan(13,tau/13,190)},e);break;
 case 'whirl':for(let j=0;j<7;j++)later(j*.19,()=>fan(4,pi/2,202,a+j*.25),e);break;
 case 'anvil':for(let j=0;j<7;j++)mark(polar(e,a,98*j),82,.73+j*.125);break;
 case 'forge':for(let j=0;j<8;j++)mark(polar(e,j*pi/4,175),70,.93+j*.075,{pool:true});break;
 case 'eruption':for(let j=0;j<7;j++)later(j*.31,()=>mark(P,86,.78),e);break;
 case 'nest':for(let j=0;j<3;j++){
   let q=node(limit(polar(e,2.1*j,174)),80);later(4,()=>{q.hp=0;summon(22,q)},q)
  }break;
 case 'hedge':{let hole=ri(4);for(let j=0;j<5;j++)if(j!==hole)mark({x:p.x,y:145+j*84},65,.85,{pool:true});break}
 case 'stars':cross(p,pi/4,.83);cross(p,0,1.62);break;
 case 'balance':line({x:e.side?752:329,y:50},pi/2,511,209,1.05,n+6);e.side=!e.side;break;
 case 'hunt':for(let j=0;j<3;j++)later(j*.85,()=>rush(260,.53),e);break;
 case 'mirror':for(let j=0;j<3;j++)later(j*.41,()=>{let q={x:1080-P.x,y:608-P.y};link(e,q,'#ffcfd1');line(q,dir(q,P),840,21,.86,n)},e);break;
 case 'zenith':for(let j=0;j<8;j++)line(o,a+pi*j/4,780,23,1.02,n);mark(o,116,1.68);break;
 case 'eclipse':{let q=node(limit(polar(P,dir(P,e),164)),335);mark({x:540,y:310},680,3.24,{core:q});e.attack=3.5;notice(L('击碎日核|SHATTER THE CORE'),2.42);break}
 }
}
function spawn(id,pos,elite=-1,bid=-1){
 const b=bid>=0?bosses[bid]:null,m=hosts[id],tough=elite>=0;
 pos=limit(pos);let hp=(b?(bid===12?3900:bid%2?3150:1800):m[3]*(tough?3.6:1))*(1.36+R.depth*.165+.009*R.depth**2)*(1+R.heat*.15)*(b?(1+Z*.11+(bid===11?.38:0)):1);
 let e={...pos,hp,max:hp,r:b?39:tough?29:19,sprite:b?b[1]:m[1],boss:!!b,heavy:tough,name:b?b[0]:tough?elites[elite][0]:m[0],type:id,speed:b?72:m[4],cd:.55+rand(.7),seq:0,elite,look:pos.x>P.x?-1:1,
  pattern:b?b[2].split(' '):m[2].split(' '),distance:b?105:m[6],pause:b?1.53:m[5],stun:0,attack:0,charge:0,text:0,blink:0,phase:false,step:rand(6),dot:.4,extra:tough?elites[elite][2]:null,ec:2.9,ref:bid};
 train(e);if(b){boss=e;if(bid===11&&R.openCourt)e.poise*=.5}foes.push(e);ring(pos,e.r+24,'#ff8e62',.64);return e
}
function node(q,n){let hp=n*(1+.055*R.depth),e={x:q.x,y:q.y,hp,max:hp,node:true,r:23,text:0,blink:0};foes.push(e);return e}
function enemy(e,dt){
 if(e.hp<=0)return;
 e.blink-=dt;e.text-=dt;if(!e.node)duelTick(e,dt);
 if(e.node){
  if(R.task===2&&(e.pulse=(e.pulse||0)+dt)>3){e.pulse=0;for(let j=0;j<6;j++)bullet(e,j*tau/6+elapsed,164,8,'#ff7852',{bad:true,life:2.8})}
  return
 }
 for(let k of ['stun','chill','mark','fray','attack','poison','burn','dive','guard'])if(e[k]>0)e[k]-=dt;
 e.dot-=dt;
 if(e.dot<=0){e.dot=.5;if(e.burn>0)hit(e,e.fire);else e.fire=0;
 if(e.poison>0){hit(e,e.toxin);for(let x of foes)if(x!==e&&dist(x,e)<96)hit(x,e.toxin*.34)}else e.toxin=0}
 if(e.hp<=0)return;
 if(e.boss&&e.hp<.5*e.max&&!e.phase){
  e.phase=true;bindWard(e);e.guard=.72;e.stun=0;e.broken=0;e.poise=e.resolveMax;e.pattern=(e.ref===1?'lances cage fan lances':bosses[e.ref][3]).split(' ');e.seq=0;e.pause=1.32;e.cd=.76;later(.36,()=>cast(e,e.pattern[0]),e);e.seq=1;ring(e,216,'#ffcb57');tone('art')
 }
 if(e.charge>0){move(e,e.a,Math.min(dt*864,e.charge));e.charge-=dt*864;if(dist(P,e)<e.r+17)hurt(e.boss?18:11,{x:e.x,y:e.y,amber:true,actor:e});return}
 if(e.stun>0||e.dive>0||e.guard>0)return;
 let d=dist(e,P),a=dir(e,P);dt*=e.chill>0?(e.boss?.81:.52):1;
 e.cd-=dt;e.ec-=dt;e.walk=false;
 if(e.attack>0)return;
 // Staying in the pocket invites a delayed counter, never an untelegraphed contact hit.
 if(e.boss&&!trial&&dist(P,e)<146){
  e.pressure=(e.pressure||0)+dt;
  if(e.pressure>1.4){e.pressure=0;cast(e,'line');e.cd=Math.max(e.cd,1.1);return}
 }else e.pressure=0;
 if(e.extra&&e.ec<=0){cast(e,e.extra);e.ec=4.1;return}
 let k=e.pattern[e.seq%e.pattern.length];
 let reach=k==='slam'?e.boss?126:88:k==='cut'||k==='pinch'?71:k==='burst'?109:e.boss?999:e.distance;
 if(e.cd<=0&&d<reach){cast(e,k);e.seq++;e.cd=e.pause*(.92+rand(.18));return}
 let step=d>reach*.9?1:e.distance>195&&d<e.distance*.54?-1:0;
 if(e.boss&&reach===999)step=d>105?1:0;
 if(step){move(e,step>0?pursuit(e):a,step*dt*e.speed*(e.phase?1.29:1.23));e.step+=dt*10;e.walk=true}
 e.look=P.x<e.x?-1:1;
 for(let b of foes)if(b!==e&&dist(b,e)<b.r+e.r)move(e,dir(b,e),dt*65);
 if(dist(e,P)<e.r+11)move(e,dir(P,e),dt*91);
 for(let b of rocks)if(b.hp>0&&dist(b,e)<b.r+e.r){move(e,dir(b,e)+1.18,dt*115)}
 resolve(e)
}
function resolveWarnings(dt){
 for(let h of warnings){
  if(h.cancel||h.melee&&(h.melee.hp<=0||h.melee.broken>0)||h.core&&h.core.hp<=0){h.t=-1;continue}
  h.t-=dt;if(h.t>0)continue;
  if(h.charge){if(h.actor.hp>0&&h.actor.broken<=0){h.actor.charge=h.len;h.actor.a=h.a}continue}
  if(h.core&&trial?.rule==='sun'&&trial.pts.some(p=>p.unit.hp>0)){trial.late=true;notice(L('黑日吞没了微光。|The small lights go out.'),1.5)}
  if(inside(h,P)){hurt(h.n,h);if(h.pull&&P.dash<=0)move(P,dir(P,h.pull),95)}
  if(h.line)effect('line',h,'#ff794a',.27,{a:h.a,r:h.r,len:h.len});
  else{ring(h,h.r,'#ff7041');sparks(h,'#ff9c67',6);if(h.pool)fields.push({...h,t:2.75,bad:true,next:0,c:'#ff5537'})}
 }
 warnings=warnings.filter(h=>h.t>0)
}
function resolveShots(dt){
 for(let s of shots){
  s.life-=dt;s.age+=dt;
  if(s.back&&!s.returning&&s.age>.56){s.returning=true;s.seen=[]}
  if(s.returning){s.a=dir(s,P);if(dist(P,s)<22)s.life=0}
  if(s.track){let t=nearest(s,s.seen);if(t)s.a+=clamp(delta(dir(s,t),s.a),-8*dt,8*dt)}
  if(s.curve)s.a+=s.curve*dt;
  s.x+=cos(s.a)*s.s*dt;s.y+=sin(s.a)*s.s*dt;
  if(!s.back&&(s.x<32||s.y<38||s.x>(land?land.width:1050)||s.y>(land?land.height:575)))s.life=0;
  if(s.bad){
   if(rocks.some(b=>b.hp>0&&dist(b,s)<b.r))s.life=0;
   else if(dist(P,s)<s.r+13){hurt(s.n,s);s.life=0;if(s.web&&P.dash<=0)P.web=1}
  }else for(let x of foes)if(x.hp>0&&dist(x,s)<x.r+s.r&&!s.seen.includes(x)){
   if(s.direct)direct(x,s.n,s.fin,0,s.crush);else hit(x,s.n);
   if(s.explode)circle(s,82,s.n*.46,s.c);
   if(!s.pierce){s.life=0;break}s.seen.push(x)
  }
 }
 shots=shots.filter(s=>s.life>0)
}

const tasks=['肃清|Cull','狩猎印记|Marked quarry','摧毁血晶|Break crystals','机关|Hazard','围攻|Siege','引灯|Light the way','夺旗|Hold ground','解救钟魂|Lost bells'];
// The altar in each biome has a different rule. Activate it with a dodge.
const shrines=['回响 · 震晕全场|Toll · stun all','潮眼 · 牵引敌人|Tide · vortex','炽炉 · 引爆|Kiln · detonate','春芽 · 回复 8|Bloom · heal 8','寒星 · 冻结|Star · freeze','日晷 · 神怒 +40|Sun · wrath +40'];
let altar=null;
function invoke(){
 const q=altar;altar=null;ring(q,272,colors[Z],.53);sparks(q,colors[Z],26);tone('perfect');notice(L(shrines[Z]),1.3);
 if(Z===0)for(let e of foes){e.stun=1.65;link(q,e,colors[Z])}
 if(Z===1)ground(q,365,colors[Z],2.2,(e,b)=>{move(e,dir(e,b),Math.min(dist(e,b),66));hit(e,16*power())});
 if(Z===2)circle(q,307,202*power(),colors[Z]);
 if(Z===3)heal(8);
 if(Z===4)for(let e of foes){e.chill=5;e.stun=2.55;hit(e,60*power())}
 if(Z===5)addU(40)
}
function waveIn(){
 wave++;waitWave=-1;
 if(R.bid>=0){spawn(0,{x:718,y:298},-1,R.bid)}
 else{
  let from=[0,7,14,21,28,34][Z],size=Z>=4?6:7;
  if(R.task===2&&wave===1)for(let q of altarNodes)node(q,183+Z*58);
  let n=R.depth===0?3:3+Math.min(3,Math.floor((Z+S+1)/3))+(R.task===4?1:0);
  for(let i=0;i<n;i++){
   let p=staging(i,n);
   let elite=R.risk&&wave===R.waves&&i===0?Z*3+R.plan%3:-1;
   let type=elite>=0?elites[elite][1]:R.depth===0?[0,1,4][i]:from+(i+wave+R.plan)%size;
   let e=spawn(type,p,elite);
   if(R.task===1&&i===0){e.tag=true;e.hp=e.max*=2.15;e.blocker=true;e.poise=e.resolveMax=69}
  }
 }
 trigger(8,nearest(P))
}
function hazard(){
 const p={x:P.x,y:P.y};
 switch(Z){
 case 0:warn(p,175,1.15,12,{inner:71});break;
 case 1:line({x:58,y:p.y},0,land.width-60,52,1.22,12);break;
 case 2:for(let j=0;j<4;j++)warn({x:p.x+(j-2)*191,y:p.y},87,1+j*.1,14);break;
 case 3:for(let j=0;j<4;j++)later(j*.38,()=>warn(P,62,.8,13,{pool:true}));break;
 case 4:for(let j=0;j<4;j++)line(p,pi*j/2+elapsed,835,26,1,15);break;
 case 5:warn(land.anchors[1],334,1.48,15,{inner:145});break
 }
}
function setup(){
 Z=Math.floor(R.depth/8);S=R.depth%8;hero=arms[R.w];boss=trial=null;
 P={guardTime:0,parryCD:0,reply:0,parried:false,bank:false,x:R.bid>=0?334:540,y:335,r:15,u:R.u,shield:Math.min(60,R.shield+3*rank(7)),cd:0,dash:0,art:0,inv:1.2,fury:0,look:1,a:0,step:0,spin:0,swing:0,vault:0,dashCD:0,timers:Array(15).fill(0),hits:0,web:0,follow:0};
 pack=range(15).map(()=>[]);
 for(let s of Object.keys(R.gifts)){
  let k=Number(s);pack[k<150?Math.floor(k/10):[2,1,11][Math.floor((k-150)/10)]].push(k)
 }
 wave=0;elapsed=hitPause=rumble=flash=combo=chain=ttl=slow=visitTick=endTime=bestHit=0;storm=4.7;cleared=perfect=false;
 fx=[];foes=[];shots=[];fields=[];after=[];rocks=[];killList=[];warnings=[];queue=[];
 altar=null;buildLand();beginCrossing();
 waveIn();Fragments.start();clearInput();
 notice(R.bid>=0?L(bosses[R.bid][0]):L(land.name),1.46)
}
function updateHero(dt){
 for(let k of ['cd','dashCD','art','inv','fury','spin','swing','follow','web'])P[k]-=dt;
 guardStep(dt);P.timers=P.timers.map(n=>n-dt);ttl-=dt;if(ttl<=0)chain=0;if(P.cd<-.63)combo=0;
 let x=stick.x+(held[3]?1:0)-(held[2]?1:0),y=stick.y+(held[1]?1:0)-(held[0]?1:0);
 let length=Math.min(1,Math.hypot(x,y)),a=Math.atan2(y,x);
 if(press[5]>0&&P.dashCD<=0&&P.vault<=0){
  press[5]=0;P.dash=.185;P.inv=.252;P.da=length>.05?a:pointer?dir(P,pointer):P.a;P.dashCD=.79*(1-.04*rank(5))*(R.oar?.88:1);P.cd=0;P.follow=.56;perfect=false;P.echo=true;
  trigger(3,P);styledDash();tone('dash')
 }
 if(P.dash>0){
  effect('echo',P,'#fd6a43',.173,{look:P.look});move(P,P.da,841*Math.min(P.dash,dt));ram();P.dash-=dt;if(altar&&dist(P,altar)<55)invoke();
  if(P.dash<=0){limit(P);trigger(4,P)}
 }else if(P.vault>0){
  effect('echo',P,hero[7],.18,{look:P.look});move(P,P.va,1450*Math.min(P.vault,dt));P.vault-=dt;
  for(let e of foes)if(!P.swept.includes(e)&&dist(e,P)<60+e.r){direct(e,161*might()*(1+R.skill),false,0,true);P.swept.push(e)}
  if(P.vault<=0){
   limit(P);if(P.blast)circle(P,158,95*might(),hero[7]);
   if(R.style===1)for(let x of foes)if(dist(P,x)<294){if(!x.node&&!x.boss)move(x,dir(x,P),Math.min(153,dist(x,P)));x.fray=2.5;breakGuard(x,26)}
  }
 }else{
  P.walk=length>.06;
  if(P.walk){move(P,a,length*dt*(P.web>0?128:246)*(1+R.move));P.step+=dt*15;if(P.swing<=0){P.a=a;if(Math.abs(x)>.03)P.look=x<0?-1:1}}
  if(press[7]>0&&P.u>=100){wrath();press[7]=0}
  if(press[6]>0&&P.art<=0){press[6]=0;art()}
  else if((held[4]||press[4]>0)&&P.cd<=0&&P.spin<=0){press[4]=0;attack()}
  if(P.spin>0){P.spinTick-=dt;if(P.spinTick<=0){P.spinTick=.194;arc(P,elapsed*22,180,pi,hero[7]);circle(P,176,44*might()*(1+R.skill),hero[7]);tone('cut')}}
  for(let b of rocks)if(b.hp===1&&P.swing>0&&dist(P,b)<hero[3]&&Math.abs(delta(P.a,dir(P,b)))<Math.max(.32,hero[6])){b.hp=0;circle(b,110,69*might(),'#ffb553');sparks(b,'#ff9133')}
  resolve(P)
 }
 for(let key in press)press[key]-=dt
}
function tick(dt){
 if(mode!=='battle')return;
 if(hitPause>0){hitPause-=dt;return}
 rumble*=Math.pow(.001,dt);flash-=dt;tipTime-=dt;
 if(slow>0){slow-=dt;dt*=.42}
 for(let o of fx)o.t-=dt;fx=fx.filter(o=>o.t>0);
 if(cleared||R.hp<=0){endTime+=dt;if(endTime>(R.hp<=0?.87:boss?1.18:R.task===8?1.79:.59))finishRoom();return}
 elapsed+=dt;R.seconds+=dt;
 updateHero(dt);missionTick(dt);Fragments.step();wardStep(dt);
 if(Math.floor(elapsed/2)>visitTick){visitTick++;if(visitTick%2===0)trigger(10,nearest(P));if(R.hp<R.max*.5)trigger(14,nearest(P))}
 if(!boss&&R.task!==8&&(R.task===3||(R.depth>2&&R.bid<0&&R.plan%3===0))){storm-=dt;if(storm<=0){hazard();storm=R.task===3?3.2:5.65}}
 for(let o of after){o.t-=dt;if(o.t<=0&&!o.cancel&&(!o.owner||o.owner.hp>0))o.f()}
 after=after.filter(o=>o.t>0);
 for(let o of fields){
  o.t-=dt;o.next-=dt;if(o.next<=0){o.next=.25;if(o.bad){if(dist(o,P)<o.r)hurt(7,o)}else for(let e of foes)if(dist(o,e)<o.r+e.r)o.f(e,o)}
 }
 fields=fields.filter(o=>o.t>0);
 for(let e of foes)enemy(e,dt);
 resolveShots(dt);resolveWarnings(dt);reap();
 if(R.hp<=0){tone('death');notice(L('火 熄|FALLEN'));return}
 if(boss?boss.hp<=0:missionDone()){
  if(wave>=R.waves){cleared=true;shots=[];warnings=[];foes=[];fields=[];if(boss){notice('');rumble=0}else{notice(L('肃 清|CLEARED'),1.25);tone('win')}}
  else if(waitWave<0){foes=[];after=[];warnings=[];shots=[];waitWave=.75;notice(L('下一波|NEXT WAVE'),.71)}
  else if((waitWave-=dt)<=0)waveIn()
 }
}
window.ggbIsPlaying=()=>mode==='battle'&&R.hp>0&&!cleared;
