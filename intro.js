/* Loading screen: wordmark + counter tied to real loading (fonts, page, first hero image). Max ~2.4 s, once per session. Never blocks. */
(function () {
  var root = document.documentElement, el = document.getElementById('intro');
  function done() { root.classList.remove('intro-on'); root.classList.add('intro-done'); window.__introDone = true; document.dispatchEvent(new CustomEvent('sv:intro-done')); }
  if (!el || root.classList.contains('intro-skip')) { window.__introDone = true; return; }
  try { sessionStorage.setItem('sv3-intro', '1'); } catch (e) {}
  var bar = document.getElementById('intro-bar'), num = document.getElementById('intro-num');
  var p = { fonts: 0, load: 0, img: 0 }, shown = 0, t0 = performance.now(), fin = false;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { p.fonts = 1; }); else p.fonts = 1;
  addEventListener('load', function () { p.load = 1; p.img = 1; });
  document.addEventListener('DOMContentLoaded', function () {
    var im = document.querySelector('.hs.on');
    if (!im || im.complete) p.img = 1; else { im.addEventListener('load', function () { p.img = 1; }); im.addEventListener('error', function () { p.img = 1; }); }
  });
  function tick(now) {
    if (fin) return;
    var t = now - t0, goal = t > 2000 ? 1 : (p.fonts * .3 + p.img * .4 + p.load * .3);
    shown += (goal - shown) * .1; if (goal - shown < .004) shown = goal;
    bar.style.transform = 'scaleX(' + shown.toFixed(3) + ')';
    num.textContent = String(Math.round(shown * 100)).padStart(3, '0');
    if ((shown >= 1 && t > 1200) || t > 2400) { fin = true; num.textContent = '100'; bar.style.transform = 'scaleX(1)'; setTimeout(done, 160); return; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  setTimeout(function () { if (!fin) { fin = true; done(); } }, 3000);
})();
