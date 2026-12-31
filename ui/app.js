'use strict'
const $=id=>document.getElementById(id)
const paths={
 me:'<circle cx="12" cy="12" r="9.6"/><circle cx="12" cy="9.5" r="3.2"/><path d="M5.8 19.2a6.45 6 0 0 1 12.4 0"/>',
 couch:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M12 5v14M6.1 12h2.8m-1.4-1.4v2.8m8.1-1h.01m2-1.5h.01"/>',
 wifi:'<path d="M2 8a15.6 15.6 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0"/><circle fill="currentColor" cx="12" cy="19.4" r="1"/>',
 cup:'<path d="M7 3h10v6a5 5 0 1 1-10 0ZM7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5M12 14v5m-4 2h8"/>',
 arrow:'<path d="m9 5 7 7-7 7"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 edit:'<path d="m14 5 5 5M4 15 16.5 2.5 21.5 7 9 20l-6 1z"/>',
 check:'<path d="m4 13 5 5L20 6"/>',
 code:'<path d="M10 3 6 21m12-18-4 18M4 9h17M2 15h17"/>',
 info:'<circle cx="12" cy="12" r="9.3"/><path d="M12 11v5m0-9v.1"/>',
 globe:'<circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4" ry="9.4"/><path d="M3 12h18"/>',
 gear:'<path d="M10 2h4l.7 2.6 2 .9 2.4-1.2 2.2 3.5-2 1.9v3.9l2 2.1-2.2 3.5-2.5-1.1-1.9 1-.7 2.9h-4l-.8-2.9-1.9-1-2.5 1.1-2.1-3.5 2-2.1V9.7l-2-1.9 2.1-3.5 2.5 1.2 1.9-.9Z"/><circle cx="12" cy="11.9" r="3.6"/>',
 next:'<path d="M5 12h14m-6.5-6.5L19 12l-6.5 6.5"/>',
 back:'<path d="M19 12H5m6.5-6.5L5 12l6.5 6.5"/>',
 home:'<path d="M7.2 5.5h9.6c2.4 0 3.4 1.8 4 4.8l1.1 6.2c.5 3.2-2.5 4.4-4.2 2.3l-2.3-2.7H8.6l-2.3 2.7c-1.7 2.1-4.7.9-4.2-2.3l1.1-6.2c.6-3 1.6-4.8 4-4.8Z"/><path d="M6 11h4M8 9v4m7-1h.1M17.4 10h.1"/>',
 library:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 saved:'<path d="M11.2 3a.9.9 0 0 1 1.6 0l2.6 5.4 5.8.8a.9.9 0 0 1 .5 1.6l-4.2 4.1 1 5.8a.9.9 0 0 1-1.3.9L12 18.8l-5.2 2.8a.9.9 0 0 1-1.3-.9l1-5.8-4.2-4.1a.9.9 0 0 1 .5-1.6l5.8-.8Z"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',play:'<path fill="currentColor" d="M6 4.6a1 1 0 0 1 1.6-.9L20 11.1a1 1 0 0 1 0 1.8L7.6 20.3a1 1 0 0 1-1.6-.9Z"/>',
 find:'<circle cx="10.6" cy="10.6" r="7.3"/><path d="m16 16 5 5"/>',
 recent:'<path d="M3 6v5h5M3 11a9 9 0 1 1 2 7M12 7v5l3 2"/>',
 pair:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1.6a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5V20M16 4.4c4 .3 4.4 6.9 0 7M18 14c3 0 4 2.6 4 5.5"/>'
}
const icon=(id,size=24,fill=false)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+paths[id]+'</svg>'
function read(key,fallback,session=false){
 try {const v=(session?sessionStorage:localStorage).getItem(key); return v==null?fallback:JSON.parse(v)} catch {return fallback}
}
function write(key,v,session=false){
 try{(session?sessionStorage:localStorage).setItem(key,JSON.stringify(v))}catch{}
}
const locale=window.GGBLocale
const currentURL=new URL(location.href)
let code=locale.get(), en=code!=='zh'
locale.remember?.(code)
function alignPath(){
 const url=new URL(location.href)
 const query=url.searchParams.has('ggbLang')||url.searchParams.has('ggbLocale')
 if(query||/^\/[a-z]{2}\//.test(url.pathname)){
  url.pathname='/'+code+'/'
  url.searchParams.delete('ggbLang')
  url.searchParams.delete('ggbLocale')
  if(url.href!==location.href)history.replaceState(history.state,'',url)
 }
}
alignPath()
// A restored language path may differ from the HTML originally fetched.
const statsScript=document.querySelector('script[data-page="lobby"]')
if(statsScript&&location.pathname==='/'+code+'/')statsScript.dataset.route='/'+code+'/'
const tr=(zh,english,params)=>en?GGBCopy(code,english,params):zh
const translations=new WeakMap()
const loc=pair=>translations.get(pair)?.[code]??tr(pair[0],pair[1])
// Preserve the source strings, so old names still work in search and in
// saved lists. The catalog and guide pages share stable IDs in every locale.
for(const [language,entries] of Object.entries(window.GGBLibrary||{})){
 for(const [id,entry] of Object.entries(entries)){
  const g=games[id]
  if(!g)continue
  for(const field of ['name','sub','genre','hook','pitch']){
   if(entry[field]==null)continue
   const pair=g[field]
   if(!translations.has(pair))translations.set(pair,{})
   translations.get(pair)[language]=entry[field]
  }
  const keys=[entry.name,entry.sub,entry.genre,...g.tags.map(k=>GGBCopy(language,genres[k][1]))]
  for(const [mode,key] of [[SOLO,'Solo'],[LOCAL,'Shared'],[LOCAL,'One screen'],[ONLINE,'Online']]){
   if(g.mode&mode)keys.push(GGBCopy(language,key))
  }
  if(g.style)keys.push(GGBCopy(language,{coop:'Co-op',versus:'Versus',party:'Party'}[g.style]))
  if(fits(g,LOCAL,2)||fits(g,ONLINE,2))keys.push(GGBCopy(language,'2 players'))
  g.shortIndex+='|'+normalize(keys.join('|'))
  g.index+='|'+normalize([...keys,entry.hook,entry.pitch].join('|'))
 }
}
const guideHref=(id='',topic='')=>{
 if(code==='zh'||code==='en')return (code==='zh'?'/':'/en/')+(topic?topic+'/':'guides/'+(id?id+'/':''))
 return '/'+code+'/guides/'+(id?'?game='+id:topic?'?topic='+topic:'')
}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const routeKey='ggb.app.back.v1', savedKey='ggb.bookmarks.v1', recentKey='ggb.app.recent.v1'
const valid=id=>Object.hasOwn(games,id)
const entries=key=>{const v=read(key,[]);return Array.isArray(v)?unique(v.filter(id=>typeof id==='string'&&valid(id))):[]}
const fav=new Set(entries(savedKey))
let recent=entries(recentKey),calm=!!read('ggb.app.calm',false),fx=!!read('ggb.app.sound',false)
let nickname=read('ggb.lobby.nickname','')
if(typeof nickname!=='string')nickname=''
const navItems=[['home','home','发现','Discover'],['together','pair','一起玩','Together'],['library','library','游戏库','Library'],['me','me','我的','Me']]
const initial=page=>({page,mode:page==='together'?LOCAL:0,genre:'',style:'',players:0,query:'',sort:'default',tab:'saved',feature:0})
let state=initial('home'),noticeTimer,opener,dialog=''
const root=$('app'),sheet=$('overlay')
const analytics=()=>document.getElementById('ggb-stats-choice')?.shadowRoot
const count=n=>tr(n+' 款游戏',n===1?'{n} game':'{n} games',{n})
const nav=()=>`<nav class="tabs" aria-label="${tr('主导航','Main')}">${navItems.map(([p,i,cn,us])=>`<button data-go="${p}" aria-current="${state.page===p?'page':'false'}">${icon(i,23)}<span>${tr(cn,us)}</span></button>`).join('')}</nav>`
const action=(k,i,label,c='round')=>`<button class="${c}" data-act="${k}" aria-label="${esc(label)}">${icon(i,21)}</button>`
const brand=()=>`<a href="/${code}/" class="brand" data-go="home" aria-label="Good Game Boy"><img src="/ggb.svg" width="80" height="26" alt="GGB"></a>`
const searchField=()=>`<label class="search">${icon('find',19)}<input type="search" id="query" aria-label="${tr('搜游戏名或玩法','Search games and genres')}" placeholder="${tr('搜游戏名或玩法','Games or genres')}" autocomplete="off" enterkeyhint="search" maxlength="64" value="${esc(state.query)}"></label>`
function header(){
 const search=state.page==='library'?searchField():`<button data-act="search" class="search quick">${icon('find',18)}${tr('搜游戏或玩法','Search games')}</button>`
 const language=`<button class="lang" data-act="lang" aria-haspopup="dialog" aria-label="${tr('界面语言','Language')} · ${locale.names[code]}">${icon('globe',17)}${({zh:'中文',ja:'日本語',ko:'한국어'})[code]||code.toUpperCase()}</button>`
 return `<header class="topbar">${brand()}${nav()}<div class="tools">${search}${language}${state.page==='me'?action('options','gear',tr('设置','Settings')):''}</div></header>`
}

