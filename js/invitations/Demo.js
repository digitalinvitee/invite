/* The demo: one tap breaks the seal, the filmed envelope opens and the real invitation comes out.
   The film (assets/video/envelope.mp4, made by tools/scenes/envelope.py) stands still on its first picture until then.
   PLACE is where the filmed phone stands in the last picture, in parts of the picture (left, top, width).
   The visitor's name stays in the text on the page: it is not stored and not sent. No sound. */

const FILM = new URL('../../assets/video/envelope.mp4', import.meta.url).href;
const PAGE = new URL('../../assets/img/play/oto-inside.webp', import.meta.url).href;
const PLACE = [.4075, .196, .184];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

export function initDemo() {
  const box = document.querySelector('#demo'), env = box?.querySelector('.ct-env');
  if (!env) return;
  const film = env.querySelector('.ct-env__film'), tag = box.querySelector('[data-tag]'), name = box.querySelector('[data-name]'), replay = box.querySelector('[data-replay]'), line = box.querySelector('.ct-demo__line');
  const seal = document.createElement('button');
  seal.type = 'button'; seal.className = 'ct-env__seal'; seal.setAttribute('aria-label', 'Break the seal and open the invitation');
  film.append(seal);

  const phone = document.createElement('div');
  phone.className = 'ct-env__phone ct-phone';
  phone.innerHTML = '<div class="ct-phone__in" tabindex="0" role="region" aria-label="The wedding invitation of Oto and Tako"><img alt="A green envelope, white calla lilies and a lace card with the names Oto and Tako" width="585" height="2295" decoding="async"></div>';
  const screen = phone.firstChild, page = screen.firstChild;
  let video = null, run = 0, held = false;

  const guest = () => name.elements[0].value.trim();
  const greet = () => { tag.textContent = guest() ? `For ${guest()}` : 'For you'; };
  name.hidden = false;
  name.addEventListener('input', greet);
  name.addEventListener('submit', (e) => { e.preventDefault(); open(); });

  /* the film is fetched when the section comes near */
  const fetchFilm = () => {
    if (video || calm) return;
    video = document.createElement('video');
    Object.assign(video, { muted: true, playsInline: true, preload: 'auto', tabIndex: -1, src: FILM }); video.setAttribute('aria-hidden', 'true');
    film.insertBefore(video, seal);
  };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((l) => { if (l[0].isIntersecting) { io.disconnect(); fetchFilm(); } }, { rootMargin: '400px' }); io.observe(env); } else fetchFilm();

  const roll = () => new Promise((done) => {
    if (!video) { done(); return; }
    const cap = setTimeout(done, 5000), end = () => { clearTimeout(cap); done(); };
    video.addEventListener('ended', end, { once: true }); video.addEventListener('error', end, { once: true });
    video.addEventListener('playing', () => env.classList.add('is-rolling'), { once: true });
    video.play().catch(end);
  });
  const glide = (mine) => {
    held = false; let y = 0, before = performance.now();
    const step = (now) => { if (held || mine !== run) return; y += Math.min(50, now - before) * .045; before = now; screen.scrollTop = y; if (y < screen.scrollHeight - screen.clientHeight) requestAnimationFrame(step); };
    setTimeout(() => { before = performance.now(); requestAnimationFrame(step); }, 1100);
  };
  ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((t) => screen.addEventListener(t, () => { held = true; }, { passive: true }));

  async function open() {
    if (env.classList.contains('is-open')) return;
    const mine = ++run, byKey = document.activeElement === seal;
    env.classList.add('is-open');
    if (!page.src) page.src = PAGE;
    await Promise.all([roll(), page.decode().catch(() => {})]);
    if (mine !== run) return;
    line.textContent = guest() ? `${guest()}, you’re invited!` : 'You’re invited!';
    env.append(phone);
    const small = matchMedia('(max-width: 40em)').matches;
    phone.style.setProperty('--ph', `${small ? 530 : Math.min(600, env.offsetHeight - 10)}px`);
    screen.scrollTop = 0; phone.style.transform = 'none';
    /* the real phone starts exactly on the filmed one, then comes to the front */
    const e = film.getBoundingClientRect(), p = phone.getBoundingClientRect(), k = e.width * PLACE[2] / p.width;
    phone.style.transform = `translate(${e.left + e.width * (PLACE[0] + PLACE[2] / 2) - p.left - p.width / 2}px, ${e.top + e.height * PLACE[1] + p.height * k / 2 - p.top - p.height / 2}px) scale(${k})`;
    phone.classList.add('is-out'); void phone.offsetWidth;
    await wait(100);
    if (mine !== run) return;
    env.classList.add('is-read'); phone.classList.add('is-front'); phone.style.transform = 'none';
    replay.hidden = false;
    if (byKey) screen.focus({ preventScroll: true });
    await wait(900);
    if (!calm && mine === run) glide(mine);
  }
  replay.addEventListener('click', () => {
    run += 1; replay.hidden = true;
    phone.remove(); phone.classList.remove('is-out', 'is-front');
    env.classList.remove('is-open', 'is-rolling', 'is-read');
    if (video) { video.pause(); video.currentTime = 0; }
    line.textContent = 'Go on. Open it.'; seal.focus({ preventScroll: true });
  });
  film.addEventListener('click', open);
}
