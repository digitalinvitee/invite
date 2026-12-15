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

  /* once, after the lamp has come on, the light moves from the first day to where the markup left it: it is seen that it can be dragged */
  if (calm) return;
  const rest = Number(range.value);
  let mine = true;
  const stop = () => { mine = false; say.setAttribute('aria-live', 'polite'); };
  ['pointerdown', 'keydown', 'focus'].forEach((e) => range.addEventListener(e, stop, { once: true }));
  say.setAttribute('aria-live', 'off');
  range.value = '0'; draw();
  setTimeout(() => run(2600, (k) => {
    if (!mine) return false;
    range.value = String(rest * (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2)); draw();
    if (k === 1) stop();
    return true;
  }), 1500);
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

/* what a campaign is made of: the chosen part opens, its picture comes over the last one */
function parts() {
  const box = $('[data-parts]'); if (!box) return;
  const still = $('[data-teaser]', box); if (still && !calm) teaser(still);
  const items = Array.from(box.children), film = $('.cp-tz', box);
  let at = 0;
  const show = (n) => {
    if (n === at) return;
    items.forEach((li, i) => {
      li.classList.toggle('is-was', i === at); li.classList.toggle('is-new', i === n); li.classList.toggle('is-on', i === n);
      li.firstElementChild.setAttribute('aria-pressed', String(i === n));
    });
    at = n;
    if (n === 0 && film) film.replay();
  };
  items.forEach((li, i) => li.firstElementChild.addEventListener('click', () => show(i)));
}

function brands() {
  const box = $('[data-brands]'); if (!box) return;
  const out = $('[data-brands-out]', box), all = $$('.ca-ask__b button', box); let picked = [];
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
  theWait(); parts(); brands();
  if (calm) return;
  document.body.classList.add('cp-anim');
  film();
  ['.cp-end'].forEach((s) => { const el = $(s); if (el) seen(el, () => el.classList.add('is-in'), .45); });
}
