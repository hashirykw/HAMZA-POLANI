/* Verge campus — a small low-poly school built in code (Three.js r187, local file) */
import * as THREE from './three.min.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('school');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (stage && canvas) {
  try { init(); } catch (e) { /* fallback plate stays visible */ }
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 200);
  camera.position.set(17, 12, 21);
  camera.lookAt(0, 2.6, 0);

  const hemi = new THREE.HemisphereLight(0xfff3dc, 0x3b4a7a, 1.15);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe7c2, 2.4);
  sun.position.set(10, 18, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
  sun.shadow.bias = -.0008;
  scene.add(sun);

  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .82, metalness: 0, flatShading: true, ...o });
  const mat = {
    cream: M(0xf1e6cf), sand: M(0xc8734e), navy: M(0x18306f), royal: M(0x2350c4), gold: M(0xe9b54a, { metalness: .35, roughness: .45 }),
    glass: M(0x9cc0e6, { roughness: .25, metalness: .1, emissive: 0x1d3a7a, emissiveIntensity: .15 }), grass: M(0x7fa36a), path: M(0xe3d3b3),
    leaf: M(0x4f7d4a), leaf2: M(0x6c9a55), trunk: M(0x7a5236), white: M(0xffffff), dark: M(0x2a2d3a)
  };
  const box = (w, h, d, m, x = 0, y = 0, z = 0, parent = school) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const cyl = (rt, rb, h, m, x, y, z, seg = 12, parent = school) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };

  const school = new THREE.Group();
  scene.add(school);

  // ground: rounded island
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12, .7, 48), mat.grass);
  ground.position.y = -.35; ground.receiveShadow = true; school.add(ground);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(12, 11.2, 1.4, 48), mat.sand);
  rim.position.y = -1.4; school.add(rim);
  box(3, .06, 9, mat.path, 0, .03, 6.2);
  box(16, .06, 1.6, mat.path, 0, .03, 3.4);

  // plinth + main block
  box(15, .5, 6.4, mat.sand, 0, .25, 0);
  box(14, 4, 5.4, mat.cream, 0, 2.5, 0);
  box(14.4, .35, 5.8, mat.navy, 0, 4.65, 0);       // cornice
  box(14, .5, 5.4, mat.cream, 0, 5.05, 0);           // parapet
  for (let i = -6.5; i <= 6.5; i += .9) box(.4, .3, .2, mat.cream, i, 5.45, 2.65);
  // band between floors
  box(14.05, .18, 5.45, mat.sand, 0, 2.55, 0);
  // windows two floors
  for (const y of [1.55, 3.55]) for (let x = -6; x <= 6; x += 1.5) {
    if (Math.abs(x) < 2) continue;
    box(.85, 1.1, .1, mat.glass, x, y, 2.72);
    box(1.05, .12, .2, mat.navy, x, y - .62, 2.75);
    box(.85, 1.1, .1, mat.glass, x, y, -2.72);
  }
  // portico
  box(4.6, .3, 2.2, mat.sand, 0, .65, 3.6);
  for (const x of [-1.8, -.6, .6, 1.8]) cyl(.2, .24, 3.6, mat.white, x, 2.5, 4.3, 10);
  box(4.8, .4, 2.4, mat.cream, 0, 4.45, 3.6);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0, 2.6, 1.1, 3, 1), mat.navy);
  ped.rotation.set(0, Math.PI / 2, 0); ped.scale.set(.42, 1, 1); ped.position.set(0, 5.2, 3.9); ped.castShadow = true; school.add(ped);
  box(1.4, 2.4, .1, mat.navy, 0, 1.95, 2.72); // door

  // clock tower
  box(2.6, 3.6, 2.6, mat.cream, 0, 7, -.4);
  box(2.9, .3, 2.9, mat.navy, 0, 8.95, -.4);
  const face = new THREE.Mesh(new THREE.CircleGeometry(.85, 32), mat.white); face.position.set(0, 7.3, .92); school.add(face);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.85, .08, 8, 32), mat.gold); ring.position.copy(face.position); school.add(ring);
  const hh = box(.08, .5, .05, mat.dark, 0, 7.5, .96); hh.geometry.translate(0, .2, 0); hh.position.y = 7.3;
  const mh = box(.06, .72, .05, mat.dark, 0, 7.3, .97); mh.geometry.translate(0, .32, 0);
  // dome + spire
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.25, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat.royal);
  dome.position.set(0, 9.1, -.4); dome.castShadow = true; school.add(dome);
  cyl(.04, .12, 1.3, mat.gold, 0, 10.9, -.4, 8);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), mat.gold); ball.position.set(0, 11.6, -.4); school.add(ball);

  // side wings (lower)
  for (const s of [-1, 1]) {
    box(3, 2.6, 4.2, mat.cream, s * 8.6, 1.8, -.4);
    box(3.3, .3, 4.5, mat.navy, s * 8.6, 3.2, -.4);
    for (const z of [-1.2, .4]) box(.1, .9, .9, mat.glass, s * 10.12, 1.7, z);
    box(.9, 1, .1, mat.glass, s * 8.6, 1.7, 1.72);
  }

  // flag
  cyl(.06, .08, 6.2, mat.dark, 5.6, 3.1, 6.2, 8);
  const flagGeo = new THREE.PlaneGeometry(1.9, 1.15, 14, 6);
  flagGeo.translate(.95, 0, 0);
  const flagCanvas = document.createElement('canvas'); flagCanvas.width = 256; flagCanvas.height = 156;
  const fx = flagCanvas.getContext('2d');
  fx.fillStyle = '#1d47b8'; fx.fillRect(0, 0, 256, 156);
  fx.save(); fx.translate(128, 78);
  fx.fillStyle = '#ffffff'; roundRect(fx, -46, -44, 26, 92, 13, -21);
  fx.fillStyle = '#f2c14e'; roundRect(fx, 16, -46, 26, 94, 13, 21);
  fx.restore();
  const flagTex = new THREE.CanvasTexture(flagCanvas); flagTex.colorSpace = THREE.SRGBColorSpace;
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: .9 }));
  flag.position.set(5.65, 5.6, 6.2); flag.castShadow = true; school.add(flag);
  const fpos = flagGeo.attributes.position, fbase = fpos.array.slice();

  // trees
  const tree = (x, z, s = 1) => {
    cyl(.12 * s, .18 * s, 1.2 * s, mat.trunk, x, .6 * s, z, 6);
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(.95 * s, 0), Math.random() > .5 ? mat.leaf : mat.leaf2);
    c.position.set(x, 1.75 * s, z); c.castShadow = true; c.rotation.y = Math.random() * 3; school.add(c);
  };
  [[-9, 5.2, 1.1], [-6.6, 7.4, .9], [9.3, 4.6, 1], [7.6, 8, .8], [-10.2, -4.2, 1.2], [10.3, -4.4, 1], [-3.8, 8.8, .75], [3.6, 9.2, .7]].forEach(t => tree(...t));
  // benches / books stack
  const books = new THREE.Group();
  [[0x2350c4, 0], [0xc8734e, .32], [0x4f7d4a, .64], [0xe9b54a, .96]].forEach(([c, y], k) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.6 - k * .12, .3, 1.1), M(c)); b.position.y = y; b.rotation.y = k * .22; b.castShadow = true; books.add(b);
  });
  books.position.set(-3.4, .15, 6.6); school.add(books);

  // floating crescent + star, nod to the syllabus
  const cres = new THREE.Group();
  const c1 = new THREE.Mesh(new THREE.TorusGeometry(.7, .16, 8, 24, Math.PI * 1.3), mat.gold); c1.rotation.z = 1.2; cres.add(c1);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(.28, 0), mat.gold); star.position.set(.5, .25, 0); cres.add(star);
  cres.position.set(-6.5, 9, -1); school.add(cres);

  school.rotation.y = -.35;
  school.position.y = -1.2;

  // interaction: drag to turn, gentle idle sway
  let target = -.35, cur = -.35, drag = false, lastX = 0, idle = 0;
  canvas.style.touchAction = 'pan-y';
  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', e => { drag = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', e => { if (!drag) return; target += (e.clientX - lastX) * .008; lastX = e.clientX; idle = 0; });
  const up = () => { drag = false; canvas.style.cursor = 'grab'; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.style.pointerEvents = 'auto';

  function size() {
    const r = stage.getBoundingClientRect(); const w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.set(17, 12, 21).multiplyScalar(w / h > 1.05 ? 1.18 : 1.32);
    camera.lookAt(0, 1.6, 0); camera.updateProjectionMatrix();
  }
  size(); new ResizeObserver(size).observe(stage);

  const theme = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    hemi.intensity = dark ? .7 : 1.15; sun.intensity = dark ? 1.4 : 2.4; sun.color.set(dark ? 0xb9c8ff : 0xffe7c2);
    mat.glass.emissive.set(dark ? 0xffcf7a : 0x1d3a7a); mat.glass.emissiveIntensity = dark ? .9 : .15;
  };
  theme(); document.addEventListener('hma:theme', theme);

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    idle += 1 / 60;
    if (!drag && !reduced && idle > 2) target += .0016;
    cur += (target - cur) * .08;
    school.rotation.y = cur;
    if (!reduced) {
      for (let i = 0; i < fpos.count; i++) {
        const x = fbase[i * 3], y = fbase[i * 3 + 1];
        fpos.setZ(i, Math.sin(x * 3 - t * 4) * .14 * (x / 1.9) + Math.sin(y * 2 + t * 2) * .03);
      }
      fpos.needsUpdate = true; flagGeo.computeVertexNormals();
      cres.position.y = 9 + Math.sin(t * 1.2) * .25; cres.rotation.y = t * .5;
      books.rotation.y = Math.sin(t * .6) * .05;
    }
    const d = new Date();
    mh.rotation.z = -(d.getMinutes() / 60) * Math.PI * 2;
    hh.rotation.z = -((d.getHours() % 12) / 12 + d.getMinutes() / 720) * Math.PI * 2;
    renderer.render(scene, camera);
  }
  frame();
  stage.classList.add('ready');
}

function roundRect(ctx, x, y, w, h, r, deg) {
  ctx.save(); ctx.rotate(deg * Math.PI / 180);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill(); ctx.restore();
}