const fullName=g=>loc(g.name)+(loc(g.sub)?' · '+loc(g.sub):'')
function urlFor(g){
 const hint=state.mode===SOLO?'solo':state.mode===ONLINE?'online':''
 const entry=g.mini?'/fun/?game='+g.art+'&'+(hint?'mode='+hint+'&':''):'/'+g.id+'/?'
 if(g.id==='doudizhu'||g.id==='mahjong'||g.id==='eighty')return entry+locale.gameQuery(g.id,code)+(hint?'&mode='+hint:'')
 if(g.id==='bay-tycoon'||g.id==='prism'){
  const kind=hint||(state.mode===LOCAL?'local':'')
  return entry+locale.gameQuery(g.id,code)+(kind?'&mode='+kind:'')+(kind==='local'&&state.players>=2&&state.players<=(g.id==='prism'?10:6)?'&players='+state.players:'')
 }
 return entry+locale.gameQuery(g.id,code)
}
const roomPath=panel=>'/fun/?ggbLang='+code+(panel?'&panel='+panel:'')
const miniImages=new Map()
function art(g){
 if(g.novel)return '/letters/art/'+g.art+'.webp'
 if(!g.mini)return '/covers/'+locale.legacyCode(code)+'/'+g.id+'.webp'+(g.id==='prism'?'?v=3':'')
 if(!miniImages.has(g.art))miniImages.set(g.art,funArt(g.art))
 return miniImages.get(g.art)
}
function image(g,priority=false){
 return `<img src="${art(g)}" alt="" width="${g.mini?400:480}" height="${g.mini?300:600}" decoding="async" loading="${priority?'eager':'lazy'}" draggable="false">`
}
const shortLabels={
 undertow:['海洋生存','Ocean survival'],emberblade:['横版动作','Action'],eclipsefall:['魂系动作','Action RPG'],eclipsefall2:['地牢探索','Dungeons'],
 volt24:['算式卡牌','Math & cards'],'moon-brew':['种植经营','Garden sim'],'iron-vow':['格斗对决','Duels'],'echo-twelve':['时间解谜','Time puzzles'],'canal-guilds':['商路桌游','Trading'],
 'zero-hour':['双人解谜','Co-op puzzles'],godslayer:['动作肉鸽','Roguelite'],saltbound:['卡组构筑','Deckbuilder'],frostfire:['生存建造','Survival'],
 'ashen-couriers':['双人合作','Co-op'],lastlight:['手绘塔防','Defense'],tideport:['出海钓鱼','Fishing']
}
const shortGenre=g=>loc(shortLabels[g.id]||g.genre)
const titleForMode=mode=>({0:tr('全部','All'),1:tr('单人','Solo'),2:tr('联机','Online'),4:tr('同屏','Shared')})[mode]
function modeLabel(g){
 const modes=[]
 if(g.mode&SOLO)modes.push(g.id==='twin-comets'?tr('僚机陪练','AI wingman'):tr('单人','Solo'))
 if(g.mode&LOCAL)modes.push(['zero-hour','ravenhold'].includes(g.id)?tr('同机轮流','Pass & play'):tr('同屏','Shared'))
 if(g.mode&ONLINE)modes.push(tr('联机','Online'))
 return modes.join(' / ')
}
const seats=(g,m)=>groupLabel(g,m)+tr(' 人',' players')
const star=g=>`<button class="star" data-star="${g.id}" aria-label="${tr('收藏','Save')} ${esc(loc(g.name))}" aria-pressed="${fav.has(g.id)}">${icon('saved',20)}</button>`
const launchAttrs=(g,origin)=>`data-launch="${g.id}" href="${esc(urlFor(g))}" data-source="${origin}" aria-label="${tr('开始游戏','Play')} ${esc(fullName(g))}"`
const play=(g,origin)=>`<a ${launchAttrs(g,origin)} class="play">${icon('play',15)}</a>`
const heading=(title,right='')=>`<div class="section-head"><h2>${title}</h2>${right}</div>`
const more=(action,label)=>`<button class="more" data-act="${action}">${label}${icon('arrow',15)}</button>`
function poster(id,origin){
 const g=games[id],label=esc(fullName(g))
 return `<button class="poster" data-game="${id}" data-source="${origin}" aria-label="${label}">
  <span class="cover">${image(g,true)}${g.novel||g.mini?'<b>'+label+'</b>':''}</span><span>${shortGenre(g)}</span></button>`
}
function gameRow(id,origin){
 const g=games[id],label=esc(fullName(g)),group=state.page==='together'
 const desc=group?seats(g,state.mode)+' · '+(g.style==='coop'?tr('合作','Co-op'):g.style==='party'?tr('聚会','Party'):tr('对战','Versus')):origin==='new'?shortGenre(g):shortGenre(g).split(' · ')[0]+' · '+modeLabel(g)
 return `<article class="game-row" data-id="${id}">
  <button class="show" data-game="${id}" data-source="${origin}" aria-label="${label}"><span class="thumb${g.mini?' mini':''}">${image(g)}</span>
  <span class="caption"><strong>${label}</strong><small>${desc}</small></span></button>${origin==='new'?'':star(g)}${play(g,origin)}</article>`
}
const gameRows=(ids,origin)=>`<div class="rows">${ids.map(id=>gameRow(id,origin)).join('')}</div>`
function hero(){
 const i=state.feature,[id,path,zh,us]=features[i],g=games[id]
 return `<section class="hero scene-${id}" aria-label="${tr('主打游戏','Spotlight')}">
   <img src="${path}" class="scene" fetchpriority="high" alt="" draggable="false">
   <button class="feature-info" data-game="${id}" data-source="hero" aria-label="${esc(fullName(g))} · ${tr('详情','Details')}">
   <span class="kicker">${tr('主打游戏','SPOTLIGHT')}</span>
   <span class="wordmark">${loc(g.name)}</span><span class="feature-meta">${tr(zh,us)}</span></button>
   <a class="primary" ${launchAttrs(g,'hero')}>${icon('play',16)}${tr('立即玩','Play now')}</a>
   <div class="steps">${features.map(([k],n)=>`<button aria-label="${esc(loc(games[k].name))}" data-feature="${n}" aria-pressed="${i===n}"><i></i></button>`).join('')}</div>
  </section>`
}
function editor(){
 const picks=featuredCovers(state.feature)
 return `<section class="editor">${heading(tr('GGB 精选','GGB picks'))}<div class="posters">${picks.map(id=>poster(id,'editor')).join('')}</div></section>`
}
function continueRow(){
 if(!recent.length)return ''
 return `<section class="recent">${heading(tr('最近玩过','Recently played'),more('recent',tr('全部记录','History')))}<div class="history">${recent.slice(0,3).map(id=>{
  const g=games[id]
  return `<a class="resume" ${launchAttrs(g,'recent')}><span class="resume-art${g.mini?' mini':''}">${image(g,true)}<i>${icon('play',11)}</i></span><b>${loc(g.name)}</b></a>`
 }).join('')}</div></section>`
}
const cup=()=>`<a class="more cup" href="${esc(roomPath('cup'))}">${icon('cup',16)}${tr('好友淘汰赛','Knockout cup')}${icon('arrow',14)}</a>`
function friends(){
 const entry=(mode,i,title,sub)=>`<button data-friends="${mode}">${icon(i,25)}<span><b>${title}</b><small>${sub}</small></span>${icon('arrow',15)}</button>`
 return `<section class="social">${heading(tr('和朋友玩','Play together'),cup())}<div class="choices">${entry(LOCAL,'couch',tr('同屏玩','One screen'),tr('共用一台设备','Share a device'))}${entry(ONLINE,'wifi',tr('远程联机','Online'),tr('各用一台设备','Separate devices'))}</div></section>`
}
const roomRanges=[[32000, "ggb-playroom"], [41000, "ggb-duet"], [49000, "ggb-volt24"], [56000, "ggb-prism"], [62000, "ggb-harbor-estates"], [68000, "ggb-mahjong"], [74000, "ggb-doudizhu"], [80000, "ggb-eighty"], [85000, "ggb-canal-rooms"], [90000, "iron-vow-rainfall"], [93000, "rushline-ggb"], [95000, "tonight-by-the-bay"], [100000, "cloud-couriers-duo"]]
function playroomFeature(){
 const pairs=lineup.filter(([k,c])=>c!==1&&k!=='pin').length
 return `<div class="play-invite">
 <a class="play-pack" href="${esc(roomPath())}" aria-label="${tr('双人小游戏合集','Two-player collection')}">
   <img src="${funArt('banner')}" alt=""><div><strong>${tr('双人小游戏','Two-player games')}</strong>
   <span>${tr(pairs+' 款 · 同屏 / 联机','{n} · Local & online',{n:pairs})}</span></div>
 </a>
 <button class="room-key" data-act="room">${icon('code',26)}<span>${tr('加入房间','Join room')}<small>${tr('5 位数字','5 digits')}</small></span></button>
 </div>`
}
// A full room may still accept its original players. Read the same browser
// records as the games, without copying any private key into the invitation.
// This only changes the button. The room service still authenticates the seat.
function hasRoomSeat(game,code){
 if(typeof code!=='string'||!/^[1-9]\d{4}$/.test(code))return false
 const now=Date.now()
 const key32=k=>typeof k==='string'&&/^[a-f0-9]{32}$/.test(k)
 const key48=k=>typeof k==='string'&&/^[a-f0-9]{48}$/.test(k)
 const paired=s=>[0,1].includes(s.side)&&typeof s.key==='string'&&s.key.length>0
 const matches=(name,test,local=name)=>[read(name,null,true),read(local,null)].some(s=>s?.code===code&&test(s))
 if(game.startsWith('fun-')){
  const seat=read('ggb.fun.seat.'+code,null)
  return seat?.code===code&&seat.game===game.slice(4)&&typeof seat.host==='boolean'&&seat.expires>now&&key32(seat.key)
 }
 switch(game){
  case 'volt24':{
   const active=read('ggb.volt24.v1.active',null)
   return active?.code===code&&!active.speed&&active.until>now&&key32(read('ggb.volt24.v1.seat',null))
  }
  case 'prism':
   try{return key32(localStorage.getItem('prism.token'+code))}catch{return false}
  case 'eighty':return key48(read('ggb.80.seat.'+code,null))
  case 'bay-tycoon':return matches('ggb.harbor.room.v1',s=>key48(s.token))
  case 'mahjong':return matches('ggb.mj.seat.1',s=>key48(s.token))
  case 'doudizhu':{
   // An explicit guest wallet belongs to this tab, even when the main wallet is playing elsewhere.
   const name='ggb.ddz.online.v1',guest=read(name,null,true)
   const wallet=key48(guest?.token)?guest:read(name,null)
   return wallet?.code===code&&key48(wallet.token)
  }
  case 'canal-guilds':return matches('ggb.cg.active',s=>s.transport==='canal-tables-v1'&&now-s.saved<86400000&&s.auth?.code===code&&key32(s.auth.key),'ggb.cg.lastRoom')
  case 'bay':return matches('bay.us.v1.activeRoom',s=>s.expires>now&&key32(s.key),'bay.us.v1.net')
  case 'eclipsefall2':return matches('ggb.eclipsefall2.pair.1',s=>paired(s)&&s.key.length===36&&now-s.time<21600000)
  case 'twin-comets':case 'ravenhold':case 'zero-hour':return matches('ggb.duet.'+game+'.seat',paired)
  case 'rushline':return matches('rush.match',s=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s.key)&&Number.isSafeInteger(s.round)&&s.round>0)
  case 'ashen-couriers':return matches('cc3-seat',s=>key32(s.key))
  case 'classic':return matches('cc2-flight',s=>key32(s.key))
  case 'iron-vow':return matches('ggb.iron-vow.seat',s=>[0,1].includes(s.side)&&typeof s.key==='string'&&s.key.length>=16&&s.expires>now)
  default:return false
 }
}
function roomDialog(){
 const siteLanguage=code
 const head=tr('加入房间','Join room')
 const prompt=tr('输入 5 位房间码，加入或返回原房间','Enter 5 digits to join or rejoin')
 modal('room',head,`<section class="inside check-room">${dialogHeading(head)}
 <div class="room-result" id="match-room" role="status" aria-live="polite" aria-atomic="true"></div>
 <input id="room-input" aria-label="${prompt}" autocomplete="off" inputmode="numeric" type="text" pattern="[0-9]{5}" maxlength="5" placeholder="• • • • •" enterkeyhint="done" autofocus></section>`)
 const field=$('room-input'),result=$('match-room'),title=sheet.querySelector('h2')
 const last=read('ggb.fun.lastRoom','')
 const recentSeat=typeof last==='string'&&/^\d{5}$/.test(last)&&read('ggb.fun.seat.'+last,null)
 const recentGame=recentSeat&&games['fun-'+recentSeat.game]
 if(recentGame?.mini&&hasRoomSeat(recentGame.id,last)){
  const resume=document.createElement('button')
  resume.className='room-last'
  resume.textContent=tr('上次房间 · ','Last room · ')+loc(recentGame.name)+' · '+last
  resume.onclick=()=>{field.value=last;check()}
  field.after(resume)
 }
 let controller,serial=0
 const alive=token=>token===serial&&dialog==='room'&&field.isConnected

 // The keyboard can shrink and pan the visual viewport without resizing the page.
 const view=window.visualViewport
 function fitRoom(){
  if(!field.isConnected)return
  const height=view?.height||innerHeight
  sheet.style.setProperty('--room-top',(view?.offsetTop||0)+'px')
  sheet.style.setProperty('--room-height',height+'px')
  sheet.toggleAttribute('data-compact',height<300)
 }
 fitRoom()
 view?.addEventListener('resize',fitRoom)
 view?.addEventListener('scroll',fitRoom)
 window.addEventListener('resize',fitRoom)
 sheet.addEventListener('close',()=>{
  serial++;controller?.abort()
  view?.removeEventListener('resize',fitRoom)
  view?.removeEventListener('scroll',fitRoom)
  window.removeEventListener('resize',fitRoom)
  if(dialog!=='room'){
   sheet.style.removeProperty('--room-top')
   sheet.style.removeProperty('--room-height')
   sheet.removeAttribute('data-compact')
  }
 },{once:true})

 function report(text,retry=false,status='error'){
  title.textContent=head
  field.hidden=false
  result.dataset.state=status
  result.innerHTML=`<span>${esc(text)}</span>`
  if(status==='typing'){
   const count=document.createElement('b')
   count.textContent=field.value.length+'/5'
   result.append(count)
  }else if(retry){
   const button=document.createElement('button')
   button.className='secondary';button.textContent=tr('重试','Retry');button.onclick=check
   result.append(button)
  }
 }
 async function check(){
  const token=++serial
  controller?.abort()
  const code=field.value=field.value.normalize('NFKC').replace(/\D/g,'').slice(0,5)
  if(code.length<5)return report(prompt,false,'typing')
  const missing=tr('没找到房间，请核对房间码','Room not found. Check the code.')
  if(code[0]==='0'){report(missing);return}
  const [,service]=roomRanges.find(([limit])=>Number(code)<limit)
  const ctrl=controller=new AbortController()
  const timer=setTimeout(()=>ctrl.abort(),8500)
  report(tr('正在查找房间…','Looking up room…'),false,'loading')
  try{
   const res=await fetch('https://'+service+'.glitteringlatch32.chatgpt.site/api/lookup',{
    method:'POST',headers:{'Content-Type':'text/plain'},body:code,credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal,cache:'no-store'
   })
   if(!alive(token))return
   if(res.status===429)return report(tr('查找太频繁，请稍后再试。','Too many attempts. Try again in a minute.'),true)
   if(res.status===404)return report(missing,true)
   if(!res.ok)throw Error()
   const data=await res.json()
   if(!alive(token))return
   const playroom=service==='ggb-playroom'
   const key=playroom?'fun-'+String(data.game).replace(/^fun-/,''):data.game
   const classic=key==='classic',bay=key==='bay'&&service==='tonight-by-the-bay'&&/^\/harbor-[a-z0-9]+\/$/.test(data.path)
   const game=classic?'ashen-couriers':key,g=valid(game)?games[game]:null
   if(!bay&&(!g||!(g.mode&ONLINE)||!!g.mini!==playroom))return report(missing)
   const returning=hasRoomSeat(key,code)
   const closed=data.closed&&!returning
   const name=bay?tr('下一关，还是你','Tonight by the Bay'):classic?tr('灰烬信使 · 经典版','Ashen Couriers · Classic'):fullName(g)
   const path=bay?data.path:classic?'/ashen-couriers/classic.html':g.mini?'/fun/':'/'+game+'/'
   const url=path+'?'+locale.gameQuery(game,siteLanguage)+(g?.mini?'&game='+g.art:'')
   const direct=g?.mini||['ashen-couriers','eclipsefall2','iron-vow','ravenhold','twin-comets','zero-hour'].includes(game)
   field.blur()
   field.hidden=true
   title.textContent=closed?tr('暂时无法加入','Room unavailable'):returning?tr('可返回房间','Welcome back'):tr('已找到房间','Room found')
   result.dataset.state='found'
   result.innerHTML=`<div class="room-found">${bay?icon('pair',34):image(g,true)}<div><strong>${esc(name)}</strong><span>${closed?'':icon('check',17)}${tr('房间码 ','Room code ')}${code}</span></div></div>
    ${closed?'<small>'+tr('房间已满或已开局。请用上次玩游戏的浏览器输入原码。','Room full or in progress. Rejoin from your original browser.')+'</small>':''}
    ${!closed&&direct?'<small>'+tr('直连可能暴露公网 IP，请只与信任的好友玩。','Direct play can share your IP with your friend. Play with people you trust.')+'</small>':''}
    <div class="room-actions"><button class="secondary" id="room-edit">${tr('修改房间码','Edit code')}</button>
    ${closed?'':`<button class="primary" id="room-go">${returning?tr('返回房间','Rejoin room'):tr('确认加入','Join room')}</button>`}</div>`
   $('room-edit').onclick=()=>{
    serial++
    report(tr('修改房间码后会自动查找','Edit the code to search again'),false,'typing')
    field.focus({preventScroll:true})
    field.select()
   }
   const button=$('room-go')
   if(button)button.onclick=()=>{
    if(!alive(token)||field.value!==code)return
    if(window.GGBCloud?.busy&&['eclipsefall2','volt24'].includes(game)){report(tr('正在读取云存档，请稍后重试。','Loading cloud saves. Try again shortly.'),true);return}
    button.disabled=true
    button.textContent=tr('正在加入…','Joining…')
    if(!GGBRoom.enter(key,code,url))report(tr('请允许此标签页暂存入房信息后重试。','Enable session storage to join.'),true)
   }
  }catch{
   if(alive(token))report(tr('暂时连不上房间服务，请稍后重试。','Room service unavailable. Try again shortly.'),true)
  }finally{clearTimeout(timer)}
 }
 field.addEventListener('input',check)
 field.addEventListener('paste',e=>{
  const digits=e.clipboardData?.getData('text').normalize('NFKC').replace(/\D/g,'')
  if(digits?.length>5){e.preventDefault();field.value='';check();report(tr('房间码应为 5 位数字。旧房间请让好友重新创建。','Use a 5-digit code. Ask your friend to recreate older rooms.'));return}
  if(digits?.length===5){e.preventDefault();field.value=digits;check()}
 })
 report(prompt,false,'typing')
}

