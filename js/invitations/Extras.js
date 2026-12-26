/* Two small things to try on the invitations page: what an invitation can hold, and a sample guest list.
   Every guest is invented. Replies change only the list on the screen; nothing is stored or sent. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const again = (el) => { el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new'); };

function inside() {
  const box = $('.ct-has'), show = box && $('.ct-has__show', box);
  if (!show) return;
  const buttons = $$('[data-has]', box), say = $('.ct-has__say', show);
  const pick = (b) => {
    buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('[data-pic]', show).forEach((p) => { p.hidden = p.dataset.pic !== b.dataset.has; });
    const [text, when] = $$('p', b.parentElement), [t, w] = $$('p', say);
    $('h3', say).textContent = b.textContent; t.textContent = text.textContent; w.textContent = when.textContent;
  };
  buttons.forEach((b) => b.addEventListener('click', () => pick(b)));
  show.hidden = false; pick(buttons[0]);
}

function replies() {
  const box = $('.ct-rsvp'), form = box && $('[data-reply]', box);
  if (!form) return;
  const rows = $$('[data-guests] li', box), you = rows.find((r) => 'you' in r.dataset), rest = $('[data-rest]', box), said = $('[data-said]', box);
  const start = rows.map((r) => [r.dataset.state, r.dataset.heads]);
  const out = $('output', form), less = $('[data-less]', form), more = $('[data-more]', form), send = $('[type="submit"]', form);
  const total = (s) => rows.filter((r) => r.dataset.state === s).reduce((n, r) => n + (s === 'yes' ? Number(r.dataset.heads) : 1), 0);
  const sums = () => ['yes', 'no', 'wait'].forEach((s) => { const el = $(`[data-sum="${s}"]`, box), n = String(total(s)); if (el.textContent !== n) { el.textContent = n; again(el); } });
  const set = (row, state, heads, quiet) => {
    row.dataset.state = state; row.dataset.heads = heads;
    $('i', row).textContent = state === 'yes' ? (heads > 1 ? `Coming, ${heads} guests` : 'Coming') : state === 'no' ? 'Can’t come' : 'No reply yet';
    if (!quiet) again(row);
  };
  const waiting = () => rows.filter((r) => r !== you && r.dataset.state === 'wait');
  const step = (n) => { out.textContent = n; less.disabled = n < 2; more.disabled = n > 5; };
  less.addEventListener('click', () => step(Number(out.textContent) - 1));
  more.addEventListener('click', () => step(Number(out.textContent) + 1));
  form.addEventListener('change', () => { $('[data-many]', form).hidden = form.elements.reply.value !== 'yes'; });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const yes = form.elements.reply.value === 'yes';
    set(you, yes ? 'yes' : 'no', yes ? Number(out.textContent) : 1); sums();
    send.textContent = 'Change my reply';
    said.textContent = `Your sample reply is in the list. ${total('yes')} guests are coming.`;
  });
  rest.addEventListener('click', async () => {
    if (!waiting().length) {
      rows.forEach((r, i) => set(r, ...start[i], true)); sums(); send.textContent = 'Send my reply'; rest.textContent = 'Let the others reply'; said.textContent = 'The list starts again.';
      return;
    }
    rest.disabled = true;
    for (const [i, r] of waiting().entries()) { await new Promise((done) => setTimeout(done, calm ? 0 : 450)); set(r, i % 2 ? 'no' : 'yes', Number(r.dataset.heads)); sums(); }
    rest.disabled = false; rest.textContent = 'Start again';
    said.textContent = `${total('yes')} guests are coming, ${total('no')} cannot come.`;
  });
  step(1); form.hidden = false; rest.hidden = false; sums();
}

export function initExtras() { inside(); replies(); }
