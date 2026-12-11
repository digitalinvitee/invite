/* ==========================================================================
   INVITÉ motion language (every page). Styles: css/motion.css.

   One idea runs through it: the site opens like an invitation.
     type()    headlines rise out of a mask: letter by letter on the first screen of a page (the letters
               arrive heavy and narrow and relax into their own face), line by line further down.
     press()   with a mouse, the letters of a first-screen headline grow heavier near the pointer.
     heroLink() on the homepage the headline and the live screen are one thing: the service now on the
               screen is the one lit in the headline, and pointing at a service in the headline shows it.
     rows()    lists and cards are drawn in from their top edge instead of fading.
     flaps()   a dark section that follows a light one is closed by an envelope flap that lifts as you reach it.
     scroll()  one scroll listener: rows, flaps, sections that come forward as sheets, a sentence that is
               read with the scroll.
     cursor()  a brass seal follows the mouse; over a project it becomes a label.
     magnets() main buttons lean towards the pointer.
     ripple()  a project picture ripples once, like paper settling, when the mouse arrives.

   Nothing here runs for visitors who ask for less motion; touch screens get the type and scroll parts only.
   The text is never changed: letters are wrapped, and a headline split into letters keeps its full text
   as its accessible name.
   ========================================================================== */

import { motion } from '../core/motion.js?v=2612110912';
import { t } from '../i18n/index.js?v=2612110912';

const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const IO = 'IntersectionObserver' in window;

export function initMotion() {
  if (motion.reduced || !IO) { root.classList.add('m-off'); return; }
  const fonts = document.fonts && document.fonts.ready;
  let late = false;
  const ready = fonts ? Promise.race([fonts, new Promise((r) => setTimeout(() => { late = true; r(); }, 1200))]) : Promise.resolve();
  ready.then(() => {
    const waited = late;
    try { type(); } catch (e) { console.error('[INVITÉ] motion type', e); }
    root.classList.add('m-ready');
    rows();
    flaps();
    marquee();
    ends();
    scroll();
    if (fine()) { press(); cursor(); magnets(); ripple(); }
    if (waited && fonts) fonts.then(resplit);   // the real letters arrived after the split: measure the lines again
  });
}

/* ── Type ─────────────────────────────────────────────────────────────── */
/* letter by letter: the headline of a page's first screen */
const CHARS = '[data-hero-title], .svx__title, .gal__head h1, .case-hero h1, [data-page="legal"] main h1';
/* line by line: the paragraph under that headline, and every section title further down */
const WORDS = '.x-hero__lead, .x-h2, .x-tk__h, .top__lead, .svx__lead, .gal__head .lead, .case-hero .lead, .scene__title, .pricing__title, .works__title, .reasons__title, .process__title, .faq__title, .contact__title, .others__title, .ask__title, .gal__title, .footer__statement';
/* read with the scroll */
const SCRUB = '.who__title';
const PRESS = 340;   // how much heavier a letter gets right under the pointer
const START = 320;   // how much heavier a letter is when it arrives
const split = [];    // { el, mode, html, text, chars, live, hot, after }

function wrapWords(el, mode) {
  let c = 0;
  const walk = (node) => Array.from(node.childNodes).forEach((child) => {
    if (child.nodeType === 3) {
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
        const w = document.createElement('span'), i = document.createElement('span');
        w.className = 't-w'; i.className = 't-i';
        if (mode === 'chars') {
          Array.from(part).forEach((ch) => {
            const s = document.createElement('span');
            s.className = 't-c'; s.textContent = ch; s.style.setProperty('--c', String(c++));
            i.append(s);
          });
        } else i.textContent = part;
        w.append(i); frag.append(w);
      });
      /* text that follows an element with no space between them ("<em>24 hours</em>.") stays glued to it:
         two word boxes side by side would otherwise be allowed to part at the end of a line */
      const before = child.previousSibling;
      const first = frag.firstChild;
      if (before && before.nodeType === 1 && before.lastChild && before.lastChild.nodeType === 1 && before.lastChild.classList.contains('t-w') && first && first.nodeType === 1) {
        const glue = document.createElement('span');
        glue.className = 't-g';
        before.before(glue);
        glue.append(before, first);
      }
      child.replaceWith(frag);
    } else if (child.nodeType === 1 && child.tagName !== 'BR') walk(child);
  });
  walk(el);
}

