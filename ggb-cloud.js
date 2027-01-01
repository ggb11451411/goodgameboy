// The only fields allowed to cross devices. Room codes, analytics choices,
// leaderboard queues, anonymous IDs, and device settings must stay local.
(function(root) {
  const slots = {
    eclipsefall: ['ggb.eclipsefall.1'],
    emberblade: ['eb3.run','eb3.reserve','eb3.record'],
    eclipsefall2: ['ggb.eclipsefall2.v1.solo'],
    eclipsefall2duo: ['ggb.eclipsefall2.v1.duo'],
    volt24: ['strikeRun','surgeBest','surgeEndlessBest','best52','clubRun','run','clubBest','best'].map(k => 'ggb.volt24.v1.'+k)
  }
  const isObject = x => x && typeof x === 'object' && !Array.isArray(x)
  const keys = new Set(Object.values(slots).flat())
  const owner = k => Object.keys(slots).find(s => slots[s].includes(k))
  function safe(v, d=0) {
    if (d>28) return false
    if (typeof v==='string') return !/[<>\u0000]/u.test(v) && v.length<8193
    if (v===null || typeof v==='boolean' || Number.isFinite(v)) return true
    if (Array.isArray(v)) return v.every(x=>safe(x,d+1))
    return !!isObject(v) && Object.entries(v).every(([k,x])=>/^[\p{L}\p{N}_ .,+:/|#\-]{1,100}$/u.test(k) && !['__proto__','prototype','constructor'].includes(k) && safe(x,d+1))
  }
  function valid(slot,data) {
    if (!Object.hasOwn(slots,slot) || !isObject(data) || !Object.keys(data).length || !safe(data)) return false
    return Object.entries(data).every(([k,x]) => {
      if (!slots[slot].includes(k)) return false
      if (x===null) return k==='eb3.run'||k==='eb3.reserve'
      if (/best(52)?$/i.test(k)) return (typeof x==='number'||typeof x==='string')&&/^\d{1,400}$/.test(String(x))
      if (!isObject(x)) return false
      if (slot==='volt24') return Number.isSafeInteger(x.hand) && x.hand>=1 &&
        ['draft','play','end','room','next'].includes(x.phase)
      if (slot==='emberblade' && k==='eb3.record') return true
      if (!Number.isInteger(x.zone)||x.zone<0) return false
      if (slot==='eclipsefall') return x.zone<6&&Array.isArray(x.level)&&x.level.length===3
      if (slot==='emberblade') return x.zone<15&&!Object.hasOwn(x,'online')
      return x.zone<18 && Array.isArray(x.worlds)&&Array.isArray(x.lv)
    })
  }
  function capture(slot,storage,prefix=''){
    if (!Object.hasOwn(slots,slot)) throw new Error('slot')
    const data={}
    for (const k of slots[slot]){
      const v=storage.getItem(prefix+k)
      if (v!==null) {
        data[k]=JSON.parse(v)
        // Do not transfer a device's leaderboard submission identifier.
        if (slot==='emberblade' && data[k]) delete data[k].online
      }
    }
    if (!Object.keys(data).length) return null
    if (!valid(slot,data)) throw new Error('format')
    return data
  }
  const api = { slots, keys, owner, valid, capture }
  if (typeof module!=='undefined' && module.exports) module.exports=api
  else root.GGBSaveSchema=api
})(globalThis)

;(() => {
 'use strict'
 const service='https://ggb-player-vault.glitteringlatch32.chatgpt.site'
 const {owner,slots,valid,capture}=window.GGBSaveSchema
 const all=Object.keys(slots),game=document.currentScript.dataset.game
 const relevant=game==='eclipsefall2'?['eclipsefall2','eclipsefall2duo']:game?[game]:all
 const S='ggb.cloud.session.v1',P='ggb.cloud.flow.v1',D='ggb.cloud.pending.v1.'
 let en=!navigator.language.startsWith('zh')
 try{en=(new URLSearchParams(location.search).get('ggbLang')||localStorage.getItem('ggb.language.v1')||sessionStorage.getItem('ggb.language.v1')||(en?'en':'zh'))==='en'}catch{}
 const siteLang=()=>!game&&window.GGBLocale?.get()
 if(siteLang())en=siteLang()!=='zh'
 const t=(z,e,params)=>!en?z:siteLang()&&window.GGBCopy?GGBCopy(siteLang(),e,params):e.replace(/\{(\w+)\}/g,(match,k)=>params?.[k]??match)
 const names={eclipsefall:['葬日','Eclipsefall'],emberblade:['烬刃','Emberblade'],eclipsefall2:['葬日 II · 单人','Eclipsefall II · Solo'],eclipsefall2duo:['葬日 II · 双人','Eclipsefall II · Duo'],volt24:['超载24点','Volt 24']}
 const title=slot=>t(...names[slot])
 const json=JSON.stringify
 const read=(k,local=false)=>{try{return JSON.parse((local?localStorage:sessionStorage).getItem(k))}catch{return null}}
 const b64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
 const nonce=()=>b64(crypto.getRandomValues(new Uint8Array(32)))
 const safeName=s=>String(s).replace(/[&<>"']/g,'')
 const stamp=n=>new Date(n).toLocaleString(siteLang()|| (en?'en-CA':'zh-CN'),{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
 const callback=!game&&location.hash.startsWith('#player?')?new URLSearchParams(location.hash.slice(8)):null
 if(callback)history.replaceState(null,'','/#me')
 let account=read(S),practiceBound=false,saved={},draft={},reported='',expired=false,busy=false,loaded=false,details=false,leaving=false
 const inflight={},timers={},conflict=new Set(),bad=new Set()
 const authAtLoad=!!account
 let banner,hideTimer,lastUpdate=0
 const readyDOM=()=>document.readyState==='loading'?new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true})):Promise.resolve()
 function notify(msg='',warn=false){
  if(!game){dispatchEvent(new Event('ggb-cloud'));return}
  if(!msg)return
  if(!document.body){readyDOM().then(()=>notify(msg,warn));return}
  if(!banner){
   banner=document.createElement('div')
   banner.setAttribute('role','status')
   banner.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);border-radius:16px;padding:7px 14px;font:600 12px/1.5 system-ui;background:#101217ef;color:#d0fc46;pointer-events:none;z-index:2147483646;max-width:90vw;width:max-content;text-align:center;box-shadow:0 2px 14px #0005'
   document.body.append(banner)
  }
  clearTimeout(hideTimer)
  banner.textContent=msg;banner.style.display='block';banner.style.color=warn?'#ffcb84':'#d0fc46'
  if(!warn)hideTimer=setTimeout(()=>{banner.style.display='none'},2000)
 }
 async function block(msg){
  await readyDOM()
  delete document.documentElement.dataset.langPending
  const pane=document.createElement('dialog')
  pane.style.cssText='margin:auto!important;position:fixed;inset:0;background:#191b20;color:white;box-sizing:border-box;border:1px solid #ffffff24;padding:25px;width:min(340px,90vw);font:500 16px/1.6 system-ui;border-radius:22px;z-index:2147483647'
  pane.innerHTML=`<p style="margin:0 0 20px">${msg}</p><a style="color:#d0fc46;text-decoration:none" href="/#me">${t('回「我的」','Go to Me')}</a><a style="float:right;color:#ddd;text-decoration:none" href="">${t('重新加载','Reload')}</a>`
  pane.addEventListener('cancel',e=>e.preventDefault())
  document.body.append(pane);pane.showModal()
  return new Promise(()=>{})
 }
 async function call(action,fields={},keepalive=false){
  const body=json({action,...(action==='exchange'?{}:{token:account?.token}),...fields})
  const control=new AbortController(),timer=setTimeout(()=>control.abort(),12000)
  try{
   const r=await fetch(service+'/api/cloud',{method:'POST',body,headers:{'Content-Type':'text/plain;charset=UTF-8'},
    cache:'no-store',credentials:'omit',redirect:'error',signal:control.signal,referrerPolicy:'no-referrer',
    keepalive:keepalive&&new Blob([body]).size<59000})
   const result=await r.json()
   if(!r.ok||result.error)throw Error(result.error||'unavailable')
   return result
  }finally{clearTimeout(timer)}
 }
 function fail(err){
  const key=err.message
  if(key==='session')expired=true
  reported=key==='invalid'?t('返回链接已过期，请重新登录。','Link expired. Please sign in again.'):
   expired?t('请到「我的」重新登录同一账号，待同步存档会保留。','Sign in again in Me. Pending saves are kept.'):
   key==='slow'?t('同步太频繁，请稍后重试。','Too many requests. Retry shortly.'):
   key==='format'||key==='size'?t('此进度无法上传，已暂停同步。','Save not supported. Sync paused.'):
   key==='storage'?t('请允许浏览器使用网站存储后再登录。','Allow site storage before signing in.'):
   key==='conflict'?t('另一台设备更新了存档，请到「我的」选择版本。','A newer save exists. Choose a version in Me.'):
   t('暂时连不上云端，请检查网络后重试。','Cannot reach cloud saves. Check your connection.')
  notify(reported,true)
 }
 async function begin(mode){
  const verifier=nonce(),state=nonce()
  const challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))))
  try{
   sessionStorage.setItem(P,json({verifier,state,time:Date.now(),mode}))
   if(read(P)?.state!==state)throw Error()
  }catch{throw Error('storage')}
  // Check the real game origin can reach the cloud before sending anyone to sign up.
  const r=await fetch(service+'/api/health',{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)})
  if(!r.ok||(await r.json()).status!=='ready')throw Error('unavailable')
  location.assign(service+'/#'+new URLSearchParams({state,challenge,mode,lang:t('zh','en')}))
 }
 const guest=slot=>{try{return capture(slot,localStorage)}catch{bad.add(slot);return null}}
 const key=slot=>D+account.id+'.'+slot
 const base=slot=>saved[slot]?.rev||0
 const same=(a,b)=>json(a)===json(b)
 function discard(slot,old){
  if(!old||draft[slot]!==old)return
  try{if(read(key(slot),true)?.tag===old.tag)localStorage.removeItem(key(slot))}catch{}
  delete draft[slot];conflict.delete(slot)
 }
 function enqueue(slot,data,rev=base(slot)){
  const d=draft[slot]={data,rev,time:Date.now(),tag:nonce()}
  try{localStorage.setItem(key(slot),json(d))}
  catch{notify(t('本机空间不足，请保持页面打开直到同步成功。','Storage full. Stay here until synced.'),true)}
  return d
 }
 // A draft keeps the exact revision the game read. Never advance it merely
 // because another browser checked in a newer save.
 function ingest(user){
  if(user.id!==account.id)throw Error('session')
  for(const [slot,row] of Object.entries(user.saved)){
   if(!valid(slot,row.data)||!Number.isSafeInteger(row.rev))throw Error('format')
  }
  if(!game&&user.practice===true&&!practiceBound){
   practiceBound=true
   const token=account.token
   import('/ggb-practice.js?v=2').then(({mount})=>{
    if(account?.token!==token)return
    mount('80',()=>loaded&&!expired&&!busy&&account?.token===token?{host:document.querySelector('.vault > h2')}:null)
   }).catch(()=>{practiceBound=false})
  }
  saved=user.saved;loaded=true;expired=false;reported=''
  for(const slot of all){
   const d=draft[slot]||read(key(slot),true)
   if(!d||!Number.isSafeInteger(d.rev)||!d.data)continue
   draft[slot]=d
   if(same(d.data,saved[slot]?.data))discard(slot,d)
   else if(base(slot)!==d.rev)conflict.add(slot)
   else conflict.delete(slot)
  }
 }
 async function receive(){
  const pending=read(P)
  if(!pending||pending.state!==callback.get('state')||Date.now()-pending.time>1800000)throw Error('invalid')
  sessionStorage.removeItem(P)
  if(pending.mode==='delete'&&callback.get('removed')==='1'){
   if(account)for(const s of all){try{localStorage.removeItem(key(s))}catch{}}
   sessionStorage.removeItem(S);account=null;reported=t('账号已注销。','Account deleted.');return
  }
  const user=await call('exchange',{code:callback.get('code'),verifier:pending.verifier})
  const {id,name,expires,token}=user
  if(!id||!token||!name)throw Error('invalid')
  account={id,name,token,expires}
  sessionStorage.setItem(S,json(account))
  ingest(user)
  details=all.some(s=>draft[s]||(!saved[s]&&guest(s)))
 }
 function schedule(slot,ms){
  clearTimeout(timers[slot])
  if(!conflict.has(slot)&&!expired)timers[slot]=setTimeout(()=>flush(slot),ms)
 }
 function flush(slot,last=false){
  clearTimeout(timers[slot])
  if(inflight[slot])return inflight[slot]
  const d=draft[slot]
  if(!d||conflict.has(slot)||!account||expired||!loaded)return Promise.resolve()
  const promise=Promise.resolve().then(async()=>{
   try{
    if(!valid(slot,d.data))throw Error('format')
    const r=await call('save',{id:account.id,slot,rev:d.rev,data:d.data},last)
    if(!Number.isSafeInteger(r.rev))throw Error('unavailable')
    saved[slot]={...r,data:d.data}
    if(draft[slot]===d)discard(slot,d)
    else if(draft[slot]){
     enqueue(slot,draft[slot].data,r.rev)
     schedule(slot,leaving?0:260)
    }
    if(!Object.keys(draft).length){
     if(reported||Date.now()-lastUpdate>30000){lastUpdate=Date.now();notify(t('已同步至云端','Saved to cloud'))}
     reported=''
    }
   }catch(err){
    if(err.message==='conflict'){
     conflict.add(slot)
     if(!game)try{const latest=await call('status');saved[slot]=latest.saved[slot]}catch{}
    }else if(!['format','size','session'].includes(err.message)&&game&&!leaving)schedule(slot,err.message==='slow'?65000:12000)
    fail(err)
   }finally{delete inflight[slot];if(!game)notify()}
  })
  inflight[slot]=promise
  return promise
 }
 const sync=(list=all,last=false)=>Promise.all(list.map(s=>flush(s,last)))
 const store={
  getItem(k){
   const s=owner(k)
   if(!account||!s)return localStorage.getItem(k)
   const data=draft[s]?.data||saved[s]?.data
   return data&&Object.hasOwn(data,k)?json(data[k]):null
  },
  setItem(k,raw){
   const s=owner(k)
   if(!account||!s)return localStorage.setItem(k,raw)
   if(read(S)?.id!==account.id)throw Error('session')
   if(!loaded||!relevant.includes(s))throw Error('unavailable')
   const v=JSON.parse(raw)
   if(s==='emberblade'&&v)delete v.online
   const old=draft[s]?.data||saved[s]?.data||{}
   if(same(old[k],v))return
   const data={...old,[k]:v}
   enqueue(s,data,draft[s]?.rev??base(s))
   if(!valid(s,data)){fail(Error('format'));return}
   if(leaving||document.hidden)flush(s,true)
   else schedule(s,440)
  }
 }

 function button(mode,label,slot='',primary=false){
  return `<button type="button" data-cloud="${mode}" data-slot="${slot}" class="${primary?'vault-primary':''}" ${busy?'disabled':''}>${label}</button>`
 }
 function progress(s,data){
  const n=x=>Number.isSafeInteger(x)?x:0
  if(!data)return ''
  if(s==='volt24'){
   const run=data['ggb.volt24.v1.strikeRun']||data['ggb.volt24.v1.clubRun']||data['ggb.volt24.v1.run']
   return run?t('第 '+n(run.hand)+' 手','Hand {n}',{n:n(run.hand)}):''
  }
  if(s==='emberblade'){
   const run=data['eb3.run']||data['eb3.reserve']
   return run?(run.hard?t('修罗 ','Hard '):'')+t('第 '+(n(run.zone)+1)+' 关','Stage {n}',{n:n(run.zone)+1}):t('战绩','Records')
  }
  const run=data[slots[s][0]]
  if(!run)return ''
  if(s==='eclipsefall'){
   const lv=(Array.isArray(run.level)?run.level:[]).reduce((acc,v)=>acc+n(v),1)
   return t((n(run.ng)+1)+' 周目 · 等级 '+lv,'Journey {n} · Lv {lv}',{n:n(run.ng)+1,lv})+' · '+(n(run.zone)*2+n(run.stage))+'/12'
  }
  return t('第 '+(n(run.zone)+1)+' 狱','Realm {n}',{n:n(run.zone)+1})
 }
 function row(s){
  const cloud=saved[s],pending=draft[s],local=guest(s),clash=conflict.has(s)
  const status=clash?t('进度冲突','Conflict'):pending?t('待同步','Pending'):cloud?t('已同步','Synced'):local?t('有本机进度','Guest save found'):t('还没玩过','No cloud save')
  const sub=[]
  const line=(name,d)=>[name,progress(s,d.data),stamp(d.time)].filter(Boolean).join(' · ')
  if(cloud)sub.push(line(t('云端','Cloud'),cloud))
  if(pending)sub.push(line(t('本机','Local'),pending))
  if(local&&!pending&&!same(local,cloud?.data))sub.push([t('游客档','Guest'),progress(s,local)].filter(Boolean).join(' · '))
  if(bad.has(s))sub.push(t('游客档无法识别，已保留原档','Unreadable guest save kept on device'))
  const choices=clash?button('keep',t('用本机进度','Keep local'),s)+button('use',t('用云端进度','Keep cloud'),s):
   pending?'':(local&&!same(local,cloud?.data)?button('import',t('导入游客档','Import guest'),s,!cloud):'')+
   (cloud?.priorTime?button('undo',t('恢复上一版','Restore previous'),s):'')
  return `<div class="vault-row"><div><b>${title(s)}</b><span class="${clash||pending?'vault-warn':''}">${status}</span></div>${sub.length?'<small>'+sub.join('<br>')+'</small>':''}${choices?'<div class="vault-actions">'+choices+'</div>':''}</div>`
 }
 function profile(english){
  en=english
  const headline=account?safeName(account.name):t('登录后，换台设备接着玩','Pick up on another device')
  const notice=reported?`<small class="vault-warn" role="status">${reported}</small>`:''
  const label=t('云存档','Cloud saves')
  const head=`<div class="vault-top"><svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.9" fill="none" aria-hidden="true"><path d="M6 18a5 5 0 0 1-.4-10A7 7 0 0 1 19 9a4.6 4.6 0 0 1-.4 9H6Z"/><path d="m9 12 3-3 3 3m-3-3v6" stroke-linejoin="round" stroke-linecap="round"/></svg>${label}</div><h2>${headline}</h2>`
  const auth=button('login',t('登录','Sign in'),'',true)+button('register',t('注册','Register'))
  const wrap=content=>`<section class="vault" aria-label="${label}">${head}${content}</section>`
  if(!account)return wrap(`<small>${t('葬日、烬刃、葬日 II、超载24点','Eclipsefall, Emberblade, Eclipsefall II and Volt 24')}</small>${notice}<div class="vault-actions">${auth}</div>`)
  const count=loaded?all.filter(s=>!saved[s]&&!draft[s]&&guest(s)).length:0
  const info=busy?t('正在连接…','Connecting…'):conflict.size?t('有存档冲突，请选择要保留的版本。','Choose a version to resolve your conflict.'):
   Object.keys(draft).length?t('仍有进度待同步。','Some changes are pending.'):
   count?t(`发现 ${count} 份游客存档可导入`,'{n} guest save(s) available',{n:count}):
   loaded?t('已连接 · 四款游戏自动同步','Connected · Four games sync automatically'):t('暂未连接云端','Cloud saves not connected')
  const more=details?t('收起','Hide'):t('管理存档','Manage saves')
  const action=expired?button('login',t('重新登录','Sign in again'),'',true):
   (loaded?button('details',more,'',!details):'')+button('sync',t('刷新同步','Sync now'))
  const panel=details&&loaded&&!expired?`<div class="vault-list">${count?button('all',t('仅导入空档位','Import to empty slots'),'',true):''}
   ${all.map(row).join('')}<small>${t('导入会复制进度，游客原档保留。双人房间需重新连接。','Import copies your guest saves. Reconnect to multiplayer rooms separately.')}</small>
   <div class="vault-actions">${button('change',t('修改密码','Change password'))}${button('delete',t('注销账号','Delete account'))}</div><small>${t('登录仅在当前标签页有效，最长 24 小时。','Signed in for up to 24 hours in this tab.')}</small></div>`:''
  return wrap(`<small>${info}</small>${notice}<div class="vault-actions">${action}${button('logout',t('退出登录','Sign out'))}</div>${panel}`)
 }
 async function handle(mode,s){
  if(['register','login','change','delete'].includes(mode))return begin(mode)
  if(!account)return
  if(mode==='details'){details=!details;return}
  if(mode==='logout'){
   if(Object.keys(draft).length&&!confirm(t('有待同步进度，退出后需在此浏览器重新登录才能同步。仍然退出？','Some progress is pending. You must sign in here again to sync it. Sign out?')))return
   try{await call('logout')}catch{reported=t('已在本页退出，远端会话会在到期时失效。','Signed out locally. The remote session will expire.')}
   sessionStorage.removeItem(S);account=null;practiceBound=false;saved={};draft={};expired=false;loaded=false;conflict.clear();details=false
   return
  }
  if(mode==='sync'){
   ingest(await call('status'))
   await sync()
   if(conflict.size)details=true
   else if(!Object.keys(draft).length)reported=''
   return
  }
  if(!loaded||expired)return
  if(mode==='all'){
   const empty=all.filter(k=>!saved[k]&&!draft[k]&&guest(k))
   if(!empty.length||!confirm(t('复制这些游客存档到当前账号？','Copy these guest saves to this account?')+'\n'+empty.map(title).join(' · ')))return
   for(const k of empty)enqueue(k,guest(k),0)
   await sync(empty);return
  }
  if(!all.includes(s))return
  if(mode==='import'&&!draft[s]){
   const data=guest(s)
   if(!data||!confirm(title(s)+'\n'+(saved[s]?t('用游客进度替换当前云存档？当前版本将保留为上一版。','Replace your cloud save with this guest save? The current version becomes the backup.'):t('复制本机游客进度到当前账号？','Copy this guest save to the signed-in account?'))))return
   enqueue(s,data);await flush(s)
  }else if(mode==='undo'&&saved[s]?.priorTime&&!draft[s]){
   if(!confirm(title(s)+'\n'+t('恢复以下时间的存档？','Restore the save from this time?')+'\n'+stamp(saved[s].priorTime)))return
   try{saved[s]=await call('undo',{slot:s,id:account.id,rev:base(s)})}
   catch(e){if(e.message!=='conflict')throw e;ingest(await call('status'));reported=t('存档有更新，已刷新，请重新确认。','Save changed. Review it and try again.')}
  }else if(conflict.has(s)&&draft[s]){
   const server=(await call('status')).saved[s]
   if(server?.rev!==base(s)){saved[s]=server;reported=t('云端又有更新，请重新确认。','Cloud save changed again. Review it first.');return}
   if(mode==='keep'&&confirm(title(s)+'\n'+t('用本机进度替换云端版本？','Replace the cloud version with this device’s progress?'))){
    enqueue(s,draft[s].data);conflict.delete(s);await flush(s)
   }else if(mode==='use'&&confirm(title(s)+'\n'+t('丢弃本机未同步的账号进度，保留云端版本？','Discard the unsynced account progress on this device?'))){
    discard(s,draft[s]);saved[s]=server
   }
  }
 }
 if(!game)document.addEventListener('click',async e=>{
  const b=e.target.closest('.vault [data-cloud]')
  if(!b||busy)return
  busy=true;reported='';notify()
  try{await handle(b.dataset.cloud,b.dataset.slot)}catch(err){fail(err)}
  finally{busy=false;notify()}
 })
 async function boot(){
  if(!callback&&!account)return
  busy=true
  try{
   if(callback)await receive()
   else ingest(await call('status'))
   if(!account)return
   if(game){
    if(relevant.some(s=>conflict.has(s)))return block(t('同一存档已在别处更新。请先到「我的」选择要保留的进度。','Save conflict. Choose a version in Me before starting.'))
    const old=relevant.filter(s=>!saved[s]&&!draft[s]&&guest(s))
    if(old.length){
     await readyDOM()
     const copy=confirm(old.map(title).join(' · ')+'\n'+t('发现游客进度，确定导入账号？点取消将从头开始，游客档仍保留。','Import guest progress? Cancel to start fresh and keep guest saves separate.'))
     if(copy)for(const s of old)enqueue(s,guest(s),0)
    }
   }
   await sync(relevant)
   if(game&&relevant.some(s=>conflict.has(s)||draft[s]))return block(reported||t('请先处理待同步存档。','Review pending saves first.'))
   if(game)notify(t('云存档 · ','Cloud saves · ')+account.name)
   else if(conflict.size)details=true
  }catch(err){
   fail(err)
   if(game)return block(reported)
  }finally{busy=false;notify()}
 }
 const ready=boot()
 window.GGBCloud={ready,store,profile,get active(){return !!account},get busy(){return busy}}
 addEventListener('pageshow',e=>{
  if(!e.persisted)return
  leaving=false
  if(read(S)?.token!==account?.token||game&&authAtLoad||busy){location.reload();return}
  if(account&&!busy){draft={};conflict.clear();boot()}
 })
 addEventListener('online',()=>{if(account&&loaded&&!busy)sync(relevant)})
 addEventListener('pagehide',()=>{leaving=true;if(account&&loaded)sync(relevant,true)})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&account&&loaded)sync(relevant,true)
 })
})()
