/* متن‌های ثابت رابط کاربری منوی کافه. نام برند از تنظیمات کافه خوانده می‌شود و متن‌ها در پنل مدیریت قابل ویرایش نیستند. */
window.DIAR_TEXT = {
  title: "COFFEE-Diyar | Coffee · Kitchen · Moments",
  description: "COFFEE-Diyar — قهوه، نوشیدنی، دسر و غذا؛ برای لحظه‌هایی که ارزش ماندن دارند.",
  heroEyebrow: "COFFEE · KITCHEN · MOMENTS",
  heroTitle: "<span>COFFEE</span><em>-Diyar</em>",
  heroSlogan: "بعضی لحظه‌ها، طعم ماندگار دارند.",
  heroDescription: "قهوه، نوشیدنی‌های خنک، کیک و دسر و غذا؛ انتخاب‌های دوست‌داشتنی، همه در یک منو.",
  heroButton: "مشاهده منو <span>←</span>",
  heroNote: "",
  menuKicker: "انتخاب‌های دیار",
  menuTitle: "طعم موردعلاقه‌ات را <em>پیدا کن.</em>",
  menuDescription: "نام محصول را جست‌وجو کن یا از دسته‌بندی‌ها برای پیدا کردن انتخابت کمک بگیر.",
  visitKicker: "منتظر دیدارت هستیم",
  visitTitle: "برای دیدار با <em>دیار</em>",
  visitDescription: "",
  footerNote: ""
};
(function applyDiarText(){
  const t=window.DIAR_TEXT;if(!t)return;
  document.title=t.title;
  const meta=document.querySelector('meta[name="description"]');if(meta)meta.content=t.description;
  const set=(selector,value,html=false)=>{const el=document.querySelector(selector);if(el&&value!=null){if(html)el.innerHTML=value;else el.textContent=value}};
  set('.hero .eyebrow',`<i class="dot"></i> ${t.heroEyebrow}`,true);
  set('.hero-copy h1',t.heroTitle,true);
  set('.hero-slogan',t.heroSlogan);
  set('.hero-description',t.heroDescription);
  set('.hero-actions .btn-main',t.heroButton,true);
  set('.hero-note',t.heroNote);
  set('.menu-section .section-kicker',t.menuKicker);
  set('.menu-section h2',t.menuTitle,true);
  set('.menu-section .section-head>p',t.menuDescription);
  set('.visit .section-kicker',t.visitKicker);
  set('.visit h2',t.visitTitle,true);
  set('.visit>div>p',t.visitDescription);
  set('.footer-note',t.footerNote);
})();
