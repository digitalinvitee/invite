/* Invitations page cover: one envelope. One tap breaks the seal, the flap opens and the invitation comes out.
   The envelope is a rendered film (tools/scenes/envelope.py, assets/video/envelope.mp4) that stands still on its first
   picture until it is tapped. When it ends, a real phone with the whole invitation takes the place of the filmed one:
   PLACE is where the filmed phone stands in the last picture, in parts of the picture (left, top, width). */

const IMG = new URL('../../assets/img/play/', import.meta.url).href;
const FILM = new URL('../../assets/video/envelope.mp4', import.meta.url).href;
const LIVE = 'https://digitalinvitee.github.io/oto-da-tako/';
const PLACE = [.4075, .196, .184];
const COLORS = ['#4D5A2E', '#FFFFFF', '#EFE8D8', '#8FA05A'];
const WORDS = {
  ka: { seal: 'დააჭირეთ ბეჭედს', open: 'ოთო და თაკო: ბეჭდის გატეხა', page: 'ოთო და თაკო: საქორწილო მოსაწვევი' },
  en: { seal: 'Tap the seal', open: 'Oto & Tako: break the seal', page: 'Oto & Tako: wedding invitation' },
};
const LANG = document.documentElement.lang === 'ka' ? 'ka' : 'en';
const T = WORDS[LANG];

export function initEnvelopeGame() {

const hero = document.querySelector('.inv-play');
if (!hero) return;
const game = hero.querySelector('.pl');
const stage = game.querySelector('.pl__stage');
const hint = game.querySelector('.pl__hint');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const small = () => matchMedia('(max-width: 40em)').matches;

const env = stage.querySelector('.pl__env');
const seal = document.createElement('button');
seal.type = 'button'; seal.className = 'pl__seal'; seal.setAttribute('aria-label', T.open);
env.append(seal);
hint.textContent = T.seal;
game.querySelector('.pl__live').href = LIVE;

/* the film waits on its first picture, which is the still already on the page */
let film = null;
if (!calm) {
  film = document.createElement('video');
  film.muted = true; film.playsInline = true; film.preload = 'auto'; film.tabIndex = -1; film.setAttribute('aria-hidden', 'true');
  film.src = FILM;
  env.insertBefore(film, seal);
}

const phone = document.createElement('div');
phone.className = 'pl__phone';
phone.innerHTML = '<div class="x-fon"><div class="pl__scroll" tabindex="0" role="region"><img alt="" decoding="async"></div></div>';
const screen = phone.querySelector('.pl__scroll');
const page = phone.querySelector('img');

/* ── opening ── */
const load = () => {
  if (!page.src) { page.src = `${IMG}oto-inside.webp`; screen.setAttribute('aria-label', T.page); }
  return page.decode().catch(() => {});
};

/* plays to the end; resolves early if the film cannot play, so the invitation always comes out */
const roll = () => new Promise((done) => {
  if (!film) { done(); return; }
  const cap = setTimeout(done, 6000), end = () => { clearTimeout(cap); done(); };
  film.addEventListener('ended', end, { once: true });
  film.addEventListener('error', end, { once: true });
  film.addEventListener('playing', () => env.classList.add('is-rolling'), { once: true });
  film.play().catch(end);
});

let tapped = false;
const tap = async () => {
  if (tapped) return;
  tapped = true;
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([20, 30, 40]);
  const ready = load();
  game.classList.add('is-open');
  burst(...centreOf(seal), small() ? 70 : 110, 900, COLORS);
  await Promise.all([roll(), ready]);

  /* the real phone stands exactly on the filmed one, then comes to the front */
  const wide = matchMedia('(min-width: 64.01em)').matches;
  const tall = wide ? Math.min(600, stage.offsetHeight - 14) : small() ? 516 : 570;
  phone.style.setProperty('--ph', `${tall}px`);
  stage.append(phone);
  screen.scrollTop = 0;
  const e = env.getBoundingClientRect(), p = phone.getBoundingClientRect(), k = e.width * PLACE[2] / p.width;
  phone.style.transform = `translate(${e.left + e.width * (PLACE[0] + PLACE[2] / 2) - p.left - p.width / 2}px, ${e.top + e.height * PLACE[1] + p.height * k / 2 - p.top - p.height / 2}px) scale(${k})`;
  phone.classList.add('is-out');
  void phone.offsetWidth;
  await wait(120);
  game.classList.add('is-read');
  phone.classList.add('is-front');
  phone.style.transform = 'none';
  await wait(900);
  if (!calm) glide();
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

env.addEventListener('click', tap);
}
