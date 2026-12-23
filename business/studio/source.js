import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import QR from 'qrcode';
import {unzipSync} from 'fflate';
const $=id=>document.getElementById(id),el=(tag,parent,txt)=>{let e=document.createElement(tag);if(parent)parent.append(e);if(txt!=null)e.textContent=txt;return e};
const demos={wrap:['Apex','Wrap studio','#24478c'],oakline:['Oakline','Wardrobe builder','#785130'],vow:['Vow & Vine','Wedding planner','#81505d'],kit:['Matchday','Team locker','#12654a'],larch:['Larch','Garden room','#345d4c'],glow:['Glowroom','Neon lab','#913466'],supper:['The Long Table','Dining room','#883824']};
let k=location.search.slice(1);if(!Object.hasOwn(demos,k))k='oakline';
const [brand,title,tone]=demos[k],C=$('controls'),bar=$('tools'),extra=$('extra'),media=$('media'),msg=t=>$('msg').textContent=t,hint=t=>$('hint').textContent=t;
document.body.style.setProperty('--a',tone);$('brand').textContent=brand+'  /  Studio 02';$('title').textContent=title;document.title=brand+' · '+title;
for(let [d,[name]] of Object.entries(demos)){let a=el('a',$('nav'),name);a.href='?'+d;if(k===d)a.className='active'}
$('back').href='../'+k+'/';$('reset').onclick=()=>location.reload();
let canvas=el('canvas',media),ctx,draw=()=>{},queued=false;
function refresh(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}}
function flat(){canvas.width=1200;canvas.height=806;ctx=canvas.getContext('2d')}
function button(label,fn,p=C,primary=false){let b=el('button',p,label);b.onclick=fn;if(primary)b.className='primary';return b}
function head(t){el('h3',C,t)}
const v=i=>$(i).value,n=i=>Number(v(i)),yes=i=>$(i).checked,money=a=>'€'+a.toLocaleString('en-IE',{maximumFractionDigits:2}),price=(a,b='Illustrative estimate')=>{$('price').textContent=a;el('small',$('price'),b)};
function field(id,label,value,type='text',min,max,step=1){
 const l=el('label',C),t=el('span',l,label),e=el(Array.isArray(type)?'select':'input',l);e.id=id;
 if(Array.isArray(type))type.forEach(x=>el('option',e,x));else e.type=type;
 if(min!=null){e.min=min;e.max=max;e.step=step}
 if(type==='checkbox')e.checked=value;else e.value=value;
 if(type==='range'){let o=el('output',t,' · '+e.value);e.addEventListener('input',()=>o.value=' · '+e.value)}
 if(type==='number')e.onchange=()=>{e.value=Math.min(max,Math.max(min,+e.value||min));refresh()};
 e.oninput=refresh;return e
}
const range=(i,l,x,a,b,s)=>field(i,l,x,'range',a,b,s),color=(i,l,x)=>field(i,l,x,'color'),check=(i,l,x=false)=>field(i,l,x,'checkbox'),choice=(i,l,a)=>field(i,l,a[0],a);
function area(id,s){let e=el('textarea',C);e.id=id;e.value=s;e.oninput=refresh;return e}
function upload(label,fn,accept='image/jpeg,image/png,image/webp'){
 const t=el('div',C,label),e=el('input',t);e.type='file';e.accept=accept;e.onchange=async()=>{let file=e.files[0];if(!file)return;try{msg('');if(file.size>10000000)throw Error();if(!accept.startsWith('image'))return await fn(file);let im=await createImageBitmap(file);let c=el('canvas'),s=Math.min(1,1800/Math.max(im.width,im.height));c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();fn(c);refresh()}catch{msg('Cannot open this file. Check its format and size (10 MB max).')}finally{e.value=''}}}
