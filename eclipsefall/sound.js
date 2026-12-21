// Original Foley: model contact, material resonance and the surrounding room
// separately. The short mono samples are rendered only once, not on each hit.
const SR=24000, TAU=2*Math.PI, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
function rng(name){
 let s=42
 for(const c of name)s=(Math.imul(s,31)+c.charCodeAt(0))|0
 return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296}
}
const bank=new Map()
const waveTable=Float32Array.from({length:16384},(_,j)=>Math.sin(TAU*j/16384))
function build(id){
 if(bank.has(id))return bank.get(id)
 const [s,w='0']=id.split('/'),weapon=Number(w),p=[1,.73,1.2][weapon]||1,R=rng(id)
 let a=new Float32Array(SR*4),end=0
 // Each mode has its own attack, damping, pitch glide and onset.
 function mode(t,hz,len,vol,attack=.002,to=hz,fall=5,bend=5){
   if(hz>9900)return
   let at=Math.round(t*SR),n=Math.round(len*SR),k=hz*16384/SR,goal=to*16384/SR
   let ph=0,v=vol,release=Math.exp(-fall/n),glide=Math.exp(-bend/n),rise=attack*SR
   for(let j=0;j<n&&at+j<a.length;j++){
     ph+=k;k=goal+(k-goal)*glide
     a[at+j]+=waveTable[ph&16383]*v*Math.min(1,j/rise,(n-j)/180)
     if(j>=rise)v*=release
   }
   end=Math.max(end,at+n)
 }
 // Moving band of turbulent noise, from leather scuffs to a passing blade.
 function air(t,from,to,len,v,rise=.001,fall=5,width=.22){
   let at=Math.round(t*SR),n=Math.round(len*SR),lo=0,hi=0
   let rate=from*TAU/SR,ratio=(to/from)**(1/n),decay=Math.exp(-fall/n)
   for(let j=0;j<n&&at+j<a.length;j++){
     const x=R()*2-1,k=rate/(1+rate*.76)
     hi+=k*(x-hi);lo+=k*width*(hi-lo)
     a[at+j]+=(hi-lo)*v*Math.min(1,j/(rise*SR),(n-j)/220)/Math.sqrt(k)
     if(j>rise*SR)v*=decay
     rate*=ratio
   }
   end=Math.max(end,at+n)
 }
 function clink(t,hz,v,len=.65){
   const ratios=[1,1.011,1.476,2.36,2.72,3.68,4.83,5.13,6.38]
   ratios.forEach((r,i)=>mode(t+R()*.002,hz*r,len/(1+.17*i),v*[1,.35,.68,.64,.36,.31,.17,.12,.11][i],.0015,hz*r*.997,6))
 }
 function bell(t,hz,v,len=2.3){
   const ratios=[.5,1,1.003,1.201,1.499,2.003,2.507,2.997,4.17,5.39]
   ratios.forEach((r,i)=>mode(t,hz*r,len/(1+.09*i),v*[.62,1,.32,.4,.4,.69,.32,.34,.24,.12][i],.005,hz*r*.998,4.3))
   air(t,1700,340,.15,v*.35)
 }
 const low=(t,v,f=65)=>{mode(t,226,.34,v,.003,f,6,34);air(t+.003,760,88,.16,v*.8,.002,6)}
 function chain(t,v,n=5){
   for(let i=0;i<n;i++){
     const u=t+.026*i+R()*.025,b=v*(.75+R()*.45)*(1-i/(n*1.2))
     air(u,6500,1810,.05,b*.62)
     clink(u,1040+R()*930,b*.35,.105)
   }
 }
 function splash(t,v,n=18){
   air(t,3300,410,.56,v*.63,.019,4)
   for(let j=0;j<n;j++){
     const u=t+R()*.61,hz=290+R()*1650
     mode(u,hz,.079,v*(.19+R()*.12),.003,hz*1.49)
     air(u,3200,1500,.047,v*.29)
   }
 }
 const drum=(t,v)=>{low(t,.65*v,49);mode(t+.012,109,.78,.36*v,.003,71,5,19);mode(t+.009,151,.48,.11*v,.002,118);air(t+.03,300,67,.82,.23*v,.036)}
 switch(s){
 case 'step':case 'sprint':{
   const hard=s==='sprint',k=hard?.8:.56
   const surface=Number(w)
   air(0,850,240,.10,k*.16,.024)
   if(surface===1){ // hollow oak, with a separate heel and toe
     mode(.018,181,.235,k*.32,.001,126)
     mode(.021,321,.16,k*.19,.001,302)
     mode(.024,558,.098,k*.10)
     air(.018,2410,340,.135,k*.28);air(.096,1250,365,.11,k*.13)
     mode(.096,691,.11,k*.03,.021,534)
   }else if(surface===4){
     clink(.019,387,k*.136,.359);mode(.021,153,.19,k*.19)
     air(.018,3430,350,.102,k*.32);chain(.068,k*.075,3)
   }else{
     mode(.016,174,.17,k*.20,.002,74,6,10)
     air(.016,2110,320,.124,k*.29);air(.028,440,95,.102,k*.36)
     for(let i=0;i<7;i++)air(.057+R()*.074,3200+R()*4400,1300,.043,k*(.034+R()*.043))
     if(surface===2)air(.034,3790,1880,.192,.061,.033)
   }
   chain(.07,k*.096,4)
   break
 }
 case 'swing':case 'rollStrike':case 'runStrike':case 'strike':case 'backstab':case 'execute':{
   const thrust=weapon===2||s==='backstab',k=(s==='strike'?.78:1),len=(thrust?.178:.252)/p
   if(s==='rollStrike'){air(0,780,2830,.168,.24,.044);chain(.011,.095)}
   if(s==='runStrike'||s==='execute')low(.033,.23)
   air(0,230,1230*p,len*.49,.35*k,len*.31,3)
   air(len*.15,thrust?4200:2820,157,len,.38*k,len*.19)
   air(len*.28,512,78,len*.89,.27*k,len*.12)
   mode(len*.13,thrust?960:435,len,.054*k,len*.19,thrust?481:122,5,2.35)
   clink(len*.24,785*p,.036*k,.31)
   if(weapon===1){low(.103,.18,69);air(.094,420,45,.39,.18,.046)}
   break
 }
 case 'miss':air(0,925,140,.229,.101,.012);chain(.012,.06,3);break
 case 'dodge':
   air(0,1370,180,.384,.23,.077);chain(0,.11,6)
   low(.154,.24);air(.169,3580,320,.33,.28,.02);chain(.24,.139,6)
   air(.31,1300,230,.175,.121,.005)
   break
 case 'evade':air(0,5000,430,.37,.205,.055);mode(.003,290,.42,.082,.055,123);break
 case 'hit':case 'hurt':case 'stabHit':{
   const hurt=s==='hurt',stab=s==='stabHit'
   air(0,5800,340,.06,.62);low(.002,.52,stab?50:73)
   air(.013,1150,113,.211,.45);mode(.012,289,.136,.17,.001,119)
   for(let i=0;i<6;i++)air(.009+R()*.054,1380+R()*3300,290,.073,.149)
   if(!hurt)clink(.002,(stab?512:658)*p,stab?.074:.14,.43)
   if(hurt){air(.048,645,144,.41,.28,.023);mode(.046,123,.395,.32,.015,49);chain(.054,.18)}
   if(stab){air(.037,3300,196,.33,.46,.019);low(.098,.389,42);air(.27,470,2560,.21,.241,.033);clink(.318,852,.088,.37)}
   break
 }
 case 'guard':case 'parry':case 'break':{
   const ring=s==='parry',broken=s==='break'
   air(0,9500,2100,.045,.71);low(.007,ring?.42:.33)
   clink(0,ring?1015:broken?595:451,ring?.22:.14,ring?1.24:.429)
   clink(.009,ring?1554:325,.094,ring?.718:.228)
   if(ring){bell(.024,762,.105,1.25);air(.03,4600,590,.37,.28,.013);air(.095,1370,240,.413,.162,.05)}
   else if(broken){low(.09,.46);chain(.015,.34,9);air(.029,2700,140,.57,.38,.038)}
   else{air(.018,2270,330,.165,.34);chain(.044,.156)}
   break
 }
 case 'pot':
   air(0,5650,790,.202,.37);mode(0,560,.1,.165,.001,338)
   for(let j=0;j<13;j++){let t=.022+R()**2*.284;clink(t,1120+R()*1870,.049,.15);air(t,5100,2400,.066,.093)}
   break
 case 'warning':
   air(0,3590,460,.93,.22,.046)
   mode(.014,218,.885,.14,.04,86);mode(.09,317,.87,.087,.096,114)
   low(.28,.27)
   break
 case 'warn':
   air(0,315,1490,.248,.157,.086);clink(.018,523,.064,.247);chain(.021,.076,3)
   break
 case 'burst':case 'trap':
   air(0,3180,188,.513,.38,.011);drum(.009,.77);air(.044,321,81,.92,.31,.074)
   if(s==='trap'){clink(.053,394,.14,.38);chain(.097,.256,12);low(.32,.48)}
   break
 case 'door':case 'lever':case 'unlock':{
   const heavy=s==='door',len=heavy?1.12:.348
   clink(.002,427,.132,.45);low(.006,.31);chain(.026,.182,heavy?13:5)
   if(s!=='unlock'){
     air(.073,410,167,len,.25,.097,1.72)
     mode(.068,139,len,.145,.108,84,2.8,1.3)
     for(let i=0;i<7;i++)mode(.085+i*len*.099,492+R()*57,len*.25,.03,.034,345+R()*89)
     low(len,.448);clink(len,246,.121,.41)
   }else{chain(.179,.168);low(.207,.34);clink(.208,788,.129,.557)}
   break
 }
 case 'sluice':
   low(0,.41);chain(.016,.19,9)
   air(.08,348,183,2.64,.241,.30,2.2);air(.12,1860,490,2.74,.17,.44,2.6)
   splash(.11,.27,24);splash(.55,.208);splash(1.2,.14);splash(2.07,.09);break
 case 'antidote':case 'heal':
   clink(0,1690,.06,.302);splash(.025,.155,12);air(.095,730,3540,.69,.084,.213)
   bell(.11,349,.062,1.12);bell(.295,523,.054,1.18)
   break
 case 'key':case 'loot':case 'lore':case 'rest':case 'savepoint':case 'align':case 'next':
   if(s==='key')chain(0,.17)
   if(s==='align')low(0,.32)
   bell(.025,s==='key'?521:293,.081,1.34)
   bell(.19,s==='key'?780:440,.054,1.49);air(.003,270,1250,.683,.094,.107)
   break
 case 'reward':case 'victory':
   if(s==='victory'){drum(0,.84);air(.05,2670,169,.96,.254,.125)}
   for(const [i,n] of (s==='victory'?[110,165,220,261.63,329.63]:[329.63,440,659.25]).entries())
     bell(i*.153,n,.114-i*.011,s==='victory'?2.93:1.83)
   break
 case 'toll':case 'boss':case 'death':case 'phase':
   drum(0,.71);bell(.048,s==='toll'?174.61:s==='death'?73.42:98,.176,3.35)
   air(.021,540,69,1.76,.223,.098)
   if(s!=='toll'){mode(.11,91,2.42,.196,.087,s==='phase'?146:41,3,2.2);drum(.34,.46)}
   break
 case 'fall':low(.033,.22);air(.07,624,91,.31,.13);chain(.12,.123);break
 case 'click':air(0,3130,822,.053,.11);clink(.008,650,.056,.148);break
 // Short source recordings for the orchestra. Transpose these in the audio
 // graph so a chord costs one buffer read per note, not a bank of oscillators.
 case 'cello':case 'choir':case 'horn':{
   const horn=s==='horn',choir=s==='choir',hz=choir?220:110
   const harm=choir?[.48,.41,.23,.074,.116,.079,.038]:horn?[.66,.5,.41,.32,.24,.16,.096,.05]:[.75,.37,.22,.126,.156,.08,.065,.049]
   end=Math.round(SR*(horn?1.45:3.65))
   const table=new Float32Array(4096)
   for(let i=0;i<4096;i++)for(let j=0;j<harm.length;j++)table[i]+=harm[j]*Math.sin((i*(j+1)/4096+.268*j)*TAU)
   let phase=0,q=1528,v=0
   for(let j=0;j<end;j++){
     const t=j/SR,frac=j/end
     v=Math.sin(t*TAU*4.75)
     phase+=4096*hz/SR*(1+v*.0032-(horn?.03:.008)*Math.exp(-t*18))
     q+=4096*hz/SR*(1.006+.0024*Math.sin(t*TAU*3.38))
     const attack=Math.min(1,t/(horn?.073:choir?.64:.39))
     const release=(1-frac**2)**2
     a[j]=(.63*table[phase&4095]+.44*table[q&4095])*attack*release*(.66+.061*v)
   }
   air(0,2440,441,horn?.72:2.9,horn?.061:.036,horn?.044:.23)
   break
 }
 case 'pluck':
   mode(0,220,1.83,.52,.005,219.4,4)
   mode(.001,221.1,1.6,.28,.005,220.1,5)
   for(let j=2;j<8;j++)mode(.001,220*j*(1+j*j*.00029),2/j**.48,.54/j,.004)
   air(0,4160,1600,.116,.10)
   break
 case 'glass':bell(.002,440,.34,2.84);break
 case 'drum':drum(0,1);break
 case 'iron':clink(0,367,.216,.602);low(.01,.39);air(0,2300,530,.177,.25);break
 case 'hiss':air(0,4510,2360,.545,.306,.07);break
 case 'wind':air(0,510,105,3.74,.69,1.02,3.1);air(.18,192,398,3.6,.38,1.25,3.1);mode(.08,201,3.55,.088,.83,161,3,1);break
 case 'sea':air(0,124,626,3.54,.79,.71,3.6);air(.21,860,2450,3.32,.42,1.12,3.12);air(.67,3730,1100,2.57,.25,.37,3.2);break
 case 'creak':
   for(let j=0;j<3;j++){mode(.062*j,172+j*126,1.52,.196/(1+j*.53),.3,107+j*109,4,1.7);mode(.055*j,184+j*135,1.026,.136/(1+j),.215,81+j*91,3,1.4)}
   for(let j=0;j<14;j++)air(.27+j*.047,862,148,.135,.076+R()*.09)
   break
 case 'drip':splash(0,.41,4);mode(.023,642,.138,.237,.002,1070);break
 case 'coals':
   air(0,275,90,3.28,.44,.56,3);air(.1,2720,1290,3.14,.116,.48,2.8)
   for(let j=0;j<42;j++)air(R()*2.57,1740+R()*4800,393,.043,.071+R()*.165)
   break
 default:return null
 }
 const data=a.slice(0,end)
 bank.set(id,data)
 return data
}
function selector(type,weapon,zone,data){
 if(type==='award')return 'reward'
 if(type==='death'&&data?.kind)return data.boss?null:'fall'
 if(type==='step'||type==='sprint')return type+'/'+([1,2,4].includes(zone)?zone:0)
 if(['rollStrike','runStrike','swing','execute','backstab','hit','stabHit'].includes(type))return type+'/'+weapon
 return ['strike','guard','parry','break','miss','hurt','dodge','evade','pot','warn','warning','burst','trap','door','lever','unlock','sluice','antidote','heal','key','loot','lore','rest','savepoint','align','next','reward','victory','toll','boss','death','phase','click','fall'].includes(type)?type:null
}

