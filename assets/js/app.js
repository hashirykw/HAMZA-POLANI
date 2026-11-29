/* Sir Hamza Ali Polani · demo portal (student + parent).
   Front end only: data lives in this browser (localStorage) and is labelled "Demo data".
   A real backend replaces HMADB later with the same shapes. Built by Nexlyr Solutions. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'hma-db-v1', SKEY = 'hma-session';
  const today = new Date();
  const d = n => { const x = new Date(today); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
  const fmt = s => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const fmtL = s => new Date(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------ seed */
  const P1 = 'Paper 1 · History', P2 = 'Paper 2 · Geography';
  const T1 = ['Decline of the Mughals', 'East India Company', '1857 War of Independence', 'Sir Syed & Aligarh', 'Partition of Bengal', 'Khilafat Movement', 'Fourteen Points', 'Pakistan Resolution', 'Cabinet Mission Plan', 'Partition 1947'];
  const T2 = ['Land & relief', 'Climate', 'Water resources', 'Forests', 'Agriculture', 'Minerals', 'Power', 'Industry', 'Trade', 'Population'];
  function seed() {
    const mk = (id, name, batch, mode, pid, k) => ({ id, name, batch, mode, parentId: pid, pass: 'HMA-DEMO', joined: d(110), board: true, k });
    const students = [
      mk('HMA-0101', 'Ayesha Khan', 'O2 · Saturday batch', 'Verge campus', 'P-201', 0), mk('HMA-0102', 'Ibrahim Khan', 'O1 · Sunday batch', 'Verge campus', 'P-201', 1),
      mk('HMA-0103', 'Zoya Ahmed', 'O2 · Saturday batch', 'Online', 'P-202', 2), mk('HMA-0104', 'Rayyan Ali', 'O2 · Saturday batch', 'Verge campus', 'P-203', 3),
      mk('HMA-0105', 'Mahnoor Siddiqui', 'O2 · Online batch', 'Online', 'P-204', 4), mk('HMA-0106', 'Saad Qureshi', 'O2 · Saturday batch', 'Verge campus', 'P-205', 5)];
    const results = {}, attendance = {}, checks = {}, fees = {};
    students.forEach((s, si) => {
      results[s.id] = []; attendance[s.id] = []; checks[s.id] = []; fees[s.id] = [];
      for (let t = 0; t < 7; t++) {
        [[P1, T1], [P2, T2]].forEach(([p, T], k) => {
          const max = 25, base = .56 + ((si * 7 + k * 5 + t * 3) % 11) / 34 + t * .022 + [.07, .03, .01, -.05, -.02, -.08][si];
          results[s.id].push({ paper: p, topic: T[(t + si) % T.length], test: 'Test ' + (t + 1), date: d(96 - t * 13 - k * 2), score: Math.min(max, Math.round(max * base)), max });
        });
      }
      for (let i = 42; i >= 1; i--) { const wd = new Date(today); wd.setDate(wd.getDate() - i); const day = wd.getDay(); if (![3, 6, 0].includes(day)) continue; attendance[s.id].push({ date: d(i), paper: day === 3 ? P2 : P1, status: ((i + si * 3) % (si === 3 ? 6 : 13) === 0) ? 'absent' : ((i + si) % 9 === 0 ? 'late' : 'present') }); }
      const qs = [[P1, 'Why did the Cripps Mission fail? [7]', 7, 5, 'L2'], [P1, 'Was the Lucknow Pact the most important reason for Hindu–Muslim unity? Explain. [14]', 14, 10, 'L3'], [P2, 'Describe the climate of the Balochistan plateau. [4]', 4, 3, 'L2'], [P1, 'Describe the Simla Deputation of 1906. [4]', 4, 4, 'L2']];
      qs.forEach((q, k) => checks[s.id].push({ id: 'C' + si + k, paper: q[0], q: q[1], max: q[2], score: Math.max(1, q[3] - (si % 3 === 1 && k === 1 ? 2 : 0)), level: q[4], date: d(3 + k * 6), mode: k === 1 ? 'test' : 'practice', status: k === 1 ? 'confirmed by Sir Hamza' : 'marked' }));
      for (let m = 4; m >= 0; m--) { const dt = new Date(today); dt.setMonth(dt.getMonth() - m); fees[s.id].push({ month: dt.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), status: m === 0 ? (si % 3 === 0 ? 'due' : 'paid') : 'paid', slip: m === 0 && si % 3 === 0 ? null : 'Bank transfer' }); }
    });
    const parents = [{ id: 'P-201', name: 'Mr. Imran Khan', pass: 'HMA-DEMO', kids: ['HMA-0101', 'HMA-0102'] }, { id: 'P-202', name: 'Mrs. Sana Ahmed', pass: 'HMA-DEMO', kids: ['HMA-0103'] }, { id: 'P-203', name: 'Mr. Kashif Ali', pass: 'HMA-DEMO', kids: ['HMA-0104'] }, { id: 'P-204', name: 'Mrs. Hina Siddiqui', pass: 'HMA-DEMO', kids: ['HMA-0105'] }, { id: 'P-205', name: 'Mr. Faisal Qureshi', pass: 'HMA-DEMO', kids: ['HMA-0106'] }];
    const notices = [
      { id: 'N1', date: d(0), title: 'Live tonight: Cabinet Mission Plan', body: 'Join at 7:00 pm from the Lectures tab. Bring last week’s 14-mark answer; we will rebuild it together.', tag: 'Live' },
      { id: 'N2', date: d(2), title: 'Mock exam timetable is up', body: 'Paper 1 on Saturday, Paper 2 on Wednesday. Same timings as the real exam, inserts provided.', tag: 'Exams' },
      { id: 'N3', date: d(5), title: 'Map skills drill this week', body: 'Practise the Indus tributaries and the dams on the Geography Lab drill before Wednesday’s class.', tag: 'Paper 2' },
      { id: 'N4', date: d(9), title: 'Report cards sent to parents', body: 'October report cards with class average and rank are in the parent portal.', tag: 'Reports' }];
    const lectures = [
      { id: 'L1', paper: P1, title: 'Cabinet Mission Plan: why it failed', mins: 0, date: d(0), live: true, img: 'delhi' },
      { id: 'L2', paper: P1, title: 'Plassey to Buxar: how the Company won Bengal', mins: 64, date: d(4), img: 'plassey' },
      { id: 'L3', paper: P1, title: 'Third Battle of Panipat and the Marathas', mins: 52, date: d(8), img: 'panipat' },
      { id: 'L4', paper: P1, title: '1857: causes, events and why it failed', mins: 71, date: d(11), img: 'delhi' },
      { id: 'L5', paper: P2, title: 'Water resources: barrages, dams and the IWT', mins: 58, date: d(6), img: 'relief' },
      { id: 'L6', paper: P2, title: 'Climate: monsoon, western depressions', mins: 49, date: d(13), img: 'relief' },
      { id: 'L7', paper: P1, title: '1965 war and the Tashkent Declaration', mins: 46, date: d(15), img: 'chawinda' }];
    const notes = [[P1, 'Mughal decline · 12 causes ranked', 9], [P1, 'Sir Syed Ahmad Khan · 14-mark plan', 6], [P1, '1906–1947 timeline with dates', 14], [P1, 'Cabinet Mission Plan', 7], [P2, 'Indus water system · map pack', 11], [P2, 'Climate of Pakistan', 8], [P2, 'Minerals & power', 10], [P2, 'Population & urbanisation', 6]].map((n, i) => ({ id: 'n' + i, paper: n[0], title: n[1], pages: n[2] }));
    return { v: 1, students, parents, results, attendance, checks, fees, notices, lectures, notes, messages: {}, nextStudent: 107, nextParent: 206 };
  }
  const DB = {
    get() { try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) return j; } catch (e) {} const s = seed(); this.save(s); return s; },
    save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} },
    session(v) { if (v === undefined) { try { return JSON.parse(localStorage.getItem(SKEY)); } catch (e) { return null; } } if (v === null) localStorage.removeItem(SKEY); else localStorage.setItem(SKEY, JSON.stringify(v)); }
  };
  window.HMADB = DB;

  /* ------------------------------------------------ icons */
  const P = p => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ic = {
    home: P('<path d="M3 9l7-6 7 6v8H3z"/><path d="M8 17v-5h4v5"/>'), cal: P('<rect x="3" y="4" width="14" height="13" rx="2"/><path d="M3 8h14M7 2v4M13 2v4"/>'),
    play: P('<rect x="2.5" y="4" width="15" height="12" rx="2"/><path d="M8.5 7.5l4 2.5-4 2.5z"/>'), note: P('<path d="M5 2.5h7l3 3v12H5z"/><path d="M8 9h5M8 12h5M8 15h3"/>'),
    ai: P('<path d="M4 16l2.5-.5L16 6 14 4 4.5 13.5z"/><path d="M12.5 5.5l2 2M3 3l1 2M16 13l1 2"/>'), chart: P('<path d="M3 17V3M3 17h14"/><path d="M6 13l3-4 3 2 4-6"/>'),
    rank: P('<path d="M10 2l2.4 5 5.6.6-4.2 3.8 1.2 5.6L10 14.2 5 17l1.2-5.6L2 7.6l5.6-.6z"/>'), fee: P('<rect x="2.5" y="5" width="15" height="10" rx="2"/><circle cx="10" cy="10" r="2.2"/>'),
    bell: P('<path d="M5 14V9a5 5 0 0110 0v5l1.5 1.5h-13z"/><path d="M8 17.5a2 2 0 004 0"/>'), user: P('<circle cx="10" cy="7" r="3.2"/><path d="M3.5 17c1.2-3 3.6-4.5 6.5-4.5s5.3 1.5 6.5 4.5"/>'),
    out: P('<path d="M8 4H4v12h4M12 6l4 4-4 4M16 10H7"/>'), msg: P('<path d="M3 4h14v10H8l-5 3z"/>'), check: P('<path d="M4 10l4 4 8-8"/>'),
    att: P('<rect x="3" y="4" width="14" height="13" rx="2"/><path d="M3 8h14M7 12l2 2 4-4"/>'), up: P('<path d="M10 14V3M5 8l5-5 5 5M3 17h14"/>'), arr: P('<path d="M4 10h12M11 5l5 5-5 5"/>'),
    lock: P('<rect x="4" y="9" width="12" height="8" rx="2"/><path d="M7 9V6a3 3 0 016 0v3"/>'), x: P('<path d="M5 5l10 10M15 5L5 15"/>'), more: P('<circle cx="4" cy="10" r="1.2"/><circle cx="10" cy="10" r="1.2"/><circle cx="16" cy="10" r="1.2"/>'),
    sun: P('<circle cx="10" cy="10" r="3.5"/><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6L16 16M4 16l1.4-1.4M14.6 5.4L16 4"/>'), moon: P('<path d="M16 12.5A7 7 0 017.5 4a7 7 0 108.5 8.5z"/>'),
    send: P('<path d="M3 10l14-6-5 14-2.5-5.5z"/>'), eye: P('<path d="M1.5 10S5 4 10 4s8.5 6 8.5 6-3.5 6-8.5 6-8.5-6-8.5-6z"/><circle cx="10" cy="10" r="2.5"/>')
  };

  /* ------------------------------------------------ helpers */
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const pct = r => Math.round(r.score / r.max * 100);
  const grade = p => p >= 85 ? 'A*' : p >= 75 ? 'A' : p >= 65 ? 'B' : p >= 55 ? 'C' : p >= 45 ? 'D' : 'E';
  const TIERS = [['Starter', 0], ['Bronze', 55], ['Silver', 65], ['Gold', 74], ['Platinum', 82], ['A* Club', 88]];
  const tier = p => [...TIERS].reverse().find(t => p >= t[1]);
  const first = n => n.split(' ')[0];
  function stats(db, s) {
    const res = db.results[s.id] || [], att = db.attendance[s.id] || [];
    const overall = Math.round(avg(res.map(pct)));
    const byP = p => Math.round(avg(res.filter(r => r.paper === p).map(pct)));
    const attP = att.length ? Math.round(att.filter(a => a.status !== 'absent').length / att.length * 100) : 100;
    const missed = att.filter(a => a.status === 'absent').length;
    const peers = db.students.map(x => ({ id: x.id, name: x.name, board: x.board, p: Math.round(avg((db.results[x.id] || []).map(pct))) })).sort((a, b) => b.p - a.p);
    const pos = peers.findIndex(x => x.id === s.id) + 1;
    const month = today.toISOString().slice(0, 7);
    const used = (db.checks[s.id] || []).filter(c => c.date.slice(0, 7) === month);
    const weak = [...new Set(res.filter(r => pct(r) < 64).map(r => r.topic))].slice(0, 4);
    return { overall, p1: byP(P1), p2: byP(P2), attP, missed, pos, of: peers.length, peers, weak, practiceLeft: Math.max(0, 5 - used.filter(c => c.mode === 'practice').length), testLeft: Math.max(0, 1 - used.filter(c => c.mode === 'test').length) };
  }
  let gid = 0;
  function chart(series, h = 230) {
    if (!series.length) return '<p class="ap-empty">No marks yet.</p>';
    const W = 680, H = h, px = 34, py = 22, id = 'g' + (++gid);
    const x = i => px + i * ((W - px * 2) / Math.max(1, series.length - 1)), y = v => H - py - (v / 100) * (H - py * 2);
    const pts = series.map((v, i) => [x(i), y(v.v)]);
    const path = pts.map((p, i) => { if (!i) return `M${p[0]},${p[1]}`; const q = pts[i - 1], cx = (q[0] + p[0]) / 2; return `C${cx},${q[1]} ${cx},${p[1]} ${p[0]},${p[1]}`; }).join(' ');
    return `<svg class="ap-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Marks over time"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></linearGradient></defs>
      ${[0, 25, 50, 75, 100].map(g => `<line class="gl" x1="${px}" x2="${W - px}" y1="${y(g)}" y2="${y(g)}"/><text x="2" y="${y(g) + 4}">${g}</text>`).join('')}
      <path class="ar" fill="url(#${id})" d="${path} L${x(series.length - 1)},${H - py} L${x(0)},${H - py} Z"/><path class="ln" pathLength="1" d="${path}"/>
      ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5"><title>${esc(series[i].l)}: ${series[i].v}%</title></circle>`).join('')}</svg>`;
  }
  const ring = (v, label) => `<span class="ap-ring" style="--v:${v}"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="f" cx="22" cy="22" r="19" pathLength="100"/></svg><b>${v}<small>%</small></b>${label ? `<i>${label}</i>` : ''}</span>`;
  const stat = (k, v, sub, cls = '') => `<div class="ap-stat"><span class="k">${k}</span><b class="v">${v}</b><span class="d ${cls}">${sub}</span></div>`;
  const panel = (title, meta, body, cls = '') => `<section class="ap-panel ${cls}"><header><h3>${title}</h3>${meta ? `<span class="meta">${meta}</span>` : ''}</header>${body}</section>`;
  function toast(m) { const t = $('#apToast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2600); }
  function modal(html) { const m = $('#apModal'); m.innerHTML = `<div class="ap-sheet" role="dialog" aria-modal="true">${html}<button class="ap-x" data-close aria-label="Close">${ic.x}</button></div>`; m.hidden = false; requestAnimationFrame(() => m.classList.add('on')); }
  function closeModal() { const m = $('#apModal'); m.classList.remove('on'); setTimeout(() => { m.hidden = true; m.innerHTML = ''; }, 350); }
  const img = n => n === 'relief' ? '/assets/img/relief/relief-1024.webp' : `/assets/img/plates/${n}-full.webp`;
  function topbar(title, sub) {
    return `<div class="ap-top"><div><span class="ap-k">Sir Hamza Ali Polani · ${sub}</span><h1>${title}</h1></div><div class="ap-top-r"><button class="ap-ib" data-v="notices" aria-label="Notices">${ic.bell}<i class="nd"></i></button><span class="ap-demo"><i></i>Demo data</span></div></div>`;
  }

  /* ------------------------------------------------ shell */
  function shell({ who, sub, tabs, render, role }) {
    const side = $('#apSide'), main = $('#apMain');
    $('#apWho').innerHTML = `<span class="ap-av">${esc(who[0])}</span><span><b>${esc(who)}</b><small>${esc(sub)}</small></span>`;
    $('#apRole').textContent = role === 'parent' ? 'Parent portal' : 'Student portal';
    $('#apNav').innerHTML = tabs.map(([id, label, icon, ct]) => `<button data-v="${id}">${ic[icon]}<span>${label}</span>${ct ? `<em class="ct">${ct}</em>` : ''}</button>`).join('');
    const dockTabs = tabs.slice(0, 4);
    $('#apDock').innerHTML = dockTabs.map(([id, label, icon]) => `<button data-v="${id}">${ic[icon]}<span>${label.split(' ')[0]}</span></button>`).join('') + `<button data-more>${ic.more}<span>More</span></button>`;
    const go = (id, push = true) => {
      $$('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === id));
      main.classList.remove('in'); main.innerHTML = render(id);
      void main.offsetWidth; main.classList.add('in');
      $$('[data-rv]', main).forEach((el, i) => el.style.setProperty('--d', Math.min(i, 10) * 55 + 'ms'));
      window.scrollTo({ top: 0, behavior: 'instant' }); if (push) history.replaceState(null, '', '#' + id);
      document.body.classList.remove('more');
    };
    document.addEventListener('click', e => {
      const v = e.target.closest('[data-v]'); if (v) { e.preventDefault(); go(v.dataset.v); return; }
      if (e.target.closest('[data-more]')) { document.body.classList.toggle('more'); return; }
      if (e.target.closest('[data-out]')) { DB.session(null); location.href = '/portal'; return; }
      if (e.target.closest('[data-close]') || e.target.id === 'apModal') closeModal();
    });
    side.addEventListener('click', e => { if (e.target === side) document.body.classList.remove('more'); });
    const h = location.hash.slice(1); go(tabs.find(t => t[0] === h) ? h : tabs[0][0], false);
    return go;
  }

  /* ================================================ STUDENT */
  function student(db, s) {
    const st = stats(db, s), res = db.results[s.id] || [];
    const seen = JSON.parse(localStorage.getItem('hma-seen-' + s.id) || '[]'), unread = db.notices.filter(n => !seen.includes(n.id)).length;
    const tabs = [['home', 'Overview', 'home'], ['lectures', 'Lectures', 'play'], ['checker', 'AI checks', 'ai', st.practiceLeft + st.testLeft], ['results', 'Results', 'chart'], ['timetable', 'Timetable', 'cal'], ['notes', 'Notes', 'note'], ['rank', 'Rank', 'rank'], ['fees', 'Fees', 'fee'], ['notices', 'Notices', 'bell', unread || ''], ['profile', 'Profile', 'user']];
    const live = db.lectures.find(l => l.live);
    const go = shell({
      role: 'student', who: s.name, sub: s.id + ' · ' + s.batch, tabs,
      render(v) {
        if (v === 'home') {
          const last = [...res].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
          const tr = tier(st.overall);
          return topbar(`Hello, <em>${esc(first(s.name))}.</em>`, 'Student portal') +
          `<div class="ap-cover" data-rv><img src="/assets/img/plates/plassey-full.webp" alt=""><div class="cv-t"><span class="ap-k">${esc(s.batch)} · ${esc(s.mode)}</span><b>${esc(s.name)}</b><small>${s.id} · O Level 2059 · Pakistan Studies</small></div>
            <div class="cv-badges"><span class="g">${ring(st.overall, 'Overall')}</span><span class="g tier"><small>Rank tier</small><b>${tr[0]}</b><i>#${st.pos} of ${st.of}</i></span></div></div>` +
          (live ? `<a class="ap-live" href="#lectures" data-v="lectures" data-rv><span class="pulse"></span><span><b>Live now · ${esc(live.title)}</b><small>Sir Hamza went live 4 minutes ago · 38 students in class</small></span><span class="go">Join ${ic.arr}</span></a>` : '') +
          `<div class="ap-stats" data-rv>${stat('Paper 1', st.p1 + '<small>%</small>', grade(st.p1) + ' · History')}${stat('Paper 2', st.p2 + '<small>%</small>', grade(st.p2) + ' · Geography')}${stat('Attendance', st.attP + '<small>%</small>', st.missed >= 3 ? st.missed + ' classes missed' : 'On track', st.missed >= 3 ? 'warn' : 'ok')}${stat('AI checks left', st.practiceLeft + '<small> + ' + st.testLeft + '</small>', 'practice + test this month')}</div>
          <div class="ap-grid g21">${panel('Marks over time', 'Both papers', chart([...res].sort((a, b) => a.date.localeCompare(b.date)).slice(-12).map(r => ({ v: pct(r), l: r.topic }))), '" data-rv="')}
            ${panel('Latest', 'Results', `<div class="ap-list">${last.map(r => `<div class="row"><span class="ico">${ic.chart}</span><div><b>${esc(r.topic)}</b><small>${r.paper.split(' · ')[0]} · ${esc(r.test)} · ${fmt(r.date)}</small></div><span class="sc">${r.score}<small>/${r.max}</small></span></div>`).join('')}</div><button class="ap-link" data-v="results">All results ${ic.arr}</button>`, '" data-rv="')}</div>
          <div class="ap-grid g2">${panel('Work on these', 'Weak topics', st.weak.length ? `<div class="ap-tags">${st.weak.map(t => `<span>${esc(t)}</span>`).join('')}</div><p class="ap-p">Below 64% in your last tests. Sir Hamza’s notes and a practice check for each are a tap away.</p><button class="ap-link" data-v="notes">Open notes ${ic.arr}</button>` : '<p class="ap-p">No weak topics this term. Keep it up.</p>', '" data-rv="')}
            ${panel('Notice board', db.notices.length + ' posts', `<div class="ap-list">${db.notices.slice(0, 3).map(n => `<div class="row"><span class="ico">${ic.bell}</span><div><b>${esc(n.title)}</b><small>Sir Hamza · ${fmt(n.date)}</small></div><span class="tag">${esc(n.tag)}</span></div>`).join('')}</div>`, '" data-rv="')}</div>`;
        }
        if (v === 'lectures') {
          return topbar('Lectures', 'Student portal') + (live ? `<div class="ap-livehero" data-rv><img src="${img(live.img)}" alt=""><div class="t"><span class="ap-pill red"><i></i>Live now</span><b>${esc(live.title)}</b><small>${live.paper} · started 7:00 pm · attendance is marked when you join</small><button class="ap-btn" data-join>Join the class ${ic.arr}</button></div></div>` : '') +
          `<h2 class="ap-h2" data-rv>Recordings</h2><div class="ap-tiles">${db.lectures.filter(l => !l.live).map(l => `<button class="ap-tile" data-lec="${l.id}" data-rv><span class="im"><img src="${img(l.img)}" alt="" loading="lazy"></span><span class="pl">${ic.play}</span><span class="t"><small>${l.paper.split(' · ')[0]} · ${l.mins} min · ${fmt(l.date)}</small><b>${esc(l.title)}</b></span></button>`).join('')}</div>
          <p class="ap-fine" data-rv>${ic.lock} Recordings play only inside the portal and carry your student ID.</p>`;
        }
        if (v === 'checker') {
          const ch = db.checks[s.id] || [];
          return topbar('AI checks', 'Student portal') + `<div class="ap-stats" data-rv>${stat('Practice left', st.practiceLeft + '<small>/5</small>', 'this month')}${stat('Tests left', st.testLeft + '<small>/1</small>', 'Sir Hamza confirms tests')}${stat('Checked so far', ch.length, 'since you joined')}${stat('Average level', 'L' + Math.round(avg(ch.map(c => +c.level.slice(1)))), 'on 7+ markers')}</div>
          <div class="ap-grid g12">${panel('New check', '', `<p class="ap-p">Type your answer or photograph your page. It is marked against Cambridge levels, then Sir Hamza confirms test marks.</p><a class="ap-btn" href="/checker#ckWork">Open the checker ${ic.arr}</a>`, '" data-rv="')}
          ${panel('History', ch.length + ' checks', `<div class="ap-list">${ch.map(c => `<div class="row"><span class="ico">${ic.ai}</span><div><b>${esc(c.q)}</b><small>${c.paper.split(' · ')[0]} · ${c.mode} · ${fmt(c.date)} · ${esc(c.status)}</small></div><span class="sc">${c.score}<small>/${c.max}</small><i>${c.level}</i></span></div>`).join('')}</div>`, '" data-rv="')}</div>`;
        }
        if (v === 'results') {
          const rows = [...res].sort((a, b) => b.date.localeCompare(a.date));
          const pp = p => { const r = res.filter(x => x.paper === p); const a = Math.round(avg(r.map(pct))); return `<div class="ap-paper" data-rv>${ring(a)}<div><span class="ap-k">${p}</span><b>${grade(a)} average</b><small>${r.length} tests · best ${Math.max(...r.map(pct))}%</small></div></div>`; };
          return topbar('Results', 'Student portal') + `<div class="ap-grid g2">${pp(P1)}${pp(P2)}</div>` + panel('Every test', rows.length + ' tests', `<div class="ap-table"><div class="th"><span>Date</span><span>Topic</span><span>Paper</span><span>Marks</span><span>%</span><span>Grade</span></div>${rows.map(r => `<div class="tr"><span>${fmt(r.date)}</span><span><b>${esc(r.topic)}</b></span><span>${r.paper.split(' · ')[0]}</span><span>${r.score}/${r.max}</span><span><i class="tbar" style="--w:${pct(r)}%"></i>${pct(r)}%</span><span class="gr">${grade(pct(r))}</span></div>`).join('')}</div>`, '" data-rv="') + `<button class="ap-btn ghost" data-print data-rv>Download report card ${ic.up}</button>`;
        }
        if (v === 'timetable') {
          const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], tt = { 'Wed': [['5:00 pm', P2, 'Class · Verge'], ['7:00 pm', P1, 'Live online']], 'Sat': [['3:00 pm', P1, 'Class · Verge'], ['5:00 pm', 'Test', 'Weekly test']], 'Sun': [['11:00 am', P2, 'Class · Verge'], ['6:00 pm', 'Doubts', 'Online clinic']], 'Mon': [['8:00 pm', 'AI checks', 'Marked overnight']] };
          const td = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][today.getDay()];
          return topbar('Timetable', 'Student portal') + `<div class="ap-week" data-rv>${days.map(dd => `<div class="day ${dd === td ? 'today' : ''}"><span class="dn">${dd}${dd === td ? '<i>Today</i>' : ''}</span>${(tt[dd] || []).map(([t, p, w]) => `<div class="slot ${p === P1 ? 'p1' : p === P2 ? 'p2' : 'x'}"><small>${t}</small><b>${esc(p.split(' · ')[1] || p)}</b><span>${esc(w)}</span></div>`).join('') || '<span class="free">No class</span>'}</div>`).join('')}</div><p class="ap-fine" data-rv>Sample week for ${esc(s.batch)}. Sir Hamza publishes the real one for your batch.</p>`;
        }
        if (v === 'notes') {
          return topbar('Notes', 'Student portal') + `<p class="ap-lede" data-rv>Notes open inside the portal with your ID across every page. They blur when you leave the tab.</p><div class="ap-notes">${db.notes.map(n => `<button class="ap-note" data-note="${n.id}" data-rv><span class="np">${n.pages}<small>pages</small></span><span class="t"><small>${n.paper}</small><b>${esc(n.title)}</b></span><span class="go">${ic.arr}</span></button>`).join('')}</div>`;
        }
        if (v === 'rank') {
          const tr = tier(st.overall), nx = TIERS[TIERS.findIndex(t => t[0] === tr[0]) + 1];
          return topbar('Rank', 'Student portal') + `<div class="ap-rank" data-rv><div class="ap-medal"><span>${tr[0] === 'A* Club' ? 'A*' : tr[0][0]}</span></div><div><span class="ap-k">Your tier this term</span><b>${tr[0]} <em>#${st.pos}</em></b><small>of ${st.of} students in your batches · ${nx ? (nx[1] - st.overall) + '% to ' + nx[0] : 'top tier reached'}</small><div class="ladder">${TIERS.map(t => `<i class="${t[0] === tr[0] ? 'on' : st.overall >= t[1] ? 'done' : ''}">${t[0]}</i>`).join('')}</div></div></div>
          ${panel('Leaderboard', 'Overall %', `<div class="ap-board">${st.peers.map((p, i) => `<div class="row ${p.id === s.id ? 'me' : ''}"><span class="n">${i + 1}</span><span class="nm">${p.id === s.id ? esc(p.name) + ' (you)' : p.board ? esc(p.name) : 'Hidden student'}</span><span class="trk"><i style="--w:${p.p}%"></i></span><b>${p.p}%</b></div>`).join('')}</div>`, '" data-rv="')}
          <label class="ap-switch" data-rv><input type="checkbox" id="apBoard" ${s.board ? 'checked' : ''}><span></span>Show my name on the leaderboard</label>`;
        }
        if (v === 'fees') {
          const f = db.fees[s.id] || [];
          return topbar('Fees', 'Student portal') + `<div class="ap-grid g21">${panel('Fee status', 'Monthly', `<div class="ap-list">${f.slice().reverse().map(x => `<div class="row"><span class="ico">${ic.fee}</span><div><b>${esc(x.month)}</b><small>${x.slip ? esc(x.slip) : x.status === 'review' ? 'Slip sent · awaiting the front desk' : 'No slip uploaded yet'}</small></div><span class="pill ${x.status}">${x.status === 'paid' ? 'Paid' : x.status === 'review' ? 'In review' : 'Due'}</span></div>`).join('')}</div>`, '" data-rv="')}
          ${panel('Upload a fee slip', '', `<p class="ap-p">Photo of the bank slip or transfer screenshot. The front desk confirms it and the receipt appears here.</p><label class="ap-drop"><input type="file" accept="image/*,application/pdf" id="apSlip">${ic.up}<span>Tap to choose a photo</span></label><button class="ap-btn" data-slip>Send for review ${ic.arr}</button>`, '" data-rv="')}</div>`;
        }
        if (v === 'notices') {
          localStorage.setItem('hma-seen-' + s.id, JSON.stringify(db.notices.map(n => n.id)));
          return topbar('Notices', 'Student portal') + `<div class="ap-feed">${db.notices.map(n => `<article class="ap-post" data-rv><span class="when">${fmtL(n.date)}</span><span class="tag">${esc(n.tag)}</span><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><small>Sir Hamza Ali Polani</small></article>`).join('')}</div>`;
        }
        if (v === 'profile') {
          return topbar('Profile', 'Student portal') + `<div class="ap-grid g2">${panel('Your details', '', `<dl class="ap-dl"><dt>Name</dt><dd>${esc(s.name)}</dd><dt>Student ID</dt><dd>${s.id}</dd><dt>Batch</dt><dd>${esc(s.batch)}</dd><dt>Mode</dt><dd>${esc(s.mode)}</dd><dt>Syllabus</dt><dd>O Level Pakistan Studies 2059</dd><dt>Joined</dt><dd>${fmt(s.joined)}</dd></dl>`, '" data-rv="')}
          ${panel('Settings', '', `<label class="ap-switch"><input type="checkbox" id="apBoard" ${s.board ? 'checked' : ''}><span></span>Show my name on the leaderboard</label><label class="ap-switch"><input type="checkbox" id="apDark" ${document.documentElement.dataset.theme === 'ink' ? 'checked' : ''}><span></span>Dark theme</label><button class="ap-btn ghost" data-out>Sign out ${ic.out}</button>`, '" data-rv="')}</div>`;
        }
        return '';
      }
    });
    bindStudent(db, s, go);
  }
  function bindStudent(db, s, go) {
    document.addEventListener('click', e => {
      const n = e.target.closest('[data-note]');
      if (n) { const note = db.notes.find(x => x.id === n.dataset.note); modal(`<div class="ap-reader" data-wm="${s.id} · ${esc(s.name)}"><span class="ap-k">${note.paper} · ${note.pages} pages</span><h2>${esc(note.title)}</h2>${[1, 2, 3].map(i => `<p>${['The question asks you to explain, so every paragraph needs a reason and its development: what happened, why it mattered, and how it links to the question.', 'Use dates as anchors. Examiners reward a precise date that supports the point, not a list of dates without explanation.', 'For 14-mark questions, write three explained factors including the one in the question, then reach a judgement that compares them.'][i - 1]}</p>`).join('')}<div class="wm" aria-hidden="true">${(s.id + ' · ').repeat(40)}</div></div>`); return; }
      const l = e.target.closest('[data-lec]');
      if (l) { const lec = db.lectures.find(x => x.id === l.dataset.lec); modal(`<div class="ap-player"><div class="scr"><img src="${img(lec.img)}" alt=""><span class="pb">${ic.play}</span><span class="wm">${s.id}</span></div><span class="ap-k">${lec.paper} · ${lec.mins} min · ${fmt(lec.date)}</span><h2>${esc(lec.title)}</h2><p class="ap-p">Recorded live with Sir Hamza. In the full portal this plays the protected recording.</p></div>`); return; }
      if (e.target.closest('[data-join]')) { toast('Demo: you would join Sir Hamza’s live class now. Attendance marked.'); return; }
      if (e.target.closest('[data-print]')) { toast('Demo: your PDF report card would download now.'); return; }
      if (e.target.closest('[data-slip]')) {
        const f = $('#apSlip'); if (!f || !f.files.length) { toast('Choose a photo of the slip first.'); return; }
        const cur = db.fees[s.id][db.fees[s.id].length - 1]; if (cur.status !== 'paid') { cur.status = 'review'; cur.slip = null; }
        DB.save(db); toast('Slip sent. The front desk will confirm it.'); go('fees'); return;
      }
    });
    document.addEventListener('change', e => {
      if (e.target.id === 'apBoard') { s.board = e.target.checked; DB.save(db); toast(s.board ? 'Your name shows on the leaderboard.' : 'You are hidden on the leaderboard.'); }
      if (e.target.id === 'apDark') setTheme(e.target.checked ? 'ink' : 'paper');
      if (e.target.id === 'apSlip' && e.target.files[0]) { const sp = e.target.parentElement.querySelector('span'); sp.textContent = e.target.files[0].name; e.target.parentElement.classList.add('has'); }
    });
  }

  /* ================================================ PARENT */
  function parent(db, p) {
    let kid = p.kids[0];
    const tabs = [['home', 'Overview', 'home'], ['results', 'Results', 'chart'], ['attendance', 'Attendance', 'att'], ['fees', 'Fees', 'fee'], ['notices', 'Notices', 'bell'], ['message', 'Message Sir', 'msg']];
    const kidBar = () => p.kids.length > 1 ? `<div class="ap-kids" data-rv>${p.kids.map(id => { const k = db.students.find(x => x.id === id); return `<button data-kid="${id}" class="${id === kid ? 'on' : ''}"><span class="ap-av">${k.name[0]}</span>${esc(first(k.name))}<small>${esc(k.batch.split(' · ')[0])}</small></button>`; }).join('')}</div>` : '';
    const go = shell({
      role: 'parent', who: p.name, sub: p.id + ' · ' + p.kids.length + (p.kids.length > 1 ? ' children' : ' child'), tabs,
      render(v) {
        const s = db.students.find(x => x.id === kid), st = stats(db, s), res = db.results[s.id] || [];
        if (v === 'home') {
          const f = (db.fees[s.id] || []).slice(-1)[0];
          return topbar(`${esc(first(s.name))}’s <em>term.</em>`, 'Parent portal') + kidBar() +
          `<div class="ap-cover" data-rv><img src="/assets/img/hamza-teaching.webp" alt=""><div class="cv-t"><span class="ap-k">Parent of ${esc(s.name)}</span><b>${esc(p.name)}</b><small>${s.id} · ${esc(s.batch)} · ${esc(s.mode)}</small></div><div class="cv-badges"><span class="g">${ring(st.attP, 'Attendance')}</span></div></div>
          <div class="ap-stats" data-rv>${stat('Overall', st.overall + '<small>%</small>', grade(st.overall) + ' average')}${stat('Position', '#' + st.pos + '<small> / ' + st.of + '</small>', 'in the batch')}${stat('Missed', st.missed, st.missed >= 3 ? 'Sir Hamza has been told' : 'classes this term', st.missed >= 3 ? 'warn' : 'ok')}${stat('Fee', f.status === 'paid' ? 'Paid' : 'Due', f.month, f.status === 'paid' ? 'ok' : 'warn')}</div>
          <div class="ap-grid g21">${panel('Marks over time', 'Both papers', chart([...res].sort((a, b) => a.date.localeCompare(b.date)).slice(-12).map(r => ({ v: pct(r), l: r.topic }))), '" data-rv="')}
          ${panel('From Sir Hamza', 'Latest note', `<blockquote class="ap-quote">“${esc(first(s.name))} writes well-developed explanations. The next step is the judgement in 14-mark answers; we are practising that in class.”</blockquote><small class="ap-fine">Sent with the October report card</small><button class="ap-link" data-v="message">Reply to Sir Hamza ${ic.arr}</button>`, '" data-rv="')}</div>`;
        }
        if (v === 'results') {
          const rows = [...res].sort((a, b) => b.date.localeCompare(a.date));
          return topbar('Results', 'Parent portal') + kidBar() + `<div class="ap-stats" data-rv>${stat('Paper 1', st.p1 + '<small>%</small>', grade(st.p1) + ' · History')}${stat('Paper 2', st.p2 + '<small>%</small>', grade(st.p2) + ' · Geography')}${stat('Tests', rows.length, 'this term')}${stat('Weak topics', st.weak.length, st.weak.slice(0, 2).join(', ') || 'none')}</div>` + panel('Every test', '', `<div class="ap-table"><div class="th"><span>Date</span><span>Topic</span><span>Paper</span><span>Marks</span><span>%</span><span>Grade</span></div>${rows.map(r => `<div class="tr"><span>${fmt(r.date)}</span><span><b>${esc(r.topic)}</b></span><span>${r.paper.split(' · ')[0]}</span><span>${r.score}/${r.max}</span><span><i class="tbar" style="--w:${pct(r)}%"></i>${pct(r)}%</span><span class="gr">${grade(pct(r))}</span></div>`).join('')}</div>`, '" data-rv="') + `<button class="ap-btn ghost" data-print data-rv>Download report card ${ic.up}</button>`;
        }
        if (v === 'attendance') {
          const att = db.attendance[s.id] || [];
          return topbar('Attendance', 'Parent portal') + kidBar() + `<div class="ap-stats" data-rv>${stat('Present', att.filter(a => a.status === 'present').length, 'classes')}${stat('Late', att.filter(a => a.status === 'late').length, 'arrived after start')}${stat('Absent', st.missed, 'you were alerted each time', st.missed ? 'warn' : 'ok')}${stat('Rate', st.attP + '<small>%</small>', 'this term')}</div>` +
          panel('Last six weeks', '<span class="lg"><i class="present"></i>present <i class="late"></i>late <i class="absent"></i>absent</span>', `<div class="ap-att">${att.map(a => `<span class="${a.status}" title="${fmtL(a.date)} · ${a.paper} · ${a.status}"><small>${fmt(a.date)}</small><b>${a.paper === P1 ? 'P1' : 'P2'}</b></span>`).join('')}</div>`, '" data-rv="');
        }
        if (v === 'fees') {
          const f = db.fees[s.id] || [];
          return topbar('Fees', 'Parent portal') + kidBar() + panel('Fee status', 'Monthly', `<div class="ap-list">${f.slice().reverse().map(x => `<div class="row"><span class="ico">${ic.fee}</span><div><b>${esc(x.month)}</b><small>${x.slip ? esc(x.slip) + ' · receipt ready' : 'Awaiting payment'}</small></div><span class="pill ${x.status}">${x.status === 'paid' ? 'Paid' : x.status === 'review' ? 'In review' : 'Due'}</span></div>`).join('')}</div>`, '" data-rv="');
        }
        if (v === 'notices') return topbar('Notices', 'Parent portal') + `<div class="ap-feed">${db.notices.map(n => `<article class="ap-post" data-rv><span class="when">${fmtL(n.date)}</span><span class="tag">${esc(n.tag)}</span><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><small>Sir Hamza Ali Polani</small></article>`).join('')}</div>`;
        if (v === 'message') {
          const th = db.messages[p.id] || [{ from: 'sir', t: 'Assalam o alaikum. You can message me here about ' + first(s.name) + '’s progress, absences or fees. My team replies within a day.', at: d(6) }];
          return topbar('Message Sir Hamza', 'Parent portal') + `<div class="ap-chat" data-rv><div class="ap-thread" id="apThread">${th.map(m => `<div class="ap-msg ${m.from}"><p>${esc(m.t)}</p><small>${m.from === 'sir' ? 'Sir Hamza' : 'You'} · ${fmt(m.at)}</small></div>`).join('')}</div><form class="ap-send" id="apSend"><input id="apMsg" placeholder="Write to Sir Hamza…" autocomplete="off" aria-label="Message"><button class="ap-btn" type="submit" aria-label="Send">${ic.send}</button></form></div>`;
        }
        return '';
      }
    });
    document.addEventListener('click', e => {
      const k = e.target.closest('[data-kid]'); if (k) { kid = k.dataset.kid; go((location.hash.slice(1) || 'home')); }
      if (e.target.closest('[data-print]')) toast('Demo: the PDF report card would download now.');
    });
    document.addEventListener('submit', e => {
      if (e.target.id !== 'apSend') return; e.preventDefault();
      const i = $('#apMsg'), t = i.value.trim(); if (!t) return;
      const th = db.messages[p.id] || (db.messages[p.id] = [{ from: 'sir', t: 'Assalam o alaikum. You can message me here about your child’s progress, absences or fees. My team replies within a day.', at: d(6) }]);
      th.push({ from: 'me', t, at: d(0) }); DB.save(db); go('message');
      setTimeout(() => { th.push({ from: 'sir', t: 'Thank you, noted. Sir Hamza’s team will get back to you today. (Demo reply)', at: d(0) }); DB.save(db); if (location.hash === '#message') go('message'); }, 1400);
    });
  }

  /* ------------------------------------------------ theme + gate + boot */
  function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('hmaTheme3', t); } catch (e) {} const b = $('#apTheme'); if (b) b.innerHTML = (t === 'ink' ? ic.sun : ic.moon) + `<span>${t === 'ink' ? 'Light' : 'Dark'} theme</span>`; }
  function gate(db) {
    document.body.classList.add('ap-gating');
    const g = $('#apGate'); g.hidden = false;
    const card = (role, id, name, sub, im) => `<button class="ap-pick" data-pick="${role}:${id}"><span class="im"><img src="${im}" alt=""></span><span class="t"><small>${role === 'student' ? 'Student' : 'Parent'} · ${id}</small><b>${esc(name)}</b><span>${esc(sub)}</span></span><span class="go">${ic.arr}</span></button>`;
    g.innerHTML = `<div class="ap-gate-in"><a class="ap-brand" href="/"><img src="/assets/img/hma-mark-sm.webp" alt="" width="64" height="64"><span><b>Sir Hamza Ali Polani</b><small>Portal demo</small></span></a>
      <h1>Pick a <em>demo account.</em></h1><p>Everything here is sample data that lives only in this browser. Real students sign in with the code Sir Hamza gives each batch.</p>
      <div class="ap-picks">${card('student', 'HMA-0101', 'Ayesha Khan', 'O2 · Saturday batch · Verge campus', '/assets/img/plates/plassey-full.webp')}${card('parent', 'P-201', 'Mr. Imran Khan', 'Parent of Ayesha and Ibrahim', '/assets/img/hamza-teaching.webp')}</div>
      <form class="ap-mine" id="apMine"><span class="ap-k">Or make your own</span><input id="apName" placeholder="Your name" autocomplete="name" required><button class="ap-btn" type="submit">Create my demo account ${ic.arr}</button></form>
      <a class="ap-back" href="/portal">Back to sign in</a></div>`;
    g.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (!b) return; const [role, id] = b.dataset.pick.split(':'); DB.session({ role, id }); location.replace('/dashboard'); });
    $('#apMine').addEventListener('submit', e => {
      e.preventDefault(); const name = $('#apName').value.trim().replace(/\s+/g, ' '); if (name.length < 2) return;
      const id = 'HMA-0' + db.nextStudent++, pid = 'P-' + db.nextParent++;
      db.students.push({ id, name, batch: 'O2 · Demo batch', mode: 'Online', parentId: pid, pass: 'HMA-DEMO', joined: d(0), board: true, k: 9 });
      db.parents.push({ id: pid, name: 'Parent of ' + first(name), pass: 'HMA-DEMO', kids: [id] });
      db.results[id] = []; db.attendance[id] = []; db.checks[id] = []; db.fees[id] = [{ month: today.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), status: 'due', slip: null }];
      [[P1, T1], [P2, T2]].forEach(([pp, T], k) => { for (let t = 0; t < 3; t++) db.results[id].push({ paper: pp, topic: T[t + k], test: 'Diagnostic ' + (t + 1), date: d(20 - t * 7 - k), score: Math.round(25 * (.58 + Math.random() * .3)), max: 25 }); });
      for (let i = 20; i >= 1; i--) { const wd = new Date(today); wd.setDate(wd.getDate() - i); if (![3, 6, 0].includes(wd.getDay())) continue; db.attendance[id].push({ date: d(i), paper: wd.getDay() === 3 ? P2 : P1, status: Math.random() > .1 ? 'present' : 'absent' }); }
      DB.save(db); DB.session({ role: 'student', id }); location.replace('/dashboard');
    });
  }
  function boot() {
    setTheme(document.documentElement.dataset.theme || 'paper');
    $('#apTheme').addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'ink' ? 'paper' : 'ink'));
    const db = DB.get(), q = new URLSearchParams(location.search).get('demo');
    if (q === 'student') DB.session({ role: 'student', id: 'HMA-0101' });
    if (q === 'parent') DB.session({ role: 'parent', id: 'P-201' });
    if (q) history.replaceState(null, '', '/dashboard' + location.hash);
    const ses = DB.session();
    const s = ses && ses.role === 'student' && db.students.find(x => x.id === ses.id), p = ses && ses.role === 'parent' && db.parents.find(x => x.id === ses.id);
    if (s) student(db, s); else if (p) parent(db, p); else gate(db);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); document.body.classList.remove('more'); } });
    document.addEventListener('visibilitychange', () => document.body.classList.toggle('blur', document.hidden));
    document.documentElement.classList.add('ap-ready');
  }
  boot();
})();
