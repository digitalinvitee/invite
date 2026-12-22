/* Hero figure on the home page: one ring in three arcs, Websites, Campaigns and Invitations (css/home-v2.css).

   - Each service owns a third of the ring. The arc that is on fills with orange as its time runs, then the
     figure moves on: the fill is the timer, so a visitor sees that it will change and when.
   - The centre shows that service's work: a screen and a phone unfold one after the other, with the price
     under them, and lean in layers towards the pointer.
   - Pointing at a label or focusing it shows its work at once and stops the timer until the pointer leaves.
   - It runs only while on screen and in a visible tab. With reduced motion nothing moves on its own and the
     samples simply swap. */

import { motion } from '../core/motion.js?v=2612221531';

const C = 320, R = 262;                                     // must match the SVG in index.html
const ANGLE = { web: -150, cam: -30, inv: 90 };             // the same angles place the labels in index.html
const ORDER = ['web', 'cam', 'inv'];
const HALF = 54;                                            // each arc spans 108 degrees, with gaps between
const DWELL = 4800, REST = 2500;

const pt = (deg, r = R) => { const a = (deg * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
const arc = (from, to) => {
  if (to - from < 0.3) return '';
  const [x1, y1] = pt(from), [x2, y2] = pt(to);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
};

export function initOrbit() {
  const root = document.querySelector('[data-orb]');
  if (!root) return;
  const fill = root.querySelector('[data-orb-arc]'), dot = root.querySelector('[data-orb-dot]'), comet = root.querySelector('[data-orb-comet]');
  const stage = root.querySelector('[data-orb-stage]');
  const panels = Object.fromEntries([...root.querySelectorAll('[data-orb-panel]')].map((p) => [p.dataset.orbPanel, p]));
  const labels = Object.fromEntries([...root.querySelectorAll('[data-orb-node]')].map((l) => [l.dataset.orbNode, l]));
  const reduced = () => motion.reduced;

  /* The three arcs. */
  const NS = 'http://www.w3.org/2000/svg';
  const segs = {};
  const group = root.querySelector('[data-orb-segs]');
  ORDER.forEach((id) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'x-orb__seg');
    p.setAttribute('d', arc(ANGLE[id] - HALF, ANGLE[id] + HALF));
    group.append(p); segs[id] = p;
  });

  let current = '', progress = 0, held = false, holdUntil = 0, visible = false;
  const paint = () => {
    const a = ANGLE[current] - HALF, b = a + 2 * HALF * progress;
    fill.setAttribute('d', arc(a, Math.max(a + 0.31, b)));
    const [x, y] = pt(b); dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1));
  };
  const show = (id) => {
    if (id !== current) {
      current = id;
      ORDER.forEach((k) => {
        const on = k === id;
        panels[k].classList.toggle('is-on', on);
        labels[k].classList.toggle('is-on', on);
        segs[k].classList.toggle('is-on', on);
      });
    }
    progress = held || reduced() ? 1 : 0;
    paint();
  };

  /* Pointer and keyboard. */
  const take = (id) => { held = true; show(id); };
  const release = () => { held = false; holdUntil = performance.now() + REST; };
  ORDER.forEach((id) => {
    labels[id].addEventListener('pointerenter', () => take(id));
    labels[id].addEventListener('focus', () => take(id));
    labels[id].addEventListener('blur', release);
  });
  stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { held = true; progress = 1; paint(); } });
  root.addEventListener('pointerleave', () => {
    release();
    stage.style.setProperty('--px', '0'); stage.style.setProperty('--py', '0');
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reduced()) return;
    const s = stage.getBoundingClientRect();
    stage.style.setProperty('--px', ((e.clientX - s.left) / s.width - 0.5).toFixed(3));
    stage.style.setProperty('--py', ((e.clientY - s.top) / s.height - 0.5).toFixed(3));
  });

  /* The clock: the arc fills, then the next service. A small light circles outside the ring all the while. */
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(root);
  let last = performance.now(), phase = -90;
  const tick = (now) => {
    const dt = Math.min(64, now - last); last = now;
    if (visible && !document.hidden && !reduced()) {
      phase = (phase + dt * 0.01) % 360;
      const [x, y] = pt(phase, R + 30); comet.setAttribute('cx', x.toFixed(1)); comet.setAttribute('cy', y.toFixed(1));
      if (!held && now > holdUntil) {
        progress += dt / DWELL;
        if (progress >= 1) show(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]);
        else paint();
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  root.classList.add('has-js');
  show('web');
}
