/* Sir Hamza Ali Polani · 3D scenes (Three.js r187, local file, no CDN)
   1. Hero: a relief map of Pakistan, baked from real borders, raised in 3D with the Indus flowing through it.
   2. Battles: a bronze field gun on its carriage, built from primitives.
   Each scene starts only when it scrolls near the viewport and pauses when off-screen. */
import * as THREE from './three.min.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DPR = Math.min(devicePixelRatio || 1, 1.75);
const lerp = (a, b, t) => a + (b - a) * t;

function whenNear(el, fn) {
  if (!el) return;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: '200px' });
  io.observe(el);
}
function loop(el, frame) {
  let vis = true, raf = 0;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(tick); }).observe(el);
  const t0 = performance.now();
  function tick(now) { raf = 0; if (!vis || document.hidden) return; frame((now - t0) / 1000); raf = requestAnimationFrame(tick); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && vis && !raf) raf = requestAnimationFrame(tick); });
  raf = requestAnimationFrame(tick);
}
function drag(el, onMove) {
  let down = false, x = 0, y = 0;
  el.addEventListener('pointerdown', e => { down = true; x = e.clientX; y = e.clientY; el.setPointerCapture(e.pointerId); el.classList.add('grab'); });
  el.addEventListener('pointermove', e => { if (!down) return; onMove(e.clientX - x, e.clientY - y); x = e.clientX; y = e.clientY; });
  const up = () => { down = false; el.classList.remove('grab'); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
function sizer(renderer, camera, box) {
  // canvases bleed past their stage (see .stage canvas in site.css) so models never meet a hard edge
  const fit = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(fit).observe(box); fit();
}
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });

/* ================= 1 · RELIEF MAP ================= */
whenNear(document.getElementById('stage'), () => relief().catch(() => {}));

