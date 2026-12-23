'use strict';
(()=>{
const $ = id=> document.getElementById(id);
const floor=$('floor'),ctx=floor.getContext('2d');
const PI=Math.PI, turn=PI*2;
let c,seed=1;
function surface(w,h,scale=2){
 const el=document.createElement('canvas');
 el.width=w*scale;el.height=h*scale;
 c=el.getContext('2d');c.scale(scale,scale);
 return el;
}
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const pick=arr=>arr[Math.floor(arr.length*rand())];
function grad(x,y,w,h,...cols){
 const g=c.createLinearGradient(x,y,w,h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
}
function rect(x,y,w,h,r,fill){c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function disc(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,turn);c.fill()}
function ring(x,y,r,color,w){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,turn);c.stroke()}
function shade(on=true,n=1){
 c.shadowBlur=on?18*n:0;c.shadowOffsetX=on?-6*n:0;c.shadowOffsetY=on?12*n:0;c.shadowColor=on?'#47251855':'transparent';
}
function leaf(x,y,angle,length,color){
 c.save();c.translate(x,y);c.rotate(angle);
 c.fillStyle=color;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.19*length,-.42*length,-.28*length,-.62*length,0,-length);c.bezierCurveTo(.18*length,-.72*length,.28*length,-.33*length,0,0);c.fill();
 c.fillStyle='#fffee924';c.beginPath();c.moveTo(0,0);c.lineTo(0,-length);c.bezierCurveTo(.18*length,-.72*length,.28*length,-.33*length,0,0);c.fill();c.restore();
}
function rose(x,y,r){
 c.save();c.translate(x,y);c.rotate(turn*rand());c.scale(r,r);
 const colours=pick([['#b06a52','#ebb08d','#ffd6b9'],['#c18774','#f6c1af','#ffe3cc'],['#c4a688','#fcefd7','#fffef7'],['#ad704a','#ed9c73','#fff2ce']]);
 disc(0,.1,1,'#46251955');
 for(let i=0;i<15;i++){
  const z=1-i/18;c.rotate(2.4);c.beginPath();c.ellipse(0,-.52*z,.56*z,.49*z,0,0,turn);
  c.fillStyle=grad(0,0,0,-z,...colours);c.fill();
 }
 disc(0,0,.13,'#c39263');c.restore();
}
function bouquet(x,y,r,detail=1){
 c.save();c.translate(x,y);
 const leafColours=['#566538','#7f8746','#546744','#718563','#284735','#8e9c66','#44553c','#8c9351'];
 for(let i=0;i<52*detail;i++){
  const a=turn*rand(),d=r*rand()*.45;
  leaf(Math.sin(a)*d,-Math.cos(a)*d,a+rand()-.5,r*(.9-i/(90*detail)),pick(leafColours));
 }
 for(let i=0;i<14*detail;i++){
  const a=turn*rand(),d=r*(.25+.75*rand());
  disc(Math.sin(a)*d,Math.cos(a)*d,r*(.025+rand()*.03),'#fff7e2');
 }
 for(let i=0;i<6;i++)rose(Math.sin(i*2.39)*r*.38,Math.cos(i*2.39)*r*.38,r*(.12+rand()*.11));
 rose(0,0,r*.26);c.restore();
}
function sprig(x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(rand()*turn);
 for(let j=0;j<7;j++){
  c.rotate(.87);leaf(0,0,0,106,'#293c23');
  for(let i=1;i<=5;i++){
   for(let f of [-1,1])leaf(0,-i*14,f*(.25+rand()*.88),30+rand()*39,pick(['#525e38','#324f3c','#6a7e4f','#708351','#3c5a46']));
  }
 }
 c.restore();
}
function setting(x,y,angle=0,k=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
 // Bentwood chair, woven seat, ivory cushions
 shade(true,.5);rect(-23,-53,46,44,11,'#88502a');shade(false);
 rect(-22,-52,44,42,10,grad(-20,-52,21,-40,'#bd7940','#f4c783','#ad642d'));
 rect(-19,-50,38,39,9,'#946440');
 rect(-17,-46,34,32,8,grad(-13,-50,19,-18,'#fff2d6','#ccad81'));
 rect(-23,-55,46,6,3,grad(0,-55,0,-49,'#996238','#e2b074','#b77436'));
 rect(-14,-42,28,21,6,'#fffcec66');c.restore();
}
function plate(x,y,angle=0,k=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
 disc(-1,1,18,'#7d533c3f');disc(0,0,17.5,grad(18,-12,-15,14,'#efe0a5','#996e40'));
 disc(0,0,16.3,'#fffef9');ring(0,0,13,'#d7c6a9',.7);
 disc(0,0,12,grad(-11,-9,10,11,'#d8ceb9','#fffefa','#fffffa'));
 for(let i of [-1,1]){rect(i*20-1,-12,1.9,23,.9,'#a88048');rect(i*20-1.6,4,3.2,9,1,'#c4a65f')}
 disc(-16,18,4.7,'#c2af8177');ring(-16,18,4,'#fff',1);disc(-17,17,1.7,'#fff8e6');
 rect(-4,-13,9,26,1,'#718266');rect(-3,-13,5,26,1,'#99a586');rect(-5,-1,11,2,1,'#d7b67c');
 leaf(0,-1,.3,9,'#35543b');leaf(0,0,-.35,7,'#456846');c.restore();
}
function candle(x,y){
 disc(x-1,y+1,7,'#7b684355');disc(x,y,6,'#dba963');disc(x,y,5,'#fff4cf');disc(x,y,2,'#ffb937');
 const g=c.createRadialGradient(x,y,0,x,y,15);g.addColorStop(0,'#ffcb6877');g.addColorStop(1,'#fff8d000');disc(x,y,15,g);
}
function background(){
 seed=103;
 const paper=surface(1200,960);
 rect(0,0,1200,960,0,'#eddabe');
 for(let j=0;j<24;j++){
  const x=j*50;
  for(let y=-rand()*330;y<960;){
   const h=270+rand()*180;
   rect(x,y,50,h,0,pick(['#e9d8bd','#e7d5b9','#ecdcc3','#e6d2b4','#eddfc9','#f1e2ca']));
   rect(x,y,50,.8,0,'#a2825d66');rect(x,y,1,h,0,'#ab865c60');
   for(let k=0;k<36;k++)rect(x+1+rand()*48,y+rand()*.4*h,.4+rand(),rand()*.58*h,1,pick(['#bd976015','#fffefb25']));
   y+=h;
  }
 }
 rect(0,0,1200,960,0,grad(60,0,1140,850,'#6b4c2b21','#fffef988','#ffeccc21','#6b4b2a1c'));
 c.strokeStyle='#8c62375e';c.lineWidth=1.5;c.strokeRect(43,38,1114,884);c.strokeRect(49,44,1102,872);
 for(const x of [0,1200]){
  for(const y of [0,960]){
   c.save();c.translate(x,y);c.scale(x?-1:1,y?-1:1);
   sprig(0,0,1.37);sprig(9,112,.7);sprig(115,0,.72);bouquet(30,34,78);bouquet(82,22,44);
   c.restore();
  }
  sprig(x,476,.61);
 }
 for(let x=390;x<860;x+=52)bouquet(x,0,41);
 for(const x of [518,682])setting(x,119,0,1.35);
 shade(true,1.5);rect(445,94,310,96,12,'#b19b7c');shade(false);
 rect(445,90,310,97,12,grad(452,94,539,200,'#fffef2','#e8dcc3','#fffdf5'));
 rect(451,95,298,86,8,'#fffef3');
 for(const x of [518,682])plate(x,125,0,1.2);
 for(let x=458;x<=740;x+=35)bouquet(x,178+rand()*8,28);
 for(let x of [474,558,642,725])candle(x,147);
 c.fillStyle='#35503a';c.font='italic 46px News,Georgia,serif';c.textAlign='center';c.fillText('♥',600,144);
 return paper;
}
function tableSprite(num,seats,chairs){
 seed=159+num;
 const tile=surface(330,330,2.4);c.translate(165,165);
 const k=Math.min(1.25,9.5/chairs);
 for(let i=0;i<chairs;i++){
  const a=turn*i/chairs;setting(93*Math.sin(a),-93*Math.cos(a),a,k);
 }
 shade(true,1.25);disc(0,2,107,'#b8a78d');shade(false);
 disc(0,0,107,grad(-97,-77,89,82,'#e1cfb1','#fffdf5','#e3d5bf','#fffaed'));
 disc(0,0,103,'#fffcf3');ring(0,0,98,'#d9b880',1);
 for(let i=0;i<chairs;i++){
  const a=turn*i/chairs,x=77*Math.sin(a),y=-77*Math.cos(a);
  if(seats[i]!==null)plate(x,y,a,k);
  else {c.setLineDash([3,3]);ring(x,y,16*k,'#99714b',1.5);c.setLineDash([])}
 }
 for(let i=0;i<10;i++){let a=turn*i/10;bouquet(35*Math.sin(a),35*Math.cos(a),16+rand()*6,.47)}
 for(let i=0;i<4;i++){let a=turn*i/4;candle(48*Math.sin(a),48*Math.cos(a))}
 disc(0,0,32,'#2d503c');ring(0,0,29,'#e9d6a5',1);
 c.font='500 33px Geist,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff9ea';c.fillText(num,0,1);
 return tile;
}
let count=46, per=8, title='',guests=[],objects=[],room,tiles=[],rad=0,mode=-1,editing=[],active;
const total=()=>Math.ceil(count/per), named=()=>guests.filter(Boolean);
function reseat(names){
 guests=Array(total()*per).fill(null);
 for(let i=0;i<count;i++)guests[i]=names[i]||'';
}
function paint(){
 ctx.drawImage(room,0,0);
 function draw({x,y},i){ctx.drawImage(tiles[i],2*(x-rad),2*(y-rad),4*rad,4*rad)}
 objects.forEach((o,i)=>{if(o!==active?.o)draw(o,i)});
 if(active){ctx.globalAlpha=.84;draw(active.o,objects.indexOf(active.o));ctx.globalAlpha=1}
}
function locate(o){o.button.style.left=o.x/12+'%';o.button.style.top=o.y/9.6+'%'}
function update(){
 const n=total();
 $('count').value=count;
 $('ntables').textContent=n;$('capacity').textContent=n*per;$('spare').textContent=n*per-count;
 $('assigned').textContent=named().length+' of '+count+' named';
 $('up').disabled=count>=96;$('down').disabled=count<=1;
 document.querySelectorAll('.options button').forEach(b=>b.setAttribute('aria-pressed',+b.textContent===per));
 tiles=objects.map(({button},i)=>{
  const seats=guests.slice(i*per,(i+1)*per);
  const taken=seats.filter(v=>v!==null).length;
  button.title='Table '+(i+1)+' · '+taken+' of '+per+' seats. Select to edit, or use arrow keys to move.';
  button.setAttribute('aria-label',button.title);
  return tableSprite(i+1,seats,per);
 });
 paint();paper();
}
function arrange(){
 const n=total(),cols=n===1?1:n<=4?2:n<=9?3:4,rows=Math.ceil(n/cols);
 rad=Math.min(228,502/cols,310/rows);
 objects=[];$('spots').replaceChildren();active=null;
 for(let i=0;i<n;i++){
  const row=Math.floor(i/cols),col=i%cols,last=Math.min(cols,n-row*cols);
  const x=600+(col-(last-1)/2)*Math.min(2.38*rad,1070/cols),y=566+(row-(rows-1)/2)*(678/rows);
  const button=document.createElement('button');button.className='spot';button.style.width=rad*1.77/12+'%';
  const o={button,x,y};objects.push(o);locate(o);
  button.onpointerdown=e=>{
   if(active||e.button!==0)return;
   button.setPointerCapture(e.pointerId);
   active={o,id:e.pointerId,x:o.x,y:o.y,px:e.clientX,py:e.clientY,moved:false};
   dragged=false;button.classList.add('moving');
  };
  button.onpointermove=e=>{
   if(!active||active.o!==o||active.id!==e.pointerId)return;
   const box=floor.getBoundingClientRect(),dx=e.clientX-active.px,dy=e.clientY-active.py;
   if(!active.moved&&Math.hypot(dx,dy)<4)return;
   active.moved=true;
   o.x=Math.max(0,Math.min(1200,active.x+dx*1200/box.width));
   o.y=Math.max(0,Math.min(960,active.y+dy*960/box.height));
   locate(o);paint();
  };
  let dragged=false;
  button.onpointerup=e=>{
   if(!active||active.o!==o||active.id!==e.pointerId)return;
   dragged=active.moved;
   if(dragged){
    const dest=objects.find(a=>a!==o&&Math.hypot(o.x-a.x,o.y-a.y)<rad);
    const x2=o.x,y2=o.y;
    o.x=active.x;o.y=active.y;
    if(dest){
     [o.x,dest.x]=[dest.x,o.x];[o.y,dest.y]=[dest.y,o.y];locate(dest);
    }else move(o,x2,y2);
    locate(o);
   }
   button.classList.remove('moving');active=null;paint();
  };
  button.onlostpointercapture=()=>{if(active&&active.o===o){o.x=active.x;o.y=active.y;locate(o);button.classList.remove('moving');active=null;paint()}};
  button.onclick=e=>{if(!dragged||e.detail===0)open(i);dragged=false};
  button.onkeydown=e=>{
   const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
   if(vector){e.preventDefault();move(o,o.x+vector[0]*12,o.y+vector[1]*12)}
  };
  $('spots').append(button);
 }
 update();
}
function move(o,x,y){
 const m=rad*.955;
 x=Math.max(m+34,Math.min(1166-m,x));y=Math.max(m+38,Math.min(922-m,y));
 if(Math.abs(x-600)<166+m&&y<203+m)return;
 if(objects.some(a=>a!==o&&Math.hypot(x-a.x,y-a.y)<m*1.98))return;
 o.x=x;o.y=y;locate(o);paint();
}
function resize(n,chairs){
 $('warn').textContent='';
 if(!Number.isInteger(n)||n<1||n>96||n<named().length){
  $('warn').textContent=n<named().length?'Remove names from the guest list before reducing the count below '+named().length+'.':'Enter a whole number between 1 and 96.';
  $('count').value=count;return;
 }
 if(n===count&&chairs===per)return;
 const before=total();
 if(chairs===per){
  const limit=Math.ceil(n/per)*per;
  if(limit===guests.length){
   while(n>count){guests[guests.indexOf(null)]='';count++}
   while(n<count){guests[guests.lastIndexOf('')]=null;count--}
   update();return;
  }
  const displaced=guests.slice(limit).filter(Boolean);
  guests.length=limit;
  for(let i=0;i<limit;i++)if(!guests[i])guests[i]=null;
  for(const name of displaced)guests[guests.indexOf(null)]=name;
  let needed=n-named().length;
  for(let i=0;i<limit&&needed;i++){
   if(guests[i]===null){guests[i]='';needed--}
  }
  count=n;
  if(before!==total())arrange();else update();
  if(displaced.length)$('warn').textContent='Guests from removed tables have been moved to available seats.';
 }else{
  const names=named();per=chairs;count=n;reseat(names);arrange();
  if(names.length)$('warn').textContent='The new table size has changed the seating plan. Check your guests before printing.';
 }
}
function make(tag,txt){let e=document.createElement(tag);e.textContent=txt;return e}
function paper(){
 const out=$('paper');out.replaceChildren();
 const h=make('h2',title||'Wedding seating plan');out.append(h);
 out.append(make('p',count+' guests + the couple · '+total()+' guest tables · '+per+' seats per table · '+(total()*per-count)+' spare'));
 const grid=make('div','');grid.className='cards';
 for(let i=0;i<total();i++){
  const section=make('div','');section.className='card';section.append(make('h3','Table '+(i+1)));
  const list=make('ol','');
  for(let name of guests.slice(i*per,(i+1)*per))list.append(make('li',name===null?'Spare':name||'________________'));
  section.append(list);grid.append(section);
 }
 out.append(grid);
}
function seatList(){
 const host=$('seats');host.replaceChildren();
 for(let i=mode*per;i<mode*per+per;i++){
  const row=make('div','');row.className='line';const label='Seat '+(i%per+1);
  row.append(make('span',i%per+1));
  const box=make('input','');box.setAttribute('aria-label',label+' name');
  box.autocomplete='off';box.spellcheck=false;box.maxLength=60;box.value=editing[i]||'';box.disabled=editing[i]===null;
  box.placeholder=box.disabled?'Spare seat':'Guest name';
  box.oninput=()=>{editing[i]=box.value};
  const action=make('button','Swap ↔');action.setAttribute('aria-label','Swap '+label+' with another seat');
  action.onclick=()=>chooseSwap(i);
  row.append(box,action);host.append(row);
 }
}
function chooseSwap(source){
 const host=$('seats');host.replaceChildren();
 host.append(make('p','Swap seat '+(source%per+1)+' ('+(editing[source]===null?'spare seat':editing[source]||'unnamed guest')+') with…'));
 const to=make('select','');to.setAttribute('aria-label','Destination table');
 for(let i=0;i<total();i++){const opt=make('option','Table '+(i+1));opt.value=i;to.append(opt)}
 to.value=(mode+1)%total();
 const rows=make('div','');
 const back=make('button','← Cancel swap');back.onclick=seatList;
 host.append(to,rows,back);
 function other(){
  rows.replaceChildren();
  const off=Number(to.value)*per;
  for(let i=off;i<off+per;i++){
   if(i===source)continue;
   const target=make('button',(i%per+1)+' · '+(editing[i]===null?'Spare seat':editing[i]||'Unnamed guest'));
   target.className='target';
   target.onclick=()=>{[editing[i],editing[source]]=[editing[source],editing[i]];seatList()};
   rows.append(target);
  }
 }
 to.onchange=other;other();to.focus();
}
function open(i){
 mode=i;$('batch').hidden=i!==-1;$('seats').hidden=i===-1;$('notice').textContent='';
 if(mode===-1){
  $('heading').textContent='Guest list';
  $('intro').textContent='Paste up to 96 names, one per line. Editing this list fills seats in order, starting at table 1. Extra names increase your guest count.';
  $('title').value=title;$('names').value=named().join('\n');
 }else{
  $('heading').textContent='Table '+(i+1);
  $('intro').textContent='Name your guests or swap any two seats, even across tables. Swap a guest with a spare seat to move them.';
  editing=[...guests];seatList();
 }
 $('dialog').showModal();$('dialog').scrollTop=0;
}
$('save').onclick=()=>{
 const before=total();
 if(mode===-1){
  const names=$('names').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(names.length>96||names.some(n=>n.length>60)){
   $('notice').textContent='Use up to 96 names with a maximum of 60 characters each.';return;
  }
  title=$('title').value.trim();
  if(names.join('\n')!==named().join('\n')){count=Math.max(count,names.length);reseat(names)}
 }else guests=editing.map(v=>v===null?null:v.trim());
 $('dialog').close();$('warn').textContent='';
 if(before===total())update();else arrange();
};
$('close').onclick=()=>$('dialog').close();
$('list').onclick=()=>open(-1);
$('arrange').onclick=arrange;
$('print').onclick=()=>window.print();
$('up').onclick=()=>resize(count+1,per);
$('down').onclick=()=>resize(count-1,per);
$('count').onchange=()=>resize($('count').valueAsNumber,per);
$('count').onkeydown=e=>{if(e.key==='Enter')$('count').blur()};
document.querySelectorAll('.options button').forEach(b=>b.onclick=()=>resize(count,+b.textContent));
room=background();reseat([]);arrange();
document.fonts.ready.then(()=>{room=background();update()});
})();
