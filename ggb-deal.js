// The only face-up targets are DOM nodes for the local hand, in draw order.
// Other seats receive identical backs. No hidden cards or shuffle seeds needed.
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const point = el => {
  const r=el.getBoundingClientRect()
  return {x:r.left+r.width/2, y:r.top+r.height/2, w:r.width}
}
export function canAnimateDeal(){
  return !document.hidden && !reduce() && !!Element.prototype.animate
}

// Reflow from drawn order to the sorted hand without jumping the cards.
export function handPositions(selector) {
  return new Map([...document.querySelectorAll(selector)].map(card=>[card.dataset.id??card.dataset.card,point(card)]))
}
export function settleHand(selector, before) {
  if (!before || reduce() || !Element.prototype.animate) return
  const cards=Array.from(document.querySelectorAll(selector))
  const positions=cards.map(point)
  cards.forEach((card,i)=>{
    const from=before.get(card.dataset.id??card.dataset.card), to=positions[i]
    if (!from) return
    const x=from.x-to.x, y=from.y-to.y
    if(Math.abs(x)+Math.abs(y)<1)return
    card.animate([
      {transform:'translate('+x+'px,'+y+'px)'},
      {transform:'translate(0,0)'}
    ],{duration:280,delay:Math.min(i*5,75),fill:'backwards',easing:'cubic-bezier(.22,.78,.2,1)'})
  })
}

// A short cut, then an actual round-robin deal. Only the cards currently
// moving are mounted. All seats share one clock even on slow frames.
export function dealIn({source, targets, cards, me, first, quick, count, tick, done}) {
  const pile=point(source)
  const destinations=targets.map(el=>el&&point(el))
  const slots=cards.map(point)
  const size=Math.min(47, Math.max(28,pile.w))
  const layer=document.createElement('div')
  layer.setAttribute('aria-hidden','true')
  layer.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:4;contain:strict'
  const back=document.createElement('i')
  back.style.cssText='position:absolute;box-sizing:border-box;width:'+size+'px;height:'+size*1.4+'px;left:'+(pile.x-size/2)+'px;top:'+(pile.y-size*.7)+'px;border:2px solid #ffefcd;border-radius:5px;box-shadow:0 3px 7px #00161060,inset 0 0 0 1px #e4be77;background:repeating-linear-gradient(45deg,#ffebae2e 0 1px,transparent 1px 6px),repeating-linear-gradient(-45deg,#ffebae29 0 1px,transparent 1px 6px),linear-gradient(150deg,#b34732,#6b1621);display:grid;place-items:center;color:#fce1a0;font:normal '+size*.49+'px Georgia,serif'
  back.innerHTML='<span style="display:grid;place-items:center;width:68%;aspect-ratio:1;background:#8a2026;border:1px solid #f5d591;border-radius:50%">♦</span>'
  document.body.append(layer)
  const flight=quick?150:270, cut=quick?115:275
  const seats=targets.length, total=seats*cards.length
  const gap=quick?8:seats===4?19:21
  const deck=[]
  for(let i=0;i<4;i++){
    const card=back.cloneNode(true)
    layer.append(card);deck.push(card)
    const side=i%2?1:-1
    card.style.translate='0 '+(-i*1.4)+'px'
    card.animate([{transform:'translateY(-9px)',opacity:0},
      {transform:'translateX('+side*size*.65+'px) rotate('+side*16+'deg)',opacity:1,offset:.44},
      {transform:'translateX(0) rotate(0deg)',opacity:1}
    ],{duration:cut,easing:'ease-in-out'})
  }
  for(const card of cards)card.style.visibility='hidden'
  for(let seat=0;seat<seats;seat++)count(seat,0)
  const start=performance.now()
  let sent=0,landed=0,frame,lastSound=-100
  function send(index,late) {
    const seat=(first+index)%seats, local=seat===me
    const to=local?slots[Math.floor(index/seats)]:destinations[seat]
    const x=to.x-pile.x,y=to.y-pile.y
    const tilt=(x<0?-1:1)*(12+index%5)
    const piece=back.cloneNode(true)
    layer.append(piece)
    const go=piece.animate([
      {transform:'translate(0,-4px) rotate(0deg)',opacity:1},
      {transform:'translate('+x*.54+'px,'+(y*.54-Math.min(22,Math.abs(x)*.12+8))+'px) rotate('+tilt+'deg) scale(.95)',opacity:1,offset:.49},
      {transform:'translate('+x+'px,'+y+'px) rotate(0deg) scale('+(local?Math.min(1.35,to.w/size):.48)+') rotateY('+(local?90:0)+'deg)',opacity:local?1:0}
    ], {duration:flight, delay:-late, easing:'cubic-bezier(.29,.04,.24,1)',fill:'forwards'})
    go.onfinish=()=>piece.remove()
  }
  function animate(now) {
    const t=now-start-cut
    while(sent<total && sent*gap<=t){
      const late=t-sent*gap
      if(late<flight)send(sent,late)
      sent++
    }
    while(landed<total && landed*gap+flight<=t){
      const seat=(first+landed)%seats, i=Math.floor(landed/seats)
      count(seat,i+1)
      if(seat===me){
        const face=cards[i]
        face.style.visibility=''
        if(t-landed*gap-flight<90)face.animate([
          {transform:'perspective(380px) rotateY(-85deg) translateY(-5px)'},
          {transform:'perspective(380px) rotateY(0deg) translateY(0)'}
        ],{duration:135,easing:'ease-out'})
        if(now-lastSound>62){tick();lastSound=now}
      }
      landed++
    }
    if(deck.length>1 && sent>=total*(5-deck.length)/4)deck.pop().remove()
    if(t>=(total-1)*gap+flight+120){dispose();done();return}
    frame=requestAnimationFrame(animate)
  }
  function dispose(){
    cancelAnimationFrame(frame);layer.remove()
    for(const card of cards)card.style.visibility=''
  }
  frame=requestAnimationFrame(animate)
  return dispose
}
