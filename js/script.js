const motion = matchMedia('(prefers-reduced-motion: reduce)');
const intro = document.querySelector('.intro');
const hero = document.querySelector('.hero');
const pageContent = document.querySelectorAll('.skip-link, .site-header, main, footer');

function startHero() {
  intro.hidden = true;
  pageContent.forEach((element) => { element.inert = false; });
  hero.classList.add('hero-ready');
}

if (motion.matches) startHero();
else {
  pageContent.forEach((element) => { element.inert = true; });
  intro.addEventListener('animationend', (event) => {
    if (event.animationName === 'curtain') startHero();
  });
  motion.addEventListener('change', () => {
    if (motion.matches && !intro.hidden) startHero();
  });
}

const root = document.documentElement;
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const themeToggle = document.querySelector('.theme-toggle');

function isDarkTheme() {
  return root.dataset.theme ? root.dataset.theme === 'dark' : systemTheme.matches;
}

function updateThemeToggle() {
  themeToggle.setAttribute('aria-pressed', String(isDarkTheme()));
}

updateThemeToggle();
themeToggle.hidden = false;
systemTheme.addEventListener('change', updateThemeToggle);
themeToggle.addEventListener('click', () => {
  root.dataset.theme = isDarkTheme() ? 'light' : 'dark';
  updateThemeToggle();
  try {
    localStorage.setItem('portfolio-theme', root.dataset.theme);
  } catch {}
});

const portrait = document.querySelector('.portrait');
const portraitToggle = portrait.querySelector('.portrait-toggle');

function trackSpotlight(event) {
  if (event.pointerType !== 'mouse') return;
  const bounds = portrait.getBoundingClientRect();
  portrait.style.setProperty('--lens-x', (event.clientX - bounds.left) + 'px');
  portrait.style.setProperty('--lens-y', (event.clientY - bounds.top) + 'px');
  portrait.classList.add('is-spotlight');
}

portrait.addEventListener('pointerenter', trackSpotlight);
portrait.addEventListener('pointermove', trackSpotlight);
portrait.addEventListener('pointerleave', () => portrait.classList.remove('is-spotlight'));
portrait.addEventListener('pointercancel', () => portrait.classList.remove('is-spotlight'));
portraitToggle.addEventListener('click', (event) => {
  if (event.pointerType === 'mouse') return;
  const showing = portrait.classList.toggle('is-toggled');
  portraitToggle.setAttribute('aria-pressed', String(showing));
});
portraitToggle.hidden = false;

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

const projects = [
  {
    title: 'PawfectMatch',
    summary: 'Database Manager · May 2025–Present',
    image: null,
    cover: ['Full-stack web', '25% lower load times'],
    overview: 'PawfectMatch is a full-stack web project. My work focused on database performance and how data moves through the application.',
    features: ['Database query optimization', 'Data flow improvements', 'Cross-device responsiveness'],
    tech: [],
    role: 'As database manager, I worked with front-end developers to optimize database queries and improve load times and responsiveness.',
    links: [],
  },
  {
    title: 'Career Compass',
    summary: 'A career guidance platform that helps students explore career paths and discover college courses through a short questionnaire.',
    image: {
      src: 'Projects/Screenshot%202026-11-17%20211550.png',
      alt: 'Career Compass homepage with a compass illustration and an invitation to start the questionnaire',
      width: 1917,
      height: 906,
    },
    overview: 'Career Compass is a career guidance platform for students deciding which college courses and career paths to explore.',
    features: ['A short questionnaire about the student', 'College-course suggestions based on their answers'],
    tech: ['Vercel hosting'],
    role: 'Our team built the student-facing career guidance website.',
    links: [
      { label: 'Live Demo', url: 'https://careercompassbu.vercel.app/' },
      { label: 'GitHub', url: 'https://github.com/cmta09052005-bit/career-compass.git' },
    ],
  },
];

const projectsPanel = document.querySelector('#projects');
const projectCardTemplate = document.querySelector('#project-card-template');
const projectOverview = document.querySelector('#project-overview');

