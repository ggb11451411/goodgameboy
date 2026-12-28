// A normal browser profile shares a wallet. Optional extra seats stay tab-local.
const KEY="ggb.ddz.online.v1";
function storage(which){try{return globalThis[which]}catch{}}
function read(store){
  try{
    const x=JSON.parse(store?.getItem(KEY));
    if(x&&/^[a-f0-9]{48}$/.test(x.token))return x;
  }catch{}
}
function write(store,value){try{store?.setItem(KEY,JSON.stringify(value))}catch{}}
function newAccount(){
  const token=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,"0")).join("");
  return {token,chips:10000,code:null};
}

export function createNet(onUpdate,onError=()=>{},endpoint="/api/room"){
  const local=storage("localStorage"),session=storage("sessionStorage");
  let guest=read(session),account=guest||read(local)||newAccount();
  let current=null,timer,request,failures=0;
  if(!guest)write(local,account);

  // A different tab can create a room while this one is still showing the
  // lobby. Only refresh an idle client; never switch an active table's seat.
  function profile(){
    if(!current&&!guest&&!request)account=read(local)||account;
    return account;
  }
  function save(code,chips,extra=false){
    if(extra)guest=account;
    if(!extra&&account.code===code&&account.chips===chips)return;
    if(!guest&&!code){
      const stored=read(local);
      if(stored && (stored.token!==account.token||stored.code!==account.code)){
        account=stored;return;
      }
    }
    account.code=code;account.chips=chips;
    write(guest?session:local,account);
  }
  function disconnect(){
    clearTimeout(timer);
    request?.ctrl.abort();request=null;current=null;failures=0;
  }
  function schedule(next){
    clearTimeout(timer);
    if(!current||request)return;
    const me=current.me,turn=current.game?.turn;
    const normal=turn===me?2100:turn>=0&&current.seats[turn].auto?810:1050;
    const wait=failures?Math.min(12000,1000*2**Math.min(failures,4)):globalThis.document?.hidden?4900:normal;
    timer=setTimeout(()=>sync(),next??wait);
  }
  function sync(){return send("sync",{rev:current?.rev},false,true)}
  async function send(op,fields={},extra=false,passive=false){
    if(request&&!request.passive)return false;
    clearTimeout(timer);
    request?.ctrl.abort();
    const next=extra?newAccount():profile();
    const ctrl=new AbortController(),task={ctrl,passive};
    request=task;
    const timeout=setTimeout(()=>ctrl.abort(),13000);
    const payload={v:1,token:next.token,code:next.code,op,...fields};
    let sooner;
    try{
      const res=await fetch(endpoint,{
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),
        signal:ctrl.signal,credentials:"omit",cache:"no-store"
      });
      const x=await res.json();
      if(request!==task)return false;
      if(!x||x.reason==="server"||res.status>=500||!x.error&&!(x.left||x.seats))throw new Error();
      failures=0;
      if(x.error){
        if((x.reason==="gone"||x.reason==="lost")&&!extra&&payload.code===account.code){
          save(null,account.chips);current=null;onUpdate(null);
          if(op==="leave")return true;
        }
        if(x.reason==="active"&&x.code&&!extra){
          save(x.code,account.chips);onError(x.error);request=null;
          return send("sync");
        }
        if(x.reason==="stale")sooner=0;
        if(!passive||x.reason==="gone"||x.reason==="lost")onError(x.error);
        return false;
      }
      if(x.left){
        save(null,x.chips);current=null;onUpdate(null);
        if(x.penalty)onError("中途离桌，扣除 "+x.penalty.toLocaleString()+" 枚筹码。");
        return true;
      }
      account=next;
      save(x.code,x.seats[x.me].chips,extra);
      if(!("game" in x)){
        x.game=current?.game;
        if(current?.online&&current.rev===x.rev&&JSON.stringify(current.seats)===JSON.stringify(x.seats))return true;
      }
      x.deadline=x.deadline?Date.now()+Math.max(0,x.deadline-x.serverTime):0;
      x.online=true;current=x;
      onUpdate(current);
      return true;
    }catch{
      if(request!==task)return false;
      failures++;
      if(current?.online){current={...current,online:false};onUpdate(current);}
      if(!passive)onError(current?"网络不稳定，正在重连。":"连接失败，请检查网络后重试。");
      return false;
    }finally{
      clearTimeout(timeout);
      if(request===task){request=null;schedule(sooner);}
    }
  }
  return {
    create:(name,extra=false)=>send("create",{name},extra),
    join:(code,name,extra=false)=>send("join",{code:String(code).trim(),name},extra),
    start:()=>send("start",{rev:current?.rev}),
    act:action=>send("act",{rev:current?.rev,action}),
    ready:()=>send("ready",{round:current?.game?.round}),
    resume:()=>profile().code?send("sync"):Promise.resolve(false),
    leave:()=>profile().code?send("leave"):Promise.resolve(true),
    saved:()=>profile().code||null,
    balance:()=>profile().chips??10000,
    disconnect
  };
}
