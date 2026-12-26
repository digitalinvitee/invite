#!/usr/bin/env node
/* Writes sitemap.xml: every page that is open to search engines. Pages with "noindex" and old addresses that only send
   visitors on are left out. The date is the page's last commit, or today if it has changes not committed yet. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://invitee.ge/';
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const today = new Date().toISOString().slice(0, 10);
const changed = (file) => (git('status', '--porcelain', '--', file) ? today : git('log', '-1', '--format=%cs', '--', file) || today);

const order = ['', 'invitations/', 'campaigns/', 'websites/'];
const work = fs.readdirSync(path.join(ROOT, 'work'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `work/${d.name}/`);
const pages = [...order, ...work, 'privacy/', 'legal/'].filter((p) => {
  const file = path.join(ROOT, p, 'index.html');
  return fs.existsSync(file) && !/<meta name="robots"[^>]*noindex|http-equiv="refresh"/.test(fs.readFileSync(file, 'utf8'));
});

const entry = (p) => `  <url><loc>${SITE}${p}</loc><lastmod>${changed(`${p}index.html`)}</lastmod></url>`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<!-- Written by tools/build-sitemap.mjs -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(entry).join('\n')}
</urlset>
`);
console.log(`sitemap: ${pages.length} addresses`);
