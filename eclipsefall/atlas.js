// The map is drawn from the same unit squares and staircase runs as movement.
// Coordinates in the chart are CSS pixels, independent of the device pixel ratio.
const ink = {
 player:['#fffdf1','M0 -9L6.5 7 0 4 -6.5 7Z','你','You'],
 key:['#ffe28c','M0 -8L6 0 0 8 -6 0Z M0 -3L-2 0 0 3 2 0Z','执印者','Seal bearer'],
 boss:['#ff8974','M-8 -5L-3 0 0 -7 3 0 8 -5 6 5 -6 5Z M-5 6H5V8H-5Z','首领','Boss'],
 rest:['#ffa158','M0 -9Q7 -3 5 1L8 -1Q7 7 0 8Q-9 7 -5 -5L-3 0Q1 -2 0 -9Z','余火','Rest'],
 treasure:['#deb0ff','M-8 -3L-4 -7H4L8 -3 0 8Z M-5 -2L0 4 -2 -2Z','遗物','Relic'],
 mark:['#9cd8ff','M-5 7V-5L0 -8 5 -5V7Z M-3 -3V-2H3V-3Z M-3 0V1H3V0Z M-3 3V4H1V3Z','碑文','Lore'],
 bell:['#ffd6a4','M-7 4Q-4 1 -5 -2Q-5 -6 -1 -6V-8H1V-6Q5 -6 5 -2Q4 1 7 4Z M-2 5H2Q0 11 -2 5Z','钟堂','Bell'],
 lost:['#7df8b7','M-8 0L-3 -3 0 -9 3 -3 8 0 3 3 0 9 -3 3Z','遗失余烬','Lost embers'],
 gate:['#ffdc77','M-7 7V-1A7 7 0 0 1 7 -1V7H4V-1A4 4 0 0 0 -4 -1V7Z M-2 7V-1A2 2 0 0 1 2 -1V7Z','雾门','Fog gate'],
 exit:['#fff2b2','M0 -9L7 -5V5L0 9 -7 5V-5Z M0 -6L-4 -3V3L0 6 4 3V-3Z','出口','Exit'],
 stair:['#94ebe4','M-8 5H-4V1H0V-3H4V-7H8V-4H6V0H2V4H-2V8H-8Z','楼梯 · 点按换层','Stairs · tap to switch']
}
const styles=`
#card:has(#carto){width:min(1100px,100%);height:min(920px,calc(100vh - 32px));height:min(920px,calc(100dvh - max(14px,env(safe-area-inset-top)) - max(14px,env(safe-area-inset-bottom))));display:grid;grid-template-rows:auto minmax(0,1fr);grid-template-columns:1fr auto;gap:0;padding:0;overflow:hidden;background:linear-gradient(125deg,#201d18,#0c0e10 72%);border:1px solid #936f44;box-shadow:0 0 45px #0008}
#card:has(#carto)>h2{grid-column:1;grid-row:1;padding:14px 18px;margin:0;text-align:left;letter-spacing:.07em;font-size:clamp(19px,2.5vw,28px);line-height:1.2;align-self:center}
#card:has(#carto)>h2::after{display:none}
#card:has(#carto)>h2 span{color:#e7bd78;border-right:1px solid #ac8957a1;font:italic 18px Georgia,serif;margin-right:13px;padding-right:13px}
#card:has(#carto)>button{grid-row:1;grid-column:2;min-height:38px;margin:7px 12px;width:auto;min-width:70px;padding:5px 14px;font-size:14px;letter-spacing:.04em}
#carto{display:grid;grid-column:1/-1;grid-row:2;min-height:0;min-width:0;grid-template-rows:auto minmax(0,1fr) auto}
#carto .levels{display:flex;justify-content:center;align-items:stretch;gap:4px;border-top:1px solid #765e3f88;background:#0b0d10b8}
#carto button{font:inherit;color:#d6ceb8;min-height:40px;margin:0;border:none;border-bottom:2px solid transparent;letter-spacing:.025em;padding:4px 9px;font-size:15px;line-height:1.15;width:auto;gap:6px;touch-action:none}
#carto button:hover{background-color:#cdab6522;color:#ffe9ba}
#carto .levels button{flex:1;max-width:220px;min-width:0;overflow-wrap:anywhere}
#carto .levels button[aria-pressed=true]{color:#ffe1a3;border-bottom-color:#f3c16e;background:linear-gradient(0deg,#9b702439,transparent)}
#carto .levels b{font:normal 13px Georgia,serif;color:#d2b382}
#carto svg{width:16px;height:16px;stroke:none;fill:currentColor}
#carto .levels svg{width:13px;height:13px}
#carto .sheet{position:relative;min-height:0;background:radial-gradient(ellipse at center,#20272a,#111518 53%,#0d1012 92%);border-block:1px solid #8e765166;overflow:hidden}
#card #carto canvas{touch-action:none;outline-color:#a98a5144;position:absolute;inset:0;height:100%;width:100%;outline-offset:-2px;cursor:grab}
#carto .key{font:14px/1.4 system-ui,sans-serif;color:#e5ddcc;display:flex;gap:7px 18px;align-items:center;justify-content:center;flex-wrap:wrap;padding:11px}
#carto .key span{display:inline-flex;gap:5px;align-items:center;white-space:nowrap}
#carto .tools{display:flex;flex-direction:column;position:absolute;bottom:10px;right:10px;gap:5px}
#carto .tools button{min-height:38px;width:38px;padding:0;background:#151619df;border:1px solid #dac39475;color:#ffe7b2;font:23px Georgia,serif}
#carto .tools button:disabled{opacity:.44}
#carto .tools button:active{background:#503c23}
#carto .tools svg{width:19px;height:19px;fill:none;stroke:currentColor}
@media(max-width:640px),(max-height:550px){
 #card:has(#carto)>h2{padding:8px 10px;font-size:18px}
 #card:has(#carto)>h2 span{font-size:15px;margin-right:8px;padding-right:8px}
 #card:has(#carto)>button{margin:4px 6px;min-height:34px;font-size:14px;min-width:57px;padding:5px 10px}
 #carto button{font-size:13px;padding:4px 3px;min-height:34px;gap:3px}
 #carto .levels b{font-size:11px}
 #carto .key{font-size:12px;gap:4px 10px;padding:7px 5px}
 #carto .key span{gap:3px}
 #carto .key svg{width:14px;height:14px}
 #carto .tools{right:5px;bottom:6px;gap:4px}
 #carto .tools button{min-height:33px;width:33px}
}
@media(max-height:470px) and (min-width:600px){
 #card:has(#carto){grid-template-columns:auto minmax(0,1fr) auto}
 #carto{display:contents}
 #carto .levels{grid-column:2;grid-row:1;border-top:none}
 #carto .sheet{grid-column:1/-1;grid-row:2}
 #carto .key{grid-column:1/-1;grid-row:3}
}
`
const svg=k=>'<svg aria-hidden="true" viewBox="-10 -10 20 20" style="color:'+ink[k][0]+'"><path fill-rule="evenodd" d="'+ink[k][1]+'"/></svg>'
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const floor=o=>o.layer??0
const tau=Math.PI*2
function chart(cells,stairs,layer){
 const surface=new Path2D(),rim=new Path2D(),bounds=[Infinity,Infinity,-Infinity,-Infinity]
 const include=(x,z)=>{
  bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],z)
  bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],z)
 }
 const rows=new Map()
 for(const c of cells){
  if(floor(c)!==layer)continue
  const {x,z}=c
  if(!rows.has(z))rows.set(z,new Set())
  rows.get(z).add(x);include(x,z);include(x+1,z+1)
 }
 // Merge neighboring paving stones into strips so no interior seams leak through.
 for(const [z,row] of rows){
  const xs=Array.from(row).sort((a,b)=>a-b)
  let left=xs[0]
  for(const [j,x] of xs.entries()){
   if(!row.has(x+1)){surface.rect(left,z,x+1-left,1);left=xs[j+1]}
   for(const [dx,dz] of [[0,-1],[0,1],[-1,0],[1,0]]){
    if(rows.get(z+dz)?.has(x+dx))continue
    const u=x+(dx>0?1:0),v=z+(dz>0?1:0)
    rim.moveTo(u,v);rim.lineTo(u+Math.abs(dz),v+Math.abs(dx))
   }
  }
 }
 const runs=stairs.filter(o=>floor(o)===layer||floor(o)+1===layer)
 for(const {x,z,dx,dz,len,w} of runs)for(const k of [-w/2,w/2])for(const d of [0,len])include(x+dx*d-dz*k,z+dz*d+dx*k)
 if(!isFinite(bounds[0]))return {surface,rim,runs,bounds:[-5,-5,5,5]}
 return {surface,rim,runs,bounds}
}
function compass(c,x,y,r,angle){
 c.save();c.translate(x,y);c.rotate(angle)
 c.lineWidth=1;c.strokeStyle='#ba925982'
 for(let i=0;i<32;i++){
  c.beginPath();c.moveTo(0,-r*(i%4?.88:.78));c.lineTo(0,-r);c.stroke();c.rotate(tau/32)
 }
 c.beginPath();c.arc(0,0,r*.7,0,tau);c.stroke()
 for(let i=0;i<4;i++){
  for(let s of [-1,1]){
   c.fillStyle=(s===1?['#ffce69','#b1925d','#b1925d','#b1925d']:['#ad7835','#705634','#705634','#705634'])[i]
   c.beginPath();c.moveTo(0,-r*(i===0?.98:.78));c.lineTo(s*r*.16,0);c.lineTo(0,r*.08);c.fill()
  }
  c.rotate(Math.PI/2)
 }
 c.translate(0,-r-9);c.rotate(-angle);c.font='bold 12px Georgia,serif';c.fillStyle='#ffdc94';c.textAlign='center';c.textBaseline='middle';c.fillText('N',0,0)
 c.restore()
}
export function atlas(g,modal,cancel,names,lands){
 const {M,S,p}=g,en=document.documentElement.lang.startsWith('en')
 const tr=(zh,eng)=>en?eng:zh
 const home=clamp(Math.round(floor(p)),0,M.floors.length-1),floors=M.floors,keys=g.enemies.filter(e=>e.key&&e.stage===S.stage&&e.hp>0)
 const goals=[]
 const title=lands[S.zone][0]
 const buttons=floors.map((pair,i)=>{
   const label=pair[en?1:0]||pair[0]
   const badges=(home===i?svg('player'):'')+(goals.some(o=>floor(o)===i)?svg(keys.length?'key':S.stage===2?'exit':'gate'):'')
   return '<button type="button"><b>'+(i+1)+'F</b>'+label+badges+'</button>'
 }).join('')
 const body='<section id="carto" aria-label="'+tr('区域地图','Area map')+'"><div class="levels">'+buttons+'</div>'+
   '<div class="sheet"><canvas tabindex="0" aria-label="'+tr('区域地图','Area map')+'"></canvas><div class="tools">'+
   '<button aria-label="'+tr('放大','Zoom in')+'">+</button><button aria-label="'+tr('缩小','Zoom out')+'">−</button>'+
   '<button aria-label="'+tr('回到所在层','Return to current floor')+'"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.3"/><circle cx="12" cy="12" r="1.5"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></svg></button>'+
   '</div></div><div class="key"></div></section><style>'+styles+'</style>'
 let observer
 const finish=()=>{observer?.disconnect();cancel()}
 modal('<span>'+['I','II','III','IV','V','VI'][S.zone]+'</span>'+title,body,[[tr('返回','Back'),finish,'primary']],finish)
 const panel=document.getElementById('carto'),canvas=panel.querySelector('canvas'),c=canvas.getContext('2d')
 const tabs=[...panel.querySelectorAll('.levels button')],tools=[...panel.querySelectorAll('.tools button')]
 const charts=new Map(),paths=Object.fromEntries(Object.entries(ink).map(([k,v])=>[k,new Path2D(v[1])]))
 let layer=home,zoom=1,panX=0,panY=0,drag=null,targets=[]
 let w=0,h=0,ratio=1,forceNorth=false
 function pick(i){
  layer=i;zoom=1;panX=panY=0;drag=null
  if(!charts.has(i)){
    let cells=M.cells
    if(M.span?.done&&i===0){
      cells=cells.slice()
      for(let x=38;x<44;x++)for(let z=-14;z< -6;z++)cells.push({x,z,layer:0})
    }
    charts.set(i,chart(cells,M.stairs||[],i))
  }
  tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',String(i===j)))
  const pins=[]
  const add=(o,k,name)=>{if(o&&(o===p?home:floor(o))===layer)pins.push({o,k,name})}
  for(const o of M.marks)if(!S.read.includes(o.id))add(o,'mark')
  for(const o of M.treasures)if(!S.found.includes(o.id)&&Math.hypot(o.x-p.x,o.z-p.z,o.y-p.y)<12)add(o,'treasure')
  for(const o of M.shrines)if(o.stage<=S.stage)add(o,'rest')
  if(M.bell&&S.stage<=M.bell.stage&&!M.bell.lit)add(M.bell,'bell')
  for(const o of g.enemies)if(o.hp>0&&o.boss&&g.boss===o)add(o,'boss',names[o.kind-1])
  for(const o of keys)if(Math.hypot(o.x-p.x,o.z-p.z,o.y-p.y)<15)add(o,'key')
  if(!keys.length&&S.stage<2&&!g.sealed(S.stage)&&S.zone<2)add(M.gates[S.stage],'gate')
  if(S.stage===2)add(M.exit,'exit')
  add(S.lost,'lost');add(p,'player')
  const used=new Set(pins.map(o=>o.k))
  if(charts.get(i).runs.length)used.add('stair')
  charts.get(i).pins=pins
  panel.querySelector('.key').innerHTML=Object.keys(ink).filter(k=>used.has(k)).map(k=>'<span>'+svg(k)+ink[k][en?3:2]+'</span>').join('')
  resize()
 }
 function resize(){
  const r=canvas.getBoundingClientRect()
  if(!r.width||!r.height)return
  w=r.width;h=r.height;ratio=Math.min(2.5,window.devicePixelRatio||1)
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  paint()
 }
 function paint(){
  if(!w||!h)return
  const {surface,rim,runs,bounds:[a,b,d,e],pins}=charts.get(layer)
  const small=w<530||h<365,pad=small?16:32,side=small?41:52,aw=w-side-pad,ah=h-pad*2
  const dx=d-a,dz=e-b
  // On short landscape screens let very long maps run left to right.
  const portraitScale=Math.min(aw/dx,ah/dz),rotatedScale=Math.min(aw/dz,ah/dx)
  const rotate=!forceNorth&&h<460&&w>h*1.45&&rotatedScale>1.42*portraitScale
  const theta=rotate?Math.PI/2:0,q=(rotate?rotatedScale:portraitScale)*zoom
  const mapW=(rotate?dz:dx)*q,mapH=(rotate?dx:dz)*q
  const xLimit=Math.max(0,(mapW-aw)/2),yLimit=Math.max(0,(mapH-ah)/2)
  panX=clamp(panX,-xLimit,xLimit);panY=clamp(panY,-yLimit,yLimit)
  const cx=pad+aw/2+panX,cy=h/2+panY,mx=(a+d)*.5,mz=(b+e)*.5
  const loc=(x,z)=>rotate?[cx-(z-mz)*q,cy+(x-mx)*q]:[cx+(x-mx)*q,cy+(z-mz)*q]
  tools[0].disabled=zoom>=4;tools[1].disabled=zoom<=1
  canvas.style.cursor=zoom>1?'grab':'default'
  c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h)
  c.strokeStyle='#9f87541c';c.lineWidth=1;c.beginPath()
  const step=q*(q<3.5?20:q<9?10:5)
  const [gx,gy]=loc(0,0)
  if(step>1){
   for(let x=gx%step;x<w;x+=step){c.moveTo(x,0);c.lineTo(x,h)}
   for(let y=gy%step;y<h;y+=step){c.moveTo(0,y);c.lineTo(w,y)}
  }
  c.stroke()
  c.save();c.translate(cx,cy);c.rotate(theta);c.scale(q,q);c.translate(-mx,-mz)
  c.lineCap='round';c.lineJoin='round'
  c.strokeStyle='#0a0c0ead';c.lineWidth=7/q;c.stroke(rim)
  const gradient=c.createLinearGradient(a,b,d,e)
  gradient.addColorStop(0,'#817459');gradient.addColorStop(.48,'#655745');gradient.addColorStop(1,'#594936')
  c.fillStyle=gradient;c.fill(surface)
  c.save();c.clip(surface)
  c.strokeStyle='#1d140e3d';c.lineWidth=4.4/q;c.stroke(rim)
  c.lineWidth=.8/q;c.strokeStyle='#f6dc9e1a';c.beginPath()
  for(let z=b;z<e;z+=Math.max(1,6/q)){
   c.moveTo(a,z);c.lineTo(d,z)
  }
  c.stroke();c.restore()
  c.strokeStyle='#cfae73';c.lineWidth=1.15/q;c.stroke(rim)
  targets=[]
  for(const o of runs){
   const {x,z,dx,dz,len,w:width}=o
   c.save();c.translate(x,z);c.rotate(Math.atan2(dz,dx))
   c.fillStyle='#1c4546';c.fillRect(0,-width/2,len,width)
   c.strokeStyle='#86bfb8';c.lineWidth=1/q;c.strokeRect(0,-width/2,len,width)
   c.beginPath()
   for(let t=3/q;t<len;t+=Math.max(1,3/q)){
    c.moveTo(t,-width*.48);c.lineTo(t,width*.48)
   }
   c.stroke();c.restore()
   const pos=loc(x+dx*len*.5,z+dz*len*.5)
   targets.push({x:pos[0],y:pos[1],to:floor(o)+(floor(o)===layer?1:0),up:floor(o)===layer})
  }
  c.restore()
  const size=small?8.6:11,areas=[[w-side-6,0,w,h]],labels=[]
  for(const t of targets){
   c.save();c.translate(t.x,t.y);c.strokeStyle='#123537';c.lineWidth=4;c.lineJoin='round';c.lineCap='round'
   c.beginPath();const dir=t.up?-1:1
   c.moveTo(-4,-dir);c.lineTo(0,4*dir);c.lineTo(4,-dir);c.stroke()
   c.strokeStyle='#b6ffef';c.lineWidth=2;c.stroke();c.restore()
   areas.push([t.x-7,t.y-7,t.x+7,t.y+7])
  }
  for(const {o,k,name} of pins){
   const [x,y]=loc(o.x,o.z)
   if(x<0||x>w||y<0||y>h)continue
   const player=k==='player',r=player?size*1.18:size
   c.save();c.translate(x,y)
   c.fillStyle='#0d1113';c.strokeStyle=ink[k][0];c.lineWidth=1.1
   c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.stroke()
   if(player){
    c.rotate(p.yaw+theta)
    c.fillStyle='#fffbe443';c.beginPath();c.moveTo(0,-r);c.lineTo(-r*.95,-2.3*r);c.lineTo(r*.95,-2.3*r);c.fill()
   }
   c.scale(r/10,r/10);c.fillStyle=ink[k][0];c.fill(paths[k],'evenodd');c.restore()
   areas.push([x-r-2,y-r-2,x+r+2,y+r+2])
   if(name)labels.push({x,y,text:name,color:'#ffc1a8'})
  }
  for(const o of M.labels||[]){
   if(floor(o)!==layer)continue
   const [x,y]=loc(o.x,o.z)
   labels.push({x,y,text:tr(o.zh,o.en),color:'#f3e3bf'})
  }
  const font=small?12:14
  c.font='500 '+font+'px system-ui,sans-serif';c.textBaseline='middle';c.textAlign='center'
  for(const {x,y,text,color} of labels){
   if(!text||x<0||y<0||x>w||y>h)continue
   const width=c.measureText(text).width+10,ht=font+6,gap=size+5
   const ly=y-ht*.5
   for(const [xx,yy] of [[x+gap,ly],[x-gap-width,ly],[x-width*.5,y-gap-ht],[x-width*.5,y+gap],[x+gap,y-gap-ht],[x-gap-width,y-gap-ht],[x+gap,y+gap],[x-gap-width,y+gap]]){
    const right=xx+width,bottom=yy+ht
    if(xx<3||right>w-4||yy<3||bottom>h-3)continue
    if(areas.some(([l,t,r,b])=>xx<r&&yy<b&&right>l&&bottom>t))continue
    c.fillStyle='#0c0f10cb';c.fillRect(xx,yy,width,ht)
    c.fillStyle=color;c.fillText(text,xx+width/2,yy+ht/2)
    areas.push([xx-2,yy-2,right+2,bottom+2]);break
   }
  }
  compass(c,w-(small?24:32),small?31:41,small?14:19,theta)
 }
 function magnify(k){
  const next=clamp(zoom*k,1,4)
  panX*=next/zoom;panY*=next/zoom;zoom=next;paint()
 }
 tabs.forEach((t,i)=>t.onclick=()=>pick(i))
 tools[0].onclick=()=>magnify(Math.SQRT2);tools[1].onclick=()=>magnify(Math.SQRT1_2)
 tools[2].onclick=()=>pick(home)
 canvas.onpointerdown=e=>{
  if(drag)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:panX,sy:panY}
 }
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId||zoom<=1)return
  panX=drag.sx+e.clientX-drag.x;panY=drag.sy+e.clientY-drag.y;paint()
 }
 canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null}
 canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7
  drag=null
  if(!tap)return
  const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
  const d=t=>Math.hypot(x-t.x,y-t.y)
  if(Math.hypot(x-w+(w<530||h<365?24:32),y-(w<530||h<365?31:41))<23){forceNorth=!forceNorth;zoom=1;panX=panY=0;paint();return}
  const t=targets.filter(t=>d(t)<16).sort((a,b)=>d(a)-d(b))[0]
  if(t&&tabs[t.to])pick(t.to)
 }
 panel.onkeydown=e=>{
  if(e.code==='KeyM'){e.preventDefault();finish()}
  if(e.key==='+'||e.key==='=')magnify(Math.SQRT2)
  if(e.key==='-')magnify(Math.SQRT1_2)
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();pick((layer+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length);tabs[layer].focus()
  }
 }
 pick(home)
 if(typeof ResizeObserver!=='undefined'){
  observer=new ResizeObserver(resize);observer.observe(canvas)
 }
 canvas.focus({preventScroll:true})
}
