/* The collection: filters, favourites, the preview and the order.
   Designs come from _data/projects.json: tools/build-projects.mjs writes the cards and the facts (#ct-data) into the page.
   Filters live in the address (?for=wedding&style=romantic), so Back, a reload and a shared link keep them.
   Favourites are ids in localStorage and nothing else. The order only prepares a message; nothing is sent from here. */

import { config } from '../config.js?v=2612221821';
import { whatsappUrl } from '../core/whatsapp.js?v=2612221821';

const KEY = 'invite.favourites';
const GROUPS = ['for', 'style', 'color', 'features'];
const HASH = { '#weddings': 'wedding', '#birthdays': 'birthday', '#corporate': 'corporate' };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const again = (el) => { el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new'); };
const amount = (n) => '€' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const listed = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const many = (n) => `${n} ${n === 1 ? 'invitation' : 'invitations'}`;

export function initCatalogue() {
  const box = $('#collection'), source = $('#ct-data');
  if (!box || !source) return;
  const { items, words } = JSON.parse(source.textContent);
  const grid = $('.ct-grid', box), cards = $$('.ct-item[data-id]', grid), own = $('.ct-item--own', grid);
  const sheet = $('#ct-filters'), view = $('#ct-view'), order = $('#ct-order');
  const chips = [...$$('.ct-chip', box), ...$$('.ct-chip', sheet)];
  const label = (group, value) => chips.find((c) => c.dataset.group === group && c.dataset.value === value)?.querySelector('span').textContent || value;

  /* prices and times are read from the price list on the page: data/prices.json stays the only source */
  const plan = (id) => {
    const li = $(`.pr-plan[data-plan="${id}"]`), price = $('.price', li);
    return { id, name: $('h3', li).firstChild.textContent, amount: Number(price.dataset.amount), from: 'from' in price.dataset, time: $('.pr-plan__time', li).textContent.replace('Ready in ', '') };
  };
  const cost = (p) => `${p.from ? 'From ' : ''}${amount(p.amount)}`;

  /* ── favourites ── */
  let kept = [], stored = true;
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); kept = Array.isArray(v) ? v.filter((id) => items[id]) : []; } catch { stored = false; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); stored = true; } catch { stored = false; } };
  const hearts = () => {
    $$('.ct-heart').forEach((b) => {
      const id = b.closest('[data-id]')?.dataset.id; if (!id) return;
      const on = kept.includes(id);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', `${on ? 'Remove' : 'Save'} ${items[id].name} ${on ? 'from' : 'to'} favourites`);
    });
    const n = $('[data-saved-count]', box);
    n.hidden = !kept.length; n.textContent = kept.length;
    if (!stored) $('[data-saved]', box).title = 'Your browser keeps favourites only until you leave this page.';
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.ct-heart'); if (!b) return;
    const id = b.closest('[data-id]').dataset.id, on = kept.includes(id);
    kept = on ? kept.filter((x) => x !== id) : [...kept, id];
    keep(); hearts();
    if (!on) { again(b); again($('[data-saved-count]', box)); }
    if (state.saved) { show(); if (!view.open && b.closest('.ct-item')?.hidden) $('[data-saved]', box).focus({ preventScroll: true }); }
  });

  /* ── filters ── */
  const state = { for: '', style: [], color: [], features: [], saved: false };
  const read = () => {
    const q = new URLSearchParams(location.search);
    const known = (g, v) => chips.some((c) => c.dataset.group === g && c.dataset.value === v);
    GROUPS.forEach((g) => { const v = (q.get(g) || '').split(',').filter((x) => x && known(g, x)); state[g] = g === 'for' ? v[0] || '' : v; });
    state.saved = q.has('saved');
  };
  const address = (design) => {
    const q = new URLSearchParams(location.search);
    GROUPS.forEach((g) => { const v = [].concat(state[g]).filter(Boolean).join(','); if (v) q.set(g, v); else q.delete(g); });
    if (state.saved) q.set('saved', '1'); else q.delete('saved');
    if (design) q.set('design', design); else q.delete('design');
    const s = q.toString().replace(/%2C/g, ',');
    return location.pathname + (s ? `?${s}` : '') + (HASH[location.hash] ? '' : location.hash);
  };
  const fits = (it, s) => (!s.for || it.for.includes(s.for)) && (!s.style.length || s.style.some((v) => it.style.includes(v)))
    && (!s.color.length || s.color.some((v) => it.color.includes(v))) && s.features.every((v) => it.features.includes(v));
  const found = (s) => cards.filter((c) => fits(items[c.dataset.id], s) && (!s.saved || kept.includes(c.dataset.id)));
  const count = () => (state.for ? 1 : 0) + state.style.length + state.color.length + state.features.length;

  function show(move) {
    const before = move && !calm ? new Map([...cards, own].filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()])) : null;
    const seen = found(state), n = seen.length, filters = count();
    cards.forEach((c) => { c.hidden = !seen.includes(c); });
    own.hidden = !n || state.saved;
    grid.hidden = !n;
    const empty = state.saved && !kept.length;
    $('[data-none-saved]', box).hidden = !empty;
    $('[data-none]', box).hidden = !!n || empty;
    $('[data-count]', box).classList.toggle('sr-only', empty);
    $('[data-count]', box).textContent = state.saved ? (n === 1 ? '1 favourite' : `${n} favourites`) : many(n);
    chips.forEach((c) => {
      const { group, value } = c.dataset, on = group === 'for' ? state.for === value : state[group].includes(value);
      c.setAttribute('aria-pressed', String(on));
      if (group !== 'for') c.classList.toggle('is-idle', !on && !found({ ...state, [group]: group === 'features' ? [...state.features, value] : [value] }).length);
    });
    $('[data-saved]', box).setAttribute('aria-pressed', String(state.saved));
    const badge = $('[data-active]', box), inSheet = matchMedia('(max-width: 56em)').matches ? filters : filters - (state.for ? 1 : 0);
    badge.hidden = !inSheet; badge.textContent = inSheet;
    $('[data-sheet]', box).setAttribute('aria-label', inSheet ? `Filters, ${inSheet} active` : 'Filters');
    $('[data-tags]', box).replaceChildren(...GROUPS.flatMap((g) => [].concat(state[g]).filter(Boolean).map((v) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.dataset.off = `${g}:${v}`; b.setAttribute('aria-label', `Remove the filter ${label(g, v)}`);
      b.append(label(g, v)); b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 4L20 20M20 4L4 20"/></svg>');
      li.append(b); return li;
    })));
    $('[data-clear]', box).hidden = !filters;
    $('[data-wipe]', box).hidden = !(state.saved && kept.length);
    $('[data-wipe-sure]', box).hidden = true; $('[data-wipe-ask]', box).hidden = false;
    $('[data-found]', sheet).textContent = n ? `Show ${many(n)}` : 'Nothing matches';
    hearts();
    if (before) [...seen, own].filter((c) => !c.hidden).forEach((c) => {
      const a = before.get(c), b = c.getBoundingClientRect();
      if (b.top > innerHeight * 1.5) return;
      c.animate(a ? [{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }] : [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2, .8, .3, 1)' });
    });
  }
  const change = () => { history.replaceState(history.state, '', address()); show(true); };
  const reset = (saved = state.saved) => { Object.assign(state, { for: '', style: [], color: [], features: [], saved }); change(); };

  chips.forEach((c) => c.addEventListener('click', () => {
    const { group, value } = c.dataset;
    if (group === 'for') state.for = state.for === value ? '' : value;
    else state[group] = state[group].includes(value) ? state[group].filter((v) => v !== value) : [...state[group], value];
    change();
  }));
  $('[data-tags]', box).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const [g, v] = b.dataset.off.split(':');
    state[g] = g === 'for' ? '' : state[g].filter((x) => x !== v);
    change();
    ($('[data-tags] button', box) || $('[data-sheet]', box)).focus({ preventScroll: true });
  });
  $('[data-clear]', box).addEventListener('click', () => { reset(); $('[data-sheet]', box).focus({ preventScroll: true }); });
  $$('[data-reset]').forEach((b) => b.addEventListener('click', () => reset()));
  $('[data-saved]', box).addEventListener('click', () => { state.saved = !state.saved; if (state.saved) Object.assign(state, { for: '', style: [], color: [], features: [] }); change(); });
  $('[data-browse]', box).addEventListener('click', () => { reset(false); $('[data-saved]', box).focus({ preventScroll: true }); });
  $('[data-wipe-ask]', box).addEventListener('click', (e) => { e.currentTarget.hidden = true; $('[data-wipe-sure]', box).hidden = false; $('[data-wipe-no]', box).focus(); });
  $('[data-wipe-no]', box).addEventListener('click', () => { $('[data-wipe-sure]', box).hidden = true; $('[data-wipe-ask]', box).hidden = false; $('[data-wipe-ask]', box).focus(); });
  $('[data-wipe-yes]', box).addEventListener('click', () => { kept = []; keep(); show(); $('[data-browse]', box).focus({ preventScroll: true }); });
  $('[data-view]', box).addEventListener('click', (e) => {
    const on = grid.classList.toggle('is-single'), b = e.currentTarget;
    b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', 'Show one invitation per row');
  });

  /* ── windows: a press outside closes, the page behind stands still ── */
  const closeOutside = (d, close) => d.addEventListener('click', (e) => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });
  $('[data-sheet]', box).addEventListener('click', () => sheet.showModal());
  [sheet, order].forEach((d) => { $$('[data-close]', d).forEach((b) => b.addEventListener('click', () => d.close())); closeOutside(d, () => d.close()); });

  $('[data-found]', sheet).addEventListener('click', () => { const y = $('.ct-now', box).getBoundingClientRect().top; if (y < 80 || y > innerHeight * .5) scrollBy({ top: y - 90, behavior: 'instant' }); });

  /* the second picture of a card is loaded when a mouse first arrives */
  if (matchMedia('(hover: hover)').matches) cards.forEach((c) => {
    const peek = () => {
      const pic = $('.ct-pic', c), it = items[c.dataset.id];
      if (pic.children.length > 1) return;
      const img = new Image(); img.alt = ''; img.src = `../${it.opened}-${devicePixelRatio > 1.2 || pic.offsetWidth > 360 ? 720 : 360}.webp`;
      pic.append(img); img.decode().then(() => img.classList.add('is-in')).catch(() => img.remove());
    };
    c.addEventListener('pointerenter', peek, { once: true }); $('.ct-pic', c).addEventListener('focus', peek, { once: true });
  });

  /* ── preview. It has its own step in the history, so Back closes it ── */
  const v = (name) => $(`[data-v="${name}"]`, view), phone = $('.ct-phone', view), inside = $('.ct-phone__in', view);
  let current = '', opener = null, pushed = false;
  const face = (open) => {
    phone.classList.toggle('is-in', open);
    $$('[data-face]', view).forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.face === 'inside') === open)));
    const img = $('img', inside), it = items[current].inside;
    inside.tabIndex = open ? 0 : -1;
    if (open && img.dataset.of !== current) { img.dataset.of = current; img.width = it.width; img.height = it.height; img.alt = items[current].openedAlt; img.src = `../${it.src}`; inside.scrollTop = 0; }
  };
  const around = () => { const s = found(state).map((c) => c.dataset.id); return s.includes(current) ? s : Object.keys(items); };
  const fill = (id) => {
    const it = items[id], p = plan(it.package);
    current = id; view.dataset.id = id;
    const cover = $('.ct-phone__cover img', view);
    cover.src = `../${it.cover}-720.webp`; cover.alt = it.coverAlt;
    $('img', inside).removeAttribute('src'); $('img', inside).dataset.of = '';
    face(false);
    $('#ct-view-t').textContent = it.name;
    v('kind').textContent = `${it.occasion}, ${listed(it.style.map((s) => words.style[s].toLowerCase()))}${it.concept ? '. A concept of our studio' : ''}`;
    v('text').textContent = it.text;
    const has = ['Animated opening', 'music', 'RSVP', ...it.features.filter((f) => f !== 'languages').map((f) => ({ calendar: 'calendar button' }[f] || words.features[f].toLowerCase())), ...(it.languages > 1 ? [`${['two', 'three'][it.languages - 2]} languages`] : [])];
    v('inside').textContent = listed(has);
    v('change').textContent = it.again ? 'Names, date, places, programme, music and photos' : 'Everything. This one was made for one company, so yours starts from your brand';
    v('time').textContent = p.time;
    v('pack').textContent = p.name; v('price').textContent = cost(p);
    v('order').textContent = it.again ? 'Choose this design' : 'Ask for one like this';
    v('live').href = it.live;
    v('story').hidden = !it.story; if (it.story) v('story').href = it.story;
    const all = around(), i = all.indexOf(id);
    v('nth').textContent = `${i + 1} of ${all.length}`;
    $('[data-prev]', view).disabled = $('[data-next]', view).disabled = all.length < 2;
    hearts();
  };
  const open = (id, push = true) => {
    fill(id);
    if (push) { history.pushState({ design: id }, '', address(id)); pushed = true; }
    if (!view.open) { view.showModal(); view.scrollTop = 0; $('#ct-view-t').focus({ preventScroll: true }); }
  };
  const shut = () => { if (pushed) history.back(); else { history.replaceState(null, '', address()); view.close(); } };
  const turn = (step) => { const all = around(); fill(all[(all.indexOf(current) + step + all.length) % all.length]); history.replaceState(history.state, '', address(current)); view.scrollTop = 0; $('.ct-view__facts', view).scrollTop = 0; };
  view.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  view.addEventListener('close', () => { pushed = false; opener?.focus({ preventScroll: true }); opener = null; });
  view.addEventListener('keydown', (e) => { if (e.target.closest('.ct-phone__in') && phone.classList.contains('is-in')) return; if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
  closeOutside(view, shut);
  $('[data-close]', view).addEventListener('click', shut);
  $('[data-prev]', view).addEventListener('click', () => turn(-1));
  $('[data-next]', view).addEventListener('click', () => turn(1));
  $('[data-unseal]', view).addEventListener('click', () => { face(true); inside.focus({ preventScroll: true }); });
  $$('[data-face]', view).forEach((b) => b.addEventListener('click', () => face(b.dataset.face === 'inside')));
  addEventListener('popstate', () => {
    if (order.open) order.close();
    const id = new URLSearchParams(location.search).get('design');
    if (id && items[id]) { open(id, false); pushed = !!history.state?.design; } else if (view.open) view.close();
    read(); show();
  });

  /* ── order: a message, written while the visitor fills the form ── */
  const o = (name) => $(`[data-o="${name}"]`, order), form = $('form', order), field = form.elements;
  let chosen = null;
  const write = () => {
    const { it, p } = chosen, extras = $$('[name="extra"]:checked', form);
    const priced = extras.map((x) => $('.price', x.closest('label')));
    const total = cost({ amount: priced.reduce((s, x) => s + Number(x.dataset.amount), p.amount), from: p.from || priced.some((x) => 'from' in x.dataset) });
    o('price').textContent = total;
    const day = field.date.value ? new Date(`${field.date.value}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'not decided yet';
    const name = field.name.value.trim(), note = field.note.value.trim();
    const lines = [
      'Hello INVITÉ!', '',
      it ? (it.again ? 'I would like to order this invitation.' : 'I would like an invitation in the spirit of this one.') : 'I would like to order an invitation.', '',
      ...(it ? [`Design: ${it.name}`, `Occasion: ${it.occasion}`] : []),
      `Package: ${p.name}`, `Price: ${cost(p)}`,
      ...(extras.length ? [`Extras: ${extras.map((x, i) => `${x.dataset.say} (${priced[i].textContent})`).join(', ')}`, `Total: ${total}`] : []),
      `Event date: ${day}`, ...(name ? [`Name: ${name}`] : []),
      ...(it ? [`Design link: ${new URL(it.live, location.href).href}`] : []),
      ...(note ? ['', note] : []), '',
      'Could you please confirm availability and the next steps?'];
    const text = lines.join('\n');
    o('wa').href = whatsappUrl(text);
    o('mail').href = `mailto:${config.studio.email}?subject=${encodeURIComponent(it ? `Invitation: ${it.name}` : `Invitation: ${p.name}`)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
    o('form').href = `../?service=invitation&package=${p.id}${it ? `&design=${encodeURIComponent(it.name)}` : ''}#contact`;
  };
  const ask = (id, planId) => {
    const it = items[id], p = plan(planId || it.package);
    chosen = { it, p };
    o('name').textContent = it ? it.name : p.name;
    o('pack').textContent = it ? (it.again ? p.name : `${p.name}, in this spirit`) : `Ready in ${p.time}`;
    o('pic').hidden = !it; if (it) o('pic').src = `../${it.cover}-360.webp`;
    $$('[name="extra"]', form).forEach((x) => { x.checked = false; });
    const now = new Date(); field.date.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    write(); order.showModal(); order.scrollTop = 0;
  };
  form.addEventListener('input', write);
  form.addEventListener('submit', (e) => { e.preventDefault(); o('wa').click(); });
  v('order').addEventListener('click', () => ask(current));
  $$('[data-order-plan]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); ask('', a.dataset.orderPlan); }));
  cards.forEach((c) => {
    const id = c.dataset.id;
    $$('[data-open]', c).forEach((a) => {
      a.removeAttribute('target'); a.href = `?design=${id}`;
      a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); opener = a; open(id); });
    });
    $('[data-order]', c).addEventListener('click', (e) => { e.preventDefault(); ask(id); });
  });

  /* ── start ── */
  const hash = () => { const to = HASH[location.hash]; if (!to) return false; state.for = to; state.saved = false; change(); box.scrollIntoView(); return true; };
  read();
  addEventListener('hashchange', hash);
  if (!hash()) show();
  const wanted = new URLSearchParams(location.search).get('design');
  if (wanted && items[wanted]) open(wanted, false);
}
