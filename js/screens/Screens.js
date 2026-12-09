/* Screens: the homepage's moving parts (css/screens.css).

   Hero      the four services take turns on one screen; the index under it shows which, and how long until the next.
             Hover or focus on a name shows that service; the screen tilts a little with the pointer.
   Scenes    on a laptop the screen stays in place while the three short steps beside it scroll past; the step in the
             middle of the window sets data-state on the scene. On a tablet or phone the steps play by themselves
             while the scene is on screen.
   Details   a live countdown, the Google search typed out, the guest count rising.
   Prices    one panel per service, chosen with tabs.
   With less motion asked for, nothing plays by itself: states change only on scroll or on a choice. */

import { motion } from '../core/motion.js?v=2612091800';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const desktop = () => window.matchMedia('(min-width: 64em)').matches;
const reduced = () => motion.reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IO = 'IntersectionObserver' in window;

export function initScreens() {
  document.documentElement.classList.add('has-screens');
  hero();
  scenes();
  countdowns();
  pricing();
  heroTitle();
  works();
  rail();
  scrollLayer();
}

/* ── Hero ── */
function hero() {
  const show = $('[data-show]');
  if (!show) return;
  const screens = $$('[data-show-screen]', show);
  const items = $$('.show__index li', show);
  const DUR = 5200;
  let i = 0, timer = 0, paused = false, visible = true;
  show.style.setProperty('--show-dur', `${DUR}ms`);

  /* only the first screen's pictures come with the page; the rest follow once it has loaded */
  const fill = (screen) => $$('img[data-src]', screen).forEach((img) => {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    img.removeAttribute('data-src'); img.removeAttribute('data-srcset');
  });
  const fillAll = () => screens.forEach(fill);
  if (document.readyState === 'complete') setTimeout(fillAll, 300); else window.addEventListener('load', () => setTimeout(fillAll, 300), { once: true });

  const go = (n) => {
    i = (n + screens.length) % screens.length;
    fill(screens[i]);
    /* the screen that leaves tips back into depth while the next one rises */
    screens.forEach((s, k) => {
      const was = s.classList.contains('is-on');
      s.classList.toggle('is-on', k === i);
      if (was && k !== i) { s.classList.add('is-out'); clearTimeout(s._out); s._out = setTimeout(() => s.classList.remove('is-out'), 1500); }
      if (k === i) { clearTimeout(s._out); s.classList.remove('is-out'); }
    });
    items.forEach((li, k) => {
      li.classList.toggle('is-on', k === i);
      li.classList.toggle('is-done', k < i);
      const bar = $('.show__bar span', li);
      if (bar && k === i) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
    });
    typeIn(screens[i]);
    schedule();
  };
  const schedule = () => {
    clearTimeout(timer);
    if (reduced() || paused || !visible) return;
    timer = setTimeout(() => go(i + 1), DUR);
  };
  items.forEach((li, k) => {
    const a = $('a', li);
    const preview = () => { paused = true; show.classList.add('is-paused'); if (k !== i) go(k); else clearTimeout(timer); };
    a.addEventListener('mouseenter', preview);
    a.addEventListener('focus', preview);
    const resume = () => { paused = false; show.classList.remove('is-paused'); schedule(); };
    a.addEventListener('mouseleave', resume);
    a.addEventListener('blur', resume);
  });
  if (IO) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) schedule(); else clearTimeout(timer); }).observe(show);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else schedule(); });
  if (reduced()) items[0].classList.add('is-on'); else go(0);

  /* Depth: the screen tilts a little toward the pointer, the light follows it, and nearer things (phone, notification)
     move further than the browser behind them. With no mouse, the same values drift slowly on their own. */
  const stage = $('.show__stage', show);
  if (!stage || reduced()) return;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0, idle = true;
  const paint = () => {
    x += (tx - x) * .08; y += (ty - y) * .08;
    stage.style.setProperty('--px', x.toFixed(4));
    stage.style.setProperty('--py', y.toFixed(4));
    stage.style.setProperty('--mx', `${((x + .5) * 100).toFixed(1)}%`);
    stage.style.setProperty('--my', `${((y + .5) * 100).toFixed(1)}%`);
    stage.style.setProperty('--ry', `${(x * 3).toFixed(2)}deg`);
    stage.style.setProperty('--lx', `${(30 + x * 70).toFixed(1)}%`);
    stage.style.setProperty('--ly', `${(6 + y * 40).toFixed(1)}%`);
    stage.style.setProperty('--sheen', (x * 2).toFixed(3));
    stage.style.setProperty('--rx', `${(-y * 2.5).toFixed(2)}deg`);
    if (idle) { const t = performance.now() / 1000; tx = Math.sin(t * .35) * .28; ty = Math.sin(t * .23 + 1) * .2 - .1; }
    raf = visible && !document.hidden ? requestAnimationFrame(paint) : 0;
  };
  const run = () => { if (!raf) raf = requestAnimationFrame(paint); };
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    show.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      idle = false;
      tx = Math.max(-.5, Math.min(.5, (e.clientX - r.left) / r.width - .5));
      ty = Math.max(-.5, Math.min(.5, (e.clientY - r.top) / r.height - .5));
      run();
    });
    show.addEventListener('pointerleave', () => { idle = true; });
  }
  if (IO) new IntersectionObserver(([e]) => { if (e.isIntersecting) run(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
  run();
}

/* ── Scenes ── */
function scenes() {
  const all = $$('[data-scene]');
  if (!all.length) return;
  all.forEach((scene) => {
    const steps = $$('[data-scene-step]', scene);
    let state = -1, timer = 0, inView = false;
    const set = (n) => {
      if (n === state) return;
      state = n;
      scene.dataset.state = String(n);
      steps.forEach((s, k) => s.classList.toggle('is-on', k === n));
      details(scene, n);
    };
    set(0);

    /* the scene comes into view */
    if (IO) {
      new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        if (inView) scene.classList.add('is-in');
        if (!desktop()) { if (inView) autoplay(); else clearTimeout(timer); }
      }, { threshold: .25 }).observe(scene);
    } else scene.classList.add('is-in');

    /* laptop: the step in the middle of the window */
    if (IO) {
      const io = new IntersectionObserver((entries) => {
        if (!desktop()) return;
        entries.forEach((e) => { if (e.isIntersecting) set(Number(e.target.dataset.sceneStep)); });
      }, { rootMargin: '-48% 0px -48% 0px' });
      steps.forEach((s) => io.observe(s));
    }

    /* tablet and phone: one step after another while on screen */
    const DUR = 4200;
    scene.style.setProperty('--scene-dur', `${DUR}ms`);
    const autoplay = () => {
      clearTimeout(timer);
      if (reduced() || desktop() || !inView) return;
      timer = setTimeout(() => { set((state + 1) % steps.length); autoplay(); }, DUR);
    };
    /* a tap on a step shows it */
    steps.forEach((s, k) => s.addEventListener('click', () => { if (!desktop()) { set(k); autoplay(); } }));
    window.matchMedia('(min-width: 64em)').addEventListener('change', () => { clearTimeout(timer); if (!desktop() && inView) autoplay(); });
  });
}

