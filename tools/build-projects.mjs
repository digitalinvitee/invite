#!/usr/bin/env node
/* The projects of the studio, from _data/projects.json.

     node tools/build-projects.mjs            writes the campaigns and six covers into index.html and the collection into invitations/index.html
     node tools/build-projects.mjs --check    writes nothing; exit code 1 if a page is out of date, a project is incomplete,
                                              or a hidden or archived project can still be seen anywhere on the public site

   The parts it writes stand between <!-- projects:… start --> and <!-- projects:… end -->. Never edit them by hand.
   Website projects have no list on the site yet: the portfolio gets one when the first project is public.
   Fields and rules: docs/brand/PROJECTS.md. No dependencies, Node 18 or newer. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const there = (f) => fs.existsSync(path.join(ROOT, f));
const check = process.argv.includes('--check');
const data = JSON.parse(read('_data/projects.json'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const shown = data.projects.filter((p) => p.visibility === 'public');
const away = data.projects.filter((p) => p.visibility !== 'public');
const stop = (title, list) => { if (list.length) { console.error(`${title}:\n  ${list.join('\n  ')}`); process.exit(1); } };

/* ── every record is complete and every public file is there ── */
const NEEDED = ['id', 'category', 'kind', 'title', 'description', 'visualStyle', 'industry', 'desktopPreview', 'mobilePreview', 'videoPreview', 'liveUrl', 'caseStudyUrl', 'featured', 'visibility', 'status', 'order'];
const wrong = [], ids = new Set();
for (const p of data.projects) {
  const say = (s) => wrong.push(`${p.id || '(no id)'}: ${s}`);
  NEEDED.filter((k) => !(k in p)).forEach((k) => say(`the field ${k} is missing`));
  if (ids.has(p.id)) say('this id is used twice'); ids.add(p.id);
  if (!data.kinds[p.category]) say(`unknown category ${p.category}`); else if (!data.kinds[p.category][p.kind]) say(`unknown kind ${p.kind}`);
  if (!data.visibility[p.visibility]) say(`unknown visibility ${p.visibility}`);
  if (!data.status[p.status]) say(`unknown status ${p.status}`);
  if (!p.description?.en) say('no English description');
  if (p.catalogue) {
    const c = p.catalogue, has = data.catalogue;
    for (const k of ['for', 'style', 'color', 'features']) (c[k] || [say(`catalogue.${k} is missing`)] && []).forEach((v) => { if (!has[k][v]) say(`unknown ${k} ${v}`); });
    if (!has.package[c.package]) say(`unknown package ${c.package}`);
    if (!has.availability[c.availability]) say(`unknown availability ${c.availability}`);
    if ((c.languages > 1) !== c.features.includes('languages')) say('languages and the feature "languages" do not agree');
  }
  if (p.visibility !== 'public') continue;
  const files = [p.desktopPreview, p.mobilePreview, p.videoPreview, ...(p.catalogue ? [...['cover', 'opened'].flatMap((k) => ['360', '720'].map((w) => `${p.catalogue[k]}-${w}.webp`)), p.catalogue.inside.src, p.catalogue.video] : []), ...(p.home ? ['1600', '2400'].map((w) => `${p.home.wide}-${w}.webp`).concat(['720', '900'].map((w) => `${p.home.phone}-${w}.webp`)) : [])].filter(Boolean);
  files.forEach((f) => { if (!there(f)) say(`no file at ${f}`); else if (f.startsWith('_')) say(`${f} is not published`); });
  if (p.caseStudyUrl && !there(`${p.caseStudyUrl}index.html`)) say(`no page at ${p.caseStudyUrl}`);
  if (p.liveUrl && !/^https:\/\//.test(p.liveUrl) && !there(`${p.liveUrl}index.html`)) say(`no page at ${p.liveUrl}`);
}
stop('_data/projects.json has mistakes', wrong);

/* ── the campaigns on the homepage ── */
function campaigns() {
  const list = shown.filter((p) => p.category === 'campaign' && p.featured && p.home).sort((a, b) => a.order - b.order);
  /* the first one is wide, the one beside it nearly square; on a phone both are square */
  const pic = (p, i) => {
    const set = (from, sizes) => sizes.map((w) => `${from}-${w}.webp ${w}w`).join(', ');
    const img = (from, sizes, w, h, at) => `<img src="${from}-${sizes[0]}.webp" srcset="${set(from, sizes)}" sizes="${at}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(p.home.alt)}">`;
    return i ? img(p.home.phone, [720, 900], 900, 900, '(min-width: 48.01em) 38vw, 92vw')
      : `<picture><source media="(max-width: 48em)" srcset="${set(p.home.phone, [720, 900])}" sizes="92vw">${img(p.home.wide, [1600, 2400], 2400, 1350, '66vw')}</picture>`;
  };
  return `      <ul class="two" role="list">
${list.map((p, i) => `        <li><a href="${p.caseStudyUrl || p.liveUrl}"><span class="iv-cut" style="display:block">${pic(p, i)}</span><span class="two__name"><h3>${esc(p.title)}</h3><span>${esc(p.home.line)}</span></span></a></li>`).join('\n')}
      </ul>`;
}

/* ── six covers on the homepage: the first of the collection, each opening its own preview ── */
function covers() {
  const six = shown.filter((p) => p.catalogue).sort((a, b) => a.catalogue.order - b.catalogue.order).slice(0, 6);
  return `      <ul class="wall__pics" role="list" aria-label="Six invitations from the collection">
${six.map(({ id, catalogue: c }) => `        <li><a href="invitations/?design=${id}" aria-label="Preview ${esc(c.name)}, ${esc(c.occasion.toLowerCase())}"><img src="${c.cover}-360.webp" srcset="${c.cover}-360.webp 360w, ${c.cover}-720.webp 720w" sizes="(min-width: 60.01em) 16vw, 42vw" width="360" height="640" loading="lazy" decoding="async" alt="${esc(c.coverAlt)}"></a></li>`).join('\n')}
      </ul>`;
}

/* ── the collection on the invitations page: the filters, the designs, and the same facts for js/invitations/ ── */
const PRICE = Object.fromEntries(JSON.parse(read('data/prices.json')).services.find((s) => s.id === 'invitations').packages.map((p) => [p.id, p]));
const list = shown.filter((p) => p.catalogue).sort((a, b) => a.catalogue.order - b.catalogue.order);
const live = (p) => (/^https:/.test(p.liveUrl) ? p.liveUrl : `../${p.liveUrl}`);
const words = (k, ids) => ids.map((v) => [].concat(data.catalogue[k][v])[0]);
const GO = '<svg class="iv-btn__go" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#iv-go"/></svg>';
const HEART = '<svg viewBox="0 0 48 44" aria-hidden="true" focusable="false"><path d="M24.4 40.6C17 35.2 4.6 27 4.2 15.8C4 8.4 9.6 3.8 15 4.1C19.6 4.4 22.6 7.6 24.2 11.6C26 7.2 29.6 3.7 34.4 3.9C40.6 4.2 44.6 9.2 43.9 16.2C42.9 27.2 31.4 34.8 24.4 40.6Z"/></svg>';

function filters() {
  const all = data.catalogue, used = (k) => Object.keys(all[k]).filter((v) => list.some((p) => p.catalogue[k].includes(v)));
  const chip = (k, v, label, extra = '') => `<button type="button" class="ct-chip" data-group="${k}" data-value="${v}" aria-pressed="false">${extra}<span>${esc(label)}</span></button>`;
  const group = (k, title) => `          <fieldset class="ct-group ct-group--${k}"><legend>${title}</legend><div>${used(k).map((v) => (k === 'color' ? chip(k, v, all.color[v][0], `<i style="background:${all.color[v][1]}"></i>`) : chip(k, v, all[k][v]))).join('')}</div></fieldset>`;
  const occasions = ['', ...used('for')].map((v) => chip('for', v, v ? all.for[v] : 'All')).join('');
  return { bar: `        <div class="ct-for" role="group" aria-label="Occasion">${occasions}</div>`,
    sheet: `          <fieldset class="ct-group ct-group--for"><legend>Occasion</legend><div>${occasions}</div></fieldset>\n${group('style', 'Style')}\n${group('color', 'Colour')}\n${group('features', 'What’s inside')}` };
}

function catalogue() {
  return list.map((p) => {
    const c = p.catalogue, name = esc(c.name), cost = PRICE[c.package];
    const price = `<span class="price" data-price="invitations.${c.package}" data-amount="${cost.price}"${cost.from ? ' data-from' : ''}>${cost.from ? 'From ' : ''}€${cost.price}</span>`;
    return `        <li class="ct-item" data-id="${p.id}">
          <a class="ct-pic" href="${live(p)}" target="_blank" rel="noopener" data-open aria-label="Preview ${name}"><img src="../${c.cover}-360.webp" srcset="../${c.cover}-360.webp 360w, ../${c.cover}-720.webp 720w" sizes="(min-width: 80em) 312px, (min-width: 56em) 30vw, 46vw" width="360" height="640" alt="${esc(c.coverAlt)}" loading="lazy" decoding="async"></a>
          <button type="button" class="ct-heart" aria-pressed="false" aria-label="Save ${name} to favourites">${HEART}</button>
          <h3 class="ct-name">${name}</h3>
          <p class="ct-kind">${esc(c.occasion)}, ${words('style', c.style.slice(0, 1))[0].toLowerCase()}${p.status === 'concept' ? ' <span class="ct-tag">Concept</span>' : ''}</p>
          <p class="ct-price">${price}</p>
          <p class="ct-acts"><a class="iv-more" href="${live(p)}" target="_blank" rel="noopener" data-open aria-label="Preview ${name}"><span>Preview</span></a><a class="iv-more" href="../?service=invitation#contact" data-order aria-label="${c.availability === 'design' ? 'Choose this design' : 'Ask for one like this'}, ${name}"><span>${c.availability === 'design' ? 'Choose this design' : 'Ask for one like this'}</span></a></p>
        </li>`;
  }).join('\n');
}

/* only what the page needs. Status and industry stay in the file */
function facts() {
  const out = Object.fromEntries(list.map((p) => {
    const c = p.catalogue;
    return [p.id, { name: c.name, occasion: c.occasion, for: c.for, style: c.style, color: c.color, features: c.features, languages: c.languages, package: c.package, again: c.availability === 'design', concept: p.status === 'concept' || undefined, text: p.description.en, cover: c.cover, coverAlt: c.coverAlt, opened: c.opened, openedAlt: c.openedAlt, inside: c.inside, video: c.video || undefined, live: live(p), story: p.caseStudyUrl ? `../${p.caseStudyUrl}` : undefined }];
  }));
  return `      <script type="application/json" id="ct-data">${JSON.stringify({ words: { style: data.catalogue.style, features: data.catalogue.features }, items: out }).replace(/</g, '\\u003c')}</script>`;
}

const stale = [], pages = new Map();   // a page can have several parts: each is written into the result of the one before
for (const [file, name, make] of [['index.html', 'campaigns', campaigns], ['index.html', 'covers', covers], ['invitations/index.html', 'filters', () => filters().bar], ['invitations/index.html', 'sheet', () => filters().sheet], ['invitations/index.html', 'catalogue', catalogue], ['invitations/index.html', 'facts', facts]]) {
  const src = pages.get(file) || read(file), part = new RegExp(`(<!-- projects:${name} start[^\\n]*-->\\n)[\\s\\S]*?(\\n *<!-- projects:${name} end -->)`);
  if (!part.test(src)) stop('a page has lost its place for projects', [`${file}: projects:${name}`]);
  const out = src.replace(part, (m, a, b) => a + make() + b);
  pages.set(file, out);
}
for (const [file, out] of pages) {
  if (out === read(file)) continue;
  stale.push(file);
  if (!check) fs.writeFileSync(path.join(ROOT, file), out);
}
if (check) stop('out of date, run node tools/build-projects.mjs', stale);

/* ── nothing hidden or archived is left on the public site: names, addresses, pictures ── */
const OFF = new Set(['.git', '.claude', '_archive', '_data', 'node_modules', 'docs', 'tools', 'server', 'vendor', 'assets']);
function* walk(dir = '') {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const f = path.posix.join(dir, e.name);
    if (e.isDirectory()) { if (dir || !OFF.has(e.name)) yield* walk(f); } else if (/\.(html|js|css|json|xml|webmanifest|txt)$/.test(e.name)) yield f;
  }
}
const left = [];
const marks = away.map((p) => {
  const name = p.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const live = (p.liveUrl || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  return { id: p.id, own: `work/${p.id}/index.html`, test: new RegExp([`\\b${name}\\b`, live && live.replace(/[.]/g, '\\.'), `(?:work|home|websites|video)/${p.id}\\b`].filter(Boolean).join('|')) };
});
for (const f of walk()) {
  const text = read(f).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const m of marks) { const hit = text.match(m.test); if (hit) left.push(`${m.id}: "${hit[0]}" in ${f}`); }
}
stop('hidden or archived projects can still be seen', left);
away.forEach((p) => { if (there(`assets/img/work/${p.id}`)) left.push(`assets/img/work/${p.id}/ belongs in _archive/`); });
stop('files of archived projects are still published', left);

const count = (c) => shown.filter((p) => p.category === c).length;
console.log(`projects: ${count('campaign')} campaigns, ${count('invitation')} invitations, ${count('website')} websites public; ${away.length} hidden or archived${check ? ', nothing of them on the site' : `; ${stale.length} pages written`}`);
