import {sin,cos,PI,tau} from './engine.js';
import {clamp} from './routes.js';
import {random} from './models.js';
const amber=[255,137,45],ice=[116,192,255],pale=[255,217,132];
const rgba=(c,a)=>'rgba('+c.join(',')+','+Math.max(0,Math.min(1,a)).toFixed(3)+')';
const rgbFor=i=>i===1?ice:i===2?pale:amber;
export class Air{
 constructor(R){
  this.R=R;this.canvas=document.getElementById('veil');
  this.ctx=this.canvas.getContext('2d');this.lights=[];
  this.back=document.getElementById('vista');
  const rand=random(7419);
  this.cinders=Array.from({length:134},()=>[rand(),rand(),rand(),rand(),rand()]);
 }
 begin(level,t){
  const {W,H}=this.R;
  this.lights.length=0;this.t=t;this.level=level;
  const dpr=Math.min(1.36,window.devicePixelRatio||1,Math.sqrt(1450000/(W*H)))*Math.max(.76,this.R.renderScale??1);
  if(this.canvas.width!==Math.round(W*dpr)||this.canvas.height!==Math.round(H*dpr)){
   this.canvas.width=Math.round(W*dpr);this.canvas.height=Math.round(H*dpr);
  }
  this.ctx.setTransform(dpr,0,0,dpr,0,0);this.ctx.clearRect(0,0,W,H);
  const pan=clamp((this.R.cam.x+3)*-.0036+.066,-.082,.082);
  this.back.style.transform='translate3d('+(pan*W).toFixed(1)+'px,'+(this.R.cam.y*1.43).toFixed(1)+'px,0)'
 }
 glow(x,y,z,r,color=0,power=.45,kind=0){
  this.lights.push([x,y,z,r,color,power,kind])
 }
 mist(){
  let {ctx:g,t,R:{W,H}}=this;
  const dark=this.level===4||this.level===6;
  const grad=g.createLinearGradient(0,H*.683,0,H);
  grad.addColorStop(0,'rgba(157,162,175,0)');grad.addColorStop(.65,dark?'rgba(70,78,94,.135)':'rgba(172,172,174,.115)');grad.addColorStop(1,dark?'rgba(76,79,88,.45)':'rgba(171,170,170,.29)');
  g.fillStyle=grad;g.fillRect(0,H*.683,W,H*.317);
 }
 shine(x,y,rx,ry,color,power){
  if(rx<.05||ry<.05)return;
  const g=this.ctx;g.save();g.translate(x,y);g.scale(rx,ry);
  const bloom=g.createRadialGradient(0,0,0,0,0,1);
  bloom.addColorStop(0,rgba(color,power));bloom.addColorStop(.18,rgba(color,.62*power));bloom.addColorStop(.54,rgba(color,.18*power));bloom.addColorStop(1,rgba(color,0));
  g.fillStyle=bloom;g.fillRect(-1,-1,2,2);g.restore()
 }
 render(){
  let {R,ctx:g,t,level}=this;const {W,H}=R;
  this.mist();
  g.globalCompositeOperation='lighter';
  for(const [wx,wy,wz,wr,ci,power,kind] of this.lights){
   const [x,y,d]=R.point(wx,wy,wz);if(d<.63||x< -91||x>W+90||y< -140||y>H+141)continue;
   const s=R.cam.focal*H/d,r=s*wr,color=rgbFor(ci);
   if(kind===1){
    const pulse=.827+.088*cos(t*11+wx)+.073*sin(t*16.26+wz*7);
    this.shine(x,y-r*.236,r*1.57,r*1.68,color,pulse*.42);
    this.shine(x,y+r*.415,r*.95,r*.394,color,.22*pulse);
    const flame=g.createLinearGradient(x,y+r*.05,x,y-r*.83);
    flame.addColorStop(0,rgba([255,228,158],.46));flame.addColorStop(.27,rgba([255,148,53],.365));
    flame.addColorStop(.6,rgba([231,86,21],.296));flame.addColorStop(1,rgba([170,39,12],0));
    for(let j=0;j<11;j++){
     let dx=cos(j*1.761+t*.71)*.148+sin(t*4+j)*.054,a=sin(wx+j*4.109+t*7.25)*.24+.539;
     const h=r*(j%3===0?a+.12:a*.677);
     g.beginPath();g.moveTo(x+r*dx-r*.064,y+r*.042);
     g.bezierCurveTo(x+r*(dx-.123),y-h*.56,x+r*(dx+.09*cos(t*5+j)),y-h*.62,x+r*(dx+.17*sin(t*8+j)),y-h);
     g.quadraticCurveTo(x+r*(dx+.126),y-h*.18,x+r*(dx+.058),y+r*.04);
     g.fillStyle=flame;g.fill()
    }
    this.shine(x,y-r*.114,r*.34,r*.52,pale,.97);
    for(let i=1;i<15;i++){
     let q=((t*.691+i*5.318)%1);
     g.fillStyle=rgba(pale,(1-q)*.95);g.fillRect(x+(sin(i*5.17+t*2)*.29+q*.12)*r,y-r*(q*1.12+.26),.014*r,2.3)
    }
   }else if(kind===2){
    this.shine(x,y,r*1.41,r*.698,color,power);
    const f=g.createLinearGradient(0,y,0,y-1.36*r);
    f.addColorStop(0,rgba(color,power*.69));f.addColorStop(1,rgba(color,0));
    g.fillStyle=f;g.fillRect(x-.64*r,y-1.36*r,1.28*r,1.36*r);
    for(let i=0;i<11;i++){
     let h=(t*.467+i*.273)%1;
     g.fillStyle=rgba(color,(1-h)*.68);
     g.fillRect(x+.84*r*cos(i*3.662+t),y+h*r*-1.013+sin(i*3.662+t)*.39*r,Math.max(.79,r*.014),r*.059)
    }
   }else{
    this.shine(x,y,r,r,color,power);
    if(kind===3){
     this.shine(x,y,r*1.68,1.3,pale,.541);this.shine(x,y,1.4,r*.86,pale,.73)
    }
   }
  }
  for(let i=0,count=this.cinders.length*(R.renderScale??1);i<count;i++){
   const [u,v,j,b,h]=this.cinders[i],k=(.55+b)*Math.min(1.8,W/1150+.15);
   const x=((u+.011*t*(.5+h)+.012*cos(t*.93+j*7))%1)*W,y=(1-((v+t*.041*(.47+b))%1))*H;
   if(level===4&&i%4){
    const py=(v+t*(1.21+b*.127))%1*H;
    g.strokeStyle='rgba(190,215,230,.16)';g.lineWidth=.76;g.beginPath();g.moveTo(x,py);g.lineTo(x-4,py+21);g.stroke();continue
   }
   if(i%3&&b>.57){
    const pulse=.44+.36*sin(t*2+b*27);
    g.fillStyle=rgba(h>.4?amber:pale,pulse);
    g.fillRect(x,y,k*.99,k*1.54);
    if(b>.79)this.shine(x,y,k*5,k*4,amber,.109)
   }else {
    g.fillStyle='rgba(225,223,216,'+(.158+.131*sin(t*2.42+j*8))+')';g.fillRect(x,y,k*.86,k)
   }
  }
  g.globalCompositeOperation='source-over';
 }
}
