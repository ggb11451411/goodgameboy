// IDs 0 and 1 also preserve the preferences saved by the first two builds.
export const heroes=[
 ['重甲骑士','骑士','灰石要塞','shield','双手长剑','稳守反击',true, .589,2.135,20,.38,.431,.746,2.64,1.03,35,22],
 ['武士','武士','落樱关','flower','太刀','贴身快斩',false, .461,1.68,13,.344,.359,.646,3.04,1.13,15,18],
 ['霜岭猎手','猎手','北境群岛','antler','长柄战斧','跨步劈斩',true, .606,2.165,22,.482,.452,.794,2.73,1.01,41,23],
 ['逐日刀卫','刀卫','赤金沙海','sun','日轮弯刀','游走掠击',false, .489,1.765,15,.412,.375,.677,2.925,1.2,18,19],
 ['苍翎禁卫','禁卫','白石王国','wings','翼刃长枪','远距突刺',false, .574,2.345,16,.303,.431,.752,2.68,1.06,25,20],
 ['熔炉督军','督军','火山铁城','forge','破岩重锤','重击摧防',true, .639,2.234,26,.421,.478,.857,2.52,.97,50,25]
].map(([name,short,land,icon,label,style,k,wind,range,damage,advance,recover,miss,speed,evade,posture,cost],hero)=>
 ({hero,k,name,short,icon,land,style,weapon:{label,wind,range,damage,advance,recover,miss,speed,evade,posture,cost}}))
export const idOf=x=>typeof x==='boolean'?Number(!x):Number.isInteger(x)&&heroes[x]?x:0

