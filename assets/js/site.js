/* Sir Hamza Ali Polani · site behaviour (no libraries) */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const D = window.HMA || {};
const WA = '923312364114';
const waLink = (m = 'Assalam o Alaikum Sir Hamza! I want to know more about your Pakistan Studies classes.') => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
const go = sel => { const el = typeof sel === 'string' ? $(sel) : sel; if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); };

$('#yr').textContent = new Date().getFullYear();

/* ---------- segmented controls ---------- */
function seg(el, cb) {
  if (!el) return;
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', el).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    cb && cb(b.dataset.v, b);
  });
}
const segVal = el => { const b = $('button[aria-pressed="true"]', el); return b ? b.dataset.v : ''; };

/* ---------- mega menu ---------- */
const Menu = (() => {
  const body = document.body, btn = $('#menuBtn'), menu = $('#menu'), scrim = $('#menuScrim'), more = $('#moreBtn');
  let last = null;
  const isOpen = () => body.classList.contains('menu-open');
  function open() {
    last = document.activeElement; body.classList.add('menu-open'); menu.setAttribute('aria-hidden', 'false');
    [btn, more].forEach(b => b && b.setAttribute('aria-expanded', 'true'));
    const here = ($('.top-nav a[aria-current="true"]') || {}).hash;
    $$('.mi', menu).forEach(a => a.classList.toggle('here', a.hash === here));
    setTimeout(() => { const f = $('.mi', menu); f && f.focus({ preventScroll: true }); }, 380);
  }
  function close(focus = true) {
    if (!isOpen()) return; body.classList.remove('menu-open'); menu.setAttribute('aria-hidden', 'true');
    [btn, more].forEach(b => b && b.setAttribute('aria-expanded', 'false'));
    if (focus && last && last.focus) last.focus({ preventScroll: true });
  }
  btn.addEventListener('click', () => isOpen() ? close() : open());
  more && more.addEventListener('click', () => isOpen() ? close() : open());
  scrim.addEventListener('click', () => close());
  menu.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); close(false); setTimeout(() => go(a.getAttribute('href')), 260); } });
  addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { const f = [btn, ...$$('a,button', menu)].filter(x => x.offsetParent !== null); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  });
  return { close };
})();

/* ---------- top bar, section tracking, mobile CTA ---------- */
(() => {
  const top = $('#top'), mcta = $('#mCta'), hero = $('#home'); let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    top.classList.toggle('solid', y > 30);
    top.classList.toggle('hide', y > 500 && y > lastY + 4 && !document.body.classList.contains('menu-open'));
    if (y < lastY - 4) top.classList.remove('hide');
    lastY = y;
  }, { passive: true });
  const nearForm = new Set();
  const mio = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? nearForm.add(e.target) : nearForm.delete(e.target); const heroOut = !nearForm.has(hero); mcta && mcta.classList.toggle('show', heroOut && !nearForm.has($('#contact'))); }), { threshold: 0 });
  [hero, $('#contact')].forEach(el => el && mio.observe(el));
  const links = $$('.top-nav a[href^="#"]');
  const map = { about: 'courses', timeline: 'courses', verge: 'portal', life: 'vault', faq: 'vault' };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const id = map[e.target.id] || e.target.id;
    links.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + id)));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section[id]').forEach(el => io.observe(el));
})();

/* ---------- 3D tilt (fine pointers only) ---------- */
(() => {
  if (reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  $$('[data-tilt]').forEach(el => {
    const max = el.classList.contains('plate-map') ? 9 : 6;
    let raf = 0;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { el.classList.add('tilting'); el.style.setProperty('--ry', (x * max * 2).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * max * 2).toFixed(2) + 'deg'); });
    });
    el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.classList.remove('tilting'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });
})();

/* ---------- reveals + counters ---------- */
const revIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv-img').forEach(el => revIO.observe(el));
const cntIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || reduced) return; cntIO.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, t0 = performance.now();
  const tick = now => { const p = clamp((now - t0) / 1500, 0, 1), v = Math.round(to * (1 - Math.pow(1 - p, 4))); el.textContent = v.toLocaleString('en-US'); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), { threshold: .6 });
$$('[data-count]').forEach(el => cntIO.observe(el));

