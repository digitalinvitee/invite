/* The homepage hero (css/brand/hero.css): the opening, the answers of the cats, and a little depth under the pointer.

   Without this file the first screen is a finished poster. The opening plays once per visit; the page can be used from
   its first frame, because words and buttons are never hidden. Each cat is one flat picture for now, so it is only moved
   and leaned as a whole: never squashed, stretched or bent. When layered files arrive, put them inside the same
   [data-invi] and [data-te] and extend act.invi and act.te (docs/brand/CHARACTERS.md). */

import { motion, getGsap } from '../core/motion.js?v=2612221821';
import { throwBits, speaker } from './Kit.js?v=2612221821';
import { strings } from '../i18n/index.js?v=2612221821';

const SEEN = 'invite.party';
const root = document.documentElement;

export function initParty() {
  const hero = document.querySelector('[data-party]');
  if (!hero) return;
  const gsap = getGsap();
  const $ = (s) => hero.querySelector(s);
  const el = { hero, scene: $('[data-scene]'), cake: $('[data-cake]'), stand: $('[data-stand]'), invi: $('[data-invi]'), te: $('[data-te]'), cherry: $('[data-cherry]'), mark: $('[data-surprise]'), burst: $('[data-burst="front"]'), behind: $('[data-burst="behind"]'), title: $('.iv-party__title') };
  let opening = null;

  if (root.classList.contains('iv-waiting')) {
    if (!gsap || motion.reduced) root.classList.remove('iv-waiting');
    else opening = ready(hero).then(() => ({ tl: open(gsap, el) }));     // in an object: a promise would wait for the timeline to end
  }
  answers(gsap, el, () => opening);
  if (gsap) depth(gsap, el);
}

/* the pictures are decoded first, so nobody jumps out half painted. A slow line waits 2.5 s at most */
function ready(hero) {
  const all = [...hero.querySelectorAll('.iv-scene img')].map((i) => i.decode().catch(() => {}));
  return Promise.race([Promise.all([...all, document.fonts?.ready]), new Promise((r) => setTimeout(r, 2500))]);
}

/* ── the opening, 3.6 s ── */
function open(gsap, el) {
  if (!root.classList.contains('iv-waiting')) return null;
  try { sessionStorage.setItem(SEEN, '1'); } catch (e) { /* it will play again */ }
  const q = (s) => [...el.hero.querySelectorAll(s)];
  const lines = q('.iv-party__title > span'), ink = q('.iv-party__answer svg').filter((s) => s.getClientRects().length).flatMap((s) => [...s.children]);
  const rear = q('[data-bits="rear"] > *'), front = q('[data-bits="front"] > .iv-bit'), stars = [rear[0], rear[3], front[1]];
  const buttons = q('.iv-party__go > a'), shade = q('[data-shade]');
  const away = innerWidth - el.te.getBoundingClientRect().left + 30;

  const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: done });
  function done() { gsap.set([el.cake, el.stand, el.invi, el.te, el.cherry, ...lines, ...ink, ...rear, ...front, ...shade, ...q('.iv-party__lead, [class^="at-streamer"]')], { clearProps: 'transform,opacity,strokeDashoffset,visibility' }); gsap.set(buttons, { clearProps: 'transform,transition' }); el.title.style.removeProperty('--drawn'); }

  gsap.set(buttons, { transition: 'none' });                    /* their own hover transition would fight the timeline */
  gsap.set(shade, { opacity: 0 });
  gsap.set(el.invi, { yPercent: 74 });
  gsap.set(el.te, { x: away });
  gsap.set(ink, { strokeDashoffset: 1, opacity: 0 });
  gsap.set(el.title, { '--drawn': 0 });
  gsap.set([...rear, ...front, el.cherry], { scale: 0 });
  root.classList.remove('iv-waiting');

  /* 1. the party begins */
  tl.from(lines, { y: 26, rotation: 1.6, duration: .55, stagger: .08, ease: 'back.out(1.8)' }, 0)
    .from(q('.iv-party__lead'), { y: 14, duration: .45 }, .12)
    .from(buttons, { y: 18, duration: .5, stagger: .06, ease: 'back.out(1.7)' }, .16)
    .from([el.stand, el.cake], { y: -22, duration: .55, ease: 'bounce.out' }, 0)
    .from(q('[class^="at-streamer"]'), { y: -46, rotation: -9, duration: .8, stagger: .1 }, .1);

  /* 2. something is inside */
  tl.to(el.cake, { keyframes: { rotation: [0, -1.3, 1.2, -.8, .5, 0] }, duration: .5, ease: 'none' }, .6)
    .fromTo(el.mark, { opacity: 0, scale: .4, transformOrigin: '50% 100%' }, { opacity: 1, scale: 1, duration: .22, ease: 'back.out(2.4)' }, .7)
    .to(el.invi, { yPercent: 55, duration: .34 }, .8)                                  /* the hat */
    .to(el.mark, { opacity: 0, y: -14, duration: .16 }, 1.12);

  /* 3. INVI */
  tl.to(el.invi, { yPercent: 0, duration: .74, ease: 'back.out(1.35)' }, 1.24)
    .fromTo(el.invi, { rotation: -2.5 }, { rotation: 0, duration: .8, ease: 'back.out(2)', transformOrigin: '45% 70%' }, 1.24)
    .to(el.cake, { keyframes: { y: [0, 6, -2, 0] }, duration: .42 }, 1.24)
    .add(() => burst(gsap, el, 460, 430, 18, undefined, 1.25, true), 1.3)
    .to(rear.concat(front), { scale: 1, duration: .5, stagger: .035, ease: 'back.out(2)' }, 1.42)
    .from(stars, { rotation: '-=70', duration: .6, stagger: .08 }, 1.5)
    .to(el.title, { '--drawn': 1, duration: .5, ease: 'power1.inOut' }, 1.5);

  /* 4. TÉ: three hops, a step too far, and back */
  tl.to(el.te, { x: -16, duration: .72, ease: 'power1.out' }, 2)
    .to(el.te, { keyframes: { y: [0, -24, 0, -19, 0, -10, 0], rotation: [0, 3, 0, -3, 0, 2, 0] }, duration: .72, ease: 'none', transformOrigin: '34% 100%' }, 2)
    .to(el.te, { x: 0, duration: .3, ease: 'back.out(2)' }, 2.72)
    .to(shade, { opacity: 1, duration: .2 }, 2.6)
    .to(el.cherry, { scale: 1, duration: .4, ease: 'back.out(2.4)' }, 2.5);

  /* 5. the answer, written by hand */
  let t = 2.8;
  ink.forEach((p) => { const d = Math.min(.16, .03 + p.getTotalLength() / 5200 * (p.ownerSVGElement.viewBox.baseVal.width < 500 ? 2 : 1)); tl.set(p, { opacity: 1 }, t).to(p, { strokeDashoffset: 0, duration: d, ease: 'none' }, t); t += d; });
  tl.add(() => { const a = q('.iv-party__answer')[0].getBoundingClientRect(), s = el.scene.getBoundingClientRect(), u = s.width / 1000; burst(gsap, el, (a.left + a.height * 2.2 - s.left) / u, (a.top - s.top) / u, 5, [0, 1], .5); }, t);

  motion.onChange((less) => { if (less) tl.progress(1); });
  return tl;
}

