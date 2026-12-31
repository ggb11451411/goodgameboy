// Store the private seat key separately from the invitation code. A regular
// table survives closing the browser. Optional extra seats only live in a tab.
const KEY = 'ggb.mj.seat.1'
function storage(kind) { try { return globalThis[kind] } catch {} }
function read(store) {
  try {
    const item = JSON.parse(store?.getItem(KEY))
    if(/^[1-9]\d{4}$/.test(item?.code) && /^[a-f0-9]{48}$/.test(item.token)) return item
  } catch {}
}
function fresh() {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  return {token:Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join(''),code:null}
}
export function createNet(onUpdate,onError=()=>{},endpoint='/api/room') {
  const local=storage('localStorage'), session=storage('sessionStorage')
  let seat=read(session)||read(local), current=null, task=null, timer, failures=0
  function previous(code) {
    return [seat,read(session),read(local)].find(item=>item&&(!code||item.code===code))
  }
  function resume(code) {
    if(current || task) return Promise.resolve(false)
    const saved=previous(code)
    if(!saved) return Promise.resolve(false)
    seat=saved
    return send('sync')
  }
  function remember(account,guest) {
    if(seat?.token===account.token && seat.code===account.code) return
    seat=account
    try {
      session?.setItem(KEY,JSON.stringify(seat))
      if(!guest) local?.setItem(KEY,JSON.stringify(seat))
    } catch {}
  }
  function forget(account) {
    for(const store of [session,local]) {
      try {if(read(store)?.token===account.token) store.removeItem(KEY)} catch {}
    }
    if(seat?.token===account.token) seat=null
    current=null
    onUpdate(null)
  }
  function disconnect() {
    clearTimeout(timer)
    task?.ctrl.abort()
    task=null
    current=null
    failures=0
  }
  function poll(delay) {
    clearTimeout(timer)
    if(task || !current) return
    let ms=1100
    if(current.cpuIn!=null) ms=Math.max(260,current.cpuIn+20)
    else if(current.game?.phase==='claim') ms=810
    else if(current.game?.turn===current.me) ms=1800
    if(current.deadline) ms=Math.min(ms,Math.max(300,current.deadline-Date.now()+30))
    if(globalThis.document?.hidden) ms=4200
    if(failures) ms=Math.min(11000,850*2**Math.min(failures,4))
    timer=setTimeout(()=>send('sync',{},true),delay??ms)
  }
  async function send(op,fields={},passive=false,guest=false) {
    if(task && !task.passive) return false
    const enter=op==='join'||op==='create'
    if(enter && current) return false
    const account = enter && (guest || op==='create' || fields.code!==seat?.code) ? fresh() : seat
    if(!account) return false
    clearTimeout(timer)
    task?.ctrl.abort()
    const ctrl=new AbortController(), self={ctrl,passive}
    task=self
    const timeout=setTimeout(()=>ctrl.abort(),12000)
    const payload={v:1,op,token:account.token,code:account.code,rev:current?.rev,turnId:current?.turnId,...fields}
    let next
    try {
      const res=await fetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),
        credentials:'omit',cache:'no-store',signal:ctrl.signal,
      })
      const x=await res.json()
      if(task!==self) return false
      if(res.status>=500 || !x || !(x.error||x.left||x.seats)) throw Error()
      failures=0
      if(x.error) {
        if((x.reason==='gone'||x.reason==='lost') && seat?.token===account.token) {
          forget(account)
          if(op==='leave') return true
        }
        if(x.reason==='stale') next=0
        if(!passive || !current) onError(x.error)
        return false
      }
      if(x.left) {
        forget(account)
        return true
      }
      remember({code:x.code,token:account.token},guest)
      x.online=true
      x.deadline=x.deadline ? Date.now()+Math.max(0,x.deadline-x.serverTime) : 0
      if(!('game' in x)) {
        x.game=current?.game
        if(current?.online && current.rev===x.rev && JSON.stringify(current.seats)===JSON.stringify(x.seats)) {
          current.cpuIn=x.cpuIn
          return true
        }
      }
      current=x
      onUpdate(current)
      return true
    } catch {
      if(task!==self) return false
      failures++
      if(current?.online) {
        current={...current,online:false}
        onUpdate(current)
      }
      if(!passive) onError(current?'网络不稳定，正在重连。':'连接失败，请检查网络后重试。')
      return false
    } finally {
      clearTimeout(timeout)
      if(task===self) {
        task=null
        poll(next)
      }
    }
  }
  globalThis.document?.addEventListener('visibilitychange',()=>{
    if(!globalThis.document.hidden && current && !task) poll(0)
  })
  return {
    create:(name,extra=false)=>send('create',{name},false,extra),
    join:(code,name,extra=false)=>send('join',{code:String(code).trim(),name},false,extra),
    resume,
    start:()=>current ? send('start') : Promise.resolve(false),
    act:action=>current ? send('act',{action}) : Promise.resolve(false),
    leave:()=>seat?.code ? send('leave') : Promise.resolve(true),
    saved:code=>previous(code)?.code||null,
    disconnect,
  }
}
