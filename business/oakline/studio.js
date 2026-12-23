'use strict';
const $=id=>document.getElementById(id), euro=n=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
const mm=n=>n.toLocaleString('en-IE')+' mm', canvas=$('model'),c=canvas.getContext('2d');
const finishes=['Natural oak','Smoked walnut','Sage','Chalk'],layouts=['Balanced','Hanging','Shelving'];
let f=0,l=0,view=0;
// Match the example on the portfolio page. Opening the studio directly keeps the original design.
const preset = ['oak','walnut','sage','chalk'].indexOf(new URLSearchParams(location.search).get('finish'));
if (preset >= 0) {
  f = preset;
  $('width').value = 3450;
  $('height').value = 2100;
  $('lights').checked = true;
}
let seed=17;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function rect(x,y,w,h,t,r=0){c.beginPath();if (c.roundRect) c.roundRect(x,y,w,h,r); else c.rect(x,y,w,h);c.fillStyle=t;c.fill()}
function poly(t,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=t;c.fill()}
function line(x,y,a,b,t='#665e53',n=.8){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=t;c.lineWidth=n;c.stroke()}
function grad(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function metal(x,y,w,h){rect(x+1,y+1,w,h,'#442d1faa',1);rect(x,y,w,h,grad(x,y,x+w,y+h,'#62462e','#e7c992','#90673e','#d1ab71','#674222'),1)}
function board(x,y,w,h,dark=0){
 const ox=w,oy=h;const t=['#cfaa7f','#885b40','#909a80','#e2dccf'][f];
 rect(x,y,w,h,t);
 if(f<2){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
  if(w>h*1.7){c.translate(w,0);c.rotate(Math.PI/2);[w,h]=[h,w]}
  for(let i=-5;i<w+5;i+=.55){
   let a=random()*8,r=random()*6;
   c.beginPath();c.moveTo(i,0);
   c.bezierCurveTo(i+Math.cos(i*.17)*a+Math.sin(i*.22)*4,h*.3,i+Math.sin(i*.12)*r-2,h*.67,i+Math.sin(i*.17)*4,h);
   c.strokeStyle=random()>.5?'#5e3015':'#fff6d8';c.lineWidth=random()*1.7+.17;c.globalAlpha=.015+random()*.16;c.stroke()
  }
  c.restore()
 }
 w=ox;h=oy;rect(x,y,w,h,grad(x,y,x+w*.68,y+h,'#ffecce32','#71492905','#49230925'));
 if(dark)rect(x,y,w,h,'rgba(39,20,9,'+dark+')');
}
function box(x,y,w,h,col){
 c.save();c.shadowColor='#210d0366';c.shadowBlur=12;c.shadowOffsetX=3;
 rect(x,y-h,w,h,col,2);c.restore();
 rect(x,y-h,w,h,grad(x,y-h,x+w,y,'#ffffff3d','#130a0022','#160e0559'),2);
 rect(x-1,y-h,w+2,h*.16,col,1);rect(x,y-h*.84,w,1.3,'#3826165a');
 rect(x+w*.38,y-h*.55,w*.24,h*.105,'#352f27aa',2)
}
function fold(x,y,w,h,n){
 for(let j=0;j<n;j++){
  const t=['#7b806b','#dfd4bc','#a48c77','#717369','#f8f2e7','#bc9b7e','#5e6254'][Math.floor(random()*7)];
  let a=x+random()*w*.06;rect(a,y-h*(j+1),w,h,t,h*.35);
  rect(a,y-h*(j+1),w,h,grad(a,y-h*(j+1),a,y-h*j,'#341d0b38','#ffffff23','#1a0b014d'),h*.35);
  line(a+2,y-h*j-1,a+w-4,y-h*j-1,'#29140c45',1)
 }
}
function coat(x,y,w,h,col){
 c.save();c.translate(x,y);c.scale(w/50,h/120);
 c.strokeStyle='#4b392a';c.lineWidth=1.35;c.beginPath();c.moveTo(-2,1);c.bezierCurveTo(-3,-8,8,0,1,4);c.lineTo(1,11);c.stroke();
 poly('#846141',-24,20,-1,8,23,20,23,24,0,13,-24,24);
 const p=new Path2D('M-7 9L-17 15Q-22 16 -23 21L-28 84L-19 87L-15 58L-17 105Q-7 109 1 106L16 107L14 56L19 86L27 83L22 22Q20 16 17 16L7 9L6 7L-6 7Z');
 c.fillStyle=col;c.fill(p);
 c.fillStyle=grad(-27,0,27,0,'#2c1e1855','#fef6e91c','#1d0f0b52','#fff9da3d','#42291935','#fff4da19','#180c0759','#ffffff1c','#33210f77');c.fill(p);
 poly('#2b180e4a',-7,9,0,30,7,9,1,12);poly('#fff9ec55',-7,9,-11,20,-4,18,0,30);poly('#fff9ec42',7,9,11,20,5,18,0,30);
 line(1,30,1,104,'#25160e3f');line(2,30,2,104,'#f1e4ce40');line(-17,22,-14,50,'#34200c46');
 c.restore()
}
function draw(w,h,bays,lit){
 seed=215;
 c.setTransform(2.5,0,0,2.5,0,0);c.clearRect(0,0,700,534);
 let m=Math.min(515/w,409/h,.184);
 const W=w*m,H=h*m,x=(700-W)/2+1,y=(534-H)/2-12,edge=6,b=(W-edge)/bays,off=38;
 c.save();c.translate(x,y);
 c.save();c.shadowColor='#38200c72';c.shadowOffsetX=20;c.shadowOffsetY=20;c.shadowBlur=44;rect(0,3,W,H-3,'#534437');c.restore();
 c.save();c.translate(W,0);c.transform(1,-.38,0,1,0,0);board(0,0,off,H,.31);c.restore();
 poly('#9b7f5a',0,0,off,-off*.38,W+off,-off*.38,W,0);
 poly('#f6f0e2b2',0,0,off,-off*.38,W+off,-off*.38,W,0);
 board(0,0,W,H,.37);board(1,H-14,W-2,14,.2);rect(0,H-15,W,5,'#30180964');
 for(let i=0;i<bays;i++){
  const a=edge+i*b,v=b-edge,hh=H-22;
  c.save();c.translate(a,6);
  board(0,0,v,hh,.19);
  rect(0,0,v,hh,grad(0,0,v,0,'#35201780','#4f2e1818','#cbb58e0a','#40280f0d','#39210e3a'));
  const storage=l===2||(l===0&&i%2===1);
  function shelf(y){
   rect(0,y,v,20,grad(0,y,0,y+20,'#1b0c0285','#11080000'));
   board(0,y-3,v,4);rect(0,y-3,v,.8,'#fff7cb70')
  }
  let top=hh*.18;
  box(v*.09,top-3,v*.39,top*.6,i%2?'#b4a08c':'#d7cdb5');
  box(v*.54,top-3,v*.38,top*.6,i%2?'#dfd4bd':'#918577');
  if(storage){
   for(let j=0;j<4;j++){
    const Y=top+(j+1)*(hh-top)/4;
    if(j===3)box(v*.18,Y-3,v*.63,hh*.123,'#a69b83');
    else{fold(v*.05,Y-3,v*.43,hh*.027,3+(j%2));fold(v*.53,Y-3,v*.39,hh*.026,2+(j+2)%3)}
    shelf(Y)
   }
  }else{
   metal(0,top+15,v,3);
   const colors=['#747e64','#c4b099','#ede6d7','#9e7962','#485148','#eee5d3','#b7a792'];
   for(let j=0;j<5;j++)coat(v*(.19+j*.155),top+16,v*.325,hh*(.46+random()*.085),colors[(j+2*i)%7]);
   const start=hh*.75;
   for(let j=0;j<2;j++){
    let Y=start+j*hh*.125;
    board(0,Y,v,hh*.125-1.6);rect(0,Y,v,1.2,'#ffefd77a');metal(v*.39,Y+8,v*.22,3)
   }
   shelf(start)
  }
  shelf(top);
  rect(0,0,v,18,grad(0,0,0,18,'#21150999','#21150900'));
  if(lit){
   for(const Y of [0,top+2]){rect(0,Y,v,hh*.18,grad(0,Y,0,Y+hh*.18,'#ffdc87ac','#ffd77100'));rect(3,Y,v-6,2,'#fff6cb')}
  }
  c.restore()
 }
 for(let i=0;i<=bays;i++){board(i*b,0,edge,H-14);rect(i*b,0,1,H-14,'#fff3bb7a')}
 board(0,0,W,7);board(0,H-19,W,5);
 if(view){
  for(let i=0;i<2*bays;i++){
   let d=W/(bays*2),a=d*i;
   board(a+.6,.5,d-1.2,H-15.5);rect(a+1,1,.8,H-17,'#ffffe95d');
   metal(i%2?a+6:a+d-9,H*.43,3,H*.16)
  }
 }
 function dimension(x,y,d,value,angle){
  c.save();c.translate(x,y);c.rotate(angle);
  c.fillStyle='#504b41';c.font='19px DM, sans-serif';c.textAlign='center';c.textBaseline='middle';
  line(0,0,d/2-58,0);line(d/2+58,0,d,0);
  for(const z of [0,d]){line(z,-7,z,7);line(z-4,4,z+4,-4)}
  c.fillText(mm(value),d/2,0);c.restore()
 }
 dimension(0,H+33,W,w,0);dimension(-35,H,H,h,-Math.PI/2);c.restore()
}

function render(){
 const w=+$('width').value,h=+$('height').value,lit=$('lights').checked,fit=$('install').checked;
 const bays=Math.ceil(w/1000),hang=l===2?0:l===1?bays:Math.ceil(bays/2);
 const base=Math.round(w*h/1e6*295),fin=Math.round(base*[0,.18,.1,.08][f]),labour=Math.round(w*.12),led=65*bays;
 const parts=[['Frame and doors',(w*h/1e6).toFixed(4).replace(/0+$/,'').replace(/\.$/,'')+' m² × €295, rounded',base],
 [finishes[f],['Standard finish','18% of frame and doors','10% of frame and doors','8% of frame and doors'][f],fin],
 [layouts[l]+' interior',bays+' bays × '+euro([165,185,115][l]),bays*[165,185,115][l]],
 ['Integrated lighting',lit?bays+' bays × €65':'Excluded',lit?led:0],['Local fitting',fit?(w/1e3)+' m × €120':'Excluded',fit?labour:0]];
 const total=parts.reduce((s,p)=>s+p[2],0);
 $('width').setAttribute('aria-valuetext',mm(w));$('height').setAttribute('aria-valuetext',mm(h));
 $('wo').textContent=mm(w);$('ho').textContent=mm(h);
 for(const slider of [$('width'),$('height')])slider.style.setProperty('--progress',100*(slider.value-slider.min)/(slider.max-slider.min)+'%');
 $('fName').textContent=finishes[f];$('fCost').textContent=fin?'+'+euro(fin):'Included';
 $('lc').textContent='+'+euro(led);$('ic').textContent='+'+euro(labour);
 $('total').textContent=euro(total);
 const what=hang?hang+' hanging '+(hang===1?'bay':'bays')+' · '+(hang*2)+' drawers'+(bays>hang?' · '+(bays-hang)+' shelving '+(bays-hang===1?'bay':'bays'):''):bays+' shelving bays · '+(bays*5)+' compartments';
 $('arrangement').textContent=what;
 $('drawnote').textContent=bays+' bays  ·  600 mm deep  ·  '+(view?'Front elevation':'Interior view');
 canvas.setAttribute('aria-label',finishes[f]+' wardrobe, '+mm(w)+' wide, '+mm(h)+' high. '+what);
 for(let [key,value] of Object.entries({f,l,view})) document.querySelectorAll('[data-'+key+']').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset[key]===value));
 draw(w,h,bays,lit);
 const sum='<h2 id="modalHeading">Fitted wardrobe</h2><p>'+mm(w)+' wide × '+mm(h)+' high × 600 mm deep<br>'+what+'</p><div id="lines">'+parts.map(([title,note,amt])=>'<div class="row"><span>'+title+'<small>'+note+'</small></span><b>'+euro(amt)+'</b></div>').join('')+'<div class="row"><strong>Estimated total</strong><strong>'+euro(total)+'</strong></div></div><p class="muted">Illustrative estimate only. A final quote would require a site survey. Delivery and taxes are excluded.</p>';
 $('summary').innerHTML=sum;$('print').innerHTML=sum.replace(/ id="\w+"/g,'');
}
for (const el of document.querySelectorAll('input'))el.oninput=render;
for (const el of document.querySelectorAll('[data-f],[data-l],[data-view]'))el.onclick=()=>{
 if ('f' in el.dataset)f=+el.dataset.f;
 if ('l' in el.dataset){l=+el.dataset.l;view=0}
 if ('view' in el.dataset)view=+el.dataset.view;
 render();
};
$('reset').onclick=()=>{
  f = Math.max(0, preset);
  l = view = 0;
  $('width').value = preset >= 0 ? 3450 : 2600;
  $('height').value = preset >= 0 ? 2100 : 2350;
  $('lights').checked = preset >= 0;
  $('install').checked=true;
  render();
};
$('inspect').onclick=()=>$('detail').showModal();$('close').onclick=()=>$('detail').close();
$('save').onclick=()=>{$('detail').close();window.print()};
document.fonts.ready.then(render);
render();
