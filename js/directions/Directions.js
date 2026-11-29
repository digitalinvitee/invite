/* The three directions on the home page: scroll-linked motion with the site's GSAP.
   Each room moves differently: 001 opens like a curtain and drifts in depth, 002 tips its windows up from the table,
   003 raises three phones that lean towards the pointer. Without GSAP, or with reduced motion, everything is simply there.
   The first screen of 001 and the wide window of 002 keep the signal reveal (.sr) that the rest of the site uses. */

import { motion, getGsap } from '../core/motion.js';

export function initDirections() {
  const gsap = getGsap();
  const trio = document.querySelector('.trio');
  if (trio && 'IntersectionObserver' in window) {
    // The floating loop only runs while the phones are on screen.
    new IntersectionObserver(([e]) => trio.classList.toggle('is-live', e.isIntersecting), { rootMargin: '0px' }).observe(trio);
  }
  if (!gsap || motion.reduced || !('IntersectionObserver' in window)) return;
  const small = window.matchMedia('(max-width: 56.25em)').matches;

  /* Two small helpers. scrub() hands over to ScrollTrigger when it is loaded and measures by itself when it is not:
     enter() runs once when an element comes into view; scrub() maps an element's passage through the viewport to 0…1,
     measured once per frame and only while that element is near the screen. */
  const enter = (el, fn, margin = '0px 0px -18% 0px') => {
    if (!el) return;
    const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin });
    io.observe(el);
  };
  const scrubs = [];
  const scrub = (el, fn) => {
    if (!el) return;
    if (window.ScrollTrigger) { window.ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: (self) => fn(self.progress) }); return; }
    const item = { el, fn, on: false };
    new IntersectionObserver(([e]) => { item.on = e.isIntersecting; if (item.on) request(); }, { rootMargin: '20% 0px 20% 0px' }).observe(el);
    scrubs.push(item);
  };
  let queued = false;
  const frame = () => {
    queued = false;
    const vh = window.innerHeight;
    scrubs.forEach((s) => { if (!s.on) return; const r = s.el.getBoundingClientRect(); s.fn(Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))); });
  };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);

  // Service titles: the outline line and the solid line rise one after the other, then the words beside them.
  document.querySelectorAll('.svc').forEach((svc) => {
    const lines = svc.querySelectorAll('.svc__l1, .svc__l2'); const text = svc.querySelectorAll('.svc__about > *');
    gsap.set(lines, { yPercent: 60, opacity: 0 }); gsap.set(text, { y: 24, opacity: 0 });
    enter(svc, () => {
      gsap.to(lines, { yPercent: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .12 });
      gsap.to(text, { y: 0, opacity: 1, duration: .8, ease: 'power3.out', delay: .25, stagger: .08 });
    });
  });

  // 001: the second screen is unmasked from the bottom, then both drift at different speeds.
  const second = document.querySelector('.cine__second');
  if (second) {
    gsap.set(second, { clipPath: 'inset(100% 0 0 0)' });
    enter(second, () => gsap.to(second, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.out' }), '0px 0px -8% 0px');
    if (!small) {
      const mainImg = document.querySelector('.cine__main img');
      const setY = gsap.quickSetter(second, 'yPercent'); const setS = (v) => gsap.set(mainImg, { scale: v });
      scrub(document.querySelector('.cine'), (p) => { setY(-18 * p); setS(1.12 - .12 * Math.min(1, p * 2)); });
    }
  }

  // Portfolio windows tip up in perspective as they arrive. A composition of several panes (KAI, SOLÉA HOUSE) tips as
  // one piece, and its panes then drift apart by their data-depth (percent of their own height), so the layers separate.
  document.querySelectorAll('.expo__item').forEach((item) => {
    const stage = item.querySelector('.duo, .layers') || item.querySelector('.win'); const copy = item.querySelector('.expo__copy');
    gsap.set(copy, { y: 30, opacity: 0 });
    enter(item, () => gsap.to(copy, { y: 0, opacity: 1, duration: .8, ease: 'power3.out', delay: .2 }), '0px 0px -25% 0px');
    if (small) return;
    const rot = gsap.quickSetter(stage, 'rotationX', 'deg'); const y = gsap.quickSetter(stage, 'y', 'px');
    const panes = Array.from(item.querySelectorAll('[data-depth]')).map((el) => ({ el, depth: Number(el.dataset.depth) || 0 }));
    scrub(item, (p) => {
      const k = Math.min(1, p / .45); rot(14 * (1 - k)); y(60 * (1 - k));
      panes.forEach(({ el, depth }) => el.style.setProperty('--drift', `${(-depth * (p - .5) * el.offsetHeight / 100).toFixed(1)}px`));
    });
  });

  // 003: three phones rise in turn; on a pointer device each one leans towards the cursor.
  if (trio) {
    // Their entrance and pointer drift are the catalog spread's (js/solutions/CatalogSpreads.js); the tilt is added here.
    const phones = trio.querySelectorAll('.phone');
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      phones.forEach((phone) => {
        const link = phone.closest('a');
        const rx = gsap.quickTo(phone, 'rotationX', { duration: .5, ease: 'power3.out' });
        const ry = gsap.quickTo(phone, 'rotationY', { duration: .5, ease: 'power3.out' });
        link.addEventListener('pointermove', (e) => {
          const r = phone.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - .5) * 14);
          rx(-((e.clientY - r.top) / r.height - .5) * 10);
        });
        link.addEventListener('pointerleave', () => { rx(0); ry(0); });
      });
    }
  }
  request();

  // Hero: the three previews shift slightly against each other with the pointer.
  const chan = document.querySelector('.chan');
  if (chan && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const items = Array.from(chan.querySelectorAll('.chan__item .win, .chan__item .phone'));
    const movers = items.map((el, i) => ({ x: gsap.quickTo(el, 'x', { duration: .8, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: .8, ease: 'power3.out' }), depth: (i + 1) * 6 }));
    chan.addEventListener('pointermove', (e) => {
      const r = chan.getBoundingClientRect(); const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
      movers.forEach((m) => { m.x(dx * m.depth); m.y(dy * m.depth); });
    });
    chan.addEventListener('pointerleave', () => movers.forEach((m) => { m.x(0); m.y(0); }));
  }
}
