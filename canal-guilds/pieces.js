const line={
  friends:'M14 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM3 20v-2a7 5 0 0 1 14 0v2M17 4a3.4 3.4 0 0 1 0 6.6M19 14q3 1 3 5',
  back:'M21 12H3m7-7-7 7 7 7',
  next:'m9 5 7 7-7 7',
  quit:'m5 5 14 14M19 5 5 19',
  gear:'M4 6h4m4 0h8M4 18h8m4 0h4M4 12h10m4 0h2M8 3v6m8 0v6m-2 0v6',
  sound:'M4 9h4l5-4v14l-5-4H4zM16 8q4 4 0 8m3-11q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zm13 0 6 6m0-6-6 6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9h4m6 0h4',
  scroll:'M4 4h15a2 2 0 0 1 2 2v2h-4m0 9H3v1a2 2 0 0 0 2 2h13a1.5 1.5 0 0 1-1-1V6a2 2 0 0 1 2-2M4 4a1.5 1.5 0 0 1 1 2v11m3-8h6m-6 4h5',
  hint:'M8 18h8m-7 3h6M9 15C8 13 5 12 5 8a7 6 0 0 1 14 0c0 4-3 5-4 7Zm3-1V9m-2-1 2 2 2-2',
  menu:'M3 6h18M3 12h18M3 18h18',
  undo:'M3 4v6h6m-6 0c7-11 19-6 18 3-1 7-9 9-14 5',
  fast:'M3 6v12l8-6Zm9 0v12l8-6Zm9-1v14',
  yes:'m4 12 5 5L20 6',
  flag:'M5 22V3c6-6 9 5 16 0l-3 5 3 5c-6 4-10-6-16-1',
  ship:'M2 16q9 2 20-1l-4 5H6zm9 0V2Q7 6 4 13h7m3 0V4q5 4 6 8z',
  branch:'M2 10q7-1 10-8 3 7 10 8M4 10h16m-15 3v6m14-6v6m-9 0v-5h4v5M2 20h20',
  crown:'M3 7l5 4 4-7 4 7 5-4-2 10H5Zm3 13h12',
  person:'M15.5 7A3.5 3.5 0 1 1 8.5 7a3.5 3.5 0 0 1 7 0ZM5 20c0-9 14-9 14 0Z'
}
export const icon=n=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+line[n]+'"/></svg>'
// Three kinds of goods and a square-holed cash coin, legible down to 18 pixels.
const tiles=[
'<path fill="#356248" d="M17 30C10 23 1 22 3 7c14 3 18 8 14 23Z"/><path fill="#77a64f" d="M15 29C13 16 14 7 33 2Q32 21 15 29Z"/><path fill="#a2c56b" d="M16 29q8-14 18-11c-2 9-12 12-18 11Z"/><path stroke="#f4dc87" fill="none" d="m6 12 9 15 13-18M12 33l4-6 13-6"/>',
'<path fill="#a6382e" d="M9 8l17-5q8 0 9 10L21 31 3 21Z"/><path fill="#df5744" d="M4 13q3-7 9-5l15 6q-3 4-1 8l5 3-17 7L2 25Z"/><path fill="#fddc95" d="m15 9 4 1-3 17-4-1z"/><path fill="#9a2e29" d="M4 20q4-4 10 1l10 5-9 6L3 26q-2-3 1-6Z"/><path fill="none" stroke="#ffbb75" stroke-width="1.6" d="M10 25q-2-4-4-1t8 5l6-3m2-18 7-2"/>',
'<path fill="#f7f3d8" d="M12 3h12l-2 5q0 3 6 7c6 6-3 15-3 15v3H11v-3s-9-9-3-15q6-4 6-7Z"/><path fill="#a7c9d5" stroke="none" d="M23 12q4 12-7 18h8q11-11-1-18Z"/><path fill="#246599" d="M12 3h12v3H12zm-1 27h14v3H11z"/><path stroke="#245487" stroke-width="2" fill="none" d="M11 13q7 3 14 0M7 20q4-5 7 0t7 0 8 0M9 25q7 3 18 0"/>',
'<circle cx="18" cy="19" r="15" fill="#bc7021"/><circle cx="18" cy="17" r="15" fill="#f3bb4c"/><circle cx="18" cy="17" r="12" fill="#d7922d" stroke="#ffdb76" stroke-width="2"/><path fill="#574229" stroke="#ffda71" stroke-width="2.5" d="M13 12h10v10H13z"/><path stroke="#fff5ae" stroke-width="2" fill="none" d="M5 15Q7 6 16 4"/>'
]
export const token=(j,label='')=>'<svg class="token t'+j+'" role="img" aria-label="'+label+'" viewBox="0 0 36 36" stroke="#493214" stroke-width="1.2" stroke-linejoin="round">'+tiles[j]+'</svg>'
export function worker(i){
  return `<svg viewBox="0 0 36 42" aria-hidden="true" class="pawn clan${i}"><g stroke="#462e1f" stroke-linejoin="round" stroke-width="1.2"><ellipse cx="18" cy="36" rx="14.5" ry="4.5" fill="#67452b"/><path d="M13 14Q11 24 5 33q11 8 26 0-6-10-8-19z" fill="var(--tone)"/><rect x="10" y="12" width="16" height="10" rx="5" fill="#e9be80"/><path d="M4 14 16 4q2-5 4 0l12 10Q18 21 4 14" fill="var(--tone)"/><path d="m11 13 6-8m-4 19-4 8m6-10 4 5 4-5M6 34q12 4 24 0" fill="none" stroke="#ffe4a5" stroke-width="1.6"/></g></svg>`
}
const skyline=[
  '<path d="M15 47h12v-8l11-6 8 6v8m0-2q4-23 27-23t28 23h-5c-6-24-39-24-46 0Z"/><path d="M67 21V14h11v7M61 15q11-5 11-13 1 9 13 13Z"/>',
  '<path d="M10 47h85v-8H10zm3-8V28h24v11m-27-11q16-6 18-12 2 6 14 12Z M39 39V21h28v18m-34-18Q53 14 54 4q3 11 19 17Z M69 39V29h23v10M64 29q16-6 17-12 2 7 16 12Z M49 39V27h9v12"/>',
  '<path d="M53 46h26V34H53zm-4-12q5-1 9-5V15h16v14l9 5ZM55 15q10-6 11-14 2 9 11 14Zm-3 9q7-2 14-7 6 5 14 7Z M8 47l7-7h29l8 7zm72 0 6-8h24v8Z"/>'
]
export const town=j=>`<svg aria-hidden="true" class="vista" viewBox="0 0 120 62" fill="currentColor"><path opacity=".26" d="M0 45L9 26l5 2 9-15 12 13 4-3 7 10 12-14 13 6 13-15 3 3 4-8 31 43H0Z"/><g stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" fill="none">${skyline[j]}<path d="M2 47h116M10 51h43m26 1h32M44 55h52m-80 2h21M18 11q4-1 6 2 1-4 6-4m65 8q3-2 6 1 1-3 5-3"/></g></svg>`
let context,master
function pluck(hz,delay,vol,len){
  const t=context.currentTime+delay
  for(const [mul,amp] of [[1,1],[2,.32],[3.01,.12],[5,.08]]){
    const osc=context.createOscillator(),g=context.createGain()
    osc.frequency.setValueAtTime(hz*mul*1.015,t);osc.frequency.exponentialRampToValueAtTime(hz*mul,t+.052)
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp*vol,t+.008)
    g.gain.exponentialRampToValueAtTime(.0001,t+len/Math.sqrt(mul))
    osc.connect(g);g.connect(master);osc.start(t);osc.stop(t+len+.1)
  }
}
export function playSound(name){
  try{
    if(!context){context=new (window.AudioContext||window.webkitAudioContext)();master=context.createGain();master.gain.value=.48;master.connect(context.destination)}
    if(context.state==='suspended')context.resume().catch(()=>{})
    const songs={start:[220,330,495,554,660],win:[294,440,494,587,880,988,1174],season:[294,392,587],market:[554,880],sail:[330,440,660,880],build:[147,220,294,440],pick:[392],drop:[196,294],tap:[493]}
    const n=songs[name]||songs.tap
    n.forEach((f,i)=>pluck(f,i*(n.length>2?.115:.05),name==='tap'?.072:.13,n.length>2?1.9:.55))
  }catch{}
}
