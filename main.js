/* Sidevev v3 – calm editorial motion. Everything reads fine without it. */
(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = !!(window.gsap && window.ScrollTrigger);
  root.classList.add('js');
  var motion = G && !reduce;
  if (motion) root.classList.add('motion');
  if (G) gsap.registerPlugin(ScrollTrigger);

  /* smooth scroll */
  var lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ autoRaf: false, duration: 1.15 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.SidevevLenis = lenis;
  }
  function hdrH() { var h = document.getElementById('hdr'); return h ? Math.round(h.getBoundingClientRect().height) : 68; }
  function goTo(el) {
    var off = -(hdrH() + 16);
    if (lenis) lenis.scrollTo(el, { offset: el === 0 ? 0 : off, duration: 1.4 });
    else if (el === 0) scrollTo(0, 0);
    else { var y = el.getBoundingClientRect().top + scrollY + off; scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' }); }
  }
  var form = document.getElementById('intake-form');
  function goContact(pkg) {
    if (typeof pkg === 'string') form.elements.package.value = pkg;
    showForm();
    goTo(document.getElementById('contact'));
    setTimeout(function () { try { form.elements.name.focus({ preventScroll: true }); } catch (e) {} }, reduce ? 0 : 1200);
  }
  window.SidevevGoContact = goContact;
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var el;
    try { el = (id === '#top') ? 0 : document.querySelector(id); } catch (_) { return; }
    if (el === null) return;
    e.preventDefault();
    if (id === '#contact') goContact(a.dataset.package); else goTo(el);
    if (history.replaceState) history.replaceState(null, '', id);
    /* move keyboard focus to the destination without jumping */
    var f = el === 0 ? document.getElementById('main') : el;
    if (f && id !== '#contact') { if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1'); try { f.focus({ preventScroll: true }); } catch (_) {} }
  });
  /* deep links such as index.html#pricing (from the legal pages) land below the header */
  function landOnHash() {
    var id = location.hash; if (!id || id.length < 2 || id === '#top') return;
    var el = null; try { el = document.querySelector(id); } catch (_) {}
    if (!el) return;
    var jump = function () { var y = el.getBoundingClientRect().top + scrollY - hdrH() - 16; if (lenis) lenis.scrollTo(Math.max(0, y), { immediate: true, force: true }); else scrollTo(0, Math.max(0, y)); };
    jump(); setTimeout(jump, 350); addEventListener('load', function () { setTimeout(jump, 200); }, { once: true });
  }
  landOnHash();

  /* header: always visible so the navigation buttons stay at the top */
  var hdr = document.getElementById('hdr'), lastY = 0;
  var heroEl = document.getElementById('top');
  var DARKSEC = [].slice.call(document.querySelectorAll('.special, .foot, footer')).filter(function (el, i, a) { return a.indexOf(el) === i; });
  function onScroll() {
    var y = scrollY || 0;
    /* cream links while the dark hero is behind the header; paper fade afterwards */
    var hb = heroEl ? heroEl.getBoundingClientRect().bottom : 0;
    var dark = hb > hdrH() * 0.6;
    hdr.classList.toggle('on-dark', dark);
    hdr.classList.toggle('past', !dark);
    hdr.classList.toggle('scrolled', y > 24);
    /* v3.6: over dark sections after the hero (SPECIAL, footer) use a solid deep-green backdrop + cream links */
    var ds = false;
    if (!dark) {
      var probe = hdrH() * 0.55;
      for (var di = 0; di < DARKSEC.length; di++) { var dr = DARKSEC[di].getBoundingClientRect(); if (dr.top <= probe && dr.bottom > probe) { ds = true; break; } }
    }
    hdr.classList.toggle('on-darksec', ds);
    if (ds) hdr.classList.add('on-dark');
    lastY = y;
  }
  /* fade edges on the mobile button row when it can scroll further */
  var navRow = hdr.querySelector('.hdr-nav');
  function fades() {
    if (!navRow) return;
    var max = navRow.scrollWidth - navRow.clientWidth;
    navRow.classList.toggle('fade-l', navRow.scrollLeft > 4);
    navRow.classList.toggle('fade-r', max > 4 && navRow.scrollLeft < max - 4);
  }
  if (navRow) { navRow.addEventListener('scroll', fades, { passive: true }); addEventListener('resize', fades); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fades); }
  /* highlight the button of the section in view, and keep it visible in the row */
  var pills = Array.prototype.slice.call(hdr.querySelectorAll('.nav-pill'));
  var ids = ['services', 'work', 'process', 'pricing', 'faq', 'contact']; /* faq/work map to nearest visible link on mobile */
  var current = null;
  function setActive() {
    var line = hdrH() + Math.min(innerHeight * 0.3, 220), best = null;
    ids.forEach(function (id) { var el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= line) best = id; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) best = 'contact';
    if (best === current) return;
    current = best;
    pills.forEach(function (p) {
      var on = p.getAttribute('href') === '#' + best;
      p.classList.toggle('is-active', on);
      if (on) p.setAttribute('aria-current', 'location'); else p.removeAttribute('aria-current');
      if (on && navRow && navRow.scrollWidth > navRow.clientWidth + 4) {
        var l = p.offsetLeft - (navRow.clientWidth - p.offsetWidth) / 2;
        navRow.scrollTo({ left: Math.max(0, l), behavior: reduce ? 'auto' : 'smooth' });
      }
    });
    fades();
  }
  var ticking = false;
  function onScrollAll() { onScroll(); if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; setActive(); }); } }
  addEventListener('scroll', onScrollAll, { passive: true }); addEventListener('resize', setActive); onScroll(); setActive(); fades();

  /* sheets stop smooth scroll while open */
  var dialogs = document.querySelectorAll('dialog');
  new MutationObserver(function () {
    var open = Array.prototype.some.call(dialogs, function (d) { return d.open; });
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['open'] });

  /* contact form: stored only in this browser; honeypot drops silently */
  function showForm() { form.querySelector('.form-body').hidden = false; form.querySelector('.thanks').hidden = true; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('form-error');
    var data = Object.fromEntries(new FormData(form).entries());
    var bot = String(data.website || '').trim() !== ''; delete data.website;
    var thanks = function () { form.reset(); form.querySelector('.form-body').hidden = true; var t = form.querySelector('.thanks'); t.hidden = false; t.focus({ preventScroll: true }); };
    if (bot) { thanks(); return; }
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (f) { var bad = !String(f.value).trim() || (f.type === 'email' && !/.+@.+\..+/.test(f.value)); f.setAttribute('aria-invalid', String(bad)); if (bad) ok = false; });
    if (!ok) { err.hidden = false; return; }
    err.hidden = true;
    try { var list = JSON.parse(localStorage.getItem('sidevev-intake') || '[]'); data.at = new Date().toISOString(); list.push(data); localStorage.setItem('sidevev-intake', JSON.stringify(list)); } catch (_) {}
    thanks();
  });
  document.getElementById('again').addEventListener('click', function () { showForm(); form.elements.name.focus(); });

  /* hero slides */
  var slides = document.querySelectorAll('.ls'), pslides = document.querySelectorAll('.ps'), cap = document.getElementById('hero-cap'), si = 0;
  function nextSlide() {
    slides[si].classList.remove('on'); if (pslides[si]) pslides[si].classList.remove('on'); si = (si + 1) % slides.length; slides[si].classList.add('on'); if (pslides[si]) pslides[si].classList.add('on');
    var k = slides[si].dataset.cap, dict = null;
    cap.setAttribute('data-i18n', k);
    if (window.SidevevLang && window.SidevevLang.text) cap.textContent = window.SidevevLang.text(k);
    else { var src = document.querySelector('[data-i18n="' + k + '"]:not(#hero-cap)'); if (src) cap.textContent = src.textContent; }
  }
  if (!reduce && slides.length > 1) {
    slides.forEach(function (s) { if (s.loading === 'lazy') { s.loading = 'eager'; } });
    var heroVisible = true, fo = document.querySelector('.dev.front') || document.querySelector('.devices');
    if (fo) new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; }).observe(fo);
    setInterval(function () { if (heroVisible && !document.hidden) nextSlide(); }, 3600);
  }

  /* FAQ */
  document.querySelectorAll('.faq-list details').forEach(function (d) {
    var s = d.querySelector('summary'), body = d.querySelector('.faq-a');
    s.addEventListener('click', function (e) {
      if (!motion) return;
      e.preventDefault();
      if (d.open) gsap.to(body, { height: 0, duration: .45, ease: 'power2.inOut', onComplete: function () { d.open = false; body.style.height = ''; ScrollTrigger.refresh(); } });
      else { d.open = true; gsap.fromTo(body, { height: 0 }, { height: body.scrollHeight, duration: .55, ease: 'power3.out', onComplete: function () { body.style.height = ''; ScrollTrigger.refresh(); } }); }
    });
  });

  /* process: layers and steps */
  var steps = document.querySelectorAll('.step'), layers = Array.prototype.slice.call(document.querySelectorAll('.layer')).sort(function (a, b) { return a.dataset.layer - b.dataset.layer; });
  var bar = document.getElementById('proc-bar');
  function gap() { return matchMedia('(max-width: 820px)').matches ? 26 : 44; }
  function setStep(n, instant) {
    steps.forEach(function (s, i) { s.classList.toggle('on', i === n); });
    layers.forEach(function (l, i) {
      l.classList.toggle('on', i === n);
      var z = i <= n ? i * gap() : i * gap() + 140, o = i <= n ? 1 : 0;
      if (motion && !instant) gsap.to(l, { '--z': z, opacity: o, duration: .9, ease: 'power3.out', overwrite: true });
      else { l.style.setProperty('--z', i * gap()); l.style.opacity = 1; }
    });
    if (bar) bar.style.transform = 'scaleX(' + ((n + 1) / 4) + ')';
  }
  if (!motion) { setStep(3, true); layers.forEach(function (l) { l.classList.remove('on'); }); steps.forEach(function (s) { s.classList.add('on'); }); return; }
  setStep(0);

  steps.forEach(function (s, i) {
    ScrollTrigger.create({ trigger: s, start: 'top 62%', end: 'bottom 62%', onToggle: function (self) { if (self.isActive) setStep(i); } });
  });
  gsap.fromTo('#iso', { '--rz': '-10deg' }, { '--rz': '8deg', ease: 'none', scrollTrigger: { trigger: '.process', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* headings: line reveal once */
  gsap.registerPlugin(SplitText);
  function revealLines(el, delay) {
    var target = el.querySelector('[data-i18n]') || el;
    var sp = SplitText.create(target, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
    gsap.from(sp.lines, { yPercent: 105, duration: 1.15, ease: 'expo.out', stagger: .08, delay: delay || 0, onComplete: function () { sp.revert(); } });
  }
  function headings() {
    document.querySelectorAll('[data-split]:not(.hero-h)').forEach(function (h) {
      ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: function () { revealLines(h); } });
    });
  }
  function heroIn() {
    revealLines(document.querySelector('.hero-h'), .05);
    gsap.from('.hero-k, .hero-row > *, .hero-tags', { y: 16, opacity: 0, duration: 1, ease: 'power3.out', stagger: .08, delay: .35 });
    gsap.from('.hero-stage', { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', delay: .5 });
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    headings();
    if (window.__introDone) heroIn(); else document.addEventListener('sv:intro-done', function () { setTimeout(heroIn, 200); }, { once: true });
  });

  /* studio statement: lines brighten with scroll */
  var st = document.querySelector('[data-lines] [data-i18n]'), stTw = null;
  function buildStudio() {
    if (stTw) { stTw.scrollTrigger.kill(); stTw.kill(); }
    var text = st.textContent; st.innerHTML = '';
    text.split(/\s+/).forEach(function (w, i) { if (i) st.appendChild(document.createTextNode(' ')); var s = document.createElement('span'); s.textContent = w; s.style.opacity = .2; st.appendChild(s); });
    stTw = gsap.to(st.children, { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 50%', scrub: .5 } });
  }
  buildStudio();
  document.addEventListener('sidevev:lang', function () { buildStudio(); ScrollTrigger.refresh(); });

  /* scroll effect: the hero frame settles to full size, image drifts inside */
  if (document.querySelector('.stack')) gsap.fromTo('.stack', { scale: .92, rotateX: 6 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.hero-media', start: 'top 85%', end: 'top 15%', scrub: .6 } });
  gsap.utils.toArray('.frame-view img').forEach(function (img) { gsap.fromTo(img, { yPercent: -3 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.stack', start: 'top bottom', end: 'bottom top', scrub: true } }); });

  /* parallax: work images drift inside frames, even column moves at its own speed */
  gsap.utils.toArray('.w-img img').forEach(function (img) { gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }); });
  var mm = gsap.matchMedia();
  mm.add('(min-width: 721px)', function () {
    gsap.utils.toArray('.w-grid li:nth-child(even)').forEach(function (li) { gsap.fromTo(li, { y: 140 }, { y: 20, ease: 'none', scrollTrigger: { trigger: '.w-grid', start: 'top bottom', end: 'bottom top', scrub: true } }); });
  });

  /* hero depth: pointer parallax on desktop, scroll parallax for layers */
  mm.add('(hover: hover) and (pointer: fine)', function () {
    var stage = document.querySelector('.hero-stage'); if (!stage) return;
    var layersP = document.querySelectorAll('[data-depth]');
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      layersP.forEach(function (el) { var d = parseFloat(el.dataset.depth); gsap.to(el, { x: -x * 22 * d, y: -y * 14 * d, duration: 1, ease: 'power3.out', overwrite: 'auto' }); });
    });
    stage.addEventListener('pointerleave', function () { layersP.forEach(function (el) { gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'power3.out' }); }); });
  });
  if (document.querySelector('.dev.back')) gsap.fromTo('.dev.back', { yPercent: 8 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.hero-stage', start: 'top bottom', end: 'bottom top', scrub: true } });
  if (document.querySelector('.phone')) gsap.fromTo('.phone', { yPercent: 14 }, { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.hero-stage', start: 'top bottom', end: 'bottom top', scrub: true } });
  /* studio images drift at different speeds */
  gsap.fromTo('.sp1', { y: 30 }, { y: -20, ease: 'none', scrollTrigger: { trigger: '.studio-pics', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.sp2', { y: -20 }, { y: 30, ease: 'none', scrollTrigger: { trigger: '.studio-pics', start: 'top bottom', end: 'bottom top', scrub: true } });
  /* full-bleed band parallax */
  gsap.fromTo('.band-media img', { yPercent: -6, scale: 1.08 }, { yPercent: 6, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* gentle fades */
  var FADE = '.srv, .why-grid li, .plan, .care-col, .helper, .faq-list details, .w-card figcaption, .sp';
  gsap.set(FADE, { y: 22, opacity: 0 });
  ScrollTrigger.batch(FADE, { start: 'top 92%', once: true, onEnter: function (els) { gsap.to(els, { y: 0, opacity: 1, duration: .9, ease: 'power3.out', stagger: .06, overwrite: true }); } });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

/* v3.5/v3.6 SPECIAL: 3D example store. Layers: .sp-sway = always-on idle sway (CSS), .sp-scroll = scroll-driven rotation (GSAP), .sp-tilt = pointer / device tilt */
(function () {
  var scene = document.getElementById('sp-scene'), tilt = document.getElementById('sp-tilt'), scrollL = document.getElementById('sp-scroll');
  if (!scene || !tilt) return; /* v3.6: old tilted mockup replaced by live 3D shop */
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { tilt.style.setProperty('--rx', '3deg'); tilt.style.setProperty('--ry', '-10deg'); return; }
  tilt.classList.add('sp-float');
  var tx = 4, ty = -14, cx = 4, cy = -14, raf = 0, visible = true, base = null;
  function apply() { tilt.style.transform = 'rotateX(' + cx.toFixed(2) + 'deg) rotateY(' + cy.toFixed(2) + 'deg)'; }
  function loop() {
    cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
    apply();
    if (Math.abs(tx - cx) > 0.02 || Math.abs(ty - cy) > 0.02) raf = requestAnimationFrame(loop); else raf = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  apply();
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (fine) {
    scene.addEventListener('pointermove', function (e) {
      var r = scene.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      ty = -14 + px * 18; tx = 4 - py * 12; kick();
    });
    scene.addEventListener('pointerleave', function () { tx = 4; ty = -14; kick(); });
  } else if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', function (e) {
      if (!visible || e.gamma == null || e.beta == null) return;
      if (!base) base = { g: e.gamma, b: e.beta };
      var g = Math.max(-25, Math.min(25, e.gamma - base.g)), b = Math.max(-25, Math.min(25, e.beta - base.b));
      ty = -12 + g * 0.4; tx = 4 - b * 0.25; kick();
    });
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; scene.classList.toggle('sp-paused', !visible); }).observe(scene);
  if (window.gsap && window.ScrollTrigger && scrollL) {
    var mob = matchMedia('(max-width:900px)').matches;
    var amp = mob ? 22 : 18;
    gsap.fromTo(scrollL, { rotateY: amp, rotateX: mob ? -7 : -5 }, { rotateY: -amp, rotateX: mob ? 7 : 5, ease: 'none', force3D: true,
      scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    var prod = tilt.querySelector('.sp-prod'), mini = tilt.querySelector('.sp-mini'), chip = tilt.querySelector('.sp-chip');
    var st = { trigger: scene, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
    if (prod) gsap.fromTo(prod, { '--py': '26px' }, { '--py': '-26px', ease: 'none', scrollTrigger: st });
    if (mini) gsap.fromTo(mini, { '--py': '-22px' }, { '--py': '22px', ease: 'none', scrollTrigger: st });
    if (chip) gsap.fromTo(chip, { '--py': '18px', '--px': '6px' }, { '--py': '-18px', '--px': '-6px', ease: 'none', scrollTrigger: st });
  }
})();
