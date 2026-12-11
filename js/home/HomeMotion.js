/* ==========================================================================
   Homepage motion: the small things that make the page feel made by hand.
   Look: css/sections.css › "Motion helpers".

   Service titles The outline line of each service title fills with ink as its section passes (--fill), and the
                  solid line is measured so it fills its own column in either language (--fit).
   Process        The line of light under "How it works" follows the scroll, and each step lights as it is reached.
   Why            The four lines of light are drawn when the list comes into view.
   Scroll line    A 2 px line under the header shows how far down the page you are.

   Headline reveals, the cursor seal and the magnetic buttons live in js/motion/Motion.js (every page).

   Nothing here hides content unless it is about to show it: start states are set by this script, right before the
   observer that ends them. With reduced motion only the measuring runs, and everything rests in its final state.
   ========================================================================== */

import { motion } from '../core/motion.js?v=2612110921';
import { $, $$ } from '../core/dom.js?v=2612110921';

export function initHomeMotion() {
  fitServiceTitles();
  if (motion.reduced) return;
  serviceFill();
  processLine();
  whyLines();
  arrivals();
  scrollLine();
}

/* ── Service titles: measure the solid line so it fills its column ──────── */
function fitServiceTitles() {
  const titles = $$('.svc__title');
  if (!titles.length) return;
  // The width of the words themselves, in em of their own size (a block's scrollWidth would report its column).
  const emWidth = (line) => {
    const range = document.createRange();
    range.selectNodeContents(line);
    const size = parseFloat(getComputedStyle(line).fontSize) || 1;
    return range.getBoundingClientRect().width / size;
  };
  const measure = () => titles.forEach((title) => {
    const room = title.closest('.dir');
    const l1 = $('.svc__l1', title), l2 = $('.svc__l2', title);
    if (!room || !l2) return;
    const fit = emWidth(l2);
    if (fit > 1) room.style.setProperty('--fit', (fit * 1.015).toFixed(3));
    if (l1) { const fit1 = emWidth(l1); if (fit1 > .5) room.style.setProperty('--fit1', (fit1 * 1.015).toFixed(3)); }
  });
  const run = () => requestAnimationFrame(measure);
  // Measured once fonts are in, again if a font arrives later, and once the page has fully loaded.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(run);
    if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', run);
  } else run();
  if (document.readyState !== 'complete') window.addEventListener('load', run, { once: true });
}

/* ── Scroll-linked pieces share one listener and one frame ──────────── */
const scrubs = [];
let queued = false, listening = false;
function frame() {
  queued = false;
  const vh = window.innerHeight;
  scrubs.forEach((s) => {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < -vh * .25 || r.top > vh * 1.25) return;
    s.fn(r, vh);
  });
}
function request() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
function onScroll(el, fn) {
  if (!el) return;
  scrubs.push({ el, fn });
  if (!listening) {
    listening = true;
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
  }
  request();
}
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/* The outline line fills from left to right while the title moves from the lower to the upper part of the screen. */
function serviceFill() {
  $$('.svc__l1').forEach((line) => {
    onScroll(line, (r, vh) => {
      const p = clamp01((vh * .9 - r.top) / (vh * .55));
      line.style.setProperty('--fill', `${(p * 100).toFixed(1)}%`);
    });
  });
}

function processLine() {
  const body = $('[data-process]');
  if (!body) return;
  const steps = $$('.process__step', body);
  const vertical = () => window.matchMedia('(max-width: 56.25em)').matches;
  body.style.setProperty('--p', '0');
  onScroll(body, (r, vh) => {
    // Across: the line runs while the steps cross the middle of the screen. Down (phone): it follows the reading point.
    const p = vertical()
      ? clamp01((vh * .6 - r.top) / r.height)
      : clamp01((vh * .82 - r.top) / (vh * .5));
    body.style.setProperty('--p', p.toFixed(3));
    steps.forEach((step, i) => step.classList.toggle('is-lit', p >= (vertical() ? i / steps.length + .02 : (i + .15) / steps.length)));
  });
}

function whyLines() {
  const list = $('.why');
  if (!list || !('IntersectionObserver' in window)) return;
  const items = $$('.why__item', list);
  items.forEach((item, i) => { item.style.setProperty('--why-line', '0'); item.style.transitionDelay = `${i * 90}ms`; });
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    items.forEach((item, i) => setTimeout(() => item.style.setProperty('--why-line', '1'), i * 120));
  }, { rootMargin: '0px 0px -15% 0px' });
  io.observe(list);
}

/* A dark room arrives with the signal: its top edge is drawn as a line of light, once (css: .dir--a::before, .contact::before). */
function arrivals() {
  const rooms = $$('.dir--a, .contact');
  if (!rooms.length || !('IntersectionObserver' in window)) return;
  rooms.forEach((room) => room.style.setProperty('--arrive', '0'));
  const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    io.unobserve(entry.target);
    entry.target.style.setProperty('--arrive', '1');
  }), { rootMargin: '0px 0px -20% 0px' });
  rooms.forEach((room) => io.observe(room));
}

function scrollLine() {
  const header = $('[data-header]');
  if (!header) return;
  const line = document.createElement('span');
  line.className = 'scroll-line';
  line.setAttribute('aria-hidden', 'true');
  header.appendChild(line);
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    line.style.setProperty('--sp', max > 0 ? (window.scrollY / max).toFixed(4) : '0');
  };
  let q = false;
  window.addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; update(); }); } }, { passive: true });
  update();
}
