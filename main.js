/* Sidevev v2 – interactions and motion. Content works fully without JS motion. */
(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  root.classList.add('js');
  if (reduce || !hasGsap) root.classList.add('no-motion');

  /* ---------- Smooth scroll (Lenis) ---------- */
  var lenis = null;
  if (!reduce && hasGsap && window.Lenis) {
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis({ autoRaf: false, duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  } else if (hasGsap) { gsap.registerPlugin(ScrollTrigger); }
  window.SidevevLenis = lenis;

  function scrollToEl(target) {
    if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.3 });
    else (typeof target === 'number' ? window.scrollTo(0, target) : target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    var el = id === '#top' || id === '#' ? 0 : document.querySelector(id);
    if (el === null) return;
    e.preventDefault();
    closeMenu();
    scrollToEl(el);
    if (el && el.focus && el !== 0) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
  });

  /* ---------- Dialog open state stops smooth scroll ---------- */
  var dialogs = document.querySelectorAll('dialog');
  new MutationObserver(function () {
    var anyOpen = Array.prototype.some.call(dialogs, function (d) { return d.open; });
    root.classList.toggle('dialog-open', anyOpen);
    if (lenis) { anyOpen ? lenis.stop() : lenis.start(); }
  }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['open'] });

  /* ---------- Nav: glass after scroll, hide on scroll down ---------- */
  var nav = document.getElementById('nav'), lastY = 0;
  function onScroll() {
    var y = window.scrollY || 0;
    nav.classList.toggle('scrolled', y > 24);
    var menuOpen = !document.getElementById('menu').hidden;
    nav.classList.toggle('hide', !menuOpen && y > 400 && y > lastY + 4);
    if (y < lastY - 4 || y < 400) nav.classList.remove('hide');
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById('menu-btn'), menu = document.getElementById('menu');
  function closeMenu() {
    if (menu.hidden) return;
    menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false');
    root.classList.remove('dialog-open'); if (lenis) lenis.start();
  }
  menuBtn.addEventListener('click', function () {
    var open = menu.hidden;
    if (!open) { closeMenu(); return; }
    menu.hidden = false; menuBtn.setAttribute('aria-expanded', 'true');
    root.classList.add('dialog-open'); if (lenis) lenis.stop();
    if (!reduce && hasGsap) gsap.from('.menu-links a', { y: 24, opacity: 0, duration: .6, stagger: .05, ease: 'power3.out' });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  menu.addEventListener('click', function (e) { if (e.target.closest('[data-open-form]')) closeMenu(); });

  /* ---------- Intake form (stored only in this browser) ---------- */
  var dlg = document.getElementById('intake'), form = document.getElementById('intake-form');
  var lastOpener = null;
  document.querySelectorAll('[data-open-form]').forEach(function (b) {
    b.addEventListener('click', function () {
      lastOpener = b;
      form.querySelector('.form-body').hidden = false; form.querySelector('.thanks').hidden = true;
      form.elements.package.value = b.dataset.package || '';
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    });
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (lastOpener) { try { lastOpener.focus({ preventScroll: true }); } catch (_) {} } });
  form.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('form-error');
    var data = Object.fromEntries(new FormData(form).entries());
    var bot = String(data.website || '').trim() !== ''; delete data.website;
    if (bot) { form.reset(); form.querySelector('.form-body').hidden = true; form.querySelector('.thanks').hidden = false; return; } // honeypot: drop silently
    var ok = Object.keys(data).every(function (k) { return k === 'package' || String(data[k]).trim(); }) && /.+@.+\..+/.test(data.email);
    form.querySelectorAll('[required]:not([name=website])').forEach(function (f) { f.setAttribute('aria-invalid', String(!String(f.value).trim())); });
    if (!ok) { err.hidden = false; return; }
    err.hidden = true;
    try { var list = JSON.parse(localStorage.getItem('sidevev-intake') || '[]'); data.at = new Date().toISOString(); list.push(data); localStorage.setItem('sidevev-intake', JSON.stringify(list)); } catch (_) {}
    form.reset();
    form.querySelector('.form-body').hidden = true; form.querySelector('.thanks').hidden = false;
  });

  /* ---------- FAQ: smooth open/close ---------- */
  document.querySelectorAll('.faq-list details').forEach(function (d) {
    var s = d.querySelector('summary'), body = d.querySelector('.faq-a');
    s.addEventListener('click', function (e) {
      if (reduce || !hasGsap) return;
      e.preventDefault();
      if (d.open) {
        gsap.to(body, { height: 0, duration: .4, ease: 'power2.inOut', onComplete: function () { d.open = false; body.style.height = ''; } });
      } else {
        d.open = true;
        gsap.fromTo(body, { height: 0 }, { height: body.scrollHeight, duration: .5, ease: 'power3.out', onComplete: function () { body.style.height = ''; if (window.ScrollTrigger) ScrollTrigger.refresh(); } });
      }
    });
  });

  /* ---------- Word split for the statement (re-run on language change) ---------- */
  function splitWords(el) {
    var src = el.querySelector('[data-i18n]') || el;
    var text = src.textContent;
    src.innerHTML = '';
    text.split(/(\s+)/).forEach(function (w) {
      if (/^\s+$/.test(w)) { src.appendChild(document.createTextNode(' ')); return; }
      if (!w) return;
      var s = document.createElement('span'); s.className = 'word'; s.textContent = w; src.appendChild(s);
    });
    return src.querySelectorAll('.word');
  }

  if (reduce || !hasGsap) return;

  /* ---------- Motion ---------- */
  var mm = gsap.matchMedia();

  // hero intro (starts after the loading screen)
  var heroSplit = null;
  function heroIn() {
    if (window.SplitText) {
      gsap.registerPlugin(SplitText);
      heroSplit = SplitText.create('.hero-title [data-i18n]', { type: 'words', mask: 'words' });
      gsap.from(heroSplit.words, { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: .05, onComplete: function () { if (heroSplit) { heroSplit.revert(); heroSplit = null; } } });
    }
    gsap.from('.hero-kicker, .hero-side > *', { y: 16, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: .1, delay: .35 });
  }
  var heroReady = function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(heroIn); };
  if (window.__introDone) heroReady(); else document.addEventListener('sidevev:intro-done', function () { setTimeout(heroReady, 250); }, { once: true });
  document.addEventListener('sidevev:lang', function () { heroSplit = null; });

  // statement word scrub
  var stmt = document.querySelector('[data-words]'), stmtTween = null;
  function buildStatement() {
    if (stmtTween) { stmtTween.scrollTrigger.kill(); stmtTween.kill(); }
    var words = splitWords(stmt);
    stmtTween = gsap.to(words, { opacity: 1, stagger: .08, ease: 'none', scrollTrigger: { trigger: stmt, start: 'top 82%', end: 'bottom 45%', scrub: .6 } });
  }
  buildStatement();
  document.addEventListener('sidevev:lang', function () { buildStatement(); ScrollTrigger.refresh(); });

  // generic reveals
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .08, overwrite: true }); }
  });
  gsap.utils.toArray('.h2:not(#proc-h), .final-title').forEach(function (h) {
    gsap.from(h, { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });

  root.classList.add('motion');

  // reading progress
  gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

  // SCROLL EFFECT: image grows from card to full-bleed while the headline masks in
  mm.add({ narrow: '(max-width: 720px)', wide: '(min-width: 721px)' }, function (ctx) {
    var narrow = ctx.conditions.narrow;
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.zoom', start: 'top top', end: '+=' + (narrow ? 110 : 160) + '%', pin: '.zoom-pin', scrub: .8, anticipatePin: 1 } });
    tl.fromTo('.zoom-media', { clipPath: narrow ? 'inset(18% 6% 18% 6% round 22px)' : 'inset(14% 18% 14% 18% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo('.zoom-media img', { scale: 1.35 }, { scale: 1, ease: 'power2.out', duration: 1 }, 0)
      .fromTo('.zoom-title .zl', { yPercent: 60, opacity: 0, scale: .92 }, { yPercent: 0, opacity: 1, scale: 1, stagger: .12, ease: 'power3.out', duration: .55 }, .35)
      .to('.zoom-title', { yPercent: -8, duration: .3, ease: 'none' }, .9);
  });

  // horizontal work gallery: pinned on wide screens with a fine pointer
  mm.add('(min-width: 901px) and (pointer: fine)', function () {
    var track = document.getElementById('work-track');
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    gsap.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: '.work', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
    gsap.utils.toArray('.work-img img').forEach(function (img) { gsap.set(img, { scale: 1.08 }); });
  });

  // PARALLAX: background, outlined word and cards move at different speeds
  gsap.fromTo('.par-bg', { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.why', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.par-word', { yPercent: 40 }, { yPercent: -50, ease: 'none', scrollTrigger: { trigger: '.why', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.utils.toArray('.why-list li').forEach(function (li, i) {
    var d = i % 2 ? 90 : 40;
    gsap.fromTo(li, { y: d }, { y: -d, ease: 'none', scrollTrigger: { trigger: li, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // 3D ANIMATION: pinned chapter, the device turns with scroll and steps advance
  var steps = document.querySelectorAll('.proc li'), dots = document.querySelectorAll('.proc-dots span');
  function setStep(n) {
    steps.forEach(function (s, i) { s.classList.toggle('on', i === n); });
    dots.forEach(function (s, i) { s.classList.toggle('on', i === n); s.classList.toggle('done', i < n); });
  }
  setStep(0);
  window.__procP = 0;
  ScrollTrigger.create({ trigger: '.process', start: 'top top', end: '+=300%', pin: '.proc-pin', scrub: true, anticipatePin: 1,
    onUpdate: function (self) { window.__procP = self.progress; setStep(Math.min(3, Math.floor(self.progress * 4))); } });

  // final glow parallax
  gsap.fromTo('.final-glow', { scale: .7, opacity: .4 }, { scale: 1.1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'center center', scrub: true } });

  // magnetic buttons (desktop only)
  mm.add('(hover: hover) and (pointer: fine)', function () {
    document.querySelectorAll('.magnetic').forEach(function (b) {
      var xTo = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .18); yTo((e.clientY - r.top - r.height / 2) * .28); });
      b.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
    });
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