/* ---------- date marquee (scroll-linked speed) ---------- */
(() => {
  const m = $('#marquee'); if (!m) return;
  const items = [['1707', 'Death of Aurangzeb'], ['1857', 'War of Independence'], ['1906', 'Muslim League, Dhaka'], ['1916', 'Lucknow Pact'], ['1930', 'Allahabad Address'], ['1940', 'Lahore Resolution'], ['1947', 'Independence'], ['1960', 'Indus Waters Treaty'], ['1973', 'The Constitution']];
  const one = items.map(([y, t]) => `<span><em>${y}</em>${esc(t)}<svg viewBox="0 0 24 24"><use href="#i-star"/></svg></span>`).join('');
  m.innerHTML = one + one;
  if (reduced) return;
  let x = 0, w = 0, boost = 0, last = scrollY, vis = true;
  const measure = () => { w = m.scrollWidth / 2; }; measure(); addEventListener('resize', measure);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(m);
  addEventListener('scroll', () => { boost = Math.min(8, Math.abs(scrollY - last) * .25); last = scrollY; }, { passive: true });
  const loop = () => { if (vis) { x -= .6 + boost; boost *= .92; if (-x >= w) x += w; m.style.transform = `translate3d(${x}px,0,0)`; } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();

/* ---------- lightbox ---------- */
const Lbx = (() => {
  const el = $('#lbx'), img = $('#lbxImg'), cap = $('#lbxC'); let list = [], i = 0, last = null;
  const show = () => { img.src = list[i].src; img.alt = list[i].alt; cap.textContent = `${list[i].alt} · ${i + 1} / ${list.length}`; };
  const open = (l, k) => { list = l; i = k; last = document.activeElement; show(); el.classList.add('open'); $('#lbxX').focus({ preventScroll: true }); };
  const close = () => { el.classList.remove('open'); last && last.focus && last.focus({ preventScroll: true }); };
  const step = d => { i = (i + d + list.length) % list.length; show(); };
  $('#lbxX').onclick = close; $('#lbxP').onclick = () => step(-1); $('#lbxN').onclick = () => step(1);
  el.addEventListener('click', e => { if (e.target === el) close(); });
  addEventListener('keydown', e => { if (!el.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  let sx = 0; el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); });
  return { open };
})();

/* ---------- battle plates → full plan in the lightbox ---------- */
(() => {
  const plates = $$('#plates .plate');
  const list = plates.map(p => ({ src: `assets/img/battles/${['plassey', 'panipat', 'delhi', 'chawinda'][+p.dataset.k]}-full.webp`, alt: `${$('.h3', p).textContent}, ${$('.yr', p).textContent} · schematic plan` }));
  plates.forEach((p, k) => $('.plate-map', p).addEventListener('click', () => Lbx.open(list, k)));
})();

/* ---------- atlas (Paper 2 layers) ---------- */
(() => {
  const map = $('#atlasMap'); if (!map) return;
  const L0 = 60.7, L1 = 77.95, B0 = 23.55, B1 = 37.15;
  const X = lo => ((lo - L0) / (L1 - L0) * 100).toFixed(2) + '%', Y = la => ((B1 - la) / (B1 - B0) * 100).toFixed(2) + '%';
  const LAYERS = {
    water: ['Rivers & dams', 'The Indus and its tributaries carry the water for most of Pakistan’s farming. The 1960 Indus Waters Treaty gave Pakistan the western rivers and led to the big storage dams.', [
      ['Tarbela Dam', 34.09, 72.69, 'Indus', 'On the Indus in Khyber Pakhtunkhwa: the largest earth-filled dam in the world, completed in 1976 under the Indus Basin works.'],
      ['Mangla Dam', 33.14, 73.64, 'Jhelum', 'On the Jhelum in Azad Kashmir, completed in 1967: storage for irrigation and hydro-electric power.'],
      ['Warsak Dam', 34.16, 71.36, 'Kabul River', 'On the Kabul River near Peshawar, completed in 1960: hydro-electricity and irrigation for the Peshawar valley.'],
      ['Sukkur Barrage', 27.68, 68.85, 'Indus', 'Opened in 1932: one of the largest irrigation systems in the world, feeding canals across Sindh.'],
      ['Panjnad', 29.35, 71.0, 'confluence', 'Where the Jhelum, Chenab, Ravi and Sutlej, already joined, meet before flowing into the Indus.'],
    ]],
    min: ['Minerals & energy', 'Paper 2 asks where resources are found, how they are used and what holds their development back.', [
      ['Sui gas field', 28.64, 69.18, 'natural gas', 'Discovered in 1952 in Balochistan; Sui gas became the household name for piped natural gas across Pakistan.'],
      ['Thar coalfield', 24.75, 70.4, 'lignite', 'One of the world’s largest lignite reserves, in the Thar desert of Sindh, now mined for power stations.'],
      ['Khewra Salt Mine', 32.65, 73.01, 'rock salt', 'In the Salt Range: one of the oldest and largest salt mines in the world.'],
      ['Saindak', 29.27, 61.58, 'copper, gold', 'Copper and gold mining in the Chagai district of Balochistan.'],
      ['Reko Diq', 29.11, 62.07, 'copper, gold', 'Among the largest undeveloped copper and gold deposits in the world, also in Chagai.'],
    ]],
    city: ['Cities & ports', 'Where people live and how goods move: population, industry, trade and transport questions all come back to these places.', [
      ['Karachi', 24.86, 67.01, 'main port', 'Pakistan’s largest city and main seaport, and the first capital after 1947.'],
      ['Gwadar', 25.13, 62.32, 'deep-sea port', 'A deep-sea port on the Makran coast, central to the China–Pakistan Economic Corridor.'],
      ['Lahore', 31.55, 74.34, 'Punjab', 'Capital of Punjab, where the Lahore Resolution was passed on 23 March 1940.'],
      ['Islamabad', 33.68, 73.05, 'capital', 'The planned capital, built in the 1960s below the Margalla Hills.'],
      ['Faisalabad', 31.42, 73.08, 'textiles', 'The centre of Pakistan’s textile industry.'],
      ['Quetta', 30.18, 67.0, 'Balochistan', 'Capital of Balochistan, near the Bolan Pass.'],
    ]],
    peak: ['Peaks & passes', 'The northern mountains hold the highest peaks and glaciers; the passes in the west have carried trade and armies for centuries.', [
      ['K2', 35.88, 76.51, '8,611 m', 'The second-highest mountain in the world, in the Karakoram on the border with China.'],
      ['Nanga Parbat', 35.24, 74.59, '8,126 m', 'The western anchor of the Himalayas, above the Indus gorge.'],
      ['Tirich Mir', 36.25, 71.84, '7,708 m', 'The highest peak of the Hindu Kush, in Chitral.'],
      ['Khunjerab Pass', 36.85, 75.43, '4,693 m', 'The border crossing to China on the Karakoram Highway.'],
      ['Khyber Pass', 34.08, 71.1, 'to Afghanistan', 'The historic route between Peshawar and Afghanistan.'],
      ['Bolan Pass', 29.75, 67.55, 'to Quetta', 'The route from the Indus plain up to Quetta and the Balochistan plateau.'],
    ]],
  };
  const dots = $('#atlasDots'), K = $('#acK'), T = $('#acT'), Dd = $('#acD'), list = $('#acList');
  let layer = 'water';
  function pick(i) {
    const [name, , , tag, text] = LAYERS[layer][2][i];
    T.textContent = name; Dd.textContent = text;
    $$('.dot', dots).forEach((d, k) => d.setAttribute('aria-pressed', String(k === i)));
    $$('button', list).forEach((d, k) => d.setAttribute('aria-pressed', String(k === i)));
  }
  function draw() {
    const [title, intro, items] = LAYERS[layer];
    K.textContent = title; T.textContent = 'Choose a marker'; Dd.textContent = intro;
    dots.innerHTML = items.map(([n, la, lo, tag], i) => `<button class="dot" type="button" style="--x:${X(lo)};--y:${Y(la)};--i:${i}" aria-pressed="false" aria-label="${esc(n)}, ${esc(tag)}"><span>${esc(n)}</span></button>`).join('');
    list.innerHTML = items.map(([n, , , tag]) => `<li><button type="button" aria-pressed="false">${esc(n)}<small>${esc(tag)}</small></button></li>`).join('');
  }
  dots.addEventListener('click', e => { const b = e.target.closest('.dot'); if (b) pick($$('.dot', dots).indexOf(b)); });
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick($$('button', list).indexOf(b)); });
  seg($('#atlasLayer'), v => { layer = v; draw(); });
  draw();
})();

/* ---------- results ---------- */
(() => {
  const grid = $('#resGrid'), more = $('#resMore'), count = $('#resCount'), R = D.RESULTS || [];
  let year = 'all', all = false;
  function draw() {
    const list = R.filter(r => year === 'all' || r.y === +year);
    const shown = all || year !== 'all' ? list : list.slice(0, 8);
    grid.innerHTML = shown.map((r, k) => `<button class="rs" type="button" data-k="${k}" data-tag="${r.y} · ${esc(r.g)}"><img src="assets/img/results/${r.f}-sm.webp" alt="Result sheet ${r.y}, ${esc(r.g)} grades" loading="lazy" width="360" height="360"></button>`).join('');
    more.hidden = all || year !== 'all' || list.length <= 8;
    count.textContent = `${list.length} sheet${list.length > 1 ? 's' : ''}`;
    grid._list = list.map(r => ({ src: `assets/img/results/${r.f}.webp`, alt: `Result sheet ${r.y} · ${r.g} grades` }));
  }
  grid.addEventListener('click', e => { const b = e.target.closest('.rs'); if (b) Lbx.open(grid._list, +b.dataset.k); });
  seg($('#segRes'), v => { year = v; draw(); });
  more.addEventListener('click', () => { all = true; draw(); });
  draw();
})();

/* ---------- reviews ---------- */
(() => {
  const R = D.REVIEWS || [], track = $('#rvTrack'), idx = $('#rvIdx');
  const ini = n => n.split(/\s+/).filter(w => /^[A-Z]/.test(w)).map(w => w[0]).join('').slice(0, 2);
  track.innerHTML = R.map(([n, t]) => `<article class="rv"><q>${esc(t)}</q><div class="who"><span>${ini(n)}</span><div><b>${esc(n)}</b><small>O Level student</small></div></div></article>`).join('');
  const cur = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
  const to = k => track.scrollTo({ left: clamp(k, 0, R.length - 1) * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
  $('#rvPrev').onclick = () => to(cur() - 1); $('#rvNext').onclick = () => to(cur() + 1);
  track.addEventListener('scroll', () => { idx.textContent = String(cur() + 1).padStart(2, '0') + ' / ' + String(R.length).padStart(2, '0'); }, { passive: true });
  let auto = setInterval(() => { if (document.hidden) return; cur() >= R.length - 1 ? to(0) : to(cur() + 1); }, 7000);
  ['pointerdown', 'wheel', 'touchstart'].forEach(t => track.addEventListener(t, () => clearInterval(auto), { passive: true }));
  const bars = $('#bars'); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { bars.classList.add('in'); o.disconnect(); } }, { threshold: .4 }).observe(bars);
})();

/* ---------- life gallery ---------- */
(() => {
  const items = Array.from({ length: 24 }, (_, k) => { const n = String(k + 1).padStart(2, '0'); return { sm: `assets/img/gallery/life-${n}-sm.webp`, src: `assets/img/gallery/life-${n}.webp`, alt: `Life with Sir Hamza · moment ${k + 1}` }; });
  const row = (l, off) => l.concat(l).map((it, k) => `<button type="button" data-k="${(k % l.length) + off}" aria-label="Open photo ${(k % l.length) + off + 1}"${k >= l.length ? ' tabindex="-1" aria-hidden="true"' : ''}><img src="${it.sm}" alt="" loading="lazy" width="300" height="300"></button>`).join('');
  $('#lifeA').innerHTML = row(items.slice(0, 12), 0); $('#lifeB').innerHTML = row(items.slice(12), 12);
  $('.life').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) Lbx.open(items, +b.dataset.k); });
})();

