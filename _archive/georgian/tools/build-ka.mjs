#!/usr/bin/env node
/* Georgian version of the site, built from the English pages.

   The English pages are the source of truth and are never changed by this tool. For every page it
   finds the pieces of text (headings, paragraphs, buttons, labels, alt text, meta descriptions,
   structured data), looks each one up in i18n/ka/*.json (English text → Georgian text) and writes the
   Georgian page under ka/ with the same structure: index.html → ka/index.html, privacy/ → ka/privacy/ …
   It also sets the language, canonical address and links, and points every file path (styles, scripts,
   images) at the shared files in the site root.

   Usage (from the project folder; Node 18 or newer, no dependencies):
     node tools/build-ka.mjs             write ka/ (stops and lists what is missing if a text has no Georgian yet)
     node tools/build-ka.mjs --check     the same checks, writes nothing (exit code 1 if anything is missing or wrong)
     node tools/build-ka.mjs --extract   add every new English text to i18n/ka/*.json with an empty value to fill in
     node tools/build-ka.mjs --report    counts per page, unused entries (--unused lists them, --prune deletes them)

   Dictionary files: i18n/ka/common.json (texts used on more than one page) and one file per page
   (home, privacy, legal, casa-gelso, jetour, nexora, savane). Each is { "English text": "Georgian text" }.
   - Inline tags are written without attributes: "Where ideas become <em>experiences</em>" →
     "სადაც იდეები <em>გამოცდილებად</em> იქცევა". The tags must match the English text one to one
     (same tags, same order); the tool puts the original attributes back.
   - "=" means "the same in Georgian" (brand names, product names).
   - Text without Latin letters (numbers, arrows) is never looked up.
   After editing English copy, run --extract to see what is new, translate it, then build again. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, walk, attr, applyEdits } from './lib/html.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://invitee.ge';
const OUT = 'ka';
const DICT_DIR = path.join(ROOT, 'i18n', OUT);

const PAGES = [
  { src: 'index.html', dict: 'home' },
  { src: 'privacy/index.html', dict: 'privacy' },
  { src: 'legal/index.html', dict: 'legal' },
  { src: 'work/casa-gelso/index.html', dict: 'casa-gelso' },
  { src: 'work/jetour/index.html', dict: 'jetour' },
  { src: 'work/nexora/index.html', dict: 'nexora' },
  { src: 'websites/index.html', dict: 'websites' },
  { src: 'campaigns/index.html', dict: 'campaigns' },
  { src: 'invitations/index.html', dict: 'invitations' }
];
/* Pages that exist in both languages (their relative links keep working inside ka/). */
const PAGE_TARGETS = new Set(PAGES.map((p) => p.src.replace(/(^|\/)index\.html$/, '').replace(/\/$/, '')));

const args = new Set(process.argv.slice(2));
const MODE = args.has('--extract') ? 'extract' : args.has('--check') ? 'check' : args.has('--report') ? 'report' : 'build';

