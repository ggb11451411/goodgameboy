const ggbT = globalThis.GGB?.t ?? (text => text);
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const highlights=[
 [ggbT('葬日'),'ECLIPSEFALL',ggbT('踏过六境，弹开致命的一击，向黑日下的十二位守誓者拔剑。')],
 [ggbT('灰烬信使'),'ASHEN COURIERS',ggbT('一人冲刺，一人凌空再跳。点亮日月双印，穿过灰雾中的王城。'),ggbT('输码加入'),'/ashen-couriers/?mode=join','pair'],
 [ggbT('刃契'),'IRON VOW',ggbT('看准刀路，用假动作和冲撞撕开防守。'),ggbT('好友约战'),'/iron-vow/?mode=friends','pair'],
 [ggbT('黑洞大作战'),'ORBIT FEAST',ggbT('从街角小物一路吞到整栋大楼，三分钟争夺榜首。')],
 [ggbT('疾影'),'RUSHLINE',ggbT('飞跃天台，冲刺撞开对手，抢先一步踩过终点线。'),ggbT('输码加入'),'/rushline/?mode=join','pair'],
 [ggbT('极寒余火'),'FROSTFIRE',ggbT('搜集物资，守住营火，在漫长极夜里等来破冰船。')],
 [ggbT('烬刃'),'EMBERBLADE',ggbT('踏入红枫坂，弹开来刀，在五境中杀出一条路。'),ggbT('挑战榜单'),'/emberblade/#board','trophy'],
 [ggbT('憋不住了！'),'PANIC FLUSH',ggbT('稳住水柱，躲开水管，趁马桶盖合上前接满！')]
]
const cards=all('article'),dots=all('.dots button'),cover=all('.art img'),shelf=$('.shelf')
let index=0,x0,y0
function show(n){
 index=(n+highlights.length)%highlights.length
 const [title,english,info,second,dest,icon]=highlights[index]
 $('.info h1').textContent=title
 $('.eng').textContent=english
 $('.info p').textContent=info
 $('#launch').href=cards[index].querySelector('a').href
 $('#second').hidden=!second
 if(second){
   $('#second span').textContent=second
   $('#second use').setAttribute('href','#'+icon)
   $('#second').href=dest
 }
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
let saved=new Set()
function restore(){
 try{saved=new Set(JSON.parse(localStorage.getItem('ggb.bookmarks.v1')||'[]'))}catch{}
 render()
}
function render(){
 const fav=location.hash==='#saved'
 document.body.classList.toggle('fav',fav)
 $('#heading').textContent=fav?ggbT('我的收藏'):ggbT('全部游戏')
 shelf.hidden=fav
 $('#mine').removeAttribute('aria-current');$('#all').removeAttribute('aria-current')
 $(fav?'#mine':'#all').setAttribute('aria-current','page')
 let count=0
 for(const c of cards){
   const yes=saved.has(c.dataset.id),button=c.querySelector('button')
   c.hidden=fav&&!yes
   if(!c.hidden)count++
   button.setAttribute('aria-pressed',yes)
   button.setAttribute('aria-label',(yes?ggbT('取消收藏'):ggbT('收藏'))+c.querySelector('h3').firstChild.textContent.trim())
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
   if(cards[index].dataset.id==='panic-flush')return
   for(const [a,b,c] of particles){
    const rain=cards[index].dataset.id==='iron-vow',snow=cards[index].dataset.id==='frostfire'
    const t=time*.001*(c+.48)*(rain?.93:snow?.106:-.144)+b
    const y=t-Math.floor(t)
    const x=((a+1-.1*y+(rain?0:Math.sin(t*5+c*9)*.045))%1)*w
    ctx.globalAlpha=(.25+.62*c)*Math.min(1,x/w*1.45)*Math.sin(y*3.14)
    if(rain){
     ctx.strokeStyle='#cdd9ee88';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x,y*h);ctx.lineTo(x-1.8-c*2,y*h+6+c*10);ctx.stroke()
    }else{
     ctx.fillStyle=snow?'#dee9ff':'#ffbc64';ctx.beginPath();ctx.arc(x,y*h,.5+c*1.34,0,7);ctx.fill()
    }
   }
 }
 requestAnimationFrame(weather)
}