/* A letter in its own box loses the kerning with its neighbour ("We", "O,"), and the headline would get wider
   and could break differently. So the width every letter has in the running text is read first, and given back
   to its box afterwards: split, the headline sits exactly where it sat. */
function advances(el) {
  const out = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    let i = 0;
    for (const ch of node.textContent) {
      if (!/\s/.test(ch)) { range.setStart(node, i); range.setEnd(node, i + ch.length); out.push(range.getBoundingClientRect().width); }
      i += ch.length;
    }
  }
  return out;
}
function kern(chars, natural) {
  if (chars.length !== natural.length) return;
  const own = chars.map((ch) => ch.getBoundingClientRect().width);            // read everything, then write
  const size = chars.map((ch) => parseFloat(getComputedStyle(ch).fontSize) || 16);
  chars.forEach((ch, k) => {
    const d = natural[k] - own[k];
    if (natural[k] > 0 && Math.abs(d) > .02 && Math.abs(d) < own[k] * .5) ch.style.marginRight = `${(d / size[k]).toFixed(4)}em`;
  });
}

/* which line each word sits on: the words of one line move together */
function markLines(el) {
  let line = -1, right = Infinity;
  const lines = [];
  $$('.t-w', el).forEach((w) => {
    const r = w.getBoundingClientRect();
    if (r.left < right - 2) { line++; lines.push([]); }   // it starts to the left of where the last word ended: a new line
    right = r.right;
    w.style.setProperty('--l', String(line));
    lines[line].push(w);
  });
  return lines;
}

/* How far the letters of this headline may change without the line changing length.
   Where the typeface can also get narrower (Archivo), a heavier letter is narrowed by exactly as much as it
   grew, so the line keeps its length. Where it cannot (Georgian), the letters only get as heavy as the
   widest line has room for. Measured, not assumed: sizes, languages and typefaces differ per page. */
function tune(el, lines) {
  const cs = getComputedStyle(el);
  const w0 = parseFloat(cs.fontWeight) || 400;
  const s0 = parseFloat(cs.fontStretch) || 100;
  const span = (ws) => ws[ws.length - 1].getBoundingClientRect().right - ws[0].getBoundingClientRect().left;
  const widest = () => Math.max(1, ...lines.map(span));
  const box = el.getBoundingClientRect();
  let room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  if (cs.textAlign !== 'center' && el.parentElement) {
    const p = el.parentElement.getBoundingClientRect();
    room = Math.max(room, p.right - parseFloat(getComputedStyle(el.parentElement).paddingRight) - box.left - parseFloat(cs.paddingLeft));
  }
  el.style.whiteSpace = 'nowrap';
  const a = widest();
  el.style.fontWeight = String(w0 + PRESS);
  const b = widest();
  const s1 = s0 * a / b;
  el.style.fontStretch = `${s1.toFixed(2)}%`;
  const c = widest();
  const grows = b > a * 1.004;
  const narrows = grows && c < b - (b - a) * .5;
  let tw1 = w0, tws = w0, tst = s0, comp = 0;
  if (narrows) {
    comp = clamp(s0 - (s0 + (a - b) * (s1 - s0) / (c - b)), 0, s0 * .3);
    tw1 = w0 + PRESS; tws = w0 + START;
    tst = (s0 - comp * START / PRESS) * .95;        // a little narrower still: the line breathes out as it settles
  } else if (grows) {
    const fit = clamp((room / a - 1) / (b / a - 1)) * .9;
    tw1 = w0 + PRESS * fit; tws = w0 + START * fit;
  } else {
    el.style.fontWeight = '';
    el.style.fontStretch = `${(s0 * .94).toFixed(2)}%`;
    if (widest() < a * .995) tst = s0 * .94;        // already at its heaviest: it can still breathe out
  }
  el.style.fontWeight = ''; el.style.fontStretch = ''; el.style.whiteSpace = '';
  el.style.setProperty('--tw0', String(w0));
  el.style.setProperty('--ts0', `${s0}%`);
  el.style.setProperty('--tw1', tw1.toFixed(0));
  el.style.setProperty('--tws', tws.toFixed(0));
  el.style.setProperty('--tst', `${tst.toFixed(2)}%`);
  el.style.setProperty('--tcomp', `${comp.toFixed(2)}%`);
}

