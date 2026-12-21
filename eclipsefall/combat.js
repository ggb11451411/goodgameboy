// Shared timing and horizontal sweep for animation, damage and destructibles.
export const strikes = new Set(['attack','rollAttack','runAttack'])
export const smooth=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return x*x*(3-2*x)
}
export function cutPath(a,weapon,combo,f){
  const roll=a==='rollAttack', run=a==='runAttack', spear=weapon===2
  const thrust=run&&weapon===0||spear&&!(roll||combo===2&&!run)||a==='execute'||a==='backstab'
  const down=!thrust&&(a==='heavy'||combo===2&&!spear&&!run&&!roll||run&&weapon===1)
  const sign=roll||combo===1&&!run?-1:1
  const t=smooth(.31,.69,f), turn=(1-2*t)*sign
  const yaw=thrust?0:turn*(down?.59:roll?1.58:run?1.65:1.84)
  const pitch=thrust?.015:down?1.16-1.63*t:roll?-.48+1.19*t:run?.32-.65*t:.29*turn
  return {t,turn,thrust,down,yaw,pitch}
}
