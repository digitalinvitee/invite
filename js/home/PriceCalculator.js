/* Price calculator: step 1 of the project brief (#contact).

   The four cards are the brief's own project type (name="category", the value the sheet receives). Under them, the
   options of the chosen service; beside the form, the estimate. The estimate is written into the brief's hidden
   "budget" field, so it travels with the brief to the studio, and can also go straight to WhatsApp.

   Every amount comes from the page: each price element carries data-price="group.name" and data-amount, both written
   from data/prices.json by tools/apply-prices.mjs. The words around the numbers are hidden spans in the estimate card,
   translated by the Georgian build like any other text. Calculator inputs are named calc-…; the form leaves them out. */

import { whatsappNumber, whatsappUrl } from '../core/whatsapp.js?v=2612110912';

const NBSP = ' ';
const money = (n) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)}${NBSP}₾`;
const squash = (t) => t.replace(/\s+/g, ' ').trim();

/* data-amount is "1900" or "6900-12000" */
function amountOf(el) {
  const raw = el && el.querySelector('[data-amount]')?.dataset.amount;
  if (!raw) return [0, 0];
  const [lo, hi] = raw.split('-').map(Number);
  return [lo, Number.isFinite(hi) ? hi : lo];
}
const nameOf = (el) => {
  const name = el.querySelector('.calc-opt__name, .calc-chip__name, .calc-count__name > span');
  const clone = (name || el).cloneNode(true);
  clone.querySelectorAll('[data-price]').forEach((p) => p.remove());
  return squash(clone.textContent);
};

export function initPriceCalculator() {
  const root = document.querySelector('[data-calc]');
  const card = document.querySelector('[data-calc-sum]');
  if (!root || !card) return;
  root.classList.add('is-live');
  card.classList.add('is-live');

  const word = (key, vars = {}) => {
    const el = card.querySelector(`[data-calc-word="${key}"]`);
    return squash((el ? el.textContent : key).replace(/\{(\w)\}/g, (m, k) => vars[k] ?? m));
  };
  const totalEl = card.querySelector('[data-calc-total]');
  const monthlyEl = card.querySelector('[data-calc-monthly-line]');
  const linesEl = card.querySelector('[data-calc-lines]');
  const waLink = card.querySelector('[data-calc-wa]');
  const budget = root.querySelector('[data-calc-budget]');
  const bar = root.querySelector('[data-calc-bar]');
  const barTotal = root.querySelector('[data-calc-bar-total]');

  /* counters (extra languages, visuals, formats) */
  root.querySelectorAll('[data-calc-count]').forEach((row) => {
    const out = row.querySelector('[data-calc-n]');
    const set = (n) => { out.value = out.textContent = String(Math.max(0, Math.min(9, n))); update(); };
    row.querySelector('[data-calc-inc]').addEventListener('click', () => set(Number(out.textContent) + 1));
    row.querySelector('[data-calc-dec]').addEventListener('click', () => set(Number(out.textContent) - 1));
  });
  root.addEventListener('change', update);

  function update() {
    const chosen = root.querySelector('input[name="category"]:checked');
    const type = chosen ? chosen.dataset.calcType : '';
    root.querySelectorAll('[data-calc-panel]').forEach((p) => { p.hidden = p.dataset.calcPanel !== type; });
    const panel = root.querySelector(`[data-calc-panel="${type}"]`);

    let lo = 0, hi = 0, monthly = 0, from = false;
    const lines = [];
    if (panel) {
      panel.querySelectorAll('input:checked').forEach((input) => {
        if (input.hasAttribute('data-calc-none')) return;
        const label = input.closest('label');
        const [a, b] = amountOf(label);
        if (input.hasAttribute('data-calc-monthly')) { monthly += a; lines.push([nameOf(label), word('month', { n: money(a) })]); return; }
        lo += a; hi += b;
        const open = !!label.querySelector('.is-from');
        if (open) from = true;
        lines.push([nameOf(label), open ? word('from', { n: money(a) }) : a === b ? money(a) : word('range', { a: money(a), b: money(b) })]);
      });
      panel.querySelectorAll('[data-calc-count]').forEach((row) => {
        const n = Number(row.querySelector('[data-calc-n]').textContent);
        if (!n) return;
        const [a] = amountOf(row);
        lo += a * n; hi += a * n;
        lines.push([`${nameOf(row)} × ${n}`, money(a * n)]);
      });
    }

    const total = !lo ? '' : from ? word('from', { n: money(lo) }) : lo === hi ? money(lo) : word('range', { a: money(lo), b: money(hi) });
    totalEl.textContent = total || word(type === 'other' ? 'other' : 'empty');
    totalEl.classList.toggle('is-empty', !total);
    monthlyEl.hidden = !monthly;
    monthlyEl.textContent = monthly ? word('month', { n: money(monthly) }) : '';
    linesEl.replaceChildren(...lines.map(([name, price]) => {
      const li = document.createElement('li');
      const n = document.createElement('span'); n.textContent = name;
      const p = document.createElement('span'); p.textContent = price;
      li.append(n, p);
      return li;
    }));
    if (bar) { bar.hidden = !total; barTotal.textContent = total; }

    /* the brief carries the estimate in its budget field */
    const estimate = total ? word('estimate', { n: total + (monthly ? `, ${word('month', { n: money(monthly) })}` : '') }) : '';
    if (budget) budget.value = estimate ? `${estimate} ${lines.map(([name, price]) => `${name}: ${price}`).join('; ')}` : '';

    if (waLink && whatsappNumber()) {
      const message = [word('intro'), ...lines.map(([name, price]) => `${name}: ${price}`), estimate, word('outro')].filter(Boolean).join('\n');
      waLink.href = whatsappUrl(message);
      waLink.target = '_blank';
      waLink.rel = 'noopener';
    }
  }
  update();
}