function home(){
 const returning=recent.length>0
 return `<section class="discover ${returning?'returning':''}"><h1 class="sr">${tr('Good Game Boy 免费网页游戏','Good Game Boy – Free browser games')}</h1>
  ${playroomFeature()}${continueRow()}<div class="front">${hero()}${editor()}</div>${friends()}
  <section class="new">${heading(tr('最近上新','New releases'),more('newest',tr('查看全部','See all')))}${gameRows(arrivals.filter(id=>!games[id].mini).slice(0,6),'new')}</section>
  <button class="browse" data-go="library">${icon('library',18)}${tr('浏览全部 '+allIDs.length+' 款游戏','Explore all {n} games',{n:allIDs.length})}${icon('next',18)}</button></section>`
}

function segments(field,items){
 return `<div class="segments">${items.map(([v,label,i])=>`<button data-field="${field}" data-choice="${v}" aria-pressed="${state[field]===v}">${i?icon(i,19):''}${label}</button>`).join('')}</div>`
}
function select(field,label,items){
 return `<label class="drop"><select aria-label="${label}" data-select="${field}">${items.map(([val,name])=>`<option value="${val}" ${String(state[field])===String(val)?'selected':''}>${name}</option>`).join('')}</select>${icon('down',14)}</label>`
}
const resultsTitle=(n,show)=>`<div class="count"><span aria-live="polite">${count(n)}</span>${show?`<button data-act="clear">${tr('清空筛选','Reset')}${icon('close',14)}</button>`:''}</div>`
function empty(collection=false){
 const saved=state.tab==='saved'
 return `<div class="empty">${icon(!collection?'find':saved?'saved':'recent',35)}<h2>${collection?(saved?tr('还没有收藏','No favorites yet'):tr('还没有游玩记录','No games played yet')):tr('没有符合条件的游戏','No matches')}</h2>
 <p>${collection?(saved?tr('点游戏旁的星星，留着下次玩。','Tap the star to save a game for later.'):tr('打开过的游戏会出现在这里。','Games you open will appear here.')):tr('试试其他关键词或放宽筛选条件。','Try another word or fewer filters.')}</p>
 <button class="secondary" data-act="${collection?'discover':'clear'}">${collection?tr('去发现游戏','Discover games'):tr('清空筛选','Clear filters')}</button></div>`
}
function results(){
 const {page,mode,genre,style,players,sort,tab,query}=state
 if(page==='me'){
  if(tab==='awards')return awards()
  const list=tab==='saved'?[...fav].reverse():recent
  return list.length?gameRows(list,tab):empty(true)
 }
 const together=page==='together'
 const lead=together?(mode===LOCAL?sharedPicks:networkPicks):sort==='new'?arrivals:[]
 const list=findGames(unique([...lead,...libraryOrder]),mode,genre,query,style,players)
 if(sort==='name')list.sort((a,b)=>loc(games[a].name).localeCompare(loc(games[b].name),locale.tag(code)))
 return resultsTitle(list.length,genre||players||style||query||(!together&&(mode||sort!=='default')))+(list.length?gameRows(list,page):empty())
}
function library(){
 const genre=select('genre',tr('类型','Genre'),[['',tr('所有类型','All genres')],...Object.entries(genres).map(([k,v])=>[k,loc(v)])])
 const sort=select('sort',tr('排序','Order'),[['default',tr('推荐排序','Suggested')],['new',tr('新游优先','New first')],['name',tr('按名称','Name')]])
 return `<section class="catalog"><h1>${tr('游戏库','Library')}</h1>
 ${segments('mode',[0,SOLO,LOCAL,ONLINE].map(m=>[m,titleForMode(m)]))}
 <div class="filter-pair">${genre}${sort}</div><div id="results">${results()}</div></section>`
}
function together(){
 const shared=state.mode===LOCAL
 const sizes=[[0,tr('人数不限','Any group size')],...Array.from({length:shared?11:9},(_,i)=>[i+2,(i+2)+tr(' 人',' players')])]
 const types=[['',tr('全部玩法','All styles')],['coop',tr('合作','Co-op')],['versus',tr('对战','Versus')]]
 if(shared)types.push(['party',tr('传手机聚会','Pass & play')])
 const promo=shared?
  ['cup','cup',tr('好友淘汰赛','Knockout cup'),tr('2–12 人 · 随机配对，轮流对决','2–12 players · Take turns in pairs')]:
  ['join','code',tr('加入房间','Join room'),tr('输入 5 位房间码，自动查找游戏','Enter 5 digits to find the game')]
 return `<section class="catalog friends">
 <div class="page-title"><h1>${tr('一起玩','Play together')}</h1><a class="more" href="${esc(roomPath())}">${tr('双人小游戏','Two-player games')}${icon('arrow',15)}</a></div>
 ${segments('mode',[[LOCAL,tr('同屏玩','One screen'),'couch'],[ONLINE,tr('远程联机','Online'),'wifi']])}
 <a class="event" ${shared?'href="'+esc(roomPath('cup'))+'"':'data-act="room" href="#join"'}>${icon(promo[1],26)}<span><b>${promo[2]}</b><small>${promo[3]}</small></span>${icon('arrow',18)}</a>
 <div class="filter-pair">${select('players',tr('玩家人数','Players'),sizes)}${select('style',tr('合作或对战','Play style'),types)}</div>
 <div id="results">${results()}</div></section>`
}
// Read only the signed-in save slots for supported games.
function awards(){
 const progress=k=>{try{return JSON.parse((window.GGBCloud?.store||localStorage).getItem(k))}catch{return null}}
 const sun=progress('ggb.eclipsefall.1'),run=progress('eb3.record'),ocean=read('ggb.undertow.1',null)
 const ends=n=>Object.keys(read('ggb.letters.v1.'+n,null)?.ends||{}).filter(k=>/^[0-6]$/.test(k)).length
 const stats=[
  ['eclipsefall',tr('十二誓尽破','All oaths broken'),sun?.ending||sun?.ng>0?12:(Number(sun?.zone)||0)*2+(Number(sun?.stage)||0),12],
  ['emberblade',tr('踏遍五境','Five realms cleared'),run?.normal15||run?.hard15?1:0,1],
  ['undertow',tr('第一次出猎','First hunt'),ocean?.total,10],
  ['fun-pin',tr('弹球最高分','Pinball best'),read('ggb.fun.best.pin',0),0],
  ['fun-mole',tr('单人最高分','Solo best'),read('ggb.fun.best.mole',0),0],
  ['summer',tr('收集结局','Endings'),ends(0),7],['nocturne',tr('收集结局','Endings'),ends(1),7]
 ]
 const rows=stats.map(([id,title,value,goal])=>{
  const n=Math.max(0,Math.floor(Number(value)||0)),done=goal>0&&n>=goal
  return `<button class="achievement" data-game="${id}" data-source="awards">
   <span class="thumb">${image(games[id])}</span><span class="caption"><strong>${title}</strong><small>${loc(games[id].name)}</small></span>
   <span class="record ${done?'won':''}">${done?icon('cup',18):''}${goal?Math.min(n,goal)+' / '+goal:n||'–'}</span></button>`
 }).join('')
 return `<p class="device-note">${tr('根据当前存档和本机记录显示。','Based on current saves and local records.')}</p><div class="rows">${rows}</div>`
}
function me(){
 return `<section class="catalog profile">
 ${window.GGBCloud?.profile(en)||''}
 <div class="profile-card"><span class="avatar">${icon('me',38)}</span><span><h1>${esc(nickname||tr('本机玩家','Local player'))}</h1><small>${tr('大厅昵称、收藏和最近玩过仅保存在本机','Lobby name, favorites and history stay on this device')}</small></span>${action('rename','edit',tr('修改大厅昵称','Edit lobby name'))}</div>
 ${segments('tab',[['saved',tr('收藏','Favorites')],['recent',tr('最近玩过','Recent')],['awards',tr('成就','Milestones')]])}
 <div id="results">${results()}</div>
 <div class="personal-links"><a href="/emberblade/?${esc(locale.gameQuery('emberblade',code))}#board">${icon('cup',18)}${tr('烬刃排行榜','Emberblade leaderboard')}${icon('arrow',16)}</a>
 <button data-act="options">${icon('gear',18)}${tr('大厅设置','Settings')}${icon('arrow',16)}</button></div></section>`
}
const views={home,together,library,me}
addEventListener('ggb-cloud',()=>{if(state.page==='me'&&!dialog)render()})
function render(){
 document.documentElement.lang=locale.tag(code)
 document.documentElement.classList.toggle('calm',calm)
 document.title=tr('Good Game Boy 游戏大厅｜免费网页游戏、双人同屏与好友联机','Good Game Boy – Free Browser Games, Online Co-op & Local Duels')
 const links=document.querySelector('nav.explore')
 if(links){
  links.hidden=state.page==='me'
  links.setAttribute('aria-label',tr('游戏专题','Game collections'))
  const labels=[['玩法指南','Game guides'],['双人游戏','2 players'],['远程联机','Online multiplayer'],['同屏与聚会','One screen'],['魂系挑战','Soulslikes'],['无广告游戏','No ads'],['24 点与益智','Math & logic']]
  const slugs=['','2-player-games','online-multiplayer','same-screen-games','soulslike-games','no-ads-games','math-games']
  for(const [i,a] of [...links.querySelectorAll('a:not([lang])')].entries()){
   if(!labels[i])continue
   a.textContent=loc(labels[i])
   a.href=guideHref('',slugs[i])
  }
  const other=links.querySelector('a[lang],button')
  const language=document.createElement('button')
  language.type='button'
  language.setAttribute('aria-haspopup','dialog')
  language.innerHTML=icon('globe',16)+tr('界面语言','Language')
  language.onclick=languages
  other.replaceWith(language)
 }
 root.innerHTML=header()+views[state.page]()
 delete document.documentElement.dataset.localeLoading
 window.ggbRefreshConsent?.()
}
function feedback(message){
 const node=$('notice');node.textContent=message;node.className='visible'
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{node.className=''},1700)
}
function modal(type,heading,html){
 if(!dialog)opener=document.activeElement
 dialog=type
 sheet.dataset.modal=type
 sheet.setAttribute('aria-label',heading)
 sheet.innerHTML=html
 if(!sheet.open)sheet.showModal()
 document.body.classList.add('blocked')
 const first=sheet.querySelector('[autofocus]')||sheet.querySelector('button')
 if(first)first.focus({preventScroll:true})
}
function dismiss(){
 if(!dialog)return
 dialog=''
 sheet.close();sheet.replaceChildren();document.body.classList.remove('blocked')
 if(opener?.isConnected)opener.focus({preventScroll:true})
}
const closeBtn=()=>action('close','close',tr('关闭','Close'))
function detail(id,origin){
 const g=games[id]
 if(!g)return
 const tags=g.tags.map(tag=>`<button data-genre="${tag}">${loc(genres[tag])}</button>`).join('')
 const modes=[SOLO,LOCAL,ONLINE].filter(m=>g.mode&m).map(m=>{
  if(m===SOLO)return id==='twin-comets'?tr('僚机陪练','AI wingman'):titleForMode(m)
  const label=m===LOCAL&&['zero-hour','ravenhold'].includes(id)?tr('同机轮流','Pass & play'):titleForMode(m)
  return label+' '+seats(g,m)
 })
 const languageNote=!g.mini&&!g.localized&&code!=='zh'&&code!=='en'&&!/Chinese/.test(g.pitch[1])?
  `<small class="game-language">${icon('globe',15)}${tr('游戏界面为英语或中文','Game interface: English or Chinese')}</small>`:''
 const copy=g.mini||g.novel?'':`<b>${loc(g.hook)}</b>`
 modal('game',fullName(g),`<div class="inside">
 <div class="dialog-head">${closeBtn()}${star(g)}</div>
 <div class="game-detail">
 <div class="keyart${g.mini?' mini':''}">${image(g,true)}</div>
 <div class="copy"><h2>${esc(fullName(g))}</h2><span class="genre">${loc(g.genre)}</span><div class="tags">${tags}</div></div>
 </div>
 <div class="capabilities">${icon(g.mode===SOLO?'home':'pair',17)}<span>${modes.join(' · ')}</span></div>
 <div class="blurb">${copy}<p>${loc(g.pitch)}</p>${languageNote}</div>
 <div><a class="leader" href="${guideHref(id)}">${icon('info',18)}${tr('玩法与技巧','How to play')}${icon('arrow',15)}</a></div>
 ${id==='emberblade'?`<a class="leader" href="/emberblade/?${esc(locale.gameQuery('emberblade',code))}#board">${icon('cup',18)}${tr('烬刃排行榜','Emberblade leaderboard')}${icon('arrow',15)}</a>`:''}
 </div><footer><a class="primary wide" ${launchAttrs(g,origin)}>${icon('play',18)}${tr('开始游戏','Play')}</a><small class="offline" role="status">${onlineOnly(id)&&!navigator.onLine?tr('请先连接网络','Internet required'):''}</small></footer>`)
}
const toggle=(k,label,on)=>`<button class="option" data-act="${k}" role="switch" aria-checked="${on}">${label}<b></b></button>`
const dialogHeading=t=>`<div class="dialog-head"><h2>${t}</h2>${closeBtn()}</div>`
function languages(){
 const label=tr('界面语言','Language')
 const choices=Object.entries(locale.names).map(([key,name])=>
  `<button class="language-choice" data-language="${key}" lang="${locale.tag(key)}" aria-pressed="${key===code}"><span>${name}</span>${key===code?icon('check',19):''}</button>`).join('')
 modal('languages',label,`<div class="inside settings">${dialogHeading(label)}<div class="language-list">${choices}</div></div>`)
}
function chooseLanguage(key){
 if(!Object.hasOwn(locale.names,key))return
 if(key===code){locale.set(key);alignPath();dismiss();return}
 const next=new URL(location.href)
 next.pathname='/'+key+'/'
 next.searchParams.delete('ggbLang')
 next.searchParams.delete('ggbLocale')
 next.searchParams.delete('start')
 locale.set(key)
 // Retain filters and scroll position, keeping search terms out of the URL.
 history.replaceState({lobby:snapshot()},'',next)
 location.reload()
}
function options(){
 const t=tr('大厅设置','Settings')
 modal('options',t,`<div class="inside settings">${dialogHeading(t)}
 <button class="option" data-act="lang">${tr('界面语言','Language')}<strong>${locale.names[code]} ${icon('globe',18)}</strong></button>
 ${toggle('fx',tr('大厅音效','Menu sounds'),fx)}
 ${toggle('calm',tr('减少动画','Reduce motion'),calm)}
 ${analytics()?`<button class="option" data-act="privacy">${tr('游玩统计设置','Analytics settings')}${icon('arrow',16)}</button>`:''}
 <button class="option" data-act="reset">${tr('清除最近游玩记录','Clear recent games')}${icon('recent',19)}</button>
 <p>${tr('清除游玩记录会保留收藏和存档。清除浏览器的网站数据可能会丢失存档。','Clearing recent games keeps favorites and saves. Clearing browser data can erase your progress.')}</p></div>`)
}
function rename(){
 const t=tr('大厅昵称','Lobby nickname')
 modal('rename',t,`<form id="nickname" class="inside settings">${dialogHeading(t)}
 <input id="playername" aria-label="${t}" maxlength="20" placeholder="${tr('本机玩家','Local player')}" value="${esc(nickname)}">
 <p>${tr('仅在当前浏览器显示，不改变游戏内角色名和排行榜昵称。','Only shown in this browser. In-game names and leaderboards stay unchanged.')}</p>
 <button type="submit" class="primary wide">${tr('保存','Save')}</button></form>`)
 $('playername').focus({preventScroll:true})
}
function confirmClear(){
 const t=tr('清除最近游玩记录？','Clear recent games?')
 modal('reset',t,`<div class="inside settings">${dialogHeading(t)}<p>${tr('收藏、成就和游戏存档都会保留。','Favorites, milestones and game saves will stay.')}</p>
 <button class="primary wide" data-act="erase">${tr('清除记录','Clear history')}</button></div>`)
}

