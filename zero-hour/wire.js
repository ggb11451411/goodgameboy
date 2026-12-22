// Cooperative stations. A round stores only numeric control positions.
// The two displays and any hints derive from the same deterministic diagram.
export const names={
 M:['地下调车','Shunting yard'],W:['追踪载波','Trace the carrier'],P:['液压闸','Flood lock'],D:['交叉测向','Two bearings'],
 R:['轨道转辙','Junction box'],T:['磁带剪接','Splice the tape'],H:['转移档案','Archive lift'],L:['底片套印','Double exposure']
}
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const key=a=>a.join(',')
const xy=(i,n)=>[i%n,Math.floor(i/n)]
const mod=(x,n)=>(x+n)%n
const maps=[
 ['...#.','##...','...##','.##..','.....'],
 ['..#..','#.#.#','....#','.##..','..#..'],
 ['..#...','#...#.','###.#.','...##.','.####.','......'],
 ['...#..','.#...#','.#.###','##...#','.#.#..','...##.'],
 ['..#....','#.#.#.#','....#..','###.##.','....#..','.####.#','...#...'],
 ['...#...','##.#.#.','...#.#.','.###.#.','...#.#.','##...#.','...###.'],
 ['....#..','##.##.#','...#...','.###.#.','.#...#.','...###.','.#...#.'],
 ['..#....','..#.##.','..#..#.','..##.#.','...#.#.','##...#.','...###.']
]
const rails=[
 [0,1,5,6,10,14,15],[4,5,1,2,6,10,11],[8,9,13,14,10,6,7],
 [12,13,9,5,1,2,6,10,11],[0,4,8,9,5,6,10,14,15],[4,0,1,5,9,10,6,2,3],
 [8,12,13,9,5,1,2,6,10,11],[0,4,5,9,13,14,10,6,7]
]
const locks=[[8,5,3,4,4,0],[10,7,3,5,5,0],[9,5,4,3,2,4],[12,7,5,6,6,0],[8,5,3,2,3,3],[11,8,3,4,4,3],[10,6,4,2,4,4],[14,9,5,7,7,0]]
const coordinates=['A','B','C','D','E','F','G']
const label=(j,n)=>coordinates[j%n]+(1+Math.floor(j/n))
export function station(type,v){
 const d={type,v,initial:[],goal:[],ops:[]}
 const button=(who,id)=>d.ops.push([who,id])
 switch(type){
 case 'M':{
   const grid=maps[v],n=d.n=grid.length
   d.grid=grid.join('');d.initial=[0];d.goal=[n*n-1]
   for(let j=0;j<4;j++)button(j>>1,j)
   break
 }
 case 'W':{
   d.goal=[2+v%5,(v*3+2)%8];d.initial=[1,(d.goal[1]+3+v%3)%8]
   d.shape=v%4
   for(let j=0;j<4;j++)button(j>>1,j)
   break
 }
 case 'P':{
   d.cap=locks[v].slice(0,3);d.goal=locks[v].slice(3);d.initial=[d.cap[0],0,0]
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j)button(+(i>j),3*i+j)
   break
 }
 case 'D':{
   d.n=5+Math.floor(v/4)
   const n=d.n
   const candidates=arr(n*n,j=>j)
   const dist=(a,b)=>{const [x,y]=xy(a,n),[u,w]=xy(b,n);return (x-u)**2+(y-w)**2}
   for(let k=0;k<n*n;k++){
     const p=(k+v*7+7)%(n*n)
     const origins=[v%2?n-1:0,n*(n-1)+(v%3||1)]
     const bands=origins.map(a=>candidates.filter(j=>dist(a,p)===dist(a,j)))
     if(bands.every(a=>a.length>1)&&bands[0].filter(j=>bands[1].includes(j)).length===1){
       d.bands=bands;d.origins=origins;d.goal=[p,p];break
     }
   }
   d.initial=[-1,-1]
   d.bands.forEach((a,i)=>a.forEach(j=>button(i,j)))
   break
 }
 case 'R':{
   const path=rails[v];d.n=4;d.start=path[0];d.end=path.at(-1)
   const bits=x=>x===1?2:x===-1?8:x===4?4:1
   d.goal=arr(16,()=>0);d.owners={}
   path.forEach((j,k)=>{
     d.goal[j]=(k?bits(path[k-1]-j):8)|(k===path.length-1?2:bits(path[k+1]-j))
     d.owners[j]=k%2;button(k%2,j)
   })
   d.initial=d.goal.map((mask,j)=>mask?rotate(mask,1+(j+v)%3):0)
   break
 }
 case 'T':{
   const n=d.n=4+Number(v>0)+Number(v>3)
   d.goal=arr(n,i=>i)
   d.initial=arr(n,i=>(n-i-1+v)%n)
   d.labels=['FJADBH','CPDGHK','XKFMAJ','BSOYKR','QGAKJM','ONAFZV','GAXERL','MJRFAN'][v].slice(0,n)
   for(let j=0;j<n-1;j++)button(j%2,j)
   break
 }
 case 'H':{
   d.n=v>=5?4:3;d.initial=arr(d.n,()=>v%3);d.goal=arr(d.n,()=>mod(v+(v%2?1:2),3))
   for(let j=0;j<6;j++)button(j%2,j)
   break
 }
 case 'L':{
   d.n=4+Number(v>3);d.initial=[0,0]
   d.goal=[1+(v*2)%(d.n-1),1+(v*3)%(d.n-1)]
   for(let j=0;j<4;j++)button(j>>1,j)
   break
 }
 }
 return d
}
function rotate(a,n){while(n--)a=((a<<1)&15)|(a>>3);return a}
export const done=(d,a)=>key(d.goal)===key(a)
export function adjust(d,a,i,k){
 if(!d.ops.some(([w,b])=>w===i&&k===b))return a
 const v=a.slice(),dir=k%2?1:-1
 switch(d.type){
 case 'M':{
   const j=a[0]+(i?d.n:1)*dir
   if(d.grid[j]!=='.'||!i&&Math.floor(j/d.n)!==Math.floor(a[0]/d.n))return a
   v[0]=j;break
 }
 case 'W':v[i]=i?mod(a[i]+dir,8):1+mod(a[i]-1+dir,6);break
 case 'L':v[i]=mod(a[i]+dir,d.n);break
 case 'D':v[i]=k;break
 case 'R':v[k]=rotate(v[k],1);break
 case 'T':[v[k],v[k+1]]=[a[k+1],a[k]];break
 case 'P':{
   const from=Math.floor(k/3),to=k%3,fill=Math.min(a[from],d.cap[to]-a[to])
   v[from]-=fill;v[to]+=fill;break
 }
 case 'H':{
   const from=k>>1,to=mod(from+dir,3),ring=a.indexOf(from),block=a.indexOf(to)
   if(ring<0||block>=0&&block<ring)return a
   v[ring]=to;break
 }
 }
 return v
}
// Breadth first search from the current position also handles a wrong turn.
// The track panels are independent. Their direct solution avoids a state explosion.
export function nextMove(d,a){
 if(done(d,a))return
 if(d.type==='R')return d.ops.find(([,k])=>a[k]!==d.goal[k])
 const todo=[[a,null]],seen=new Set([key(a)])
 for(let h=0;h<todo.length;h++){
   const [curr,first]=todo[h]
   for(const op of d.ops){
     const to=adjust(d,curr,...op),code=key(to)
     if(seen.has(code))continue
     if(done(d,to))return first||op
     seen.add(code);todo.push([to,first||op])
   }
 }
}
export function hintMove(d,a,t){
 const mv=nextMove(d,a)
 if(!mv)return t('已对准，双方核对。','Aligned. Both confirm.')
 const [who,j]=mv
 const action=({M:['←','→','↑','↓'][j],W:['−','+','−','+'][j],P:'ABC'[Math.floor(j/3)]+' → '+'ABC'[j%3],H:'ABC'[j>>1]+' → '+'ABC'[mod((j>>1)+(j%2?1:-1),3)],R:label(j,4),L:['←','→','↑','↓'][j],D:label(j,d.n),T:(j+1)+' ⇄ '+(j+2)})[d.type]
 return (who?t('南站','South'):t('北站','North'))+' · '+action
}
const colors=['#ffc56e','#89ddef']
const side=i=>colors[i]
const path=(pts,color,width=2)=>'<path fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" d="'+pts+'"/>'
const svg=(w,h,body)=>'<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+body+'</svg>'
function trace(d,f,phase,col){
 const dots=arr(201,i=>{
   const a=i*Math.PI*f/100+phase*Math.PI/4
   const y=[Math.sin(a),2/Math.PI*Math.asin(Math.sin(a)),Math.tanh(3*Math.sin(a)),.76*Math.sin(a)+.24*Math.sin(3*a)][d.shape]
   return (i?'L':'M')+(i*2)+' '+(73-48*y).toFixed(1)
 })
 return path(dots.join(''),col,2.6)
}
const plate=(j,body,enabled=true,cl='')=>'<button data-tap="'+j+'" '+(enabled?'':'disabled')+' class="'+cl+'">'+body+'</button>'
const array=(n,c,cl='')=>'<div class="matrix '+cl+'" style="--wide:'+n+'">'+c.join('')+'</div>'
const port=(d,j)=>({M:['←','→','↑','↓'][j],W:j%2?'+':'−',P:'ABC'[Math.floor(j/3)]+' → '+'ABC'[j%3],T:(j+1)+' ⇄ '+(j+2),H:'ABC'[j>>1]+' → '+'ABC'[mod((j>>1)+(j%2?1:-1),3)],L:['←','→','↑','↓'][j]})[d.type]
export function display(d,a,i,t){
 const {n,type}=d,mine=d.ops.filter(([who])=>who===i)
 let body='',rule='',clue=''
 const keys=()=>'<div class="levers">'+mine.map(([,k])=>plate(k,port(d,k))).join('')+'</div>'
 switch(type){
 case 'M':
   rule=t('把车送到右下角的旗标。北站只管横移，南站只管纵移。','Reach the lower right flag. North steers across, South moves vertically.')
   clue=i?t('南站 · 升降','South · Vertical'):t('北站 · 横移','North · Horizontal')
   body=array(n,[...d.grid].map((cell,j)=>'<span class="'+(cell==='#'?'wall':a[0]===j?'car':'')+'">'+(a[0]===j?'◆':j===n*n-1?'⚑':'')+'</span>'),'yard')+keys()
   break
 case 'W':
   rule=t('让两条波形重合。北站改变波峰数量，南站平移波形。','Overlay the traces. North changes cycles. South shifts phase.')
   clue=i?t('南站 · 相位 ','South · Phase ')+a[1]*45+'°':t('北站 · 频率 ','North · Rate ')+a[0]+' Hz'
   body='<div class="scope">'+svg(400,146,trace(d,...d.goal,'#ffbb6e')+trace(d,...a,'#8affdb'))+'</div>'+keys()
   break
 case 'P':
   rule=t('倒满或倒空才停。北站向右倒，南站向左倒。三个水位要与刻度相符。','Pour until full or empty. North pours right, South left. Hit all three marks.')
   clue=t('目标 ','Target ')+d.goal.map((x,j)=>'ABC'[j]+' '+x).join('  /  ')
   body='<div class="tanks">'+a.map((x,j)=>'<div style="height:'+(55+d.cap[j]*45/d.cap[0])+'%"><i style="height:'+x*100/d.cap[j]+'%"></i><u style="bottom:'+100*d.goal[j]/d.cap[j]+'%"></u><b>'+'ABC'[j]+'<br>'+x+' / '+d.cap[j]+'</b></div>').join('')+'</div>'+keys()
   break
 case 'D':
   rule=t('只有一个格子同时出现在两台雷达上。互报亮点的坐标，两人都选中它。','One contact is on both screens. Read out your coordinates and both select that contact.')
   clue=t('本台亮点 ','Local blips ')+d.bands[i].map(j=>label(j,n)).join(' · ')
   body=array(n,arr(n*n,j=>{
     const hot=d.bands[i].includes(j)
     return plate(j,hot?label(j,n):d.origins[i]===j?'◎':'',hot,a[i]===j?'chosen':hot?'blip':'')
   }),'radar')
   break
 case 'R':
   rule=t('把左侧入口接到右侧出口，所有轨道都要连通。点击自己的轨块顺时针转动。','Link the left entrance to the right exit using every tile. Turn your sections clockwise.')
   clue=i?t('南站 · 蓝轨','South · Blue'):t('北站 · 金轨','North · Gold')
   body=array(n,a.map((mask,j)=>{
     if(!mask)return '<span class="wall"></span>'
     let line=''
     for(let h=0;h<4;h++)if(mask&(1<<h))line+='M20 20L'+[20,40,20,0][h]+' '+[0,20,40,20][h]
     return plate(j,svg(40,40,path(line,side(d.owners[j]),5))+'<small>'+label(j,n)+'</small>'+(j===d.start?'<b>▶</b>':j===d.end?'<b class="exit">▶</b>':''),d.owners[j]===i)
   }),'rail')
   break
 case 'T':
   clue=arr(n-1,j=>j%2===i?d.labels[j]+' → '+d.labels[j+1]:'').filter(Boolean).join('　')
   rule=t('对照各自的先后线索，把录音排回原序。按钮交换对应位置的两段。','Combine your ordering clues. Swap adjacent tape segments by position.')
   body='<div class="reels">'+a.map((x,j)=>'<div><small>'+(j+1)+'</small><b>'+d.labels[x]+'</b>'+svg(32,22,arr(8,k=>path('M'+(k*4+2)+' 11v'+(3+Math.sin(k+x*2)*7),'#644523',2)).join(''))+'</div>').join('')+'</div>'+keys()
   break
 case 'H':
   clue=t('全栈移至 ','Stack on ')+'ABC'[d.goal[0]]+'  ·  '+(i?'A → B → C → A':'A → C → B → A')
   rule=t('搬走最上方一卷。大卷不能压小卷。北站逆向，南站顺向。','Move the top spool. Never put a larger reel on a smaller one. North runs backward, South forward.')
   body='<div class="spools">'+arr(3,j=>'<div><b>'+'ABC'[j]+'</b>'+a.map((peg,k)=>peg===j?'<i style="width:'+(36+19*k)+'%;background:'+['#e6edbe','#e6ac5e','#6993a6','#ad5e42'][k]+'"></i>':'').join('')+'</div>').join('')+'</div>'+keys()
   break
 case 'L':{
   rule=t('移动两张底片，让金、青、白三色复原右侧原片。北站横移，南站纵移，越界循环。','Match all three colours to the print on the right. North slides across. South slides vertically. Edges wrap.')
   clue=i?t('南站 · 青色底片','South · Cyan plate'):t('北站 · 琥珀底片','North · Amber plate')
   const film=([sx,sy])=>array(n,arr(n*n,j=>{
     const [x,y]=xy(j,n),r=mod(x-sx,n),c=mod(y-sy,n)
     const u=r===(2*y+d.v)%n||y===0&&r===mod(d.v+1,n)
     const v=c===(x+d.v)%n||x===1&&c===mod(3+d.v,n)
     return '<span class="'+(u&&v?'overlap':u?'amber':v?'cyan':'')+'"></span>'
   }),'film')
   body='<div class="plates">'+film(a)+film(d.goal)+'</div>'+keys()
   break
 }
 }
 return {body,rule,clue}
}
