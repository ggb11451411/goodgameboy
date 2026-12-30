// All illustrations are local vectors, with no external fonts or image requests.
function funArt(id) {
  const N='#101632',D='#080e26',B='#343e70',C='#fff6de',W='#fff',M='#69f5cf',O='#ff8056',V='#ab94ff',Y='#ffda7c',T='#61ceff'
  const width=id==='banner'?900:400
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const grp=(t,s,a=1)=>'<g transform="'+t+'" opacity="'+a+'">'+s+'</g>'
  const put=(x,y,s,angle=0,z=1,a=1)=>grp('translate('+x+' '+y+') rotate('+angle+') scale('+z+')',s,a)
  const rect=(x,y,w,h,r,f,a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" opacity="'+a+'"/>'
  const dot=(x,y,r,f,a=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" opacity="'+a+'"/>'
  const oval=(x,y,w,h,f,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+f+'" opacity="'+a+'"/>'
  const path=(d,f,a=1)=>'<path d="'+d+'" fill="'+f+'" opacity="'+a+'"/>'
  const line=(d,f,w=3,a=1,style='')=>'<path d="'+d+'" fill="none" stroke="'+f+'" stroke-width="'+w+'" opacity="'+a+'" '+style+'/>'
  const ring=(x,y,r,f,w,a=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+f+'" stroke-width="'+w+'" opacity="'+a+'"/>'
  const defs={}
  function paint(key,colors,kind='linearGradient',attr='x2="0" y2="1"') {
    if (!defs[key]) defs[key]='<'+kind+' id="'+key+'" '+attr+'>'+colors.map((v,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+v.split(':')[0]+'" stop-opacity="'+(v.split(':')[1]||1)+'"/>').join('')+'</'+kind+'>'
    return 'url(#'+key+')'
  }
  const fade=(f,...cols)=>paint('g'+f.slice(1),[f,...cols])
  const halo=(x,y,r,f,a=.4)=>dot(x,y,r,paint('h'+f.slice(1),[f,f+':0'],'radialGradient',''),a)
  const shadow=(x,y,r)=>oval(x,y+r*.75,r*.99,r*.38,D,.55)
  const steel=(f)=>({[C]:'#d6c1a6',[W]:'#b6c3fb',[M]:'#139b94',[O]:'#cd3451',[V]:'#695ac9',[Y]:'#e78646',[T]:'#2676c0',[B]:'#1a2349',[N]:'#070c20'}[f]||D)
  const ball=(x,y,r,f)=>shadow(x,y,r)+dot(x,y,r,paint('b'+f.slice(1),[f===N?'#6a7aab':W,f,steel(f)],'radialGradient','cx=".31" cy=".24" r=".77"'))+oval(x-.35*r,y-.43*r,r*.18,r*.12,W,.62)
  const glint=(x,y,r,f=C)=>put(x,y,path('M0 -10Q1 -1 9 0Q1 1 0 10Q-1 1 -9 0Q-1 -1 0 -10',f),0,r/10)
  const burst=(x,y,r,f=Y)=>put(x,y,many(12,i=>put(0,0,line('M0 -22v-'+(i%2?10:22),i%3?f:C,4),30*i)),0,r/44)
  const grid=(w,color=B,opacity=.5)=>many(20,i=>line('M'+(i*w-90)+' -100V400M-120 '+(i*w-90)+'H520',color,1.6,opacity))
  const bg=(x,y,f)=>halo(x,y,240,f,.26)+halo(430-x,300-y,230,V,.18)
  function bat(x,y,r,f) {
    return put(x,y,halo(0,0,95,f)+dot(0,10,55,D,.58)+dot(0,5,53,steel(f))+dot(0,0,52,f)+ring(0,0,44,W,2,.5)+dot(0,0,36,steel(f))+
      dot(0,-2,34,paint('bat'+f.slice(1),[f,steel(f)]))+dot(0,-5,24,steel(f))+dot(0,-10,24,f)+oval(-7,-19,11,5,W,.49),0,r/52)
  }
  function trail(x,y,angle,z,f) {
    const col=paint('t'+f.slice(1),[f+':0',f],'linearGradient','x2="1" y2="0"')
    return put(x,y,path('M-235 -4L0 -19V19Z',col,.8)+path('M-135 19L-28 15L-75 12ZM-160 -28L3 -10L-28 -20Z',col)+halo(0,0,86,f,.6)+ball(0,0,19,W),angle,z)
  }
  function card(x,y,rot,f,symbol,z=1) {
    return put(x,y,rect(-57,-74,114,164,13,D,.6)+rect(-55,-80,110,162,12,steel(f))+rect(-55,-82,110,159,12,f)+
      rect(-48,-75,96,145,9,W,.12)+path('M-55 -10L55 -73V-47L-55 16Z',W,.15)+symbol,rot,z)
  }
  function pip(k,f) {
    return [
      path('M0 24C-7 15 -35 -4 -22 -18Q-12 -28 0 -15Q11 -28 22 -18C35 -4 7 15 0 24Z',f),
      path('M0 -28C-6 -17 -34 -2 -22 12Q-15 20 -4 12L-10 26H10L4 12Q15 20 22 12C34 -2 6 -17 0 -28Z',f),
      path('M0 -27L21 0L0 27L-21 0Z',f),
      dot(0,-12,14,f)+dot(-12,6,14,f)+dot(12,6,14,f)+path('M0 -8L10 26H-10Z',f)
    ][k]
  }
  function face(k,n=1) {
    const p=pip(k,k%2?N:'#ec4c49')
    return put(-38,-62,p,0,.3)+put(38,57,p,180,.3)+(n===1?put(0,0,p,0,1.35):many(n,i=>put(i%2?23:-23,Math.floor(i/2)*33-((n/2-1)*16.5),p,i>=n/2?180:0,.48)))
  }
  function knight(f) {
    const s=steel(f),k='M-55 64Q-51 31 -27 4L-48 11L-67 2L-61 -19L-31 -50L-32 -78L-11 -62Q65 -66 50 64Z'
    return path(k,s)+path('M-55 64Q-52 34 -23 4L-11 -11L-26 -4L-49 4L-65 -5L-60 -21L-33 -49L-32 -77L-9 -61Q37 -55 24 1Q17 33 45 64Z',f)+
      path('M-19 -63L-5 -76L2 -61L16 -68L18 -56L34 -57L32 -46L46 -43L44 -29L58 -23L52 -12L60 -5L53 4L60 15L51 20L58 34L47 35',s)+
      dot(-25,-33,4.5,N)+dot(-56,-13,2,N)+line('M-49 -9L-36 -22M-25 -44L-14 -41',s,4)+
      rect(-55,53,106,12,5,f)+rect(-65,66,125,16,6,s)+rect(-65,62,125,12,5,f)
  }
  function die(x,y,angle,z) {
    return put(x,y,path('M-53 -29L0 -56L53 -30L53 30L0 61L-53 30Z',V)+path('M-53 -29L0 -56L53 -30L0 0Z',C)+path('M0 0L53 -30V30L0 61Z','#7960d4')+
      oval(0,-29,9,5,N)+put(-26,15,many(5,i=>dot([-14,14,0,-14,14][i],[-14,-14,0,14,14][i],5.3,N)),26)+
      many(3,i=>oval(14+i*12,12,4.6,6,C)),angle,z)
  }
  function checkerBoard() {
    return put(200,150,grp('scale(1 .84)',many(64,i=>rect(i%8*75-300,Math.floor(i/8)*75-300,75.5,75.5,0,(i+Math.floor(i/8))%2?B:'#7986b8'))),-13)
  }
  let art=''
  switch (id) {
    case 'banner':
      art=bg(670,160,M)+halo(840,300,210,O)+halo(520,0,180,V)+
        put(470,280,many(9,i=>line('M0 '+(-i*38)+'H420',V,i%2?1:3,.25)),-22)+
        ring(720,150,194,V,3,.45)+ring(720,150,169,M,13,.2)+
        card(595,135,-24,C,face(0),1.2)+card(665,105,11,O,face(1),1.2)+
        put(743,144,knight(M),14,1.36)+die(810,220,17,.98)+
        trail(555,225,-12,1.28,M)+bat(659,237,63,M)+
        glint(537,74,15,Y)+glint(607,260,12)+glint(785,57,14)+glint(474,142,8,V)+dot(823,120,6,O)
      break
    case 'ice':
      art=bg(90,225,M)+grid(29)+line('M200 0V300',C,3,.35)+ring(200,150,66,C,3,.32)+
        ring(-12,150,99,M,5,.5)+ring(412,150,99,O,5,.5)+rect(-15,72,29,156,12,M)+rect(386,72,29,156,12,O)+
        bat(91,211,57,M)+bat(315,81,52,O)+trail(248,121,-34,1.07,M)+glint(44,171,12)+glint(349,111,9)
      break
    case 'pool':
      art=rect(0,0,400,300,0,'#126454')+halo(190,141,235,M,.23)+
        put(0,0,path('M0 0H400V18H35L15 44V300H0Z','#093731')+path('M0 0H400V10H25L8 38V300H0Z',Y)+dot(17,17,32,D))+
        line('M141 173L239 113L60 39',W,2,.7,'stroke-dasharray="7 9"')+
        put(119,185,line('M-168 0H-45',D,12,.55)+path('M-166 -11L-44 -7V0L-166 2Z',Y)+rect(-52,-7,8,7,1,C)+rect(-46,-7,5,7,1,T),-32)+
        ball(139,175,30,W)+ball(239,114,30,O)+ball(293,83,30,Y)+ball(293,145,30,N)+
        dot(290,140,14,C)+ring(290,136,4,N,2.8)+ring(290,144,4.5,N,2.8)+ball(240,232,30,V)+ball(348,177,30,M)
      break
    case 'guard': {
      const route='M-20 216H104Q125 216 125 195V83Q125 62 146 62H247Q268 62 268 83V200Q268 221 289 221H420'
      function tower(x,y,a,c) {
        return put(x,y,ring(0,0,78,c,2,.33)+dot(0,0,76,c,.075)+rect(-35,-24,70,69,14,D)+rect(-35,-34,70,69,14,B)+
          rect(-29,-29,58,58,11,N)+put(0,0,dot(0,4,24,D)+rect(10,-8,32,17,4,steel(c))+rect(17,-8,25,10,3,c)+
          dot(0,0,22,c)+dot(0,0,14,steel(c))+dot(-3,-3,9,c),a))
      }
      art=grid(26)+line(route,D,55)+line(route,B,46)+line(route,N,35)+line(route,V,2,.6,'stroke-dasharray="6 10"')+
        tower(55,132,-34,M)+tower(193,187,16,O)+tower(341,107,185,M)+
        [[45,216],[80,216],[125,163],[125,115],[209,61],[268,97],[268,135],[270,205]].map(([x,y])=>put(x,y,rect(-12,-12,24,24,5,O)+rect(-7,-7,14,14,3,N)+dot(0,0,4,Y),45)).join('')+
        burst(125,89,29,M)+halo(125,89,45,M)+dot(125,89,7,W)+burst(268,205,35,O)+dot(268,205,10,Y)
      break
    }
    case 'fuse':
      art=bg(173,191,O)+many(16,i=>put(191,166,line('M0 -127V-215',i%2?O:V,i%3?3:11,.45),i*22.5))+
        halo(196,155,186,O,.59)+ring(196,155,115,Y,5,.47)+path('M164 233L0 265L139 144L13 176L155 97Z',O,.8)+
        line('M224 114Q258 104 265 61T307 53',D,16)+line('M224 114Q258 104 265 61T307 53',Y,7)+
        put(231,109,rect(-20,-26,40,40,5,C)+rect(-25,-13,50,9,3,O),31)+ball(193,164,81,N)+
        path('M202 104L161 167L188 170L176 218L226 147L200 149Z',Y)+burst(307,53,50,O)+glint(307,53,30,W)
      break
    case 'coil': {
      const snake=(d,x,y,a,f)=>line(d,f,38,.1)+line(d,steel(f),25)+line(d,f,19)+
        put(x,y,rect(-18,-16,37,32,12,f)+dot(6,-7,4,N)+dot(6,7,4,N),a)
      art=grid(25)+bg(46,255,M)+snake('M27 16V150H85V97H150V210H219',219,210,0,M)+
        snake('M370 273H286V171H346V60H245V111H208',208,111,180,O)+
        [[275,256],[98,242],[100,39],[199,164],[300,117]].map(([x,y])=>halo(x,y,27,Y)+ball(x,y,8,Y)).join('')+glint(216,159,7)
      break
    }
    case 'pong':
      art=bg(60,90,O)+line('M200 0V300',V,4,.4,'stroke-dasharray="9 18"')+
        rect(36,43,22,121,10,steel(O))+rect(36,38,22,121,10,O)+rect(41,45,12,103,6,Y)+
        rect(342,143,22,121,10,steel(M))+rect(342,138,22,121,10,M)+rect(347,145,12,103,6,C)+
        line('M199 239L58 73L346 181',C,2,.4,'stroke-dasharray="7 9"')+
        trail(279,156,20,1.25,O)+burst(69,74,28,Y)+glint(317,155,10)
      break
    case 'mole': {
      const hole=()=>oval(0,5,59,24,B)+oval(0,0,58,24,D)
      const mole=f=>oval(0,-30,45,54,f)+rect(-45,-41,90,55,14,f)+oval(0,5,27,14,C)+
        dot(-32,-62,13,f)+dot(32,-62,13,f)+dot(-32,-62,7,steel(f))+dot(32,-62,7,steel(f))+
        dot(-16,-43,5,N)+dot(16,-43,5,N)+oval(0,-27,21,15,C)+oval(0,-34,10,6,N)+
        rect(-7,-21,14,13,3,W)+line('M0 -20v11',steel(f),1.5)+
        oval(-31,14,15,10,C)+oval(31,14,15,10,C)
      art=bg(154,205,V)+many(9,i=>put(68+i%3*132,51+Math.floor(i/3)*105,hole()+(i===4?mole(Y):i===6?mole(V):'')))+
        glint(143,71,12)+glint(226,54,11,Y)+glint(254,99,9)+
        put(305,126,rect(-10,0,20,134,8,Y)+rect(-52,-37,104,74,18,steel(O))+rect(-52,-43,104,72,18,O)+rect(-40,-41,10,70,5,C,.6)+rect(31,-41,10,70,5,C,.6),-33)
      break
    }
    case 'drift': {
      const walls='M56 -17V170H129M117 -10V66H239V-10M185 124V271H116M305 -15V181H252M243 316V239H357V123H415M-18 246H52V315'
      art=grid(28)+put(0,10,line(walls,D,23))+line(walls,'#5b65b0',20)+line(walls,V,9)+
        line('M0 210H153V96H273V138',M,4,.69,'stroke-dasharray="3 10"')+
        halo(273,134,62,M)+ball(273,134,27,W)+glint(259,115,10)+halo(302,274,60,O)+ring(302,274,23,O,6)+dot(302,274,11,Y)
      break
    }
    case 'tiles': {
      const panel=rect(0,0,288,216,0,fade('#634fc6','#ff9280',Y))+dot(202,75,42,Y)+path('M0 131L61 61L152 143L249 81L288 110V216H0Z','#88459a')+
        path('M0 165L105 77L171 151L260 117L288 129V216H0Z',B)+path('M74 103L105 77L139 115L112 101L107 110L99 97Z',C)+
        path('M0 164L61 131L150 179L288 132V216H0Z',D)+path('M0 171H288V216H0Z',M)+path('M0 175L103 203L0 190ZM288 176L132 214L288 198Z',B)
      art=put(194,147,rect(-155,-119,310,238,15,D)+many(12,i=>{
        const x=i%4*72,y=Math.floor(i/4)*72
        return put(x-108+(i===7?65:0),y-72+(i===7?30:0),rect(-35,-31,70,70,5,B)+
          '<svg x="-34" y="-34" width="68" height="68" viewBox="'+x+' '+y+' 72 72" overflow="hidden">'+panel+'</svg>',i===7?16:0)
      }),-8)+glint(349,132,12)+glint(83,56,9)
      break
    }
    case 'chain':
      art=bg(200,110,O)+grid(65,V,.4)+
        [[71,72,M,2],[71,137,M,1],[136,137,O,3],[201,72,O,2],[266,72,M,1],[266,202,M,3],[331,137,M,2],[136,202,O,2],[201,267,O,1]].map(([x,y,f,n])=>put(x,y,halo(0,0,41,f)+many(n,i=>ball(n===1?0:i===2?0:i===1?13:-13,n===3?i===2?-13:10:0,12,f)))).join('')+
        halo(201,137,76,O,.76)+burst(201,137,51,O)+glint(201,137,32,Y)+ball(201,179,11,O)+ball(242,137,11,O)
      break
    case 'hint': {
      const cells=many(12,i=>{
        const f=[M,O,B,M,B,V,N,O,O,M,O,B][i]
        return put(i%4*82-123,Math.floor(i/4)*72-72,rect(-37,-27,74,63,8,D)+rect(-37,-31,74,61,8,f)+
          (i===6?path('M0 -19L20 16H-20Z',Y)+dot(0,9,2,N)+rect(-2,-7,4,11,2,N):rect(-16,-3,32,6,3,N,.45)))
      })
      art=bg(165,190,M)+put(208,154,cells,-7)+
        put(122,94,rect(-61,-43,122,92,28,D,.35)+rect(-61,-52,122,91,26,C)+path('M-3 35L29 62L25 32Z',C)+
          dot(-28,-6,8,N)+dot(0,-6,8,N)+dot(28,-6,8,N),7)+glint(58,69,13)
      break
    }
    case 'spy': {
      const mask=path('M-45 -20Q-11 -16 0 -8Q13 -16 45 -20C48 25 22 23 0 10C-18 24 -47 26 -45 -20Z',D)+
        path('M-32 -6L-9 2Q-30 11 -32 -6M32 -6L9 2Q30 11 32 -6',Y)
      const back=many(5,i=>put(0,0,rect(-40+i*8,-61+i*12,80-i*16,122-i*24,9,D,.1)))
      art=bg(210,120,V)+halo(191,148,165,V)+card(99,155,-23,M,back)+card(301,155,23,O,back)+
        card(200,144,-3,V,mask+path('M-31 -14L-22 -51Q-12 -43 1 -49Q23 -61 26 -44L34 -14Z',N)+rect(-45,-24,90,10,5,D),1.3)+
        glint(120,73,15)+glint(272,66,11,Y)+glint(312,217,13,M)
      break
    }
    case 'draw': {
      const cat='M-71 21L-65 -69L-28 -43Q-5 -54 25 -45L67 -69L63 -1Q67 75 4 69Q-71 75 -71 21Z M-18 29Q-8 38 -1 28Q9 41 19 28M-45 14L-89 9M-47 25L-84 36M41 16L82 8M44 30L89 45'
      art=bg(97,176,O)+put(180,153,rect(-129,-96,256,217,10,steel(V))+rect(-129,-105,256,215,10,C)+
        many(9,i=>line('M-128 '+(-80+i*21)+'H125',V,1.5,.4))+line(cat,N,7)+dot(-30,-6,7,N)+dot(28,-6,7,N)+
        path('M-8 11H7L0 21Z',O)+oval(-29,19,14,7,O,.6)+oval(28,19,14,7,O,.6),-10)+
        put(224,194,path('M0 0L49 -17V17Z',Y)+path('M0 0L14 -5V5Z',N)+rect(47,-17,147,34,3,O)+
          rect(47,-17,147,10,3,Y)+rect(187,-17,21,34,7,M)+rect(180,-17,16,34,1,C),-40)+glint(330,126,11)
      break
    }
    case 'eight':
      art=bg(203,165,O)+card(117,156,-27,C,face(2,8),1.14)+card(291,149,25,C,face(3,8),1.14)+
        card(201,148,-3,C,face(0,8),1.28)+glint(269,45,17,Y)+glint(112,203,12,M)
      break
    case 'fort':
      art=bg(120,216,M)+many(4,i=>card(104,139-i*4,-17,i===3?V:C,ring(0,-2,28,C,4)+put(0,0,pip(1,C),0,.68)))+
        card(242,121,7,C,face(2,4),.99)+card(275,175,22,C,face(2),1.04)+
        put(172,185,path('M-43 -44Q0 -26 43 -44V-4Q42 34 0 55Q-43 34 -43 -4Z',Y)+
          path('M-34 -32Q0 -19 34 -32V-3Q32 26 0 43Q-33 27 -34 -3Z',N)+put(0,0,pip(1,Y),0,.85),-17)+glint(205,136,10)
      break
    case 'color': {
      const star=path('M0 -36L10 -13L36 -11L17 7L22 31L0 18L-22 31L-17 7L-36 -11L-10 -13Z',C)
      const lightning=path('M12 -42L-30 5H-6L-15 42L29 -9H5Z',C)
      const loop=line('M21 -23C-6 -42 -41 -16 -26 15M-21 23C5 44 42 14 26 -15',C,9)+path('M7 -13L28 -41V-12ZM-7 13L-28 41V12Z',C)
      art=bg(213,113,O)+card(99,162,-25,O,lightning)+card(296,159,26,V,loop)+card(200,134,4,M,dot(0,0,46,N)+star,1.25)+
        glint(112,70,13)+glint(267,238,14,Y)+glint(324,78,8,O)
      break
    }
    case 'poker':
      art=rect(0,0,400,300,0,'#10514f')+halo(183,136,236,M,.3)+ring(200,-122,396,M,2,.27)+
        many(5,i=>card(58+i*71,85,0,C,face([0,1,0,2,3][i],[2,4,1,6,2][i]),.58))+
        card(147,210,-12,C,face(1),.85)+card(247,210,12,C,face(3),.85)+glint(299,140,13,Y)
      break
    case 'check':
      art=bg(194,152,V)+card(137,151,-12,C,face(3,6),1.16)+
        card(267,151,11,V,dot(0,0,43,N)+path('M0 -38L-25 -8H25Z',M)+path('M0 38L25 8H-25Z',O),1.16)+
        put(41,115,path('M0 -24L-19 0H-10V26H10V0H19Z',M),-12)+
        put(360,182,path('M0 -24L-19 0H-10V26H10V0H19Z',O),190)+glint(262,40,11)
      break
    case 'fish': {
      const fish=path('M-39 0Q-4 -46 37 -11L61 -32V25L37 10Q-8 39 -39 0Z',O)+
        path('M-8 -18Q9 3 -12 18L4 19Q22 4 6 -21Z',C)+dot(-20,-4,5,N)+dot(-21,-5,2,W)
      art=bg(221,195,T)+path('M0 162Q42 142 88 168T186 170T284 168T400 175V300H0Z',B)+
        card(111,152,-24,C,face(0,4))+card(182,133,1,C,face(1,4))+card(264,132,19,C,face(2,4))+
        path('M0 201Q40 179 78 200T163 203T272 204T400 205V300H0Z',T,.65)+put(243,207,fish,-14,1.36)+
        ring(176,190,12,M,4)+ring(149,164,7,M,3)+ring(338,143,13,M,4)
      break
    }
    case 'chess':
      art=checkerBoard()+rect(0,0,400,300,0,N,.45)+
        put(100,155,oval(0,53,52,13,N,.55)+path('M-12 -14Q-9 29 -34 40V47H34V40Q10 28 12 -14',V)+
          rect(-40,40,80,13,6,steel(V))+rect(-34,35,68,10,5,V)+ball(0,-26,27,V))+
        halo(239,123,152,M,.27)+oval(237,246,92,19,N,.66)+put(241,139,knight(C),0,1.31)+glint(319,60,14,Y)
      break
    case 'jump': {
      const piece=(x,y,f,king=false)=>put(x,y,oval(0,11,34,29,D,.53)+oval(0,6,31,26,steel(f))+oval(0,0,31,26,f)+oval(0,1,24,20,steel(f))+
        oval(0,3,21,17,f)+(king?path('M-16 -8L-7 -1L0 -11L7 -1L16 -8L12 9H-12Z',N):''))
      art=checkerBoard()+put(200,150,piece(-188,31,M)+piece(-38,-95,O)+oval(112,-95,29,23,M,.26)+piece(38,-31,O)+piece(-38,31,M,true)+piece(112,31,M)+
        line('M-19 11Q9 -85 99 -97M80 -107L99 -97L84 -78',C,4,.85,'stroke-dasharray="9 10"'),-13)
      break
    }
    case 'go':
    case 'five': {
      const five=id==='five'
      const stones=five?[[2,1],[3,2],[3,1],[1,1],[2,0],[1,2],[0,1],[2,-1],[4,0],[0,2],[1,-1],[1,0],[2,-2],[3,0],[4,1],[0,-1]]:
        [[0,0],[1,0],[-1,0],[0,-1],[-1,-1],[1,-1],[-2,-1],[-1,-2],[0,1],[-2,-2],[-1,1],[1,1],[2,2],[2,0],[2,1],[-2,1]]
      const target=five?[[0,0],[1,-1],[2,-2],[-1,1],[-2,2]]:[]
      const stone=(x,y,f)=>ball(x*54,y*54,25,f)
      art=rect(0,0,400,300,0,five?'#365c76':'#edbd77')+put(200,150,
        many(11,i=>line('M'+(54*i-270)+' -260V260M-280 '+(54*i-270)+'H280',five?T:N,2,.58))+
        many(stones.length,i=>{const [x,y]=stones[i];return target.some(p=>p[0]===x&&p[1]===y)?'':stone(x,y,i%2?C:N)})+
        target.map(([x,y])=>stone(x,y,N)).join('')+(five?line('M-109 109L109 -109',M,7)+ring(0,0,31,M,4):ring(54,54,12,O,5)),five?4:-9)
      break
    }
    case 'fleet': {
      const ship=(x,y,a,f)=>put(x,y,path('M-86 -15H55L87 0L55 15H-86Z',steel(f))+
        path('M-86 -20H55L87 -5L55 10H-86Z',f)+rect(-52,-14,68,18,4,N)+rect(-46,-20,43,13,2,B)+
        dot(35,-5,9,N)+line('M34 -5L48 -21',N,5)+rect(-79,-15,13,20,2,N),a)
      art=bg(229,137,T)+grid(44,T,.4)+ship(124,62,0,M)+ship(76,192,90,M)+ship(245,195,0,O)+
        ring(244,194,54,C,4)+line('M244 121V165M244 225V267M171 194H211M278 194H317',C,4)+
        burst(244,194,43,Y)+dot(244,194,14,C)+dot(156,152,7,T)+dot(332,64,7,T)+dot(288,107,7,T)
      break
    }
    case 'isle':
      art=bg(180,120,V)+put(200,150,many(5,i=>many(6,j=>dot(j*66-165,i*66-132,7,C)))+
        many(10,i=>{const [x,y,c]=[[0,0,O],[1,0,O],[1,1,M],[1,2,M],[2,1,M],[3,1,O],[3,2,O],[3,3,M],[4,2,O],[0,3,M]][i]
          return put(x*66-165,y*66-132,rect(6,6,54,54,6,c,.34)+line('M11 0H55M66 11V55M11 66H55M0 11V55',c,6)+dot(33,33,8,c))
        })+line('M-24 0H24M33 11V55',M,6)+line('M44 0H88',O,6),-10)
      break
    case 'xo':
      art=bg(158,168,M)+put(200,150,line('M-42 -125V125M42 -125V125M-125 -42H125M-125 42H125',B,7)+
        many(6,i=>{const [x,y]=[[-1,-1],[0,0],[1,1],[-1,1],[1,-1],[-1,0]][i]
          return put(x*84,y*84,i<3?line('M-21 -21L21 21M-21 21L21 -21',M,13):ring(0,0,24,O,12))
        })+line('M-118 -118L118 118',C,5,.9),-6)
      break
    case 'pin': {
      const bumper=(x,y,c)=>halo(x,y,86,c)+dot(x,y+6,33,D)+dot(x,y,32,c)+dot(x,y,26,N)+dot(x,y,20,c)+glint(x,y,15)
      const flipper=path('M0 -15L104 -9Q120 0 104 9L0 15A15 15 0 1 1 0 -15Z',O)+dot(0,0,7,Y)
      art=bg(218,120,V)+grid(36)+line('M42 0V173L127 234M358 0V173L273 234',V,6)+
        ring(198,53,65,V,3,.36)+bumper(105,124,M)+bumper(202,63,O)+bumper(293,117,M)+
        trail(234,193,56,1.08,Y)+put(84,202,flipper,26)+put(318,205,flipper,158)+glint(236,222,15)
      break
    }
    case 'city': {
      const house=(x,y,f)=>put(x,y,path('M-38 -5H36V37H-38Z',C)+path('M-38 -5L0 -47L36 -5Z',C)+
        path('M-48 -5L0 -55L48 -5L39 3L0 -37L-39 3Z',f)+rect(-8,11,16,26,2,N)+rect(-30,5,13,14,2,T)+rect(17,5,13,14,2,T))
      art=bg(114,238,M)+put(200,150,many(20,i=>{
        const x=i<14?i%7-3:i<17?-3:3,y=i<7?-2:i<14?2:i%3-1
        return put(x*54,y*54,rect(-25,-25,50,50,6,[M,O,V,Y][i%4])+rect(-20,-11,40,31,3,C))
      }),-6)+house(151,143,O)+die(251,152,17,.92)+glint(296,91,16,Y)+glint(94,196,10,M)
      break
    }
    case 'beat': {
      const blue='#55dfff',hot='#ff614b'
      const chrome=paint('lacquer',['#202631','#a1b3c5','#fcffff','#596676','#192132','#8493aa','#edf4ff','#465268','#121825'],'linearGradient','x2="1" y2=".14"')
      const lip=paint('lip',['#dbe4fb','#455369','#141926','#0b1023','#667187'])
      const wave=(x,y,scale,k)=>put(x,y,[12,24,14,40,66,25,12,37,22,10,18].map((h,i)=>rect((i-5)*9,-h/2,5,h,2.5,k)).join(''),0,scale)
      function drum(x,y,rot,k,ink,shade){
        const body=paint('shell'+ink.slice(1),[shade,ink,k,ink,shade,ink,shade],'linearGradient','x2="1" y2=".05"')
        const skin=paint('skin'+ink.slice(1),['#202638','#0c101c',shade,ink],'radialGradient','r=".64" cx=".42" cy=".34"')
        return put(x,y,halo(0,0,171,k,.46)+
          oval(0,56,106,71,lip)+oval(0,51,107,70,chrome)+oval(0,49,104,70,D)+
          path('M-102 0H102V46A102 70 0 0 1 -102 46Z',body)+
          many(5,j=>{let a=j*.715+.14;return put(-100*Math.cos(a),69*Math.sin(a)+23,
            rect(-8,-22,16,43,4,D)+rect(-6,-22,12,41,3,chrome)+rect(-8,-11,16,19,3,chrome)+rect(-6,9,12,4,0,'#171e30'))})+
          oval(0,9,108,73,chrome)+oval(0,5,108,73,D)+oval(0,3,108,73,k)+
          grp('scale(1 .68)',dot(0,0,109,lip)+dot(0,0,105,'#0a0c15')+ring(0,0,101,chrome,6)+
          dot(0,0,96,skin)+many(14,i=>ring(0,0,45+i*3.6,k,.7,.12))+ring(0,0,89,k,3)+
          many(32,i=>put(0,0,rect(-1.6,91,3.2,4,1,W,.85),11.25*i))+wave(1,2,1,k)+
          many(8,i=>put(0,0,dot(0,101,5,D)+dot(0,100,4,'#c6cbd6')+rect(-2,99,5,2,1,N),45*i))),rot,.93)
      }
      const stick=(x,y,rot,k)=>put(x,y,
        rect(-5,-154,10,117,4,paint('stick',['#99603e','#ffd798','#fff7d6','#d0804c'],'linearGradient','x2="1" y2="0"'))+
        rect(-5.2,-153,10.4,60,3,lip)+many(7,j=>rect(-5,-143+j*7,10,2,1,j<5?'#607083':k))+
        path('M-5 -38L-2 -5H2L5 -38Z','#ffddb7')+oval(0,-3,5,8,'#ffebcb')+halo(0,0,31,k,.96)+glint(0,0,22,W),rot)
      art=rect(0,0,400,300,0,'#0a0d17')+halo(29,175,241,blue,.32)+halo(390,100,212,hot,.35)+
        put(0,14,grid(24,'#8eafff',.09),-8)+
        many(55,i=>{const h=9+28*(1+Math.sin(i*1.26))*(1+Math.sin(i*.57));return rect(i*8,143-h/2,4,h,2,i<25?blue:hot,.68)})+
        drum(293,121,13,hot,'#e23836','#4d0c29')+drum(116,160,-14,blue,'#057bcc','#0a274a')+
        stick(270,106,32,hot)+stick(138,142,-34,blue)+
        many(17,j=>put(j%2?140:265,j%2?137:98,rect(-1.4,-32-(j*31%47),2.8,6+j%4*3,1,j%3?W:j%2?blue:hot,.9),j*69-93))+
        glint(177,185,14)+glint(367,152,10)+glint(30,105,9)
      break
    }
    case 'turbo': {
      const tire=x=>put(x,35,dot(0,0,31,D)+ring(0,0,22,M,4)+many(6,i=>put(0,0,line('M0 -17V0',W,4,.75),i*60))+dot(0,0,7,T))
      art=bg(220,92,T)+halo(80,210,170,O)+many(16,i=>line('M'+(37*i%220-50)+' '+(i*47%280)+'l110 -14',i%3?T:W,1+i%4,.45))+
        put(213,150,oval(0,57,168,16,D,.65)+path('M-122 10L-211 7L-182 21L-234 32L-123 34Z',O)+path('M-124 12L-193 22L-123 28Z',Y)+
        path('M-146 27L-143 -8L-93 -23L-61 -61Q-9 -70 26 -60L83 -24L143 -8L152 20L138 37H-135Z',fade(M,'#088b93'))+
        path('M-75 -23L-55 -54L-19 -56V-23ZM-10 -56L22 -54L65 -23H-10Z',D)+path('M27 -52L65 -23H40Z',T,.65)+
        path('M-62 -12L55 -13L27 19H-41Z',W,.3)+path('M-146 -11L-164 -36H-102L-90 -20Z',M)+path('M95 -10L143 -5L145 5H111Z',C)+
        line('M-146 30H145',N,9)+tire(-92)+tire(94)+glint(133,-4,23),-9)+glint(110,85,15)
      break
    }
    case 'tug': {
      const mitt=(x,y,f)=>put(x,y,halo(0,0,76,f,.46)+rect(-29,-30,62,73,15,D)+rect(-30,-36,60,72,15,fade(f,steel(f)))+
        rect(-22,-46,46,29,12,f)+rect(-27,0,54,8,4,D,.29)+line('M-19 -22h23',C,4,.56))
      art=bg(166,132,M)+many(12,i=>rect(i*36-14,0,30,300,0,M,.053))+
        put(200,150,line('M-250 6H250',D,43)+line('M-250 0H250','#c98152',36)+many(34,i=>line('M'+(i*15-250)+' 13l13 -27',Y,8))+
        path('M-11 -11L-42 -89L-4 -72L21 -98L9 -14ZM-10 9L-29 94L7 66L41 81L13 9Z',O)+rect(-20,-27,42,55,10,fade('#ff8d71','#b72040'))+
        line('M-10 -17h18',C,5)+mitt(-94,0,M)+mitt(106,0,O)+glint(-2,-25,20),-18)+glint(317,185,16,Y)
      break
    }
    case 'signal': {
      const lamp=(x,f,on)=>put(x,0,dot(0,6,42,D)+dot(0,0,40,B)+dot(0,-2,37,D)+(on?halo(0,0,123,f,.9):'')+
        dot(0,0,32,f,on?1:.3)+ring(0,0,32,f,2)+oval(-7,-15,19,8,W,on?.6:.14)+many(5,i=>line('M-20 '+(i*8-13)+'h40',D,2,.14)))
      art=bg(282,142,M)+grid(34)+put(200,150,rect(-161,-56,322,131,28,D)+rect(-161,-65,322,130,28,fade('#52688d',N))+
        rect(-151,-54,302,108,20,D)+lamp(-98,O,0)+lamp(0,Y,0)+lamp(98,M,1)+glint(122,-26,20),-10)+
        many(14,i=>rect(i*32-18,262+(i%2)*17,32,17,1,i%2?C:T,.24))
      break
    }
    case 'vault':
      art=bg(140,140,V)+grid(31)+put(200,151,dot(0,13,122,D)+dot(0,0,121,fade('#717caf',B))+dot(0,0,113,D)+ring(0,0,100,B,5)+
        many(40,i=>put(0,0,line('M0 -92V-'+(i%5?84:74),i%5?B:C,i%5?3:6),i*9))+
        line('M-49 -87A100 100 0 0 1 49 -87',M,17)+line('M-9 -99A100 100 0 0 1 9 -99',Y,19)+
        dot(0,0,55,B)+ring(0,0,47,N,8)+path('M-12 28L0 -107L12 28Z',Y)+ball(0,0,18,C)+glint(0,-100,26),31)+glint(73,201,14)
      break
    case 'echo': {
      const key=(x,y,f,s)=>put(x,y,halo(0,4,90,f)+rect(-48,-43,96,103,22,D)+rect(-48,-47,96,100,22,steel(f))+
        rect(-47,-50,94,91,21,fade(f,steel(f)))+line('M-34 -38h68',W,4,.42)+s)
      art=bg(180,175,V)+grid(29)+put(200,154,key(-111,40,M,ring(0,-3,21,C,10))+
        key(0,-35,Y,path('M0 -32L29 17H-29Z',C))+key(111,12,O,rect(-21,-25,42,42,7,C)), -9)+
        glint(229,61,22)+glint(284,233,15)+glint(98,112,10)
      break
    }
    case 'weave': {
      const ship=path('M-67 48L-43 -10L-26 4L0 -96L26 4L43 -10L67 48L25 35L0 48L-25 35Z',M)+path('M0 -96L21 21L0 43Z',T)+
        path('M0 -48L13 8L0 21L-13 8Z',N)+path('M-19 40L0 129L19 40Z',O)+path('M-10 41L0 92L10 41Z',Y)
      art=bg(101,190,T)+many(18,i=>line('M'+(i*113%420)+' '+(i*71%279)+'l-29 62',V,i%4+1,.33))+
        put(178,154,ship,25,1.09)+ball(88,75,33,O)+ball(298,212,49,O)+halo(310,72,88,Y)+glint(310,72,34,Y)+glint(37,182,12)
      break
    }
    case 'salvo': {
      const mech=f=>rect(-74,-54,148,117,25,D)+rect(-70,-59,140,108,24,fade(f,steel(f)))+
        rect(-56,-34,112,46,12,N)+rect(4,-22,38,13,5,C)+rect(-43,-22,32,13,5,f)+
        rect(-68,25,105,39,8,B)+rect(4,19,86,28,6,D)+rect(72,14,24,37,6,C)
      art=bg(120,150,O)+grid(31)+put(94,124,mech(M),8,.98)+grp('translate(310 183) scale(-1 1)',put(0,0,mech(O),8,.98))+
        halo(199,160,86,Y)+burst(199,160,56,Y)+glint(199,160,36)+glint(101,61,13)
      break
    }
    case 'stacker': {
      const slab=(x,y,f)=>put(x,y,path('M-102 -12L-43 -42H103L43 -12Z',C)+path('M-102 -12H43V19H-102Z',f)+
        path('M43 -12L103 -42V-11L43 19Z',steel(f))+many(7,i=>rect(-93+19*i,-6,12,17,2,N,.6)))
      art=bg(311,143,Y)+halo(320,56,150,O)+dot(320,56,34,Y)+many(10,i=>rect(i*45,152+i*29%97,43,160,5,B,.62))+
        many(5,i=>slab(170+6*i,304-32*i,[T,M,V,O,M][i]))+slab(226,96,Y)+glint(123,81,20)+glint(271,143,13)
      break
    }

    default: art=bg(190,140,M)+die(200,150,7,1.75)
  }
  const base=rect(0,0,width,300,0,fade('#222d56',N))
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' 300" width="'+width+'" height="300" stroke-linejoin="round" stroke-linecap="round"><defs>'+Object.values(defs).join('')+'</defs>'+base+art+'</svg>'
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg).replaceAll('(','%28').replaceAll(')','%29').replace(/'/g,'%27')
}
