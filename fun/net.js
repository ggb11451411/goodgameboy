'use strict'
// The host owns the simulation. Use the relay immediately, then upgrade
// both seats in place. Snapshots never undo a newer state on either path.
const server='https://ggb-playroom.glitteringlatch32.chatgpt.site/play/index.html'
const onMain=location.origin==='https://goodgameboy.com'
const here=()=>onMain||location.pathname.startsWith('/play/')&&location.protocol.startsWith('http')
const tableAPI=onMain?new URL('/api/table',server).href:'/api/table'
const directOption=()=>typeof RTCPeerConnection==='function'?'<label class="prefer"><input type="checkbox" data-direct '+(read('direct',true)?'checked':'')+'><span>'+t('优先低延迟直连','Prefer low-latency direct play')+'<small>'+t('仅与信任的好友使用。直连可能让对方看到你的公网 IP。关闭可仅用中转。','For trusted friends. Direct play may reveal your public IP to your friend. Turn off to use relay only.')+'</small></span></label>':''
document.addEventListener('change',e=>{if(e.target.matches('[data-direct]'))save('direct',e.target.checked)})
// Reusable room codes are shareable. Seat keys stay on this browser.
const seatToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
function savedSeat(code){
 if(typeof code!=='string'||!/^\d{5}$/.test(code))return null
 const seat=read('seat.'+code,null)
 return seat&&seat.code===code&&/^[a-f0-9]{32}$/.test(seat.key)&&typeof seat.host==='boolean'&&seat.expires>Date.now()?seat:null
}
function seatFor(code){
 const seat=savedSeat(code)
 return seat&&Object.hasOwn(games,seat.game)&&games[seat.game].net?seat:null
}
function forgetSeats(){
 try{
  const prefix='ggb.fun.seat.'
  for(let i=localStorage.length-1;i>=0;i--){
   const key=localStorage.key(i)
   // Beat Me and other late scripts may not have registered their game yet.
   if(key?.startsWith(prefix)&&!savedSeat(key.slice(prefix.length)))localStorage.removeItem(key)
  }
 }catch{}
}
forgetSeats()
function rememberRoom(r){
 if(!r.epoch||!r.code)return
 const {host,code,key,split}=r
 const previous=read('seat.'+code,null)
 // A delayed sync or leave from the previous tab cannot take back the seat.
 if(r.savedAt!=null&&previous?.stamp!==r.stamp)return
 if(previous?.key===key&&previous.epoch>r.epoch)return
 r.savedAt=Date.now()
 save('seat.'+code,{game:id,variant,host,code,key,stamp:r.stamp,split,epoch:r.epoch,expires:r.savedAt+3600000})
 save('lastRoom',code);save('lastRoom.'+id,code)
}
function returnButton(key=''){
 const seat=seatFor(read(key?'lastRoom.'+key:'lastRoom',''))
 if(!seat||key&&seat.game!==key)return ''
 const label=t('返回房间 ','Return to room ')+seat.code+' · '+(key?(seat.host?t('房主','Host'):t('玩家','Guest')):title(seat.game))
 return action(label,'reenter',seat.code,'return-room')
}
function joinSheet(code=''){
 const returning=seatFor(code)
 modal('<h2>'+t('好友房间','Friend room')+'</h2>'+p(returning?t('返回后，双方到齐就开新一局。','Start a fresh round when both players are back.'):t('输入朋友的五位房号。','Enter your friend’s five digits.'))+
 '<input id="code" inputmode="numeric" maxlength="5" placeholder="00000" value="'+(/^[0-9]{5}$/.test(code)?code:'')+'">'+directOption()+action(returning?t('返回房间','Return to room'):t('加入','Join'),'enter','','prime')+action(t('取消','Cancel'),'close'))
}
const inviteURL=()=>location.origin+location.pathname+'?join='+room.code
function roomActions(r){
 if(!r?.epoch)return action(t('退出房间','Leave room'),'back')
 return '<div class="room-tools">'+(r.active?'<b class="room">'+r.code+'</b>':'')+'<div class="duo">'+action(t('分享邀请','Share invite'),'invite')+action(t('复制链接','Copy link'),'copyRoom')+'</div>'+
 '<input class="room-link" aria-label="'+t('邀请链接','Invitation link')+'" readonly value="'+inviteURL().replaceAll('&','&amp;')+'" hidden>'+
 '<small role="status" id="copied"></small>'+
 p(seatFor(r.code)?t('暂离后房间保留 1 小时。用原浏览器返回，双方到齐后重新开局。','Room kept for 1 hour. Return in this browser to start a new round together.'):t('浏览器无法保存座位，暂离后可能无法返回。','This browser cannot save your seat. You may be unable to return.'))+
 action(t('暂离并保留房间','Leave and keep room'),'back','','subtle')+
 (r.host?action(t('解散房间','Close room'),'dissolve','','end-room'):'')+'</div>'
}
function selectRoomLink(){
 const input=sheet.querySelector('.room-link')
 if(input){input.hidden=false;input.focus();input.select();input.setSelectionRange(0,input.value.length)}
}
document.addEventListener('click',e=>{if(e.target.matches('.room-link'))selectRoomLink()})
async function copyRoomLink(){
 const link=inviteURL()
 try{
  await navigator.clipboard.writeText(link)
  if($('copied'))$('copied').textContent=t('邀请链接已复制','Invite link copied')
 }catch{
  if($('copied')){$('copied').textContent=t('长按选中的链接，点复制','Press and hold the link to copy it');selectRoomLink()}
  else prompt(t('复制邀请链接','Copy invite'),link)
 }
}
function showWaiting(r,changed=false){
 const heading=r.host?t('等待朋友','Waiting for a friend'):t('等待房主','Waiting for the host')
 modal('<div class="eyebrow">'+title(id)+'</div><h2>'+heading+'</h2><b class="room">'+r.code+'</b>'+
 p(changed?t('对方已暂离，房间码不变。','Your friend left. The code stays the same.'):r.host?t('好友在 GGB 首页点「加入房间」，输入这五位数字。','Friends can enter this code on the GGB homepage.'):t('房主回来后自动开始。','Play starts when the host returns.'))+
 (r.epoch?roomActions(r):action(t('邀请朋友','Invite friend'),'invite','','prime')+action(t('取消','Cancel'),'close')))
}
function roomError(msg){
 const seat=seatFor(room?.code)
 if(room)disconnect('detach')
 cancelAnimationFrame(raf);clearTimeout(waitAI);S=null
 if(id)setup(id,false);else lobby()
 const retry=seat?action(t('返回房间 ','Return to room ')+seat.code,'reenter',seat.code,'prime'):''
 modal('<h2>'+t('连接中断','Connection ended')+'</h2>'+p(msg)+retry+action(t('知道了','Okay'),'close','',retry?'':'prime'))
}
async function requestTable(r,op,extras={}){
 const resp=await fetch(tableAPI,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({op,key:r.key,protocol:2,roomV:3,tab:r.tab,epoch:r.epoch,host:r.host,code:r.code,...extras}),
  keepalive:op==='close'||op==='leave'||!!document.hidden,signal:AbortSignal.timeout(op==='sync'?4200:9000)})
 if(!resp.ok)throw Error('HTTP'+resp.status)
 return resp.json()
}
function newConnection(seat){
 return {...seat,counter:0,seq:0,seen:0,issued:0,ack:0,queue:[],inFlight:0,dirty:null,
  mine:false,theirs:false,start:Date.now(),last:Date.now(),lastSend:0,fail:0,active:false}
}
function beginPolling(r,changed=false){
 r.streaming=G.net==='fast'
 rememberRoom(r)
 route(id)
 showWaiting(r,changed)
 r.pulse=setInterval(()=>pulseRoom(r),850)
 poll(r)
}
async function launchRoom(code,split=false){
 if(code!==undefined&&!/^\d{5}$/.test(code)){const box=$('code');if(box){box.focus();box.setCustomValidity(t('请输入五位数字','Enter five digits'));box.reportValidity();box.oninput=()=>box.setCustomValidity('')}return}
 if(!code&&!G?.net)return
 if(!code&&stitched.includes(id)&&arguments.length===0){
  modal('<h2>'+t('选择球场','Table layout')+'</h2>'+p(t('远程对战选完整画面。拼屏时 P2 在上，P1 在下，两台设备竖放。','Use full boards remotely. For split play place P2 above P1 in portrait.'))+action(t('各看完整画面','Full boards'),'full','','prime')+action(t('上下拼屏','Split across screens'),'split')+action(t('取消','Cancel'),'close'));return
 }
 if(!here()){
  location.href=server+'?ggbLang='+playCode+(code?'&join='+code+'&enter=1':'&game='+id+'&host=1&v='+variant+'&split='+(split?1:0))
  return
 }
 if(room)return
 const seat=code&&seatFor(code)
 const direct=typeof RTCPeerConnection==='function'&&!!(document.querySelector?.('dialog [data-direct]')||document.querySelector?.('[data-direct]'))?.checked
 modal('<h2>'+t('连接中…','Connecting…')+'</h2>'+action(t('取消','Cancel'),'close'))
 const r=room=newConnection({host:!code||!!seat?.host,code,split:seat?.split??split,direct,key:seat?.key||seatToken(),tab:seatToken(),stamp:seatToken()})
 try{
  const info=await requestTable(r,!code?'create':r.host?'return':'join',{game:id,direct})
  r.code=info.code||code;r.epoch=info.epoch||0
  if(r!==room){if(r.code)requestTable(r,r.epoch&&code?'leave':'close').catch(()=>{});return}
  if(code){
   const game=info.game?.replace(/^fun-/,'')
   if(!Object.hasOwn(games,game)||!games[game].net){
    disconnect();roomError(t('请刷新游戏后重试。','Refresh the game and try again.'));return
   }
   id=game;G=games[id];pageLang()
   variant=r.host?clamp(seat.variant||0,0,(G.options?.length||1)-1):0
  }
  beginPolling(r)
 }catch(e){
  if(room!==r)return
  if(e.message==='HTTP404'||e.message==='HTTP409'){
   // A conflict during a handoff is not proof that the seat is gone.
   if(e.message==='HTTP404'&&seat&&seatFor(code)?.stamp===seat.stamp)save('seat.'+code,null)
   roomError(t('房间已满或已失效，请核对房间码。','Room full or expired. Check the code.'))
  }else roomError(t('暂时连不上房间，请检查网络再试。','Could not connect. Check your connection and try again.'))
 }
}
function stopPolling(r){
 clearTimeout(r.timer);clearTimeout(r.retry);clearInterval(r.pulse);clearTimeout(r.gather);clearTimeout(r.negotiation);clearTimeout(r.flush);r.pc?.close()
}
function resetPair(r,epoch){
 if(room!==r||!Number.isSafeInteger(epoch)||epoch<=r.epoch)return
 const {host,code,split,direct,key,tab,stamp,savedAt}=r
 const next=room=newConnection({host,code,split,direct,key,tab,stamp,savedAt,epoch})
 stopPolling(r);clearControls();cancelAnimationFrame(raf);clearTimeout(waitAI)
 S=null;paused=false;root.className='';root.innerHTML=''
 beginPolling(next,!!r.paired)
}
function disconnect(op='leave'){
 const r=room;if(!r)return
 room=null;stopPolling(r)
 if(!r.code||op==='detach'||r.epoch===undefined)return
 if(r.epoch){
  const seat=seatFor(r.code)
  if(seat&&seat.stamp!==r.stamp)return
  rememberRoom(r)
 }
 else op='close'
 requestTable(r,op).catch(()=>{})
}
async function closeRoom(){
 const r=room
 if(!r?.host||!r.epoch)return
 if(!confirm(t('解散后，房号和邀请链接立即失效。确认解散？','Close the room and invalidate the invitation?')))return
 try{
  r.closing=true
  const info=await requestTable(r,'close')
  if(room!==r)return
  if(!info.closed)throw Error()
  if(seatFor(r.code)?.stamp===r.stamp)save('seat.'+r.code,null)
  disconnect('detach');S=null;setup(id,false)
  toast(t('房间已解散','Room closed'))
 }catch{
  r.closing=false
  if(room===r&&$('copied'))$('copied').textContent=t('未确认解散，请检查网络。','Could not confirm closure. Check your connection.')
 }
}
function statusRoom(r){
 const bar=$('linkState');if(!bar||room!==r||!r.active)return
 const direct=r.live,delay=direct?r.rtt:r.modern?r.peerRTT:r.http
 const slow=r.fail>0||delay>(direct?130:330)
 const label=r.lost?t('正在重连','Reconnecting'):direct?t('直连','Direct'):r.pc&&!r.fallback?t('连接优化中','Connecting'):t('中转','Relay')
 const txt=label+(delay&&!r.lost?' · '+Math.round(delay)+' ms':'')
 if(bar.textContent!==txt)bar.textContent=txt
 bar.className=r.lost||slow?'lag':direct?'good':''
 bar.title=direct||r.modern?t('对局消息发到好友再返回的用时','Round trip to your friend, including sync delay'):t('与中转服务器的往返时间，双方同步还需要额外时间','Round trip to relay. Peer updates take longer.')
}
function smooth(a,b){return a==null?b:a*.74+b*.26}
function pulseRoom(r){
 if(room!==r)return
 if(r.epoch&&Date.now()-r.savedAt>45000){
  if(seatFor(r.code)?.stamp===r.stamp)rememberRoom(r)
  else r.savedAt=Date.now()
  if(r.live)requestTable(r,'touch').then(msg=>resetPair(r,msg.epoch)).catch(()=>fallback(r))
 }
 if(!r.paired)return
 const gap=Date.now()-r.last
 if(r.live){
  if(gap>2600&&!document.hidden)fallback(r)
  else if(r.dc.readyState==='open'&&r.dc.bufferedAmount<4096){
   try{r.dc.send(JSON.stringify({ping:Date.now()}))}catch{fallback(r)}
  }
 }else if(r.active&&r.modern&&Date.now()-r.lastSend>1600){
  if(r.host)syncNow()
  else sendMove({})
 }
 if(r.modern&&r.active&&S&&!S.end&&!document.hidden){
  if(gap>5500&&!r.lost&&!paused){
   r.lost=true;paused=true;clearControls()
   modal('<h2>'+t('正在重连…','Reconnecting…')+'</h2><b class="room">'+r.code+'</b>'+p(t('对局已保留，等双方连上后自动继续。','Your game is paused. Play will resume when both players reconnect.'))+action(t('退出','Exit'),'back'))
   netPause()
  }
  if(gap>90000&&!r.mine&&!r.theirs)return roomError(t('长时间没有收到好友的回应。','Your friend has been offline for too long.'))
 }
 statusRoom(r)
}
function wake(r,wait=0){
 if(room!==r||r.live)return
 const when=Date.now()+wait
 if(r.due&&r.due<=when)return
 clearTimeout(r.timer);r.due=when
 r.timer=setTimeout(()=>{r.due=0;poll(r)},wait)
}
function pairedRoom(r,msg){
 r.paired=Date.now();r.last=Date.now();r.modern=!!msg.modern
 if(r.host){
  r.active=true;match('net')
  if(document.hidden)pause()
  else syncNow()
 }
 if(r.modern&&r.direct&&!msg.relay)connectPeer(r).catch(()=>fallback(r))
 else r.fallback=true
}
// Stagger requests when the relay RTT exceeds a frame interval. Queue
// only the newest snapshot and reserve a slot for the guest's next input.
function paced(r){
 return r.modern&&r.streaming&&r.active&&!r.live&&!r.fail&&!document.hidden&&
  !paused&&!S?.end&&!(id==='pool'&&!S.rolling&&!S.pull)
}
function cadence(r){
 const dt=r.http||100
 if(dt<=115)return r.dirty?76:95
 return clamp(Math.round(dt/(dt>212?2.85:1.92)),78,240)
}
function scheduleSync(r){
 if(room!==r||r.live)return
 const fast=paced(r)
 const gap=r.fail?Math.min(2300,180*r.fail):document.hidden?1000:!r.paired?380:
    fast?cadence(r):!r.active?115:paused||S?.end?460:r.pending||r.streaming?135:245
 let at=r.asked+gap
 if(r.dirty&&!r.fail&&!r.dirty.frame)at=Math.min(at,(r.wrote||0)+(fast?55:0))
 wake(r,Math.max(0,at-Date.now()))
}
async function poll(r){
 if(room!==r||r.live)return
 const fast=paced(r),out=r.dirty,urgent=out&&!out.frame&&!r.fail
 const depth=fast&&r.http>115?(r.http>212?3:2):1
 if(r.inFlight>=Math.min(3,depth+(urgent?1:0)))return
 const start=Date.now()
 if(!urgent&&r.inFlight&&(!fast||start-r.asked<cadence(r)-1)){scheduleSync(r);return}
 if(out){r.dirty=null;r.sentID=out.id;r.wrote=start}
 r.asked=start;r.inFlight++
 if(fast&&r.inFlight<depth)scheduleSync(r)
 try{
  const msg=await requestTable(r,'sync',{seq:r.seq,hasRtc:!!r.gotRtc,data:out?.data,id:out?.id})
  if(room!==r||r.live)return
  r.http=smooth(r.http,Date.now()-start);r.fail=0
  if(r.epoch&&msg.epoch!==r.epoch)return resetPair(r,msg.epoch)
  if(msg.paired&&!r.paired)pairedRoom(r,msg)
  if(msg.relay&&!r.fallback)fallback(r,false)
  if(r.paired&&msg.rtc&&!r.gotRtc&&!r.fallback&&r.pc){
   r.gotRtc=true
   remoteSignal(r,msg.rtc).catch(()=>fallback(r))
  }
  if(msg.data&&msg.id>r.seq){
   r.seq=msg.id;receive(r,msg.data)
  }
  if(!r.epoch&&Date.now()-r.start>3500000&&!r.active)return roomError(t('房间已过期','Room expired'))
 }catch(e){
  if(room!==r||r.live||r.closing)return
  if(out&&!r.dirty&&out.id===r.sentID)r.dirty=out
  // Sync also returns 404 when a new tab has taken over but its join response
  // is still in flight. Only an explicit return can confirm expiration.
  if(e.message==='HTTP404'||++r.fail>12)return roomError(t('房间已解散、已过期、在其他页面打开，或网络已断开。','Room closed, expired, opened in another tab or disconnected.'))
 }finally{
  r.inFlight--
  if(!r.inFlight||paced(r)||r.dirty)scheduleSync(r)
 }
}
function fallback(r,notify=true){
 if(room!==r||r.fallback)return
 const used=r.live
 r.fallback=true;r.live=false
 clearTimeout(r.gather);clearTimeout(r.negotiation);r.pc?.close()
 if(notify)requestTable(r,'relay').catch(()=>{})
 if(used&&r.active){
  if(r.host)syncNow()
  else sendMove({})
 }
 wake(r);statusRoom(r)
}
async function remoteSignal(r,sdp){
 const pc=r.pc
 await pc.setRemoteDescription({type:r.host?'answer':'offer',sdp})
 if(!r.host){await pc.setLocalDescription(await pc.createAnswer());r.scheduleOffer()}
}
async function connectPeer(r){
 const pc=r.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]})
 const alive=()=>room===r&&!r.fallback
 r.negotiation=setTimeout(()=>{if(!r.live)fallback(r)},8200)
 let uploaded=false
 const upload=()=>{
  if(uploaded||!alive()||!pc.localDescription)return
  const data=pc.localDescription.sdp
  if(!data.includes('a=candidate:'))return
  uploaded=true;clearTimeout(r.gather)
  requestTable(r,'rtc',{data}).then(v=>{if(!v.ok)fallback(r);else wake(r)}).catch(()=>fallback(r))
 }
 // Do not let a blocked STUN request stall a LAN connection.
 r.scheduleOffer=()=>{if(!uploaded&&alive())r.gather=setTimeout(upload,940)}
 pc.onicecandidate=e=>{if(!e.candidate||e.candidate.type==='srflx')upload()}
 pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')upload()}
 pc.onconnectionstatechange=()=>{if(alive()&&['failed','closed'].includes(pc.connectionState))fallback(r)}
 function channel(dc){
  const frame=dc.label==='frames'
  if(frame)r.frames=dc
  else r.dc=dc
  dc.onmessage=e=>{if(alive())receive(r,e.data)}
  if(frame)return
  dc.onclose=()=>fallback(r)
  dc.onopen=()=>{
   if(!alive()||r.live)return
   r.live=true;r.last=Date.now();r.dirty=null;clearTimeout(r.timer);r.due=0;clearTimeout(r.negotiation)
   if(r.host)syncNow()
   else if(r.active)sendMove({})
   statusRoom(r)
  }
  if(dc.readyState==='open')dc.onopen()
 }
 if(r.host){
  channel(pc.createDataChannel('table'))
  if(r.streaming)channel(pc.createDataChannel('frames',{ordered:false,maxRetransmits:0}))
  await pc.setLocalDescription(await pc.createOffer());r.scheduleOffer()
 }else pc.ondatachannel=e=>channel(e.channel)
}
function transmit(obj,frame=false){
 const r=room;if(!r?.active)return
 const n=++r.counter
 const now=Date.now()
 if(r.modern&&!r.live){
  if(!r.probe||now-r.probe>5000)r.probe=now
  obj.trace=r.probe
  obj.back=r.reply
  if(r.replyAt)obj.held=Math.max(0,now-r.replyAt)
 }
 // A fraction of a logical pixel is sufficient for visual snapshots.
 // Keep host physics at full precision.
 const data=JSON.stringify({...obj,n},r.streaming&&r.host?(_,v)=>
  typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v:undefined)
 r.lastSend=now
 if(r.live){
  const dc=frame&&r.frames?.readyState==='open'?r.frames:r.dc
  if(frame&&dc.bufferedAmount>8192)return
  try{
   if(dc.readyState!=='open'||dc.bufferedAmount>65000)throw Error('Transport')
   dc.send(data)
  }catch{fallback(r)}
  return
 }
 r.dirty={data,id:n,frame:frame&&r.dirty?.frame!==false}
 if(!frame){
  const wait=r.streaming&&!paused?Math.max(0,(r.wrote||0)+55-Date.now()):0
  if(!wait&&!r.fail)poll(r)
  else wake(r,r.fail?Math.min(1800,r.fail*200):wait)
 }
}
function safeState(){
 let state=S.history||S.seen?{...S,history:[],seen:[]}:S
 if(S.hand){
  state={...S,deck:fill(S.deck.length),hand:[S.ranks?S.hand[0]:fill(S.hand[0].length,-1),S.hand[1]]}
 }else if(S.deck)state={...S,deck:fill(S.deck.length)}
 if(S.maps)state={...S,selected:S.turn===1?S.selected:0,maps:[S.maps[0].map((v,i)=>S.shots[1][i]?Number(!!v):0),S.maps[1]]}
 return state
}
function syncNow(frame=false){
 if(!room?.active||guest()||!S)return
 transmit({ack:room.ack,state:safeState(),v:variant,rev,split:room.split,pause:room.mine},frame)
}
function netFrame(now){
 if(!room.streaming)return
 if(guest()){guestDraw(now);return}
 const quiet=id==='pool'&&!S.rolling&&!S.pull
 if(now-(room.sent||0)>=(quiet?200:room.live?22:41)){
  const keyframe=room.live&&now-(room.fullAt||0)>520
  if(keyframe)room.fullAt=now
  room.sent=now;syncNow(!keyframe)
 }
}
// An edge (press/release) survives relay overwrites until acknowledged.
// Only redundant pointer positions in the same gesture may be discarded.
function sendMove(obj){
 const r=room
 if(obj.k){
  if(G.quick&&obj.k!=='down')return
  if(['fuse','guard','mole'].includes(id)&&obj.k!=='down'||id==='coil'&&obj.k!=='delta'||
     id==='drift'&&obj.k==='down'||S.pads&&!['move','down'].includes(obj.k))return
  const a=r.queue
  const previous=a.at(-1)
  const moving=['move','delta'].includes(obj.k)
  if(moving&&previous?.k===obj.k)a.pop()
  const v={a:1,k:obj.k,x:Math.round(clamp(obj.x,-1400,1400)*10)/10,y:Math.round(clamp(obj.y,-1400,1400)*10)/10,i:++r.issued,q:S.round}
  if((S.pads||G.quick)&&r.render)v.t=Math.round(r.render.tick)
  if(id==='mole')v.j=S.m[1]?.serial
  if(id==='pool')v.j=S.shot
  if(!r.modern){delete v.q;delete v.i;delete v.j;delete v.t}
  a.push(v)
  const limit=r.modern?17:5
  if(a.length>limit)a.shift()
  if(!r.modern)r.lastInput={...v,at:performance.now()}
  previewInput(r,v)
  if(moving&&(r.live||id==='drift')){
   if(!r.flush)r.flush=setTimeout(()=>{r.flush=0;if(room===r)sendMove({})},9)
   return
  }
 }
 clearTimeout(r.flush);r.flush=0
 if(!r.streaming&&typeof obj.x==='string')r.command={...obj,i:++r.issued}
 const extra=r.streaming?{inputs:r.queue,p:rev}:r.command||{}
 if(!r.modern&&r.streaming)extra.inputs=r.queue.splice(0)
 transmit({...extra,pause:r.mine})
}
function netPause(){
 if(guest()){
  if(room.mine){room.queue=[];room.lastInput=null}
  sendMove({})
 }else syncNow()
}
function waiting(){
 paused=true;clearControls();modal('<h2>'+t('对方已暂停','Friend paused')+'</h2>'+p(t('对方回来后继续','Play resumes when your friend returns.'))+roomActions(room))
}
function takeInputs(r,m){
 const inputs=Array.isArray(m.inputs)?m.inputs.slice(0,18):[m]
 let changed=false,steer
 for(const v of inputs){
  if(!v||v.a!==1||!['up','delta','move','down','cancel'].includes(v.k)||![v.x,v.y].every(x=>Number.isFinite(x)&&Math.abs(x)<1500))continue
  if(r.modern){
   if(!Number.isSafeInteger(v.i)||v.i<=r.ack)continue
   r.ack=v.i
   if(m.p!==rev||v.q!==S.round)continue
   if(id==='mole'&&v.j!==S.m[1].serial){
    // A target that just timed out is eligible once, but never a mole
    // that was already hit or an arbitrary late tap on an empty hole.
    const hit=r.expiredMole
    if(hit&&hit.serial===v.j&&v.k==='down'&&S.tick-hit.tick<=returnWindow(r)&&
     hyp(v.x-(hit.j%3*106+74),v.y-((hit.j/3|0)*82+58))<40){
     S.score[1]+=hit.gold?3:1;r.expiredMole=null;ping(670)
    }
    changed=true;continue
   }
   if(id==='pool'&&v.j!==S.shot){changed=true;continue}
  }
  if(G.quick)G.input(1,v.k,v.x,v.y,v.t)
  else control(1,v.k,v.x,v.y)
  if(S.pads&&Number.isFinite(v.t)&&(v.k==='move'||v.k==='down'))steer=v
  changed=changed||id==='coil'||v.k!=='move'&&v.k!=='delta'
 }
 if(steer&&recoverReturn(r,steer))changed=true
 if(changed&&!r.live)syncNow()
}
function receive(r,raw){
 if(room!==r||typeof raw!=='string'||raw.length>45000||raw.includes('<'))return
 let m;try{m=JSON.parse(raw)}catch{return}
 if(!m||typeof m!=='object'||raw.includes('\\u003c'))return
 if(m.leave===true){roomError(t('好友已离开房间。','Your friend left the room.'));return}
 if(Number.isFinite(m.ping)||Number.isFinite(m.echo)){
  if(r.live){
   r.last=Date.now()
   if(Number.isFinite(m.echo))r.rtt=smooth(r.rtt,clamp(Date.now()-m.echo,1,6000))
   else if(r.dc.readyState==='open')try{r.dc.send(JSON.stringify({echo:m.ping}))}catch{fallback(r)}
  }
  return
 }
 if(r.modern&&(!Number.isSafeInteger(m.n)||m.n<=r.seen))return
 if(!r.host&&(!m.state||!Number.isSafeInteger(m.rev)||!Array.isArray(m.state.score)||!safeSnapshot(m.state)))return
 if(r.modern){
  r.seen=m.n
  if(Number.isSafeInteger(m.trace)&&r.reply!==m.trace){r.reply=m.trace;r.replyAt=Date.now()}
  if(r.probe&&m.back===r.probe){
   // The peer may be idle for seconds. Exclude time spent waiting
   // for its next outgoing move; neither device needs a synced clock.
   const held=Number.isFinite(m.held)?clamp(m.held,0,5000):0
   r.peerRTT=smooth(r.peerRTT,clamp(Date.now()-m.back-held,1,5000));r.probe=0
  }
 }
 r.last=Date.now()
 const lost=r.lost
 r.lost=false
 if(typeof m.pause==='boolean')r.theirs=m.pause
 if(r.host){
  if(!S)return
  if(S.end){r.theirs=false;return}
  if(r.theirs&&!r.mine){
   // A goal can precede the pause by less than one network update.
   // Freeze both screens on the same reliable frame, even on a lossy link.
   if(!paused||lost){waiting();syncNow()}
   return
  }
  if(paused&&!r.mine&&!r.theirs){closeSheet();paused=false;prev=performance.now();refresh();syncNow()}
  if(paused)return
  if(!r.streaming&&typeof m.x==='string'&&/^[a-z0-9:]{1,14}$/.test(m.x)){
   if(r.modern&&(!Number.isSafeInteger(m.i)||m.i<=r.ack)){syncNow();return}
   r.ack=r.modern?m.i:r.seq
   if(m.rev===rev&&S.turn===1){const last=rev;dispatch(m.x,1);if(last!==rev)return}
   syncNow()
  }
  if(r.streaming)takeInputs(r,m)
 }else{
  const ack=r.pending&&m.ack>=(r.modern?r.command?.i:r.counter)
  const first=!S||S.end&&!m.state.end,changed=first||rev!==m.rev||ack
  const frozenFrame=changed||S?.tick!==m.state.tick||r.theirs&&!paused
  if(changed){r.selection=null;r.pending=false;r.command=null;clearTimeout(r.retry)}
  if(r.modern&&Number.isSafeInteger(m.ack))r.queue=r.queue.filter(x=>x.i>m.ack)
  if(first||rev!==m.rev){r.queue=[];r.render=null;r.lastInput=null}
  r.active=true;S=m.state;if(r.selection!=null)S.sel=r.selection;mode='net';variant=m.v;rev=m.rev;r.split=!!m.split
  if(first){cancelAnimationFrame(raf);closeSheet();mount();prev=performance.now();raf=requestAnimationFrame(loop)}
  if(r.streaming)updateView(r)
  // Finish takes precedence over an in-flight pause. Clear the old pause
  // before a rematch so neither side waits for a resume that cannot arrive.
  if(S.end){
   const redraw=changed||paused
   r.mine=r.theirs=paused=false
   if(redraw)refresh()
   return
  }
  if((r.mine||r.theirs)&&frozenFrame)refresh()
  if(r.theirs&&!r.mine){if(!paused||lost)waiting();return}
  const was=paused
  if(paused&&!r.mine&&!r.theirs){closeSheet();paused=false;prev=performance.now()}
  if((changed||was&&!paused)&&!paused)refresh()
  if(first&&document.hidden)pause()
 }
}
document.addEventListener('click',e=>{
 const k=e.target.closest('button')?.dataset.do
 if(k==='split'||k==='full')launchRoom(undefined,k==='split')
})
document.addEventListener('visibilitychange',()=>{
 const r=room
 if(!r||document.hidden)return
 if(r.live&&Date.now()-r.last>2400)fallback(r)
 else if(!r.live)wake(r)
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
// Client-only visual simulation. The host alone resolves points, turns,
// pockets, traps and endings. Render ahead briefly, then wait for fresh data.
function predictStep(r,fn){
 const saved=S
 try{predicting=true;S=r.render;fn()}
 finally{S=saved;predicting=false}
}
function advanceVisual(r,seconds){
 if(!(seconds>0))return
 const V=r.render
 V.tick+=seconds*1000
 if(['ice','pong','drift','pool'].includes(id)){
  predictStep(r,()=>{
   while(seconds>0){
    const step=Math.min(seconds,1/120)
    G.frame(step);seconds-=step
   }
  })
 }else if(id==='guard'){
  for(const creep of V.units)creep.d=Math.min(604.99,creep.d+creep.v*seconds)
  V.beams=V.beams.filter(b=>b.until>V.tick)
 }else if(V.delay>0)V.delay=Math.max(.001,V.delay-seconds)
 else if(id==='mole'||id==='fuse'){
  V.time=Math.max(0,V.time-seconds)
  if(id==='fuse')V.wait-=seconds
 }
}
function replayControl(r,v){
 if(r.modern&&v.q!==S.round)return
 if(r.modern&&id==='pool'&&v.j!==S.shot)return
 if(['ice','pong','drift','pool','coil'].includes(id))predictStep(r,()=>G.input(1,v.k,v.x,v.y))
}
function previewInput(r,v){
 if(!r.render)return
 replayControl(r,v)
 if(v.k==='down'&&['mole','guard','fuse'].includes(id)){
  const a=id==='fuse'?[180,140]:[v.x,v.y]
  sparks(...a,colors[1],10)
 }
}
function updateView(r){
 const prev=r.render,now=performance.now()
 const reset=!prev||prev.round!==S.round||paused||S.end||now-r.arrived>500||
   id==='drift'&&S.score[1]!==prev.score[1]
 if(reset)r.offsets=[]
 const elapsed=clamp((now-r.drawAt)/1000,0,.045)
 r.arrived=r.drawAt=now
 const V=r.render={...S,score:S.score.slice()}
 if(S.ball)V.ball={...S.ball}
 if(S.balls)V.balls=S.balls.map(b=>({...b}))
 if(S.units)V.units=S.units.map(u=>({...u}))
 if(S.plan)V.plan=S.plan.slice()
 if(S.tilt)V.tilt=S.tilt.slice()
 if(S.pads){
  V.trail=S.trail.slice();V.pads=S.pads.map(p=>({...p}))
  if(!reset){V.pads[1].x=prev.pads[1].x;V.pads[1].y=prev.pads[1].y}
 }
 if(!r.modern&&r.lastInput&&now-r.lastInput.at<300)replayControl(r,r.lastInput)
 for(const event of r.queue)replayControl(r,event)
 // Estimate one-way age. Restrict speculative movement on a congested relay.
 const lead=r.live?Math.min(65,(r.rtt||16)*.5):Math.min(165,r.peerRTT?r.peerRTT*.5:(r.http||50)+36)
 if(!paused&&!S.end)advanceVisual(r,lead/1000)
 if(S.pads&&!reset){
  // Correction of the remote ball must not accelerate the local paddle.
  V.pads[1].x=prev.pads[1].x;V.pads[1].y=prev.pads[1].y
  if(elapsed>0)movePad(V.pads[1],1,elapsed)
 }
 if(!reset){
  for(const [i,b] of movingParts(V).entries()){
   const last=r.shown?.[i]
   if(!last||b.gone||last.gone)continue
   const dx=last.x-b.x,dy=last.y-b.y
   // At normal frame rates retain momentum between adjacent snapshots.
   // Large changes (e.g. cue ball returned to the table) snap immediately.
   const dt=clamp((now-r.shownAt)/1000,0,.032)
   r.offsets[i]=hyp(dx,dy)<110?[dx+(b.vx||0)*dt,dy+(b.vy||0)*dt]:null
  }
 }
}
function movingParts(V){return V.pads?[V.ball,V.pads[0]]:V.balls||[V.ball].filter(Boolean)}
function guestDraw(now){
 const r=room,V=r.render
 if(!V){G.draw();return}
 const dt=clamp((now-r.drawAt)/1000,0,.05);r.drawAt=Math.max(now,r.drawAt)
 if(V.pads){
  let x=0,y=0
  for(const [,dx,dy] of Object.values(keys)){x+=dx;y+=dy}
  if(x||y)control(1,'move',V.pads[1].x+x*350*dt,V.pads[1].y+y*350*dt)
 }
 if(now-r.arrived<(r.live?190:clamp((r.http||100)*1.45,215,310)))advanceVisual(r,dt)
 else if(V.pads&&dt)movePad(V.pads[1],1,dt)
 const parts=movingParts(V),decay=Math.exp(-dt/(r.live ? .032 : .052))
 const presentation={...V}
 r.shown=parts.map((b,i)=>{
  const delta=r.offsets[i]
  if(!delta||b.gone)return {...b}
  return {...b,x:b.x+(delta[0]*=decay),y:b.y+(delta[1]*=decay)}
 })
 r.shownAt=now
 if(V.ball)presentation.ball=r.shown[0]
 if(V.balls)presentation.balls=r.shown
 if(V.pads)presentation.pads=[r.shown[1],V.pads[1]]
 const authority=S
 try{S=presentation;G.draw()}finally{S=authority}
}

// Selection is UI state, so picking a piece no longer costs a round trip.
// Predict only deterministic board moves; no hidden cards are simulated.
function queueTurn(r,x){
 if(!/^[a-z0-9:]{1,14}$/.test(x))return
 if(['chess','jump','tiles'].includes(id)&&/^\d+$/.test(x)&&!S.promo){
  const origin=S.sel,copy=structuredClone(S),authority=S
  let ok
  try{S=copy;predicting=true;ok=G.act(x)!==false}finally{predicting=false;S=authority}
  if(!ok)return
  if((copy.sel===+x&&!(id==='jump'&&copy.score[1]!==authority.score[1]))||id==='tiles'&&origin===+x){
   r.selection=S.sel=copy.sel;G.view();return
  }
  if(origin>=0)x=origin+':'+x
 }
 if(['chess','jump','tiles','xo','five','go','isle','chain'].includes(id)){
  const authority=S
  try{
   S=structuredClone(S);predicting=true
   if(G.act(x)===false)return
   G.view()
  }finally{S=authority;predicting=false}
 }else{
  for(const b of $('stage').querySelectorAll('[data-do="act"]'))if(b.dataset.val===x)b.classList.add('pending')
 }
 r.pending=true;sendMove({x,rev})
 clearTimeout(r.retry)
 const retry=()=>{
  if(room!==r||!r.pending||!S||S.end)return
  if(!paused){
   $('score')._shown='';$('score').innerHTML='<div class="bar">'+t('正在同步…','Syncing…')+'</div>'
   sendMove({})
  }
  r.retry=setTimeout(retry,1200)
 }
 r.retry=setTimeout(retry,580)
}

// Keep at most 160 ms of host physics on the incoming leg. Only an actual
// collision from replaying the same speed-limited movement can return a shot.
// Never rewind a completed rally, a previous contact or the host's half.
function recordReturn(r,dt){
 const b=S.ball
 if(b.vy>=0||b.y>280){r.tape.length=0;return}
 const a=r.tape
 a.push({dt,t:S.tick,b:{...b},v:{...S.pads[1]}})
 while(a.length>32||a[0].t<S.tick-160)a.shift()
}
function returnWindow(r){
 const measured=r.live?(r.rtt||52):(r.peerRTT||2*((r.http||70)+42))
 return clamp(measured*.5+18,24,160)
}
function duelGoal(w,limit){
 if(predicting)return
 if(!w&&room?.host&&room.modern&&room.tape.length){
  room.line={until:S.tick+Math.min(95,returnWindow(room))}
  return
 }
 rally(w,limit,serve)
}
function recoverReturn(r,v){
 if(!r.modern||!r.tape?.length||S.delay>0||S.ball.vy>=0||v.t>S.tick+85||v.t<S.tick-320)return false
 const start=Math.max(v.t,S.tick-returnWindow(r))
 const at=r.tape.findIndex(s=>s.t>=start)
 if(at<0)return false
 const h=r.tape[at],pad=S.pads[1]
 const sim={...S,ball:{...h.b},pads:[{...S.pads[0]},{...h.v,tx:pad.tx,ty:pad.ty}],trail:[]}
 predictStep({render:sim},()=>{
  for(let j=at;j<r.tape.length;j++){
   const s=r.tape[j];sim.tick=s.t
   G.frame(s.dt)
   if(sim.ball.y>280)break
  }
 })
 if(!sim.returned||sim.ball.y<0||sim.ball.y>280)return false
 S.ball=sim.ball;S.pads[1]=sim.pads[1];S.trail=sim.trail
 r.line=null;r.tape.length=0
 sparks(S.ball.x,S.ball.y,colors[1]);ping(640)
 return true
}
