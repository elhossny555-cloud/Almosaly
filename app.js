/* حماية: منع فتح التطبيق داخل إطار موقع آخر */
if(window.top!==window.self){try{window.top.location=window.location.href}catch(e){document.documentElement.innerHTML=""}}
const $=id=>document.getElementById(id);
const prayers=[["الفجر"],["الشروق"],["الظهر"],["العصر"],["المغرب"],["العشاء"]];
const method={fajr:19.5,isha:17.5};
let cfg={lat:null,lon:null,city:"موقعي الحالي",asr:1,adhanOn:false},times=[],audioURL=null,lastPlayed="",shownDay="";
let counts={};
const azkar=[
["آية الكرسي","اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",1],
["الإخلاص","قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ",3],
["الفلق","قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ",3],
["الناس","قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ",3],
["ذكر الصباح","أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",1],
["دعاء الحياة والموت","اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",1],
["سيد الاستغفار","اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",1],
["بسم الله الذي لا يضر","بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",3],
["رضيت بالله ربًا","رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",3],
["سبحان الله وبحمده","سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",100],
["أستغفر الله وأتوب إليه","أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",100],
["الصلاة على النبي ﷺ","اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ",10]
];
const rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI,norm=x=>(x%360+360)%360;
function julian(d){return d.getTime()/86400000+2440587.5}
function sun(j){let D=j-2451545,g=rad(norm(357.529+0.98560028*D)),q=norm(280.459+0.98564736*D),L=rad(norm(q+1.915*Math.sin(g)+.020*Math.sin(2*g))),e=rad(23.439-.00000036*D),dec=Math.asin(Math.sin(e)*Math.sin(L)),ra=norm(deg(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))))/15,eq=(q/15-ra)*60;return{dec,eq}}
function ha(alt,lat,dec){let v=(Math.sin(rad(alt))-Math.sin(rad(lat))*Math.sin(dec))/(Math.cos(rad(lat))*Math.cos(dec));if(v<-1||v>1)return NaN;return deg(Math.acos(v))/15}
function dayTimes(date){let lat=Number(cfg.lat),lon=Number(cfg.lon);let j=julian(new Date(date.getFullYear(),date.getMonth(),date.getDate(),12))-lon/360,s=sun(j),noon=12-s.eq/60-lon/15;let rise=noon-ha(-.833,lat,s.dec),set=noon+ha(-.833,lat,s.dec),fajr=noon-ha(-19.5,lat,s.dec),dhuhr=noon+2/60,asrAlt=deg(Math.atan(1/(Number(cfg.asr)+Math.tan(Math.abs(rad(lat)-s.dec))))),asr=noon+ha(asrAlt,lat,s.dec),isha=noon+ha(-17.5,lat,s.dec);
 /* الحساب أعلاه بتوقيت UTC؛ نضيف فرق توقيت الجهاز (القاهرة +2 شتاءً و+3 صيفًا تلقائيًا) */
 let tz=-new Date(date.getFullYear(),date.getMonth(),date.getDate(),12).getTimezoneOffset()/60;
 return[fajr,rise,dhuhr,asr,set,isha].map(h=>h+tz)}
function atTime(d,h){let x=new Date(d);x.setHours(0,0,0,0);x.setMinutes(Math.round(h*60));return x}
function fmt(h){if(!Number.isFinite(h))return"غير متاح";let m=Math.round(h*60),d=new Date();d.setHours(0,0,0,0);d.setMinutes(m);return new Intl.DateTimeFormat("ar-EG",{hour:"numeric",minute:"2-digit"}).format(d)}
function bearing(){let a=rad(cfg.lat),b=rad(21.4225),dl=rad(39.8262-cfg.lon);return Math.round(norm(deg(Math.atan2(Math.sin(dl),Math.cos(a)*Math.tan(b)-Math.sin(a)*Math.cos(dl)))))}
function save(){localStorage.setItem("salatiConfig",JSON.stringify(cfg));localStorage.setItem("salatiCounts",JSON.stringify(counts))}
function render(){if(cfg.lat==null||cfg.lon==null){$("place").textContent="لم يتم تحديد الموقع بعد";$("prayerList").innerHTML='<div class="muted">اضغط «تحديد موقعي الحالي GPS» لعرض المواقيت.</div>';return}
 let now=new Date();shownDay=now.toDateString();times=dayTimes(now);$("place").textContent=cfg.city+" · "+cfg.lat.toFixed(4)+", "+cfg.lon.toFixed(4);$("dateLine").textContent=new Intl.DateTimeFormat("ar-EG",{weekday:"long",year:"numeric",month:"long",day:"numeric"}).format(now);
 $("prayerList").innerHTML=prayers.map((p,i)=>`<div class="prayer" id="pr${i}"><span class="pname">${p[0]}</span><span class="ptime">${fmt(times[i])}</span></div>`).join("");$("qibla").textContent=bearing()+"°";nextPrayer()}
