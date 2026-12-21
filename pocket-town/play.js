import {context,sheet,icon,at,clamp,dist,box,oval,spark,ink,ivory,mint,gold,TAU,r,fl,min,max,abs,sin,cos,hypot} from './px.js'
const $=s=>document.getElementById(s),sv=p=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>'
const home=sv('M2 11L12 3L22 11M5 9V21H10V14H14V21H19V9'),pause=sv('M8 5V19M16 5V19'),sound=sv('M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19'),quiet=sv('M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15'),cross=sv('M6 6L18 18M18 6L6 18')
const fmt=n=>n>=1000000?(n/1000000).toFixed(1)+'M':n>=10000?(n/1000).toFixed(1)+'k':String(n)
export function run(id,theme,create){
 const start=()=>{
 const en=document.documentElement.lang==='en',L=(zh,eng)=>en?eng:zh
 document.body.dataset.theme=theme
 document.body.insertAdjacentHTML('afterbegin',`<canvas id="world" aria-label="${L('拖动行走，点目标寻路','Drag to move, tap a destination')}"></canvas>
 <div id="ui"><div id="top"><button id="brand" class="bar"></button><div id="money"><button id="funds" class="bar"></button><button id="pack" class="bar"></button></div>
 <div id="access"><a href="/" class="ctrl" id="back" aria-label="${L('返回 GGB 游戏大厅','GGB lobby')}">${home}</a><button class="ctrl" id="audio" aria-label="${L('声音','Sound')}"></button><button id="pause" class="ctrl" aria-label="${L('暂停','Pause')}">${pause}</button></div></div>
 <button id="goal"></button><button id="topic"></button>
 <nav id="tabs"><button id="shop" class="base"></button><button id="book" class="base"></button><button id="map" class="base"></button></nav>
 <div id="tip"></div><button id="power"></button><div id="toast" role="status"></div></div>
 <div id="modal" hidden><section role="dialog" aria-modal="true" aria-labelledby="title" id="dialog"><header><h2 id="title"></h2><div class="line" id="cash"></div><button class="ctrl" id="close" aria-label="${L('关闭','Close')}">${cross}</button></header><div id="content"></div></section></div>`)
 let cv=$('world'),g=cv.getContext('2d',{alpha:false}),layer=document.createElement('canvas'),ctx=layer.getContext('2d',{alpha:false})
 const key='ggb.'+id+'.run1'
 let w,h,z,dpr,ox,oy,tick=0,now=0,cam={x:0,y:0},go=null,drag=null,moving=false,active=false,keys={},held=false,menu='',callbacks=[],fx=[],buttons=[],zones=[],floatText=[],lastIO=0,canSave=true,dirty=true,msgEnd=0,stamps={},sprites={},musicTime=0,ac,out,beat=0,muted=false,started=false
 let state
 try{state=JSON.parse(localStorage.getItem(key));muted=localStorage.getItem('ggb.'+id+'.mute')==='1'}catch{}
 if(!state||state.ver!==1||!state.p||!state.up||!Array.isArray(state.perks)||!Number.isFinite(state.money))state=null
 const s=state||{ver:1,t:0,p:{x:0,y:0,dir:1},money:0,earned:0,area:0,up:{},perks:[],cycle:0}
 const p=s.p
 const audio=()=>{
 if(muted)return
 try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.43;out.connect(ac.destination)}if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{ac=null}
 }
 function note(f,len=.16,vol=.09,delay=0,shape='triangle',end=0){
 if(!ac||muted||document.hidden)return
 const a=ac.currentTime+delay,o=ac.createOscillator(),v=ac.createGain()
 o.type=shape;o.frequency.value=f;if(end)o.frequency.exponentialRampToValueAtTime(end,a+len)
 v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(vol,a+.008);v.gain.exponentialRampToValueAtTime(.0001,a+len)
 o.connect(v);v.connect(out);o.start(a);o.stop(a+len+.02)
 }
 function ping(type=0){
 if(type===0)note(410,.13,.12,0,'triangle',620)
 if(type===1){note(680,.13,.14);note(1020,.22,.10,.07)}
 if(type===2)[620,820,1040,1240].forEach((n,i)=>note(n,.38,.11,.065*i))
 if(type===3)[392,494,587,784,988,1175].forEach((n,i)=>note(n,.55,.12,.08*i))
 if(type===4)note(198,.16,.16,0,'sine',82)
 if(type===5){note(262,.16,.16,0,'triangle',370);note(740,.12,.07,.05)}
 }
 function music(dt){
 if(!ac||muted||!started)return
 musicTime-=dt;if(musicTime>0)return
 let sea=theme==='tide',moon=theme==='moon',base=moon?220:sea?196:261.63,q=beat++%32
 musicTime=moon?.37:sea?.31:.245
 let a=(moon?[0,7,12,15,10,7,5,3,0,3,7,14,12,7,3,5]:sea?[7,12,16,14,9,12,14,7,4,9,12,7,4,2,0,4]:[4,7,12,9,7,4,2,7,5,9,12,16,14,9,7,12])[q%16]
 let root=(moon?[0,-5,-2,-7]:[0,-3,-5,-7])[fl(q/8)]
 if(!(q%4))note(base*2**(root/12)/2,.74,.068,0,'triangle')
 if(q%8!==7&&q%5!==1)note(base*2**(a/12),moon?1.35:.43,.028,0,moon?'sine':'triangle')
 if(q%4===2&&!moon)note(base*2**((a-5)/12),.23,.024,.035,'sine')
 }
 function persist(){try{localStorage.setItem(key,JSON.stringify(s));canSave=true}catch{canSave=false}}
 function play(){active=started=true;lastIO=s.t;audio()}
 function toast(str,len=2.1){$('toast').textContent=str;$('toast').classList.add('show');msgEnd=now+len}
 function move(a,b,step){let d=dist(a,b),dx=b.x-a.x,dy=b.y-a.y;if(d<.1)return true
 if(abs(dx)>.25)a.dir=dx>0?1:-1
 a.x+=dx*min(1,step/d);a.y+=dy*min(1,step/d);return d<=step}
 function goto(b){if(!b)return;close();go=b;drag=null;play()}
 function pop(o,str='',color=gold,n=8,alt=27){
 if(str)fx.push({x:o.x,y:o.y-alt,vx:0,vy:-19,left:1.12,total:1.12,str,color})
 for(let i=0;i<n;i++){let a=Math.random()*TAU,v=17+Math.random()*26;fx.push({x:o.x,y:o.y-alt+7,vx:cos(a)*v,vy:sin(a)*v-20,left:.55,total:.55,color:i%3?color:ivory})}
 }
 function earn(value,o=p,str=''){value=r(value);s.money+=value;s.earned+=value;pop(o,'+'+value+(str?'  '+str:''),gold,15);ping(2);dirty=true}
 const lv=i=>s.up[i]||0,perk=i=>s.perks.filter(k=>k===i).length
 function iconCanvas(name){if(!sprites[name])sprites[name]=sheet(32,32,()=>{at(16,16,()=>{if(!game.icon?.(name))icon(name)})});return sprites[name]}
 const img=name=>{if(!name)return '';let a=iconCanvas(name);return '<img class="pix" alt="" src="'+(a.url||=a.toDataURL())+'">'}
 const btn=(label,fn,style='',disabled=false)=>'<button class="action '+style+'" data-f="'+(callbacks.push(fn)-1)+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 const card=(logo,name,description='',action='',cls='')=>'<div class="card '+cls+'">'+img(logo)+'<main><b>'+name+'</b><small>'+description+'</small></main>'+action+'</div>'
 const noteBox=label=>'<div class="note">'+label+'</div>'
 function buy(price,fn,style=''){return btn(img('money')+price,()=>{if(s.money<price)return;s.money-=price;ping(2);fn();persist();dirty=true},style,price>s.money)}
 function upgrades(list){
 return list.map(([key,logo,title,info,cost,cap=1,from=0])=>{
 let n=lv(key),v=typeof cost==='function'?cost(n):r(cost*1.72**n)
 let action=s.area<from?btn(L('第 '+(from+1)+' 区','Area '+(from+1)),null,'',true):n>=cap?btn(cap===1?L('已雇用','Hired'):'MAX',null,'',true):buy(v,()=>{s.up[key]=n+1;game.upgraded?.(key);open('shop',true)})
 return card(logo,title+(cap>1?'  '+n+'/'+cap:''),typeof info==='function'?info(n):info,action)
 }).join('')
 }
 function stop(){keys={};drag=null;held=false;moving=false}
 function close(){menu='';$('modal').hidden=true;stop();dirty=true}
 function open(page='pause',keep=false){
 stop();let y=keep?$('content').scrollTop:0
 menu=page;callbacks=[];let title,html
 if(page==='pause'){
 persist();title=L('暂停','Paused')
 html='<img class="hero" src="./cover.webp" alt="">'+noteBox(game.name+' · '+game.places[s.area]+'<br>'+L('累计收入 ','Total earned ')+s.earned+'　'+(canSave?L('已自动存到本机','Saved on this device'):L('无法存档，请检查浏览器权限','Storage unavailable')))+btn(L('继续游戏','Resume'),close,'wide ok')+'<div class="navrow">'+btn(L('玩法说明','How to play'),()=>open('help'),'weak')+btn(muted?L('开启声音','Unmute'):L('关闭声音','Mute'),()=>{toggleAudio();open('pause',true)},'weak')+'<button class="action weak" id="ggb-language"><span>'+(en?'中文':'English')+'</span></button></div>'+btn(L('返回 GGB 大厅','GGB lobby'),back,'wide weak')+btn(L('清空此游戏进度','Reset this game'),()=>open('reset'),'wide weak')
 }else if(page==='reset'){
 title=L('确认清空进度？','Reset progress?');html='<p>'+L('这会删除这款游戏的本机存档，无法撤销。','This permanently deletes the local save for this game.')+'</p>'+btn(L('取消','Cancel'),()=>open('pause'),'wide')+btn(L('删除并重新开始','Delete and restart'),()=>{try{localStorage.removeItem(key);restarting=true;location.reload()}catch{close();toast(L('删除失败','Reset failed'))}},'wide red')
 }else if(page==='help'){
 title=L('玩法说明','How to play');html=noteBox(L('轻点地点自动走，拖动控制方向。点任务条可直接带路。','Tap a destination or drag to steer. Tap the task for directions.'))+game.help().map((a,i)=>card(a[0],a[1],a[2])).join('')+'<p>'+L('键盘可用 WASD 或方向键移动，空格放技能，Q 追踪任务，E 升级，B 图鉴，M 地图，Esc 暂停。','Use WASD or arrows to move, Space for your action, Q for the task, E for upgrades, B for the book, M for the map and Esc to pause.')+'</p>'+btn(L('知道了','Got it'),close,'wide')
 }else [title,html]=page==='map'?mapPanel():page==='perk'?perkPanel():game.panel(page)
 $('title').textContent=title;$('cash').innerHTML=img('money')+fmt(s.money);$('content').innerHTML=html;$('modal').hidden=false;$('content').scrollTop=y
 if($('ggb-language'))$('ggb-language').onclick=()=>{persist();location.search='?ggbLang='+(en?'zh':'en')}
 }
 let restarting=false
 function back(){persist();if(canSave||confirm(L('无法保存，仍然返回？','Unable to save. Leave anyway?')))location.href='/'}
 function mapPanel(){
 let a=s.area,next=a+1,places=game.places,done=next>=places.length,q=game.quota(),ok=q.current>=q.need&&s.money>=q.cost&&q.extraOK!==false
 let h=noteBox('<strong>'+places[a]+'</strong> · '+q.label+' '+q.current+'/'+q.need+'<br>'+L('扩建资金 ','Expansion funds ')+s.money+' / '+q.cost+(q.extra?'<br>'+q.extra:''))
 if(!done)h+=btn(L('开拓 · ','Open · ')+places[next],()=>open('perk'),'wide ok',!ok)
 else h+=btn(L('无尽委托 · 领取奖励','Endless contract · Claim'),()=>{game.depart?.();s.money-=q.cost;s.cycle++;game.advance(true);advanceFx()},'wide ok',!ok)
 h+='<p>'+game.mapInfo()+'</p>'
 places.forEach((name,i)=>{let here=i===a;h+=card(i>a?'lock':here?game.logo:'star',name,game.unlocks[i],here?btn(L('经营中','Here'),close,'ok'):'',here?'selected':'')})
 return [game.tabs[2],h]
 }
 function advanceFx(){
 close();go=null;fx=[];p.x=p.y=0;cam.x=cam.y=0;ping(3);pop(p,'',mint,24);toast(s.cycle?L('无尽委托完成 · 收益永久提升','Contract complete · Profit increased'):game.places[s.area]+' · '+game.unlocks[s.area],3.2);persist()
 }
 function perkPanel(){
 let q=game.quota()
 return [L('选择一项永久加成','Choose a permanent perk'),noteBox(game.places[s.area+1]+' · '+game.unlocks[s.area+1])+'<p>'+L('保留员工、资金和升级，支付 '+q.cost+' 金币进入下一区。加成可叠加。','Keep upgrades, staff and remaining funds. Pay '+q.cost+' coins for the next area. Perks stack.')+'</p>'+game.perks.map(([logo,title,info],i)=>card(logo,title+' ×'+perk(i),info,btn(L('选择','Pick'),()=>{if(s.money<q.cost||s.area>=game.places.length-1)return;game.depart?.();s.money-=q.cost;s.perks.push(i);s.area++;game.advance(false);sprites={};advanceFx()}))).join('')]
 }
 const kit={s,p,L,lv,perk,move,goto,pop,earn,ping,note,toast,open,close,btn,card,buy,upgrades,img,noteBox,fmt,persist,
 get go(){return go},get w(){return w/z},get h(){return h/z},get t(){return s.t},get moving(){return moving},get playing(){return active},get held(){return held},get cam(){return cam},
 cancel:()=>{go=null},refresh:()=>{dirty=true},tag:(o,label,x,y,opts={})=>buttons.push({o,label,x,y,...opts}),zone:(o,x,y,rx,ry,fn)=>zones.push({o,x,y,rx,ry,fn})}
 const game=create(kit,!state)
 document.title=game.name+' · Good Game Boy'
 function toggleAudio(){muted=!muted;if(out)out.gain.value=muted?0:.43;if(!muted){audio();ping(1)}try{localStorage.setItem('ggb.'+id+'.mute',muted?'1':'0')}catch{}dirty=true}
 function html(id,x){if(stamps[id]!==x){stamps[id]=x;$(id).innerHTML=x}}
 function hud(){
 let u=game.hud(),goal=game.goal(),area=game.places[s.area],q=game.quota(),ok=q.current>=q.need&&s.money>=q.cost&&q.extraOK!==false
 html('brand',img(game.logo)+'<div><strong>'+game.name+'</strong><small>'+area+'</small></div>');html('funds',img('money')+fmt(s.money));html('pack',u.pack);html('audio',muted?quiet:sound)
 html('goal','<div class="seal">'+img(goal[0])+'</div><div><strong>'+goal[1]+'</strong><small>'+goal[2]+'</small></div>');$('goal').classList.toggle('ready',ok)
 html('topic',img(u.eventIcon||'clock')+u.topic);$('topic').hidden=!u.topic
 for(let i=0;i<3;i++){let id=['shop','book','map'][i];html(id,img(['shop','book','map'][i])+game.tabs[i]);$(id).classList.toggle('new',!![u.shop,u.book,ok][i])}
 html('power',img(u.skillIcon||'bolt')+u.skill);$('power').className=u.mode||'';html('tip',u.tip);$('tip').hidden=!u.tip;dirty=false
 }
 function act(fn){play();ping(0);fn();dirty=true}
 function goalClick(){act(()=>game.goal()[3]())}
 function skill(){play();game.skill();dirty=true}
 $('goal').onclick=goalClick;$('power').onclick=skill
 for(let id of ['shop','map','book','brand','pause','topic','funds','pack'])$(id).onclick=()=>act(()=>open(({brand:'help',funds:'shop',topic:game.topicPanel||'book',pack:'book'})[id]||id))
 $('audio').onclick=toggleAudio;$('close').onclick=close;$('back').onclick=e=>{e.preventDefault();back()}
 $('modal').onclick=e=>{if(e.target===$('modal'))close()}
 $('content').onclick=e=>{const b=e.target.closest('[data-f]');if(b&&!b.disabled&&callbacks[b.dataset.f])act(callbacks[b.dataset.f])}
 addEventListener('keydown',e=>{
 if(e.target.closest?.('#ggb-picker,#ggb-stats-choice,input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.toLowerCase()
 if(k==='escape'){e.preventDefault();if(!e.repeat)menu?close():open();return}
 if(menu)return
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','e','m','b','q'].includes(k)){
 e.preventDefault();if(e.repeat)return;keys[k]=true;play()
 if(k===' ')skill();if(k==='q')goalClick();if(['e','m','b'].includes(k))open({e:'shop',m:'map',b:'book'}[k])
 }
 })
 addEventListener('keyup',e=>{delete keys[e.key.toLowerCase()]})
 cv.addEventListener('contextmenu',e=>e.preventDefault())
 cv.onpointerdown=e=>{if(menu||drag||e.button!==0)return;play();cv.setPointerCapture?.(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,walk:false}}
 cv.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let a=drag;a.dx=e.clientX-a.x;a.dy=e.clientY-a.y;if(hypot(a.dx,a.dy)>8){a.walk=true;go=null}}
 cv.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null}
 cv.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 let d=drag;drag=null;if(d.walk||menu)return
 let x=e.clientX,y=e.clientY,X=(x-ox)/z,Y=(y-oy)/z
 let label=buttons.find(a=>abs(a.sx-x)<a.ww*.5+5&&abs(a.sy-y)<a.hh*.5+6)
 let area=label||zones.find(a=>abs(a.x-X)<=a.rx&&abs(a.y-Y)<=a.ry)
 if(area){ping(0);(area.fn||(()=>goto(area.o)))();return}
 if(game.tap?.(X,Y))return
 goto({x:X,y:Y})
 }
 addEventListener('pagehide',()=>{if(!restarting)persist()})
 addEventListener('blur',()=>{stop();if(!restarting)persist()})
 document.addEventListener('visibilitychange',()=>{stop();if(document.hidden){persist();ac?.suspend().catch(()=>{})}else if(started&&!muted)audio()})
 window.ggbIsPlaying=()=>!!(active&&!menu&&!document.hidden&&s.t-lastIO<110)
 function resize(){
 w=innerWidth;h=innerHeight;dpr=min(devicePixelRatio||1,2)
 z=min(w/244,h/242,max(1.73,min(w/505,h/328)));layer.width=ceilSize(w/z)+4;layer.height=ceilSize(h/z)+4
 cv.width=r(w*dpr);cv.height=r(h*dpr);g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=false
 }
 function ceilSize(a){return Math.ceil(a)}
 function advance(dt){
 s.t+=dt
 let x=+(!!(keys.d||keys.arrowright))-+(!!(keys.a||keys.arrowleft)),y=+(!!(keys.s||keys.arrowdown))-+(!!(keys.w||keys.arrowup))
 if(drag?.walk){x=drag.dx;y=drag.dy}
 let len=hypot(x,y),speed=game.speed()*dt,prev={...p}
 if(len){go=null;move(p,{x:p.x+x/len*80,y:p.y+y/len*80},speed);lastIO=s.t}
 else if(go){if(move(p,go,speed))go=null}
 game.bounds(p);moving=dist(prev,p)>.001
 if(!moving&&go&&!game.keepGoal)go=null
 if(moving)game.walk?.(p.x-prev.x,p.y-prev.y,dt)
 game.update(dt);music(dt)
 let aim=game.camera?.()||p
 let lerp=1-Math.exp(-dt*8)
 cam.x+=(aim.x-cam.x)*lerp;cam.y+=(aim.y-cam.y)*lerp
 for(let f of fx){f.left-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.str)f.vy+=99*dt}
 fx=fx.filter(f=>f.left>0)
 if(s.t-tick>2){tick=s.t;persist()}
 }
 function bubble(x,y,w,h,bg,stroke,rad=7){
 g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,rad);g.fillStyle=bg;g.fill()
 if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}
 }
 function font(size){g.font='bold '+size+'px "Noto Sans CJK SC",system-ui,"PingFang SC","Microsoft Yahei",sans-serif';g.textAlign='center';g.textBaseline='middle'}
 function letter(txt,x,y,color=ivory,stroke=false){
 if(stroke){g.lineJoin='round';g.strokeStyle=ink;g.lineWidth=4;g.strokeText(txt,r(x),r(y))}
 g.fillStyle=color;g.fillText(txt,r(x),r(y))
 }
 function drawButtons(){
 let size=clamp(r(z*7.3),w<500||h<540?12:14,18),hh=r(size*1.93)
 let focus=game.goal()[4],safeTop=w<=750&&h>540?120:h<540?53:89
 let goalRect=$('goal').getBoundingClientRect(),topic=$('topic').getBoundingClientRect()
 font(size)
 for(let b of buttons){
 let special=b.o===focus,x=r(ox+b.x*z),y=r(oy+b.y*z),a=b.icon?hh*1.02:0,ww=r(g.measureText(b.label).width+(a?11:17)+a)
 if(b.progress!=null)ww=max(ww,42)
 if(x<4||x>w-4||y+hh<0||y-hh>h)continue
 let bound=x-ww/2<goalRect.right?goalRect.bottom+6:x+ww/2>topic.left?topic.bottom+6:safeTop
 if((y<bound-12||y>h-30)&&!special)continue
 x=clamp(x,ww*.5+4,w-ww*.5-4);y=clamp(y,bound+hh*.5,h-(h<540?64:84)-hh/2)
 let lit=special||b.hot
 b.sx=x;b.sy=y;b.ww=ww;b.hh=hh
 g.save()
 if(b.dim)g.globalAlpha=.82
 bubble(x,y+2,ww,hh,ink,ink)
 bubble(x,y,ww,hh,lit?gold:b.bg||'#fffae9',ink)
 if(a)g.drawImage(iconCanvas(b.icon),r(x-ww/2+3),r(y-hh/2),hh,hh)
 letter(b.label,x+a*.46,y+1,b.color||ink)
 if(b.progress!=null){let tw=ww-6;bubble(x,y+hh*.5+3,tw,5,ink,ink,2);let s=max(1,(tw-2)*clamp(b.progress,0,1));bubble(x-(tw-2-s)/2,y+hh*.5+3,s,4,b.bar||mint,null,2)}
 if(special){
 let i=r(3*sin(now*5)),top=y-hh*.5-5+i
 g.beginPath();g.moveTo(x-8,top-8);g.lineTo(x+8,top-8);g.lineTo(x,top);g.closePath();g.lineWidth=3;g.strokeStyle=ink;g.stroke();g.fillStyle=gold;g.fill()
 }
 g.restore()
 }
 }
 function draw(){
 let mid=w<=750&&h>540?.54:h<540?.51:.515
 let dx=r(-cam.x+w/z*.5)+2,dy=r(-cam.y+h/z*mid)+2
 ox=(dx-2)*z;oy=(dy-2)*z
 buttons=[];zones=[];context(ctx);ctx.save();ctx.translate(dx,dy)
 game.draw()
 if(go){
 let len=dist(go,p);for(let j=now*32%9;j<len;j+=9)if(j>8)oval(p.x+(go.x-p.x)*j/len,p.y+(go.y-p.y)*j/len,1,2,ivory)
 let t=1+sin(now*7);oval(go.x,go.y,8+t,4+t,'#ffdc5080');spark(go.x,go.y,gold,3)
 }
 for(let f of fx)if(!f.str)spark(f.x,f.y,f.color,f.left>.23?2:1)
 ctx.restore();g.drawImage(layer,-z*2,-z*2,layer.width*z,layer.height*z)
 drawButtons()
 font(clamp(z*9,15,25))
 for(let f of fx)if(f.str){g.globalAlpha=min(1,f.left*3);letter(f.str,clamp(ox+f.x*z,56,w-56),oy+f.y*z,f.color,true)}
 g.globalAlpha=1
 game.overlay?.({g,w,h,z,ox,oy,bubble,letter,font,now})
 if(drag?.walk){let {x,y,dx,dy}=drag,d=max(1,hypot(dx,dy)/34);bubble(x,y,84,84,'#24183766','#fff9',48);bubble(x+dx/d,y+dy/d,38,38,'#fffae9cd',ink,20)}
 }
 let last=performance.now(),uiNext=0,rendered=-1
 function loop(time){
 const dt=clamp((time-last)/1000,0,.25);last=time;now=time/1000
 if(!document.hidden&&!menu){
 if(active){
 // A slow frame still walks the full distance, with small movement steps for each station.
 let n=Math.max(1,Math.ceil(dt/.035))
 for(let i=0;i<n;i++)advance(dt/n)
 }else game.idle?.(dt)
 if(dirty||now>=uiNext){hud();uiNext=now+.13}
 if(now>=msgEnd)$('toast').classList.remove('show')
 if(now-rendered>=(active?.015:.067)){draw();rendered=now}
 }
 requestAnimationFrame(loop)
 }
 addEventListener('resize',resize);resize();game.init?.();Object.assign(cam,game.camera?.()||p);hud();draw();requestAnimationFrame(loop)
 }
 if(window.GGB)GGB.start({},start);else {delete document.documentElement.dataset.langPending;start()}
}
