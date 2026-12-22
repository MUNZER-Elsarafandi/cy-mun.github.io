'use strict';
const $=id=>document.getElementById(id), icons={
 lab2:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6M7 9h10M7 12h7M7 15h5',
 forensicx:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10a3 3 0 0 1 3-3',
 terminal:'M4 5l7 7-7 7M12 19h8',files:'M2 7V5q0-2 2-2h6l3 3h7q2 0 2 2v10q0 2-2 2H4q-2 0-2-2zM2 9h20',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 soc:'M12 2l9 4v5q0 7-9 11Q3 18 3 11V6zM8 12l3 3 5-6',shift:'M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
 prism:'M12 2l10 18H2zM12 2v12l10 6M2 20l10-6',cv:'M5 2h10l4 4v16H5zM9 8h3M9 12h6M9 16h6',
 settings:'M3 6h4m4 0h10M3 18h10m4 0h4M7 3v6h4V3zM13 15v6h4v-6z',
 menu:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 hand:'M5 13V6a1.5 1.5 0 0 1 3 0v5-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v7l2-3q3-1 2 2l-4 8q-5 5-11 0l-4-7q0-3 3 0z',
 alerts:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 min:'M4 15h16',max:'M4 4h16v16H4z',close:'M5 5l14 14M19 5L5 19',out:'M6 18L18 6H8m10 0v10',copilot:'M3 4h18v13H9l-6 4zM7 9h10M7 13h6'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const apps={
 lab2:['ForensicX 2.0','#b9a2ff','Advanced investigation lab','../forensicx-v2/'],
 forensicx:['ForensicX','#ffbc75','Digital forensics lab · 10 cases','../forensicx/'],
 terminal:['Terminal','#62face','Simulated Linux shell'],files:['Files','#ffc369','Projects and documents'],globe:['Cyber Globe','#50dfff','Explore simulated security events'],soc:['SOC Dashboard','#a99aff','Triage three practice alerts'],shift:['ShiftLab','#ff807d','50 OpenShift support cases','../ShiftLab.html'],prism:['Prism Hands','#62ffef','Camera effects and interactive Earth','../prism-hands/'],cv:['My CV','#88bdff','Choose from three role-specific CVs','../cv/'],copilot:['Workshop Copilot','#ffaec9','IBM and Red Hat workshop notes','../workshop-copilot/'],settings:['Settings','#bed2e5','Appearance, audio and gestures']};
const names=Object.keys(apps),badge=k=>'<span class="badge" style="--c:'+(apps[k]?.[1]||'#72ffd7')+'">'+svg(k)+'</span>';
const tile=k=>'<button class="tile" data-open="'+k+'">'+badge(k)+apps[k][0]+'</button>';
const mobile=()=>matchMedia('(max-width:760px)').matches,windows=new Map();
const prefs={theme:'Lagoon',motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,sound:false};
try{Object.assign(prefs,JSON.parse(localStorage.cyMunPrefs||'{}'))}catch{}
const themes={Lagoon:[173,202],Violet:[267,232],Solar:[32,347]};
if(!Object.hasOwn(themes,prefs.theme))prefs.theme='Lagoon';
let audioCtx,lastWall=-1e4,toastTimer,front='',z=1,drag=null;
function chime(){
 if(!prefs.sound)return;
 try{audioCtx??=new AudioContext();audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;o.frequency.value=660;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g).connect(audioCtx.destination);o.start();o.stop(t+.15)}catch{}
}
function save(){
 try{localStorage.cyMunPrefs=JSON.stringify(prefs)}catch{}
 $('audio').innerHTML=svg(prefs.sound?'sound':'mute');$('audio').ariaLabel=prefs.sound?'Mute sounds':'Enable sounds';
 document.documentElement.style.setProperty('--a','hsl('+themes[prefs.theme][0]+' 96% 72%)');paint(performance.now());
}
function paint(now){
 const c=$('wall'),w=c.width,h=c.height,g=c.getContext('2d'),[a,b]=themes[prefs.theme],t=prefs.motion?now/6500:0;
 const bg=g.createRadialGradient(w*.62,h*.61,0,w*.6,h*.5,w*.8+h*.22);
 bg.addColorStop(0,'hsl('+a+' 87% 22%)');bg.addColorStop(.46,'hsl('+b+' 70% 11%)');bg.addColorStop(1,'#020712');g.fillStyle=bg;g.fillRect(0,0,w,h);
 for(let i=1;i<290;i++){g.fillStyle='rgba(190,245,255,'+(.22+.18*Math.sin(t*2+i))+')';g.fillRect((i*591.37)%w,(i*i*31.7)%h,1.3,1.3)}
 const point=(x,j)=>{let r=j/68;return h*(.55+.48*r+.095*Math.sin(6*x+t*.5+r*4)+.034*Math.cos(17*x+2*r-t)-.24*Math.exp(-Math.pow((x-.78+.14*r+.045*Math.sin(t))/.19,2))+.06*Math.sin(10*x-5*r+t*.6))};
 g.globalCompositeOperation='lighter';
 for(let j=0;j<=68;j++){
  g.beginPath();for(let i=0;i<=200;i++){let x=i/200;g.lineTo(x*w,point(x,j))}
  g.lineWidth=j%8?1:1.55;g.strokeStyle='hsla('+(a+(b-a)*j/68)+' 95% 58% / '+(.08+.28*Math.pow(1-j/68,2))+')';g.stroke()
 }
 for(let i=0;i<122;i++){g.beginPath();let x=i/121;for(let j=0;j<=68;j+=2)g.lineTo(x*w,point(x,j));g.strokeStyle='hsla('+a+' 83% 75% / .075)';g.stroke()}
 g.globalCompositeOperation='source-over';lastWall=now;
}
function resize(){
 $('wall').width=Math.min(innerWidth,1800);$('wall').height=Math.min(innerHeight,1300);paint(performance.now());
 windows.forEach((v,k)=>place(k,v.x,v.y,v.w,v.h))
}
function frame(t){if(prefs.motion&&t-lastWall>75)paint(t);requestAnimationFrame(frame)}
function time(){
 const d=new Date(),str=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
 $('clock').textContent=$('big').textContent=str;$('date').textContent=d.toLocaleDateString('en-GB',{weekday:'long',month:'long',day:'numeric'})
}
function notify(text,show=true){
 const p=document.createElement('p');p.textContent=text;$('history').prepend(p);if($('history').children.length>12)$('history').lastChild.remove();$('alerts').classList.add('unread');
 if(show){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=text;toastTimer=setTimeout(()=>$('toast').hidden=true,3600)}
}
function closeMenus(){$('menu').hidden=$('messages').hidden=true;$('start').setAttribute('aria-expanded','false')}
function launcher(){
 const open=$('menu').hidden;closeMenus();if(!open)return;
 $('start').setAttribute('aria-expanded','true');$('menu').hidden=false;$('find').value='';$('find').oninput();if(!mobile())$('find').focus();
}
$('find').oninput=()=>{$('apps').innerHTML=names.filter(k=>(k+' '+apps[k][0]).toLowerCase().includes($('find').value.toLowerCase())).map(tile).join('')||'<p>No matches</p>'};
$('find').onkeydown=e=>{if(e.key==='Enter')$('apps').querySelector('button')?.click()};
$('alerts').innerHTML=svg('alerts');$('alerts').onclick=()=>{let open=$('messages').hidden;closeMenus();$('messages').hidden=!open;$('alerts').classList.remove('unread')};
$('clear').onclick=()=>{$('history').textContent='All caught up.'};
$('start').onclick=launcher;
$('shortcuts').innerHTML=['files','terminal','shift','prism','cv'].map(tile).join('');
$('dock').innerHTML='<button id="grid" aria-label="All apps">'+badge('menu')+'</button><span class="divider"></span>'+names.map(k=>'<button aria-label="'+apps[k][0]+'" data-dock="'+k+'" class="'+(['cv','copilot','settings','forensicx','lab2'].includes(k)?'extra':'')+'">'+badge(k)+'</button>').join('');
$('grid').onclick=launcher;
$('minall').onclick=()=>{windows.forEach((v,k)=>minimize(k));closeMenus();refresh()};
function refresh(){
 front=[...windows.keys()].filter(k=>!windows.get(k).win.hidden).sort((a,b)=>windows.get(b).z-windows.get(a).z)[0]||'';
 windows.forEach((v,k)=>v.win.classList.toggle('front',k===front));
 document.querySelectorAll('[data-dock]').forEach(btn=>{const k=btn.dataset.dock;btn.classList.toggle('running',windows.has(k));btn.classList.toggle('active',front===k)})
}
function raise(k){if(mobile()&&k!=='prism'&&front==='prism')pausePrism();const v=windows.get(k);if(!v)return;v.win.hidden=false;v.win.style.zIndex=v.z=++z;refresh()}
function place(k,x,y,w,h){
 const v=windows.get(k),W=$('desk').clientWidth,H=$('desk').clientHeight;
 w=Math.min(W,Math.max(345,w));h=Math.min(H,Math.max(205,h));x=Math.max(0,Math.min(W-w,x));y=Math.max(0,Math.min(H-h,y));
 Object.assign(v,{x,y,w,h});Object.assign(v.win.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
}
function maximize(k){windows.get(k).win.classList.toggle('max')}
function dismiss(k){
 const v=windows.get(k);if(!v)return;
 if(k==='prism'){try{v.win.querySelector('iframe').contentWindow.dispatchEvent(new Event('pagehide'))}catch{}}
 v.win.remove();windows.delete(k);refresh()
}
function pausePrism(){
 const frame=windows.get('prism')?.win.querySelector('iframe');
 try{
  const doc=frame?.contentDocument,start=doc?.getElementById('start');
  if(start?.classList.contains('on')){
   if(start.disabled)doc.getElementById('record')?.click();
   start.click()
  }
 }catch{}
}
function minimize(k){if(k==='prism')pausePrism();windows.get(k).win.hidden=true;refresh()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausePrism()});
function launch(k){
 if(!Object.hasOwn(apps,k))return;closeMenus();chime();
 if(k==='prism')window.stopGestures?.();if(windows.has(k)){raise(k);return}
 const [name,color,desc,url]=apps[k],win=document.createElement('section');win.dataset.app=k;win.className='win';win.ariaLabel=name;
 win.innerHTML='<div class="title"><span class="caption" style="--c:'+color+'">'+svg(k)+name+'</span><div class="tools">'+(url?'<a href="'+url+'" target="_blank" rel="noopener" aria-label="Open separately">'+svg('out')+'</a>':'')+'<button aria-label="Minimize">'+svg('min')+'</button><button aria-label="Maximize" class="maximize">'+svg('max')+'</button><button class="close" aria-label="Close">'+svg('close')+'</button></div></div><div class="inner"></div><div class="grip"></div>';
 const body=win.querySelector('.inner'),W=$('desk').clientWidth,H=$('desk').clientHeight,n=windows.size%5;
 $('windows').append(win);windows.set(k,{win});let w=k==='terminal'?Math.min(W*.48,640):k==='globe'?765:525,h=k==='terminal'?Math.min(375,H*.65):k==='globe'?555:505;
 place(k,k==='terminal'?W*.15:W*.5-w*.5+n*17,k==='terminal'?H*.18:H*.5-h*.5+n*19,w,h);
 if(k==='cv')place(k,(W-650)/2,(H-655)/2,650,655);
 if((url&&k!=='cv')||innerHeight<480)maximize(k);raise(k);
 win.addEventListener('pointerdown',()=>raise(k),true);
 const [mi,ma,cl]=win.querySelectorAll('.tools button');mi.onclick=()=>minimize(k);ma.onclick=()=>maximize(k);cl.onclick=()=>dismiss(k);
 win.querySelector('.title').ondblclick=e=>{if(!e.target.closest('.tools'))maximize(k)};
 if(url){
  const f=document.createElement('iframe');
  f.addEventListener('load',()=>{try{const doc=f.contentDocument;doc?.addEventListener('pointerdown',()=>{closeMenus();raise(k)},true);if(k==='cv')doc?.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss('cv')});
  if(k==='prism'){const home=doc?.getElementById('homeLink');if(home)home.target='_top'}}catch{}});
  f.title=name;f.src=url;f.allow='fullscreen; camera \'self\'';body.append(f)
 }else if(k==='terminal')terminal(body);
 else if(k==='files')body.innerHTML='<div class="pad"><div class="micro">HOME / GUEST</div><h2>Projects & documents</h2>'+['lab2','forensicx','shift','prism','copilot','globe','soc','cv'].map(id=>'<button class="file" data-open="'+id+'">'+badge(id)+'<span>'+apps[id][0]+'<small>'+apps[id][2]+'</small></span>'+svg('out')+'</button>').join('')+'</div>';
 else if(k==='settings')settings(body);else if(k==='soc')soc(body);else if(k==='globe')globe(body)
}
function grab(target,x,y){
 const win=target?.closest('.win');if(!win)return false;const k=win.dataset.app,v=windows.get(k);raise(k);
 if(mobile()||win.classList.contains('max')||target.closest('.tools')||!target.closest('.title,.grip'))return false;
 drag={...v,k,startX:x,startY:y,resize:!!target.closest('.grip')};document.body.classList.add('moving');return true
}
function move(x,y){if(!drag)return;const d=drag,dx=x-d.startX,dy=y-d.startY;place(d.k,d.x+(d.resize?0:dx),d.y+(d.resize?0:dy),d.w+(d.resize?dx:0),d.h+(d.resize?dy:0))}
function drop(){drag=null;document.body.classList.remove('moving')}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.popup,#start,#grid,#alerts'))closeMenus();if(e.button===0&&grab(e.target,e.clientX,e.clientY))e.target.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{if(drag&&e.buttons)move(e.clientX,e.clientY)});
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,drop);
document.addEventListener('click',e=>{
 const item=e.target.closest('[data-open],[data-dock]');if(!item)return;
 if(item.dataset.dock&&item.dataset.dock===front)minimize(front);else launch(item.dataset.dock||item.dataset.open)
});
window.addEventListener('blur',()=>{drop();const f=document.activeElement;if(f?.tagName==='IFRAME'){closeMenus();raise(f.closest('.win').dataset.app)}});
function terminal(body){
 body.innerHTML='<div class="term"><pre></pre><form class="line"><span class="prompt">guest@cy-mun:~$</span><input aria-label="Terminal command" autocomplete="off" autocapitalize="off" spellcheck="false"></form></div>';
 const form=body.querySelector('form'),input=form.querySelector('input'),out=body.querySelector('pre'),history=[];let i=0;
 function print(s,c=''){const l=document.createElement('span');l.className=c;l.textContent=s+'\n';out.append(l)}
 print('CY-MUN OS   /   INTERACTIVE PORTFOLIO','accent');print('Simulated shell · v1.0\n','quiet');print('guest@cy-mun:~$ whoami','prompt');print('Munther Elsarafandi');print('Cloud & Cybersecurity  /  Carlow, Ireland\n');print('Try  help  or  open ShiftLab','quiet');
 body.onclick=()=>{if(!window.getSelection().toString())input.focus()};if(!mobile())input.focus();
 input.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();i=Math.max(0,Math.min(history.length,i+(e.key==='ArrowUp'?-1:1)));input.value=history[i]||''}};
 form.onsubmit=e=>{
  e.preventDefault();const s=input.value.trim();input.value='';if(!s)return;history.push(s);i=history.length;print('guest@cy-mun:~$ '+s,'prompt');
  const [cmd,...args]=s.toLowerCase().split(/\s+/),arg=args.join('').replace(/[-_]/g,'');
  const files={'experience.txt':'Red Hat · OpenShift CEE\nTechnical Support Engineering Intern · Jun–Dec 2026','about.txt':'Munther Elsarafandi · SETU Carlow\nCybercrime & IT Security · Class of 2027'};
  const key=names.find(k=>k===arg||apps[k][0].toLowerCase().replaceAll(' ','')===arg)||({soc:'soc',cyberglobe:'globe'})[arg];
  if(cmd==='help')print('whoami   pwd   date   ls [projects]   clear\ncat about.txt   cat experience.txt\nopen <app>   apps   exit\nUse ↑ and ↓ for history.');
  else if(cmd==='whoami')print('Munther Elsarafandi');
  else if(cmd==='pwd')print('/home/guest');
  else if(cmd==='date')print(new Date().toLocaleString());
  else if(cmd==='ls'&&!arg)print('projects/   about.txt   experience.txt   cv.pdf');
  else if(cmd==='apps'||cmd==='ls'&&/^projects\/?$/.test(arg))print(names.map(k=>apps[k][0]).join('   '));
  else if(cmd==='cat')print(Object.hasOwn(files,arg)?files[arg]:'File not found. Try ls.');
  else if(cmd==='open'&&typeof key==='string'){print('Opening '+apps[key][0]+'…');launch(key)}
  else if(cmd==='open'&&arg==='cv.pdf')launch('cv');
  else if(cmd==='exit')dismiss('terminal');
  else if(cmd==='clear')out.replaceChildren();
  else print('Unknown command or app. Type help.');
  body.scrollTop=body.scrollHeight
 };
}
const incidents=[
 ['Dublin',-6.26,53.35,'High','Unusual sign-in','Identity · 09:14 UTC · guest-42 · new device','Verify the sign-in with the user and review active sessions.'],
 ['Riyadh',46.72,24.63,'Medium','Workload restarting','OpenShift · 09:25 UTC · checkout · 7 restarts','Compare the latest deployment with the previous configuration.'],
 ['Singapore',103.85,1.29,'Low','Certificate expiry','TLS · 10:03 UTC · training.example · 12 days left','Confirm the service owner and schedule renewal.']
];
let pivot=0;
const states=incidents.map(()=>0);
function soc(body){
 const render=()=>{
 body.innerHTML='<div class="pad"><div class="row"><span class="micro">SECURITY OPERATIONS</span><span class="pill">SIMULATION</span></div><h2>Alert queue · '+states.filter(i=>i<2).length+' open</h2>'+incidents.map((_,j)=>{
 const i=(j+pivot)%3,[city,,,severity,title,ev,next]=incidents[i];
 return '<div class="case"><div class="row"><b>'+title+'</b><small>'+severity+' · '+city+'</small></div><p><code>'+ev+'</code></p><details><summary>Review next step</summary><p>'+next+'</p></details><div class="row"><select aria-label="'+city+' alert status" data-index="'+i+'">'+['New','Investigating','Resolved'].map((v,n)=>'<option '+(states[i]===n?'selected':'')+'>'+v+'</option>').join('')+'</select><button class="soft" data-region="'+i+'">Locate ↗</button></div></div>'}).join('')+'</div>';
 body.querySelectorAll('select').forEach(el=>el.onchange=()=>{states[el.dataset.index]=el.selectedIndex;notify(incidents[el.dataset.index][0]+' · '+el.value+' (simulation)');render()});
 body.querySelectorAll('[data-region]').forEach(btn=>btn.onclick=()=>{pivot=+btn.dataset.region;launch('globe')})
 };render();
}
function globe(body){
 body.innerHTML='<div class="pad"><div class="row"><div class="micro">CYBER GLOBE</div><span class="pill">SIMULATION</span></div><canvas aria-label="Globe with three training locations" style="display:block;width:100%;height:clamp(170px,35vh,360px);touch-action:none;cursor:grab"></canvas><div class="row">'+incidents.map(([city],j)=>'<button class="soft" data-city="'+j+'">'+city+'</button>').join('')+'</div><p class="row"><b id="event"></b><button class="primary" id="triage">Triage ↗</button></p><small>Practice events · Natural Earth boundaries</small></div>';
 const c=body.querySelector('canvas'),g=c.getContext('2d'),rad=Math.PI/180;
 const point=(x,y)=>[Math.cos(y*rad)*Math.sin(x*rad),Math.sin(y*rad),Math.cos(y*rad)*Math.cos(x*rad)];
 const rings=window.prismAtlas.flatMap(a=>a[2].map(r=>r[0].map(p=>point(...p))));
 let angle,tilt,start,lastPivot=-1,dots=[];
 function draw(){
  if(!c.isConnected||!c.clientWidth)return;
  const w=c.width=c.clientWidth*1.5,h=c.height=c.clientHeight*1.5,r=h*.445;
  const co=Math.cos(angle),si=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
  const project=([x,y,z])=>[w/2+r*(x*co-z*si),h/2-r*(y*ct-(z*co+x*si)*st),y*st+(z*co+x*si)*ct];
  g.beginPath();g.arc(w/2,h/2,r,0,2*Math.PI);g.fillStyle='#073044';g.shadowBlur=22;g.shadowColor='#099cab';g.fill();g.shadowBlur=0;g.strokeStyle='#4fe2d9';g.stroke();
  g.beginPath();for(const ring of rings){let pen=false;for(const p of ring){const [x,y,z]=project(p);if(z<0){pen=false;continue}if(pen)g.lineTo(x,y);else g.moveTo(x,y);pen=true}}
  g.strokeStyle='#52ccbd';g.lineWidth=1.2;g.stroke();
  dots=incidents.map(([city,x,y],j)=>{const [a,b,z]=project(point(x,y));if(z<0)return null;g.fillStyle=j===pivot?'#ffcd59':'#ff8480';g.beginPath();g.arc(a,b,j===pivot?9:6,0,Math.PI*2);g.fill();g.font='bold 17px Inter';g.fillText(city,a+12,b);return [a/1.5,b/1.5]});
 }
 function focus(j){lastPivot=pivot=j;angle=incidents[j][1]*rad;tilt=incidents[j][2]*rad;body.querySelector('#event').textContent=incidents[j][0]+' · '+incidents[j][4];draw()}
 body.querySelectorAll('[data-city]').forEach(btn=>btn.onclick=()=>focus(+btn.dataset.city));
 body.querySelector('#triage').onclick=()=>{launch('soc');soc(windows.get('soc').win.querySelector('.inner'))};
 c.onpointerdown=e=>{start=[e.offsetX,e.offsetY,angle,tilt];c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(!start||!e.buttons)return;angle=start[2]-(e.offsetX-start[0])*.009;tilt=Math.min(1.57,Math.max(-1.57,start[3]+(e.offsetY-start[1])*.009));draw()};
 c.onpointerup=e=>{if(start&&Math.hypot(start[0]-e.offsetX,start[1]-e.offsetY)<6)dots.forEach((p,j)=>{if(p&&Math.hypot(e.offsetX-p[0],e.offsetY-p[1])<17)focus(j)});start=null};
 const obs=new ResizeObserver(draw);obs.observe(c);focus(pivot);
 const timer=setInterval(()=>{if(!c.isConnected){clearInterval(timer);obs.disconnect()}else if(lastPivot!==pivot)focus(pivot)},200);
}
function settings(body){
 body.innerHTML='<div class="pad"><div class="micro">PERSONALIZE</div><h2>Desktop settings</h2>'+Object.keys(themes).map(t=>'<button class="choice '+(prefs.theme===t?'chosen':'')+'" data-theme="'+t+'"><span style="color:hsl('+themes[t][0]+' 90% 70%)">●</span> &nbsp; '+t+'</button>').join('')+'<button class="choice" data-pref="motion">Wallpaper motion · '+(prefs.motion?'On':'Off')+'</button><button class="choice" data-pref="sound">App sounds · '+(prefs.sound?'On':'Off')+'</button><p class="quiet">Settings stay in this browser.</p><button class="soft" id="gestures">Hand controls</button></div>';
 body.querySelectorAll('[data-theme]').forEach(btn=>btn.onclick=()=>{prefs.theme=btn.dataset.theme;save();settings(body)});
 body.querySelectorAll('[data-pref]').forEach(btn=>btn.onclick=()=>{let p=btn.dataset.pref;prefs[p]=!prefs[p];save();if(p==='sound')chime();settings(body)});
 $('gestures').onclick=()=>$('hand').click()
}
$('audio').onclick=()=>{prefs.sound=!prefs.sound;save();chime();if(windows.has('settings'))settings(windows.get('settings').win.querySelector('.inner'))};
function ready(){
 if($('boot').hidden)return;$('boot').hidden=true;
 if(!mobile()&&innerHeight>=580)launch('terminal');
 notify('Welcome to CY-MUN OS. Use the grid to open apps or select the hand icon to try gesture control.',false)
}
$('skip').onclick=ready;
document.addEventListener('keydown',e=>{if(['Enter','Escape'].includes(e.key)&&!$('boot').hidden){ready();return}if(e.key==='Escape'){closeMenus();window.stopGestures?.()}});
['Starting desktop simulation','Loading project files','Mounting applications','Welcome, guest'].forEach((line,i)=>setTimeout(()=>$('log').textContent+='[ OK ]  '+line+'\n',i*435));
resize();save();time();setInterval(time,10000);window.addEventListener('resize',resize);requestAnimationFrame(frame);setTimeout(ready,prefs.motion?2050:120)