function splitOne(item) {
  const { el, mode } = item;
  el.classList.remove('t', `t--${mode}`);    // measured as the text rests, not as it starts
  el.innerHTML = item.html;
  const natural = mode === 'chars' ? advances(el) : null;
  wrapWords(el, mode);
  if (natural) kern($$('.t-c', el), natural);
  const lines = markLines(el);
  if (mode === 'chars') {
    tune(el, lines);
    /* every line becomes unbreakable, so letters changing weight can never re-wrap the headline */
    lines.slice(1).forEach((ws) => { const br = document.createElement('br'); br.className = 't-br'; ws[0].before(br); });
    const wrap = document.createElement('span');
    wrap.className = 't-wrap'; wrap.setAttribute('aria-hidden', 'true');
    while (el.firstChild) wrap.append(el.firstChild);
    el.append(wrap);
    el.setAttribute('aria-label', item.text);
    item.chars = $$('.t-c', el);
  }
  el.classList.add('t', `t--${mode}`);
}

/* While the opening sequence holds the page still there is no scrollbar, but there will be one when the headline
   is seen. Lines are measured at the width the page will have then, so nothing re-wraps as the sequence ends. */
function atFinalWidth(fn) {
  let bar = 0;
  if (getComputedStyle(root).overflowY === 'hidden') {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;top:-999px;width:100px;height:100px;overflow:scroll';
    document.body.append(probe);
    bar = probe.offsetWidth - probe.clientWidth;
    probe.remove();
  }
  if (bar) root.style.paddingRight = `${bar}px`;
  try { fn(); } finally { if (bar) root.style.removeProperty('padding-right'); }
}

function resplit() {
  atFinalWidth(() => split.forEach((s) => {
    s.el.classList.add('t--still');
    splitOne(s);
    if (s.after) s.after();
    requestAnimationFrame(() => requestAnimationFrame(() => s.el.classList.remove('t--still')));
  }));
  scrubbed.forEach((s) => { s.lit = -1; });
  request();
}

function type() {
  const seen = new Set();
  const add = (sel, mode) => $$(sel).forEach((el) => {
    if (seen.has(el) || !el.textContent.trim() || el.closest('[hidden], .sr-only')) return;
    seen.add(el);
    const as = mode === 'chars' && el.querySelector('a, button') ? 'words' : mode;   // letters are hidden from screen readers; links must not be
    const item = { el, mode: as, html: el.innerHTML, text: el.textContent.replace(/\s+/g, ' ').trim(), chars: [], live: false, hot: false, after: null };
    split.push(item);
    splitOne(item);
  });
  atFinalWidth(() => {
    add(CHARS, 'chars');
    add(WORDS, 'words');
    add(SCRUB, 'scrub');
  });

  const done = (s) => {
    s.el.classList.add('is-done');
    if (s.mode === 'chars') { s.live = true; s.el.classList.add('is-live'); }
  };
  const settle = (s) => (s.mode === 'chars' ? s.chars.length * 18 + 1900 : 2200);

  /* the homepage's first screen waits for the opening sequence, then plays as one movement */
  const hero = $('.top, .x-hero');
  const heroItems = split.filter((s) => hero && hero.contains(s.el));
  let entered = false;
  const enter = () => {
    if (entered) return; entered = true;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      heroItems.forEach((s) => s.el.classList.add('is-in'));
      hero.classList.add('is-entered');
      setTimeout(() => {
        hero.classList.add('is-settled');
        heroItems.forEach(done);
        const title = heroItems.find((s) => s.el.matches('[data-hero-title]'));
        if (title) heroLink(title, hero);
      }, Math.max(2600, ...heroItems.map(settle)));
    }));
  };
  if (hero) {
    const intro = root.getAttribute('data-intro');
    if (intro && intro !== 'none' && $('[data-intro-screen]')) {
      window.addEventListener('intro:done', enter, { once: true });
      setTimeout(enter, 7000);   // never leave the first screen hidden
    } else enter();
  }

  /* everything else plays when it comes into view, once */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const s = split.find((x) => x.el === e.target);
    e.target.classList.add('is-in');
    setTimeout(() => done(s), settle(s));
  }), { rootMargin: '0px 0px -8% 0px', threshold: .15 });
  split.forEach((s) => { if (!heroItems.includes(s) && s.mode !== 'scrub') io.observe(s.el); });

  /* a new width means new line breaks: split again, already in place */
  let w = window.innerWidth, timer = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === w) return;
    w = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(resplit, 220);
  }, { passive: true });
}

