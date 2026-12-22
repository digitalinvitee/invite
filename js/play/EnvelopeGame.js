/* Invitations page cover: one real envelope. One tap breaks the seal, the flap opens and the invitation comes out.
   "flap" is the top flap's outline and "seal" the wax seal [centre x, centre y, width], both in parts of the picture's own width and height. */

const IMG = new URL('../../assets/img/play/', import.meta.url).href;
const LIVE = 'https://digitalinvitee.github.io/';

const ENVELOPE = [
  { id: 'oto', name: { ka: 'ოთო და თაკო', en: 'Oto & Tako' }, kind: 'wedding', url: 'oto-da-tako/', size: [839, 574], w: 600, wm: 88, ink: '#232B14', flat: '#E3E7CF', hand: 'GL Kupiura',
    flap: '0 .02 .02 0 .98 0 1 .02 .54 .66 .5 .68 .46 .66', fold: 0, seal: [.5, .6, .18], baked: true, lining: '#EFE8D8', gap: '#252E16', colors: ['#4D5A2E', '#FFFFFF', '#EFE8D8', '#8FA05A'] },
][0];
const WORDS = {
  ka: {
    kind: { wedding: 'საქორწილო მოსაწვევი', birthday: 'დაბადების დღის მოსაწვევი', corporate: 'კორპორატიული მოსაწვევი' },
    seal: 'დააჭირეთ ბეჭედს',
    breakSeal: 'ბეჭდის გატეხა', open: 'მოსაწვევის გახსნა',
  },
  en: {
    kind: { wedding: 'wedding invitation', birthday: 'birthday invitation', corporate: 'corporate event invitation' },
    seal: 'Tap the seal',
    breakSeal: 'break the seal', open: 'open the invitation',
  },
};
const LANG = document.documentElement.lang === 'ka' ? 'ka' : 'en';
const T = WORDS[LANG];

const nameOf = (e) => e.name[LANG];

