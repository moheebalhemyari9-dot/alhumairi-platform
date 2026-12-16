/* Al-Humairi contextual guidance and inline validation */
(()=> {
 if(window.__alhumairiGuidanceLoaded)return;
 window.__alhumairiGuidanceLoaded=true;
 const dict={
 ar:{title:"مساعدة هذه الصفحة",open:"إظهار التعليمات",close:"إخفاء التعليمات",required:"هذا الحقل مطلوب. أكمل البيانات قبل المتابعة.",email:"أدخل بريداً إلكترونياً صحيحاً مثل name@example.com.",number:"أدخل رقماً صحيحاً ضمن الحدود الموضحة.",date:"اختر تاريخاً صحيحاً.",phone:"أدخل رقم الهاتف مع مفتاح الدولة عند طلبه.",admin:"لوحة الإدارة المركزية: راجع البيانات والمرفقات قبل اعتماد أي طلب أو تغيير حالة.",public:"اختر القسم المناسب وأكمل الحقول المطلوبة. لا تشارك كلمة المرور أو بيانات الدخول.",success:"تمت العملية بنجاح.",error:"تعذر إكمال العملية. راجع الرسالة الظاهرة في القسم.",passwordHint:"استخدم كلمة مرور قوية ولا تشاركها مع أي شخص.",amountHint:"أدخل المبلغ بالأرقام، واختر العملة الصحيحة.",photoHint:"استخدم JPG أو PNG أو WEBP، والتزم بالحجم الأقصى الموضح.",cvHint:"ارفع سيرة ذاتية واضحة بصيغة PDF أو Word إذا طُلبت.",countryHint:"اكتب اسم الدولة أو الجنسية بوضوح.",specialtyHint:"اختر التخصص الأقرب لمؤهلك وخبرتك.",descriptionHint:"اكتب التفاصيل المهمة بوضوح، وتجنب إدراج بيانات اتصال شخصية في النص العام."},
 en:{title:"Page help",open:"Show instructions",close:"Hide instructions",required:"This field is required.",email:"Enter a valid email address, such as name@example.com.",number:"Enter a number within the displayed limits.",date:"Choose a valid date.",phone:"Enter the phone number with its country code.",admin:"Central administration: review details and attachments before approving requests or changing statuses.",public:"Choose the appropriate section and complete required fields. Never share your password or sign-in details.",success:"Operation completed successfully.",error:"The operation could not be completed. Review the message in this section.",passwordHint:"Use a strong password and never share it.",amountHint:"Enter the amount numerically and choose the correct currency.",photoHint:"Use JPG, PNG or WEBP and respect the displayed size limit.",cvHint:"Upload a readable PDF or Word CV when requested.",countryHint:"Enter the country or nationality clearly.",specialtyHint:"Choose the specialty matching your qualification and experience.",descriptionHint:"Describe details clearly; do not include personal contact details in public text."},
 fr:{title:"Aide de cette page",open:"Afficher les instructions",close:"Masquer les instructions",required:"Ce champ est obligatoire.",email:"Saisissez une adresse e-mail valide.",number:"Saisissez un nombre dans les limites indiquées.",date:"Choisissez une date valide.",phone:"Saisissez le numéro avec l’indicatif du pays.",admin:"Administration centrale : vérifiez les informations avant toute approbation.",public:"Choisissez la section appropriée et remplissez les champs obligatoires.",success:"Opération réussie.",error:"L’opération a échoué. Consultez le message de cette section.",passwordHint:"Utilisez un mot de passe robuste et ne le partagez jamais.",amountHint:"Saisissez le montant en chiffres et choisissez la bonne devise.",photoHint:"Utilisez JPG, PNG ou WEBP en respectant la taille maximale indiquée.",cvHint:"Ajoutez un CV lisible au format PDF ou Word si demandé.",countryHint:"Indiquez clairement le pays ou la nationalité.",specialtyHint:"Choisissez la spécialité correspondant à votre formation et expérience.",descriptionHint:"Décrivez clairement les informations sans ajouter de coordonnées personnelles au texte public."},
 tr:{title:"Sayfa yardımı",open:"Talimatları göster",close:"Talimatları gizle",required:"Bu alan zorunludur.",email:"Geçerli bir e-posta adresi girin.",number:"Belirtilen aralıkta bir sayı girin.",date:"Geçerli bir tarih seçin.",phone:"Ülke koduyla telefon numarasını girin.",admin:"Merkez yönetim: onaylamadan önce bilgileri kontrol edin.",public:"Uygun bölümü seçin ve zorunlu alanları doldurun.",success:"İşlem başarıyla tamamlandı.",error:"İşlem tamamlanamadı. Bölümdeki mesajı kontrol edin.",passwordHint:"Güçlü bir parola kullanın ve kimseyle paylaşmayın.",amountHint:"Tutarı rakamlarla girin ve doğru para birimini seçin.",photoHint:"Belirtilen boyut sınırına uyarak JPG, PNG veya WEBP kullanın.",cvHint:"İstenirse okunaklı PDF veya Word özgeçmiş yükleyin.",countryHint:"Ülkeyi veya uyruğu açıkça belirtin.",specialtyHint:"Eğitim ve deneyiminize uygun uzmanlık alanını seçin.",descriptionHint:"Açıklamayı net yazın; herkese açık metne kişisel iletişim bilgisi eklemeyin."},
 ur:{title:"صفحے کی رہنمائی",open:"ہدایات دکھائیں",close:"ہدایات چھپائیں",required:"یہ خانہ ضروری ہے۔",email:"درست ای میل درج کریں۔",number:"درست حد کے اندر عدد درج کریں۔",date:"درست تاریخ منتخب کریں۔",phone:"ملکی کوڈ کے ساتھ فون نمبر درج کریں۔",admin:"مرکزی انتظامیہ: منظوری سے پہلے معلومات کی جانچ کریں۔",public:"مناسب شعبہ منتخب کریں اور ضروری خانے مکمل کریں۔",success:"عمل کامیابی سے مکمل ہوا۔",error:"عمل مکمل نہیں ہو سکا۔ متعلقہ پیغام دیکھیں۔",passwordHint:"مضبوط پاس ورڈ استعمال کریں اور کسی سے شیئر نہ کریں۔",amountHint:"رقم ہندسوں میں درج کریں اور درست کرنسی منتخب کریں۔",photoHint:"بتائی گئی حد کے مطابق JPG، PNG یا WEBP استعمال کریں۔",cvHint:"ضرورت پڑنے پر واضح PDF یا Word سی وی اپ لوڈ کریں۔",countryHint:"ملک یا قومیت واضح طور پر درج کریں۔",specialtyHint:"اپنی تعلیم اور تجربے کے مطابق تخصص منتخب کریں۔",descriptionHint:"تفصیل واضح لکھیں اور عوامی متن میں ذاتی رابطہ معلومات شامل نہ کریں۔"},
 hi:{title:"इस पृष्ठ की सहायता",open:"निर्देश दिखाएँ",close:"निर्देश छिपाएँ",required:"यह फ़ील्ड आवश्यक है।",email:"मान्य ईमेल पता दर्ज करें।",number:"दिखाई गई सीमा के भीतर संख्या दर्ज करें।",date:"मान्य तारीख चुनें।",phone:"देश कोड सहित फ़ोन नंबर दर्ज करें।",admin:"केंद्रीय प्रशासन: स्वीकृति से पहले विवरण जाँचें।",public:"उचित अनुभाग चुनें और आवश्यक फ़ील्ड भरें।",success:"कार्य सफलतापूर्वक पूरा हुआ।",error:"कार्य पूरा नहीं हो सका। इस अनुभाग का संदेश देखें।",passwordHint:"मज़बूत पासवर्ड रखें और इसे किसी से साझा न करें।",amountHint:"राशि अंकों में दर्ज करें और सही मुद्रा चुनें।",photoHint:"बताई गई सीमा के अनुसार JPG, PNG या WEBP उपयोग करें।",cvHint:"आवश्यक होने पर पढ़ने योग्य PDF या Word CV अपलोड करें।",countryHint:"देश या राष्ट्रीयता स्पष्ट रूप से दर्ज करें।",specialtyHint:"अपनी योग्यता और अनुभव के अनुरूप विशेषज्ञता चुनें।",descriptionHint:"विवरण स्पष्ट लिखें और सार्वजनिक पाठ में निजी संपर्क जानकारी न जोड़ें।"}
 };
 const languageSelector="#languageSelect,#adminLanguageSelect,#marketLanguage,#specialtyLanguage";
 const lang=()=>{const selected=[...document.querySelectorAll(languageSelector)].map(el=>el.value).find(v=>dict[v]);const v=selected||document.documentElement.lang||"ar";return dict[v]?v:"ar"};
 const t=k=>dict[lang()][k]||dict.ar[k]||k;
 const isAdmin=/admin\.html/i.test(location.pathname)||!!document.querySelector("#adminPanel");
 const css=[
 '.ah-help{margin:10px 0 14px;padding:12px 15px;border:1px solid #d8b15c;border-inline-start:4px solid #d8b15c;border-radius:12px;background:linear-gradient(120deg,#fff9e9,#f2f6fc);color:#19365d;font-size:14px;line-height:1.8}',
 '.ah-help-head{display:flex;align-items:center;justify-content:space-between;gap:10px;font-weight:800}',
 '.ah-help button{border:1px solid #c8a04b;background:#102c5b;color:#fff;border-radius:8px;padding:6px 11px;min-height:34px}',
 '.ah-help-body{margin-top:7px}.ah-help-body[hidden]{display:none}',
 '.ah-field-hint{display:block;margin:4px 0 2px;color:#68758a;font-size:12px;line-height:1.65}',
 '.ah-field-error{display:block;margin:5px 0 2px;padding:6px 9px;border-radius:8px;background:#fff0f0;color:#a52c35;border-inline-start:3px solid #b64242;font-size:12px;line-height:1.7}',
 '.ah-field-valid{border-color:#16845b!important;box-shadow:0 0 0 2px #16845b18!important}',
 '[aria-invalid="true"]{border-color:#b64242!important;box-shadow:0 0 0 2px #b6424218!important}',
 '.ah-field-invalid{border-color:#b64242!important}',
 '@media(prefers-color-scheme:dark){.ah-help{background:#17243a;color:#f4e5bd;border-color:#9b7a38}.ah-field-hint{color:#b9c5d7}.ah-field-error{background:#3a2025;color:#ffd8dc}}'
 ].join('');
 const style=document.createElement("style");style.id="alhumairi-guidance-style";style.textContent=css;document.head.appendChild(style);
 const banner=document.createElement("aside");banner.className="ah-help";banner.setAttribute("aria-label",t("title"));
 banner.innerHTML='<div class="ah-help-head"><span>ⓘ '+t("title")+'</span><button type="button" aria-expanded="false">'+t("open")+'</button></div><div class="ah-help-body" hidden></div>';
 const head=banner.querySelector("button"),body=banner.querySelector(".ah-help-body");
 body.textContent=isAdmin?t("admin"):t("public");
 head.addEventListener("click",()=>{const show=body.hidden;body.hidden=!show;head.setAttribute("aria-expanded",String(show));head.textContent=show?t("close"):t("open");});
 const header=document.querySelector("header");
 if(header)header.insertAdjacentElement("afterend",banner);else document.body.insertBefore(banner,document.body.firstChild);
 const helpFor=el=>{
  const id=(el.id||"").toLowerCase(),label=(el.closest("div,.field,.card,section")?.querySelector("label[for='"+el.id+"']")?.textContent||el.getAttribute("aria-label")||el.placeholder||"").toLowerCase();
  if(/password|كلمة المرور/.test(id+" "+label))return t("passwordHint");
  if(/email|بريد/.test(id+" "+label))return t("email");
  if(/phone|هاتف|جوال/.test(id+" "+label))return t("phone");
  if(/price|salary|amount|سعر|راتب|مبلغ/.test(id+" "+label))return t("amountHint");
  if(/photo|image|صورة|photos/.test(id+" "+label))return t("photoHint");
  if(/cv|resume|سيرة/.test(id+" "+label))return t("cvHint");
  if(/date|تاريخ/.test(id+" "+label))return t("date");
  if(/country|دولة|nationality|جنسية/.test(id+" "+label))return t("countryHint");
  if(/specialty|تخصص/.test(id+" "+label))return t("specialtyHint");
  if(/description|details|وصف|تفاصيل/.test(id+" "+label))return t("descriptionHint");
  return "";
 };
 const fields=()=>[...document.querySelectorAll("input:not([type=hidden]):not([type=button]):not([type=submit]),select,textarea")].filter(el=>!el.dataset.ahBound);
 const visible=el=>!!(el.offsetWidth||el.offsetHeight||el.getClientRects().length);
 const isRequired=el=>{if(el.required)return true;const a=el.previousElementSibling?.matches("label")?el.previousElementSibling.textContent:"";const b=el.parentElement?.querySelector(":scope > label")?.textContent||"";return (a+" "+b).includes("*");};
 function setupField(el){
  el.dataset.ahBound="1";const id=el.id||("ah-field-"+Math.random().toString(36).slice(2));if(!el.id)el.id=id;
  const hint=helpFor(el);if(hint){const node=document.createElement("small");node.className="ah-field-hint";node.dataset.ahHint="1";node.textContent=hint;el.insertAdjacentElement("afterend",node);el._ahHintNode=node;}
  const error=document.createElement("small");error.className="ah-field-error";error.hidden=true;error.id=id+"-guidance-error";el.insertAdjacentElement("afterend",error);
  const existing=el.getAttribute("aria-describedby");el.setAttribute("aria-describedby",[existing,error.id].filter(Boolean).join(" "));
  const required=isRequired(el);
  function validate(show){let message="";
   if(required&&!String(el.value||"").trim())message=t("required");
   else if(el.type==="email"&&el.value&&!el.validity.valid)message=t("email");
   else if(el.type==="number"&&el.value&&!el.validity.valid)message=t("number");
   else if(el.type==="date"&&el.value&&!el.validity.valid)message=t("date");
   if(show){error.textContent=message;error.hidden=!message;el.setAttribute("aria-invalid",String(!!message));el.classList.toggle("ah-field-invalid",!!message);el.classList.toggle("ah-field-valid",!message&&!!el.value);}
   return !message;
  }
  el._ahErrorNode=error;el.addEventListener("blur",()=>validate(true));el.addEventListener("input",()=>{if(!error.hidden)validate(true);else if(el.classList.contains("ah-field-valid"))validate(true);});el.addEventListener("change",()=>validate(true));el._ahValidate=()=>validate(true);
 }
 function updateLanguage(){
  banner.querySelector(".ah-help-head span").textContent="ⓘ "+t("title");
  body.textContent=isAdmin?t("admin"):t("public");
  head.textContent=t("open");head.setAttribute("aria-expanded","false");body.hidden=true;
  document.querySelectorAll("input,select,textarea").forEach(el=>{
   if(el._ahHintNode)el._ahHintNode.textContent=helpFor(el);
   if(el._ahValidate&&el._ahErrorNode&&!el._ahErrorNode.hidden)el._ahValidate();
  });
 }
 function annotateNotices(root=document){
  root.querySelectorAll?.(".notice,.status,[role='alert']").forEach(node=>{
   if(node.classList.contains("error")||node.getAttribute("role")==="alert"){node.setAttribute("role","alert");node.setAttribute("aria-live","assertive");}
   else{node.setAttribute("role","status");node.setAttribute("aria-live","polite");}
  });
 }
 function scan(){fields().forEach(setupField);annotateNotices();}
 scan();new MutationObserver(records=>{scan();for(const record of records)record.addedNodes.forEach(node=>{if(node.nodeType===1)annotateNotices(node);});}).observe(document.body,{childList:true,subtree:true});
 document.addEventListener("click",event=>{
  const btn=event.target.closest("button");if(!btn||btn.disabled)return;
  const text=(btn.innerText||btn.textContent||"").trim();if(!/(إنشاء|تسجيل|إرسال|حفظ|نشر|إضافة|اعتماد|شراء|submit|save|publish|approve|create|register|send)/i.test(text))return;
  const scope=btn.closest(".card,.panel,.signup-intro,section,article")||btn.parentElement;if(!scope)return;
  const requiredFields=[...scope.querySelectorAll("input,select,textarea")].filter(el=>visible(el)&&isRequired(el));
  const invalid=requiredFields.filter(el=>el._ahValidate&&!el._ahValidate());
  if(invalid.length){event.preventDefault();event.stopImmediatePropagation();invalid[0].focus();invalid[0].scrollIntoView({behavior:"smooth",block:"center"});}
 },true);
 document.addEventListener("change",event=>{if(event.target.matches(languageSelector))updateLanguage();});
})();