/* The homepage headline names the four services in the order of the live screen beside it.
   The one on the screen is lit; with a mouse, pointing at a service in the headline brings up its screen. */
function heroLink(item, hero) {
  const title = item.el;
  const screens = $$('[data-show-screen]', hero);
  const tabs = $$('.show__index li a', hero);
  if (!screens.length) return;
  const tag = () => {
    /* a comma or "and" ends one service and starts the next, in any of the site's languages */
    const groups = [[]];
    $$('.t-w', title).forEach((w) => {
      const word = w.textContent.trim();
      if (/^(and|და|и)$/i.test(word)) { groups.push([]); return; }
      groups[groups.length - 1].push(w);
      if (/,$/.test(word)) groups.push([]);
    });
    const named = groups.filter((g) => g.length);
    if (named.length !== screens.length) return;
    named.forEach((g, k) => g.forEach((w) => { w.dataset.g = String(k); }));
  };
  const sync = () => {
    const k = String(screens.findIndex((s) => s.classList.contains('is-on')));
    $$('.t-w[data-g]', title).forEach((w) => w.classList.toggle('is-lit', w.dataset.g === k));
  };
  item.after = () => { tag(); sync(); };
  item.after();
  new MutationObserver(sync).observe($('.show__stage', hero) || hero, { subtree: true, attributes: true, attributeFilter: ['class'] });

  if (!fine() || tabs.length !== screens.length) return;
  /* the tabs under the screen already know how to hold a screen while it is pointed at: the words borrow that */
  let held = -1;
  const hold = (g) => {
    if (g === held) return;
    if (held > -1) tabs[held].dispatchEvent(new Event('mouseleave'));
    held = g;
    if (g > -1) tabs[g].dispatchEvent(new Event('mouseenter'));
  };
  title.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const w = e.target.closest ? e.target.closest('.t-w[data-g]') : null;
    hold(w ? Number(w.dataset.g) : -1);
  });
  title.addEventListener('pointerleave', () => hold(-1));
}

/* ── Letters grow heavier near the pointer ────────────────────────────── */
function press() {
  if (!split.some((s) => s.mode === 'chars')) return;
  const R = 170;
  let px = 0, py = 0, over = false, raf = 0;
  const paint = () => {
    raf = 0;
    split.forEach((s) => {
      if (!s.live) return;
      const box = s.el.getBoundingClientRect();
      const near = over && px > box.left - R && px < box.right + R && py > box.top - R && py < box.bottom + R;
      if (!near && !s.hot) return;
      const rects = near ? s.chars.map((ch) => ch.getBoundingClientRect()) : null;   // read everything, then write
      let hot = false;
      s.chars.forEach((ch, k) => {
        let p = 0;
        if (near) {
          const r = rects[k];
          const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
          if (d < R) p = Math.pow(1 - d / R, 1.6);
        }
        if (p < .02) p = 0; else hot = true;
        const was = ch._p || 0;
        if (p === was || (p && Math.abs(p - was) < .03)) return;
        ch._p = p;
        if (p) ch.style.setProperty('--p', p.toFixed(2)); else ch.style.removeProperty('--p');
      });
      s.hot = hot;
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
  window.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; px = e.clientX; py = e.clientY; over = true; ask(); }, { passive: true });
  window.addEventListener('scroll', () => { if (over) ask(); }, { passive: true });
  root.addEventListener('pointerleave', () => { over = false; ask(); });
}

/* ── Rows: drawn in from the top edge ─────────────────────────────────── */
/* Checked on scroll, by position: a row that is fully masked is not reliably seen by IntersectionObserver. */
const tasks = [];
function rows() {
  let pending = $$('.who__col, .who__foot, .reasons__item, .faq__item, .others__item, .scene__foot, .svx__row, .svx__actions, .crumbs');
  if (!pending.length) return;
  pending.forEach((el) => el.classList.add('m-row'));
  tasks.push((vh) => {
    if (!pending.length) return;
    let k = 0;
    pending = pending.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh) { el.classList.remove('m-row'); return false; }   // far above the window: simply shown
      if (r.top > vh * .93) return true;                                     // not reached yet
      el.style.setProperty('--r', String(k));
      el.classList.add('is-in');
      const wait = 1500 + k * 90;
      k++;
      setTimeout(() => { el.classList.remove('m-row', 'is-in'); el.style.removeProperty('--r'); }, wait);
      return false;
    });
  });
}

