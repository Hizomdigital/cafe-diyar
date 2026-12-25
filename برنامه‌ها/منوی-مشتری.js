let products = [
      {id:'espresso',name:'اسپرسو',desc:'کوتاه، قوی و خوش‌عطر',price:95000,category:'hot',type:'بار گرم',label:'کلاسیک',size:'تک‌شات',img:'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=600&q=75'},
      {id:'americano',name:'آمریکانو',desc:'قهوه‌ی شفاف با پایان دلنشین',price:115000,category:'hot',type:'بار گرم',label:'روزمره',size:'۲۵۰ میلی‌لیتر',img:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=75'},
      {id:'cappuccino',name:'کاپوچینو',desc:'اسپرسو، شیر لطیف و فوم مخملی',price:145000,category:'hot',type:'بار گرم',label:'محبوب',size:'۲۵۰ میلی‌لیتر',img:'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=75'},
      {id:'latte',name:'لاته',desc:'نرم، شیری و همیشه دوست‌داشتنی',price:155000,category:'hot',type:'بار گرم',label:'پیشنهاد دیار',size:'۳۰۰ میلی‌لیتر',img:'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=75'},
      {id:'mocha',name:'موکا',desc:'قهوه و شکلات در یک ترکیب دلبر',price:175000,category:'hot',type:'بار گرم',label:'شکلاتی',size:'۳۰۰ میلی‌لیتر',img:'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=600&q=75'},
      {id:'iced-latte',name:'آیس لاته',desc:'خنک، خامه‌ای و مناسب روزهای گرم',price:175000,category:'cold',type:'بار سرد',label:'پرفروش',size:'۳۵۰ میلی‌لیتر',img:'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=75'},
      {id:'cold-brew',name:'کلد برو',desc:'دم‌آوری آهسته با طعمی عمیق',price:165000,category:'cold',type:'بار سرد',label:'خاص‌پسند',size:'۳۵۰ میلی‌لیتر',img:'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=600&q=75'},
      {id:'matcha',name:'ماچا لاته',desc:'سبز، لطیف و متفاوت',price:185000,category:'other',type:'نوشیدنی خاص',label:'متفاوت',size:'۳۰۰ میلی‌لیتر',img:'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=75'},
      {id:'lemonade',name:'لیموناد',desc:'ترش و شیرین با حس تازگی',price:135000,category:'other',type:'نوشیدنی خاص',label:'تازه‌نفس',size:'۳۵۰ میلی‌لیتر',img:'https://images.unsplash.com/photo-1513558161293-cfaf765edfd7?auto=format&fit=crop&w=600&q=75'},
      {id:'cheesecake',name:'چیزکیک',desc:'بافت لطیف برای کنار قهوه',price:165000,category:'food',type:'کیک و دسر',label:'کنار قهوه',size:'یک برش',img:'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=75'},
      {id:'brownie',name:'براونی شکلاتی',desc:'شکلاتی و کمی گرم، درست همان‌طور که باید',price:125000,category:'food',type:'کیک و دسر',label:'شکلاتی',size:'یک عدد',img:'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=75'},
      {id:'tea',name:'چای دارچین',desc:'گرم، آرام و خوش‌عطر',price:85000,category:'other',type:'نوشیدنی خاص',label:'بدون قهوه',size:'قوری کوچک',img:'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=75'}
    ];
    const fa = n => new Intl.NumberFormat('fa-IR').format(n);
    const money = n => `${fa(n)} تومان`;
    const $ = s => document.querySelector(s);
    const grid = $('#productGrid'); const cart = new Map(); let activeCategory='all'; let query=''; let toastTimer;
    // Reveal sections gently as they enter the viewport; no heavy animation library.
    const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let revealObserver = null;
    if (motionOK && 'IntersectionObserver' in window) {
      document.body.classList.add('motion-ready');
      revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
      }), { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    }
    function observeReveal(root=document) {
      if (!revealObserver) return;
      root.querySelectorAll('.reveal:not([data-reveal-observed])').forEach((el,i) => {
        el.dataset.revealObserved='true';
        if (el.classList.contains('product-card')) el.style.setProperty('--reveal-delay', `${(i % 4) * 65}ms`);
        revealObserver.observe(el);
      });
    }
    if (revealObserver) {
      document.querySelectorAll('.section-head,.toolbar,.showcase-heading,.menu-section-frame,.feature,.visit > div,.visit-card,.hero-bottom,footer .footer-inner').forEach(el=>el.classList.add('reveal'));
      document.querySelectorAll('.feature').forEach((el,i)=>el.style.setProperty('--reveal-delay', `${i*90}ms`));
      observeReveal();
    }

    const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

    let cafeBrandName = 'دیار';
    let cafeBrandAliases = [];
    const originalBrandText = new WeakMap();
    const originalBrandAttrs = new WeakMap();
    const replaceBrandName = (value, name=cafeBrandName) => {
      const aliases=[...new Set(['دیار','DIAR',...cafeBrandAliases].filter(alias=>alias&&alias!==name))].sort((a,b)=>b.length-a.length);
      const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern=aliases.map(alias=>alias.toUpperCase()==='DIAR'?'\\bDIAR\\b':escapeRegExp(alias)).join('|');
      return pattern ? String(value ?? '').replace(new RegExp(pattern,'gi'),()=>name) : String(value ?? '');
    };
    function applyCafeBranding(name, aliases=[]) {
      cafeBrandName = String(name || '').trim() || 'کافه';
      cafeBrandAliases = Array.isArray(aliases) ? aliases.map(x=>String(x||'').trim()).filter(Boolean) : [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.parentElement || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(node.parentElement.tagName)) continue;
        if (!originalBrandText.has(node)) originalBrandText.set(node, node.nodeValue);
        node.nodeValue = replaceBrandName(originalBrandText.get(node));
      }
      const attrs = ['title', 'aria-label', 'alt', 'content', 'placeholder'];
      document.querySelectorAll('body *').forEach(el => {
        let originals = originalBrandAttrs.get(el);
        if (!originals) { originals = {}; originalBrandAttrs.set(el, originals); }
        attrs.forEach(attr => {
          if (!el.hasAttribute(attr)) return;
          if (!(attr in originals)) originals[attr] = el.getAttribute(attr);
          el.setAttribute(attr, replaceBrandName(originals[attr]));
        });
      });
      const originalTitle = document.documentElement.dataset.originalTitle || document.title;
      document.documentElement.dataset.originalTitle = originalTitle;
      document.title = replaceBrandName(originalTitle);
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        const originalDescription = meta.dataset.originalContent ?? meta.content;
        meta.dataset.originalContent = originalDescription;
        meta.content = replaceBrandName(originalDescription);
      }
      document.querySelectorAll('.brand-name').forEach(el => {
        const small = el.querySelector('small');
        [...el.childNodes].filter(n => n.nodeType === Node.TEXT_NODE).forEach(n => { n.nodeValue = cafeBrandName; });
        if (small) small.textContent = 'COFFEE · KITCHEN';
      });
      document.querySelectorAll('.brand-symbol').forEach(el => { el.textContent = cafeBrandName.slice(0, 1).toLocaleUpperCase('fa-IR'); });
    }
    const safeImageUrl = value => {
      const raw = String(value || '').trim();
      try { const url = new URL(raw, window.location.href); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; }
      catch { return ''; }
    };
    const normalizePhone = value => String(value || '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^0-9]/g, '');
    function setContactRow(key,value,elementId,linkType='text'){
      const row=document.querySelector(`[data-contact-row="${key}"]`),el=document.getElementById(elementId);
      if(!row||!el)return;
      const clean=String(value||'').trim();row.hidden=!clean;
      if(!clean){el.textContent='';return;}
      if(linkType==='phone'){const n=normalizePhone(clean);el.innerHTML=n?`<a href="tel:${n}" aria-label="تماس با کافه">${escapeHTML(clean)}</a>`:escapeHTML(clean);}
      else if(linkType==='whatsapp'){const n=normalizePhone(clean);el.innerHTML=n?`<a href="https://wa.me/${n}" target="_blank" rel="noopener noreferrer" aria-label="ارتباط با کافه در واتساپ">${escapeHTML(clean)}</a>`:escapeHTML(clean);}
      else if(linkType==='instagram'){
        let url=clean.startsWith('http://')||clean.startsWith('https://')?clean:`https://instagram.com/${clean.replace(/^@/,'').replace(/^\//,'')}`;
        el.innerHTML=`<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" aria-label="صفحه اینستاگرام کافه">${escapeHTML(clean)}</a>`;
      } else if(linkType==='map'){
        const url=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clean)}`;
        el.innerHTML=`<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" aria-label="نمایش موقعیت کافه روی نقشه">${escapeHTML(clean)}</a>`;
      } else el.textContent=clean;
    }
    async function loadCafeSettings(){
      const cfg=window.DIAR_CONFIG||{};if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||!window.supabase?.createClient)return;
      try{
        const client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
        const {data,error}=await client.from('cafe_settings').select('data').eq('id',1).maybeSingle();
        if(error||!data?.data)return;
        const v=data.data;
        applyCafeBranding(v.cafeName || 'دیار', v.brandAliases || []);
        const categoryMap={hot:'.showcase-coffee',cold:'.showcase-cold',food:'.showcase-food',kitchen:'.showcase-kitchen'};
        for(const [key,selector] of Object.entries(categoryMap)){const card=document.querySelector(selector);const url=safeImageUrl(v.categoryImages?.[key]);if(card&&url)card.style.setProperty('--category-image',`url(\"${url.replace(/[\"\\]/g,'')}\")`);}
        // Page copy is intentionally fixed; only the brand name and contact details are configurable.
        const tagTitle=document.getElementById('recommendationTitle');if(tagTitle)tagTitle.textContent=`پیشنهاد ${cafeBrandName}`;
        const tagText=document.getElementById('recommendationText');if(tagText)tagText.textContent='انتخاب ویژه';
        setContactRow('hours',v.hours,'visitHours');setContactRow('address',v.address,'visitAddress','map');setContactRow('phone',v.phone,'visitPhone','phone');setContactRow('whatsapp',v.whatsapp,'visitWhatsapp','whatsapp');setContactRow('instagram',v.instagram,'visitInstagram','instagram');
        const anyContact=['hours','address','phone','whatsapp','instagram'].some(k=>String(v[k]||'').trim());
        const section=document.getElementById('visitSection');if(section)section.hidden=!anyContact;
        const card=document.getElementById('visitCard');if(card)card.classList.toggle('is-empty',!anyContact);
        // Product labels can contain the former cafe name; redraw after aliases load to avoid stale labels.
        renderProducts();
        renderCart();
      }catch(e){console.warn('DIAR cafe settings unavailable.',e)}
    }

    function productCard(p){
      const name=escapeHTML(replaceBrandName(p.name)), desc=escapeHTML(replaceBrandName(p.desc));
      const rawLabel=String(p.label||'').trim();
      const resolvedLabel=/^پیشنهاد\s*(دیار)?$/i.test(rawLabel) ? `پیشنهاد ${cafeBrandName}` : replaceBrandName(rawLabel);
      const label=escapeHTML(resolvedLabel), type=escapeHTML(replaceBrandName(p.type)), size=escapeHTML(replaceBrandName(p.size));
      const img=escapeHTML(safeImageUrl(p.img)), id=escapeHTML(p.id);
      return `<article class="product-card reveal"><div class="product-image-wrap">${img?`<img class="product-image" src="${img}" alt="${name}" loading="lazy" decoding="async" onerror="this.style.display='none';this.parentElement.classList.add('image-fallback');this.parentElement.setAttribute('data-fallback','☕')">`:`<div class="product-image image-fallback" data-fallback="☕" role="img" aria-label="تصویر موجود نیست"></div>`}<span class="product-label">${label}</span></div><div class="product-info"><div class="product-top"><div><h3 class="product-name">${name}</h3><p class="product-sub">${desc}</p></div><div class="product-price">${fa(Number(p.price)||0)}<small>تومان</small></div></div><div class="product-bottom"><span class="product-type">${type}${size?` · ${size}`:''}</span><button class="add-mini" data-add="${id}" aria-label="افزودن ${name} به سفارش">+</button></div></div></article>`
    }
    function renderProducts(){const shown=products.filter(p=>(activeCategory==='all'||p.category===activeCategory)&&(`${p.name} ${p.desc} ${p.type}`.toLowerCase().includes(query.toLowerCase())));grid.innerHTML=shown.length?shown.map(productCard).join(''):'<div class="empty-results">چیزی پیدا نشد؛ یه عبارت دیگه رو امتحان کن.</div>';observeReveal(grid);}
    function totalCount(){return [...cart.values()].reduce((s,x)=>s+x.qty,0)} function totalPrice(){return [...cart.values()].reduce((s,x)=>s+x.qty*x.product.price,0)}
    function renderCart(){const items=[...cart.values()];$('#cartItems').innerHTML=items.map(({product:p,qty})=>{const name=escapeHTML(replaceBrandName(p.name)),id=escapeHTML(p.id),img=escapeHTML(safeImageUrl(p.img));return `<div class="cart-item">${img?`<img class="cart-thumb" src="${img}" alt="" onerror="this.style.display='none'">`:`<div class="cart-thumb image-fallback" aria-hidden="true">☕</div>`}<div><p class="cart-item-name">${name}</p><div class="cart-item-price">${money(p.price)} · هر عدد</div><div class="qty"><button data-qty="${id}" data-delta="-1" aria-label="کم کردن ${name}">−</button><span>${fa(qty)}</span><button data-qty="${id}" data-delta="1" aria-label="زیاد کردن ${name}">+</button><button class="remove-btn" data-remove="${id}">حذف</button></div></div><strong class="cart-item-total">${money(qty*p.price)}</strong></div>`}).join('');$('#cartEmpty').style.display=items.length?'none':'block';$('#cartItems').style.display=items.length?'block':'none';$('#cartTotal').textContent=money(totalPrice());$('#countTop').textContent=fa(totalCount());$('#countMobile').textContent=fa(totalCount());$('#mobileTotal').textContent=money(totalPrice());$('#mobileCart').classList.toggle('show',totalCount()>0);}
    function add(id){const p=products.find(x=>x.id===id);if(!p)return;const old=cart.get(id);cart.set(id,{product:p,qty:(old?.qty||0)+1});renderCart();showToast(`${replaceBrandName(p.name)} به فهرست سفارشت اضافه شد`)}
    function changeQty(id,delta){const item=cart.get(id);if(!item)return;item.qty+=delta;if(item.qty<=0)cart.delete(id);renderCart()}
    function showToast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2200)}
    function openCart(){ $('#overlay').classList.add('open');$('#cartPanel').classList.add('open');$('#cartPanel').setAttribute('aria-hidden','false');document.body.style.overflow='hidden';$('#closeCart').focus() }
    function closeCart(){ $('#overlay').classList.remove('open');$('#cartPanel').classList.remove('open');$('#cartPanel').setAttribute('aria-hidden','true');document.body.style.overflow=''; }
    document.querySelectorAll('[data-jump-category]').forEach(card=>card.addEventListener('click',()=>{const category=card.dataset.jumpCategory;const filter=document.querySelector(`[data-category=\"${category}\"]`);if(filter){filter.click();document.querySelector('#menu').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}}));
    $('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));renderProducts()});
    $('#search').addEventListener('input',e=>{query=e.target.value.trim();renderProducts()});grid.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)add(b.dataset.add)});
    $('#cartItems').addEventListener('click',e=>{const q=e.target.closest('[data-qty]');const r=e.target.closest('[data-remove]');if(q)changeQty(q.dataset.qty,Number(q.dataset.delta));if(r){cart.delete(r.dataset.remove);renderCart()}});
    $('#openCartTop').addEventListener('click',openCart);$('#mobileCart').addEventListener('click',openCart);$('#closeCart').addEventListener('click',closeCart);$('#overlay').addEventListener('click',closeCart);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCart()});
    $('#checkout').addEventListener('click',async()=>{if(!cart.size){showToast('اول یک محصول به سفارشت اضافه کن');return}const cafeName=document.querySelector('.brand-name')?.childNodes[0]?.textContent?.trim()||'دیار';const lines=[`سفارش ${cafeName}`,'--------------------',...[...cart.values()].map(({product:p,qty})=>`${replaceBrandName(p.name)} × ${fa(qty)} = ${money(p.price*qty)}`),'--------------------',`مبلغ کل: ${money(totalPrice())}`,'لطفاً سفارش را تأیید کنید.'];const text=lines.join('\n');try{await navigator.clipboard.writeText(text);showToast('متن کامل سفارش کپی شد؛ می‌تونی برای کافه بفرستیش')}catch(err){const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();const ok=document.execCommand('copy');area.remove();if(ok)showToast('متن کامل سفارش کپی شد');else{const w=window.open('','_blank');if(w){w.document.write('<pre dir="rtl" style="font:16px Tahoma;white-space:pre-wrap;padding:20px">'+escapeHTML(text)+'</pre>');showToast('متن سفارش در پنجره جدید باز شد')}else showToast('امکان کپی خودکار نیست؛ دوباره تلاش کن')}}});
    async function loadProductsFromCloud(){
      const cfg=window.DIAR_CONFIG||{};
      if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||!window.supabase?.createClient)return;
      try{
        const client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
        const {data,error}=await client.from('menu_items').select('id,name,description,price,category,type,label,size,image_url').eq('active',true).order('sort_order',{ascending:true});
        if(error) throw error;
        if(Array.isArray(data)){
          products=data.map(p=>({id:p.id,name:p.name,desc:p.description||'',price:Number(p.price)||0,category:p.category||'other',type:({'hot':'بار گرم','cold':'بار سرد','other':'نوشیدنی‌های ویژه','food':'کیک و دسر','restaurant':'رستوران','fastfood':'فست‌فود'}[p.category]||p.type||'نوشیدنی'),label:p.label||'',size:p.size||'',img:p.image_url||''}));
          renderProducts();renderCart();
        }
      }catch(e){console.warn('DIAR cloud menu unavailable; showing sample menu.',e)}
    }
    // Cinematic interactions: restrained pointer lighting, scroll depth, and product-card tilt.
    function initCinematicEffects(){
      const hero=document.querySelector('.hero-panel');
      const heroVisual=document.querySelector('.hero-visual');
      const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const coarsePointer=window.matchMedia('(pointer: coarse)').matches;
      if(reduceMotion) return;
      let pointerFrame=0, scrollFrame=0, lastX=0, lastY=0;
      if(hero && !coarsePointer){
        hero.addEventListener('pointermove', e=>{
          const r=hero.getBoundingClientRect();
          lastX=Math.max(0,Math.min(100,((e.clientX-r.left)/r.width)*100));
          lastY=Math.max(0,Math.min(100,((e.clientY-r.top)/r.height)*100));
          if(pointerFrame) return;
          pointerFrame=requestAnimationFrame(()=>{
            hero.style.setProperty('--light-x',`${lastX}%`);
            hero.style.setProperty('--light-y',`${lastY}%`);
            hero.style.setProperty('--pointer-x',`${(lastX-50)/50}`);
            hero.style.setProperty('--pointer-y',`${(lastY-50)/50}`);
            hero.style.setProperty('--copy-shift-x',`${((lastX-50)/50)*2.2}px`);
            hero.style.setProperty('--copy-shift-y',`${((lastY-50)/50)*1.5}px`);
            if(heroVisual){heroVisual.style.setProperty('--cup-shift-x',`${((lastX-50)/50)*-4}px`);heroVisual.style.setProperty('--cup-shift-y',`${((lastY-50)/50)*-3}px`);}
            pointerFrame=0;
          });
        },{passive:true});
        hero.addEventListener('pointerleave',()=>{
          hero.style.setProperty('--light-x','70%');hero.style.setProperty('--light-y','42%');
          hero.style.setProperty('--pointer-x','0');hero.style.setProperty('--pointer-y','0');hero.style.setProperty('--copy-shift-x','0px');hero.style.setProperty('--copy-shift-y','0px');
          if(heroVisual){heroVisual.style.setProperty('--cup-shift-x','0px');heroVisual.style.setProperty('--cup-shift-y','0px');}
        },{passive:true});
      }
      // Subtle scroll parallax; only a few pixels so the menu never feels slow or disorienting.
      const updateScroll=()=>{
        if(scrollFrame) return;
        scrollFrame=requestAnimationFrame(()=>{
          const y=Math.max(0,window.scrollY||window.pageYOffset||0);
          if(heroVisual && y<window.innerHeight*1.2){
            const shift=-Math.min(15,y*.025);
            heroVisual.style.setProperty('--scroll-shift',`${shift}px`);
            heroVisual.style.setProperty('--scroll-glow',`${Math.min(1,y/500)}`);
            heroVisual.style.setProperty('--glow-opacity',`${.42+Math.min(1,y/500)*.18}`);
          }
          scrollFrame=0;
        });
      };
      window.addEventListener('scroll',updateScroll,{passive:true});updateScroll();
      // Pointer-based product depth is delegated so it also works after search/filter/cloud rerenders.
      if(!coarsePointer){
        grid.addEventListener('pointermove',e=>{
          const card=e.target.closest('.product-card');if(!card)return;
          const r=card.getBoundingClientRect();
          const px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
          card.style.setProperty('--card-rx',`${(0.5-py)*4}deg`);
          card.style.setProperty('--card-ry',`${(px-0.5)*5}deg`);
          card.style.setProperty('--shine-x',`${px*100}%`);
          card.style.setProperty('--shine-y',`${py*100}%`);
        },{passive:true});
        grid.addEventListener('pointerout',e=>{
          const card=e.target.closest('.product-card');
          if(card && !card.contains(e.relatedTarget)){
            card.style.setProperty('--card-rx','0deg');card.style.setProperty('--card-ry','0deg');
            card.style.setProperty('--shine-x','50%');card.style.setProperty('--shine-y','50%');
          }
        },{passive:true});
      }
    }
    initCinematicEffects();
    renderProducts();renderCart();loadProductsFromCloud();loadCafeSettings();
