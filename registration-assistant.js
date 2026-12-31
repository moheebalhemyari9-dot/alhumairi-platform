(() => {
  "use strict";
  const start = () => {
    const panel = document.getElementById("authPanel");
    const anchor = document.getElementById("selectedAccountLabel");
    if (!panel || !anchor || document.getElementById("registrationGuideAssistant")) return;
    const style = document.createElement("style");
    style.textContent = `
      #registrationGuideAssistant{margin:14px 0;padding:15px 16px;border:1px solid #d7b45d;border-radius:16px;background:linear-gradient(125deg,#102b55,#174a80);color:#fff;box-shadow:0 10px 24px #102b5520}
      #registrationGuideAssistant .rga-head{display:flex;align-items:center;gap:10px;margin-bottom:7px}
      #registrationGuideAssistant .rga-icon{width:38px;height:38px;display:grid;place-items:center;flex:0 0 38px;border-radius:12px;background:#d8b15c;color:#142746;font-size:21px;font-weight:900}
      #registrationGuideAssistant h4{margin:0;color:#f3d58c;font-size:16px}
      #registrationGuideAssistant p{margin:5px 0 10px;color:#f4f7fc!important;font-size:13px;line-height:1.8}
      #registrationGuideAssistant .rga-actions{display:flex;gap:8px;flex-wrap:wrap}
      #registrationGuideAssistant button{padding:8px 13px;border-radius:9px;background:#d8b15c;color:#142746}
      #registrationGuideAssistant button.rga-quiet{background:#fff;color:#18375f}
      #registrationGuideAssistant .rga-progress{font-size:11px;color:#e8d29d;margin-top:8px}
      body[data-theme="dark"] #registrationGuideAssistant{background:linear-gradient(125deg,#101b2d,#1b2e49);border-color:#d8b15c}
      @media(prefers-reduced-motion:no-preference){#registrationGuideAssistant{animation:rga-in .35s ease-out}@keyframes rga-in{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}}
    `;
    document.head.appendChild(style);
    const box = document.createElement("aside");
    box.id = "registrationGuideAssistant";
    box.setAttribute("aria-live", "polite");
    box.innerHTML = `<div class="rga-head"><span class="rga-icon" aria-hidden="true">ح</span><div><h4>مساعد التسجيل في منصة الحميري</h4><span style="font-size:11px;color:#e6d4a8">معك خطوة بخطوة</span></div></div><p id="rgaMessage">أهلاً بك! يسعدنا انضمامك إلى منصة الحميري. اختر القسم المناسب، وسأرشدك في التسجيل خطوة بخطوة.</p><div class="rga-actions"><button type="button" id="rgaNext">ابدأ معي</button><button type="button" class="rga-quiet" id="rgaSkip">إخفاء المساعد</button></div><div class="rga-progress" id="rgaProgress">إرشاد واضح، وبياناتك تبقى تحت إشراف إدارة المنصة.</div>`;
    anchor.insertAdjacentElement("afterend", box);
    const message = document.getElementById("rgaMessage");
    const progress = document.getElementById("rgaProgress");
    const next = document.getElementById("rgaNext");
    const visible = el => !!el && !el.classList.contains("hidden") && getComputedStyle(el).display !== "none";
    const say = (text, step) => { message.textContent = text; progress.textContent = step; };
    const focusField = el => { if (el) { el.focus({preventScroll:false}); el.scrollIntoView({behavior:"smooth",block:"center"}); } };
    const selected = () => (document.getElementById("selectedAccountLabel")?.textContent || "").trim();
    const forms = () => ["signupFields","otherSignupFields","facilitySignupFields","agencySignupFields"].map(id=>document.getElementById(id)).filter(visible);
    const guide = () => {
      const label = selected();
      if (!label || label.includes("اختر القسم")) {
        say("أولاً اختر نوع الحساب: الكوادر الطبية والإدارية والهندسية إذا كنت تبحث عن عمل، أو المنشآت والمؤسسات، أو مكاتب التوظيف إذا كنت تمثل جهة.", "الخطوة ١ — اختيار القسم");
        panel.querySelector('[data-account-type="candidate"]')?.focus();
        return;
      }
      const signupChoice = document.getElementById("showSignupBtn");
      if (visible(signupChoice)) {
        say("تم اختيار القسم بنجاح. اضغط الآن زر «"+(signupChoice.textContent.trim()||"إنشاء حساب جديد")+"» حتى نفتح نموذج التسجيل الخاص بهذا القسم.", "الخطوة ٢ — فتح نموذج إنشاء الحساب");
        focusField(signupChoice);
        return;
      }
      const email = document.getElementById("email");
      const password = document.getElementById("password");
      const confirm = document.getElementById("confirmPassword");
      if (!email?.value.trim()) { say("اكتب بريدك الإلكتروني الصحيح الذي تستطيع فتحه؛ ستحتاج إليه لتأكيد الحساب واستلام إشعارات المنصة.", "الخطوة ٣ — البريد الإلكتروني"); focusField(email); return; }
      if (!password?.value) { say("اختر كلمة مرور قوية لا تقل عن ١٢ حرفاً، وتحتوي حرفاً كبيراً وحرفاً صغيراً ورقماً. لا تشاركها مع أحد.", "الخطوة ٣ — كلمة المرور"); focusField(password); return; }
      if (visible(document.getElementById("confirmPasswordWrap")) && !confirm?.value) { say("أعد كتابة كلمة المرور نفسها في خانة التأكيد.", "الخطوة ٣ — تأكيد كلمة المرور"); focusField(confirm); return; }
      const activeForms = forms();
      const missing = activeForms.flatMap(form=>[...form.querySelectorAll("input,select,textarea")]).find(el=>el.required&&!el.disabled&&!String(el.value||"").trim());
      if (missing) {
        say("ممتاز، بيانات الدخول جاهزة. أكمل الآن بياناتك الشخصية أو بيانات الجهة، خصوصاً الحقول المطلوبة التي تحمل علامة النجمة (*). أنت تتقدم بشكل رائع.", "الخطوة ٤ — إكمال البيانات");
        focusField(missing);
        next.textContent = "تابع إكمال التسجيل";
        return;
      }
      if (activeForms.length) {
        say("أحسنت! راجع البيانات التي أدخلتها، ثم اضغط زر إنشاء الحساب لإرسال الطلب. إذا كان هناك حقل مطلوب لم تملأه فسيظهر لك تنبيه.", "الخطوة الأخيرة — مراجعة وإرسال");
        next.textContent = "مراجعة وإرسال";
        return;
      }
      say("بعد إنشاء الحساب، افتح رسالة التأكيد في بريدك الإلكتروني وأدخل رمز التأكيد في الخانة المخصصة. ثم ارجع إلى المنصة وسجّل الدخول لإكمال ملفك إذا طُلب منك ذلك.", "الخطوة التالية — تأكيد البريد الإلكتروني");
      next.textContent = "إرشادات تأكيد البريد";
    };
    next.addEventListener("click", guide);
    document.getElementById("rgaSkip").addEventListener("click",()=>box.classList.add("hidden"));
    panel.addEventListener("click",event=>{
      if(event.target.closest("[data-account-type]")) {
        box.classList.remove("hidden");
        setTimeout(()=>say("اختيار موفق. اضغط «"+(document.getElementById("showSignupBtn")?.textContent.trim()||"إنشاء حساب جديد")+"» لفتح نموذج التسجيل.", "تم اختيار القسم — الخطوة التالية"),0);
      }
      if(event.target.closest("#showSignupBtn")) {
        box.classList.remove("hidden");
        say("رائع! تم فتح نموذج التسجيل. ابدأ بالبريد الإلكتروني وكلمة المرور، ثم أكمل بياناتك المطلوبة. سأرشدك عند الضغط على زر المتابعة.", "نموذج التسجيل مفتوح");
        next.textContent = "ابدأ تعبئة البيانات";
      }
      if(event.target.closest("#signupBtn")) {
        say("يتم إرسال طلب إنشاء الحساب. انتظر رسالة التأكيد أو نتيجة الإرسال، ولا تكرر الضغط عدة مرات.", "جارٍ إرسال طلب التسجيل");
      }
    });
    const onboarding = document.getElementById("onboardingPanel");
    if(onboarding) {
      onboarding.addEventListener("focusin",()=>{box.classList.remove("hidden");say("أهلاً بعودتك! أكمل ملفك المهني أو بيانات منشأتك، ثم أرسلها للإدارة للمراجعة.", "إكمال الملف — مراجعة الإدارة");});
    }
    document.getElementById("heroCreateAccountBtn")?.addEventListener("click",()=>{
      box.classList.remove("hidden");
      say("أهلاً بك! اختر القسم المناسب من بطاقات التسجيل، وسأرافقك في الخطوات.", "ابدأ باختيار نوع الحساب");
    });
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();