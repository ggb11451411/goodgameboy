// Two private seats, one world. The host owns simulation and saves. Both
// transports send full snapshots so a newer packet always supersedes an old one.
const api='https://ggb-duet.glitteringlatch32.chatgpt.site/api/pair'
const game='eclipsefall2', tag='ggb.eclipsefall2.pair.1', protocol='ef2-4'
const now=()=>performance.now(), valid=c=>typeof c==='string'&&/^\d{5}$/.test(c)
const limit=side=>side?8192:62000
const validSeat=s=>valid(s?.code)&&[0,1].includes(s.side)&&typeof s.key==='string'&&s.key.length===36
function store(s,mode='save'){
 for(const kind of ['sessionStorage','localStorage']){
  try{
   const storage=globalThis[kind]
   if(mode!=='save'&&JSON.parse(storage.getItem(tag))?.key!==s.key)continue
   if(mode==='remove')storage.removeItem(tag)
   else storage.setItem(tag,JSON.stringify(s))
  }catch{}
 }
}
function previous(code){
 for(const kind of ['sessionStorage','localStorage']){
  try{
   const s=JSON.parse(globalThis[kind].getItem(tag))
   if(validSeat(s)&&(!code||s.code===code)&&Date.now()-s.time<21600000)return s
  }catch{}
 }
}
export function remembered(code){return previous(code)?.code||''}
async function request(p){
 const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),8500)
 try{
  const body=JSON.stringify({...p,game,v:1})
  if(body.length>95000)throw Error('size')
  const r=await fetch(api,{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain'},body,signal:controller.signal})
  const d=await r.json()
  if(!r.ok||d.error)throw Error(d.error||'offline')
  return d
 }catch(e){
  if(['code','gone','update','full','busy','size'].includes(e.message))throw e
  throw Error('offline')
 }finally{clearTimeout(timeout)}
}
function decode(raw,side,code){
 if(typeof raw!=='string'||raw.length>limit(side))return
 try{
  const p=JSON.parse(raw)
  if(p?.v!==protocol&&/^ef2-\d+$/.test(p?.v)&&p.code===code&&p.side===side)return {outdated:true}
  if(p?.v===protocol&&p.code===code&&p.side===side&&Number.isSafeInteger(p.seq)&&p.seq>0&&
    Number.isSafeInteger(p.id)&&p.id>0&&Number.isFinite(p.clock)&&typeof p.hidden==='boolean')return p
 }catch{}
}
export async function connect(code='',resume=false){
 code=String(code||'').trim()
 const old=previous(code)
 if(code&&!valid(code))throw Error('code')
 let seat,saved=null,paired=false
 if(resume||(code&&old)){
  if(!old||code&&old.code!==code)throw Error('gone')
  seat={code:old.code,key:old.key,side:old.side}
  try{
   const r=await request({op:'recover',...seat})
   paired=!!r.paired
   if(!seat.side)saved=decode(r.own,0,seat.code)?.data??null
  }catch(e){if(e.message==='gone')store(seat,'remove');throw e}
 }else{
  const r=await request(code?{op:'join',code}:{op:'create'})
  if(!validSeat(r)||r.side!==Number(!!code)||code&&r.code!==code)throw Error('offline')
  seat={code:r.code,key:r.key,side:r.side}
 }
 store({...seat,time:Date.now()})
 return new Link(seat,saved,paired)
}
class Link{
 constructor(seat,saved,paired){
  this.seat=seat;this.code=seat.code;this.host=!seat.side
  this.saved=saved;this.paired=!this.host||paired
  this.id=Date.now()*1024+crypto.getRandomValues(new Uint16Array(1))[0]%1024
  this.seq=0;this.lastSeq=0;this.retired=new Set()
  this.lastRx=0;this.rtcRx=0;this.tx=0;this.next=0
  this.ping=0;this.direct=false;this.failures=0;this.success=now();this.touch=this.success
 }
 // A relay checkpoint can be older than the returning player. Require a
 // round trip with this browser instance before resuming either simulation.
 get blocked(){
  return !!(this.dead||!this.ready||this.away||document.hidden||now()-this.lastRx>2500)
 }
 run(send,receive,fail){
  if(this.timer||this.dead)return
  this.send=send;this.receive=receive;this.fail=fail
  this.timer=setInterval(()=>this.tick(),16)
  this.wake=()=>this.flush()
  document.addEventListener('visibilitychange',this.wake)
  window.addEventListener('online',this.wake)
  this.tick()
 }
 packet(){
  const raw=JSON.stringify({v:protocol,code:this.code,side:this.seat.side,id:this.id,seq:++this.seq,
   clock:Math.floor(now()),to:this.peer,echo:this.echo,hidden:document.hidden,data:this.send()})
  if(raw.length>limit(this.seat.side))throw Error('size')
  return raw
 }
 accept(raw,direct=false){
  if(this.dead)return
  const p=decode(raw,this.host?1:0,this.code)
  if(p?.outdated){this.drop('update');return}
  if(!p||this.retired.has(p.id))return
  if(this.peer!==p.id){
   if(this.peer){this.retired.add(this.peer);this.resetRTC()}
   this.peer=p.id;this.lastSeq=0;this.ready=false;this.next=0;this.paired=true
  }
  if(p.seq<=this.lastSeq)return
  this.lastSeq=p.seq;this.echo=p.clock
  if(p.to!==this.id)return
  const t=now()
  if(direct)this.rtcRx=t
  this.lastRx=t;this.away=p.hidden;this.ready=true
  if(Number.isFinite(p.echo)&&t>=p.echo){
   const lag=t-p.echo
   this.ping=Math.round(this.ping?this.ping*.78+lag*.22:lag)
  }
  if(p.data!=null)this.receive(p.data)
 }
 resetRTC(){
  this.pc?.close();this.pc=null;this.dc=null;this.rtcRx=0
  this.signal=null;this.next=0;this.direct=false;this.attempt=0
 }
 bind(dc,pc){
  if(this.dead||this.pc!==pc){dc.close();return}
  this.dc=dc
  dc.onmessage=e=>{if(this.dc===dc)this.accept(e.data,true)}
  dc.onopen=()=>{if(this.dc===dc)this.flush()}
  dc.onclose=()=>{if(this.dc===dc)this.next=0}
 }
 async negotiate(offer){
  if(!globalThis.RTCPeerConnection||this.dead||this.pc)return
  this.attempt=now()
  let pc
  try{
   pc=this.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}]})
   if(this.host){
    this.nonce=crypto.getRandomValues(new Uint32Array(1))[0]
    this.bind(pc.createDataChannel('eclipsefall2',{ordered:false,maxRetransmits:0}),pc)
   }else{
    this.nonce=offer.n
    pc.ondatachannel=e=>this.bind(e.channel,pc)
    await pc.setRemoteDescription({type:'offer',sdp:offer.s})
   }
   const ice=new Promise(resolve=>{
    const end=setTimeout(resolve,2300)
    pc.onicecandidate=e=>{if(!e.candidate){clearTimeout(end);resolve()}}
   })
   await pc.setLocalDescription(this.host?await pc.createOffer():await pc.createAnswer())
   await ice
   if(this.dead||pc!==this.pc)return
   const s=pc.localDescription.sdp
   const raw=JSON.stringify({n:this.nonce,from:this.id,to:this.peer,s})
   if(raw.length<24576){this.signal=raw;this.next=0}
  }catch{pc?.close()}
 }
 signaling(raw){
  if(!this.peer||!globalThis.RTCPeerConnection||this.direct)return
  if(this.host&&(!this.attempt||now()-this.attempt>45000)){
   this.resetRTC();this.negotiate();return
  }
  let msg
  try{msg=JSON.parse(raw)}catch{return}
  if(msg?.from!==this.peer||msg.to!==this.id||!Number.isInteger(msg.n)||typeof msg.s!=='string')return
  if(!this.host){
   if(this.pc&&this.nonce===msg.n)return
   this.resetRTC();this.negotiate(msg)
  }else if(msg.n===this.nonce&&this.pc?.signalingState==='have-local-offer'){
   this.pc.setRemoteDescription({type:'answer',sdp:msg.s}).catch(()=>{})
  }
 }
 async sync(){
  this.busy=true;this.urgent=false
  const signal=this.signal
  try{
   const r=await request({op:'sync',...this.seat,packet:this.packet(),signal})
   if(this.dead)return
   this.success=now();this.failures=0
   if(this.success-this.touch>60000){
    this.touch=this.success
    store({...this.seat,time:Date.now()},'touch')
   }
   if(signal===this.signal)this.signal=null
   this.paired=!!r.paired
   this.next=now()+(this.direct?5000:!this.paired?830:this.urgent?0:document.hidden?600:50)
   if(r.age<5000)this.accept(r.packet)
   this.signaling(r.signal)
  }catch(e){
   if(this.dead)return
   if(!this.direct&&['gone','update','size'].includes(e.message))return this.drop(e.message)
   // A long shader compilation, suspended tab or OS sleep does not mean
   // the relay is lost. Only give up after actual consecutive I/O failures.
   if(++this.failures>=4&&!this.direct&&now()-Math.max(this.success,this.lastRx)>39000)return this.drop('offline')
   this.next=now()+800
  }finally{this.busy=false}
 }
 tick(){
  if(this.dead)return
  const t=now(), open=this.dc?.readyState==='open'
  const direct=!!(open&&this.rtcRx&&t-this.rtcRx<1100)
  if(direct!==this.direct){this.direct=direct;this.next=0;this.ping=0}
  if(open&&t-this.tx>=30&&this.dc.bufferedAmount<48000){
   try{this.dc.send(this.packet());this.tx=t}catch(e){if(e.message==='size')return this.drop('size')}
  }
  if(!this.busy&&t>=this.next)this.sync()
 }
 flush(){
  this.tx=-100
  if(!this.direct){this.next=0;this.urgent=true}
  this.tick()
 }
 drop(reason){
  this.close()
  if(reason==='gone')store(this.seat,'remove')
  this.fail?.(reason)
 }
 close(){
  if(this.dead)return
  this.dead=true;clearInterval(this.timer)
  document.removeEventListener('visibilitychange',this.wake)
  window.removeEventListener('online',this.wake)
  this.resetRTC()
 }
}