/* ── What counts as text ─────────────────────────────────────────────────── */
const INLINE = new Set('a abbr b bdi bdo br cite code data dfn em i kbd mark q s samp small span strong sub sup time u var wbr input img'.split(' '));
const WRAPPERS = new Set('a b em i span strong small mark'.split(' '));      // a lone wrapper around the text is left out of the key
const SKIP = new Set(['script', 'style', 'svg', 'template']);
const TEXT_ATTRS = new Set(['alt', 'aria-label', 'placeholder', 'data-step-name', 'data-wa-text']);
const META_TEXT = new Set(['description', 'og:title', 'og:description', 'og:image:alt', 'twitter:title', 'twitter:description', 'twitter:image:alt']);
const LD_KEYS = new Set(['description', 'headline', 'alternativeHeadline', 'abstract', 'caption', 'name', 'text', 'slogan', 'serviceType']);
const LD_KEEP = /^(https?:|mailto:|tel:|\+?\d[\d\s()-]{5,}$|\d{4}(-\d\d)?(-\d\d)?$)/;
const hasLatin = (s) => /[A-Za-zÀ-ɏ]/.test(s.replace(/<[^>]*>/g, '').replace(/&[#\w]+;/g, ''));
const ws = (s) => s.replace(/\s+/g, ' ').trim();

function blank(src, c) { return c.type === 'text' ? !/\S/.test(src.slice(c.start, c.end)) : false; }
function inlineOnly(el) {
  for (const c of el.children) {
    if (c.type) continue;
    if (SKIP.has(c.name) || !INLINE.has(c.name) || !inlineOnly(c)) return false;
  }
  return true;
}
function latinText(src, el) {
  for (const c of el.children) {
    if (c.type === 'text') { if (hasLatin(src.slice(c.start, c.end))) return true; }
    else if (!c.type && !SKIP.has(c.name) && latinText(src, c)) return true;
  }
  return false;
}
function descend(src, el) {
  for (;;) {
    const kids = el.children.filter((c) => c.type !== 'comment' && !blank(src, c) && c.name !== 'input');
    if (kids.length === 1 && !kids[0].type && WRAPPERS.has(kids[0].name) && kids[0].name !== el.name) el = kids[0]; else return el;
  }
}
const OPEN_TAG = /<(\/?)([a-zA-Z][\w:-]*)(?:\s[^>]*)?(\/?)>/g;
function normalize(raw) {
  return ws(raw.replace(/<!--[\s\S]*?-->/g, '').replace(OPEN_TAG, (m, close, name) => `<${close}${name.toLowerCase()}>`));
}
function openTagsOf(src, el) {
  const tags = [];
  for (const n of walk(el)) if (n !== el && !n.type && n.name) tags.push({ name: n.name, text: src.slice(n.start, n.openEnd), start: n.start, end: n.openEnd });
  return tags;
}

function findUnits(src) {
  const root = parse(src);
  const units = [], orphans = [];
  const textUnit = (el) => {
    const raw = src.slice(el.innerStart, el.innerEnd);
    return { kind: 'text', start: el.innerStart, end: el.innerEnd, raw, key: normalize(raw), tags: openTagsOf(src, el), where: el.name, el };
  };
  (function visit(el) {
    if (SKIP.has(el.name)) return;
    if (el.name === 'title') { units.push(textUnit(el)); return; }
    if (el.name !== '#root' && inlineOnly(el)) {
      if (latinText(src, el)) units.push(textUnit(descend(src, el)));
      return;
    }
    for (const c of el.children) {
      if (c.type === 'text') { const t = src.slice(c.start, c.end); if (hasLatin(t)) orphans.push(ws(t).slice(0, 80) + `  (in <${el.name}>)`); }
      else if (!c.type) visit(c);
    }
  })(root);

  for (const el of walk(root)) {
    if (el.name === 'script' && (attrValue(el, 'type') || '') === 'application/ld+json') {
      const data = JSON.parse(src.slice(el.innerStart, el.innerEnd));
      forLd(data, (key, value) => { units.push({ kind: 'ld', key: ws(value), where: `ld:${key}`, el, data }); return value; });
    }
    if (!el.attrs || SKIP.has(el.name)) continue;
    for (const a of el.attrs) {
      if (!a.hasValue || !hasLatin(a.value)) continue;
      let take = TEXT_ATTRS.has(a.name);
      if (el.name === 'meta' && a.name === 'content') {
        const id = (attr(el, 'name') || attr(el, 'property') || {}).value;
        take = META_TEXT.has(id);
      }
      if (take) units.push({ kind: 'attr', start: a.start, end: a.end, raw: a.value, key: ws(a.value), where: `${el.name}[${a.name}]` });
    }
  }
  return { root, units, orphans };
}
const attrValue = (el, n) => { const a = attr(el, n); return a ? a.value : undefined; };

function forLd(node, fn, keyName = '') {
  if (Array.isArray(node)) { node.forEach((v, i) => { if (typeof v === 'string') { if (shouldTranslateLd(keyName, v)) node[i] = fn(keyName, v); } else forLd(v, fn, keyName); }); return; }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'string') { if (LD_KEYS.has(k) && shouldTranslateLd(k, v)) node[k] = fn(k, v); }
      else forLd(v, fn, k);
    }
  }
}
function shouldTranslateLd(key, value) { return hasLatin(value) && !LD_KEEP.test(value) && (LD_KEYS.has(key) || key === ''); }

