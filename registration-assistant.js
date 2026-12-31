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
    box.innerHTML = `
      <div class="rga-head"><span class="rga-icon" aria-hidden="true">ح</span><div><h4>مساعد التسجيل في منصة الحميري</h4><span style="font-size:11px;color:#e6d4a8">معك خطوة بخطوة</span></div></div>
      <p id="rgaMessage">أهلاً بك! يسعدنا انضمامك إلى منصة الحميري. اختر القسم المناسب، وسأرشدك في التسجيل خطوة بخطوة.</p>
      <div class="rga-actions"><button type="button" id="rgaNext">ابدأ معي</button><button type="button" class="rga-quiet" id="rgaSkip">إخفاء المساعد</button></div>
      <div class="rga-progress" id="rgaProgress">إرشاد واضح، وبياناتك تبقى تحت إشراف إدارة المنصة.</div>`;
    anchor.insertAdjacentElement("afterend", box);

    const message = document.getElementById("rgaMessage");
    const progress = document.getElementById("rgaProgress");
    const next = document.getElementById("rgaNext");
    const visible = el => !!el && !el.classList.contains("hidden") && getComputedStyle(el).display !== "none";
    const accountName = () => {
      const label = (document.getElementById("selectedAccountLabel")?.textContent || "").trim();
      return label && !label.includes("اختر القسم") ? label : "";
    };
    const say = (text, step) => { message.textContent = text; progress.textContent = step || "أنت تتقدم بشكل جيد، خذ وقتك وأكمل بهدوء."; };
    const focusField = el => { if (!el) return false; el.focus({preventScroll:false}); el.scrollIntoView({behavior:"smooth",block:"center"}); return true; };

    const guide = () => {
      if (!accountName()) {
        say("أول خطوة: اختر نوع حسابك من البطاقات أعلاه. إذا كنت تبحث عن فرصة عمل فاختر الكوادر، وإذا كنت تمثل منشأة أو مكتب توظيف فاختر القسم الخاص بك.", "الخطوة ١ من ٣ — اختيار نوع الحساب");
        panel.querySelector('[data-account-type="candidate"]')?.focus();
        return;
      }
      const signupFields = document.getElementById("signupFields");
      const otherFields = document.getElementById("otherSignupFields");
      const profileVisible = visible(signupFields) || visible(otherFields);
      const signupButton = document.getElementById("showSignupBtn");
      if (!profileVisible && signupButton && visible(signupButton)) {
        say("ممتاز، اخترت " + accountName() + ". أدخل بريدك الإلكتروني وكلمة مرور قوية، ثم اضغط «إنشاء حساب جديد» لإكمال بياناتك. لا تشارك كلمة المرور مع أي شخص.", "الخطوة ٢ من ٣ — البريد الإلكتروني وكلمة المرور");
        focusField(document.getElementById("email"));
        next.textContent = "التالي: بيانات الحساب";
        return;
      }
      const email = document.getElementById("email");
      const password = document.getElementById("password");
      const confirm = document.getElementById("confirmPassword");
      if (!email?.value.trim()) { say("ابدأ بكتابة بريد إلكتروني تستخدمه ويمكنك فتحه؛ ستحتاج إليه لتأكيد الحساب واستلام الرسائل.", "الخطوة ٢ من ٣ — البريد الإلكتروني"); focusField(email); return; }
      if (!password?.value) { say("الآن اختر كلمة مرور قوية لا تقل عن ١٢ حرفاً، واجعلها خاصة بهذا الحساب.", "الخطوة ٢ من ٣ — كلمة المرور"); focusField(password); return; }
      if (visible(document.getElementById("confirmPasswordWrap")) && !confirm?.value) { say("أعد كتابة كلمة المرور نفسها للتأكد من عدم وجود خطأ.", "الخطوة ٢ من ٣ — تأكيد كلمة المرور"); focusField(confirm); return; }
      if (!profileVisible) {
        say("أحسنت! اضغط «إنشاء حساب جديد» للانتقال إلى بيانات الملف. سأساعدك في إكمالها.", "الخطوة ٢ من ٣ — متابعة التسجيل");
        signupButton?.click();
        return;
      }
      const fields = visible(signupFields) ? signupFields : otherFields;
      const required = [...(fields?.querySelectorAll("input,select,textarea") || [])].find(el => el.required && !el.disabled && !String(el.value || "").trim());
      if (required) {
        say("وصلت إلى بيانات الملف. املأ الحقول المطلوبة (*) بدقة، وسنبدأ بالحقل التالي الناقص. أنت قريب من إكمال التسجيل.", "الخطوة ٣ من ٣ — البيانات المهنية");
        focusField(required);
        next.textContent = "تابع إلى الحقل التالي";
        return;
      }
      say("رائع! أكمل أي بيانات اختيارية تحتاج إليها، ثم اضغط زر إنشاء الحساب أو حفظ البيانات الظاهر في النموذج. بعد الإرسال تراجع الإدارة الحساب وتفعّله بعد التحقق؛ المساعد لا يمنح صلاحية التقديم تلقائياً.", "الخطوة الأخيرة — المراجعة والتفعيل");
      next.textContent = "مراجعة البيانات";
    };

    next.addEventListener("click", guide);
    document.getElementById("rgaSkip").addEventListener("click", () => { box.classList.add("hidden"); });
    panel.addEventListener("click", event => {
      if (event.target.closest("[data-account-type]")) {
        box.classList.remove("hidden");
        setTimeout(() => say("اختيار موفق. الآن أدخل بريدك الإلكتروني وكلمة المرور، وسأرشدك إلى بقية الخطوات.", "تم اختيار نوع الحساب"), 0);
      }
      if (event.target.closest("#showSignupBtn")) {
        box.classList.remove("hidden");
        say("جيد جداً! انتقلت إلى نموذج البيانات. أدخل المعلومات المطلوبة بدقة، ويمكنك استخدام زر «تابع إلى الحقل التالي» للتنقل بين الحقول الناقصة.", "الخطوة ٣ من ٣ — إكمال الملف");
        next.textContent = "تابع إلى الحقل التالي";
      }
      if (event.target.closest("#signupBtn")) {
        say("يتم إرسال بياناتك الآن. انتظر رسالة التأكيد أو نتيجة الإرسال، ولا تكرر الضغط عدة مرات.", "جارٍ إرسال طلب التسجيل");
      }
    });
    document.getElementById("heroCreateAccountBtn")?.addEventListener("click", () => { box.classList.remove("hidden"); say("أهلاً بك! اختر القسم المناسب، وسأرافقك في خطوات إنشاء الحساب.", "ابدأ باختيار نوع الحساب"); });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true});
  else start();
})();