const ggbT = globalThis.GGB?.t ?? (text => text);
import {maps,colors,names,spawn,copy,tick,clamp,FRAME,DEADLINE} from './engine.js';
import {draw,resetView} from './render.js';
import {enabled,unlock,play,toggle,music} from './sound.js';
const $=id=>document.getElementById(id), panel=$('panel'),overlay=$('overlay');
const svg={
  plus:'<path d="M4 12h16M12 4v16" stroke-width="2.8"/>',
  keypad:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15.5h8"/>',
  run:'<circle cx="16" cy="4" r="2.6" fill="currentColor" stroke="none"/><path d="m4 11 3-4 5 .5 4 4h5m-9-4-3 6 6 2.5-2 6M2 18h4l3-4.5" stroke-width="2.4"/>',
  volume:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 9q3 3 0 6m3-9q6 6 0 12"/>',
  mute:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6m-6 0 6-6"/>',
  help:'<path d="M7.7 8a4.4 4.4 0 1 1 6 4.2c-1.5.7-1.9 1.5-1.9 3.1" stroke-width="2.6"/><circle cx="11.8" cy="20" r="1.42" stroke="none" fill="currentColor"/>',
  full:'<path d="M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5"/>',
  shrink:'<path d="M3 8h5V3m8 0v5h5m0 8h-5v5M8 21v-5H3"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  track:'<path d="M4 21V4l5-2 7 2 5-1v11l-5 1-7-2-5 2"/><path fill="currentColor" stroke="none" d="m5 4 5-1v5L5 9zm5 4 5 1v5l-5-1zm5-4h5v5h-5z"/>',
  flag:'<path d="M4 22V3l6-1 6 2 5-1v11l-5 1-6-2-6 1"/>',
  swap:'<path d="M3 10a9 9 0 0 1 15-5l2 2m.5-4V8h-5M21 14a9 9 0 0 1-15 5l-2-2m-.5 4v-5h5"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H3V3h13v2"/>',
  slide:'<circle cx="7" cy="6" r="2"/><path d="m6 11 4-1 3 6 6-3 3 3m-9 0H6l-3 2M2 21h20"/>',
  dash:'<path d="M1 6h7m-8 6h6m-5 6h6M10 3l6 9-6 9m7-18 6 9-6 9"/>',
  jump:'<path d="m3 13 9-9 9 9M5 20l7-7 7 7" stroke-width="2.8"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+svg[k]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
for(let i=0;i<31;i++){
 let b=document.createElement('i');
 b.style.cssText='left:'+Math.random()*110+'%;top:'+Math.random()*132+'%;height:'+(1+Math.random()*2)+'px;width:'+(2+Math.random()*7)+'px;animation-delay:-'+Math.random()*9+'s;animation-duration:'+(4+Math.random()*7)+'s';
 $('drift').append(b)
}
let toastId,track=0,state='home',dialog='',game,side=0,online=false,logs=[[],[]],start,soloTime,pauseAt,paused=0;
let net=null,seq=0,frame=-1000,count=-10,checkpoints=[],rematch=false,controls=false,returnFocus;
const get=(key,backup)=>{try{return JSON.parse(localStorage.getItem('rush.'+key))??backup}catch{return backup}};
const save=(key,v)=>{try{localStorage.setItem('rush.'+key,JSON.stringify(v))}catch{}};
const best=i=>get('pb2.'+i,0);
const format=t=>{const val=(t/60).toFixed(2);return String(Math.floor(+val/60)).padStart(2,'0')+':'+(+val%60).toFixed(2).padStart(5,'0')};
const touch=()=>{controls=true;document.body.classList.add('touch')};
if(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints)touch();
const params=new URLSearchParams(location.search);
const api=(document.querySelector('meta[name=race-server]')?.content||'')+'/api/race';
function toast(v){$('toast').textContent=v;$('toast').hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>$('toast').hidden=true,2350)}
function choose(i){track=maps[i]?i:0;save('track',track);$('course').querySelector('strong').textContent=names[track]}
choose(get('track',0));
const action=(id,s,second=false)=>'<button class="'+(second?'back':'go')+'" id="'+id+'">'+s+'</button>';
function dismiss(){
 overlay.hidden=true;panel.innerHTML='';dialog='';
 if(returnFocus?.isConnected&&state==='home')returnFocus.focus({preventScroll:true});
}
function show(id,cap,title,body,x=true){
 if(overlay.hidden)returnFocus=document.activeElement;
 overlay.hidden=false;dialog=id;panel.innerHTML=(x?ggbT('<button type="button" class="close" id="close" aria-label="关闭">')+icon('close')+'</button>':'')+
 '<div class="cap">'+cap+'</div><h2 id="heading">'+title+'</h2>'+body;
 if(['menu','score','ended','room','join','restore'].includes(id)){
   panel.insertAdjacentHTML('beforeend',ggbT('<a id="ggbExit" href="/" class="ggb-home" aria-label="返回 GGB 首页" title="返回 Good Game Boy 游戏大厅"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3Z"/></svg><span>GGB 首页</span></a>'));
   $('ggbExit').onclick=e=>{
     if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
     e.preventDefault();home();location.assign('/');
   };
 }
 panel.scrollTop=0;
 if(x)$('close').onclick=cancelDialog;
 const first=panel.querySelector('input,.go:not(:disabled),.route.selected,.back,.close');
 if(first&&!controls)first.focus({preventScroll:true})
}
function cancelDialog(){
 if(dialog==='menu')resume();
 else if(['room','waiting','connecting','score','ended','restore'].includes(dialog))home();
 else dismiss()
}
overlay.addEventListener('click',e=>{if(e.target===overlay&&['help','menu','courses','join'].includes(dialog))cancelDialog()});
function pick(){
 show('courses','STAGES',ggbT('选择赛道'),'<div class="choices">'+maps.map((m,i)=>
 '<button class="route '+(track===i?'selected':'')+'" data-i="'+i+'"><strong>0'+(i+1)+'</strong><div><b>'+names[i]+'</b><small>'+[ggbT('入门'),ggbT('进阶'),ggbT('高手')][i]+' · '+m.meters+' m'+(best(i)?' · '+format(best(i)):'')+'</small></div><i>'+(track===i?ggbT('已选'):'')+'</i></button>').join('')+ggbT('</div><p style="margin:1em 0 0">联机时使用房主选择的赛道。</p>'));
 panel.querySelectorAll('.route').forEach(b=>b.onclick=()=>{choose(+b.dataset.i);dismiss()})
}
function help(){
 show('help','HOW TO PLAY',ggbT('抢先冲线'),
 ggbT('<p>角色自动向前跑。建房后把 5 位码发给好友，好友加入就会倒数起跑。</p><div class="lesson">')+
 [[ggbT('空格'),ggbT('跳跃'),ggbT('空中再按一次可二段跳，跨越红色路障与屋顶缺口。')],['S',ggbT('滑铲'),ggbT('滑过红色横梁，躲开对手冲撞。在空中按可快速落地。')],['Shift',ggbT('冲刺'),ggbT('撞碎路障，近身撞击能让对手减速。收集金晶可缩短冷却。')],[ggbT('赛道'),ggbT('抄近路'),ggbT('上层有青色加速带。紫色弹板会带你飞过长坑。')]].map(([k,v,h])=>'<section><kbd>'+k+'</kbd><div><strong>'+v+'</strong>'+h+'</div></section>').join('')+'</div>'+action('ok',ggbT('明白了')));
 $('ok').onclick=dismiss
}
function audioIcon(){
 $('audio').innerHTML=icon(enabled?'volume':'mute');$('audio').title=enabled?ggbT('关闭声音'):ggbT('开启声音');$('audio').setAttribute('aria-label',$('audio').title);
}
audioIcon();$('audio').onclick=()=>{toggle();audioIcon()};
function fullIcon(){const active=document.fullscreenElement||document.webkitFullscreenElement;$('full').innerHTML=icon(active?'shrink':'full');$('full').title=active?ggbT('退出全屏'):ggbT('全屏');$('full').setAttribute('aria-label',$('full').title)}
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('full').hidden=true;
$('full').onclick=async()=>{try{if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else await(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)}catch{toast(ggbT('浏览器未允许全屏，可横屏游玩'))}};
document.addEventListener('fullscreenchange',fullIcon);document.addEventListener('webkitfullscreenchange',fullIcon);
$('help').onclick=help;$('course').onclick=pick;$('pause').onclick=gameMenu;
const stores=['sessionStorage','localStorage'];
function savedRace(code){
 // Only prompt on reload in the same tab. An explicit code can recover
 // the matching seat from this browser after the old tab has closed.
 for(const kind of code?stores:['sessionStorage'])try{
   const n=JSON.parse(globalThis[kind].getItem('rush.match'));
   if(/^[1-9]\d{4}$/.test(n?.code)&&(!code||n.code===code)&&Number.isSafeInteger(n.round)&&n.round>0&&
      /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(n.key))return n
 }catch{}
 return null
}
function session(n){
 const item=JSON.stringify({code:n.code,round:n.round,key:n.key});
 for(const kind of stores)try{globalThis[kind].setItem('rush.match',item)}catch{}
}
function forgetRace(n){
 for(const kind of stores)try{
   const storage=globalThis[kind];
   if(JSON.parse(storage.getItem('rush.match'))?.key===n.key)storage.removeItem('rush.match')
 }catch{}
}
function home(){
 const n=net;seq++;net=null;
 if(n)clearTimeout(n.timer);
 if(n?.accepted){forgetRace(n);request(n,{op:'leave'},true).catch(()=>{})}
 state='home';online=false;paused=0;$('lobby').hidden=false;$('scene').hidden=true;$('help').hidden=false;$('pause').hidden=true;$('ping').textContent='';
 $('banner').hidden=true;dismiss();if(location.search)history.replaceState({},'',location.pathname)
}
function gameMenu(){
 if(state!=='play'||dialog)return;
 if(!online){paused=1;pauseAt=performance.now()}
 show('menu',online?'ROOM '+net.code:'PRACTICE',online?ggbT('联机对局'):ggbT('已暂停'),
 '<p>'+names[game.track]+' · '+maps[game.track].meters+' m<br>'+(online?ggbT('比赛仍在继续，离开将退出本局。'):ggbT('个人最佳　')+(best(game.track)?format(best(game.track)):ggbT('暂无纪录')))+'</p>'+
 action('back',ggbT('继续比赛'))+(online?'':action('restart',ggbT('重新开始'),true))+action('exit',ggbT('退出对局'),true));
 $('back').onclick=resume;$('exit').onclick=home;if($('restart'))$('restart').onclick=solo;
}
function resume(){if(paused)soloTime+=performance.now()-pauseAt;paused=0;dismiss()}
function solo(){begin(track,0,false,0)}
function begin(id,index,match,at){
 side=index;online=match;start=at;game=spawn(id);checkpoints=[];logs=[[],[]];frame=-1000;count=-10;state='play';paused=0;rematch=false;
 soloTime=performance.now()+2300;
 document.documentElement.style.setProperty('--p',colors[side]);document.documentElement.style.setProperty('--q',colors[1-side]);
 dismiss();$('lobby').hidden=true;$('scene').hidden=false;$('help').hidden=true;$('pause').hidden=false;
 $('mode').textContent=names[id]+(match?' · '+(side?ggbT('蓝方'):ggbT('黄方')):ggbT(' · 试跑'));
 $('them').hidden=!match;$('ping').textContent='';$('toast').hidden=true;
 resetView();lastPaint=-1;
}
function finish(r){
 if(state==='score')return;
 state='score';paused=0;rematch=false;$('banner').hidden=true;
 let won=r.winner===side,tied=r.winner===2,stats=r.stats[side],explain='',record=false;
 if(!online){
   record=!best(game.track)||best(game.track)>r.end;
   if(record)save('pb2.'+game.track,r.end);
   explain=ggbT('个人最佳　')+format(best(game.track));
 }else{
   const diff=stats[0]-r.stats[1-side][0];
   explain=tied?ggbT('两人同时到达终点'):Math.abs(diff)<1?ggbT('两人相差不到 1 米'):(won?ggbT('领先 '):ggbT('落后 '))+Math.abs(diff)+ggbT(' 米');
 }
 play(won?'win':'lose');
 let title=online?(tied?ggbT('平局'):won?ggbT('率先冲线'):ggbT('对手先到')):(record?ggbT('新纪录'):ggbT('试跑完成'));
 show('score',online?'FINISH  /  '+net.code:'TIME TRIAL',title,
 '<div class="big">'+format(r.end)+'</div><p>'+names[game.track]+' · '+explain+'</p><div class="stats">'+
 [[stats[1],ggbT('金晶')],[stats[2],ggbT('失误')],online?[stats[3],ggbT('冲撞命中')]:[stats[0]+' m',ggbT('路程')]].map(a=>'<section><b>'+a[0]+'</b>'+a[1]+'</section>').join('')+
 '</div><div id="againInfo"></div>'+action('again',online?ggbT('再来一局'):ggbT('再跑一次'))+action('exit',ggbT('返回主菜单'),true),false);
 $('again').onclick=()=>{
   if(!online)solo();
   else{rematch=true;$('again').textContent=ggbT('等待对手确认…');$('again').disabled=true;schedule(net,0)}
 };
 $('exit').onclick=home
}
async function request(n,data,leaving=false){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),leaving?2200:4600);
 const a=performance.now();
 try{
   const response=await fetch(api,{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain'},cache:'no-store',body:JSON.stringify({code:n.code,key:n.key,round:n.round,...data}),signal:ctrl.signal,keepalive:leaving});
   const r=await response.json(),b=performance.now();
   if(!response.ok||r.error)throw Object.assign(new Error(r.error||ggbT('联机服务暂时不可用')),{status:response.status});
   if(!r.now)throw Error(ggbT('没有收到服务器时间'));
   if(!leaving){
     const lag=Math.max(0,b-a-(r.sent-r.now)),offset=(r.now+r.sent-a-b)*.5;
     n.samples.push([lag,offset]);if(n.samples.length>20)n.samples.shift();
     const best=n.samples.reduce((x,y)=>x[0]<y[0]?x:y);
     n.time=n.samples.length===1||!n.start?best[1]:n.time+clamp(best[1]-n.time,-2,2);
     n.ping=Math.round(lag);n.last=b;
   }
   return r
 }finally{clearTimeout(timeout)}
}
async function copyToClipboard(v,message){
 try{await navigator.clipboard.writeText(v);toast(message)}
 catch{
   let el=document.createElement('textarea');el.value=v;el.style='position:fixed;opacity:.001;top:0;left:0;user-select:text';document.body.append(el);el.select();el.setSelectionRange(0,v.length);
   let done=false;try{done=document.execCommand('copy')}catch{}el.remove();if(done)toast(message);else prompt(ggbT('请复制'),v)
 }
}
function waiting(n){
 show('room','PRIVATE ROOM',ggbT('联机码'),
 ggbT('<button id="room" aria-label="复制联机码">')+n.code+icon('copy')+'</button><p id="waitNote">'+names[n.track]+ggbT(' · 正在等待好友加入<br>对方加入后自动倒数起跑。</p>')+action('invite',ggbT('复制邀请链接'))+action('exit',ggbT('取消房间'),true),false);
 $('room').onclick=()=>copyToClipboard(n.code,ggbT('联机码已复制'));
 $('invite').onclick=()=>copyToClipboard(location.origin+location.pathname+'?room='+n.code,ggbT('邀请链接已复制'));
 $('exit').onclick=home
}
function join(code='',err=''){
 show('join','JOIN ROOM',ggbT('输入联机码'),ggbT('<form id="entry"><input id="code" class="formbox" aria-label="5 位联机码" placeholder="00000" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="one-time-code" required><div id="hint"></div>')+action('enter',ggbT('加入房间'))+'</form>');
 $('hint').textContent=err||ggbT('请填写房主提供的 5 位数字');$('hint').style.color=err?'':'#c9c7df';
 const field=$('code');field.value=code;
 field.oninput=()=>{field.value=field.value.replace(/\D/g,'').slice(0,5)};
 $('entry').onsubmit=e=>{e.preventDefault();if(field.value.length===5)connect('join',field.value)};if(!code)field.focus();
}
async function connect(op,code='',prior=code?savedRace(code):null){
 const token=++seq;
 const n={code,key:prior?.key||crypto.randomUUID(),round:prior?.round||1,start:0,side:0,time:0,samples:[],busy:false,timer:0,ack:0,last:performance.now()};
 net=n;
 show('connecting','RUSHLINE',op==='create'?ggbT('正在创建房间'):ggbT('正在连接房间'),ggbT('<p>连接联机服务器…</p>')+action('exit',ggbT('取消'),true),false);
 $('exit').onclick=home;
 try{
   const r=await request(n,{op,track});
   if(seq!==token){if(!prior)request({...n,code:r.code},{op:'leave'},true).catch(()=>{});return}
   n.accepted=true;n.code=r.code;n.side=r.side;n.track=r.track;n.round=r.round;session(n);
   if(!r.start)waiting(n);receive(n,r);schedule(n,r.start?80:520)
 }catch(e){
   if(seq!==token)return;
   net=null;if(prior&&[403,404,410].includes(e.status))forgetRace(prior);
   let msg=e.status?e.message:ggbT('未能连接服务器，请检查网络后重试');
   if(op==='join'&&!prior)join(code,msg);
   else{show('ended','RUSHLINE',ggbT('连接失败'),'<p id="errorMsg"></p>'+action('retry',ggbT('重试'))+action('exit',ggbT('返回主菜单'),true),false);$('errorMsg').textContent=msg;$('retry').onclick=()=>connect(op,code,prior);$('exit').onclick=home}
 }
}
function lost(text,expired=true){
 const n=net;net=null;seq++;if(expired)forgetRace(n);clearTimeout(n.timer);
 if(!expired){
   state='ended';show('ended','ROOM '+n.code,text,action('retry',ggbT('尝试重连'))+action('exit',ggbT('返回主菜单'),true),false);
   $('retry').onclick=()=>connect('join',n.code,n);$('exit').onclick=home;return
 }
 if(state==='score'){$('againInfo').textContent='';$('again').disabled=true;$('again').textContent=text;return}
 state='ended';show('ended','RUSHLINE',text,ggbT('<p>这场比赛已结束，可以重新建房。</p>')+action('exit',ggbT('返回主菜单')),false);$('exit').onclick=home
}
function syncLogs(n,server){
 let earliest=Infinity;
 for(let i=0;i<2;i++){
   let pre=logs[i],auth=server[i],next=i===side?auth.concat(pre.slice(auth.length)):auth;
   for(let j=i===side?n.ack:pre.length;j<Math.max(pre.length,next.length);j++){
     if(pre[j]?.[0]!==next[j]?.[0]||pre[j]?.[1]!==next[j]?.[1]){
       earliest=Math.min(earliest,pre[j]?.[0]??Infinity,next[j]?.[0]??Infinity);break;
     }
   }
   logs[i]=next
 }
 n.ack=server[side].length;
 if(earliest<game.t){
   while(checkpoints.length&&checkpoints.at(-1).t>earliest)checkpoints.pop();
   game=checkpoints.length?copy(checkpoints.at(-1)):spawn(n.track);
 }
}
function receive(n,r){
 if(n!==net)return;
 if(!r.start){if($('waitNote')&&$('waitNote').textContent.includes(ggbT('重连')))$('waitNote').textContent=names[n.track]+ggbT(' · 正在等待好友加入，对方加入后自动倒数起跑。');return}
 if(n.start!==r.start||n.round!==r.round){
   n.start=r.start;n.round=r.round;n.ack=0;
   session(n);if(params.has('room')||params.has('mode'))history.replaceState({},'',location.pathname);begin(r.track,r.side,true,r.start)
 }
 syncLogs(n,r.logs);
 if(r.result&&state!=='score'){
   advance(r.result.end);
   draw(game,side,true,game.t,()=>{});hud();finish(r.result)
 }
 if(r.seen<0){lost(ggbT('对手已退出'));return}
 $('ping').textContent=(r.now-r.seen>6500?ggbT('等待对手重连'):n.ping+' ms');
 if(state==='score'){
   if($('againInfo'))$('againInfo').textContent=(r.again&(1<<(1-side)))?ggbT('对方想再来一局'):'';
   if(r.again&(1<<side)){$('again').textContent=ggbT('等待对手确认…');$('again').disabled=true}
 }
}
function schedule(n,wait){
 if(!n||n!==net)return;
 if(n.busy){if(!wait)n.urgent=true;return}
 clearTimeout(n.timer);n.timer=setTimeout(()=>poll(n),wait)
}
async function poll(n){
 if(n!==net||n.busy)return;
 n.busy=true;n.urgent=false;
 const launch=performance.now();
 const op=rematch?'again':state==='play'&&game.end&&n.start&&launch+n.time-n.start>=(game.end+81)*FRAME?'finish':'sync';
 let delay=n.start?(state==='score'?610:180):700;
 try{
   const res=await request(n,{op,offset:n.ack,moves:n.start?logs[n.side].slice(n.ack,n.ack+36):[]});
   if(n!==net)return;
   receive(n,res);
   if(res.start&&state!=='score')delay=175;
   if(document.hidden)delay=950;
 }catch(e){
   if(n!==net)return;
   if(e.status===403||e.status===404||e.status===410){lost(ggbT('房间已失效'));return}
   const elapsed=performance.now()-n.last;
   if(n.start)$('ping').textContent=ggbT('断线重连中');
   else if($('waitNote'))$('waitNote').textContent=ggbT('网络波动，正在重连…');
   if(elapsed>30000){lost(ggbT('连接超时'),false);return}
   delay=900;
 }finally{
   n.busy=false;
   if(n===net)schedule(n,n.urgent?0:Math.max(30,delay-(performance.now()-launch)))
 }
}
function input(cmd){
 if(state!=='play'||game.end||paused||dialog||frame<-7||logs[side].length>=680)return;
 const a=logs[side],t=game.t;
 if(a.length&&a.at(-1)[0]>=t-2&&a.at(-1)[1]===cmd)return;
 a.push([t,cmd]);if(online)schedule(net,0);
 const el=[$('jump'),$('slide'),$('dash')][cmd-1];el.classList.add('on');setTimeout(()=>el.classList.remove('on'),105)
}
function advance(t){
 while(game.t<t&&!game.end&&game.t<DEADLINE){
   tick(game,logs,online);
   if(online&&game.t%30===0){
    checkpoints.push(copy(game));if(checkpoints.length>20)checkpoints.shift();
   }
 }
}
function hud(){
 const p=game.p[side],o=game.p[1-side],m=maps[game.track];
 const pct=(Math.min(100,p.x*100/m.finish)).toFixed(3)+'%';
 $('me').style.left=$('progress').style.width=pct;
 $('them').style.left=Math.min(100,o.x*100/m.finish)+'%';
 $('elapsed').textContent=format(game.t);
 const gap=Math.round(Math.abs(p.x-o.x)/25);
 $('gap').textContent=online?(gap<1?ggbT('并驾齐驱'):(o.x>p.x?ggbT('落后 '):ggbT('领先 '))+gap+' m'):ggbT('剩余 ')+Math.max(0,Math.round((m.finish-p.x)/25))+' m';
 $('dash').style.setProperty('--cd',100*(1-p.cd/234)+'%');$('dash').classList.toggle('waiting',p.cd>0);
 $('dash').querySelector('b').textContent=p.cd?(p.cd/60).toFixed(1)+'s':ggbT('冲刺');
 let next=frame<0?Math.min(4,Math.ceil(-frame/60)):0;
 if(count!==next){
   if(next>0&&next<4)play('ready');
   if(!next)play('go');count=next;
 }
 const value=game.end&&online?ggbT('冲线判定中'):next===4?ggbT('准备'):next?next:frame<35?'GO!':'';
 $('banner').hidden=!value;$('banner').textContent=value
}
let lastPaint=-1;
window.ggbIsPlaying = () => !!(state==='play' && !paused && !dialog && frame>0 && !game.end);
function animate(now){
 requestAnimationFrame(animate);
 if(state!=='play'||paused||document.hidden)return;
 const target=Math.floor((online?now+net.time-start:now-soloTime)/FRAME);
 if(frame===target&&lastPaint===game.t)return;
 frame=target;
 if(!online&&frame-game.t>16&&game.t>0){soloTime+=(frame-game.t-4)*FRAME;frame=game.t+4}
 advance(frame);lastPaint=game.t;
 draw(game,side,online,frame,play);hud();if(frame>0&&!game.end)music();
 if(!online&&game.end){
   const p=game.p[0];finish({winner:0,end:game.end,stats:[[maps[game.track].meters,p.gems,p.miss,0]]})
 }
}
$('create').onclick=()=>connect('create');$('join').onclick=()=>join();$('solo').onclick=solo;
document.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch')touch();
 if(!e.target.closest('#audio'))unlock();
 const b=e.target.closest('button');if(b&&!b.dataset.cmd&&b.id!=='audio')play('tap')
},{capture:true});
for(let b of document.querySelectorAll('[data-cmd]')){
 b.addEventListener('pointerdown',e=>{e.preventDefault();input(+b.dataset.cmd)});
 b.addEventListener('click',e=>{if(!e.detail)input(+b.dataset.cmd)})
}
document.addEventListener('keydown',e=>{
 if(e.repeat||e.isComposing)return;
 if(e.code==='Escape'){e.preventDefault();if(dialog)cancelDialog();else if(state==='play')gameMenu();return}
 if(dialog){
   if(e.code==='Tab'){
    const el=[...panel.querySelectorAll('button:not([disabled]),input,a[href]')];let idx=el.indexOf(document.activeElement);
    e.preventDefault();el[(idx+(e.shiftKey?-1:1)+el.length)%el.length]?.focus()
   }
   return
 }
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 unlock();
 if(state==='home'){
   if(['ArrowUp','ArrowDown'].includes(e.code)){
    const menu=[...document.querySelectorAll('#actions button')],n=menu.indexOf(document.activeElement);
    menu[(n<0?0:(n+(e.code==='ArrowUp'?-1:1)+3)%3)].focus();e.preventDefault()
   }return
 }
 if(state!=='play')return;
 const cmd={Space:1,KeyW:1,ArrowUp:1,KeyS:2,ArrowDown:2,ShiftLeft:3,ShiftRight:3,KeyJ:3,KeyD:3,ArrowRight:3}[e.code];
 if(cmd){e.preventDefault();if(controls){controls=false;document.body.classList.remove('touch')}input(cmd)}
 if(e.code==='KeyP')gameMenu()
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(state==='play'&&!online)gameMenu()}
 else if(net)schedule(net,0);
});
document.addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
const prior=savedRace();
const incoming=window.GGBRoom?.take('rushline')
if(incoming)connect('join',incoming)
else if(/^\d{5}$/.test(params.get('room')||''))join(params.get('room'));
else if(params.get('mode')==='join')join();
else if(params.get('mode')==='solo')solo();
else if(prior?.key&&prior.code){
 show('restore','RECONNECT',ggbT('重返上局'),ggbT('<p>检测到上一次的联机房间。</p>')+action('resumeRoom',ggbT('尝试重连'))+action('leaveRoom',ggbT('返回主菜单'),true),false);
 $('resumeRoom').onclick=()=>connect('join',prior.code,prior);$('leaveRoom').onclick=home
}
requestAnimationFrame(animate);
