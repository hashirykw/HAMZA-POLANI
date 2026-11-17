/* Hero 3D — a realistic dotted Earth (Natural Earth land data) with Pakistan in
   emerald, live class routes out of Karachi, a fresnel atmosphere and three
   polished brass armillary rings with real environment reflections.
   Two renderers share one scene: the back canvas sits behind the portrait,
   the front canvas draws only the near half of the rings over it.
   Built by Nexlyr Solutions. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, SphereGeometry,
  CircleGeometry, TorusGeometry, BoxGeometry, TubeGeometry, BufferGeometry, Float32BufferAttribute,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial, PointsMaterial, SpriteMaterial,
  LineBasicMaterial, Line, Points, Sprite, CanvasTexture, Object3D, Vector3, Color, Plane, DirectionalLight,
  AmbientLight, PMREMGenerator, QuadraticBezierCurve3, AdditiveBlending, BackSide, FrontSide,
  ACESFilmicToneMapping, SRGBColorSpace, RingGeometry, DoubleSide
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { LAND, PK, PKO } from './globe-data.js';

const stage = document.querySelector('[data-armillary]');
const backC = stage && stage.querySelector('.orb--back');
const frontC = stage && stage.querySelector('.orb--front');
if (stage && backC && frontC) {
  // start the 3D only after the page has painted, so text and portrait are never held back
  const go = () => (window.requestIdleCallback ? requestIdleCallback(init, { timeout: 900 }) : setTimeout(init, 120));
  document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
}

function init() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rb, rf;
  try {
    const opts = { antialias: true, alpha: true, powerPreference: 'high-performance' };
    rb = new WebGLRenderer({ ...opts, canvas: backC });
    rf = new WebGLRenderer({ ...opts, canvas: frontC });
  } catch (e) { stage.classList.add('no-3d'); return; }
  for (const r of [rb, rf]) {
    r.setClearColor(0x000000, 0);
    r.toneMapping = ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    r.outputColorSpace = SRGBColorSpace;
    r.localClippingEnabled = true;
  }
  const envB = new PMREMGenerator(rb).fromScene(new RoomEnvironment(), 0.04).texture;
  const envF = new PMREMGenerator(rf).fromScene(new RoomEnvironment(), 0.04).texture;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const rig = new Group(); scene.add(rig);
  const globe = new Group(); rig.add(globe);
  const D2R = Math.PI / 180;
  const dec = s => new Int16Array(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
  const ll = (lat, lon, r = 1) => {
    const p = lat * D2R, l = lon * D2R;
    return new Vector3(Math.cos(p) * Math.sin(l) * r, Math.sin(p) * r, Math.cos(p) * Math.cos(l) * r);
  };

  /* Lights — warm key, cool rim, soft fill */
  const key = new DirectionalLight(0xfff3e0, 1.9); key.position.set(-3.5, 2.6, 4.2); scene.add(key);
  const rim = new DirectionalLight(0x6f9bff, 1.3); rim.position.set(4, 1.5, -3); scene.add(rim);
  scene.add(new AmbientLight(0x8fa6d9, 0.16));
  

  /* Ocean — deep lacquered navy */
  const ocean = new Mesh(new SphereGeometry(1, 128, 96), new MeshPhysicalMaterial({
    color: 0x050e26, roughness: 0.8, metalness: 0.1, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.18
  }));
  globe.add(ocean);

  /* Land — 6,280 champagne dots placed from Natural Earth coastlines */
  const dummy = new Object3D();
  const land = dec(LAND);
  const dotG = new CircleGeometry(0.0072, 10);
  const dotM = new MeshStandardMaterial({ color: 0xd9c189, emissive: 0x3a2e14, emissiveIntensity: 0.4, roughness: 0.85, metalness: 0, envMapIntensity: 0.2, side: DoubleSide });
  const dots = new InstancedMesh(dotG, dotM, land.length / 2);
  for (let i = 0; i < land.length; i += 2) {
    const p = ll(land[i] / 100, land[i + 1] / 100, 1.003);
    dummy.position.copy(p); dummy.lookAt(p.clone().multiplyScalar(2)); dummy.updateMatrix();
    dots.setMatrixAt(i / 2, dummy.matrix);
  }
  globe.add(dots);

  /* Pakistan — denser emerald dots, glowing outline */
  const pk = dec(PK);
  const pkM = new MeshStandardMaterial({ color: 0x5ff2bb, emissive: 0x19c486, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.2, side: DoubleSide });
  const pkDots = new InstancedMesh(new CircleGeometry(0.0062, 10), pkM, pk.length / 2);
  for (let i = 0; i < pk.length; i += 2) {
    const p = ll(pk[i] / 100, pk[i + 1] / 100, 1.004);
    dummy.position.copy(p); dummy.lookAt(p.clone().multiplyScalar(2)); dummy.updateMatrix();
    pkDots.setMatrixAt(i / 2, dummy.matrix);
  }
  globe.add(pkDots);
  const pko = dec(PKO), ol = [];
  for (let i = 0; i < pko.length; i += 2) { const p = ll(pko[i] / 100, pko[i + 1] / 100, 1.006); ol.push(p.x, p.y, p.z); }
  const olG = new BufferGeometry(); olG.setAttribute('position', new Float32BufferAttribute(ol, 3));
  globe.add(new Line(olG, new LineBasicMaterial({ color: 0x9cffd8, transparent: true, opacity: 0.95 })));

  /* Cartographer's label */
  const labelTex = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const x = c.getContext('2d');
    x.font = '600 44px Manrope, Arial, sans-serif';
    if ('letterSpacing' in x) x.letterSpacing = '18px';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = 'rgba(60,230,168,.8)'; x.shadowBlur = 18;
    x.fillStyle = '#e9fff6'; x.fillText('PAKISTAN', 265, 50);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
  })();
  const label = new Sprite(new SpriteMaterial({ map: labelTex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  label.scale.set(0.5, 0.094, 1);
  label.position.copy(ll(37.2, 61.5, 1.1));
  globe.add(label);
  const lead = new BufferGeometry().setFromPoints([ll(31.2, 66.2, 1.008), ll(35.6, 62.6, 1.085)]);
  globe.add(new Line(lead, new LineBasicMaterial({ color: 0x9cffd8, transparent: true, opacity: 0.6 })));

  /* Class routes from Karachi to the cities students join from */
  const KHI = [24.86, 67.0];
  const CITIES = [[31.55,74.35],[33.68,73.05],[30.2,71.47],[31.42,73.08],[34.0,71.58],[30.18,67.0],[25.4,68.37],[27.7,68.86]];
  const arcMats = [];
  const arcVS = 'varying float vx;void main(){vx=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const arcFS = `uniform float t;uniform float o;varying float vx;
    void main(){float h=fract(t*.32+o);float d=vx-h;float tr=smoothstep(-.32,0.,d)*step(d,0.);
    vec3 c=mix(vec3(.37,.95,.73),vec3(1.,.95,.82),tr);gl_FragColor=vec4(c,.28+tr*1.2);}`;
  const kp = ll(KHI[0], KHI[1], 1.004);
  CITIES.forEach((c, i) => {
    const e = ll(c[0], c[1], 1.004);
    const mid = kp.clone().add(e).multiplyScalar(0.5);
    const lift = 1.004 + kp.distanceTo(e) * 0.6;
    mid.normalize().multiplyScalar(lift);
    const m = new ShaderMaterial({ uniforms: { t: { value: 0 }, o: { value: i / CITIES.length } }, vertexShader: arcVS, fragmentShader: arcFS, transparent: true, depthWrite: false, blending: AdditiveBlending });
    arcMats.push(m);
    globe.add(new Mesh(new TubeGeometry(new QuadraticBezierCurve3(kp, mid, e), 40, 0.0032, 6, false), m));
    const cityDot = new Mesh(new SphereGeometry(0.009, 12, 8), new MeshBasicMaterial({ color: 0xfff1cc }));
    cityDot.position.copy(e); globe.add(cityDot);
  });
  const khiDot = new Mesh(new SphereGeometry(0.014, 16, 12), new MeshBasicMaterial({ color: 0xffffff }));
  khiDot.position.copy(kp); globe.add(khiDot);
  const pulses = [0, 1].map(() => {
    const m = new Mesh(new RingGeometry(0.018, 0.024, 40), new MeshBasicMaterial({ color: 0x8dffd6, transparent: true, side: DoubleSide, depthWrite: false }));
    m.position.copy(kp); m.lookAt(kp.clone().multiplyScalar(2)); globe.add(m); return m;
  });

  /* Atmosphere — fresnel halo outside, thin rim inside */
  const atmo = new Mesh(new SphereGeometry(1.16, 96, 64), new ShaderMaterial({
    uniforms: { c: { value: new Color(0x7ea6ff) } },
    vertexShader: 'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform vec3 c;varying vec3 n;varying vec3 v;void main(){float f=pow(clamp(-dot(n,v),0.,1.),2.2);gl_FragColor=vec4(c,f*.55);}',
    side: BackSide, blending: AdditiveBlending, transparent: true, depthWrite: false
  }));
  rig.add(atmo);
  const rimSh = new Mesh(new SphereGeometry(1.008, 96, 64), new ShaderMaterial({
    uniforms: { c: { value: new Color(0x86b4ff) } },
    vertexShader: 'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform vec3 c;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-max(dot(n,v),0.),3.4);gl_FragColor=vec4(c,f*.42);}',
    side: FrontSide, blending: AdditiveBlending, transparent: true, depthWrite: false
  }));
  rig.add(rimSh);

  /* Armillary rings — polished brass with real reflections */
  const clip = new Plane(new Vector3(0, 0, -1), 0);
  const brass = new MeshStandardMaterial({ color: 0xdcc38c, metalness: 1, roughness: 0.28, envMapIntensity: 0.85, clippingPlanes: [clip] });
  const brassDim = new MeshStandardMaterial({ color: 0xc2ab7c, metalness: 1, roughness: 0.36, envMapIntensity: 0.7, clippingPlanes: [clip] });
  const rings = new Group(); rig.add(rings);
  const mkRing = (rad, tube, mat, rx, rz) => {
    const holder = new Group(); holder.rotation.set(rx, 0, rz);
    const spin = new Group(); holder.add(spin);
    const ring = new Mesh(new TorusGeometry(rad, tube, 16, 220), mat);
    ring.rotation.x = Math.PI / 2; spin.add(ring);
    rings.add(holder); return { holder, spin, rad };
  };
  const ecl = mkRing(1.3, 0.0075, brass, 23.4 * D2R, -12 * D2R);
  const mer = mkRing(1.18, 0.005, brassDim, 90 * D2R, 18 * D2R);
  const hor = mkRing(1.44, 0.005, brassDim, 76 * D2R, 9 * D2R);
  // graduations on the ecliptic ring
  const tickCount = 90;
  const ticks = new InstancedMesh(new BoxGeometry(0.003, 0.003, 1), brass, tickCount);
  for (let i = 0; i < tickCount; i++) {
    const a = i / tickCount * Math.PI * 2, L = i % 5 === 0 ? 0.06 : 0.028;
    dummy.position.set(Math.cos(a) * (1.3 + L / 2 + 0.006), 0, Math.sin(a) * (1.3 + L / 2 + 0.006));
    dummy.rotation.set(0, -a, 0); dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    // box's long axis is z; rotate so it points radially
    dummy.rotation.set(0, Math.PI / 2 - a, 0); dummy.scale.set(1, 1, L); dummy.updateMatrix();
    ticks.setMatrixAt(i, dummy.matrix);
  }
  ecl.spin.add(ticks);
  // glowing beads riding the rings
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,248,226,1)'); g.addColorStop(0.18, 'rgba(255,226,160,.7)'); g.addColorStop(0.5, 'rgba(255,210,140,.12)'); g.addColorStop(1, 'rgba(255,210,140,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
  })();
  const bead = (r, size) => {
    const b = new Group();
    b.add(new Mesh(new SphereGeometry(0.018, 20, 14), new MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffd892, emissiveIntensity: 1.4, metalness: 0.6, roughness: 0.2, clippingPlanes: [clip] })));
    const s = new Sprite(new SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: AdditiveBlending, clippingPlanes: [clip] }));
    s.scale.setScalar(size); b.add(s);
    b.position.set(r.rad, 0, 0); r.spin.add(b); return b;
  };
  bead(ecl, 0.28); bead(hor, 0.2);

  /* Star dust — a shell of motes for depth */
  const motes = [], mc = 520;
  for (let i = 0; i < mc; i++) {
    const v = new Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize().multiplyScalar(1.7 + Math.random() * 1.6);
    motes.push(v.x, v.y, v.z);
  }
  const mg = new BufferGeometry(); mg.setAttribute('position', new Float32BufferAttribute(motes, 3));
  const dust = new Points(mg, new PointsMaterial({ size: 0.018, map: glowTex, transparent: true, depthWrite: false, blending: AdditiveBlending, color: 0xcfd9ff, opacity: 0.6 }));
  rig.add(dust);

  /* Layout — keep the globe pinned to the portrait arch */
  let W = 1, H = 1; const tierRef = { v: 0 };
  const size = () => {
    const r = backC.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    const dpr = tierRef.v ? 1 : Math.min(devicePixelRatio || 1, W < 500 ? 2 : 1.75);
    for (const rr of [rb, rf]) { rr.setPixelRatio(dpr); rr.setSize(W, H, false); }
    camera.aspect = W / H;
    // globe radius = 0.54 × portrait width, portrait width = canvas width / 1.8
    const visW = 1 / (0.54 / 1.8), visH = visW / camera.aspect;
    camera.position.set(0, 0, visH / (2 * Math.tan(camera.fov * D2R / 2)));
    camera.updateProjectionMatrix();
    // globe centre sits at 42% of portrait height (canvas centre is 50%)
    rig.position.y = (0.5 - 0.42) * (visH / 1.8);
  };
  size();
  addEventListener('resize', size, { passive: true });

  let mx = 0, my = 0, tx = 0, ty = 0;
  stage.closest('section').addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; });
  stage.closest('section').addEventListener('pointerleave', () => { tx = 0; ty = 0; });

  const baseY = -100 * D2R;
  function frame(now) {
    const t = now / 1000;
    mx += (tx - mx) * 0.045; my += (ty - my) * 0.045;
    globe.rotation.y = baseY + Math.sin(t * 0.07) * 14 * D2R + mx * 0.5;
    globe.rotation.x = 0.06 + my * 0.25;
    rings.rotation.y = mx * 0.35; rings.rotation.x = my * 0.2;
    ecl.spin.rotation.y = t * 0.11;
    mer.holder.rotation.y = 0.5 + t * 0.03;
    hor.spin.rotation.y = -t * 0.07;
    dust.rotation.y = t * 0.012; dust.rotation.x = t * 0.004;
    arcMats.forEach(m => { m.uniforms.t.value = t; });
    pulses.forEach((p, i) => { const k = (t * 0.55 + i * 0.5) % 1; p.scale.setScalar(1 + k * 3.2); p.material.opacity = (1 - k) * 0.85; });

    // back pass: everything, rings only where they are behind the globe centre plane
    clip.normal.set(0, 0, -1); clip.constant = 0;
    scene.environment = envB;
    globe.visible = atmo.visible = rimSh.visible = dust.visible = true;
    rb.render(scene, camera);
    // front pass: only the near half of the rings, drawn over the portrait
    clip.normal.set(0, 0, 1); clip.constant = 0;
    scene.environment = envF;
    globe.visible = atmo.visible = rimSh.visible = dust.visible = false;
    rf.render(scene, camera);
    globe.visible = atmo.visible = rimSh.visible = dust.visible = true;
  }

  // no GPU (software GL) → one still frame; slow GPU → drop resolution, then frame rate
  let soft = false;
  try {
    const gl = rb.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
    soft = /swiftshader|llvmpipe|software|basic render/i.test(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '');
  } catch (e) {}
  let raf = 0, running = false, visible = true, last = 0, ema = 16, n = 0, tier = 0, skip = false;
  const loop = now => {
    raf = requestAnimationFrame(loop);
    if (tier === 2 && (skip = !skip)) return;
    if (last) { ema = ema * 0.92 + (now - last) * 0.08; n++; }
    last = now;
    if (n > 60 && tier === 0 && ema > 30) { tier = 1; n = 0; tierRef.v = 1; size(); }
    else if (n > 60 && tier === 1 && ema > 30) { tier = 2; n = 0; }
    frame(now);
  };
  const start = () => { if (!running && visible && !document.hidden) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  frame(performance.now());
  requestAnimationFrame(() => stage.classList.add('orb-on'));
  if (reduce || soft) { [200, 700, 1500].forEach(d => setTimeout(() => frame(9000), d)); addEventListener('resize', () => frame(9000)); return; }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(stage);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  start();
}
