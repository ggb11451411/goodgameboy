// From the repo root: node _seo/build.cjs
// Run on the trusted site checkout. No external packages or network requests.
'use strict'
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm')
const assert = require('node:assert/strict')
process.chdir(path.join(__dirname,'..'))
const read = f => fs.readFileSync(f,'utf8')
const data = key => JSON.parse(read('_seo/'+key+'.json'))
const origin = 'https://goodgameboy.com'
const e = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const json = o=>JSON.stringify(o).replaceAll('<','\\u003c')
const files = new Map()
function put(file,content) {
 assert(!files.has(file) && !file.includes('..') && !file.startsWith('/'),file)
 files.set(file,content)
}
const ctx = vm.createContext({})
for (const f of ['fun/list.js','ui/catalog.js','fun/art.js']) vm.runInContext(read(f),ctx,{filename:f})
const {games,libraryOrder:ids,groupLabel,fits,funArt,LOCAL,ONLINE,SOLO,networkPicks,sharedPicks,unique,features} =
 vm.runInContext('({games,libraryOrder,groupLabel,fits,funArt,LOCAL,ONLINE,SOLO,networkPicks,sharedPicks,unique,features})',ctx)
const articles={...data('main'),...data('mini')}, groups=data('collections')
const locales=['zh-Hans','en'], codes=['zh','en']
const homeTitle=['Good Game Boy 游戏大厅｜免费网页游戏、双人同屏与好友联机','Good Game Boy – Free Browser Games, Online Co-op & Local Duels']
const homeDesc=['直接在浏览器玩游戏。和朋友用房间码联机、共用一台手机对战，或独自探索《葬日》《烬刃》。还有 24 点测速、棋牌和聚会游戏，免下载，无广告。','Play free browser games without ads or downloads. Share a screen, invite friends with a room code or play solo. Try Volt 24, Eclipsefall and Emberblade.']
const topics={
 '2-player-games':['双人游戏','2 players'], 'online-multiplayer':['远程联机','Online multiplayer'],
 'same-screen-games':['同屏与聚会','One screen'], 'soulslike-games':['魂系挑战','Soulslikes'],
 'no-ads-games':['无广告游戏','No ads'], 'math-games':['24 点与益智','Math & logic']
}
const source=Object.values(games)
assert.equal(ids.length,source.length)
const mains=source.filter(g=>!g.mini)
const minis=source.filter(g=>g.mini)
for(const g of source){
 assert(/^[a-z0-9-]+$/.test(g.id))
 const copy=articles[g.id]
 if(copy)for(const key of ['title','start','tip'])assert(copy[key]?.length===2&&copy[key].every(x=>x.trim().length>2),g.id+' / '+key)
 if(g.mini)put('ui/minis/'+g.art+'.svg',decodeURIComponent(funArt(g.art).split(',')[1])+'\n')
}
const guide=id=>'guides/'+id
const page=(key,i)=>key?(i?'/en/':'/')+key+'/':'/'+codes[i]+'/'
const image=(g,i)=>g.mini?'/ui/minis/'+g.art+'.svg':g.novel?'/letters/art/'+g.art+'.webp':'/covers/'+codes[i]+'/'+g.id+'.webp'
const link=(g,i,mode='')=> (g.mini?'/fun/?game='+g.art+'&'+(mode?'mode='+mode+'&':''):'/'+g.id+'/?')+'ggbLang='+codes[i]
const full=(g,i)=>[g.name[i],g.sub[i]].filter(Boolean).join(' · ')
const ld = obj=>'<script type="application/ld+json">'+json({'@context':'https://schema.org',...obj})+'</script>'
const heading=(key,i,title,description,art,url=page(key,i),schema=[],paired=true)=>{
 const abs=origin+url
 const alternate=paired?[...locales,'x-default'].map((code,n)=>'<link rel="alternate" hreflang="'+code+'" href="'+origin+(n===2&&!key?'/':page(key,n===1?1:0))+'">'):[]
 return ['<title>'+e(title)+'</title>','<meta name="description" content="'+e(description)+'">',
 '<link rel="canonical" href="'+abs+'">',...alternate,
 '<meta name="robots" content="max-image-preview:large">',
 ...Object.entries({'og:type':'website','og:site_name':'Good Game Boy','og:title':title,'og:description':description,'og:url':abs,'og:image':origin+art,'og:locale':i?'en_US':'zh_CN'}).map(([k,v])=>'<meta property="'+k+'" content="'+e(v)+'">'),
 '<meta name="twitter:card" content="summary_large_image">',...schema.map(ld)].join('\n')
}
function listSchema(list,i){
 return {'@type':'ItemList',numberOfItems:list.length,itemListElement:list.map((id,j)=>({'@type':'ListItem',position:j+1,name:games[id].name[i],url:origin+page(guide(id),i)}))}
}
const gameSchema=(g,i,url)=>({'@type':'VideoGame',name:g.name[i],alternateName:g.name[1-i],url:origin+url,
 image:origin+image(g,i),description:g.pitch[i],genre:g.genre[i],gamePlatform:'Web browser',
 playMode:[...(g.mode&SOLO?['https://schema.org/SinglePlayer']:[]),...(g.mode&(LOCAL|ONLINE)?['https://schema.org/MultiPlayer']:[])],
 isAccessibleForFree:true,publisher:{'@type':'Organization',name:'Good Game Boy',url:origin+'/'}})