/* what changes inside a screen with its state */
function details(scene, n) {
  $$('.gl', scene).forEach((list) => {
    const on = (scene.classList.contains('scene--cam') || scene.classList.contains('scene--inv')) && n === 2;
    list.classList.toggle('is-shown', on);
    if (on) countUp($('[data-count-to]', list));
  });
  if (scene.classList.contains('scene--seo') && n === 0) typeIn(scene);
}

function countUp(el) {
  if (!el) return;
  const to = Number(el.dataset.countTo) || 0;
  if (reduced()) { el.textContent = String(to); return; }
  const t0 = performance.now(), dur = 1400;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* the search typed out, letter by letter */
const typed = new WeakMap();
function typeIn(root) {
  const q = root && $('.gp__q', root);
  if (!q || reduced()) return;
  const text = typed.get(q) || q.textContent;
  typed.set(q, text);
  clearInterval(q._t);
  let n = 0;
  q.textContent = '';
  q.classList.add('is-typing');
  q._t = setInterval(() => {
    n += 1;
    q.textContent = text.slice(0, n);
    if (n >= text.length) { clearInterval(q._t); setTimeout(() => q.classList.remove('is-typing'), 900); }
  }, 70);
}

/* ── Countdowns: twelve days ahead of the visit, ticking ── */
function countdowns() {
  const boxes = $$('.cd');
  if (!boxes.length) return;
  const end = Date.now() + ((12 * 24 + 4) * 60 + 37) * 60000 + 9000;
  const pad = (v) => String(v).padStart(2, '0');
  const tick = () => {
    let s = Math.max(0, Math.round((end - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    boxes.forEach((box) => {
      const set = (u, v) => { const el = $(`[data-cd="${u}"]`, box); if (el && el.textContent !== v) el.textContent = v; };
      set('d', pad(d)); set('h', pad(h)); set('m', pad(m)); set('s', pad(s));
    });
  };
  tick();
  if (!reduced()) setInterval(tick, 1000);
}

/* ── Prices: tabs ── */
function pricing() {
  const root = $('[data-pricing]');
  if (!root) return;
  const list = $('[data-ptabs]', root);
  const tabs = $$('[role="tab"]', list);
  const panels = $$('[data-ptab]', root);
  const ink = $('.ptabs__ink', list);
  list.hidden = false;
  root.classList.add('has-tabs');

  const place = (tab) => {
    if (!ink || !tab) return;
    ink.style.setProperty('--x', `${tab.offsetLeft}px`);
    ink.style.setProperty('--w', `${tab.offsetWidth}px`);
  };
  const select = (key, { focus = false } = {}) => {
    tabs.forEach((t) => {
      const on = t.getAttribute('aria-controls') === `prices-${key}`;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on) { place(t); if (focus) t.focus(); }
    });
    panels.forEach((p) => {
      const on = p.dataset.ptab === key;
      if (on && p.hidden) { p.classList.remove('is-entering'); void p.offsetWidth; p.classList.add('is-entering'); rollPrices(p); }
      p.hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t.getAttribute('aria-controls').replace('prices-', '')));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (e.key === 'Home' || e.key === 'End' || d) {
        e.preventDefault();
        const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + d + tabs.length) % tabs.length;
        select(tabs[n].getAttribute('aria-controls').replace('prices-', ''), { focus: true });
      }
    });
  });
  select('web');
  window.addEventListener('resize', () => place(tabs.find((t) => t.getAttribute('aria-selected') === 'true')), { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => place(tabs.find((t) => t.getAttribute('aria-selected') === 'true')));

  /* "All prices" under a service opens that service's tab */
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('[data-prices-tab]');
    if (a) select(a.dataset.pricesTab);
  });
  const fromHash = () => { const m = /^#prices-(\w+)$/.exec(location.hash); if (m) select(m[1]); };
  window.addEventListener('hashchange', fromHash);
  fromHash();
}

