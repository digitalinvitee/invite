/* Invitations page below the first screen: the guests who dance, the price cards and the collection that sorts itself.
   Words the page itself does not carry are here in both languages; the rest is in invitations/index.html. */

import { whatsappUrl } from '../core/whatsapp.js?v=2612221643';

const WORDS = {
  ka: {
    yes: { nino: 'მოვალ!', pair: 'მოვდივართ!', tamar: 'ვიცეკვებთ?' }, maybe: 'ჯერ არ ვიცი…', fine: 'კარგი, მოვალ!',
    again: 'თავიდან', more: 'გაუგზავნეთ დანარჩენებსაც',
    mood: { '': 'ლამაზი', tender: 'ნაზი', fun: 'მხიარული', elegant: 'ელეგანტური', unusual: 'უჩვეულო' },
    for: { '': 'ნებისმიერი დღისთვის', wedding: 'ქორწილისთვის', birthday: 'დაბადების დღისთვის', company: 'კომპანიისთვის' },
    count: (n) => `${n} მოსაწვევი. აირჩიეთ და შიგნით ჩაიხედეთ.`, none: 'ასეთი ჯერ არ გვაქვს. თქვენთვის გავაკეთებთ.',
    order: (what, sum) => `გამარჯობა, INVITÉ! მინდა მოსაწვევი: ${what}, ${sum}.`, from: (s) => `${s}-დან`,
    adds: { language: 'დამატებითი ენა', illustration: 'ინდივიდუალური ილუსტრაცია' },
  },
  en: {
    yes: { nino: 'I’ll be there!', pair: 'We’re coming!', tamar: 'Will we dance?' }, maybe: 'Not sure yet…', fine: 'All right, I’m in!',
    again: 'Start again', more: 'Send it to the rest',
    mood: { '': 'beautiful', tender: 'tender', fun: 'fun', elegant: 'elegant', unusual: 'unusual' },
    for: { '': 'any day', wedding: 'a wedding', birthday: 'a birthday', company: 'a company' },
    count: (n) => `${n} ${n === 1 ? 'invitation' : 'invitations'}. Pick one and look inside.`, none: 'We do not have one like that yet. We will make it for you.',
    order: (what, sum) => `Hello INVITÉ! I would like an invitation: ${what}, ${sum}.`, from: (s) => `from ${s}`,
    adds: { language: 'extra language', illustration: 'custom illustration' },
  },
};
const T = WORDS[document.documentElement.lang === 'ka' ? 'ka' : 'en'];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const again = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };

/* ── the guests: an envelope flies to whoever is touched, they answer and start to dance ── */
function guests() {
  const box = $('.gs');
  if (!box) return;
  const heads = { nino: 1, levan: 1, pair: 2, tamar: 1 };
  const people = $$('.gs-guest', box), all = $('.gs-all'), count = $('.gs-list__head b', box), waiter = $('.gs-waiter', box);
  const start = all.textContent, phone = $('.gs-phone', box);
  let run = 0;
  const id = (li) => li.querySelector('button').dataset.guest;
  const row = (li) => $(`[data-row="${id(li)}"]`, box);

  const fly = async (li) => {
    if (calm) return;
    const to = li.querySelector('img').getBoundingClientRect(), base = box.getBoundingClientRect();
    const src = phone.offsetWidth ? phone.getBoundingClientRect() : { left: base.left + base.width / 2, top: base.top + base.height / 2, width: 0, height: 0 };
    const card = document.createElement('img');
    card.className = 'gs-card'; card.alt = ''; card.src = new URL('../../assets/img/play/sesili.webp', import.meta.url).href;
    box.append(card);
    const x0 = src.left - base.left + src.width / 2 - 32, y0 = src.top - base.top + src.height * .35;
    const x1 = to.left - base.left + to.width / 2 - 32, y1 = to.top - base.top + to.height * .3;
    const move = card.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(.3)` },
      { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 90}px) rotate(${x1 > x0 ? 14 : -14}deg) scale(1.15)`, offset: .5 },
      { transform: `translate(${x1}px, ${y1}px) scale(.55)` },
    ], { duration: 640, easing: 'cubic-bezier(.4, 0, .4, 1)' });
    await Promise.race([move.finished.catch(() => {}), wait(900)]);   // a page in the background never finishes an animation
    card.remove();
  };
  const refresh = () => {
    const came = people.filter((p) => p.classList.contains('is-in'));
    const n = came.reduce((s, p) => s + heads[id(p)], 0);
    if (count.textContent !== String(n)) { count.textContent = String(n); again(count, 'is-new'); }
    const full = came.length === people.length;
    all.textContent = full ? T.again : came.length ? T.more : start;
    if (full) again(waiter, 'is-going');
  };
  const invite = async (li) => {
    if (li.classList.contains('is-in') || li.dataset.busy) return;
    const mine = run, who = id(li), unsure = who === 'levan' && !li.classList.contains('is-maybe');
    li.dataset.busy = '1';
    li.classList.remove('is-said');
    await fly(li);
    delete li.dataset.busy;
    if (mine !== run) return;
    $('.gs-say', li).textContent = unsure ? T.maybe : T.yes[who] || T.fine;
    li.classList.add('is-said');
    [li, row(li)].forEach((el) => { el.classList.toggle('is-maybe', unsure); el.classList.toggle('is-in', !unsure); });
    refresh();
  };
  people.forEach((li) => li.querySelector('button').addEventListener('click', () => invite(li)));
  all.addEventListener('click', async () => {
    if (people.every((p) => p.classList.contains('is-in'))) {
      run += 1;
      people.forEach((li) => [li, row(li)].forEach((el) => el.classList.remove('is-in', 'is-said', 'is-maybe')));
      waiter.classList.remove('is-going');
      refresh();
      return;
    }
    const mine = run;
    for (const li of people) { if (mine !== run) return; invite(li); await wait(260); }
    await wait(1500);
    const levan = people.find((p) => p.classList.contains('is-maybe'));
    if (mine === run && levan) invite(levan);
  });
}

