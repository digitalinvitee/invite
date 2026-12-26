/* The header and the menu on phones. Markup: tools/build-nav.mjs. Look: css/brand/header.css.
   Every link works without this file; it adds the compact bar, the lists, the current section and the open and close of the menu. */

import { $, $$ } from '../core/dom.js?v=2612221821';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms) => new Promise((done) => setTimeout(done, calm.matches ? 0 : ms));

export function initNavigation() {
  const header = $('[data-header]');
  if (!header) return;
  bar(header);
  sections(header);
  lists(header);
  wordmark($('[data-logo]', header));
  menu($('#menu'), $('[data-menu-open]', header));
  language();
  arrive();
}

/* Lower once the page has moved. Two thresholds, so it cannot flicker between them. */
function bar(header) {
  let queued = false;
  const update = () => {
    queued = false;
    if (scrollY > 48) header.classList.add('is-compact');
    else if (scrollY < 8) header.classList.remove('is-compact');
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* On the homepage Work, Pricing and Studio are sections: the one in view is marked. */
function sections(header) {
  if (document.body.dataset.page !== 'home' || !('IntersectionObserver' in window)) return;
  const links = $$('[data-sections]', header);
  const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    links.forEach((a) => {
      if (a.dataset.sections.split(' ').includes(entry.target.id)) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section[id]').forEach((s) => io.observe(s));
}

/* The lists under the three services. A click on the arrow opens and closes. A mouse may also rest on the word:
   the list waits a moment before it opens and before it closes, so crossing the header does nothing. */
function lists(header) {
  const tabs = $$('[data-tab]', header);
  let open = null, timer = 0;
  const button = (tab) => $('.iv-tab__more', tab);
  const show = (tab, pinned) => {
    clearTimeout(timer);
    if (open && open !== tab) hide();
    open = tab;
    tab.classList.add('is-open');
    tab.dataset.pinned = pinned ? 'yes' : '';
    button(tab).setAttribute('aria-expanded', 'true');
  };
  const hide = () => {
    clearTimeout(timer);
    if (!open) return;
    open.classList.remove('is-open');
    button(open).setAttribute('aria-expanded', 'false');
    open = null;
  };

  tabs.forEach((tab) => {
    button(tab).addEventListener('click', () => { if (open === tab && tab.dataset.pinned) hide(); else show(tab, true); });
    tab.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(timer);
      if (open !== tab) timer = setTimeout(show, open ? 180 : 130, tab, false);
    });
    tab.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(timer);
      if (open) timer = setTimeout(hide, 320);
    });
    tab.addEventListener('focusout', (e) => { if (open === tab && e.relatedTarget && !tab.contains(e.relatedTarget)) hide(); });
    tab.addEventListener('keydown', (e) => {
      const links = $$('.iv-sheet a', tab), at = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && (at >= 0 || document.activeElement === button(tab))) { e.preventDefault(); show(tab, true); links[(at + 1) % links.length].focus(); }
      if (e.key === 'ArrowUp' && at >= 0) { e.preventDefault(); (at ? links[at - 1] : button(tab)).focus(); }
    });
    $$('a', tab).forEach((a) => a.addEventListener('click', hide));
  });
  document.addEventListener('pointerdown', (e) => { if (open && !open.contains(e.target)) hide(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    const back = open.contains(document.activeElement) && button(open);
    hide();
    if (back) back.focus();
  });
}

/* The letters hop once when the pointer or the keyboard arrives. The drawing is fetched only when it is needed;
   until then, and without a mouse, the wordmark is an ordinary picture. */
function wordmark(link) {
  if (!link || calm.matches || !matchMedia('(hover: hover)').matches) return;
  let ready = null;
  const load = () => ready || (ready = fetch($('img', link).src).then((r) => r.text()).then((text) => {
    const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
    if (svg.localName !== 'svg') return false;
    svg.setAttribute('aria-hidden', 'true');
    $$('title', svg).forEach((t) => t.remove());
    $$(':scope > g', svg).forEach((g, i) => { g.style.setProperty('--i', i); g.style.setProperty('--r', `${i % 2 ? -4 : 4}deg`); });
    $('img', link).replaceWith(svg);
    return true;
  }).catch(() => false));
  const play = async () => {
    if (!await load() || link.classList.contains('is-playing')) return;
    link.classList.add('is-playing');
    setTimeout(() => link.classList.remove('is-playing'), 1250);
  };
  link.addEventListener('pointerenter', play);
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) play(); });
  ('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(load);
}

/* A native <dialog>: focus stays inside, the page behind is out of reach, Escape closes it. Opening adds a step to the
   browser history, so the Back button closes the menu instead of leaving the page. */
function menu(dialog, button) {
  if (!dialog || !button || typeof dialog.showModal !== 'function') return;
  const step = () => Boolean(history.state && history.state.ivMenu);
  let closing = false;
  $$('.iv-poster__nav li, .iv-poster__foot > *', dialog).forEach((el, i) => el.style.setProperty('--i', i));

  const open = () => {
    if (dialog.open) return;
    dialog.showModal();
    dialog.scrollTop = 0;
    $('[data-menu-close]', dialog).focus({ preventScroll: true });
    button.setAttribute('aria-expanded', 'true');
    history.pushState({ ...history.state, ivMenu: true }, '');
    dialog.offsetWidth;                                   // the closed state is painted once, then it moves
    dialog.classList.add('is-in');
  };
  const close = async ({ now = false, back = true } = {}) => {
    if (!dialog.open || closing) return;
    closing = true;
    dialog.classList.remove('is-in');
    if (!now) await wait(230);
    dialog.close();
    closing = false;
    if (back && step()) history.back();
  };

  button.addEventListener('click', open);
  $('[data-menu-close]', dialog).addEventListener('click', () => close());
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dialog.addEventListener('close', () => { button.setAttribute('aria-expanded', 'false'); dialog.classList.remove('is-in'); });
  addEventListener('popstate', () => { if (dialog.open && !step()) close({ back: false }); });

  /* A link takes the place of the menu's step in the history, so Back from the next page returns here once. */
  dialog.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-menu-link], a[data-lang]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!step()) { close({ now: true }); return; }
    e.preventDefault();
    const target = a.href;
    close({ now: true, back: false });
    if (target.split('#')[0] === location.href.split('#')[0] && target.includes('#')) history.replaceState(null, '');
    location.replace(target);
  });
  /* wide enough for the links again: the menu has no reason to stay */
  new ResizeObserver(() => { if (dialog.open && getComputedStyle(button).display === 'none') close({ now: true }); }).observe(document.documentElement);
}

/* EN / KA leads to the same page, with the same ?query and the same #place, and the choice is remembered: the small
   script in each page head opens that language on later visits. */
function language() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[data-lang]');
    if (!a) return;
    try { localStorage.setItem('invite.lang', a.dataset.lang); } catch (err) { /* storage unavailable */ }
    a.href = a.getAttribute('href').split(/[?#]/)[0] + location.search + location.hash;
  }, true);
}

/* Opened with a #place: some pages grow after the first jump (films, fonts), and the place moves away. For the first
   seconds the page follows it, until the visitor scrolls, taps or presses a key. */
function arrive() {
  const place = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!place || !('ResizeObserver' in window)) return;
  const follow = new ResizeObserver(() => place.scrollIntoView({ behavior: 'instant' }));
  const stop = () => follow.disconnect();
  follow.observe(document.body);
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => addEventListener(type, stop, { once: true, passive: true }));
  setTimeout(stop, 3000);
}
