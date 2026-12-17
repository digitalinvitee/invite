#!/usr/bin/env node
/* Prices: one file for both languages.

   Every price on the site lives in data/prices.json. This tool writes them into the pricing section of index.html
   (each price is an element with data-price="group.name"); tools/build-ka.mjs then copies them into the Georgian page
   unchanged, because a price has no Latin letters to translate. So a price is changed in one place:

     1. edit the number in data/prices.json
     2. node tools/apply-prices.mjs        (or --check: change nothing, exit 1 if index.html is out of date)
     3. node tools/build-ka.mjs

   A number is written as "1 290 ₾", a range [6900, 12000] as "6 900-12 000 ₾" (no-break spaces, so a price never
   breaks across two lines). Node 18 or newer, no dependencies. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'data', 'prices.json');
/* every English page that shows prices (the Georgian pages are built from these) */
const PAGES = ['index.html', 'websites/index.html', 'campaigns/index.html', 'invitations/index.html']
  .filter((p) => fs.existsSync(path.join(ROOT, p)));
const CHECK = process.argv.includes('--check');

const NBSP = '&nbsp;';
const group = (n) => {
  if (!Number.isFinite(n) || n < 0) throw new Error(`not a price: ${n}`);
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
};
const format = (v) => (Array.isArray(v) ? `${group(v[0])}-${group(v[1])}` : group(v)) + NBSP + '₾';
const amount = (v) => (Array.isArray(v) ? `${Math.round(v[0])}-${Math.round(v[1])}` : String(Math.round(v)));

const data = JSON.parse(fs.readFileSync(DATA, 'utf8'));
/* English pages also show an approximate price in euro, at the rate in the file, rounded to 5 (to 1 under 100) */
const euro = (v) => { const n = v / data._lari_per_euro; return `≈&nbsp;€${n < 100 ? Math.round(n) : group(Math.round(n / 5) * 5)}`; };
const prices = new Map();
for (const [g, items] of Object.entries(data)) {
  if (g.startsWith('_') || typeof items !== 'object') continue;
  for (const [name, value] of Object.entries(items)) prices.set(`${g}.${name}`, value);
}

const seen = new Set(), unknown = [], changed = [], outputs = new Map();
for (const page of PAGES) {
const src = fs.readFileSync(path.join(ROOT, page), 'utf8');
const before = changed.length;
const euros = src.replace(/(<([a-z][\w-]*)\b[^>]*\bdata-eur="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, tag, key, text, close) => {
  if (!prices.has(key)) { unknown.push(key); return m; }
  const next = euro(prices.get(key));
  if (text !== next) changed.push(`${page} ${key}: ${text || '(empty)'} to ${next}`);
  return open + next + close;
});
const out = euros.replace(/(<([a-z][\w-]*)\b[^>]*\bdata-price="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, tag, key, text, close) => {
  if (!prices.has(key)) { unknown.push(key); return m; }
  seen.add(key);
  const next = format(prices.get(key));
  /* data-amount carries the plain number */
  const amt = amount(prices.get(key));
  const hasAmount = /\sdata-amount="[^"]*"/;
  const nextOpen = hasAmount.test(open) ? open.replace(hasAmount, ` data-amount="${amt}"`) : open.replace(/>$/, ` data-amount="${amt}">`);
  if (text !== next || nextOpen !== open) changed.push(`${page} ${key}: ${text.replace(/&nbsp;/g, ' ') || '(empty)'} to ${next.replace(/&nbsp;/g, ' ')}`);
  return nextOpen + next + close;
});
if (changed.length > before) outputs.set(page, out);
}

/* Prices written inside sentences (descriptions, questions, structured data) are plain text: each must be a price in the file. */
const known = new Set([...prices.values()].flat().map((v) => String(Math.round(v))));
const stray = PAGES.flatMap((page) => {
  const text = (outputs.get(page) || fs.readFileSync(path.join(ROOT, page), 'utf8')).replace(/<!--[\s\S]*?-->/g, '').replace(/&nbsp;|\u00a0/g, '');
  return [...text.matchAll(/(\d[\d,]*(?:–\d+)?)\s*₾/g)].map((m) => m[1].replace(/,/g, '')).filter((n) => !n.split('–').every((x) => known.has(x))).map((n) => `${page}: ${n} ₾`);
});
if (stray.length) console.error(`a sentence names a price that data/prices.json does not have (edit the text and its Georgian version):\n  ${[...new Set(stray)].join('\n  ')}`);
if (stray.length && CHECK) process.exit(1);

const unused = [...prices.keys()].filter((k) => !seen.has(k));
if (unknown.length) console.error(`a page names prices that data/prices.json does not have: ${unknown.join(', ')}`);
if (unused.length) console.warn(`not shown on the page (fine if intended): ${unused.join(', ')}`);
if (unknown.length) process.exit(1);

if (CHECK) {
  if (changed.length) { console.error(`pages are out of date with data/prices.json:\n  ${changed.join('\n  ')}\nRun: node tools/apply-prices.mjs`); process.exit(1); }
  console.log(`prices: ${seen.size} in ${PAGES.length} pages, all match data/prices.json`);
} else {
  for (const [page, out] of outputs) fs.writeFileSync(path.join(ROOT, page), out);
  console.log(changed.length ? `prices: updated ${changed.length}\n  ${changed.join('\n  ')}\nNow run: node tools/build-ka.mjs` : `prices: ${seen.size} in ${PAGES.length} pages, nothing to change`);
}
