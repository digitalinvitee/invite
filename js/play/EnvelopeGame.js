/* The studio's real envelopes on the invitations page: pick one, break the seal, read the invitation.
   Pictures come from the published invitations (assets/img/play). "flap" is the top flap's outline and
   "seal" the wax seal [centre x, centre y, width], both in parts of the picture's own width and height. */

import { whatsappUrl } from '../core/whatsapp.js?v=2612151057';

const IMG = new URL('../../assets/img/play/', import.meta.url).href;
const LIVE = 'https://digitalinvitee.github.io/';

const ENVELOPES = [
  { id: 'oto', name: { ka: 'ოთო და თაკო', en: 'Oto & Tako' }, kind: 'wedding', url: 'oto-da-tako/', size: [839, 574], w: 480, wm: 82, ink: '#232B14', flat: '#E3E7CF', hand: 'GL Kupiura', props: ['oto-flowers.webp', 'oto-gramophone.webp', 'oto-butterfly.webp', 'oto-butterfly.webp'],
    flap: '0 .02 .02 0 .98 0 1 .02 .54 .66 .5 .68 .46 .66', fold: 0, seal: [.5, .6, .18], baked: true, lining: '#EFE8D8', gap: '#252E16', colors: ['#4D5A2E', '#FFFFFF', '#EFE8D8', '#8FA05A'] },
  { id: 'keti', name: { ka: 'ქეთის 27-ე დაბადების დღე', en: 'Keti’s 27th' }, kind: 'birthday', url: 'KETIS-BIRTHDAY/', size: [1080, 1060], w: 500, wm: 108, lift: 6, dark: true, ink: '#F8EBDD', flat: '#4A0A17', hand: 'GL Kupiura', props: [], hands: true,
    flap: '.121 .236 .871 .236 .53 .585 .49 .6 .45 .585', fold: .236, seal: [.489, .545, .172], baked: true, lining: '#C8973F', gap: '#1E0005', colors: ['#6B0F1D', '#C8973F', '#FFFFFF', '#F4DFA8'] },
  /* corporate events come without an envelope: this one opens the way the real invitation does, from a star whose points gather into the N */
  { id: 'nexora', name: { ka: 'NEXORA-ს საახალწლო საღამო', en: 'NEXORA Year-End Gala' }, kind: 'corporate', url: 'nexora/', star: true, size: [100, 120], w: 270, wm: 54, dark: true, ink: '#F1EFE8', flat: '#131A2C', hand: 'BPG Nino Mtavruli', props: ['nexora-city.webp', 'nexora-moon.webp', 'nexora-woman.webp', 'nexora-man.webp'],
    hold: 1250, colors: ['#FFFFFF', '#D9C6A3', '#B9BEC6', '#8C9CCB'] },
  { id: 'sesili', name: { ka: 'სესილი და ედუარდი', en: 'Sesili & Eduardi' }, kind: 'wedding', url: 'sesili-da-eduardi/', size: [700, 980], w: 258, wm: 54, lift: 6, ink: '#1C2F52', flat: '#E6EEF9', hand: 'GL Kupiura', props: ['sesili-car.webp', 'sesili-red-tower.svg', 'sesili-toile-doves.webp', 'sesili-red-rose.svg'],
    flap: '0 0 1 0 .505 .455', fold: 0, seal: [.503, .45, .36], lining: '#B8202F', gap: '#4E77A6', colors: ['#C8202F', '#8DB4DF', '#FFFFFF', '#E8536A'] },
  { id: 'niko', name: { ka: 'ნიკოს 1-ლი დაბადების დღე', en: 'Niko’s 1st' }, kind: 'birthday', url: 'NIKOS-BIRTHDAY/', size: [860, 592], w: 490, wm: 82, ink: '#4A2C22', flat: '#FAF0DC', hand: 'Geoperf', props: ['niko-bunting.webp', 'niko-bunting.webp', 'niko-balloons.webp', 'niko-tent.webp'],
    flap: '.005 .03 .02 .005 .98 .005 .995 .03 .54 .6 .5 .62 .46 .6', fold: .005, seal: [.5, .516, .202], baked: true, lining: '#C9564B', gap: '#8A6A44', colors: ['#C9564B', '#F3C24F', '#FFFFFF', '#5B8FA8'] },
  { id: 'davit', name: { ka: 'დავითი და ქეთო', en: 'Davit & Keto' }, kind: 'wedding', url: 'davitidaketo/', size: [624, 484], w: 440, wm: 76, dark: true, ink: '#FBF0EA', flat: '#6E0F20', hand: 'GL Erekles Stamba', props: ['davit-coupe.webp', 'davit-flowers.webp'],
    flap: '0 .02 .02 0 .98 0 1 .02 1 .15 .92 .31 .82 .43 .72 .54 .62 .64 .56 .69 .51 .71 .46 .7 .4 .67 .3 .57 .18 .42 .08 .29 0 .16', fold: 0, seal: [.5, .7, .3], ratio: 675 / 912, lining: '#8E1022', gap: '#5E0714', colors: ['#8E1022', '#FFFFFF', '#E7C77A', '#F6D7DC'] },
  { id: 'ana', name: { ka: 'ანას 37-ე დაბადების დღე', en: 'Ana’s 37th' }, kind: 'birthday', url: 'ANAS-BIRTHDAY/', size: [840, 480], w: 540, wm: 86, ink: '#5A2337', flat: '#F7E1C6', hand: 'GL Kupiura', props: ['ana-lights.webp', 'ana-woman.webp'],
    flap: '0 .01 1 .01 .816 .357 .647 .572 .58 .627 .416 .627 .353 .572 .184 .357', fold: .01, seal: [.495, .578, .142], baked: true, lining: '#E58BA0', gap: '#4A2F2A', colors: ['#E58BA0', '#D9A441', '#FFFFFF', '#2B2B2B'] },
];
const WORDS = {
  ka: {
    kind: { wedding: 'საქორწილო მოსაწვევი', birthday: 'დაბადების დღის მოსაწვევი', corporate: 'კორპორატიული მოსაწვევი' },
    seal: ['დააჭირეთ ბეჭედს', 'კიდევ!', 'ერთიც და გატყდება!'], star: ['დააჭირეთ ვარსკვლავს', 'კიდევ!', 'ერთიც და გაიხსნება!'],
    breakSeal: 'ბეჭდის გატეხა', open: 'მოსაწვევის გახსნა', ask: (name) => `გამარჯობა, INVITÉ! ასეთი მოსაწვევი მინდა: ${name}.`,
  },
  en: {
    kind: { wedding: 'wedding invitation', birthday: 'birthday invitation', corporate: 'corporate event invitation' },
    seal: ['Tap the seal', 'Again!', 'One more and it breaks!'], star: ['Tap the star', 'Again!', 'One more and it opens!'],
    breakSeal: 'break the seal', open: 'open the invitation', ask: (name) => `Hello INVITÉ! I would like an invitation like this one: ${name}.`,
  },
};
const LANG = document.documentElement.lang === 'ka' ? 'ka' : 'en';
const T = WORDS[LANG];