function renderProjectVisual(container, project) {
  if (project.image) {
    const image = document.createElement('img');
    Object.assign(image, project.image);
    image.loading = 'lazy';
    image.className = 'project-cover project-screenshot';
    container.replaceChildren(image);
    return;
  }

  const cover = document.createElement('div');
  cover.className = 'project-cover';
  const category = document.createElement('span');
  const name = document.createElement('strong');
  const result = document.createElement('span');
  [category.textContent, result.textContent] = project.cover;
  name.textContent = project.title;
  cover.append(category, name, result);
  container.replaceChildren(cover);
}

function appendProjectLinks(container, links) {
  links.forEach(({ label, url }) => {
    const link = document.createElement('a');
    link.className = 'button';
    link.textContent = label;
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    container.append(link);
  });
}

function renderOverviewList(list, values) {
  list.replaceChildren(...values.map((value) => {
    const item = document.createElement('li');
    item.textContent = value;
    return item;
  }));
}

function showProjectOverview(project, trigger) {
  projectOverview.querySelector('h2').textContent = project.title;
  projectOverview.querySelector('[data-overview-description]').textContent = project.overview;
  projectOverview.querySelector('[data-overview-role]').textContent = project.role;
  renderOverviewList(projectOverview.querySelector('[data-overview-features]'), project.features);
  const technology = projectOverview.querySelector('[data-overview-technology]');
  technology.hidden = project.tech.length === 0;
  renderOverviewList(technology.querySelector('ul'), project.tech);
  const links = projectOverview.querySelector('[data-overview-links]');
  links.replaceChildren();
  links.hidden = project.links.length === 0;
  appendProjectLinks(links, project.links);
  renderProjectVisual(projectOverview.querySelector('[data-project-visual]'), project);
  openPortfolioDialog(projectOverview, trigger);
}

projects.forEach((project) => {
  const card = projectCardTemplate.content.firstElementChild.cloneNode(true);
  card.querySelector('h3').textContent = project.title;
  card.querySelector('p').textContent = project.summary;
  renderProjectVisual(card.querySelector('[data-project-visual]'), project);
  appendProjectLinks(card.querySelector('.actions'), project.links);

  const trigger = card.querySelector('button');
  trigger.setAttribute('aria-label', 'View ' + project.title + ' overview');
  card.addEventListener('click', (event) => {
    if (!event.target.closest('a') && !projectOverview.open) showProjectOverview(project, trigger);
  });
  projectsPanel.append(card);
});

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
function openImagePreview(src, title, alt = title) {
  lightboxImage.src = src;
  lightboxImage.alt = alt;
  lightboxTitle.textContent = title;
  lightbox.showModal();
}

document.querySelectorAll('[data-certificate]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openImagePreview(link.href, link.querySelector('strong').textContent);
  });
});

const cvDialog = document.querySelector('#cv-dialog');
const cvPage = cvDialog.querySelector('.cv-page');

async function loadCvPreview() {
  if (cvPage.hasAttribute('src')) return;
  cvPage.src = cvPage.dataset.src;
  try {
    await cvPage.decode();
    cvPage.hidden = false;
  } catch {
    cvDialog.querySelector('[data-cv-error]').hidden = false;
  } finally {
    cvDialog.querySelector('[data-cv-loading]').hidden = true;
  }
}

document.querySelectorAll('[data-view-cv]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    cvDialog.querySelectorAll('[data-cv-open]').forEach((openLink) => {
      openLink.href = link.href;
    });
    cvDialog.querySelector('[data-cv-download]').href = link.href;
    openPortfolioDialog(cvDialog, link);
    loadCvPreview();
  });
});

function openPortfolioDialog(dialog, trigger) {
  trigger.focus({ preventScroll: true });
  dialog.showModal();
  dialog.querySelector('.portfolio-dialog-content').scrollTop = 0;
}

document.querySelectorAll('.portfolio-dialog').forEach((dialog) => {
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button, a[href], [tabindex="0"]')].filter((control) => !control.closest('[hidden]'));
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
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
