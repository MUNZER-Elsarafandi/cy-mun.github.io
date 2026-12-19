'use strict';
const $=id=>document.getElementById(id),key='forensicx.lab.2',esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let store={},persistent=true,ar=navigator.language.startsWith('ar'),c=null,s,pack,tab=0,mode=0,file=0,page=0,filter=-1,epoch=0,search='',timer,busy=false;
try{store=JSON.parse(localStorage.getItem(key)||'{}');ar=store.ar??ar}catch{persistent=false}
const t=(a,b)=>ar?b:a,tr=x=>x.split('~')[ar?1:0],statusOf=k=>store[k.code]||{},solved=k=>statusOf(k).passed,points=()=>cases.reduce((a,k)=>a+(statusOf(k).best||0),0),count=()=>cases.filter(solved).length;
const tier=k=>[t('Fieldwork','ميداني'),t('Specialist','تخصصي'),t('Expert','خبير')][k.level];
const gate=k=>[0,2,5][k.level],access=k=>solved(k)||count()>=gate(k);
const rank=()=>[t('Trainee','متدرب'),t('Investigator','محقق'),t('Examiner','فاحص'),t('Lead examiner','كبير الفاحصين')][count()>=10?3:count()>=5?2:count()>=2?1:0];
const paths={mark:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6M7 9h10M7 12h7M7 15h5',folder:'M2 5h8l2 3h10v12H2zM2 11h20',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',arrow:'M3 12h18m-7-7 7 7-7 7',badge:'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15 7 22l5-3 5 3-1-7',download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',file:'M5 2h10l4 4v16H5zM9 10h6M9 14h6M9 18h4',time:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 6v6l4 2',chat:'M3 4h18v13H9l-6 4zM7 9h10M7 12h7',notes:'M5 2h14v20H5zM3 6h4M3 12h4M3 18h4M10 7h6M10 11h6'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>',btn=(a,l,cl='btn')=>'<button class="'+cl+'" data-a="'+a+'">'+l+'</button>',tag=k=>'<span class="tag">'+tier(k)+'</span>',options=(a,act,sel,cl='tabs')=>'<div class="'+cl+'">'+a.map((l,i)=>btn(act+':'+i,l,i===sel?'on':'')).join('')+'</div>';
function toast(msg){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=msg;timer=setTimeout(()=>$('toast').hidden=true,3600)}
function save(){try{localStorage.setItem(key,JSON.stringify(store))}catch{persistent=false;toast(t('Storage unavailable. Export before leaving.','تعذر الحفظ. صدّر تقريرك قبل المغادرة.'))}}
function modal(title,content){
 $('modal').innerHTML='<div class="row"><h2>'+title+'</h2>'+btn('close','×','btn tiny')+'</div>'+content;
 if(!$('modal').open)$('modal').showModal()
}
function help(){
 modal(t('Field manual','دليل التحقيق'),'<p>'+t('1. Open a case and download the ZIP. Inspect copies only. All people, records and camera displays are fictional. Use the built-in tools or open the files locally.','١. افتح قضية ونزّل حزمة ZIP. افحص النسخ فقط. جميع الأشخاص والسجلات والشاشات المصورة خيالية. استخدم الأدوات المدمجة أو حلّل الملفات خارج الموقع.')+'</p><p>'+t('2. Pin records by ID. Search the merged timeline by badge, job or session. Camera time is local. Subtract the signed timezone and then subtract the signed clock error.','٢. ثبّت السجلات بمعرّفاتها وابحث في التسلسل الزمني. لتحويل وقت الصورة اطرح فرق المنطقة ثم اطرح خطأ الساعة مع مراعاة الإشارات.')+'</p><p>'+t('3. Present a relevant file to each interviewee. Use the statement ID for both answers. Wording in the original records is preserved in English.','٣. واجه كل شخص بملف مناسب. استخدم معرّف الإفادة نفسه للردّين. احتفظنا بنص الأدلة والإفادات بالإنجليزية.')+'</p><p>'+t('4. Type each answer and cite two exact record IDs in either order. The letter pair shows the source types. A correct answer earns 12 points, plus 8 for a correct pair. Your written analysis is not graded. Reach 80 to solve a case. Only your best score counts.','٤. اكتب الإجابة ومعرّفي السجلين بأي ترتيب. الحرفان يوضحان المصدرين. الإجابة الصحيحة بـ12 نقطة وتضيف الأدلة الصحيحة 8 نقاط. التحليل النصي لا يُقيّم. تحتاج 80 لحل القضية وتُحسب أفضل نتيجة فقط.')+'</p><p>'+t('Solve 2 cases to unlock Specialist and 5 for Expert. Finish all 10 for your personalised training certificate. All progress is local to this browser.','حل قضيتين لفتح المستوى التخصصي و5 لفتح الخبير. بعد حل العشر تحصل على شهادة تدريب باسمك. التقدم محلي في هذا المتصفح.')+'</p>'+btn('close',t('Got it','فهمت'),'btn primary'))
}
function artwork(){
 let tracks='',blocks='';
 for(let i=0;i<19;i++){const r=26+i*4;tracks+='<ellipse cx="222" cy="145" rx="'+r*1.41+'" ry="'+r*.69+'" stroke="'+(i%4?'#9586e8':'#e3dbff')+'" stroke-opacity="'+(.33+i*.025)+'" stroke-width="'+(i%4?1:2)+'" stroke-dasharray="'+(i+5)+' 3 49 1" transform="rotate(-12 222 145)"/>'}
 for(let i=0;i<24;i++)blocks+='<path d="M'+(80+i*9)+' 239v'+(i%3?13:24)+'" stroke="#ad9dff" opacity=".56" stroke-width="'+(i%4+1)+'"/>';
 return '<svg class="art" viewBox="0 0 470 320" aria-hidden="true"><defs><pattern id="grid" width="21" height="21" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1" fill="#b9a2ff" opacity=".3"/></pattern><linearGradient id="card" x2=".8" y2="1"><stop stop-color="#42485e"/><stop offset="1" stop-color="#10121f"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#grid)"/><g transform="translate(0 10) rotate(-12 225 160)"><rect x="54" y="58" width="348" height="208" rx="26" fill="#100f1a" stroke="#7066a1"/><rect x="54" y="42" width="348" height="208" rx="26" fill="url(#card)" stroke="#b09ce6"/><rect x="67" y="55" width="322" height="182" rx="20" fill="#0c1020" stroke="#55497e"/>'+blocks+'</g>'+tracks+'<ellipse cx="222" cy="145" rx="32" ry="17" transform="rotate(-12 222 145)" fill="#b3a5f8"/><ellipse cx="222" cy="145" rx="13" ry="7" fill="#14142c"/><path d="M350 164 247 150 355 184Z" fill="#cec9fa"/><circle cx="354" cy="174" r="19" fill="#5b5290" stroke="#ded9ff"/><circle cx="354" cy="174" r="7" fill="#161933"/><path d="M28 144H438" stroke="#c1ff88" stroke-width="2"/><path d="M28 144H438" stroke="#c1ff88" stroke-opacity=".13" stroke-width="14"/><g fill="#c1ff88"><rect x="307" y="215" width="123" height="32" rx="5"/><text x="321" y="236" fill="#192417" font-size="13" font-family="monospace">FX / LAB 02</text></g></svg>'
}
function home(){
 const next=cases.find(k=>access(k)&&!solved(k)&&store[k.code])||cases.find(k=>access(k)&&!solved(k));
 return '<div class="hero">'+artwork()+'<div class="eyebrow">'+t('Digital forensics / lab 02','الأدلة الرقمية / الجزء الثاني')+'</div><h1>'+t('Trace the evidence.','تتبّع الأدلة.')+'</h1><p>'+t('Open real files from fictional investigations. Check the timestamps, question witnesses and defend every finding with two records.','افحص ملفات فعلية من تحقيقات خيالية. راجع الأوقات، واستجوب الشهود، وادعم كل استنتاج بسجلّين.')+'</p><div class="group">'+(next?btn('open:'+next.code,(store[next.code]?t('Resume','تابع'):t('Investigate','حقّق في'))+' <bdi>'+next.code+'</bdi>'+icon('arrow'),'btn primary'):btn('cert',icon('badge')+t('Certificate','الشهادة'),'btn primary'))+btn('help',t('Field manual','دليل التحقيق'))+'</div></div><div class="stats">'+[['badge',rank(),t('Rank','الرتبة')],['folder',count()+' / 10',t('Solved','تم حلها')],['star',points()+' XP',t('Best scores','مجموع النقاط')]].map(([i,n,l])=>'<div class="stat">'+icon(i)+'<strong dir="auto">'+n+'</strong><span>'+l+'</span></div>').join('')+'</div><div class="row"><h2>'+t('Case archive','أرشيف القضايا')+'</h2>'+options([t('All','الكل'),...([0,1,2].map(level=>tier({level})))],'filter',filter+1)+'</div><div class="grid">'+cases.filter(k=>filter===-1||k.level===filter).map(k=>{
  const st=statusOf(k);
  return '<section class="card dossier"><div class="row"><div class="group"><bdi class="mono purple">'+k.code+'</bdi>'+tag(k)+'</div><small>'+k.rows+' '+t('records','سجلاً')+'</small></div><div><h3>'+tr(k.title)+'</h3><p>'+tr(k.brief)+'</p></div><div class="row"><span class="mono '+(st.passed?'green':'muted')+'">'+(st.best!=null?st.best+' / 100 XP':store[k.code]?t('In progress','قيد التحقيق'):t('9 files · 3 interviews','٩ ملفات · ٣ مقابلات'))+'</span>'+(access(k)?btn('open:'+k.code,icon('folder')+(st.passed?t('Review','مراجعة'):t('Open case','فتح القضية'))):btn('locked:'+gate(k),icon('lock')+t('Solve '+gate(k)+' cases','المطلوب '+gate(k)+' قضايا'),'btn tiny'))+'</div></section>'
 }).join('')+'</div><div class="card row space"><div><h3>'+t('Certificate of completion','شهادة إتمام التدريب')+'</h3><p>'+t('Complete all ten investigations to earn a named certificate.','أكمل التحقيقات العشرة لتحصل على شهادة باسمك.')+'</p></div>'+btn('cert',icon('badge')+(count()===10?t('Create certificate','إصدار الشهادة'):count()+' / 10'))+'</div>'
}
function draw(){
 document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';
 $('bar').innerHTML=btn('home',icon('mark')+'<span dir="ltr">Forensic<em>X</em></span><code>2.0</code>','brand')+'<div class="group">'+btn('help',t('Guide','الدليل'),'')+btn('language',t('العربية','English'),'')+'<a href="../forensicx/">'+t('Part 1','الجزء الأول')+'</a><a href="../" target="_top">↖ '+t('Portfolio','الموقع')+'</a></div>';
 $('foot').innerHTML='<span>'+t('Simulated evidence · ','أدلة تدريبية · ')+(persistent?t('Progress saved on this browser','التقدم محفوظ بالمتصفح'):t('Temporary session','جلسة مؤقتة'))+'</span><div class="group"><a href="../forensicx/">'+t('Part 1','الجزء الأول')+'</a><a href="../" target="_top">'+t('Portfolio','الموقع')+' ↗</a></div>';
 $('lab').innerHTML=!c?home():pack?workspace():'<section class="card"><h2>'+c.code+'</h2><p>'+t('Checking evidence integrity…','جارٍ فحص سلامة الأدلة…')+'</p></section>';
 if(c&&pack){
  if(tab===0&&mode===0&&pack.files[file].rows||tab===1)table();
  for(const q of ['.nav .on','.file.active']){const el=document.querySelector(q);if(el){const p=el.parentElement;if(p.scrollWidth>p.clientWidth)p.scrollLeft+=el.getBoundingClientRect().left-p.getBoundingClientRect().left-(p.clientWidth-el.offsetWidth)/2}}
 }
}
async function route(){
 const token=++epoch;
 if(pack)pack.files.forEach(f=>URL.revokeObjectURL(f.url));
 c=cases.find(k=>location.hash==='#'+k.code);pack=null;tab=mode=page=file=0;search='';busy=false;
 if(c&&!access(c)){toast(t('Complete earlier cases first.','أكمل القضايا السابقة أولاً.'));c=null;history.replaceState(null,'',location.pathname)}
 window.scrollTo(0,0);draw();if(!c)return;
 try{
  const result=await inspect(c);if(token!==epoch){result.files.forEach(f=>URL.revokeObjectURL(f.url));return}
  pack=result;s=store[c.code]??={answers:{},pins:[],talk:{},notes:'',brief:'',attempts:0};
  if(s.graded)tab=4;save();draw()
 }catch(err){
  if(token!==epoch)return;
  $('lab').innerHTML='<div class="card stack"><p>'+t('The evidence could not be verified. Reload over HTTPS or download the original ZIP.','لم نتمكن من التحقق من الحزمة. أعد المحاولة عبر HTTPS أو نزّل الملف الأصلي.')+'</p>'+btn('reload',t('Retry','إعادة المحاولة'))+zip()+'</div>';console.warn(err)
 }
}
const zip=()=>'<a class="btn primary" href="'+c.code+'.zip" download>'+icon('download')+t('Download ZIP','تنزيل ZIP')+'</a>';
function workspace(){
 const tabs=[['file',t('Evidence','الأدلة')],['time',t('Timeline','الخط الزمني')],['chat',t('Interviews','الاستجواب')],['notes',t('Board','اللوحة')+' ('+s.pins.length+')'],['folder',s.graded?t('Results','النتيجة'):t('Report','التقرير')]];
 return '<div class="row">'+btn('home','‹ '+t('Case archive','أرشيف القضايا'),'purple')+'<div class="group"><bdi class="mono">'+c.code+' / '+c.day+'</bdi>'+tag(c)+'</div></div><div class="row space"><div><h1 class="title">'+tr(c.title)+'</h1><p class="brief">'+tr(c.brief)+'</p></div>'+zip()+'</div>'+options(tabs.map(([i,l])=>icon(i)+l),'tab',tab,'nav')+[viewer,timeline,interviews,board,report][tab]()
}
const pin=id=>btn('pin:'+id,(s.pins.includes(id)?'★ ':'☆ ')+id,'mono '+(s.pins.includes(id)?'green':'purple'));
function searchable(){return '<input id="query" type="search" dir="auto" placeholder="'+t('Filter by ID, time, actor or value','ابحث بالمعرّف أو الوقت أو الشخص أو القيمة')+'" value="'+esc(search)+'"><div id="rows"></div>'}
function table(){
 const timeline=tab===1,f=pack.files[file];
 const rows=(timeline?pack.timeline.map(a=>[a.row[0],a.row[1],pack.files[a.i].name,a.row.slice(2).join(' · ')]):f.rows).filter(row=>search.toLowerCase().trim().split(/\s+/).every(v=>row.join(' ').toLowerCase().includes(v)));
 const headers=timeline?['ID','UTC','File','Record']:columns[file];
 $('rows').innerHTML='<small>'+rows.length+' '+t('records · select an ID to pin','سجلاً · اضغط المعرّف لتثبيته')+'</small><div class="scroll" dir="ltr"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr class="'+(s.pins.includes(r[0])?'marked':'')+'"><td>'+pin(r[0])+'</td>'+r.slice(1).map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function viewer(){
 const f=pack.files[file];
 let data;
 if(mode===1)data='<pre class="hex" dir="ltr">'+esc(hex(f.data,page))+'</pre><div class="row">'+btn('prev','− 256','btn tiny')+'<code>'+page+' / '+f.data.length+'</code>'+btn('next','+ 256','btn tiny')+'</div>';
 else if(mode===2)data='<div class="stack"><b class="green">SHA-256 · '+t('Verified','تم التحقق')+'</b><code class="hash">'+f.hash+'</code><p>'+t('Select a local copy of this file to compare bytes. Nothing is uploaded.','اختر نسخة محلية من هذا الملف لمقارنة البصمة. لا يتم رفع الملف.')+'</p><input type="file" id="check"><strong id="verdict" role="status"></strong></div>';
 else if(f.rows)data=(file===3?'<code class="purple" dir="ltr">history.sqlite / SELECT * FROM history</code>':'')+searchable();
 else if(f.exif)data='<img src="'+f.url+'" alt="P01 simulated camera still"><pre dir="ltr">'+esc(Object.entries(f.exif).map(a=>a.join(' = ')).join('\n'))+'</pre>';
 else data='<pre dir="ltr">'+esc(f.raw)+'</pre>';
 return '<div class="layout"><aside class="card left">'+pack.files.map((r,i)=>btn('file:'+i,icon('file')+'<span dir="ltr"><code>'+r.name+'</code><small>'+r.data.length+' B</small></span>','file '+(file===i?'active':''))).join('')+'</aside><section class="card stack"><div class="row"><h3 dir="ltr">'+f.name+'</h3><div class="group">'+([0,4,5].includes(file)?pin(file===0?'M01':'P01'):'')+'<a class="btn tiny" href="'+f.url+'" download="'+f.name+'">'+icon('download')+t('Save file','حفظ الملف')+'</a></div></div>'+options([t('Inspect','فحص'),'Hex','SHA-256'],'mode',mode)+data+'<div class="row"><small class="green">✓ '+t('9 files verified','تم التحقق من ٩ ملفات')+'</small>'+btn('tab:4',t('View questions','عرض الأسئلة'),'btn tiny')+'</div></section></div>'
}
function timeline(){return '<div class="card stack"><h2>'+t('Merged timeline','الخط الزمني الموحّد')+'</h2><p>'+t('UTC event headers from email, access, system and history. Compare the photo clock and any embedded times separately.','أوقات السجلات بالتوقيت العالمي للبريد والوصول والنظام والتصفح. قارن ساعة الصورة والأوقات الداخلية بشكل مستقل.')+'</p>'+searchable()+'</div>'}
function interviews(){
 return '<p>'+t('Compare accounts. Present one corroborating or conflicting file to unlock each follow-up. Witnesses may be mistaken.','قارن الأقوال. واجه كل شخص بملف يدعم كلامه أو يناقضه لفتح الرد الإضافي. قد يخطئ الشهود.')+'</p><div class="witness space">'+c.people.map(([id,n,r,v,k,a],i)=>'<section class="card"><div class="row"><div class="line"><div class="avatar">'+n[0]+'</div><div><h3>'+n+'</h3><small>'+r+'</small></div></div>'+pin(id)+'</div><blockquote dir="ltr" class="quote">'+esc(v)+'</blockquote>'+(s.talk[id]?'<small class="green">'+pack.files[k].name+'</small><p class="space" dir="ltr">'+esc(a)+'</p>':'<label>'+t('Present evidence','اعرض دليلاً')+'<select id="talk'+i+'"><option value="">—</option>'+pack.files.slice(0,6).map((f,j)=>'<option value="'+j+'">'+f.name+'</option>').join('')+'</select></label>'+btn('ask:'+i,t('Question again','اسأل مجدداً'),'btn tiny'))+'</section>').join('')+'</div>'
}
function board(){
 const records=Object.fromEntries(pack.timeline.map(x=>[x.row[0],x.row.slice(1).join(' · ')]));
 records.M01=pack.files[0].raw;records.P01=JSON.stringify(pack.files[4].exif)+' / '+pack.files[5].raw;c.people.forEach(([id,n,r,v,k,a])=>records[id]=n+' / '+v+(s.talk[id]?' '+a:''));
 return '<div class="stack"><div class="card"><label class="field">'+t('Working notes','ملاحظات التحقيق')+'<textarea id="notes" dir="auto" maxlength="8000">'+esc(s.notes)+'</textarea></label><small>'+t('Include IDs and reasons. Saved locally.','دوّن المعرّفات والأسباب. الحفظ محلي.')+'</small></div>'+(s.pins.length?s.pins.map(i=>'<div class="card"><div class="row">'+pin(i)+btn('pin:'+i,t('Unpin','إزالة التثبيت'),'muted')+'</div><p dir="ltr" style="white-space:pre-wrap">'+esc(records[i])+'</p></div>').join(''):'<p>'+t('Pin evidence in the viewer or timeline to compare it here.','ثبّت الأدلة من العارض أو الخط الزمني لتقارنها هنا.')+'</p>')+'</div>'
}
function report(){
 const locked=s.graded?' readonly':'';
 const field=(k,i,label)=>'<label>'+label+'<input autocomplete="off" spellcheck="false" dir="ltr" data-key="'+k+i+'" maxlength="65" value="'+esc(s.answers[k+i])+'"'+locked+'></label>';
 return '<div class="stack report"><section class="card stack"><div class="row"><h2>'+t('Case report','تقرير القضية')+'</h2><span class="score" dir="ltr">'+(s.graded?s.score+' / 100':'AX / 05')+'</span></div>'+
 (s.graded?'<b class="'+(s.score>=80?'green':'amber')+'">'+(s.score>=80?t('Case cleared','اكتملت القضية'):t('Review required · 80 points to pass','تحتاج لمراجعة · المطلوب 80 نقطة'))+'</b>':'')+
 '<p>'+t('Enter short values exactly as recorded, in English. Use HH:MM for times and numbers without units. Cite two precise record IDs, in either order. The letter pair identifies the two sources.','اكتب القيم المختصرة بالإنجليزية كما في الملفات، والأوقات بصيغة HH:MM والأرقام دون وحدات. استشهد بمعرّفين دقيقين بأي ترتيب. الحرفان يوضحان المصدرين.')+'</p><code dir="ltr">M · Mail / A · Access / J · System / H · History / P · Photo / W · Witness</code><small>'+t('Pinned','المثبتة')+' · '+s.pins.join(' / ')+'</small></section>'+
 c.questions.map(([q,a,b,h,src],i)=>'<section class="card"><small class="purple" dir="ltr">0'+(i+1)+' / 05 &nbsp; · &nbsp; '+src.join(' + ')+'</small><h3>'+tr(q)+'</h3><div class="inputs">'+field('v',i,t('Finding','الإجابة'))+field('a',i,t('Record ID','معرّف السجل'))+field('b',i,t('Record ID','معرّف السجل'))+'</div>'+
 (s.graded?'<div class="response"><b class="'+(s.marks[i][0]&&s.marks[i][1]?'green':'amber')+'">'+(s.marks[i][0]?s.marks[i][1]?t('20 / 20 · Supported','20 / 20 · مدعوم'):t('12 / 20 · Recheck citations','12 / 20 · راجع الأدلة'):t('0 / 20 · Recheck finding','0 / 20 · راجع الاستنتاج'))+'</b><p>'+tr(h)+'</p></div>':'<details><summary>'+t('Hint','تلميح')+'</summary><p>'+tr(h)+'</p></details>')+'</section>').join('')+
 '<div class="card stack"><label class="field">'+t('Investigator conclusion','خلاصة المحقق')+'<textarea id="brief" dir="auto" maxlength="4000"'+locked+'>'+esc(s.brief)+'</textarea></label><small>'+t('Explain the event and one limitation of the evidence. At least 40 characters. Only the structured answers and citations are scored.','اشرح ما حدث وحدود ما تثبته الأدلة في 40 حرفاً على الأقل. يُقيّم النظام الإجابات والأدلة المحددة فقط.')+'</small><div class="group">'+(s.graded?btn('export',icon('download')+t('Report .txt','تحميل التقرير'),'btn primary')+btn('revise',t('Revise','تعديل'))+btn('home',t('Archive','الأرشيف'))+(count()===10?btn('cert',t('Certificate','الشهادة')):''):btn('submit',t('Submit locally','تسليم محلي'),'btn primary')+btn('tab:0',t('Review files','مراجعة الأدلة')))+'</div></div></div>'
}
function digits(x){return x.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim().toLowerCase()}
async function submit(){
 if(s.graded||busy)return;
 const pairs=[];
 for(let i=0;i<5;i++){
  const [v,a,b]=['v','a','b'].map(k=>digits(s.answers[k+i]||''));
  if(!v||![a,b].every(x=>/^[amjhpw]\d{2}$/.test(x))||a===b){toast(t('Check finding and two different IDs for question ','راجع الإجابة ومعرّفين مختلفين للسؤال ')+(i+1));return}
  pairs.push([v,[a,b].sort().join(',')])
 }
 if(s.brief.trim().length<40){toast(t('Add a conclusion of at least 40 characters.','اكتب خلاصة من 40 حرفاً على الأقل.'));return}
 const snapshot=c,token=epoch;busy=true;
 const marks=await Promise.all(pairs.map(async ([v,refs],i)=>[await digest(snapshot.code+':'+v)===snapshot.questions[i][1],await digest(snapshot.code+':'+refs)===snapshot.questions[i][2]]));
 if(token!==epoch)return;
 busy=false;s.marks=marks;s.score=marks.reduce((v,[a,b])=>v+(a?b?20:12:0),0);
 s.graded=true;s.attempts++;s.best=Math.max(s.best||0,s.score);s.passed=s.best>=80;
 if(count()===10&&!store.date)store.date=new Date().toISOString().slice(0,10);
 save();tab=4;draw();scrollTo(0,0)
}
function download(name,data,mime){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function exportReport(){
 const lines=['ForensicX 2.0 / '+c.code+' / '+tr(c.title),c.day+' UTC / Training simulation',s.score+' / 100','ZIP SHA-256: '+c.sum,'',...c.questions.map((q,i)=>[tr(q[0]),s.answers['v'+i]+' ['+s.answers['a'+i]+', '+s.answers['b'+i]+']',(s.marks[i][0]?s.marks[i][1]?20:12:0)+' / 20',tr(q[3]),''].join('\n')),t('Conclusion','الخلاصة'),s.brief,'',t('Pinned records','السجلات المثبتة'),s.pins.join(', '),t('Notes','ملاحظات'),s.notes,'',pack.files[8].raw];
 download(c.code+'-Report.txt','\ufeff'+lines.join('\n'),'text/plain;charset=utf-8')
}
function cert(){
 if(count()<10){toast(t('Complete all 10 cases first.','أكمل القضايا العشر أولاً.'));return}
 modal(t('Training certificate','شهادة التدريب'),'<p>'+t('A personal record of practice, not professional accreditation. The name stays on your device.','سجل شخصي للتدريب وليس اعتماداً مهنياً. يبقى الاسم على جهازك.')+'</p><label class="field">'+t('Full name','الاسم الكامل')+'<input id="student" dir="auto" maxlength="55"></label><div class="group space">'+btn('svg',t('Save certificate','حفظ الشهادة'),'btn primary')+btn('printcert',t('Print / PDF','طباعة / PDF'))+'</div>')
}
function issue(print){
 const name=$('student').value.trim();if(!name){$('student').focus();return}
 const svg='<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" width="1400" height="990" viewBox="0 0 1400 990"><rect width="1400" height="990" fill="#faf9ff"/><rect x="34" y="34" width="1332" height="922" fill="none" stroke="#362560" stroke-width="4"/><path d="M75 240H1325M75 800H1325" stroke="#a899ce" stroke-width="2"/><g text-anchor="middle" fill="#1c1c38" font-family="Arial,sans-serif"><text x="700" y="155" font-size="46" font-weight="bold">ForensicX 2.0</text><text x="700" y="206" font-size="22" letter-spacing="5">DIGITAL FORENSICS LAB</text><text x="700" y="350" font-family="Georgia,serif" font-size="72">Certificate of Completion</text><text x="700" y="432" font-size="26">Presented to</text><text x="700" y="535" font-weight="bold" fill="#533795" font-size="'+Math.min(68,Math.floor(1130/name.length))+'">'+esc(name)+'</text><text x="700" y="639" font-size="30">Completed ten simulated investigations across three levels.</text><text x="700" y="697" font-size="26">Evidence review · Timeline analysis · Witness interviews · Reporting</text><text x="700" y="762" font-size="26">Lead examiner   /   '+points()+' of 1000 XP   /   '+store.date+'</text><text x="700" y="862" font-size="23">cy-mun.com/forensicx-v2/</text><text x="700" y="908" font-size="21">Self-assessed training record. No professional accreditation.</text></g></svg>';
 if(!print)return download('ForensicX-Completion.svg',svg,'image/svg+xml');
 $('modal').close();$('print').innerHTML=svg;window.print()
}
function updateBar(){
 const el=document.querySelector('[data-a="tab:3"]');if(el)el.innerHTML=icon('notes')+t('Board','اللوحة')+' ('+s.pins.length+')'
}
document.addEventListener('input',e=>{
 const v=e.target;if(!c||!pack)return;
 if(v.id==='query'){search=v.value;table();return}
 if(v.id==='notes'||v.id==='brief')s[v.id]=v.value;
 else if(v.dataset.key)s.answers[v.dataset.key]=v.value;
 else return;save()
});
document.addEventListener('change',async e=>{
 if(e.target.id!=='check'||!e.target.files[0])return;
 const f=e.target.files[0],item=pack.files[file],out=$('verdict');
 const ok=f.size===item.data.length&&await digest(new Uint8Array(await f.arrayBuffer()))===item.hash;
 out.className=ok?'green':'amber';out.textContent=ok?t('Exact match','مطابقة تامة'):t('Different file','ملف مختلف')
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return;
 const [a,v]=el.dataset.a.split(':');
 if(a==='home'){if(c)location.hash='';else scrollTo(0,0);return}
 if(a==='language'){ar=!ar;store.ar=ar;save();draw();return}
 if(a==='help')return help();
 if(a==='close')return $('modal').close();
 if(a==='cert')return cert();
 if(a==='svg'||a==='printcert')return issue(a==='printcert');
 if(a==='open'){location.hash=v;return}
 if(a==='locked'){toast(t('Cases required: ','عدد القضايا المطلوبة ')+v);return}
 if(a==='filter'){filter=+v-1;draw();return}
 if(a==='reload')return route();
 if(!c||!pack)return;
 if(a==='tab'){tab=+v;search='';window.scrollTo(0,0)}
 if(a==='file'){file=+v;mode=page=0;search=''}
 if(a==='mode'){mode=+v;page=0}
 if(a==='prev')page=Math.max(0,page-256);
 if(a==='next')page=Math.min(Math.floor((pack.files[file].data.length-1)/256)*256,page+256);
 if(a==='pin'){
  s.pins=s.pins.includes(v)?s.pins.filter(i=>i!==v):[...s.pins,v];save();
  if(tab!==3){el.outerHTML=pin(v);updateBar();return}
 }
 if(a==='ask'){
  const w=c.people[+v];if($('talk'+v).value!==String(w[4]))return toast(t('Try a different exhibit linked to the statement.','جرّب ملفاً آخر يرتبط بالإفادة.'));
  s.talk[w[0]]=true;save()
 }
 if(a==='submit')return submit();
 if(a==='export')return exportReport();
 if(a==='revise'){s.graded=false;save();scrollTo(0,0)}
 draw()
});
window.addEventListener('hashchange',route);route();