/* ---------- PST lab ---------- */
const tabs = $$('.lab-tab'), inited = {}, INIT = {};
function openTab(t) {
  tabs.forEach(x => x.setAttribute('aria-selected', String(x === t)));
  $$('.panel').forEach(p => p.classList.toggle('active', p.id === t.getAttribute('aria-controls')));
  const id = t.getAttribute('aria-controls'); if (!inited[id]) { inited[id] = true; INIT[id] && INIT[id](); }
}
tabs.forEach(t => t.addEventListener('click', () => openTab(t)));
$('.lab-tabs').addEventListener('keydown', e => {
  if (!/Arrow(Left|Right)/.test(e.key)) return;
  const i = tabs.indexOf(document.activeElement); if (i < 0) return;
  const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); openTab(n);
});

INIT['p-time'] = () => {
  const E = D.EVENTS || [], pair = $('#tlPair'), msg = $('#tlMsg');
  let era = 'all', streak = 0, best = +(ls.get('hmaBest') || 0), ok = 0, n = 0, cur = null, done = false;
  $('#tlBest').textContent = best;
  const pool = () => E.filter(([y]) => era === 'all' || (era === 'pre' ? y < 1947 : y >= 1947));
  function next() {
    const P = pool(); let a, b;
    do { a = P[Math.floor(Math.random() * P.length)]; b = P[Math.floor(Math.random() * P.length)]; } while (!a || !b || a[0] === b[0]);
    cur = [a, b]; done = false; msg.textContent = '';
    pair.innerHTML = `<button class="ev" type="button" data-i="0">${esc(a[1])}<span class="yr">${a[0]}</span></button><span class="tl-or">or</span><button class="ev" type="button" data-i="1">${esc(b[1])}<span class="yr">${b[0]}</span></button>`;
  }
  pair.addEventListener('click', e => {
    const b = e.target.closest('.ev'); if (!b || done) return; done = true; n++;
    const i = +b.dataset.i, first = cur[0][0] < cur[1][0] ? 0 : 1, right = i === first;
    $$('.ev', pair).forEach((x, k) => { x.classList.add('shown'); x.disabled = true; if (k === first) x.classList.add('right'); else if (k === i) x.classList.add('wrong'); });
    if (right) { ok++; streak++; if (streak > best) { best = streak; ls.set('hmaBest', best); } msg.textContent = `Correct. ${cur[first][1]} came first, in ${cur[first][0]}.`; }
    else { streak = 0; msg.textContent = `Not quite: ${cur[first][1]} (${cur[first][0]}) came before ${cur[1 - first][1]} (${cur[1 - first][0]}).`; }
    $('#tlStreak').textContent = streak; $('#tlBest').textContent = best; $('#tlScore').textContent = `${ok} / ${n}`;
  });
  seg($('#tlEra'), v => { era = v; next(); });
  $('#tlNext').addEventListener('click', next);
  next();
};
INIT['p-figs'] = () => {
  let deck = shuffle(D.FIGS || []), known = 0, i = 0;
  const fc = $('#fc'), F = $('#fcF'), B = $('#fcB');
  $('#fcCount').textContent = deck.length;
  function draw() {
    const [n, sub, pts] = deck[i % deck.length]; fc.classList.remove('flip');
    F.innerHTML = `<small>who was…</small><b>${esc(n)}</b><span class="lbl">tap to flip</span>`;
    B.innerHTML = `<b>${esc(n)}</b><span class="lbl">${esc(sub)}</span><ul>${pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
  }
  fc.addEventListener('click', () => fc.classList.toggle('flip'));
  $('#fcYes').onclick = () => { known = Math.min(deck.length, known + 1); $('#fcKnown').textContent = known; deck.splice(i % deck.length, 1)[0] && deck.push(deck.shift ? deck[0] : null); i++; draw(); };
  $('#fcNo').onclick = () => { const c = deck.splice(i % deck.length, 1)[0]; deck.splice(Math.min(deck.length, (i % deck.length) + 2), 0, c); draw(); };
  draw();
};
INIT['p-ab'] = () => {
  const Q = D.ABQ || {}, a = $('#abA'), g = $('#abGuide'); let t = '4';
  const tests = {
    date: s => /\b1[6-9]\d\d\b|\b20\d\d\b/.test(s), name: s => /\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)*\b/.test(s.slice(1)),
    facts: s => s.split(/[.;\n]/).filter(x => x.trim().length > 20).length >= 4, short: s => { const w = s.trim().split(/\s+/).length; return w > 30 && w < 160; },
    paras: s => s.split(/\n\s*\n/).filter(x => x.trim().length > 40).length >= 2, because: s => /\b(because|therefore|this meant|as a result|so that|which led)\b/i.test(s),
    judge: s => /\b(in conclusion|overall|i agree|i disagree|to a (large|great|limited) extent|most important)\b/i.test(s), other: s => /\b(however|on the other hand|also|another (reason|factor))\b/i.test(s),
  };
  function render() {
    const q = Q[t]; if (!q) return;
    $('#abQ').textContent = q.q; g.innerHTML = q.guide + `<ul class="checks" id="abChecks">${(q.checks || []).map(([k, l]) => `<li data-k="${k}">${esc(l)}</li>`).join('')}</ul>`; check();
  }
  function check() {
    const s = a.value; $('#abWords').textContent = `${s.trim() ? s.trim().split(/\s+/).length : 0} words`;
    $$('#abChecks li').forEach(li => { const f = tests[li.dataset.k]; li.classList.toggle('ok', !!(f && f(s))); });
  }
  a.addEventListener('input', check);
  seg($('#abType'), v => { t = v; render(); });
  $('#abSend').addEventListener('click', () => {
    $('#ckQ').value = Q[t].q; $('#ckA').value = a.value; $('#ckMax').value = t; $('#ckSyl').value = '2059-P1';
    go('#ckWork'); setTimeout(() => $('#ckA').focus({ preventScroll: true }), 600);
  });
  render();
};
INIT['p-geo'] = () => {
  let Qs = shuffle(D.GEO || []), i = 0, sc = 0, locked = false;
  function draw() {
    const [q, opts, x] = Qs[i % Qs.length]; locked = false;
    $('#gqN').textContent = `${(i % Qs.length) + 1} / ${Qs.length}`; $('#gqQ').textContent = q; $('#gqX').textContent = '';
    $('#gqO').innerHTML = shuffle(opts.map((o, k) => [o, k === 0])).map(([o, r]) => `<button type="button" data-r="${r ? 1 : 0}">${esc(o)}</button>`).join('');
    $('#gqO')._x = x;
  }
  $('#gqO').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || locked) return; locked = true;
    $$('#gqO button').forEach(x => { if (x.dataset.r === '1') x.classList.add('right'); });
    if (b.dataset.r === '1') { sc++; $('#gqX').textContent = 'Correct. ' + $('#gqO')._x; } else { b.classList.add('wrong'); $('#gqX').textContent = $('#gqO')._x; }
    $('#gqS').textContent = sc;
  });
  $('#gqNext').onclick = () => { i++; if (i % Qs.length === 0) { Qs = shuffle(Qs); sc = 0; $('#gqS').textContent = 0; } draw(); };
  draw();
};
INIT['p-cmd'] = () => {
  const box = $('#cw');
  box.innerHTML = (D.CW || []).map(([w, m, d, x], k) => `<button class="cw-i${k === 0 ? ' on' : ''}" type="button"><small>${esc(m)}</small><b>${esc(w)}</b><span>${esc(d.split('.')[0])}.</span><p>${esc(d)}<i>${esc(x)}</i></p></button>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('.cw-i'); if (b) $$('.cw-i', box).forEach(x => x.classList.toggle('on', x === b)); });
};
inited['p-time'] = true;
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { INIT['p-time'](); o.disconnect(); } }, { rootMargin: '300px' }).observe($('#lab'));

