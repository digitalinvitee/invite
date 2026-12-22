/* Homepage: a 2 px line under the header shows how far down the page you are. Look: css/sections.css. */

import { motion } from '../core/motion.js?v=2612221821';
import { $ } from '../core/dom.js?v=2612221821';

export function initHomeMotion() {
  if (!motion.reduced) scrollLine();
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