/* ── Prices: the figures roll up to their value when a tab opens ── */
function rollPrices(panel) {
  if (reduced()) return;
  $$('.price[data-amount]', panel).forEach((el) => {
    const to = Number(el.dataset.amount);
    if (!to) return;
    const final = el.innerHTML;
    const suffix = (el.textContent.match(/\d([^0-9]*)$/) || ['', ''])[1];
    const fmt = (n) => (n >= 1000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n)) + suffix;
    const t0 = performance.now(), dur = 700;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      if (p < 1) { el.textContent = fmt(Math.round(to * (.55 + .45 * (1 - Math.pow(1 - p, 3))))); requestAnimationFrame(step); }
      else el.innerHTML = final;
    };
    requestAnimationFrame(step);
  });
}

/* ── Hero title: the words rise out of a mask once the intro has handed over ── */
function heroTitle() {
  const title = $('[data-hero-title]');
  if (!title || reduced()) return;
  let n = 0;
  const walk = (node) => Array.from(node.childNodes).forEach((c) => {
    if (c.nodeType === 3) {
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
        const o = document.createElement('span'), i = document.createElement('span');
        o.className = 'split-w'; i.textContent = part; i.style.setProperty('--i', String(n++));
        o.append(i); frag.append(o);
      });
      c.replaceWith(frag);
    } else if (c.nodeType === 1) walk(c);
  });
  walk(title);
  title.dataset.split = 'ready';
  let done = false;
  const go = () => { if (done) return; done = true; requestAnimationFrame(() => requestAnimationFrame(() => { title.dataset.split = 'in'; })); };
  const intro = document.documentElement.getAttribute('data-intro');
  if (intro && intro !== 'none' && document.querySelector('[data-intro-screen]')) {
    window.addEventListener('intro:done', go, { once: true });
    setTimeout(go, 7000);   // never leave the title hidden
  } else go();
}

