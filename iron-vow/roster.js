const ggbT = globalThis.GGB?.t ?? (text => text);
// IDs 0 and 1 also preserve the preferences saved by the first two builds.
export const heroes=[
 [ggbT('重甲骑士'),ggbT('骑士'),ggbT('灰石要塞'),'shield',ggbT('双手长剑'),ggbT('稳守反击'),true, .589,2.135,20,.38,.431,.746,2.64,1.03,35,22],
 [ggbT('武士'),ggbT('武士'),ggbT('落樱关'),'flower',ggbT('太刀'),ggbT('贴身快斩'),false, .461,1.68,13,.344,.359,.646,3.04,1.13,15,18],
 [ggbT('霜岭猎手'),ggbT('猎手'),ggbT('北境群岛'),'antler',ggbT('长柄战斧'),ggbT('跨步劈斩'),true, .606,2.165,22,.482,.452,.794,2.73,1.01,41,23],
 [ggbT('逐日刀卫'),ggbT('刀卫'),ggbT('赤金沙海'),'sun',ggbT('日轮弯刀'),ggbT('游走掠击'),false, .489,1.765,15,.412,.375,.677,2.925,1.2,18,19],
 [ggbT('苍翎禁卫'),ggbT('禁卫'),ggbT('白石王国'),'wings',ggbT('翼刃长枪'),ggbT('远距突刺'),false, .574,2.345,16,.303,.431,.752,2.68,1.06,25,20],
 [ggbT('熔炉督军'),ggbT('督军'),ggbT('火山铁城'),'forge',ggbT('破岩重锤'),ggbT('重击摧防'),true, .639,2.234,26,.421,.478,.857,2.52,.97,50,25]
].map(([name,short,land,icon,label,style,k,wind,range,damage,advance,recover,miss,speed,evade,posture,cost],hero)=>
 ({hero,k,name,short,icon,land,style,weapon:{label,wind,range,damage,advance,recover,miss,speed,evade,posture,cost}}))
export const idOf=x=>typeof x==='boolean'?Number(!x):Number.isInteger(x)&&heroes[x]?x:0

