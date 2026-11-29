const motion = matchMedia('(prefers-reduced-motion: reduce)');
const intro = document.querySelector('.intro');
const hero = document.querySelector('.hero');
const typed = document.querySelector('[data-type]');
const fullSubtitle = typed.textContent;
const pageContent = document.querySelectorAll('.skip-link, .site-header, main, footer');

function startHero() {
  intro.hidden = true;
  pageContent.forEach((element) => { element.inert = false; });
  hero.classList.add('hero-ready');
  if (motion.matches) return;
  const line = typed.parentElement;
  line.setAttribute('aria-label', fullSubtitle);
  typed.setAttribute('aria-hidden', 'true');
  line.classList.add('typing');
  let count = 0;
  const timer = setInterval(() => {
    typed.textContent = fullSubtitle.slice(0, ++count);
    if (count === fullSubtitle.length || motion.matches) {
      typed.textContent = fullSubtitle;
      line.classList.remove('typing');
      clearInterval(timer);
    }
  }, 45);
  swingBadge(14, -18, -13);
}

if (motion.matches) startHero();
else {
  pageContent.forEach((element) => { element.inert = true; });
  typed.textContent = '';
  intro.addEventListener('animationend', (event) => {
    if (event.animationName === 'curtain') startHero();
  });
  motion.addEventListener('change', () => {
    if (motion.matches && !intro.hidden) startHero();
  });
}

const badge = document.querySelector('.badge');
const lanyard = document.querySelector('.lanyard');
let badgeFrame = 0;
let drag = null;

function positionBadge(x, y, angle) {
  lanyard.style.setProperty('--x', x + 'px');
  lanyard.style.setProperty('--y', y + 'px');
  lanyard.style.setProperty('--angle', angle + 'deg');
}

function swingBadge(x, y, angle) {
  cancelAnimationFrame(badgeFrame);
  if (motion.matches) {
    positionBadge(0, 0, 0);
    return;
  }

  const start = performance.now();
  function step(now) {
    const elapsed = (now - start) / 1000;
    const spring = Math.exp(-2.5 * elapsed) * Math.cos(11 * elapsed);
    positionBadge(x * spring, y * spring, angle * spring);
    if (elapsed < 2.1 && !motion.matches) badgeFrame = requestAnimationFrame(step);
    else positionBadge(0, 0, 0);
  }
  badgeFrame = requestAnimationFrame(step);
}

badge.addEventListener('pointerdown', (event) => {
  if (motion.matches || event.button !== 0 || drag) return;
  cancelAnimationFrame(badgeFrame);
  badge.setPointerCapture(event.pointerId);
  drag = { pointer: event.pointerId, startX: event.clientX, startY: event.clientY, x: 0, y: 0 };
});
badge.addEventListener('pointermove', (event) => {
  if (drag?.pointer !== event.pointerId) return;
  drag.x = Math.max(-110, Math.min(110, event.clientX - drag.startX));
  drag.y = Math.max(-100, Math.min(100, event.clientY - drag.startY));
  positionBadge(drag.x, drag.y, -drag.x * .13);
});
badge.addEventListener('lostpointercapture', (event) => {
  if (drag?.pointer !== event.pointerId) return;
  swingBadge(drag.x, drag.y, -drag.x * .13);
  drag = null;
});

const header = document.querySelector('.site-header');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map((link) => document.querySelector(link.hash));
const compact = matchMedia('(max-width: 42rem)');
menu.hidden = false;

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
});
nav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !compact.matches) return;
  const destination = document.querySelector(link.hash);
  destination.tabIndex = -1;
  destination.focus({ preventScroll: true });
  closeMenu();
});
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
compact.addEventListener('change', closeMenu);

let queued = false;
function updateNav() {
  queued = false;
  const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const index = atBottom ? sections.length - 1 : sections.findLastIndex(
    (section) => section.getBoundingClientRect().top <= innerHeight * .32
  );
  navLinks.forEach((link, i) => {
    if (i === Math.max(0, index)) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function queueNav() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(updateNav);
}
addEventListener('scroll', queueNav, { passive: true });
addEventListener('resize', queueNav);
updateNav();

if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.replace('reveal-pending', 'revealed');
      observer.unobserve(target);
    });
  });
  document.querySelectorAll('[data-reveal]').forEach((element) => {
    if (element.getBoundingClientRect().top >= innerHeight) {
      element.classList.add('reveal-pending');
      observer.observe(element);
    }
  });
}

