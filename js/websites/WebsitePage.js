/* Websites page (GSAP + ScrollTrigger from vendor/).
   film()   the first screen: the photograph of the KAI restaurant, scrolled, shrinks into a window and turns out to be its website;
            the site then scrolls to the menu, and a phone books the table. On phones the photograph shrinks into the phone itself.
   videos() films of real sites: loaded when near, played only while in view. The film is a link to the live site; the button in its corner pauses it.
   rest()   names, screens and plans arrive as they are reached.
   Without GSAP, or with reduced motion, everything stands still and reads in full. */

import { motion, getGsap, hasScrollTrigger } from '../core/motion.js?v=2612221544';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const ka = document.documentElement.lang === 'ka';

/* plays one stretch of a film and stays on its last picture */
function stretch(video) {
  let end = Infinity, now = '';
  video.addEventListener('timeupdate', () => { if (video.currentTime >= end) video.pause(); });
  return (from, to) => {
    const key = `${from}-${to}`; if (key === now) return;
    now = key; end = to;
    if (!video.getAttribute('src')) video.src = video.dataset.src;
    video.currentTime = from;
    const p = video.play(); if (p) p.catch(() => {});
  };
}

function film(gsap) {
  const box = $('.wx-film'); if (!box) return;
  const pin = $('.wx-pin', box), stage = $('.wx-stage', box), page = $('.wx-stage__page', box), inside = $('.wx-stage__vid', box), phone = $('.wx-phone', box);
  const steps = $$('.wx-steps li', box), first = $$('.wx-first .wx-move', box), veil = $('.wx-veil', box);
  /* The picture takes its new frame while out of the layout, so the browser does not count it as a page jump (CLS). */
  stage.style.display = 'none';
  box.classList.add('is-film');

  const place = (wide) => {
    const vw = pin.clientWidth, vh = pin.clientHeight;
    let w, h, x, y;
    let tw = 0;
    if (wide) {      // the text has its own column, and the picture never reaches into it
      const edge = Math.max(0, (vw - 1440) / 2), pad = Math.min(72, Math.max(20, vw * .05)), gap = Math.max(48, vw * .04);
      tw = Math.min(390, (Math.min(vw, 1440) - 2 * pad) * .3);
      const right = Math.min(vw - pad, vw - edge - pad + edge * .5);
      w = Math.min(right - (edge + pad + tw + gap), (vh - 170) * 1.6); h = w / 1.6; x = right - w; y = (vh - h) / 2 + 26;
    }
    else { h = vh - Math.max(286, vh * .36); w = h * 390 / 844; if (w > vw * .74) { w = vw * .74; h = w * 844 / 390; } x = (vw - w) / 2; y = vh - h - 24; }
    const put = { '--sw': w, '--sh': h, '--sx': x, '--sy': y, ...(wide && { '--tw': tw, '--pr': vw - x - w + 22 }) };
    for (const k in put) box.style.setProperty(k, `${put[k].toFixed(1)}px`);
    return { x: vw / 2 - (x + w / 2), y: vh / 2 - (y + h / 2), scale: Math.max(vw / w, vh / h) * 1.002 };
  };

  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width: 64.01em)', narrow: '(max-width: 64em)' }, (ctx) => {
    const wide = ctx.conditions.wide; let from = place(wide);
    const play = stretch(wide ? $('video', phone) : inside);
    const say = (tl, li, at, out) => {
      tl.fromTo(li, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' }, at);
      if (out) tl.to(li, { autoAlpha: 0, y: -18, duration: .3, ease: 'power2.in' }, out);
    };
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: box, start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true,
        onRefreshInit: () => { from = place(wide); },
        onUpdate: (s) => {
          const t = s.progress * 10;
          if (wide) { if (t > 6.7) play(3.1, 8.1); }
          else if (t > 6.5) play(3.1, 8.1); else if (t > 4.1) play(0, 3.1);
        },
      },
    });
    tl.to(first, { y: -24, autoAlpha: 0, duration: .45, ease: 'power1.in' }, .05)
      .to(veil, { autoAlpha: 0, duration: 1 }, .45)
      .fromTo(stage, { x: () => from.x, y: () => from.y, scale: () => from.scale, borderRadius: 0 }, { x: 0, y: 0, scale: 1, borderRadius: wide ? 12 : 30, duration: 2.2, ease: 'power2.inOut' }, .45)
      .to(wide ? page : inside, { opacity: 1, duration: .6 }, 2.2);
    say(tl, steps[0], 2.6, 4.15);
    if (wide) tl.to(page, { yPercent: -72.9, duration: 2, ease: 'power1.inOut' }, 4.2);
    say(tl, steps[1], 4.5, 6.3);
    if (wide) {
      tl.to(stage, { scale: .94, x: -30, filter: 'brightness(.45)', duration: .9, ease: 'power2.out' }, 6.4)
        .fromTo(phone, { yPercent: 70, autoAlpha: 0, rotation: 6 }, { yPercent: 0, autoAlpha: 1, rotation: 0, duration: 1, ease: 'power3.out' }, 6.4);
    }
    say(tl, steps[2], 6.7, 0);
    tl.to({}, { duration: .1 }, 9.9);
    return () => box.removeAttribute('style');
  });

  /* arriving: the lamp comes up and the lines rise */
  if (scrollY < 40) {
    gsap.from('.wx-stage__photo img', { scale: 1.09, filter: 'brightness(.25)', duration: 2.2, ease: 'power2.out', clearProps: 'filter,transform' });
  }
  void box.offsetWidth;
  stage.style.display = '';
}

