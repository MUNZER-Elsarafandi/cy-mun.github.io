// Orthographic projection and touch / hand interaction for Prism Hands.
window.createSpatial=function(canvas,display,ui){
  const layer=document.createElement('canvas'),ink=layer.getContext('2d');
  let cached='';
  const PI=Math.PI,rad=PI/180,TAU=2*PI,{sin,cos,sqrt,hypot}=Math;
  const clamp=(n,l,h)=>Math.max(l,Math.min(n,h));
  const unit=(lon,lat)=>[sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat)];
  const grid=[],coasts=[],areas=[],land=[];
  let scene=0,lon,lat,zoom,mark,selected,burst,spread,last=0,gesture=null;
  const short=()=>Math.min(canvas.width,canvas.height);
  const radius=()=>short()*.365*zoom;
  const touches=new Map();
  function loadMap(){
    if(grid.length)return;
    for(let i=-180;i<180;i+=15)grid.push(Array.from({length:91},(_,j)=>unit(i*rad,(j*2-90)*rad)));
    for(let i=-75;i<=75;i+=15)grid.push(Array.from({length:181},(_,j)=>unit((j*2-180)*rad,i*rad)));
    for(const entry of window.prismAtlas){
      for(const rings of entry[2]){
        let l=180,r=-180,b=90,t=-90;
        for(const [x,y] of rings[0]){l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y)}
        areas.push({entry,rings,l,r,b,t});
        for(const ring of rings)coasts.push(ring.map(([x,y])=>unit(x*rad,y*rad)));
        // Sample horizontal runs inside the country, excluding interior lakes and enclaves.
        for(let y=Math.ceil(b);y<t;y++){
          const xs=[];
          for(const ring of rings)crossings(ring,y,x=>xs.push(x));
          xs.sort((a,b)=>a-b);
          const step=1/Math.max(.15,cos(y*rad));
          for(let i=1;i<xs.length;i+=2)
            for(let x=Math.ceil(xs[i-1]/step)*step;x<xs[i];x+=step)land.push([unit(x*rad,y*rad),entry]);
        }
      }
    }
  }
  function crossings(ring,y,emit){
    for(let i=1;i<ring.length;i++){
      const [x0,y0]=ring[i-1],[x1,y1]=ring[i];
      if((y0>y)!==(y1>y))emit(x0+(y-y0)*(x1-x0)/(y1-y0));
    }
  }
  function lookup(x,y){
    for(const a of areas){
      if(x<a.l||x>a.r||y<a.b||y>a.t)continue;
      let inside=false;
      for(const ring of a.rings)crossings(ring,y,v=>{if(x<v)inside=!inside});
      if(inside)return a.entry;
    }
    return null;
  }
  const el=id=>document.getElementById(id);
  const cityList=window.prismCities||[];
  const normal=str=>str.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').toLowerCase().trim();
  const index=cityList.map(c=>[normal(c[0]),normal(c[1])]);
  const wrap=a=>Math.atan2(sin(a),cos(a));
  const merc=a=>Math.asinh(Math.tan(clamp(a,-1.48442,1.48442)));
  const inv=y=>Math.atan(Math.sinh(clamp(y,-PI,PI)));
  const detail=()=>scene===1&&zoom>=6;
  const px=()=>Math.max(.7,canvas.width/Math.max(1,canvas.clientWidth));
  const world=()=>256*zoom*4*px();
  let labels=[],activeCity=null,language=0;
  function cityNames(ctx,project,w,h,u,lang){
    labels=[];
    if(zoom<1.6)return;
    const font=Math.max(20*u,Math.min(49*u,13*px()));
    ctx.save();ctx.font='bold '+font+'px Arab, sans-serif';ctx.textAlign='left';ctx.direction=lang?'ltr':'rtl';
    for(const c of cityList){
      if(c[5]>zoom+1)break;
      const [x,y,z]=project(unit(c[2]*rad,c[3]*rad));
      if(z<.38||Math.abs(x)>w*.49||Math.abs(y)>h*.36)continue;
      const width=ctx.measureText(c[lang]).width+font;
      if(x+width>w*.49||labels.some(q=>x<q.x+q.width&&x+width>q.x&&Math.abs(q.y-y)<font*1.85))continue;
      labels.push({x,y,width,c,font});
      ctx.beginPath();ctx.arc(x,y,font*.19,0,TAU);ctx.fillStyle='#ffcb73';ctx.fill();
      ctx.fillStyle='#031722dc';ctx.fillRect(x+font*.28,y-font*.75,width-font*.42,font*1.38);
      ctx.fillStyle='#ecffff';ctx.fillText(c[lang],x+font*.53,y+font*.32);
    }
    ctx.restore();
  }
  function focusCity(c){
    activeCity=c;lon=c[2]*rad;lat=c[3]*rad;mark=null;selected=lookup(c[2],c[3]);
    scale(512);el('cityResults').replaceChildren();el('citySearch').value=c[language];
  }
  const search=el('citySearch');
  search.oninput=()=>{
    const q=normal(search.value),list=el('cityResults');list.replaceChildren();if(!q)return;
    const hits=[];
    index.forEach(([a,b],i)=>{if(a.includes(q)||b.includes(q))hits.push([a===q||b===q?0:a.startsWith(q)||b.startsWith(q)?1:2,i])});
    for(const [,i] of hits.sort((a,b)=>a[0]-b[0]).slice(0,6)){
      const c=cityList[i],btn=document.createElement('button');
      btn.textContent=c[language]+' · '+c[4];btn.onclick=()=>focusCity(c);list.append(btn);
    }
    if(!hits.length)list.textContent=language?'No match in the city list':'المدينة غير موجودة في القائمة';
  };
  search.onkeydown=e=>{
    if(e.key==='Enter')el('cityResults').querySelector('button')?.click();
    if(e.key==='Escape'){search.value='';search.oninput()}
  };
  el('closer').onclick=()=>scale(zoom*2);
  el('farther').onclick=()=>scale(zoom/2);
  el('streets').onclick=()=>scale(detail()?1:Math.max(zoom,24));
  canvas.addEventListener('dblclick',e=>{if(scene===1){e.preventDefault();scale(zoom*2)}});
  const tiles=new Map();
  let lastKey='',since=0;
  function tile(z,x,y,load,now){
    const n=2**z;
    if(y<0||y>=n)return null;
    const key=z+'/'+((x%n)+n)%n+'/'+y;
    let item=tiles.get(key);
    if(item?.error&&now-item.time>30000&&load){tiles.delete(key);item=null}
    if(!item&&load){
      const img=new Image();item={img,time:now};
      img.crossOrigin='anonymous';img.referrerPolicy='strict-origin-when-cross-origin';
      img.onerror=()=>{item.error=true};img.onload=()=>{item.ready=true};
      img.src='https://tile.openstreetmap.org/'+key+'.png';
      tiles.set(key,item);
    }
    if(item)item.used=now;
    return item;
  }
  function mapPoint(p){
    return [wrap(lon+(p[0]-.5)*canvas.width*TAU/world()),inv(merc(lat)+(.5-p[1])*canvas.height*TAU/world())];
  }
  function drawDetail(now,lang,w,h,u){
    const z=clamp(Math.round(Math.log2(zoom*4)),4,19),n=2**z;
    const step=world()/n,cx=(wrap(lon)/TAU+.5)*n,cy=(.5-merc(lat)/TAU)*n;
    const left=Math.floor(cx-w/2/step),right=Math.floor(cx+w/2/step);
    const top=Math.max(0,Math.floor(cy-h/2/step)),bottom=Math.min(n-1,Math.floor(cy+h/2/step));
    const key=[z,left,right,top,bottom].join('/');
    if(key!==lastKey){lastKey=key;since=now}
    display.save();display.fillStyle='#102939';display.fillRect(0,0,w,h);
    let waiting=false,failed=false;
    for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
      const x=Math.round(w/2+(i-cx)*step),y=Math.round(h/2+(j-cy)*step);
      const item=tile(z,i,j,now-since>210,now);
      if(!item?.ready){
        if(item?.error)failed=true;else waiting=true;
        display.strokeStyle='#225269';display.strokeRect(x,y,step,step);
      }
      for(let d=0;d<=Math.min(z-1,6);d++){
        const f=2**d,t=d?tile(z-d,Math.floor(i/f),Math.floor(j/f),false,now):item;
        if(!t?.ready)continue;
        const span=256/f;
        display.drawImage(t.img,((i%f)+f)%f*span,((j%f)+f)%f*span,span,span,x,y,Math.ceil(step)+1,Math.ceil(step)+1);break;
      }
    }
    if(tiles.size>90)for(const [k,v] of tiles){if(now-v.used>5000)tiles.delete(k);if(tiles.size<=75)break}
    const status=failed?(lang?'Map unavailable · check connection':'تعذّر تحميل الخريطة، تحقق من الاتصال'):waiting?(lang?'Loading map…':'تحميل الخريطة…'):'';
    if(el('mapNotice').textContent!==status)el('mapNotice').textContent=status;
    const x=w/2+(mark?wrap(mark[0]-lon)*world()/TAU:0),y=h/2+(mark?(merc(lat)-merc(mark[1]))*world()/TAU:0);
    display.beginPath();display.arc(x,y,9*u,0,TAU);display.strokeStyle='#062d44';display.lineWidth=7*u;display.stroke();display.strokeStyle='#0ff1cb';display.lineWidth=3*u;display.stroke();
    display.textAlign='left';display.direction='ltr';display.font='bold '+17*u+'px sans-serif';display.fillStyle='#052038';display.fillRect(0,h-34*u,310*u,34*u);display.fillStyle='#fff';display.fillText('© OpenStreetMap contributors',10*u,h-10*u);
    display.restore();
  }
  function reset(){
    activeCity=null;labels=[];search.value='';search.oninput();
    cached='';lon=32*rad;lat=24*rad;zoom=1;mark=null;selected=null;burst=false;spread=0;gesture=null;touches.clear();
    sync();
  }
  function sync(){
    ui.zoom.max=scene===1?1700:500;ui.zoom.min=scene===1?-86:55;
    ui.zoom.value=Math.round((scene===1?Math.log2(zoom):zoom)*100);
    ui.factor.textContent=detail()?'Z '+Math.log2(zoom*4).toFixed(1):zoom.toFixed(2)+'×';
    el('earthTools').hidden=scene!==1;el('osm').hidden=!detail();el('mapNotice').hidden=!detail();
    el('streets').textContent=detail()?(language?'Globe':'الكرة الأرضية'):(language?'Street map':'الخريطة');
    if(!detail())lastKey='';
    ui.burst.setAttribute('aria-pressed',String(burst));
  }
  function scale(v){
    if(scene===1&&v<6)activeCity=null;
    if(scene===1&&v>zoom&&mark){[lon,lat]=mark;mark=null}
    zoom=clamp(v,.55,scene===1?131072:5);
    if(detail())lat=clamp(lat,-1.48442,1.48442);
    sync();
  }
  function pulse(){burst=!burst;sync()}
  function pick(p){
    activeCity=null;
    if(detail()){mark=mapPoint(p);selected=lookup(mark[0]/rad,mark[1]/rad);return}
    if(scene===1&&zoom>=1.6){
      const x=(p[0]-.5)*canvas.width,y=(p[1]-.5)*canvas.height;
      const label=labels.find(q=>x>=q.x-q.font*.4&&x<=q.x+q.width&&Math.abs(q.y-y)<q.font);
      if(label){gesture.city=label.c;return}
    }
    const x=(p[0]-.5)*canvas.width/radius(),y=(.5-p[1])*canvas.height/radius();
    if(x*x+y*y>1)return;
    if(scene===2){pulse();return}
    const z=sqrt(Math.max(0,1-x*x-y*y));
    const a=lon+Math.atan2(x,z*cos(lat)-y*sin(lat)),b=Math.asin(clamp(y*cos(lat)+z*sin(lat),-1,1));
    mark=[Math.atan2(sin(a),cos(a)),b];selected=lookup(mark[0]/rad,b/rad);
  }
  const span=(a,b)=>hypot((a[0]-b[0])*canvas.width,(a[1]-b[1])*canvas.height);
  function input(points){
    const [a,b]=points;
    if(!a){if(gesture?.city&&!gesture.moved)focusCity(gesture.city);gesture=null;return}
    if(b){
      const size=Math.max(16,span(a.p,b.p));
      if(!gesture?.size){
        if(scene===1&&detail()){activeCity=null;mark=mapPoint([(a.p[0]+b.p[0])/2,(a.p[1]+b.p[1])/2])}
        gesture={size,zoom};
      }
      scale(gesture.zoom*size/gesture.size);return;
    }
    if(gesture?.id!==a.id){
      const fromZoom=!!gesture?.size;
      gesture={id:a.id,p:a.p,lon,lat,r:radius(),moved:false};
      if(!fromZoom)pick(a.p);
      return;
    }
    if(!gesture.moved&&span(a.p,gesture.p)<short()*.022)return;
    gesture.moved=true;activeCity=null;
    if(detail()){
      lon=wrap(gesture.lon-(a.p[0]-gesture.p[0])*canvas.width*TAU/world());
      lat=inv(merc(gesture.lat)+(a.p[1]-gesture.p[1])*canvas.height*TAU/world());
      mark=null;return;
    }
    lon=gesture.lon-(a.p[0]-gesture.p[0])*canvas.width/gesture.r;
    lat=clamp(gesture.lat+(a.p[1]-gesture.p[1])*canvas.height/gesture.r,-PI/2,PI/2);
    mark=null;selected=null;
  }
  const fingers=()=>input([...touches].map(([id,p])=>({id,p})));
  function pointer(e,p){
    if(!scene)return;
    if(e.type==='pointerdown'){canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,p)}
    else if(!touches.has(e.pointerId))return;
    else if(e.type==='pointermove')touches.set(e.pointerId,p);
    else touches.delete(e.pointerId);
    fingers();
  }
  canvas.addEventListener('wheel',e=>{if(scene){e.preventDefault();scale(zoom*Math.exp(-e.deltaY*.0015))}},{passive:false});
  const nodes=Array.from({length:620},(_,i)=>unit(i*2.399963,Math.asin((i+.5)/310-1)));
  function draw(now,lang,cursors,live){
    const w=canvas.width,h=canvas.height,s=short(),r=radius(),u=s/720,earth=scene===1;
    const dt=Math.min(100,now-last);last=now;
    spread+=((burst?1:0)-spread)*(1-Math.exp(-dt/210));
    const angle=lon+(earth?0:now*.00012),ca=cos(angle),sa=sin(angle),cb=cos(lat),sb=sin(lat);
    function project([x,y,z]){
      const f=x*sa+z*ca;
      return [(x*ca-z*sa)*r,(f*sb-y*cb)*r,f*cb+y*sb];
    }
    display.save();display.fillStyle=live?'rgba(0,10,20,.36)':'#030c16';display.fillRect(0,0,w,h);display.restore();
    if(language!==lang){language=lang;sync()}
    const key=[w,h,canvas.clientWidth,lon,lat,zoom,mark,lang].join('|');
    const ctx=earth?ink:display;
    const color=earth?'#57f6e1':'#67deff';
    if(detail()){
      if(key!==cached){cached=key;selected=lookup(wrap((mark||[lon])[0])/rad,(mark||[lon,lat])[1]/rad)}
      drawDetail(now,lang,w,h,u);
    }else if(!earth||key!==cached){
    if(earth){
      cached=key;
      if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
      ctx.clearRect(0,0,w,h);
      if(!mark)selected=lookup(Math.atan2(sin(lon),cos(lon))/rad,lat/rad);
    }
    ctx.save();
    ctx.translate(w/2,h/2);

    const halo=ctx.createRadialGradient(0,0,.1*r,0,0,1.28*r);
    halo.addColorStop(0,'#13628d88');halo.addColorStop(.75,'#14beff36');halo.addColorStop(1,'#0777ff00');
    ctx.fillStyle=halo;ctx.fillRect(-w/2,-h/2,w,h);
    function circle(x,y,size,c,width=1){
      ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.lineWidth=u*width;ctx.strokeStyle=c;ctx.stroke();
    }
    if(earth){
      ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle='#061d34e8';ctx.fill();
      function lines(paths,c,line){
        ctx.beginPath();
        for(const path of paths){
          let pen=false;
          for(const point of path){
            const [x,y,z]=project(point);
            if(z<0){pen=false;continue}
            if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y);pen=true;
          }
        }
        ctx.strokeStyle=c;ctx.lineWidth=u*line;ctx.stroke();
      }
      lines(grid,'#348dc477',.9);
      const size=u*2.15*Math.pow(zoom,.7);
      for(const [point,entry] of land){
        const [x,y,z]=project(point);if(z<0)continue;
        ctx.fillStyle=selected===entry?'#ffcd76':'#43dacaad';ctx.fillRect(x-size/2,y-size/2,size,size);
      }
      lines(coasts,'#7bfbe4',1.25);
      circle(0,0,r,color,2);circle(0,0,r+6*u,'#74eaff66');
      const [x,y]=project(unit(...(mark||[lon,lat])));
      cityNames(ctx,project,w,h,u,lang);
      circle(x,y,10*u,'#ffc471',2.4);circle(x,y,3*u,'#fff',3);
    }else{
      const positions=nodes.map((point,i)=>{
        const [x,y,z]=project(point),k=.58+.05*sin(now*.0018+i)+spread*(.29+1.05*(i%17)/17);
        return [x*k,y*k,z];
      });
      ctx.beginPath();
      positions.forEach(([x,y],i)=>{
        for(const n of [13,21,34]){
          if(i<n)continue;const [a,b]=positions[i-n];
          if(hypot(a-x,b-y)<r*.22){ctx.moveTo(x,y);ctx.lineTo(a,b)}
        }
      });
      ctx.strokeStyle='#4ce0ff66';ctx.lineWidth=u;ctx.stroke();
      positions.forEach(([x,y,z],i)=>{
        const k=(z+1.5)*u*1.65;
        ctx.fillStyle=i%13===0?'#ffb25f':z<0?'#308fb4':'#afffff';ctx.fillRect(x-k/2,y-k/2,k,k);
        if(i%97===0&&z>0){
          circle(x,y,8*u,'#ffc477',1.8);ctx.fillStyle='#ffd28c';ctx.font=16*u+'px monospace';ctx.fillText('N / '+i,x+12*u,y);
        }
      });
      for(let j=0;j<4;j++){
        ctx.save();ctx.rotate(now*.00032*(j%2?1:-1)+j);
        ctx.beginPath();ctx.arc(0,0,r*(.79+j*.055+spread*.18),.2,PI*1.52);
        ctx.strokeStyle=j===1?'#ffb55e':'#55dfffaa';ctx.lineWidth=u*(j===1?3:1.4);
        if(j===2)ctx.setLineDash([u*2,u*7]);ctx.stroke();ctx.restore();
      }
    }
    ctx.restore();
    }
    if(earth&&!detail())display.drawImage(layer,0,0);
    const [a,b]=mark||[lon,lat],deg=a=>Math.abs(a/rad).toFixed(detail()?5:1)+'°';
    if(earth){
      const href='https://earth.google.com/web/@'+(b/rad).toFixed(6)+','+(wrap(a)/rad).toFixed(6)+',0a,'+Math.max(150,Math.round(10000000/zoom))+'d,35y,0h,0t,0r';
      if(el('satellite').getAttribute('href')!==href)el('satellite').href=href;
    }
    const title=earth?(activeCity?.[lang]||selected?.[lang]||(detail()?(lang?'Map':'الخريطة'):null)||(lang?'Open water':'مياه مفتوحة')):(lang?(burst?'Expanded':'Data core'):(burst?'انتشار البيانات':'نواة البيانات'));
    const coords=earth?deg(b)+(b<0?' S':' N')+'   '+deg(Math.atan2(sin(a),cos(a)))+(sin(a)<0?' W':' E'):'620 NODES  /  SIM';
    if(ui.name.textContent!==title)ui.name.textContent=title;
    if(ui.coords.textContent!==coords)ui.coords.textContent=coords;
    display.save();display.textAlign='center';display.direction=lang?'ltr':'rtl';
    display.font='bold '+28*u+'px Arab, sans-serif';
    const tw=Math.min(w*.82,display.measureText(title).width+44*u);
    const ty=h*.84;
    display.fillStyle='#04121ef2';display.fillRect((w-tw)/2,ty-27*u,tw,48*u);
    display.fillStyle=color;display.fillText(title,w/2,ty+6*u,tw-12*u);
    for(const c of cursors){display.beginPath();display.arc(c.p[0]*w,c.p[1]*h,(c.closed?10:17)*u,0,TAU);display.strokeStyle='#fff';display.lineWidth=2*u;display.fillStyle=c.closed?'#ffa755':'#00e7d844';display.fill();display.stroke()}
    display.restore();
  }
  reset();
  return {draw,reset,scale,pulse,pointer,change(n){scene=n;if(n===1)loadMap();reset()},
    hands(points){if(!touches.size)input(points.filter(c=>c.closed))}};
};
