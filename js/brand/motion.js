/* INVITÉ STUDIO motion: small utilities on GSAP (vendor/gsap.min.js, loaded before this module).

   Each one takes an element and returns a GSAP timeline, or null when the visitor asked for less motion.
   Nothing here hides content, so a page without scripts is complete. Durations come from css/brand/tokens.css.
   When to use which: docs/brand/ANIMATIONS.md */

const gsap = window.gsap;
const still = matchMedia('(prefers-reduced-motion: reduce)');
export const calm = () => still.matches || !gsap;

const token = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) / 1000;
export const time = { micro: () => token('--iv-micro'), press: () => token('--iv-press'), reveal: () => token('--iv-reveal'), character: () => token('--iv-character') };

/* a second call on the same element starts from rest, not from the middle of the first */
const running = new WeakMap();
function play(el, build, origin = '50% 100%') {
  if (calm() || !el) return null;
  running.get(el)?.progress(1).kill();
  gsap.set(el, { transformOrigin: origin });
  const tl = gsap.timeline({ onComplete: () => gsap.set(el, { clearProps: 'transform,transformOrigin' }) });
  build(tl);
  running.set(el, tl);
  return tl;
}

export const bounce = (el, height = 18) => play(el, (tl) => tl
  .to(el, { y: -height, duration: .2, ease: 'power2.out' })
  .to(el, { y: 0, duration: .4, ease: 'bounce.out' }));

export const squash = (el, amount = .16) => play(el, (tl) => tl
  .to(el, { scaleX: 1 + amount, scaleY: 1 - amount, duration: .1, ease: 'power2.out' })
  .to(el, { scaleX: 1 - amount * .5, scaleY: 1 + amount * .6, duration: .13 })
  .to(el, { scaleX: 1, scaleY: 1, duration: .5, ease: 'elastic.out(1, .45)' }));

export const popIn = (el, delay = 0) => play(el, (tl) => tl
  .from(el, { scale: .3, rotation: -14, duration: time.reveal(), ease: 'back.out(2.2)', delay }), '50% 50%');

/* for a press that did not come from a finger: Enter, a demo, a character pushing the button */
export function press(el) {
  if (!el) return null;
  el.classList.add('is-down');
  setTimeout(() => el.classList.remove('is-down'), 130);
  return el;
}

export const underline = (el) => play(el, (tl) => tl
  .fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .5, ease: 'power2.out', clearProps: 'clipPath' }));

const PAPER = ['#ED2828', '#142B92', '#FFA9D0', '#FF8A30', '#FFD84A', '#BDF2D0'];
const CUTS = ['polygon(8% 20%, 92% 0, 100% 78%, 14% 100%)', 'circle(46%)', 'polygon(50% 0, 63% 34%, 100% 36%, 71% 60%, 82% 100%, 50% 76%, 18% 100%, 29% 60%, 0 36%, 37% 34%)', 'polygon(0 30%, 100% 8%, 96% 60%, 4% 84%)'];

/* from an element, or from { x, y } on the screen */
export function confetti(from, count = 34) {
  if (calm()) return null;
  const r = from.getBoundingClientRect?.(), x = r ? r.left + r.width / 2 : from.x, y = r ? r.top + r.height * .3 : from.y;
  const layer = document.createElement('div');
  layer.className = 'iv-confetti';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const tl = gsap.timeline({ onComplete: () => layer.remove() });
  const reach = Math.min(innerWidth * .42, 430);
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i'), size = gsap.utils.random(10, 22), life = gsap.utils.random(1.1, 1.9), up = gsap.utils.random(120, 330);
    bit.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;background:${PAPER[i % PAPER.length]};clip-path:${CUTS[i % CUTS.length]}`;
    layer.append(bit);
    tl.to(bit, { x: gsap.utils.random(-reach, reach), duration: life, ease: 'power2.out' }, 0)
      .to(bit, { y: -up, duration: life * .32, ease: 'power2.out' }, 0)
      .to(bit, { y: gsap.utils.random(160, 420), duration: life * .68, ease: 'power1.in' }, life * .32)
      .to(bit, { rotation: gsap.utils.random(-540, 540), rotationX: gsap.utils.random(0, 540), duration: life, ease: 'none' }, 0)
      .to(bit, { opacity: 0, duration: .25 }, life - .25);
  }
  return tl;
}

/* ── for the mascots, once their layers exist. Each takes one layer: the lids, the tail, a paw, the whole cat ── */

export const blink = (eyes, twice = false) => play(eyes, (tl) => {
  tl.to(eyes, { scaleY: .08, duration: .07, ease: 'power1.in' }).to(eyes, { scaleY: 1, duration: .12, ease: 'power2.out' });
  if (twice) tl.to(eyes, { scaleY: .08, duration: .06, delay: .1 }).to(eyes, { scaleY: 1, duration: .12 });
}, '50% 50%');

export const tail = (el, origin = '0% 100%', angle = 14) => play(el, (tl) => tl
  .to(el, { rotation: angle, duration: .35, ease: 'sine.inOut' })
  .to(el, { rotation: -angle * .6, duration: .4, ease: 'sine.inOut' })
  .to(el, { rotation: 0, duration: .35, ease: 'sine.out' }), origin);

export const wave = (paw, origin = '50% 100%', angle = 20) => play(paw, (tl) => tl
  .to(paw, { rotation: -angle, duration: .2, ease: 'power2.out' })
  .to(paw, { rotation: angle * .7, duration: .16, repeat: 3, yoyo: true, ease: 'sine.inOut' })
  .to(paw, { rotation: 0, duration: .24, ease: 'power2.out' }), origin);

export const surprise = (el) => play(el, (tl) => tl
  .to(el, { scaleY: .82, scaleX: 1.1, duration: .12, ease: 'power2.out' })
  .to(el, { y: -26, scaleY: 1.14, scaleX: .93, duration: .18, ease: 'power3.out' })
  .to(el, { y: 0, scaleY: 1, scaleX: 1, duration: .55, ease: 'bounce.out' }));

/* decoration pops in once, when it is first seen: [data-pop]. Text is never animated in */
export function popOnSight(root = document) {
  if (calm() || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    popIn(e.target, Number(e.target.dataset.pop) || 0);
  }), { rootMargin: '0px 0px -12% 0px' });
  root.querySelectorAll('[data-pop]').forEach((el) => io.observe(el));
}