const tabList = document.querySelector('.tab-list');
const tabs = [...tabList.querySelectorAll('button')];
const panels = tabs.map((tab) => document.getElementById(tab.dataset.tab));
let visiblePanel = 0;
let pendingTab;

tabList.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panels[index].id);
  panels[index].setAttribute('role', 'tabpanel');
  panels[index].tabIndex = 0;
  panels[index].hidden = index !== 0;
  const elements = panels[index].querySelectorAll(':scope > article, .skill');
  elements.forEach((element, i) => element.style.setProperty('--stagger', Math.min(i, 9) * 35 + 'ms'));
});
function markTab(selected) {
  tabList.style.setProperty('--selected', selected);
  tabs.forEach((tab, index) => {
    tab.tabIndex = index === selected ? 0 : -1;
    tab.setAttribute('aria-selected', String(index === selected));
  });
}
function activateTab(selected) {
  clearTimeout(pendingTab);
  markTab(selected);
  const current = panels[visiblePanel];
  current.classList.remove('is-leaving');
  if (visiblePanel === selected) return;
  const incoming = panels[selected];

  function showPanel() {
    current.hidden = true;
    current.classList.remove('is-leaving', 'is-entering');
    incoming.hidden = false;
    incoming.classList.add('is-entering');
    visiblePanel = selected;
    queueNav();
  }

  if (motion.matches) showPanel();
  else {
    current.classList.add('is-leaving');
    pendingTab = setTimeout(showPanel, 185);
  }
}
markTab(0);
tabs.forEach((tab, index) => tab.addEventListener('click', () => activateTab(index)));
tabList.addEventListener('keydown', (event) => {
  const index = tabs.indexOf(event.target);
  if (index === -1) return;
  const positions = {
    ArrowLeft: (index - 1 + tabs.length) % tabs.length,
    ArrowRight: (index + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  };
  if (!(event.key in positions)) return;
  event.preventDefault();
  const selected = positions[event.key];
  tabs[selected].focus();
  activateTab(selected);
});
document.querySelectorAll('[data-open-tab]').forEach((link) => {
  link.addEventListener('click', () => activateTab(tabs.findIndex((tab) => tab.dataset.tab === link.dataset.openTab)));
});

const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');
const lightboxTitle = lightbox.querySelector('figcaption');
document.querySelectorAll('[data-certificate]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    lightboxImage.src = link.href;
    lightboxTitle.textContent = link.querySelector('strong').textContent;
    lightboxImage.alt = lightboxTitle.textContent;
    lightbox.showModal();
  });
});

const details = {
  perfectmatch: {
    title: 'PerfectMatch',
    date: 'May 2025–Present',
    role: 'Database Manager · Full-Stack Web',
    result: '25% lower load times',
    focus: 'Database query optimization · Data flow · Cross-device responsiveness',
    description: 'I collaborated with front-end developers to optimize database queries and data flow, improving load times and responsiveness across devices.',
  },
  java: {
    title: 'Java Programming Trainee',
    date: 'January 2025–Present',
    role: 'Java Programming NC3',
    result: '240 hours of training',
    focus: 'Object-oriented programming · Debugging · Database-driven applications',
    description: 'I developed and debugged Java applications using object-oriented programming and designed and tested database-driven applications for training projects.',
  },
};
const projectDialog = document.querySelector('.project-dialog');
document.querySelectorAll('[data-project]').forEach((button) => {
  button.addEventListener('click', () => {
    const project = details[button.dataset.project];
    projectDialog.querySelector('h2').textContent = project.title;
    for (const key of ['date', 'role', 'result', 'description', 'focus']) {
      projectDialog.querySelector('[data-project-' + key + ']').textContent = project[key];
    }
    projectDialog.showModal();
  });
});

document.querySelectorAll('dialog').forEach((dialog) => {
  const close = () => {
    if (dialog.classList.contains('is-closing')) return;
    if (motion.matches) dialog.close();
    else {
      dialog.classList.add('is-closing');
      setTimeout(() => {
        dialog.classList.remove('is-closing');
        dialog.close();
      }, 210);
    }
  };
  dialog.querySelector('.close-dialog').addEventListener('click', close);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
});

const form = document.querySelector('.contact-form');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const subject = encodeURIComponent('Portfolio message from ' + fields.get('name'));
  const body = encodeURIComponent('Name: ' + fields.get('name') + '\r\nEmail: ' + fields.get('email') + '\r\n\r\n' + fields.get('message'));
  location.href = form.getAttribute('action') + '?subject=' + subject + '&body=' + body;
});
