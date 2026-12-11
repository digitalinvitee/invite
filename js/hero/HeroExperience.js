/* Hero: calm after the storm. The headline arrives through the signal once the
   intro hands over; Fig. 01, the connected experience, sits to the side. */

import { initConnectedDiagram } from './ConnectedDiagram.js?v=2612110912';
import { motion } from '../core/motion.js?v=2612110912';
import { $ } from '../core/dom.js?v=2612110912';

export function initHero() {
  const hero = $('.hero');
  if (!hero) return;
  const title = $('[data-hero-title]', hero);

  // The highlighted word breaks up now and then like a bad TV signal (css/sections.css, .tv-word). Its copies for the
  // red and cyan layers read the word from data-text, so the effect works in both languages without extra markup.
  const word = title && $('em', title);
  if (word) {
    word.dataset.text = word.textContent; word.classList.add('tv-word');
    // The effect makes the word an inline block, and a browser may then break the line between it and the full stop
    // after it. The word and that punctuation are kept together on one line.
    const next = word.nextSibling;
    const punct = next && next.nodeType === 3 && /^[.,!?…]+/.exec(next.data);
    if (punct) {
      const pair = document.createElement('span');
      pair.style.whiteSpace = 'nowrap';
      word.replaceWith(pair);
      next.data = next.data.slice(punct[0].length);
      pair.append(word, punct[0]);
    }
  }

  // Headline: a signal reveal only when arriving from the intro (never delays first paint otherwise).
  const fromIntro = ['full', 'short', 'classic'].includes(document.documentElement.dataset.intro);
  const revealTitle = () => {
    if (!title || motion.reduced) return;
    title.classList.add('sr');
    document.documentElement.classList.add('sr-ready');
    requestAnimationFrame(() => {
      title.classList.add('is-in');
      const done = () => title.classList.add('is-done');
      title.addEventListener('animationend', done, { once: true });
      setTimeout(done, 2200);   // never leave the headline masked, even if animationend does not fire
    });
  };
  if (fromIntro) window.addEventListener('intro:done', revealTitle, { once: true });

  initConnectedDiagram();
}
