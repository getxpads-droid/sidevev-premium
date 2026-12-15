/* Intro: wordmark + progress tied to real loading (fonts, page, 3D textures). Max ~2.4 s, once per session. */
(function () {
  var root = document.documentElement, el = document.getElementById('intro');
  function done() { root.classList.remove('intro-on'); root.classList.add('intro-done'); document.dispatchEvent(new CustomEvent('sidevev:intro-done')); window.__introDone = true; }
  if (!el || root.classList.contains('intro-skip')) { window.__introDone = true; return; }
  try { sessionStorage.setItem('sidevev-intro', '1'); } catch (e) {}
  var bar = document.getElementById('intro-bar'), num = document.getElementById('intro-num');
  var parts = { fonts: 0, load: 0, orbit: 0 }, shown = 0, t0 = performance.now(), finished = false;
  function target() { return (parts.fonts * .25 + parts.load * .35 + parts.orbit * .4); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { parts.fonts = 1; }); else parts.fonts = 1;
  window.addEventListener('load', function () { parts.load = 1; });
  document.addEventListener('sidevev:orbit', function (e) { parts.orbit = e.detail; });
  setTimeout(function () { parts.orbit = Math.max(parts.orbit, 1); }, 1800); // never wait on 3D
  function tick(now) {
    if (finished) return;
    var el2 = now - t0, goal = el2 > 2200 ? 1 : target();
    shown += (goal - shown) * .12; if (goal - shown < .004) shown = goal;
    bar.style.transform = 'scaleX(' + shown.toFixed(3) + ')';
    num.textContent = String(Math.round(shown * 100));
    if ((shown >= 1 && el2 > 1100) || el2 > 2600) { finished = true; bar.style.transform = 'scaleX(1)'; num.textContent = '100'; setTimeout(done, 180); return; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  setTimeout(function () { if (!finished) { finished = true; done(); } }, 3200); // hard safety
})();
