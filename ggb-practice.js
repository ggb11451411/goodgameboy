// This file only mounts the entry and an isolated viewer. The practice
// tools themselves are served by the vault after a fresh grant check.
const url='https://ggb-player-vault.glitteringlatch32.chatgpt.site/api/cloud'
const sessionKey='ggb.cloud.session.v1'
const session=()=>{
  try{
    const s=JSON.parse(sessionStorage.getItem(sessionKey))
    return s?.id&&s.token&&Number.isFinite(s.expires)&&s.expires*1000>Date.now()?s:null
  }catch{return null}
}
const current=s=>!!s&&session()?.token===s.token
let opened=null
async function request(s,action){
  if(!current(s))throw Error('session')
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),12000)
  try{
    const response=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},
      credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
      body:JSON.stringify({action,token:s.token}),signal:controller.signal})
    if(!response.ok)throw Error(response.status===403||response.status===401?'session':'network')
    const result=await response.json()
    if(result.id!==s.id||!current(s))throw Error('session')
    return result
  }finally{clearTimeout(timeout)}
}
function closeViewer(){
  const ctx=opened
  if(!ctx)return
  opened=null
  clearTimeout(ctx.expiry);clearInterval(ctx.check)
  ctx.dialog.close()
  ctx.dialog.remove()
  ctx.frame.removeAttribute('srcdoc')
  ctx.focus?.focus?.({preventScroll:true})
}
async function confirmSession(ctx){
  if(!ctx||opened!==ctx)return
  try{
    const result=await request(ctx.s,'practice-status')
    if(result.practice!==true)throw Error('session')
    if(opened===ctx&&!document.hidden)ctx.frame.style.visibility='visible'
  }catch{if(opened===ctx)closeViewer()}
}
window.addEventListener('pagehide',closeViewer)
document.addEventListener('visibilitychange',()=>{
  if(!opened)return
  if(document.hidden)opened.frame.style.visibility='hidden'
  else confirmSession(opened)
})
window.addEventListener('ggb-cloud',()=>{if(opened&&!current(opened.s))closeViewer()})
async function launch(game='80',position=null){
  if(opened||document.hidden)return
  const s=session()
  if(!s)throw Error('session')
  const focus=document.activeElement
  const dialog=document.createElement('dialog')
  dialog.setAttribute('aria-label','人机练习')
  dialog.style.cssText='position:fixed;inset:0;margin:0;padding:0;width:100vw;max-width:none;height:100vh;height:100dvh;max-height:none;border:none;border-radius:0;background:#101816;color:#f7e7c6;overflow:hidden;z-index:2147483647;font:15px system-ui;box-sizing:border-box;opacity:1;transform:none'
  const area=document.createElement('div')
  area.style.cssText='display:flex;flex-direction:column;height:100%;padding-top:env(safe-area-inset-top,0px);box-sizing:border-box'
  const bar=document.createElement('div')
  bar.style.cssText='display:flex;align-items:center;justify-content:space-between;flex:none;gap:6px;padding:0 12px;border-bottom:1px solid #e7cb9030;font:13px system-ui;text-align:left;letter-spacing:0'
  const status=document.createElement('span')
  status.textContent='正在验证账号…'
  const close=document.createElement('button')
  close.type='button'
  close.style.cssText='height:40px;min-height:40px;width:auto;flex:none;padding:0 8px;cursor:pointer;background:none;color:#ffdb95;font:600 14px system-ui;border:none;box-shadow:none'
  close.textContent='退出练习 ×'
  close.addEventListener('click',closeViewer)
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeViewer()})
  dialog.addEventListener('keydown',e=>e.stopPropagation())
  dialog.addEventListener('click',e=>e.stopPropagation())
  bar.append(status,close)
  const frame=document.createElement('iframe')
  frame.title='人机练习'
  frame.setAttribute('sandbox','allow-scripts')
  frame.referrerPolicy='no-referrer'
  frame.style.cssText='display:block;min-height:0;flex:1 1 auto;width:100%;height:0;border:none;background:#101816'
  area.append(bar,frame)
  dialog.append(area)
  document.body.append(dialog)
  const ctx=opened={dialog,frame,s,focus}
  try{dialog.showModal()}catch(err){closeViewer();throw err}
  ctx.expiry=setTimeout(closeViewer,Math.max(0,s.expires*1000-Date.now()))
  try{
    const {html}=await request(s,'practice-open')
    if(opened!==ctx)return
    if(typeof html!=='string'||!html.includes('__GGB_POSITION__'))throw Error('network')
    // Only local, unranked game state enters the child. The request above
    // carries no cards, save data, user-provided address or client-side role.
    const initial=JSON.stringify({game,position}).replaceAll('<','\\u003c')
    frame.srcdoc=html.replace('__GGB_POSITION__',()=>initial)
    status.textContent=position?'人机练习 · 退出回到原局':'人机练习 · 不计战绩'
    ctx.check=setInterval(()=>{if(!document.hidden)confirmSession(ctx)},120000)
  }catch(err){
    if(opened!==ctx)return
    status.textContent=err.message==='session'?'权限失效，请重新登录':'暂时无法载入，请退出重试'
  }
}
// Optional controls never change the room protocol. Only the original
// gameplay callback can make a move, using the current player's own view.
export async function mount(game,slot){
  const s=session()
  if(!s)return
  let key='',busy=false,attempt=0,menu=null,hideTimer,sequence=0
  let last='',sent=0,due=0,clock=null,renew=null
  function stop(){
    attempt++;key='';last='';busy=false;due=0
    clearInterval(clock);clearInterval(renew);clock=renew=null
  }
  function tick(){
    const p=slot()?.pilot
    if(!key||!p||p.id!==key||!current(s)){stop();return}
    if(!p.mine||p.blocked||opened||menu){due=0;return}
    const now=Date.now()
    if(last===p.stamp){
      // Never resubmit a move even if a server answer is delayed.
      if(now-sent>13000){stop()}
      return
    }
    if(!due){due=now+700;return}
    if(now<due)return
    due=0;last=p.stamp;sent=now
    try{p.play()}catch{stop()}
  }
  async function verify(){
    const n=attempt
    try{
      const data=await request(s,'practice-status')
      if(n===attempt&&data.practice!==true)revoke()
    }catch{if(n===attempt)revoke()}
  }
  async function delegate(p){
    if(key||busy)return stop()
    const n=++attempt
    busy=true
    try{
      const r=await request(s,'practice-status')
      if(n!==attempt)return
      if(r.practice!==true)return revoke()
      if(slot()?.pilot?.id!==p.id)return
      key=p.id
      clock=setInterval(tick,180)
      renew=setInterval(verify,60000)
      tick()
    }catch{if(n===attempt)revoke()}
    finally{if(n===attempt)busy=false}
  }

  // The ordinary page has no additional buttons, hit areas or layout changes.
  // Events are scoped to an existing heading and never authorize an action.
  const style=document.createElement('style')
  style.textContent='.vault > h2, #sheet .pophead h2, #popup .panel h2, #arena .logo, #campaign .logo {touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'
  document.head.append(style)
  let anchor=null,first=0,taps=0,down=null
  function reset(){
    taps=0;anchor=null;down=null
  }
  function dismiss(){
    sequence++
    reset()
    clearTimeout(hideTimer)
    if(!menu)return
    menu.close()
    menu.remove()
    menu=null
  }
  function revoke(){
    stop();dismiss()
  }
  function options(target){
    const id=target.pilot.id
    const dialog=menu=document.createElement('dialog')
    dialog.setAttribute('aria-label','本局选项')
    dialog.style.cssText='position:fixed;inset:0;margin:auto;width:min(320px,88vw);padding:14px;box-sizing:border-box;border:1px solid #e4bd7759;border-radius:20px;background:#10221e;color:#ffe6b4;box-shadow:0 12px 45px #0008;z-index:2147483647;font:600 16px system-ui'
    const add=(text,run,disabled=false)=>{
      const btn=document.createElement('button')
      btn.type='button';btn.textContent=text;btn.disabled=disabled
      btn.style.cssText='display:block;margin:4px 0;padding:12px 8px;width:100%;min-height:46px;cursor:pointer;background:#e4cf9a12;color:inherit;border:0;border-radius:12px;font:inherit'
      btn.addEventListener('click',()=>{
        dismiss()
        const next=current(s)&&slot()
        if(next?.pilot?.id===id)run(next)
      })
      dialog.append(btn)
    }
    if(!target.online){
      const wait=!!(target.wait||key||busy)
      add(wait?'接手并轮到你时可练习':'用这手牌练习',next=>{
        if(!next.online&&!next.wait&&!key&&!busy)launch(game,next.position).catch(revoke)
      },wait)
    }
    add(key?'接管':busy?'取消托管':'托管本局',next=>delegate(next.pilot))
    add('关闭',()=>{})
    dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
    dialog.addEventListener('click',e=>{e.stopPropagation();if(e.target===dialog)dismiss()})
    dialog.addEventListener('keydown',e=>e.stopPropagation())
    document.body.append(dialog)
    dialog.showModal()
    hideTimer=setTimeout(dismiss,8000)
  }
  async function openAt(node){
    const n=++sequence
    try{
      const result=await request(s,'practice-status')
      if(sequence!==n||document.hidden||opened||menu)return
      if(result.practice!==true)return revoke()
      const target=slot()
      if(!node.isConnected||target?.host!==node)return
      target.dismiss?.()
      if(target.pilot)options(target)
      else if(!target.online)await launch(game,target.position||null)
    }catch{if(n===sequence)revoke()}
  }
  document.addEventListener('pointerdown',e=>{
    if(opened||menu)return
    sequence++
    const node=current(s)&&slot()?.host
    if(!e.isPrimary||e.button!==0||!node||!node.contains(e.target)){
      reset()
      if((key||busy)&&e.target.closest?.('[data-card], [data-do], [data-act], [data-id]')&&
         !e.target.closest('[data-do=help],[data-act=help],[data-do=close],[data-act=close]'))stop()
      return
    }
    if(anchor!==node||e.timeStamp-first>2000){reset();anchor=node;first=e.timeStamp}
    down={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
  },true)
  document.addEventListener('pointerup',e=>{
    if(!down||e.pointerId!==down.id)return
    if(e.timeStamp-down.time>500||e.timeStamp-first>2000||!anchor.contains(e.target)||
       Math.hypot(e.clientX-down.x,e.clientY-down.y)>14)return reset()
    down=null
    if(++taps!==5)return
    const node=anchor
    reset()
    openAt(node)
  },true)
  document.addEventListener('pointercancel',reset,true)
  window.addEventListener('blur',dismiss)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)dismiss()})
  window.addEventListener('pagehide',revoke)
  window.addEventListener('ggb-cloud',()=>{if(!current(s))revoke()})
  window.addEventListener('online',()=>{if(key)verify()})
  setTimeout(revoke,Math.max(0,s.expires*1000-Date.now()))
}