/* ── prices: the numbers are read from the cards, so data/prices.json stays the only source ── */
function prices() {
  const sum = $('.pr-sum');
  if (!sum) return;
  const picks = $$('.pr-pick'), adds = $$('.pr-add', sum), out = $('.pr-total__n', sum), what = $('.pr-total__what', sum), order = $('.pr-order', sum);
  const money = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₾`;
  const on = (b) => b.getAttribute('aria-pressed') === 'true';
  let shown = null, timer = 0;
  const roll = (to, from) => {
    clearInterval(timer);
    const start = shown ?? to, t0 = performance.now();
    const step = () => {
      const k = calm ? 1 : Math.min(1, (performance.now() - t0) / 450);
      shown = Math.round(start + (to - start) * (1 - (1 - k) ** 3));
      out.textContent = from ? T.from(money(shown)) : money(shown);
      if (k === 1) clearInterval(timer);
    };
    timer = setInterval(step, 16); step();
  };
  const refresh = () => {
    const card = picks.find(on).closest('.pr-card'), price = $('.price', card), from = price.classList.contains('is-from');
    const extra = adds.filter(on), total = Number(price.dataset.amount) + extra.reduce((s, b) => s + Number($('.price', b).dataset.amount), 0);
    const name = $('.pr-name', card).textContent.trim();
    what.textContent = name;
    roll(total, from);
    const list = [name, ...extra.map((b) => T.adds[b.dataset.add])].join(' + ');
    order.href = whatsappUrl(T.order(list, from ? T.from(money(total)) : money(total)));
    order.target = '_blank'; order.rel = 'noopener';
  };
  picks.forEach((b) => b.addEventListener('click', () => { picks.forEach((p) => p.setAttribute('aria-pressed', String(p === b))); refresh(); }));
  adds.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(!on(b))); refresh(); }));
  refresh();
}

/* ── the collection: two words in the sentence turn, the tiles rearrange ── */
function collection() {
  const grid = $('.cl-grid');
  if (!grid) return;
  const yours = $('.cl-tile--yours', grid), tiles = $$('.cl-tile', grid).filter((t) => t !== yours), count = $('.cl-count');
  const now = { mood: '', for: '' };
  const words = $$('.cl-ask button');
  const seen = () => [...tiles, yours].filter((t) => !t.hidden);
  const sort = () => {
    const old = new Map(seen().map((t) => [t, t.getBoundingClientRect()]));
    tiles.forEach((t) => { t.hidden = !((!now.for || t.dataset.for === now.for) && (!now.mood || t.dataset.mood.split(' ').includes(now.mood))); });
    const n = tiles.filter((t) => !t.hidden).length;
    count.textContent = n ? T.count(n) : T.none;
    grid.classList.toggle('is-none', !n);
    grid.classList.toggle('is-all', n === tiles.length);
    if (calm) return;
    seen().forEach((t, i) => {
      const a = old.get(t), b = t.getBoundingClientRect();
      const from = a ? `translate(${a.left - b.left}px, ${a.top - b.top}px)` : 'scale(.6) rotate(-6deg)';
      t.animate([{ transform: from, opacity: a ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: a ? 0 : i * 30, easing: 'cubic-bezier(.2, 1.2, .4, 1)', fill: 'backwards' });
    });
  };
  const set = (key, value) => {
    now[key] = value;
    const b = words.find((w) => w.dataset.turn === key);
    b.textContent = T[key][value];
    if (!calm) b.animate([{ transform: 'none' }, { transform: 'scale(1.6)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out', pseudoElement: '::after' });   // the heart beats once
  };
  words.forEach((b) => b.addEventListener('click', () => {
    const key = b.dataset.turn, all = Object.keys(T[key]);
    set(key, all[(all.indexOf(now[key]) + 1) % all.length]);
    sort();
  }));
  /* links from elsewhere: #weddings, #birthdays, #corporate */
  const hash = () => {
    const value = { '#weddings': 'wedding', '#birthdays': 'birthday', '#corporate': 'company' }[location.hash];
    if (!value) return;
    set('for', value); sort();
    $('#collection').scrollIntoView();
  };
  addEventListener('hashchange', hash);
  count.textContent = T.count(tiles.length);
  hash();
  /* without a mouse the invitation in the middle of the screen looks inside by itself */
  if (!matchMedia('(hover: hover)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle('is-near', e.isIntersecting)), { rootMargin: '-35% 0px -35% 0px' });
    tiles.forEach((t) => io.observe(t));
  }
}

export function initInvitePage() { guests(); prices(); collection(); }
