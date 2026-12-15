/* Campaigns page: the wait that can be dragged (first screen), the four parts and their picture, and the question from
   the Casa Gelso invitation with the owner's table. The page reads in full without this script. */

const WORDS = {
  ka: {
    day: (n) => (n ? `გახსნამდე ${n} დღე` : 'გახსნის დღე'),
    say: ['ჩანს მხოლოდ შუქი. სახელი ჯერ არავინ იცის.', 'ჩანს დეტალი. ხალხი კითხულობს, რა არის.', 'თარიღი უკვე ცნობილია. სტუმრები რეგისტრირდებიან.', 'კარი იღება და თქვენ უკვე გელოდებიან.'],
  },
  en: {
    day: (n) => (n ? `${n} ${n === 1 ? 'day' : 'days'} to the opening` : 'Opening day'),
    say: ['Only a light can be seen. Nobody has said the name yet.', 'A detail appears. People ask what it is.', 'The date is out. Guests are registering.', 'The doors open, and people are already waiting for you.'],
  },
};
const T = WORDS[document.documentElement.lang === 'ka' ? 'ka' : 'en'];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* runs fn once, the first time the element is seen */
function seen(el, fn, threshold = .35) {
  const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { io.disconnect(); fn(el); } }), { threshold });
  io.observe(el);
}
/* calls step(0…1) every frame for ms; step may return false to stop */
function run(ms, step) {
  const t0 = performance.now();
  const tick = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); if (step(k) !== false && k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

function theWait() {
  const hero = $('[data-wait]'); if (!hero) return;
  const range = $('[data-wait-range]', hero), day = $('[data-wait-day]', hero), say = $('[data-wait-say]', hero);
  const max = Number(range.max);
  range.step = 'any';
  let shown = -1;
  const draw = () => {
    const k = Number(range.value) / max, left = Math.round(max * (1 - k));
    hero.style.setProperty('--o', (k ** 2.6).toFixed(4));
    range.style.setProperty('--p', `${(k * 100).toFixed(2)}%`);
    day.textContent = T.day(left);
    range.setAttribute('aria-valuetext', T.day(left));
    const step = left === 0 ? 3 : left <= 7 ? 2 : left <= 15 ? 1 : 0;
    if (step !== shown) { shown = step; say.textContent = T.say[step]; }
  };
  range.addEventListener('input', () => { hero.classList.add('is-touched'); draw(); });
  range.addEventListener('keydown', (e) => {                      // with step "any" the arrows would barely move
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key];
    if (!by) return;
    e.preventDefault(); range.value = String(Math.round(Number(range.value)) + by); range.dispatchEvent(new Event('input'));
  });
  draw();

  /* once, after the lamp has come on: the light goes a little way towards the opening day and back, to show it can be moved */
  if (calm) return;
  let mine = true;
  const stop = () => { mine = false; say.setAttribute('aria-live', 'polite'); };
  ['pointerdown', 'keydown', 'focus'].forEach((e) => range.addEventListener(e, stop, { once: true }));
  say.setAttribute('aria-live', 'off');
  setTimeout(() => run(4600, (k) => {
    if (!mine) return false;
    range.value = String(12.5 * Math.sin(Math.PI * k) ** 1.5); draw();
    if (k === 1) stop();
    return true;
  }), 2300);
}

/* the teaser of Casa Gelso in place of its last, still picture: it starts whenever it comes into view, ends on the date, and a tap starts it again */
const TEASER = [                                                  // drawing, where to look at it, its line (the teaser is in English on every version) and where the line stands
  [1, '62% 74%', 'Something is coming', 'top:8%;right:4%;text-align:right'],
  [2, '50% 42%', 'Something to love', 'top:11%;left:6%'],
  [3, '50% 13%', 'Something to desire', 'bottom:11%;right:6%;text-align:right'],
  [4, '50% 8%', 'Make it yours', 'top:9%;right:5%;text-align:right'],
  [5, '50% 10%', 'Wear the moment', 'top:40%;left:6%'],
];
function teaser(still) {
  const box = document.createElement('div');
  box.className = `cp-tz ${still.className}`; box.setAttribute('aria-hidden', 'true');
  still.replaceWith(box); still.className = ''; box.append(still);
  const dir = still.getAttribute('src').replace(/[^/]+$/, '');
  box.insertAdjacentHTML('beforeend', TEASER.map(([n, at, line, place], i) => `<div class="cp-tz__f" style="--i:${i};--at:${at}"><img src="${dir}casa-frame-${n}-900.webp" loading="lazy" decoding="async" alt=""><span style="${place}">${line}</span></div>`).join('')
    + '<div class="cp-tz__d"><i class="cp-tz__n"></i><i class="cp-tz__l"></i><i class="cp-tz__a"></i><i class="cp-tz__b"></i><div><small>Casa Gelso</small><b>12.09</b><small>Coming Soon</small></div></div>');
  const pics = $$('.cp-tz__f img', box); let inView = false;
  const play = async () => {
    box.classList.remove('is-play');
    pics.forEach((p) => { p.loading = 'eager'; });
    await Promise.race([Promise.all(pics.map((p) => p.decode().catch(() => {}))), wait(4000)]);
    if (!inView) return;
    void box.offsetWidth; box.classList.add('is-play');
  };
  new IntersectionObserver(([e]) => { const now = e.isIntersecting; if (now === inView) return; inView = now; if (now) play(); else box.classList.remove('is-play'); }, { threshold: .5 }).observe(box);
  box.addEventListener('click', play);
  box.replay = play;
}

