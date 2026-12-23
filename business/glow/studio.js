'use strict';
(() => {
  const get = id => document.getElementById(id);
  const surface = get('wall');
  const ctx = surface.getContext('2d');
  const W = surface.width, H = surface.height;
  const stock = new Image();
  let picture = stock, lit = true, cx = .5, cy = .40;
  let xMargin = .25, yMargin = .12, drag = null, frame = 0, pending = 0;
  const name = get('name'), file = get('photo'), save = get('save'), power = get('switch');
  const defaultHint = get('hint').textContent;
  const hint = text => { get('hint').textContent = text; };
  const selected = id => document.querySelector('input[name="'+id+'"]:checked');
  const clamp = (n, m) => Math.min(1-m, Math.max(m, n));
  const options = ['600 220px Pen, cursive','550 220px Geist, sans-serif','400 220px Tall, sans-serif'];
  const share = get('share'), linkBox = get('manualLink'), notice = get('linknote');
  const explanation = notice.textContent;
  function clearLink() {
    linkBox.hidden = true;
    linkBox.value = '';
    notice.textContent = explanation;
  }
  function loadDesign() {
    const params = new URLSearchParams(location.hash.slice(1));
    const label = (params.get('sign') || '').replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,'').trim();
    if (!label || label.length>24) return;
    name.value = label;
    for (const group of ['face','colour','width']) {
      const value = params.get(group);
      const option = Array.from(document.querySelectorAll('input[name="'+group+'"]')).find(r=>r.value===value);
      if (option) option.checked = true;
    }
  }
  function designLink() {
    const params = new URLSearchParams();
    params.set('sign',name.value.trim());
    for (const group of ['face','colour','width']) params.set(group,selected(group).value);
    return location.origin + location.pathname + '#' + params.toString();
  }
  share.addEventListener('click',async()=>{
    if (!name.value.trim()) return;
    const url = designLink();
    try {
      await navigator.clipboard.writeText(url);
      if (url !== designLink()) return;
      linkBox.hidden = true;
      notice.textContent = 'Design link copied. It opens on the sample wall with the light on.';
    } catch {
      if (url !== designLink()) return;
      notice.textContent = 'Copy this link to share your sign on the sample wall.';
      linkBox.value = url;
      linkBox.hidden = false;
      linkBox.focus();
      linkBox.select();
    }
  });
  function draw() {
    frame = 0;
    ctx.fillStyle = '#211b22';
    ctx.fillRect(0,0,W,H);
    if (picture.naturalWidth) {
      const k = Math.max(W/picture.naturalWidth,H/picture.naturalHeight);
      const w = picture.naturalWidth*k, h = picture.naturalHeight*k;
      ctx.drawImage(picture,(W-w)/2,(H-h)/2,w,h);
    }
    const label = name.value.trim(), style = Number(selected('face').value), width = Number(selected('width').value);
    const tint = selected('colour');
    const count = Array.from(label.replace(/\s/g,'')).length;
    const cost = [150,205,265,335][width] + count*[9,10,12][style];
    get('price').textContent = label ? '€'+cost : '—';
    get('counter').textContent = name.value.length + ' / 24';
    get('colourname').textContent = tint.getAttribute('aria-label');
    share.disabled = !label;
    save.disabled = !label || !picture.naturalWidth;
    if (!label) return;
    ctx.save();
    ctx.font = options[style];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.direction = 'inherit';
    const box = ctx.measureText(label);
    const span = Math.max(1,box.actualBoundingBoxLeft+box.actualBoundingBoxRight || box.width);
    const tall = Math.max(1,box.actualBoundingBoxAscent+box.actualBoundingBoxDescent || 200);
    const k = Math.min(W*[.36,.52,.65,.76][width]/span,H*[.24,.32,.38,.42][width]/tall,2.4);
    xMargin = Math.min(.49,span*k/(W*2)+.03);
    yMargin = Math.min(.49,tall*k/(H*2)+.035);
    cx = clamp(cx,xMargin);
    cy = clamp(cy,yMargin);
    ctx.translate(W*cx,H*cy);
    ctx.scale(k,k);
    const left = ((box.actualBoundingBoxLeft||0)-(box.actualBoundingBoxRight||0))/2;
    const top = ((box.actualBoundingBoxAscent||0)-(box.actualBoundingBoxDescent||0))/2;
    ctx.shadowColor = '#110b10';
    ctx.shadowOffsetY = 8;
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#50454b';
    ctx.fillText(label,left,top);
    ctx.shadowOffsetY = 0;
    if (lit) {
      ctx.shadowColor = tint.value;
      ctx.fillStyle = tint.value;
      for (const blur of [90,42,18,7]) {
        ctx.shadowBlur = blur;
        ctx.fillText(label,left,top);
      }
      ctx.fillStyle = '#fff6ee';
      ctx.shadowBlur = 4;
    } else {
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#afa59f';
    }
    ctx.fillText(label,left,top);
    ctx.restore();
  }
  function queue() { if (!frame) frame = requestAnimationFrame(draw); }
  function centre() { cx = .5; cy = picture===stock ? .4 : .5; queue(); }
  function light(on) {
    lit = on;
    power.setAttribute('aria-pressed',String(lit));
    power.querySelector('span').textContent = lit ? 'Light on' : 'Light off';
    queue();
  }
  function restore() {
    pending++;
    picture = stock;
    get('remove').hidden = true;
    file.value = '';
    hint(defaultHint);
    centre();
  }
  function changeDesign() { clearLink(); queue(); }
  name.addEventListener('input',changeDesign);
  document.querySelectorAll('input[type="radio"]').forEach(r => r.addEventListener('change',changeDesign));
  power.addEventListener('click',()=>light(!lit));
  get('centre').addEventListener('click',centre);
  get('reset').addEventListener('click',()=>{
    clearLink();
    if (location.hash) history.replaceState(null,'',location.pathname);
    name.value = name.defaultValue;
    document.querySelectorAll('input[type="radio"]').forEach(r=>{r.checked=r.defaultChecked;});
    light(true);
    restore();
  });
  get('add').addEventListener('click',()=>file.click());
  get('remove').addEventListener('click',restore);
  file.addEventListener('change',()=>{
    const photo = file.files[0];
    if (!photo) return;
    file.value = '';
    const n = ++pending;
    if (!['image/jpeg','image/webp','image/png'].includes(photo.type) || photo.size > 18*1024*1024) {
      hint('Choose a JPG, WebP or PNG file up to 18 MB.');
      return;
    }
    const address = URL.createObjectURL(photo), next = new Image();
    next.onload = () => {
      URL.revokeObjectURL(address);
      if (n !== pending) return;
      if (!next.naturalWidth || next.naturalWidth*next.naturalHeight > 65000000) {
        hint('Choose a smaller photo, up to 65 megapixels.');
        return;
      }
      picture = next;
      get('remove').hidden = false;
      hint('Your photo stays on this device. Drag to position the sign.');
      centre();
    };
    next.onerror = () => {
      URL.revokeObjectURL(address);
      if (n === pending) hint('Could not open this photo. Try a JPG, WebP or PNG.');
    };
    next.src = address;
  });
  function point(event) {
    const rect = surface.getBoundingClientRect();
    return [(event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height];
  }
  surface.addEventListener('pointerdown', e => {
    if (drag || e.button !== 0) return;
    const [x,y] = point(e);
    drag = {id:e.pointerId,x:x-cx,y:y-cy};
    surface.setPointerCapture(e.pointerId);
  });
  surface.addEventListener('pointermove', e => {
    if (!drag || e.pointerId!==drag.id) return;
    const [x,y] = point(e);
    cx = clamp(x-drag.x,xMargin);
    cy = clamp(y-drag.y,yMargin);
    queue();
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    surface.addEventListener(type,e=> {if(drag && drag.id===e.pointerId) drag=null;});
  }
  surface.addEventListener('keydown',e=>{
    const v = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if (!v) return;
    e.preventDefault();
    const step = e.shiftKey ? .05 : .01;
    cx += v[0]*step;
    cy += v[1]*step;
    queue();
  });
  save.addEventListener('click',async()=>{
    await document.fonts.ready;
    draw();
    if (save.disabled) return;
    surface.toBlob(blob=>{
      if (!blob) {hint('Could not save an image. Please try again.'); return;}
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'Glowroom-preview.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    },'image/png');
  });
  loadDesign();
  window.addEventListener('hashchange',()=>{ clearLink(); loadDesign(); light(true); restore(); });
  stock.onload = queue;
  stock.onerror = ()=>hint('The sample wall could not load. You can still add your photo.');
  stock.src = 'studio.png';
  draw();
  document.fonts.ready.then(queue);
  document.fonts.addEventListener('loadingdone',queue);
})();
