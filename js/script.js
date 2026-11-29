const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const mobile = window.matchMedia('(max-width: 47.99rem)');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

menu.hidden = false;
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
});
navigation.addEventListener('click', (event) => {
  if (mobile.matches && event.target.closest('a')) {
    const target = document.querySelector(event.target.hash);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    closeMenu();
  }
});
document.querySelector('.site-header').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
mobile.addEventListener('change', closeMenu);

const links = [...navigation.querySelectorAll('a')];
const sections = links.map((link) => document.querySelector(link.hash));
const header = document.querySelector('.site-header');
const progress = document.querySelector('.scroll-progress');
let scheduled = false;

function updateScroll() {
  scheduled = false;
  const remaining = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = remaining > 0 ? Math.min(1, Math.max(0, window.scrollY / remaining)) : 0;
  progress.style.transform = `scaleX(${fraction})`;

  const threshold = header.offsetHeight + Math.min(window.innerHeight * 0.3, 160);
  const active = fraction > 0.995
    ? sections.length - 1
    : sections.findLastIndex((section) => section.getBoundingClientRect().top <= threshold);
  links.forEach((link, index) => {
    if (index === Math.max(active, 0)) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function scheduleScrollUpdate() {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(updateScroll);
}

window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
window.addEventListener('resize', scheduleScrollUpdate);
updateScroll();

if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.replace('reveal-pending', 'revealed');
      observer.unobserve(target);
    });
  }, { rootMargin: '0px 0px -24px' });

  document.querySelectorAll('[data-reveal]').forEach((element) => {
    if (element.getBoundingClientRect().top >= window.innerHeight) {
      element.classList.add('reveal-pending');
      observer.observe(element);
    }
  });
}

const form = document.querySelector('.contact-form');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const subject = encodeURIComponent(`Portfolio message from ${fields.get('name')}`);
  const body = encodeURIComponent(`Name: ${fields.get('name')}\r\nEmail: ${fields.get('email')}\r\n\r\n${fields.get('message')}`);
  window.location.href = `${form.getAttribute('action')}?subject=${subject}&body=${body}`;
});
