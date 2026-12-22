/* Home page showcases (websites, campaigns) and the quieter motion around them (css/home-v2.css).

   Showcase   projects listed on the left, the chosen one's screens on the right. Pointing at or focusing a
              project opens its screens the same way the hero ring does; on its own the list moves on, with a
              thin line under the current project as its timer. A click opens the case page. On narrow screens
              every project shows its own screens in a row you swipe, and nothing moves on its own.
   Reveal     [data-in] blocks are marked .is-in once they scroll into view (timelines draw their line).
   Guests     the illustrated guests around the invitations drift at different speeds as the page scrolls. */

import { motion } from '../core/motion.js?v=2612221531';

const DWELL = 5200;

export function initShowcase() {
  document.querySelectorAll('[data-show]').forEach(showcase);
  reveal();
  guests();
}

function showcase(root) {
  const items = [...root.querySelectorAll('[data-show-item]')];
  if (items.length < 2) return;
  const wide = window.matchMedia('(min-width: 64.01em)');
  let current = 0, held = false, visible = false, t = 0;

  const show = (i) => {
    current = i;
    items.forEach((it, n) => it.classList.toggle('is-on', n === i));
    t = 0; root.style.setProperty('--t', '0');
  };
  items.forEach((it, i) => {
    it.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && wide.matches) { held = true; show(i); root.style.setProperty('--t', '1'); } });
    it.addEventListener('focus', () => { held = true; show(i); root.style.setProperty('--t', '1'); });
    it.addEventListener('blur', () => { held = false; });
    const f = it.querySelector('.x-sc__f');
    it.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || motion.reduced || !wide.matches) return;
      const r = f.getBoundingClientRect();
      root.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      root.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  });
  root.addEventListener('pointerleave', () => { held = false; root.style.setProperty('--px', '0'); root.style.setProperty('--py', '0'); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 }).observe(root);

  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(64, now - last); last = now;
    if (visible && !held && !document.hidden && !motion.reduced && wide.matches) {
      t += dt / DWELL;
      if (t >= 1) show((current + 1) % items.length);
      else root.style.setProperty('--t', t.toFixed(4));
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  root.classList.add('has-js');
  show(0);
}

function reveal() {
  const els = document.querySelectorAll('[data-in]');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { threshold: 0.25 });
  els.forEach((e) => io.observe(e));
}

function guests() {
  const box = document.querySelector('.x-stagebox');
  if (!box || motion.reduced) return;
  const imgs = [...box.querySelectorAll('.x-gu')];
  const speed = [0.16, -0.1, 0.22, -0.14];
  let q = false;
  const update = () => {
    q = false;
    const r = box.getBoundingClientRect();
    const k = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;   // -1 … 1 around the middle of the screen
    if (Math.abs(k) > 1.6) return;
    imgs.forEach((img, i) => img.style.setProperty('--sy', `${(k * speed[i % speed.length] * 300).toFixed(1)}px`));
  };
  window.addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}
