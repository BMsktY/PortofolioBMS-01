document.getElementById('yr').textContent = new Date().getFullYear();

const clock = document.getElementById('clock');
const tick = () => {
  clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta' });
};
tick();
setInterval(tick, 1000);

// Count-up stats
const countUp = (el) => {
  const end = +el.dataset.count; let n = 0;
  const step = () => { n++; el.textContent = n + (n === end && end >= 10 ? '+' : ''); if (n < end) setTimeout(step, 60); };
  step();
};

// Reveal sections on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target);
      e.target.querySelectorAll('[data-count]').forEach(countUp); }
  });
}, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.section').forEach((s) => { s.classList.add('reveal'); io.observe(s); });

// Highlight current nav link
const links = [...document.querySelectorAll('.nav ul a')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));
