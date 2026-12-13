/* KINTSUKUROI — Portfolio JS */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;

  // ---- THEME ----
  const toggle = $('#theme-toggle');
  const icons = {
    dark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2.5M12 20v2.5M4.2 4.2 6 6M18 18l1.8 1.8M1.5 12H4M20 12h2.5M4.2 19.8 6 18M18 6l1.8-1.8"/></svg>',
    light: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>'
  };
  let theme = 'dark';
  try { theme = localStorage.getItem('kk-theme') || 'dark'; } catch (e) {}
  function applyTheme(t) {
    theme = t; html.setAttribute('data-theme', t);
    toggle.innerHTML = icons[t];
    toggle.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    const m = $('meta[name="theme-color"]'); if (m) m.content = t === 'dark' ? '#0b0a09' : '#f3efe7';
    try { localStorage.setItem('kk-theme', t); } catch (e) {}
  }
  applyTheme(theme);
  toggle.addEventListener('click', () => applyTheme(theme === 'dark' ? 'light' : 'dark'));

  // ---- HEADER + PROGRESS ----
  const header = $('#header'), progress = $('#progress');
  let lastY = 0, ticking = false;
  function onScroll() {
    const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('header--scrolled', y > 60);
    header.classList.toggle('header--hidden', y > lastY && y > 300 && !mobileNav.classList.contains('open'));
    progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    lastY = Math.max(0, y); ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  // ---- MOBILE NAV ----
  const burger = $('#hamburger'), mobileNav = $('#mobile-nav');
  function closeNav() { burger.classList.remove('open'); mobileNav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); mobileNav.setAttribute('aria-hidden', 'true'); }
  burger.addEventListener('click', () => {
    const o = burger.classList.toggle('open'); mobileNav.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o); mobileNav.setAttribute('aria-hidden', !o);
  });
  $$('.mobile-nav-link').forEach(l => l.addEventListener('click', closeNav));

  // ---- HERO SLIDESHOW ----
  const slides = $$('.slide'), heroNo = $('#hero-no'), heroTitle = $('#hero-title');
  let si = 0;
  function showSlide(i) {
    slides.forEach((s, k) => { s.classList.remove('active'); });
    void slides[i].offsetWidth; // restart Ken Burns
    slides[i].classList.add('active');
    heroNo.textContent = String(i + 1).padStart(2, '0');
    heroTitle.textContent = slides[i].dataset.title;
  }
  showSlide(0);
  if (slides.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => { si = (si + 1) % slides.length; showSlide(si); }, 7000);
  }

  // ---- REVEAL ON SCROLL ----
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  const grid = $('#grid'), items = $$('.item', grid);
  let stagger = 0;
  const gio = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.transitionDelay = (i * 70) + 'ms';
      e.target.classList.add('in'); gio.unobserve(e.target);
      setTimeout(() => { e.target.style.transitionDelay = ''; }, 1400);
    });
  }, { threshold: .08, rootMargin: '0px 0px -4% 0px' });
  items.forEach(el => gio.observe(el));

  // ---- FILTERS ----
  const count = $('#shown-count');
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter').forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-selected', b === btn); });
    const f = btn.dataset.filter;
    grid.classList.add('filtering');
    setTimeout(() => {
      let n = 0;
      items.forEach(it => {
        const show = f === 'all' || it.dataset.kind === f;
        it.classList.toggle('hide', !show); if (show) n++;
      });
      count.textContent = n;
      grid.classList.remove('filtering');
      items.forEach((it, i) => { it.classList.add('in'); });
    }, 350);
  }));

  // ---- LIGHTBOX ----
  const lb = $('#lightbox'), lbImg = $('#lightbox-img'), lbTitle = $('#lightbox-title'), lbCount = $('#lightbox-counter');
  let list = [], cur = 0, open = false, lastFocus = null;
  const visible = () => items.filter(i => !i.classList.contains('hide'));
  function setPhoto(i, animate) {
    cur = (i + list.length) % list.length;
    const it = list[cur];
    const apply = () => {
      lbImg.src = it.dataset.full; lbImg.alt = it.dataset.title;
      lbTitle.textContent = it.dataset.title;
      lbCount.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
      lbImg.classList.remove('swap');
    };
    if (animate) { lbImg.classList.add('swap'); setTimeout(apply, 220); } else apply();
    [1, -1].forEach(d => { const n = list[(cur + d + list.length) % list.length]; if (n) new Image().src = n.dataset.full; });
    history.replaceState(null, '', '#' + it.dataset.slug);
  }
  function openLb(item) {
    list = visible(); lastFocus = document.activeElement; open = true;
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setPhoto(list.indexOf(item), false); $('#lightbox-close').focus({ preventScroll: true });
  }
  function closeLb() {
    open = false; lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  items.forEach(it => {
    it.addEventListener('click', () => openLb(it));
    it.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(it); } });
  });
  $('#lightbox-close').addEventListener('click', closeLb);
  $('#lightbox-backdrop').addEventListener('click', closeLb);
  $('#lightbox-prev').addEventListener('click', () => setPhoto(cur - 1, true));
  $('#lightbox-next').addEventListener('click', () => setPhoto(cur + 1, true));
  lbImg.addEventListener('click', () => setPhoto(cur + 1, true));
  document.addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') setPhoto(cur - 1, true);
    else if (e.key === 'ArrowRight') setPhoto(cur + 1, true);
  });
  let tx = 0, ty = 0;
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', e => {
    const dx = tx - e.changedTouches[0].clientX, dy = ty - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) setPhoto(cur + (dx > 0 ? 1 : -1), true);
    else if (dy < -90 && Math.abs(dy) > Math.abs(dx)) closeLb();
  }, { passive: true });

  // deep link
  const hash = location.hash.slice(1);
  const target = hash && items.find(i => i.dataset.slug === hash);
  if (target) { target.classList.add('in'); openLb(target); }
  onScroll();
})();