function save(data,name){let a=el('a');a.download=name;a.href=typeof data==='string'?data:URL.createObjectURL(data);a.click();if(a.href.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function report(s,name=k+'-plan.txt'){save(new Blob([s],{type:'text/plain;charset=utf-8'}),name)}
$('save').onclick=()=>{draw();let room=media.querySelector('.room');if(room){let out=el('canvas');out.width=1200;out.height=806;let g=out.getContext('2d');cover(g,room);g.drawImage(canvas,0,0,1200,806);save(out.toDataURL(),k+'.png')}else save(canvas.toDataURL(),k+'.png')};
function cover(c,img){let z=Math.max(1200/img.width,806/img.height);c.drawImage(img,(1200-img.width*z)/2,(806-img.height*z)/2,img.width*z,img.height*z)}
function point(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
let renderer,scene,camera,orbit,model,sun,ray=new T.Raycaster();
function setup(distance=6){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setSize(1350,906,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene=new T.Scene();camera=new T.PerspectiveCamera(39,1350/906,.025,150);
 orbit=new OrbitControls(camera,canvas);orbit.minDistance=.7;orbit.maxDistance=60;orbit.maxPolarAngle=Math.PI*.499;orbit.enablePan=false;
 orbit.addEventListener('change',()=>renderer.render(scene,camera));
 scene.add(new T.HemisphereLight(0xfffaf4,0xe6e1d8,1.8));sun=new T.DirectionalLight(0xfff0d7,2.4);sun.position.set(4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sun.shadow.normalBias=.018;scene.add(sun);
 view(25,distance);button('Rotate ↻',()=>view(35,distance),bar);button('Front',()=>view(0,distance,.05),bar);button('Side',()=>view(90,distance,.1),bar);button('Above',()=>view(0,distance,1.54),bar);
 hint('Drag to rotate · Pinch or scroll to zoom');
}
function view(angle,d,h=.29,y=k==='wrap'?.8:1.15){let a=angle*Math.PI/180;camera.position.set(d*Math.sin(a)*Math.cos(h),y+d*Math.sin(h),d*Math.cos(a)*Math.cos(h));orbit.target.set(0,y,0);orbit.update()}
function start(bg='#e8e8e2'){
 if(model){scene.remove(model);model.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()})}
 scene.background=bg?new T.Color(bg):null;model=new T.Group();scene.add(model)
}
function mesh(g,col,x,y,z,parent=model){let mat=new T.MeshStandardMaterial({color:col,roughness:.65}),m=new T.Mesh(g,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
function box(x,y,z,w,h,d,col,r=0,parent){return mesh(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),col,x,y,z,parent)}
function ball(x,y,z,w,h,d,col){let m=mesh(new T.SphereGeometry(1,28,18),col,x,y,z);m.scale.set(w,h,d);return m}
function disc(x,y,z,r,h,col){return mesh(new T.CylinderGeometry(r,r,h,40),col,x,y,z)}
function map(m,img){let t=new T.CanvasTexture(img);t.colorSpace=T.SRGBColorSpace;m.material.map=t;m.material.transparent=true;return m}
function decal(img,x,y,z,w,h){return map(mesh(new T.PlaneGeometry(w,h),'white',x,y,z),img)}
function printText(text,col,size=90){let c=el('canvas');c.width=640;c.height=180;let g=c.getContext('2d');g.fillStyle=col;g.textAlign='center';g.font='900 '+size+'px Arial';g.fillText(text,320,135,615);return c}
function end(){renderer.render(scene,camera)}
function pick(e){let [x,y]=point(e);ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera);return ray.intersectObjects(model.children,true)}
function drag(tag,move){let target;canvas.addEventListener('pointerdown',e=>{target=pick(e).find(i=>i.object.userData[tag]!=null)?.object;if(target){orbit.enabled=false;canvas.setPointerCapture(e.pointerId)}},true);
canvas.addEventListener('pointermove',e=>{if(target){pick(e);move(target,e);refresh()}});
for(let type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>{target=null;orbit.enabled=true})}

function oak(){
 setup(5.5);let room,levels=[.82,1.52,1.94],spec;
 choice('shape','Layout',['Straight','L corner','U walk-in']);range('w','Width · cm',260,160,360,5);range('h','Height · cm',235,200,280,5);color('wood','Finish','#b88b60');check('lit','Warm LED strips',true);
 head('Mechanisms');range('doors','Door angle',65,0,105);range('drawer','Drawer · cm',18,0,45);
 let shelf=range('shelf','Middle shelf · cm',152,103,170);shelf.addEventListener('input',()=>levels[1]=n('shelf')/100);
 head('Your room');upload('Room photograph',im=>room=im);button('Remove room',()=>{room=null;refresh()});range('lift','Vertical position',0,-100,100);
 button('Download measured plan',()=>{draw();let c=el('canvas');c.width=1400;c.height=1400;let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,1400,1400);g.fillStyle='#372c20';g.font='bold 45px Arial';g.fillText('OAKLINE  /  Dimension study',75,90);g.drawImage(canvas,90,120,1050,705);g.font='30px Arial';spec.forEach((s,i)=>g.fillText(s,75,885+i*56,1240));save(c.toDataURL(),'oakline-spec.png')},C,true);
 hint('Drag the centre shelves vertically · Rotate the cabinet or zoom to fit your room');
 drag('shelf',(m,e)=>{let p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-.28),new T.Vector3());if(!p)return;let i=m.userData.shelf;levels[i]=Math.max(i?levels[i-1]+.14:.62,Math.min(p.y-n('lift')/100,i<2?levels[i+1]-.14:n('h')/100-.09));shelf.min=Math.ceil((levels[0]+.14)*100);shelf.max=Math.floor((levels[2]-.14)*100);shelf.value=Math.round(levels[1]*100);shelf.parentElement.querySelector('output').value=' · '+shelf.value});
 draw=()=>{
 start(room?null:'#e6e2d9');if(room){if(media.firstChild===canvas||media.firstChild!==room){media.querySelector('canvas.room')?.remove();room.className='room';media.prepend(room)}}else media.querySelector('canvas.room')?.remove();
 model.position.y=n('lift')/100;let w=n('w')/100,h=n('h')/100,b=w/3,f=v('wood'),arms=$('shape').selectedIndex;
 levels[2]=Math.min(levels[2],h-.08);levels[1]=Math.min(levels[1],levels[2]-.14);levels[0]=Math.min(levels[0],levels[1]-.14);shelf.min=Math.ceil((levels[0]+.14)*100-.001);shelf.max=Math.floor((levels[2]-.14)*100+.001);shelf.value=Math.round(levels[1]*100);shelf.parentElement.querySelector('output').value=' · '+shelf.value;
 if(!room)box(0,-.045,0,16,.08,16,'#d7cfc2');
 box(0,h/2,-.29,w,h,.03,'#806146');
 for(let i=0;i<4;i++)box(-w/2+i*b,h/2,0,.035,h,.6,f);
 for(let y of [.04,h-.03])box(0,y,0,w,.06,.6,f);
 levels.forEach((y,i)=>{box(0,y,0,b,.045,.58,'#ecc997').userData.shelf=i});
 for(let i of [-1,1]){
 box(i*b,h-.35,0,b,.035,.56,f);box(i*b,h-.48,.02,b,.025,.025,'#c7c3ac');
 for(let j=-2;j<=2;j++)box(i*b+j*b/6,h-1,.02,.075,.94,.43,['#38444a','#d7c7ae','#ece6d8','#55504a','#737968'][j+2],.03);
 let g=new T.Group();model.add(g);g.position.set(i*w/2,0,.32);g.rotation.y=i*n('doors')*Math.PI/180;
 box(-i*b/2,h/2,0,b-.02,h-.04,.04,f,.01,g);box(-i*(b-.09),1,.035,.018,.34,.028,'#443424',0,g)
 }
 for(let i=0;i<2;i++){let z=i?n('drawer')/100:0;box(0,.19+i*.25,z,b-.06,.2,.52,'#674d38');box(0,.19+i*.25,z+.28,b-.04,.23,.04,f);box(0,.19+i*.25,z+.31,.22,.02,.02,'#302922')}
 for(let i of [-1,1].slice(0,arms)){let x=i*(w/2+.3);box(x,h/2,.9,.6,h,2.4,f);for(let j=0;j<3;j++){box(x-i*.31,h/2,.1+j*.8,.04,h-.05,.78,'#c8a47f');box(x-i*.35,1,.36+j*.8,.03,.35,.025,'#443424')}}
 if(yes('lit'))for(let i of [-1,0,1]){let m=box(i*b,h-.1,.22,b-.05,.023,.03,'#ffe7a2');m.material.emissive.set('#ffca69');let l=new T.PointLight(0xffcc88,.85,2);l.position.set(i*b,h-.2,.28);model.add(l)}
 let cost=Math.round((w+arms*2.4)*h*385+(yes('lit')?195:0));price(money(cost));
 spec=[v('shape')+' · '+n('w')+' W × '+n('h')+' H × 60 D cm · '+arms+' side runs of 240 cm','Back: '+n('w')+' × '+n('h')+' cm · 4 uprights: '+n('h')+' × 60 cm','3 centre shelves: nominal bay '+(w*100/3).toFixed(1)+' cm · 2 drawers · 2 hinged doors','Shelf heights (cm): '+levels.map(x=>Math.round(x*100)).join(' / '),'Finish '+f+' · LED '+(yes('lit')?'3 strips':'off')+' · '+arms*3+' side modules · '+money(cost),'Concept only. Check clearances and board thickness before cutting.'];end()
 }}
