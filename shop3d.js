/* v3.6 – Fjellull live 3D shop demo (fictional design example) inside the SPECIAL section.
   three.js is loaded only when the section is near the viewport. Models are original procedural
   knit garments made for Sidevev (no third-party assets). */
(function () {
  var shop = document.getElementById('f3-shop');
  if (!shop) return;
  var canvas = document.getElementById('f3-canvas'), fallback = document.getElementById('f3-fallback');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var V = (document.querySelector('script[src*="shop3d.js"]') || {}).src || '';
  V = (V.match(/\?v=([^&]+)/) || [])[1] || '';
  var q = V ? '?v=' + V : '';

  var COLOURS = [
    { hex: '#d9cbb3', nb: 'Natur', en: 'Natural' },
    { hex: '#2f4a3c', nb: 'Skoggrønn', en: 'Forest green' },
    { hex: '#9e3f2f', nb: 'Rustrød', en: 'Rust red' },
    { hex: '#2b3446', nb: 'Marineblå', en: 'Navy' }
  ];
  var PRODUCTS = [
    { id: 'sweater', file: 'assets/3d/sweater.glb', price: 1290, colour: 0, sizes: ['XS', 'S', 'M', 'L', 'XL'], size: 2,
      nb: { name: 'Fjellgenser i ull', details: 'Strikket genser i ull, med ribbestrikk i hals, ermer og kant.' },
      en: { name: 'Wool mountain sweater', details: 'Knitted wool sweater with ribbed collar, cuffs and hem.' } },
    { id: 'puffer', file: 'assets/3d/puffer.glb', price: 2490, colour: 1, sizes: ['XS', 'S', 'M', 'L', 'XL'], size: 2,
      nb: { name: 'Dunjakke med hette', details: 'Vattert jakke med hette og vannavvisende ytterstoff.' },
      en: { name: 'Hooded puffer jacket', details: 'Quilted jacket with hood and water-repellent outer fabric.' } },
    { id: 'beanie', file: 'assets/3d/beanie.glb', price: 349, colour: 2, sizes: ['S/M', 'L/XL'], size: 0,
      nb: { name: 'Ullue med dusk', details: 'Ribbestrikket ullue med dusk.' },
      en: { name: 'Wool beanie with pom-pom', details: 'Rib-knit wool beanie with pom-pom.' } }
  ];
  var T = {
    nb: { added: 'Lagt i handlekurven', colour: 'Farge' },
    en: { added: 'Added to bag', colour: 'Colour' }
  };
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'nb'; }
  function kr(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + ' kr'; }

  var cur = 0, count = 0;
  var elName = document.getElementById('f3-name'), elPrice = document.getElementById('f3-price'),
      elIdx = document.getElementById('f3-idx'), elSizes = document.getElementById('f3-sizes'),
      elSw = document.getElementById('f3-swatches'), elCol = document.getElementById('f3-colname'),
      elDet = document.getElementById('f3-details'), elThumbs = document.getElementById('f3-thumbs'),
      elAdd = document.getElementById('f3-add'), elCount = document.getElementById('f3-count'),
      elLive = document.getElementById('f3-live'), card = document.getElementById('f3-card');

  PRODUCTS.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'f3-thumb'; b.dataset.i = i;
    b.innerHTML = '<img src="assets/3d/thumb-' + p.id + '.webp' + q + '" width="160" height="160" alt="" loading="lazy" decoding="async">';
    b.addEventListener('click', function () { select(i, i > cur ? 1 : -1); });
    elThumbs.appendChild(b);
  });
  shop.querySelectorAll('.f3-arrow').forEach(function (a) {
    a.addEventListener('click', function () { var d = +a.dataset.dir; select((cur + d + PRODUCTS.length) % PRODUCTS.length, d); });
  });

  function renderUI() {
    var L = lang(), p = PRODUCTS[cur];
    elName.textContent = p[L].name;
    elPrice.textContent = kr(p.price);
    elIdx.textContent = '0' + (cur + 1) + ' / 0' + PRODUCTS.length;
    elDet.textContent = p[L].details;
    elSizes.innerHTML = '';
    p.sizes.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'f3-size' + (i === p.size ? ' on' : ''); b.textContent = s;
      b.setAttribute('aria-pressed', i === p.size ? 'true' : 'false');
      b.addEventListener('click', function () { p.size = i; renderUI(); });
      elSizes.appendChild(b);
    });
    elSw.innerHTML = '';
    COLOURS.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'f3-sw' + (i === p.colour ? ' on' : '');
      b.style.setProperty('--c', c.hex); b.setAttribute('aria-label', c[L]); b.title = c[L];
      b.setAttribute('aria-pressed', i === p.colour ? 'true' : 'false');
      b.addEventListener('click', function () { p.colour = i; renderUI(); if (api) api.setColour(c.hex); });
      elSw.appendChild(b);
    });
    elCol.textContent = COLOURS[p.colour][L];
    [].forEach.call(elThumbs.children, function (b, i) {
      b.classList.toggle('on', i === cur);
      b.setAttribute('aria-pressed', i === cur ? 'true' : 'false');
      b.setAttribute('aria-label', PRODUCTS[i][L].name);
    });
  }
  function select(i, dir) {
    if (i === cur) return;
    cur = i; renderUI(); if (noGL) syncFallback();
    if (!reduce) { card.classList.remove('f3-swap'); void card.offsetWidth; card.classList.add('f3-swap'); }
    if (api) api.show(i, dir || 1);
  }
  var addTimer = 0;
  elAdd.addEventListener('click', function () {
    count++; elCount.textContent = count;
    elAdd.classList.add('is-added');
    elLive.textContent = T[lang()].added + ': ' + PRODUCTS[cur][lang()].name;
    if (api) api.bump();
    clearTimeout(addTimer);
    addTimer = setTimeout(function () { elAdd.classList.remove('is-added'); }, 1800);
  });
  renderUI();
  document.addEventListener('sidevev:lang', function () { renderUI(); });

  /* ---------- 3D ---------- */
  var api = null, started = false;
  var noGL = false;
  function syncFallback() { fallback.src = 'assets/3d/fallback-' + PRODUCTS[cur].id + '.webp' + q; }
  function useFallback() { noGL = true; canvas.hidden = true; syncFallback(); fallback.hidden = false; shop.classList.add('no-webgl'); }
  function hasWebGL() {
    try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }
  async function loadGLB(THREE, url) {
    var buf = await (await fetch(url)).arrayBuffer();
    var dv = new DataView(buf), off = 12, json = null, bin = 0;
    while (off < buf.byteLength) {
      var len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
      if (type === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off + 8, len))); else bin = off + 8;
      off += 8 + len;
    }
    function acc(i, Arr) {
      var a = json.accessors[i], bv = json.bufferViews[a.bufferView], n = a.type === 'SCALAR' ? 1 : 3;
      return new Arr(buf, bin + (bv.byteOffset || 0) + (a.byteOffset || 0), a.count * n);
    }
    var pr = json.meshes[0].primitives[0], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(acc(pr.attributes.POSITION, Float32Array), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(acc(pr.attributes.NORMAL, Float32Array), 3));
    g.setIndex(new THREE.BufferAttribute(acc(pr.indices, Uint32Array), 1));
    g.computeBoundingBox();
    return g;
  }

  async function init() {
    if (started) return; started = true;
    if (!hasWebGL()) { useFallback(); return; }
    var THREE;
    try { THREE = await import('./vendor/three.module.min.js' + q); } catch (e) { useFallback(); return; }
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch (e) { useFallback(); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(0, 0.15, 5.2); camera.lookAt(0, -0.02, 0);

    scene.add(new THREE.HemisphereLight(0xfff8ec, 0x6f7a6a, 1.1));
    var key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(2.2, 3.4, 3.2); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -2; key.shadow.camera.right = 2; key.shadow.camera.top = 2; key.shadow.camera.bottom = -2;
    key.shadow.bias = -0.0008; key.shadow.radius = 6;
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xdfe9ff, 1.1); rim.position.set(-3, 1.5, -2.5); scene.add(rim);
    var fill = new THREE.DirectionalLight(0xfff1dc, 0.5); fill.position.set(-1.5, -1, 3); scene.add(fill);

    var ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.22 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    var pivot = new THREE.Group(); scene.add(pivot);
    var items = [];
    try {
      for (var i = 0; i < PRODUCTS.length; i++) {
        var geo = await loadGLB(THREE, PRODUCTS[i].file + q);
        var bb = geo.boundingBox, size = new THREE.Vector3(); bb.getSize(size);
        var ctr = new THREE.Vector3(); bb.getCenter(ctr);
        geo.translate(-ctr.x, -ctr.y, -ctr.z);
        var mat = new THREE.MeshStandardMaterial({ color: COLOURS[PRODUCTS[i].colour].hex, roughness: 0.88, metalness: 0 });
        var mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true;
        var holder = new THREE.Group(); holder.add(mesh);
        var fit = 1.75 / Math.max(size.y, size.x * 0.8);
        holder.userData.fit = fit; holder.scale.setScalar(fit);
        holder.visible = i === cur;
        pivot.add(holder); items.push(holder);
      }
    } catch (e) { useFallback(); return; }
    items[cur].material; 
    var col = new THREE.Color(COLOURS[PRODUCTS[cur].colour].hex);
    items.forEach(function (h, i) { h.children[0].material.color.set(COLOURS[PRODUCTS[i].colour].hex); });
    ground.position.y = -0.98;

    function resize() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 0.9 ? 34 : 28;
      camera.updateProjectionMatrix();
      requestRender();
    }
    new ResizeObserver(resize).observe(canvas);

    /* interaction state */
    var rotY = 0.45, rotX = 0.05, velY = 0, targetX = 0.05, dragging = false, lastX = 0, lastY = 0, idleT = 0;
    var visible = true, running = false, needs = true, last = performance.now();
    var swap = null; /* {from, to, dir, t} */
    var bumpT = 0;
    var scrollTilt = 0;

    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', function (e) {
      dragging = true; lastX = e.clientX; lastY = e.clientY; velY = 0; idleT = 0;
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      shop.classList.add('f3-dragged');
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
      rotY += dx * 0.011; velY = dx * 0.011;
      targetX = Math.max(-0.45, Math.min(0.45, targetX + dy * 0.006));
      requestRender();
    });
    function endDrag() { dragging = false; idleT = 0; }
    canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag); canvas.addEventListener('pointerleave', endDrag);

    function requestRender() { needs = true; start(); }
    function frame(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var animating = false;
      if (!reduce) {
        if (!dragging) {
          rotY += velY; velY *= Math.pow(0.92, dt * 60);
          idleT += dt;
          if (idleT > 1.2) rotY += dt * 0.38; /* gentle auto-rotate */
        }
        animating = true;
      } else if (!dragging) { rotY += velY; velY *= 0.9; if (Math.abs(velY) > 0.0005) animating = true; }
      rotX += (targetX - rotX) * Math.min(1, dt * 8);
      pivot.rotation.y = rotY;
      pivot.rotation.x = rotX + scrollTilt;
      if (swap) {
        swap.t += dt / 0.65;
        var t = Math.min(1, swap.t), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        var A = items[swap.from], B = items[swap.to];
        A.rotation.y = -swap.dir * e * Math.PI * 0.9;
        A.scale.setScalar(A.userData.fit * (1 - 0.7 * e));
        A.position.x = -swap.dir * e * 0.6;
        B.visible = true;
        B.rotation.y = swap.dir * (1 - e) * Math.PI * 0.9;
        B.scale.setScalar(B.userData.fit * (0.3 + 0.7 * e));
        B.position.x = swap.dir * (1 - e) * 0.6;
        if (t >= 1) { A.visible = false; A.rotation.y = 0; A.position.x = 0; A.scale.setScalar(A.userData.fit); B.rotation.y = 0; B.position.x = 0; B.scale.setScalar(B.userData.fit); swap = null; }
        animating = true;
      }
      if (bumpT > 0) {
        bumpT -= dt;
        var k = Math.max(0, bumpT / 0.5), s = 1 + 0.06 * Math.sin((1 - k) * Math.PI);
        pivot.scale.setScalar(s); animating = true;
        if (bumpT <= 0) pivot.scale.setScalar(1);
      }
      renderer.render(scene, camera);
      needs = false;
      if (visible && (animating || needs || dragging)) requestAnimationFrame(frame); else running = false;
    }
    function start() { if (!running && visible) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

    api = {
      show: function (i, dir) {
        var from = swap ? swap.to : items.findIndex(function (h) { return h.visible; });
        items.forEach(function (h, k) { if (k !== from && k !== i) h.visible = false; });
        if (reduce) { items.forEach(function (h, k) { h.visible = k === i; h.scale.setScalar(h.userData.fit); h.rotation.y = 0; h.position.x = 0; }); swap = null; }
        else swap = { from: from, to: i, dir: dir, t: 0 };
        requestRender();
      },
      setColour: function (hex) {
        var m = items[cur].children[0].material, target = new THREE.Color(hex);
        if (reduce) { m.color.copy(target); requestRender(); return; }
        var from = m.color.clone(), t0 = performance.now();
        (function step() { var t = Math.min(1, (performance.now() - t0) / 380); m.color.copy(from).lerp(target, t); requestRender(); if (t < 1) requestAnimationFrame(step); })();
      },
      bump: function () { if (!reduce) { bumpT = 0.5; requestRender(); } }
    };
    /* colour chosen before load finished */
    items[cur].children[0].material.color.set(COLOURS[PRODUCTS[cur].colour].hex);

    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting; if (visible) start();
    }, { rootMargin: '80px' }).observe(shop);

    if (!reduce && window.gsap && window.ScrollTrigger) {
      window.ScrollTrigger.create({ trigger: shop, start: 'top bottom', end: 'bottom top', scrub: true, onUpdate: function (st) {
        scrollTilt = (st.progress - 0.5) * 0.28; requestRender();
      } });
      var view = document.getElementById('f3-view');
      gsap.fromTo(card, { y: 40 }, { y: -30, ease: 'none', scrollTrigger: { trigger: shop, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    }
    resize();
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); useFallback(); });
    shop.classList.add('f3-ready');
    start();
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); init(); } }, { rootMargin: '600px 0px' });
    io.observe(shop);
  } else init();
})();
