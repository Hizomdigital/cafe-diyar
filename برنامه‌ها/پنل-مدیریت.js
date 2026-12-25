const $=s=>document.querySelector(s);let client=null,currentUser=null,items=[];

let adminCafeName = 'دیار';
let adminCafeAliases = [];
const adminOriginalText = new WeakMap();
const adminOriginalAttrs = new WeakMap();
function adminReplaceBrand(value, name=adminCafeName, sourceAliases=adminCafeAliases){
 const aliases=[...new Set(['دیار','DIAR',...(Array.isArray(sourceAliases)?sourceAliases:[])].filter(alias=>alias&&alias!==name))].sort((a,b)=>b.length-a.length);
 const escapeRegExp=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=aliases.map(alias=>alias.toUpperCase()==='DIAR'?'\\bDIAR\\b':escapeRegExp(alias)).join('|');
 return pattern?String(value??'').replace(new RegExp(pattern,'gi'),()=>name):String(value??'');
}
function applyAdminBranding(name, aliases=adminCafeAliases){
 adminCafeName=String(name||'').trim()||'کافه';
 adminCafeAliases=Array.isArray(aliases)?aliases.map(x=>String(x||'').trim()).filter(Boolean):[];
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  if(!node.parentElement||/^(SCRIPT|STYLE|NOSCRIPT)$/.test(node.parentElement.tagName))continue;
  if(!adminOriginalText.has(node))adminOriginalText.set(node,node.nodeValue);
  node.nodeValue=adminReplaceBrand(adminOriginalText.get(node));
 }
 const attrs=['title','aria-label','alt','placeholder'];
 document.querySelectorAll('body *').forEach(el=>{
  let originals=adminOriginalAttrs.get(el);
  if(!originals){originals={};adminOriginalAttrs.set(el,originals);}
  attrs.forEach(attr=>{
   if(!el.hasAttribute(attr))return;
   if(!(attr in originals))originals[attr]=el.getAttribute(attr);
   el.setAttribute(attr,adminReplaceBrand(originals[attr]));
  });
 });
 const title=document.documentElement.dataset.originalTitle||document.title;
 document.documentElement.dataset.originalTitle=title;
 document.title=adminReplaceBrand(title);
 const logo=document.querySelector('.top .brand');
 if(logo){
  [...logo.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).forEach(n=>n.nodeValue=adminCafeName);
  const small=logo.querySelector('small');if(small)small.textContent='COFFEE · KITCHEN';
 }
}
function message(id,text){$(id).textContent=text||''}
let currentImageUrl='';
let savedCafeName='دیار';
const BRAND_COPY_KEYS=['visitIntro','delivery','heroEyebrow','heroNote','heroTitleTop','heroTitleHighlight','heroDescription','recommendationTitle','recommendationText','footerNote'];
function setup(){
  const cfg=window.DIAR_CONFIG||{};
  if(!window.supabase?.createClient){
    message('#loginMessage','کتابخانه اتصال بارگذاری نشد. اینترنت را بررسی کن و صفحه را دوباره باز کن.');
    const btn=$('#login');if(btn)btn.disabled=true;
    return false;
  }
  if(!cfg.supabaseUrl||!cfg.supabaseAnonKey){
    message('#loginMessage','تنظیمات Supabase ناقص است. فایل تنظیمات/اتصال.js را بررسی کن.');
    const btn=$('#login');if(btn)btn.disabled=true;
    return false;
  }
  try{client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);return true;}
  catch(error){message('#loginMessage','اتصال دیتابیس ساخته نشد؛ تنظیمات اتصال را بررسی کن.');return false;}
}
function setSignedIn(user){
  currentUser=user;
  $('#loginPanel').classList.toggle('hidden',!!user);
  $('#appPanel').classList.toggle('hidden',!user);
  $('#logout').classList.toggle('hidden',!user);
  if(user){$('#adminEmail').textContent=user.email||'مدیر';loadItems();loadCafeSettings();}
}
async function loadItems(){
  message('#listMessage','');
  try{
    const {data,error}=await client.from('menu_items').select('*').order('sort_order',{ascending:true});
    if(error)throw error;
    items=data||[];updateDashboard();renderItems();
  }catch(error){message('#listMessage','بارگذاری محصولات انجام نشد: '+(error?.message||'خطای اتصال'));$('#items').innerHTML='';}
}
function renderItems(){
  const search=($('#productSearch')?.value||'').trim().toLocaleLowerCase('fa');
  const status=$('#productStatusFilter')?.value||'all';
  const category=$('#productCategoryFilter')?.value||'all';
  const filtered=items.filter(p=>(!search||String(p.name||'').toLocaleLowerCase('fa').includes(search))&&(status==='all'||(status==='active'?!!p.active:!p.active))&&(category==='all'||p.category===category));
  $('#items').innerHTML=filtered.length?filtered.map(p=>`<article class="item"><img class="thumb" src="${esc(p.image_url||'')}" alt="" onerror="this.style.display='none'"><div class="item-main"><strong>${esc(p.name)} ${p.active?'':'(مخفی)'}</strong><small>${Number(p.price).toLocaleString('fa-IR')} تومان · ${esc(p.type||'')}</small></div><div class="item-actions"><button class="btn secondary" data-edit="${esc(p.id)}">ویرایش</button><button class="btn ${p.active?'secondary':' '}'" data-toggle="${esc(p.id)}">${p.active?'مخفی‌کردن':'نمایش'}</button><button class="btn danger" data-delete="${esc(p.id)}">حذف</button></div></article>`).join(''):'<p class="muted">محصولی با این فیلترها پیدا نشد.</p>';
}