function apex(){
 setup(6.6);let logo,photo,mask,paint=false,overlay=el('canvas',media);overlay.width=1200;overlay.height=806;overlay.hidden=true;
 choice('car','Body',['Supercar','Sedan','SUV']);color('paint','Body','#ed522b');choice('coat','Finish',['Gloss','Satin','Matte']);check('stripe','Twin racing stripes',true);color('stripeCol','Stripe','#fff6da');color('rim','Wheels','#313336');color('cal','Brake calipers','#f64a23');range('tint','Glass tint %',60,0,95);check('night','Night lighting');
 upload('Door logo · PNG or JPEG',im=>logo=im);button('Remove logo',()=>{logo=null;refresh()});
 head('Photo repaint');el('p',C,'Paint over the body panels with your finger. Only body colour and exposure apply to photos.');
 upload('Your car',im=>{photo=im;mask=el('canvas');mask.width=1200;mask.height=806;overlay.hidden=false;canvas.hidden=true});range('brush','Brush size',48,6,150);check('erase','Eraser');
 button('Clear mask',()=>{mask?.getContext('2d').clearRect(0,0,1200,806);refresh()});button('3D car',()=>{photo=null;canvas.hidden=false;overlay.hidden=true;refresh()});
 function stroke(e){if(!paint)return;let r=overlay.getBoundingClientRect(),g=mask.getContext('2d');g.globalCompositeOperation=yes('erase')?'destination-out':'source-over';g.beginPath();g.arc((e.clientX-r.left)*1200/r.width,(e.clientY-r.top)*806/r.height,n('brush')/2,0,7);g.fill();refresh()}
 overlay.onpointerdown=e=>{overlay.setPointerCapture(e.pointerId);paint=true;stroke(e)};overlay.onpointermove=stroke;overlay.onlostpointercapture=()=>paint=false;
 const quote=el('a',C,'Prepare quote request ↗');quote.className='btn primary';el('p',C,'Opens your mail app. Attach your saved image if needed. No automatic sending.');
 $('save').onclick=()=>{draw();save((photo?overlay:canvas).toDataURL(),'apex.png')};
 draw=()=>{
 let i=$('car').selectedIndex,col=v('paint'),night=yes('night'),w=[4.5,4.6,4.75][i],h=[1.29,1.5,1.85][i],z=.96;
 let cost=[1850,1950,2250][i]+[0,190,240][$('coat').selectedIndex]+(yes('stripe')?140:0)+(logo?90:0);
 price(photo?'Photo study':money(cost));quote.href='mailto:hello@cy-mun.com?subject=Apex%20design%20enquiry&body='+encodeURIComponent(photo?'Photo repaint '+col:[v('car'),col,v('coat'),'Stripes '+(yes('stripe')?v('stripeCol'):'off'),'Logo '+!!logo,'Wheels '+v('rim'),'Calipers '+v('cal'),'Tint '+v('tint')+'%',money(cost)+' demo'].join('\n'));
 bar.hidden=!!photo;
 if(photo){let g=overlay.getContext('2d');g.filter=night?'brightness(.55)':'none';cover(g,photo);g.filter='none';let m=mask.getContext('2d');m.globalCompositeOperation='source-in';m.fillStyle=col;m.fillRect(0,0,1200,806);g.globalCompositeOperation='color';g.drawImage(mask,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=.28;g.drawImage(mask,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';return}
 start(night?'#141c30':'#dadfe2');sun.intensity=night?.5:2.6;scene.children[0].intensity=night?.5:1.75;
 box(0,-.06,0,40,.1,40,night?'#252839':'#c6cbcc');
 let body=box(0,.62,0,w,.77,1.87,col,.24);body.material.roughness=[.12,.46,.98][$('coat').selectedIndex];body.material.metalness=.24;
 let glass=new T.Color('#bfe0ef').multiplyScalar(1-n('tint')/100);
 let roof=[1.58,2,2.7][i],offset=i===2?-.37:-.18;
 let shape=new T.Shape();shape.moveTo(-1.78,.92);shape.lineTo(offset-roof/2,h);shape.lineTo(offset+roof/2,h);shape.lineTo(1.54,.92);shape.closePath();
 mesh(new T.ExtrudeGeometry(shape,{depth:1.54,bevelSize:.04,bevelThickness:.05,bevelSegments:3}),glass,0,0,-.77);
 box(offset,h+.04,0,roof+.1,.085,1.66,col,.04);
 for(let s of [-1,1]){
 box(-.3,(h+.94)/2,.83*s,.075,h-.9,.04,col);
 box(.93,1,.99*s,.25,.13,.25,col,.06);
 for(let x of [-1.46,1.46]){
 let r=i===2?.47:.414;
 function wheel(rad,d,t,c){let m=disc(x,r,s*t,rad,d,c);m.rotation.x=Math.PI/2;return m}
 wheel(r,.25,.91,'#16171a');wheel(r*.77,.04,1.045,v('rim'));wheel(r*.63,.04,1.072,'#838687');box(x+.155,r,s*1.1,.09,.26,.04,v('cal'),.02);
 for(let a=0;a<5;a++)box(x,r,s*1.13,.036,r*1.46,.035,v('rim')).rotation.z=a*Math.PI/5;wheel(.08,.045,1.15,'#272b31')
 }
 let lamp=box(w/2,.77,s*.58,.06,.105,.48,'#ecfbff',.02);lamp.material.emissive.set(night?'#ffffff':'#696965');box(-w/2,.7,s*.57,.04,.12,.52,'#d92722');
 if(yes('stripe')){box(offset,h+.089,.14*s,roof,.008,.18,v('stripeCol'));box(1.8,1.01,.14*s,.8,.012,.18,v('stripeCol'))}
 if(logo)decal(logo,0,.64,s*.95,.94,.5).rotation.y=s<0?Math.PI:0;
 }
 box(w/2,.51,0,.075,.23,.93,'#181d20',.035);if(!i)box(-2,1.11,0,.4,.06,2,col);
 end()
 };button('Rear',()=>view(-90,6.6),bar)
}
function kit(){
 setup(3.35);view(15,3.35,.04,1);let logo;
 choice('sport','Sport',['Football','GAA','Esports']);color('jersey','Jersey','#135c50');color('trim','Trim','#ffeab4');color('short','Shorts','#172a38');color('sock','Socks','#eee6d4');
 field('sponsor','Sponsor','NORTH');upload('Sponsor logo',im=>logo=im);button('Use sponsor text',()=>{logo=null;refresh()});
 head('Squad · name, number, size');let list=area('roster','Murphy, 10, M\nKelly, 9, S\nWalsh, 4, L');let who=field('who','Player','',[]);
 function roster(){let seen=new Set(),rows=list.value.trim().split('\n').map(l=>l.split(/[,;\t]/).map(s=>s.trim()));if(rows.length>60||rows.some(([name,no,size])=>!name||!/^\d{1,2}$/.test(no)||!size||seen.has(+no)||!seen.add(+no))){msg('Use 1–60 rows with name, unique number (0–99) and size.');return []}msg('');return rows}
 function sync(){who.replaceChildren();roster().forEach(([name,no],i)=>{el('option',who,no+' · '+name).value=i})}
 list.addEventListener('input',sync);sync();button('Back',()=>view(180,3.35,.04,1),bar);
 draw=()=>{
 start('#d8dfd9');let rows=roster(),[name,no]=rows[n('who')]||['',''];let a=v('jersey'),b=v('trim'),skin='#925c44',game=v('sport')==='Esports';
 price(money(rows.length*(rows.length>=20?32:rows.length>=10?36:42)),rows.length+' kits · sample');
 disc(0,-.015,0,.78,.035,'#c7cfc9');ball(0,1.81,0,.117,.15,.123,skin);ball(0,1.89,-.026,.127,.097,.128,'#231e1d');disc(0,1.65,0,.078,.16,skin);
 for(let s of [-1,1]){
 ball(.046*s,1.82,.112,.011,.008,.008,'#201915');
 box(.139*s,.075,.05,.17,.13,.32,'#252828',.055);
 disc(.139*s,.36,0,.075,.48,v('sock'));disc(.139*s,.57,0,.08,.04,b);
 disc(.139*s,.685,0,.082,.2,skin);
 box(.129*s,.89,0,.245,game?.5:.34,.28,v('short'),.045);
 box(.25*s,.91,0,.015,.26,.23,b);
 box(.356*s,1.12,0,.122,.52,.145,skin,.05).rotation.z=s*.16;
 ball(.405*s,.84,.008,.06,.105,.068,skin);
 box(.294*s,1.444,0,.194,.35,.245,a,.06).rotation.z=s*.36;
 box(.342*s,1.305,0,.189,.044,.247,b,.01).rotation.z=s*.36;
 }
 box(0,1.316,0,.515,.62,.32,a,.085);disc(0,1.622,0,.113,.025,b);
 if(v('sport')==='GAA')box(0,1.43,0,.52,.108,.325,b,.02);
 if(game)for(let s of [-1,1])box(s*.11,1.458,.164,.25,.049,.008,b).rotation.z=s*.52;
 decal(logo||printText(v('sponsor'),b,108),0,1.32,.168,.407,logo?.17:.11);
 decal(printText(name.toUpperCase(),b,105),0,1.505,-.165,.4,.1).rotation.y=Math.PI;
 decal(printText(no,b,156),0,1.292,-.17,.82,.285).rotation.y=Math.PI;end()
 };
 button('Team catalogue · Print / PDF',()=>{
 let rows=roster();if(!rows.length)return;let old=v('who');extra.replaceChildren();
 rows.forEach(([name,no,size],i)=>{who.value=i;let card=el('div',extra);card.className='card sheet';el('h2',card,brand+' / '+v('sport')+' · '+name+' #'+no+' · '+size);
 for(let a of [0,180]){view(a,3.3,.04,1);draw();let pic=el('canvas',card);pic.width=420;pic.height=600;pic.style.width='48%';pic.getContext('2d').drawImage(canvas,360,0,630,906,0,0,420,600)}
 });who.value=old;view(15,3.35,.04,1);draw();document.body.classList.add('catalog');window.onafterprint=()=>{document.body.classList.remove('catalog');extra.replaceChildren()};window.print()
 },C,true)
}
function larch(){
 setup(8);let items=[],selected=-1,inside=false,yaw=0,pos=new T.Vector3(),last;
 choice('purpose','Use',['Office','Gym','Gaming']);range('width','Width · m',4,3,7,.5);range('depth','Depth · m',3,2.5,6,.5);color('wall','Walls','#e9dfc9');color('floor','Floorboards','#b78e64');choice('glass','Window',['Wide','Narrow','None']);range('time','Sun · hour',14,7,19);head('Furniture · drag in plan');
 function preset(){items=[['Desk','Chair','Shelf'],['Bench','Weights'],['Desk','Chair','Screen']][$('purpose').selectedIndex].map((name,i)=>({name,x:i===2?1:0,z:i===0?-.75:.14}));selected=-1}
 preset();$('purpose').onchange=preset;
 const prices={Desk:320,Chair:150,Shelf:210,Bench:280,Weights:180,Screen:450};
 for(let name of Object.keys(prices))button('+ '+name,()=>{items.push({name,x:0,z:0});selected=items.length-1;refresh()});
 button('Remove selected',()=>{if(selected>=0)items.splice(selected,1);selected=-1;refresh()});let cost=el('p',C);
 function look(){camera.position.copy(pos);camera.lookAt(pos.x+Math.sin(yaw),1.25,pos.z-Math.cos(yaw));end()}
 function move(s){pos.x=T.MathUtils.clamp(pos.x+s*Math.sin(yaw),-.5*n('width')+.2,.5*n('width')-.2);pos.z=T.MathUtils.clamp(pos.z-s*Math.cos(yaw),-.5*n('depth')+.2,.5*n('depth')-.2);look()}
 function enter(){inside=true;orbit.enabled=false;pos.set(0,1.58,n('depth')/2-.23);yaw=0;draw()}
 bar.replaceChildren();button('Walk in',enter,bar,true);for(let [label,fn] of [['↶',()=>yaw-=.32],['Forward',()=>move(.32)],['Back',()=>move(-.32)],['↷',()=>yaw+=.32]])button(label,()=>{if(!inside)enter();fn();look()},bar);
 function outside(top){inside=false;orbit.enabled=true;view(top?0:26,Math.max(8,n('width')*1.65),top?1.56:.52);draw()}
 button('Plan',()=>outside(true),bar);button('Orbit',()=>outside(false),bar);
 hint('Plan: drag furniture to move it. Walk in: use arrows or drag to look around.');
 canvas.addEventListener('pointerdown',e=>{if(inside){last=e.clientX;canvas.setPointerCapture(e.pointerId)}else selected=pick(e).find(p=>p.object.userData.item!=null)?.object.userData.item??-1});
 canvas.addEventListener('pointermove',e=>{if(inside&&last!=null){yaw+=(last-e.clientX)/150;last=e.clientX;look()}});canvas.addEventListener('lostpointercapture',()=>last=null);
 drag('item',m=>{if(inside)return;let p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());if(p&&items[m.userData.item])Object.assign(items[m.userData.item],{x:p.x,z:p.z})});
 canvas.addEventListener('pointerup',()=>{if(inside)orbit.enabled=false});canvas.addEventListener('lostpointercapture',()=>{if(inside)orbit.enabled=false});
 draw=()=>{
 start('#e3ebe5');let w=n('width'),d=n('depth'),t=(n('time')-7)/12*Math.PI,win=[w*.66,w*.33,0][$('glass').selectedIndex];sun.position.set(6*Math.cos(t),.4+5*Math.sin(t),-5);sun.intensity=3*Math.sin(t)+.25;
 box(0,-.15,0,40,.1,40,'#8eaa7a');for(let i=0;i<20;i++)box((i-9.5)*w/20,-.044,0,w/20-.005,.085,d,v('floor'));
 for(let s of [-1,1]){box(s*w/2,1.28,0,.1,2.56,d,v('wall'));box(s*(win+w)/4,1.28,-d/2,(w-win)/2,2.56,.12,v('wall'))}
 box(0,.39,-d/2,w,.78,.12,v('wall'));box(0,2.4,-d/2,w,.32,.12,v('wall'));if(win)box(0,.8,-d/2,win,.055,.28,v('floor'));
 if(inside){box(0,2.61,0,w,.1,d,'#fffaf1');box(0,1.28,d/2,w,2.56,.1,v('wall'));box(0,1.04,d/2-.07,.9,2.08,.06,v('floor'))}
 items.forEach((it,i)=>{let {name}=it;it.x=T.MathUtils.clamp(it.x,-w/2+.77,w/2-.77);it.z=T.MathUtils.clamp(it.z,-d/2+.42,d/2-.42);
 const part=(x,y,z,a,b,c,col='#30393c')=>{let m=box(it.x+x,y,it.z+z,a,b,c,col,.015);m.userData.item=i;if(i===selected&&!inside)m.material.emissive.set('#26463a')};
 if(name==='Desk'||name==='Bench'){let h=name==='Desk'?.75:.46;part(0,h,0,1.4,.08,.65,name==='Desk'?'#906141':'#373b42');for(let s of [-1,1])part(s*.59,h/2,0,.07,h,.57)}
 if(name==='Chair'){part(0,.45,0,.5,.13,.5);part(0,.73,.23,.5,.62,.075);part(0,.2,0,.15,.4,.15)}
 if(name==='Screen'){part(0,1.14,0,.95,.54,.07,'#3b4ea2');part(0,.86,0,.08,.25,.08)}
 if(name==='Shelf'){for(let j=0;j<5;j++)part(0,.14+j*.38,0,1,.045,.36,v('floor'));for(let s of [-1,1])part(s*.48,.86,0,.04,1.72,.38)}
 if(name==='Weights'){part(0,.2,0,1.4,.06,.06);for(let s of [-1,1])part(s*.53,.2,0,.16,.4,.4)}
 });
 let mat=w*d*610+Math.round(win*260),lab=w*d*230,fit=items.reduce((a,i)=>a+prices[i.name],0);price(money(mat+lab+fit));cost.textContent='Materials '+money(mat)+' · Installation '+money(lab)+' · Furniture '+money(fit)+'. Sun position is illustrative.';if(inside)move(0);else end()
 }}

function glow(){
 flat();for(const f of ['Noto Naskh Arabic','Noto Sans Arabic'])document.fonts.load('150px "'+f+'"','ليالي').then(refresh);let wall,logo,rec,t=0,last=0;
 field('sign','Sign text','ليالي');choice('face','Typeface',['Arabic · Naskh','Arabic · Sans','Latin script','Block']);choice('effect','Lighting',['RGB cycle','Pulse','Steady','Flicker']);color('ink','Fixed colour','#ff588d');range('power','Brightness %',90,0,100);range('size','Scale %',72,20,95);range('height','Position %',32,10,90);
 upload('Logo · transparent PNG works best',im=>{let g=im.getContext('2d'),d=g.getImageData(0,0,im.width,im.height);for(let i=0;i<d.data.length;i+=4)if(d.data[i]+d.data[i+1]+d.data[i+2]>720)d.data[i+3]=0;g.putImageData(d,0,0);logo=im});
 button('Use text',()=>{logo=null;refresh()});upload('Shopfront photograph',im=>wall=im);button('Sample storefront',()=>{wall=null;refresh()});
 let layer=el('canvas');layer.width=1200;layer.height=806;let g=layer.getContext('2d');
 draw=()=>{
 let c=ctx;c.fillStyle='#13131b';c.fillRect(0,0,1200,806);
 if(wall)cover(c,wall);else{
 for(let i=0;i<64;i++){c.fillStyle=i%2?'#24232d':'#2d2b37';c.fillRect(i*19,0,18,806)}
 for(let j=0;j<3;j++){let x=54+j*370,gr=c.createLinearGradient(x,480,x+300,780);gr.addColorStop(0,'#705441');gr.addColorStop(1,'#141521');c.fillStyle=gr;c.fillRect(x,460,350,346);c.fillStyle='#f9c387';c.fillRect(x+102,504,145,5);c.fillStyle='#15141b';c.fillRect(x+170,460,9,346);c.fillRect(x,675,350,10)}
 c.fillStyle='#100f17';c.fillRect(0,411,1200,31)}
 let w=n('size')*12,y=n('height')*8.06,e=v('effect'),col=e==='RGB cycle'?'hsl('+t*72+' 100% 63%)':v('ink');
 g.clearRect(0,0,1200,806);g.fillStyle=col;
 if(logo){let z=Math.min(w/logo.width,310/logo.height);g.drawImage(logo,600-logo.width*z/2,y-logo.height*z/2,logo.width*z,logo.height*z);g.globalCompositeOperation='source-in';g.fillRect(0,0,1200,806);g.globalCompositeOperation='source-over'}
 else{let font=['"Noto Naskh Arabic", "Traditional Arabic",serif','"Noto Sans Arabic",Tahoma,Arial,sans-serif','cursive','Impact,sans-serif'][$('face').selectedIndex];g.font='150px '+font;g.textAlign='center';g.textBaseline='middle';g.direction=/[ء-ي]/.test(v('sign'))?'rtl':'ltr';g.fillText(v('sign'),600,y,w)}
 c.save();c.globalAlpha=n('power')/100*(e==='Pulse'?.58+.42*Math.cos(t*3):e==='Flicker'&&Math.sin(t*21)>.88?.12:1);c.shadowColor=col;for(let b of [65,23,7]){c.shadowBlur=b;c.drawImage(layer,0,0)}c.restore();if(!last||!$('price').textContent||$('price').dataset.key!==v('sign')+v('size')+!!logo){$('price').dataset.key=v('sign')+v('size')+!!logo;price(money(140+n('size')*2+(logo?80:10*v('sign').trim().length)))}
 };
 function animate(ms){if(ms-last>48&&v('effect')!=='Steady'){last=ms;t=ms/1000;draw()}requestAnimationFrame(animate)}requestAnimationFrame(animate);
 hint('Your own photo stays on this device. Choose Steady for a still sign.');
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)$('effect').value='Steady';
 let record=button('Export 5s video',()=>{try{let stream=canvas.captureStream(24),chunks=[];rec=new MediaRecorder(stream);rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{stream.getTracks().forEach(x=>x.stop());save(new Blob(chunks,{type:rec.mimeType}),'glow.'+(rec.mimeType.includes('mp4')?'mp4':'webm'));record.disabled=false;record.textContent='Export 5s video'};rec.start();record.disabled=true;record.textContent='Recording…';let tick=setInterval(draw,75);setTimeout(()=>{clearInterval(tick);rec.stop()},5000)}catch{msg('Video is unavailable in this browser. Use Save image.')}},bar,true)
}
function qr(parent,value){let c=el('canvas',parent);c.className='qr';QR.toCanvas(c,value,{width:440,margin:4,errorCorrectionLevel:'M'});return c}
function card(parent=extra){let a=el('div',parent);a.className='card';return a}
function invitation(){
 let [id,title,date,place]=JSON.parse(decodeURIComponent(location.hash.slice(1)));if(!/^[a-f0-9-]{36}$/.test(id))throw Error();
 document.querySelector('.intro').remove();document.querySelector('.studio').remove();let c=card(document.querySelector('main'));el('small',c,'Vow & Vine · Personal invitation');el('h1',c,String(title));el('p',c,date+' · '+place);el('p',c,'Choose a response and return the downloaded file to your host. This page sends nothing.');
 for(let state of ['Attending','Declined'])button(state,()=>report(JSON.stringify({id,state}),'reply-'+id+'.json'),c,true)
}
async function spreadsheet(f){
 if(!/\.xlsx$/i.test(f.name))return (await f.text()).replace(/^\uFEFF/,'').split(/\r?\n/).map(x=>x.split(/[,;\t]/));
 let total=0;let files=unzipSync(new Uint8Array(await f.arrayBuffer()),{filter:x=>{if(!/^xl\/(sharedStrings|worksheets\/sheet1)\.xml$/.test(x.name))return false;if((total+=x.originalSize)>6000000)throw Error();return true}});
 function xml(key,tag){let buf=files['xl/'+key+'.xml'];if(!buf)return [];return Array.from(new DOMParser().parseFromString(new TextDecoder().decode(buf),'application/xml').getElementsByTagName(tag))}
 let strs=xml('sharedStrings','si').map(x=>x.textContent);
 return xml('worksheets/sheet1','row').map(row=>{let r=[];for(let cell of row.getElementsByTagName('c')){let i='AB'.indexOf((cell.getAttribute('r')||'').replace(/\d/g,''));if(i<0)continue;let x=cell.textContent;r[i]=cell.getAttribute('t')==='s'?strs[+x]:x}return r})
}
function vow(){
 setup(25);view(12,25,.94,0);
 let guests=[],cards,summary,layout,amount,rows=[],inv,select,states=['Pending','Attending','Declined'];
 field('event','Celebration','Noor & Adam');field('date','Date','','date');field('venue','Venue','The Garden Hall');choice('shape','Hall',['Rectangle','L shape','Square']);range('w','Width · m',16,10,26);range('d','Length · m',14,10,24);check('stage','Couple’s stage',true);check('dance','Dance floor',true);check('food','Buffet',true);color('accent','Linens','#a76a74');choice('flower','Centrepiece',['Flowers','Candles','Minimal']);choice('per','Chairs per table',['8','6','10','12']);
 head('Guest groups');el('p',C,'One guest per line: Name, Group. Import a first sheet with Name and Group in columns A and B. Up to 160 guests. Applying replaces the list. Keep names unchanged to retain replies.');
 let list=area('names','Ava, Family\nLiam, Family\nEli, Friends\nMia, Friends\nJames, Friends\nRana, Friends\nNoor, Family\nMaya, Family\nHana, Family\nJoe, Family\nNina, Friends\nAdam, Friends');
 upload('Import names for review',async f=>{let data=(await spreadsheet(f)).filter(r=>r[0]&&!/^name$/i.test(r[0]));if(!data.length||data.length>160)throw Error();list.value=data.map(r=>[r[0],r[1]||'Guests'].join(', ')).join('\n');msg('Review names and click Apply list.')},'.xlsx,.csv,.tsv');
 function apply(){
 let lines=list.value.split('\n').filter(x=>x.trim());if(!lines.length||lines.length>160)return msg('Enter 1–160 guests.');
 let old=guests.slice();guests=lines.map(l=>{let [name,g]=l.split(',').map(x=>x.trim()),i=old.findIndex(x=>x.name===name&&x.g===(g||'Guests'));return i<0?{name,g:g||'Guests',state:'Pending',id:crypto.randomUUID()}:old.splice(i,1)[0]});msg('');rebuild()
 }
 button('Apply list & group tables',apply,C,true);head('RSVP · manual tracker');select=field('guest','Guest','',[]);let state=choice('state','Response',states);
 select.onchange=()=>{state.value=guests[n('guest')].state;extra.replaceChildren()};state.onchange=()=>{guests[n('guest')].state=state.value;refresh()};
 function rebuild(){select.replaceChildren();guests.forEach((g,i)=>el('option',select,g.name+' · '+g.g).value=i);select.onchange();refresh()}
 button('Create guest invitation',()=>{
 let guest=guests[n('guest')];extra.replaceChildren();let c=card();el('h2',c,v('event'));el('p',c,'For '+guest.name+' · '+v('date')+' · '+v('venue'));
 let url=location.href.split('#')[0]+'#'+encodeURIComponent(JSON.stringify([guest.id,Array.from(v('event')).slice(0,50).join(''),v('date'),Array.from(v('venue')).slice(0,70).join('')]));let code=qr(c,url);let link=el('a',c,'Open response page ↗');link.href=url;link.target='_blank';link.rel='noopener';el('p',c,'Scan to download a reply. Return it to the host manually. QR includes event details and a guest ID, not names from the guest list.');
 button('Save QR',()=>save(code.toDataURL(),'invitation.png'),c);button('Print invitation',()=>{document.body.classList.add('catalog');window.onafterprint=()=>document.body.classList.remove('catalog');window.print()},c);c.scrollIntoView({block:'center'})
 });
 upload('Import returned RSVP',async f=>{let a=JSON.parse(await f.text()),g=guests.find(x=>x.id===a.id);if(!g||!states.includes(a.state))throw Error();g.state=a.state;rebuild();msg('Imported for '+g.name+' · '+g.state)},'.json');
 button('Save guest list + IDs',()=>report(JSON.stringify(guests),'private-guests.json'));
 upload('Restore saved list',async f=>{let a=JSON.parse(await f.text());if(!Array.isArray(a)||!a.length||a.length>160||a.some(x=>!states.includes(x.state)||typeof x.name!=='string'||typeof x.g!=='string'||!(/^[a-f0-9-]{36}$/.test(x.id))))throw Error();guests=a;list.value=a.map(g=>g.name+', '+g.g).join('\n');rebuild()},'.json');
 el('p',C,'Save the private list before leaving. Restore it to match later replies. No server sync.');summary=el('p',C);
 head('Budget · EUR');let costs={Venue:2600,Catering:65,Flowers:450,Music:750,Photo:1250,Clothing:850,Transport:300,Cake:280,Other:0,Reserve:10};
 for(let [key,x] of Object.entries(costs))field(key,key==='Catering'?'Food / guest':key==='Reserve'?'Contingency %':key,x,'number',0,key==='Reserve'?100:100000);
 amount=el('p',C);button('Download seating & budget',()=>{draw();report(v('event')+'\n'+summary.textContent+'\n'+layout.textContent+'\n'+Object.keys(costs).map(x=>x+' '+v(x)).join('\n')+'\n'+amount.textContent+'\n'+guests.map(g=>g.name+' · '+g.state).join('\n'))});layout=el('p',C);layout.style.whiteSpace='pre-line';apply();
 draw=()=>{
 start('#e7e5df');let w=n('w'),d=v('shape')==='Square'?w:n('d'),L=v('shape')==='L shape',col=v('accent'),per=n('per');$('d').disabled=v('shape')==='Square';
 box(-w*.16,-.09,0,w*.68,.18,d,'#d7c6ad');box(.34*w,-.09,L?-d*.175:0,w*.32,.18,L?d*.65:d,'#d7c6ad');
 box(0,.65,-d/2,w,1.3,.12,'#fcf3dc');box(-w/2,.65,0,.1,1.3,d,'#fcf3dc');
 if(yes('stage')){box(0,.18,-d/2+1,5,.36,2,col);for(let x of [-.65,.65])box(x,.82,-d/2+.94,.85,.98,.72,'#fff8e4',.1)}
 if(yes('dance'))for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(i-1.5,.025,j-1.5,1,.05,1,(i+j)%2?'#fff5dc':'#c6a778');
 if(yes('food'))box(w/2-.65,.48,-d/2+2.6,.95,.96,4.6,'#fff5de');
 let groups=new Map();for(let g of guests.filter(g=>g.state!=='Declined')){if(!groups.has(g.g))groups.set(g.g,[]);groups.get(g.g).push(g)}
 rows=[];for(let a of [...groups.values()].sort((a,b)=>b.length-a.length)){while(a.length){let r=rows.find(r=>per-r.length>=Math.min(per,a.length));if(!r){r=[];rows.push(r)}r.push(...a.splice(0,per-r.length))}}
 let slots=[];for(let z=-d/2+1.6;z<=d/2-1.5;z+=3.2)for(let x=-w/2+1.6;x<=w/2-1.5;x+=3.2){if((L&&x+1.5>w*.18&&z+1.5>d*.15)||(yes('stage')&&Math.abs(x)<4&&z< -d/2+3.5)||(yes('food')&&x>w/2-2.7&&z< -d/2+6.5)||(yes('dance')&&Math.abs(x)<3.5&&Math.abs(z)<3.5))continue;slots.push([x,z])}
 slots.sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]));
 if(slots.length>1&&rows.length===2){let i=slots.findIndex(a=>a[0]*slots[0][0]<0);if(i>1)slots.splice(1,0,slots.splice(i,1)[0])}
 rows.slice(0,slots.length).forEach((row,i)=>{let [x,z]=slots[i];disc(x,.64,z,.92,.16,'#fff8eb');disc(x,.34,z,.26,.68,col);for(let j=0;j<per;j++){let a=j*Math.PI*2/per;disc(x+Math.cos(a)*1.24,.32,z+Math.sin(a)*1.24,.22,.58,j<row.length?col:'#dddbce')}
 if(v('flower')==='Flowers')ball(x,.92,z,.27,.25,.27,col);if(v('flower')==='Candles')disc(x,.98,z,.11,.52,'#ffc94b');
 decal(printText(String(i+1),'#302420',160),x,1.25,z+.34,2.4,.74).rotation.x=-Math.PI/2});
 let count=rows.flat().length,food=count*n('Catering'),total=Object.keys(costs).filter(x=>!['Catering','Reserve'].includes(x)).reduce((a,x)=>a+n(x),food);
 summary.textContent=states.map(s=>s+' '+guests.filter(g=>g.state===s).length).join(' · ');
 amount.textContent='Food '+money(food)+' · Before reserve '+money(total)+' · Total '+money(total*(1+n('Reserve')/100));
 price(money(total*(1+n('Reserve')/100)),count+' guests including pending · '+rows.length+' tables');
 hint((rows.length>slots.length?'Not enough space: '+(rows.length-slots.length)+' tables unplaced. Enlarge the hall. ':'')+'Drag to orbit · Scroll to zoom · Planning concept only');
 layout.textContent=rows.map((r,i)=>(i<slots.length?'Table ':'Unplaced ')+(i+1)+' · '+r.map(x=>x.name).join(', ')).join('\n');end()
 }}