/* ── Work: on a laptop the section holds still while the row slides past ── */
let worksState = null;
function works() {
  const root = $('[data-works]');
  if (!root) return;
  const track = $('[data-works-track]', root);
  const bar = $('[data-works-bar]', root);
  const cards = $$('.wcard', root);
  const measure = () => {
    const pin = desktop() && !reduced();
    root.classList.toggle('is-pinned', pin);
    if (!pin) { root.style.height = ''; worksState = { root, track, bar, cards, dist: 0, pin: false }; return; }
    const dist = Math.max(0, track.scrollWidth - window.innerWidth);
    root.style.height = `${window.innerHeight + dist}px`;
    worksState = { root, track, bar, cards, dist, pin: true, skew: 0, last: window.scrollY };
  };
  measure();
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure, { once: true });
  /* on a phone the row is swiped: the bar follows the swipe */
  const view = $('[data-works-view]', root);
  view.addEventListener('scroll', () => {
    if (worksState && worksState.pin) return;
    const max = view.scrollWidth - view.clientWidth;
    bar.style.setProperty('--wp', max > 0 ? (view.scrollLeft / max).toFixed(3) : '0');
  }, { passive: true });
}

/* ── The services rail (wide screens) ── */
let railState = null;
function rail() {
  const all = $$('[data-scene]');
  if (all.length < 2) return;
  const nav = document.createElement('nav');
  nav.className = 'rail';
  nav.setAttribute('aria-label', document.documentElement.lang === 'ka' ? 'სერვისები' : 'Services');
  nav.innerHTML = all.map((s) => {
    const num = $('.scene__num', s).textContent.trim();
    const name = $('.scene__kicker span:last-child', s).textContent.trim();
    return `<a href="#${s.id}"><span class="rail__name">${name}</span><span aria-hidden="true">${num}</span><span class="rail__line" aria-hidden="true"><span></span></span></a>`;
  }).join('');
  document.body.append(nav);
  railState = { nav, links: $$('a', nav), scenes: all };
}

