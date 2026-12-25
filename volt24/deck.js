// A card's ID is its suit * 13 + its zero-based rank. Draw without replacement.
globalThis.VoltDeck=(()=>{
 'use strict'
 const rank=id=>id%13+1, suit=id=>Math.floor(id/13)
 function random(bound){
  const limit=4294967296-4294967296%bound, x=new Uint32Array(1)
  do{crypto.getRandomValues(x)}while(x[0]>=limit)
  return x[0]%bound
 }
 function shuffle(){
  const ids=Array.from({length:52},(_,i)=>i)
  for(let i=51;i>0;i--){
   const j=random(i+1)
   ;[ids[i],ids[j]]=[ids[j],ids[i]]
  }
  return ids
 }
 return {rank,suit,random,shuffle}
})()
