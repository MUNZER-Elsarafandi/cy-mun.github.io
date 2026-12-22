(()=>{
 const el=id=>document.getElementById(id),box=el('boot'),key='cy-mun.intro.1';
 if(!box.showModal)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const sequence=[['who','whoami',80,380],['identity','Munther Elsarafandi',430,1100],['role','Cloud & Cybersecurity',1150,1770],['start','Booting...',1920,2650]];
 let raf,timeout,fade;
 function close(){cancelAnimationFrame(raf);clearTimeout(timeout);clearTimeout(fade);if(box.open)box.close();box.classList.remove('closing')}
 function play(){
   close();box.showModal();
   try{sessionStorage.setItem(key,'1')}catch{}
   const start=performance.now();
   function step(){
     const ms=reduce.matches?3000:performance.now()-start;
     for(const [id,line,a,b] of sequence){
       const node=el(id),chars=Math.min(line.length,Math.max(0,Math.ceil((ms-a)*line.length/(b-a))));
       if(node.textContent!==line.slice(0,chars))node.textContent=line.slice(0,chars);
       node.classList.toggle('typing',ms>=a&&ms<b);
     }
     el("start").parentElement.style.visibility=ms<1840?"hidden":"visible";
     const pct=Math.min(100,Math.max(0,Math.floor((ms-1920)/10)));
     el('fill').style.width=pct+'%';el('percent').textContent=pct+'%';
     if(ms<3000)raf=requestAnimationFrame(step);
     else{el('start').textContent='Ready.';el('start').style.color='var(--mint)';
     timeout=setTimeout(()=>{box.classList.add('closing');fade=setTimeout(close,330)},reduce.matches?2000:370)}
   }
   el('start').style.color='';step();
 }
 el('skip').onclick=close;box.oncancel=e=>{e.preventDefault();close()};
 addEventListener('pagehide',close);
 document.addEventListener('DOMContentLoaded',()=>{el('replay').hidden=false;el('replay').onclick=play});
 let seen=false;try{seen=sessionStorage.getItem(key)==='1'}catch{}
 if(!seen&&!location.hash&&!reduce.matches)play();
})();
