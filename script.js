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
