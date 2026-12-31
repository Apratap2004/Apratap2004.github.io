const box = document.getElementById('box');

// Hide photos that are not added yet, so the placeholder shows
document.querySelectorAll('.plate img, .shot img').forEach(img => {
  const hide = () => {
    img.style.display = 'none';
    img.closest('.cert')?.classList.add('nophoto');
  };
  img.addEventListener('error', hide);
  if (img.complete && !img.naturalWidth) hide();
});

// Click a certificate to see it large
document.querySelectorAll('.shot').forEach(btn => btn.addEventListener('click', () => {
  const img = btn.querySelector('img');
  if (!img.naturalWidth) return;
  box.querySelector('img').src = img.src;
  box.querySelector('img').alt = img.alt;
  box.showModal();
}));

// Scroll progress bar and active menu link
const links = [...document.querySelectorAll('nav a')];
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.getElementById('bar').style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
  let current;
  links.forEach(a => {
    if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight / 2) current = a;
  });
  links.forEach(a => a.classList.toggle('on', a === current));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Silver light that follows the mouse on project cards
document.querySelectorAll('.project').forEach(card => card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--x', e.clientX - r.left + 'px');
  card.style.setProperty('--y', e.clientY - r.top + 'px');
}));

// Copy email button
const copy = document.getElementById('copy');
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('ayushmanpratap147@gmail.com');
    copy.textContent = 'Email copied';
  } catch {
    copy.textContent = 'ayushmanpratap147@gmail.com';
  }
});

// Typing effect for the role line
const roles = ['Java Developer', 'Spring Boot Developer', 'Python and OpenCV Builder'];
const roleEl = document.getElementById('role');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let r = 0, n = roles[0].length, step = -1;
  (function type() {
    n += step;
    roleEl.textContent = roles[r].slice(0, n);
    let wait = step > 0 ? 80 : 40;
    if (n === roles[r].length) { step = -1; wait = 1600; }
    if (n === 0) { step = 1; r = (r + 1) % roles.length; }
    setTimeout(type, wait);
  })();
}

// Cards appear as you scroll
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.1 });
  document.querySelectorAll('.project, .cert, #education li, .about').forEach(el => {
    el.classList.add('reveal');
    io.observe(el);
  });
}

// Keyword match demo
document.getElementById('match').addEventListener('click', () => {
  const list = id => [...new Set(document.getElementById(id).value.split(',').map(s => s.trim().toLowerCase()).filter(Boolean))];
  const mine = list('mine'), job = list('job');
  const found = job.filter(s => mine.includes(s)), missing = job.filter(s => !mine.includes(s));
  document.getElementById('result').textContent = job.length
    ? `Match: ${Math.round(found.length / job.length * 100)}%. Matched: ${found.join(', ') || 'none'}. Missing: ${missing.join(', ') || 'none'}.`
    : 'Add at least one job skill.';
});