const DEFAULT_CAFE_SETTINGS={cafeName:'دیار',hours:'',address:'',phone:'',whatsapp:'',instagram:'',delivery:'',visitIntro:'',heroEyebrow:'COFFEE · KITCHEN · MOMENTS',heroNote:'',heroTitleTop:'COFFEE',heroTitleHighlight:'Diyar',heroDescription:'قهوه، نوشیدنی‌های خنک، کیک و دسر و غذا؛ انتخاب‌های دوست‌داشتنی، همه در یک منو.',recommendationTitle:'پیشنهاد دیار',recommendationText:'انتخاب ویژه',footerNote:''};
const CAFE_SETTING_FIELDS={cafeName:'#settingCafeName',hours:'#settingHours',address:'#settingAddress',phone:'#settingPhone',whatsapp:'#settingWhatsapp',instagram:'#settingInstagram'};
function fillCafeSettings(settings={}){const value={...DEFAULT_CAFE_SETTINGS,...(settings||{})};for(const [key,selector] of Object.entries(CAFE_SETTING_FIELDS)){const field=$(selector);if(field)field.value=value[key]??'';}}
async function loadCafeSettings(){
  message('#settingsMessage','');
  try{const {data,error}=await client.from('cafe_settings').select('data').eq('id',1).maybeSingle();
    if(error){fillCafeSettings();adminCafeAliases=[];applyAdminBranding('دیار',[]);message('#settingsMessage','برای فعال شدن ذخیره آنلاین، فایل SQL تنظیمات کافه را یک بار در Supabase اجرا کن.');return}
    savedCafeName=String(data?.data?.cafeName||'دیار').trim()||'دیار';adminCafeAliases=Array.isArray(data?.data?.brandAliases)?data.data.brandAliases:[];fillCafeSettings(data?.data||{});loadCategoryImages(data?.data||{});applyAdminBranding(savedCafeName,adminCafeAliases);
  }catch(err){fillCafeSettings();adminCafeAliases=[];applyAdminBranding('دیار',[]);message('#settingsMessage','تنظیمات فعلاً بارگذاری نشد. اتصال و جدول تنظیمات را بررسی کن.');}
}
const CATEGORY_IMAGE_FIELDS={hot:'#catImageHot',cold:'#catImageCold',food:'#catImageFood',kitchen:'#catImageKitchen'};
const CATEGORY_IMAGE_PREVIEWS={hot:'#catPreviewHot',cold:'#catPreviewCold',food:'#catPreviewFood',kitchen:'#catPreviewKitchen'};
let savedCategoryImages={};
function showCategoryImage(key,src){const img=$(CATEGORY_IMAGE_PREVIEWS[key]);if(!img)return;if(src){img.src=src;img.hidden=false}else{img.removeAttribute('src');img.hidden=true}}
function bindCategoryImageInputs(){for(const [key,selector] of Object.entries(CATEGORY_IMAGE_FIELDS)){const input=$(selector);if(!input)continue;input.addEventListener('change',()=>{const file=input.files?.[0];if(!file){showCategoryImage(key,savedCategoryImages[key]);return}if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){message('#categoryImagesMessage','عکس باید JPG، PNG یا WEBP و حداکثر ۵ مگابایت باشد.');input.value='';return}message('#categoryImagesMessage','');showCategoryImage(key,URL.createObjectURL(file));});}}
bindCategoryImageInputs();
async function loadCategoryImages(settings={}){savedCategoryImages=settings.categoryImages&&typeof settings.categoryImages==='object'?settings.categoryImages:{};for(const key of Object.keys(CATEGORY_IMAGE_FIELDS)){showCategoryImage(key,savedCategoryImages[key]||'');}}
$('#saveCategoryImagesBtn')?.addEventListener('click',async()=>{if(!client||!currentUser){message('#categoryImagesMessage','برای ذخیره، ابتدا وارد پنل مدیریت شو.');return}const btn=$('#saveCategoryImagesBtn');btn.disabled=true;btn.textContent='در حال ذخیره…';message('#categoryImagesMessage','');try{const {data:row,error:readError}=await client.from('cafe_settings').select('data').eq('id',1).maybeSingle();if(readError)throw readError;const settings={...DEFAULT_CAFE_SETTINGS,...(row?.data||{})};const images={...(settings.categoryImages||savedCategoryImages)};for(const [key,selector] of Object.entries(CATEGORY_IMAGE_FIELDS)){const file=$(selector).files?.[0];if(!file)continue;const url=await window.DIAR_IMAGE_TOOLS.upload(file,client);images[key]=url;}settings.categoryImages=images;const {error}=await client.from('cafe_settings').upsert({id:1,data:settings,updated_at:new Date().toISOString()},{onConflict:'id'});if(error)throw error;savedCategoryImages=images;for(const key of Object.keys(CATEGORY_IMAGE_FIELDS)){$(CATEGORY_IMAGE_FIELDS[key]).value='';showCategoryImage(key,images[key]);}message('#categoryImagesMessage','تصاویر ذخیره شدند و در صفحهٔ مشتری هم نمایش داده می‌شوند.');}catch(err){message('#categoryImagesMessage','ذخیره نشد: '+(err?.message||'خطای نامشخص')+'؛ اتصال و bucket «menu-images» را بررسی کن.');}finally{btn.disabled=false;btn.textContent='ذخیره تصاویر دسته‌بندی‌ها';}});
$('#settingsForm').addEventListener('submit',async e=>{
  e.preventDefault();if(!client||!currentUser){message('#settingsMessage','برای ذخیره، ابتدا وارد پنل مدیریت شو.');return}
  const btn=$('#saveSettingsBtn');btn.disabled=true;btn.textContent='در حال ذخیره…';message('#settingsMessage','');
  try{
    const {data:existingRow,error:readError}=await client.from('cafe_settings').select('data').eq('id',1).maybeSingle();
    if(readError)throw readError;
    const existing={...DEFAULT_CAFE_SETTINGS,...(existingRow?.data||{})};
    const settings={...existing};
    for(const [key,selector] of Object.entries(CAFE_SETTING_FIELDS))settings[key]=$(selector).value.trim();
    const previousName=String(savedCafeName||existing.cafeName||'دیار').trim()||'دیار';
    const nextName=String(settings.cafeName||previousName).trim()||previousName;
    const aliases=[...(Array.isArray(existing.brandAliases)?existing.brandAliases:[]),...(Array.isArray(adminCafeAliases)?adminCafeAliases:[])];
    if(previousName&&previousName!==nextName)aliases.push(previousName);
    settings.brandAliases=[...new Set(aliases.map(x=>String(x||'').trim()).filter(x=>x&&x!==nextName))];
    if(nextName!==previousName){
      for(const key of BRAND_COPY_KEYS){
        const raw=String(settings[key]??'');
        if(key==='recommendationTitle'&&['','پیشنهاد امروز','پیشنهاد دیار'].includes(raw.trim()))settings[key]=`پیشنهاد ${nextName}`;
        else settings[key]=adminReplaceBrand(raw,nextName,settings.brandAliases);
      }
    }
    const {error}=await client.from('cafe_settings').upsert({id:1,data:settings,updated_at:new Date().toISOString()},{onConflict:'id'});if(error)throw error;
    savedCafeName=nextName;adminCafeAliases=settings.brandAliases;applyAdminBranding(nextName,adminCafeAliases);
    let labelsSynced=true;
    if(nextName!==previousName){
      // Best-effort persistence; the customer menu also resolves previous names at render time.
      try{
        const {data:menuRows,error:menuReadError}=await client.from('menu_items').select('id,name,description,type,label,size');
        if(menuReadError)throw menuReadError;
        for(const row of (menuRows||[])){
          const patch={};
          for(const key of ['name','description','type','label','size']){
            const oldValue=String(row[key]||'');
            const newValue=key==='label'&&/^پیشنهاد\s*(دیار)?$/i.test(oldValue.trim())?`پیشنهاد ${nextName}`:adminReplaceBrand(oldValue,nextName,settings.brandAliases);
            if(newValue!==oldValue)patch[key]=newValue;
          }
          if(Object.keys(patch).length){const {error:updateError}=await client.from('menu_items').update(patch).eq('id',row.id);if(updateError)throw updateError;}
        }
      }catch(labelError){labelsSynced=false;console.warn('DIAR menu labels will be resolved dynamically:',labelError);}
    }
    message('#settingsMessage',labelsSynced?'اطلاعات ذخیره شد؛ نام جدید در سایت و برچسب‌های محصولات هماهنگ شد.':'نام کافه ذخیره شد؛ متن‌های سایت خودکار به‌روز می‌شوند. همگام‌سازی برچسب‌های ذخیره‌شده انجام نشد، اما در منوی مشتری نام قبلی به‌صورت خودکار جایگزین می‌شود.');
  }catch(err){console.error('DIAR settings save failed:',err);message('#settingsMessage','ذخیره کامل نشد. اتصال و دسترسی جدول‌های cafe_settings و menu_items را بررسی کن؛ اگر تغییر نام بخشی از کارها را انجام داده، سایت را بررسی کن.');}
  finally{btn.disabled=false;btn.textContent='ذخیره اطلاعات';}
});

