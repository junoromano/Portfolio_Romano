import { setupReveal } from './reveal.js';
import { setupStarfield } from './starfield.js';

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const desktop = matchMedia('(hover: hover) and (pointer: fine) and (width > 42rem)');
const fullMotion = () => desktop.matches && !reducedMotion.matches;

export function setupNavIndicator(nav) {
  const indicator = document.createElement('span');
  indicator.className = 'nav-motion-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  nav.append(indicator);

  let current;
  function position() {
    if (!current) return;
    const bounds = nav.getBoundingClientRect();
    const link = current.getBoundingClientRect();
    nav.classList.toggle('has-motion-indicator', link.width > 0);
    if (!link.width) return;
    indicator.style.transform = `translate(${link.left - bounds.left - nav.clientLeft}px, ${link.bottom - bounds.top - nav.clientTop - 1}px) scaleX(${link.width})`;
  }

  if ('ResizeObserver' in window) new ResizeObserver(position).observe(nav);
  return (link) => {
    current = link;
    position();
  };
}

function watchOnce(elements, onEnter) {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      onEnter(target);
    });
  });
  elements.forEach((element) => observer.observe(element));
}

function countUp(element, animate) {
  const original = element.textContent;
  const parts = /^(\d[\d,]*)(?:\.(\d+))?(.*)$/.exec(original);
  if (!parts) return;
  const [, whole, decimals = '', suffix] = parts;
  const target = Number(whole.replaceAll(',', '') + (decimals ? '.' + decimals : ''));
  if (!Number.isFinite(target) || target === 0) return;

  const formatter = new Intl.NumberFormat('en', {
    useGrouping: whole.includes(','),
    minimumFractionDigits: decimals.length,
    maximumFractionDigits: decimals.length,
  });
  const value = document.createElement('span');
  value.className = 'motion-counter-value';
  value.textContent = original;
  const display = document.createElement('span');
  display.className = 'motion-counter-display';
  display.setAttribute('aria-hidden', 'true');
  element.classList.add('motion-counter');
  display.textContent = formatter.format(0) + suffix;
  element.replaceChildren(value, display);

  function restore() {
    element.classList.remove('motion-counter');
    element.textContent = original;
  }
  const animation = animate(0, target, {
    duration: 1.2,
    ease: 'easeOut',
    onUpdate: (current) => { display.textContent = formatter.format(current) + suffix; },
  });
  return { animation, restore };
}

function setupPageMotion() {
  const main = document.querySelector('main');
  function enter() {
    main.classList.remove('motion-page-leaving');
    main.classList.add('motion-page-entering');
  }

  if (document.body.classList.contains('project-page') || new URLSearchParams(location.search).has('from-project')) enter();
  main.addEventListener('animationend', (event) => {
    if (event.target === main && event.animationName.startsWith('motion-page-') && !main.classList.contains('motion-page-leaving')) main.classList.remove('motion-page-entering');
  });
  addEventListener('pageshow', (event) => { if (event.persisted) enter(); });

  document.addEventListener('click', (event) => {
    const link = event.target.closest('.project-detail-link, .project-back');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (main.classList.contains('motion-page-leaving')) return;
    main.classList.remove('motion-page-entering');
    main.classList.add('motion-page-leaving');
    setTimeout(() => {
      location.assign(link.href);
      main.classList.remove('motion-page-leaving');
    }, 170);
  });
}

