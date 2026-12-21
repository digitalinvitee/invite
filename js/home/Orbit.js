/* Hero figure on the home page: one ring with three branches, Websites, Campaigns and Invitations (css/front.css).

   - A light runs along the ring to the branch that is on; that branch's sample opens in the centre,
     unfolding from the side of the branch, and leans a little towards the pointer.
   - Pointing at a branch or focusing it shows its sample; a click follows the link to its section.
   - On its own the figure moves to the next branch every few seconds, only while it is on screen and
     nobody is pointing at it. It pauses for a while after any touch.
   - With reduced motion nothing moves on its own: the light jumps, the samples simply swap. */

import { motion } from '../core/motion.js?v=2612211100';

const C = 320, R = 262;                                     // must match the SVG in index.html
const ANGLE = { web: -150, cam: -30, inv: 90 };             // the same angles place the labels in index.html
const ORDER = ['web', 'cam', 'inv'];
const EVERY = 3600, REST = 7000;

const pt = (deg, r = R) => { const a = (deg * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
const arcPath = (from, to) => {
  if (Math.abs(to - from) < 0.5) return '';
  const [x1, y1] = pt(from), [x2, y2] = pt(to);
  const large = Math.abs(to - from) > 180 ? 1 : 0, sweep = to > from ? 1 : 0;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${R} ${R} 0 ${large} ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
};
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function initOrbit() {
  const root = document.querySelector('[data-orb]');
  if (!root) return;
  const svg = root.querySelector('svg');
  const arc = root.querySelector('[data-orb-arc]'), dot = root.querySelector('[data-orb-dot]'), comet = root.querySelector('[data-orb-comet]');
  const stage = root.querySelector('[data-orb-stage]');
  const panels = Object.fromEntries([...root.querySelectorAll('[data-orb-panel]')].map((p) => [p.dataset.orbPanel, p]));
  const labels = Object.fromEntries([...root.querySelectorAll('[data-orb-node]')].map((l) => [l.dataset.orbNode, l]));
  const reduced = motion.reduced;

  /* The three branches: a stem from the ring outwards and a node on the ring. */
  const NS = 'http://www.w3.org/2000/svg';
  const group = root.querySelector('[data-orb-branches]');
  const branches = {};
  ORDER.forEach((id) => {
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'x-orb__br');
    const [x1, y1] = pt(ANGLE[id], R), [x2, y2] = pt(ANGLE[id], R + 20);
    const line = document.createElementNS(NS, 'line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1); line.setAttribute('x2', x2); line.setAttribute('y2', y2);
    const node = document.createElementNS(NS, 'circle');
    node.setAttribute('cx', x1); node.setAttribute('cy', y1); node.setAttribute('r', 6);
    g.append(line, node); group.append(g); branches[id] = g;
  });

  /* The light: its head sits at `head` (degrees), and a 70-degree tail follows it. */
  let head = ANGLE.web, raf = 0;
  const draw = (h) => {
    head = h;
    arc.setAttribute('d', arcPath(h - 70, h));
    const [x, y] = pt(h); dot.setAttribute('cx', x); dot.setAttribute('cy', y);
  };
  const travel = (to) => {
    cancelAnimationFrame(raf);
    let from = head, d = ((to - from) % 360 + 540) % 360 - 180;   // the short way round
    if (Math.abs(d) < 0.5) { draw(to); return; }
    if (d < 0) d += 360;                                         // the light always runs forwards
    if (reduced) { draw(from + d); return; }
    const t0 = performance.now(), dur = 500 + d * 3;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      draw(from + d * ease(t));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  /* The sample opens from the side of the branch it belongs to. */
  const origin = (id) => {
    const s = stage.getBoundingClientRect(), r = svg.getBoundingClientRect();
    const [x, y] = pt(ANGLE[id], R);
    const px = r.left + (x / 640) * r.width - s.left, py = r.top + (y / 640) * r.height - s.top;
    return [`${((px / s.width) * 100).toFixed(1)}%`, `${((py / s.height) * 100).toFixed(1)}%`];
  };

  let current = '';
  const show = (id) => {
    if (id === current) return;
    current = id;
    const [ox, oy] = origin(id);
    ORDER.forEach((k) => {
      const on = k === id;
      if (on) { panels[k].style.setProperty('--ox', ox); panels[k].style.setProperty('--oy', oy); }
      panels[k].classList.toggle('is-on', on);
      labels[k].classList.toggle('is-on', on);
      branches[k].classList.toggle('is-on', on);
    });
    travel(ANGLE[id]);
  };

  /* Pointer and keyboard. */
  let hold = 0, inside = false;
  const pause = () => { hold = performance.now() + REST; };
  ORDER.forEach((id) => {
    labels[id].addEventListener('pointerenter', () => { pause(); show(id); });
    labels[id].addEventListener('focus', () => { pause(); show(id); });
  });
  root.addEventListener('pointerenter', () => { inside = true; });
  root.addEventListener('pointerleave', () => {
    inside = false; pause();
    Object.values(panels).forEach((p) => { p.style.setProperty('--rx', '0deg'); p.style.setProperty('--ry', '0deg'); });
  });
  if (!reduced) {
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const s = stage.getBoundingClientRect();
      const nx = (e.clientX - s.left) / s.width - 0.5, ny = (e.clientY - s.top) / s.height - 0.5;
      const p = panels[current];
      p.style.setProperty('--rx', `${(nx * 10).toFixed(2)}deg`);
      p.style.setProperty('--ry', `${(-ny * 10).toFixed(2)}deg`);
    });
  }

  /* The quiet orbit of a small light, and the turn to the next branch. */
  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(root);
  if (!reduced) {
    let last = performance.now(), phase = -90;
    const tick = (now) => {
      const dt = now - last; last = now;
      if (visible) {
        phase = (phase + dt * 0.012) % 360;
        const [x, y] = pt(phase, R); comet.setAttribute('cx', x); comet.setAttribute('cy', y);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setInterval(() => {
      if (!visible || inside || document.hidden || performance.now() < hold) return;
      show(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]);
    }, EVERY);
  } else {
    comet.remove();
  }

  root.classList.add('has-js');
  show('web');
}
