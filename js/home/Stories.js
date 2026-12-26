/* The three services on the homepage (css/brand/services.css), three short stories. The last one also opens websites/:
     delivery   somebody lives in the mailbox
     reveal     cut the ribbon, the doors open
     cursor     TÉ hunts the cursor; three keys change the personality of the screen

   Without this file each scene is a finished poster. Each story introduces itself once, when it comes into view, and
   then waits for a visitor. Nothing loops, nothing holds the scroll, links never wait for a movement.
   The cats are flat pictures and move only as a whole. Props are separate files, so they can really open, fall and close.
   For layered cats: replace the <img> inside [data-invi] or [data-te] and add tweens to the story's timelines. */

import { motion, getGsap } from '../core/motion.js?v=2612221821';
import { strings } from '../i18n/index.js?v=2612221821';
import { throwBits, speaker } from './Kit.js?v=2612221821';

const STORIES = { delivery, reveal, cursor };
const still = (gsap) => !gsap || motion.reduced;

export function initStories() {
  const gsap = getGsap();
  const waiting = new Map();
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    if (motion.reduced) waiting.get(e.target).progress(1); else waiting.get(e.target).play(0);
  }), { threshold: .55 });

  document.querySelectorAll('[data-story]').forEach((root) => {
    const stage = root.querySelector('.iv-stage'), $ = (s) => stage.querySelector(s);
    const tool = { gsap, root, stage, $, say: speaker(stage), unit: () => stage.offsetWidth / 1000, bits: (layer, x, y, o) => throwBits(gsap, layer, stage.offsetWidth / 1000, x, y, o) };
    const intro = STORIES[root.dataset.story](tool);
    stage.querySelectorAll('.iv-tap, .iv-keys, .iv-hint').forEach((b) => { b.hidden = false; });
    /* the first act is prepared only while nobody is looking */
    if (still(gsap) || stage.getBoundingClientRect().top < innerHeight * .8) return;
    const tl = intro(); tl.pause(0); waiting.set(stage, tl); seen.observe(stage);
  });
  motion.onChange((less) => { if (less) waiting.forEach((tl) => tl.progress(1)); });
}

const press = ($, act, run) => $(`[data-act="${act}"]`).addEventListener('click', run);
const wow = (tl, mark, at) => tl.fromTo(mark, { opacity: 0, scale: .4, transformOrigin: '50% 100%' }, { opacity: 1, scale: 1, duration: .2, ease: 'back.out(2.4)' }, at).to(mark, { opacity: 0, duration: .18 }, at + .55);

/* the handwritten hint has been understood */
const used = (hint) => hint.classList.add('is-used');

/* ── 01 ── */
function delivery({ gsap, $, say, bits }) {
  const invi = $('[data-invi]'), te = $('[data-te]'), door = $('[data-door]'), flag = $('[data-flag]'), mark = $('[data-wow]'), layer = $('[data-bits]'), hint = $('[data-hint]');
  let line = 0, now = null;
  const hearts = () => bits(layer, 680, 380, { count: 8, kinds: [2, 2, 2, 0], reach: .85 });
  /* the door swings on its hinge: from closed, over its edge, to hanging down */
  const popOut = (tl, at) => tl.fromTo(door, { scaleY: -1 }, { scaleY: .6, duration: .5, ease: 'bounce.out' }, at)
    .fromTo(te, { yPercent: 104 }, { yPercent: 0, duration: .55, ease: 'back.out(1.7)' }, at + .12)
    .add(hearts, at + .24);

  press($, 'knock', () => {
    say('main', strings.stories.delivery[line++ % 3]); used(hint);
    if (still(gsap)) return;
    now?.progress(1);
    now = gsap.timeline()
      .to(te, { yPercent: 104, duration: .16, ease: 'power2.in' }, 0)
      .to(door, { scaleY: -1, duration: .16, ease: 'power2.in' }, .06)
      .to(flag, { keyframes: { rotation: [0, 34, -10, 6, 0] }, duration: .6, ease: 'none' }, .1);
    popOut(now, .42);
    now.to(invi, { keyframes: { rotation: [0, -2.2, .8, 0] }, transformOrigin: '40% 98%', duration: .55, ease: 'none' }, .6);
  });

  return () => {
    const tl = now = gsap.timeline()
      .fromTo(invi, { xPercent: -62 }, { xPercent: 0, duration: 1.05, ease: 'power1.out' }, 0)                          /* a calm walk, four steps */
      .to(invi, { keyframes: { y: [0, -9, 0, -9, 0, -7, 0, -4, 0], rotation: [0, 1.6, 0, -1.6, 0, 1.2, 0, -.8, 0] }, transformOrigin: '40% 98%', duration: 1.05, ease: 'none' }, 0)
      .fromTo(flag, { rotation: 86 }, { rotation: 0, duration: .45, ease: 'back.out(2)' }, .8);
    wow(tl, mark, 1.05); popOut(tl, 1.35);
    return tl.to(invi, { keyframes: { rotation: [0, -2.6, .8, 0] }, duration: .6, ease: 'none' }, 1.5).fromTo(hint, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25 }, 2.1);
  };
}