function syncStarButtons(){
 document.querySelectorAll('[data-star]').forEach(el=>el.setAttribute('aria-pressed',String(fav.has(el.dataset.star))))
}
function syncStorage(){
 const raw=read(savedKey,null)
 if(Array.isArray(raw)){fav.clear();entries(savedKey).forEach(id=>fav.add(id))}
 if(Array.isArray(read(recentKey,null)))recent=entries(recentKey)
 const name=read('ggb.lobby.nickname','')
 if(typeof name==='string')nickname=name
}
function setStar(id){
 if(!valid(id))return
 const add=!fav.has(id)
 if(add)fav.add(id);else fav.delete(id)
 const old=read(savedKey,[])
 const other=Array.isArray(old)?old.filter(x=>typeof x==='string'&&!valid(x)):[]
 write(savedKey,[...fav,...other])
 if(state.page==='me'&&state.tab==='saved')$('results').innerHTML=results()
 syncStarButtons()
 if(!dialog)feedback(add?tr('已加入收藏','Saved to favorites'):tr('已移出收藏','Removed from favorites'))
}
let audio
function tap(){
 if(!fx)return
 try{
  audio ||= new AudioContext()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  const at=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain()
  osc.frequency.setValueAtTime(690,at);osc.frequency.exponentialRampToValueAtTime(410,at+.055)
  gain.gain.setValueAtTime(.037,at);gain.gain.exponentialRampToValueAtTime(.0001,at+.07)
  osc.connect(gain).connect(audio.destination);osc.start();osc.stop(at+.08)
 }catch{}
}
// Keep search text off URLs. Back/forward and game return links recover the
// current list, filters and position without touching any game's save keys.
function fromHash(){
 switch(location.hash){
  case '#games':case '#library':return initial('library')
  case '#letters':return {...initial('library'),genre:'novel'}
  case '#saved':case '#me':return initial('me')
  case '#recent':return {...initial('me'),tab:'recent'}
  case '#together':case '#fun':case '#local':return initial('together')
  case '#online':return {...initial('together'),mode:ONLINE}
  case '#garden':return {...initial('library'),genre:'sim'}
  case '#dusk':return {...initial('library'),genre:'souls'}
  default:return initial('home')
 }
}
function cleanRoute(s){
 const v=initial(s.page)
 if(v.page==='library'){
  if([0,SOLO,LOCAL,ONLINE].includes(s.mode))v.mode=s.mode
  if(Object.hasOwn(genres,s.genre))v.genre=s.genre
  if(['new','name'].includes(s.sort))v.sort=s.sort
  v.query=String(s.query||'').slice(0,64)
 }
 if(v.page==='together'){
  v.mode=s.mode===ONLINE?ONLINE:LOCAL
  if(['coop','versus','party'].includes(s.style)&&!(v.mode===ONLINE&&s.style==='party'))v.style=s.style
  if(Number.isInteger(s.players)&&s.players>=2&&s.players<=(v.mode===LOCAL?12:10))v.players=s.players
 }
 if(v.page==='me'&&['saved','recent','awards'].includes(s.tab))v.tab=s.tab
 return v
}
function snapshot(){return {...state,scroll:window.scrollY}}
function routeURL(){
 let hash={home:'',library:'#games',together:state.mode===LOCAL?'#together':'#online',me:'#me'}[state.page]
 if(state.page==='library'&&state.genre==='novel')hash='#letters'
 if(state.page==='me')hash=state.tab==='saved'?'#saved':state.tab==='recent'?'#recent':'#me'
 return location.pathname+location.search+hash
}
function mark(push=false){
 try{history[push?'pushState':'replaceState']({lobby:snapshot(),ggbPicked:locale.manual?.()},'',routeURL())}catch{}
}
function go(page,patch={},replace=false){
 if(!Object.hasOwn(views,page))return
 if(dialog)dismiss()
 if(!replace)mark()
 const last=state.page
 state={...initial(page),...patch}
 render()
 window.scrollTo(0,0)
 mark(!replace&&last!==page)
}
function restore(s){
 if(dialog)dismiss()
 if(['#board','#ranking'].includes(location.hash)){location.replace('/emberblade/'+location.search+location.hash);return}
 state=s&&Object.hasOwn(views,s.page)?cleanRoute(s):fromHash()
 render()
 window.scrollTo(0,s&&state.page!=='home'?Math.max(0,Number(s.scroll)||0):0)
 mark()
}
function rememberLaunch(id){
 recent=[id,...recent.filter(x=>x!==id)].slice(0,22)
 write(recentKey,recent)
 write(routeKey,snapshot(),true);mark()
}
function wipeRoute(){try{sessionStorage.removeItem(routeKey)}catch{}}
window.ggbBack=()=>{
 if(dialog){dismiss();return true}
 if(state.page!=='home'){go('home',{},true);return true}
 return false
}
function swapSection(selector,html,focus){
 const active=document.activeElement
 const keepFocus=active?.matches(':focus-visible')
 root.querySelector(selector).outerHTML=html
 if(keepFocus&&focus)root.querySelector(focus)?.focus({preventScroll:true})
}
function showFeature(n){
 state.feature=(n+features.length)%features.length
 swapSection('.hero',hero(),'[data-feature="'+state.feature+'"]')
 swapSection('.editor',editor())
 mark()
}
let down=null
root.addEventListener('touchstart',e=>{
 down=e.touches.length===1&&e.target.closest('.hero')?e.touches[0]:null
},{passive:true})
root.addEventListener('touchend',e=>{
 if(!down)return
 const dx=e.changedTouches[0].clientX-down.clientX,dy=e.changedTouches[0].clientY-down.clientY
 down=null
 if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.7){
  if(e.cancelable)e.preventDefault()
  showFeature(state.feature+(dx<0?1:-1))
 }
},{passive:false})
root.addEventListener('touchcancel',()=>{down=null},{passive:true})
function updateResults(){ $('results').innerHTML=results();mark() }
root.addEventListener('input',e=>{
 if(e.target.id!=='query')return
 state.query=e.target.value
 updateResults()
})
root.addEventListener('change',e=>{
 const key=e.target.dataset.select
 if(!key)return
 state[key]=key==='players'?Number(e.target.value):e.target.value
 updateResults()
})
sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
sheet.addEventListener('click',e=>{
 if(e.target!==sheet)return
 const r=sheet.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
})
sheet.addEventListener('submit',e=>{
 e.preventDefault()
 if(dialog!=='rename')return
 nickname=$('playername').value.trim().slice(0,20)
 write('ggb.lobby.nickname',nickname);dismiss();render()
})
document.addEventListener('click',e=>{
 const target=e.target.closest('button,a')
 if(!target||(!root.contains(target)&&!sheet.contains(target)))return
 const d=target.dataset
 if(target.tagName==='A'&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return
 if(d.launch){
  if(window.GGBCloud?.busy&&['eclipsefall','emberblade','eclipsefall2','volt24'].includes(d.launch)){
   e.preventDefault();feedback(tr('正在读取存档，请稍候','Loading saves. Please wait.'));return
  }
  if(!navigator.onLine&&onlineOnly(d.launch)){
   e.preventDefault()
   if(dialog)sheet.querySelector('.offline').textContent=tr('请先连接网络','Internet required')
   else feedback(tr('请先连接网络','Internet required'))
   return
  }
  rememberLaunch(d.launch)
  window.ggbLobbyLaunch?.(d.launch,d.source)
  return
 }
 if(d.act!=='fx')tap()
 if(d.language){chooseLanguage(d.language);return}
 if(d.go){e.preventDefault();go(d.go);return}
 if(d.game){detail(d.game,d.source);return}
 if(d.star){setStar(d.star);return}
 if(d.friends){go('together',{mode:Number(d.friends)});return}
 if(d.genre){go('library',{genre:d.genre});return}
 if(d.feature!==undefined){showFeature(Number(d.feature));return}
 if(d.field){
  const v=d.field==='mode'?Number(d.choice):d.choice
  if(state[d.field]===v)return
  state[d.field]=v
  if(state.page==='together'){state.players=0;state.style=''}
  const focus=target.matches(':focus-visible')
  render();mark()
  if(focus)root.querySelector('[data-field="'+d.field+'"][aria-pressed="true"]')?.focus({preventScroll:true})
  return
 }
 switch(d.act){
  case 'room':e.preventDefault();roomDialog();break
  case 'discover':go('home');break
  case 'search':go('library');$('query').focus({preventScroll:true});break
  case 'recent':go('me',{tab:'recent'});break
  case 'newest':go('library',{sort:'new'});break
  case 'clear':go(state.page,{mode:state.page==='together'?state.mode:0},true);break
  case 'close':e.preventDefault();dismiss();break
  case 'options':options();break
  case 'rename':rename();break
  case 'privacy':dismiss();analytics()?.querySelector('.prefs')?.click();break
  case 'lang':e.preventDefault();languages();break
  case 'calm':calm=!calm;write('ggb.app.calm',calm);document.documentElement.classList.toggle('calm',calm);target.setAttribute('aria-checked',String(calm));break
  case 'fx':fx=!fx;write('ggb.app.sound',fx);target.setAttribute('aria-checked',String(fx));tap();break
  case 'reset':confirmClear();break
  case 'erase':recent=[];write(recentKey,[]);dismiss();render();feedback(tr('已清除记录','History cleared'));break
 }
})
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dialog&&e.target.id!=='query')window.ggbBack()
})
addEventListener('storage',e=>{
 if(e.key===locale.key||e.key===locale.choice){if(!dialog){syncLanguage();render()}return}
 if(![null,recentKey,savedKey,'ggb.lobby.nickname'].includes(e.key))return
 syncStorage()
 if(dialog)syncStarButtons()
 else if(state.page==='me'||state.page==='home')render()
 else syncStarButtons()
})
function syncLanguage(){
 code=locale.manual?.()||locale.get()
 en=code!=='zh'
 alignPath()
}
addEventListener('pageshow',e=>{
 if(!e.persisted)return
 wipeRoute();syncStorage();syncLanguage()
 restore(snapshot())
})
addEventListener('popstate',e=>{syncStorage();syncLanguage();restore(e.state?.lobby)})
if('scrollRestoration' in history)history.scrollRestoration='manual'
const resume=read(routeKey,null,true)
wipeRoute()
const fresh=currentURL.searchParams.get('start')==='1'
restore(fresh?null:history.state?.lobby||(!location.hash&&resume))

if(currentURL.hash==='#join'){history.replaceState(history.state,'',location.pathname+location.search);roomDialog()}