function nextPrayer(){if(cfg.lat==null)return;let now=new Date(),arr=times.map((t,i)=>({d:atTime(now,t),i})).filter(x=>Number.isFinite(times[x.i])&&x.d>now);if(!arr.length){let tomorrow=new Date(now);tomorrow.setDate(now.getDate()+1);arr=dayTimes(tomorrow).map((t,i)=>({d:atTime(tomorrow,t),i})).filter(x=>Number.isFinite(x.d.getTime()))}arr.sort((a,b)=>a.d-b.d);let n=arr[0];if(!n)return;$("nextName").textContent=prayers[n.i][0];let ms=n.d-now,h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000);$("countdown").textContent=[h,m,s].map(v=>String(v).padStart(2,"0")).join(":");prayers.forEach((_,i)=>$("pr"+i)?.classList.toggle("active",i===n.i))}
function renderDhikr(){$("adhkar").innerHTML=azkar.map((z,i)=>{let left=Math.max(0,z[2]-(counts[i]||0));return `<div class="dhikr"><strong>${z[0]}</strong><div class="dhikrtext">${z[1]}</div><div class="dhikrmeta"><span class="muted">المتبقي ${left} من ${z[2]}</span><button class="counter" data-i="${i}">${left} / ${z[2]}</button></div></div>`}).join("");$("adhkar").querySelectorAll("button").forEach(b=>b.onclick=()=>{let i=+b.dataset.i;counts[i]=Math.min(azkar[i][2],(counts[i]||0)+1);save();renderDhikr()})}
function locate(){if(!navigator.geolocation){$("status").textContent="متصفحك لا يدعم تحديد الموقع.";return} $("status").textContent="جارٍ تحديد موقع GPS…";navigator.geolocation.getCurrentPosition(pos=>{cfg.lat=pos.coords.latitude;cfg.lon=pos.coords.longitude;cfg.city="موقعي الحالي";save();render();$("status").textContent="تم تحديد موقعك بنجاح. طريقة الحساب: الهيئة المصرية العامة للمساحة."},err=>{$("status").textContent="تعذر تحديد الموقع. تأكد من السماح للموقع من إعدادات Safari وأن الصفحة تعمل عبر HTTPS، ثم حاول مرة أخرى.";},{enableHighAccuracy:true,timeout:20000,maximumAge:300000})}
$("gpsBtn").onclick=locate;$("settingsBtn").onclick=()=>$("settings").scrollIntoView({behavior:"smooth"});$("saveBtn").onclick=()=>{cfg.asr=+$("asr").value;cfg.adhanOn=$("adhanOn").checked;save();render();$("status").textContent="تم حفظ الإعدادات."};
$("audio").onchange=e=>{let f=e.target.files[0];if(f&&(!/^audio\//.test(f.type)||f.size>30*1024*1024)){$("status").textContent="الملف غير مقبول. اختر ملف صوت (MP3 أو M4A) لا يزيد عن 30 ميجابايت.";e.target.value="";return}if(f){if(audioURL)URL.revokeObjectURL(audioURL);audioURL=URL.createObjectURL(f);$("adhanPlayer").src=audioURL;$("status").textContent="تم تحميل ملف الأذان. اضغط «تجربة الأذان» للتأكد من الصوت."}};
$("testBtn").onclick=()=>{if(!$("adhanPlayer").src){alert("تعذر العثور على ملف الأذان.");return}$("adhanPlayer").currentTime=0;$("adhanPlayer").play().catch(()=>alert("تعذر تشغيل الصوت. اضغط مرة أخرى وراجع إعدادات الصوت."))};
$("notifyBtn").onclick=async()=>{if(!("Notification"in window)){alert("الإشعارات غير مدعومة في هذا المتصفح.");return}let p=await Notification.requestPermission();$("status").textContent=p==="granted"?"تم السماح بالإشعارات. تذكّر أن التنبيه يعتمد على بقاء التطبيق/المتصفح نشطًا، ولا يضمن iPhone تشغيله بعد الإغلاق.":"لم يتم منح إذن الإشعارات."};
$("resetDhikr").onclick=()=>{if(confirm("هل تريد إعادة ضبط جميع العدادات؟")){counts={};save();renderDhikr()}};
function checkPrayer(){if(!cfg.adhanOn||cfg.lat==null)return;let n=new Date(),key=n.toDateString()+"-"+n.getHours()+"-"+n.getMinutes();if(key===lastPlayed)return;for(let i of [0,2,3,4,5]){if(Number.isFinite(times[i])&&Math.abs(n.getHours()*60+n.getMinutes()-Math.round(times[i]*60))===0){lastPlayed=key;$("adhanPlayer").currentTime=0;$("adhanPlayer").play().catch(()=>{});if("Notification"in window&&Notification.permission==="granted")new Notification("حان موعد صلاة "+prayers[i][0]);break}}}
const ok=(v,m)=>typeof v==="number"&&Number.isFinite(v)&&Math.abs(v)<=m;
function sanitize(c){const good=ok(c.lat,90)&&ok(c.lon,180);return{lat:good?c.lat:null,lon:good?c.lon:null,city:"موقعي الحالي",asr:c.asr===2?2:1,adhanOn:c.adhanOn===true}}
try{cfg=sanitize({...cfg,...JSON.parse(localStorage.getItem("salatiConfig")||"{}")});const rc=JSON.parse(localStorage.getItem("salatiCounts")||"{}");counts={};azkar.forEach((z,i)=>{const v=Number(rc[i]);if(Number.isFinite(v)&&v>0)counts[i]=Math.min(z[2],Math.floor(v))})}catch(e){}
$("asr").value=cfg.asr;$("adhanOn").checked=!!cfg.adhanOn;render();renderDhikr();if(cfg.lat==null)locate();setInterval(()=>{if(cfg.lat!=null&&new Date().toDateString()!==shownDay)render();nextPrayer();checkPrayer()},1000);
/* تثبيت التطبيق: أندرويد (زر مباشر) وآيفون (تعليمات) */
let deferredPrompt=null;const isStandalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
function showInstall(t,btn){if(isStandalone())return;$("installText").textContent=t;$("installBtn").classList.toggle("hidden",!btn);$("installCard").classList.remove("hidden")}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;showInstall("ثبّت Almosaly على شاشتك الرئيسية ليعمل مثل أي تطبيق، وحتى بدون إنترنت.",true)});
window.addEventListener("appinstalled",()=>$("installCard").classList.add("hidden"));
$("installBtn").onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installCard").classList.add("hidden")};
if(isIOS)showInstall("للتثبيت على آيفون: افتح الصفحة في Safari، ثم اضغط زر المشاركة ⬆ واختر «إضافة إلى الشاشة الرئيسية».",false);
else setTimeout(()=>{if(!deferredPrompt)showInstall("للتثبيت: افتح قائمة المتصفح ⋮ واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».",false)},3000);
/* iPhone يمنع تشغيل الصوت تلقائيًا قبل أول لمسة، فنفتح الصوت عند أول لمسة */
let unlocked=false;function unlockAudio(){if(unlocked)return;unlocked=true;const a=$("adhanPlayer");a.muted=true;a.play().then(()=>{a.pause();a.currentTime=0;a.muted=false}).catch(()=>{a.muted=false;unlocked=false})}
document.addEventListener("touchend",unlockAudio,{once:true});document.addEventListener("click",unlockAudio,{once:true});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