/* ---------- syllabus timeline: drag, buttons, progress ---------- */
(() => {
  const tr = $('#eraTrack'); if (!tr) return;
  const fill = $('#eraFill'), step = () => ($('.era', tr) || { offsetWidth: 320 }).offsetWidth + 16;
  const upd = () => { const m = tr.scrollWidth - tr.clientWidth; fill.style.transform = `scaleX(${m > 0 ? .12 + .88 * tr.scrollLeft / m : 1})`; };
  const eras = $$('.era', tr);
  const flow = () => { if (reduced) return; const c = innerWidth / 2; eras.forEach(el => { const r = el.getBoundingClientRect(); const d = clamp((r.left + r.width / 2 - c) / (innerWidth * .6), -1, 1); el.style.transform = `rotateY(${(-d * 26).toFixed(2)}deg) translateZ(${(-Math.abs(d) * 90).toFixed(1)}px)`; el.style.opacity = (1 - Math.abs(d) * .35).toFixed(3); }); };
  tr.addEventListener('scroll', () => { upd(); flow(); }, { passive: true }); upd(); flow(); addEventListener('resize', flow);
  $('#eraPrev').onclick = () => tr.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' });
  $('#eraNext').onclick = () => tr.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' });
  tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); $('#eraNext').click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); $('#eraPrev').click(); } });
  let down = false, sx = 0, sl = 0, moved = 0;
  tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = tr.scrollLeft; tr.classList.add('drag'); });
  addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; moved = Math.abs(d); tr.scrollLeft = sl - d; });
  addEventListener('pointerup', () => { if (!down) return; down = false; tr.classList.remove('drag'); });
  tr.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
})();

/* ---------- past papers ---------- */
(() => {
  const P = D.PAPERS || [], BASE = D.PAPERS_BASE || '';
  const years = [...new Set(P.map(p => p.y))].sort((a, b) => b - a);
  const ySel = $('#vYear'), sSeg = $('#vSess'), kSeg = $('#vKind'), out = $('#papers');
  let V = { y: years[0], s: '', k: 'all' };
  ySel.innerHTML = years.map(y => `<option>${y}</option>`).join('');
  const KIND = n => /^Question Paper|Specimen/i.test(n) ? 'qp' : /^Mark Scheme/i.test(n) ? 'ms' : /Insert/i.test(n) ? 'in' : /Examiner/i.test(n) ? 'er' : /Threshold/i.test(n) ? 'gt' : 'qp';
  const AB = { qp: 'QP', ms: 'MS', in: 'IN', er: 'ER', gt: 'GT' };
  const G = [['Question papers', ['qp']], ['Mark schemes', ['ms']], ['Inserts (sources & maps)', ['in']], ['Examiner report & grade thresholds', ['er', 'gt']]];
  function sessions() {
    const S = P.filter(p => p.y === +V.y).map(p => p.s);
    if (!S.includes(V.s)) V.s = S[0];
    sSeg.innerHTML = S.map(s => `<button type="button" data-v="${esc(s)}" aria-pressed="${s === V.s}">${esc(s.replace('/', ' / '))}</button>`).join('');
  }
  function render() {
    const p = P.find(x => x.y === +V.y && x.s === V.s); if (!p) { out.innerHTML = ''; return; }
    const files = p.f.map(([n, f]) => ({ n, f, k: KIND(n) })).filter(x => V.k === 'all' || x.k === V.k);
    out.innerHTML = G.map(([t, ks]) => { const l = files.filter(x => ks.includes(x.k)); return l.length ? `<div class="pgrp"><h4>${t}</h4><div>${l.map(x => `<a class="pf" href="${/^https?:/.test(x.f) ? x.f : BASE + x.f}" target="_blank" rel="noopener"><i class="${x.k}">${AB[x.k]}</i>${esc(x.n)}</a>`).join('')}</div></div>` : ''; }).join('') || '<p class="fine">Nothing of that type was published for this session.</p>';
  }
  ySel.addEventListener('change', () => { V.y = ySel.value; sessions(); render(); });
  sSeg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; V.s = b.dataset.v; $$('button', sSeg).forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(); });
  seg(kSeg, v => { V.k = v; render(); });
  sessions(); render();
  window.HMA_vaultJump = q => {
    const m = String(q).match(/([sw])\s*'?(\d{2})/i); if (!m) return;
    const y = 2000 + +m[2], s = m[1].toLowerCase() === 's' ? 'May/June' : 'Oct/Nov';
    if (!years.includes(y)) return; V.y = y; ySel.value = y; V.s = s; sessions(); render(); go('#vault');
  };
})();

