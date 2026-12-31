const ggbT = globalThis.GGB?.t ?? (text => text);
// One reliable, ordered channel. While ICE is negotiating (or blocked) a
// two-seat HTTP mailbox can carry the same snapshots and acknowledged inputs.
const messages={full:ggbT('房间已满，只能两人对决'),gone:ggbT('房间已关闭或过期，请重新建房'),version:ggbT('版本不同，请刷新页面'),code:ggbT('请输入五位房间号'),busy:ggbT('建房繁忙，请稍后重试')}
const now=()=>performance.now()
const portal=['goodgameboy.com','www.goodgameboy.com'].includes(location.hostname)
const endpoint=(portal?'https://iron-vow-rainfall.glitteringlatch32.chatgpt.site':'')+'/api/room'
async function api(body){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6000)
 try{
   const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':portal?'text/plain':'application/json'},body:JSON.stringify({v:4,...body}),signal:controller.signal,keepalive:body.op==='leave'})
   const data=await res.json()
   if(!res.ok)throw Object.assign(new Error(messages[data.error]||ggbT('暂时连不上房间，请重试')),{reason:data.error})
   return data
 }finally{clearTimeout(timeout)}
}
const tag='ggb.iron-vow.seat', stores=['sessionStorage','localStorage']
function saved(code){
 for(const name of stores)try{
   const s=JSON.parse(globalThis[name].getItem(tag))
   if(s?.code===code&&[0,1].includes(s.side)&&typeof s.key==='string'&&s.key.length>=16&&s.expires>Date.now())
     return {code,key:s.key,side:s.side}
 }catch{}
}
function save(auth,mode='enter'){
 for(const name of stores)try{
   const storage=globalThis[name]
   if(mode!=='enter'&&JSON.parse(storage.getItem(tag))?.key!==auth.key)continue
   if(mode==='forget')storage.removeItem(tag)
   else storage.setItem(tag,JSON.stringify({...auth,expires:Date.now()+3600000}))
 }catch{}
}
export async function enter(code){
 const seat=code&&saved(code)
 if(seat){
   // Verify with the normal authenticated mailbox before showing a room.
   // A probe contains no ready flag or battle state from a previous duel.
   const link=new Link(seat)
   try{
     const data=await api({...seat,op:'sync',packet:link.packet(),clear:true})
     link.paired=!!data.paired
     link.returning=true
     save(seat)
     return link
   }catch(e){
     if(e.reason==='gone')save(seat,'forget')
     throw e
   }
 }
 const data=await api(code?{op:'join',code}:{op:'create'})
 if(!data.key||!data.code)throw new Error(ggbT('房间服务暂时不可用'))
 const auth={key:data.key,code:data.code,side:code?1:0}
 save(auth)
 return new Link(auth)
}
export class Link{
 constructor(auth){
   this.auth=auth;this.code=auth.code;this.host=!auth.side
   this.paired=!this.host;this.direct=false;this.dead=false
   this.client=crypto.randomUUID();this.savedAt=now()
   this.sequence=Date.now()*128;this.remote=0;this.ping=0;this.lastRx=0;this.lastTx=0
   this.started=now();this.lastSuccess=now();this.lastHTTP=0;this.nextHTTP=0;this.lastRTC=0
 }
 run(send,read,drop,status){
   Object.assign(this,{send,read,drop,status})
   this.timer=setInterval(()=>this.tick(),16)
   this.tick()
 }
 packet(){
   return JSON.stringify({client:this.client,peer:this.peer,no:++this.sequence,clock:Math.floor(now()),echo:this.echo,away:document.hidden,...this.send?.()})
 }
 readPacket(raw,rtc=false){
   if(this.dead||!raw||typeof raw!=='string'||raw.length>12600)return
   let data;try{data=JSON.parse(raw)}catch{return}
   if(!data||!Number.isSafeInteger(data.no)||data.no<=this.remote)return
   // Ignore old packets from before the reload. Both players must confirm
   // the new connection before a previous ready signal can start a round.
   if(typeof data.client==='string'&&data.client.length===36){
     if(this.peer!==data.client){
       if(this.peer){
         this.pc?.close();this.channel=this.pc=this.rtc=null
         this.tried=this.answered=false;this.lastRTC=this.nextHTTP=0
         this.read(null,true)
       }
       this.peer=data.client
     }
     if(data.peer!==this.client){this.remote=data.no;return}
   }
   this.remote=data.no;this.echo=Number(data.clock)
   if(data.echo>0&&data.echo<=now()){
     let lag=now()-data.echo
     this.ping=Math.round(this.ping?this.ping*.82+lag*.18:lag)
   }
   this.lastRx=now();this.away=!!data.away
   if(rtc)this.lastRTC=now()
   this.read(data,false)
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
     if(this.host)this.bind(pc.createDataChannel('duel',{ordered:true}))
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
     if(this.dead)return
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
     if(this.lastSuccess-this.savedAt>60000){save(this.auth,'touch');this.savedAt=this.lastSuccess}
     if(rtc===this.rtc)this.rtc=null
     if(data.paired&&!this.paired){this.paired=true;this.started=now()}
     if(this.paired&&this.host&&!this.tried)this.negotiate()
     if(data.rtc&&!this.host&&!this.tried)this.negotiate(data.rtc)
     if(data.rtc&&this.host&&this.pc&&!this.answered){
       this.answered=true
       this.pc.setRemoteDescription({type:'answer',sdp:data.rtc}).catch(()=>this.pc?.close())
     }
     this.readPacket(data.packet)
     this.nextHTTP=now()+(direct?18000:!this.paired?805:this.urgent?0:this.active?34:211)
   }catch(e){
     if(this.dead)return
     if(e.reason==='gone'&&!this.direct)save(this.auth,'forget')
     if((e.reason==='gone'||e.reason==='version')&&!this.direct)return this.fail(e.message)
     this.nextHTTP=now()+651
   }finally{this.busy=false}
 }
 tick(){
   if(this.dead)return
   const t=now(),open=this.channel?.readyState==='open'
   const direct=!!(open&&this.lastRTC&&t-this.lastRTC<1400)
   if(direct!==this.direct){this.nextHTTP=0;this.direct=direct;this.ping=0}
   const stale=t-(this.lastRx||this.started)
   if(this.paired&&stale>21000)return this.fail(ggbT('好友已离开或连接中断'))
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
 fail(text){
   if(this.dead)return
   this.close(false);this.drop(text)
 }
 close(leave=true){
   if(this.dead)return
   this.dead=true;clearInterval(this.timer)
   this.channel?.close();this.pc?.close()
   if(leave){
     save(this.auth,'forget')
     api({...this.auth,op:'leave'}).catch(()=>{})
   }
 }
}