export function initEnvelopeGame() {

const hero = document.querySelector('.inv-play');
if (!hero) return;
const game = hero.querySelector('.pl');
const stage = game.querySelector('.pl__stage');
const hint = game.querySelector('.pl__hint');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const small = () => matchMedia('(max-width: 40em)').matches;

/* ── build the envelope ── */
const build = (e) => {
  const [W, H] = e.size;
  const pts = e.flap.split(' ').map(Number).map((v, i) => (v * (i % 2 ? H : W)).toFixed(1)).join(' ');
  const [sx, sy, sd] = e.seal;
  const shape = (fill) => `<polygon points="${pts}" fill="${fill}"/>${e.baked ? `<circle cx="${sx * W}" cy="${sy * H}" r="${sd * W * .52}" fill="${fill}"/>` : ''}`;
  const svg = (inner) => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${inner}</svg>`;
  const photo = (attr) => `<image href="${IMG}${e.id}.webp" width="${W}" height="${H}" preserveAspectRatio="none" ${attr}/>`;
  const el = document.createElement('div');
  el.className = `ev ev--${e.id}${e.baked ? '' : ' ev--seal'}`;
  el.style.cssText = `--w:${e.w}px;--wm:${e.wm};--ratio:${W} / ${H};--fold:${e.fold * 100}%;--sx:${sx * 100}%;--sy:${sy * 100}%;--sd:${sd * 100}%;--sh:${(sd * 100 / (e.ratio || 1)).toFixed(2)}cqw;--lift:${e.lift || 0}px`;
  el.innerHTML = `<div class="ev__body">
    <div class="ev__layer ev__base"><img src="${IMG}${e.id}.webp" alt="" draggable="false"></div>
    <div class="ev__layer ev__gap">${svg(shape(e.gap))}</div>
    <div class="ev__layer ev__pocket">${svg(`<defs><mask id="m-${e.id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${shape('#000')}</mask></defs>${photo(`mask="url(#m-${e.id})"`)}`)}</div>
    <div class="ev__layer ev__flap"><div class="ev__lining">${svg(`<polygon points="${pts}" fill="${e.lining}" stroke="${e.lining}" stroke-linejoin="round"/>`)}</div><div class="ev__front">${svg(`<defs><clipPath id="c-${e.id}"><polygon points="${pts}"/></clipPath></defs>${photo(`clip-path="url(#c-${e.id})"`)}`)}</div></div>
    ${e.hands ? `<div class="ev__layer ev__hands"><img src="${IMG}${e.id}-hands.webp" alt=""></div>` : ''}
    <button class="ev__seal" type="button" aria-label="${nameOf(e)}: ${T.breakSeal}">${e.baked ? '' : `<img class="ev__whole" src="${IMG}${e.id}-seal.webp" alt="">`}<img class="ev__half ev__half--a" src="${IMG}${e.id}-seal.webp" alt=""><img class="ev__half ev__half--b" src="${IMG}${e.id}-seal.webp" alt=""><svg class="ev__crack" viewBox="0 0 120 120" aria-hidden="true"><path pathLength="1" d="M62 6L53 26L68 46L52 70L66 94L57 114"/></svg></button>
  </div>`;
  return el;
};
const el = build(ENVELOPE);
el.classList.add('is-front');
/* the picture already on the page becomes the envelope's own, so it is not drawn (and measured) twice */
const still = stage.querySelector('.pl__still');
if (still) { still.className = ''; still.alt = ''; still.draggable = false; el.querySelector('.ev__base img').replaceWith(still); }
stage.replaceChildren(el);
hint.textContent = T.seal;
game.querySelector('.pl__live').href = LIVE + ENVELOPE.url;

const phone = document.createElement('div');
phone.className = 'pl__phone';
phone.innerHTML = '<div class="x-fon"><div class="pl__scroll" tabindex="0" role="region"><img alt="" decoding="async"></div></div>';
const screen = phone.querySelector('.pl__scroll');
const page = phone.querySelector('img');

let tapped = false;
const state = (...names) => ['is-open', 'is-out', 'is-read'].forEach((n) => game.classList.toggle(n, names.includes(n)));

/* ── opening ── */
const load = () => {
  const e = ENVELOPE, src = `${IMG}${e.id}-inside.webp`;
  if (page.src !== src) { page.src = src; screen.setAttribute('aria-label', `${nameOf(e)}: ${T.kind[e.kind]}`); }
  return page.decode().catch(() => {});
};

const open = async () => {
  const e = ENVELOPE, ready = load();
  el.querySelector('.ev__body').append(phone);
  screen.scrollTop = 0;
  const wide = matchMedia('(min-width: 64.01em)').matches;
  const tall = wide ? Math.min(600, stage.offsetHeight - 14) : small() ? 516 : 570;
  phone.style.setProperty('--ph', `${tall}px`);
  state('is-open');
  burst(...centreOf(el.querySelector('.ev__seal')), small() ? 70 : 110, 900, e.colors);
  await Promise.all([wait(600), ready]);
  state('is-open', 'is-out');
  await wait(620);
  /* on computers the phone stands in the middle of the stage, on phones the stage grows for it */
  state('is-open', 'is-out', 'is-read');
  const full = wide ? stage.offsetHeight : small() ? 540 : 600;
  phone.style.setProperty('--rise', `${Math.round(full * (.5 - (small() ? .62 : .58)))}px`);
  await wait(800);
  if (!calm) glide();
};

/* one tap: the seal cracks, and a moment later it breaks */
const tap = async () => {
  if (tapped) return;
  tapped = true;
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([20, 30, 40]);
  load();
  el.classList.add('is-hit');
  await wait(240);
  open();
};

/* the invitation scrolls by itself until someone takes over */
let held = false;
const glide = () => {
  held = false;
  let y = 0, before = performance.now();
  const step = (now) => {
    if (held) return;
    y += Math.min(50, now - before) * .045; before = now;
    screen.scrollTop = y;
    if (y < screen.scrollHeight - screen.clientHeight) requestAnimationFrame(step);
  };
  setTimeout(() => { before = performance.now(); requestAnimationFrame(step); }, 1200);
};
['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((t) => screen.addEventListener(t, () => { held = true; }, { passive: true }));

/* ── confetti ── */
const canvas = hero.querySelector('.pl__confetti');
const ctx = canvas.getContext('2d');
let bits = [], raf = 0, last = 0;

const draw = (now) => {
  const dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
  const ratio = Math.min(2, devicePixelRatio || 1);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const floor = hero.offsetHeight + 30;
  bits = bits.filter((b) => b.y < floor && b.life > 0);
  bits.forEach((b) => {
    b.vy += 900 * dt; b.vx *= 1 - 1.5 * dt; b.vy *= 1 - 1.1 * dt;
    b.x += (b.vx + Math.sin(b.spin * 1.3) * 34) * dt; b.y += b.vy * dt; b.spin += b.vs * dt; b.life -= dt;
    ctx.save();
    ctx.translate(b.x, b.y); ctx.rotate(b.spin); ctx.scale(1, b.dot ? 1 : Math.cos(b.spin * 1.7));
    ctx.globalAlpha = Math.min(1, b.life * 2); ctx.fillStyle = b.color;
    if (b.dot) { ctx.beginPath(); ctx.arc(0, 0, b.size / 2, 0, 7); ctx.fill(); }
    else ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
    ctx.restore();
  });
  raf = bits.length ? requestAnimationFrame(draw) : 0;
  if (!raf) ctx.clearRect(0, 0, canvas.width, canvas.height);
};
function burst(x, y, count, power, colors) {
  if (calm) return;
  const ratio = Math.min(2, devicePixelRatio || 1), w = Math.round(hero.offsetWidth * ratio), h = Math.round(hero.offsetHeight * ratio);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - .5) * 2.6, speed = power * (.35 + Math.random() * .75);
    bits.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, spin: Math.random() * 6, vs: (Math.random() - .5) * 14, size: 8 + Math.random() * 9, life: 1.8 + Math.random() * 1.2, dot: Math.random() < .3, color: colors[i % colors.length] });
  }
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); }
}
function centreOf(el) {
  const a = el.getBoundingClientRect(), b = hero.getBoundingClientRect();
  return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2];
}

el.addEventListener('click', (ev) => { if (!ev.target.closest('.pl__phone')) tap(); });

if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calm) {
  hero.addEventListener('pointermove', (e) => {
    const b = el.getBoundingClientRect(), clamp = (v) => Math.max(-1, Math.min(1, v));
    hero.style.setProperty('--tx', clamp((e.clientX - b.left - b.width / 2) / b.width).toFixed(3));
    hero.style.setProperty('--ty', clamp((e.clientY - b.top - b.height / 2) / b.height).toFixed(3));
  });
}
}
