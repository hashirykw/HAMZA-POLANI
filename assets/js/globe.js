/* Armillary globe — a brass-and-gold globe with Pakistan picked out in copper,
   class routes arcing out of Karachi to the cities Sir Hamza teaches, and three
   armillary rings orbiting the portrait arch. Rings pass behind the arch on one
   canvas and in front of it on another, so the 3D reads for real.
   Pure Canvas 2D, no library. Built by Nexlyr Solutions. */
(() => {
  'use strict';
  const stage = document.querySelector('[data-armillary]');
  if (!stage) return;
  const back = stage.querySelector('.orb--back');
  const front = stage.querySelector('.orb--front');
  if (!back || !front) return;
  const bx = back.getContext('2d'), fx = front.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D2R = Math.PI / 180;

  // Pakistan — simplified outline (lon, lat)
  const PK = [[61.6,25.2],[63.5,25.2],[64.6,25.25],[66.2,25.45],[66.7,24.9],[67.4,24.05],[68.2,23.7],[68.8,24.3],[69.6,24.3],[70.6,25.7],[70.1,26.6],[70.9,27.8],[72.3,28.1],[73.4,29.9],[74.0,30.4],[74.6,31.1],[74.4,32.0],[74.7,32.5],[74.2,33.2],[73.9,34.4],[74.4,35.0],[75.6,35.2],[77.0,35.5],[77.8,35.6],[76.9,36.2],[75.9,36.6],[74.6,37.0],[73.6,36.9],[72.5,36.8],[71.3,36.4],[71.2,35.6],[71.6,35.0],[71.1,34.4],[70.0,34.0],[69.9,33.3],[69.3,32.9],[69.3,31.9],[68.0,31.6],[67.7,31.3],[66.7,31.2],[66.3,30.0],[65.0,29.5],[64.2,29.5],[62.6,29.4],[60.9,29.8],[61.8,28.6],[62.8,27.3],[63.3,26.7],[62.3,26.4],[61.8,26.2]];
  const KHI = [67.0, 24.86];
  const CITIES = [[74.35,31.55],[73.05,33.68],[71.47,30.2],[73.08,31.42],[71.58,34.0],[67.0,30.18],[68.37,25.4],[68.86,27.7]];

  const unit = (lon, lat) => {
    const l = lon * D2R, p = lat * D2R;
    return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
  };
  const slerp = (a, b, t) => {
    const d = Math.min(1, Math.max(-1, a[0]*b[0]+a[1]*b[1]+a[2]*b[2]));
    const om = Math.acos(d), s = Math.sin(om) || 1;
    const k1 = Math.sin((1 - t) * om) / s, k2 = Math.sin(t * om) / s;
    return [a[0]*k1+b[0]*k2, a[1]*k1+b[1]*k2, a[2]*k1+b[2]*k2];
  };
  const pkU = PK.map(p => unit(p[0], p[1]));
  const khiU = unit(KHI[0], KHI[1]);
  const arcs = CITIES.map(c => {
    const e = unit(c[0], c[1]), pts = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28, v = slerp(khiU, e, t), lift = 1 + Math.sin(Math.PI * t) * 0.09;
      pts.push([v[0]*lift, v[1]*lift, v[2]*lift]);
    }
    return { pts, end: e, off: Math.random() };
  });
  // graticule
  const grat = [];
  for (let lon = 0; lon < 180; lon += 15) {
    const ring = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; ring.push([Math.cos(a) * Math.sin(lon*D2R), Math.sin(a), Math.cos(a) * Math.cos(lon*D2R)]); }
    grat.push(ring);
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const ring = [], y = Math.sin(lat*D2R), rr = Math.cos(lat*D2R);
    for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; ring.push([rr * Math.sin(a), y, rr * Math.cos(a)]); }
    grat.push(ring);
  }

  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 0, faceX = 0, faceY = 0, faceR = 0;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = back.getBoundingClientRect();
    W = r.width; H = r.height;
    for (const c of [back, front]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    bx.setTransform(dpr, 0, 0, dpr, 0, 0); fx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // canvas spans portrait inset:-25%  → portrait occupies the middle 1/1.5
    const pw = W / 1.5, ph = H / 1.5, px = W / 2 - pw / 2, py = H / 2 - ph / 2;
    cx = px + pw * 0.5; cy = py + ph * 0.42;
    R = pw * 0.7;
    faceX = cx; faceY = py + ph * 0.5; faceR = pw * 0.36;
  };

  // view state
  let yaw = 0, pitch = 0, mxT = 0, myT = 0, mx = 0, my = 0;
  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    mxT = (e.clientX - r.left) / r.width - 0.5;
    myT = (e.clientY - r.top) / r.height - 0.5;
  });
  stage.addEventListener('pointerleave', () => { mxT = 0; myT = 0; });

  // rotate a unit-sphere point into view space (globe frame)
  const view = (v, lon0, tilt) => {
    const cl = Math.cos(-lon0), sl = Math.sin(-lon0);
    let x = v[0] * cl + v[2] * sl, z = -v[0] * sl + v[2] * cl, y = v[1];
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const y2 = y * ct - z * st, z2 = y * st + z * ct;
    return [x, y2, z2];
  };
  const CAM = 4.2;
  const proj = (p, out) => {
    const s = CAM / (CAM - p[2]);
    out[0] = cx + p[0] * R * s; out[1] = cy - p[1] * R * s; out[2] = p[2];
    return out;
  };
  const GOLD = '224,194,126', HI = '247,231,184', COPPER = '214,120,62';
  const tmpA = [0,0,0], tmpB = [0,0,0];

  // generic 3D ring in its own frame: rotations (rx, ry, rz) applied in order
  const ringPoint = (a, rad, rx, ry, rz) => {
    let x = Math.cos(a) * rad, y = 0, z = Math.sin(a) * rad;
    let c = Math.cos(rx), s = Math.sin(rx); let y1 = y * c - z * s, z1 = y * s + z * c; y = y1; z = z1;
    c = Math.cos(ry); s = Math.sin(ry); let x1 = x * c + z * s; z1 = -x * s + z * c; x = x1; z = z1;
    c = Math.cos(rz); s = Math.sin(rz); x1 = x * c - y * s; y1 = x * s + y * c; x = x1; y = y1;
    return [x, y, z];
  };
  const faceFade = (x, y) => {
    const d = Math.hypot((x - faceX) * 1.05, (y - faceY) * 0.8);
    return Math.min(1, Math.max(0, (d - faceR * 0.55) / (faceR * 0.75)));
  };

  function drawRing(t, rad, rx, ry, rz, spin, opts) {
    const N = 180, pts = [];
    for (let i = 0; i <= N; i++) {
      const p = ringPoint(i / N * Math.PI * 2 + spin, rad, rx, ry + yaw * 0.6, rz);
      p[0] += 0; pts.push(proj([p[0], p[1] + pitch * 0.15, p[2]], [0,0,0]));
    }
    for (let i = 0; i < N; i++) {
      const a = pts[i], b = pts[i + 1], z = (a[2] + b[2]) / 2;
      const isFront = z > 0;
      const ctx = isFront ? fx : bx;
      let al = isFront ? opts.front : opts.back;
      if (isFront) al *= faceFade((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      if (al < 0.01) continue;
      ctx.strokeStyle = `rgba(${GOLD},${al})`;
      ctx.lineWidth = opts.w * (CAM / (CAM - z));
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      if (opts.ticks && i % opts.ticks === 0) {
        const nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1, L = (i % (opts.ticks * 5) === 0 ? 9 : 4.5) * (CAM / (CAM - z));
        ctx.strokeStyle = `rgba(${GOLD},${al * 0.9})`; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + nx / l * L, a[1] + ny / l * L); ctx.stroke();
      }
    }
    if (opts.bead) {
      const p = proj(ringPoint(opts.bead * t + 1.3 + spin * 0, rad, rx, ry + yaw * 0.6, rz), [0,0,0]);
      const ctx = p[2] > 0 ? fx : bx, s = CAM / (CAM - p[2]);
      let al = p[2] > 0 ? faceFade(p[0], p[1]) : 0.45;
      if (al > 0.02) {
        const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 14 * s);
        g.addColorStop(0, `rgba(${HI},${0.9 * al})`); g.addColorStop(0.25, `rgba(${GOLD},${0.45 * al})`); g.addColorStop(1, `rgba(${GOLD},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], 14 * s, 0, 7); ctx.fill();
        ctx.fillStyle = `rgba(${HI},${al})`; ctx.beginPath(); ctx.arc(p[0], p[1], 2.6 * s, 0, 7); ctx.fill();
      }
    }
  }

  function frame(now) {
    const t = now / 1000;
    mx += (mxT - mx) * 0.05; my += (myT - my) * 0.05;
    yaw = mx * 0.5; pitch = my * 0.35;
    bx.clearRect(0, 0, W, H); fx.clearRect(0, 0, W, H);

    // atmosphere + rim
    const atm = bx.createRadialGradient(cx, cy, R * 0.86, cx, cy, R * 1.22);
    atm.addColorStop(0, `rgba(${GOLD},0.16)`); atm.addColorStop(0.35, `rgba(${GOLD},0.05)`); atm.addColorStop(1, `rgba(${GOLD},0)`);
    bx.fillStyle = atm; bx.beginPath(); bx.arc(cx, cy, R * 1.22, 0, 7); bx.fill();
    const body = bx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    body.addColorStop(0, 'rgba(70,50,28,0.55)'); body.addColorStop(0.7, 'rgba(26,18,10,0.6)'); body.addColorStop(1, 'rgba(12,8,5,0.7)');
    bx.fillStyle = body; bx.beginPath(); bx.arc(cx, cy, R * (CAM / (CAM - 0)) * 1.0, 0, 7); bx.fill();
    bx.strokeStyle = `rgba(${GOLD},0.38)`; bx.lineWidth = 1; bx.beginPath(); bx.arc(cx, cy, R * 1.0, 0, 7); bx.stroke();

    const lon0 = (96 + Math.sin(t * 0.08) * 12) * D2R + yaw;
    const tilt = (6 + pitch * 18) * D2R;

    // graticule — back faint, front brighter (both on back canvas, behind arch)
    const B = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    for (const ring of grat) {
      let px = 0, py = 0, pz = 0;
      for (let i = 0; i < ring.length; i++) {
        const p = proj(view(ring[i], lon0, tilt), tmpA);
        if (i) {
          const z = (p[2] + pz) / 2, k = z <= 0 ? 0 : z < 0.35 ? 1 : z < 0.7 ? 2 : 3;
          B[k].moveTo(px, py); B[k].lineTo(p[0], p[1]);
        }
        px = p[0]; py = p[1]; pz = p[2];
      }
    }
    [[0.05, 0.6], [0.16, 0.8], [0.24, 0.9], [0.32, 1]].forEach(([a, w], k) => {
      bx.strokeStyle = `rgba(${GOLD},${a})`; bx.lineWidth = w; bx.stroke(B[k]);
    });
    // equator emphasis
    // Pakistan
    const pk = pkU.map(u => proj(view(u, lon0, tilt), [0,0,0]));
    const zAvg = pk.reduce((s, p) => s + p[2], 0) / pk.length;
    if (zAvg > -0.15) {
      const vis = Math.min(1, (zAvg + 0.15) / 0.5);
      bx.beginPath(); pk.forEach((p, i) => i ? bx.lineTo(p[0], p[1]) : bx.moveTo(p[0], p[1])); bx.closePath();
      const pg = bx.createLinearGradient(pk[47][0], pk[47][1], pk[24][0], pk[24][1]);
      pg.addColorStop(0, `rgba(${COPPER},${0.75 * vis})`); pg.addColorStop(1, `rgba(${GOLD},${0.55 * vis})`);
      bx.fillStyle = pg; bx.shadowColor = `rgba(${COPPER},${vis})`; bx.shadowBlur = 26; bx.fill();
      bx.shadowBlur = 0;
      bx.strokeStyle = `rgba(${HI},${0.95 * vis})`; bx.lineWidth = 1.3; bx.stroke();
      // cartographer's label
      let lx = 0, ly = 1e9; for (const p of pk) { if (p[1] < ly) { ly = p[1]; lx = p[0]; } }
      bx.font = '700 10px Manrope, Arial, sans-serif';
      if ('letterSpacing' in bx) bx.letterSpacing = '3px';
      bx.fillStyle = `rgba(${HI},${0.9 * vis})`; bx.textAlign = 'center';
      bx.fillText('PAKISTAN', lx - 4, ly - 16);
      bx.strokeStyle = `rgba(${HI},${0.45 * vis})`; bx.lineWidth = 0.8;
      bx.beginPath(); bx.moveTo(lx - 4, ly - 11); bx.lineTo(lx - 4, ly - 3); bx.stroke();
      // class routes from Karachi
      const k = proj(view(khiU, lon0, tilt), [0,0,0]);
      for (const a of arcs) {
        const P = a.pts.map(u => proj(view(u, lon0, tilt), [0,0,0]));
        bx.strokeStyle = `rgba(${HI},${0.42 * vis})`; bx.lineWidth = 0.9;
        bx.beginPath(); P.forEach((p, i) => i ? bx.lineTo(p[0], p[1]) : bx.moveTo(p[0], p[1])); bx.stroke();
        const ph = ((t * 0.32 + a.off) % 1), idx = Math.floor(ph * (P.length - 1)), q = P[idx];
        const g = bx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 6);
        g.addColorStop(0, `rgba(${HI},${vis})`); g.addColorStop(1, `rgba(${HI},0)`);
        bx.fillStyle = g; bx.beginPath(); bx.arc(q[0], q[1], 6, 0, 7); bx.fill();
        const e = P[P.length - 1];
        bx.fillStyle = `rgba(${HI},${0.85 * vis})`; bx.beginPath(); bx.arc(e[0], e[1], 1.7, 0, 7); bx.fill();
      }
      const pulse = (t * 0.6) % 1;
      bx.strokeStyle = `rgba(${HI},${(1 - pulse) * 0.8 * vis})`; bx.lineWidth = 1;
      bx.beginPath(); bx.arc(k[0], k[1], 3 + pulse * 16, 0, 7); bx.stroke();
      bx.fillStyle = `rgba(${HI},${vis})`; bx.beginPath(); bx.arc(k[0], k[1], 3, 0, 7); bx.fill();
    }

    // armillary rings
    drawRing(t, 1.3, 23.4 * D2R, t * 0.05, -14 * D2R, t * 0.12, { back: 0.3, front: 0.75, w: 1.3, ticks: 3, bead: 0.22 });
    drawRing(t, 1.16, 90 * D2R, 28 * D2R + t * 0.035, 8 * D2R, 0, { back: 0.2, front: 0.55, w: 0.9 });
    drawRing(t, 1.5, 78 * D2R, -t * 0.03, 10 * D2R, -t * 0.08, { back: 0.16, front: 0.5, w: 0.8, ticks: 6, bead: -0.15 });
  }

  size();
  let raf = 0, visible = true, running = false;
  const loop = now => { raf = requestAnimationFrame(loop); frame(now); };
  const start = () => { if (!running && visible && !document.hidden) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  addEventListener('resize', () => { size(); if (reduce || !running) frame(performance.now()); }, { passive: true });
  if (reduce) { frame(9000); stage.classList.add('orb-on'); return; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(stage);
  }
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  frame(performance.now());
  start();
  requestAnimationFrame(() => stage.classList.add('orb-on'));
})();
