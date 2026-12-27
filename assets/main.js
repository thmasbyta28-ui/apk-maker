(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const booting = document.documentElement.classList.contains('boot');

  // Mobile menu
  const burger = $('.burger'), nav = $('#nav'), top = $('.top');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
    top.classList.toggle('menu', open);
    document.body.style.overflow = open ? 'hidden' : '';
    $$('main, footer').forEach(el => (el.inert = open));
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 820px)').addEventListener('change', () => setMenu(false));
  addEventListener('pageshow', () => setMenu(false));

  // Language switch: slide the knob first, then open the other language
  const lang = $('.lang');
  let pending, initial = lang.classList.contains('to-en');
  lang.addEventListener('click', e => {
    if (calm.matches || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (pending) return;
    lang.classList.toggle('to-en');
    lang.classList.add('going');
    pending = setTimeout(() => location.assign(lang.href), 480);
  });
  addEventListener('pageshow', () => {
    clearTimeout(pending); pending = 0;
    lang.classList.remove('going');
    lang.classList.toggle('to-en', initial);
  });

  // Headings: animate word by word
  $$('.split').forEach(h => {
    const words = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w'; s.style.setProperty('--i', i); s.textContent = w;
      h.append(s, ' ');
    });
  });

  // Scroll reveals
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(x => {
      if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); }
    }), { threshold: 0.08 });
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('seen'));

  // Progress bar, header state, parallax
  const bar = $('.progress'), layers = $$('[data-parallax]'), drift = $('[data-drift]');
  let queued = false;
  const onScroll = () => {
    queued = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    top.classList.toggle('scrolled', y > 8);
    if (calm.matches) return;
    layers.forEach(l => (l.style.translate = `0 ${Math.min(y, 900) * l.dataset.parallax}px`));
    if (drift) drift.style.translate = `${-(y * 0.35) % 1000}px 0`;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Poster viewer
  $$('[data-open]').forEach(btn => {
    const box = document.getElementById(btn.dataset.open);
    let timer;
    const shut = () => {
      if (calm.matches) return box.close();
      if (box.classList.contains('closing')) return;
      box.classList.add('closing');
      timer = setTimeout(() => box.close(), 220);
    };
    btn.addEventListener('click', () => box.showModal());
    $('[data-close]', box).addEventListener('click', shut);
    box.addEventListener('click', e => { if (e.target === box) shut(); });
    box.addEventListener('cancel', e => { e.preventDefault(); shut(); });
    box.addEventListener('close', () => { clearTimeout(timer); box.classList.remove('closing'); });
  });

  // Project category filter
  $$('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === btn));
    let shown = 0;
    $$('.entry').forEach(x => { x.hidden = !!f && x.dataset.category !== f; if (!x.hidden) { shown++; x.classList.add('seen'); } });
    $('.none').hidden = shown > 0 || !$('.entry');
  }));

  // Home hero: pixels assemble into the mark, then the official logo takes over
  const canvas = $('#pixels');
  if (!canvas || calm.matches) return;
  const host = canvas.parentElement, ctx = canvas.getContext('2d');
  if (!ctx) return;
  const data = JSON.parse($('#mark').textContent);
  const colors = ['#1E1233', '#4B2E83', '#8A63D2'];
  const dots = data.p.map(([x, y, c]) => ({ x, y, c, sx: Math.random() * 1.36 - 0.18, sy: Math.random() * 1.36 - 0.18, d: (x / data.c) * 500 + Math.random() * 250 }));
  host.classList.add('assembling');
  let start;
  const draw = now => {
    start ??= now + (booting ? 900 : 100);
    const dpr = Math.min(devicePixelRatio || 1, 2), W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const w = host.clientWidth, h = host.clientHeight, ox = (W - w) / 2, oy = (H - h) / 2, size = w / data.c;
    const t = now - start;
    dots.forEach(p => {
      const k = 1 - Math.pow(1 - Math.min(Math.max((t - p.d) / 1100, 0), 1), 4);
      const x = ox + p.sx * w + (p.x * size - p.sx * w) * k;
      const y = oy + p.sy * h + (p.y * size - p.sy * h) * k;
      ctx.globalAlpha = 0.25 + 0.75 * k;
      ctx.fillStyle = colors[p.c];
      ctx.fillRect(x, y, size + 0.4, size + 0.4);
    });
    if (t < 1900) requestAnimationFrame(draw);
    else host.classList.remove('assembling');
  };
  requestAnimationFrame(draw);
})();
