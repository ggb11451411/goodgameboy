// Eighteen courts. The drum and bronze modes are physical decays, the strings
// are a shortened delay line and the choir is a moving pair of vowel spectra.
// Everything is made on the device, including the two-channel room response.
const {sin,cos,min,max,abs,pow,PI,hypot,exp}=Math, tau=PI*2
const random=(lo,hi)=>lo+(hi-lo)*Math.random(), st=n=>pow(2,n/12)
// Fundamental, pulse, air resonance, material, scale, and the call in each court.
const courts=[
 [73.42,74,340,'bell',0,'02104531'],[61.74,66,255,'wood',1,'10203246'],
 [82.41,89,460,'veil',2,'54301023'],[65.41,76,232,'water',3,'03413540'],
 [69.30,68,325,'bell',1,'03543410'],[77.78,94,602,'iron',2,'31054512'],
 [55.00,64,208,'water',0,'02140105'],[87.31,82,920,'veil',3,'13545021'],
 [69.30,79,387,'wind',2,'06431020'],[73.42,88,680,'glass',1,'15045231'],
 [61.74,83,480,'rain',3,'31421024'],[82.41,71,297,'wood',0,'15431540'],
 [58.27,67,217,'water',2,'04235412'],[65.41,75,365,'water',1,'50432101'],
 [73.42,96,205,'fire',0,'03041524'],[77.78,85,740,'glass',3,'65120310'],
 [51.91,80,168,'wind',1,'05210362'],[55.00,98,234,'fire',2,'03651021'],
 [73.42,61,312,'bell',0,'03541021'] // title
]
const scales=[[0,1,5,7,8,12,13],[0,2,3,7,10,12,14],[0,1,3,6,7,10,12],[0,2,5,7,9,12,14]]
let c,master,sum,fx,music,room,noise,reed,choir,world,listener
let volume=.72,sleeping=false,profile=courts[18],zone=-2,combat=0,boss=-1,breath=0
let pulse=0,beat=0,accent=0,heart=0,hold=0,quiet=0,alarm=0,crackle=0
const bank={},last={},walk=[],seen=new Set()
const gain=(v,to)=>{const g=c.createGain();g.gain.value=v;if(to)g.connect(to);return g}
function filter(type,f,q=.8){
 const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b
}
function target(param,v,time=.03){
 const t=c.currentTime
 param.cancelScheduledValues(t)
 param.setTargetAtTime(v,t,time)
}
function route(to,amount,pan=0,send=.23){
 const bus=gain(amount)
 let out=bus
 if(abs(pan)>.018&&c.createStereoPanner){
   out=c.createStereoPanner();out.pan.value=max(-1,min(1,pan));bus.connect(out)
 }
 out.connect(to)
 if(send)out.connect(gain(send,room))
 return bus
}
function modal(key,dur,modes){
 // Two-pole ringing modes, each specified as Hz, strike energy, T60 in seconds.
 const sr=c.sampleRate,buffer=c.createBuffer(1,Math.ceil(dur*sr),sr),a=buffer.getChannelData(0)
 for(const [hz,level,t60] of modes){
   const r=exp(-6.91/(sr*t60)),w=tau*hz/sr,u=2*r*cos(w),v=r*r
   let y=level*sin(w),z=0
   for(let i=0;i<a.length;i++){a[i]+=y;const q=y*u-z*v;z=y;y=q}
 }
 for(let i=0;i<a.length;i++)a[i]*=min(1,i/(sr*.001),(a.length-i)/(sr*.03))
 bank[key]=buffer
}
function forge(){
 const sr=c.sampleRate
 noise=c.createBuffer(1,sr*3,sr)
 const a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=random(-1,1)
 // Fix early reflections per ear. Uncorrelated tails lose high end with time.
 let seed=51743
 const tapNoise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)-.5
 const level=.026*Math.sqrt(44100/sr)
 const ir=c.createBuffer(2,Math.ceil(sr*1.95),sr)
 for(let k=0;k<2;k++){
   const b=ir.getChannelData(k)
   let low=0
   for(let i=Math.floor(.025*sr);i<b.length;i++){
     const t=i/sr-.025
     low=.72*low+.56*tapNoise()
     b[i]=low*min(1,t*29)*exp(-3.74*t)*level
   }
   for(const [i,d] of [.019,.031,.043,.061,.085,.113].entries())b[Math.round(sr*(d+.004*tapNoise()))]+=(i%2?1:-1)*(.29-i*.032)
 }
 room=c.createConvolver();room.normalize=false;room.buffer=ir
 const cut=filter('highpass',245,.64);room.connect(cut);cut.connect(sum)
 const wave=amps=>c.createPeriodicWave(new Float32Array(amps.length+1),Float32Array.of(0,...amps))
 reed=wave([1,.73,.51,.38,.17,.07,.145,.1,.08,.04,.019,.009])
 choir=wave([.69,.44,.52,.81,.68,.26,.082,.03,.08,.19,.24,.16,.064,.035,.04,.08,.04])
 modal('bronze',3.5,[[235,.33,3.5],[239,.17,2.73],[482,.27,2.3],[634,.16,1.66],[936,.19,1.27],[1314,.084,1.04],[1701,.075,.5],[2440,.046,.4],[3808,.034,.21]])
 modal('blade',1.29,[[566,.19,.48],[923,.27,1.18],[934,.11,.94],[1449,.15,.95],[2237,.17,.7],[3117,.12,.33],[4723,.054,.3],[6315,.048,.13]])
 modal('wood',.32,[[197,.28,.16],[373,.51,.24],[736,.12,.18],[1211,.19,.09],[2172,.09,.077]])
 modal('skin',1.18,[[76,.54,1.12],[115,.27,.77],[160,.19,.62],[189,.15,.49],[240,.08,.36],[510,.063,.21],[1632,.045,.14]])
 // A low, slightly stiff plucked string. Eight milliseconds of pick noise.
 const len=Math.ceil(sr*2.35),q=bank.pluck=c.createBuffer(1,len,sr),b=q.getChannelData(0)
 const delay=sr/146.83-.5,n=Math.floor(delay),d=delay-n
 for(let i=0;i<n;i++)b[i]=.41*sin(tau*i/n)+.28*sin(3*tau*i/n)+random(-.18,.18)
 for(let i=n+2;i<len;i++)b[i]=.496*((1-d)*b[i-n]+b[i-n-1]+d*b[i-n-2])
 for(let i=0;i<len;i++)b[i]*=min(1,i/(sr*.002),(len-i)/(sr*.1))
}
function tap(to,t,key,rate,v){
 const s=c.createBufferSource();s.buffer=bank[key];s.playbackRate.value=rate
 s.connect(gain(v,to));s.start(t)
}
function env(to,t,v,d,a){
 const g=gain(0,to)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a)
 if(a>d*.14)g.gain.linearRampToValueAtTime(v*.77,t+a*.46+d*.54)
 g.gain.exponentialRampToValueAtTime(.00002,t+d)
 return g
}
function tone(to,t,f,h,v,d,a=.003,shape='sine'){
 const o=c.createOscillator()
 if(typeof shape==='string')o.type=shape;else o.setPeriodicWave(shape)
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(h,t+d*.84)
 o.connect(env(to,t,v,d,a));o.start(t);o.stop(t+d)
}
function air(to,t,f,h,v,d,a=.004,q=.72){
 const o=c.createBufferSource(),b=filter('bandpass',f,q)
 b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(h,t+d*.83)
 o.buffer=noise;o.loop=true;o.connect(b);b.connect(env(to,t,v,d,a))
 o.start(t,random(0,2.5));o.stop(t+d)
}
function drum(b,t,p,v){
 tap(b,t,'skin',p,v*.8)
 tone(b,t,138*p,46*p,v*.47,.24)
 air(b,t,1100,315,v*.39,.124)
}
function spatial(e,p,yaw,v,wet=.22){
 if(!p||!Number.isFinite(e.x+e.z+p.x+p.z+yaw))return route(fx,v,0,wet)
 const dx=e.x-p.x,dz=e.z-p.z,dy=(e.y??p.y??0)-(p.y??0)
 const r=hypot(dx,dz,dy*1.45),pan=(-cos(yaw)*dx+sin(yaw)*dz)/max(2.6,r)
 const b=route(fx,v/(1+.009*r*r),pan*.89,wet+min(.32,.014*r))
 if(r<5)return b
 const dull=filter('lowpass',max(760,17600/(1+r*.26)))
 dull.connect(b);return dull
}
function mix(){
 if(!master)return
 target(master.gain,sleeping||globalThis.document?.hidden?0:volume*.86,.025)
}
function start(){
 const C=globalThis.AudioContext||globalThis.webkitAudioContext
 if(!C)return
 if(!c){
   try{c=new C({latencyHint:'interactive'})}catch{return}
   const limiter=c.createDynamicsCompressor(),hp=filter('highpass',31,.65)
   limiter.threshold.value=-12;limiter.knee.value=9;limiter.ratio.value=10
   limiter.attack.value=.003;limiter.release.value=.19
   master=gain(0,c.destination);sum=gain(1,hp);hp.connect(limiter);limiter.connect(master)
   music=gain(.71,sum);fx=gain(.89,sum)
   forge();mix();globalThis.document?.addEventListener('visibilitychange',mix)
 }
 if(c.state!=='running')c.resume().catch(()=>{})
}
function set(v){volume=max(0,min(1,Number(v)||0));mix()}
function duck(until){
 quiet=until
 if(music)target(music.gain,.095,.025)
}
function event(e,p=listener,yaw=0){
 if(!c||!volume||sleeping||!e||c.state!=='running'||globalThis.document?.hidden)return
 const k=e.type,t=c.currentTime+.003,r=random(.91,1.08)
 if(t-(last[k]??-1)<({impact:.093,hit:.042,hurt:.06,cast:.145,gain:.19,swing:.04,open:.125,burst:.097,magic:.042}[k]||.024))return
 last[k]=t
 const f=profile[0]
 let b
 switch(k){
 case 'magic':case 'burst':{
   // Let the cast and the arriving bolt carry the same pitch across a room.
   const id=e.value,heavy=id===18||id===17,kind=[2,5,10,14].includes(id)
   const hz=f*st([12,0,7,19,3,14,24,5,8,10,19,3,7,17,12,2,8,0,-5][id]??7)
   b=spatial(e,p,yaw,heavy?1.08:.79,.46)
   if(k==='magic'){
     air(b,t,420,heavy?880:3020,.36,.25,.046,1.34)
     tone(b,t,hz*1.53,hz*(kind?3:2),.117,.297,.022,choir)
     tap(b,t,'pluck',hz/147,.16)
     if(heavy)tone(b,t,104,45,.36,.551,.05)
   }else if(kind){
     tone(b,t,hz,hz*1.003,.093,1.12,.12,choir)
     tone(b,t+.09,hz*1.5,hz*1.51,.073,1.32,.16)
     tap(b,t,'bronze',hz/211,.16)
   }else{
     air(b,t,heavy?610:3410,140,.42,heavy?.61:.185,.004)
     tone(b,t,hz*2,hz*.45,.114,.27)
     if(heavy||id===1||id===4||id===12||id===7)drum(b,t+.009,heavy?.6:.93,heavy?.72:.47)
     if(id===6||id===13)tap(b,t,'blade',1.66*r,.25)
   }
   break
 }
 case 'drop':case 'equip':case 'learn':
   b=spatial(e,p,yaw,.96,.6)
   tap(b,t,'bronze',f/117.5,.32)
   for(const [j,h] of [7,14,15,19].entries()){
    const hz=f*st(h)
    tap(b,t+j*.095,'pluck',hz/147,.21)
    tone(b,t+j*.095,hz,hz*1.003,.052,1.36,.18,choir)
   }
   break
 case 'swing':{
   const w=world?.players?.[e.who]?.weapon??p?.weapon??0,s=[1,.69,.85][w]||1
   b=spatial(e,p,yaw,1)
   air(b,t,2250*s,182*s,.45,.23/s,.041/s)
   air(b,t+.03,610*s,121*s,.66,.185/s,.03)
   tone(b,t,508*s,110,.043,.135/s,.028,'triangle')
   tap(b,t+.008,'blade',1.29*s*r,.043)
   if(w===1)tone(b,t+.05,136,58,.083,.3)
   break
 }
 case 'roll':
   b=spatial(e,p,yaw,.66)
   air(b,t,1120,256,.52,.32,.055)
   air(b,t+.19,371,198,.7,.23,.027)
   tap(b,t+.17,'blade',.77*r,.058);tap(b,t+.245,'wood',.48*r,.15)
   break
 case 'hit':case 'crit':case 'hurt':{
   const hard=k==='crit',hurt=k==='hurt'
   b=spatial(e,p,yaw,hard?1.22:hurt?1:.9)
   air(b,t,4100,490,.5,.116);air(b,t+.026,1170,244,.49,.169)
   tone(b,t,hard?156:215,hard?34:55,.33,.207)
   tap(b,t,'wood',r*(hurt?.49:.77),.45)
   tap(b,t+.003,'blade',r*(hurt?.56:1.2),hurt?.14:.25)
   // Scrape and delayed droplets follow the contact, under the blade transient.
   for(let i=0;i<4;i++)air(b,t+random(.036,.125),random(950,3300),330,.16,.074,.002,1.8)
   if(hard){
     drum(b,t+.067,.77,.64);tap(b,t+.051,'blade',.59,.4)
     air(b,t+.074,2900,133,.43,.44,.034);duck(t+.24)
   }
   if(hurt)tone(b,t,158,63,.13,.35,.021,reed)
   break
 }
 case 'parry':case 'block':case 'break':{
   const perfect=k==='parry',broken=k==='break'
   b=spatial(e,p,yaw,.97,perfect?.63:.32)
   air(b,t,6100,1350,.56,.122)
   tap(b,t,'blade',r*(perfect?1.48:broken?.56:.81),.72)
   tap(b,t+.016,'blade',r*(perfect?2.12:1.2),.25)
   tone(b,t,181,57,.27,.18)
   if(perfect){tap(b,t+.023,'bronze',2.77,.39);tone(b,t+.019,1500,2374,.076,.33);duck(t+.18)}
   if(broken){drum(b,t,.78,.6);air(b,t,1330,66,.65,.41,.032)}
   break
 }
 case 'impact':case 'cast':
   b=spatial(e,p,yaw,.88,.4)
   if(k==='impact'){
     drum(b,t,r*.93,.42);air(b,t,2750,144,.37,.25)
     tap(b,t,'blade',r*.51,.14)
   }else{
     air(b,t,123,1600,.35,.48,.23,1.85)
     tone(b,t,97*r,287*r,.081,.61,.25,reed)
   }
   break
 case 'mana':
   b=spatial(e,p,yaw,.73,.55)
   air(b,t,445,2830,.24,.57,.064)
   for(const [i,n] of [7,14,19].entries())tap(b,t+i*.103,'pluck',f/73.42*st(n),.17-i*.03)
   break
 case 'heal':case 'revive':case 'camp':case 'lore':
   b=spatial(e,p,yaw,.8,.55)
   air(b,t,2400,322,.28,.88,.08)
   for(const [i,n] of [0,7,k==='revive'?12:14].entries())tap(b,t+i*.122,'pluck',f/73.42*st(n),.19-i*.037)
   if(k==='revive'||k==='camp')tap(b,t+.22,'bronze',f/117.5,.36)
   break
 case 'open':case 'gain':
   b=spatial(e,p,yaw,.7)
   if(k==='gain'){
     tap(b,t+.064,'blade',2.15*r,.135);tap(b,t+.11,'blade',2.62*r,.097)
   }else{
     tap(b,t,'wood',.56,.46);air(b,t,484,91,.61,.75,.057)
     tap(b,t+.15,'blade',.43,.23);tap(b,t+.302,'wood',.78,.28)
   }
   break
 case 'phase':case 'zone':case 'boss':case 'death':case 'win':{
   const fallen=k==='death',slain=k==='boss'||k==='win'
   b=route(fx,.92,0,.49)
   if(fallen&&e.who>=0&&p?.variant!=null&&e.who!==p.variant){
     tap(b,t,'bronze',.78,.21);break
   }
   duck(t+(slain?2.9:1.55))
   drum(b,t,.82,.78)
   tap(b,t,'bronze',f/117.5,.58)
   tone(b,t+.043,126,32,.26,1.74,.016,reed)
   air(b,t,1360,73,.64,1.79,.09)
   if(slain){
     tap(b,t+.087,'blade',.48,.44)
     drum(b,t+.135,.63,.8)
     for(const [i,n] of [0,7,12,13,7].entries())tap(b,t+.38+i*.25,'pluck',f/73.42*st(n),.28-i*.031)
   }else{
     tone(b,t+.18,f*2,fallen?f*.75:f*2.13,.119,2.39,.27,choir)
     tone(b,t+.18,f*2.05,fallen?f*.72:f*2.21,.076,2.2,.26,choir)
   }
   break
 }
 }
}
// Air and distant sources drift asynchronously with the score. Channels receive
// independent gusts to retain a sense of space even in quiet shrine corridors.
function weather(t){
 const [f,,hz,kind]=profile
 if(t>breath){
   const pan=random(.19,.79)*(Math.random()<.5?-1:1)
   const b=route(music,.66,pan,.34)
   air(b,t+.01,hz*random(.6,1.6),hz*.55,.2,5.8,2.45,.86)
   air(b,t+.083,111,74,.35,6.41,2.89,.61)
   if(kind==='rain'||kind==='water')air(b,t+.12,kind==='rain'?5500:1940,kind==='rain'?3640:680,.047,6.9,2.91)
   if(kind==='wind'||kind==='veil')tone(b,t+.12,hz*1.15,hz*.93,.027,5.7,2.3)
   if(kind==='fire')air(b,t+.09,377,720,.15,5.1,1.95)
   breath=t+random(1.35,2.1)
 }
 if(t<accent||combat>1)return
 const b=route(music,.74,random(-.89,.89),.61),r=random(.75,1.21)
 accent=t+random(3.2,7.9)
 switch(kind){
 case 'water':case 'rain':
   for(let i=0;i<4;i++)tone(b,t+i*.16*random(1,2.6),random(185,399),random(890,1200),.049,.18,.011)
   break
 case 'glass':case 'iron':
   tap(b,t,'blade',r*.76,.14)
   tap(b,t+.17,'blade',r*1.78,.059)
   if(kind==='iron')tap(b,t+.35,'blade',r*.49,.09)
   break
 case 'wood':
   for(let i=0;i<3;i++)tap(b,t+i*.28,'wood',r*(1+i*.07),.173-i*.041)
   break
 case 'veil':
   air(b,t,1440,3380,.105,.45,.14)
   air(b,t+.18,1120,445,.135,.89,.23,2.04)
   break
 case 'fire':
   for(let i=0;i<7;i++)air(b,t+random(.01,1.54),random(980,5100),322,.14,.09)
   break
 case 'wind':
   air(b,t,450,158,.24,2.1,.51,2.9);tone(b,t,290*r,187*r,.03,2.85,.89,choir)
   break
 default: tap(b,t,'bronze',f/117.5,.105)
 }
}
// Two-, three- and four-beat drum groups distinguish the three fights.
// Each court's call moves from a bare string to an answered, bowed lament.
function phrase(t,n){
 const [f,tempo,,,mode,call]=profile,scale=scales[mode]
 const step=30/(tempo+(combat===1?14:combat>1?29+6*boss:0)+(combat===3?18:0))
 const cycle=combat>1?[8,9,7][boss]||8:8
 const i=n%cycle,m=Math.floor(n/cycle),bar=m%4
 const base=f*st(scale[[0,0,4,1,0,2,4,1][m%8]])
 const pitch=j=>f*st(scale[Number(call[(j+80)%8])])
 if(!i){
   const d=step*cycle
   for(const side of [-1,1]){
     const b=route(music,.77,.47*side,.48)
     tone(b,t,base,base*(1+.005*side),combat>1?.081:.059,d*1.48,d*.36,reed)
     if(combat>1||!(m%2))tone(b,t,base*1.501,base*(1.502+side*.006),.037,d*1.45,d*.42)
     if(combat>1||bar===3||zone===18){
       const a=side<0?pitch(m):base*1.5
       tone(b,t,a*1.99,a*(2+side*.011),combat>1?.077:.042,d*1.37,d*.34,choir)
     }
   }
   if(!bar&&!(m%8))tap(route(music,1,.17,.64),t,'bronze',f/117.5,.24)
 }
 if(!combat){
   if((i===0||i===5&&m%2||i===3&&bar===1)&&m%8!==6){
     tap(route(music,.77,.47*sin(m*2+i),.52),t,'pluck',pitch(m*2+(i?1:0))/73.42,i?.087:.157)
   }
 }else{
   const b=route(music,.75,0,.27)
   const stroke=combat===1?'50001000':['80300704','800705050','7040304'][boss]||'70403040'
   const hit=Number(stroke[i])||0
   if(hit)drum(b,t,(i?.98:.71)*random(.97,1.04),hit*.052)
   if(combat>1){
     if(i===2||i===cycle-2||combat===3&&i%2)tap(b,t,'wood',i%2?.92:1.34,.119)
     const a=pitch(m+Math.floor(i/2))
     if(i%2===0||combat===3){
       tone(b,t,a*.975,a,.107,step*1.84,.029,reed)
       air(b,t,932,357,.119,.173,.019)
     }
     if(i===cycle-1||bar===3&&!i)tap(b,t,'pluck',a/73.42,.135)
   }
 }
 return step
}
function footsteps(q,p,yaw,j,t){
 let last=walk[j]
 if(!last)last=walk[j]={x:q.x,z:q.z,stride:0,off:0,next:0}
 const d=hypot(last.x-q.x,last.z-q.z)
 last.x=q.x;last.z=q.z
 const action=q.act||q.action
 const airborne=q.jump>0||action==='jump'
 const land=last.off&&!airborne
 last.off=airborne
 if(airborne||q.hp<=0||d>4.3||action==='roll'){last.stride=0;return}
 last.stride+=d
 if(last.next>t||!land&&last.stride<1.63)return
 last.stride=0;last.next=t+.161
 const mat=profile[3],r=random(.88,1.1),b=spatial(q,p,yaw,(land?.92:.49)*(q===p?1:.79),.17)
 const wood=mat==='wood'||mat==='veil'
 tap(b,t,'wood',r*(wood?.69:.46),wood?.26:.17)
 air(b,t,1640,312,.32,.136,.005)
 tap(b,t+.044,'blade',r*1.2,.062)
 if(mat==='water'||mat==='rain')air(b,t+.021,3700,650,.17,.31,.038)
 if(land)drum(b,t,.91,.31)
}
function dangers(s,p,yaw,t){
 if(!p||p.hp<=0)return
 if(p.hp/max(1,p.maxHp??p.maxhp)<.28&&t>=heart){
   const b=route(fx,.67,0,.05)
   tone(b,t,104,49,.29,.21,.017);tone(b,t+.177,84,35,.21,.209,.025)
   heart=t+.86
 }
 if(p.target==='fire'&&t>=crackle){
   const b=route(music,.69,random(-.42,.42),.14)
   air(b,t,248,117,.21,1.48,.27)
   for(let i=0;i<3;i++)air(b,t+random(.01,.48),random(890,4700),222,.11,random(.047,.166))
   crackle=t+random(.39,.67)
 }
 if(!s.warnings)return
 if(!s.warnings.length){seen.clear();return}
 for(const a of s.warnings){
   if(a.hit||a.u<.71||seen.has(a.id))continue
   seen.add(a.id)
   if(alarm>t||abs(a.y-p.y)>2.6||hypot(a.x-p.x,a.z-p.z)>a.r+2.8)continue
   alarm=t+.153
   const b=spatial(a,p,yaw,.74,.09)
   if(a.red){tone(b,t,302,83,.12,.256,.017,reed);air(b,t,730,121,.32,.221)}
   else tap(b,t,'blade',1.68,.157)
   if(a.low)tone(b,t,425,1122,.068,.179,.02,'triangle')
 }
}
function tick(s,p,yaw=0,paused=false){
 world=s;listener=p
 if(!c)return
 if(sleeping!==!!paused){sleeping=!!paused;mix()}
 if(c.state!=='running'||sleeping||!volume||globalThis.document?.hidden)return
 const t=c.currentTime
 if(zone!==(s?.zone??18)){
   zone=s?.zone??18;profile=courts[zone]||courts[18]
   beat=combat=hold=0;boss=-1
   walk.length=0;seen.clear()
   breath=t-.01;pulse=t+.04;accent=t+2.6
 }
 if(quiet&&t>quiet){quiet=0;target(music.gain,.71,.284)}
 if(p&&s){
   s.players?.forEach((q,j)=>footsteps(q,p,yaw,j,t))
   dangers(s,p,yaw,t)
 }
 let current=0,leader=-1
 if(s?.enemies)for(const e of s.enemies){
   if(!e.active||e.hp<=0)continue
   if(e.boss>=0){
     current=e.phase===2||e.hp<(e.maxHp??e.maxhp)*.5?3:2
     leader=e.boss;break
   }
   if(!p||hypot(e.x-p.x,e.z-p.z)<15)current=1
 }
 if(current)hold=t+1.6
 else if(t<hold&&combat===1)current=1
 if(current!==combat||boss!==leader){
   if(current>1&&combat<2)drum(route(fx,1,0,.47),t,.74,.66)
   combat=current;boss=leader;beat=0;pulse=t+.059
 }
 weather(t)
 if(pulse<t-.2)pulse=t+.01
 while(pulse<t+.149)pulse+=phrase(max(t+.002,pulse),beat++)
}
export const sound={start,set,event,tick}
