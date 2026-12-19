// Fictional training records. Times are UTC except where the record states an offset.
const archive=`The Missing Employee~الموظفة المفقودة|2026-03-04|Maya missed a briefing. Her desk PC was active after she left. Trace the last verified events without assuming who used the keyboard.~مايا غابت عن الاجتماع، وظهر نشاط في حاسوبها بعد خروجها. تتبّع آخر الأحداث المؤكدة دون افتراض هوية المستخدم.
mail|08:13|change.eml|From: Maya Noor / To: Operations;Meeting moved to Pier 4. I will take the shuttle.;Message-ID: M-41|مايا كتبت أنها ستستقل الحافلة إلى الرصيف 4.
auth|08:24|gate.csv|Badge MN-17 / holder Maya Noor;North exit / OUT / accepted;Entry counter: 1|سُجل خروج بطاقة مايا من البوابة الشمالية.
web|08:07|history.db|User profile: maya / PC-17;Visit: shuttle.example/timetable;Destination filter: Pier 4|فتح ملف مايا في المتصفح جدول الحافلات.
log|08:42|task.log|PC-17 / job: Inventory;Trigger: daily schedule / account: SYSTEM;Interactive session: none|شغّل النظام مهمة جرد مجدولة دون جلسة تفاعلية.
photo|08:30|platform.jpg|Device: CAM-3 / Pier 4 shuttle bay;Frame 184 / two passengers;Faces obscured by glare|تظهر في اللقطة شخصيتان لا يمكن تمييز وجهيهما.
auth|08:21|session.evtx|PC-17 / user: maya;Action: workstation locked;Session 37|قُفلت جلسة مايا على الحاسوب.
Which destination did Maya state in writing?~ما الوجهة التي ذكرتها مايا في رسالتها؟|Pier 4~الرصيف 4|North office~المكتب الشمالي|Warehouse 3~المستودع 3|1|The message states an intention. It does not confirm arrival.~الرسالة توضح النية ولا تثبت الوصول.
What explains the 08:42 activity?~ما تفسير نشاط 08:42؟|A scheduled inventory job~مهمة جرد مجدولة|A person typing~شخص يكتب|A new sign-in~تسجيل دخول جديد|4|The task ran as SYSTEM without an interactive session.~نُفذت المهمة بحساب النظام دون جلسة تفاعلية.
What can the camera establish?~ماذا تثبت الكاميرا؟|Two people, identities unclear~شخصان مجهولا الهوية|Maya boarded~صعدت مايا|No passengers~لا يوجد ركاب|5|Glare prevents identification. A badge and a message cannot identify a face.~الوهج يحجب الوجوه، والبطاقة والرسالة لا تحددان هوية الراكب.
#
The Vanishing Draft~المسودة المختفية|2026-03-12|A designer reports a missing proposal. Establish what happened to the file and whether another copy survived.~أبلغ مصمم عن اختفاء مقترح. حدّد مصير الملف وهل بقيت نسخة منه.
file|14:22|recycle.idx|Item: proposal-v7.pdf / ID F72;Original: /design/pitches;Action: moved to recycle bin / session S8|نُقل الملف F72 إلى سلة المحذوفات من مجلد العروض.
web|14:08|downloads.db|Browser / download complete;proposal-v6.pdf / ID F60;Folder: Downloads|نُزّل الإصدار السادس إلى مجلد التنزيلات.
log|14:29|backup.log|Restore verification: PASS;Object F72 / proposal-v7.pdf;Snapshot 14:15 / 844 KB|نجح اختبار استرجاع الإصدار السابع من النسخة الاحتياطية.
auth|14:03|login.csv|Session S8 / shared kiosk K2;Account: design-team;Named operator: not recorded|الجلسة على حساب مشترك ولا يوجد اسم للمستخدم الفعلي.
file|14:12|save.journal|Design editor / save completed;ID F72 / size 844 KB;Path /design/pitches/proposal-v7.pdf|حُفظ الإصدار السابع في مجلد العروض.
mail|14:24|help.eml|From: Art desk / Subject: Missing file;The shortcut no longer opens.;No attachment|رسالة تفيد بتعطل اختصار الملف.
Which version went to the bin?~أي إصدار نُقل للسلة؟|v7|v6|v5|1|The recycle index associates F72 with version 7.~يربط فهرس السلة المعرّف F72 بالإصدار السابع.
Which copy was tested successfully?~أي نسخة اجتازت اختبار الاستعادة؟|14:15 snapshot~لقطة 14:15|Mail attachment~مرفق البريد|Browser download~تنزيل المتصفح|3|The backup log records a successful restore check for F72.~سجّل نظام النسخ اختبار استرجاع ناجح للملف F72.
Who removed it?~من أزاله؟|No individual identified~لم يُحدد شخص بعينه|The designer~المصمم|The backup operator~مسؤول النسخ|4|S8 used a shared account. Its activity cannot be assigned to a named person.~الحساب مشترك ولا يمكن نسبة النشاط لفرد محدد.
#
Two Invoices~فاتورتان|2026-04-02|Finance received two versions of an invoice. Compare the sender records and establish whether a payment went through.~استلمت المالية نسختين من فاتورة. قارن بيانات المرسل وتحقق من حالة الدفع.
mail|10:05|invoice-A.eml|From: accounts@harbor.example;Invoice H83 / beneficiary B-17;Sender validation: pass|الفاتورة الأولى تحمل المستفيد B-17.
mail|10:17|invoice-B.eml|Display: Harbor Accounts;From: accounts@harb0r.example;Invoice H83 / beneficiary B-91|تستخدم الرسالة الثانية صفراً في النطاق وتطلب مستفيداً مختلفاً.
file|09:00|vendor-register.csv|Approved supplier: Harbor;Domain: harbor.example;Registered beneficiary: B-17|السجل المعتمد يحدد نطاق المورد والمستفيد B-17.
web|10:21|payments.history|Page: bank.example/review;Reference: H83;Stage: preview|صفحة البنك كانت في مرحلة المعاينة.
log|10:26|payment.audit|H83 / request P29 / B-91;Final status: CANCELLED;Funds released: 0|أُلغي الطلب ولم تُصرف أموال.
auth|10:19|finance-login.log|Finance portal / session FN4;User: accounts-payable;Second factor accepted|تم تسجيل الدخول للبوابة المالية.
Which message uses a lookalike domain?~أي رسالة تستخدم نطاقاً مشابهاً؟|Invoice B~الفاتورة الثانية|Invoice A~الفاتورة الأولى|Neither~لا واحدة|2|The second sender substitutes a zero for the letter o.~استبدل المرسل الثاني حرف o بصفر.
Which beneficiary is approved?~من المستفيد المعتمد؟|B-17|B-91|P29|3|The vendor register is the source of approval.~سجل الموردين هو مرجع الاعتماد.
What was the payment outcome?~ما نتيجة الدفع؟|Cancelled before release~أُلغي قبل الصرف|Paid twice~دُفع مرتين|Still in preview~لا يزال في المعاينة|5|The final audit record takes precedence over a preview page.~سجل العملية النهائي أقوى من معاينة المتصفح.
#
A Clock Apart~فرق التوقيت|2026-05-01|A camera and a gate reader appear to disagree. Use the calibration record to place the photograph in UTC.~تختلف ساعة الكاميرا عن ساعة البوابة. استخدم سجل المعايرة لتحديد وقت الصورة بالتوقيت العالمي.
photo|09:20|arrival.jpg|Imported 09:20 UTC / device C2;EXIF original: 11:10:00 / UTC+02:00;Subject: van 42|وقت الاستيراد يختلف عن وقت التصوير المحلي.
auth|09:06|gate-read.log|Gate A / van 42;Ticket 438 / admitted;Clock source: UTC|دخلت المركبة 42 من البوابة أ.
log|09:00|calibration.txt|C2 clock reads 4 min FAST;Offset stable until 12:00 UTC;Gate clock accurate|ساعة الكاميرا متقدمة أربع دقائق والبوابة دقيقة.
mail|09:24|dispatch.eml|Subject: Van 42;Arrival image attached;Sent from dispatch desk|أُرسلت الصورة كمرفق لاحقاً.
photo|09:15|exit.jpg|Device C9 / UTC synchronised;Capture 09:15 / van 24;Direction: exit|الصورة لمركبة مختلفة تحمل الرقم 24.
file|09:22|catalog.csv|Asset C2-118 / arrival.jpg;Indexed 09:22;Import source C2|فُهرست الصورة بعد استيرادها.
Which raw local time is recorded?~ما الوقت المحلي الخام المسجّل؟|11:10|09:20|09:22|1|EXIF records capture time. The archive header records import time.~يسجل EXIF وقت الالتقاط، ويسجل رأس الملف وقت الاستيراد.
Which correction follows the timezone conversion?~ما التصحيح بعد تحويل المنطقة الزمنية؟|Subtract 4 minutes~اطرح 4 دقائق|Add 4 minutes~أضف 4 دقائق|No change~لا تعديل|3|A fast clock reads later than the real time. 09:10 becomes 09:06 UTC.~الساعة المتقدمة تعرض وقتاً لاحقاً. تصبح 09:10 فعلياً 09:06.
Which independent record agrees with the corrected image?~أي سجل مستقل يؤيد وقت الصورة المصحح؟|Gate A admission~دخول البوابة أ|Van 24 exit~خروج المركبة 24|Catalogue indexing~فهرسة الصورة|2|Van 42 entered at 09:06 UTC, matching the corrected capture.~تطابق دخول المركبة 42 مع وقت الالتقاط المصحح.
#
The Borrowed Drive~القرص المستعار|2026-05-16|A removable drive was returned to the wrong desk. Determine which operation completed and what it proves.~أعيد قرص إلى مكتب خاطئ. حدّد عملية النقل التي اكتملت وما الذي تثبته.
log|16:12|devices.log|PC-6 / mounted volume E;Serial: ORB-7 / label: MEDIA;Session K9|رُبط القرص ORB-7 بالحرف E.
file|16:17|transfer.csv|Job 82 / source: E:/slides.pdf;Destination: PC-6/Documents;Result: 31 KB copied|اكتمل نقل العرض من القرص إلى الحاسوب.
file|16:19|queue.csv|Job 83 / PC-6/budget.xlsx to E;Status: cancelled / bytes written: 0;Reason: read-only destination|أُلغي نقل الميزانية ولم تُكتب بيانات.
auth|16:09|session.log|PC-6 / K9 / guest-room;Kiosk access / no personal ID|حساب غرفة مشترك لا يحدد هوية شخص.
log|16:25|devices-2.log|PC-6 / mounted volume E;Serial: ORB-9 / label: MEDIA;Session K9|استُخدم الحرف نفسه لقرص آخر لاحقاً.
mail|16:30|return.eml|Subject: Found a drive;Label: MEDIA / serial not visible;Returned to reception|الرسالة تذكر تسمية القرص فقط.
Which serial was mounted for job 82?~ما الرقم التسلسلي أثناء المهمة 82؟|ORB-7|ORB-9|K9|1|The earlier mount covers 16:17. The label alone is ambiguous.~عملية الربط الأولى تغطي 16:17 والتسمية وحدها لا تكفي.
Which transfer completed?~ما اتجاه النقل المكتمل؟|Drive to PC~من القرص للحاسوب|PC to drive~من الحاسوب للقرص|PC to email~من الحاسوب للبريد|2|Job 82 copied the slides from E to Documents.~المهمة 82 نسخت العرض من E إلى المستندات.
Was budget.xlsx copied by job 83?~هل نُسخ ملف الميزانية بالمهمة 83؟|No bytes written~لم يُكتب شيء|Entire file copied~نُسخ كاملاً|Partially copied~نُسخ جزئياً|3|The job was cancelled with zero bytes written.~أُلغيت المهمة دون كتابة أي بايت.
#
The Ghost Login~الدخول الغامض|2026-06-07|Two cities appear in one account history within minutes. Reconstruct the session before declaring a second login.~ظهرت مدينتان في سجل حساب خلال دقائق. افحص الجلسة قبل افتراض دخول ثانٍ.
auth|07:52|identity.csv|Interactive sign-in / accepted;Session J12 / device D4;City estimate: Dublin|دخول تفاعلي ناجح للجلسة J12.
log|07:58|gateway.log|VPN client D4 connected;Exit node: NL-02 / Amsterdam;Profile: company|اتصل الجهاز ببوابة الشركة في أمستردام.
auth|08:00|refresh.csv|Session J12 / D4 / Amsterdam;Token refresh: success;Interactive sign-in: false|تجديد تلقائي للجلسة نفسها.
web|08:04|activity.db|Portal page / J12;Document viewed: rota;Device D4|فُتح جدول المناوبات بالجهاز نفسه.
mail|08:01|travel-alert.eml|Alert: possible impossible travel;Trigger: two IP city labels;Confidence: unverified|التنبيه مبني على تقدير موقع عنوان الشبكة.
auth|08:03|attempt.csv|Session request J13 / device D8;Result: rejected;Session created: false|رُفض طلب جلسة أخرى من جهاز مختلف.
What happened at 08:00?~ماذا حدث عند 08:00؟|Existing session refreshed~تجديد جلسة قائمة|New password login~دخول جديد بكلمة مرور|Session ended~انتهاء الجلسة|3|The record retains J12 and explicitly excludes interactive login.~استمر المعرّف J12 والسجل ينفي الدخول التفاعلي.
What best explains the city change?~ما التفسير الأقوى لتغيّر المدينة؟|VPN exit location~موقع بوابة VPN|Physical travel~سفر فعلي|New device at 08:00~جهاز جديد عند 08:00|2|D4 connected to the Amsterdam exit before the refresh.~اتصل الجهاز ببوابة أمستردام قبل التجديد.
How should J13 be reported?~كيف تصف J13؟|Rejected request~طلب مرفوض|Confirmed access~وصول مؤكد|Same as J12~مطابق لـ J12|6|The attempt failed. It merits separate review but does not prove access.~فشلت المحاولة وتستحق مراجعة مستقلة دون أن تثبت الوصول.
#
The Cropped Photograph~الصورة المقصوصة|2026-06-23|A news desk received a photo with no location tag. Determine the source and what the missing metadata means.~وصلت لغرفة الأخبار صورة بلا موقع. تتبّع المصدر وحدود الاستنتاج من البيانات المفقودة.
photo|12:04|frame-77.jpg|Original ID P77 / camera L3;Capture: 12:04 / location tag: Dock East;Resolution 4000 x 3000|يحمل الأصل P77 وسم موقع الرصيف الشرقي.
file|12:31|editor.xml|Input P77 / crop 16:9;Export ID X2 / sharing preset;Output 1600 x 900|أنشأ المحرر نسخة X2 بقص الأصل P77.
mail|12:38|submission.eml|Attachment: X2 / wide.jpg;Sender: desk@press.example;Caption: West Dock|التعليق يذكر الرصيف الغربي والمرفق X2.
photo|12:32|wide.jpg|ID X2 / 1600 x 900;Location: absent;EXIF camera: absent|النسخة المرسلة خالية من وسوم الموقع والكاميرا.
log|12:29|preset.ini|Profile: sharing;Strip metadata: GPS, camera model;Keep: colour profile|إعداد المشاركة يزيل بيانات الموقع وطراز الكاميرا.
photo|12:05|frame-78.jpg|ID P78 / camera L3;Location tag: Dock West;Resolution 4000 x 3000|صورة أخرى تحمل موقع الرصيف الغربي.
Which original produced X2?~ما مصدر X2؟|P77|P78|L3|2|The editor directly links input P77 to export X2.~يربط سجل المحرر P77 بالإخراج X2.
Why is the location absent?~لماذا اختفى وسم الموقع؟|Sharing preset removes it~إعداد المشاركة يحذفه|Camera never stored it~الكاميرا لم تسجله|Caption replaced it~التعليق استبدله|5|The selected export preset strips GPS fields.~يحذف الإعداد المختار حقول الموقع.
What location does the source tag support?~أي موقع يدعمه وسم المصدر؟|Dock East~الرصيف الشرقي|Dock West~الرصيف الغربي|Neither dock~لا أحدهما|1|P77 is tagged east. A tag alone does not independently verify physical location.~وسم P77 يشير للشرق ولا يكفي وحده لإثبات الموقع الفعلي.
#
Midnight Queue~طابور منتصف الليل|2026-07-12|An export notification arrived after a contractor’s access expired. Distinguish the request, processing and delivery.~وصل إشعار تصدير بعد انتهاء صلاحية متعاقد. افصل بين الطلب والتنفيذ والتسليم.
auth|00:02|expiry.log|Account C8 disabled;Interactive sessions revoked;Scope: interactive access|عُطّل الحساب وأُلغيت جلسات الدخول التفاعلية.
log|00:06|worker.log|Worker W3 / job Q71;Requester C8 / queued 23:56 UTC previous day;Result: export generated|أنشأ العامل التقرير بطلب سابق من C8 في اليوم السابق.
mail|00:09|notice.eml|Subject: Export ready / Q71;Link issued / attachment: none;Delivery: accepted|الإشعار يحتوي على رابط دون مرفق.
web|00:11|access.csv|Q71 / request GET / C8;Response: 403 / file bytes: 0;Reason: account disabled|رُفض الطلب ولم تُرسل بيانات الملف.
file|00:07|objects.csv|Q71 / report.csv / 81 KB;Access: private;Created by W3|الملف موجود في مساحة خاصة وأنشأه العامل.
auth|00:05|worker-auth.log|Principal: W3 / service identity;Scope: queued exports;Result: accepted|الهوية الخدمية مخولة بتنفيذ المهام المعلقة.
When was the export requested?~متى طُلب التصدير؟|Before expiry~قبل انتهاء الصلاحية|After expiry~بعد انتهاء الصلاحية|At notice delivery~عند تسليم الإشعار|2|The queue timestamp belongs to the previous day.~وقت إدراج الطلب يعود لليوم السابق.
Which identity was authorised to process the queue?~ما الهوية المخولة بمعالجة الطابور؟|W3|C8|Q71|6|W3 authenticated as a service for queued exports.~دخل W3 كخدمة لمعالجة الصادرات المعلقة.
What did the recorded download deliver?~ماذا سلّم طلب التنزيل المسجل؟|No file bytes~لا بيانات من الملف|81 KB|The entire archive~الأرشيف كاملاً|4|The request returned 403. A generated file and a link do not establish download.~رُفض الطلب، ووجود ملف ورابط لا يثبت تنزيله.
#
Echoes in the Cloud~أصداء السحابة|2026-08-03|A team folder vanished on three laptops. Use correlation IDs to separate the initiating event from the replicas.~اختفى مجلد من ثلاثة أجهزة. استخدم معرّفات الأحداث للفصل بين المصدر والنسخ المتزامنة.
log|13:07|laptop-b.log|B / folder R1 / delete;Direction: inbound sync;Parent event E88|حذف على الجهاز ب نتيجة مزامنة واردة.
file|13:02|move.journal|Device A / folder R1;Moved from Team to Archive;Local event L44|نقل الجهاز أ المجلد إلى الأرشيف.
log|13:05|cloud-sync.json|Event E88 / cause L44;Remove Team/R1 / add Archive/R1;Result: committed|سجلت السحابة إزالة المسار القديم وإضافة مسار جديد.
log|13:08|laptop-c.log|C / delete Team/R1;Direction: inbound sync;Parent event E88|حذف على الجهاز ج مرتبط بالحدث نفسه.
auth|13:01|account.log|A / generic studio login;Token shared by two workstations;Operator ID: unknown|الحساب عام ولا يسجل هوية المشغّل.
file|13:19|inventory.csv|Archive/R1 / 138 objects;Team/R1 / absent;Recovery check: 138 readable|تحقق الجرد من سلامة قراءة جميع العناصر في الأرشيف.
Where did the recorded chain begin?~أين بدأت سلسلة الأحداث؟|Device A~الجهاز أ|Device B~الجهاز ب|Device C~الجهاز ج|2|L44 was the local move that preceded E88.~النقل المحلي L44 سبق الحدث السحابي E88.
What did E88 commit?~ما التغيير الذي ثبّته E88؟|A path change~تغيير مسار|A permanent purge~حذف نهائي|A login reset~إعادة ضبط الدخول|3|The cloud transaction includes both removal and addition.~تضمنت العملية السحابية إزالة وإضافة معاً.
What is verified about the archived data?~ما المؤكد عن البيانات المؤرشفة؟|138 objects readable~138 عنصراً قابلاً للقراءة|All objects lost~فُقدت كل العناصر|Only names remain~بقيت الأسماء فقط|6|A later read check verified all 138 objects, without identifying the operator.~أكد فحص القراءة وجود العناصر دون تحديد هوية المنفّذ.
#
The Silent Warehouse~المستودع الصامت|2026-09-18|A cold-room dashboard showed a flat temperature during a communications gap. Reconcile cached readings, local samples and delayed uploads.~عرضت لوحة غرفة التبريد حرارة ثابتة أثناء انقطاع الاتصال. قارن القراءات المخزنة والعينات المحلية والرفع المتأخر.
log|18:14|dashboard.csv|Reading 3 C / sensor T6;Value source: cache / sample ID 90;Freshness: expired|عرضت اللوحة عينة منتهية الصلاحية من الذاكرة المؤقتة.
log|18:01|link.log|Gateway G4 offline;Affected sensor T6;Local buffering enabled|انقطع الاتصال وبدأ حفظ العينات محلياً.
file|18:26|buffer.csv|Uploaded 18:26 / T6 / sequence 91-93;UTC sample 18:05 = 4 C / 18:10 = 9 C;18:15 = 5 C / sensor check OK|وصلت عينات محلية متأخرة وسجلت 9 درجات عند 18:10.
mail|18:20|policy.eml|Policy active since January;Review any sample above 8 C;Continuous duration cannot be inferred between samples|تتطلب أي عينة فوق 8 درجات مراجعة، ولا يجوز استنتاج مدة مستمرة بين العينات.
log|18:25|reconnect.log|G4 link restored;Buffer drain started;Sequence 91 pending|عادت الشبكة وبدأ تفريغ المخزن.
photo|18:12|panel.jpg|Panel T8 / 3 C;Zone: loading bay;Device time verified|الصورة تخص مجساً مختلفاً في منطقة التحميل.
Why did the display remain flat?~لماذا بقيت القراءة ثابتة؟|Expired cached reading~قراءة قديمة مخزنة|Fresh T6 signal~إشارة جديدة من T6|Manual correction~تعديل يدوي|1|Sample 90 was explicitly stale. It cannot describe conditions at 18:14.~كانت العينة 90 قديمة ولا تثبت الظروف في 18:14.
Which verified sample warrants review?~أي عينة موثقة تتطلب مراجعة؟|18:10 / 9 C|18:26 / 9 C|18:12 / 3 C|3|The 9 C reading was sampled at 18:10. The upload came later.~قِيست 9 درجات عند 18:10، ثم رُفعت لاحقاً.
What can be said about duration above 8 C?~ماذا نعرف عن مدة تجاوز 8 درجات؟|Exact duration unknown~المدة الدقيقة غير معروفة|Exactly five minutes~خمس دقائق بالضبط|Entire outage~طوال الانقطاع|4|The policy distinguishes a threshold crossing from a continuous interval. Sparse samples cannot give an exact duration.~تفرّق السياسة بين تجاوز الحد ومدة استمراره. العينات المتباعدة لا تحدد المدة بدقة.`.trim().split('\n#\n').map((block,i)=>{
 const lines=block.split('\n').map(l=>l.split('|')), [title,date,summary]=lines[0];
 return {id:i,title,date,summary,level:i<3?0:i<7?1:2,items:lines.slice(1,7).map(([type,time,file,raw,note],j)=>({type,time,file,raw,note,id:j+1})),questions:lines.slice(7).map(([text,a,b,c,ref,why])=>({text,opts:[a,b,c],ref:+ref,why}))}
});
