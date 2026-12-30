// The card faces, felt stamp and controls share a single set of vector shapes.
const Cards = (() => {
  'use strict'
  const icons = {
    back:'<path d="m15 5-7 7 7 7"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    moves:'<path d="M4 7h16l-4-4m4 14H4l4 4"/>',
    time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    score:'<path d="m12 2.5 2.9 6 6.6.9-4.8 4.7 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5-4.8-4.7 6.6-.9Z"/>',
    help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.8 2.4C12.6 12.3 12 12.5 12 14m0 3h.01"/>',
    sound:'<path d="M11 4 5.8 8.2H2.5v7.6h3.3L11 20ZM15.3 8.7a5 5 0 0 1 0 6.6m3-10a9.8 9.8 0 0 1 0 13.4"/>',
    mute:'<path d="M11 4 5.8 8.2H2.5v7.6h3.3L11 20ZM16 9l6 6m0-6-6 6"/>',
    close:'<path d="M5 5l14 14M5 19 19 5"/>',
    undo:'<path d="M9 4 3 10l6 6M3 10h11c4 0 6.5 2.8 6.5 6s-2 5-4.5 5"/>',
    redo:'<path d="m15 4 6 6-6 6m6-6H10c-4 0-6.5 2.8-6.5 6s2 5 4.5 5"/>',
    hint:'<path d="M9.2 16.5c0-3.5-4-3.8-4-8.1a6.8 6.8 0 0 1 13.6 0c0 4.3-4 4.6-4 8.1ZM9.5 20h5M11 22.5h2"/>',
    new:'<rect x="10" y="3" width="11" height="16" rx="2"/><path d="M6.5 5.2 3 6a2 2 0 0 0-1.4 2.5l3.2 12a2 2 0 0 0 2.5 1.3l3.2-.8M13 11h5m-2.5-2.5v5"/>',
    restart:'<path d="M3 4v6h6M3.4 10A9 9 0 1 1 5 18"/>',
    crown:'<path d="m3 6 5 5 4-7 4 7 5-5-2 11H5ZM6 20h12"/>',
    check:'<path d="m5 12 4 4 10-10"/>'
  }
  const icon = k => '<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon) })

  // Engraved, radial spiderweb. One ray and sector repeated at 22.5°.
  const web = document.querySelector('#web')
  const ring = r => '<circle fill="none" stroke="currentColor" r="'+r+'"/>'
  let sector = '<path d="M0 -33V-100"/><use href="#diamond" y="-99" stroke="none"/>'
  for (const r of [46,62,82,97]) {
    sector += '<path d="M0 -'+r+'Q'+r*.167+' -'+r*.83+' '+r*.38268+' -'+r*.92388+'"/>'
  }
  web.innerHTML = '<g stroke-width=".9">'+ring(33)+ring(37)+ring(104)+ring(107)+'</g>'+
    Array.from({length:16},(_,i)=>'<g transform="rotate('+22.5*i+')" stroke="currentColor" stroke-width=".8" fill="none">'+sector+'</g>').join('')
  const ranks = ['','A','2','3','4','5','6','7','8','9','10','J','Q','K']
  const signs = ['♠','♥','♣','♦']
  const pip = (s,x,y,size,flip=false) => '<use href="#s'+s+'" transform="translate('+x+' '+y+') '+(flip?'rotate(180) ':'')+'scale('+(size/24)+') translate(-12 -12)"/>'
  const mark = s => '<svg class="suit suit'+s+'" viewBox="0 0 24 24" aria-hidden="true"><use href="#s'+s+'"/></svg>'
  const group = n => Array.from({length:n},(_,i)=>mark(i)).join('')
  const faceName = (id,n) => ranks[Spider.rank(id)] + signs[Spider.suit(id,n)]

  // Three miniature court portraits, with suit-specific emblems and robes.
  const ink='#132942', ruby='#aa3042', gold='#e9b447', light='#ffdf97', paper='#fff1d0'
  const heads = [
    '<path d="M30 50Q23 43 28 32L50 28 56 46 45 51Z" fill="'+ink+'"/><path d="M22 36Q28 13 47 24L59 33 48 36Z" fill="'+ruby+'"/><path d="m27 31 10-5m-5 4 1 5" fill="none" stroke="'+gold+'"/><path d="M31 36Q16 26 19 9L25 17 28 12 31 28Z" fill="'+gold+'"/>',
    '<path d="M35 31Q14 43 23 69L33 75 44 69 49 33Z" fill="'+ruby+'"/><path fill="none" stroke="'+gold+'" stroke-width="3" d="M38 34Q22 45 29 69M42 36Q31 45 36 67M45 37Q38 45 43 62"/><path d="M34 37 26 21 41 28 44 13 51 27 59 22 55 34Z" fill="'+gold+'"/>',
    '<path d="M43 33Q20 34 26 54L22 59 37 67 48 45Z" fill="'+ink+'"/><path d="M34 37 27 15 39 23 44 11 51 23 59 15 55 34Z" fill="'+gold+'"/><path d="M32 27 56 26 55 31 34 32Z" fill="'+ruby+'"/>'
  ]
  function royal(rank, suit) {
    const cloth = suit%2 ? ruby : ink
    const edge = suit%2 ? ink : ruby
    const hair = rank === 12 ? gold : ink
    return `<g id="court${rank}s${suit}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round">
      <rect x="2" y="2" width="80" height="94" fill="#f0dca5" rx="2"/>
      <rect x="5" y="5" width="74" height="88" fill="#fff9e9" stroke="${gold}"/>
      <path d="M9 9h14L9 23ZM75 9H61l14 14ZM9 89V75l14 14ZM75 89V75L61 89Z" fill="${edge}" stroke="none"/>
      <path d="M40 51 53 50 52 64 32 64Z" fill="${paper}"/>
      ${heads[rank-11]}
      <path d="M32 38 37 32 54 32 55 40 60 46 55 47 54 55Q52 60 43 57L35 49Z" fill="${paper}"/>
      <path d="M46 38q4-3 7 0m-6 3h4m-1-1v2" stroke-width="1.8" fill="none"/>
      <path d="M49 51h5" stroke="${ruby}" stroke-width="2"/>
      <path d="M31 35q5-5 12-2-6 5-3 10l-3 2-2 9-4-3-2 5q-4-9 2-21Z" fill="${hair}"/>
      <path d="M34 38q-3 3-2 11m5-13-2 5m-8 9 1-9" fill="none" stroke="${rank===12?ruby:gold}"/>
      ${rank===13?'<path d="M37 43Q42 54 55 55L48 69Q34 60 37 43M42 50Q52 43 56 50L51 49 44 54Z" fill="'+ink+'"/><path d="M42 54l5 8m0-6 2 3" stroke="'+gold+'"/>':''}
      <path d="M12 89 14 73Q19 64 34 60L45 69 53 60Q70 63 71 82L72 89Z" fill="${cloth}"/>
      <path d="M29 62 35 59 58 89H47ZM37 74 55 59 61 64 45 81Z" fill="${gold}"/>
      <path d="m35 64 17 24M20 72l2 17m38-21 4 21" stroke="${light}" stroke-width="2"/>
      <path d="m16 88 8-11 7 11m25-17 6 7-6 6" stroke="${ruby}" fill="none" stroke-width="3"/>
      <circle cx="41" cy="75" r="5" fill="${edge}" stroke="${gold}" stroke-width="2.5"/>
      ${rank===13?'<path d="M67 88V24l4-10 4 10-4 64Z" fill="'+light+'"/><path d="M62 64h16v5H62Z" fill="'+gold+'"/>':
        rank===12?'<path d="M65 84 68 48m-1 14q-10-5-6-9Z" fill="#2f684a"/><circle cx="68" cy="44" r="7" fill="'+ruby+'"/><circle cx="68" cy="44" r="3" fill="'+gold+'"/>':
        '<path d="M69 89 64 51 68 50 73 89Z" fill="'+gold+'"/><path d="M65 53 59 44 64 32 72 43Z" fill="'+edge+'"/>'}
      <g stroke="none">${pip(suit,15,38,14)}</g>
    </g>`
  }
  let portraits=''
  for (let s=0;s<4;s++) for (let r=11;r<=13;r++) portraits+=royal(r,s)
  document.querySelector('#royals').innerHTML=portraits

  function center(r,s) {
    if (r>=11) return '<use href="#court'+r+'s'+s+'" transform="translate(16.5 32.8)scale(.798)"/>'
    if (r===1) return '<g transform="translate(50 72)scale(.345)" color="#bb8d49"><use href="#web"/></g>'+pip(s,50,72,53)
    if (r<=3) return pip(s,50,42,24)+pip(s,50,102,24,true)+(r===3?pip(s,50,72,24):'')
    const rows = r<=5 ? [43,101] : r<=8 ? [42,72,102] : [41,62,82,103]
    const middle = {5:[72],7:[56],8:[56,88],9:[72],10:[51,93]}[r] || []
    const size = r<=5 ? 23 : r<=8 ? 20 : 17.5
    return rows.map(y=>pip(s,28,y,size,y>72)+pip(s,72,y,size,y>72)).join('')+
      middle.map(y=>pip(s,50,y,size,y>72)).join('')
  }
  const cache = new Map()
  function face(id,n) {
    const r = Spider.rank(id), s = Spider.suit(id,n), key=r+13*s
    if (cache.has(key)) return cache.get(key)
    const corner = '<text x="6" y="26" font-size="29" font-weight="700" letter-spacing="-1.8">'+ranks[r]+'</text>'+pip(s,r===10?50:r===12?43:r===11?34:39,16,19)
    const html = `<svg class="face suit${s}" viewBox="0 0 100 144" preserveAspectRatio="none" aria-hidden="true">
    <g class="bigFace">${corner}<g transform="rotate(180 50 72)">${corner}</g>${center(r,s)}</g>
    <g class="smallFace"><text x="5" y="47" font-size="55" font-weight="700" letter-spacing="-4">${ranks[r]}</text>${pip(s,r===10?79:r===12?74:69,29,33)}
      ${r>=11?'<use href="#court'+r+'s'+s+'" transform="translate(13 54)scale(.88)"/>':pip(s,50,97, r===1?66:53)}
    </g></svg>`
    cache.set(key,html)
    return html
  }
  return {face, mark, group, faceName, icon}
})()
