// Draw at button size with local gradient IDs. The fill line follows real charges.
export function vial(id,blue,left,total){
 const [shine,top,base]=blue?['#b3fcff','#49ccff','#153c99']:['#fff0a6','#ff7144','#9b1721']
 const fluid=left?Math.round(50-26*left/total):50
 return `<svg viewBox="0 0 44 58" aria-hidden="true" class="vial">
 <defs>
 <linearGradient id="${id}rim" x1="0" y1="0" x2="1" y2=".3"><stop stop-color="#885630"/><stop offset=".4" stop-color="#ffedb6"/><stop offset=".68" stop-color="#bc8042"/><stop offset="1" stop-color="#ffe7a3"/></linearGradient>
 <linearGradient id="${id}ink" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${shine}"/><stop offset=".19" stop-color="${top}"/><stop offset="1" stop-color="${base}"/></linearGradient>
 <clipPath id="${id}glass"><path d="M18 17Q19 24 12 26C1 32 10 47 22 51C34 47 43 32 32 26Q25 24 26 17Z"/></clipPath>
 </defs>
 <g fill="#161318" stroke="url(#${id}rim)" stroke-width="1.5" stroke-linejoin="round">
 <path d="M16 4L22 1L28 4L27 10H17Z" fill="#8b4b26"/>
 <path d="M15 12L15 20Q14 22 9 25C-2 34 8 49 22 55C36 49 46 34 35 25Q30 22 29 20L29 12Z"/>
 <path d="M11 9H33L30 14H14ZM14 17L22 19L30 17L29 20L22 23L15 20Z" fill="url(#${id}rim)"/>
 </g>
 <g clip-path="url(#${id}glass)"><rect width="44" height="58" fill="${left?base:'#46414a'}" opacity=".42"/>
 <path d="M3 ${fluid}q10 -3 19 0t19 0v30H3Z" fill="url(#${id}ink)"/>
 <path d="M16 26Q8 31 12 38" stroke="#fff9de" stroke-linecap="round" stroke-width="2.4" opacity=".7" fill="none"/>
 </g>
 <g stroke="url(#${id}rim)" fill="none" stroke-width="1.35">
 <path d="M6 28Q9 42 22 46Q35 42 38 28M13 23L22 29L31 23M22 46V55"/>
 <path d="M22 28L27 36L22 44L17 36Z" fill="${left?base:'#373339'}"/></g>
 <path d="M22 31L24 36L22 41L20 36Z" fill="${left?shine:'#9c9187'}"/></svg>`
}
