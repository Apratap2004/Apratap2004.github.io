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