function videos(still) {
  $$('video[data-play]').forEach((v) => {
    const src = () => { if (!v.getAttribute('src')) v.src = ka && v.dataset.srcKa ? v.dataset.srcKa : v.dataset.src; };
    if (ka && v.dataset.posterKa) v.poster = v.dataset.posterKa;
    if (still || !('IntersectionObserver' in window)) { return; }
    let held = false;
    new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); src(); } }, { rootMargin: '700px 0px' }).observe(v);
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { src(); if (!held) v.play().catch(() => {}); } else v.pause(); }, { threshold: .3 }).observe(v);
    const b = $('.wx-pause', v.closest('.wx-screen'));
    if (!b) return;
    const pause = b.getAttribute('aria-label'), play = ka ? 'ვიდეოს ჩართვა' : 'Play the video';
    b.hidden = false;
    b.addEventListener('click', () => {
      held = !held;
      if (held) v.pause(); else v.play().catch(() => {});
      b.classList.toggle('is-held', held);
      b.setAttribute('aria-label', held ? play : pause);
    });
  });
}

function rest(gsap) {
  $$('.wx-case').forEach((c) => {
    gsap.fromTo($('.wx-screen', c), { scale: .94, borderRadius: 32 }, { scale: 1, borderRadius: 20, ease: 'none', scrollTrigger: { trigger: $('.wx-screen', c), start: 'top 96%', end: 'top 22%', scrub: .6 } });
  });
  $$('.web-page .wx-h2').forEach((h) => gsap.from(h.children.length ? h.children : h, { yPercent: 18, duration: .6, stagger: .06, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: h, start: 'top 84%' } }));

  /* the pictures of the plans say how much there is: one page that scrolls, five pages laid out, a site that does things */
  const one = $('.wx-plan__pic--one img');
  if (one) gsap.to(one, { yPercent: -62, duration: 13, ease: 'sine.inOut', repeat: -1, yoyo: true, scrollTrigger: { trigger: one.parentNode, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' } });
  const five = $('.wx-plan__pic--five');
  if (five) gsap.from($$('img', five), { x: 0, left: '23%', top: '31%', duration: 1.1, ease: 'power3.inOut', stagger: .05, scrollTrigger: { trigger: five, start: 'top 72%' } });
  gsap.from('.wx-start b', { yPercent: 18, duration: .6, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.wx-start ol', start: 'top 78%' } });
}

export function initWebsitePage() {
  const gsap = getGsap(), go = gsap && hasScrollTrigger() && !motion.reduced;
  videos(!go);
  if (!go) return;
  window.ScrollTrigger.config({ ignoreMobileResize: true });
  film(gsap); rest(gsap);
  addEventListener('load', () => window.ScrollTrigger.refresh(), { once: true });
  if (document.fonts) document.fonts.ready.then(() => window.ScrollTrigger.refresh());
}