const cover=(g,i,priority=false)=>'<img alt="'+e(g.name[i])+'" width="'+(g.mini?400:480)+'" height="'+(g.mini?300:600)+'" decoding="async" '+(priority?'fetchpriority="high"':'loading="lazy"')+' src="'+image(g,i)+'">'
const members={
 '2-player-games':ids.filter(id=>fits(games[id],LOCAL,2)||fits(games[id],ONLINE,2)),
 'online-multiplayer':unique([...networkPicks,...ids]).filter(id=>games[id].mode&ONLINE),
 'same-screen-games':unique([...sharedPicks,...ids]).filter(id=>games[id].mode&LOCAL),
 'soulslike-games':ids.filter(id=>games[id].tags.includes('souls')),
 'no-ads-games':ids,
 'math-games':['volt24','echo-twelve','fun-isle','zero-hour','fun-chain','fun-tiles','fun-drift','fun-five','fun-xo','fun-check']
}
for(const [key,group] of Object.entries(groups))for(const [id] of group.picks)assert(members[key].includes(id),key+'/'+id)
const shortName=(key,i)=>topics[key]?.[i]||['玩法指南','Game guides'][i]
function topicLinks(key,i) {
 return '<nav class="topics" aria-label="'+['游戏专题','Collections'][i]+'">'+['guides',...Object.keys(topics)].map(k=>'<a href="'+page(k,i)+'"'+(k===key?' aria-current="page"':'')+'>'+shortName(k,i)+'</a>').join('')+'</nav>'
}
function badges(g,i) {
 const labels=[]
 if(g.mode&SOLO)labels.push(i?'Solo':'单人')
 for(const mode of [LOCAL,ONLINE])if(g.mode&mode){
  const size=groupLabel(g,mode)
  labels.push((mode===LOCAL?['同机','Shared']:['联机','Online'])[i]+(i?' · ':' ')+size+(i?'P':' 人'))
 }
 return labels.join('　')
}
function related(g){
 return ids.filter(k=>k!==g.id).map(k=>{
  const x=games[k]
  return [k,g.tags.reduce((v,tag)=>v+(x.tags.includes(tag)?5:0),0)+(x.style===g.style?2:0)+(x.mode===g.mode?2:0)+(x.mini===g.mini?1:0)]
 }).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0])
}
function grid(list,i,key=''){
 return '<div class="tiles">'+list.map(id=>{
  const g=games[id],mode=key==='online-multiplayer'?'online':''
  return '<article class="tile" data-mode="'+g.mode+'" data-style="'+g.style+'"><a class="info" href="'+page(guide(id),i)+'">'+cover(g,i)+'<span><b>'+e(g.name[i])+'</b><small>'+e(g.genre[i])+'</small><small>'+badges(g,i)+'</small></span></a>'+play(g,i,mode,true)+'</article>'
 }).join('\n')+'</div>'
}
function play(g,i,mode='',compact=false){
 const verb=i?'Play':'开始游戏'
 return '<a data-game="'+g.id+'" class="play'+(compact?' small':'')+'" href="'+e(link(g,i,mode))+'" aria-label="'+verb+' '+e(g.name[i])+'"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 1.5V14.5L14 8Z"/></svg>'+(compact?'':verb)+'</a>'
}
function shell(key,i,title,desc,art,body,schema){
 const url=page(key,i), details=key.startsWith('guides/'), nav=page('',i)
 const crumb=[['Good Game Boy',nav],...(details?[[shortName('guides',i),page('guides',i)]]:[]),[details?games[key.split('/')[1]].name[i]:shortName(key,i),url]]
 const breadcrumbs={'@type':'BreadcrumbList',itemListElement:crumb.map(([name,p],n)=>({'@type':'ListItem',position:n+1,name,item:origin+p}))}
 const label=e(title)
 put(url.slice(1)+'index.html',`<!doctype html>
<html lang="${locales[i]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#101114">
${heading(key,i,title+' | GGB',desc,art,url,[schema,breadcrumbs])}
<link rel="icon" href="/ggb.svg">
<link rel="stylesheet" href="/ui/guide.css?v=1">
<script defer src="/ui/guide.js?v=1"></script>
<script defer src="/ggb-stats.js?v=library1" data-page="lobby" data-route="${url}" data-label="${label}"></script>
</head>
<body>
<header><a href="${nav}" aria-label="Good Game Boy"><img src="/ggb.svg" width="84" height="28" alt="GGB"></a>
<a href="${nav}">${i?'Arcade':'游戏大厅'}</a><a href="${page('guides',i)}">${shortName('guides',i)}</a>
<a class="lang" href="${page(key,1-i)}" hreflang="${locales[1-i]}" lang="${locales[1-i]}">${i?'中文':'English'}</a></header>
<main>
${body}
<footer>${topicLinks(key,i)}<a href="${nav}">${i?'Back to Good Game Boy':'返回 Good Game Boy 游戏大厅'}</a></footer>
</main>
</body></html>
`)
}
const practice=i=>`<section class="practice"><h2>${i?'Try a hand':'试算一手'}</h2>
<p>${i?'Use each card once. Open a hand to check your answer.':'每张牌用一次。先自己算，再展开看解法。'}</p>
${[['2　5　8　9','(9 − 5) × (8 − 2) = 24'],['1　3　4　6','6 ÷ (1 − 3 ÷ 4) = 24'],['1　1　1　1',i?'No solution. With four ones, the largest result you can make is 4.':'无解。四个 1 用加减乘除最多只能得到 4。']].map(([cards,answer])=>'<details><summary>'+cards+'</summary>'+answer+'</details>').join('')}</section>`
function article(g,i){
 const c=articles[g.id],key=guide(g.id),name=e(full(g,i))
 const tag=['soulslike-games','math-games','online-multiplayer','same-screen-games'].find(k=>members[k].includes(g.id))||'guides'
 const title=c?.title[i]||full(g,i)+' – '+g.genre[i]
 const t=(zh,en)=>i?en:zh
 const section=(heading,body)=>'<section><h2>'+heading+'</h2><p>'+e(body)+'</p></section>'
 const custom=c?section(t('怎么玩','How to play'),c.start[i])+section(t('实战技巧','A tip for your next round'),c.tip[i]):''
 const body=`<div class="hero${g.mini?' mini':''}">
<div class="art">${cover(g,i,true)}</div>
<div class="copy"><a class="eyebrow" href="${page(tag,i)}">${shortName(tag,i)}</a>
<h1>${name}</h1><p class="meta">${e(g.genre[i])}</p>
<p>${e(g.pitch[i])}</p><div class="actions">${play(g,i)}<span>${badges(g,i)}</span></div></div></div>
<div class="notes">${custom}</div>
${g.id==='volt24'?practice(i):''}
<section class="more"><h2>${t('接着玩','More to play')}</h2>${grid(related(g),i)}</section>`
 const desc=c?(i?'How to play '+g.name[1]+'. ':g.name[0]+'玩法与技巧。')+c.start[i]:g.pitch[i]
 shell(key,i,title,desc,image(g,i),body,gameSchema(g,i,page(key,i)))
}
function collection(key,i){
 const group=groups[key],list=group?members[key]:ids,picks=group?.picks||[]
 const title=group?.title[i]||['游戏玩法指南与实战技巧','Browser Game Guides and Tips'][i]
 const desc=group?.intro[i]||['按游戏查玩法、人数和上手技巧。点击封面阅读指南，点播放键直接开始。','Browse rules, controls and tactics. Choose a cover for the guide or press play to jump straight into a game.'][i]
 const cards=picks.map(([id,zh,en],n)=>{
  const g=games[id],guideURL=page(guide(id),i)
  return `<article class="pick"><a href="${guideURL}">${cover(g,i,n===0)}</a><div>
<h3><a href="${guideURL}">${e(g.name[i])}</a></h3>
<p>${e(i?en:zh)}</p>
<div class="actions">${play(g,i,key==='online-multiplayer'?'online':'')}<a class="guide" href="${guideURL}">${i?'Guide':'看玩法'}</a></div></div></article>`
 }).join('\n')
 const specials=cards?'<section class="picks"><h2>'+(i?'Where to start':'先玩哪一款')+'</h2><div>'+cards+'</div></section>':''
 const filters=[[0,'全部','All'],[SOLO,'单人','Solo'],[LOCAL,'同机','Shared'],[ONLINE,'联机','Online'],['coop','合作','Co-op'],['versus','对战','Versus']].filter(([val])=>!val||[true,false].every(has=>list.some(id=>has===(typeof val==='number'?!!(games[id].mode&val):games[id].style===val))))
 const body=`<section class="intro"><h1>${e(title)}</h1><p>${e(desc)}</p></section>
${specials}
<section class="more"><h2>${i?'Browse games':'挑一款游戏'} <span id="total" aria-live="polite">${list.length}</span></h2>
<div hidden id="filters">${filters.map(([id,zh,en])=>'<button data-filter="'+id+'" aria-pressed="'+(!id)+'">'+(i?en:zh)+'</button>').join('')}</div>
${grid(list,i,key)}</section>`
 shell(key,i,title,desc,image(games[picks[0]?.[0]||list[0]],i),body,listSchema(list,i))
}
// Preserve game engines, saves, deep links and versioned assets byte for byte.
function gameHead(id,title,desc,art,schema) {
 const file=id+'/index.html', original=read(file)
 const headEnd=original.indexOf("<style",original.indexOf("</title>"))
 const raw=original.slice(0,original.indexOf('</head>')<0?headEnd:original.indexOf('</head>'))
 const clean=raw.replace(/<!-- GGB:meta -->[\s\S]*?<!-- \/GGB:meta -->/,'<title></title>')
  .replace(/<meta\s+(?:name="(?:description|robots|twitter:card)"|property="og:[^"]+")\s+[^>]*>\s*/gi,'')
  .replace(/<link\s+rel="canonical"[^>]*>\s*/gi,'')
 assert.equal((clean.match(/<title>/g)||[]).length,1,id)
 const meta=heading(null,0,title,desc,art,'/'+id+'/',schema,false)
 const output=clean.replace(/<title>[\s\S]*?<\/title>/,()=>'<!-- GGB:meta -->\n'+meta+'\n<!-- /GGB:meta -->')+original.slice(raw.length)
 assert(output.includes('<!-- /GGB:meta -->') && output.includes('https://goodgameboy.com/'+id+'/'))
 put(file,output)
}
for(const g of mains){
 const text=articles[g.id]?.title[0]||full(g,0)+' · '+g.genre[0]
 const title=text+' | '+g.name[1]+' – GGB'
 gameHead(g.id,title,g.pitch[0],image(g,0),[gameSchema(g,0,'/'+g.id+'/')])
}
gameHead('fun','双人小游戏 · 同屏对战、好友房与聚会游戏 | GGB Playroom','玩手速拔河、绿灯抢跑、空气冰球和双人台球。两人共用一部手机对战，或在首页输入五位房间码和好友联机。','/ui/arena.webp',[])
gameHead('trilogy','霜钟行者、潮汐黑帆与赤线疾驰 · 游戏三部曲 | GGB','在雪夜钟楼练弹反，在海上招募船员出海贸易，或在雨夜高架挑战漂移和圈速。三款游戏各自保存进度。','/covers/zh/frostbell.webp',[])

const template=read('index.html')
function lobby(i,root=false) {
 const url=root?'/':page('',i)
 const schema={'@type':'WebSite',name:'Good Game Boy',alternateName:['GoodGameBoy','GGB'],url:origin+'/'}
 const head=heading('',i,homeTitle[i],homeDesc[i],'/eclipsefall/dusk.webp',url,[schema])
 const data=ids.filter(id=>!games[id].mini).map(id=>'<article data-id="'+id+'"><a href="/'+id+'/">'+e(full(games[id],i))+'</a></article>')
 data.push('<article data-id="fun"><a href="/fun/">'+(i?'Two-player games':'双人小游戏')+'</a></article>')
 data.push('<a href="/trilogy/">'+(i?'GGB Trilogy':'游戏三部曲')+'</a>')
 data.push('<a href="/emberblade/#board">'+(i?'Emberblade leaderboard':'烬刃排行榜')+'</a>')
 const nav='<nav class="explore" aria-label="'+(i?'Game collections':'游戏专题')+'">'+['guides',...Object.keys(topics)].map(k=>'<a href="'+page(k,i)+'">'+shortName(k,i)+'</a>').join('')+'<a href="'+page('',1-i)+'" lang="'+locales[1-i]+'">'+(i?'中文':'English')+'</a></nav>'
 const out=template.replace(/<html lang="[^"]+">/,'<html lang="'+locales[i]+'">')
 .replace(/<title>[\s\S]*?(?=<script>if \(\['#board')/,()=>head+'\n')
 .replace(/<section class="fallback">[\s\S]*?<\/section>/,()=>'<section class="fallback">\n    <h1>'+homeTitle[i]+'</h1>\n    '+data.join('\n    ')+'\n   </section>')
 .replace(/(?:  <nav class="explore".*\n)?<\/main>/,()=> '  '+nav+'\n</main>')
 .replace(/data-page="lobby"[^>]+>/,'data-page="lobby" data-route="'+url+'" data-label="'+(i?'Arcade':'游戏大厅')+'">')
 assert(out.includes('<link rel="canonical" href="'+origin+url+'">')&&out.includes('class="explore"'))
 put(root?'index.html':url.slice(1)+'index.html',out)
}
lobby(0,true)
for(let i=0;i<2;i++){
 lobby(i)
 for(const key of ['guides',...Object.keys(groups)])collection(key,i)
 for(const g of source)article(g,i)
}
// Ignore non-catalog paths. Never publish a sitemap entry for a preview,
// player account, room, user input or private share URL.
const mapPaths=[...files.keys()].filter(f=>f.endsWith('index.html')).map(f=>'/'+f.slice(0,-10))
const seen=new Set()
for(const url of mapPaths){
 const html=files.get(url.slice(1)+'index.html')
 const title=html.match(/<title>(.*?)<\/title>/)[1]
 assert(!seen.has(title)||url==='/zh/',title)
 seen.add(title)
 for(const field of ['<title>','<link rel="canonical"','<meta name="description"'])assert.equal(html.split(field).length,2,url+field)
 assert(html.includes('rel="canonical" href="'+origin+url+'"'),url)
 if(url.includes('/guides/')||/games\/$|multiplayer\/$/.test(url)){
  for(const [,target] of html.matchAll(/<a [^>]*?href="(\/[^?#"]*)/g))assert(mapPaths.includes(target),url+' -> '+target)
  for(const [,target] of html.matchAll(/hreflang="[^"]+" href="https:\/\/goodgameboy.com(.*?)"/g))assert(files.get(target.slice(1)+'index.html').includes('href="'+origin+url+'"'),url+' -> '+target)
 }
}
for(const [file,contents] of files){
 fs.mkdirSync(path.dirname(file),{recursive:true})
 if(!fs.existsSync(file)||read(file)!==contents)fs.writeFileSync(file,contents)
}
if(process.argv.includes('--urls'))console.log(mapPaths.sort().join('\n'))
else console.log(ids.length+' games, '+mapPaths.length+' canonical URLs')