async function relief() {
  const stage = document.getElementById('stage'), canvas = document.getElementById('reliefCanvas'), pinsBox = document.getElementById('pins');
  const [outline, colorImg, hImg] = await Promise.all([
    fetch('assets/js/pk-outline.json').then(r => r.json()),
    loadImg(innerWidth < 700 ? 'assets/img/relief/relief-1024.webp' : 'assets/img/relief/relief-2048.webp'),
    loadImg('assets/img/relief/height-1024.webp'),
  ]);
  const { L0, L1, B0, B1 } = outline;
  const PW = 10, PH = PW * hImg.naturalHeight / hImg.naturalWidth, HS = 0.95;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(DPR);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  sizer(renderer, camera, canvas);

  // height samples
  const hc = document.createElement('canvas'); hc.width = hImg.naturalWidth; hc.height = hImg.naturalHeight;
  const hx = hc.getContext('2d', { willReadFrequently: true }); hx.drawImage(hImg, 0, 0);
  const hd = hx.getImageData(0, 0, hc.width, hc.height).data;
  const hAt = (u, v) => { const x = Math.min(hc.width - 1, Math.max(0, Math.round(u * (hc.width - 1)))), y = Math.min(hc.height - 1, Math.max(0, Math.round(v * (hc.height - 1)))); return Math.pow(hd[(y * hc.width + x) * 4] / 255, 1.25) * HS; };
  const U = lon => (lon - L0) / (L1 - L0), V = lat => (B1 - lat) / (B1 - B0);
  const P = (lat, lon, lift = 0) => new THREE.Vector3((U(lon) - .5) * PW, hAt(U(lon), V(lat)) + lift, (V(lat) - .5) * PH);

  const world = new THREE.Group(); scene.add(world);
  const terrainG = new THREE.Group(); world.add(terrainG);

  // terrain
  const seg = innerWidth < 700 ? 170 : 260;
  const geo = new THREE.PlaneGeometry(PW, PH, seg, Math.round(seg * PH / PW));
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const gx = geo.parameters.widthSegments + 1, gz = geo.parameters.heightSegments + 1;
  let hs = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) hs[i] = hAt(uv.getX(i), 1 - uv.getY(i));
  for (let pass = 0; pass < 2; pass++) { const o = new Float32Array(hs.length); for (let z = 0; z < gz; z++) for (let x = 0; x < gx; x++) { let s = 0, n = 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, zz = z + dz; if (xx < 0 || zz < 0 || xx >= gx || zz >= gz) continue; s += hs[zz * gx + xx]; n++; } o[z * gx + x] = s / n; } hs = o; }
  for (let i = 0; i < pos.count; i++) pos.setY(i, hs[i]);
  geo.computeVertexNormals();
  const tex = new THREE.Texture(colorImg); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); tex.needsUpdate = true;
  const terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, alphaTest: .5, roughness: .92, metalness: 0 }));
  terrainG.add(terrain);

  // carved slab under the map (the border, extruded)
  const shape = new THREE.Shape(outline.pk.map(([lon, lat]) => new THREE.Vector2((U(lon) - .5) * PW, -(V(lat) - .5) * PH)));
  const slabGeo = new THREE.ExtrudeGeometry(shape, { depth: .42, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 4 });
  slabGeo.rotateX(-Math.PI / 2); slabGeo.translate(0, -.5, 0);
  const slab = new THREE.Mesh(slabGeo, new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: .6, metalness: .2 }));
  terrainG.add(slab);
  const rimPts = outline.pk.map(([lon, lat]) => new THREE.Vector3((U(lon) - .5) * PW, 0, (V(lat) - .5) * PH));
  const rim = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rimPts), new THREE.LineBasicMaterial({ color: 0xcfb59c, transparent: true, opacity: .9 }));
  rim.position.y = .012; terrainG.add(rim);

  // contact shadow
  // contact shadow cast from the real border, blurred, in warm umber (no square halo on white)
  const SW = 512, SH = Math.round(SW * PH / PW), sc = document.createElement('canvas'); sc.width = SW; sc.height = SH; const sx = sc.getContext('2d');
  sx.filter = 'blur(18px)'; sx.fillStyle = 'rgba(52,34,22,.34)'; sx.beginPath();
  outline.pk.forEach(([lon, lat], i) => { const x = SW * (.1 + .8 * U(lon)), y = SH * (.1 + .8 * V(lat)); i ? sx.lineTo(x, y) : sx.moveTo(x, y); }); sx.closePath(); sx.fill();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(PW * 1.25, PH * 1.25), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(.35, -.95, .3); world.add(shadow);

  // the Indus, flowing
  const indus = [[34.85,77.2],[35.05,76.3],[35.3,75.62],[35.55,75.1],[35.72,74.62],[35.5,74.1],[35.2,73.4],[34.92,72.9],[34.4,72.75],[34.09,72.69],[33.9,72.25],[33.4,71.85],[32.96,71.55],[32.3,71.25],[31.83,70.92],[31.1,70.72],[30.4,70.6],[29.6,70.5],[28.95,70.4],[28.4,69.75],[27.95,69.25],[27.7,68.86],[27.2,68.45],[26.5,68.0],[25.9,68.2],[25.37,68.37],[24.95,68.1],[24.6,67.8],[24.25,67.45]];
  const curve = new THREE.CatmullRomCurve3(indus.map(([la, lo]) => P(la, lo, .035)));
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 8; const fx = fc.getContext('2d');
  const fg = fx.createLinearGradient(0, 0, 256, 0); fg.addColorStop(0, 'rgba(214,232,236,.12)'); fg.addColorStop(.45, 'rgba(255,255,255,1)'); fg.addColorStop(.55, 'rgba(206,228,233,.9)'); fg.addColorStop(1, 'rgba(214,232,236,.12)');
  fx.fillStyle = fg; fx.fillRect(0, 0, 256, 8);
  const flowTex = new THREE.CanvasTexture(fc); flowTex.wrapS = THREE.RepeatWrapping; flowTex.repeat.set(7, 1); flowTex.colorSpace = THREE.SRGBColorSpace;
  const river = new THREE.Mesh(new THREE.TubeGeometry(curve, 400, .022, 6, false), new THREE.MeshBasicMaterial({ map: flowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  terrainG.add(river);

  // pins
  const PINS = [
    ['Karachi', 24.86, 67.01, 'Mazar-e-Quaid'], ['Lahore', 31.55, 74.34, 'Resolution · 1940'], ['Islamabad', 33.68, 73.05, 'capital', 'l'],
    ['Peshawar', 34.01, 71.58, 'Khyber Pass', 'r'], ['Quetta', 30.18, 67.0, 'Bolan Pass'], ['K2', 35.88, 76.51, '8,611 m'],
  ];
  const pinMat = new THREE.MeshStandardMaterial({ color: 0x6b4128, emissive: 0x2a160b, emissiveIntensity: .35, metalness: .35, roughness: .35 });
  const stemMat = new THREE.MeshBasicMaterial({ color: 0x5a3a26, transparent: true, opacity: .55 });
  const pins = PINS.map(([name, la, lo, note, al]) => {
    const base = P(la, lo); const g = new THREE.Group(); g.position.copy(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .3, 6), stemMat); stem.position.y = .15;
    const head = new THREE.Mesh(new THREE.SphereGeometry(.055, 18, 12), pinMat); head.position.y = .32;
    g.add(stem, head); terrainG.add(g);
    const el = document.createElement('span'); el.className = 'pin' + (al ? ' pin--' + al : ''); el.innerHTML = `<b>${name}</b><small>${note}</small>`; pinsBox.appendChild(el);
    return { g, el, top: new THREE.Vector3() };
  });

  // light: low sun from the north-west, warm fill
  scene.add(new THREE.HemisphereLight(0xfffaf3, 0x3a2a20, 1.2));
  const sun = new THREE.DirectionalLight(0xfff3e6, 2.1); sun.position.set(-6, 9, -5); scene.add(sun);
  const rimL = new THREE.DirectionalLight(0xe6d2bf, .8); rimL.position.set(7, 3, 6); scene.add(rimL);

  // camera + interaction
  let yaw = -.12, pitch = .0, tYaw = -.12, tPitch = 0, px = 0, py = 0;
  stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5; });
  stage.addEventListener('pointerleave', () => { px = py = 0; });
  drag(stage, (dx, dy) => { tYaw += dx * .006; tPitch = Math.max(-.25, Math.min(.35, tPitch + dy * .004)); });
  const v = new THREE.Vector3();
  const rise = reduced ? 1 : 0;
  let grown = rise;

  function frame(t) {
    const narrow = stage.clientWidth < 560;
    if (!reduced) { tYaw += .0009; grown = Math.min(1, t / 1.9); }
    const sr = stage.getBoundingClientRect(), sp = Math.max(-1, Math.min(1, (sr.top + sr.height / 2 - innerHeight / 2) / innerHeight));
    yaw = lerp(yaw, tYaw + px * .25 - sp * .35, .06); pitch = lerp(pitch, tPitch + py * .12 + sp * .22, .06);
    const e = 1 - Math.pow(1 - grown, 3);
    terrainG.scale.y = .02 + .98 * e; terrainG.position.y = (1 - e) * -.6;
    world.rotation.y = Math.sin(yaw) * .38;
    const R = narrow ? 25.5 : 21.5, el = .9 + pitch;
    camera.position.set(0, Math.sin(el) * R, Math.cos(el) * R);
    camera.lookAt(0, -.6, .7);
    flowTex.offset.x = -t * .18;
    renderer.render(scene, camera);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    pins.forEach(p => {
      p.g.children[1].getWorldPosition(v); v.project(camera);
      const x = (v.x * .5 + .5) * w, y = (-v.y * .5 + .5) * h;
      p.el.style.transform = `translate3d(${x.toFixed(1)}px,${(y - 10).toFixed(1)}px,0)`;
      p.el.style.opacity = e > .85 ? 1 : 0;
    });
  }
  stage.classList.add('live');
  if (reduced) { grown = 1; frame(0); new ResizeObserver(() => frame(0)).observe(canvas); return; }
  loop(stage, frame);
}

