const Campaign=(()=>{
  // Each route has a forward assault, a locked encounter, a second approach and a final arena.
  // Modules are laid out by hand. Positions are world pixels on a 480 x 270 playfield.
  const zones=[
    ['落日外港','aebdc','fcalbg','ttdtgh','潮水漫过了外港。摧毁起重机下的守卫。'],
    ['暴雨油田','eifdch','jfbhei','dgtshd','蓝色警戒线将引下雷击。'],
    ['铸火船坞','hbkagd','kfkdcl','ghmtgt','火口亮起时，跳上钢架。'],
    ['霓虹空城','ilicjf','ebiild','sstbdh','避开狙击手的红色瞄准线。'],
    ['冰封航道','bfjlme','mlfgmi','hdgmbt','白色裂板踩下后很快就会断开。'],
    ['深潜设施','ncigfo','oniejdk','dbtshg','水下浮力会让你跳得更高。'],
    ['腐潮湿地','mohkpd','fponhmg','mhbtsg','绿雾升起时，离开地面。'],
    ['空中舰队','lqfiqnj','qlmgfqi','ddhgbs','跳上升降台，打掉跟踪导弹。'],
    ['熔岩断层','kkpbjlg','nhkpgkd','mbhbsg','喷发之前，火口会闪出警告。'],
    ['沉没神殿','opcmfoi','moqpnec','hsmgdb','水下跳跃的滞空时间更长。'],
    ['轨道船台','qginjrp','rlperqm','bsdgsh','电网亮起前，抢占高处。'],
    ['赤蚀要塞','rpiqhknj','gkrmlrqo','bsgbhd','切断潮核，终止天幕上的赤蚀。']
  ];
  const kinds={t:'trooper',d:'drone',g:'gun',h:'hopper',s:'sniper',b:'brute',m:'mine'};
  const widths={trooper:[16,25,2],drone:[23,16,2],gun:[24,20,4],hopper:[19,20,3],sniper:[17,25,3],brute:[25,33,7],mine:[15,12,1],missile:[19,10,1]};
  const paths={
    a:[[0,480],[78,152,172],[280,102,129],[408,72,171]],
    b:[[0,196],[239,241],[21,94,165],[154,120,121],[341,99,165]],
    c:[[0,480],[0,125,164],[154,134,105],[328,116,160],[216,55,179]],
    d:[[0,243],[301,179],[102,118,166],[249,108,137,'lift'],[390,90,115]],
    e:[[0,480],[80,71,178],[172,70,129],[262,100,83],[372,62,155]],
    f:[[0,158],[208,151],[405,75],[30,111,160],[171,60,103],[267,118,156],[391,83,100]],
    g:[[0,480],[114,122,166,'lift'],[250,114,120],[378,100,172]],
    h:[[0,480],[57,156,168],[249,173,168],[172,99,109]],
    i:[[0,480],[20,49,220,'bounce'],[66,174,118],[267,114,77],[409,71,150]],
    j:[[0,105],[165,126],[345,135],[31,94,166],[219,123,128,'lift'],[371,74,99]],
    k:[[0,480],[60,96,171],[193,104,117],[327,96,170]],
    l:[[0,133],[328,152],[42,102,164],[134,68,197,'crumble'],[198,69,195,'crumble'],[265,69,197,'crumble'],[351,92,144]],
    m:[[0,115],[173,107],[330,150],[49,99,167,'crumble'],[151,114,120,'crumble'],[273,83,172,'crumble'],[359,91,108]],
    n:[[0,188],[246,234],[21,115,167],[164,116,135,'lift'],[313,74,113],[392,88,164]],
    o:[[0,480],[17,94,178],[90,106,118],[221,95,100,'crumble'],[327,96,162]],
    p:[[0,218],[262,218],[54,125,171],[176,128,112,'crumble'],[309,106,167]],
    q:[[0,114],[177,111],[350,130],[5,63,184],[93,68,128,'lift'],[191,103,104],[314,114,155,'lift']],
    r:[[0,480],[8,63,220,'bounce'],[65,116,149],[185,112,107,'lift'],[341,100,170]]
  };
  function make(stage,leg,count){
    const zone=zones[stage],route=zone[leg+1],plan=zone[3],slowWater=stage===5||stage===9;
    const floors=[],drops=[],spawn=[],traps=[],boxes=[],beacons=[];
    const arenaX=route.length*480+180,end=arenaX+480;
    function floor(x,w,y=226,kind='ground'){let p={x,y,w,h:kind==='ground'?60:13,kind,base:y,shake:0,fall:0,off:0};floors.push(p);return p}
    function place(k,x,pl,alt=0){
      const [w,h,life]=widths[k],y=alt||(k==='drone'?119:pl.y);
      spawn.push({kind:k,w,h,x,y,base:y,start:x,pl,hp:life+(stage>6&&k!=='mine'?1:0),max:life,aim:Math.PI,face:-1,flash:0,vx:0,vy:0,cd:k==='sniper'?1.32:.88+(x%31)*.009,phase:x*.027,warn:0,t:0});
    }
    function item(kind,x,y){drops.push({kind,x,y,anchor:y,life:1e4})}
    let gun='SMLF';
    for(let i=0;i<route.length;i++){
      const x=i*480,ch=route[i];
      const mods=paths[ch].map(([dx,w,y,kind])=>floor(x+dx,w,y,kind||(y?'steel':'ground')));
      const low=mods.filter(p=>p.kind==='ground'),high=mods.filter(p=>p.kind==='steel');
      const land=X=>low.find(p=>p.x<=X&&p.x+p.w>X)||low[low.length-1];
      const on=(p,X)=>Math.max(p.x+16,Math.min(p.x+p.w-16,X));
      const r=i+stage*2+leg*3;
      if(!i){
        const sx=Math.min(150,low[0].w-12);item(gun[(stage+leg)%4],x+sx,206);
        if(count===2){drops[drops.length-1].owner=0;item(gun[(stage+leg+1)%4],x+Math.max(70,sx-36),206);drops[drops.length-1].owner=1}
      }
      if(i){
        let p=land(x+83);place(kinds[plan[r%6]],on(p,x+83),p);
        if(i%2||i===2){
          let pp=high[r%high.length]||low[0];
          let kind=i===route.length-1?'+':gun[(i+stage+leg)%4];
          item(kind,pp.x+pp.w/2,pp.y-19);
        }
        if(i%3===1)boxes.push({x:on(low[0],x+40),y:low[0].y,hp:2,kind:i===1?'B':'+',flash:0});
      }
      let p=land(x+384);
      place(!i&&!stage?'trooper':kinds[plan[(r+2)%6]],on(p,x+390),p);
      if(high.length&&(i||leg||stage)){
        let p=high[(r+1)%high.length];place(kinds[plan[(r+4)%6]],on(p,p.x+p.w*.61),p);
      }
      if(i>0&&(stage||leg||i>2)){
        place((r%3===2)?'hopper':'drone',on(land(x+234),x+233),land(x+234),r%3!==2?84+(i%4)*16:0);
      }
      if(i&&((i+leg)%2||stage>=5)){
        const type=['steam','bolt','flame','rocket','rocket','rocket','acid','rocket','flame','bolt','grid','bolt'][stage];
        const hz=ch==='k'?'flame':ch==='o'?'acid':ch==='r'?'grid':type;
        const base=low[low.length-1];
        traps.push({type:hz,x:on(base,x+290),y:226,clock:0,span:hz==='grid'?108:hz==='acid'?78:40,active:false,fired:false,period:stage<3?4.35:3.7});
      }
      if(i===Math.floor(route.length/2))beacons.push({x:x+12,y:226,active:false});
    }
    floor(arenaX-180,660);floor(arenaX+70,75,164,'steel');floor(arenaX+236,74,160,'steel');
    item('B',arenaX-82,206);if(count===2)item('+',arenaX-138,206);
    spawn.sort((a,b)=>a.x-b.x);
    return {stage,leg,zone,slowWater,floors,drops,spawn,traps,boxes,beacons,arenaX,end};
  }
  return {make,zones};
})();
