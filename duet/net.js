// Ordered commands and an authoritative host. Direct channels are optional.
// The relay also keeps a checkpoint and a pair of private seat tokens.
const api=globalThis.location?.hostname.endsWith('goodgameboy.com')?'https://ggb-duet.glitteringlatch32.chatgpt.site/api/pair':'/api/pair'
export async function request(game,p){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),7500)
 try{
  const r=await fetch(api,{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain'},body:JSON.stringify({...p,game,v:1}),signal:c.signal})
  const d=await r.json()
  if(!r.ok||d.error)throw Error(d.error||'offline')
  return d
 }finally{clearTimeout(t)}
}
export class Pair{
 constructor(game,seat,send,receive,fail){
  Object.assign(this,{game,seat,send,receive,fail,host:!seat.side,paired:!!seat.side,fast:game==='twin-comets',
   clock:0,rx:0,lastRx:0,lastRtc:0,lastTx:0,nextHTTP:0,ping:0,created:performance.now(),started:performance.now(),epoch:Date.now()})
  this.id=setInterval(()=>this.tick(),25)
 }
 next(){
  const clock=Math.floor(performance.now())
  return JSON.stringify({seq:++this.clock,epoch:this.epoch,clock,echo:this.echo,hidden:document.hidden,data:this.send()},(k,n)=>typeof n==='number'&&!Number.isInteger(n)?Math.round(n*100)/100:n)
 }
 accept(s,direct=false){
  if(!s||this.dead||s.length>62000)return
  try{
   const p=JSON.parse(s)
   if(!p.data||!Number.isSafeInteger(p.seq)||!Number.isSafeInteger(p.epoch)||p.epoch<(this.other||0))return
   if(this.other!==p.epoch){this.other=p.epoch;this.rx=0}
   if(p.seq<=this.rx)return
   this.rx=p.seq
   this.echo=p.clock
   const t=performance.now()
   if(p.echo&&t>=p.echo)this.ping=Math.round(t-p.echo)
   this.lastRx=t
   if(direct)this.lastRtc=t
   this.hidden=p.hidden
   this.receive(p.data)
  }catch{}
 }
 attach(dc){
  this.dc=dc
  dc.onmessage=e=>this.accept(e.data,true)
  dc.onopen=()=>{this.lastTx=0}
  dc.onclose=()=>{this.nextHTTP=0}
 }
 async negotiate(offer){
  if(this.startedRtc||!window.RTCPeerConnection)return
  this.startedRtc=true
  try{
   const pc=this.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}]})
   if(this.host)this.attach(pc.createDataChannel('ggb',{ordered:true}))
   else{pc.ondatachannel=e=>this.attach(e.channel);await pc.setRemoteDescription({type:'offer',sdp:offer})}
   const ice=new Promise(resolve=>{
    let end=setTimeout(resolve,2850)
    pc.onicecandidate=e=>{if(!e.candidate){clearTimeout(end);resolve()}}
   })
   await pc.setLocalDescription(this.host?await pc.createOffer():await pc.createAnswer())
   await ice
   if(pc.localDescription?.sdp?.length<24000){this.signal=pc.localDescription.sdp;this.nextHTTP=0}
  }catch{this.pc?.close()}
 }
 async sync(){
  this.busy=true;this.urgent=false
  const signal=this.signal
  try{
   const r=await request(this.game,{op:'sync',...this.seat,packet:this.next(),signal})
   if(this.dead)return
   this.working=true
   if(signal===this.signal)this.signal=undefined
   if(r.paired&&!this.paired){this.paired=true;this.started=performance.now()}
   if(this.paired&&this.fast){
    if(this.host&&!this.startedRtc)this.negotiate()
    if(!this.host&&r.signal&&!this.startedRtc)this.negotiate(r.signal)
    if(r.signal&&this.host&&this.pc&&!this.answered&&this.pc.signalingState==='have-local-offer'){
     this.answered=true
     this.pc.setRemoteDescription({type:'answer',sdp:r.signal}).catch(()=>{})
    }
   }
   if(r.age<6000)this.accept(r.packet)
   this.nextHTTP=performance.now()+(this.direct?6000:this.urgent?0:!this.paired?850:this.fast&&this.live?75:380)
  }catch(e){
   if(this.dead)return
   this.working=false
   if(!this.direct&&['gone','update','size'].includes(e.message)){this.close();this.fail(e.message)}
   this.nextHTTP=performance.now()+1000
  }finally{this.busy=false}
 }
 get slow(){return !this.lastRx||performance.now()-this.lastRx>(this.fast?2200:6500)}
 get blocked(){return this.slow||this.fast&&(this.hidden||document.hidden)}
 tick(){
  if(this.dead)return
  const now=performance.now(),open=this.dc?.readyState==='open',direct=!!(open&&this.lastRtc&&now-this.lastRtc<1200)
  if(this.direct!==direct){this.nextHTTP=0;this.direct=direct}
  if(open&&now-this.lastTx>(this.live?42:220)&&this.dc.bufferedAmount<38000){
   this.lastTx=now
   try{this.dc.send(this.next())}catch{}
  }
  if(!this.busy&&now>=this.nextHTTP)this.sync()
 }
 flush(){this.urgent=true;this.nextHTTP=0;this.lastTx=0;this.tick()}
 close(){clearInterval(this.id);this.dead=true;this.pc?.close()}
}
