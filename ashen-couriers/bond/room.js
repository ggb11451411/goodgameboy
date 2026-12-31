const ggbT = globalThis.GGB?.t ?? (text => text);
// Direct packets are unordered. While ICE negotiates or fails the mailbox
// relays the same timestamped trails and shared state.
const messages={classic:'classic',full:ggbT('房间已满，最多两人'),gone:ggbT('房间已关闭或过期，请重新建房'),version:ggbT('版本不同，请刷新页面'),code:ggbT('请输入五位联机码'),busy:ggbT('建房繁忙，请稍后重试')}
const now=()=>performance.now()
const portal=['goodgameboy.com','www.goodgameboy.com'].includes(location.hostname)
const endpoint=(portal?'https://cloud-couriers-duo.glitteringlatch32.chatgpt.site':'')+'/api/bond'
async function api(body){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6000)
 try{
   const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':portal?'text/plain':'application/json'},body:JSON.stringify({v:2,...body}),signal:controller.signal,keepalive:body.op==='leave'})
   const data=await res.json()
   if(!res.ok)throw Object.assign(new Error(messages[data.error]||ggbT('暂时连不上房间，请重试')),{reason:data.error,status:res.status})
   return data
 }finally{clearTimeout(timeout)}
}
export async function enter(code,previous){
 const key=previous?.key||Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
 const request={op:previous?'resume':code?'join':'new',key,code}
 for(let i=0;;i++){
   try{
     const data=await api(request)
     if(!data.code||![0,1].includes(data.side))throw new Error(ggbT('房间服务暂时不可用'))
     return new Link({key,code:data.code,side:data.side})
   }catch(e){
     if(i>=2||e.status&&e.status<500)throw e
     await new Promise(r=>setTimeout(r,i?1050:400))
   }
 }
}
export class Link{
 constructor(auth){
   this.auth=auth;this.code=auth.code;this.host=!auth.side
   this.paired=!this.host;this.direct=false;this.dead=false
   this.client=crypto.randomUUID();this.sequence=Date.now()*128;this.remote=0;this.ping=0;this.lastRx=0;this.lastTx=0
   this.started=now();this.lastSuccess=now();this.lastHTTP=0;this.nextHTTP=0;this.lastRTC=0
 }
 run(send,read,drop,status){
   Object.assign(this,{send,read,drop,status})
   this.timer=setInterval(()=>this.tick(),16)
   this.tick()
 }
 packet(){
   return JSON.stringify({client:this.client,no:++this.sequence,clock:Math.floor(now()),echo:this.echo,away:document.hidden,...this.send()})
 }
 readPacket(raw,rtc=false){
   if(this.dead||!raw||typeof raw!=='string'||raw.length>12600)return
   let data;try{data=JSON.parse(raw)}catch{return}
   if(!data||!Number.isSafeInteger(data.no)||typeof data.client!=='string'||data.client.length>50)return
   if(this.peerId!==data.client){
     if(this.oldId===data.client)return
     if(this.peerId){
       // A returning peer has a new ICE session. Discard the old channel but
       // keep the room, with relay packets available throughout negotiation.
       this.pc?.close();this.channel=null;this.pc=null;this.rtc=null
       this.tried=false;this.answered=false;this.lastRTC=0;this.started=now()
       this.nextHTTP=0
     }
     this.oldId=this.peerId;this.peerId=data.client;this.remote=0
   }
   if(data.no<=this.remote)return
   this.remote=data.no;this.echo=Number(data.clock)
   if(data.echo>0&&data.echo<=now()){
     let lag=now()-data.echo
     this.ping=Math.round(this.ping?this.ping*.82+lag*.18:lag)
   }
   this.lastRx=now();this.away=!!data.away
   if(rtc)this.lastRTC=now()
   this.read(data)
 }
 bind(channel){
   this.channel=channel
   channel.onmessage=e=>this.readPacket(e.data,true)
   channel.onopen=()=>{this.lastTx=0;this.tick()}
   channel.onclose=()=>{this.nextHTTP=0}
 }
 async negotiate(offer){
   if(this.tried||this.dead||!window.RTCPeerConnection)return
   this.tried=true
   try{
     const pc=this.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]})
     if(this.host)this.bind(pc.createDataChannel('couriers',{ordered:false,maxRetransmits:0}))
     else{
       pc.ondatachannel=e=>this.bind(e.channel)
       await pc.setRemoteDescription({type:'offer',sdp:offer})
     }
     const ice=new Promise(resolve=>{
       const end=setTimeout(resolve,2500)
       pc.onicecandidate=e=>{if(!e.candidate){clearTimeout(end);resolve()}}
     })
     await pc.setLocalDescription(this.host?await pc.createOffer():await pc.createAnswer())
     await ice
     if(this.dead||pc!==this.pc)return
     const sdp=pc.localDescription?.sdp
     if(sdp&&sdp.length<23600){this.rtc=sdp;this.nextHTTP=0}
   }catch{this.pc?.close()}
 }
 async sync(direct){
   this.busy=true;this.urgent=false
   const rtc=this.rtc,clear=direct||(this.paired&&now()-this.started>35000)
   try{
     const data=await api({...this.auth,op:'sync',packet:this.packet(),rtc,clear})
     if(this.dead)return
     this.lastSuccess=now()
     if(rtc===this.rtc)this.rtc=null
     if(data.paired&&!this.paired){this.paired=true;this.started=now()}
     if(this.paired&&this.host&&!this.tried)this.negotiate()
     if(data.rtc&&!this.host&&!this.tried)this.negotiate(data.rtc)
     if(data.rtc&&this.host&&this.pc&&!this.answered){
       this.answered=true
       const current=this.pc;current.setRemoteDescription({type:'answer',sdp:data.rtc}).catch(()=>current.close())
     }
     this.readPacket(data.packet)
     this.nextHTTP=now()+(direct?18000:!this.paired?805:this.urgent?0:this.active?58:211)
   }catch(e){
     if(this.dead)return
     if((e.reason==='gone'||e.reason==='version')&&!this.direct)return this.fail(e.message,e.reason)
     this.nextHTTP=now()+651
   }finally{this.busy=false}
 }
 tick(){
   if(this.dead)return
   const t=now(),open=this.channel?.readyState==='open'
   const direct=!!(open&&this.lastRTC&&t-this.lastRTC<1400)
   if(direct!==this.direct){this.nextHTTP=0;this.direct=direct;this.ping=0}
   const stale=t-(this.lastRx||this.started)
   if(this.paired&&stale>45000)return this.fail(ggbT('好友已离开或连接中断'))
   if(!this.paired&&t-this.lastSuccess>16000)return this.fail(ggbT('房间连接中断，请重新创建'))
   this.stalled=!!(this.paired&&stale>1850)
   if(open&&t-this.lastTx>(this.active?30:169)&&this.channel.bufferedAmount<24576){
     try{this.channel.send(this.packet());this.lastTx=t}catch{}
   }
   if(!this.busy&&t>=this.nextHTTP)this.sync(direct)
   this.status()
 }
 flush(){
   this.lastTx=0
   if(!this.direct){this.nextHTTP=0;this.urgent=true}
   this.tick()
 }
 fail(text,reason){
   if(this.dead)return
   this.close(false);this.drop(text,reason)
 }
 close(notify=true){
   if(this.dead)return
   this.dead=true;clearInterval(this.timer)
   this.channel?.close();this.pc?.close()
   if(notify)api({...this.auth,op:'leave'}).catch(()=>{})
 }
}