// 3D tilt: cards and photo follow the mouse
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  const tilt = (area, el, max) => {
    area.addEventListener('pointermove', e => {
      const r = area.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.classList.add('live');
      el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`;
    });
    area.addEventListener('pointerleave', () => el.style.transform = '');
  };
  document.querySelectorAll('.project, .cert').forEach(card => tilt(card, card, 10));
  tilt(document.querySelector('.hero'), document.querySelector('.plate'), 24);
}

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Star field with depth, moves with the mouse
const sky = document.getElementById('sky'), ctx = sky.getContext('2d');
const stars = Array.from({ length: 140 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
let mx = 0, my = 0;
function size() { sky.width = innerWidth; sky.height = innerHeight; if (calm) draw(); }
function draw() {
  ctx.clearRect(0, 0, sky.width, sky.height);
  for (const s of stars) {
    if (!calm) s.z -= 0.0015;
    if (s.z <= 0.05) s.z = 1;
    const x = sky.width / 2 + (s.x * sky.width / 3) / s.z + mx * (1 - s.z) * 60;
    const y = sky.height / 2 + (s.y * sky.height / 3) / s.z + my * (1 - s.z) * 60;
    ctx.fillStyle = `rgba(255,180,130,${1 - s.z})`;
    ctx.beginPath();
    ctx.arc(x, y, (1 - s.z) * 2.2, 0, 7);
    ctx.fill();
  }
  const pts = stars.map(s => [sky.width / 2 + (s.x * sky.width / 3) / s.z, sky.height / 2 + (s.y * sky.height / 3) / s.z]);
  ctx.strokeStyle = 'rgba(255,140,90,.12)';
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++)
      if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < 110) { ctx.moveTo(...pts[i]); ctx.lineTo(...pts[j]); }
  ctx.stroke();
  if (!calm) requestAnimationFrame(draw);
}
addEventListener('resize', size);
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
size();
if (!calm) draw();

if (!calm) {
  // Phone tilt moves the photo
  const plate = document.querySelector('.plate');
  const onTilt = e => {
    if (e.gamma === null) return;
    const x = Math.max(-20, Math.min(20, e.gamma)), y = Math.max(-20, Math.min(20, e.beta - 45));
    plate.style.transform = `perspective(900px) rotateY(${x / 2}deg) rotateX(${-y / 2}deg)`;
  };
  const listen = () => addEventListener('deviceorientation', onTilt);
  if (window.DeviceOrientationEvent?.requestPermission) {
    addEventListener('click', () => DeviceOrientationEvent.requestPermission()
      .then(state => { if (state === 'granted') listen(); }).catch(() => {}), { once: true });
  } else listen();
}

// ---- Polished motion ----
if (!calm) {
  // Hero comes in line by line (after the intro, if it is showing)
  const hero = document.querySelectorAll('.hero > div:first-child > *, .plate');
  const enter = () => hero.forEach((el, i) => el.animate(
    [{ opacity: 0, translate: '0 28px', filter: 'blur(6px)' }, { opacity: 1, translate: '0 0', filter: 'blur(0)' }],
    { duration: 800, delay: i * 110, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }
  ));
  const intro = document.getElementById('intro');
  if (intro) {
    new MutationObserver((_, o) => {
      if (document.body.classList.contains('ready')) { o.disconnect(); enter(); }
    }).observe(document.body, { attributes: true });
  } else enter();

  // Headings, chips and contact boxes appear one after another; numbers count up
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    const items = e.target.matches('dd, address') ? [...e.target.children] : [e.target];
    items.forEach((el, i) => el.animate(
      [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }],
      { duration: 600, delay: i * 70, easing: 'ease-out', fill: 'backwards' }
    ));
    const num = e.target.querySelector('b');
    if (num && e.target.closest('.facts')) {
      const end = parseFloat(num.textContent), places = (num.textContent.split('.')[1] || '').length;
      const start = performance.now();
      requestAnimationFrame(function tick(now) {
        const p = Math.min(1, (now - start) / 1400);
        num.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(places);
        if (p < 1) requestAnimationFrame(tick);
      });
    }
    if (e.target.matches('h2')) e.target.classList.add('drawn');
  }), { threshold: 0.3 });
  document.querySelectorAll('h2, dd, address, .facts li').forEach(el => seen.observe(el));
}

// Project filter
const chips = document.querySelectorAll('.filters button');
chips.forEach(btn => btn.addEventListener('click', () => {
  chips.forEach(b => b.setAttribute('aria-pressed', b === btn));
  document.querySelectorAll('.project').forEach(card => {
    const stack = card.querySelector('.stack').textContent + ',';
    card.hidden = btn.dataset.f !== 'all' && !stack.includes(btn.dataset.f);
    card.classList.add('in');
  });
}));

// Mobile menu
const menu = document.getElementById('menu'), navBox = document.querySelector('nav');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', navBox.classList.toggle('open')));
navBox.addEventListener('click', () => { navBox.classList.remove('open'); menu.setAttribute('aria-expanded', false); });
