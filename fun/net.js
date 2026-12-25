'use strict'
// A six-digit rendezvous. Real-time tables use a direct local data channel.
// Turn games exchange only a guest-safe snapshot and a revisioned move.
const server='https://ggb-playroom.glitteringlatch32.chatgpt.site/play/index.html'
const onMain=location.origin==='https://goodgameboy.com'
const here=()=>onMain||location.pathname.startsWith('/play/')&&location.protocol.startsWith('http')
const tableAPI=onMain?new URL('/api/table',server).href:'/api/table'
function joinSheet(code=''){
 modal('<h2>'+t('好友房间','Friend room')+'</h2>'+p(t('输入朋友的六位房号。实时街机推荐同一 Wi-Fi，异地中转可能有延迟。','Enter six digits. Use the same Wi-Fi for the fastest arcade play. Remote relays may lag.'))+
 '<input id="code" inputmode="numeric" maxlength="6" placeholder="000000" value="'+(/^[0-9]{6}$/.test(code)?code:'')+'">'+action(t('加入','Join'),'enter','','prime')+action(t('取消','Cancel'),'close'))
}
const inviteURL=()=>location.origin+location.pathname+'?join='+room.code+'&ggbLang='+t('zh','en')
function roomError(msg){
 if(room)disconnect()
 cancelAnimationFrame(raf);clearTimeout(waitAI);S=null
 if(id)setup(id,false);else lobby()
 modal('<h2>'+t('连接中断','Connection ended')+'</h2>'+p(msg)+action(t('知道了','Okay'),'close','','prime'))
}
async function requestTable(r,op,extras={}){
 const resp=await fetch(tableAPI,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key:r.key,host:r.host,code:r.code,...extras}),signal:AbortSignal.timeout(9000)})
 if(!resp.ok)throw Error('HTTP'+resp.status)
 return resp.json()
}
async function launchRoom(code,split=false){
 if(code!==undefined&&!/^\d{6}$/.test(code)){const box=$('code');if(box){box.focus();box.setCustomValidity(t('请输入六位数字','Enter six digits'));box.reportValidity();box.oninput=()=>box.setCustomValidity('')}return}
 if(!code&&!G?.net)return
 if(!code&&stitched.includes(id)&&arguments.length===0){
  modal('<h2>'+t('选择球场','Table layout')+'</h2>'+p(t('推荐连接同一 Wi-Fi。拼屏时 P2 放上面，P1 放下面，两台都竖屏朝同一方向。','Same Wi-Fi recommended. For split play put P2 above P1. Keep both phones upright facing the same way.'))+action(t('各看完整画面','Full boards'),'full','','prime')+action(t('上下拼屏','Split across screens'),'split')+action(t('取消','Cancel'),'close'));return
 }
 if(!here()){
  location.href=server+'?ggbLang='+t('zh','en')+(code?'&join='+code+'&enter=1':'&game='+id+'&host=1&v='+variant+'&split='+(split?1:0))
  return
 }
 if(room)return
 modal('<h2>'+t('连接中…','Connecting…')+'</h2>'+action(t('取消','Cancel'),'close'))
 const r=room={host:!code,code,split,key:Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join(''),seq:0,counter:0,
  dirty:null,mine:false,theirs:false,start:Date.now(),last:Date.now(),fail:0,seen:0,active:false}
 try{
  const info=await requestTable(r,code?'join':'create',{game:id})
  if(r!==room)return
  if(r.host){
   r.code=info.code;modal('<div class="eyebrow">'+title(id)+'</div><h2>'+t('等待朋友','Waiting for a friend')+'</h2><b class="room">'+r.code+'</b>'+p(G.net==='fast'?t('推荐同一 Wi-Fi。只把房号发给信任的朋友。','Same Wi-Fi recommended. Only share with a trusted friend.'):t('只把房号发给信任的朋友。','Only share with a trusted friend.'))+action(t('邀请朋友','Invite friend'),'invite','','prime')+action(t('取消','Cancel'),'close'))
  }else{
   if(!Object.hasOwn(games,info.game)||!games[info.game].net)throw Error()
   id=info.game;G=games[id];pageLang();route(id)
   modal('<h2>'+title(id)+'</h2>'+p(t('正在与房主配对…','Pairing with host…'))+action(t('取消','Cancel'),'close'))
  }
  r.fast=G.net==='fast';r.streaming=r.fast
  if(r.fast)connectPeer(r).catch(()=>{if(room===r)r.noRTC=true})
  poll(r)
 }catch{if(room===r)roomError(t('房号无效、房间已满或服务暂不可用。','Invalid code, full table or service unavailable.'))}
}
function disconnect(){
 const r=room;if(!r)return;room=null;clearTimeout(r.timer);clearTimeout(r.retry);clearInterval(r.pulse);r.pc?.close()
 if(r.code)requestTable(r,'close').catch(()=>{})
}
const sameNetwork=()=>t('两台设备未能直连。请连接同一 Wi-Fi，或选择双人同屏。','Could not connect directly. Use the same Wi-Fi, or play on one screen.')
async function poll(r){
 if(room!==r||r.active&&r.fast)return
 let out=r.dirty;if(out&&r.relay&&!r.host)r.buffer=[]
 try{
  const msg=await requestTable(r,'sync',{seq:r.seq,...out})
  if(room!==r||r.active&&r.fast)return
  if(r.dirty===out)r.dirty=null
  r.fail=0
  if(msg.paired&&!r.paired){r.paired=Date.now()
   if(r.host&&!r.fast){r.active=true;match('net');syncNow()}
  }
  if(r.fast&&r.paired&&(msg.relay||Date.now()-r.paired>4800||r.noRTC||msg.rtc&&!msg.rtc.includes('a=candidate:'))){
   if(!msg.relay)await requestTable(r,'relay')
   switchRelay(r)
  }
  if(r.fast){
   if(msg.rtc&&!r.gotRtc&&r.pc&&(!r.host||r.pc.localDescription)){
    r.gotRtc=true
    await r.pc.setRemoteDescription({type:r.host?'answer':'offer',sdp:msg.rtc})
    if(!r.host)await r.pc.setLocalDescription(await r.pc.createAnswer())
   }
   
  }else if(msg.data&&msg.id>r.seq){r.seq=msg.id;receive(r,msg.data)}
  if(Date.now()-r.start>3500000&&!r.active)return roomError(t('房间已过期','Room expired'))
 }catch(e){
  if(room!==r)return
  if(e.message==='HTTP404'||++r.fail>=5)return roomError(t('房间已关闭，或网络连接断开。','The room closed or the network disconnected.'))
 }
 if(room===r)r.timer=setTimeout(()=>poll(r),r.fail?1200:document.hidden?1100:r.relay&&r.active&&!paused&&!S?.end?120:r.dirty?40:r.active?480:850)
}
function switchRelay(r){
 if(room!==r||r.relay)return
 r.relay=true;r.fast=false;r.pc?.close();clearInterval(r.pulse)
 if(r.host&&!r.active){r.active=true;match('net');syncNow()}
 toast(t('已改用网络中转，操作可能稍有延迟','Using relay. Inputs may have more delay.'))
}
async function connectPeer(r){
 const pc=r.pc=new RTCPeerConnection({iceServers:[]})
 let uploaded=false
 const upload=()=>{
  if(uploaded||room!==r||!pc.localDescription)return
  uploaded=true
  requestTable(r,'rtc',{data:pc.localDescription.sdp}).catch(()=>{if(room===r)r.noRTC=true})
 }
 pc.onicecandidate=e=>{if(!e.candidate)upload()}
 pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')upload()}
 function channel(dc){
  r.dc=dc
  dc.onmessage=e=>{if(room===r&&!r.relay){r.last=Date.now();receive(r,e.data)}}
  dc.onclose=()=>{if(room===r&&!r.relay)roomError(sameNetwork())}
  dc.onopen=()=>{
   if(room!==r||r.relay)return
   r.active=true;r.last=Date.now()
   if(r.host){match('net');syncNow()}
   r.pulse=setInterval(()=>{
    if(room!==r)return
    if(Date.now()-r.last>4000&&!paused){r.auto=true;pause()}
    if(dc.readyState==='open')dc.send('{}')
   },800)
  }
 }
 if(r.host){channel(pc.createDataChannel('table'));await pc.setLocalDescription(await pc.createOffer())}
 else pc.ondatachannel=e=>channel(e.channel)
}
function transmit(obj){
 const r=room;if(!r?.active)return
 const data=JSON.stringify(obj)
 if(r.fast){if(r.dc.readyState==='open'&&r.dc.bufferedAmount<120000)r.dc.send(data)}
 else r.dirty={data,id:++r.counter}
}
function safeState(){
 let state=S.history||S.seen?{...S,history:[],seen:[]}:S
 if(S.hand){
  state={...S,deck:fill(S.deck.length),hand:[S.ranks?S.hand[0]:fill(S.hand[0].length,-1),S.hand[1]]}
 }else if(S.deck)state={...S,deck:fill(S.deck.length)}
 if(S.maps)state={...S,maps:[S.maps[0].map((v,i)=>S.shots[1][i]?v:0),S.maps[1]]}
 return state
}
function syncNow(){
 if(!room?.active||guest()||!S)return
 transmit({ack:room.ack||0,state:safeState(),v:variant,rev,split:room.split,pause:room.mine})
}
function netFrame(now){
 if(room.streaming&&now-(room.sent||0)>(room.fast?31:85)){room.sent=now;syncNow()}
}
function sendMove(obj){
 if(room.relay&&obj.k){
  let list=room.buffer??=[]
  if(list.length&&['move','delta'].includes(obj.k)&&list.at(-1).k===obj.k)list.pop()
  list.push(obj);if(list.length>5)list.shift()
  transmit({inputs:list,pause:room.mine})
 }else transmit({...obj,pause:room.mine})
}
function netPause(){if(guest())sendMove({});else syncNow()}
function waiting(){
 paused=true;modal('<h2>'+t('对方已暂停','Friend paused')+'</h2>'+p(t('对方回来后继续','Play resumes when your friend returns.'))+action(t('离开','Leave'),'back'))
}
function receive(r,raw){
 if(room!==r||typeof raw!=='string'||raw.length>45000||raw.includes('<'))return
 let m;try{m=JSON.parse(raw)}catch{return}
 if(!m||typeof m!=='object'||JSON.stringify(m).includes('<'))return
 if(typeof m.pause==='boolean')r.theirs=m.pause
 if(r.host){
  if(!S)return
  if(r.theirs&&!r.mine&&!S.end){if(!paused)waiting();clearControls();return}
  if(paused&&!r.mine&&!r.theirs){closeSheet();paused=false;prev=performance.now();refresh();syncNow()}
  if(paused||S.end)return
  if(!r.streaming&&typeof m.x==='string'&&/^[a-z0-9:]{1,14}$/.test(m.x)){
   if(m.rev===rev)dispatch(m.x,1)
   r.ack=r.seq;syncNow()
  }
  if(r.streaming){
   const list=r.relay&&Array.isArray(m.inputs)?m.inputs.slice(0,5):[m]
   for(const v of list)if(v?.a===1&&['up','delta','move','down','cancel'].includes(v.k)&&[v.x,v.y].every(x=>Number.isFinite(x)&&Math.abs(x)<1500))control(1,v.k,v.x,v.y)
  }
 }else{
  if(!m.state||!Number.isSafeInteger(m.rev)||!Array.isArray(m.state.score)||!safeSnapshot(m.state))return
  const ack=r.pending&&m.ack>=r.counter
  const first=!S||S.end&&!m.state.end,changed=first||rev!==m.rev||ack
  if(changed){r.pending=false;clearTimeout(r.retry)}
  r.active=true;S=m.state;mode='net';variant=m.v;rev=m.rev;r.split=!!m.split
  if(first){cancelAnimationFrame(raf);closeSheet();mount();prev=performance.now();raf=requestAnimationFrame(loop)}
  if(r.theirs&&!r.mine&&!S.end){if(!paused)waiting();return}
  const was=paused
  if(paused&&!r.mine&&!r.theirs){closeSheet();paused=false;prev=performance.now()}
  if((changed||was&&!paused)&&!paused)refresh()
 }
}
document.addEventListener('click',e=>{
 const k=e.target.closest('button')?.dataset.do
 if(k==='split'||k==='full')launchRoom(undefined,k==='split')
})


// No markup, executable URLs or remote style fragments are needed by the wire format.
function safeSnapshot(s){
 if(!s||typeof s!=='object')return false
 if(s.pic&&!['banner','drift','ice','tiles','guard','city'].includes(s.pic))return false
 let count=0
 const valid=(x,d)=>{
  if(d>8||++count>4500)return false
  if(typeof x==='string')return x.length<=500&&!/[<>"&\\\x00-\x1f]/.test(x)
  if(!x||typeof x!=='object')return true
  return Object.entries(x).every(([k,v])=>/^[a-zA-Z0-9_]+$/.test(k)&&!['__proto__','constructor','prototype'].includes(k)&&valid(v,d+1))
 }
 return valid(s,0)
}