/* ---------- contact form → WhatsApp ---------- */
(() => {
  const f = $('#joinForm'), out = $('#fMsgOut');
  const F = { name: $('#fName'), phone: $('#fPhone'), mode: $('#fMode'), course: $('#fCourse'), session: $('#fSession'), city: $('#fCity'), msg: $('#fMsg'), consent: $('#fConsent'), hp: $('#fWebsite') };
  seg($('#fRole'));
  $$('[data-course]').forEach(a => a.addEventListener('click', () => { F.course.value = a.dataset.course; }));
  const bad = (el, t) => { el.setAttribute('aria-invalid', 'true'); out.textContent = t; el.focus(); return false; };
  Object.values(F).forEach(el => el.addEventListener('input', () => el.removeAttribute('aria-invalid')));
  f.addEventListener('submit', e => {
    e.preventDefault(); out.textContent = ''; if (F.hp.value) return;
    if (F.name.value.trim().length < 3) return bad(F.name, 'Add the student\'s full name.');
    const ph = F.phone.value.replace(/[^\d+]/g, ''); if (!/^(\+?92|0)?3\d{9}$/.test(ph) && ph.replace(/\D/g, '').length < 10) return bad(F.phone, 'Add a WhatsApp number, e.g. 0331 2364114.');
    if (!F.mode.value) return bad(F.mode, 'Choose online or on campus.');
    if (!F.course.value) return bad(F.course, 'Choose a course.');
    if (!F.session.value) return bad(F.session, 'Choose your exam session.');
    if (!F.consent.checked) { out.textContent = 'Tick the box so Sir Hamza\'s team can reply on WhatsApp.'; F.consent.focus(); return; }
    const txt = `Assalam o Alaikum Sir Hamza! I'd like to book a free Pakistan Studies class.\n\nName: ${F.name.value.trim()}\nI am the: ${segVal($('#fRole'))}\nWhatsApp: ${F.phone.value.trim()}\nMode: ${F.mode.value}\nCourse: ${F.course.value}\nExam: ${F.session.value}${F.city.value.trim() ? `\nCity & school: ${F.city.value.trim()}` : ''}${F.msg.value.trim() ? `\nNote: ${F.msg.value.trim()}` : ''}`;
    const url = waLink(txt); $('#fOpen').href = url; window.open(url, '_blank', 'noopener');
    f.hidden = true; $('#fDone').hidden = false;
  });
  $('#fAgain').onclick = () => { f.reset(); f.hidden = false; $('#fDone').hidden = true; };
})();

