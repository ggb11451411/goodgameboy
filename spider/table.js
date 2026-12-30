;(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const {t,locale} = SpiderText
  const {Game, won, score, legal, movable, accepts, hints, suit} = Spider
  const board = $('board'), panel = $('panel'), lift = $('lift')
  const modeKey = {1:'one', 2:'two', 4:'four'}
  const key = 'ggb.spider.v1', soundKey = 'ggb.spider.sound'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const cols = Array.from({length:10},(_,i)=>{
    const node = document.createElement('div')
    node.className='pile'
    node.dataset.col=i
    board.append(node)
    return node
  })
  let game, elapsed = 0, since = null, audio, sound = true, storageError = false
  let selected = null, hint = null, hintIndex = 0, drag = null, keyboard = null, toastTimer, winTimer
  let width, height, bounds, heldY = 0
  const coords = new Map()
  const label = (node, value) => node.setAttribute('aria-label',value)
  const attr = (id,name) => {
    label($(id),name)
    $(id).title = name
  }
  const state = () => game.state
  for (const id of ['help','audio','close','home']) attr(id,t(id))
  $('home').href = '/'+locale+'/'
  label(board,t('title'))
  for (const [id,k] of [['undo','Z'],['redo','Y'],['hint','H'],['deal','D']]) {
    $(id).setAttribute('aria-keyshortcuts',k)
    $(id).title=t(id)+' ('+k+')'
  }
  try {
    const raw=localStorage.getItem(key)
    sound=localStorage.getItem(soundKey)!=='off'
    if (raw) ({game,elapsed}=Game.load(raw))
  } catch {}
  const fresh=!game
  if (fresh) game=new Game()
  function toast(text, ms=2350) {
    clearTimeout(toastTimer)
    $('message').textContent=text
    $('message').classList.toggle('up',!!text)
    if (text) toastTimer=setTimeout(()=>toast(''),ms)
  }
  function totalTime() { return elapsed + (since===null?0:performance.now()-since) }
  function format(ms) {
    const seconds=Math.floor(ms/1000)
    return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
  }
  function save() {
    try {localStorage.setItem(key,game.save(totalTime()))}
    catch {
      if (!storageError) toast(t('noSave'))
      storageError=true
    }
  }
  function pause() {
    elapsed=totalTime()
    since=null
    $('clock').textContent=format(elapsed)
  }
  function startClock() {
    if (since===null && !document.hidden && !panel.open && !won(state()) && game.actions.length) since=performance.now()
  }
  window.ggbIsPlaying=()=>since!==null && !document.hidden && !panel.open && !won(state())
  setInterval(()=>{
    if (since!==null) $('clock').textContent=format(totalTime())
  },500)
  // Short filtered paper sounds, created only after a user gesture.
  function shuffleSound(times=1) {
    if (!sound) return
    try {
      audio ||= new (window.AudioContext||window.webkitAudioContext)()
      if (audio.state==='suspended') audio.resume()
      const rate=audio.sampleRate, buf=audio.createBuffer(1,Math.floor(rate*.085),rate), samples=buf.getChannelData(0)
      for(let i=0;i<samples.length;i++) {
        const x=i/samples.length
        samples[i]=(Math.random()*2-1)*(Math.sin(Math.PI*Math.sqrt(x))**3*.38+Math.exp(-x*55))
      }
      for (let i=0;i<times;i++) {
        const node=audio.createBufferSource(), filter=audio.createBiquadFilter(), volume=audio.createGain()
        node.buffer=buf
        node.playbackRate.value=.88+Math.random()*.26
        filter.type='bandpass'
        filter.frequency.value=1240+Math.random()*520
        volume.gain.value=times>1?.11:.18
        node.connect(filter).connect(volume).connect(audio.destination)
        node.start(audio.currentTime+i*.033)
      }
    } catch {}
  }
  function soundIcon() {
    $('audio').querySelector('i').innerHTML=Cards.icon(sound?'sound':'mute')
    $('audio').setAttribute('aria-pressed',sound)
  }
  soundIcon()
  $('audio').onclick=()=>{
    sound=!sound
    try {localStorage.setItem(soundKey,sound?'on':'off')}catch{}
    soundIcon()
    shuffleSound()
  }
  function hud() {
    const s=state(), n=s.stock.length/10
    $('score').textContent=score(s)
    $('moves').textContent=s.moves
    $('clock').textContent=format(totalTime())
    $('suits').innerHTML=Cards.group(s.suits)
    $('mode').classList.toggle('four',s.suits===4)
    $('difficulty').textContent=t(modeKey[s.suits])
    attr('mode',t('new')+' · '+t(modeKey[s.suits]))
    $('undo').disabled=!game.canUndo
    $('redo').disabled=!game.canRedo
    $('hint').disabled=won(s)
    $('deal').disabled=!n
    $('left').textContent=n
    label($('deal'),t('deal')+' × '+n)
    $('deck').innerHTML=Array.from({length:n},(_,i)=>'<span class="card back" style="right:'+i*31+'%"></span>').join('')
    $('deck').style.marginLeft='calc(var(--token) * '+Math.max(n-1,0)*.434+')'
    $('sets').innerHTML=Array.from({length:8},(_,i)=>s.done[i]?
      '<div class="box collected">K'+Cards.mark(suit(s.done[i][0],s.suits))+'</div>':
      '<div class="box"><i>'+Cards.icon('crown')+'</i></div>').join('')
    $('count').textContent=s.done.length+' / 8'
    label($('finished'),t('sets')+' '+s.done.length+' / 8')
    $('finished').title=t('sets')+' '+s.done.length+' / 8'
  }
  function animate(node,frames,duration=180,delay=0) {
    if (reduced.matches || !node.animate) return
    return node.animate(frames,{duration,delay,easing:'cubic-bezier(.19,.69,.23,1)',fill:'backwards'})
  }
  function dealRect() {
    return ($('deck').lastElementChild||$('deck')).getBoundingClientRect()
  }
  function layout(motion='',fromDeck=null) {
    const s=state(), old=new Map(coords)
    hud()
    bounds=board.getBoundingClientRect()
    width=cols[0].getBoundingClientRect().width
    height=Math.round(Math.min(width*(width<58?1.63:1.44),bounds.height*.63))
    document.documentElement.style.setProperty('--ch',height+'px')
    document.documentElement.style.setProperty('--messageY',innerHeight-bounds.bottom+12+'px')
    document.body.classList.toggle('compact',width<64)
    const source=fromDeck||dealRect(), animateCards=[]
    const pad=Math.max(0,bounds.height-height-2)
    const positions=cols.map(col=>col.getBoundingClientRect().left)
    coords.clear()
    s.cols.forEach((pile,i)=>{
      const down=s.hidden[i], up=Math.max(0,pile.length-down-1)
      const baseStep=width<64?Math.max(width*.61,21):Math.max(width*.31,23)
      const faceStep=Math.max(0,Math.min(baseStep,(pad-3*down)/Math.max(1,up)))
      const backStep=Math.min(Math.max(width*.18,Math.min(17,bounds.height*.044)),(pad-faceStep*up)/Math.max(1,down))
      const first=Spider.first(s,i)
      let html='<div class="slot" aria-hidden="true"></div>'
      pile.forEach((id,k)=>{
        const hidden=k<down
        const y=Math.round(Math.min(k,down)*backStep+Math.max(0,k-down)*faceStep)
        const entry={x:positions[i],y:bounds.top+y,local:y,id,i,k,hidden}
        coords.set(id,entry)
        const strip=!hidden && k!==pile.length-1 && faceStep<width*(width<64?.52:.296)
        let face=''
        if (!hidden) {
          if (strip) {
            const name=Cards.faceName(id,s.suits).slice(0,-1), p=suit(id,s.suits)
            face='<div class="strip suit'+p+'" style="height:'+faceStep+'px;font-size:'+Math.min(width*.44,faceStep*.88)+'px">'+name+Cards.mark(p)+'</div>'
          } else face=Cards.face(id,s.suits)
        }
        html+='<div class="card '+(hidden?'back':k>=first?'open':'')+'" data-k="'+k+'" style="top:'+y+'px" aria-hidden="true">'+face+'</div>'
        if (motion) animateCards.push(entry)
      })
      cols[i].innerHTML=html
      label(cols[i],colName(i)+' · '+(pile.length?pile.slice(down).map(id=>Cards.faceName(id,s.suits)).join(' '):t('empty')))
      cols[i].setAttribute('role','group')
    })
    if (motion && !reduced.matches) {
      for (const e of animateCards) {
        const prev=old.get(e.id), node=cardAt(e.i,e.k)
        if (motion==='initial'||!prev) {
          const start=motion==='initial'||motion==='deal'?source:$('sets').lastElementChild.getBoundingClientRect()
          const delay=motion==='initial'?(e.i+10*e.k)*7:motion==='deal'?e.i*30:0
          animate(node,[{transform:'translate('+(start.left-e.x)+'px,'+(start.top-e.y)+'px) rotate(8deg) scale('+start.width/width+')',opacity:.5},{transform:'none',opacity:1}],215,delay)
        } else if (prev.hidden!==e.hidden) {
          animate(node,[{transform:'scaleX(.04)',filter:'brightness(.8)'},{transform:'none',filter:'brightness(1)'}],180,55)
        } else if (prev.x!==e.x||prev.y!==e.y) {
          animate(node,[{transform:'translate('+(prev.x-e.x)+'px,'+(prev.y-e.y)+'px)'},{transform:'none'}],155)
        }
      }
    }
    decorate()
  }
  function collect(old,prev,s) {
    if (reduced.matches) return
    for (let i=prev.done.length;i<s.done.length;i++) {
      const box=$('sets').children[i], dest=box.getBoundingClientRect()
      animate(box,[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'scale(1)'}],170,375)
      for (const [index,id] of s.done[i].entries()) {
        const frame=old.get(id)
        if (!frame) continue
        const card=document.createElement('div')
        card.className='card'
        card.style.cssText='position:fixed;pointer-events:none;z-index:10;left:'+frame.x+'px;top:'+frame.y+'px;width:'+width+'px'
        card.innerHTML=Cards.face(id,s.suits)
        document.body.append(card)
        const animation=animate(card,[{transform:'none'},{transform:'translate('+(dest.left-frame.x)+'px,'+(dest.top-frame.y)+'px) scale('+dest.width/width+')',opacity:.5}],300,15*index)
        if (animation) animation.finished.then(()=>card.remove(),()=>card.remove())
        else card.remove()
      }
    }
  }

  const colName=i=>t('column').replace('{n}',i+1)
  const cardAt=(i,k)=>cols[i].children[k+1]
  const last=i=>cols[i].lastElementChild
  function cancelHint() { hint=null; hintIndex=0 }
  function clear() {
    selected=null
    cancelHint()
    toast('')
    decorate()
  }
  function decorate() {
    const s=state()
    board.querySelectorAll('.chosen,.target,.hot,.focus').forEach(el=>el.classList.remove('chosen','target','hot','focus'))
    $('deck').classList.toggle('target',hint==='deal')
    $('path').removeAttribute('d')
    if (keyboard) cardAt(...keyboard)?.classList.add('focus')
    const pick=selected||(hint&&hint!=='deal'?hint:null)
    if (!pick) return
    const [i,k]=pick
    for(let index=k;index<s.cols[i].length;index++) cardAt(i,index).classList.add('chosen')
    for(let j=0;j<10;j++) {
      if (accepts(s,i,k,j)&&(!hint||hint[2]===j)) last(j).classList.add('target')
    }
    if (hint) {
      const a=coords.get(s.cols[i][k]), dest=last(hint[2]).getBoundingClientRect()
      const x=a.x+width*.5-bounds.left,y=a.y+Math.min(height*.63,37)-bounds.top
      const endX=dest.x+width*.5-bounds.left,endY=dest.y+height*.6-bounds.top
      const arc=Math.min(bounds.height-2,Math.max(y,endY)+Math.min(105,Math.abs(endX-x)*.54+20))
      $('path').setAttribute('d','M'+x+' '+y+' Q'+(x+endX)/2+' '+arc+' '+endX+' '+endY)
      $('reader').textContent=colName(i)+' '+Cards.faceName(a.id,s.suits)+' → '+colName(hint[2])
    }
  }
  function giveHint() {
    if (drag || won(state())) return
    const possible=hints(state())
    selected=null
    hint=possible.length?possible[hintIndex++%possible.length]:null
    decorate()
    toast(!hint?t('stuck'):hint==='deal'?t('next'):'')
  }
  function act(action) {
    if (won(state()) && action!=='undo') return
    const before=state(), old=new Map(coords), source=dealRect()
    const changed=action==='undo'?game.undo():action==='redo'?game.redo():game.move(action)
    if (!changed) return
    clearTimeout(winTimer)
    selected=null
    cancelHint()
    toast('')
    const after=state()
    if (won(after)) pause()
    else startClock()
    save()
    if (keyboard) keyboard=[keyboard[0],after.cols[keyboard[0]].length-1]
    layout(action==='deal'?'deal':'move',source)
    const gained=after.done.length-before.done.length
    shuffleSound(action==='deal'?10:gained>0?6:1)
    if (gained>0) collect(old,before,after)
    if (won(after)) winTimer=setTimeout(()=>{ if (won(state())&&!panel.open) show('won') },reduced.matches?0:610)
    else if (!after.stock.length && !hints(after).length) toast(t('stuck'),4000)
    else if (gained>0) toast(t('clear')+(gained>1?' × '+gained:''),1750)
  }
  function deal() {
    if (!state().stock.length || drag) return
    if (!Spider.canDeal(state())) {
      clear()
      state().cols.forEach((p,i)=>{ if (!p.length) animate(last(i),[{background:'#fff0b17a'},{background:'#fff0b100'}],680) })
      return toast(t('fill'))
    }
    act('deal')
  }
  function tap(i,k) {
    const s=state()
    if (i<0) return clear()
    if (selected && accepts(s,...selected,i)) return act([...selected,i])
    if (hint && hint!=='deal' && hint[2]===i) return act(hint)
    cancelHint()
    const same=selected && selected[0]===i && selected[1]===k
    if (same) return clear()
    if (!movable(s,i,k)) {
      const hadPick=selected!==null
      clear()
      if (hadPick) toast(t('invalid'))
      else if (k>=s.hidden[i]) toast(t('blocked'))
      return
    }
    selected=[i,k]
    toast('')
    decorate()
    if (!cols.some((_,j)=>accepts(s,i,k,j))) toast(t('invalid'),1650)
  }
  $('deal').onclick=deal
  $('hint').onclick=giveHint
  $('undo').onclick=()=>{if(!drag) act('undo')}
  $('redo').onclick=()=>{if(!drag) act('redo')}

  // Pointer capture stays on the board even when a moving stack leaves its column.
  function columnAt(x,y) {
    if (y<bounds.top-22 || y>bounds.bottom+18 || x<bounds.left-10 || x>bounds.right+10) return -1
    const pitch=(bounds.width-width)/9
    return Math.max(0,Math.min(9,Math.round((x-bounds.left-width/2)/pitch)))
  }
  function stopDrag() {
    if (!drag) return
    const d=drag
    drag=null
    if (board.hasPointerCapture(d.pointerId)) board.releasePointerCapture(d.pointerId)
    if (!d.active) return
    document.body.classList.remove('dragging')
    lift.classList.remove('active')
    lift.replaceChildren()
    board.querySelectorAll('.hold').forEach(el=>el.classList.remove('hold'))
    selected=null
    decorate()
  }
  board.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || drag || panel.open || won(state())) return
    e.preventDefault()
    keyboard=null
    board.classList.remove('keys')
    board.focus({preventScroll:true})
    const i=columnAt(e.clientX,e.clientY)
    if (i<0) return
    const k=Number(e.target.closest('.card')?.dataset.k??-1)
    drag={pointerId:e.pointerId,i,k,x:e.clientX,y:e.clientY,active:false}
    board.setPointerCapture(e.pointerId)
  })
  board.addEventListener('pointermove',e=>{
    const d=drag
    if (!d||d.pointerId!==e.pointerId) return
    const dx=e.clientX-d.x,dy=e.clientY-d.y
    if (!d.active) {
      if (Math.hypot(dx,dy)<6 || !movable(state(),d.i,d.k)) return
      d.active=true
      clear()
      selected=[d.i,d.k]
      decorate()
      d.nodes=[]
      const pile=state().cols[d.i]
      d.origin=coords.get(pile[d.k])
      lift.style.width=width+'px'
      for (let k=d.k;k<pile.length;k++) {
        const at=coords.get(pile[k]), node=cardAt(d.i,k), copy=document.createElement('div')
        copy.className='card'
        copy.innerHTML=Cards.face(pile[k],state().suits)
        copy.style.top=(at.local-d.origin.local)+'px'
        lift.append(copy)
        node.classList.add('hold')
        d.nodes.push(at)
      }
      document.body.classList.add('dragging')
      lift.classList.add('active')
    }
    const off=e.pointerType==='touch'?Math.min(height*.84,48):6
    heldY=Math.max(2,d.origin.y+dy-off)
    d.left=d.origin.x+dx
    lift.style.transform='translate3d('+d.left+'px,'+heldY+'px,0)'
    const to=columnAt(e.clientX,e.clientY)
    board.querySelector('.hot')?.classList.remove('hot')
    if (to>=0 && accepts(state(),d.i,d.k,to)) last(to).classList.add('hot')
  })
  board.addEventListener('pointerup',e=>{
    const d=drag
    if (!d||e.pointerId!==d.pointerId) return
    const to=columnAt(e.clientX,e.clientY)
    stopDrag()
    if (!d.active) {
      if (to===d.i) tap(d.i,d.k)
      return
    }
    if (legal(state(),[d.i,d.k,to])) {
      for(const n of d.nodes) coords.set(n.id,{...n,x:d.left,y:heldY+n.local-d.origin.local})
      act([d.i,d.k,to])
    } else {
      for(const n of d.nodes) animate(cardAt(n.i,n.k),[{transform:'translate('+(d.left-n.x)+'px,'+(heldY-d.origin.y)+'px)'},{transform:'none'}],145)
      if (to!==d.i && to>=0) toast(t('invalid'),1450)
    }
  })
  for (const type of ['pointercancel','lostpointercapture']) board.addEventListener(type,e=>{
    if (drag?.pointerId===e.pointerId) stopDrag()
  })
  board.addEventListener('contextmenu',e=>e.preventDefault())
  board.addEventListener('blur',()=>{keyboard=null;board.classList.remove('keys')})
  addEventListener('keydown',e=>{
    if (panel.open || e.altKey || e.target.closest?.('input,select,textarea')) return
    if (e.key==='Escape') {stopDrag();clear();return}
    if (drag) return
    const key=e.key.toLowerCase()
    if ((e.ctrlKey||e.metaKey) && !['z','y'].includes(key)) return
    if (['z','y','h','d'].includes(key)) {
      e.preventDefault()
      if (e.repeat && key==='d') return
      if (key==='d') deal()
      else if (key==='h') giveHint()
      else act(key==='y'||e.shiftKey?'redo':'undo')
      return
    }
    const toggle=key==='enter'||key===' '
    if (toggle && document.activeElement!==board) return
    if (!toggle && !key.startsWith('arrow')) return
    e.preventDefault()
    board.focus({preventScroll:true})
    board.classList.add('keys')
    const s=state()
    if (!keyboard) keyboard=[0,s.cols[0].length-1]
    let [i,k]=keyboard
    if (toggle) tap(i,k)
    else {
      if (key==='arrowright'||key==='arrowleft') {
        i=(i+(key==='arrowright'?1:9))%10
        k=s.cols[i].length-1
      } else if (s.cols[i].length) k=Math.min(s.cols[i].length-1,Math.max(s.hidden[i],k+(key==='arrowup'?-1:1)))
      keyboard=[i,k]
    }
    decorate()
    const [j,p]=keyboard
    $('reader').textContent=colName(j)+' '+(p<0?t('empty'):Cards.faceName(state().cols[j][p],state().suits))
  })

  function reset(suits,deck) {
    clearTimeout(winTimer)
    pause()
    elapsed=0
    game=new Game(suits,deck)
    clear()
    panel.close()
    layout('initial')
    shuffleSound(12)
    save()
  }
  function show(type) {
    stopDrag()
    pause()
    save()
    clear()
    const s=state(), win=type==='won'
    $('heading').textContent=t(type)
    const body=$('content')
    if (type==='help') {
      body.innerHTML='<ol>'+t('rules').map(line=>'<li>'+line+'</li>').join('')+'</ol>'+
        '<p class="keysHelp">Z · '+t('undo')+'　Y · '+t('redo')+'　H · '+t('hint')+'　D · '+t('deal')+'</p>'+
        '<button class="primary">'+t('close')+'</button>'
      body.lastElementChild.onclick=()=>panel.close()
    } else {
      let choice=s.suits
      const warning=game.actions.length&&!win&&!won(s)?'<p>'+t('reset')+'</p>':''
      const results=win?'<div class="result">'+[['score',score(s)],['moves',s.moves],['time',format(elapsed)]].map(([key,v])=>'<span>'+t(key)+'<b>'+v+'</b></span>').join('')+'</div>':''
      body.innerHTML=results+'<div id="choices">'+[1,2,4].map(n=>'<button data-n="'+n+'" aria-pressed="'+(choice===n)+'"><span class="symbols">'+Cards.group(n)+'</span>'+t(modeKey[n])+'</button>').join('')+'</div>'+warning+
        '<button class="primary" id="start">'+t('shuffle')+'</button>'+
        '<button id="restart"><i>'+Cards.icon('restart')+'</i>'+t('restart')+'</button>'
      for (const b of $('choices').children) b.onclick=()=>{
        choice=Number(b.dataset.n)
        for (const other of $('choices').children) other.setAttribute('aria-pressed',other===b)
      }
      $('start').onclick=()=>reset(choice)
      $('restart').onclick=()=>reset(s.suits,game.deck)
    }
    panel.showModal()
    panel.scrollTop=0
  }
  $('new').onclick=$('mode').onclick=()=>show('new')
  $('help').onclick=()=>show('help')
  $('close').onclick=()=>panel.close()
  panel.addEventListener('click',e=>{
    if (e.target!==panel) return
    const box=panel.getBoundingClientRect()
    if (e.clientX<box.left || e.clientY<box.top || e.clientX>box.right || e.clientY>box.bottom) panel.close()
  })
  panel.addEventListener('close',startClock)
  window.ggbBack=()=>{
    if (panel.open) {panel.close();return true}
    if (drag||selected||hint) {stopDrag();clear();return true}
    return false
  }
  const suspend=()=>{stopDrag();pause();save()}
  addEventListener('pagehide',suspend)
  addEventListener('pageshow',e=>{if (e.persisted) {layout();startClock()}})
  addEventListener('blur',suspend)
  addEventListener('focus',startClock)
  document.addEventListener('visibilitychange',()=>{if (document.hidden) suspend();else startClock()})
  let pending=false
  const refresh=()=>{
    if (pending) return
    pending=true
    requestAnimationFrame(()=>{pending=false;stopDrag();layout()})
  }
  new ResizeObserver(()=>{
    const b=board.getBoundingClientRect()
    if (b.width!==bounds?.width||b.height!==bounds?.height||b.x!==bounds?.x||b.y!==bounds?.y) refresh()
  }).observe(board)
  layout(fresh?'initial':'')
  if (fresh) save()
  if (won(state())) show('won')
  else startClock()
})()