const burst = (gsap, el, x, y, count, kinds, reach, behind) => throwBits(gsap, behind ? el.behind : el.burst, el.scene.offsetWidth / 1000, x, y, { count, kinds, reach });

/* ── touch the cats or the cake ── */
function answers(gsap, el, opening) {
  const speak = speaker(el.hero);
  const say = (who) => speak(who, strings.party[who]);
  const move = (target, build) => {
    if (!gsap || motion.reduced) return;
    gsap.getTweensOf(target).length && gsap.killTweensOf(target);
    gsap.set(target, { clearProps: 'transform' });
    build(gsap.timeline({ onComplete: () => gsap.set(target, { clearProps: 'transform' }) }));
  };
  const act = {
    invi() {
      say('invi');
      move(el.invi, (tl) => tl.to(el.invi, { yPercent: -2.6, rotation: 2.4, transformOrigin: '45% 70%', duration: .2, ease: 'power2.out' }).to(el.invi, { yPercent: 0, rotation: 0, duration: .55, ease: 'back.out(2.6)' }));
      burst(gsap, el, 600, 200, 9, [2, 2, 0], 1.15, true);
    },
    te() {
      say('te');
      move(el.te, (tl) => tl.to(el.te, { xPercent: -4, y: -14, rotation: -3, transformOrigin: '34% 100%', duration: .17, ease: 'power2.out' }).to(el.te, { y: 0, duration: .15, ease: 'power2.in' }).to(el.te, { xPercent: 0, rotation: 0, duration: .5, ease: 'back.out(2)' }, '+=.12'));
    },
    cake() {
      move(el.cake, (tl) => tl.to(el.cake, { keyframes: { rotation: [0, -1.4, 1.2, -.7, .4, 0] }, duration: .55, ease: 'none' }));
      move(el.cherry, (tl) => tl.to(el.cherry, { y: -46, rotation: 190, duration: .3, ease: 'power2.out' }).to(el.cherry, { y: 0, rotation: 360, duration: .5, ease: 'bounce.out' }));
      burst(gsap, el, 460, 480, 18, undefined, 1.25, true);
    }
  };
  el.hero.querySelectorAll('[data-hit]').forEach((b) => {
    b.hidden = false;
    b.addEventListener('click', async () => {
      const now = await opening();
      if (now?.tl?.isActive()) now.tl.progress(1);
      act[b.dataset.hit]();
    });
  });
}

/* ── a few pixels of depth, only for a mouse, only while the hero is on screen ── */
function depth(gsap, el) {
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const layers = [...el.scene.querySelectorAll('[data-depth]')].map((l) => ({ k: Number(l.dataset.depth), x: gsap.quickTo(l, 'x', { duration: .7, ease: 'power3.out' }), y: gsap.quickTo(l, 'y', { duration: .7, ease: 'power3.out' }) }));
  const to = (x, y) => layers.forEach((l) => { l.x(x * l.k); l.y(y * l.k * .6); });
  el.hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !mouse.matches || motion.reduced) return;
    to(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
  }, { passive: true });
  el.hero.addEventListener('pointerleave', () => to(0, 0));
}