/* ---------- AI checker ---------- */
const Checker = (() => {
  const API = '/api/check', MAX_PAGES = 6, MAX_PDF = 3.2e6;
  const gate = $('#ckGate'), codeIn = $('#ckCode'), who = $('#ckWho'), form = $('#ckForm'), box = $('#ckOutBox'), msg = $('#ckMsg'), pmsg = $('#ckPMsg');
  const F = { syl: $('#ckSyl'), qno: $('#ckQno'), max: $('#ckMax'), q: $('#ckQ'), a: $('#ckA'), name: $('#ckName'), inPg: $('#ckInPg') };
  const PAGES = []; let mode = 'practice', via = 'type', code = ls.get('slCode') || '', busy = false;
  const ERR = {
    bad_code: 'That code isn\'t right. Check it with Sir Hamza (capitals and numbers count).',
    not_configured: 'The checker is being switched on for this session. Try again soon, or send your answer to Sir Hamza directly.',
    rate: 'You\'ve sent a lot of checks in a short time. Wait a few minutes, then try again.',
    too_big: 'Those pages are too big to send together. Send fewer photos, or a smaller PDF.',
    timeout: 'The checker took too long to reply. Your work is still here: press Check again.',
    network: 'Couldn\'t reach the checker. Check your internet and try again; your work is still here.',
    server: 'Something went wrong on our side. Try again in a minute; your work is still here.',
    off: 'The checker is paused right now. Try again a little later.',
  };
  async function call(body, ms = 95000) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
      let j = null; try { j = await r.json(); } catch (e) {}
      return j || { error: r.status === 404 || r.status === 405 ? 'not_configured' : r.status === 413 ? 'too_big' : 'server' };
    } catch (e) { return { error: e.name === 'AbortError' ? 'timeout' : 'network' }; } finally { clearTimeout(t); }
  }
  const showWho = () => { gate.hidden = !!code; who.hidden = !code; if (code) $('#ckWhoCode').textContent = code.length > 4 ? code.slice(0, 2) + '•••' + code.slice(-2) : code; };
  async function verify(v) { return call({ verify: true, code: v }, 15000); }
  gate.addEventListener('submit', async e => {
    e.preventDefault();
    const v = codeIn.value.trim().toUpperCase().replace(/\s+/g, ''), err = $('#ckGateErr'), b = $('button', gate);
    if (v.length < 3) { err.textContent = 'Enter the code Sir Hamza gave your class.'; codeIn.setAttribute('aria-invalid', 'true'); codeIn.focus(); return; }
    b.dataset.state = 'loading'; b.textContent = 'Checking…';
    const r = await verify(v); delete b.dataset.state; b.textContent = 'Unlock';
    if (r.ok) { code = v; ls.set('slCode', v); err.textContent = ''; showWho(); document.dispatchEvent(new CustomEvent('hma:signed', { detail: v })); }
    else { err.textContent = ERR[r.error] || ERR.server; codeIn.setAttribute('aria-invalid', 'true'); }
  });
  codeIn.addEventListener('input', () => codeIn.removeAttribute('aria-invalid'));
  $('#ckOut').onclick = () => { code = ''; ls.del('slCode'); showWho(); };
  showWho();
  $('#ckLines').addEventListener('click', e => {
    const li = e.target.closest('li[data-c]'); if (!li) return;
    $$('#ckLines li').forEach(x => x.classList.toggle('on', x === li));
    const c = $('#ckCmt'); c.innerHTML = li.dataset.c; c.classList.toggle('bad', li.classList.contains('err'));
  });
  seg($('#ckMode'), v => { mode = v; $('#ckNameBox').hidden = v !== 'test'; $('#ckSend').firstChild.textContent = v === 'test' ? 'Send my test ' : 'Check my answer '; });
  seg($('#ckVia'), v => { via = v; $('#ckViaPhoto').hidden = v !== 'photo'; $('#ckViaType').hidden = v !== 'type'; });
  /* pages */
  const drop = $('#ckDrop');
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => add(e.dataTransfer.files));
  $('#ckCam').addEventListener('change', e => { add(e.target.files); e.target.value = ''; });
  $('#ckFiles').addEventListener('change', e => { add(e.target.files); e.target.value = ''; });
  const readURL = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
  const loadImg = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
  const shrink = img => { const s = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82); };
  async function add(list) {
    pmsg.textContent = '';
    for (const f of [...list]) {
      if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
        if (f.size > MAX_PDF) { pmsg.textContent = 'That PDF is over 3 MB. Send photos of the pages instead.'; continue; }
        PAGES.length = 0; PAGES.push({ pdf: true, name: f.name, data: await readURL(f) }); break;
      }
      if (PAGES.some(p => p.pdf)) PAGES.length = 0;
      if (PAGES.length >= MAX_PAGES) { pmsg.textContent = `Up to ${MAX_PAGES} pages per question.`; break; }
      try { PAGES.push({ data: shrink(await loadImg(await readURL(f))) }); } catch (e) { pmsg.textContent = `${f.name} couldn't be opened. Try a screenshot of it.`; }
    }
    drawPages();
  }
  function drawPages() { $('#ckPages').innerHTML = PAGES.map((p, i) => `<div class="pg">${p.pdf ? `<b style="display:grid;place-items:center;height:100%;font-size:.7rem">PDF</b>` : `<img src="${p.data}" alt="Page ${i + 1}">`}<button type="button" class="x" data-i="${i}" aria-label="Remove page ${i + 1}">×</button></div>`).join(''); }
  $('#ckPages').addEventListener('click', e => { const b = e.target.closest('.x'); if (b) { PAGES.splice(+b.dataset.i, 1); drawPages(); } });
  /* render */
  const RING = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="arc" cx="60" cy="60" r="52"/></svg>';
  function render(r, meta) {
    box.hidden = false;
    const max = Math.max(1, +r.max || +meta.max || 1), score = clamp(+r.score || 0, 0, max);
    const st = meta.demo ? ['', 'Sample result'] : r.readable === false ? ['bad', 'Couldn\'t read it'] : meta.mode === 'test' ? ['', 'Provisional · with Sir Hamza'] : ['ok', 'Practice · marked'];
    box.innerHTML = `<div class="res-top"><div class="ring" style="--p:0">${RING}<div><b>${r.readable === false ? '–' : score}</b><span>/ ${max}</span></div></div><div><span class="st ${st[0]}">${st[1]}</span><h4>${esc(r.summary || '')}</h4><span class="fine">${esc(meta.label)}${r.level ? ' · ' + esc(r.level) : ''}</span></div></div>
      ${(r.marks || []).length ? `<div class="mrows">${r.marks.map(m => `<div class="mrow"><em class="${m.awarded ? '' : 'no'}">${esc(m.code || (m.awarded ? '✓' : '✗'))}</em><div><b>${esc(m.for || '')}</b><span>${esc(m.comment || '')}</span></div></div>`).join('')}</div>` : ''}
      ${(r.working || []).length ? `<details class="model"${score < max ? ' open' : ''}><summary>Model answer</summary>${r.working.map(w => `<p>${esc(w)}</p>`).join('')}</details>` : ''}
      ${r.next_step ? `<p class="next"><b>Next step</b>${esc(r.next_step)}</p>` : ''}
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn btn--sm" type="button" data-again>Check another</button><a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="${waLink(`Assalam o Alaikum Sir, a question about my AI check (${meta.label}): ${score}/${max}.`)}">Ask Sir Hamza</a></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { const g = $('.ring', box); g && g.style.setProperty('--p', score / max); }));
  }
  box.addEventListener('click', e => { if (e.target.closest('[data-again]')) { box.hidden = true; F.a.value = ''; PAGES.length = 0; drawPages(); go('#ckWork'); } });
  const SAMPLE = { score: 3, max: 4, readable: true, summary: 'Three accurate facts and one error. Three of four marks.',
    marks: [{ code: '+1', awarded: true, for: 'Year and both parties', comment: 'Signed in 1916 by the Congress and the Muslim League.' }, { code: '+1', awarded: true, for: 'Jinnah\'s role', comment: 'He brought the two parties together.' }, { code: '+1', awarded: true, for: 'Separate electorates', comment: 'Congress accepted them for Muslims.' }, { code: '0', awarded: false, for: 'Khilafat claim', comment: 'Inaccurate: the Khilafat Movement began in 1919 and was not part of the pact.' }],
    working: ['Signed in December 1916 at Lucknow by the Congress and the Muslim League.', 'Congress accepted separate electorates for Muslims.', 'Muslims were promised one-third of the seats in the central legislature.', 'No bill affecting a community would pass if three-quarters of its members opposed it.'],
    next_step: 'A 4-mark describe needs four separate, accurate facts. Add one more, such as one-third of the central seats for Muslims.' };
  $('#ckTry').onclick = () => { render(SAMPLE, { demo: true, mode: 'practice', label: '2059 Paper 1 · Q2(a) · sample', max: 4 }); go(box); };
  const recent = () => { try { return JSON.parse(ls.get('slChecks') || '[]'); } catch (e) { return []; } };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return; msg.textContent = '';
    const max = +F.max.value, btn = $('#ckSend');
    const fail = (el, t) => { msg.textContent = t; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } return; };
    if (!code) { $('#ckGateErr').textContent = 'Enter your student code first. Sir Hamza gives one to each class.'; codeIn.focus(); return; }
    if (mode === 'test' && F.name.value.trim().length < 3) return fail(F.name, 'Add your name so Sir Hamza knows whose test this is.');
    if (!F.syl.value) return fail(F.syl, 'Choose the syllabus or paper.');
    if (!(max >= 1 && max <= 25)) return fail(F.max, 'Add the marks for this question (1 to 25).');
    if (!F.q.value.trim() && !(via === 'photo' && F.inPg.checked)) return fail(F.q, 'Add the question so the checker knows what you were asked.');
    if (via === 'type' && F.a.value.trim().length < 40) return fail(F.a, 'Write your answer first: at least a sentence or two.');
    if (via === 'photo' && !PAGES.length) return fail(null, 'Add at least one page: take a photo or choose a file.');
    busy = true; btn.dataset.state = 'loading';
    const label = `${F.syl.options[F.syl.selectedIndex].text}${F.qno.value.trim() ? ' · ' + F.qno.value.trim() : ''}`, meta = { mode, label, max };
    msg.classList.add('info'); msg.textContent = 'Reading and marking your answer…';
    const r = await call({ code, mode, syllabus: F.syl.value, qno: F.qno.value.trim(), max, name: F.name.value.trim(), question: F.q.value.trim(), questionInPages: via === 'photo' && F.inPg.checked, answer: via === 'type' ? F.a.value.trim() : '', files: via === 'photo' ? PAGES.map(p => ({ type: p.pdf ? 'application/pdf' : 'image/jpeg', data: p.data.split(',')[1] })) : [] });
    busy = false; msg.classList.remove('info'); msg.textContent = '';
    if (r.ok && r.result) { btn.dataset.state = 'success'; setTimeout(() => delete btn.dataset.state, 1600); render(r.result, meta); go(box); const R = recent(); R.unshift({ t: Date.now(), r: r.result, m: meta }); ls.set('slChecks', JSON.stringify(R.slice(0, 12))); document.dispatchEvent(new CustomEvent('hma:checked')); }
    else { btn.dataset.state = 'error'; setTimeout(() => delete btn.dataset.state, 1600); if (r.error === 'bad_code') { code = ''; ls.del('slCode'); showWho(); } msg.textContent = ERR[r.error] || ERR.server; }
  });
  [F.syl, F.max, F.q, F.a, F.name].forEach(el => el.addEventListener('input', () => el.removeAttribute('aria-invalid')));
  return { verify, recent, get code() { return code; } };
})();

/* ---------- portal ---------- */
(() => {
  const att = $('#ptAtt');
  const pattern = 'pppplpppppapppplppppppplpppp';
  att.innerHTML = [...pattern].map(c => `<i class="${c === 'a' ? 'a' : c === 'l' ? 'l' : ''}" title="${c === 'a' ? 'Absent' : c === 'l' ? 'Late' : 'Present'}"></i>`).join('');
  $('#ptDate').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  seg($('#ptRole'), v => {
    $$('#portal [data-role]').forEach(el => { el.hidden = el.dataset.role !== v; });
    $('#ptName').textContent = v === 'parent' ? 'Parent view' : 'Student dashboard';
  });
  function signedIn(c) {
    const R = Checker.recent();
    $('#ptTag').textContent = 'Signed in · ' + (c.length > 4 ? c.slice(0, 2) + '•••' + c.slice(-2) : c);
    $('#ptSub').textContent = 'Your checks on this device · class code verified';
    $('#ptChecks').textContent = R.length;
    $('#ptMsg').classList.add('info'); $('#ptMsg').textContent = 'Signed in. Attendance and confirmed test marks appear here once Sir Hamza publishes them for your batch.';
  }
  $('#ptGate').addEventListener('submit', async e => {
    e.preventDefault();
    const v = $('#ptCode').value.trim().toUpperCase().replace(/\s+/g, ''), b = $('button', $('#ptGate')), m = $('#ptMsg');
    if (v.length < 3) { m.classList.remove('info'); m.textContent = 'Enter the class code Sir Hamza gave you.'; $('#ptCode').focus(); return; }
    b.dataset.state = 'loading';
    const r = await Checker.verify(v); delete b.dataset.state;
    if (r.ok) { ls.set('slCode', v); signedIn(v); }
    else { m.classList.remove('info'); m.textContent = r.error === 'bad_code' ? 'That code isn\'t right. Check it with Sir Hamza.' : 'The portal is being switched on for this session. Try again soon.'; }
  });
  document.addEventListener('hma:signed', e => signedIn(e.detail));
  if (Checker.code) signedIn(Checker.code);
})();

/* ---------- chat assistant ---------- */
(() => {
  const chat = $('#chat'), fab = $('#chatFab'), body = $('#chatBody'), input = $('#chatIn'); let started = false;
  const open = () => { chat.classList.add('open'); fab.setAttribute('aria-expanded', 'true'); if (!started) { started = true; botSay(KB.hello()); } setTimeout(() => input.focus({ preventScroll: true }), 200); };
  const close = () => { chat.classList.remove('open'); fab.setAttribute('aria-expanded', 'false'); };
  fab.onclick = () => chat.classList.contains('open') ? close() : open();
  $('#chatX').onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape' && chat.classList.contains('open')) close(); });
  const QUICK = ['Free class', 'Fees', 'AI checker', 'Portal', 'Past papers', 'Results', 'Online or campus?', 'PST Lab'];
  $('#chatQuick').innerHTML = QUICK.map(q => `<button type="button">${q}</button>`).join('');
  $('#chatQuick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) say(b.textContent); });
  function add(html, who) { const m = document.createElement('div'); m.className = 'cm ' + who; m.innerHTML = html; body.appendChild(m); body.scrollTop = body.scrollHeight; }
  function botSay(r) {
    const t = document.createElement('div'); t.className = 'cm bot typing'; t.innerHTML = '<i></i><i></i><i></i>'; body.appendChild(t); body.scrollTop = body.scrollHeight;
    setTimeout(() => { t.remove(); const a = (r.acts || []).map(x => x.href ? `<a href="${x.href}"${x.href[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${x.t}</a>` : `<button type="button" data-do="${x.do}">${x.t}</button>`).join(''); add(r.text + (a ? `<div class="cm-act">${a}</div>` : ''), 'bot'); }, reduced ? 40 : 420 + Math.min(600, r.text.length * 3));
  }
  body.addEventListener('click', e => {
    const a = e.target.closest('.cm-act a[href^="#"]'); if (a && innerWidth < 720) setTimeout(close, 120);
    const b = e.target.closest('.cm-act button[data-do]'); if (!b) return;
    const [c, arg] = b.dataset.do.split(':');
    if (c === 'vault') { if (innerWidth < 720) close(); window.HMA_vaultJump && window.HMA_vaultJump(arg); }
    if (c === 'tab') { const t = $('#t-' + arg); if (t) { openTab(t); if (innerWidth < 720) close(); go('#lab'); } }
  });
  function say(text) { text = text.trim(); if (!text) return; add(esc(text), 'user'); botSay(reply(text)); }
  $('#chatForm').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; say(v); });
  const KB = {
    hello: () => ({ text: 'Assalam o Alaikum! I\'m the <b>HMA Assistant</b>. Ask about Sir Hamza\'s classes, fees, results, past papers, the portal, the AI checker or the PST Lab.' }),
    join: () => ({ text: 'Your <b>first class is free</b>. Book with the form (it writes the WhatsApp message for you) or message <b>+92 331 2364114</b>.', acts: [{ t: 'Book a free class', href: '#contact' }, { t: 'WhatsApp now', href: waLink() }] }),
    fees: () => ({ text: 'Fees are shared directly by Sir Hamza. <b>Scholarships up to 100%</b> and maximum discounts are offered for deserving students.', acts: [{ t: 'Ask about fees', href: waLink('Assalam o Alaikum Sir Hamza! Could you share fees and scholarship details?') }] }),
    timing: () => ({ text: 'Batch timings change each session and are confirmed when you book. Slots are limited, so book early.', acts: [{ t: 'Ask for timings', href: waLink('Assalam o Alaikum Sir Hamza! What are the batch timings this session?') }] }),
    mode: () => ({ text: 'Both. <b>Live online</b> classes are open to students anywhere in Pakistan and abroad, and <b>on-campus</b> classes run at Verge, Plot # 10, Street 3, KMCHS, Karachi.', acts: [{ t: 'Book a free class', href: '#contact' }] }),
    courses: () => ({ text: 'Sir Hamza teaches <b>O Level Pakistan Studies 2059</b> (Paper 1 History &amp; Culture, Paper 2 Environment of Pakistan) and <b>IGCSE 0448</b>. Each paper is 1 h 30 min, 75 marks, 50% of the grade.', acts: [{ t: 'See courses', href: '#courses' }] }),
    results: () => ({ text: 'His students have earned <b>6,000+ A* and A grades</b> and 3,500+ B grades. Result sheets with names, schools and grades are published every year.', acts: [{ t: 'See result sheets', href: '#results' }] }),
    papers: () => ({ text: 'Every 2059 session since <b>2004</b>: question papers, mark schemes, inserts and examiner reports. Type a session like <b>s23</b> and I\'ll open it.', acts: [{ t: 'Open past papers', href: '#vault' }] }),
    checker: () => ({ text: 'The <b>AI paper checker</b> marks your answer against the Cambridge levels: what earned marks, what was missing, and a model answer. It\'s for registered students, using the class code.', acts: [{ t: 'Open the checker', href: '#checker' }] }),
    portal: () => ({ text: 'The <b>portal</b> shows students their checks, tests and homework, and shows parents attendance and progress. Sign in with your class code.', acts: [{ t: 'Open the portal', href: '#portal' }] }),
    lab: () => ({ text: 'The <b>PST Lab</b> has a timeline drill, key-figure flashcards, an answer builder, a Paper 2 quiz and a command-word guide.', acts: [{ t: 'Timeline drill', do: 'tab:time' }, { t: 'Answer builder', do: 'tab:ab' }, { t: 'Flashcards', do: 'tab:figs' }] }),
    about: () => ({ text: 'Sir Hamza Ali Polani (HMA) has taught Pakistan Studies for <b>12+ years</b>, trained face-to-face with Cambridge examiners, and is <b>Director of Verge Schooling System</b>. He teaches both History and Geography (Paper 2), holds a PhD and a B.Com, and is a Certified Chartered Accountant.', acts: [{ t: 'About Sir Hamza', href: '#about' }] }),
    youtube: () => ({ text: 'Find Sir Hamza on YouTube <b>@hamzaalipolani</b> and Instagram <b>@hamzapolani28</b>.', acts: [{ t: 'YouTube', href: 'https://www.youtube.com/@hamzaalipolani' }, { t: 'Instagram', href: 'https://www.instagram.com/hamzapolani28/' }] }),
    contact: () => ({ text: 'Call or WhatsApp <b>+92 331 2364114</b>, or email <b>support@cambridgepsttutor.com</b>. Replies usually come within 24 hours.', acts: [{ t: 'WhatsApp', href: waLink() }, { t: 'Contact form', href: '#contact' }] }),
    battles: () => ({ text: 'The <b>battle plans</b> cover Plassey (1757), Panipat (1761), Delhi (1857) and Chawinda (1965): who stood where, what went wrong, and the consequence examiners want explained.', acts: [{ t: 'See the battles', href: '#battles' }] }),
    atlas: () => ({ text: 'The <b>Paper 2 atlas</b> shows rivers and dams, minerals and energy, cities and ports, and peaks and passes on one relief map.', acts: [{ t: 'Open the atlas', href: '#atlas' }] }),
    thanks: () => ({ text: 'You\'re welcome. Good luck with your prep! Anything else?' }),
    fallback: () => ({ text: 'I\'m not sure about that one. I can help with classes, fees, results, past papers, the portal, the AI checker or the PST Lab. For anything else, Sir Hamza answers on WhatsApp.', acts: [{ t: 'Ask on WhatsApp', href: waLink() }] }),
  };
  const INTENTS = [
    [/\b(fee|fees|price|cost|charges?|kitni|kitna|scholarships?|discount)\b/i, 'fees'], [/\b(portal|parent|attendance|login|dashboard)\b/i, 'portal'],
    [/\b(ai|checker|check my|mark my|marking|checking)\b/i, 'checker'], [/\b(timings?|time|schedule|batch)\b/i, 'timing'],
    [/\b(free class|trial|join|admission|enrol|enroll|register|book|seat)\b/i, 'join'], [/\b(online|campus|on-campus|physical|city|abroad)\b/i, 'mode'],
    [/\b(results?|grades?|a\*|sheet)\b/i, 'results'], [/\b(past ?papers?|papers?|mark ?schemes?|ms|qp|inserts?|archive)\b/i, 'papers'],
    [/\b(lab|quiz|flashcards?|timeline|drill|builder|command)\b/i, 'lab'], [/\b(battles?|plassey|panipat|1857|1965|war|chawinda)\b/i, 'battles'], [/\b(map|atlas|rivers?|dams?|minerals?|mountains?|geography)\b/i, 'atlas'], [/\b(course|courses|syllabus|paper 1|paper 2|2059|0448|igcse|o ?level|history|geography)\b/i, 'courses'],
    [/\b(who|about|experience|qualification|degree|hamza|hma|teacher|verge)\b/i, 'about'], [/\b(youtube|video|videos|channel|instagram|facebook)\b/i, 'youtube'],
    [/\b(where|location|address|karachi|kmchs|contact|phone|number|whatsapp|call|email)\b/i, 'contact'], [/\b(thanks|thank you|thx|shukriya|jazak)\b/i, 'thanks'],
    [/^(hi|hello|hey|salam|assalam|aoa|asalam)\b/i, 'hello'],
  ];
  function reply(t) {
    const c = t.match(/\b(?:2059\s*)?[sw]\s*'?\d{2}\b/i);
    if (c) return { text: `Opening <b>${esc(c[0])}</b> in the past-paper archive.`, acts: [{ t: 'Show me', do: 'vault:' + c[0] }] };
    for (const [re, k] of INTENTS) if (re.test(t)) return KB[k]();
    return KB.fallback();
  }
})();

/* ---------- service worker ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
