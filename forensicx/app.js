'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const key='fx-archive-v1';
let db={},ar=navigator.language.startsWith('ar'),saved=true,tab=0,filter=-1,focus=1,active=null;
try{db=JSON.parse(localStorage.getItem(key)||'{}');ar=db.ar??ar}catch{saved=false}
const t=(en,arab)=>ar?arab:en,tr=s=>s.split('~')[ar?1:0]||s.split('~')[0],id=n=>'FX-'+String(n+1).padStart(2,'0');
const level=n=>[t('Beginner','مبتدئ'),t('Intermediate','متوسط'),t('Advanced','متقدم')][n];
const type=k=>({mail:t('Email','بريد إلكتروني'),log:t('System log','سجل النظام'),auth:t('Access record','سجل الوصول'),photo:t('Image metadata','بيانات الصورة'),file:t('File record','سجل ملف'),web:t('Browser history','سجل التصفح')})[k];
const icons={
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',log:'M3 4h18v16H3zM6 9l3 3-3 3m6 0h5',auth:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',web:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',file:'M5 2h10l4 4v16H5zM9 10h6M9 14h6M9 18h4',photo:'M2 4h20v16H2zM3 18l6-7 5 5 3-4 5 6M16 8h.1',
 arrow:'M4 12h16M13 5l7 7-7 7',folder:'M2 6q0-2 2-2h6l3 3h7q2 0 2 2v10H2zM2 10h20',clock:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 6v6l4 2',star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',tick:'M4 12l5 5L20 6',pin:'M9 3h10v2l-2 1v6l3 4H5l4-4V6L7 5V3zM12 16v6',scan:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M8 14V9a4 4 0 0 1 8 0v4l-1 4M12 9v4l-1 4M5 11v3M19 11v3',
 down:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5'};
const icon=k=>'<svg class="'+k+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const btn=(a,label,c='btn')=>'<button class="'+c+'" data-a="'+a+'">'+label+'</button>';
const chip=c=>'<span class="chip l'+c.level+'">'+level(c.level)+'</span>';
function art(){
 let paths='';
 for(let i=0;i<14;i++){
 const r=9+i*4.2;
 paths+='<path d="M'+(138-r)+' '+(140+i%4*6)+' C'+(145-r)+' 112 '+(128-r)+' '+(104-r)+' 138 '+(104-r)+' C'+(138+r)+' '+(104-r)+' '+(148+r)+' 131 '+(132+r-i*.7)+' '+(173-i*1.5)+'"/>';
 }
 return '<svg class="art" viewBox="0 0 400 300" aria-hidden="true"><defs><linearGradient id="card" x2=".8" y2="1"><stop stop-color="#324356"/><stop offset="1" stop-color="#111820"/></linearGradient><linearGradient id="folder" x2=".1" y2="1"><stop stop-color="#ffbf81"/><stop offset="1" stop-color="#b35a29"/></linearGradient></defs><g transform="translate(82 34) rotate(9 130 100)"><rect x="12" y="12" width="247" height="198" rx="14" fill="#91522e"/><path fill="url(#folder)" d="M0 50V8Q0 0 10 0h84l24 21h128q12 0 12 12v168q0 12-12 12H12q-12 0-12-12Z"/></g><g transform="translate(36 41) rotate(-8 140 100)"><rect width="271" height="218" rx="10" fill="url(#card)" stroke="#7990a0"/><g stroke="#ffbc7f" stroke-width="2.1" fill="none">'+paths+'</g><g stroke="#a9c5d5" stroke-width="2" fill="none"><path d="M25 51V24h30m160 0h30v27M25 165v27h30m160 0h30v-27"/></g><path stroke="#ffbc75" d="M15 111h240"/><path stroke="#ffbd7840" stroke-width="9" d="M15 111h240"/></g><g transform="translate(242 188) rotate(8)"><rect rx="4" width="120" height="48" fill="#f3e7d2"/><path stroke="#20252a" stroke-width="23" stroke-dasharray="2 2 4 2 1 2 3 1 2 4" d="M10 19h100"/><text x="10" y="42" font-size="9" font-family="monospace" fill="#121820">FX / EVIDENCE</text></g></svg>'
}
const states=()=>archive.map(c=>db[c.id]||{});
function save(){
 try{localStorage.setItem(key,JSON.stringify(db))}catch{saved=false;$('foot').innerHTML=footer()}
}
function footer(){return '<span>'+t('Fictional training cases','قضايا تدريبية خيالية')+' · '+(saved?t('Saved in this browser','الحفظ في هذا المتصفح'):t('Session only','هذه الجلسة فقط'))+'</span><a href="../" target="_top">↖ '+t('Back to portfolio','رجوع للموقع')+'</a>'}
const caseTitle=c=>'<bdi class="num">'+id(c.id)+'</bdi>';
const state=()=>db[active.id];
function render(){
 document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';
 $('bar').innerHTML=btn('home',icon('scan')+'<span dir="ltr">Forensic<b>X</b></span><small>'+t('Digital Forensics Lab','مختبر الأدلة الرقمية')+'</small>','brand')+'<div class="cluster">'+btn('guide',t('How to play','طريقة اللعب'),'')+btn('lang',t('العربية','English'),'')+'<a href="../" target="_top">↖ '+t('Portfolio','الموقع')+'</a></div>';
 $('foot').innerHTML=footer();$('root').innerHTML=active?work():home();
 const chosen=document.querySelector('.source.active');if(chosen&&innerWidth<=660){const p=chosen.parentNode;p.scrollLeft+=chosen.getBoundingClientRect().left-p.getBoundingClientRect().left-(p.clientWidth-chosen.offsetWidth)/2}
}
function home(){
 const list=states(),best=list.reduce((v,s)=>v+(s.best||0),0),done=list.filter(s=>s.best===100).length;
 const next=archive.find(c=>db[c.id]&&!db[c.id].result&&db[c.id].best!==100)||archive.find(c=>db[c.id]?.best!==100)||archive[0];
 return '<section class="hero">'+art()+'<div class="eyebrow">'+t('Case spotlight','قضية مختارة')+' · '+caseTitle(next)+'</div><h1>'+tr(next.title)+'</h1><p>'+tr(next.summary)+'</p><div class="cluster">'+btn('open:'+next.id,(db[next.id]?t('Resume case','متابعة القضية'):t('Start investigation','ابدأ التحقيق'))+icon('arrow'),'btn primary')+chip(next)+'</div></section><div class="stats">'+[['folder',10,t('Cases','قضايا')],['tick',done+' / 10',t('Solved','محلولة')],['star',best,t('Total points','مجموع النقاط')]].map(([k,n,l])=>'<div class="fact">'+icon(k)+'<strong dir="ltr">'+n+'</strong><span>'+l+'</span></div>').join('')+'</div><div class="row library"><h2>'+t('Case files','ملفات القضايا')+'</h2><div class="tabs">'+[-1,0,1,2].map(n=>btn('filter:'+n,n<0?t('All cases','الكل'):level(n),filter===n?'on':'')).join('')+'</div></div><div class="list">'+archive.filter(c=>filter<0||c.level===filter).map(c=>{
 const s=list[c.id];return btn('open:'+c.id,caseTitle(c)+'<span class="name"><span class="icon">'+icon(c.items[0].type)+'</span><span><b>'+tr(c.title)+'</b><small>'+t('6 exhibits','٦ أدلة')+' · <bdi>'+c.date+'</bdi></small></span></span>'+chip(c)+'<small class="'+(s.best===100?'good':'')+'">'+(s.best!=null?t('Best ','الأفضل ')+s.best+'/100':s.seen?t('In progress','قيد التحقيق'):t('Not started','لم تبدأ'))+'</small>'+icon('arrow'),'case')
 }).join('')+'</div>'
}
function illustration(r){
 const frame=r.file;
 let shape='';
 if(frame==='platform.jpg'){
  shape='<path d="M0 75H560V160H0Z" fill="#24394d"/><path d="M0 31H560V70H0Z" fill="#4a6374"/><path d="M30 117H540M20 135H550" stroke="#dcaa63" stroke-width="2"/><text x="54" y="58" fill="#eefaff" font-size="21">PIER 4</text>';
  for(const x of [252,328])shape+='<g transform="translate('+x+' 53)" fill="#09121c"><circle r="12"/><path d="M-12 13H12L21 50H10V78H2V50H-3V78H-11V50H-19Z"/></g>';
  shape+='<path d="M120 0h171l167 160h-80Z" fill="#e9f4e3" opacity=".27"/><rect x="200" y="41" width="190" height="23" fill="#f3f5d9" opacity=".97"/>'
 }else if(['arrival.jpg','exit.jpg'].includes(frame)){
  shape='<path d="M0 120h560" stroke="#879aab" stroke-width="4"/><path d="M90 36h220v24h64l55 36v24H90Z" fill="#b5c8cf"/><path d="M318 68h49l37 25h-86Z" fill="#192633"/><circle cx="157" cy="120" r="20" fill="#07101b"/><circle cx="367" cy="120" r="20" fill="#07101b"/><text x="186" y="96" fill="#102535" font-size="46" font-weight="bold">'+(frame==='arrival.jpg'?'42':'24')+'</text>'
 }else if(frame==='panel.jpg'){
  shape='<rect x="125" y="20" width="310" height="120" rx="9" fill="#415360"/><rect x="145" y="34" width="270" height="92" fill="#0c202a"/><text x="175" y="93" fill="#91e9bd" font-size="37">T8   3°C</text>'
 }else{
  shape='<path d="M0 95H560V160H0Z" fill="#285574"/><path d="M60 99V76H140V45H190V98M345 96V15H357V96" fill="#94acb6"/><path d="M296 36H449L345 16L300 36M420 36V71" stroke="#ffc783" stroke-width="4" fill="none"/><path d="M175 89H421L395 117H206Z" fill="#0b1626"/><path d="M25 121h124m85 19h119m52-13h111" stroke="#79a1bc" stroke-width="4"/>';
  if(frame==='frame-78.jpg')shape='<g transform="translate(560 0) scale(-1 1)">'+shape+'</g>';
  if(frame==='wide.jpg')shape='<g transform="translate(-60 -18) scale(1.22)">'+shape+'</g>'
 }
 return '<svg class="scene" role="img" aria-label="'+esc(ar?r.note:r.raw)+'" viewBox="0 0 560 160"><title>'+r.file+'</title><g font-family="monospace">'+shape+'<text x="12" y="18" font-size="12" fill="#ccdeee">SIMULATION / '+frame+'</text></g></svg>'
}

function work(){
 const c=active,s=state(),records=c.items;
 if(tab===0&&!s.seen.includes(focus)){s.seen.push(focus);save()}
 const heading='<div class="row crumb">'+btn('home','‹ '+t('Case files','ملفات القضايا'),'muted')+caseTitle(c)+chip(c)+'</div><div class="brief"><h1>'+tr(c.title)+'</h1><p>'+tr(c.summary)+'</p></div><div class="tools row"><div class="tabs">'+[t('Evidence','الأدلة')+' '+s.seen.length+'/6',t('Timeline','التسلسل الزمني'),s.result?t('Results','النتيجة'):t('Report','التقرير')].map((n,i)=>btn('tab:'+i,n,i===tab?'on':'')).join('')+'</div><small dir="ltr">'+c.date+' · UTC</small></div>';
 const memo='<div class="panel memo"><label for="notes">'+t('Investigator notes','ملاحظات المحقق')+'</label><textarea dir="auto" id="notes" maxlength="4000" placeholder="'+t('Connect exhibit IDs, times and observations…','اربط أرقام الأدلة بالأوقات والملاحظات…')+'">'+esc(s.notes)+'</textarea><small>'+t('Included in your export. Notes are not graded.','تُضاف الملاحظات للتقرير دون تقييم آلي.')+'</small></div>';
 if(tab===2)return heading+report(c,s);
 const evidenceTitle=e=>'<span class="icon">'+icon(e.type)+'</span><span><bdi><b>'+e.file+'</b></bdi><small>'+type(e.type)+'</small></span>';
 if(tab===1)return heading+'<p>'+t('Ordered by record time. Compare embedded timestamps separately.','الترتيب حسب وقت التسجيل. قارن الأوقات داخل السجلات بشكل منفصل.')+'</p><div class="list timeline panel sources">'+[...records].sort((a,b)=>a.time.localeCompare(b.time)).map(e=>btn('view:'+e.id,'<span class="time">'+e.time+'</span>'+evidenceTitle(e)+'<span class="num">E0'+e.id+'</span>'+icon('arrow'),'source')).join('')+'</div>'+memo;
 const r=records[focus-1],pinned=s.pins.includes(focus);
 return heading+'<div class="split"><div class="panel sources">'+records.map(e=>btn('view:'+e.id,evidenceTitle(e)+'<bdi class="num">'+(s.pins.includes(e.id)?'★ ':s.seen.includes(e.id)?'✓ ':'')+'E0'+e.id+'</bdi>','source '+(focus===e.id?'active':''))).join('')+'</div><div><div class="panel"><div class="row"><small>'+type(r.type)+' · '+r.time+' UTC</small>'+btn('pin',icon('pin')+(pinned?t('Unpin','إلغاء التثبيت'):t('Pin','تثبيت')),'btn '+(pinned?'warn':''))+'</div><h2 dir="ltr" class="between">'+r.file+'</h2><div class="raw" dir="ltr"><header class="mono">E0'+r.id+' / '+(r.type==='photo'?'IMAGE METADATA':'RECORD EXTRACT')+'</header>'+(r.type==='photo'?illustration(r):'')+'<pre>'+esc(r.raw.replaceAll(';','\n'))+'</pre></div>'+(ar?'<p>'+r.note+'</p>':'')+'<div class="row between">'+btn('view:'+(focus===1?6:focus-1),t('Previous','السابق'))+btn(focus===6?'tab:2':'view:'+(focus+1),(focus===6?t('Write report','كتابة التقرير'):t('Next exhibit','الدليل التالي'))+icon('arrow'),'btn primary')+'</div></div>'+memo+'</div></div>'
}
const order=(c,j)=>[[1,0,2],[0,2,1],[2,1,0],[1,2,0],[2,0,1],[0,1,2]][(c.id*7+j*5+Math.floor(c.id/3))%6];
function questions(c){
 const [a,b]=[[1,3],[2,1],[4,2],[3,1],[1,4],[2,5],[2,4],[1,6],[4,3],[5,4]][c.id];
 const early=[c.items[a-1],c.items[b-1]].sort((a,b)=>a.time.localeCompare(b.time));
 return [...c.questions,{text:'Which record was logged first?~أي سجل تم تسجيله أولاً؟',opts:early.map(e=>e.file),why:early.map(e=>e.file+' · '+e.time+' UTC').join(' → ')}]
}
function grade(c,s){return questions(c).map((q,i)=>i===3?(s.ans[i]===0?10:0):(s.ans[i]===0?20:0)+(s.refs[i]===q.ref?10:0))}
const score=(c,s)=>grade(c,s).reduce((a,b)=>a+b,0);
function report(c,s){
 const result=s.result,total=score(c,s);
 let html='<div class="stack report"><div class="panel">'+(result?'<div class="row"><h2>'+(total===100?t('Case solved','تم حل القضية'):t('Report reviewed','تمت مراجعة التقرير'))+'</h2><bdi class="score">'+total+'/100</bdi></div><div class="progress"><i style="width:'+total+'%"></i></div>':'<h2>'+t('Investigation report','تقرير التحقيق')+'</h2>')+'<p>'+t('Each finding earns 20 points for the conclusion and 10 for the best supporting record. The final time comparison is worth 10.','لكل استنتاج صحيح 20 نقطة و10 للدليل الأقوى المؤيد للإجابة الصحيحة. مقارنة الوقت الأخيرة بـ10 نقاط.')+'</p><small>'+t('Pinned','المثبتة')+' · '+(s.pins.map(i=>'E0'+i).join(', ')||'—')+'</small></div>';
 html+=questions(c).map((q,i)=>{
 const choices=i===3?(c.id%2?[0,1]:[1,0]):order(c,i);
 const mark=grade(c,s)[i];
 const answer=choices.map(k=>'<label class="option"><input type="radio" name="q'+i+'" value="'+k+'" '+(s.ans[i]===k?'checked ':'')+(result?'disabled':'')+'>'+tr(q.opts[k])+'</label>').join('');
 const ref=i===3?'':'<label class="ref">'+t('Strongest supporting record','أقوى دليل مؤيد')+'<select data-ref="'+i+'" '+(result?'disabled':'')+'><option value="">'+t('Choose evidence','اختر الدليل')+'</option>'+c.items.map(e=>'<option value="'+e.id+'" '+(s.refs[i]===e.id?'selected':'')+'>'+(s.pins.includes(e.id)?'★ ':'')+'E0'+e.id+' · '+e.file+'</option>').join('')+'</select></label>';
 return '<section class="question"><h3>'+(i+1)+'. '+tr(q.text)+'</h3>'+answer+ref+(result?'<div class="answer"><b class="'+(mark===(i===3?10:30)?'good':'warn')+'">+'+mark+' · '+tr(q.opts[0])+'</b><p>'+tr(q.why)+'</p>'+(q.ref?btn('view:'+q.ref,t('Check evidence','راجع الدليل')+' E0'+q.ref,'good'):'')+'</div>':'')+'</section>'
 }).join('');
 if(s.notes)html+='<div class="panel"><h3>'+t('Investigator notes','ملاحظات المحقق')+'</h3><p style="white-space:pre-wrap;overflow-wrap:anywhere" dir="auto">'+esc(s.notes)+'</p></div>';
 return html+'<div class="cluster">'+(result?btn('export',icon('down')+t('Download report','تحميل التقرير'),'btn primary')+btn('retry',t('Retry','إعادة المحاولة'))+btn(c.id===9?'home':'open:'+(c.id+1),c.id===9?t('Case files','ملفات القضايا'):t('Next case','القضية التالية')):btn('submit',t('Submit report','تسليم التقرير'),'btn primary')+btn('tab:0',t('Review evidence','مراجعة الأدلة')))+'</div></div>'
}
function download(){
 const c=active,s=state();
 const text=['ForensicX / '+id(c.id)+' / '+tr(c.title),c.date+' UTC',t('Training scenario','سيناريو تدريبي'),score(c,s)+'/100',tr(c.summary),'',...questions(c).map((q,i)=>[tr(q.text),t('Your answer','إجابتك')+' — '+tr(q.opts[s.ans[i]]),q.ref?t('Cited','الدليل المختار')+' E0'+s.refs[i]+' / '+t('Expected','الدليل الصحيح')+' E0'+q.ref:'',t('Finding','الاستنتاج')+' — '+tr(q.opts[0]),tr(q.why),'+'+grade(c,s)[i]+'\n'].join('\n')),t('Notes','الملاحظات'),s.notes,'',...c.items.map(e=>'E0'+e.id+' / '+e.time+' / '+e.file+'\n'+e.raw+'\n')].join('\n');
 const url=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='ForensicX-'+id(c.id)+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)
}
let timeout;
function toast(message){$('toast').hidden=false;$('toast').textContent=message;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').hidden=true,3200)}
function route(){
 const c=archive.find(c=>location.hash==='#'+id(c.id));active=c;focus=1;tab=0;
 if(c){db[c.id]??={seen:[],pins:[],notes:'',ans:[],refs:[]};if(state().result)tab=2}
 render();window.scrollTo(0,0)
}
window.onhashchange=route;
document.addEventListener('input',e=>{if(e.target.id==='notes'){state().notes=e.target.value;save()}});
document.addEventListener('change',e=>{
 const v=e.target;if(!active||state().result)return;
 if(v.matches('[data-ref]'))state().refs[+v.dataset.ref]=+v.value;
 if(v.matches('[type=radio]'))state().ans[+v.name.slice(1)]=+v.value;save()
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 const [action,n]=b.dataset.a.split(':'),s=active?state():null;
 if(action==='home'){if(active)location.hash='';else window.scrollTo(0,0);return}
 if(action==='open'){location.hash=id(+n);return}
 if(action==='guide'){
  $('guide').innerHTML='<h2>'+t('How to investigate','طريقة التحقيق')+'</h2><p>'+t('1. Choose a case. Read the six fictional records and pin useful exhibits.','١. اختر قضية وافحص الأدلة الستة وثبّت ما يهمك.')+'</p><p>'+t('2. Compare the timeline with times inside each record. Write your own notes.','٢. قارن التسلسل الزمني بالأوقات داخل كل سجل واكتب ملاحظاتك.')+'</p><p>'+t('3. Answer the questions, cite evidence and submit locally. Earn 100 points to solve a case. Your highest score counts.','٣. أجب عن الأسئلة واربطها بالأدلة ثم سلّم التقرير محلياً. احصل على 100 نقطة لحل القضية. تُحتسب أفضل نتيجة.')+'</p><p>'+t('Notes and scores stay in this browser. Download your report to keep a copy.','تبقى ملاحظاتك ونتائجك في هذا المتصفح. حمّل التقرير للاحتفاظ بنسخة.')+'</p>'+btn('close',t('Got it','فهمت'),'btn primary');$('guide').showModal();return
 }
 if(action==='close'){$('guide').close();return}
 if(action==='lang'){ar=!ar;db.ar=ar}
 if(action==='filter')filter=+n;
 if(action==='tab')tab=+n;
 if(action==='view'){focus=+n;tab=0}
 if(action==='pin')s.pins=s.pins.includes(focus)?s.pins.filter(i=>i!==focus):s.pins.concat(focus);
 if(action==='submit'){
  if([0,1,2,3].some(i=>s.ans[i]==null||(i<3&&!s.refs[i]))){toast(t('Answer all four questions and cite three exhibits.','أجب عن الأسئلة الأربعة واختر ثلاثة أدلة.'));return}
  s.result=true;s.best=Math.max(s.best||0,score(active,s))
 }
 if(action==='retry'){s.ans=[];s.refs=[];s.result=false;focus=1;tab=0}
 if(action==='export'){download();return}
 save();render();if(['submit','retry'].includes(action)||(action==='view'&&innerWidth<=660))window.scrollTo(0,0)
});
route();
