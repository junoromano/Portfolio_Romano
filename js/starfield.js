const depths = [
  { size: .55, alpha: .34, drift: .55, parallax: .014 },
  { size: .85, alpha: .52, drift: .9, parallax: .033 },
  { size: 1.2, alpha: .74, drift: 1.4, parallax: .065 },
];

const range = (min, max) => min + Math.random() * (max - min);
const wrap = (value, size) => (value % size + size) % size;

export function setupStarfield(reducedMotion) {
  const canvas = document.querySelector('.starfield');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const controller = new window.AbortController();
  const { signal } = controller;
  const palette = ['', '', ''];
  const shots = Array.from({ length: 3 }, () => ({ active: false }));
  let width, height, ratio, mobile, stars, trail;
  let raf = 0;
  let resizeTimer;
  let previous = 0;
  let elapsed = 0;
  let nextShot = 0;

  function spawn() {
    const limit = mobile ? 2 : 3;
    for (let i = 0; i < limit; i++) {
      const shot = shots[i];
      if (shot.active) continue;
      const leftward = Math.random() < .84;
      const edge = Math.random() < .24;
      const x = edge ? range(.96, 1.02) : range(.58, .98);
      const angle = range(.52, .83);

      shot.active = true;
      shot.start = elapsed;
      shot.duration = range(.8, 1.6);
      shot.x = width * (leftward ? x : 1 - x);
      shot.y = height * (edge ? range(.08, .24) : range(.01, .19));
      shot.cos = Math.cos(angle) * (leftward ? -1 : 1);
      shot.sin = Math.sin(angle);
      shot.distance = Math.min(width * range(.65, .91), range(510, 760));
      shot.length = mobile ? range(61, 112) : range(106, 174);
      shot.brightness = range(.51, .78);
      shot.radius = range(1.25, 1.85);
      return;
    }
  }

  function drawShot(shot) {
    if (!shot.active) return;
    const progress = (elapsed - shot.start) / shot.duration;
    if (progress >= 1) {
      shot.active = false;
      return;
    }

    const x = shot.x + progress * shot.distance * shot.cos;
    const y = shot.y + progress * shot.distance * shot.sin;
    const length = shot.length * Math.min(1, progress * 6 + .25);
    const fade = Math.min(1, progress * 5, (1 - progress) * 3);
    const alpha = shot.brightness * fade * fade * (3 - 2 * fade);

    // Draw each tail in the same unit-length gradient space.
    ctx.transform(shot.cos * length, shot.sin * length, -shot.sin, shot.cos, x, y);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = trail;
    ctx.lineWidth = shot.radius * .8;
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(0, 0);
    ctx.stroke();

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = palette[0];
    ctx.globalAlpha = Math.min(1, alpha * 1.25);
    ctx.beginPath();
    ctx.arc(x, y, shot.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw() {
    const staticField = reducedMotion.matches;
    const scroll = staticField ? 0 : document.scrollingElement.scrollTop;
    const time = staticField ? 0 : elapsed;
    ctx.clearRect(0, 0, width, height);
    for (const star of stars) {
      const layer = star.depth;
      const x = wrap(star.x * width + time * layer.drift * .45, width);
      const y = wrap(star.y * height + time * layer.drift - scroll * layer.parallax, height);
      ctx.fillStyle = palette[star.color];
      ctx.globalAlpha = layer.alpha * (staticField ? .85 : .8 + .2 * Math.sin(time * star.speed + star.phase));
      ctx.beginPath();
      ctx.arc(x, y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!staticField) {
      for (const shot of shots) drawShot(shot);
      if (elapsed >= nextShot) {
        spawn();
        nextShot = elapsed + (mobile ? range(2.5, 4) : range(1, 2.5));
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    if (!previous || now - previous >= 30) {
      if (previous) elapsed += (now - previous) / 1000;
      previous = now;
      draw();
    }
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    window.cancelAnimationFrame(raf);
    raf = 0;
    previous = 0;
    for (const shot of shots) shot.active = false;
    nextShot = elapsed + range(.3, .75);
    if (document.visibilityState === 'hidden') return;
    draw();
    if (!reducedMotion.matches) raf = requestAnimationFrame(frame);
  }

  function theme() {
    const style = window.getComputedStyle(canvas);
    palette[0] = style.getPropertyValue('--palette-mist').trim();
    palette[1] = style.getPropertyValue('--palette-lavender').trim();
    palette[2] = style.getPropertyValue('--palette-orchid').trim();
    trail = ctx.createLinearGradient(-1, 0, 0, 0);
    trail.addColorStop(0, 'transparent');
    trail.addColorStop(.46, palette[2]);
    trail.addColorStop(.78, palette[1]);
    trail.addColorStop(1, palette[0]);
    if (document.visibilityState !== 'hidden' && stars && reducedMotion.matches) draw();
  }

  function resize() {
    width = Math.max(1, document.documentElement.clientWidth);
    height = Math.max(1, window.innerHeight);
    ratio = Math.min(2, window.devicePixelRatio || 1);
    mobile = width <= 640;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = mobile ? 72 : 160;
    stars = Array.from({ length: count }, (_, i) => {
      const depth = depths[i < count * .62 ? 0 : i < count * .9 ? 1 : 2];
      const color = i % 11 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
      return { x: Math.random(), y: Math.random(), depth, color, radius: depth.size * range(.78, 1.2), phase: range(0, Math.PI * 2), speed: range(.65, 1.35) };
    });
    theme();
    sync();
  }

  const themeObserver = new window.MutationObserver(theme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme, { signal });
  reducedMotion.addEventListener('change', sync, { signal });
  document.addEventListener('visibilitychange', sync, { signal });
  addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 125);
  }, { signal });
  addEventListener('pagehide', (event) => {
    window.cancelAnimationFrame(raf);
    window.clearTimeout(resizeTimer);
    if (!event.persisted) {
      controller.abort();
      themeObserver.disconnect();
    }
  }, { signal });
  addEventListener('pageshow', (event) => { if (event.persisted) resize(); }, { signal });
  resize();
}
