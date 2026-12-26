const shapes={
 settings:'<path d="M9 4 10 2h4l1 2 2 1 2-.5 2.4 3.7-1.6 1.9v3.8l1.6 1.9-2.4 3.7-2-.5-2 1-1 2h-4l-1-2-2-1-2 .5-2.4-3.7 1.6-1.9v-3.8L2.6 8.2 5 4.5 7 5z"/><circle cx="12" cy="12" r="3.5"/>',
 gearbit:'<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="m12 0 10.3 6v12L12 24 1.7 18V6zM12 4 5.2 8v8l6.8 4 6.8-4V8z"/><path d="m12 6 5 3v6l-5 3-5-3V9z"/></g>',
 sound:'<path d="M11 3 5.8 8H2v8h3.8L11 21z" fill="currentColor"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M11 3 5.8 8H2v8h3.8L11 21z" fill="currentColor"/><path d="m16 9 6 6m-6 0 6-6"/>',
 loc:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
 swap:'<path d="M20.5 10a8.5 8.5 0 0 0-14.8-4L3 9m0-5v5h5m-4.5 5a8.5 8.5 0 0 0 14.8 4l2.7-3m0 5v-5h-5"/>',
 ammo:'<g fill="currentColor" stroke="none" transform="skewX(-8) translate(1.7 0)"><path d="M1.5 7 4 2l2.5 5v10h-5zm8-2L12 0l2.5 5v12h-5zm8 2L20 2l2.5 5v10h-5zM1 18.5h6V22H1zm8 0h6V22H9zm8 0h6V22h-6z"/></g>',
 case:'<rect x="2" y="7" width="20" height="13" rx="1.6"/><path d="M8 7V4h8v3M6 7v13m12-13v13M9 13.5h6"/>',
 book:'<path d="m12 6-3-1-7-1v15l7 1 3 1 3-1 7-1V4l-7 1zM12 6v15M5.5 9l3 .6M5.5 13l3 .6"/>',
 pause:'<path stroke-width="4" stroke-linecap="butt" d="M8 4v16M16 4v16"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',check:'<path d="m3 12 6 6L21 5"/>',
 shield:'<path d="M12 22s8-4.5 8-11V5l-8-3-8 3v6c0 6.5 8 11 8 11Z"/><path d="M12 8v7m-3.5-3.5h7"/>',
 skull:'<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M2 10a10 9 0 1 1 20 0v5l-4 2v5h-3v-3h-2v3h-2v-3H9v3H6v-5l-4-2zm3-1 5 2v3H7l-2-2zm14 0-5 2v3h3l2-2z"/>',
 star:'<path fill="currentColor" stroke="none" d="m12 1 3.6 7.2 8 1.2-5.8 5.6 1.4 8-7.2-3.8L4.8 23l1.4-8L.4 9.4l8-1.2z"/>',
 play:'<path fill="currentColor" d="M6 3v18l14-9z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'
}
export const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round">'+shapes[id]+'</svg>'
export const tile=i=>'<i class="tile" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>'
export const pad=n=>String(n).padStart(2,'0')
export const timeStr=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))
export const $=id=>document.getElementById(id)
export function set(el,s){if(el.textContent!==String(s))el.textContent=s}
export function width(el,p){el.style.width=Math.min(100,Math.max(0,p*100)).toFixed(1)+'%'}
export function sparks(c,t,reduce){
 const a=c.getContext('2d'),w=c.width,h=c.height
 a.clearRect(0,0,w,h)
 if(reduce)return
 for(let i=0;i<76;i++){
  let p=(1+t*(.046+.025*Math.cos(i*9))+i*.399)%1
  let y=(1-p)*h,x=((Math.cos(i*131.3)+1)*.5*w+p*w*.08+Math.sin(t*1.54+i)*10)%w
  let size=(Math.cos(i*9.32)*.76+1.3)*(w>900?1.25:.95)
  a.globalAlpha=Math.sin(p*3.142)*(.6+.3*Math.cos(i*9.15+t*4))
  a.strokeStyle=i%2?'#ff8842':'#ffae52';a.shadowBlur=7;a.shadowColor='#ff4e00';a.lineWidth=size
  a.beginPath();a.moveTo(x,y);a.lineTo(x+size*1.4,y-1.8*size);a.stroke()
 }
 a.shadowBlur=0;a.globalAlpha=1
}
