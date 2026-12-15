/* 3D chapter: a device turning in space with neon edge light, driven by scroll. */
import * as THREE from './vendor/three.module.min.js';
const canvas = document.getElementById('device');
const stage = canvas && canvas.parentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 720px), (pointer: coarse)').matches;
const V = (document.querySelector('script[src*="device.js"]')?.src.split('?v=')[1]) || '';
let renderer = null;
if (canvas) { try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { stage.classList.add('no-webgl'); } }
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 11);
  const dev = new THREE.Group(); scene.add(dev);

  const W = 3.4, H = 2.34, D = 0.16, RAD = 0.22;
  function rr(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(W, H, RAD), { depth: D, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 6, curveSegments: 16 }),
    new THREE.MeshPhysicalMaterial({ color: 0x151824, metalness: .85, roughness: .32, clearcoat: 1, clearcoatRoughness: .25 }));
  body.position.z = -D / 2; dev.add(body);

  // screen with crossfade between design concepts
  const names = ['restaurant', 'nettbutikk', 'tannlege', 'luxury'];
  const loader = new THREE.TextureLoader();
  const texs = names.map(n => { const t = loader.load('assets/work/' + n + (mobile ? '-s' : '') + '.webp' + (V ? '?v=' + V : ''), () => { if (reduce) render(); }); t.colorSpace = THREE.SRGBColorSpace; return t; });
  const screenMat = new THREE.ShaderMaterial({
    uniforms: { a: { value: texs[0] }, b: { value: texs[1] }, k: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform sampler2D a; uniform sampler2D b; uniform float k; varying vec2 vUv; float rb(vec2 p, vec2 s, float r){ vec2 q = abs(p)-s+r; return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r; } void main(){ vec2 p=(vUv-.5)*vec2(1.4545,1.0); float d=rb(p,vec2(.7272,.5),.05); float al=1.0-smoothstep(-.002,.002,d); vec3 c=mix(texture2D(a,vUv).rgb, texture2D(b,vUv).rgb, k); c = pow(c, vec3(2.2)); gl_FragColor=vec4(c*0.95, al); }',
    transparent: true });
  const SW = W - .22, SH = SW / 1.4545;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), screenMat);
  screen.position.z = D / 2 + .052; dev.add(screen);

  // back: brand ring
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 352; const g = cv.getContext('2d');
  g.fillStyle = '#10121a'; g.fillRect(0, 0, 512, 352);
  const grd = g.createLinearGradient(196, 116, 316, 236); grd.addColorStop(0, '#6684ff'); grd.addColorStop(.55, '#9172f2'); grd.addColorStop(1, '#e6c47f');
  g.strokeStyle = grd; g.lineWidth = 16; g.beginPath(); g.arc(256, 176, 44, 0, Math.PI * 2); g.stroke();
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W * .7, W * .7 * 352 / 512), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: .9 }));
  back.material.map.colorSpace = THREE.SRGBColorSpace;
  back.position.z = -D / 2 - .052; back.rotation.y = Math.PI; dev.add(back);

  // neon edge: additive frame just behind the body
  const frameShape = rr(W + .34, H + .34, RAD + .16); frameShape.holes.push(rr(W + .04, H + .04, RAD + .02));
  const neonMat = new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float t; varying vec2 vP; void main(){ float a = atan(vP.y, vP.x); float m = 0.5+0.5*sin(a*1.0 + t); vec3 c = mix(vec3(0.40,0.52,1.0), vec3(0.57,0.45,0.95), m); c = mix(c, vec3(0.9,0.77,0.5), smoothstep(0.75,1.0,sin(a*2.0 - t*0.7))); gl_FragColor = vec4(c*0.55, 0.55); }' });
  const neon = new THREE.Mesh(new THREE.ShapeGeometry(frameShape, 24), neonMat); neon.position.z = -D / 2 - .01; dev.add(neon);

  scene.add(new THREE.AmbientLight(0x8890ff, .35));
  const l1 = new THREE.PointLight(0x6684ff, 40, 30); l1.position.set(-5, 2, 4); scene.add(l1);
  const l2 = new THREE.PointLight(0x9172f2, 40, 30); l2.position.set(5, -2, 4); scene.add(l2);
  const l3 = new THREE.DirectionalLight(0xe6c47f, 1.6); l3.position.set(2, 4, -5); scene.add(l3);
  const l4 = new THREE.DirectionalLight(0xffffff, .8); l4.position.set(0, 2, 8); scene.add(l4);

  function layout() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h;
    const fit = Math.max((W + 1.2) / (2 * Math.tan(THREE.MathUtils.degToRad(15)) * camera.aspect), (H + 1.6) / (2 * Math.tan(THREE.MathUtils.degToRad(15))));
    camera.position.z = Math.max(7, fit * 1.02); camera.updateProjectionMatrix(); if (reduce) render(); }
  function render() { renderer.render(scene, camera); }

  let p = 0, visible = false, running = false, t0 = performance.now();
  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    const t = (now - t0) / 1000;
    p += ((window.__procP || 0) - p) * 0.12;
    const seg = Math.min(3.9999, p * 4), step = Math.floor(seg), local = seg - step;
    const k = step < 3 ? Math.min(1, Math.max(0, (local - .55) / .45)) : 0;
    const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    dev.rotation.y = -.38 + (step + e) * Math.PI * 2 + (local - .3) * .22 + Math.sin(t * .6) * .03;
    dev.rotation.x = .1 + Math.sin(e * Math.PI) * .22 + Math.sin(t * .8) * .025;
    dev.position.y = Math.sin(t * 1.1) * .07;
    const idx = Math.min(3, step + (e > .5 ? 1 : 0));
    if (screenMat.uniforms.a.value !== texs[idx]) { screenMat.uniforms.a.value = texs[idx]; screenMat.uniforms.b.value = texs[idx]; }
    neonMat.uniforms.t.value = t * .8;
    render(); requestAnimationFrame(frame);
  }
  function start() { if (running || reduce) return; running = true; requestAnimationFrame(frame); }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }, { rootMargin: '120px' }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  addEventListener('resize', layout); layout();
  if (reduce) { dev.rotation.set(.08, -.42, 0); render(); }
}
