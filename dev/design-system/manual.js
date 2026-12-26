import * as motion from '../../js/brand/motion.js';
import { initFilters, initForms, initInvites } from '../../js/brand/ui.js';

initFilters(); initForms(); initInvites(); motion.popOnSight();

const say = document.querySelector('#said');

document.querySelectorAll('[data-confetti]').forEach((b) => b.addEventListener('click', () => motion.confetti(b)));

document.querySelectorAll('[data-hex]').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.hex); say.textContent = `${b.dataset.hex} დაკოპირდა`; b.querySelector('[data-code]').textContent = 'დაკოპირდა'; } catch { b.querySelector('[data-code]').textContent = b.dataset.hex; }
  motion.squash(b.querySelector('.iv-mark'), .05);
  setTimeout(() => { b.querySelector('[data-code]').textContent = b.dataset.hex; }, 1400);
}));

const moves = {
  bounce: motion.bounce, squash: motion.squash, pop: motion.popIn, press: motion.press, underline: motion.underline, confetti: motion.confetti,
  blink: (el) => motion.blink(el, true), tail: motion.tail, wave: motion.wave, surprise: motion.surprise,
};
document.querySelectorAll('[data-move]').forEach((b) => b.addEventListener('click', () => moves[b.dataset.move](b.querySelector('[data-actor]'))));

document.querySelector('#paper').addEventListener('click', (e) => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', String(on));
  e.currentTarget.textContent = on ? 'ტექსტურა ჩართულია' : 'ტექსტურა გამორთულია';
  document.querySelectorAll('[data-theme]').forEach((s) => s.classList.toggle('iv-paper', on));
});

document.querySelector('#sample-form').addEventListener('submit', (e) => {
  e.preventDefault();
  document.querySelector('#sent').textContent = 'ველები სწორია. ეს ნიმუშია და არსად იგზავნება.';
});