/* ── 02 ── */
function reveal({ gsap, $, stage, say, bits }) {
  const all = (s) => [...stage.querySelectorAll(s)], S = strings.stories;
  const invi = $('[data-invi]'), te = $('[data-te]'), mark = $('[data-wow]'), hint = $('[data-hint]'), button = $('[data-act="cut"]'), fallen = $('[data-fallen]');
  const [a, b] = all('[data-blade]'), [left, right] = all('[data-ribbon]'), [l, r] = all('[data-leaf]');
  let line = 0, open = false, now = null, act = null;

  /* one timeline for both ways: forwards the shop opens, backwards the ribbon is tied again */
  const build = () => {
    const tl = gsap.timeline({ paused: true });
    tl.to(a, { rotation: 0, duration: .13, ease: 'power3.in' }, 0).to(b, { rotation: 0, duration: .13, ease: 'power3.in' }, 0)
      .to(hint, { autoAlpha: 0, duration: .12 }, 0)
      .to(left, { rotation: 58, yPercent: 60, duration: .4, ease: 'power2.in' }, .14).to(left, { autoAlpha: 0, duration: .08 }, .46)
      .to(right, { rotation: -9, yPercent: 62, duration: .36, ease: 'power2.in' }, .14).to(right, { autoAlpha: 0, duration: .06 }, .46)
      .fromTo(fallen, { autoAlpha: 0 }, { autoAlpha: 1, duration: .06 }, .46)
      .fromTo(fallen, { yPercent: -10 }, { yPercent: 0, duration: .3, ease: 'bounce.out' }, .46)
      .to(a, { rotation: 9, duration: .3, ease: 'back.out(2)' }, .4).to(b, { rotation: -9, duration: .3, ease: 'back.out(2)' }, .4)
      .to(l, { scaleX: .2, skewY: 3, duration: .6, ease: 'back.out(1.3)' }, .42).to(r, { scaleX: .2, skewY: -3, duration: .6, ease: 'back.out(1.3)' }, .42)
      .to(invi, { xPercent: 21.7, duration: .55, ease: 'back.out(1.5)' }, .55)
      .to(te, { keyframes: { yPercent: [0, -6, 0, -2.4, 0], rotation: [0, 4, -2, 1, 0] }, duration: .75, ease: 'none' }, .4);
    return tl;
  };
  const party = () => { bits($('[data-bits="in"]'), 470, 300, { count: 12, reach: 1.3 }); bits($('[data-bits="out"]'), 470, 170, { count: 16, reach: 1.4 }); };

  button.addEventListener('click', () => {
    if (now?.isActive()) now.progress(1);
    open = !open;
    button.setAttribute('aria-label', open ? S.tie : S.cut);
    if (open) { const i = line++ % 3; say(i === 2 ? 'te' : 'main', S.reveal[i]); }
    if (!gsap) { stage.classList.toggle('is-open', open); return; }
    act ||= build();
    if (motion.reduced) { act.progress(open ? 1 : 0); return; }
    if (open) { act.timeScale(1).play(); gsap.delayedCall(.5, party); wow(gsap.timeline(), mark, .45); } else act.timeScale(1.7).reverse();
  });

  return () => {
    now = gsap.timeline({ onComplete: () => gsap.set([left, right], { clearProps: 'clipPath' }) })
      .fromTo(left, { clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0% -20% 0)', duration: .25, ease: 'none' }, 0)
      .fromTo(right, { clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% -2% -20% 0)', duration: .5, ease: 'power2.out' }, .25)
      .to(te, { keyframes: { rotation: [0, 3.4, -3, 2.2, -1, 0] }, duration: .8, ease: 'none' }, .6)                    /* TÉ tries to get out */
      .to(a, { keyframes: { rotation: [13, 2, 13, 2, 13] }, duration: .7, ease: 'none' }, 1.1)                           /* the scissors are keen */
      .to(b, { keyframes: { rotation: [-13, -2, -13, -2, -13] }, duration: .7, ease: 'none' }, 1.1)
      .fromTo(hint, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25 }, 1.3);
    return now;
  };
}

/* ── 03 ── */
function cursor({ gsap, $, stage, say, unit }) {
  const S = strings.stories.cursor, pointer = $('[data-cursor]'), te = $('[data-te]'), body = $('[data-te-body]'), screen = $('[data-act="chase"]'), hint = $('[data-hint]');
  const HOME = { x: 590, y: 470 }, SPOT = 560, PAWS = { x: 52, y: 150 }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let busy = null, caught = 0, hopped = 0, x = SPOT;
  const place = (u) => clamp(u - PAWS.x, 400, 742);                                                                      /* TÉ stays on the lid */
  const hop = (h = -9) => { if (gsap.isTweening(body)) return; gsap.to(body, { keyframes: { yPercent: [0, h, 0], rotation: [0, 4, 0] }, duration: .26, ease: 'none' }); };
  const run = (tl, to, at, d = .42) => { x = place(to); return tl.to(te, { x: (x - SPOT) * unit(), duration: d, ease: 'power2.out', overwrite: 'auto' }, at).add(() => hop(), at); };
  const fly = (tl, px, py, at, d = .42, ease = 'power2.inOut') => tl.to(pointer, { x: (px - HOME.x) * unit(), y: (py - HOME.y) * unit(), duration: d, ease, overwrite: 'auto' }, at);

  function grab(tl, at) {
    tl.add(() => { hop(-14); }, at);
    fly(tl, x + PAWS.x, 6 + PAWS.y, at + .06, .26, 'back.out(1.4)');
    tl.add(() => { caught++; used(hint); say('te', S[0]); }, at + .26);
    fly(tl, HOME.x, HOME.y, at + 1.75, .5, 'bounce.out');
    tl.add(() => { if (caught % 2) say('invi', S[1]); }, at + 2.2);
    return tl;
  }
  /* for a finger or the keyboard: the cursor runs by itself, TÉ after it */
  const chase = () => {
    busy = gsap.timeline();
    [[840, 600], [380, 440], [720, 660]].forEach(([px, py], i) => { fly(busy, px, py, i * .42, .4); run(busy, px, i * .42 + .14); });
    grab(busy, 1.5);
  };

  screen.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still(gsap) || busy?.isActive()) return;
    const box = stage.getBoundingClientRect(), u = unit(), px = (e.clientX - box.left) / u, py = (e.clientY - box.top) / u;
    gsap.to(pointer, { x: (px + 14 - HOME.x) * u, y: (py + 14 - HOME.y) * u, duration: .25, ease: 'power2.out', overwrite: 'auto' });     /* beside the real one, never instead of it */
    const next = place(px);
    if (Math.abs(next - x) > 24) { x = next; gsap.to(te, { x: (x - SPOT) * u, duration: .5, ease: 'power2.out', overwrite: 'auto' }); if (e.timeStamp - hopped > 340) { hopped = e.timeStamp; hop(); } }
    if (py < 440 && Math.abs(px - x - PAWS.x) < 50) { busy = gsap.timeline(); grab(busy, 0); }                             /* too close to TÉ */
  }, { passive: true });
  screen.addEventListener('pointerleave', () => { if (still(gsap) || busy?.isActive()) return; const tl = gsap.timeline(); fly(tl, HOME.x, HOME.y, 0, .6); });
  screen.addEventListener('click', (e) => {
    used(hint);
    if (still(gsap)) { say(caught++ % 2 ? 'invi' : 'te', S[(caught - 1) % 2]); return; }
    if (busy?.isActive()) return;
    if (e.pointerType === 'mouse') { busy = gsap.timeline(); run(busy, (e.clientX - stage.getBoundingClientRect().left) / unit(), 0, .25); grab(busy, .2); } else chase();
  });
  addEventListener('resize', () => { if (gsap && !busy?.isActive()) { x = SPOT; gsap.set([te, pointer], { clearProps: 'transform' }); } }, { passive: true });

  const keys = [...stage.querySelectorAll('.iv-keys button')], shots = [...stage.querySelectorAll('.iv-shot')];
  keys.forEach((key, i) => key.addEventListener('click', () => {
    if (key.getAttribute('aria-pressed') === 'true') return;
    keys.forEach((k) => k.setAttribute('aria-pressed', String(k === key)));
    shots.forEach((s, n) => { s.classList.toggle('is-new', n === i && !motion.reduced); s.classList.toggle('is-on', n === i); });
    if (!still(gsap)) hop(-12);
    if (!busy?.isActive()) { used(hint); say('invi', strings.stories.looks[i]); }
  }));

  return () => {
    busy = gsap.timeline().fromTo(te, { y: () => 330 * unit() }, { y: 0, duration: .6, ease: 'back.out(1.5)' }, 0);       /* TÉ climbs up from behind */
    fly(busy, 760, 600, .5, .45); run(busy, 760, .7); fly(busy, HOME.x, HOME.y, 1.15, .45); run(busy, SPOT + PAWS.x, 1.35);
    return busy.fromTo(hint, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25 }, 1.7);
  };
}
