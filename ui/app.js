'use strict'
const $=id=>document.getElementById(id)
const paths={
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
const pref='ggb.language.v1'
const currentURL=new URL(location.href)
function preferredLanguage(){
 const override=currentURL.searchParams.get('ggbLang')
 if(['zh','en'].includes(override))return override
 for(const storage of ['localStorage','sessionStorage']){
  try{const lang=window[storage].getItem(pref);if(['zh','en'].includes(lang))return lang}catch{}
 }
 return navigator.language.toLowerCase().startsWith('en')?'en':'zh'
}
let en=preferredLanguage()==='en'
function rememberLanguage(){
 for(const storage of ['localStorage','sessionStorage']){
  try{window[storage].setItem(pref,en?'en':'zh');return}catch{}
 }
}
if(currentURL.searchParams.has('ggbLang')){
 currentURL.searchParams.delete('ggbLang')
 history.replaceState(history.state,'',currentURL)
}
const tr=(a,b)=>en?b:a
const loc=pair=>pair[en?1:0]
const nav=active=>'<nav>'+[['home','发现','Discover'],['library','游戏库','Library'],['saved','收藏','Saved']].map(([k,a,b])=>'<button data-go="'+k+'" aria-current="'+(k===active?'page':'false')+'">'+icon(k,24,k==='saved'&&active===k)+'<span>'+tr(a,b)+'</span></button>').join('')+'</nav>'
const round=(action,id,label)=>'<button class="round" data-act="'+action+'" aria-label="'+label+'">'+icon(id,22)+'</button>'
function controls(){return '<div class="controls"><button data-act="lang" class="language" aria-label="'+tr('Switch to English','切换至中文')+'">'+icon('globe',17)+tr('EN','中文')+'</button>'+round('options','gear',tr('设置','Settings'))+'</div>'}
function home(){
 return '<section class="choose"><header><img class="logo" src="ggb.svg" alt="Good Game Boy">'+controls()+'</header>'+
 '<h1>'+tr('你是哪种玩家','What’s your play style')+'<em>?</em></h1>'+
 '<section class="doors">'+Object.entries(rooms).map(([key,r])=>'<button data-go="'+key+'" class="door '+key+'"><img src="'+(key==='letters'?'/letters/art/0cover.webp':key==='fun'?funArt('banner'):'ui/'+key+'.webp')+'" alt="" draggable="false"><div class="identity"><b>'+loc(r.name)+'</b><span>'+loc([r.sub,r.name[0]])+'</span></div><i>'+icon("next",20)+'</i></button>').join('')+'</section></section>'+nav("home")
}
const routeKey='ggb.app.back.v1', savedKey='ggb.bookmarks.v1', recentKey='ggb.app.recent.v1'
const valid = id=>Object.hasOwnProperty.call(games,id)
const entries = key=>{const v=read(key,[]);return Array.isArray(v)?v.filter(valid):[]}
const fav = new Set(entries(savedKey))
function syncBookmarks(){
 const stored=read(savedKey,null)
 if(!Array.isArray(stored))return
 fav.clear()
 for(const id of stored)if(valid(id))fav.add(id)
 if(page==='saved')$('results').innerHTML=results()
 document.querySelectorAll('[data-star]').forEach(el=>el.setAttribute('aria-pressed',String(fav.has(el.dataset.star))))
}
addEventListener('storage',event=>{
 if(event.key===savedKey)syncBookmarks()
 if(event.key===recentKey){recent=entries(recentKey);if(page==='library'&&filter===3)$('results').innerHTML=results()}
})
let recent=entries(recentKey),calm=read('ggb.app.calm',false),fx=read('ggb.app.sound',false)
let page='home',query='',filter=0,dialog='',selected='',origin=null,animating=false,timer=0
const imgURL=id=>games[id]?.novel?'/letters/art/'+games[id].art+'.webp':games[id]?.mini?funArt(games[id].art):'covers/'+tr('zh','en')+'/'+id+'.webp'
const fullName=g=>loc(g.name)+(loc(g.sub)?' · '+loc(g.sub):'')
const listOf=r=>rooms[r].groups.flatMap(group=>group[2].split(' '))
const header=label=>'<header>'+round('back','back',tr('返回','Back'))+'<h1>'+label+'</h1>'+controls()+'</header>'
const star=g=>'<button data-star="'+g.id+'" aria-label="'+tr('收藏','Save')+' '+loc(g.name)+'" class="star" aria-pressed="'+fav.has(g.id)+'">'+icon('saved',19,true)+'</button>'
function tile(id){
 const g=games[id]
 return '<article data-id="'+id+'"><button class="tile" data-game="'+id+'" aria-label="'+fullName(g)+'"><div class="poster"><img decoding="async" alt="'+fullName(g)+'" src="'+imgURL(id)+'" width="480" height="600">'+(g.novel?'<b class="story-title">'+loc(g.name)+'</b>':'')+'</div><p>'+loc(g.hook)+'</p></button>'+star(g)+'</article>'
}
const grid=ids=>'<div class="grid">'+ids.map(tile).join('')+'</div>'
const section=(title,ids)=>'<section class="row"><h2>'+title+'</h2>'+grid(ids)+'</section>'
function shelf(key){
 const r=rooms[key]
 return '<section class="shelf"><div class="banner '+key+'"><img src="'+(key==='letters'?'/letters/art/0cover.webp':key==='fun'?funArt('banner'):'ui/'+key+'.webp')+'" alt="">'+
 round('back','back',tr('返回','Back'))+'<h1 class="identity"><b>'+loc(r.name)+'</b><span>'+loc([r.sub,r.name[0]])+'</span></h1></div>'+
 r.groups.map(([cn,us,ids])=>section(tr(cn,us),ids.split(' '))).join('')+
 '<button class="other" data-go="home">'+icon('library',19)+tr('切换玩家类型','Choose another style')+'</button></section>'+nav('home')
}
const empty=(label,text)=>'<div class="empty"><span>'+icon(page==='saved'?'saved':'find',33)+'</span><strong>'+label+'</strong><p>'+text+'</p><button class="other" data-go="home">'+tr('发现游戏','Discover games')+icon('next',18)+'</button></div>'
function collection(){
 const mine=page==='saved'
 return '<section class="collection">'+header(mine?tr('收藏','Saved'):tr('游戏库','Library'))+
 (mine?'':'<label class="search">'+icon("find",20)+'<input id="query" type="search" maxlength="42" autocomplete="off" placeholder="'+tr('搜索游戏名或玩法','Find a game or genre')+'"></label>'+
 '<div class="filters">'+[tr('全部','All'),tr('单机','Solo'),tr('联机','Online'),tr('最近玩过','Recent')].map((x,i)=>'<button data-filter="'+i+'" aria-pressed="'+(filter===i)+'">'+x+'</button>').join('')+'</div>')+
 '<div id="results">'+results()+'</div></section>'+nav(page)
}
function results(){
 if(page==='saved')return fav.size?grid([...fav].reverse()):empty(tr('还没有收藏','No saved games yet'),tr('点封面右上角的星星，把游戏留在这里。','Tap a star on any cover to keep it here.'))
 const q=query.trim().toLowerCase().replace(/\s/g,'')
 const ids=(filter===3?recent:Object.keys(games)).filter(id=>{
  const g=games[id]
  return (filter===0||filter===3||(g.mode&filter))&&(!q||[id,...g.name,...g.sub,...g.genre,...g.hook,...g.pitch].join(' ').toLowerCase().replace(/\s/g,'').includes(q))
 })
 return ids.length?grid(ids):filter===3&&!q?empty(tr('还没有游玩记录','No games played yet'),tr('开一局，回来就能在这里找到它。','Start a game to see it here.')):empty(tr('没找到这款游戏','No matches'),tr('试试中文名、英文名或其他筛选条件。','Try a title, genre or another filter.'))
}
function feedback(message){
 const node=$('notice')
 node.textContent=message;node.className='visible'
 clearTimeout(timer);timer=setTimeout(()=>{node.className=''},1600)
}
function setStar(id){
 const added=!fav.has(id)
 if(added)fav.add(id);else fav.delete(id)
 const existing=read(savedKey,[])
 const other=Array.isArray(existing)?existing.filter(id=>typeof id==='string'&&!valid(id)):[]
 write(savedKey,[...fav,...other])
 document.querySelectorAll('[data-star="'+id+'"]').forEach(el=>{
  el.setAttribute('aria-pressed',added+'')
  if(!calm&&el.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
   el.animate([{transform:'scale(1)'},{transform:'scale(1.19)'},{transform:'scale(1)'}],{duration:245})
 })
 if(page==='saved')$('results').innerHTML=results()
 feedback(added?tr('已收藏','Saved'):tr('已移出收藏','Removed'))
}
const reduce=()=>calm||matchMedia('(prefers-reduced-motion:reduce)').matches
// Keep the original consent control mounted across screen changes.
const analytics=()=>document.getElementById('ggb-stats-choice')?.shadowRoot
function render(){
 document.title=tr('Good Game Boy · 游戏大厅','Good Game Boy · Arcade')
 const prefs=analytics()?.querySelector('.prefs')
 if(prefs){
  prefs.textContent=tr('游玩统计设置','Analytics settings')
  if(!analytics().querySelector('aside').hidden)prefs.click()
 }
 document.documentElement.lang=en?'en':'zh-Hans'
 document.documentElement.className=(calm?'calm ':'')+'view-'+page
 $('app').innerHTML=page==='home'?home():rooms[page]?shelf(page):collection()
 if($('query'))$('query').value=query
 document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
 warm()
}
const warmPool=new Map()
let warmGeneration=0
function warm(){
 const gen=++warmGeneration
 const ids=page==='home'?Object.keys(rooms).flatMap(r=>listOf(r).slice(0,2)):[]
 const step=()=>{
  if(!ids.length||gen!==warmGeneration)return
  const url=imgURL(ids.shift())
  if(warmPool.has(url)){setTimeout(step,40);return}
  const img=new Image()
  img.decoding='async';img.fetchPriority='low';img.src=url
  img.decode().catch(()=>{}).then(()=>{if(gen===warmGeneration)warmPool.set(url,img);setTimeout(step,68)})
 }
 if(ids.length) setTimeout(step,250)
}
function go(dest){
 if(!rooms[dest]&&!['library','saved','home'].includes(dest))dest='home'
 if(requestedView()&&requestedView()!==dest)history.replaceState(history.state,'',location.pathname+location.search)
 if(page===dest){window.scrollTo({top:0,behavior:reduce()?'instant':'smooth'});return}
 query='';filter=0;page=dest;render();window.scrollTo(0,0)
}
function modal(markup){
 if(!dialog)origin=document.activeElement
 $('overlay').innerHTML='<div class="shade" data-act="dismiss"></div>'+markup
 document.body.classList.add('blocked')
 $('app').setAttribute('aria-hidden','true');$('app').inert=true
 $('overlay').querySelector('button')?.focus({preventScroll:true})
}
function dismiss(instant=false){
 if(!dialog||animating)return
 const done=()=>{animating=false;dialog='';selected='';$('overlay').replaceChildren()
  document.body.classList.remove('blocked')
  $('app').removeAttribute('aria-hidden');$('app').inert=false
  if(origin&&origin.isConnected)origin.focus({preventScroll:true})
 }
 if(instant||reduce()){done();return}
 animating=true
 const el=$('overlay').lastChild
 el.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(38px)',opacity:0}],{duration:150,easing:'ease-in',fill:'forwards'}).finished.then(done,done)
}
function detail(id){
 const g=games[id];if(!g)return
 const info=loc(g.genre)+'　·　'+(id==='canal-guilds'?tr('单机 / 2–3 人联机','Solo / 2–3 online'):loc(modesFor(id)))
 const url=(g.mini?'./fun/?game='+g.art+'&':'./'+id+'/?')+'ggbLang='+tr('zh','en')
 const offline=onlineOnly(id)&&!navigator.onLine
 modal('<section tabindex="-1" role="dialog" aria-modal="true" aria-label="'+fullName(g)+'" class="panel details"><div class="scroll"><div class="keyart">'+
  '<img class="big" alt="'+fullName(g)+'" width="480" height="600" src="'+imgURL(id)+'">'+round('dismiss','back',tr('关闭详情','Close details'))+star(g)+'</div>'+
  '<div class="blurb"><div class="meta">'+icon(g.mode===1?'home':'pair',18)+info+'</div><h2>'+(g.novel?loc(g.name):loc(g.hook))+'</h2><p>'+loc(g.pitch)+'</p></div></div>'+
  '<footer>'+(id==='emberblade'?'<a class="ranking" href="/emberblade/#board">'+tr('查看烬刃排行榜','Emberblade leaderboard')+icon('next',17)+'</a>':'')+'<a data-launch="'+id+'" href="'+url+'" class="primary">'+icon('play',19)+tr('开始游戏','Play')+'</a>'+
  (offline?'<small>'+tr('这款游戏需要联网，请连接后再试。','Connect to the internet to play.')+'</small>':'')+'</footer></section>')
 dialog='detail';selected=id
}
function toggle(id,label,status){
 return '<button class="option" data-act="'+id+'" role="switch" aria-checked="'+status+'"><span>'+label+'</span><b></b></button>'
}
function options(){
 modal('<section role="dialog" aria-modal="true" aria-label="'+tr('设置','Settings')+'" class="panel settings"><header><h2>'+tr('设置','Settings')+'</h2>'+round('dismiss','close',tr('关闭','Close'))+'</header>'+
  '<button class="option" data-act="lang"><span>'+tr('界面语言','Language')+'</span><strong>'+tr('简体中文','English')+icon("next",16)+'</strong></button>'+
  toggle('fx',tr('大厅音效','Menu sounds'),fx)+toggle('calm',tr('减少动画','Reduce motion'),calm)+
  (analytics()?'<button class="option" data-act="privacy"><span>'+tr('游玩统计设置','Analytics settings')+'</span>'+icon('next',20)+'</button>':'')+
  '<button class="option" data-act="reset"><span>'+tr('清除最近游玩记录','Clear recent games')+'</span>'+icon('recent',20)+'</button>'+
  '<small>'+tr('收藏和记录保存在这台设备上。清除记录不会删除游戏存档。','Favorites and history stay on this device. Clearing history leaves your game saves intact.')+'</small>'+
  '<small>'+tr('游戏存档保存在当前浏览器。清除网站数据可能会丢失进度，联机和排行榜需要联网。','Game saves stay in this browser. Clearing site data can erase progress. Multiplayer and leaderboards need an internet connection.')+'</small><div class="build">GOOD GAME BOY</div></section>')
 dialog='options'
}
function rememberRoute(){
 write(routeKey,{page,filter,query,scroll:scrollY},true)
}
function launch(id){
 recent=[id,...recent.filter(x=>x!==id)].slice(0,22)
 write(recentKey,recent);rememberRoute();warmPool.clear()
}
window.ggbBack=()=>{
 if(dialog){dismiss();return true}
 if(page!=='home'){go('home');return true}
 return false
}
let audio
function tap(){
 if(!fx)return
 try {
  audio ||= new AudioContext()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  const at=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain()
  osc.frequency.setValueAtTime(690,at);osc.frequency.exponentialRampToValueAtTime(410,at+.055)
  gain.gain.setValueAtTime(.037,at);gain.gain.exponentialRampToValueAtTime(.0001,at+.07)
  osc.connect(gain).connect(audio.destination);osc.start();osc.stop(at+.08)
 }catch{}
}
document.addEventListener('input',e=>{
 if(e.target.id==='query'){query=e.target.value;$('results').innerHTML=results()}
})
document.addEventListener('click',e=>{
 const target=e.target.closest('button,[data-launch],[data-act]')
 if(!target||animating){if(animating)e.preventDefault();return}
 const d=target.dataset
 if(d.launch){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  if(!navigator.onLine&&(onlineOnly(d.launch))){e.preventDefault();feedback(tr('请先连接网络','Internet required'));return}
  launch(d.launch); target.innerHTML=icon('play',19)+tr('正在打开…','Opening…');return
 }
 if(d.act!=='fx')tap()
 if(d.game){detail(d.game);return}
 if(d.go==='fun'){location.assign('./fun/?ggbLang='+tr('zh','en'));return}
 if(d.go){go(d.go);return}
 if(d.star){setStar(d.star);return}
 if(d.filter!==undefined){
  filter=Number(d.filter)
  document.querySelectorAll('[data-filter]').forEach(e=>e.setAttribute('aria-pressed',String(e===target)))
  $('results').innerHTML=results();return
 }
 switch(d.act){
 case 'back':window.ggbBack();break
 case 'options':options();break
 case 'dismiss':dismiss();break
 case 'privacy':dismiss(true);analytics()?.querySelector('.prefs').click();break
 case 'lang':en=!en;rememberLanguage()
  warmPool.clear();render();if(dialog==='options')options();break
 case 'calm':calm=!calm;write('ggb.app.calm',calm);document.documentElement.classList.toggle('calm',calm);target.setAttribute('aria-checked',calm+'');break
 case 'fx':fx=!fx;write('ggb.app.sound',fx);target.setAttribute('aria-checked',fx+'');tap();break
 case 'reset':recent=[];write(recentKey,[]);if(page==='library'&&filter===3)$('results').innerHTML=results()
  feedback(tr('已清除最近记录','History cleared'));break
 }
})
addEventListener('keydown',e=>{
 if(e.key==='Escape')window.ggbBack()
 if(e.key==='Tab'&&dialog){
  const all=[...$('overlay').querySelectorAll('button,a')]
  const first=all[0],last=all[all.length-1]
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
})
addEventListener('pageshow',e=>{
 if(!e.persisted)return
 if(dialog)dismiss(true)
 syncBookmarks()
 recent=entries(recentKey)
 try{sessionStorage.removeItem(routeKey)}catch{}
})
function requestedView(){
 if(location.hash==='#letters'&&rooms.letters)return 'letters'
 if(location.hash==='#saved')return 'saved'
 if(location.hash==='#games')return 'library'
 return ''
}
addEventListener('hashchange',()=>{
 if(['#board','#ranking'].includes(location.hash)){location.replace('/emberblade/'+location.search+location.hash);return}
 if(dialog)dismiss(true)
 go(requestedView()||'home')
})
if('scrollRestoration' in history)history.scrollRestoration='manual'
const resume=read(routeKey,null,true)
if(resume&&!location.search.includes('start=1')&&[...Object.keys(rooms),'library','home','saved'].includes(resume.page)){
 page=resume.page;filter=[0,1,2,3].includes(resume.filter)?resume.filter:0;query=String(resume.query||'').slice(0,42)
}
if(!resume&&requestedView())page=requestedView()
try{sessionStorage.removeItem(routeKey)}catch{}
rememberLanguage()
render()
if(page!=='home'&&resume){const y=+resume.scroll||0;window.scrollTo(0,y);if(window.scrollY<y)requestAnimationFrame(()=>window.scrollTo(0,y))}
