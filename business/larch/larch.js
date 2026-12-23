(() => {
'use strict';
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
const cv=$('scene'),c=cv.getContext('2d');
const woods=[
 ['Cedar','#d39155','#6c4024','#ffcb8b',0],
 ['Charcoal','#353c38','#131d1a','#747b6c',76],
 ['Silver fir','#c8bcaa','#796f63','#eee6d4',52]
];
let W=4.5,D=3,F=0,plan=false,seed=1;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const range=(min,max)=>min+(max-min)*rand();
function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function poly(col,...xy){c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fillStyle=col;c.fill()}
function line(x,y,a,b,col,w=.008){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function oval(x,y,w,h,col,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,Math.PI*2);c.fillStyle=col;c.fill()}
function grad(x,y,u,v,...cols){let g=c.createLinearGradient(x,y,u,v);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g}
function clip(x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip()}
function rndLeaf(x,y,r,cols){
 for(let i=0;i<310;i++){
  const a=rand()*6.28,dist=Math.sqrt(rand())*r;
  const u=Math.cos(a)*dist,v=Math.sin(a)*dist*.8;
  const col=cols[Math.max(0,Math.min(cols.length-1,Math.floor((-v-u*.38)/r*2+rand()*2+1.6)))];
  oval(x+u,y+v,r*range(.06,.19),r*range(.03,.095),col,range(-1.6,1.6));
 }
}
const leaves=['#283f2c','#3d5437','#617343','#788c4b','#a1b662','#c5cc72'];
const shrub=['#1b3729','#30543e','#456446','#6e8550','#a0aa62','#c5c780'];
function tree(x,y,h,r){
 c.save();c.translate(x,y);
 for(let i=0;i<7;i++){
  const dx=range(-.55,.55)*r,dy=range(-.87,-.59)*h;
  line(0,0,dx*.32,-h*.4,'#65563f',.03);line(dx*.32,-h*.4,dx,dy,'#6b6046',.018);
  for(let j=0;j<3;j++){
   const x1=dx+range(-.38,.38)*r,y1=dy+range(-.1,.12)*h;
   line(dx*.65,dy*.79,x1,y1,'#615334',.01);
   rndLeaf(x1,y1,r*range(.21,.45),leaves);
  }
 }
 c.restore();
}
function grass(x,y,r){
 for(let i=0;i<40;i++){
  let a=range(-.85,.85),u=x+a*r,v=y-range(.55,1.23)*r*(1-a*a*.58);
  const col=leaves[Math.floor(range(0,6))];
  c.fillStyle=col;c.beginPath();c.moveTo(x+range(-.2,.2)*r,y);c.quadraticCurveTo(x+a*r*.53,v-.05,u,v);c.quadraticCurveTo(x+a*r*.45,v-.03,x,y);c.fill();
 }
}
function timber(w,h,dark){
 const [,base,shade,light]=woods[F],n=Math.ceil(w/.104),dx=w/n;
 rect(0,0,w,h,shade);
 for(let k=0;k<n;k++){
  const x=k*dx;
  rect(x,0,dx-.011,h,base);
  rect(x,0,dx-.011,h,rand()>.42?'#fff5ce17':'#1f130b16');
  rect(x,0,.009,h,light);rect(x+dx-.023,0,.012,h,'#33211460');
  for(let i=0;i<8;i++){
   const y=rand()*h,u=x+range(.009,dx-.018);
   line(u,y,u+.002,Math.min(h,y+rand()*.84),rand()>.55?'#f8edd849':'#26171035',range(.001,.006));
  }
 }
 if(dark)rect(0,0,w,h,'#13262555');
}
function glass(x,y,w,h,n,side=false){
 c.save();c.translate(x,y);rect(-.055,-.05,w+.11,h+.09,'#171c19');
 clip(0,0,w,h);
 rect(0,0,w,h,grad(0,0,0,h,'#43554c','#846f56','#ccad83'));
 poly('#776048',0,0,w,0,w,h*.2,0,h*.32);
 const board=w*.72;
 for(let a=0;a<board;a+=.1){rect(a,.24,.093,h,'#be9c76');rect(a,.24,.012,h,'#d7c4a4')}
 rect(board,.24,w-board,h,'#d1c7af');
 rect(0,h*.74,w,h*.26,'#997759');
 for(let i=0;i<12;i++)line(-w+i*.38,h,-w+i*.38+.58,h*.74,'#c4a47b',.015);
 rect(.01,.245,w*.75,.013,'#ffe9b0');
 for(let j=0;j<2;j++){
  const xx=w*(.16+j*.48);
  rect(xx-.01,0,.016,.41,'#152125');oval(xx,.422,.14,.08,'#fff6bb');
  poly('#1a211e',xx-.14,.426,xx+.14,.426,xx+.055,.32,xx-.055,.32);
 }
 const k=h-.92;
 rect(.03,k,w*.69,.075,'#805234');rect(.03,k,w*.69,.018,'#e1ba7d');
 for(const a of [.07,w*.6])rect(a,k+.074,.046,.64,'#3f2a1e');
 rect(.18,k-.47,.62,.385,'#292c26');rect(.19,k-.46,.594,.336,'#101d1c');
 rect(.45,k-.12,.06,.12,'#293634');rect(.35,k-.022,.25,.022,'#364746');
 const a=w*.39;
 rect(a-.17,k+.02,.38,.54,'#533f2a');oval(a+.02,k+.06,.19,.075,'#523c29');
 for(let i of [-.11,.15])line(a+i,k+.42,a+i*1.35,h-.1,'#201e13',.03);
 const p=w*.84;
 poly('#795134',p-.13,h-.16,p+.13,h-.16,p+.18,h-.55,p-.18,h-.55);
 for(let j=0;j<16;j++){
  let u=p+range(-.22,.22),v=h-range(.65,1.36);
  line(p,h-.54,u,v,'#3b5630',.009);
  oval(u,v,.038,.125,leaves[j%5],(u-p)*4);
 }
 rect(0,0,w,h,grad(0,0,w*.04,h,'#c4e6edba','#5276784e','#1533374d','#0d282c8a'));
 for(let i=0;i<14;i++){
   const u=rand()*w,v=range(.48,1.04);
   line(u,h,u+.09,v,'#31423641',.014);
   for(let j=0;j<45;j++)oval(u+range(-.31,.31),v+range(-.4,.4),.065,.038,'#48675027');
 }
 poly('#faf9dc24',0,0,w*.5,0,w*.21,h,0,h);
 poly('#e1f9ff19',w*.55,0,w*.67,0,w*.38,h,w*.26,h);
 rect(0,0,.034,h,'#182220');rect(0,0,w,.033,'#262d29');rect(0,h-.05,w,.05,'#17201a');
 for(let j=1;j<n;j++){const v=w*j/n;rect(v-.035,0,.07,h,'#1b2420');rect(v-.035,0,.01,h,'#616961')}
 if(!side)rect(w/n-.075,h*.52,.021,.245,'#101a17');
 c.restore();c.restore();
}
function exterior(deck,side,roof){
 const H=2.58,E=deck?1.2:.26;
 const sx=.914,sy=.266,dx=.567,dy=-.454;
 const left=-1.25-dx*E*.34,right=W*sx+D*dx+.89,top=D*dy-H-.79,bot=W*sy-E*dy+.62;
 const z=Math.min(980/(right-left),707/(bot-top));
 c.save();c.translate(500-z*(left+right)*.5,355-z*(top+bot)*.5);c.scale(z,z);
 const X=(x,y)=>x*sx+y*dx,Y=(x,y)=>x*sy+y*dy;
 function ground(x,y,h){c.save();c.transform(sx,sy,dx,dy,X(x,y),Y(x,y)-h)}
 function face(x,y,h,end=false){c.save();c.transform(end?dx:sx,end?dy:sy,0,1,X(x,y),Y(x,y)-h)}
 function plant(x,y,r){let u=X(x,y),v=Y(x,y);oval(u+.08,v,r*1.25,r*.4,'#4552293b');rndLeaf(u,v-.46*r,r,shrub)}
 ground(0,0,0);
 // Irregular lawn edges and long afternoon shadows
 const col='#a8ad72';
 for(let i=0;i<3400;i++){
  const x=range(-1.05,W+1.35),y=range(-E-.52,D+.73);
  if(x>0&&x<W&&y>-E&&y<D)continue;
  const dist=Math.max(-x*.93,(x-W)*.68,(-y-E)*1.8,(y-D));
  if(rand()>dist)oval(x,y,range(.022,.14),range(.018,.1),rand()>.47?col+'50':'#7f8e5039');
 }
 rect(-.09,-E-.07,W+.22,D+E+.12,'#3b361e48');
 poly('#212d2550',0,-E,W,-E,W+.82,-E+.83,W+.82,D+.48,0,D);
 rect(.03,-E,W+.08,D+E,'#1b281b76');
 c.restore();
 tree(X(-.76,D*.61),Y(-.76,D*.61),H+.78,.91);
 tree(X(W-.43,D+.26),Y(W-.43,D+.26),H+.58,.83);
 for(let k=0;k<8;k++){plant(-.52,k*D/8,range(.22,.44));plant(W+.21,D-k*.13,range(.23,.48))}
 face(0,0,H);timber(W,H,false);
 rect(0,H-.13,W,.13,'#232925');
 glass(W*.057,.263,W*.642,H-.45,3);
 poly('#22150549',0,0,W,0,W,.28,.17,.28,0,.58);
 rect(W*.84,.9,.13,.28,'#242622');rect(W*.855,.91,.114,.254,'#353734');
 poly('#ffe1a93f',W*.84,1.18,W*.84+.13,1.18,W*.84+.32,1.71,W*.84-.18,1.71);
 c.restore();
 face(W,0,H,true);timber(D,H,true);rect(0,H-.13,D,.13,'#1b231f');
 if(side)glass(D*.315,.28,D*.43,H-.62,2,true);
 rect(0,0,D,.25,'#14231c50');
 rect(D-.15,0,.085,H-.05,'#1d2622');rect(D-.116,0,.021,H-.05,'#48524a');
 c.restore();
 // Slim black roof trim, deep front eave and optional planted surface
 const x0=-.15,y0=-.35,rw=W+.3,rd=D+.48,rh=H+.15;
 face(x0,y0,rh);rect(0,0,rw,.175,'#252e29');rect(0,0,rw,.024,'#5e675f');rect(0,.15,rw,.027,'#161c1a');c.restore();
 face(x0+rw,y0,rh,true);rect(0,0,rd,.175,'#151c19');rect(0,0,rd,.02,'#3b453e');c.restore();
 ground(x0,y0,rh);rect(0,0,rw,rd,'#454e48');rect(.055,.055,rw-.11,rd-.11,grad(0,rd,rw,0,'#64706a','#46504a'));
 for(let a=.16;a<rw;a+=.44){rect(a,.06,.018,rd-.12,'#232c29');rect(a+.018,.06,.014,rd-.12,'#829088')}
 if(roof){
  rect(.08,.08,rw-.16,rd-.16,'#8e9b55');
  for(let j=0;j<2800;j++)oval(range(.095,rw-.095),range(.095,rd-.095),range(.02,.07),range(.025,.081),leaves[Math.floor(range(1,6))]);
 }
 c.restore();
 // Oak terrace
 ground(0,-E,.16);
 rect(0,0,W,E,'#7f5e40');
 for(let i=0;i<E-.01;i+=.1){
  let h=Math.min(.09,E-i-.009);rect(0,i,W,h,rand()>.45?'#d4ad81':'#cfa075');
  for(let k=0;k<22;k++){const a=rand()*W,b=i+rand()*h;line(a,b,Math.min(W,a+.5),b,'#65432e41',.005)}
  rect(0,i+.005,W,.009,'#d4bb97');
 }
 rect(0,Math.max(0,E-.16),W,Math.min(.16,E),'#4222084d');
 c.restore();
 face(0,-E,.16);rect(0,0,W,.16,'#805737');rect(0,0,W,.052,'#bb8d63');c.restore();
 face(W,-E,.16,true);rect(0,0,E,.16,'#604536');c.restore();
 if(deck){
  const px=X(W-.41,-.49),py=Y(W-.41,-.49)-.16;
  oval(px+.1,py,.34,.092,'#452e1e55');
  poly('#393c30',px-.17,py,px+.17,py,px+.22,py-.38,px-.22,py-.38);
  oval(px,py-.38,.22,.07,'#191a18');grass(px,py-.39,.5)
 }
 for(let i=0;i<9;i++){
  let a=W+range(.2,.52),b=i*D/10;
  plant(a,b,range(.18,.34));grass(X(a,b),Y(a,b),range(.2,.52));
 }
 for(let i=0;i<7;i++){
   let x=range(-.72,-.09),y=range(-E,.28);
   plant(x,y,range(.14,.37));grass(X(x,y),Y(x,y),range(.23,.44))
 }
 c.restore();
}
function interior(deck,side){
 const E=deck?1.2:.26, z=Math.min(835/W,572/(D+E));
 c.save();c.translate((1000-W*z)/2,80+(572-(D+E)*z)/2);c.scale(z,z);
 const ink='#294135',white='#fffcf4';
 function dim(l,m){
  c.save();
  line(0,0,l,0,ink,1/z);
  for(const x of [0,l]){line(x,-7/z,x,7/z,ink,1/z);line(x-4/z,4/z,x+4/z,-4/z,ink,1.4/z)}
  c.translate(l/2,0);c.scale(1/z,1/z);
  c.font='500 27px Geist, sans-serif';c.textAlign='center';c.textBaseline='middle';
  rect(-52,-18,104,36,'#f7f6ed');c.fillStyle=ink;c.fillText(m.toFixed(1)+' m',0,0);
  c.restore();
 }
 c.save();c.translate(0,-38/z);dim(W,W);c.restore();
 c.save();c.translate(-38/z,D);c.rotate(-Math.PI/2);dim(D,D);c.restore();
 rect(0,D,W,E,'#caab83');for(let i=0;i<E;i+=.12)line(0,D+i,W,D+i,'#86664a',.007);
 rect(0,0,W,D,ink);rect(.15,.15,W-.3,D-.3,'#ecdbc0');
 for(let i=.29;i<D-.17;i+=.15)line(.15,i,W-.15,i,'#dbbd9855',.008);
 const a=W*.057,L=W*.642;
 for(let j=0;j<3;j++){rect(a+L*j/3,D-.124,L/3-.02,.096,white);rect(a+L*j/3,D-.084,L/3-.02,.018,ink)}
 if(side){rect(W-.124,D*.255,.096,D*.43,white);rect(W-.084,D*.255,.018,D*.43,ink)}
 // Desk, monitor and chair at scale
 rect(.33,.31,1.52,.71,'#61432734');rect(.29,.26,1.52,.71,'#a97953');rect(.31,.28,1.48,.67,'#d7ad82');
 rect(.73,.41,.62,.08,ink);rect(.8,.71,.46,.15,white);rect(1.33,.68,.09,.13,white);
 oval(.49,.54,.11,.11,ink);oval(.49,.54,.086,.086,white);
 rect(.81,1.08,.49,.5,'#546c5c');rect(.75,1.48,.61,.12,ink);
 for(let i=0;i<5;i++){const y=.24+i*.22;rect(W-.63,y,.42,.212,'#886748');rect(W-.61,y+.018,.38,.177,'#b6966a')}
 oval(W-.54,D-.5,.24,.24,'#514e37');rndLeaf(W-.54,D-.5,.345,shrub);
 if(W>=4){rect(W-1.6,.51,.73,.77,'#8e9876');rect(W-1.52,.55,.57,.67,'#bfc6aa');rect(W-1.6,.45,.73,.15,'#59654c')}
 c.restore();
}
if (cv.hasAttribute('data-larch-preview')) {
 seed=127;
 c.setTransform(2,0,0,2,0,0);
 exterior(true,true,false);
 return;
}
const metre=x=>x.toFixed(1)+' m', area=x=>Number(x.toFixed(2))+' m²';
function render(){
 const deck=$('deck').checked,side=$('window').checked,roof=$('roof').checked;
 seed=127;c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,1000,720);
 if(plan)interior(deck,side);else exterior(deck,side,roof);
 const floor=W*D,inside=(W-.3)*(D-.3),walls=(W+D)*2*2.5;
 const [wood,,,,rate]=woods[F],fee=Math.round(walls*rate);
 const extras=[Math.round(W*1.2*240),860,Math.round(floor*142)];
 const parts=[
  ['Studio shell',area(floor)+' at €1,350/m² plus €4,600 base package',Math.round(4600+floor*1350)],
  [wood+' finish',rate?area(walls)+' gross walls at '+money(rate)+'/m²':'Standard finish',fee],
  ['Front deck',deck?area(W*1.2)+' at €240/m²':'Excluded',deck?extras[0]:0],
  ['Side window',side?'Fixed glazing':'Excluded',side?extras[1]:0],
  ['Living roof',roof?area(floor)+' at €142/m²':'Excluded',roof?extras[2]:0]
 ];
 const total=parts.reduce((s,p)=>s+p[2],0);
 $('price').textContent=money(total);
 $('finishCost').textContent=fee?'+'+money(fee):'Included';
 ['deck','window','roof'].forEach((tag,i)=>$(tag+'Cost').textContent='+'+money(extras[i]));
 $('width').textContent=metre(W);$('depth').textContent=metre(D);
 $('footprint').textContent=area(floor)+' footprint';$('area').textContent=area(inside)+' inside';
 $('wMinus').disabled=W<=3;$('wPlus').disabled=W>=6;
 $('dMinus').disabled=D<=2.5;$('dPlus').disabled=D>=4.5;
 $('outside').setAttribute('aria-pressed',!plan);$('inside').setAttribute('aria-pressed',plan);
 document.querySelectorAll('[data-timber]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.timber===F));
 cv.setAttribute('aria-label',(plan?'Furnished floor plan':'Exterior view')+' of a '+metre(W)+' by '+metre(D)+' '+wood+' garden office'+(deck?' with front deck':'')+(side?', side window':'')+(roof?', planted roof':''));
 const html='<h3 id="quote-title">Garden office</h3><p>'+metre(W)+' × '+metre(D)+' &nbsp; / &nbsp; '+area(inside)+' inside with 150 mm walls</p>'+parts.map(([name,note,cost])=>'<div class="row"><span>'+name+'<small>'+note+'</small></span><b>'+money(cost)+'</b></div>').join('')+'<div class="row"><strong>Sample total</strong><strong>'+money(total)+'</strong></div><p>Illustration only. Prices are rounded to the nearest euro and exclude tax, site works, delivery, utilities and furniture. Dimensions are indicative.</p>';
 $('summary').innerHTML=html;$('paper').innerHTML=html.replace(' id="quote-title"','');
}
for(let [id,delta] of [['Minus',-.5],['Plus',.5]]){
 $('w'+id).onclick=()=>{W+=delta;render()};$('d'+id).onclick=()=>{D+=delta;render()};
}
document.querySelectorAll('[data-timber]').forEach(btn=>btn.onclick=()=>{F=+btn.dataset.timber;render()});
for(const el of document.querySelectorAll('input'))el.onchange=render;
$('outside').onclick=()=>{plan=false;render()};
$('inside').onclick=()=>{plan=true;render()};
$('reset').onclick=()=>{W=4.5;D=3;F=0;plan=false;$('deck').checked=$('window').checked=true;$('roof').checked=false;render()};
$('review').onclick=()=>$('details').showModal();
$('close').onclick=()=>$('details').close();
$('print').onclick=()=>{$('details').close();window.print()};
render();
document.fonts.ready.then(render);

})();
