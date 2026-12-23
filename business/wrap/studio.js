'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const car = $('car'), canvas = $('finish'), ctx = canvas.getContext('2d',{alpha:false});
  const colours = [
    ['FF6019','Sunset orange'],['CA1120','Rosso'],['801837','Bordeaux'],['7E42BB','Amethyst'],['154DE4','Electric blue'],['5EB7E5','Glacier blue'],
    ['018E89','Lagoon'],['124B39','Racing green'],['F5C329','Saffron'],['EDEAE0','Pearl white'],['737779','Titanium'],['24262A','Carbon black']
  ];
  const coats = {gloss:['Gloss',0],satin:['Satin',190],matte:['Matte',240]};
  const buttons = Array.from(document.querySelectorAll('[data-coat]'));
  const money = n => '€'+n.toLocaleString('en-IE');
  const valid = value => /^[0-9A-F]{6}$/.test(value);
  let hex,coat,price,comparing=false,ready=false,frame=0;
  let pigment,output,active,mask,wheelPixels;
  const swatches = colours.map(([code,label])=>{
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',label);
    button.title=label;
    button.style.setProperty('--swatch','#'+code);
    button.addEventListener('click',()=>{hex=code;update();});
    $('palette').append(button);
    return button;
  });
  const title = () => colours.find(c=>c[0]===hex)?.[1] || '#'+hex;
  const lightName = () => title()+' · '+coats[coat][0];
  const W=canvas.width,H=canvas.height;
  // The original pigment is blue. Split the photo into pigment, reflections
  // and neutral surfaces once, then shade only the coloured pixels.
  function analyse() {
    ctx.drawImage(car,0,0,W,H);
    output=ctx.getImageData(0,0,W,H);
    const src=pigment=output.data.slice();
    active=[];
    mask=[];
    wheelPixels=[];
    const curve=(x,y,a,b,r)=>{const u=x*Math.cos(r)+y*Math.sin(r),v=-x*Math.sin(r)+y*Math.cos(r);return (u*u/(a*a)+v*v/(b*b))<1;};
    for(let y=385;y<885;y++)for(let x=55;x<1391;x++){
      const i=(y*W+x)*4;
      const r=src[i], g=src[i+1], b=src[i+2];
      if(curve(x-703,y-741,82,117,.075)||curve(x-1296,y-717,53,100,.045)){
        wheelPixels.push(i);
        continue;
      }
      const chroma=b-Math.max(r,g);
      if (chroma<3) continue;
      const intensity=(b-Math.min(r,g))/255;
      const weight=Math.min(1,(chroma-2)/11);
      const mirror=(x>=923 && x<=1026 && y>=486 && y<=524 && y<526-(x-921)*.08) ||
                   (x<528 && x>=478 && y>=489 && y<=526 && y<526-(x-480)*.56);
      active.push(i);
      mask.push(intensity,Math.min(r,g),weight,mirror?1:0);
    }
    active=Int32Array.from(active);
    mask=Float32Array.from(mask);
    ready=true;
    $('save').disabled=$('compare').disabled=false;
    paint();
  }
  function paint() {
    frame=0;
    if(!ready)return;
    const dest=output.data;
    const rgb=hex.match(/../g).map(s=>parseInt(s,16));
    const dark=$('mirror').checked;
    const softness=coat==='gloss'?0:coat==='satin' ? .34 : .67;
    const values=[...rgb,29,30,34];
    for(let j=0,k=0;j<active.length;j++,k+=4) {
      const i=active[j], level=mask[k], spec=mask[k+1], alpha=mask[k+2];
      const mirror=mask[k+3] && dark;
      const offset=mirror?3:0;
      const soft=mirror?0:softness;
      // Preserve light contour and roll off the highlights on less glossy films.
      const strength=level+soft*level*(.65-level);
      const reflection=spec*(1-soft*level*1.6);
      const glint=level*level*level*(1-soft);
      for(let channel=0;channel<3;channel++){
        const hue=values[offset+channel];
        const shade=reflection+hue*strength+glint*(255-hue)*.095;
        dest[i+channel]=pigment[i+channel]*(1-alpha)+shade*alpha;
      }
    }
    const wheels=$('rims').checked;
    for(const i of wheelPixels){
      for(let q=i;q<i+3;q++)dest[q]=wheels?pigment[q]*.47+3:pigment[q];
    }
    ctx.putImageData(output,0,0);
  }
  function update(){
    $('feedback').textContent='';
    $('fallback').hidden=true;
    $('warning').hidden=true;
    $('hex').value=hex;
    $('custom').value='#'+hex;
    $('chip').style.backgroundColor='#'+hex;
    swatches.forEach((s,i)=>s.setAttribute('aria-pressed',String(hex===colours[i][0])));
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(coat===b.dataset.coat)));
    $('colourName').textContent=title();
    $('spec').textContent=lightName();
    const [label,fee]=coats[coat];
    const extras=($('mirror').checked?85:0)+($('rims').checked?320:0);
    price=1850+fee+extras;
    $('price').textContent=money(price);
    $('coatLabel').textContent=label+' finish';
    $('coatPrice').textContent=fee?money(fee):'Included';
    $('extrasCost').textContent=money(extras);
    canvas.setAttribute('aria-label',lightName()+' wrap'+($('mirror').checked?', black mirrors':'')+($('rims').checked?', graphite wheels':''));
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function position(){
    const n=$('divider').value;
    $('rail').style.left=n+'%';
    canvas.style.clipPath=comparing?'inset(0 0 0 '+n+'%)':'none';
  }
  function compare(value){
    comparing=value;
    $('compareUI').hidden=!value;
    $('compare').setAttribute('aria-pressed',String(value));
    $('divider').value=50;
    position();
    $('photoNotice').textContent=value?'Drag across the car to compare your wrap with the original.':'Use Compare to see your wrap alongside the original paint.';
  }
  function restore(spec) {
    const p=new URLSearchParams(spec);
    const col=(p.get('colour')||'').toUpperCase();
    hex=valid(col)?col:colours[0][0];
    coat=Object.prototype.hasOwnProperty.call(coats,p.get('finish'))?p.get('finish'):'gloss';
    $('mirror').checked=p.get('mirrors')==='1';
    $('rims').checked=p.get('wheels')==='1';
    compare(false);
    update();
  }
  buttons.forEach(b=>b.addEventListener('click',()=>{coat=b.dataset.coat;update();}));
  for(const name of ['mirror','rims'])$(name).addEventListener('change',update);
  $('custom').addEventListener('input',e=>{hex=e.target.value.slice(1).toUpperCase();update();});
  function enterHex() {
    const v=$('hex').value.trim().toUpperCase().replace(/^#/,'');
    if(valid(v)){hex=v; update();}
    else {$('warning').hidden=false;$('hex').value=hex;}
  }
  $('hex').addEventListener('change',enterHex);
  $('hex').addEventListener('keydown',e=>{if(e.key==='Enter')$('hex').blur();});
  $('divider').addEventListener('input',position);
  $('compare').addEventListener('click',()=>compare(!comparing));
  $('reset').addEventListener('click',()=>{
    restore('');
    if(location.hash)history.replaceState(null,'',location.pathname);
  });
  function makeLink(){
    const params=new URLSearchParams({colour:hex,finish:coat,mirrors:$('mirror').checked?'1':'0',wheels:$('rims').checked?'1':'0'});
    return location.origin+location.pathname+'#'+params;
  }
  $('share').addEventListener('click',async()=>{
    const url=makeLink();
    try{
      await navigator.clipboard.writeText(url);
      if(url===makeLink())$('feedback').textContent='Design link copied.';
    }catch{
      if(url!==makeLink())return;
      $('fallback').value=url;
      $('fallback').hidden=false;
      $('feedback').textContent='Select and copy this design link.';
      $('fallback').focus();
      $('fallback').select();
    }
  });
  $('save').addEventListener('click',async()=>{
    if(!ready)return;
    await document.fonts.ready;
    paint();
    const sheet=document.createElement('canvas');
    sheet.width=W; sheet.height=H+262;
    const g=sheet.getContext('2d');
    g.drawImage(canvas,0,0);
    g.fillStyle='#191a1c'; g.fillRect(0,H,W,262);
    g.fillStyle='#fbfbfa';
    g.font='580 52px Geist, sans-serif';g.fillText(lightName(),55,H+81);
    g.textAlign='right';g.fillText(money(price),W-55,H+81);
    g.textAlign='left'; g.font='400 28px Geist, sans-serif';
    const details=['Sport coupé','Full body wrap'];
    if($('mirror').checked)details.push('Black mirrors');
    if($('rims').checked)details.push('Graphite wheels');
    g.fillText(details.join('   /   '),55,H+141);
    g.fillStyle='#c2c2bf';g.font='400 25px Geist, sans-serif';
    g.fillText('APEX     /     CY-MUN Business     •     Sample estimate only. Colour and pricing are illustrative.',55,H+214);
    sheet.toBlob(blob=>{
      if(!blob){$('feedback').textContent='Could not save this image. Please try again.';return;}
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download='Apex-wrap-design.png';
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    },'image/png');
  });
  restore(location.hash.slice(1));
  window.addEventListener('hashchange',()=>restore(location.hash.slice(1)));
  function start(){
    if(car.naturalWidth)analyse();
    else $('photoNotice').textContent='Unable to load the car preview. Please reload this page.';
  }
  if(car.complete)start();
  else{car.addEventListener('load',start,{once:true});car.addEventListener('error',start,{once:true});}
})();
