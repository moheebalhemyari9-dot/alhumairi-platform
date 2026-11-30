const $=s=>document.querySelector(s);
const seed={
 candidates:[
 {id:1,code:"HM-C-001",field:"طبيب أسنان",specialty:"جراحة الفم والأسنان",experience:"5 سنوات",city:"صنعاء",status:"مرشح مبدئي",request:"HM-J-101",consent:false},
 {id:2,code:"HM-C-002",field:"ممرض/ة",specialty:"تمريض عام",experience:"3 سنوات",city:"تعز",status:"قيد المراجعة",request:"HM-J-102",consent:false},
 {id:3,code:"HM-C-003",field:"صيدلي",specialty:"صيدلة سريرية",experience:"7 سنوات",city:"عدن",status:"مرشح مبدئي",request:"HM-J-103",consent:true}
 ],
 requests:[
 {code:"HM-J-101",org:"مؤسسة طبية (اسم محجوب)",role:"طبيب أسنان",place:"صنعاء",need:"خبرة لا تقل عن 3 سنوات",status:"مفتوح"},
 {code:"HM-J-102",org:"مركز صحي (اسم محجوب)",role:"ممرض/ة",place:"تعز",need:"ترخيص مزاولة ساري",status:"مفتوح"},
 {code:"HM-J-103",org:"مستشفى (اسم محجوب)",role:"صيدلي",place:"عدن",need:"خبرة في الصيدلة السريرية",status:"مفتوح"}
 ],log:[]
};
let data=JSON.parse(localStorage.getItem("hm_blind_demo")||"null")||seed;
function save(){localStorage.setItem("hm_blind_demo",JSON.stringify(data));render()}
function log(msg){data.log.unshift({msg,time:new Date().toLocaleString("ar")});}
function candidateCards(){ $("#candidateList").innerHTML=data.candidates.map(c=>`<article class="card"><h3>${c.code}</h3><p>${c.field} · ${c.specialty}</p><p>الخبرة: ${c.experience} | الموقع: ${c.city}</p><span class="tag">${c.status}</span><span class="tag">${c.consent?"موافقة كشف مسجلة":"الهوية محجوبة"}</span><div class="actions"><button onclick="statusChange(${c.id})">تحديث الحالة</button><button onclick="requestConsent(${c.id})">طلب موافقة كشف</button></div></article>`).join("")}
function requestCards(){ $("#requestList").innerHTML=data.requests.map(r=>`<article class="card"><h3>${r.code}</h3><p>${r.role} — ${r.place}</p><p>${r.need}</p><span class="tag">${r.status}</span><p>${r.org}</p></article>`).join("")}
function consentCards(){let list=data.candidates.filter(c=>c.consent);$("#consentList").innerHTML=list.length?list.map(c=>`<article class="card"><h3>${c.code}</h3><p>${c.field} · ${c.specialty}</p><span class="tag">موافقة تجريبية مسجلة</span><p>يظل الكشف الفعلي متوقفاً على مراجعة الإدارة وتوثيق الموافقة في نظام حقيقي.</p><div class="actions"><button onclick="revoke(${c.id})">إلغاء الموافقة التجريبية</button></div></article>`).join(""):'<p>لا توجد موافقات كشف مسجلة حالياً.</p>'}
function auditCards(){$("#auditList").innerHTML=data.log.length?data.log.map(e=>`<div class="event">${e.msg}<small>${e.time}</small></div>`).join(""):'<p>لا توجد إجراءات مسجلة بعد.</p>'}
function render(){candidateCards();requestCards();consentCards();auditCards()}
window.statusChange=id=>{let c=data.candidates.find(x=>x.id===id);let states=["قيد المراجعة","مرشح مبدئي","مرسل للمؤسسة دون هوية","مقابلة مطلوبة","مغلق"];c.status=states[(states.indexOf(c.status)+1)%states.length];log(`تم تحديث حالة ${c.code} إلى: ${c.status}`);save()}
window.requestConsent=id=>{let c=data.candidates.find(x=>x.id===id);log(`تم تسجيل طلب موافقة كشف بيانات للرمز ${c.code} — لم يتم كشف أي بيانات.`);alert("تم تسجيل طلب الموافقة في النسخة التجريبية. يجب أخذ موافقة صريحة خارج النظام قبل أي كشف.");save()}
window.revoke=id=>{let c=data.candidates.find(x=>x.id===id);c.consent=false;log(`تم إلغاء الموافقة التجريبية للرمز ${c.code}`);save()}
$("#addCandidate").onclick=()=>{let n=Math.max(0,...data.candidates.map(c=>c.id))+1;let code="HM-C-"+String(n).padStart(3,"0");data.candidates.push({id:n,code,field:"مساعد طبي",specialty:"تخصص يحدد لاحقاً",experience:"غير محدد",city:"غير محدد",status:"قيد المراجعة",request:"غير مرتبط",consent:false});log(`إضافة بطاقة مرشح مجهّلة جديدة: ${code}`);save()}
$("#clearLog").onclick=()=>{if(confirm("هل تريد مسح سجل الإجراءات التجريبي؟")){data.log=[];save()}}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$("#"+b.dataset.tab).classList.add("active")});
$("#themeBtn").onclick=()=>{document.body.classList.toggle("dark");$("#themeBtn").textContent=document.body.classList.contains("dark")?"☀ الوضع النهاري":"☾ الوضع الليلي"};
render();