/* Small things the illustrated scenes of the homepage share: painted confetti and speech bubbles.
   Their look is in css/brand/hero.css (.iv-bit, .iv-say). */

import { motion } from '../core/motion.js?v=2612221821';

const between = (a, b) => a + Math.random() * (b - a);

/* pieces: 0 red star, 1 blue star, 2 heart, 3 dot, 4 pink strip, 5 blue curl, 6 orange strip, 7 red curl.
   x and y are in units of the board, u is how many pixels one unit has. Every piece removes itself */
export function throwBits(gsap, layer, u, x, y, { count = 14, kinds = [0, 1, 2, 3, 4, 5, 6, 7], reach = 1 } = {}) {
  if (!gsap || motion.reduced) return;
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i'), life = between(.9, 1.4), kind = kinds[i % kinds.length];
    bit.className = 'iv-bit';
    bit.style.cssText = `--c:${kind % 4};--l:${kind >> 2};--x:${x - 20};--y:${y - 20};--w:${between(30, 52) * (u < .5 ? 1.35 : 1)};--r:0`;
    layer.append(bit);
    gsap.timeline({ onComplete: () => bit.remove() })
      .to(bit, { x: between(-300, 300) * u * reach, duration: life }, 0)
      .to(bit, { y: -between(90, 250) * u * reach, duration: life * .36, ease: 'power2.out' }, 0)
      .to(bit, { y: between(120, 330) * u * reach, duration: life * .64, ease: 'power1.in' }, life * .36)
      .to(bit, { rotation: between(-320, 320), duration: life, ease: 'none' }, 0)
      .to(bit, { opacity: 0, duration: .2 }, life - .2);
  }
}

/* one bubble at a time inside `root`. `lines` is a list to choose from, never the same twice in a row, or one line */
export function speaker(root) {
  const said = {}, timers = {};
  return (who, lines) => {
    const box = root.querySelector(`[data-say="${who}"]`);
    let line = lines;
    if (Array.isArray(lines)) do line = lines[Math.floor(Math.random() * lines.length)]; while (lines.length > 1 && line === said[who]);
    said[who] = line; box.textContent = line;
    root.querySelectorAll('.is-on[data-say]').forEach((b) => b !== box && b.classList.remove('is-on'));
    box.classList.add('is-on');
    clearTimeout(timers[who]);
    timers[who] = setTimeout(() => box.classList.remove('is-on'), 3200);
  };
}
