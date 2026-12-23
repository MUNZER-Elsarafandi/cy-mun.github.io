'use strict';
(()=>{
const $=id=>document.getElementById(id), canvas=$('shirt'), c=canvas.getContext('2d');
const palette=[
 ['Emerald','#087553','#064238','#fdf8e9','#ffcc57'],
 ['Royal','#1758db','#112b81','#ffffff','#92f8fc'],
 ['Crimson','#d81d36','#79132b','#fff5dc','#ffbf44'],
 ['Obsidian','#272b36','#0d0e17','#f1e2bb','#dabc74'],
 ['Sky','#82dcf0','#4bbad8','#102849','#f8f6dd'],
 ['Ivory','#f6eed9','#e4d6b7','#173f34','#bf7825']
];
const names=['Stripes','Sash','Classic'], sizes=['XS','S','M','L','XL','2XL'], base=[0,3,5,4,2,1];
let colour=0,style=0,back=false,crest=null,seq=0;
function fill(d,f){c.fillStyle=f;c.fill(new Path2D(d))}
function line(d,f,w){c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(d))}
function grad(x,y,u,v,...colours){const g=c.createLinearGradient(x,y,u,v);colours.forEach((s,i)=>g.addColorStop(i/(colours.length-1),s));return g}
function words(text,x,y,font,max,col){c.fillStyle=col;c.font=font;c.textAlign='center';c.fillText(text,x,y,max)}
const shape=new Path2D('M0 48 Q39 48 69 37 L204 80 Q225 86 237 110 L325 278 Q274 318 207 334 L172 262 Q165 300 171 381 Q174 442 169 486 Q167 504 175 564 L182 679 Q107 695 51 689 Q25 686 0 689 Q-25 686 -51 689 Q-107 695 -182 679 L-175 564 Q-167 504 -169 486 Q-174 442 -171 381 Q-165 300 -172 262 L-207 334 Q-274 318 -325 278 L-237 110 Q-225 86 -204 80 L-69 37 Q-39 48 0 48 Z');
const mesh=document.createElement('canvas');mesh.width=mesh.height=6;
const m=mesh.getContext('2d');m.fillStyle='#00000044';m.fillRect(0,0,2,2);m.fillRect(3,3,2,2);m.fillStyle='#ffffff33';m.fillRect(1,2,2,1);m.fillRect(4,5,2,1);
function both(fn){c.save();fn();c.scale(-1,1);fn();c.restore()}
function render(){
 const [,main,dark,print,trim]=palette[colour], club=$('team').value.trim().toUpperCase(), num=$('number').value, player=$('player').value.trim().toUpperCase();
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#e6e9e3';c.fillRect(0,0,1800,1350);
 c.setTransform(1.86,0,0,1.86,900,0);
 c.save();c.shadowColor='#20282165';c.shadowBlur=58;c.shadowOffsetX=6;c.shadowOffsetY=30;c.fillStyle=dark;c.fill(shape);c.restore();
 c.save();c.clip(shape);c.fillStyle=main;c.fillRect(-340,0,680,720);
 if(style===0){
   for(let x=-220;x<220;x+=88){
    fill('M'+x+' 0h44v700h-44Z',dark);
    for(let i=0;i<7;i++)line('M'+(x+44+i*6)+' 0v700',dark+'38',.85)
   }
 }else if(style===1){
    const sash='M-211 50L237 547';line(sash,dark,135);line(sash,trim,101);line(sash,main,94);line(sash,dark,85);
 }else{
    for(let y=72;y<780;y+=17)line('M-191 '+(y-90)+'l191 90 191-90',dark+'38',2);
 }
 both(()=>{
   const sleeve='M75 26 Q172 85 172 262 L215 354 L353 286 L241 64Z';
   fill(sleeve,main);line('M75 26 Q172 85 172 262','#00000048',2);
   for(let y=0;y<35;y+=8)line('M86 '+(39+y)+'l138 46', y===16 ? trim:dark,4);
   fill('M189 302 Q262 279 321 241 L360 305 201 354Z',dark);
   line('M197 304 Q261 284 316 249',trim,5);
   line('M201 316 Q264 296 319 261',print,3);
   fill('M148 188 Q159 247 148 360 Q139 494 131 700 H195 L174 252 Z',dark);
   line('M147 187 Q160 260 148 360 Q139 494 131 700',trim,2.1);
   c.save();c.clip(new Path2D(sleeve));
   c.fillStyle=grad(155,215,287,156,'#0000006a','#ffffff18','#00000012','#ffffff29','#00000022','#ffffff1c');
   c.fillRect(70,0,300,380);c.restore();
   fill('M170 264 Q170 173 116 93 Q158 166 155 268 Q170 437 141 501 Q183 520 156 638 L186 697Z',grad(142,0,176,0,'#00000000','#00000029','#00000085'));
   line('M0 678 Q55 675 85 680 Q141 681 184 668','#00000060',1.25)
 });
 fill('M-80 32 Q-76 86 0 107Q76 86 80 32Z',dark);
 fill('M-63 35 Q0 54 63 35 Q55 72 0 90 Q-55 72 -63 35',back?main:'#131d20');
 if(back){
   line('M-70 39 Q0 71 70 39',dark,21);line('M-70 38 Q0 70 70 38',trim,5);
   words(player,0,199,'400 51px League',255,print);
   words(num,0,482,'400 265px League',256,print);
   words(club,0,590,'800 24px Geist',208,print);
 }else{
   line('M-71 39Q-66 78 0 100 Q66 78 71 39',print,14);
   line('M-71 35Q-68 75 0 96 Q68 75 71 35',trim,4);
   fill('M-109 184l8-18h7l-8 18zm10 0 8-18h7l-8 18zm10 0 8-18h7l-8 18z',print);
   if(crest){
     const s=62/Math.max(crest.naturalWidth,crest.naturalHeight);
     c.drawImage(crest,87-crest.naturalWidth*s/2,179-crest.naturalHeight*s/2,crest.naturalWidth*s,crest.naturalHeight*s)
   }else{
     fill('M62 152 Q87 148 112 152 V179 Q111 195 87 207 Q63 195 62 179Z',trim);
     fill('M65 155 Q87 151 109 155 V178 Q108 193 87 203 Q66 193 65 178Z',dark);
     line('M75 157v31m12-32v40m12-39v31',main,6);
     fill('M87 129l2.5 6.5 7 .3-5.7 4.7 2 7-5.8-4.1-5.8 4.1 2-7-5.7-4.7 7-.3Z',trim);
     const initials=club.split(/\s+/).slice(0,3).map(w=>Array.from(w)[0]).join('');
     words(initials,87,183,'400 18px League',36,print)
   }
   words(club,0,298,'400 61px League',272,print);
   words(num,0,393,'400 64px League',100,print);
 }
 fill('M83 631h52v23H83Z','#171c1b');line('M86 634h46v17H86Z','#bcb7a5',.8);words('MATCHDAY',109,646,'700 8px Geist',41,'#f4f0e2');
 c.fillStyle=grad(-183,0,183,0,'#00000040','#ffffff1b','#00000008','#ffffff08','#00000008','#ffffff0b','#00000029');c.fillRect(-183,0,366,700);
 both(()=>{
   for(const [x,y,w,angle,len] of [[146,230,18,.064,420],[113,354,15,-.074,378],[64,465,26,.1,285],[28,571,14,-.12,174],[142,249,8,-.52,94],[151,241,10,-.84,101],[98,90,7,-.41,104]]){
     c.save();c.translate(x,y);c.rotate(-angle);c.scale(w,len);const light=c.createRadialGradient(0,.5,0,0,.5,.5);light.addColorStop(0,'#00000031');light.addColorStop(1,'#00000000');c.fillStyle=light;c.fillRect(-.5,0,1,1);
     c.translate(-.55,0);const sh=c.createRadialGradient(0,.5,0,0,.5,.5);sh.addColorStop(0,'#ffffff25');sh.addColorStop(1,'#ffffff00');c.fillStyle=sh;c.fillRect(-.5,0,1,1);c.restore()
   }
 });
 c.globalAlpha=.42;c.fillStyle=c.createPattern(mesh,'repeat');c.fillRect(-335,20,670,700);
 c.restore();
 $('front').setAttribute('aria-pressed',String(!back));$('back').setAttribute('aria-pressed',String(back));
 $('key').textContent=$('shade').textContent=palette[colour][0];
 $('side').textContent=back?'02 / Back':'01 / Front';
 canvas.setAttribute('aria-label',[back?'Back':'Front',palette[colour][0],names[style],club,back?player:'',num].join(' '));
 document.querySelectorAll('#colours button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===colour)));
 document.querySelectorAll('#styles button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===style)));
}
const hint=$('notice').textContent;
function clearLink(){$('notice').textContent=hint;$('url').hidden=true;$('url').value=''}
function update(){clearLink();render()}
palette.forEach(([n,a,b],i)=>{
 const btn=document.createElement('button');btn.setAttribute('aria-label',n);btn.title=n;
 btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32"><path fill="'+a+'" d="M0 0h32v32H0Z"/><path fill="'+b+'" d="M32 0v32H0Z"/></svg>';
 btn.onclick=()=>{colour=i;update()};$('colours').append(btn)
});
names.forEach((n,i)=>{
 const btn=document.createElement('button');
 const d=['M4 0h4v24H4zm8 0h4v24h-4zm8 0h4v24h-4z','M0 0h5l19 19v5h-5L0 5Z','M0 14l12 5 12-5v-2l-12 5-12-5ZM0 8l12 5 12-5V6L12 11 0 6Z'][i];
 btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#d9ded5" d="M0 0h24v24H0Z"/><path fill="#27352b" d="'+d+'"/></svg>'+n;
 btn.onclick=()=>{style=i;update()};$('styles').append(btn)
});
const fields=sizes.map((s,i)=>{
 const el=document.createElement('label');
 el.innerHTML=s+'<input type="number" min="0" max="99" step="1" value="'+base[i]+'" inputmode="numeric">';
 $('sizes').append(el);
 const field=el.querySelector('input');field.oninput=price;field.onblur=()=>{if(field.value===''){field.value='0';price()}};return field
});
function price(){
 clearLink();
 const good=fields.every(e=>e.validity.valid), count=fields.reduce((n,e)=>n+Number(e.value),0), rate=count>=20?32:count>=10?36:42;
 $('qty').textContent=good?count+(count===1?' shirt':' shirts'):'Check quantities';
 $('total').textContent=good?'€'+(count*rate).toLocaleString('en-IE'):'—';
 $('each').textContent=good?count+' × €'+rate+' per shirt':'Use whole numbers from 0 to 99.';
 $('share').disabled=!good
}
$('front').onclick=()=>{back=false;update()};$('back').onclick=()=>{back=true;update()};
for(const key of ['team','player','number'])$(key).oninput=()=>{
 $('number').value=$('number').value.replace(/\D/g,'');if(key!=='number')back=key==='player';update()
};
$('add').onclick=()=>$('file').click();
function remove(){
 seq++;crest=null;$('remove').hidden=true;$('fileWarn').textContent='';update()
}
$('remove').onclick=remove;
$('file').onchange=()=>{
 const f=$('file').files[0];if(!f)return;
 $('file').value='';const current=++seq;
 if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>5*1024*1024){$('fileWarn').textContent='Choose a PNG, JPG or WebP under 5 MB.';return}
 const src=URL.createObjectURL(f),img=new Image();
 img.onload=()=>{
   URL.revokeObjectURL(src);if(current!==seq)return;
   crest=img;$('remove').hidden=false;$('fileWarn').textContent='';back=false;update()
 };
 img.onerror=()=>{URL.revokeObjectURL(src);if(current===seq)$('fileWarn').textContent='This file could not be opened.'};
 img.src=src
};
function read(){
 const q=new URLSearchParams(location.hash.slice(1));
 colour=palette.findIndex(e=>e[0]===q.get('colour'));if(colour<0)colour=0;
 style=Math.max(0,names.indexOf(q.get('style')));back=q.get('view')==='back';
 for(const key of ['team','player','number']){
  const el=$(key);
  el.value=(q.get(key)??el.defaultValue).replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,el.maxLength)
 }
 $('number').value=$('number').value.replace(/\D/g,'');
 const list=(q.get('sizes')||'').split(',');
 fields.forEach((e,i)=>e.value=/^\d{1,2}$/.test(list[i])?list[i]:base[i]);
 price();remove()
}
function link(){
 const q=new URLSearchParams({team:$('team').value,player:$('player').value,number:$('number').value,style:names[style],colour:palette[colour][0],view:back?'back':'front',sizes:fields.map(el=>Number(el.value)).join(',')});
 return location.origin+location.pathname+'#'+q.toString()
}
$('share').onclick=async()=>{
 const url=link();
 try{await navigator.clipboard.writeText(url);if(url===link())$('notice').textContent='Kit link copied. Only the sample crest appears in shared links.'}
 catch{if(url!==link())return;$('url').hidden=false;$('url').value=url;$('url').select();$('notice').textContent='Copy this link to share your kit without an uploaded crest.'}
};
$('save').onclick=async()=>{
 await document.fonts.ready;render();const side=back?'back':'front';
 canvas.toBlob(blob=>{
  if(!blob){$('notice').textContent='Could not save your kit. Please try again.';return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Matchday-'+side+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 },'image/png')
};
$('reset').onclick=()=>{history.replaceState(null,'',location.pathname);read()};
window.addEventListener('hashchange',read);read();document.fonts.ready.then(render);document.fonts.addEventListener('loadingdone',render);
})();
