import { projects, renderProjectVisual, appendProjectLinks } from './projects.js';
import { renderHobbies, renderTechnologies } from './sections.js';
import { setupMotion, setupNavIndicator, setupSmoothScroll, reducedMotion, pointerFrame } from './motion.js?v=9';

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
const cancelSpotlight = pointerFrame(portrait, trackSpotlight);
function clearSpotlight() {
  cancelSpotlight();
  portrait.classList.remove('is-spotlight');
}
portrait.addEventListener('pointerleave', clearSpotlight);
portrait.addEventListener('pointercancel', clearSpotlight);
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

const updateUnderline = setupNavIndicator(nav);
let queued = false;
let activeIndex;
function updateNav() {
  queued = false;
  const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const index = atBottom ? sections.length - 1 : sections.findLastIndex(
    (section) => section.getBoundingClientRect().top <= innerHeight * .32
  );
  const next = Math.max(0, index);
  if (next === activeIndex) return;
  nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  activeIndex = next;
  navLinks[next].setAttribute('aria-current', 'location');
  updateUnderline(navLinks[next]);
}
function queueNav() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(updateNav);
}
addEventListener('scroll', queueNav, { passive: true });
addEventListener('resize', queueNav);
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(queueNav);
  sections.forEach((section) => sectionObserver.observe(section));
}
updateNav();

const projectsPanel = document.querySelector('#projects');
const projectCardTemplate = document.querySelector('#project-card-template');

projects.forEach((project) => {
  const card = projectCardTemplate.content.firstElementChild.cloneNode(true);
  card.querySelector('h3').textContent = project.title;
  card.querySelector('p').textContent = project.summary;
  renderProjectVisual(card.querySelector('[data-project-visual]'), project);
  appendProjectLinks(card.querySelector('.actions'), project.links);

  const link = card.querySelector('.project-detail-link');
  link.href = 'project.html?slug=' + encodeURIComponent(project.slug);
  link.setAttribute('aria-label', 'View project: ' + project.title);
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    try {
      sessionStorage.setItem('portfolio-project-return', JSON.stringify({
        slug: project.slug,
        scroll: scrollY,
      }));
    } catch {}
  });
  projectsPanel.append(card);
});

renderTechnologies(document.querySelector('#tools-and-technologies'));
renderHobbies(document.querySelector('.hobby-grid'));

const tabList = document.querySelector('.tab-list');
const tabs = [...tabList.querySelectorAll('button')];
const panels = tabs.map((tab) => document.getElementById(tab.dataset.tab));
const requestedPanel = panels.findIndex((panel) => '#' + panel.id === location.hash);

tabList.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panels[index].id);
  panels[index].setAttribute('role', 'tabpanel');
  panels[index].tabIndex = 0;
});
function activateTab(selected) {
  tabList.style.setProperty('--selected', selected);
  tabs.forEach((tab, index) => {
    tab.tabIndex = index === selected ? 0 : -1;
    tab.setAttribute('aria-selected', String(index === selected));
    panels[index].hidden = index !== selected;
  });
  queueNav();
}
activateTab(Math.max(0, requestedPanel));
addEventListener('hashchange', () => {
  const index = panels.findIndex((panel) => '#' + panel.id === location.hash);
  if (index >= 0) activateTab(index);
});

setupMotion();
setupSmoothScroll();

const returningSlug = new URLSearchParams(location.search).get('from-project');
if (returningSlug) {
  history.replaceState(history.state, '', '#projects');
  try {
    const saved = JSON.parse(sessionStorage.getItem('portfolio-project-return'));
    if (saved?.slug === returningSlug) {
      sessionStorage.removeItem('portfolio-project-return');
      addEventListener('pageshow', () => {
        scrollTo({ top: saved.scroll, behavior: 'instant' });
        const slug = encodeURIComponent(returningSlug);
        projectsPanel.querySelector(`a[href="project.html?slug=${slug}"]`)?.focus({ preventScroll: true });
      }, { once: true });
    }
  } catch {}
}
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
    if (reducedMotion.matches) dialog.close();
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
