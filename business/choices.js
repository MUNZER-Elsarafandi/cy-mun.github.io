(()=>{
'use strict';
const id=s=>document.getElementById(s),txt=s=>id(s).textContent.trim(),val=s=>id(s).value,
 q=s=>document.querySelector(s),on=s=>id(s).checked, num=s=>Number(txt(s).replace(/[^0-9.]/g,'')),
 eur=n=>'€'+n.toLocaleString('en-IE',{maximumFractionDigits:2}), active=s=>q(s+'[aria-pressed=true]').textContent.trim(),
 key=document.currentScript.dataset.demo;
const themes={
 oakline:['Finish prices','#674732'],wrap:['Finish prices','#204aa4'],glow:['Sign widths','#87346d'],kit:['Team pricing','#215644'],larch:['Space & cost','#315649'],supper:['Menu totals','#833d30'],vow:['Seating options','#485c49']
};
const host=document.createElement('div'),root=host.attachShadow({mode:'open'});
host.id='choices-panel';
root.innerHTML='<link rel="stylesheet" href="../choices.css"><section><div class="top"><div><small>PLANNING TOOLS &nbsp; / &nbsp; DEMO</small><h2></h2></div><button id="pin">Pin current option</button></div><ul></ul><div class="pair"><article><small>PINNED</small><p>Pin your first option, then change the settings above to compare.</p></article><article><small>CURRENT</small><p></p></article></div><strong aria-live="polite"></strong><div class="end"><span>Tab only · No images or guest names saved</span><button id="export">Download comparison</button></div></section>';
const el=s=>root.querySelector(s),[heading,accent]=themes[key];
host.style.setProperty('--tone',accent);
el('h2').textContent=heading;
q('footer').before(host);
let pinned,current;
function read(){
 let n,a,b,c;
 switch(key){
 case 'oakline':
 a=Math.round(val('width')*val('height')*295/1e6);
 b=+q('[data-f][aria-pressed=true]').dataset.f;
 n=num('total');
 return [n,[txt('wo')+' × '+txt('ho'),txt('fName'),active('[data-l]'),on('lights')?'LED':'No LED',on('install')?'Fitted':'Supply only'],['Oak','Walnut','Sage','Chalk'].map((x,i)=>[x,eur(n-Math.round(a*[0,.18,.1,.08][b])+Math.round(a*[0,.18,.1,.08][i]))])];
 case 'wrap':
 n=num('price');if(!n||!id('warning').hidden&&txt('warning')&&id('warning').offsetWidth)return;
 a=1850+(on('mirror')?85:0)+(on('rims')?320:0);
 return [n,[txt('spec'),val('custom'),on('mirror')?'Black mirrors':'Stock mirrors',on('rims')?'Graphite wheels':'Stock wheels'],['Gloss','Satin','Matte'].map((x,i)=>[x,eur(a+[0,190,240][i])])];
 case 'glow':
 if(!val('name').trim())return;
 a=+q('[name=width]:checked').value;b=q('[name=face]:checked');c=num('price')-[150,205,265,335][a];
 return [num('price'),[val('name').trim(),txt('colourname'),b.parentElement.textContent.trim(),[60,90,120,150][a]+' cm'],[150,205,265,335].map((x,i)=>[[60,90,120,150][i]+' cm',eur(x+c)])];
 case 'kit':
 n=parseInt(txt('qty'));if(!n)return;
 a=Array.from(document.querySelectorAll('#sizes input')).filter(x=>+x.value).map(x=>x.parentElement.textContent.trim()+' × '+x.value);
 return [num('total'),[val('team'),val('player')+' #'+val('number'),active('#styles button'),txt('shade'),...a],[['Per shirt',eur(num('total')/n)],['10+ each','€36'],['20+ each','€32'],['Extra shirts to next tier',n<10?10-n:n<20?20-n:'Best rate']]];
 case 'larch':
 n=num('price');a=num('area');
 return [n,[txt('width')+' × '+txt('depth'),active('[data-timber]'),...['deck','window','roof'].filter(on)],[['Interior',txt('area')],['Per interior m²',eur(n/a)],['Footprint',txt('footprint').split(' footprint')[0]]]];
 case 'supper':
 n=+val('guests');if(!num('total'))return;
 return [num('total'),[n+' guests',q('[name=menu]:checked').parentElement.querySelector('strong').textContent,val('date')||'Date open',txt('split')+' each'],[38,52,68].map((x,i)=>[['Garden','Harvest','Celebration'][i],eur(Math.max(400,x*n))])];
 case 'vow':
 n=+val('count');if(!id('count').validity.valid||!n||n!==num('capacity')-num('spare'))return;
 return [num('ntables'),[n+' guests',active('.options button')+' per table',txt('spare')+' spare',txt('assigned')],[6,8,10,12].map(x=>[x+' seats',Math.ceil(n/x)+' tables · '+(Math.ceil(n/x)*x-n)+' spare'])];
 }
}
const format=n=>key==='vow'?n+' guest table'+(n===1?'':'s'):eur(n);
const line=x=>format(x[0])+'\n'+x[1].join(' · ');
function update(){
 current=read();
 el('#pin').disabled=!pinned&&!current;el('#pin').textContent=pinned?'Clear pinned option':'Pin current option';
 el('#export').disabled=!current;
 el('ul').replaceChildren();
 for(const [name,value] of current?.[2]||[]){
 const li=document.createElement('li'),v=document.createElement('b');v.textContent=value;li.append(name,v);el('ul').append(li)
 }
 el('article:last-child p').textContent=current?line(current):'Check your settings above to compare.';
 el('article:first-child p').textContent=pinned?line(pinned):'Pin your first option, then change the settings above to compare.';
 const d=current&&pinned?current[0]-pinned[0]:null;
 el('strong').textContent=d===null?'':d===0?'Same '+(key==='vow'?'table count':'estimated total'):format(Math.abs(d))+(d>0?' more':' fewer').replace('fewer',key==='vow'?'fewer':'less');
}
el('#pin').onclick=()=>{pinned=pinned?null:read();update()};
el('#export').onclick=()=>{
 update();if(!current)return;
 const data=[document.title,'Illustrative demo only',pinned?'Pinned\n'+line(pinned):'','Current\n'+line(current),el('strong').textContent,heading,...current[2].map(x=>x.join(' — '))].filter(Boolean).join('\n\n');
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));link.download=key+'-comparison.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
};
let frame;for(const event of ['click','change','input','reset'])document.addEventListener(event,e=>{if(e.target!==host){cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}},true);
new MutationObserver(update).observe(id(({oakline:'total',supper:'total',kit:'total',vow:'assigned'})[key]||'price'),{childList:true,characterData:true,subtree:true});
window.addEventListener('load',update);update();
})();