/* ── One scroll listener for everything that follows the scroll ── */
function scrollLayer() {
  const top = $('.top');
  const scenes = $$('[data-scene]');
  const stages = scenes.map((s) => $('.scene__stage', s));
  const cam = $('.scene--cam');
  const still = reduced();
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let queued = false;
  /* 3D: each stage turns towards the text beside it, swings with the scroll and leans towards the pointer.
     The angles are eased, so a quick flick of the mouse or the wheel still moves the room smoothly. */
  const tilt = still ? [] : stages.filter(Boolean).map((st) => ({ st, px: 0, py: 0, tx: 0, ty: 0, x: 0, y: 0, sp: 0 }));
  let tiltRaf = 0;
  const tiltFrame = () => {
    tiltRaf = 0;
    const vw = window.innerWidth;
    let moving = false;
    tilt.forEach((t) => {
      const r = t.st.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const side = r.left + r.width / 2 < vw / 2 ? 1 : -1;          // stage on the left turns right, and the other way
      const k = vw >= 1024 ? 1 : .55;                                   // gentler on phones and tablets
      const yaw = (side * 8 + t.sp * side * -7) * k + t.px * 9;
      const pitch = t.sp * -6 * k - t.py * 7;
      t.x += (pitch - t.x) * .09; t.y += (yaw - t.y) * .09;
      if (Math.abs(pitch - t.x) > .02 || Math.abs(yaw - t.y) > .02) moving = true;
      const ang = Math.hypot(t.x, t.y) || 1e-4;
      t.st.style.setProperty('--rax', (t.x / ang).toFixed(4));
      t.st.style.setProperty('--ray', (t.y / ang).toFixed(4));
      t.st.style.setProperty('--rang', `${ang.toFixed(2)}deg`);
      t.st.style.setProperty('--sheen', (t.y / 12).toFixed(3));
    });
    if (moving) tiltRaf = requestAnimationFrame(tiltFrame);
  };
  const tiltRun = () => { if (!tiltRaf && tilt.length) tiltRaf = requestAnimationFrame(tiltFrame); };
  if (tilt.length && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    tilt.forEach((t) => {
      t.st.addEventListener('pointermove', (e) => {
        const r = t.st.getBoundingClientRect();
        t.px = clamp((e.clientX - r.left) / r.width, 0, 1) - .5;
        t.py = clamp((e.clientY - r.top) / r.height, 0, 1) - .5;
        t.st.style.setProperty('--lx', `${(t.px * 100 + 50).toFixed(1)}%`);
        t.st.style.setProperty('--ly', `${(t.py * 60 + 10).toFixed(1)}%`);
        tiltRun();
      });
      t.st.addEventListener('pointerleave', () => { t.px = 0; t.py = 0; tiltRun(); });
    });
  }
  const frame = () => {
    queued = false;
    const vh = window.innerHeight;
    if (!still) {
      if (top) {
        const r = top.getBoundingClientRect();
        top.style.setProperty('--out', clamp(-r.top / Math.max(1, r.height * .9)).toFixed(3));
      }
      scenes.forEach((s, k) => {
        const r = s.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        s.style.setProperty('--sp', clamp((vh / 2 - (r.top + r.height / 2)) / (r.height / 2 + vh / 2), -1, 1).toFixed(3));
        const st = stages[k];
        if (st) st.style.setProperty('--rv', clamp((st.getBoundingClientRect().top - vh * .35) / (vh * .6)).toFixed(3));
        const t = st && tilt.find((x) => x.st === st);
        if (t) { t.sp = clamp((vh / 2 - (r.top + r.height / 2)) / (r.height / 2 + vh / 2), -1, 1); tiltRun(); }
      });
      if (cam) {
        const r = cam.getBoundingClientRect();
        const enter = clamp((r.top - vh * .1) / (vh * .8));
        const leave = clamp((vh * .55 - r.bottom) / (vh * .5));
        cam.style.setProperty('--ex', Math.max(enter, leave).toFixed(3));
      }
    }
    const w = worksState;
    if (w && w.pin) {
      const r = w.root.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, w.dist));
      const v = window.scrollY - w.last; w.last = window.scrollY;
      const onScreen = r.top < vh && r.bottom > 0;
      w.skew += ((onScreen ? clamp(v * -.06, -4, 4) : 0) - w.skew) * .2;
      w.track.style.setProperty('--wx', (p * w.dist).toFixed(1));
      w.track.style.setProperty('--skew', `${w.skew.toFixed(2)}deg`);
      w.bar.style.setProperty('--wp', p.toFixed(3));
      if (onScreen) w.cards.forEach((c) => {
        const cr = c.getBoundingClientRect();
        c.style.setProperty('--ip', clamp((cr.left + cr.width / 2 - window.innerWidth / 2) / window.innerWidth, -1, 1).toFixed(3));
      });
      if (Math.abs(w.skew) > .02) request();
    }
    if (railState) {
      let shown = false;
      railState.scenes.forEach((s, k) => {
        const r = s.getBoundingClientRect();
        const on = r.top < vh * .5 && r.bottom > vh * .5;
        if (on) shown = true;
        railState.links[k].classList.toggle('is-on', on);
        railState.links[k].style.setProperty('--rp', clamp((vh * .5 - r.top) / r.height).toFixed(3));
      });
      railState.nav.classList.toggle('is-shown', shown);
    }
  };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  request();
}
