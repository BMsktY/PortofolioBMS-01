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
    if (e.isIntersecting) {
      e.target.classList.add('in'); io.unobserve(e.target);
      e.target.querySelectorAll('[data-count]').forEach(countUp);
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
