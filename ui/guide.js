'use strict'
// Keep direct links usable without scripts. Only counts and visibility depend on filtering.
;(()=>{
 const filters=document.getElementById('filters')
 if(filters){
  filters.hidden=false
  filters.addEventListener('click',e=>{
   const value=e.target.closest('button')?.dataset.filter
   if(!value)return
   let total=0
   for(const tile of document.querySelectorAll('.tile')){
    tile.hidden=value!=='0'&&!(Number(tile.dataset.mode)&Number(value))&&tile.dataset.style!==value
    if(!tile.hidden)total++
   }
   for(const button of filters.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.filter===value))
   document.getElementById('total').textContent=total
  })
 }
 document.addEventListener('click',e=>{
  const id=e.target.closest('a[data-game]')?.dataset.game
  if(!id||e.defaultPrevented)return
  try{
   const key='ggb.app.recent.v1',prior=JSON.parse(localStorage.getItem(key)||'[]')
   if(Array.isArray(prior))localStorage.setItem(key,JSON.stringify([id,...prior.filter(x=>x!==id)].slice(0,22)))
  }catch{}
  window.ggbLobbyLaunch?.(id,'guide')
 })
})()
