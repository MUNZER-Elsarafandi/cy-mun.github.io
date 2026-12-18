'use strict';
(()=>{
 const button=$('hand'),video=$('tracking').querySelector('video'),dot=$('cursor'),status=$('feedback');
 let seq=0,tracker,stream,active=false,held=false,last,prev=0,miss=0,action,anchor,script;
 function label(on){button.innerHTML=svg('hand')+'<span>'+(on?'Stop camera':'Hand controls')+'</span>';button.ariaLabel=on?'Stop camera':'Hand controls';button.setAttribute('aria-pressed',String(on))}
 function release(){drop();held=false;action=anchor=null;dot.classList.remove('pinch')}
 function stop(){
  if(!active)return;seq++;active=false;release();label(false);last=null;dot.hidden=$('tracking').hidden=true;
  stream?.getTracks().forEach(t=>t.stop());stream=null;video.pause();video.srcObject=null;tracker?.close();tracker=null
 }
 window.stopGestures=stop;
 const load=()=>script??=new Promise((yes,no)=>{const s=document.createElement('script');s.src='tracker.js';s.onload=yes;s.onerror=()=>{script=null;no(new Error('Tracker unavailable'))};document.head.append(s)});
 function gesture(hands,now){
  if(!hands.length){if(now-miss>180){release();dot.hidden=true;last=null;status.textContent='Show your index finger'}return}
  miss=now;
  const hand=hands[0],w=video.videoWidth,h=video.videoHeight;
  const dist=(a,b)=>Math.hypot((a[0]-b[0])*w,(a[1]-b[1])*h);
  const grip=h=>dist(h[8],h[4])<Math.max(dist(h[0],h[9]),dist(h[5],h[17]))*(held ? .49 : .31);
  const clamp=x=>Math.min(1,Math.max(0,x));
  const xy=[clamp((.9-hand[8][0])/.8)*innerWidth,clamp((hand[8][1]-.1)/.8)*innerHeight];
  const [x,y]=last=last?xy.map((v,i)=>.54*last[i]+.46*v):xy;
  dot.hidden=false;dot.style.left=x+'px';dot.style.top=y+'px';
  const down=grip(hand);
  if(down&&hands[1]&&grip(hands[1])&&front&&!mobile()){
    const v=windows.get(front),span=dist(hand[8],hands[1][8]);
    if(!anchor){release();held=true;v.win.classList.remove('max');anchor={k:front,span:Math.max(span,20),...v}}
    if(windows.has(anchor.k)){const a=anchor,ratio=span/a.span;place(a.k,a.x+a.w*(1-ratio)/2,a.y+a.h*(1-ratio)/2,a.w*ratio,a.h*ratio)}
    status.textContent='Resizing';return
  }
  if(anchor){if(!down)release();return}
  if(down&&!held){
    held=true;dot.classList.add('pinch');const target=document.elementFromPoint(x,y);
    if(target&&!grab(target,x,y))action=target.closest('button,[data-open]');
  }
  if(down&&drag)move(x,y);
  if(!down&&held){const target=action;release();if(target?.isConnected)target.click()}
  status.textContent=down?'Open fingers to release':'Pinch to select or drag';
 }
 async function start(){
  pausePrism();const id=++seq;active=true;label(true);$('tracking').hidden=false;status.textContent='Allow camera access';
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera unavailable');
   const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
   if(id!==seq){s.getTracks().forEach(t=>t.stop());return}
   stream=s;s.getVideoTracks()[0].onended=stop;video.srcObject=s;await video.play();if(id!==seq)return;
   status.textContent='Loading hand tracker…';await load();if(id!==seq)return;await window.prepareTracker();if(id!==seq)return;
   const model=await window.loadHandModel();if(id!==seq){model.close();return}tracker=model;
   function step(now){
    if(id!==seq)return;
    try{if(now-prev>=50&&video.readyState>=2){prev=now;gesture(tracker.detect(video,now).map(hand=>hand.map(p=>[p.x,p.y])),now)}}catch{stop();notify('Tracking stopped. Try enabling hardware acceleration.');return}
    if(id===seq)requestAnimationFrame(step)
   }
   requestAnimationFrame(step)
  }catch(e){if(id===seq){stop();notify(e.name==='NotAllowedError'?'Camera access denied. Allow it in your browser settings.':'Could not start hand tracking. Check your camera and connection.')}}
 }
 button.onclick=()=>{
  if(active){stop();return}
  closeMenus();let d=$('consent');
  if(!d){
   d=document.createElement('dialog');d.id='consent';d.className='pad';d.style.cssText='max-width:min(420px,92vw);background:#091824;border:1px solid #335265;border-radius:20px;color:white';
   d.innerHTML='<div class="micro">HAND CONTROLS · BETA</div><h2>Use your camera</h2><p>Point with your index finger. Pinch and release to select an app. Pinch a window title to move it. Pinch with both hands to resize.</p><p class="quiet">Desktop controls only. Use touch or a mouse inside embedded apps. On phones, windows fill the screen.</p><p class="quiet">Video stays on this device. The tracker downloads from Google and jsDelivr. No microphone. Press Esc or Stop camera to end.</p><div class="row"><button id="cancelHand">Cancel</button><button class="primary" id="enableHand">Start camera</button></div>';
   document.body.append(d);$('cancelHand').onclick=()=>d.close();$('enableHand').onclick=()=>{d.close();start()}
  }
  d.showModal()
 };
 label(false);$('stopCam').onclick=stop;window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
})();
