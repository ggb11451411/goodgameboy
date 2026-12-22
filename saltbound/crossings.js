// Six kinds of stop with persistent, reversible decisions before settlement.
// Navigation uses a separate seeded stream so it never perturbs a deck shuffle.
export const stops=[
 ['沉船潜捞','Wreck dive','留够返程氧气，把战利品带回甲板。','Keep enough air to surface with the haul.'],
 ['暗礁领航','Reef pilot','借洋流横移，躲开礁石并带回漂流瓶。','Ride the currents past reefs to recover bottles.'],
 ['护送商队','Convoy escort','预判炮火，把守卫分给三艘船。','Read the incoming volleys and assign escorts.'],
 ['走私货舱','Contraband','在载重限制内搭配整套货物，争取额外补给。','Pack a matching set within the weight limit.'],
 ['海岸炮台','Coastal battery','预判下一拍的位置，击中掠夺舰。','Lead a moving raider by one beat.'],
 ['换骨船坞','Keelwright','熔去一张旧牌，给另一张牌重新淬火。','Melt down a card to temper a different one.']
]
const sequences=[
 [0,1],[2,3],[4,5],[1,4],[0,2],[3,5],[4,1],[2,0],[5,3],[2,4],
 [1,5],[0,3],[5,2],[4,0],[3,1],[0,5],[3,4],[2,1],[4,3],[5,0],
 [1,2],[3,0],[2,5],[1,4],[5,3],[0,1],[4,2],[1,0],[3,2],[5,4]
]
// The central port is reachable from either channel. Outer forks and detours
// are chosen per sea, rather than shuffling the same six rows every time.
const plans=[
 'FAmBfCdep','bFcADmEep','mACfBedFp','cBmAFDdep','AdCFmfeBp','FbmDAfeCp',
 'CmAbFDeep','FAdmECfep','FBcmAedDp','mBCFAeDdp','dFAbmCEep','AFmEcbdFp',
 'FmdACeBep','cAmFbdEep','FdbCmAeEp','CFmEAbdep','bAFcDmeEp','EmAcFdeBp',
 'FmcAeDBep','dAmbFECep','CAeFmdBep','mEAfbCdFp','FbCmDAeep','FAmdcBeEp',
 'BAmFcEdep','dFcAmeBEp','AFdEmcBep','mFbcADeEp','cAmBFEdFp','FCamdBEep'
]
const patterns={F:'.f.',A:'?af',a:'fa?',m:'.m.',B:'h!$',C:'p?f',D:'f!p',E:'$fh',b:'h?f',c:'?f!',d:'fp$',e:'ph?',f:'f$f',p:'.B.'}
export const missions=[
 ['撑过三回合','Hold for 3 turns'],['触发两次双倍','Echo twice'],['打出三种花色','Use 3 suits'],['累计获得护甲','Gain armor']
]
export function redraw(s,first=0){
 for(let sea=first;sea<30;sea++){
   const base=sea*9,rows=s.route.slice(base,base+9),old=rows.flat().filter(Boolean)
   const pool=old.filter(n=>n.kind==='fight'),elite=old.find(n=>n.kind==='elite')
   let cursor=0
   for(let j=0;j<9;j++){
     const code=plans[sea][j],pat=[...patterns[code]]
     if(((s.seed>>>((j+sea)%24))^sea^j)&1)pat.reverse()
     const step=base+j
     s.route[step]=pat.map((c,lane)=>{
       if(c==='.')return null
       if(c==='a'||c==='m')return {kind:'expedition',id:sequences[sea][+(c==='a')],lane,step}
       const kind=({f:'fight','!':'elite','?':'event',p:'port',h:'haven','$':'chest',B:'boss'})[c]
       const id=c==='f'?pool[cursor++%pool.length].id:c==='!'?(elite?.id??12+sea%3):c==='B'?15+sea:0
       const node={kind,id,lane,step}
       if(c==='f'&&!(sea===0&&j===0)&&(cursor%2===1||code==='F'))node.mission=(sea+j+cursor)%4
       return node
     })
   }
 }
 s.crossings=1
}
export function missionId(s,n){
 return n.mission===2&&new Set(s.deck.map(k=>Math.floor((k%16)/4))).size<3?1:n.mission
}
export function contract(s){
 const b=s.b
 if(s.node?.mission==null)return
 const type=missionId(s,s.node)
 b.contract={type,progress:0,need:[3,2,3,18+3*Math.floor(s.act/3)][type],mask:0}
}
export function record(b,id,echo,block){
 const c=b.contract
 if(!c)return
 if(c.type===0&&id==null)c.progress++
 if(c.type===1&&echo)c.progress++
 if(c.type===2&&id!=null){
   c.mask|=1<<Math.floor(id%16/4)
   c.progress=c.mask.toString(2).split('1').length-1
 }
 if(c.type===3)c.progress+=Math.max(0,block||0)
 if(c.progress>=c.need)b.hp=0
}
export function expedition(s,i){
 let seed=(s.seed+7477*s.step+83003*i)>>>0
 const rand=n=>Math.floor(n*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296))
 const a=(n,fn)=>Array.from({length:n},(_,j)=>fn(j))
 const x=s.trip={i,k:0,loot:0,damage:0,gear:-1,heal:0,complete:false}
 s.screen='expedition'
 switch(i){
 case 0:
   x.air=12;x.depths=a(6,j=>[1+rand(3),8+j*4+rand(8),j===3?rand(3):-1]);break
 case 1:{
   x.pos=1;x.board=[];let pos=1
   for(let j=0;j<6;j++){
     const wind=rand(3)-1,open=[-1,0,1].map(v=>pos+wind+v).filter(v=>v>=0&&v<3)
     pos=open[rand(open.length)]
     x.board.push([wind,pos,(pos+1+rand(2))%3])
   }break
 }
 case 2:
   x.hulls=[3,3,3];x.orders=a(4,j=>{let r=rand(3),q=(r+1+rand(2))%3;return a(3,k=>k===r?2:k===q?1:0)})
   break
 case 3:
   x.load=0;x.max=8+rand(4);x.goods=a(6,j=>[1+rand(3)+(j%2),9+rand(14)+(j%2)*5]);break
 case 4:
   x.pos=rand(5);x.bursts=a(5,()=>[rand(3)-1,rand(3)-1]);x.shell=2;x.hits=0
   break
 case 5:x.cut=-1;x.forge=-1;break
 }
 return x
}
export const mass=x=>x.goods.reduce((m,c,j)=>m+(x.load&(1<<j)?c[0]:0),0)
export const value=x=>x.goods.reduce((m,c,j)=>m+(x.load&(1<<j)?c[1]:0),0)
export const setBonus=x=>[0,1,2].find(j=>(x.load&(3<<(2*j)))===(3<<(2*j)))??-1
export const rail=(x,k=0)=>Math.min(4,Math.max(0,x.pos+x.bursts[x.k][0]+x.bursts[x.k][1]+k))
export function decide(s,j){
 const x=s.trip
 if(!x||s.screen!=='expedition'||!Number.isInteger(j)||x.complete)return
 switch(x.i){
 case 0:{
   if(j===9){x.complete=true;return}
   if(j!==0||x.k>=6)return
   const [cost,worth,item]=x.depths[x.k]
   if(x.air<cost)return
   x.air-=cost;x.k++;x.loot+=worth
   if(item!==-1)x.gear=item
   if(x.air<x.k){x.damage=7;x.loot=0;x.gear=-1;x.complete=true}
   else if(x.k===6)x.complete=true
   break
 }
 case 1:{
   if(j<0||j>2)return
   const [wind,bottle,reef]=x.board[x.k],to=x.pos+wind+j-1
   if(to<0||to>2)return
   x.pos=to
   if(to===bottle)x.loot+=12
   if(to===reef)x.damage+=3
   if(++x.k===6){x.complete=true;if(x.loot>=60)x.gear=1}
   break
 }
 case 2:{
   if(j<0||j>2||x.hulls[j]<=0)return
   x.hulls=x.hulls.map((h,k)=>Math.max(0,h-(j===k?0:x.orders[x.k][k])))
   if(++x.k===4||x.hulls.every(h=>!h)){
     const live=x.hulls.filter(h=>h>0).length
     x.complete=true;x.loot=live*18;x.heal=live*3
     if(live===3)x.gear=0
   }break
 }
 case 3:{
   if(j===9){x.loot=value(x);x.gear=setBonus(x);x.complete=true;return}
   if(j<0||j>5)return
   const next=x.load^(1<<j)
   if(mass({...x,load:next})<=x.max)x.load=next
   break
 }
 case 4:{
   if(j<0||j>5)return
   if(j<5&&!x.shell)return
   x.pos=rail(x)
   if(j===5)x.shell=Math.min(2,x.shell+1)
   else if(--x.shell>=0&&j===x.pos){x.hits++;x.loot+=19}
   else x.damage+=2
   if(++x.k===5){x.complete=true;if(x.hits>=3)x.gear=0}
   break
 }
 case 5:{
   if(j===-1){x.loot=19;x.complete=true;return}
   if(j===-2){
     if(x.cut<0||x.forge<0||x.cut===x.forge||s.deck.length<=5||s.deck[x.forge]>=48)return
     s.deck[x.forge]+=48;s.deck.splice(x.cut,1);x.heal=8;x.complete=true;return
   }
   if(j<0||j>=s.deck.length)return
   if(j===x.cut||x.cut<0||x.forge>=0){x.cut=j===x.cut?-1:j;x.forge=-1}
   else if(s.deck[j]<48)x.forge=j
   break
 }
 }
}
export function settle(s,finish){
 const x=s.trip
 if(!x?.complete||s.screen!=='expedition')return
 s.gold+=x.loot
 s.hp=Math.min(s.max,Math.max(1,s.hp-x.damage+x.heal))
 if(x.gear>=0)s.stores[x.gear]++
 delete s.trip;finish(s)
}
