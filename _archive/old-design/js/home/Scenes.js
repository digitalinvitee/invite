/* Home page scenes (css/home-3d.css).

   Ring     the film holds one full turn of the ring in three equal parts: websites, campaigns, invitations. It only plays
            forward, from the part in front to the part that was chosen, then stops. Left alone it turns by itself; the
            orange fill of the button is the timer. The film loads after the page. Without it, or with reduced motion,
            the three stills change places instead and nothing moves on its own.
   Stage    the names under a wide scene choose which one is shown. On narrow screens the scenes are a row to swipe.
   Reveal   [data-in] blocks get .is-in once they are on screen (the timelines draw their line). */

import { motion } from '../core/motion.js?v=2612221821';

const FILM = new URL(`../../assets/video/${matchMedia('(max-width: 48em)').matches ? 'home-ring-720' : 'home-ring'}.mp4`, import.meta.url).href;   // phones get the lighter film
const STEP = 1.2, DWELL = 5200;       // seconds of film per part, milliseconds between turns

export function initScenes() {
  document.querySelectorAll('[data-ring]').forEach(ring);
  document.querySelectorAll('[data-stage]').forEach(stage);
  reveal();
}

function ring(root) {
  const box = root.querySelector('.h3-ring__stage'), nav = root.querySelector('.h3-ring__nav');
  const stills = [...box.querySelectorAll('img')], buttons = [...nav.querySelectorAll('button')];
  let current = 0, video = null, target = null, t = 0, held = false, visible = false, last = performance.now();
  nav.hidden = false;

  const go = (i) => {
    t = 0;
    if (i === current) return;
    const turns = (i - current + 3) % 3;
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    stills.forEach((s, n) => s.classList.toggle('is-on', n === i));
    if (video && !motion.reduced) {
      target = (target ?? current * STEP) + turns * STEP;
      video.playbackRate = turns > 1 ? 1.7 : 1;
      video.play().catch(() => { target = null; video.remove(); video = null; box.classList.remove('is-live'); });
    }
    current = i;
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => go(i)));
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') held = true; });
  root.addEventListener('pointerleave', () => { held = false; });
  nav.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) held = true; });
  nav.addEventListener('focusout', () => { held = false; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .35 }).observe(root);

  const tick = (now) => {
    const dt = Math.min(64, now - last); last = now;
    if (video && target !== null) {
      /* past the end of the turn the film starts again at the same picture */
      if (video.ended && target > 3 * STEP + .01) { target -= 3 * STEP; video.currentTime = 0; video.play().catch(() => {}); }
      else if (video.currentTime >= Math.min(target, 3 * STEP) - .017 && target <= 3 * STEP + .01) {
        video.pause(); video.currentTime = (target % (3 * STEP) < .01 ? 0 : target) + .005; target = null;
      }
    } else if (visible && !held && !document.hidden && !motion.reduced && video) {
      t += dt / DWELL;
      if (t >= 1) go((current + 1) % 3);
    }
    nav.style.setProperty('--t', video && !motion.reduced ? t.toFixed(3) : '1');
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const load = () => {
    if (motion.reduced || navigator.connection?.saveData) return;
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.addEventListener('canplaythrough', () => {
      if (video) return;
      v.currentTime = current * STEP + .005;
      v.addEventListener('seeked', () => { video = v; t = 0; box.classList.add('is-live'); }, { once: true });
    }, { once: true });
    /* the whole film is fetched first: jumping to a picture then works on every server, and the turn never waits */
    fetch(FILM).then((r) => { if (!r.ok) throw new Error('film'); return r.blob(); })
      .then((b) => { v.src = URL.createObjectURL(b); box.append(v); v.load(); })
      .catch(() => {});
  };
  if (document.readyState === 'complete') load(); else window.addEventListener('load', load, { once: true });
}

function stage(root) {
  const views = [...root.querySelectorAll('.h3-view')], tabs = root.querySelector('.h3-stage__tabs');
  const buttons = [...tabs.querySelectorAll('button')];
  tabs.hidden = false;
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => {
      buttons.forEach((x, n) => x.setAttribute('aria-pressed', String(n === i)));
      views.forEach((x, n) => x.classList.toggle('is-on', n === i));
    });
    b.addEventListener('pointerenter', () => { const im = views[i].querySelector('img'); im.loading = 'eager'; });
  });
}

function reveal() {
  const blocks = document.querySelectorAll('[data-in]');
  if (!('IntersectionObserver' in window)) { blocks.forEach((b) => b.classList.add('is-in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .25 });
  blocks.forEach((b) => io.observe(b));
}