/* ── Dictionaries ────────────────────────────────────────────────────────── */
function readDict(name) {
  const file = path.join(DICT_DIR, `${name}.json`);
  if (!fs.existsSync(file)) return {};
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const k of Object.keys(data)) if (k.startsWith('_')) delete data[k];
  return data;
}
function writeDict(name, data) {
  fs.mkdirSync(DICT_DIR, { recursive: true });
  fs.writeFileSync(path.join(DICT_DIR, `${name}.json`), JSON.stringify(data, null, 2) + '\n');
}

function reinsertTags(ka, tags, key) {
  const queue = new Map();
  for (const t of tags) { if (!queue.has(t.name)) queue.set(t.name, []); queue.get(t.name).push(t.text); }
  let error = null;
  const out = ka.replace(/<([a-zA-Z][\w:-]*)(\s[^>]*)?(\/?)>/g, (m, name, rest) => {
    if (rest) { error = `write <${name}> without attributes`; return m; }
    const list = queue.get(name.toLowerCase());
    if (!list || !list.length) { error = `extra <${name}> in the Georgian text`; return m; }
    return list.shift();
  });
  if (!error) for (const [name, list] of queue) if (list.length) error = `<${name}> is missing in the Georgian text (${list.length} left)`;
  const closes = (s) => (s.match(/<\/[a-zA-Z][\w:-]*>/g) || []).sort().join('');
  if (!error && closes(ka) !== closes(key)) error = 'closing tags differ from the English text';
  return { text: out, error };
}