/* ================= 2 · FIELD GUN ================= */
whenNear(document.getElementById('gunStage'), () => { try { gun(); } catch (e) {} });

function envMap(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: {},
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying vec3 p; void main(){ float t = p.y*.5+.5; vec3 c = mix(vec3(.06,.05,.045), vec3(1.,.97,.93), smoothstep(.35,1.,t)); c += vec3(.3,.25,.2)*smoothstep(.2,.0,abs(p.y))*0.6; gl_FragColor = vec4(c,1.); }'
  }));
  s.add(sky);
  const box = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(6, 3, -5, 5, 4, 0xffffff); box(4, 6, 6, 2, -3, 0xe8d6c4); box(8, 1.2, 0, -2, -7, 0x3a2a20);
  const rt = pm.fromScene(s, .02); pm.dispose(); return rt.texture;
}

function gun() {
  const stage = document.getElementById('gunStage'), canvas = document.getElementById('gun');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(DPR); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.environment = envMap(renderer);
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 60);
  sizer(renderer, camera, canvas);

  const bronze = new THREE.MeshStandardMaterial({ color: 0x9a6a42, metalness: 1, roughness: .3 });
  const darkBronze = new THREE.MeshStandardMaterial({ color: 0x5e3d26, metalness: 1, roughness: .4 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x3b2416, metalness: 0, roughness: .75 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x2b2522, metalness: .85, roughness: .45 });
  const G = new THREE.Group(); scene.add(G);

  // barrel (lathe profile, breech → muzzle)
  const prof = [[0,-.42],[.07,-.41],[.1,-.36],[.07,-.3],[.05,-.24],[.09,-.2],[.26,-.08],[.36,0],[.38,.06],[.35,.09],[.35,.95],[.38,.98],[.38,1.06],[.33,1.09],[.3,2.55],[.33,2.6],[.33,2.68],[.29,2.72],[.27,2.95],[.31,3.05],[.34,3.18],[.34,3.26],[.19,3.26],[.17,2.2]].map(([r, y]) => new THREE.Vector2(r, y));
  const barrel = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), bronze);
  const bG = new THREE.Group(); bG.add(barrel);
  const trun = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1.02, 24), darkBronze); trun.rotation.z = Math.PI / 2; trun.position.y = 1.15; bG.add(trun);
  [-.16, .16].forEach(x => { const d = new THREE.Mesh(new THREE.TorusGeometry(.12, .03, 8, 24, Math.PI), darkBronze); d.position.set(x, 1.45, .3); d.rotation.y = Math.PI / 2; bG.add(d); });
  bG.rotation.x = Math.PI / 2 - .09; bG.position.set(0, 1.3, -1.15); G.add(bG);

  // carriage cheeks
  const cheek = new THREE.Shape(); cheek.moveTo(-1.9, 0); cheek.lineTo(1.0, .55); cheek.lineTo(1.0, 1.25); cheek.lineTo(.55, 1.35); cheek.lineTo(.3, 1.2); cheek.lineTo(-.1, 1.25); cheek.lineTo(-.6, .95); cheek.lineTo(-1.95, .18); cheek.closePath();
  const cheekGeo = new THREE.ExtrudeGeometry(cheek, { depth: .12, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 1 });
  [-.42, .3].forEach(x => { const m = new THREE.Mesh(cheekGeo, wood); m.rotation.y = -Math.PI / 2; m.position.set(x + .12, 0, 0); G.add(m); });
  const strap = new THREE.Mesh(new THREE.BoxGeometry(.9, .05, .1), iron); strap.position.set(-.06, 1.3, .05); G.add(strap);
  const trail = new THREE.Mesh(new THREE.BoxGeometry(.7, .12, .5), wood); trail.position.set(-.06, .1, -1.8); trail.rotation.x = .1; G.add(trail);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1.7, 16), iron); axle.rotation.z = Math.PI / 2; axle.position.set(-.06, .8, .3); G.add(axle);

  // wheels
  function wheel() {
    const w = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.78, .07, 12, 64), wood);
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(.82, .035, 8, 64), iron);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.16, .18, .3, 20), wood); hub.rotation.x = Math.PI / 2;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .34, 16), iron); cap.rotation.x = Math.PI / 2;
    w.add(rim, tyre, hub, cap);
    for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.025, .035, .64, 8), wood); const a = i / 12 * Math.PI * 2; s.position.set(Math.cos(a) * .44, Math.sin(a) * .44, 0); s.rotation.z = a - Math.PI / 2; w.add(s); }
    return w;
  }
  [-.92, .92].forEach(x => { const w = wheel(); w.rotation.y = Math.PI / 2; w.position.set(x - .06, .8, .3); G.add(w); });

  // shot
  const ballG = new THREE.SphereGeometry(.16, 24, 16);
  [[0, 0], [.33, 0], [.165, .29], [.165, .1, 1]].forEach(([x, z, up]) => { const b = new THREE.Mesh(ballG, iron); b.position.set(1.5 + x, .16 + (up ? .26 : 0), .6 + z); G.add(b); });

  // contact shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d');
  const gr = sx.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(40,25,15,.38)'); gr.addColorStop(1, 'rgba(40,25,15,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 4.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .002; G.add(sh);

  const key = new THREE.DirectionalLight(0xfff5ea, 1.4); key.position.set(-4, 6, 4); scene.add(key);
  G.position.y = -.9;

  let yaw = .9, tYaw = .9, tilt = 0;
  drag(stage, dx => { tYaw += dx * .008; });
  stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); tilt = ((e.clientY - r.top) / r.height - .5) * .25; });
  function frame(t) {
    if (!reduced) tYaw += .0035;
    yaw = lerp(yaw, tYaw, .07);
    G.rotation.y = yaw;
    const R = stage.clientWidth < 420 ? 14 : 12.2;
    camera.position.set(0, 2.4 + tilt * 4, R); camera.lookAt(0, .35, 0);
    renderer.render(scene, camera);
  }
  stage.classList.add('live');
  if (reduced) { frame(0); new ResizeObserver(() => frame(0)).observe(canvas); return; }
  loop(stage, frame);
}
