// Volt 24 · hit-stop, cut-in and settlement. The game has banked the hand already.
// All amounts stay in decimal strings or BigInts, including intermediate totals.
globalThis.VoltImpact = (() => {
  'use strict'
  let current = null
  const group = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const skip = () => current?.()
  const TAU = Math.PI * 2
  const clamp = n => Math.min(1, Math.max(0,n))

  // Analytic particle paths keep the burst in sync on both slow and fast screens.
  // No bitmap filters, frame history or canvas allocation in the reduced modes.
  function burst(canvas, tier, strike, start) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return () => {}
    const random = (a,b) => a + Math.random()*(b-a)
    const rays = Array.from({length:132}, () => {
      const a=random(0,TAU)
      return [Math.cos(a),Math.sin(a),Math.random(),random(.0007,.017),random(.08,.46)]
    })
    const chips = Array.from({length:52 + 24*tier}, (_,i) => {
      const a=random(0,TAU)
      return {x:Math.cos(a), y:Math.sin(a), v:random(.48,1.4), d:random(0,.17),
        spin:random(-18,18), size:random(.002,.015), shard:i%4===0,
        color:(tier?['#fff7c1','#ff441c','#ffda18','#fff','#ff941c']:['#f6ffff','#52cfff','#00ffdd'])[i%(tier?5:3)]}
    })
    let raf, last=-50, w,h,diagonal,unit
    function frame(now) {
      raf=requestAnimationFrame(frame)
      if(now-last<15)return
      last=now
      if(w!==innerWidth||h!==innerHeight){
        w=innerWidth; h=innerHeight
        const d=Math.min(devicePixelRatio||1,1.6,Math.sqrt(1120000/(w*h)))
        canvas.width=Math.ceil(w*d);canvas.height=Math.ceil(h*d)
        ctx.setTransform(d,0,0,d,0,0)
        diagonal=Math.hypot(w,h);unit=Math.min(w,h)
      }
      ctx.clearRect(0,0,w,h)
      const ms=now-start, t=(ms-strike)/1000, charge=clamp(ms/strike)
      // Freeze for 66ms at the point of contact before the score punches through.
      const sec=ms*.001 - Math.min(.066,Math.max(0,t))
      const p=Math.max(0,t-.066), spread=1-Math.exp(-4*p)
      ctx.save()
      ctx.translate(w*.5,h*(.53+.12*clamp(charge*2)))
      ctx.globalAlpha=t<0 ? .28+.36*charge : .2+.59*Math.exp(-p*3.4)
      ctx.fillStyle=tier?(t<0?'#e6301d':'#ffbf31'):'#44deff'
      ctx.beginPath()
      for(const [x,y,phase,thick,len] of rays){
        const u=(phase+sec*.63+spread*.33)%1
        const r=unit*.13+u*diagonal*.52
        const tip=r+diagonal*len*(.56+.44*charge)
        const b=thick*r
        ctx.moveTo(x*r,y*r);ctx.lineTo(x*tip-y*b,y*tip+x*b);ctx.lineTo(x*tip+y*b,y*tip-x*b)
      }
      ctx.fill()
      // Sparks stream inward, then the same trajectories reverse and fragment.
      const clock=sec*1.33
      for(const c of chips){
        const q=(clock+c.d*6.2)%1
        const life=Math.max(0,p-c.d*.32)
        const r=t<0?unit*(.13+(1-q)*c.v):unit*(.21+2.1*c.v*(1-Math.exp(-2*life)))
        const x=c.x*r,y=c.y*r+(t>0?(1.5*life*life-.55*life)*unit:0)
        if(Math.abs(x)>w*.57||Math.abs(y)>h*.76)continue
        ctx.globalAlpha=t<0?Math.sin(q*Math.PI)*.66:clamp(1.24-life)
        ctx.fillStyle=c.color
        const size=unit*c.size*(t<0 ? .56 : 1)
        if(t>0&&c.shard){
          ctx.save();ctx.translate(x,y);ctx.rotate(c.spin*p+c.d*20)
          ctx.beginPath();ctx.moveTo(-size,0);ctx.lineTo(size*2,-size*2);ctx.lineTo(size/2,size);ctx.fill()
          ctx.fillStyle='#170c1f';ctx.beginPath();ctx.moveTo(-size,0);ctx.lineTo(size*.5,size);ctx.lineTo(0,0);ctx.fill()
          ctx.restore()
        }else{
          const l=size*(t<0?5:9-6*spread)
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+l*c.x,y+l*c.y)
          ctx.lineTo(x-size*c.y*.48,y+size*c.x*.48);ctx.fill()
        }
      }
      if(t>=0&&p<.52){
        for(let i=0;i<3;i++){
          const k=clamp((p-i*.042)/.39)
          if(!k||k===1)continue
          ctx.globalAlpha=(1-k)*.86;ctx.strokeStyle=i===0?'#fff':tier?'#ffc628':'#69ffff'
          ctx.lineWidth=1+(1-k)*(i===0?14:5)
          ctx.beginPath();ctx.ellipse(0,0,unit*(.24+k*1.1),unit*(.08+k*.55),-.13,0,TAU);ctx.stroke()
        }
      }
      ctx.restore()
    }
    raf=requestAnimationFrame(frame)
    return ()=>cancelAnimationFrame(raf)
  }

  function play({base,mult,score,events=[],crit,tier=0,en,expr,fast,still,sfx}) {
    skip()
    const level=Math.min(3,Math.max(crit?1:0,tier))
    const reduced=still||matchMedia('(prefers-reduced-motion: reduce)').matches
    const simple=fast||reduced
    const tr=(cn,eng)=>en?eng:cn
    const total=simple?(fast?460:1090):[1660,2480,2830,3210][level]
    const strike=simple?0:total-[850,1050,1180,1370][level]
    const host=document.createElement('div')
    host.className='vi-root vi-level'+level+(simple?' vi-simple':'')+(en?' vi-en':'')
    host.setAttribute('role','status')
    host.setAttribute('aria-live','polite')
    host.innerHTML=`
      <div class="vi-dots" aria-hidden="true"></div>
      <div class="vi-flare" aria-hidden="true"></div>
      <canvas class="vi-space" aria-hidden="true"></canvas>
      <div class="vi-inner">
        <div class="vi-expr"><span></span></div>
        <div class="vi-banner" aria-hidden="true">
          <div class="vi-panel">${level?'<img alt="" src="gaze.svg">':''}</div>
          <div class="vi-slash"></div>
          <div class="vi-title"></div>
        </div>
        <div class="vi-roll" aria-hidden="true"></div>
        <div class="vi-math">
          <div class="vi-stat vi-base"><span>${tr('底分','BASE')}</span><b>0</b></div>
          <i>×</i>
          <div class="vi-stat vi-mult"><span>${tr('倍率','MULT')}</span><b>1</b></div>
        </div>
        <div class="vi-result"><div class="vi-final"><b></b></div><div class="vi-caption">${tr('当前得分','SUBTOTAL')}</div></div>
        <button class="vi-skip" type="button">${tr('跳过','SKIP')}<span aria-hidden="true">▶▶</span></button>
      </div>`
    const find=sel=>host.querySelector('.vi-'+sel)
    if(reduced&&level)find('panel img').src+='#still'
    document.body.appendChild(host)
    const baseEl=find('base b'),multEl=find('mult b'),roll=find('roll'),final=find('final b')
    const title=tr(['正好 24','暴击','超绝暴击','极限暴击'],['EXACT 24','CRITICAL','SUPER CRIT','ULTRA CRIT'])[level]
    find('expr span').textContent=expr+' = 24'
    find('title').textContent=level&&!simple?tr('蓄力','CHARGING'):title
    // Fit the actual rendered glyphs, including localized fallback fonts. Break
    // between thousands groups if a single line would be too small on a phone.
    function fit(el,txt){
      el.textContent=txt
      el.style.fontSize=''
      const stat=el===baseEl||el===multEl
      const limit=el.parentElement.clientWidth*(stat ? .79 : .94)
      const size=parseFloat(getComputedStyle(el).fontSize)
      if(!limit||!el.clientWidth)return
      let scale=Math.min(1,limit/el.clientWidth)
      if((stat||el===final)&&scale<.42&&txt.includes(',')){
        const chunks=txt.split(','),mid=Math.ceil(chunks.length/2)
        el.textContent=chunks.slice(0,mid).join(',')+',\n'+chunks.slice(mid).join(',')
        scale=Math.min(stat ? .48 : .57,limit/el.clientWidth)
      }
      if(scale<1)el.style.fontSize=(size*scale)+'px'
    }
    let sum=0n,product=1n
    function layout(){
      const done=host.classList.contains('vi-hit')
      fit(final,'+'+group(done?score:sum*product))
      fit(find('expr span'),expr+' = 24')
      fit(baseEl,group(done?base:sum));fit(multEl,group(done?mult:product))
    }
    layout()
    const start=performance.now()
    const timers=[]
    const later=(ms,f)=>timers.push(setTimeout(f,ms))
    const audio=(name,value=0)=>{try{sfx?.(name,value)}catch{}}
    const stop=simple?()=>{}:burst(find('space'),level,strike,start)
    function eventRow(e,index){
      const flat=e.kind==='base'
      const el=flat?baseEl:multEl
      if(flat)sum+=BigInt(e.n);else product*=BigInt(e.n)
      const row=document.createElement('div')
      row.className='vi-row vi-'+e.kind+'Row'
      const name=document.createElement('span'),points=document.createElement('b')
      name.textContent=e.label
      // This row is temporary. The receipt below always retains the full amount.
      const value=e.n.length>18?group(e.n.slice(0,8))+'…'+e.n.slice(-3):group(e.n)
      points.textContent=(flat?'+':'×')+value
      row.append(name,points)
      roll.appendChild(row)
      if(roll.childElementCount>3)roll.firstChild.remove()
      if(simple)return
      fit(el,group(flat?sum:product))
      if(index<events.length-1)fit(final,'+'+group(sum*product))
      host.classList.toggle('vi-tally',index<events.length-1)
      audio('tick',index)
      if(el.animate)el.animate([{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:125,easing:'ease-out'})
    }
    function hit(){
      find('title').textContent=title
      find('caption').textContent=tr('本手得分','HAND SCORE')
      host.classList.add('vi-hit')
      layout()
      audio('cash')
    }
    if(simple){
      events.slice(-2).forEach(eventRow)
      hit()
    }else{
      audio('hit')
      const span=(strike-290)/Math.max(1,events.length-1)
      events.forEach((e,i)=>later(105+span*i,()=>eventRow(e,i)))
      if(level)later(strike-365,()=>{
        host.classList.add('vi-charge')
        audio('upgrade')
      })
      later(strike,hit)
    }
    window.addEventListener('resize',layout)
    document.fonts?.addEventListener('loadingdone',layout)
    return new Promise(resolve=>{
      function finish(){
        if(current!==finish)return
        current=null
        for(const t of timers)clearTimeout(t)
        window.removeEventListener('resize',layout)
        document.fonts?.removeEventListener('loadingdone',layout)
        stop();host.remove();resolve()
      }
      current=finish
      host.addEventListener('click',finish,{once:true})
      if(!simple)later(total-125,()=>host.classList.add('vi-leave'))
      later(total,finish)
    })
  }
  return {play,skip}
})()