const nameOf = (e) => e.name[LANG];

export function initEnvelopeGame() {

const hero = document.querySelector('.inv-play');
if (!hero) return;
const hintOf = (n) => (ENVELOPES[front].star ? T.star : T.seal)[n];
const game = hero.querySelector('.pl');
const stage = game.querySelector('.pl__stage');
const hint = game.querySelector('.pl__hint');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const small = () => matchMedia('(max-width: 40em)').matches;

/* ── the N made of points ── */
const N = [[0, 120], [0, 0], [25, 0], [75, 76], [75, 0], [100, 0], [100, 120], [75, 120], [25, 44], [25, 120]];
const inN = (x, y) => N.reduce((c, [xi, yi], i) => {
  const [xj, yj] = N[(i + N.length - 1) % N.length];
  return (yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi ? !c : c;
}, false);
const dotsOfN = (step) => {
  const out = [];
  for (let y = step / 2; y < 120; y += step) for (let x = step / 2; x < 100; x += step) if (inN(x, y)) out.push([x, y]);
  return out;
};
/* the canvas is three times as wide and twice as high as the letter, so the points have a sky to drift in */
const starfield = (cv) => {
  const c = cv.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a);
  const pts = dotsOfN(2.9).map(([x, y]) => ({ hx: rnd(-100, 200), hy: rnd(-60, 180), tx: x + rnd(-.5, .5), ty: y + rnd(-.5, .5), at: Math.random(), ph: rnd(0, 6.28), sp: rnd(.6, 1.6), r: rnd(.7, 1.6), vx: 0, vy: 0 }));
  pts.forEach((p) => { p.x = p.hx; p.y = p.hy; });
  let level = 0, id = 0, w = 0, h = 0;
  const paint = (now) => {
    const t = now / 1000, ratio = Math.min(2, devicePixelRatio || 1);
    if (w !== cv.clientWidth || h !== cv.clientHeight) { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * ratio; cv.height = h * ratio; }
    const s = w / 300;
    c.setTransform(ratio, 0, 0, ratio, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = '#EEF0F3';
    pts.forEach((p) => {
      const home = p.at < level, tx = (home ? p.tx : p.hx + Math.sin(t * .25 + p.ph) * 5), ty = (home ? p.ty : p.hy + Math.cos(t * .2 + p.ph) * 4);
      if (calm) { p.x = tx; p.y = ty; } else { const k = home ? .045 : .02; p.vx = (p.vx + (tx - p.x) * k) * .82; p.vy = (p.vy + (ty - p.y) * k) * .82; p.x += p.vx; p.y += p.vy; }
      const blink = .5 + .5 * Math.sin(t * p.sp * 1.4 + p.ph), r = p.r * (home ? 1.75 : 1.2);
      c.globalAlpha = home ? .72 + .28 * blink : .15 + .4 * blink;
      c.fillRect((p.x + 100) * s - r / 2, (p.y + 60) * s - r / 2, r, r);
    });
  };
  const loop = (now) => { paint(now); id = calm ? 0 : requestAnimationFrame(loop); };
  return {
    play() { if (!id) id = requestAnimationFrame(loop); },
    stop() { cancelAnimationFrame(id); id = 0; },
    gather(n) {
      level = n;
      if (n && !calm) pts.forEach((p) => { if (p.at < level) { const a = Math.random() * 6.28, v = rnd(.5, 3.4); p.vx += Math.cos(a) * v; p.vy += Math.sin(a) * v; } });
      if (calm) requestAnimationFrame(paint);
    },
  };
};
let field = null;
const buildStar = (e) => {
  const el = document.createElement('div');
  el.className = `ev ev--${e.id} ev--star`;
  el.style.cssText = `--w:${e.w}px;--wm:${e.wm};--ratio:${e.size.join(' / ')};--lift:0px`;
  el.innerHTML = `<div class="ev__body"><canvas class="ev__field" aria-hidden="true"></canvas><button class="ev__seal" type="button" aria-label="${nameOf(e)}: ${T.open}"><span class="ev__glow"></span><span class="ev__ray"></span><span class="ev__core"></span></button></div>`;
  field = starfield(el.querySelector('canvas'));
  return el;
};
const thumb = (e) => (e.star
  ? `<svg viewBox="0 0 176 124" aria-hidden="true"><rect width="176" height="124" rx="4" fill="#0D1220" stroke="#8C9CCB" stroke-width="3"/><g fill="#F1EFE8" transform="translate(54 20) scale(.7)">${dotsOfN(7.2).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.7"/>`).join('')}</g></svg>`
  : `<img src="${IMG}${e.id}.webp" alt="" decoding="async">`);

/* ── build the envelopes ── */
const build = (e) => {
  if (e.star) return buildStar(e);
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
stage.replaceChildren();
const els = ENVELOPES.map((e) => { const el = build(e); stage.append(el); return el; });

/* each world is built when it is first needed */
const worlds = hero.querySelector('.pl__worlds');
const made = {};
const world = (e) => {
  if (made[e.id]) return made[e.id];
  const el = document.createElement('div');
  el.className = `wd wd--${e.id}`;
  el.innerHTML = e.props.map((p, i) => `<img class="p${i + 1}" style="--i:${i}" src="${IMG}w/${p}" alt="" decoding="async">`).join('');
  worlds.append(el);
  made[e.id] = el;
  return el;
};

const index = game.querySelector('.pl__index');
ENVELOPES.forEach((e, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'pl__pick'; b.setAttribute('aria-label', nameOf(e));
  b.innerHTML = thumb(e);
  b.addEventListener('click', () => { if (i !== front) show(i, i > front ? 1 : -1); else if (game.classList.contains('is-open')) show(i, 0); });
  index.append(b);
});

const phone = document.createElement('div');
phone.className = 'pl__phone';
phone.innerHTML = '<div class="x-fon"><div class="pl__scroll" tabindex="0" role="region"><img alt="" decoding="async"></div></div>';
const screen = phone.querySelector('.pl__scroll');
const page = phone.querySelector('img');

/* ── the pile ── */
let front = 0, taps = 0, moving = 0;
const state = (...names) => ['is-open', 'is-out', 'is-read'].forEach((n) => game.classList.toggle(n, names.includes(n)));

/* the old envelope leaves on one side, the new one comes in from the other */
const swap = (from, to, dir) => {
  els.forEach((el, i) => { if (i !== from && i !== to) el.classList.remove('is-front'); el.querySelector('.ev__seal').tabIndex = i === to ? 0 : -1; });
  const come = els[to], away = els[from], off = innerWidth * .5 + 360;
  if (dir && from !== to) {
    come.classList.add('is-placed');
    come.style.setProperty('--ox', `${dir * off}px`); come.style.setProperty('--or', `${dir * 24}deg`);
    void come.offsetWidth;
    come.classList.remove('is-placed');
    away.classList.remove('is-front');
    away.style.setProperty('--ox', `${-dir * off}px`); away.style.setProperty('--or', `${-dir * 24}deg`);
  }
  come.classList.add('is-front');
  come.style.setProperty('--ox', '0px'); come.style.setProperty('--or', '0deg');
};

let layer = 0;
const enterWorld = (e, first) => {
  const el = world(e);
  layer += 1;
  el.style.zIndex = String(layer);
  Object.values(made).forEach((w) => w.classList.remove('is-new'));
  void el.offsetWidth;
  el.classList.add('is-on');
  if (!first) el.classList.add('is-new');
  const mine = layer;
  setTimeout(() => { if (mine === layer) Object.values(made).forEach((w) => { if (w !== el) w.classList.remove('is-on'); }); }, 1100);
  hero.style.setProperty('--ink', e.ink);
  hero.style.setProperty('--flat', e.flat);
  game.style.setProperty('--hand', `"${e.hand}"`);
  /* the site header reads this class when the page scrolls; tell it now as well */
  hero.classList.toggle('theme-dark', Boolean(e.dark));
  const header = document.querySelector('.site-header');
  if (header && hero.getBoundingClientRect().bottom > 80) header.dataset.tone = e.dark ? 'dark' : 'light';
};

const reset = () => {
  moving += 1; taps = 0;
  state();
  phone.remove();
  els.forEach((el) => { delete el.dataset.taps; el.classList.remove('is-hit'); });
  field?.gather(0);
};

const show = (i, dir = 1) => {
  const from = front, first = layer === 0;
  reset();
  front = (i + els.length) % els.length;
  const e = ENVELOPES[front];
  hint.textContent = hintOf(0);
  if (e.star) field.play(); else field?.stop();
  if (first || from !== front) enterWorld(e, first);
  swap(from, front, first ? 0 : dir);
  const label = game.querySelector('.pl__name');
  label.textContent = nameOf(e);
  label.classList.toggle('is-long', nameOf(e).length > 15);
  label.classList.toggle('is-longest', nameOf(e).length > 23);
  index.querySelectorAll('.pl__pick').forEach((b, k) => b.setAttribute('aria-current', String(k === front)));
  const want = game.querySelector('.pl__want'), live = game.querySelector('.pl__live');
  want.href = whatsappUrl(T.ask(nameOf(e)));
  live.href = LIVE + e.url;
  /* the next world is ready before it is asked for */
  setTimeout(() => world(ENVELOPES[(front + 1) % ENVELOPES.length]), 900);
};

/* ── opening ── */
const load = () => {
  const e = ENVELOPES[front], src = `${IMG}${e.id}-inside.webp`;
  if (page.src !== src) { page.src = src; screen.setAttribute('aria-label', `${nameOf(e)}: ${T.kind[e.kind]}`); }
  return page.decode().catch(() => {});
};

const open = async () => {
  const run = moving, el = els[front], e = ENVELOPES[front];
  const ready = load();
  el.querySelector('.ev__body').append(phone);
  screen.scrollTop = 0;
  phone.style.setProperty('--ph', `${matchMedia('(min-width: 64.01em)').matches ? Math.min(600, game.offsetHeight - 84 - 168) : small() ? 516 : 570}px`);
  state('is-open');
  if (e.star) field.gather(1);
  burst(...centreOf(el.querySelector('.ev__seal')), small() ? 90 : 150, 900, e.colors);
  await Promise.all([wait(e.hold || 600), ready]);
  if (run !== moving) return;
  state('is-open', 'is-out');
  await wait(620);
  if (run !== moving) return;
  /* on computers the phone takes the whole height of the scene, on phones the stage grows for it */
  const wide = matchMedia('(min-width: 64.01em)').matches;
  state('is-open', 'is-out', 'is-read');
  const box = stage.getBoundingClientRect(), at = parseFloat(getComputedStyle(el).getPropertyValue('--lift')) || 0;
  const ground = game.getBoundingClientRect();
  if (wide) {
    const tall = Math.min(600, ground.height - 84 - 168);
    phone.style.setProperty('--rise', `${Math.round(84 + tall / 2 + 7 - (box.top - ground.top + box.height * .58 + at))}px`);
  } else {
    const full = small() ? 560 : 620, share = small() ? .62 : .58;
    phone.style.setProperty('--rise', `${Math.round(full / 2 - full * share - at * (small() ? .3 : 1))}px`);
  }
  await wait(800);
  if (run !== moving) return;
  const over = game.querySelector('.pl__foot').getBoundingClientRect().bottom + 12 - innerHeight;
  const room = stage.getBoundingClientRect().top - 72;
  if (over > 0 && room > 0) scrollBy({ top: Math.min(over, room), behavior: calm ? 'auto' : 'smooth' });
  if (!calm) glide(run);
};

const tap = () => {
  if (game.classList.contains('is-open')) return;
  const el = els[front];
  taps = calm ? 3 : taps + 1;
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(taps === 3 ? [20, 30, 40] : 14);
  if (taps >= 3) { open(); return; }
  load();
  el.dataset.taps = String(taps);
  hint.textContent = hintOf(taps);
  if (ENVELOPES[front].star) field.gather(taps / 3);
  el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit');
  burst(...centreOf(el.querySelector('.ev__seal')), 12, 420, ENVELOPES[front].colors.slice(0, 2));
};

/* the invitation scrolls by itself until someone takes over */
let held = false;
const glide = (run) => {
  held = false;
  let y = 0, before = performance.now();
  const step = (now) => {
    if (held || run !== moving) return;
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

/* ── hands on ── */
let swiped = false;
els.forEach((el, i) => el.addEventListener('click', (ev) => {
  if (swiped || ev.target.closest('.pl__phone')) return;
  if (i === front) tap();
}));
addEventListener('keydown', (e) => {
  if (!game.contains(document.activeElement) || screen.contains(document.activeElement)) return;
  if (e.key === 'ArrowRight') show(front + 1, 1);
  if (e.key === 'ArrowLeft') show(front - 1, -1);
});

let startX = null;
stage.addEventListener('pointerdown', (e) => { swiped = false; startX = game.classList.contains('is-open') ? null : e.clientX; });
addEventListener('pointermove', (e) => {
  if (startX === null) return;
  const d = e.clientX - startX;
  if (Math.abs(d) < 10 && !swiped) return;
  swiped = true;
  els[front].classList.add('is-dragged');
  els[front].style.setProperty('--dx', `${d}px`);
});
const drop = (e) => {
  if (startX === null) return;
  const d = e.clientX - startX; startX = null;
  if (!swiped) return;
  els[front].classList.remove('is-dragged');
  els[front].style.removeProperty('--dx');
  if (e.type === 'pointerup' && Math.abs(d) > 56) show(front + (d < 0 ? 1 : -1), d < 0 ? 1 : -1);
  setTimeout(() => { swiped = false; }, 0);
};
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);

if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calm) {
  hero.addEventListener('pointermove', (e) => {
    const b = els[front].getBoundingClientRect(), clamp = (v) => Math.max(-1, Math.min(1, v));
    hero.style.setProperty('--tx', clamp((e.clientX - b.left - b.width / 2) / b.width).toFixed(3));
    hero.style.setProperty('--ty', clamp((e.clientY - b.top - b.height / 2) / b.height).toFixed(3));
  });
}

show(0, 0);
}
