#!/usr/bin/env node
/* Prices: one file for the whole site.

   Packages, prices, extras and terms live in data/prices.json, in euro. This tool writes them into the pages:

     <!-- pricing:home start --> … end      the tabs on the homepage
     <!-- pricing:invitations start --> …   the packages on a service page (campaigns and websites the same way)
     <!-- pricing:extras start --> …        the extras in the order window of the invitations
     <!-- pricing:form start --> …          the package list in the contact form
     data-price="invitations.signature"     any single price. "invitations.start" is the "From €30" of a service.
                                            data-lower writes "from €120" for the middle of a sentence
     titles, descriptions, structured data  "from €30" in the head, every Offer, and the questions (copied from the page)

     1. edit data/prices.json
     2. node tools/apply-prices.mjs         (--check: change nothing, exit 1 if a page is out of date)

   It refuses prices that are not round, a sentence that names a price the file does not have, and any other currency.
   Node 18 or newer, no dependencies. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const stop = (what, list) => { if (list.length) { console.error(`${what}:\n  ${[...new Set(list)].join('\n  ')}`); process.exit(1); } };

const data = JSON.parse(read('data/prices.json'));
const services = data.services;
const PAGES = ['index.html', ...services.map((s) => `${s.page}index.html`), 'dev/design-system/index.html'].filter((p) => fs.existsSync(path.join(ROOT, p)));
/* the studio's other pages have no prices; client projects and demos (work/, christmas-tale/) are not touched */
const CLEAN = [...PAGES, '404.html', 'privacy/index.html', 'legal/index.html'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const say = (p, lower) => `${p.from ? (lower ? 'from ' : 'From ') : ''}€${num(p.price)}${p.per ? `/${p.per}` : ''}`;
const startOf = (s) => ({ ...s.packages.find((p) => p.id === s.start), from: true });

const prices = new Map(), odd = [];
for (const s of services) {
  prices.set(`${s.id}.start`, startOf(s));
  for (const p of [...s.packages, ...s.extras]) {
    if (!Number.isInteger(p.price) || p.price <= 0 || p.price % 5) odd.push(`${s.id}.${p.id}: ${p.price}`);
    prices.set(`${s.id}.${p.id}`, p);
  }
}
stop('prices are whole, round numbers (the rule is at the top of data/prices.json)', odd);

/* ── what a visitor's message says ── */
const message = (s, p) => `Hello INVITÉ!\n\n${s.ask}\n\nPackage: ${p.name}\nPrice: ${say(p)}\n\nCould you please tell me about availability and the next steps?`;
const attr = (text) => esc(text).replace(/\n/g, '&#10;');

/* ── the parts ── */
const cost = (key, p) => `<span class="price" data-price="${key}" data-amount="${p.price}"${p.from ? ' data-from' : ''}>${p.from ? '<small>From</small> ' : ''}€${num(p.price)}${p.per ? `<small>/${p.per}</small>` : ''}</span>`;
const time = (p) => (p.time ? `Ready in ${p.time}` : 'Timeline in your offer');
const tag = (p) => (p.recommended ? '<span class="pr-tag">Recommended</span>' : '');

const homePlan = (s, p) => `              <li class="pr-plan" data-plan="${p.id}">
                <h4>${esc(p.name)}${tag(p)}</h4>
                <p class="pr-plan__price">${cost(`${s.id}.${p.id}`, p)}</p>
                <p class="pr-plan__time">${time(p)}</p>
                <p class="pr-plan__short">${esc(p.short)}</p>
                <a class="iv-btn iv-btn--small" href="#contact" data-package="${s.id}.${p.id}"><span>Choose ${esc(p.name)}</span></a>
              </li>`;
const home = () => `        <div class="pr-tabs" role="tablist" aria-label="Prices by service" data-ptabs hidden>
${services.map((s, i) => `          <button type="button" role="tab" id="ptab-${s.id}" aria-controls="prices-${s.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''} data-tone="${s.id}">${esc(s.tab)}</button>`).join('\n')}
        </div>
${services.map((s) => `        <div class="pr-panel" id="prices-${s.id}" role="tabpanel" aria-labelledby="ptab-${s.id}" data-ptab data-tone="${s.id}">
          <h3 class="pr-panel__name">${esc(s.name)}</h3>
          <ul class="pr-plans" role="list">
${s.packages.map((p) => homePlan(s, p)).join('\n')}
          </ul>
          <p class="pr-panel__more"><a class="iv-more" href="${s.page}#prices">Everything included, extras and terms</a></p>
        </div>`).join('\n')}`;

/* on a service page the button writes to WhatsApp; on the invitations page it opens the order window; without scripts it opens the form */
const go = (s, p) => `<a class="iv-btn iv-btn--small" href="../?service=${s.form.toLowerCase()}&amp;package=${p.id}#contact" ${s.id === 'invitations' ? `data-order-plan="${p.id}"` : `data-wa-text="${attr(message(s, p))}"`}><span>Choose ${esc(p.name)}</span></a>`;
const plans = (s) => `      <ul class="pr-plans${s.packages.some((p) => p.use) ? '' : ' pr-plans--short'}" role="list">
${s.packages.map((p) => `        <li class="pr-plan" data-plan="${p.id}">
          <h3>${esc(p.name)}${tag(p)}</h3>
${p.use ? `          <p class="pr-plan__use">${esc(p.use)}</p>\n` : ''}          <p class="pr-plan__price">${cost(`${s.id}.${p.id}`, p)}</p>
          <p class="pr-plan__time">${time(p)}</p>
          <div><ul role="list">${p.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${p.note ? `<p class="pr-plan__note">${esc(p.note)}</p>` : ''}</div>
          ${go(s, p)}
        </li>`).join('\n')}
      </ul>
      <div class="pr-more">
        <div class="pr-extras"><h3>Extras</h3><dl>${s.extras.map((x) => `<div><dt>${esc(x.name)}${x.note ? ` <small>${esc(x.note)}</small>` : ''}</dt><dd>${cost(`${s.id}.${x.id}`, x)}</dd></div>`).join('')}</dl></div>
        <div class="pr-terms">${s.terms.map((x) => `<div><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join('')}</div>
      </div>`;
const orderExtras = () => { const s = services.find((x) => x.id === 'invitations'); return `      <div class="iv-choice">${s.extras.map((x) => `<label><input type="checkbox" name="extra" value="${x.id}" data-say="${esc(x.name)}"><span>${esc(x.name)}, <span class="price" data-price="${s.id}.${x.id}" data-lower data-amount="${x.price}"${x.from ? ' data-from' : ''}>${say(x, true)}</span></span></label>`).join('')}</div>`; };
const formList = () => `              <select class="iv-input" id="p-package" name="budget">
                <option value="">Not sure yet</option>
${services.map((s) => `                <optgroup label="${esc(s.name)}" data-service="${s.form}">${s.packages.map((p) => `<option value="${esc(`${p.name}, ${say(p, true)}`)}" data-id="${s.id}.${p.id}" data-wa-text="${attr(message(s, p))}">${esc(p.name)}, ${say(p, true)}</option>`).join('')}</optgroup>`).join('\n')}
              </select>`;

/* ── structured data ── */
const offer = (s, p) => { const base = { '@type': 'Offer', name: p.name, url: `https://invitee.ge/${s.page}#prices` }; return p.from ? { ...base, priceSpecification: { '@type': 'PriceSpecification', minPrice: p.price, priceCurrency: data.currency } } : { ...base, price: String(p.price), priceCurrency: data.currency }; };
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
function structured(json, page, src) {
  const d = JSON.parse(json), s = services.find((x) => page === `${x.page}index.html`);
  if (d['@type'] === 'Service' && s) d.offers = s.packages.map((p) => offer(s, p));
  if (d.makesOffer) {
    d.makesOffer = d.makesOffer.map((o) => { const x = services.find((y) => o.url.endsWith(`/${y.page}`)); return { ...o, priceSpecification: { '@type': 'PriceSpecification', minPrice: startOf(x).price, priceCurrency: data.currency } }; });
    d.priceRange = `From €${num(Math.min(...services.map((x) => startOf(x).price)))}`;
  }
  if (d['@type'] === 'FAQPage') {
    const faq = src.slice(src.indexOf('id="faq"'));
    d.mainEntity = [...faq.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((m) => ({ '@type': 'Question', name: plain(m[1]), acceptedAnswer: { '@type': 'Answer', text: plain(m[2]) } }));
  }
  return JSON.stringify(d, null, 2);
}

/* ── write ── */
const changed = [], unknown = [], missing = [];
const outputs = new Map(), seen = new Set();
for (const page of PAGES) {
  const src = read(page), s = services.find((x) => page === `${x.page}index.html`);
  let out = src;
  const part = (name, make) => {
    const re = new RegExp(`(<!-- pricing:${name} start[^\\n]*-->\\n)[\\s\\S]*?(\\n *<!-- pricing:${name} end -->)`);
    if (!re.test(out)) { missing.push(`${page}: pricing:${name}`); return; }
    out = out.replace(re, (m, a, b) => a + make() + b);
  };
  if (page === 'index.html') { part('home', home); part('form', formList); }
  if (s) part(s.id, () => plans(s));
  if (s?.id === 'invitations') part('extras', orderExtras);
  out = out.replace(/<([a-z][\w-]*)\b([^>]*\bdata-price="([^"]+)"[^>]*)>([^<]*)<\/\1>/g, (m, el, attrs, key) => {
    const p = prices.get(key);
    if (!p) { unknown.push(`${page}: ${key}`); return m; }
    seen.add(key);
    const kept = attrs.replace(/\s+data-(?:amount="[^"]*"|from\b)/g, '');
    return `<${el}${kept} data-amount="${p.price}"${p.from ? ' data-from' : ''}>${say(p, /\bdata-lower\b/.test(attrs))}</${el}>`;
  });
  if (s) {
    const start = `from €${num(startOf(s).price)}`;
    out = out.replace(/<title>[^<]*<\/title>|<meta [^>]*>|"description": "[^"]*"/g, (m) => m.replace(/from €[\d,]+/g, start));
  }
  out = out.replace(/(<script type="application\/ld\+json">\n)([\s\S]*?)(\n<\/script>)/g, (m, a, json, b) => a + structured(json, page, out) + b);
  for (const m of out.matchAll(/data-price="([^"]+)"/g)) { if (prices.has(m[1])) seen.add(m[1]); else unknown.push(`${page}: ${m[1]}`); }
  if (out !== src) { changed.push(page); outputs.set(page, out); }
}
stop('a page has lost its place for prices', missing);
stop('a page names a price that data/prices.json does not have', unknown);

/* ── nothing else on the site speaks of money ── */
const known = new Set([...prices.values()].map((p) => String(p.price)));
const wrong = CLEAN.flatMap((page) => {
  const text = (outputs.get(page) || read(page)).replace(/<!--[\s\S]*?-->/g, '').replace(/(\d),(?=\d{3})/g, '$1');
  return [...[...text.matchAll(/€\s*(\d+(?:\.\d+)?)/g)].filter((m) => !known.has(m[1])).map((m) => `${page}: €${m[1]} is not in data/prices.json`),
    ...[...text.matchAll(/₾|\bGEL\b|\bUSD\b|\blari\b|\$\s?\d|≈|data-eur/gi)].map((m) => `${page}: “${m[0]}”`)];
});
stop('only the euro prices of data/prices.json may stand on the site', wrong);

const unused = [...prices.keys()].filter((k) => !seen.has(k));
if (unused.length) console.warn(`not shown on a page: ${unused.join(', ')}`);
if (CHECK) stop('out of date with data/prices.json, run node tools/apply-prices.mjs', changed);
else for (const [page, out] of outputs) fs.writeFileSync(path.join(ROOT, page), out);
console.log(CHECK || !changed.length ? `prices: ${seen.size} in ${PAGES.length} pages, all match data/prices.json` : `prices: updated ${changed.join(', ')}`);