function parts() {
  const box = $('[data-parts]'); if (!box) return;
  if (!calm) [$('.cp-part__img', box), $('.cp-parts__view img', box)].forEach((img) => { if (img && img.src.includes('/casa-gelso/')) teaser(img); });
  const items = $$('.cp-part', box), shots = Array.from($('.cp-parts__view', box).children);
  let at = 0;
  const show = (n) => {
    if (n === at) return;
    items.forEach((li, i) => li.classList.toggle('is-new', i === n));
    shots.forEach((img, i) => { img.classList.toggle('is-new', i === n); img.classList.toggle('is-was', i === at); });      // the last picture stays underneath while the new one is drawn across it
    at = n;
    items.forEach((li, i) => { li.classList.toggle('is-on', i === n); $('button', li).setAttribute('aria-pressed', String(i === n)); });
    shots.forEach((img, i) => img.classList.toggle('is-on', i === n));
    if (shots[n].replay) shots[n].replay();
  };
  items.forEach((li, i) => $('button', li).addEventListener('click', () => show(i)));
}

/* prices: the chosen campaign lights the bars it includes */
function plans() {
  const box = $('[data-plans]'); if (!box) return;
  const all = $$('[data-plan]', box);
  all.forEach((b) => b.addEventListener('click', () => { box.dataset.on = b.dataset.plan; all.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
}

function brands() {
  const box = $('[data-brands]'); if (!box) return;
  const out = $('[data-brands-out]', box), all = $$('.cp-ask__b button', box); let picked = [];
  all.forEach((b) => b.addEventListener('click', () => {
    picked = picked.includes(b) ? picked.filter((x) => x !== b) : [...picked, b].slice(-3);      // three at most: the oldest gives way
    all.forEach((x) => x.setAttribute('aria-pressed', String(picked.includes(x))));
    write(picked.map((x) => x.textContent).join(', '));
  }));
  /* the answer is typed into the table, from the point where it differs from what is there */
  let turn = 0;
  async function write(text) {
    const me = ++turn; out.setAttribute('aria-label', text);
    if (calm) { out.textContent = text; return; }
    let now = out.textContent; const pen = document.createElement('span'); pen.className = 'cp-type'; out.replaceChildren(pen); pen.textContent = now;
    while (!text.startsWith(now)) { now = now.slice(0, -1); pen.textContent = now; await wait(14); if (me !== turn) return; }
    while (now !== text) { now = text.slice(0, now.length + 1); pen.textContent = now; await wait(38); if (me !== turn) return; }
    out.textContent = text;
  }
}

/* Casa Gelso: each drawing is painted in as it comes into view, and the row moves along with the page until a hand takes it */
function strip() {
  const row = $('.cp-strip'); if (!row) return;
  $$('img', row).forEach((img) => seen(img, async () => { try { await img.decode(); } catch { /* shown anyway */ } img.classList.add('is-in'); }, .15));
  let free = true, queued = false;
  ['pointerdown', 'touchstart', 'keydown'].forEach((e) => row.addEventListener(e, () => { free = false; }, { passive: true }));
  row.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) free = false; }, { passive: true });
  const move = () => {
    queued = false; if (!free) return;
    const r = row.getBoundingClientRect(), from = Math.max(60, innerHeight - r.height), k = (from - r.top) / (from + r.height * .6);      // still until the whole row is on the screen
    if (r.bottom > 0 && r.top < innerHeight) row.scrollLeft = Math.min(1, Math.max(0, k)) * (row.scrollWidth - row.clientWidth);
  };
  addEventListener('scroll', () => { if (free && !queued) { queued = true; requestAnimationFrame(move); } }, { passive: true });
}

/* Jetour: the film lights up frame by frame, and the figures run up to their value */
function film() {
  const frames = $$('.cp-film li'); if (!frames.length) return;
  const go = async (li) => {
    li.classList.add('is-in');
    const b = $('b', li), figure = b.firstChild, full = figure.textContent, m = $('i', b) && full.match(/^(\d[\d,.]*)(\s*)$/); if (!m) return;      // the date is not counted
    const point = /^\d([.,])\d$/.exec(m[1]), thousands = /,\d{3}/.test(m[1]), to = Number(point ? m[1].replace(',', '.') : m[1].replace(/,/g, ''));
    await wait(450);
    run(1300, (k) => {
      const v = to * (1 - (1 - k) ** 3);
      figure.textContent = k === 1 ? full : (point ? v.toFixed(1).replace('.', point[1]) : thousands ? Math.round(v).toLocaleString('en-US') : String(Math.round(v))) + m[2];
    });
  };
  let last = 0;                                                  // always in order, also when several frames come into view at once
  const io = new IntersectionObserver((list) => list.filter((e) => e.isIntersecting).map((e) => e.target)
    .sort((a, b) => frames.indexOf(a) - frames.indexOf(b)).forEach((li) => {
      io.unobserve(li);
      const now = performance.now(), at = Math.max(now, last); last = at + 650;
      setTimeout(() => go(li), at - now);
    }), { threshold: .3 });
  frames.forEach((li) => io.observe(li));
}

export function initCampaignPage() {
  theWait(); parts(); brands(); plans();
  if (calm) return;
  document.body.classList.add('cp-anim');
  strip(); film();
  ['.cp-tar', '.cp-end'].forEach((s) => { const el = $(s); if (el) seen(el, () => el.classList.add('is-in'), s === '.cp-end' ? .45 : .2); });
}