// Export the actual game Foley as interleaved float PCM for footage cut to a
// recorded event list. This does not start an AudioContext or request access.
export function renderMix(seconds,events,rate=44100){
 const out=new Float32Array(Math.ceil(seconds*rate)*2),R=rng('take')
 for(const ev of events){
   const id=selector(ev.type,ev.weapon||0,ev.zone||0,ev.data)
   if(!id)continue
   const wave=build(id),speed=(ev.speed||(.947+.11*R()))*SR/rate
   const gain=(ev.gain??1)*.81,pan=(clamp(ev.pan||0,-1,1)+1)*Math.PI/4
   const start=Math.round(ev.time*rate),left=gain*Math.cos(pan),right=gain*Math.sin(pan)
   for(let i=0,t=start;t<out.length/2&&i<wave.length-1;i+=speed,t++){
     if(t<0)continue
     const k=i|0,a=wave[k]+(wave[k+1]-wave[k])*(i-k)
     out[t*2]+=a*left;out[t*2+1]+=a*right
   }
 }
 for(let j=0;j<out.length;j++)out[j]=Math.tanh(out[j])
 return out
}

// height within each chord, in semitones. Different meters as well as scales
// let exploration and combat carry a recognizable melody for each location.
const music=[
 {root:73.42,meter:8,tempo:68,lead:'glass',bass:[0,-5,3,-2,0,-4,-5,-2],theme:[12,null,19,null,15,14,null,7,10,null,null,14,15,null,7,null]},
 {root:65.41,meter:6,tempo:88,lead:'pluck',bass:[0,3,-2,-5,0,5,3,-2],theme:[7,12,14,15,null,19,17,15,12,14,null,null]},
 {root:82.41,meter:8,tempo:78,lead:'pluck',bass:[0,5,7,3,0,7,5,-5],theme:[0,7,12,null,13,17,null,12,7,null,5,1,0,null,null,null]},
 {root:69.3,meter:7,tempo:62,lead:'glass',bass:[0,1,-5,3,0,-5,1,-2],theme:[19,null,null,13,null,12,null,null,7,null,1,null,0,null]},
 {root:61.74,meter:5,tempo:92,lead:'horn',bass:[0,0,3,-2,0,-4,-5,-2],theme:[0,null,7,3,null,10,null,12,null,13]},
 {root:98,meter:8,tempo:72,lead:'choir',bass:[0,-5,-4,-2,0,-5,-2,0],theme:[7,12,null,19,null,20,19,14,15,null,10,7,null,12,null,null]}
]
let ac,bus,room,roomLevel,master,musicBus,muted=true,paused=false,listener,zone=0,song=-1
let foot=1,scene='',lastTime=-1,next=0,beat=0,weather=0,weatherIndex=0,turbo=false
const buffers=new Map(),active=new Set(),last=new Map()
function sample(id){
 if(buffers.has(id))return buffers.get(id)
 const wave=build(id)
 if(!wave)return null
 const b=ac.createBuffer(1,wave.length,SR)
 b.getChannelData(0).set(wave);bank.delete(id);buffers.set(id,b)
 return b
}
function fade(param,value,seconds=.06){
 const t=ac.currentTime
 param.cancelScheduledValues(t)
 param.setTargetAtTime(value,t,seconds)
}
function makeRoom(){
 // Early wall returns and a progressively darker diffuse stereo tail.
 // Use a single shared IR. No per-voice delay loops or script processors.
 if(!ac.createConvolver)return
 const rate=ac.sampleRate,ir=ac.createBuffer(2,Math.round(rate*1.27),rate),R=rng('chamber')
 for(let c=0;c<2;c++){
   const data=ir.getChannelData(c)
   let lp=0,brightness=.21
   for(let j=Math.round(rate*.029);j<data.length;j++){
     lp+=brightness*(2*R()-1-lp);brightness*=1-1.13/rate
     data[j]=lp*Math.exp(-j*5.1/rate)*.034
   }
   for(const [i,time] of [.016,.023,.032,.049,.071,.094].entries())data[Math.round((time+.003*c*(i%2?-1:1))*rate)]+=(i%2?-.49:.57)/(1+.5*i)
 }
 room=ac.createConvolver();room.normalize=false;room.buffer=ir
 roomLevel=ac.createGain();roomLevel.gain.value=.29
 bus.connect(room);room.connect(roomLevel);roomLevel.connect(master)
}
function warm(){
 const list=['cello','glass','coals','step/0','sprint/0','swing/0','hit/0','dodge','hurt','warn','strike','parry','guard','fall','drum','horn','choir','victory','death','reward','boss','phase','key','break']
 const run=()=>{
   if(!list.length||muted)return
   sample(list.shift())
   if(globalThis.requestIdleCallback)requestIdleCallback(run,{timeout:470})
   else setTimeout(run,175)
 }
 setTimeout(run,360)
}
export function sound(on=true){
 muted=!on
 if(!ac){
   if(muted)return
   try{
     ac=new AudioContext({latencyHint:'interactive'})
     master=ac.createGain();master.gain.value=0
     const out=ac.createDynamicsCompressor()
     out.threshold.value=-11;out.knee.value=9;out.ratio.value=8;out.attack.value=.002;out.release.value=.21
     bus=ac.createGain();musicBus=ac.createGain();musicBus.gain.value=paused?0:1
     musicBus.connect(bus);bus.connect(master);master.connect(out);out.connect(ac.destination)
     try{makeRoom()}catch{}
     warm()
   }catch{ac=null;return}
 }
 if(on&&ac.state!=='running')ac.resume().catch(()=>{})
 fade(master.gain,on?.94:0,.011)
 if(!on){song=-1;scene=''}
}
export function suspendAudio(pause=true){
 if(paused===pause)return
 paused=pause
 if(ac)fade(musicBus.gain,pause?0:1,pause?.047:.16)
 if(pause)lastTime=-1
}
function play(id,volume=1,speed=1,pan=0,t=ac.currentTime,music=false){
 if(muted||!id||active.size>=(music?29:44))return
 const b=sample(id)
 if(!b)return
 const src=ac.createBufferSource(),level=ac.createGain(),dst=music?musicBus:bus
 src.buffer=b;src.playbackRate.value=clamp(speed,.38,2.65)
 level.gain.value=volume
 src.connect(level)
 let stereo
 if(ac.createStereoPanner&&pan!==0){
   stereo=ac.createStereoPanner();stereo.pan.value=clamp(pan,-1,1);level.connect(stereo);stereo.connect(dst)
 }else level.connect(dst)
 active.add(src)
 src.onended=()=>{active.delete(src);src.disconnect();level.disconnect();stereo?.disconnect()}
 src.start(Math.max(t,ac.currentTime))
}
export function sfx(type,weapon=0,data){
 if(!ac||muted)return
 const id=selector(type,weapon,zone,data)
 if(!id)return
 const now=ac.currentTime
 if(now-(last.get(type)??-1)<(type==='burst'?.102:type==='warn'?.074:.031))return
 last.set(type,now)
 if(type==='phase')turbo=true
 if(type==='door'&&data?.id==='vault')play('unlock',.81)
 if(type==='door'&&data?.id==='bolt')play('lever',.64)
 const target=data?.e||data
 let pan=0,v=1
 if(listener&&Number.isFinite(target?.x)&&['hit','strike','warn','fall','burst','pot','trap'].includes(type==='death'?id:type)){
   const x=target.x-listener.x,z=target.z-listener.z,d=Math.hypot(x,z)
   const side=x*Math.cos(listener.yaw||0)+z*Math.sin(listener.yaw||0)
   pan=.69*side/Math.max(d,1.25)
   v=clamp(1-(d-2.3)*.051,.16,1)
 }
 if(type==='sprint'&&zone===3)v*=.82
 if(type==='step'||type==='sprint'){foot*=-1;pan=foot*.16;v*=.83+Math.random()*.2}
 if(type==='swing'||type==='rollStrike'||type==='runStrike')pan=listener?.variant===1?.21:-.21
 if(data?.ex&&type==='hit')v*=.65
 const pitched=['toll','victory','reward','key','loot','align','rest','next','boss','phase','death'].includes(type)
 play(id,v,pitched?1:.934+.132*Math.random(),pan)
}
function orchestra(t,n,boss){
 const {meter,theme,root,bass,lead}=music[zone]
 const bar=Math.floor(n/meter),step=n%meter,pattern=bar%8
 const bassNote=bass[pattern],chord=root*2**(bassNote/12)
 const playNote=(id,hz,intensity,pan=0,delay=0)=>{
   const f=id==='glass'?440:id==='choir'||id==='pluck'?220:110
   let rate=hz/f
   while(rate<.52)rate*=2
   while(rate>2.35)rate*=.5
   play(id,intensity,rate,pan,t+delay,true)
 }
 const beatHit=(id,v,pitch=1,pan=0)=>play(id,v,pitch,pan,t,true)
 if(step===0){
   playNote('cello',chord,boss?.174:.094,-.26)
   playNote(boss?'horn':'cello',chord*1.498,boss?.125:.071,.31,.017)
   if(zone===5||bar%4===3||boss&&boss%2===0)playNote('choir',chord*2,.089,.19,.082)
   if(!boss&&zone===0&&bar%8===0)playNote('glass',root*2,.081,-.31)
 }
 if(!boss&&step===Math.floor(meter/2)){
   playNote('cello',chord*2,.049,.16)
   if(zone===4)beatHit('iron',.119,.84,-.4)
 }
 let semitone=theme[n%theme.length]
 if(semitone!=null&&(boss||bar%4!==2)){
   const swap=bar%8>=4?1.5:1
   const hz=root*2**(semitone/12)*(lead==='horn'?1:lead==='glass'?2:1)*swap
   playNote(lead,hz,lead==='horn'?.057:boss?.119:.083,Math.sin(.38*n)*.51,.019)
 }
 if(boss){
   const emphasis=step===0||step===Math.floor(meter*.58)
   if(emphasis||step%3===2||turbo&&step%2===0)beatHit('drum',emphasis?.54:.31,.92+.07*(boss%4),emphasis?-.12:.23)
   if(step%2===1)beatHit(zone===4?'iron':'hiss',.105,1+(step%4)*.11,-.42)
   if(step%2===0||turbo)playNote(boss%2?'pluck':'horn',chord*(step===meter-1?1.5:2),.093,.32)
   if((boss%2===0||turbo)&&step===meter-1)beatHit('iron',.13,1.35,.4)
 }
}
function ambience(t,j,place){
 const drift=(id,gain,speed=1,pan=0,delay=0)=>play(id,gain,speed*(.938+.123*Math.random()),pan,t+delay,true)
 const width=Math.sin(j*1.86)*.68
 if(place==='gaol'){
   drift('coals',.096,.94,-.45)
   if(j%3===1)drift('drip',.071,1.15,.54,.34)
 }else if(place==='hold'||place==='guns'){
   drift('sea',place==='hold'?.046:.069,.72,width)
   if(j%2===0)drift('creak',.134,.88,width||-.61,.15)
   if(j%3===1)drift('drip',.104,.82,-.54,.69)
 }else if(place==='deck'){
   drift('wind',.121,1.16,-width);drift('sea',.121,.96,width,.54)
   if(j%3===2)drift('creak',.087,1.25,-.6)
 }else if(zone===3){
   drift('wind',.072,.81,width)
   drift('drip',.113,.71+.17*(j%4),-width,.31+(j%3)*.4)
 }else if(zone===4){
   drift('coals',.132,.83,width)
   if(j%3===1)drift('iron',.181,.57,-.67,.42)
 }else{
   drift('wind',zone===5?.129:.098,.88,width)
   if(zone===2)drift('sea',.049,1.34,-width,.087)
   if(zone===0&&j%6===3)drift('toll',.067,.77,-.53)
 }
}
export function score(boss,area,player){
 listener=player
 zone=area
 if(!ac||muted||!music[zone])return
 if(paused)suspendAudio(false)
 const now=ac.currentTime,idx=zone*16+boss
 const place=zone===0&&player?.z>-7&&Math.abs(player.x)<8?'gaol':
   zone===1?(player?.y>10?'deck':player?.y>3?'guns':'hold'):'land'+zone
 if(scene!==place){
   scene=place;weather=now+.12;weatherIndex=0
   if(roomLevel)fade(roomLevel.gain,place==='gaol'||zone===3?.53:place==='hold'||place==='guns'?.31:zone===4?.23:.137,.26)
 }
 if(song!==idx||lastTime<0||now-lastTime>.8){
   if(song!==idx){song=idx;beat=0;turbo=false}
   next=now+.025;weather=now+.094
 }
 lastTime=now
 const period=30/music[zone].tempo*(boss?(turbo?.548:.636)+.018*(boss%3):1)
 while(next<=now+.135){orchestra(next,beat++,boss);next+=period}
 if(weather<=now+.135){ambience(weather,weatherIndex++,place);weather+=1.97+Math.random()*.28}
}
