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
    if(opened===ctx)ctx.frame.style.visibility='visible'
  }catch{if(opened===ctx)closeViewer()}
}
window.addEventListener('pagehide',closeViewer)
document.addEventListener('visibilitychange',()=>{
  if(!opened)return
  if(document.hidden)opened.frame.style.visibility='hidden'
  else confirmSession(opened)
})
window.addEventListener('ggb-cloud',()=>{if(opened&&!current(opened.s))closeViewer()})
export async function launch(game='80',position=null){
  if(opened)return
  const s=session()
  if(!s)throw Error('session')
  const focus=document.activeElement
  const dialog=document.createElement('dialog')
  dialog.setAttribute('aria-label','独立练习桌')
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
    status.textContent=position?'局面副本 · 退出回到原局':'独立练习 · 不计战绩'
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
  let access=null,observer,tools,delegate,key='',busy=false,attempt=0
  let last='',sent=0,due=0,clock=null,renew=null
  const make=()=>{
    const node=document.createElement('button')
    node.type='button'
    node.dataset.tableOption=''
    node.style.cssText='display:inline-flex;flex:none;align-items:center;justify-content:center;pointer-events:auto;cursor:pointer;border:1px solid #f0d39975;color:#ffe2a1;background:#101916dd;box-shadow:none;min-width:0;width:auto;min-height:30px;height:32px;font:600 13px system-ui;letter-spacing:0;padding:0 7px;border-radius:18px;white-space:nowrap'
    return node
  }
  function stop(){
    attempt++;key='';last='';busy=false;due=0
    clearInterval(clock);clearInterval(renew);clock=renew=null
  }
  function revoke(){
    stop();access=null;tools?.remove();delegate?.remove()
  }
  function tick(){
    const p=slot()?.pilot
    if(!key||!p||p.id!==key||!current(s)||!access){stop();refresh();return}
    if(!p.mine||p.blocked||opened){due=0;return}
    const now=Date.now()
    if(last===p.stamp){
      // Never resubmit a move even if a server answer is delayed.
      if(now-sent>13000){stop();refresh()}
      return
    }
    if(!due){due=now+700;return}
    if(now<due)return
    due=0;last=p.stamp;sent=now
    try{p.play()}catch{stop();refresh()}
  }
  async function delegateClick(e){
    e.stopPropagation();e.preventDefault()
    if(key||busy){stop();refresh();return}
    const p=slot()?.pilot
    if(!p||!access||!current(s))return
    const n=++attempt
    busy=true;refresh()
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
    finally{if(n===attempt){busy=false;refresh()}}
  }
  function refresh(){
    const target=access&&current(s)&&slot()
    if(!target?.host){if(key)stop();tools?.remove();delegate?.remove();return}
    if(key&&target.pilot?.id!==key)stop()
    if(!tools){
      tools=make()
      tools.addEventListener('click',async e=>{
        e.preventDefault();e.stopPropagation()
        const selected=access&&current(s)&&slot()
        if(!selected?.host||tools.parentNode!==selected.host||selected.wait||selected.online||key||busy)return
        try{await launch(game,selected.position||null)}catch{revoke()}
      })
      delegate=make()
      delegate.addEventListener('click',delegateClick)
    }
    if(target.online)tools.remove()
    else{
      if(tools.textContent!==access.label)tools.textContent=access.label
      if(tools.parentNode!==target.host)target.host.prepend(tools)
      const wait=!!(target.wait||key||busy)
      if(tools.disabled!==wait){
        tools.disabled=wait;tools.style.opacity=wait?'.5':'1'
        tools.title=wait?'请先接手，轮到你时可用':''
      }
    }
    if(!target.pilot){delegate.remove();return}
    const label=key?access.stop:busy?'…':access.start
    if(delegate.textContent!==label)delegate.textContent=label
    delegate.setAttribute('aria-pressed',String(!!key))
    delegate.style.background=key?'#fae0a4':'#101916dd'
    delegate.style.color=key?'#211d14':'#ffe2a1'
    if(delegate.parentNode!==target.host)target.host.prepend(delegate)
  }
  async function verify(){
    try{
      const data=await request(s,'practice-status')
      if(!data.practice||!data.label||!data.start||!data.stop)return revoke()
      access=data
    }catch{return revoke()}
    if(!observer){
      const style=document.createElement('style')
      style.textContent=`
        @media(max-width:650px){
          #campaign header:has([data-table-option]) .logo{position:static;translate:none;font-size:min(6vw,28px);white-space:nowrap}
          #campaign header:has([data-table-option]) .logo i{display:none}
          #campaign header:has([data-table-option]) .home{font-size:1.2rem;gap:2px}
        }
        @media(max-width:475px){
          #ddz header:has([data-table-option]){gap:4px}
          #ddz header:has([data-table-option]) .tools{gap:4px}
          #ddz header:has([data-table-option]) .tag{padding:0 6px;letter-spacing:0;font-size:11px;line-height:1.15;text-align:center;text-wrap:balance}
          #eighty .playing header:has([data-table-option]) .tools{gap:4px}
          #eighty .playing header:has(.speed):has([data-table-option]) .back{width:34px;justify-content:center;padding:0;gap:0;font-size:0}
          #eighty .playing header:has([data-table-option]) .speed{padding:0 6px}
        }
        @media(max-width:360px){
          #ddz header:has([data-table-option]) .key{min-width:31px;height:32px}
          #ddz header:has([data-table-option]) .tag{padding:0 3px}
          #eighty .playing header:has([data-table-option]) :is(.round,.guide){width:31px}
          #eighty .playing header:has([data-table-option]) .tools{gap:3px}
          header [data-table-option]{padding:0 5px!important;font-size:12px!important}
        }`
      document.head.append(style)
      observer=new MutationObserver(refresh)
      observer.observe(document.body,{subtree:true,childList:true})
    }
    refresh()
  }
  // Choosing a card manually always cancels the pending automated move.
  document.addEventListener('pointerdown',e=>{
    if((key||busy)&&!delegate?.contains(e.target)&&e.target.closest?.('[data-card], [data-do], [data-act], [data-id]')){
      stop();refresh()
    }
  },true)
  window.addEventListener('pageshow',e=>{if(e.persisted)verify()})
  window.addEventListener('pagehide',revoke)
  window.addEventListener('online',verify)
  setTimeout(()=>{revoke();observer?.disconnect()},Math.max(0,s.expires*1000-Date.now()))
  await verify()
}
