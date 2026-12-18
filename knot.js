const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),toggle=document.querySelector('#pause');
let rotate=0,tilt=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,stamp=0;
const points=[],tau=Math.PI*2;
function knot(u){const r=1.42+.58*Math.cos(3*u);return [r*Math.cos(2*u),r*Math.sin(2*u),.88*Math.sin(3*u)]}
for(let i=0;i<440;i++){
 const u=i*tau/440,[x,y,z]=knot(u),[a,b,c]=knot(u+.001),l=Math.hypot(a-x,b-y,c-z),dx=(a-x)/l,dy=(b-y)/l,dz=(c-z)/l,h=Math.hypot(dx,dy),nx=-dy/h,ny=dx/h;
 for(let j=0;j<68;j++){
 const v=j*tau/68+3*u,r=.49+.057*Math.sin(6*u+v*3),s=r*Math.cos(v),t=r*Math.sin(v);
 points.push([x+s*nx-t*dz*ny,y+s*ny+t*dz*nx,z+t*h,j%4===0?1:.64]);
 }}
const palette=Array.from({length:80},(_,i)=>'rgb('+Math.round(68+i*.6)+','+Math.round(108+1.85*i)+','+Math.round(255-i*.65)+')');
function draw(){
 const w=canvas.width,h=canvas.height,k=Math.min(w,h)*.183;
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 const A=rotate+.42,B=.51+tilt+.14*Math.sin(rotate*2),ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B);
 for(const [x,y,z,m] of points){
 const X=x*ca-y*sa,Y=x*sa+y*ca,Z=Y*sb+z*cb,f=9/(9-Z),q=Math.min(1,Math.max(0,(Z+2.35)/4.7)),d=k*(.009+.015*q)*m;
 ctx.fillStyle=palette[Math.floor(q*79)];ctx.globalAlpha=(.15+q*.72)*m;ctx.fillRect(w/2+X*k*f,h/2+(Y*cb-z*sb)*k*f,d,d);
 }}
function resize(){const ratio=Math.min(2,devicePixelRatio);canvas.width=canvas.clientWidth*ratio;canvas.height=canvas.clientHeight*ratio;draw()}
function frame(now){if(!playing)return;if(now-stamp>38){rotate+=Math.min(now-stamp,70)*.00018;stamp=now;draw()}requestAnimationFrame(frame)}
function sync(){toggle.textContent=playing?'Pause motion':'Play motion';if(playing)requestAnimationFrame(frame)}
toggle.onclick=()=>{playing=!playing;sync()};canvas.onpointermove=e=>{if(playing)tilt=(e.offsetY/canvas.clientHeight-.5)*.8};window.onresize=resize;resize();sync();
