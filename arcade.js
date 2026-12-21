const ggbT = globalThis.GGB?.t ?? (text => text);
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const highlights=[
 ['/eclipsefall/',ggbT('葬日'),'ECLIPSEFALL',ggbT('踏过六境，弹开致命的一击，向黑日下的十二位守誓者拔剑。')],
 ['/emberblade/',ggbT('烬刃'),'EMBERBLADE',ggbT('踏入红枫坂，弹开来刀，在五境中杀出一条路。')]
]
const cards=all('article'),dots=all('.dots button'),cover=all('.art img'),shelf=$('.shelf')
let index=0,x0,y0
function show(n){
 index=(n+highlights.length)%highlights.length
 const [url,title,english,info]=highlights[index]
 $('.info h1').textContent=title
 $('.eng').textContent=english
 $('.info p').textContent=info
 $('#launch').href=url
 $('#second').hidden=url!=='/emberblade/'
 dots.forEach((b,i)=>{b.setAttribute('aria-pressed',i===index);cover[i].classList.toggle('current',i===index)})
}
$('#prev').onclick=()=>show(index-1)
$('#next').onclick=()=>show(index+1)
dots.forEach((b,i)=>b.onclick=()=>show(i))
shelf.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){show(index+(e.key==='ArrowLeft'?-1:1));e.preventDefault()}}
shelf.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true})
shelf.addEventListener('touchend',e=>{
 const d=e.changedTouches[0].clientX-x0
 if(Math.abs(d)>45&&Math.abs(d)>Math.abs(e.changedTouches[0].clientY-y0)*1.5) show(index+(d>0?-1:1))
},{passive:true})
let saved=new Set(),mode='all'
// Group new cards by their existing multiplayer badge, regardless of insertion order.
for(const c of cards){
 const key=c.querySelector('.mode use[href="#pair"]')?'online':'solo'
 if(c.closest('[data-mode]')?.dataset.mode!==key)$('[data-mode="'+key+'"] .tiles').append(c)
}
// Keep the featured pair first when new games are added to the catalog.
const soloTiles=$('[data-mode="solo"] .tiles')
const featured=highlights.map(([url])=>soloTiles.querySelector('article[data-id="'+url.split('/')[1]+'"]')).filter(Boolean)
if(featured.some((card,i)=>soloTiles.children[i]!==card))soloTiles.prepend(...featured)
for(const filter of all('[data-filter]'))filter.onclick=()=>{
 mode=filter.dataset.filter
 render()
}
function restore(){
 try{saved=new Set(JSON.parse(localStorage.getItem('ggb.bookmarks.v1')||'[]'))}catch{}
 render()
}
function render(){
 const fav=location.hash==='#saved'
 document.body.classList.toggle('fav',fav)
 $('#heading').textContent=fav?ggbT('我的收藏'):mode==='online'?ggbT('联机游戏'):mode==='solo'?ggbT('单机游戏'):ggbT('全部游戏')
 $('.filters').hidden=fav
 for(const b of all('[data-filter]'))b.setAttribute('aria-pressed',b.dataset.filter===mode)
 shelf.hidden=fav
 $('#mine').removeAttribute('aria-current');$('#all').removeAttribute('aria-current')
 $(fav?'#mine':'#all').setAttribute('aria-current','page')
 let count=0
 for(const c of cards){
   const yes=saved.has(c.dataset.id),button=c.querySelector('button')
   c.hidden=fav?!yes:mode!=='all'&&c.closest('[data-mode]')?.dataset.mode!==mode&&!c.dataset.modes?.split(' ').includes(mode)
   if(!c.hidden)count++
   button.setAttribute('aria-pressed',yes)
   button.setAttribute('aria-label',(yes?ggbT('取消收藏'):ggbT('收藏'))+c.querySelector('h3').firstChild.textContent.trim())
 }
 for(const section of all('[data-mode]')){
   const visible=section.querySelectorAll('article:not([hidden])').length
   section.hidden=!visible
   section.querySelector('.modeHead span').textContent=visible
   section.querySelector('.modeHead').hidden=!fav&&mode!=='all'
 }
 $('#empty').hidden=!!count
 $('#total').textContent=String(count).padStart(2,'0')
}
for(const c of cards)c.querySelector('button').onclick=()=>{
 const id=c.dataset.id
 if(saved.has(id))saved.delete(id);else saved.add(id)
 try{localStorage.setItem('ggb.bookmarks.v1',JSON.stringify([...saved]))}catch{$('#note').textContent=ggbT('当前浏览器只允许临时收藏')}
 render()
}
addEventListener('storage',restore)
addEventListener('hashchange',()=>{
 mode='all'
 if(['#board','#ranking'].includes(location.hash))location.replace('/emberblade/'+location.hash)
 render()
 window.scrollTo(0,0)
})
restore()
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const canvas=$('#air'),ctx=canvas.getContext('2d')
 const particles=Array.from({length:104},()=>[Math.random(),Math.random(),Math.random()])
 let last=0,visible=true
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas)
 function weather(time){
   requestAnimationFrame(weather)
   if(!visible||shelf.hidden||time-last<38)return
   last=time
   const w=shelf.clientWidth,h=shelf.clientHeight
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.clearRect(0,0,w,h)
   for(const [a,b,c] of particles){
    const t=b-time*.001*(c+.48)*.144
    const y=t-Math.floor(t)
    const x=((a+1-.1*y+Math.sin(t*5+c*9)*.045)%1)*w
    ctx.globalAlpha=(.25+.62*c)*Math.min(1,x/w*1.45)*Math.sin(y*3.14)
    ctx.fillStyle='#ffbc64';ctx.beginPath();ctx.arc(x,y*h,.5+c*1.34,0,7);ctx.fill()
   }
 }
 requestAnimationFrame(weather)
}