function setupProgress() {
  const progress = document.createElement('div');
  progress.className = 'scroll-motion-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  let frame;
  function update() {
    frame = undefined;
    const maximum = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${maximum > 0 ? Math.min(1, Math.max(0, scrollY / maximum)) : 0})`;
  }
  function queue() {
    frame ??= requestAnimationFrame(update);
  }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(document.body);
  update();
}

function setupIntro() {
  const intro = document.querySelector('.motion-intro');
  if (!intro || reducedMotion.matches || location.hash || location.search) return false;
  try {
    if (sessionStorage.getItem('portfolio-intro-seen')) return false;
    sessionStorage.setItem('portfolio-intro-seen', 'true');
  } catch { return false; }
  document.documentElement.classList.add('show-motion-intro');
  setTimeout(() => document.documentElement.classList.remove('show-motion-intro'), 1100);
  return true;
}

function revealHero(delay) {
  const lines = [...document.querySelectorAll('.hero-copy > .hero-motion-mask .hero-motion-line')];
  if (reducedMotion.matches) {
    lines.forEach((line) => line.animate([{ opacity: .65 }, { opacity: 1 }], 400));
    return;
  }
  let index = 0;
  const wordCount = lines.reduce((count, line) => count + line.textContent.split(' ').length, 0);
  const stagger = Math.min(26, 410 / Math.max(1, wordCount - 1));
  lines.forEach((line) => {
    const original = line.textContent;
    const words = original.split(' ');
    line.replaceChildren(...words.flatMap((word, position) => {
      const mask = document.createElement('span');
      mask.className = 'hero-word-mask';
      const text = document.createElement('span');
      text.className = 'hero-word';
      text.textContent = word;
      mask.append(text);
      text.animate([{ opacity: .55, transform: 'translateY(105%)' }, { opacity: 1, transform: 'translateY(0)' }], {
        duration: 470, delay: delay + index++ * stagger, easing: 'ease-out', fill: 'backwards',
      });
      return position ? [' ', mask] : [mask];
    }));
  });
}

function setupRoleTyping(delay) {
  const line = document.querySelector('.role-text');
  if (!line) return;
  const roles = ['Cybersecurity Enthusiast', 'SQL & Database Developer', 'Back-End Developer'];
  const visible = document.createElement('span');
  visible.setAttribute('aria-hidden', 'true');
  line.setAttribute('role', 'img');
  line.replaceChildren(visible);
  let role = 0;
  let length = 0;
  let deleting = false;
  let timer;
  function render() {
    line.setAttribute('aria-label', roles[role]);
    visible.textContent = roles[role].slice(0, length);
  }
  function tick() {
    let interval = deleting ? 35 : 65;
    length += deleting ? -1 : 1;
    if (length === roles[role].length) {
      deleting = true;
      interval = 1450;
    } else if (length === 0) {
      deleting = false;
      role = (role + 1) % roles.length;
      interval = 200;
    }
    render();
    timer = setTimeout(tick, interval);
  }
  function sync() {
    window.clearTimeout(timer);
    if (reducedMotion.matches) {
      role = 0;
      length = roles[0].length;
      deleting = true;
      render();
    } else if (!document.hidden) {
      timer = setTimeout(tick, 120);
    }
  }
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  if (reducedMotion.matches) sync();
  else {
    render();
    if (!document.hidden) timer = setTimeout(tick, delay + 120);
  }
}

function setupTitleTyping(delay) {
  const title = document.querySelector('#hero-title');
  if (!title || reducedMotion.matches || document.hidden || !title.animate) return;
  const lines = [...title.querySelectorAll('.hero-motion-line')];
  const text = lines.map((line) => line.textContent);
  const total = text.join('').length;
  const duration = total * 28 + 420;
  let timer;
  const overlays = lines.map((line) => {
    const overlay = document.createElement('span');
    overlay.className = 'hero-motion-line title-typing';
    overlay.setAttribute('aria-hidden', 'true');
    const fragment = document.createElement('span');
    overlay.append(fragment);
    line.after(overlay);
    return { overlay, fragment };
  });
  // The originals keep their dimensions and restore automatically if typing stops.
  const masks = lines.map((line) => line.animate([{ opacity: 0 }, { opacity: 0 }], {
    duration, delay, fill: 'backwards',
  }));
  overlays.forEach(({ overlay }) => overlay.animate([
    { opacity: 1 }, { opacity: 1 },
  ], { duration, delay }).finished.then(() => overlay.remove()));

  function finish() {
    window.clearTimeout(timer);
    masks.forEach((mask) => mask.finish());
    overlays.forEach(({ overlay }) => overlay.remove());
    document.removeEventListener('visibilitychange', onVisibility);
    reducedMotion.removeEventListener('change', onPreference);
  }
  function onVisibility() {
    if (document.hidden) finish();
  }
  function onPreference() {
    if (reducedMotion.matches) finish();
  }
  let length = 0;
  function tick() {
    let remaining = ++length;
    let active = true;
    overlays.forEach(({ fragment }, index) => {
      fragment.textContent = text[index].slice(0, Math.max(0, remaining));
      fragment.classList.toggle('typing-caret', active && remaining <= text[index].length);
      if (remaining <= text[index].length) active = false;
      remaining -= text[index].length;
    });
    timer = setTimeout(length < total ? tick : finish, length < total ? 28 : 390);
  }
  document.addEventListener('visibilitychange', onVisibility);
  reducedMotion.addEventListener('change', onPreference);
  timer = setTimeout(tick, delay + 28);
}

export function pointerFrame(target, update) {
  let latest;
  let pending = false;
  target.addEventListener('pointermove', (event) => {
    latest = event;
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const event = latest;
      latest = undefined;
      if (event) update(event);
    });
  }, { passive: true });
  return () => { latest = undefined; };
}

function setupPointer(Motion) {
  const layer = document.createElement('div');
  layer.className = 'motion-pointer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<span class="pointer-dot"></span><span class="pointer-ring"></span>';
  document.body.append(layer);
  const [dot, ring] = layer.children;
  const x = Motion.springValue(0, { stiffness: 280, damping: 27 });
  const y = Motion.springValue(0, { stiffness: 280, damping: 27 });
  function moveRing() {
    ring.style.transform = `translate3d(${x.get()}px,${y.get()}px,0)`;
  }
  x.on('change', moveRing);
  y.on('change', moveRing);
  const root = document.documentElement;
  function reset() {
    root.classList.remove('has-motion-pointer');
  }
  function resetPointer() {
    cancelPointer();
    reset();
  }
  addEventListener('blur', resetPointer);
  document.addEventListener('pointerleave', resetPointer);
  document.addEventListener('pointerdown', (event) => { if (event.pointerType !== 'mouse') reset(); });
  desktop.addEventListener('change', reset);
  reducedMotion.addEventListener('change', reset);
  const cancelPointer = pointerFrame(window, (event) => {
    if (!fullMotion() || event.pointerType !== 'mouse' || document.querySelector('dialog[open]') ||
        document.activeElement.matches('input, textarea, select, [contenteditable]') ||
        event.target.closest('input, textarea, select, [contenteditable]')) {
      reset();
      return;
    }
    const position = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
    dot.style.transform = position;
    if (!root.classList.contains('has-motion-pointer')) {
      x.jump(event.clientX);
      y.jump(event.clientY);
      moveRing();
    } else {
      x.set(event.clientX);
      y.set(event.clientY);
    }
    root.classList.add('has-motion-pointer');
    ring.classList.toggle('is-expanded', Boolean(event.target.closest('a, button, .card-hover')));
  });

  document.querySelectorAll('a.button, button.button:not(:disabled)').forEach((button) => {
    const offsetX = Motion.springValue(0, { stiffness: 350, damping: 25 });
    const offsetY = Motion.springValue(0, { stiffness: 350, damping: 25 });
    function paint() {
      button.style.transform = `translate3d(${offsetX.get()}px,${offsetY.get()}px,0)`;
    }
    offsetX.on('change', paint);
    offsetY.on('change', paint);
    function release(immediate = false) {
      offsetX[immediate ? 'jump' : 'set'](0);
      offsetY[immediate ? 'jump' : 'set'](0);
      if (immediate) button.style.removeProperty('transform');
    }
    const cancelMove = pointerFrame(button, (event) => {
      if (!fullMotion() || event.pointerType !== 'mouse') return;
      const bounds = button.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      offsetX.set(Math.max(-.5, Math.min(.5, x)) * 14);
      offsetY.set(Math.max(-.5, Math.min(.5, y)) * 10);
    });
    button.addEventListener('pointerleave', () => { cancelMove(); release(); });
    desktop.addEventListener('change', () => release(true));
    reducedMotion.addEventListener('change', () => release(true));
  });
}

function setupCards() {
  document.querySelectorAll('.project, .hobby-card, .skill').forEach((card) => {
    const cancelMove = pointerFrame(card, (event) => {
      if (!desktop.matches || event.pointerType !== 'mouse') return;
      const bounds = card.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      if (fullMotion() && card.matches('.hobby-card')) {
        card.style.setProperty('--rx', `${(0.5 - y / bounds.height) * 14}deg`);
        card.style.setProperty('--ry', `${(x / bounds.width - 0.5) * 14}deg`);
      }
    });
    card.addEventListener('pointerleave', () => {
      cancelMove();
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });
}

export function setupMotion() {
  setupPageMotion();
  setupProgress();
  const introDelay = setupIntro() ? 550 : 0;
  revealHero(introDelay);
  setupTitleTyping(introDelay);
  setupRoleTyping(introDelay);
  setupReveal();
  setupStarfield(reducedMotion);
  setupCards();

  import('../node_modules/framer-motion/dist/dom.js').then(() => {
    const { Motion } = window;
    if (!Motion) return;
    setupPointer(Motion);
    watchOnce(document.querySelectorAll('.stats strong, .project-stats dd, .project-cover span:last-child'), (element) => {
      if (reducedMotion.matches) return;
      const counter = countUp(element, Motion.animate);
      if (!counter) return;
      function restore() {
        reducedMotion.removeEventListener('change', respectPreference);
        counter.restore();
      }
      function respectPreference() {
        if (!reducedMotion.matches) return;
        counter.animation.cancel();
        restore();
      }
      reducedMotion.addEventListener('change', respectPreference);
      counter.animation.then(restore);
    });
  }).catch((error) => {
    window.console.warn('Could not load portfolio motion enhancements.', error);
  });
}

export function setupSmoothScroll() {
  let lenis;
  let lenisScript;
  let generation = 0;

  function stop() {
    generation++;
    lenis?.destroy();
    lenis = undefined;
  }

  async function start() {
    if (reducedMotion.matches || lenis) return;
    const request = ++generation;
    try {
      lenisScript ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = new URL('../node_modules/lenis/dist/lenis.min.js', import.meta.url).href;
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
      await lenisScript;
      if (request !== generation || reducedMotion.matches || !window.Lenis) return;
      lenis = new window.Lenis({
        autoRaf: true,
        lerp: .1,
        stopInertiaOnNavigate: true,
        allowNestedScroll: true,
        anchors: false,
        prevent: (node) => Boolean(node.closest?.('dialog')),
      });
    } catch (error) {
      lenisScript = undefined;
      window.console.warn('Could not load smooth scrolling.', error);
    }
  }

  // Preserve native fragment URLs, browser history, focus, and the existing scroll offset.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (event.target.closest('a[href^="#"]')) lenis?.scrollTo(scrollY, { immediate: true });
  });
  addEventListener('pagehide', stop);
  addEventListener('pageshow', start);
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) stop(); else start(); });
  start();
}
