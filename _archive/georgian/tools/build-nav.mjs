#!/usr/bin/env node
/* Writes the header and the phone menu into the English pages, from data/navigation.json.
   The block stands between <!-- nav:start --> and <!-- nav:end -->. Never edit it by hand.

     node tools/build-nav.mjs            write the pages, then run node tools/build-ka.mjs for the Georgian ones
     node tools/build-nav.mjs --check    writes nothing; exit code 1 if a page is out of date or a link leads nowhere

   Contacts come from js/config.js. The look is css/brand/header.css, the behaviour js/nav/Navigation.js. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../js/config.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const nav = JSON.parse(read('data/navigation.json'));
const drawn = JSON.parse(read('assets/brand/decor/nav-lines.json'));
const check = process.argv.includes('--check');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ready = (list) => list.filter((x) => x.ready !== false);

function block(page) {
  const up = '../'.repeat(page.file.split('/').length - 1), home = !up;
  const to = (address) => (home && address.startsWith('#') ? address : up + address) || './';
  const own = page.file.replace(/index\.html$/, '');
  const quiet = page.look !== 'butter';
  const logo = `${up}assets/brand/logo/invite-wordmark-temp${{ butter: '', paper: '-ink', night: '-cream' }[page.look]}.svg`;
  const use = (id, cls = '') => `<use href="#iv-${id}"${cls && ` class="${cls}"`}/>`;
  const icon = (cls, box, inner, extra = '') => `<svg class="${cls}" viewBox="${box}"${extra} aria-hidden="true" focusable="false">${inner}</svg>`;
  const current = (item) => (item.id !== page.current ? '' : item.to === own ? ' aria-current="page"' : ' aria-current="true"');

  const brand = (cls, inMenu) => `<a class="${cls}" href="${home ? '#top' : up}" aria-label="${home ? 'INVITÉ Studio, back to top' : 'INVITÉ Studio, home'}"${inMenu ? ' data-menu-link' : ' data-logo'}><img src="${logo}" width="830" height="252" alt=""></a>`;
  const lang = `<div class="iv-lang" role="group" aria-label="Language"><a href="./" hreflang="en" lang="en" aria-label="EN, English" aria-current="true" data-lang="en">EN</a><a href="${up}ka/${own}" hreflang="ka" lang="ka" aria-label="KA, ქართული" data-lang="ka">KA</a></div>`;
  const talk = (extra = '') => `<a class="iv-talk" href="${to(nav.cta.to)}" data-start-project${extra}><span>${nav.cta.label}</span>${icon('iv-talk__go', '0 0 24 24', use('go'))}</a>`;

  const sheet = (item) => {
    const cat = !quiet && item.character;
    return `
          <button class="iv-tab__more" type="button" aria-expanded="false" aria-controls="sheet-${item.id}" aria-label="${esc(item.opens)}">${icon('iv-tab__down', '0 0 20 14', use('down'))}</button>
          <div class="iv-sheet${cat ? ' iv-sheet--cat' : ''}" id="sheet-${item.id}">
            <ul role="list">
${ready(item.menu).map((m) => `              <li><a href="${to(m.to)}"><span>${esc(m.label)}</span></a></li>`).join('\n')}
            </ul>${cat ? `
            <img class="iv-sheet__cat" src="${up}${cat.src}" width="${cat.width}" height="${cat.height}" alt="" loading="lazy" decoding="async">` : ''}
          </div>`;
  };
  const tab = (item, i) => `
        <li class="iv-tab" data-accent="${item.accent}"${item.menu ? ' data-tab' : ''}>
          <a class="iv-tab__link" href="${to(item.to)}"${current(item)}${item.sections ? ` data-sections="${item.sections.join(' ')}"` : ''}><span>${item.label}</span>${icon('iv-tab__line', '0 0 200 14', use(`u${i % 3 + 1}`), ' preserveAspectRatio="none"')}</a>${item.menu ? sheet(item) : ''}
        </li>`;
  const row = (item) => `
      <li data-accent="${item.accent}"><a href="${to(item.to)}"${current(item)} data-menu-link><span>${item.label}</span></a></li>`;
  const insta = config.socials.find((s) => s.label === 'Instagram');

  return `<!-- nav:start. Written by tools/build-nav.mjs from data/navigation.json. Edit those, not this block. -->
<svg class="iv-drawn" width="0" height="0" aria-hidden="true" focusable="false"><defs>${Object.entries(drawn).map(([id, d]) => `<path id="iv-${id}" d="${d}"/>`).join('')}</defs></svg>
<header class="iv-head" data-header data-look="${page.look}">
  <div class="iv-head__in">
    ${brand('iv-head__logo')}
    <nav class="iv-head__nav" aria-label="Primary">
      <ul role="list">${nav.items.map(tab).join('')}
      </ul>
    </nav>
    <div class="iv-head__end">
      ${lang}
      ${talk()}
      <button class="iv-burger" type="button" aria-haspopup="dialog" aria-controls="menu" aria-expanded="false" aria-label="Menu" data-menu-open>${icon('iv-burger__i', '0 0 36 36', use('b1', 'b1') + use('b2', 'b2') + use('b3', 'b3'))}</button>
    </div>
  </div>
</header>

<dialog class="iv-poster" id="menu" aria-label="Menu" data-look="${page.look}">
  <div class="iv-poster__top">
    ${brand('iv-head__logo', true)}
    <div class="iv-head__end">
      ${lang}
      <button class="iv-burger" type="button" aria-label="Close" data-menu-close>${icon('iv-burger__i', '0 0 36 36', use('b1', 'b1') + use('b2', 'b2') + use('b3', 'b3'))}</button>
    </div>
  </div>
  <nav class="iv-poster__nav" aria-label="Menu">
    <ol role="list">${nav.items.map(row).join('')}
    </ol>
  </nav>
  <div class="iv-poster__foot">
    ${talk(' data-menu-link')}
    <ul role="list">
      <li><a href="${to(nav.cta.to)}" data-wa-text="${esc(nav.whatsapp.text)}"><span>${nav.whatsapp.label}</span></a></li>
      <li><a href="${insta.url}" target="_blank" rel="noopener"><span>Instagram</span></a></li>
      <li><a href="mailto:${config.studio.email}"><span>Email</span></a></li>
    </ul>${quiet ? '' : `
    <span class="iv-poster__cat"><img src="${up}assets/brand/characters/te/poses/te-wishing-happy-peek-560.webp" width="560" height="451" alt="" loading="lazy" decoding="async"></span>`}
  </div>
</dialog>
<!-- nav:end -->`;
}

/* every address must be a page of the site, and every #part must be on that page (or be read by its script) */
const READ_BY_SCRIPT = { 'invitations/': ['weddings', 'birthdays', 'corporate'] };
function deadLinks() {
  const bad = [];
  const all = [nav.cta, ...nav.items, ...nav.items.flatMap((i) => ready(i.menu || []))];
  for (const { label, to } of all) {
    const [dir, part] = to.split('#'), file = `${dir}index.html`;
    if (!fs.existsSync(path.join(ROOT, file))) { bad.push(`${label}: no page at ${dir}`); continue; }
    if (part && !read(file).includes(`id="${part}"`) && !(READ_BY_SCRIPT[dir] || []).includes(part)) bad.push(`${label}: no #${part} on ${file}`);
  }
  return bad;
}

const bad = deadLinks();
if (bad.length) { console.error(`links that lead nowhere:\n  ${bad.join('\n  ')}`); process.exit(1); }

const BLOCK = /<!-- nav:start[\s\S]*?<!-- nav:end -->/;
const stale = [];
for (const page of nav.pages) {
  const src = read(page.file);
  if (!BLOCK.test(src)) { console.error(`${page.file}: no nav:start and nav:end`); process.exit(1); }
  const out = src.replace(BLOCK, () => block(page));
  if (out === src) continue;
  stale.push(page.file);
  if (!check) fs.writeFileSync(path.join(ROOT, page.file), out);
}
if (check && stale.length) { console.error(`out of date, run node tools/build-nav.mjs:\n  ${stale.join('\n  ')}`); process.exit(1); }
console.log(check ? 'nav: every page is up to date, every link has a destination' : `nav: ${stale.length} of ${nav.pages.length} pages written`);
