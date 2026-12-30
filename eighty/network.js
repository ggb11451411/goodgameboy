// Each room has its own browser-held seat key. A shared invite only contains the code.
const api = /^(www\.)?goodgameboy\.com$/i.test(location.hostname)
  ? 'https://ggb-eighty.glitteringlatch32.chatgpt.site/api/room' : '/api/room'
export function read(key) {
  try { return JSON.parse(localStorage.getItem('ggb.80.' + key)) } catch { return null }
}
export function save(key, val) {
  try { val === null ? localStorage.removeItem('ggb.80.'+key)
    : localStorage.setItem('ggb.80.'+key, JSON.stringify(val)) } catch {}
}
const keygen = () => Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('')
export function connect(receive,notify) {
  let active=null, request=null, timer, missed=0
  const resume = () => read('recent')
  function clear(code) {
    save('seat.'+code,null)
    if (resume()===code) save('recent',null)
    active=null
    clearTimeout(timer)
  }
  function schedule(delay) {
    clearTimeout(timer)
    if(!active || request) return
    const g=active.game
    const normal = !g || g.phase==='result' ? 1450 :
      active.seats[g.turn]?.auto ? Math.max(220,Math.min(1100,active.until-Date.now()+45)) :
      active.me===g.turn ? 4700 : 940
    timer=setTimeout(()=>send('sync'),delay??(missed?Math.min(9000,800*2**missed):document.hidden?6800:normal))
  }
  async function send(op, fields={}) {
    if(request && (request.op!=='sync'||op==='sync')) return
    request?.ctrl.abort()
    clearTimeout(timer)
    const code=fields.code||active?.code
    const token=op==='create'?keygen():active?.token||read('seat.'+code)||keygen()
    if(op==='join'&&!active&&typeof code==='string'&&/^[0-9]{5}$/.test(code))save('seat.'+code,token)
    const task={op,ctrl:new AbortController()}
    request=task
    if(op!=='sync') document.getElementById('eighty').classList.add('busy')
    const timeout=setTimeout(()=>task.ctrl.abort(),12000)
    let delay
    try {
      const res=await fetch(api,{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',
        headers:{'content-type':'application/json'},signal:task.ctrl.signal,
        body:JSON.stringify({op,rev:active?.rev,token,code,...fields})})
      const x=await res.json()
      if(request!==task) return
      if(!x||res.status>=500||!(x.error||x.left||x.seats)) throw new Error()
      const wasOffline=missed>0
      missed=0
      if(x.error) {
        if(['gone','lost'].includes(x.reason)){
          clear(code)
          receive(null)
        }
        if(x.reason==='stale'||wasOffline)delay=30
        notify(x.error)
        return
      }
      if(x.left){clear(code);receive(null);return}
      if(!active) {
        save('seat.'+x.code,token)
        save('recent',x.code)
      }
      const changed=active?.rev!==x.rev || active?.code!==x.code || wasOffline
      active={...x,token,until:x.deadline?Date.now()+x.deadline-x.serverTime:0}
      if(changed)receive(active)
    } catch {
      if(request!==task)return
      missed++
      if(active && missed===1)receive({...active,offline:true})
      if(op!=='sync'||!active)notify('暂时连不上牌桌，请检查网络再试')
    } finally {
      clearTimeout(timeout)
      if(request===task) {
        request=null
        document.getElementById('eighty').classList.remove('busy')
        schedule(delay)
      }
    }
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active)schedule(0)})
  window.addEventListener('online',()=>schedule(0))
  return {send,resume}
}
