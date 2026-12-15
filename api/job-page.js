export default async function handler(req, res) {
  const supabaseUrl = "https://ivjkcfeijykqnivyvhrp.supabase.co";
  const publishableKey = "sb_publishable_Yk6aEZl4A5w17g6hY9MWZw_zK5DRRhM";
  const id = String(req.query?.id || "");
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));

  const sendUnavailable = (status = 404) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", "noindex, follow");
    res.setHeader("Cache-Control", "public, s-maxage=60");
    return res.end(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>الوظيفة غير متاحة | منصة الحميري</title></head><body style="font-family:Tahoma,Arial,sans-serif;max-width:760px;margin:50px auto;padding:20px;line-height:2"><h1>الوظيفة غير متاحة حالياً</h1><p>قد يكون الإعلان انتهى أو لم يعد منشوراً.</p><a href="/">العودة إلى منصة الحميري</a></body></html>`);
  };

  if (!uuidPattern.test(id)) return sendUnavailable(404);

  try {
    const endpoint = new URL(supabaseUrl + "/rest/v1/jobs");
    endpoint.searchParams.set("select", "id,title,specialty,country,city,status,employment_type,salary_min,salary_max,currency,expires_at,created_at,published_at,required_experience_years,description,requirements,housing_details,food_details,commission_details,working_hours,other_benefits");
    endpoint.searchParams.set("id", "eq." + id);
    endpoint.searchParams.set("status", "eq.published");
    endpoint.searchParams.set("limit", "1");

    const response = await fetch(endpoint, {
      headers: {
        apikey: publishableKey,
        Authorization: "Bearer " + publishableKey
      }
    });
    if (!response.ok) return sendUnavailable(503);

    const rows = await response.json();
    const job = Array.isArray(rows) ? rows[0] : null;
    if (!job) return sendUnavailable(404);

    const now = Date.now();
    const expiresAt = job.expires_at ? new Date(job.expires_at).getTime() : null;
    if (expiresAt && Number.isFinite(expiresAt) && expiresAt < now) return sendUnavailable(404);

    const title = String(job.title || "فرصة وظيفية").slice(0, 180);
    const specialty = String(job.specialty || "تخصص طبي أو إداري");
    const place = [job.city, job.country].filter(Boolean).join("، ") || "يحدد وفق تفاصيل الإعلان";
    const salary = (job.salary_min !== null || job.salary_max !== null)
      ? String(job.salary_min ?? "—") + " - " + String(job.salary_max ?? "—") + " " + String(job.currency || "")
      : "يحدد بعد المقابلة";
    const published = job.published_at || job.created_at || null;
    const date = published ? new Date(published).toLocaleDateString("ar-YE") : "—";
    const canonical = "https://alhumairi-platform.vercel.app/job/" + encodeURIComponent(id);
    const description = ("فرصة وظيفية: " + title + "، " + specialty + ". الموقع: " + place + ". التقديم عبر إدارة منصة الحميري مع الحفاظ على سرية جهة التوظيف.").slice(0, 300);
    const e = escapeHtml;
    const section = (heading, value) => { const clean = String(value ?? "").trim(); return clean ? `<section class="block"><h2>${heading}</h2><p>${e(clean)}</p></section>` : ""; };
    const schema = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": title + " | منصة الحميري",
      "description": description,
      "url": canonical,
      "datePublished": published || undefined,
      "publisher": { "@type": "Organization", "name": "منصة الحميري" }
    };

    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", "index, follow, max-image-preview:large");
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    return res.end(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#102b55"><meta name="robots" content="index,follow,max-image-preview:large">
<title>${e(title)} | وظائف منصة الحميري</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${e(canonical)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="منصة الحميري">
<meta property="og:locale" content="ar_YE"><meta property="og:title" content="${e(title)} | وظائف منصة الحميري">
<meta property="og:description" content="${e(description)}"><meta property="og:url" content="${e(canonical)}">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${e(title)} | وظائف منصة الحميري">
<meta name="twitter:description" content="${e(description)}">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
<style>
:root{--navy:#102b55;--gold:#c9a34a;--ink:#18253a;--muted:#667085;--line:#e6eaf0;--paper:#f5f7fb}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:Tahoma,Arial,sans-serif;line-height:1.85}
header{background:linear-gradient(125deg,#0c2144,#173d70);color:#fff;padding:22px 16px;border-bottom:3px solid var(--gold)}
.wrap{width:min(900px,calc(100% - 28px));margin:auto}header .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.brand{font-size:20px;font-weight:800;color:#fff;text-decoration:none}.back{color:#f4d98f;text-decoration:none}
main{padding:28px 0 46px}.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:clamp(18px,4vw,30px);box-shadow:0 12px 34px #14294a0d}
.eyebrow{color:#9a7423;font-weight:700;font-size:13px}h1{color:var(--navy);font-size:clamp(24px,4vw,34px);line-height:1.4;margin:8px 0 16px}
.meta{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}.chip{background:#f4f6fa;border:1px solid var(--line);border-radius:30px;padding:5px 12px;font-size:13px}
.salary{background:#102b55;color:#fff;border-right:4px solid var(--gold);padding:14px 18px;border-radius:12px;margin:18px 0}.salary strong{display:block;color:#f4d98f;font-size:21px}
.block{padding:15px 0;border-bottom:1px solid var(--line)}.block:last-of-type{border:0}.block h2{font-size:17px;color:var(--navy);margin:0 0 5px}.block p{margin:0;white-space:pre-line}
.notice{margin-top:20px;padding:14px;border:1px solid #ead9aa;background:#fffaf0;border-radius:12px;color:#604b1c}
.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}.btn{display:inline-block;text-decoration:none;border:0;border-radius:10px;padding:11px 18px;background:var(--navy);color:#fff;font:inherit;font-weight:700}
.btn.secondary{background:#fff;color:var(--navy);border:1px solid #cbd4e1}.actions .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px}.actions .btn.primary{background:linear-gradient(120deg,#173d70,#0b1f43);border:1px solid var(--gold);box-shadow:0 8px 18px #102b5522}.share-row{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:14px;padding-top:16px;border-top:1px solid var(--line)}.share-row span{font-size:13px;color:var(--muted);font-weight:700}.share-row a,.share-row button{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:7px 12px;border:1px solid var(--line);border-radius:10px;background:#f4f6fa;color:var(--navy);font:inherit;font-size:13px;font-weight:700;text-decoration:none;cursor:pointer}.empty-safe{display:none}footer{text-align:center;color:var(--muted);font-size:13px;padding:22px}
@media(max-width:600px){.actions{display:grid;grid-template-columns:1fr}.actions .btn{width:100%}.share-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.share-row span{grid-column:1/-1}.salary strong{font-size:19px}}
@media(prefers-color-scheme:dark){:root{color-scheme:dark;--ink:#e8edf6;--muted:#aab6c8;--line:#34445c;--paper:#0b1423}body{background:var(--paper);color:var(--ink)}.card{background:#142238;border-color:var(--line)}h1,.block h2{color:#f0d58b}.chip{background:#1c2d46;border-color:var(--line)}.btn.secondary{background:#182941;color:#f0d58b;border-color:#52627a}.notice{background:#342d1b;color:#f3dda2;border-color:#796333}}
</style>
</head>
<body>
<header><div class="wrap"><a class="brand" href="/">منصة الحميري</a><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><label for="jobLanguage" style="font-size:13px;color:#f4d98f">اللغة</label><select id="jobLanguage" aria-label="Language" style="padding:8px 10px;border-radius:9px;border:1px solid #c9a34a;background:#102b55;color:#fff;font:inherit"><option value="ar">العربية</option><option value="en">English</option><option value="fr">Français</option><option value="tr">Türkçe</option><option value="ur">اردو</option><option value="hi">हिन्दी</option></select><a class="back" id="jobBack" href="/#jobsSection">العودة إلى الوظائف ←</a></div></div></header>
<main class="wrap"><article class="card">
<span class="eyebrow">فرصة وظيفية منشورة عبر منصة الحميري</span>
<h1>${e(title)}</h1>
<div class="salary"><span>الراتب المعروض</span><strong data-salary-fallback="${(job.salary_min === null || job.salary_min === undefined) && (job.salary_max === null || job.salary_max === undefined) ? "true" : "false"}">${e(salary)}</strong></div>
<div class="meta"><span class="chip" data-specialty-fallback="${!job.specialty ? "true" : "false"}">${e(specialty)}</span><span class="chip" data-place-fallback="${!job.city && !job.country ? "true" : "false"}">${e(place)}</span><span class="chip" data-experience-fallback="${job.required_experience_years === null || job.required_experience_years === undefined ? "true" : "false"}">الخبرة: ${job.required_experience_years === null || job.required_experience_years === undefined ? "غير محددة" : e(job.required_experience_years + " سنة")}</span><span class="chip" data-type-fallback="${!job.employment_type ? "true" : "false"}">${e(job.employment_type || "نوع العمل غير محدد")}</span></div>
${section("الوصف الوظيفي", job.description)}
${section("الشروط والمتطلبات", job.requirements)}
${section("السكن", job.housing_details)}
${section("التغذية", job.food_details)}
${section("النسبة والعمولة", job.commission_details)}
${section("ساعات وأيام العمل", job.working_hours)}
${section("مزايا وبدلات أخرى", job.other_benefits)}
${published ? section("تاريخ النشر", date) : ""}
<div class="notice"><strong>الوساطة العمياء:</strong> لا يتم إظهار اسم جهة التوظيف أو بياناتها أو أرقام مسؤوليها. جميع الاستفسارات والتقديم والترشيح تتم حصرياً عبر إدارة منصة الحميري.</div>
<div class="actions"><a class="btn primary" href="/?job=${encodeURIComponent(id)}#jobsSection"><span aria-hidden="true">✦</span> التقديم عبر المنصة</a><a class="btn secondary" href="https://wa.me/967772689391?text=${encodeURIComponent("السلام عليكم، أستفسر عن فرصة: " + title + " (رقم الإعلان: " + id + ")")}"><span aria-hidden="true">◉</span> استفسار إدارة الحميري</a><a class="btn secondary" href="/#jobsSection">استعراض بقية الوظائف</a></div>
<div class="share-row"><span>مشاركة هذه الفرصة</span><a target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(title + " — " + canonical)}">واتساب</a><a target="_blank" rel="noopener noreferrer" href="https://t.me/share/url?url=${encodeURIComponent(canonical)}&text=${encodeURIComponent(title)}">تيليجرام</a><button type="button" id="copyJobLink">نسخ رابط الوظيفة</button></div>
</article></main>
<script>
(function(){
 const select=document.getElementById("jobLanguage"),langs=["ar","en","fr","tr","ur","hi"];
 const labels={
 ar:["اللغة","العودة إلى الوظائف ←","فرصة وظيفية منشورة عبر منصة الحميري","الراتب المعروض","الخبرة: ","غير محددة","نوع العمل غير محدد","الوصف الوظيفي","الشروط والمتطلبات","السكن","التغذية","النسبة والعمولة","ساعات وأيام العمل","مزايا وبدلات أخرى","تاريخ النشر","الوساطة العمياء:","لا يتم إظهار اسم جهة التوظيف أو بياناتها أو أرقام مسؤوليها. جميع الاستفسارات والتقديم والترشيح تتم حصرياً عبر إدارة منصة الحميري.","التقديم عبر المنصة","استفسار إدارة الحميري","استعراض بقية الوظائف","مشاركة هذه الفرصة","واتساب","تيليجرام","نسخ رابط الوظيفة","تم نسخ الرابط ✓","انسخ الرابط من شريط العنوان","يحدد بعد المقابلة","تخصص طبي أو إداري","يحدد وفق تفاصيل الإعلان","غير محددة"],
 en:["Language","Back to jobs ←","Published opportunity via Al-Humairi Platform","Displayed salary","Experience: ","Not specified","Employment type not specified","Job description","Terms and requirements","Accommodation","Meals","Commission","Working hours and days","Other benefits and allowances","Publication date","Blind recruitment:","The employer's name, details and contact numbers are not displayed. All inquiries, applications and referrals are handled exclusively by Al-Humairi central administration.","Apply through the platform","Contact Al-Humairi administration","Browse other jobs","Share this opportunity","WhatsApp","Telegram","Copy job link","Link copied ✓","Copy the link from the address bar","To be discussed at interview","Medical or administrative specialty","As specified in the job details","Not specified"],
 fr:["Langue","Retour aux offres ←","Offre publiée via la plateforme Al-Humairi","Salaire affiché","Expérience : ","Non précisée","Type d’emploi non précisé","Description du poste","Conditions et exigences","Logement","Repas","Commission","Horaires et jours de travail","Autres avantages et indemnités","Date de publication","Recrutement confidentiel :","Le nom, les coordonnées et les numéros de l’employeur ne sont pas affichés. Toutes les demandes et candidatures passent exclusivement par l’administration centrale d’Al-Humairi.","Postuler via la plateforme","Contacter l’administration Al-Humairi","Voir les autres offres","Partager cette offre","WhatsApp","Telegram","Copier le lien","Lien copié ✓","Copiez le lien depuis la barre d’adresse","À définir après entretien","Spécialité médicale ou administrative","Selon les détails de l’annonce","Non précisée"],
 tr:["Dil","İş ilanlarına dön ←","Al-Humairi Platformu üzerinden yayımlanan iş fırsatı","Gösterilen maaş","Deneyim: ","Belirtilmemiş","Çalışma türü belirtilmemiş","İş tanımı","Şartlar ve gereklilikler","Konaklama","Yemek","Komisyon","Çalışma saatleri ve günleri","Diğer avantajlar ve ödenekler","Yayın tarihi","Gizli işe alım:","İşverenin adı, bilgileri ve iletişim numaraları gösterilmez. Tüm sorular, başvurular ve yönlendirmeler yalnızca Al-Humairi merkezi yönetimi üzerinden yapılır.","Platform üzerinden başvur","Al-Humairi yönetimine danış","Diğer ilanları görüntüle","Bu fırsatı paylaş","WhatsApp","Telegram","İş bağlantısını kopyala","Bağlantı kopyalandı ✓","Bağlantıyı adres çubuğundan kopyalayın","Mülakattan sonra belirlenecek","Tıbbi veya idari uzmanlık","İlan ayrıntılarına göre","Belirtilmemiş"],
 ur:["زبان","ملازمتوں پر واپس ←","الحميری پلیٹ فارم کے ذریعے شائع کردہ ملازمت","ظاہر کردہ تنخواہ","تجربہ: ","متعین نہیں","ملازمت کی نوعیت متعین نہیں","ملازمت کی تفصیل","شرائط اور تقاضے","رہائش","کھانا","کمیشن","کام کے اوقات اور دن","دیگر فوائد اور الاؤنس","اشاعت کی تاریخ","خفیہ بھرتی:","آجر کا نام، تفصیلات اور رابطہ نمبر ظاہر نہیں کیے جاتے۔ تمام سوالات، درخواستیں اور نامزدگیاں صرف الحميری کی مرکزی انتظامیہ کے ذریعے ہوتی ہیں۔","پلیٹ فارم کے ذریعے درخواست دیں","الحميری انتظامیہ سے رابطہ","دیگر ملازمتیں دیکھیں","یہ موقع شیئر کریں","واٹس ایپ","ٹیلیگرام","لنک کاپی کریں","لنک کاپی ہو گیا ✓","ایڈریس بار سے لنک کاپی کریں","انٹرویو کے بعد طے ہوگا","طبی یا انتظامی تخصص","اشتہار کی تفصیلات کے مطابق","متعین نہیں"],
 hi:["भाषा","नौकरियों पर वापस ←","अल-हुमैरी प्लेटफ़ॉर्म पर प्रकाशित अवसर","प्रदर्शित वेतन","अनुभव: ","निर्दिष्ट नहीं","रोजगार का प्रकार निर्दिष्ट नहीं","नौकरी का विवरण","शर्तें और आवश्यकताएं","आवास","भोजन","कमीशन","कार्य समय और दिन","अन्य लाभ और भत्ते","प्रकाशन तिथि","गोपनीय भर्ती:","नियोक्ता का नाम, विवरण और संपर्क नंबर प्रदर्शित नहीं किए जाते। सभी पूछताछ, आवेदन और रेफरल केवल अल-हुमैरी केंद्रीय प्रशासन के माध्यम से होते हैं।","प्लेटफ़ॉर्म के माध्यम से आवेदन करें","अल-हुमैरी प्रशासन से पूछें","अन्य नौकरियां देखें","यह अवसर साझा करें","व्हाट्सऐप","टेलीग्राम","नौकरी लिंक कॉपी करें","लिंक कॉपी हुआ ✓","एड्रेस बार से लिंक कॉपी करें","साक्षात्कार के बाद तय होगा","चिकित्सा या प्रशासनिक विशेषज्ञता","विज्ञापन के विवरण के अनुसार","निर्दिष्ट नहीं"]
 };
 const fixed=[document.querySelector(".eyebrow"),document.querySelector(".salary>span"),...document.querySelectorAll(".block h2"),document.querySelector(".notice strong"),document.querySelector(".notice"),...document.querySelectorAll(".actions .btn"),document.querySelector(".share-row>span"),...document.querySelectorAll(".share-row a"),document.getElementById("copyJobLink")];
 const original=()=>fixed.map(el=>el?el.textContent.trim():"");
 const originals=original();
 function apply(lang){
  const v=labels[lang]||labels.ar;document.documentElement.lang=lang;document.documentElement.dir=(lang==="ar"||lang==="ur")?"rtl":"ltr";
  document.querySelector('label[for="jobLanguage"]').textContent=v[0];
  document.getElementById("jobBack").textContent=v[1];
  if(fixed[0])fixed[0].textContent=v[2];
  if(fixed[1])fixed[1].textContent=v[3];
  document.querySelectorAll(".block h2").forEach((el,i)=>{if(v[7+i])el.textContent=v[7+i];});
  const exp=document.querySelector(".meta .chip:nth-child(3)");if(exp){if(exp.dataset.experienceFallback==="true")exp.textContent=v[4]+v[29];else{const raw=exp.textContent.replace(/^الخبرة:\s*/,"").replace(/^Experience:\s*/,"").replace(/^Expérience\s*:\s*/,"").replace(/^Deneyim:\s*/,"").replace(/^تجربہ:\s*/,"").replace(/^अनुभव:\s*/,"");exp.textContent=v[4]+raw;}}
  const type=document.querySelector(".meta .chip:nth-child(4)");if(type&&type.dataset.typeFallback==="true")type.textContent=v[6];const salaryFallback=document.querySelector("[data-salary-fallback=true]");if(salaryFallback)salaryFallback.textContent=v[26];const specialtyFallback=document.querySelector("[data-specialty-fallback=true]");if(specialtyFallback)specialtyFallback.textContent=v[27];const placeFallback=document.querySelector("[data-place-fallback=true]");if(placeFallback)placeFallback.textContent=v[28];
  const notice=document.querySelector(".notice");if(notice){notice.innerHTML="<strong>"+v[15]+"</strong> "+v[16];}
  const buttons=document.querySelectorAll(".actions .btn");[17,18,19].forEach((idx,i)=>{if(buttons[i])buttons[i].lastChild.textContent=" "+v[idx];});
  const share=document.querySelector(".share-row>span");if(share)share.textContent=v[20];
  const links=document.querySelectorAll(".share-row a");if(links[0])links[0].textContent=v[21];if(links[1])links[1].textContent=v[22];
  const copy=document.getElementById("copyJobLink");if(copy){copy.textContent=v[23];copy.dataset.copied=v[24];copy.dataset.fallback=v[25];}
  try{localStorage.setItem("alhumairi-language",lang);}catch(e){}
 }
 let current="ar";try{current=localStorage.getItem("alhumairi-language")||"ar";}catch(e){}if(!langs.includes(current))current="ar";
 select.value=current;apply(current);select.addEventListener("change",()=>apply(langs.includes(select.value)?select.value:"ar"));
 document.getElementById("copyJobLink")?.addEventListener("click",async function(){try{await navigator.clipboard.writeText(location.href);this.textContent=this.dataset.copied;}catch(e){this.textContent=this.dataset.fallback;}});
})();
</script>
<footer>© منصة الحميري الدولية للتوظيف الطبي والإداري · <a href="/privacy.html">سياسة الخصوصية</a> · <a href="/terms.html">شروط الاستخدام</a></footer>
</body></html>`);
  } catch (error) {
    return sendUnavailable(503);
  }
}