/* ── One page ────────────────────────────────────────────────────────────── */
const dirOf = (p) => p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '';
const rel = (fromDir, toPath) => {
  const up = fromDir.split('/').filter(Boolean).length;
  return '../'.repeat(up) + toPath;
};
const escAttr = (s) => s.replace(/&(?![#\w]+;)/g, '&amp;').replace(/"/g, '&quot;');

function lookupFor(pageDict, common) {
  return (key) => (Object.hasOwn(pageDict, key) && pageDict[key] !== '' ? pageDict[key] : Object.hasOwn(common, key) && common[key] !== '' ? common[key] : undefined);
}

function buildPage(page, common) {
  const srcPath = path.join(ROOT, page.src);
  /* data-en-only: an element the Georgian page does without (prices in euro) */
  const src = fs.readFileSync(srcPath, 'utf8')
    /* data-ka-href: the address the Georgian page uses instead (a site with its own Georgian version) */
    .replace(/href="[^"]*" data-ka-href="([^"]*)"/g, 'href="$1"')
    .replace(/<([a-z]+)\b[^>]*\sdata-en-only\b[^>]*>[^<]*<\/\1>/g, '');
  const dict = readDict(page.dict);
  const look = lookupFor(dict, common);
  const { units, orphans } = findUnits(src);
  const problems = [], missing = [], used = new Set();
  const edits = [];
  const pageUrl = `${SITE}/${OUT}/${page.src.replace(/index\.html$/, '')}`;
  const enUrl = `${SITE}/${page.src.replace(/index\.html$/, '')}`;

  /* an element inside a translated text can carry text of its own (an image's alt): it is translated inside the copy of its tag */
  const attrUnits = units.filter((u) => u.kind === 'attr');
  for (const u of units) {
    if (u.kind !== 'text') continue;
    const kaText = look(u.key);
    if (kaText === undefined || kaText === '=') continue;
    u.tags = u.tags.map((t) => {
      let text = t.text;
      const inside = attrUnits.filter((a) => a.start >= t.start && a.end <= t.end).sort((x, y) => y.start - x.start);
      for (const a of inside) {
        const kaAttr = look(a.key);
        a.nested = true;
        if (kaAttr === undefined || kaAttr === '=') continue;
        text = text.slice(0, a.start - t.start) + escAttr(kaAttr) + text.slice(a.end - t.start);
      }
      return { ...t, text };
    });
  }

  for (const u of units) {
    const ka = look(u.key);
    if (ka === undefined) { missing.push(u); continue; }
    used.add(u.key);
    if (ka === '=') {
      if (u.kind === 'text' && u.where !== 'title' && hasLatin(u.key) && !attr(u.el, 'lang')) edits.push({ start: u.el.start + 1 + u.el.name.length, end: u.el.start + 1 + u.el.name.length, text: ' lang="en"' });
      continue;
    }
    if (u.kind === 'text') {
      const { text, error } = reinsertTags(ka, u.tags, u.key);
      if (error) { problems.push(`${page.src}: "${u.key.slice(0, 60)}": ${error}`); continue; }
      const lead = u.raw.match(/^\s*/)[0], trail = u.raw.match(/\s*$/)[0];
      edits.push({ start: u.start, end: u.end, text: lead + text + trail });
    } else if (u.kind === 'attr' && !u.nested) {
      edits.push({ start: u.start, end: u.end, text: escAttr(ka) });
    }
  }
  /* structured data: translate the strings, then write the block back */
  const lds = new Map();
  for (const u of units) if (u.kind === 'ld') lds.set(u.el, u.data);
  for (const [el, data] of lds) {
    forLd(data, (key, value) => { const ka = look(ws(value)); return ka === undefined || ka === '=' ? value : ka; });
    edits.push({ start: el.innerStart, end: el.innerEnd, text: '\n' + JSON.stringify(withLanguage(data, pageUrl, enUrl), null, 2) + '\n' });
  }

  if (MODE === 'extract' || MODE === 'report') return { page, units, orphans, missing, used, dict, problems, html: null };
  if (missing.length || problems.length || orphans.length) return { page, units, orphans, missing, used, dict, problems, html: null };

  let html;
  try { html = applyEdits(src, edits); } catch (e) {
    const m = /overlapping edits at (\d+)-(\d+) and (\d+)-(\d+)/.exec(e.message);
    if (m) { const [a, b, c, d] = m.slice(1).map(Number); throw new Error(`${page.src}: two pieces of text overlap (an element with its own text inside another translated text):\n  1) ${JSON.stringify(src.slice(Math.min(a, c), Math.min(Math.max(a, c) + 0, Math.min(a, c) + 160)))}\n  2) ${JSON.stringify(src.slice(Math.max(a, c), Math.max(a, c) + 120))}`); }
    throw e;
  }
  html = finish(html, page);
  return { page, units, orphans, missing, used, dict, problems, html };
}

/* Everything that is not text: language, addresses, file paths, the language switch, comments. */
function finish(html, page) {
  const dir = dirOf(page.src);
  const pageUrl = `${SITE}/${OUT}/${page.src.replace(/index\.html$/, '')}`;
  const root = parse(html);
  const edits = [];
  const kaDir = `${OUT}/${dir}`;

  for (const el of walk(root)) {
    if (el.name === 'html') {
      const a = attr(el, 'lang'); if (a) edits.push({ start: a.start, end: a.end, text: OUT });
    }
    if (!el.attrs) continue;
    /* file paths: shared files live in the site root, one level up */
    const fix = (a) => {
      if (!a || !a.hasValue) return;
      const v = a.value;
      const parts = /srcset$/.test(a.name) ? v.split(',') : [v];
      const out = parts.map((part) => {
        const m = part.match(/^(\s*)(\S+)(.*)$/s);
        if (!m) return part;
        const [, lead, url, tail] = m;
        if (/^([a-z][a-z0-9+.-]*:|\/\/|\/|#|\?)/i.test(url)) return part;
        const target = path.posix.normalize(path.posix.join(dir, url.split(/[?#]/)[0])).replace(/\/index\.html$/, '').replace(/\/$/, '').replace(/^\.$/, '');
        const isPage = (el.name === 'a') && PAGE_TARGETS.has(target);
        /* a screen with Georgian words, when there is one: name-ka-960.webp beside name-en-960.webp */
        const twin = target.replace(/-en-(\d+\.webp)$/, '-ka-$1');
        if (twin !== target && fs.existsSync(path.join(ROOT, twin))) return lead + '../' + url.replace(/-en-(\d+\.webp)$/, '-ka-$1') + tail;
        return lead + (isPage ? url : '../' + url) + tail;
      }).join(',');
      if (out !== v) edits.push({ start: a.start, end: a.end, text: out });
    };
    /* EN / KA in the header: the same two links, the other one is current */
    const langLink = attrValue(el, 'data-lang');
    if (langLink) {
      const h = attr(el, 'href'), cur = attr(el, 'aria-current');
      edits.push({ start: h.start, end: h.end, text: langLink === 'en' ? rel(kaDir, page.src.replace(/index\.html$/, '')) : './' });
      if (cur) edits.push({ start: html.lastIndexOf(' ', cur.start), end: html.indexOf('"', cur.end) + 1, text: '' });
      if (langLink === OUT) edits.push({ start: el.openEnd - 1, end: el.openEnd - 1, text: ' aria-current="true"' });
      continue;
    }
    const isSwitch = !!attr(el, 'data-lang-switch');
    if ((el.name === 'a' && !isSwitch) || el.name === 'link') fix(attr(el, 'href'));
    if (['script', 'img', 'source', 'video', 'audio', 'track'].includes(el.name)) fix(attr(el, 'src'));
    if (['img', 'source'].includes(el.name)) { fix(attr(el, 'srcset')); fix(attr(el, 'data-src')); fix(attr(el, 'data-srcset')); }
    if (el.name === 'video') ['poster', 'data-src', 'data-src-ka', 'data-poster-ka'].forEach((n) => fix(attr(el, n)));

    if (el.name === 'link') {
      const r = attrValue(el, 'rel');
      if (r === 'canonical') { const a = attr(el, 'href'); edits.push({ start: a.start, end: a.end, text: pageUrl }); }
    }
    if (el.name === 'meta') {
      const id = attrValue(el, 'property') || attrValue(el, 'name');
      const a = attr(el, 'content');
      if (id === 'og:url' && a) edits.push({ start: a.start, end: a.end, text: pageUrl });
      /* a share picture with Georgian words, when there is one: name-ka.jpg beside name.jpg */
      if ((id === 'og:image' || id === 'twitter:image') && a) {
        const to = a.value.replace(/\.jpg$/, '-ka.jpg');
        if (fs.existsSync(path.join(ROOT, to.replace(`${SITE}/`, '')))) edits.push({ start: a.start, end: a.end, text: to });
      }
      if (id === 'og:locale' && a) edits.push({ start: a.start, end: a.end, text: 'ka_GE' });
      if (id === 'og:locale:alternate' && a) edits.push({ start: a.start, end: a.end, text: 'en_US' });
    }
    /* the language switch points back at the English page */
    if (isSwitch) {
      const to = rel(kaDir, page.src.replace(/index\.html$/, ''));
      const h = attr(el, 'href'); if (h) edits.push({ start: h.start, end: h.end, text: to || './' });
      const hl = attr(el, 'hreflang'); if (hl) edits.push({ start: hl.start, end: hl.end, text: 'en' });
      const lg = attr(el, 'lang'); if (lg) edits.push({ start: lg.start, end: lg.end, text: 'en' });
      const al = attr(el, 'aria-label'); if (al) edits.push({ start: al.start, end: al.end, text: 'English' });
      const label = html.slice(el.innerStart, el.innerEnd);
      edits.push({ start: el.innerStart, end: el.innerEnd, text: label.includes('ქართული') ? 'English' : 'EN' });
    }
    if (el.name === 'script') {
      const type = attrValue(el, 'type');
      if (type !== 'application/ld+json' && !attr(el, 'src')) {
        /* the "opened from a folder" loader names two files */
        const body = html.slice(el.innerStart, el.innerEnd);
        let fixed = body.replace(/(['"])((?:\.\.\/)*)(css\/fonts-offline\.css|js\/offline\.js)\1/g, (m, q, ups, file) => `${q}../${ups}${file}${q}`);
        fixed = fixed.replace(/(var l = d\.createElement\('link'\); l\.rel = 'stylesheet'; l\.href = ('(?:\.\.\/)*)css\/fonts-offline\.css'; d\.head\.appendChild\(l\);)/, (m, whole, prefix) => `${whole}\n    var g = d.createElement('link'); g.rel = 'stylesheet'; g.href = ${prefix}css/georgian-offline.css'; d.head.appendChild(g);`);
        if (fixed !== body) edits.push({ start: el.innerStart, end: el.innerEnd, text: fixed });
      }
    }
    if (el.name === '#root') continue;
  }
  /* the Georgian stylesheet and fonts (head only): after the last stylesheet, so it can adjust the shared design */
  const up = '../'.repeat(1 + dir.split('/').filter(Boolean).length);
  const links = [...walk(root)].filter((e) => e.name === 'link');
  const lastSheet = links.filter((e) => attrValue(e, 'rel') === 'stylesheet').pop();
/* fonts of the first screen: data-ka on the first preload names the files the Georgian page needs instead */
  const fonts = links.filter((e) => attrValue(e, 'rel') === 'preload' && attrValue(e, 'as') === 'font');
  const kaFonts = fonts.length && attrValue(fonts[0], 'data-ka');
  if (lastSheet) edits.push({ start: lastSheet.end, end: lastSheet.end, text: `\n<link rel="stylesheet" href="${up}css/georgian.css">` });
  if (kaFonts) {
    const list = kaFonts.split(' ').map((n) => `<link rel="preload" href="${up}assets/fonts/${n}" as="font" type="font/${n.endsWith('.woff') ? 'woff' : 'woff2'}" crossorigin>`).join('\n');
    for (let i = edits.length - 1; i >= 0; i--) if (fonts.some((e) => edits[i].start >= e.start && edits[i].end <= e.end)) edits.splice(i, 1);
    edits.push({ start: fonts[0].start, end: fonts[fonts.length - 1].end, text: list });
  }
  /* comments are notes for the developer of the English page */
  for (const n of walk(root)) for (const c of (n.children || [])) if (c.type === 'comment') edits.push({ start: c.start, end: c.end, text: '' });

  let out = applyEdits(html, edits.filter(dedupe()));
  out = out.replace(/<!doctype html>/i, `<!doctype html>\n<!-- Georgian version. GENERATED by tools/build-ka.mjs from ${page.src} and i18n/ka/*.json. Edit those, not this file. -->`);
  out = out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
  return out;
}
function dedupe() { const seen = new Set(); return (e) => { const k = e.start + ':' + e.end; if (seen.has(k)) return false; seen.add(k); return true; }; }
/* Structured data for a Georgian page: page addresses (url, item, mainEntityOfPage and ids of the page's own
   entities) point at the Georgian pages; the studio itself (the same business in both languages) keeps one id. */
const PAGE_PATHS = new Set(PAGES.map((p) => p.src.replace(/index\.html$/, '')));
function toKaUrl(v, { keepHome }) {
  if (typeof v !== 'string' || !v.startsWith(SITE + '/')) return v;
  const rest = v.slice(SITE.length + 1);
  const [pathPart, ...frag] = rest.split('#');
  if (!PAGE_PATHS.has(pathPart)) return v;
  if (pathPart === '' && keepHome) return v;
  return `${SITE}/${OUT}/${pathPart}${frag.length ? '#' + frag.join('#') : ''}`;
}
function withLanguage(data, pageUrl, enUrl) {
  const walkLd = (n) => {
    if (Array.isArray(n)) return n.map(walkLd);
    if (n && typeof n === 'object') {
      const o = {};
      for (const [k, v] of Object.entries(n)) {
        if (typeof v === 'string' && k === 'item') o[k] = toKaUrl(v, { keepHome: false });
        else if (typeof v === 'string' && (k === 'url' || k === 'mainEntityOfPage' || k === '@id')) o[k] = toKaUrl(v, { keepHome: true });
        else o[k] = walkLd(v);
      }
      if (['Article', 'CreativeWork', 'WebPage', 'CollectionPage'].includes(o['@type'])) o.inLanguage = 'ka';
      return o;
    }
    return n;
  };
  return walkLd(data);
}

/* ── Run ─────────────────────────────────────────────────────────────────── */
const common = readDict('common');
const results = PAGES.map((p) => buildPage(p, common));

if (MODE === 'extract') {
  /* texts that appear on more than one page go to common.json */
  const count = new Map();
  for (const r of results) for (const k of new Set(r.units.map((u) => u.key))) count.set(k, (count.get(k) || 0) + 1);
  const files = new Map([['common', readDict('common')], ...PAGES.map((p) => [p.dict, readDict(p.dict)])]);
  let added = 0;
  for (const r of results) {
    for (const u of r.units) {
      const shared = count.get(u.key) > 1;
      const target = shared ? 'common' : r.page.dict;
      const has = [...files.values()].some((d) => Object.hasOwn(d, u.key));
      if (!has) { files.get(target)[u.key] = ''; added++; }
    }
  }
  /* a text that a page dictionary already has and another page now uses too moves to common.json
     (unless two pages translate it differently: then each keeps its own) */
  let moved = 0;
  const commonDict = files.get('common');
  for (const [key, n] of count) {
    if (n < 2 || Object.hasOwn(commonDict, key)) continue;
    const holders = PAGES.map((p) => p.dict).filter((d, i, a) => a.indexOf(d) === i && Object.hasOwn(files.get(d), key) && files.get(d)[key] !== '');
    const values = new Set(holders.map((d) => files.get(d)[key]));
    if (!holders.length || values.size > 1) continue;
    commonDict[key] = [...values][0];
    for (const p of PAGES) delete files.get(p.dict)[key];
    moved++;
  }
  for (const [name, data] of files) writeDict(name, data);
  console.log(`extract: ${added} new text(s) added${moved ? `, ${moved} shared text(s) moved to common.json` : ''}`);
  for (const r of results) if (r.orphans.length) { console.log(`\n${r.page.src}: text outside any element that this tool can translate:`); r.orphans.forEach((o) => console.log('  ' + o)); }
  process.exit(0);
}

if (MODE === 'report') {
  const allKeys = new Set();
  for (const r of results) {
    const keys = new Set(r.units.map((u) => u.key));
    keys.forEach((k) => allKeys.add(k));
    const words = [...keys].reduce((n, k) => n + k.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length, 0);
    console.log(`${r.page.src.padEnd(30)} ${String(r.units.length).padStart(4)} places  ${String(keys.size).padStart(4)} different texts  ${String(words).padStart(5)} words  missing ${r.missing.length}`);
  }
  for (const name of ['common', ...PAGES.map((p) => p.dict)]) {
    const d = readDict(name);
    const unused = Object.keys(d).filter((k) => !allKeys.has(k));
    const empty = Object.entries(d).filter(([, v]) => v === '').length;
    console.log(`i18n/${OUT}/${name}.json: ${Object.keys(d).length} entries, ${empty} empty, ${unused.length} not in any English page${unused.length && !args.has('--unused') ? '  e.g. ' + unused.slice(0, 2).map((k) => `"${k.slice(0, 40)}"`).join(', ') : ''}`);
    if (args.has('--unused')) { const keys = Object.keys(d); unused.forEach((k) => console.log(`   ${String(keys.indexOf(k) + 1).padStart(4)}  ${k.slice(0, 100)}`)); }
  }
  if (args.has('--prune')) {
    for (const name of ['common', ...PAGES.map((p) => p.dict)]) {
      const d = readDict(name);
      const kept = Object.fromEntries(Object.entries(d).filter(([k]) => allKeys.has(k)));
      if (Object.keys(kept).length !== Object.keys(d).length) { writeDict(name, kept); console.log(`pruned ${Object.keys(d).length - Object.keys(kept).length} unused entries from ${name}.json`); }
    }
  }
  process.exit(0);
}

let bad = 0;
for (const r of results) {
  if (r.missing.length) { bad++; const keys = [...new Set(r.missing.map((u) => u.key))]; console.error(`\n${r.page.src}: ${keys.length} text(s) without Georgian:`); keys.slice(0, 40).forEach((k) => console.error(`  - ${k.slice(0, 110)}`)); if (keys.length > 40) console.error(`  … and ${keys.length - 40} more (run --extract to list them in i18n/${OUT}/)`); }
  if (r.problems.length) { bad++; r.problems.forEach((p) => console.error('  ! ' + p)); }
  if (r.orphans.length) { bad++; console.error(`\n${r.page.src}: text outside any element this tool can translate:`); r.orphans.forEach((o) => console.error('  ? ' + o)); }
}
if (bad) { console.error(`\nNothing written. Fix the above (see the header of tools/build-ka.mjs).`); process.exit(1); }
if (MODE === 'check') { console.log('check: every text has a Georgian version and every tag matches'); process.exit(0); }
for (const r of results) {
  const file = path.join(ROOT, OUT, r.page.src);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, r.html);
  console.log(`wrote ${path.relative(ROOT, file)}  (${r.html.length} bytes)`);
}
