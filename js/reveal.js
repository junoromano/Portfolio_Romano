const cardSelector = '.card, .stats > a, .about-image-frame';
const headingSelector = '#main > .section h2, .education h3, .technology-groups h3, .technology-groups h4, .project-detail h1, .project-detail h2';
const textSelector = '#about .intro-copy, #about .callout, #about .eyebrow, #about .actions > a, .section-heading p, .education li, .contact-form > *, .contact-details address > div, .project-detail-copy > p';
const staggerGroups = '.stats, .card-grid, .interest-grid, .hobby-grid, .skill-grid, .contact-form, .education ul, address';

function outerLayer(element) {
  if (element.matches('.skill')) {
    const tile = document.createElement('div');
    tile.className = element.className;
    element.className = 'reveal-card';
    tile.append(...element.childNodes);
    element.append(tile);
    return element;
  }
  if (!element.matches('.card-hover, .button')) return element;
  const outer = document.createElement('div');
  outer.className = element.matches('.card-hover') ? 'reveal-card' : 'reveal-control';
  element.before(outer);
  outer.append(element);
  return outer;
}

export function setupReveal() {
  if (!('IntersectionObserver' in window)) return;

  const targets = new Set();
  const unarmed = new Set();
  const pending = new Map();
  const indexes = new Map();

  function register(element, kind, heading = false) {
    const group = element.parentElement.closest(staggerGroups);
    const index = group ? indexes.get(group) ?? 0 : 0;
    if (group) indexes.set(group, index + 1);
    const target = outerLayer(element);
    target.classList.add('reveal', `reveal--${kind}`);
    if (heading) target.classList.add('reveal-heading');
    target.style.setProperty('--i', Math.min(index, 8));
    targets.add(target);
    unarmed.add(target);
  }

  document.querySelectorAll('#main > .section').forEach((section) => {
    const divider = document.createElement('div');
    divider.className = 'section-divider';
    divider.setAttribute('aria-hidden', 'true');
    section.prepend(divider);
    register(divider, 'divider');
  });
  document.querySelectorAll('#main > .section *, .project-detail article *').forEach((element) => {
    if (element.matches(headingSelector)) register(element, 'fade', true);
    else if (element.matches(cardSelector)) register(element, 'emerge');
    else if (element.matches(textSelector)) register(element, 'fade');
  });

  function finish(target) {
    targets.delete(target);
    unarmed.delete(target);
    window.clearTimeout(pending.get(target));
    pending.delete(target);
    observer.unobserve(target);
    target.classList.remove('reveal-ready');
    target.classList.add('is-visible', 'reveal-settled');
    target.style.removeProperty('--i');
  }

  function arm(target) {
    if (!unarmed.delete(target)) return;
    target.classList.add('reveal-ready');
    pending.set(target, setTimeout(() => finish(target), 1500));
  }

  function show(target) {
    if (!targets.has(target)) return;
    arm(target);
    observer.unobserve(target);
    window.clearTimeout(pending.get(target));
    pending.delete(target);
    targets.delete(target);
    // Commit the initial style before toggling the transition.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (target.classList.contains('reveal-settled')) return;
      target.classList.add('is-visible');
      setTimeout(() => finish(target), 1500);
    }));
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, intersectionRatio }) => {
      if (intersectionRatio >= .15) show(target);
    });
  }, { threshold: .15, rootMargin: '0px 0px -10% 0px' });
  targets.forEach((target) => observer.observe(target));

  let frame;
  function prepare() {
    frame = undefined;
    const nearby = [];
    unarmed.forEach((target) => {
      const bounds = target.getBoundingClientRect();
      if (bounds.height && bounds.bottom > 0 && bounds.top < innerHeight) nearby.push(target);
    });
    nearby.forEach(arm);
  }
  function queue() {
    frame ??= requestAnimationFrame(prepare);
  }
  function showCurrent() {
    requestAnimationFrame(() => {
      const visible = [...document.querySelectorAll('.reveal:not(.reveal-settled)')].filter((target) => {
        const bounds = target.getBoundingClientRect();
        return bounds.height && bounds.bottom > 0 && bounds.top < innerHeight;
      });
      visible.forEach(finish);
      queue();
    });
  }
  function forceWithin(element) {
    document.querySelectorAll('.reveal:not(.reveal-settled)').forEach((target) => {
      if (target.contains(element) || element.contains(target)) finish(target);
    });
  }

  document.addEventListener('transitionend', (event) => {
    const target = event.target;
    if (event.propertyName === 'opacity' && !event.pseudoElement &&
        target.matches('.reveal-ready.is-visible:not(.reveal-heading)')) finish(target);
  });
  document.addEventListener('focusin', ({ target }) => {
    for (let node = target.closest('.reveal'); node; node = node.parentElement.closest('.reveal')) finish(node);
  });
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    const section = document.getElementById(link.hash.slice(1));
    if (section) forceWithin(section);
  });
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('hashchange', showCurrent);
  addEventListener('pageshow', (event) => { if (event.persisted || scrollY > 0) showCurrent(); });
  if (location.hash || scrollY > 0) showCurrent();
  else prepare();
}
