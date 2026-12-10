const $ = (s) => document.querySelector(s);
$('#yr').textContent = new Date().getFullYear();

// Alert boot: click to skip, auto-remove
const alertEl = $('#alert');
const killAlert = () => alertEl && alertEl.classList.add('gone');
alertEl?.addEventListener('click', killAlert);
setTimeout(killAlert, 2900);

// Clocks
const fmt = (tz) => new Date().toLocaleTimeString('en-GB', { timeZone: tz });
const tick = () => {
  $('#clock').textContent = fmt('Asia/Jakarta');
  $('#navclock').textContent = fmt('Asia/Tokyo');
};
tick(); setInterval(tick, 1000);

// Activity timer counting down from 5:00:00 (min:sec:centisec)
let remain = 5 * 60 * 100;
const timerEl = $('#timer');
setInterval(() => {
  remain = remain > 0 ? remain - 1 : 5 * 60 * 100;
  const m = Math.floor(remain / 6000), s = Math.floor(remain / 100) % 60, c = remain % 100;
  timerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(c).padStart(2, '0')}`;
}, 10);

// Sync ratio climbs then jitters
const syncEl = $('#sync');
let sync = 0;
const syncUp = setInterval(() => {
  sync += 3.7;
  if (sync >= 98.4) { sync = 98.4; clearInterval(syncUp);
    setInterval(() => { syncEl.textContent = (97.5 + Math.random() * 1.8).toFixed(1); }, 900); }
  syncEl.textContent = sync.toFixed(1);
}, 60);

// Count-up stats
const countUp = (el) => {
  const end = +el.dataset.count; let n = 0;
  const step = () => { n++; el.textContent = n + (n === end && end >= 10 ? '+' : ''); if (n < end) setTimeout(step, 60); };
  step();
};

// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    // toggle so animations replay every time a section re-enters
    if (e.isIntersecting) {
      if (!e.target.classList.contains('in')) e.target.querySelectorAll('[data-count]').forEach(countUp);
      e.target.classList.add('in');
    } else {
      e.target.classList.remove('in');
    }
  });
}, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.section').forEach((s) => { s.classList.add('reveal'); io.observe(s); });

// Nav highlight
const links = [...document.querySelectorAll('.nav ul a')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));

// Psychograph waves (canvas)
const cv = $('#wave');
if (cv) {
  const ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const resize = () => { cv.width = cv.clientWidth * devicePixelRatio; cv.height = 180 * devicePixelRatio; };
  resize(); addEventListener('resize', resize);
  let t = 0;
  const draw = () => {
    const w = cv.width, h = cv.height, dpr = devicePixelRatio;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,46,63,.12)'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40 * dpr) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 30 * dpr) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    for (let k = 0; k < 14; k++) {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(255,46,63,${0.15 + (k % 4) * 0.12})`;
      ctx.lineWidth = k === 0 ? 2.2 * dpr : 1 * dpr;
      for (let x = 0; x <= w; x += 4) {
        const p = x / w;
        const y = h / 2 + Math.sin(p * Math.PI * 2 * 1.5 + t + k * 0.22) * (h * 0.36) * Math.sin(p * Math.PI) * Math.cos(t * 0.6 + k * 0.1);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    t += 0.025;
    if (!still) requestAnimationFrame(draw);
  };
  draw();
}

/* ================= v3 INTERACTIONS ================= */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mission dossiers — edit these with real project details
const OPS = [
  { code: 'OP-001 · 危険度 A · UI/UX', title: 'Tactical Command Dashboard',
    brief: 'A monitoring dashboard for an operations team that needed to see the state of many systems at a glance.',
    role: 'UI/UX designer — research, wireframes, visual design and the component library.',
    out: 'Cleaner hierarchy and faster scanning: critical alerts are visible in under 3 seconds.',
    tools: ['Figma', 'React', 'Charts'] },
  { code: 'OP-002 · 危険度 B · WEB APP', title: 'Inventory Matrix',
    brief: 'Stock and asset tracking for a small business that was still using spreadsheets.',
    role: 'Full-stack developer — database design, Laravel back end and admin UI.',
    out: 'Role-based access, stock alerts and monthly reports in one place.',
    tools: ['Laravel', 'MySQL', 'Blade'] },
  { code: 'OP-003 · 危険度 B · BRANDING', title: 'Analog Audio Cover Art',
    brief: 'Visual identity and a cover series for an independent music project.',
    role: 'Graphic designer — concept, typography, illustration and print files.',
    out: 'A consistent series of covers and social assets for each release.',
    tools: ['Illustrator', 'Photoshop'] },
  { code: 'OP-004 · 危険度 S · SYSTEM', title: 'Resource Distribution Hub',
    brief: 'An internal tool to plan and distribute resources across several teams.',
    role: 'Front-end developer and systems analyst.',
    out: 'One shared schedule instead of scattered chats and sheets.',
    tools: ['Vue', 'REST API'] },
];
const dlg = $('#dossier');
let lastCard = null;
const openOp = (i, card) => {
  const o = OPS[i]; lastCard = card;
  $('#d-meta').textContent = o.code;
  $('#d-title').textContent = o.title;
  $('#d-brief').textContent = o.brief;
  $('#d-role').textContent = o.role;
  $('#d-out').textContent = o.out;
  $('#d-tools').innerHTML = o.tools.map((t) => `<li>${t}</li>`).join('');
  $('#d-visual b').textContent = String(i + 1).padStart(2, '0');
  const info = dlg.querySelector('.d-info');
  info.classList.remove('reveal-lines'); void info.offsetWidth; info.classList.add('reveal-lines');
  [...info.children].forEach((c, k) => (c.style.animationDelay = 0.15 + k * 0.06 + 's'));
  dlg.showModal();
  scramble($('#d-title'));
};
document.querySelectorAll('.work').forEach((card) => {
  const i = +card.dataset.op;
  card.addEventListener('click', () => openOp(i, card));
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openOp(i, card); } });
  // tilt + spotlight
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
    if (!reduce) card.style.transform = `perspective(800px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});
$('#d-close').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => lastCard && lastCard.focus());

// Text scramble / decode
const GLYPHS = '█▓▒░<>/\\[]=+*#01アイウエオカキ';
function scramble(el) {
  if (reduce) return;
  const final = el.textContent; let f = 0;
  const run = () => {
    el.textContent = final.split('').map((ch, i) => (i < f / 2 || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    if (f++ < final.length * 2) requestAnimationFrame(run); else el.textContent = final;
  };
  run();
}
const tcObs = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) e.target.querySelectorAll('.tc-ep').forEach(scramble);
}), { threshold: 0.4 });
document.querySelectorAll('.titlecard').forEach((t) => tcObs.observe(t));

// Scroll progress
const prog = $('#progress');
addEventListener('scroll', () => {
  const h = document.documentElement;
  prog.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight)})`;
}, { passive: true });

