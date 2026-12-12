export default async function handler(req, res) {
  const supabaseUrl = "https://ivjkcfeijykqnivyvhrp.supabase.co";
  const publishableKey = "sb_publishable_Yk6aEZl4A5w17g6hY9MWZw_zK5DRRhM";
  const slug = String(req.query?.category || "");

  const categories = {
    doctors: {
      title: "وظائف الأطباء وطب الأسنان في اليمن والخليج",
      heading: "وظائف الأطباء وطب الأسنان",
      description: "تصفح فرص الأطباء وطب الأسنان المنشورة في اليمن والخليج عبر منصة الحميري، مع عرض تفاصيل الراتب والتخصص والموقع والتقديم من خلال الإدارة المركزية.",
      intro: "تجمع هذه الصفحة الفرص المنشورة للأطباء وأطباء الأسنان والتخصصات الطبية السريرية. راجع المسمى والتخصص والموقع والراتب والمتطلبات قبل إرسال طلبك عبر منصة الحميري.",
      keywords: ["طبيب", "طبيبة", "دكتور", "طب", "أسنان", "اسنان", "جراحة", "استشاري", "أخصائي", "اخصائي"]
    },
    nursing: {
      title: "وظائف التمريض في اليمن والخليج",
      heading: "وظائف التمريض",
      description: "اكتشف فرص التمريض المنشورة في اليمن والخليج، وتعرّف على التخصص ومكان العمل والراتب والمتطلبات عبر منصة الحميري.",
      intro: "تعرض هذه الصفحة إعلانات التمريض المنشورة، بما فيها فرص الممرضين والممرضات والتمريض المتخصص. تُحدّث القائمة عند اعتماد فرص جديدة من الإدارة المركزية.",
      keywords: ["تمريض", "ممرض", "ممرضة", "ممرضين", "ممرضات", "nurse", "nursing"]
    },
    "labs-radiology": {
      title: "وظائف المختبرات والأشعة في اليمن والخليج",
      heading: "وظائف المختبرات والأشعة",
      description: "تابع فرص المختبرات الطبية والتحاليل والأشعة والفنيين الصحيين المنشورة في اليمن والخليج عبر منصة الحميري.",
      intro: "تضم هذه الصفحة الفرص المنشورة في المختبرات الطبية والتحاليل والأشعة والتخصصات الفنية الصحية. راجع المؤهلات والخبرة والموقع قبل التقديم.",
      keywords: ["مختبر", "مختبرات", "تحاليل", "أشعة", "اشعة", "فني مختبر", "فني أشعة", "فني اشعة", "laboratory", "radiology"]
    },
    administrative: {
      title: "وظائف إدارية في القطاع الطبي باليمن والخليج",
      heading: "الوظائف الإدارية في القطاع الطبي",
      description: "استعرض الوظائف الإدارية المنشورة في المستشفيات والمراكز والقطاع الصحي في اليمن والخليج عبر منصة الحميري.",
      intro: "تعرض هذه الصفحة الفرص الإدارية المنشورة في القطاع الطبي، مثل الإدارة والمحاسبة والاستقبال والموارد البشرية والتنسيق. جميع الطلبات تمر عبر الإدارة المركزية.",
      keywords: ["إداري", "اداري", "إدارة", "ادارة", "محاسب", "استقبال", "سكرتير", "موارد بشرية", "تنسيق", "administrative", "accountant", "reception"]
    }
    ,
    pharmacy: { title:"وظائف الصيدلة في اليمن والخليج", heading:"وظائف الصيدلة", description:"فرص الصيادلة والصيدلة السريرية في اليمن والخليج عبر منصة الحميري.", intro:"وظائف الصيدلة والصيدلة السريرية وصيدليات المستشفيات.", keywords:["صيدلي","صيدلة","صيدلاني","pharmacy","pharmacist"] },
    midwifery: { title:"وظائف القبالة في اليمن والخليج", heading:"وظائف القبالة", description:"فرص القبالة ورعاية الأمومة في اليمن والخليج.", intro:"وظائف القبالة ورعاية الأمومة والطفولة.", keywords:["قبالة","قابلة","توليد","midwife","midwifery"] },
    "anesthesia-icu": { title:"وظائف التخدير والعناية المركزة", heading:"التخدير والعناية المركزة", description:"فرص التخدير والعناية المركزة في اليمن والخليج.", intro:"وظائف أطباء وفنيي التخدير والعناية المركزة.", keywords:["تخدير","تخدير","عناية مركزة","انعاش","إنعاش","anesthesia","icu"] },
    emergency: { title:"وظائف الطوارئ والإسعاف", heading:"الطوارئ والإسعاف", description:"فرص الطوارئ والإسعاف في اليمن والخليج.", intro:"وظائف طب الطوارئ والإسعاف والرعاية العاجلة.", keywords:["طوارئ","اسعاف","إسعاف","طب طوارئ","emergency","paramedic"] },
    physiotherapy: { title:"وظائف العلاج الطبيعي والتأهيل", heading:"العلاج الطبيعي والتأهيل", description:"فرص العلاج الطبيعي والتأهيل في اليمن والخليج.", intro:"وظائف العلاج الطبيعي والتأهيل والعلاج الوظيفي.", keywords:["علاج طبيعي","تأهيل","تاهيل","علاج وظيفي","physiotherapy","rehabilitation"] },
    nutrition: { title:"وظائف التغذية العلاجية", heading:"التغذية العلاجية", description:"فرص التغذية والتغذية العلاجية في اليمن والخليج.", intro:"وظائف أخصائيي التغذية والتغذية العلاجية.", keywords:["تغذية","تغذيه","تغذية علاجية","اخصائي تغذية","nutrition","dietitian"] },
    respiratory: { title:"وظائف العلاج التنفسي", heading:"العلاج التنفسي", description:"فرص العلاج التنفسي في اليمن والخليج.", intro:"وظائف العلاج التنفسي والرعاية التنفسية.", keywords:["علاج تنفسي","تنفسي","respiratory"] },
    optics: { title:"وظائف البصريات والعيون", heading:"البصريات والعيون", description:"فرص البصريات وفنيي العيون في اليمن والخليج.", intro:"وظائف البصريات وفنيي العيون.", keywords:["بصريات","بصري","فني عيون","optometry","optician"] },
    "public-health": { title:"وظائف الصحة العامة", heading:"الصحة العامة", description:"فرص الصحة العامة ومكافحة العدوى في اليمن والخليج.", intro:"وظائف الصحة العامة ومكافحة العدوى والتثقيف الصحي.", keywords:["صحة عامة","مكافحة العدوى","تثقيف صحي","public health","infection control"] },
    "medical-records": { title:"وظائف السجلات الطبية", heading:"السجلات والمعلومات الصحية", description:"فرص السجلات الطبية والمعلومات الصحية في اليمن والخليج.", intro:"وظائف السجلات الطبية والترميز والمعلومات الصحية.", keywords:["سجلات طبية","ترميز طبي","معلومات صحية","medical records","coding"] },
    "civil-engineering": { title:"وظائف الهندسة المدنية", heading:"الهندسة المدنية", description:"فرص الهندسة المدنية والإنشاءات في اليمن والخليج.", intro:"وظائف الهندسة المدنية والإنشاءات والإشراف الهندسي.", keywords:["هندسة مدنية","مدني","إنشاءات","انشاءات","civil engineer","civil engineering"] },
    "architecture": { title:"وظائف الهندسة المعمارية", heading:"الهندسة المعمارية", description:"فرص الهندسة المعمارية والتصميم في اليمن والخليج.", intro:"وظائف الهندسة المعمارية والتصميم والإشراف.", keywords:["معماري","هندسة معمارية","معمار","architect","architecture"] },
    "electrical-engineering": { title:"وظائف الهندسة الكهربائية", heading:"الهندسة الكهربائية", description:"فرص الهندسة الكهربائية في اليمن والخليج.", intro:"وظائف الهندسة الكهربائية والطاقة والتحكم.", keywords:["كهرباء","مهندس كهربائي","هندسة كهربائية","electrical engineer","electrical"] },
    "mechanical-engineering": { title:"وظائف الهندسة الميكانيكية", heading:"الهندسة الميكانيكية", description:"فرص الهندسة الميكانيكية والصيانة في اليمن والخليج.", intro:"وظائف الهندسة الميكانيكية والصيانة والتشغيل.", keywords:["ميكانيكا","ميكانيكي","هندسة ميكانيكية","mechanical engineer","mechanical"] },
    "computer-engineering": { title:"وظائف هندسة الحاسوب وتقنية المعلومات", heading:"هندسة الحاسوب وتقنية المعلومات", description:"فرص هندسة الحاسوب وتقنية المعلومات في اليمن والخليج.", intro:"وظائف الحاسوب والبرمجيات والشبكات والدعم التقني.", keywords:["حاسوب","كمبيوتر","برمجيات","مبرمج","شبكات","تقنية المعلومات","it","software","developer","computer engineer"] },
    "industrial-engineering": { title:"وظائف الهندسة الصناعية", heading:"الهندسة الصناعية", description:"فرص الهندسة الصناعية والجودة في اليمن والخليج.", intro:"وظائف الهندسة الصناعية وتحسين العمليات والجودة.", keywords:["هندسة صناعية","صناعي","جودة","industrial engineer","industrial"] },
    "chemical-engineering": { title:"وظائف الهندسة الكيميائية", heading:"الهندسة الكيميائية", description:"فرص الهندسة الكيميائية في اليمن والخليج.", intro:"وظائف الهندسة الكيميائية والتشغيل والمختبرات الصناعية.", keywords:["هندسة كيميائية","كيميائي","chemical engineer","chemical"] },
    accounting: { title:"وظائف المحاسبة والمالية", heading:"المحاسبة والمالية", description:"فرص المحاسبة والمالية في اليمن والخليج.", intro:"وظائف المحاسبة والمالية والتدقيق والمراجعة.", keywords:["محاسب","محاسبة","مالية","مدقق","مراجع حسابات","accountant","accounting","finance"] },
    "human-resources": { title:"وظائف الموارد البشرية", heading:"الموارد البشرية", description:"فرص الموارد البشرية وشؤون الموظفين في اليمن والخليج.", intro:"وظائف الموارد البشرية والتوظيف وشؤون الموظفين.", keywords:["موارد بشرية","شؤون موظفين","توظيف","human resources","hr"] },
    "office-administration": { title:"وظائف الإدارة والمساندة المكتبية", heading:"الإدارة والمساندة المكتبية", description:"فرص الإدارة والسكرتارية والاستقبال في اليمن والخليج.", intro:"وظائف الإدارة والسكرتارية والاستقبال والتنسيق.", keywords:["إداري","اداري","إدارة","ادارة","سكرتير","استقبال","منسق","administrative","secretary","reception"] },
    marketing: { title:"وظائف التسويق والمبيعات", heading:"التسويق والمبيعات", description:"فرص التسويق والمبيعات في اليمن والخليج.", intro:"وظائف التسويق الرقمي والمبيعات والعلاقات العامة.", keywords:["تسويق","مبيعات","مندوب","علاقات عامة","marketing","sales"] },
    procurement: { title:"وظائف المشتريات والمخازن", heading:"المشتريات والمخازن", description:"فرص المشتريات والمخازن وسلاسل الإمداد.", intro:"وظائف المشتريات والمخازن والإمداد واللوجستيات.", keywords:["مشتريات","مخازن","مستودعات","امداد","إمداد","procurement","warehouse","logistics"] }
  };

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));

  const sendError = (status = 503) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", "noindex, follow");
    return res.end('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>تعذر تحميل الوظائف</title><body style="font-family:Tahoma,Arial,sans-serif;padding:30px"><h1>تعذر تحميل الوظائف حالياً</h1><a href="/">العودة إلى منصة الحميري</a></body></html>');
  };

  const category = categories[slug];
  if (!category) return sendError(404);

  try {
    const endpoint = new URL(supabaseUrl + "/rest/v1/jobs");
    endpoint.searchParams.set("select", "id,title,specialty,country,city,status,employment_type,salary_min,salary_max,currency,expires_at,created_at,published_at,required_experience_years");
    endpoint.searchParams.set("status", "eq.published");
    endpoint.searchParams.set("order", "published_at.desc");
    endpoint.searchParams.set("limit", "100");

    const response = await fetch(endpoint, {
      headers: { apikey: publishableKey, Authorization: "Bearer " + publishableKey }
    });
    if (!response.ok) return sendError(503);

    const rows = await response.json();
    const now = Date.now();
    const keywords = category.keywords.map(word => word.toLocaleLowerCase("ar"));
    const jobs = (Array.isArray(rows) ? rows : []).filter(job => {
      if (!job.id || String(job.title || "").includes("للاختبار فقط")) return false;
      if (job.expires_at && new Date(job.expires_at).getTime() < now) return false;
      const text = (String(job.title || "") + " " + String(job.specialty || "")).toLocaleLowerCase("ar");
      return keywords.some(word => text.includes(word));
    });

    const canonical = "https://alhumairi-platform.vercel.app/jobs/" + slug;
    const e = escapeHtml;
    const jobCards = jobs.map(job => {
      const place = [job.city, job.country].filter(Boolean).join("، ") || "الموقع حسب الإعلان";
      const salary = (job.salary_min !== null || job.salary_max !== null)
        ? String(job.salary_min ?? "—") + " - " + String(job.salary_max ?? "—") + " " + String(job.currency || "")
        : "يحدد بعد المقابلة";
      const experience = job.required_experience_years === null || job.required_experience_years === undefined
        ? "الخبرة حسب الإعلان" : "الخبرة: " + job.required_experience_years + " سنة";
      return `<article class="job"><h2>${e(job.title)}</h2><div class="chips"><span>${e(job.specialty || "تخصص حسب الإعلان")}</span><span>${e(place)}</span><span>${e(salary)}</span><span>${e(experience)}</span></div><a class="button" href="/job/${encodeURIComponent(job.id)}">عرض تفاصيل الوظيفة</a></article>`;
    }).join("");

    const noJobs = jobs.length === 0;
    const description = category.description;
    const schema = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": category.title,
      "description": description,
      "url": canonical,
      "mainEntity": {
        "@type": "ItemList",
        "numberOfItems": jobs.length,
        "itemListElement": jobs.map((job, index) => ({
          "@type": "ListItem",
          "position": index + 1,
          "url": "https://alhumairi-platform.vercel.app/job/" + encodeURIComponent(job.id),
          "name": job.title
        }))
      }
    };

    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", noJobs ? "noindex, follow" : "index, follow, max-image-preview:large");
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    return res.end(`<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#102b55">
<meta name="robots" content="${noJobs ? "noindex,follow" : "index,follow,max-image-preview:large"}">
<title>${e(category.title)} | منصة الحميري</title><meta name="description" content="${e(description)}">
<link rel="canonical" href="${e(canonical)}"><meta property="og:type" content="website"><meta property="og:site_name" content="منصة الحميري">
<meta property="og:locale" content="ar_YE"><meta property="og:title" content="${e(category.title)} | منصة الحميري"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${e(canonical)}">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${e(category.title)} | منصة الحميري"><meta name="twitter:description" content="${e(description)}">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"الرئيسية","item":"https://alhumairi-platform.vercel.app/"},{"@type":"ListItem","position":2,"name":"دليل الوظائف الطبية في اليمن والخليج","item":"https://alhumairi-platform.vercel.app/medical-jobs-yemen.html"},{"@type":"ListItem","position":3,"name":category.heading,"item":canonical}]})}</script>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f6fa;color:#17243a;font-family:Tahoma,Arial,sans-serif;line-height:1.8}
header{background:linear-gradient(125deg,#0c2144,#173d70);color:white;padding:20px;border-bottom:3px solid #d8b15c}
.wrap{width:min(980px,calc(100% - 28px));margin:auto}header .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
a{color:#174a91}.brand{font-size:20px;color:#fff;text-decoration:none;font-weight:bold}.back{color:#f4d98f}
main{padding:28px 0}.intro,.job,.empty{background:white;border:1px solid #e4e9f0;border-radius:16px;padding:20px;margin-bottom:14px;box-shadow:0 8px 24px #14294a0b}
h1{color:#102b55;margin:4px 0 10px;font-size:clamp(24px,4vw,34px)}.muted{color:#68758a}
.job h2{margin:0 0 10px;color:#102b55;font-size:19px}.chips{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.chips span{background:#edf3fa;padding:5px 10px;border-radius:20px;font-size:13px}
.button{display:inline-block;background:#102b55;color:white;padding:9px 14px;border-radius:9px;text-decoration:none;font-weight:bold}
footer{text-align:center;color:#68758a;padding:22px;font-size:13px}
@media(prefers-color-scheme:dark){body{background:#0b1423;color:#e8edf6}.intro,.job,.empty{background:#142238;border-color:#34445c}h1,.job h2{color:#f0d58b}.chips span{background:#1c2d46;color:#e8edf6}}
</style></head><body><header><div class="wrap"><a class="brand" href="/">منصة الحميري</a><nav class="back"><a href="/medical-jobs-yemen.html" style="color:#f4d98f;margin-left:14px">دليل الوظائف الطبية</a><a href="/#jobsSection" style="color:#f4d98f">العودة إلى الوظائف ←</a></nav></div></header>
<main class="wrap"><section class="intro"><h1>${e(category.heading)}</h1><p>${e(category.intro)}</p><p class="muted">الفرص المعروضة منشورة بعد مراجعة الإدارة المركزية. لا تظهر أسماء المنشآت أو بيانات مسؤوليها، ويجري التقديم والتواصل عبر إدارة منصة الحميري فقط.</p></section>
${noJobs ? '<section class="empty"><h2>لا توجد فرص منشورة في هذا التخصص حالياً</h2><p>تتحدث هذه الصفحة تلقائياً عند اعتماد فرص جديدة. يمكنك العودة إلى قائمة الوظائف أو إنشاء حساب مرشح لإكمال ملفك المهني.</p><a class="button" href="/#jobsSection">عرض جميع الوظائف</a></section>' : `<p class="muted">عدد الفرص المتاحة: ${jobs.length}</p>${jobCards}`}
</main><footer>© منصة الحميري الدولية للتوظيف الطبي والإداري · <a href="/privacy.html">سياسة الخصوصية</a> · <a href="/terms.html">شروط الاستخدام</a></footer></body></html>`);
  } catch (error) {
    return sendError(503);
  }
}
