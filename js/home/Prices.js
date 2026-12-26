/* The price folder on the homepage: three tabs. Without scripts all three lists stand open, one after another.
   A list opens by its address too: #prices-invitations, #prices-campaigns, #prices-websites. The words and the prices
   are written into the page by tools/apply-prices.mjs. What "Choose Signature" does is in js/contact/ContactForm.js. */

import { $, $$, tablist } from '../core/dom.js?v=2612221821';

const OLD = { inv: 'invitations', cam: 'campaigns', web: 'websites' };   // addresses shared before 26 December 2026

export function initPrices() {
  const box = $('[data-prices]');
  if (!box) return;
  const list = $('[data-ptabs]', box), tabs = $$('[role="tab"]', list), panels = $$('[data-ptab]', box);
  const select = tablist(tabs, (i) => panels.forEach((p, n) => {
    p.classList.toggle('is-new', n === i && p.hidden);
    p.hidden = n !== i;
  }));
  list.hidden = false;
  box.classList.add('has-tabs');
  panels.forEach((p, n) => { p.hidden = n > 0; });
  const fromHash = (jump) => {
    const m = /^#prices-(\w+)$/.exec(location.hash), i = m ? panels.findIndex((p) => p.id === `prices-${OLD[m[1]] || m[1]}`) : -1;
    if (i < 0) return;
    select(i);
    if (jump) $('#prices').scrollIntoView();
  };
  window.addEventListener('hashchange', () => fromHash(true));
  fromHash(!!location.hash);
}