// Reticle cursor
const ret = $('#reticle'), rl = $('#rlabel');
if (matchMedia('(hover:hover)').matches && !reduce) {
  document.body.classList.add('has-reticle');
  let tx = 0, ty = 0, cx = 0, cy = 0;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; });
  const follow = () => {
    cx += (tx - cx) * 0.25; cy += (ty - cy) * 0.25;
    ret.style.left = cx + 'px'; ret.style.top = cy + 'px';
    rl.style.left = cx + 22 + 'px'; rl.style.top = cy + 18 + 'px';
    requestAnimationFrame(follow);
  };
  follow();
  document.querySelectorAll('a,button,.work,.mecha').forEach((el) => {
    el.addEventListener('pointerenter', () => { ret.classList.add('hot'); rl.style.opacity = 1; rl.textContent = el.classList.contains('mecha') ? 'OVERDRIVE' : el.classList.contains('work') ? 'OPEN FILE' : 'LOCK'; });
    el.addEventListener('pointerleave', () => { ret.classList.remove('hot'); rl.style.opacity = 0; });
  });
}

// Magnetic buttons
if (!reduce) document.querySelectorAll('.btn').forEach((b) => {
  b.addEventListener('pointermove', (e) => {
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
  });
  b.addEventListener('pointerleave', () => { b.style.transform = ''; });
});

// Mecha: parallax to mouse + click overdrive
const mecha = $('.mecha');
if (mecha && !reduce) {
  const svg = mecha.querySelector('svg');
  $('.hero').addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    svg.style.transform = `perspective(900px) rotateY(${x * 18}deg) rotateX(${-y * 12}deg)`;
  });
}
mecha?.addEventListener('click', () => {
  if (mecha.classList.contains('berserk')) return;
  mecha.classList.add('berserk');
  if (!reduce) {
    document.body.classList.add('shake'); $('#flash').classList.add('go');
    setTimeout(() => { document.body.classList.remove('shake'); $('#flash').classList.remove('go'); }, 520);
  }
  syncEl.textContent = '400.0';
  setTimeout(() => mecha.classList.remove('berserk'), 2500);
});

/* ================= v4 ================= */
// Replay hero animations when scrolling back to top
const hero = $('.hero');
let heroSeen = false;
new IntersectionObserver(([e]) => {
  if (e.isIntersecting) {
    if (heroSeen) {
      hero.classList.remove('again'); hero.classList.add('replay'); void hero.offsetWidth;
      hero.classList.remove('replay'); hero.classList.add('again');
      $('h1 .accent-box').replaceWith($('h1 .accent-box').cloneNode(true)); // restart wipe
      scramble($('.serif-kicker'));
    }
  } else heroSeen = true;
}, { threshold: 0.25 }).observe(hero);

// Interactive portrait: tilt + click/Enter to scan
const pt = $('.portrait');
if (pt) {
  const frame = pt.querySelector('.portrait-frame');
  if (!reduce) {
    pt.addEventListener('pointermove', (e) => {
      const r = frame.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg) scale(1.03)`;
    });
    pt.addEventListener('pointerleave', () => { frame.style.transform = ''; });
  }
  const scan = () => {
    pt.classList.remove('scanning'); void pt.offsetWidth; pt.classList.add('scanning');
    pt.querySelector('.okbox').textContent = 'SCANNING';
    clearTimeout(pt._t);
    pt._t = setTimeout(() => { pt.classList.remove('scanning'); pt.querySelector('.okbox').textContent = 'CHECK OK'; }, 3200);
  };
  pt.addEventListener('click', scan);
  pt.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scan(); } });
  if (ret) {
    pt.addEventListener('pointerenter', () => { ret.classList.add('hot'); rl.style.opacity = 1; rl.textContent = 'SCAN'; });
    pt.addEventListener('pointerleave', () => { ret.classList.remove('hot'); rl.style.opacity = 0; });
  }
}