function supper(){
 flat();let tables=[2,4,4,6,2,4,6,8,2],table=1,orders=[],log=[],lines,desk;
 let menu=[['Harvest bowl',14,'1546069901-ba9599a7e63c'],['Roast chicken',22,'1476224203421-9ac39bcb3327'],['Curry plate',19,'1546833999-b9f581a1996d']];
 let date=field('date','Date',new Date().toLocaleDateString('sv-SE'),'date');date.min=date.value;choice('time','Sitting',['17:00','19:00','21:00']);let count=field('party','Party',2,'number',1,8);field('name','Booking name','');let diner=field('person','Order for','',[]);
 function sync(){let old=diner.value;diner.replaceChildren();for(let j=1;j<=Math.min(8,n('party'));j++)el('option',diner,'Guest '+j).value=j;if(+old<=n('party')&&old)diner.value=old}
 count.addEventListener('input',sync);sync();
 head('Choose extras, then tap a dish');check('sauce','Extra sauce · €1');check('fries','Side fries · €4');field('note','Order note','');let dishes=el('div',C);dishes.className='menu';
 menu.forEach(([dish,p,img])=>{let b=button('',()=>{if(!n('person'))return;orders.push({person:n('person'),dish:dish+(yes('sauce')?' + sauce':'')+(yes('fries')?' + fries':'')+' '+v('note'),cost:p+Number(yes('sauce'))+4*yes('fries')});refresh()},dishes);let pic=el('img',b);pic.src=img+'.jpg';pic.alt=dish;el('span',b,dish+' '+money(p))});
 lines=el('div',C);function busy(i){return log.some(x=>x.date===date.value&&x.time===v('time')&&x.table===i&&x.state!=='Cancelled')}
 button('Book in demo',()=>{if(!date.value||!date.validity.valid||!count.validity.valid||!n('party')||!v('name').trim()||busy(table)||n('party')>tables[table]||orders.some(x=>x.person>n('party')))return msg('Check name, date, table capacity and guest numbers.');
 log.push({name:v('name'),table,date:v('date'),time:v('time'),party:n('party'),orders,state:'Booked'});orders=[];$('name').value='';msg('Saved for this session only. No real booking.');refresh()},C,true);
 head('Session dashboard');desk=el('div',C);el('p',C,'Demo only. Reloading clears all records. No venue or customer is contacted.');
 button('Menu QR',()=>{extra.replaceChildren();let c=card();el('h3',c,'The Long Table · Menu');let code=qr(c,location.href.split('#')[0]);button('Download QR',()=>save(code.toDataURL(),'menu.png'),c);c.scrollIntoView({block:'center'})},bar);
 let coords=i=>[240+(i%3)*360,165+Math.floor(i/3)*231];canvas.onclick=e=>{let [x,y]=point(e);tables.forEach((s,i)=>{let [a,b]=coords(i);if(Math.abs(a-x*1200)<134&&Math.abs(b-y*806)<100){table=i;msg('');refresh()}})};
 hint('Tap a table · Green selected · Grey unavailable · Local demonstration');
 draw=()=>{
 let c=ctx;c.fillStyle='#e7dacc';c.fillRect(0,0,1200,806);c.textAlign='center';tables.forEach((cap,i)=>{let [x,y]=coords(i);c.fillStyle=busy(i)||cap<n('party')?'#8f8980':i===table?'#21574c':'#fffaf3';
 for(let j=0;j<cap;j++){let a=Math.PI*2*j/cap;c.beginPath();c.arc(x+Math.sin(a)*114,y+Math.cos(a)*87,17,0,7);c.fill()}
 c.beginPath();c.roundRect(x-95,y-67,190,134,38);c.fill();c.fillStyle=i===table||busy(i)||cap<n('party')?'white':'#5f3323';c.font='bold 34px Arial';c.fillText('T '+(i+1),x,y-6);c.font='22px Arial';c.fillText(busy(i)?'Booked':cap+' seats',x,y+32)});
 price(money(orders.reduce((s,x)=>s+x.cost,0)),'Table '+(table+1)+' · '+tables[table]+' seats');lines.replaceChildren();
 for(let i=1;i<=8;i++){let items=orders.filter(x=>x.person===i);if(!items.length)continue;el('h3',lines,'Guest '+i+' · '+money(items.reduce((s,x)=>s+x.cost,0)));for(let x of items){let row=el('div',lines,x.dish+' '+money(x.cost));row.className='row';button('Remove',()=>{orders.splice(orders.indexOf(x),1);refresh()},row)}}
 desk.replaceChildren();if(!log.length)el('p',desk,'No bookings yet.');
 log.forEach(x=>{let a=el('div',desk,x.name+' · T'+(x.table+1)+' · '+x.date+' '+x.time+' · '+x.party+' guests');a.className='row';let s=el('select',a);for(let st of ['Booked','Preparing','Served','Cancelled'])el('option',s,st);s.value=x.state;s.onchange=()=>{if(x.state==='Cancelled'&&log.some(y=>y!==x&&y.state!=='Cancelled'&&x.date===y.date&&x.time===y.time&&x.table===y.table)){s.value=x.state;return msg('Table already booked.')}x.state=s.value;refresh()};el('p',a,x.orders.map(o=>'Guest '+o.person+' · '+o.dish+' '+money(o.cost)).join(' / ')+' · Total '+money(x.orders.reduce((s,o)=>s+o.cost,0)))})
 }}
if(k==='vow')window.addEventListener('hashchange',()=>location.reload());
try{if(k==='vow'&&location.hash.length>1)invitation();else{({wrap:apex,oakline:oak,vow,kit,larch,glow,supper})[k]();draw()}}catch(error){console.error(error);if(k==='vow'&&location.hash)document.querySelector('main').textContent='This invitation is incomplete.';else{media.textContent='This studio needs WebGL 2. Try a browser with hardware acceleration, or use Classic.';msg('Studio could not start.')}}