/* ── Envelope flaps ───────────────────────────────────────────────────── */
const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
const solid = (c) => { const v = rgb(c); return v.length >= 3 && (v.length < 4 || v[3] > .5); };
const light = (c) => { const [r, g, b] = rgb(c); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
const paper = (el) => {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (solid(c)) return c; }
  return 'rgb(255, 255, 255)';
};
let flapList = [];
function flaps() {
  flapList = $$('.scene--cam, .scene--inv, .works, .contact, .ask, .case-cta, .site-footer').map((sec) => {
    let prev = sec.previousElementSibling;
    while (prev && prev.tagName === 'MAIN') prev = prev.lastElementChild;
    if (!prev) return null;
    const own = paper(sec), above = paper(prev);
    if (Math.abs(light(own) - light(above)) < .2) return null;   // only where the colour of the page changes
    const flap = document.createElement('span');
    flap.className = 'flap'; flap.setAttribute('aria-hidden', 'true');
    flap.append(document.createElement('i'));
    flap.style.setProperty('--flap-bg', above);
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    sec.prepend(flap);
    return { sec, flap };
  }).filter(Boolean);
}

/* ── The studio's projects run past under the first screen; scrolling pushes them and tilts them ── */
function marquee() {
  const after = $('.top') || $('.svx');
  const names = Array.from(new Set($$('.wcard__name').map((n) => n.textContent.trim()).filter(Boolean)));
  if (!after || names.length < 3) return;
  const band = document.createElement('div');
  band.className = 'marq'; band.setAttribute('aria-hidden', 'true');
  const track = document.createElement('div');
  track.className = 'marq__track';
  const group = () => {
    const g = document.createElement('div');
    g.className = 'marq__group';
    names.concat(names).forEach((n) => { const s = document.createElement('span'); s.textContent = n; g.append(s, document.createElement('i')); });
    return g;
  };
  track.append(group(), group());
  band.append(track);
  after.after(band);
  let x = 0, v = 0, dir = -1, last = 0, lastY = window.scrollY, raf = 0, on = false;
  const tick = (now) => {
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now;
    const y = window.scrollY, dy = y - lastY;
    lastY = y;
    if (dt) v += ((dy / dt) - v) * .1;
    if (Math.abs(dy) > 1) dir = dy > 0 ? -1 : 1;
    x += dir * (60 + Math.min(1600, Math.abs(v)) * .4) * dt;
    const w = track.firstChild.offsetWidth;
    if (w) { x %= w; if (x > 0) x -= w; }
    track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${clamp(v * -.006, -9, 9).toFixed(2)}deg)`;
    raf = on ? requestAnimationFrame(tick) : 0;
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = 0; raf = requestAnimationFrame(tick); } }).observe(band);
}

/* ── The end of the page: the studio's name rises as the footer arrives ── */
function ends() {
  const foot = $('.site-footer');
  if (!foot) return;
  tasks.push((vh) => {
    const r = foot.getBoundingClientRect();
    if (r.top > vh) return;
    foot.style.setProperty('--fp', clamp((vh - r.top) / Math.min(r.height, vh)).toFixed(3));
  });
}

/* ── One scroll listener ──────────────────────────────────────────────── */
let scrubbed = [];
let queued = false;
let frame = () => {};
function request() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
function scroll() {
  const sheets = $$('.pricing, .process');
  scrubbed = split.filter((s) => s.mode === 'scrub').map((s) => ({ el: s.el, lit: -1 }));
  frame = () => {
    queued = false;
    const vh = window.innerHeight;
    tasks.forEach((fn) => fn(vh));
    flapList.forEach(({ sec, flap }) => {
      const r = sec.getBoundingClientRect();
      if (r.top > vh * 1.2 || r.bottom < 0) return;
      flap.style.setProperty('--f', clamp((r.top - vh * .3) / (vh * .7)).toFixed(3));
    });
    sheets.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.top > vh * 1.2 || r.bottom < 0) return;
      const v = clamp((r.top - vh * .35) / (vh * .65));
      sec.style.setProperty('--sheet', v.toFixed(3));
      sec.classList.toggle('is-flat', v === 0);
    });
    scrubbed.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      if (r.top > vh * 1.2 || r.bottom < -vh * .2) return;
      const words = $$('.t-w', s.el);
      const lit = Math.round(clamp((vh * .88 - r.top) / (vh * .42 + r.height)) * words.length);
      if (lit === s.lit) return;
      s.lit = lit;
      words.forEach((w, k) => w.classList.toggle('is-lit', k < lit));
    });
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  request();
}

/* ── The seal: a brass dot that follows the mouse and names what it is over ── */
function cursor() {
  const seal = document.createElement('div');
  seal.className = 'seal'; seal.setAttribute('aria-hidden', 'true');
  seal.innerHTML = '<span class="seal__disc"></span><span class="seal__label"></span>';
  document.body.append(seal);
  const label = $('.seal__label', seal);
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0, shown = false;
  const loop = () => {
    x += (tx - x) * .2; y += (ty - y) * .2;
    seal.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(loop) : 0;
  };
  const state = (el) => {
    const at = el && el.closest ? el : null;
    const tag = at ? at.closest('[data-cursor]') : null;
    const link = !tag && at ? at.closest('a, button, summary, [role="tab"], label, input, select, textarea, .t-w[data-g]') : null;
    const field = !!link && link.matches('input, select, textarea');
    seal.classList.toggle('is-tag', !!tag);
    seal.classList.toggle('is-link', !!link && !field);
    seal.classList.toggle('is-hidden', field);
    seal.classList.toggle('is-alt', !!(at && at.closest('.scene--inv, .site-footer, .marq, .show__stage')));
    if (tag) label.textContent = t(`cursor.${tag.dataset.cursor}Short`) || t(`cursor.${tag.dataset.cursor}`) || '';
  };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY;
    if (!shown) { shown = true; x = tx; y = ty; seal.classList.add('is-on'); }
    state(e.target);
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  /* the page can move under a still pointer */
  window.addEventListener('scroll', () => { if (shown) state(document.elementFromPoint(tx, ty)); }, { passive: true });
  root.addEventListener('pointerleave', () => { shown = false; seal.classList.remove('is-on'); });
  document.addEventListener('pointerdown', () => seal.classList.add('is-down'));
  document.addEventListener('pointerup', () => seal.classList.remove('is-down'));
}

/* ── Magnetic buttons ─────────────────────────────────────────────────── */
function magnets() {
  $$('.btn--primary, .wa-cta--solid, [data-magnetic]').forEach((btn) => {
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const loop = () => {
      x += (tx - x) * .16; y += (ty - y) * .16;
      const still = Math.abs(tx - x) + Math.abs(ty - y) < .05;
      if (still && !tx && !ty) btn.style.removeProperty('translate');
      else btn.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      raf = still ? 0 : requestAnimationFrame(loop);
    };
    btn.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * .22;
      ty = (e.clientY - (r.top + r.height / 2)) * .32;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    btn.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
  });
}

/* ── Project pictures ripple once when the mouse arrives ──────────────── */
function ripple() {
  const cards = $$('.wcard__link');
  if (!cards.length) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'm-defs'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
  svg.innerHTML = '<filter id="m-ripple" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>';
  document.body.append(svg);
  const map = svg.querySelector('feDisplacementMap');
  let current = null, raf = 0;
  const stop = () => { if (current) current.style.removeProperty('filter'); current = null; cancelAnimationFrame(raf); raf = 0; };
  cards.forEach((card) => card.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    const img = $('img', card);
    if (!img) return;
    stop();
    current = img;
    img.style.filter = 'url(#m-ripple)';
    const t0 = performance.now(), dur = 950;
    const tick = (now) => {
      const p = clamp((now - t0) / dur);
      map.setAttribute('scale', (46 * Math.pow(1 - p, 3)).toFixed(2));
      if (p < 1) raf = requestAnimationFrame(tick); else stop();
    };
    raf = requestAnimationFrame(tick);
  }));
}
