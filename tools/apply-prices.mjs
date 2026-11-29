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
const PAGE = path.join(ROOT, 'index.html');
const CHECK = process.argv.includes('--check');

const NBSP = '&nbsp;';
const group = (n) => {
  if (!Number.isFinite(n) || n < 0) throw new Error(`not a price: ${n}`);
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
};
const format = (v) => (Array.isArray(v) ? `${group(v[0])}-${group(v[1])}` : group(v)) + NBSP + '₾';
const amount = (v) => (Array.isArray(v) ? `${Math.round(v[0])}-${Math.round(v[1])}` : String(Math.round(v)));

const data = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const prices = new Map();
for (const [g, items] of Object.entries(data)) {
  if (g.startsWith('_') || typeof items !== 'object') continue;
  for (const [name, value] of Object.entries(items)) prices.set(`${g}.${name}`, value);
}

const src = fs.readFileSync(PAGE, 'utf8');
const seen = new Set(), unknown = [], changed = [];
const out = src.replace(/(<([a-z][\w-]*)\b[^>]*\bdata-price="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, tag, key, text, close) => {
  if (!prices.has(key)) { unknown.push(key); return m; }
  seen.add(key);
  const next = format(prices.get(key));
  /* data-amount carries the plain number for the price calculator (js/home/PriceCalculator.js) */
  const amt = amount(prices.get(key));
  const hasAmount = /\sdata-amount="[^"]*"/;
  const nextOpen = hasAmount.test(open) ? open.replace(hasAmount, ` data-amount="${amt}"`) : open.replace(/>$/, ` data-amount="${amt}">`);
  if (text !== next || nextOpen !== open) changed.push(`${key}: ${text.replace(/&nbsp;/g, ' ') || '(empty)'} to ${next.replace(/&nbsp;/g, ' ')}`);
  return nextOpen + next + close;
});

const unused = [...prices.keys()].filter((k) => !seen.has(k));
if (unknown.length) console.error(`index.html names prices that data/prices.json does not have: ${unknown.join(', ')}`);
if (unused.length) console.warn(`not shown on the page (fine if intended): ${unused.join(', ')}`);
if (unknown.length) process.exit(1);

if (CHECK) {
  if (changed.length) { console.error(`index.html is out of date with data/prices.json:\n  ${changed.join('\n  ')}\nRun: node tools/apply-prices.mjs`); process.exit(1); }
  console.log(`prices: ${seen.size} in index.html, all match data/prices.json`);
} else {
  if (changed.length) fs.writeFileSync(PAGE, out);
  console.log(changed.length ? `prices: updated ${changed.length}\n  ${changed.join('\n  ')}\nNow run: node tools/build-ka.mjs` : `prices: ${seen.size} in index.html, nothing to change`);
}