function updateDashboard(){
 const total=items.length,active=items.filter(p=>p.active).length,hidden=total-active;
 const set=(id,value)=>{const el=$(id);if(el)el.textContent=String(value).replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)]);};
 set('#statTotal',total);set('#statActive',active);set('#statHidden',hidden);set('#inventoryCount',`${total} محصول`);
}
function switchAdminTab(name){
 document.querySelectorAll('[data-admin-tab]').forEach(b=>b.classList.toggle('active',b.dataset.adminTab===name));
 document.querySelectorAll('[data-admin-view]').forEach(v=>v.classList.toggle('active',v.dataset.adminView===name));
 if(name==='settings'){const details=$('#settingsPanel');if(details)details.open=true;}
 window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('[data-admin-tab]').forEach(b=>b.addEventListener('click',()=>switchAdminTab(b.dataset.adminTab)));
document.querySelectorAll('[data-go-tab]').forEach(b=>b.addEventListener('click',()=>switchAdminTab(b.dataset.goTab)));
['#productSearch','#productStatusFilter','#productCategoryFilter'].forEach(sel=>$(sel)?.addEventListener('input',renderItems));
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showImagePreview(url){const img=$('#imagePreview');if(url){img.src=url;img.hidden=false}else{img.removeAttribute('src');img.hidden=true}}
function resetForm(){ $('#itemForm').reset();$('#itemId').value='';currentImageUrl='';showImagePreview('');$('#currentImageHint').textContent='برای محصول جدید انتخاب عکس اختیاری است.';$('#formTitle').textContent='افزودن آیتم جدید';$('#saveBtn').textContent='ذخیره آیتم';message('#formMessage','') }
$('#imageFile').addEventListener('change',()=>{const file=$('#imageFile').files?.[0];if(!file){showImagePreview(currentImageUrl);return}const problem=window.DIAR_IMAGE_TOOLS.validate(file);if(problem){message('#formMessage',problem);$('#imageFile').value='';showImagePreview(currentImageUrl);return}message('#formMessage','');showImagePreview(URL.createObjectURL(file));$('#currentImageHint').textContent='عکس انتخاب شد؛ با زدن ذخیره آپلود می‌شود.'});
$('#loginForm').addEventListener('submit',async e=>{e.preventDefault();message('#loginMessage','');if(!client){message('#loginMessage','اتصال آماده نیست؛ صفحه را تازه‌سازی کن و تنظیمات اتصال را بررسی کن.');return}const cfg=window.DIAR_CONFIG||{};const typed=$('#username').value.trim();let email='';if(typed.toLowerCase()===(cfg.adminUsername||'').toLowerCase())email=cfg.adminEmail||'';else if(typed.includes('@')&&typed.toLowerCase()===(cfg.adminEmail||'').toLowerCase())email=cfg.adminEmail||typed;if(!email){message('#loginMessage','در نام کاربری، diar_admin یا ایمیل کامل مدیر را وارد کن.');return}const password=$('#password').value;const btn=$('#login');btn.disabled=true;try{const {data,error}=await client.auth.signInWithPassword({email,password});if(error){const m=String(error.message||'');let advice='';if(/invalid login credentials/i.test(m))advice=' مطمئن شو کاربر در همین پروژه ساخته شده و رمز همان رمز Auth است.';else if(/email not confirmed/i.test(m))advice=' در Supabase > Authentication > Users ایمیل را تأیید کن یا برای تست تأیید ایمیل را در تنظیمات Auth مدیریت کن.';else if(/fetch|network/i.test(m))advice=' اتصال اینترنت، Project URL و کلید عمومی را بررسی کن.';message('#loginMessage','ورود انجام نشد: '+m+'.'+advice);return}if(!data?.user){message('#loginMessage','ورود کامل نشد؛ دوباره تلاش کن.');return}setSignedIn(data.user)}catch(err){message('#loginMessage','خطای ارتباط: '+(err?.message||'اتصال اینترنت و تنظیمات Supabase را بررسی کن.'))}finally{btn.disabled=false}});
$('#logout').addEventListener('click',async()=>{await client.auth.signOut();setSignedIn(null)});
$('#itemForm').addEventListener('submit',async e=>{e.preventDefault();message('#formMessage','');const id=$('#itemId').value;const name=$('#name').value.trim();const file=$('#imageFile').files?.[0];$('#saveBtn').disabled=true;$('#saveBtn').textContent=file?'در حال آپلود عکس…':'در حال ذخیره…';let imageUrl=currentImageUrl;try{if(file)imageUrl=await window.DIAR_IMAGE_TOOLS.upload(file,client);const row={name,description:$('#description').value.trim(),price:Number($('#price').value),category:$('#category').value,type:$('#type').value.trim()||({'hot':'بار گرم','cold':'بار سرد','other':'نوشیدنی‌های ویژه','food':'کیک و دسر','restaurant':'رستوران','fastfood':'فست‌فود'}[$('#category').value]),label:$('#label').value.trim(),size:$('#size').value.trim(),image_url:imageUrl,active:id?(items.find(p=>String(p.id)===String(id))?.active??true):true};let result;if(id)result=await client.from('menu_items').update(row).eq('id',id);else result=await client.from('menu_items').insert({...row,id:(window.crypto?.randomUUID?crypto.randomUUID():`item-${Date.now()}-${Math.random().toString(36).slice(2,8)}`),sort_order:items.length+1});if(result.error)throw result.error;resetForm();await loadItems();message('#formMessage','تغییرات ذخیره شد.')}catch(err){message('#formMessage','ذخیره انجام نشد: '+(err?.message||'خطای نامشخص')+'؛ تنظیمات فضای ذخیره‌سازی را در راهنما بررسی کن.')}finally{$('#saveBtn').disabled=false;$('#saveBtn').textContent=$('#itemId').value?'ذخیره تغییرات':'ذخیره آیتم'}});
$('#resetBtn').addEventListener('click',resetForm);
$('#items').addEventListener('click',async e=>{const edit=e.target.closest('[data-edit]')?.dataset.edit;const del=e.target.closest('[data-delete]')?.dataset.delete;const toggle=e.target.closest('[data-toggle]')?.dataset.toggle;if(edit){const p=items.find(x=>x.id===edit);if(!p)return;$('#itemId').value=p.id;$('#name').value=p.name;$('#price').value=p.price;$('#category').value=p.category;$('#type').value=p.type||'';$('#label').value=p.label||'';$('#size').value=p.size||'';$('#description').value=p.description||'';currentImageUrl=p.image_url||'';$('#imageFile').value='';showImagePreview(currentImageUrl);$('#currentImageHint').textContent=currentImageUrl?'عکس فعلی حفظ می‌شود؛ اگر عکس تازه انتخاب کنی جایگزین خواهد شد.':'برای این محصول هنوز عکسی ثبت نشده است.';$('#formTitle').textContent='ویرایش آیتم';$('#saveBtn').textContent='ذخیره تغییرات';switchAdminTab('editor');return}if(del){const p=items.find(x=>x.id===del);if(!p||!confirm(`«${p.name}» حذف شود؟ این کار قابل بازگشت نیست.`))return;const {error}=await client.from('menu_items').delete().eq('id',del);if(error)message('#listMessage','حذف نشد: '+error.message);else await loadItems();return}if(toggle){const p=items.find(x=>x.id===toggle);if(!p)return;const {error}=await client.from('menu_items').update({active:!p.active}).eq('id',toggle);if(error)message('#listMessage','تغییر وضعیت انجام نشد: '+error.message);else await loadItems()}});
(async()=>{if(!setup())return;const {data}=await client.auth.getSession();setSignedIn(data.session?.user||null);client.auth.onAuthStateChange((_event,session)=>setSignedIn(session?.user||null))})();
