/* Signature 3D moment: a slow ring of design concepts (fictional businesses). */
import * as THREE from './vendor/three.module.min.js';
const canvas = document.getElementById('orbit');
const hero = document.querySelector('.hero');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 720px), (pointer: coarse)').matches;
const V = (document.querySelector('script[src*="orbit.js"]')?.src.split('?v=')[1]) || '';
const ALL = ['luxury','restaurant','nettbutikk','frisor','tannlege','fashion','saas','snekker','kafe','regnskap','trening','agency','blomster','tech','hudpleie','rorlegger'];
const NAMES = mobile ? ALL.slice(0, 10) : ALL.slice(0, 14);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
} catch (e) { document.documentElement.classList.add('no-webgl'); document.dispatchEvent(new CustomEvent('sidevev:orbit', { detail: 1 })); }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const ring = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.add(ring); scene.add(tilt);

  const W = 3.2, H = W * 704 / 1024, N = NAMES.length;
  const R = (N * W * 1.16) / (Math.PI * 2);
  const geo = new THREE.PlaneGeometry(W, H, 1, 1);
  const loader = new THREE.TextureLoader();
  const mats = [];
  let loaded = 0;
  const vert = 'varying vec2 vUv; varying float vDepth; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position,1.0); vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }';
  const frag = [
    'uniform sampler2D map; uniform float uReady; uniform float uNear; uniform float uFar; varying vec2 vUv; varying float vDepth;',
    'float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }',
    'void main(){',
    '  vec2 p = (vUv - 0.5) * vec2(1.4545, 1.0);',
    '  float d = rbox(p, vec2(0.7272, 0.5), 0.045);',
    '  float a = 1.0 - smoothstep(-0.002, 0.002, d);',
    '  float edge = 1.0 - smoothstep(0.0, 0.012, abs(d));',
    '  vec3 c = texture2D(map, vUv).rgb;',
    '  float depth = clamp((vDepth - uNear) / (uFar - uNear), 0.0, 1.0);',
    '  if (!gl_FrontFacing) { c = mix(vec3(0.05,0.06,0.1), c * 0.25, 0.35); }',
    '  vec3 tint = mix(c, c * vec3(0.55,0.62,1.0) * 0.55, depth);',
    '  tint += edge * vec3(0.9,0.8,0.6) * 0.18;',
    '  float alpha = a * mix(1.0, 0.38, depth) * uReady;',
    '  gl_FragColor = vec4(tint, alpha);',
    '}'
  ].join('\n');

  NAMES.forEach((n, i) => {
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: null }, uReady: { value: 0 }, uNear: { value: 10 }, uFar: { value: 26 } },
      vertexShader: vert, fragmentShader: frag, transparent: true, side: THREE.DoubleSide, depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    const ang = (i / N) * Math.PI * 2;
    mesh.position.set(Math.sin(ang) * R, (i % 2 ? 0.28 : -0.28), Math.cos(ang) * R);
    mesh.rotation.y = ang;
    ring.add(mesh); mats.push(mat);
    loader.load('assets/work/' + n + (mobile ? '-s' : '') + '.webp' + (V ? '?v=' + V : ''), (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
      mat.uniforms.map.value = tex; loaded++; document.dispatchEvent(new CustomEvent('sidevev:orbit', { detail: loaded / N }));
      if (reduce) { mat.uniforms.uReady.value = 1; if (loaded === N) render(); }
    });
  });

  let w = 0, h = 0;
  function layout() {
    w = hero.clientWidth; h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const narrow = w < 900;
    camera.fov = narrow ? 44 : 32;
    camera.updateProjectionMatrix();
    camera.position.set(0, narrow ? 2.2 : 1.6, narrow ? 21 : 19);
    camera.lookAt(0, narrow ? 1.6 : 0, 0);
    tilt.position.set(0, narrow ? 6.2 : 2.3, 0);
    tilt.rotation.set(0.16, 0, narrow ? -0.06 : -0.08);
    const near = camera.position.z - R - 1, far = camera.position.z + R;
    mats.forEach(m => { m.uniforms.uNear.value = near; m.uniforms.uFar.value = far; });
    if (reduce) render();
  }
  function render() { renderer.render(scene, camera); }

  let px = 0, py = 0, tx = 0, ty = 0, spin = 0, visible = true, running = false, last = performance.now();
  if (!mobile) addEventListener('pointermove', (e) => { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); }, { passive: true });
  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const sp = Math.min(1, (scrollY || 0) / Math.max(1, h));
    spin += dt * 0.075;
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    ring.rotation.y = spin + sp * 1.2;
    tilt.rotation.x = 0.16 + py * 0.08 + sp * 0.12;
    tilt.rotation.y = px * 0.18;
    camera.position.z = (w < 900 ? 21 : 19) + sp * 4;
    mats.forEach(m => { if (m.uniforms.map.value && m.uniforms.uReady.value < 1) m.uniforms.uReady.value = Math.min(1, m.uniforms.uReady.value + dt * 1.2); });
    canvas.style.opacity = String(1 - sp * 0.85);
    render();
    requestAnimationFrame(frame);
  }
  function start() { if (running || reduce) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) start(); }, { rootMargin: '100px' }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  addEventListener('resize', layout);
  layout();
  if (reduce) { ring.rotation.y = 0.35; render(); } else start();
}
