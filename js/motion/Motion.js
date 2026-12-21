/* ==========================================================================
   INVITÉ motion (every page). Styles: css/motion.css.

   The page is complete and readable from its first frame. Motion is added to what is already there:
     hero()     once the fonts are in, the first screen's text goes from slightly pale to full ink, so the change
                of typeface is not seen as a jump.
     rises()    a section title comes up a few pixels as it enters the window. It is never hidden before that.
     magnets()  with a mouse, main buttons lean towards the pointer.

   Nothing here runs for visitors who ask for less motion.
   ========================================================================== */

import { motion } from '../core/motion.js?v=2612211112';

const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const HERO = '.x-hero__copy, .svx__copy, .case-hero__title-wrap, .gal__head';
const TITLES = '.x-h2, .x-wx, .x-run__name, .x-studio__h, .x-tk__h, .cp-h2, .contact__title, .case-statement';

export function initMotion() {
  if (motion.reduced) return;
  hero();
  rises();
  if (fine()) magnets();
}

function hero() {
  const copy = document.querySelector(HERO);
  if (!copy || !document.fonts) return;
  document.fonts.ready.then(() => copy.classList.add('m-settle'));
}

function rises() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    if (e.boundingClientRect.top > window.innerHeight * .5) e.target.classList.add('m-rise');   // already in the middle of the window: leave it alone
  }));
  $$(TITLES).forEach((el) => io.observe(el));
}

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
