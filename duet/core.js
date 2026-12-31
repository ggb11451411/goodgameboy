import {Pair,request} from './net.js'
const $=id=>document.getElementById(id)
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
export const clamp=(x,l,r)=>Math.min(r,Math.max(l,x))
export const pad=n=>String(n).padStart(2,'0')
export function rng(s){return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
export function shuffled(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function fit(canvas,w,h){
 const box=canvas.parentElement,scale=Math.min(box.clientWidth/w,box.clientHeight/h)
 canvas.style.width=w*scale+'px';canvas.style.height=h*scale+'px'
}
let ctx,muted=get('duet.mute')||false,timer
function unlock(){try{ctx??=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch{}}
export function tone(freq=480,d=.09,type='sine',vol=.04,tail=.64,delay=0){
 if(!ctx||muted||document.hidden)return
 const a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
 a.type=type;a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(freq*tail,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 a.connect(g);g.connect(ctx.destination);a.start(t);a.stop(t+d+.01)
}
// Neither peer supplies markup. Reject unknown phases and unsafe scalar values
// before feeding a restored or remote board to any of the game renderers.
export function boardSafe(o,total){
 if(!o||!Number.isInteger(o.n)||o.n<0||o.n>=total||!['brief','live','lost','won','end'].includes(o.phase))return false
 if(!Array.isArray(o.gear)||o.gear.length!==2||!o.gear.every(k=>[0,1,2].includes(k)))return false
 if(!Array.isArray(o.ready)||o.ready.length!==2||!Number.isSafeInteger(o.ver)||!Number.isSafeInteger(o.ack))return false
 if(o.phase!=='brief'&&(!o.w||o.n!==o.w.n))return false
 const safe=(x,d)=>d<12&&(typeof x==='string'?/^[a-zA-Z0-9# +−✦◆-]{0,24}$/.test(x):x==null||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x)||typeof x==='object'&&Object.values(x).every(v=>safe(v,d+1)))
 return safe(o,0)
}
function toast(msg){clearTimeout(timer);$('toast').textContent=msg;timer=setTimeout(()=>$('toast').textContent='',2600)}
export function boot(G){
 const m=G.meta,id=m.id,K='ggb.duet.'+id,shoot=id==='twin-comets',total=m.levels.length
 let lang=new URLSearchParams(location.search).get('ggbLang')
 try{lang||=localStorage.getItem('ggb.language.v1')}catch{}
 const en=lang?lang==='en':window.GGB?document.documentElement.lang==='en':!navigator.language.startsWith('zh')
 const t=(a,b)=>Array.isArray(a)?a[+en]:en?b:a
 const btn=(name,text,cl='')=>`<button class="${cl}" id="${name}">${text}</button>`
 let seat,pair,state,local=false,side=0,queue=[],cmd=0,drive=null,friend=null,view=null,stamp='',modal='',prev='',done=0,mark=0
 const unlocked=()=>clamp(get(K+'.level')||0,0,total-1)
 const seatTag=K+'.seat'
 function remembered(code){
  for(const kind of ['sessionStorage','localStorage'])try{
   const v=JSON.parse(globalThis[kind].getItem(seatTag))
   if(/^\d{5}$/.test(v?.code)&&(!code||v.code===code)&&typeof v.key==='string'&&v.key&&[0,1].includes(v.side))
    return {code:v.code,key:v.key,side:v.side}
  }catch{}
 }
 function keep(v){
  for(const kind of ['sessionStorage','localStorage'])try{
   const storage=globalThis[kind]
   if(v)storage.setItem(seatTag,JSON.stringify(v))
   else if(JSON.parse(storage.getItem(seatTag))?.key===seat.key)storage.removeItem(seatTag)
  }catch{}
 }
 const info=n=>pad(Math.floor(n/m.per)+1)+' · '+pad(n%m.per+1)
 const label=n=>t(m.levels[n])
 const fresh=n=>({n,phase:'brief',ver:1,ack:0,ready:[false,false],gear:[0,0],paused:false,elapsed:0,attempt:0})
 function dialog(name,html){
  if(modal===name)return
  modal=name;$('layer').hidden=!name;$('modal').innerHTML=html||'';$('modal').scrollTop=0
 }
 function bind(name,f){if($(name))$(name).onclick=f}
 function close(){dialog('');prev=''}
 const head=(k,h)=>`<div class="label">${k}</div><h2>${h}</h2>`
 const desc=s=>`<p>${s}</p>`
 const help=()=>m.help.map(([name,body])=>`<h3>${t(name)}</h3><p>${t(body)}</p>`).join('')
 function rules(){
  dialog('rules',head(t(m.name),t('操作指南','Field guide'))+help()+btn('close',t('知道了','Got it'),'main full'));bind('close',close)
 }
 function top(){
  document.documentElement.lang=en?'en':'zh-CN'
  $('lang').textContent=en?'中文':'English';$('home').querySelector('span').textContent=t('游戏大厅','Arcade')
  $('home').href=location.hostname.endsWith('goodgameboy.com')?'/#games':'/'
  $('sound').textContent=muted?t('静音','Muted'):t('音效','Sound')
  $('menu').textContent=t('菜单','Menu')
 }
 bind('sound',()=>{muted=!muted;set('duet.mute',muted);top();tone()})
 bind('lang',()=>{const url=new URL(location.href);url.searchParams.set('ggbLang',en?'zh':'en');try{localStorage.setItem('ggb.language.v1',en?'zh':'en')}catch{}location.replace(url)})
 document.addEventListener('pointerdown',e=>{unlock();if(e.target.closest('button'))tone(510,.065,'sine',.026)},true)
 function lobby(){
  pair?.close();view?.destroy?.();view=pair=seat=state=drive=friend=null;queue=[];side=0;cmd=0;stamp='';local=false;close()
  document.body.classList.remove('play');$('play').hidden=$('menu').hidden=true;$('lobby').hidden=false;$('link').textContent='';$('lang').hidden=false
  const n=unlocked(),last=remembered()
  $('lobby').innerHTML=`<div id="welcome"><div class="label">${t(m.type)}　/　${total} ${t('关','STAGES')}</div><h1>${t(m.name)}</h1><div class="subtitle">${m.name[en?0:1]}</div><p class="tag">${t(m.tag)}</p>
   ${n?'<select id="way" aria-label="'+t('选择关卡','Choose stage')+'">'+m.levels.slice(0,n+1).map((l,i)=>'<option value="'+i+'" '+(i===n?'selected':'')+'>'+info(i)+'　'+label(i)+'</option>').join('')+'</select>':''}
   <div id="start">${btn('create',t('创建房间','Create room'),'main')}${btn('join',t('输入联机码','Join by code'))}${last&&/^\d{5}$/.test(last.code)?btn('resume',t('返回房间','Rejoin')+'<span>'+last.code+'</span>','resume'):''}</div>
   ${btn('guide',t('操作指南','How to play'),'minor')}${btn('practice',shoot?t('僚机陪练','AI wingman'):t('同机轮流','Pass & play'),'minor')}</div>`
  const level=()=>Number($('way')?.value||0)
  bind('guide',rules);bind('practice',()=>{local=true;state=fresh(level());enter()})
  bind('create',()=>connect('create',level()));bind('resume',()=>connect('recover',0,last))
  bind('join',()=>{
   dialog('join',head(t(m.name),t('加入好友的房间','Join a friend'))+`<input id="pin" inputmode="numeric" placeholder="00000" maxlength="5" autocomplete="off" aria-label="${t('五位码','Room code')}">`+`<div class="row">${btn('close',t('取消','Cancel'))}${btn('go',t('加入','Join'),'main')}</div>`)
   bind('close',close);$('pin').focus()
   $('pin').oninput=e=>e.target.value=e.target.value.replace(/\D/g,'')
   $('pin').onkeydown=e=>{if(e.key==='Enter')$('go').click()}
   bind('go',()=>{const code=$('pin').value;if(/^\d{5}$/.test(code))joinByCode(code);else toast(t('输入五位数字','Enter five digits'))})
  })
 }
 function fail(error){
  if(error==='gone'&&seat)keep(null)
  const errors={full:['两席已满','Room is full'],gone:['房间已过期或游戏不匹配','Room expired or wrong game'],update:['请刷新至最新版本','Please refresh to update'],size:['同步包过大，请重开本关','Sync limit reached. Restart the stage.']}
  lobby();toast(t(errors[error]||['房间暂时连不上，请稍后重试','Connection failed. Try again.']))
 }
 function joinByCode(code){
  const old=remembered(code)
  return old?connect('recover',0,old):connect('join',0,{code})
 }
 async function connect(op,n,arg={}){
  dialog('connecting',head(t(m.name),t('连接房间中…','Connecting…')))
  try{
   if(op==='recover')seat=arg
   const r=await request(id,{op,...arg})
   if(op!=='recover')seat=r
   side=seat.side;keep(seat)
   if(!side){
    const backup=get(K+'.checkpoint')
    const saved=op==='recover'&&JSON.parse(r.own||'null')?.data?.s
    const cached=op==='recover'&&backup?.code===seat.code&&backup.state
    state=cached&&(!saved||cached.ver>saved.ver||cached.ver===saved.ver&&cached.elapsed>saved.elapsed)?cached:saved||fresh(n)
   }
   else if(r.packet)state=JSON.parse(r.packet)?.data?.s
   if(state&&!boardSafe(state,total))throw Error('update')
   cmd=Math.max(Date.now()*10,state?.ack||0)
   pair=new Pair(id,seat,()=>side?{q:queue,d:drive,edition:m.edition}:{s:state,edition:m.edition},receive,fail)
   enter()
  }catch(e){fail(e.message)}
 }
 function enter(){
  close();$('lobby').hidden=true;$('menu').hidden=false;$('lang').hidden=true
  document.body.classList.add('play');prev='';stamp='';done=-1;mark=0
  refresh()
 }
 function receive(data){
  if(m.edition&&data.edition!==m.edition){fail('update');return}
  if(side){
   if(!boardSafe(data.s,total))return
   state=data.s;queue=queue.filter(x=>x[0]>state.ack)
  }else{
   friend=data.d
   if(!Array.isArray(data.q))return
   for(const [num,ver,action] of data.q){
    if(!Number.isSafeInteger(num)||num<=state.ack)continue
    state.ack=num
    if(ver===state.ver&&Array.isArray(action))apply(1,action)
    pair.urgent=true;pair.nextHTTP=0
   }
  }
 }
 function change(phase){
  state.phase=phase;state.ver++;state.ready=[false,false];state.paused=false
  drive=friend=null
 }
 function apply(i,a){
  const s=state,[name,k]=a
  if(name==='pause'&&s.phase==='live'){s.paused=!!k;return}
  if(s.phase==='live'){
   if(!s.paused&&!s.w.result)G.action(s.w,i,a)
   return
  }
  if(name==='gear'&&s.phase==='brief'&&!s.ready[i]&&Number.isInteger(k)&&k>=0&&k<3)s.gear[i]=k
  if(name!=='ready'||s.phase==='end')return
  s.ready[i]=!s.ready[i]
  if(local)s.ready[1-i]=true
  if(!s.ready.every(Boolean))return
  if(s.phase==='brief'){
   s.w=G.make(s.n,s.gear.slice());s.attempt++;change('live')
  }else{
   if(s.phase==='won'){s.n++;s.attempt=0}
   delete s.w;change('brief')
  }
 }
 function send(...a){
  if(!state||pair?.slow)return
  if(side&&!local&&a[0]==='ready'&&queue.some(x=>x[2][0]==='ready'))return
  if(local||!side)apply(side,a)
  else if(queue.length<30)queue.push([++cmd,state.ver,a])
  pair?.flush()
 }
 function leave(){
  if(!local&&!side&&seat&&state)set(K+'.checkpoint',{code:seat.code,state})
  lobby()
 }
 function menu(){
  if(!state||state.phase!=='live')return leave()
  send('pause',1)
 }
 bind('menu',menu)
 function wait(){
  if(modal==='wait')return
  const paired=pair.paired
  dialog('wait',head(t(m.name),paired?t('等待搭档回到游戏','Waiting for partner'):t('把房间码发给搭档','Share this room code'))+`<div class="pin">${seat.code}</div>`+desc(paired?t('进度已暂停。两人都回到游戏后继续。','Paused until you are both back.'):t('好友在 GGB 首页点「加入房间」，输入这五位数字。','Your friend can use Join room on the GGB homepage.'))+`<div class="row">${btn('exit',t('返回','Back'))}${btn('copy',t('复制房间码','Copy code'),'main')}</div>`)
  bind('exit',leave);bind('copy',async()=>{try{await navigator.clipboard.writeText(seat.code);toast(t('已复制','Copied'))}catch{toast(t('长按数字复制','Hold the digits to copy'))}})
 }
 function summary(s){
  const n=s.n,ch=Math.floor(n/m.per),win=s.phase==='won',end=s.phase==='end',brief=s.phase==='brief',gear=m.gear?.[side],ready=s.ready[side]
  let title=brief?label(n):end?t('战役完成','Campaign complete'):win?t('任务完成','Mission clear'):t('任务失败','Mission failed')
  let html=head(info(n)+'　'+t(m.chapters[ch]),title)
  if(brief){
   if(n%m.per===0)html+=desc(t(m.story[ch]))
   html+=desc(t(G.brief(n)))+`<h3>${t('你是','You play')} · ${t(m.roles[side])}</h3>`+desc(t(m.first[side]))
   if(gear){
    html+='<div id="loadout">'+gear.map(([name],j)=>btn('g'+j,t(name),j===s.gear[side]?'on':'')).join('')+'</div>'+desc(t(gear[s.gear[side]][1]))
   }
  }else{
   html+=desc(t(G.summary(s.w)))
   if(end)html+=desc(t(m.ending))+desc(t('本次游戏用时 ','Session time ')+Math.floor(s.elapsed/60)+' min '+Math.floor(s.elapsed%60)+' s')
   else if(win)html+=desc(t('下一关　','Next　')+label(n+1))
  }
  if(!end){
   if(local&&gear&&!shoot&&brief)html+=btn('role',t('切换角色选装备','Switch loadout'),'full')
   if(!local)html+=`<small>${s.ready[1-side]?t('搭档已准备','Partner ready'):t('搭档准备中','Partner is preparing')}</small>`
   html+=btn('ready',ready?t('已准备 · 点击取消','Ready · Cancel'):brief?t('准备出发','Ready'):win?t('下一关','Continue'):t('重试本关','Retry'),'main full')
  }
  dialog([s.ver,s.ready,s.gear,side].join('|'),html+'<div class="row">'+btn('exit',t('返回标题','Title screen'))+btn('help',t('操作指南','How to play'))+'</div>')
  bind('exit',leave);bind('help',rules);bind('role',()=>{side=1-side});bind('ready',()=>send('ready'))
  gear?.forEach((_,j)=>bind('g'+j,()=>send('gear',j)))
 }
 function refresh(){
  if(!state&&!pair)return
  if(pair){
   const slow=pair.blocked
   const line=seat.code+' · '+(slow?t('等待','Wait'):pair.direct?'P2P':t('联机','Online'))
   if($('link').textContent!==line)$('link').textContent=line
   pair.live=state?.phase==='live'&&!state.paused
   if(slow||!state){if(modal!=='wait'||prev!==String(pair.paired)){close();wait();prev=String(pair.paired)}return}
   if(modal==='wait')close()
  }else $('link').textContent=shoot?t('陪练','AI'):t('同机','Local')
  if(modal==='rules')return
  const s=state,n=s.n
  const top=Math.min(total-1,n+Number(s.phase==='won'))
  if(done!==top){if(top>unlocked())set(K+'.level',top);done=top}
  if(s.phase!=='live'){
   $('play').hidden=true;document.body.classList.remove('play')
   if(prev!==s.phase){[330,495,660].forEach((v,i)=>tone(s.phase==='lost'?260-i*65:v,.28,'sine',.05,.98,i*.1));prev=s.phase}
   const k=[s.ver,s.ready,s.gear,side].join('|')
   if(modal!==k)summary(s)
   return
  }
  if(s.paused){
   if(modal!=='paused'){
    dialog('paused',head(info(n),t('已暂停','Paused'))+desc(t('两人共用暂停。房间停止活动 6 小时后过期，已解锁关卡保存在本机。','Pause is shared. Rooms expire after 6 idle hours. Stage unlocks stay on this device.'))+btn('continue',t('继续游戏','Resume'),'main full')+'<div class="row">'+btn('exit',t('返回标题','Title screen'))+btn('help',t('操作指南','How to play'))+'</div>')
    bind('continue',()=>send('pause',0));bind('exit',leave);bind('help',rules)
   }
   return
  }
  if(modal)close()
  if(stamp!==s.ver){
   view?.destroy?.();stamp=s.ver;document.body.classList.add('play');$('play').hidden=false;prev='live';drive=null
   $('stage').innerHTML=`<div class="label">${info(n)}</div><h2>${label(n)}</h2>`
   $('board').replaceChildren();$('side').replaceChildren()
   view=G.mount({$,t,en,send,side,local,toast,drive:d=>{drive=d},swap:()=>{side=1-side;stamp='';refresh()},get:()=>state.w})
  }
 }
 function loop(time){
  requestAnimationFrame(loop)
  const dt=Math.min(.22,Math.max(0,(time-last)/1000));last=time
  if(!state&&!pair)return
  const s=state
  if((local||!side)&&s?.phase==='live'&&!s.paused&&!pair?.blocked&&!document.hidden){
   s.elapsed+=dt
   G.step?.(s.w,dt,[drive,friend],local)
   if(s.w.result){change(s.w.result===1?s.n===total-1?'end':'won':'lost');pair?.flush()}
  }
  refresh()
  if(s?.phase==='live'&&!modal&&view)view.draw(s.w,dt,time)
  if(pair&&!side&&time-mark>3700){mark=time;set(K+'.checkpoint',{code:seat.code,state})}
 }
 window.ggbIsPlaying=()=>state?.phase==='live'&&!modal&&!document.hidden
 addEventListener('keydown',e=>{if(e.key==='Escape'){if(modal==='paused')send('pause',0);else if(modal==='rules'||modal==='join')close();else if(state&&!modal)menu()}})
 addEventListener('visibilitychange',()=>{if(!pair&&!document.hidden&&state?.phase==='live')send('pause',1);pair?.flush()})
 top();lobby();
 const incoming=window.GGBRoom?.take(id)
 if(incoming)joinByCode(incoming)
 let last=performance.now();requestAnimationFrame(loop)
}
