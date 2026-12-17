#!/usr/bin/env node
/* Writes sitemap.xml: every English page that is open to search engines (no "noindex") with its Georgian version,
   each linked to the other. The date is the page's last commit, or today if it has changes not committed yet. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://invitee.ge/';
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const today = new Date().toISOString().slice(0, 10);
const changed = (file) => (git('status', '--porcelain', '--', file) ? today : git('log', '-1', '--format=%cs', '--', file) || today);

const order = ['', 'websites/', 'campaigns/', 'invitations/'];
const work = fs.readdirSync(path.join(ROOT, 'work'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `work/${d.name}/`);
const pages = [...order, ...work, 'privacy/', 'legal/'].filter((p) => {
  const file = path.join(ROOT, p, 'index.html');
  return fs.existsSync(file) && !/<meta name="robots"[^>]*noindex/.test(fs.readFileSync(file, 'utf8'));
});

const entry = (p, lang) => `  <url><loc>${SITE}${lang === 'ka' ? 'ka/' : ''}${p}</loc><lastmod>${changed(`${p}index.html`)}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${p}"/>
    <xhtml:link rel="alternate" hreflang="ka" href="${SITE}ka/${p}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p}"/></url>`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<!-- Written by tools/build-sitemap.mjs -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.flatMap((p) => [entry(p, 'en'), entry(p, 'ka')]).join('\n')}
</urlset>
`);
console.log(`sitemap: ${pages.length * 2} addresses`);
