const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
const theme = document.querySelector('#theme');
const root = document.documentElement;

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => {
  toggleMenu(!nav.classList.contains('open'));
  if (nav.classList.contains('open')) requestAnimationFrame(() => nav.querySelector('a').focus());
});
nav.addEventListener('click', () => toggleMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) toggleMenu(false);
});
root.classList.add('ready');

function applyTheme(dark) {
  root.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', dark);
  theme.querySelector('path').setAttribute('d', dark
    ? 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'
    : 'M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z');
}
try {
  applyTheme(localStorage.getItem('theme') === 'dark');
} catch { /* Storage may be blocked. */ }
theme.hidden = false;
theme.addEventListener('click', () => {
  const dark = !root.classList.contains('dark');
  applyTheme(dark);
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch { /* Keep the selection for this page. */ }
});

const now = new Date();
const hour = now.getHours();
document.querySelector('#year').textContent = now.getFullYear();
document.querySelector('#greeting').textContent =
  hour < 12 ? 'Good morning!' : hour < 18 ? 'Good afternoon!' : 'Good evening!';

const sections = [...document.querySelectorAll('main section')];
function highlight() {
  const active = sections.filter(section => section.getBoundingClientRect().top <= 150).pop();
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === '#' + active?.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlight, { passive:true });
window.addEventListener('resize', highlight);
highlight();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    }
  });
  sections.slice(1).forEach(section => observer.observe(section.firstElementChild));
}
