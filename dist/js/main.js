/* ═══════════════════════════════════════════════════════════════
   ZiSun Fashion — main.js (خام، بدون هیچ کتابخانه‌ای)
   لودر • تم • ستاره‌ها • اسلایدر کاورفلو • جستجو • لایک •
   لایت‌باکس • زی‌چت • اسکرول‌اسپای • انیمیشن‌های ظاهرشدن
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─────────── ابزارها ─────────── */
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const mq = q => (typeof window.matchMedia === 'function' ? window.matchMedia(q).matches : false);
  const reducedMotion = mq('(prefers-reduced-motion: reduce)');
  const finePointer = mq('(hover: hover) and (pointer: fine)');

  /** یکسان‌سازی متن فارسی برای جستجو و ربات */
  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/\u200c/g, ' ')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ }
    }
  };

  /* ─────────── ساخت کارت‌های محصول از js/products.js ───────────
     لیست محصولات در فایل js/products.js است؛ اینجا فقط کارت ساخته می‌شود.
     برای افزودن/حذف/جابه‌جایی محصول، همان فایل را ویرایش کن. */
  (function renderProducts() {
    const grid = $('#productsGrid');
    if (!grid) return;
    const list = Array.isArray(window.ZISUN_PRODUCTS) ? window.ZISUN_PRODUCTS : [];
    if (!list.length) return;

    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));

    // اگر مسیری با «/» نداشته باشد، پیش‌فرض داخل پوشه images جست‌وجو می‌شود
    const imgSrc = item => {
      const raw = String(item.image || (item.id + '.webp'));
      return raw.includes('/') ? raw : 'images/' + raw;
    };

    grid.innerHTML = list.map((item, i) => {
      const id = String(item.id || 'p' + (i + 1));
      const name = String(item.name || '');
      const alt = String(item.alt || name);
      const delay = (Math.min(i, 7) * 0.06).toFixed(2);
      return `
          <article class="product-card reveal" data-id="${esc(id)}" data-name="${esc(name)}" style="--d:${delay}s">
            <div class="product-card__media media-slot" data-label="${esc(name)}">
              <img src="${esc(imgSrc(item))}" alt="${esc(alt)}" loading="lazy">
              <span class="product-card__shine" aria-hidden="true"></span>
            </div>
            <div class="product-card__row">
              <h3 class="product-card__name">${esc(name)}</h3>
              <button class="like-btn" type="button" data-like="${esc(id)}" aria-label="افزودن ${esc(name)} به علاقه‌مندی‌ها" aria-pressed="false">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
              </button>
            </div>
          </article>`;
    }).join('\n');
  })();

  /* ─────────── جایگزین موقت تصویرهای ناموجود ───────────
     عکس‌ها را خودت در پوشه images جایگزین می‌کنی؛ تا آن موقع
     یک placeholder تمیز با آیکن خورشید نمایش داده می‌شود. */
  function watchSlotImage(img) {
    const slot = img.closest('.media-slot');
    if (!slot) return;
    const fail = () => slot.classList.add('is-missing');
    const ok = () => slot.classList.remove('is-missing');
    img.addEventListener('error', fail);
    img.addEventListener('load', ok);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) fail();
  }
  $$('.media-slot img').forEach(watchSlotImage);

  /* ─────────── لودر ─────────── */
  const loader = $('#loader');
  const loaderBar = $('#loaderBar');
  let loaderDone = false;

  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    loaderBar.style.width = '100%';
    setTimeout(() => {
      document.body.classList.add('is-loaded');
      loader.classList.add('is-done');
      setTimeout(() => loader.remove(), 900);
    }, reducedMotion ? 60 : 380);
  }

  if (reducedMotion) {
    finishLoader();
  } else {
    const t0 = Date.now();
    let p = 0;
    const tick = setInterval(() => {
      p = Math.min(90, p + 6 + Math.random() * 12);
      loaderBar.style.width = p + '%';
      if (p >= 90) clearInterval(tick);
    }, 130);
    const minShow = new Promise(res => setTimeout(res, 1250));
    const pageLoad = new Promise(res => {
      if (document.readyState === 'complete') res();
      else window.addEventListener('load', res, { once: true });
      setTimeout(res, 3200); // سقف انتظار
    });
    Promise.all([minShow, pageLoad]).then(finishLoader);
  }

  /* ─────────── تم تاریک / روشن ─────────── */
  const themeToggle = $('#themeToggle');
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('zisun-theme', next); } catch (e) { }
  });

  /* ─────────── ستاره‌های هیرو ─────────── */
  const starsBox = $('#stars');
  if (starsBox) {
    const frag = document.createDocumentFragment();
    const count = window.innerWidth < 640 ? 46 : 90;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      const size = (0.8 + Math.random() * 1.4).toFixed(2);
      s.style.cssText =
        'left:' + (Math.random() * 100).toFixed(2) + '%;' +
        'top:' + (Math.random() * 92).toFixed(2) + '%;' +
        'width:' + size + 'px;height:' + size + 'px;' +
        '--o:' + (0.2 + Math.random() * 0.7).toFixed(2) + ';' +
        '--dur:' + (2.4 + Math.random() * 3.6).toFixed(2) + 's;' +
        '--delay:' + (Math.random() * 5).toFixed(2) + 's';
      frag.appendChild(s);
    }
    starsBox.appendChild(frag);
  }

  /* ─────────── هدر + نوار پیشرفت اسکرول ─────────── */
  const header = $('#header');
  const progress = $('#scrollProgress');
  let scrollTicking = false;

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      scrollTicking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ─────────── ناوبری + اسکرول‌اسپای ─────────── */
  function goTo(id) {
    if (id === 'home') { window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }); return; }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  $$('[data-target]').forEach(btn =>
    btn.addEventListener('click', () => goTo(btn.dataset.target)));
  $$('[data-scrolltop]').forEach(btn =>
    btn.addEventListener('click', () => goTo('home')));

  const spySections = ['home', 'connect', 'products', 'zichat']
    .map(id => document.getElementById(id)).filter(Boolean);

  function setActive(id) {
    $$('.nav__link').forEach(b => b.classList.toggle('is-active', b.dataset.target === id));
    $$('.bottom-nav__item[data-target]').forEach(b => {
      const on = b.dataset.target === id;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  }

  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
  }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
  spySections.forEach(s => spy.observe(s));

  /* ─────────── ظاهرشدن با اسکرول ─────────── */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); revealIO.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.reveal').forEach(el => revealIO.observe(el));

  /* ─────────── جستجوی محصولات ─────────── */
  const searchBox = $('#searchBox');
  const searchInput = $('#searchInput');
  const searchToggle = $('#searchToggle');
  const cards = $$('.product-card');
  const emptyState = $('#productsEmpty');
  let scrolledForSearch = false;

  const headerBar = searchBox.closest('.header');
  function setSearchOpen(open) {
    searchBox.classList.toggle('is-open', open);
    if (headerBar) headerBar.classList.toggle('is-searching', open);
    searchToggle.setAttribute('aria-expanded', String(open));
  }

  searchToggle.addEventListener('click', () => {
    const open = !searchBox.classList.contains('is-open');
    setSearchOpen(open);
    if (open) setTimeout(() => searchInput.focus(), 80);
  });

  document.addEventListener('click', e => {
    if (searchBox.classList.contains('is-open') &&
      !searchBox.contains(e.target) && !searchToggle.contains(e.target)) {
      setSearchOpen(false);
    }
  });

  function filterProducts() {
    const q = norm(searchInput.value);
    let shown = 0;
    cards.forEach(card => {
      const hit = !q || norm(card.dataset.name).includes(q);
      card.classList.toggle('is-hidden', !hit);
      if (hit) shown++;
    });
    emptyState.hidden = shown > 0;
    if (!q) scrolledForSearch = false;
    if (q.length >= 2 && !scrolledForSearch) {
      scrolledForSearch = true;
      goTo('products');
    }
  }
  searchInput.addEventListener('input', filterProducts);
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); goTo('products'); searchInput.blur(); }
    if (e.key === 'Escape') { searchInput.value = ''; filterProducts(); searchInput.blur(); setSearchOpen(false); }
  });

  /* ─────────── اسلایدر چرخشی بینهایت (Circular Carousel) ─────────── */
  const viewport = $('#sliderViewport');
  if (viewport) {
    const track = viewport.querySelector('.hero-slider__track') || viewport;
    const originals = $$('.hero-slide', track).filter(s => !s.dataset.clone);
    const n = originals.length;
    if (n > 1) {
      // دو کلون از هر طرف، تا چرخش کامل و بدون پرشِ محسوس باشد
      const preSources = [originals[n - 2], originals[n - 1]];
      const postSources = [originals[0], originals[1]];
      const firstChild = track.firstChild;
      preSources.forEach(src => {
        const c = src.cloneNode(true);
        c.dataset.clone = 'pre';
        c.setAttribute('aria-hidden', 'true');
        track.insertBefore(c, firstChild);
      });
      postSources.forEach(src => {
        const c = src.cloneNode(true);
        c.dataset.clone = 'post';
        c.setAttribute('aria-hidden', 'true');
        track.appendChild(c);
      });

      const allSlides = $$('.hero-slide', track);
      const total = allSlides.length;
      const FIRST = preSources.length;   // اندیس اولین اسلاید واقعی
      const LAST = FIRST + n - 1;        // اندیس آخرین اسلاید واقعی
      let index = FIRST;                 // شروع روی اولین اسلاید واقعی

      let autoTimer = null;
      let resumeTimer = null;
      let settleTimer = null;
      let dragging = false;
      let startX = 0;
      let startOffset = 0;

      const step = () => (allSlides[1].offsetLeft - allSlides[0].offsetLeft) || allSlides[0].offsetWidth;
      const offsetFor = i => (viewport.clientWidth - allSlides[0].offsetWidth) / 2 - i * step();
      const currentOffset = () => {
        const m = getComputedStyle(track).transform;
        if (!m || m === 'none') return offsetFor(index);
        try { return new DOMMatrixReadOnly(m).m41; } catch (_) { return offsetFor(index); }
      };

      function paint(animate = true) {
        track.style.transition = (!animate || reducedMotion) ? 'none' : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)';
        track.style.transform = `translate3d(${offsetFor(index)}px, 0, 0)`;
        allSlides.forEach((s, i) => s.classList.toggle('is-active', i === index));
      }

      // اگر روی کلون ایستادیم، بی‌صدا به اسلاید واقعیِ هم‌شکل برو
      function normalize() {
        if (index === FIRST - 1) { index = LAST; paint(false); }
        else if (index === LAST + 1) { index = FIRST; paint(false); }
      }

      function settle() {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(normalize, 720);
      }

      function goTo(i, animate = true) {
        index = Math.max(0, Math.min(total - 1, i));
        paint(animate);
        if (animate) settle();
      }
      function clampIndex() {
        if (index > LAST) index = FIRST;
        else if (index < FIRST) index = LAST;
      }
      const next = () => { clampIndex(); goTo(index + 1); };
      const prev = () => { clampIndex(); goTo(index - 1); };

      // ── اتوسلاید پیوسته ──
      function startAutoSlide() {
        if (reducedMotion) return;
        clearInterval(autoTimer);
        autoTimer = setInterval(() => {
          if (!document.hidden && !dragging) next();
        }, 3800);
      }
      function stopAutoSlide() { clearInterval(autoTimer); autoTimer = null; }
      function resumeAutoSlide(delay = 0) {
        stopAutoSlide();
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(startAutoSlide, delay);
      }

      // ── کشیدن با موس و لمس (چرخش دایره‌ای) ──
      viewport.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        clearTimeout(settleTimer);
        startOffset = currentOffset();
        startX = e.clientX;
        const center = (viewport.clientWidth - allSlides[0].offsetWidth) / 2;
        index = Math.max(0, Math.min(total - 1, Math.round((center - startOffset) / step())));
        dragging = true;
        track.style.transition = 'none';
        track.style.transform = `translate3d(${startOffset}px, 0, 0)`;
        allSlides.forEach((s, i) => s.classList.toggle('is-active', i === index));
        viewport.classList.add('is-dragging');
        stopAutoSlide();
        try { viewport.setPointerCapture(e.pointerId); } catch (_) {}
      });

      viewport.addEventListener('pointermove', e => {
        if (!dragging) return;
        track.style.transform = `translate3d(${startOffset + (e.clientX - startX)}px, 0, 0)`;
      });

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        viewport.classList.remove('is-dragging');
        const dx = e.clientX - startX;
        const threshold = Math.min(step() * 0.18, 70);
        if (dx <= -threshold) next();
        else if (dx >= threshold) prev();
        else paint(true);
        resumeAutoSlide(2600);
      }
      viewport.addEventListener('pointerup', endDrag);
      viewport.addEventListener('pointercancel', endDrag);
      viewport.addEventListener('dragstart', e => e.preventDefault());

      // ── کیبورد ──
      const sliderRoot = viewport.closest('.hero-slider') || viewport;
      sliderRoot.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); resumeAutoSlide(3000); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); next(); resumeAutoSlide(3000); }
      });
      sliderRoot.addEventListener('focusin', () => stopAutoSlide());
      sliderRoot.addEventListener('focusout', () => resumeAutoSlide());

      // ── توقف وقتی خارج از دید است ──
      new IntersectionObserver(entries => {
        entries.forEach(en => (en.isIntersecting ? startAutoSlide() : stopAutoSlide()));
      }, { threshold: 0.1 }).observe(viewport);

      // ── تغییر اندازه پنجره ──
      let resizeTimer = null;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (index < FIRST || index > LAST) clampIndex();
          paint(false);
        }, 120);
      });

      // ── شروع ──
      requestAnimationFrame(() => { paint(false); startAutoSlide(); });
    }
  }

  /* ─────────── لایک محصولات + اثر قلبِ پرصفحه ─────────── */
  let likes = store.get('zisun-likes', []);
  if (!Array.isArray(likes)) likes = [];

  // لایه قلب‌های پراکنده (ساخته می‌شود در اولین لایک)
  let burstLayer = null;
  function ensureBurstLayer() {
    if (burstLayer) return burstLayer;
    burstLayer = document.createElement('div');
    burstLayer.className = 'like-burst-layer';
    burstLayer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(burstLayer);
    return burstLayer;
  }
  function spawnHeartBurst(originEl) {
    const layer = ensureBurstLayer();
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const count = 18;
    for (let i = 0; i < count; i++) {
      const heart = document.createElement('div');
      heart.className = 'like-burst-heart';
      // مختصات اولیه: مرکز دکمه
      heart.style.left = cx + 'px';
      heart.style.top = cy + 'px';
      heart.style.setProperty('--tx', '0px');
      heart.style.setProperty('--ty', '0px');
      // مقصد میانی: پراکندگی تصادفی در صفحه
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const distMid = 120 + Math.random() * 200;
      const mx = Math.cos(angle) * distMid;
      const my = Math.sin(angle) * distMid - 80; // کمی به بالا
      heart.style.setProperty('--mx', mx.toFixed(1) + 'px');
      heart.style.setProperty('--my', my.toFixed(1) + 'px');
      // مقصد نهایی: ادامه مسیر تا خارج از ویوپورت
      const distFar = 400 + Math.random() * 300;
      const fx = Math.cos(angle) * distFar;
      const fy = Math.sin(angle) * distFar - 200;
      heart.style.setProperty('--fx', fx.toFixed(1) + 'px');
      heart.style.setProperty('--fy', fy.toFixed(1) + 'px');
      // چرخش تصادفی
      const rot = (Math.random() - 0.5) * 360;
      heart.style.setProperty('--rot', rot + 'deg');
      // تأخیر تصادفی برای حس طبیعت‌تر
      heart.style.animationDelay = (Math.random() * 0.15).toFixed(3) + 's';
      heart.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
      layer.appendChild(heart);
      // پاک‌سازی بعد از انیمیشن
      setTimeout(() => heart.remove(), 1300);
    }
  }

  $$('.like-btn').forEach(btn => {
    const id = btn.dataset.like;
    const paint = () => {
      const on = likes.includes(id);
      btn.classList.toggle('is-liked', on);
      btn.setAttribute('aria-pressed', String(on));
    };
    paint();
    btn.addEventListener('click', () => {
      const wasLiked = likes.includes(id);
      likes = wasLiked ? likes.filter(x => x !== id) : likes.concat(id);
      store.set('zisun-likes', likes);
      paint();
      // اثر قلب‌های پراکنده فقط وقتی لایک می‌شود (نه آن‌لایک)
      if (!wasLiked) {
        // انیمیشن دایره روی خود دکمه
        btn.classList.add('liking');
        setTimeout(() => btn.classList.remove('liking'), 500);
        spawnHeartBurst(btn);
      }
    });
  });

  /* ─────────── دکمه‌های مغناطیسی ─────────── */
  if (finePointer && !reducedMotion) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.18 - 6;
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ─────────── ربات: دنبال‌کردن نشانگر با چشم‌ها ─────────── */
  const robot = $('#robotMain');
  if (robot && finePointer && !reducedMotion) {
    let pupilTick = false;
    window.addEventListener('pointermove', e => {
      if (pupilTick) return;
      pupilTick = true;
      requestAnimationFrame(() => {
        const r = robot.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const dx = Math.max(-5, Math.min(5, (e.clientX - cx) / 26));
          const dy = Math.max(-4, Math.min(4, (e.clientY - cy) / 26));
          robot.style.setProperty('--px', dx.toFixed(1) + 'px');
          robot.style.setProperty('--py', dy.toFixed(1) + 'px');
        }
        pupilTick = false;
      });
    }, { passive: true });
  }

  /* ─────────── حباب تایپ ربات ─────────── */
  const typingEl = $('#robotTyping');
  const phrases = [
    'هر سوالی داری، از من بپرس!',
    'سلام! من زی‌چت هستم ☀️',
    'دنبال یه طرح خاص می‌گردی؟',
    'سفارش دوخت سفارشی داری؟',
    'بیا با هم یه چیز خوشگل بسازیم!'
  ];
  if (typingEl) {
    if (reducedMotion) {
      typingEl.textContent = phrases[0];
    } else {
      let pi = 0, ci = 0, deleting = false, bubbleVisible = true;
      new IntersectionObserver(es => { bubbleVisible = es[0].isIntersecting; }, { threshold: 0.1 })
        .observe($('#zichat'));
      (function typeLoop() {
        if (!bubbleVisible || document.hidden) { setTimeout(typeLoop, 700); return; }
        const text = phrases[pi];
        if (!deleting) {
          ci++;
          typingEl.textContent = text.slice(0, ci);
          if (ci >= text.length) { deleting = true; setTimeout(typeLoop, 2300); return; }
          setTimeout(typeLoop, 52 + Math.random() * 46);
        } else {
          ci--;
          typingEl.textContent = text.slice(0, ci);
          if (ci <= 0) { deleting = false; pi = (pi + 1) % phrases.length; setTimeout(typeLoop, 420); return; }
          setTimeout(typeLoop, 22);
        }
      })();
    }
  }

  /* ─────────── زی‌چت: پنجره گفتگو ─────────── */
  const chatModal = $('#chatModal');
  const chatMessages = $('#chatMessages');
  const chatForm = $('#chatForm');
  const chatInput = $('#chatInput');
  let chatOpener = null;
  let greeted = false;

  const escapeHTML = s => s.replace(/[&<>"']/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  function renderSafeText(text) {
    const urlRe = /(https?:\/\/[^\s]+|t\.me\/[^\s]+|instagram\.com\/[^\s]+)/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = urlRe.exec(text)) !== null) {
      out += escapeHTML(text.slice(last, m.index));
      const raw = m[0];
      const u = raw.startsWith('http') ? raw : 'https://' + raw;
      try {
        const url = new URL(u);
        const host = url.hostname.toLowerCase();
        const allowed = url.protocol === 'https:' && (host === 't.me' || host === 'instagram.com' || host === 'www.instagram.com');
        if (allowed) {
          out += '<a href="' + escapeHTML(url.href) + '" target="_blank" rel="noopener noreferrer nofollow">' + escapeHTML(raw) + '</a>';
        } else {
          out += escapeHTML(raw);
        }
      } catch (_) {
        out += escapeHTML(raw);
      }
      last = m.index + raw.length;
    }
    out += escapeHTML(text.slice(last));
    return out;
  }

  function addMsg(text, who) {
    const div = document.createElement('div');
    div.className = 'chat__msg chat__msg--' + who;
    div.innerHTML = renderSafeText(text);
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  }
  function showTyping() {
    const div = document.createElement('div');
    div.className = 'chat__msg chat__msg--bot chat__msg--typing';
    div.innerHTML = '<i></i><i></i><i></i>';
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  }

  function botSay(text, delay) {
    const t = showTyping();
    setTimeout(() => { t.remove(); addMsg(text, 'bot'); }, delay || 800 + Math.random() * 500);
  }

  /* مغز ربات — پاسخ‌های محلی و دوستانه */
  const brain = [
    {
      k: ['سلام', 'درود', 'های', 'hi', 'hello', 'صبح بخیر', 'عصر بخیر', 'شب بخیر'],
      r: 'سلام سلام! ☀️\nمن زی‌چت هستم، دستیار کوچولوی زیسان. درباره محصولات، سفارش سفارشی یا راه‌های ارتباطی هر سوالی داری بپرس!'
    },
    {
      k: ['محصول', 'لباس', 'کت', 'دامن', 'پیراهن', 'وست', 'شومیز', 'مانتو', 'طرح', 'مدل', 'کالکشن'],
      r: 'جدیدترین طراحی‌های زیسان ایناست:\n• کت جین\n• شومیز مانتویی\n• دامن آفتاب\n• پیراهن تابستانه\n• وست و شلوار\n• وست عروسکی\nتوی بخش «لیست محصولات» می‌تونی عکس هر کدوم رو بزرگ ببینی. کدومش چشمت رو گرفت؟ 😍'
    },
    {
      k: ['قیمت', 'هزینه', 'چند', 'چنده', 'تومان', 'ارزون', 'گرون'],
      r: 'قیمت‌ها بسته به طرح، پارچه و سایز سفارش متفاوته؛ چون همه‌چیز سفارشی دوخته می‌شه. 💛\nبرای استعلام دقیق قیمت، از تلگرام یا اینستاگرام پیام بده:\nt.me/ziiisun\ninstagram.com/ziii.sun'
    },
    {
      k: ['سفارش', 'سفارشی', 'دوخت', 'بدوز', 'ثبت', 'خرید', 'طراحی کن'],
      r: 'سفارش سفارشی خیلی راحته! ✂️\n۱. عکس یا ایده‌ی طرحت رو آماده کن\n۲. از تلگرام یا اینستاگرام برامون بفرست\n۳. درباره پارچه، سایز و جزئیات با هم صحبت می‌کنیم\n۴. زیسان برات می‌دوزش، با عشق!\nt.me/ziiisun'
    },
    {
      k: ['تماس', 'ارتباط', 'شماره', 'تلفن', 'پیامک', 'زنگ', 'واتساپ', 'ادمین', 'پشتیبانی'],
      r: 'راه‌های ارتباط با زیسان:\n• تلگرام: t.me/ziiisun\n• اینستاگرام: instagram.com/ziii.sun\n• تماس و پیامک: ۰۹۹۲۹۱۸۵۴۱۷\nمعمولاً خیلی زود جواب می‌دیم! 📱'
    },
    {
      k: ['تلگرام', 'telegram'],
      r: 'آیدی تلگرام زیسان: t.me/ziiisun\nپیام بده تا درباره سفارش‌ها با هم صحبت کنیم! ✈️'
    },
    {
      k: ['اینستاگرام', 'instagram', 'اینستا', 'پیج'],
      r: 'پیج اینستاگرام زیسان: instagram.com/ziii.sun\nفالو کن تا جدیدترین طراحی‌ها رو از دست ندی! 📸'
    },
    {
      k: ['ارسال', 'پست', 'تیپاکس', 'مرسوله', 'شهرستان'],
      r: 'جزئیات ارسال موقع ثبت سفارش باهات هماهنگ می‌شه. 📦\nبرای اطلاعات دقیق‌تر به پشتیبانی پیام بده: t.me/ziiisun'
    },
    {
      k: ['زمان', 'کی آماده', 'چقدر طول', 'تحویل', 'عجله'],
      r: 'زمان آماده‌سازی به مدل و حجم سفارش بستگی داره. ⏳\n موقع ثبت سفارش، زمان دقیق تحویل رو باهات هماهنگ می‌کنیم: t.me/ziiisun'
    },
    {
      k: ['سایز', 'اندازه', 'قد', 'تنخور'],
      r: 'همه لباس‌ها سفارشی و دقیقاً با اندازه‌های خودت دوخته می‌شن. 📏\nموقع ثبت سفارش، راهنمای اندازه‌گیری رو برات می‌فرستیم.'
    },
    {
      k: ['ممنون', 'مرسی', 'دمت گرم', 'عالی', 'تشکر', 'سپاس'],
      r: 'خواهش می‌کنم عزیزم! 🌻\nهر وقت سوالی داشتی من همین‌جام. روزت آفتابی!'
    },
    {
      k: ['کی هستی', 'چیکار', 'ربات', 'هوش مصنوعی', 'زی چت', 'زیچت'],
      r: 'من زی‌چت هستم؛ دستیار هوشمند زیسان! 🤖\nمی‌تونم درباره محصولات، سفارش سفارشی و راه‌های ارتباطی راهنماییت کنم.'
    },
    {
      k: ['زیسان', 'برند', 'zisan', 'zisun'],
      r: 'زیسان یه استودیو طراحی لباس سفارشیه؛ شعارمون هم اینه:\nMade for sunny souls ☀️\nهر لباس با عشق و دقیقاً برای تو طراحی و دوخته می‌شه.'
    }
  ];
  const fallbacks = [
    'هومم... این یکی رو دقیق نمی‌دونم! 🤔\nولی درباره «محصولات»، «سفارش»، «قیمت» یا «راه‌های ارتباطی» بپرسی عالی بلدم!',
    'این سوال رو بهتره خود زیسان جواب بده! 💛\nاز تلگرام بپرس: t.me/ziiisun',
    'یه کم گیج شدم! 😅 می‌تونی از دکمه‌های پایین هم استفاده کنی.'
  ];
  let fbIndex = 0;

  function answer(raw) {
    const q = norm(raw);
    for (const rule of brain) {
      if (rule.k.some(k => q.includes(norm(k)))) return rule.r;
    }
    return fallbacks[fbIndex++ % fallbacks.length];
  }

  function sendUser(text) {
    const clean = text.trim();
    if (!clean) return;
    addMsg(clean, 'user');
    botSay(answer(clean));
  }

  function openChat(opener) {
    chatOpener = opener || null;
    chatModal.hidden = false;
    document.body.classList.add('no-scroll');
    if (!greeted) {
      greeted = true;
      botSay('سلام! من زی‌چت هستم ☀️\nدرباره لباس‌ها، سفارش سفارشی یا هر چیز دیگه‌ای سوال داری؟', 650);
    }
    if (window.innerWidth > 900) setTimeout(() => chatInput.focus(), 380);
    else setTimeout(() => $('.chat__close', chatModal).focus(), 380);
  }
  function closeChat() {
    chatModal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (chatOpener) chatOpener.focus();
  }

  $$('[data-open-chat]').forEach(btn =>
    btn.addEventListener('click', () => openChat(btn)));
  $$('[data-close-chat]').forEach(el => el.addEventListener('click', closeChat));

  chatForm.addEventListener('submit', e => {
    e.preventDefault();
    sendUser(chatInput.value);
    chatInput.value = '';
    chatInput.focus();
  });
  $$('.chat__chip').forEach(chip =>
    chip.addEventListener('click', () => sendUser(chip.textContent)));

  /* ─────────── کیبورد سراسری ─────────── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && searchBox.classList.contains('is-open')) setSearchOpen(false);
    if (!chatModal.hidden && e.key === 'Escape') closeChat();
  });

  /* ─────────── سال فوتر ─────────── */
  $('#year').textContent = new Date().getFullYear();

  /* ─────────── به‌روزرسانی خودکار و پاک‌سازی کش ─────────── */
  if ('serviceWorker' in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) window.location.reload();
    });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
  }

})();
