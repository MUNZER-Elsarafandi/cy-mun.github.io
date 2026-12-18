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
  function reset(){
    cached='';lon=32*rad;lat=24*rad;zoom=1;mark=null;selected=null;burst=false;spread=0;gesture=null;touches.clear();
    sync();
  }
  function sync(){
    ui.zoom.value=Math.round(zoom*100);ui.factor.textContent=zoom.toFixed(2)+'×';
    ui.burst.setAttribute('aria-pressed',String(burst));
  }
  function scale(v){zoom=clamp(v,.55,5);sync()}
  function pulse(){burst=!burst;sync()}
  function pick(p){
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
    if(!a){gesture=null;return}
    if(b){
      const size=Math.max(16,span(a.p,b.p));
      if(!gesture?.size)gesture={size,zoom};
      scale(gesture.zoom*size/gesture.size);return;
    }
    if(gesture?.id!==a.id){
      const fromZoom=!!gesture?.size;
      gesture={id:a.id,p:a.p,lon,lat,r:radius(),moved:false};
      if(!fromZoom)pick(a.p);
      return;
    }
    if(!gesture.moved&&span(a.p,gesture.p)<short()*.022)return;
    gesture.moved=true;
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
    const key=[w,h,lon,lat,zoom,mark].join('|');
    const ctx=earth?ink:display;
    const color=earth?'#57f6e1':'#67deff';
    if(!earth||key!==cached){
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
    if(earth)display.drawImage(layer,0,0);
    const [a,b]=mark||[lon,lat],deg=a=>Math.abs(a/rad).toFixed(1)+'°';
    const title=earth?(selected?.[lang]||(lang?'Open water':'مياه مفتوحة')):(lang?(burst?'Expanded':'Data core'):(burst?'انتشار البيانات':'نواة البيانات'));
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
