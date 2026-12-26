#!/usr/bin/env node
/* Old addresses that send a visitor on. GitHub Pages cannot answer with a real 301, so each one is a tiny page: an instant
   refresh (search engines read it as a permanent move), a canonical link and a script that keeps ?query and #place.

     node tools/build-redirects.mjs            writes them
     node tools/build-redirects.mjs --check    writes nothing; exit code 1 if one is missing, changed or leads nowhere

   The Georgian site closed in December 2026, so every /ka/ address leads to the same page in English.
   The website concepts left the site at the same time, so their addresses lead to the websites page. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const CONCEPTS = ['work/kai/', 'work/savane/', 'work/solea-house/'];
const MOVED = {
  'work/': '', 'seo/': 'websites/',
  ...Object.fromEntries(CONCEPTS.map((p) => [p, 'websites/'])),
  ...Object.fromEntries(['', 'invitations/', 'campaigns/', 'websites/', 'work/casa-gelso/', 'work/jetour/', 'work/nexora/', 'privacy/', 'legal/'].map((p) => [`ka/${p}`, p])),
  'ka/work/': '', 'ka/seo/': 'websites/',
  ...Object.fromEntries(CONCEPTS.map((p) => [`ka/${p}`, 'websites/'])),
};
const page = (to) => `<!doctype html>
<!-- Written by tools/build-redirects.mjs. An old address: it only sends visitors on. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>This page has moved | INVITÉ Studio</title>
<link rel="canonical" href="https://invitee.ge/${to}">
<script>location.replace('/${to}' + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=/${to}">
</head>
<body><p>This page has moved. <a href="/${to}">Continue to INVITÉ Studio</a></p></body>
</html>
`;
const bad = []; let written = 0;
for (const [from, to] of Object.entries(MOVED)) {
  const file = path.join(ROOT, from, 'index.html'), goal = path.join(ROOT, to, 'index.html');
  if (!fs.existsSync(goal) || MOVED[to] !== undefined) bad.push(`${from}: no page at /${to}`);
  const now = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (now === page(to)) continue;
  if (now && !/http-equiv="refresh"/.test(now)) { bad.push(`${from}: a real page stands there`); continue; }
  if (check) { bad.push(`${from}: run node tools/build-redirects.mjs`); continue; }
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, page(to)); written++;
}
if (bad.length) { console.error(`redirects:\n  ${bad.join('\n  ')}`); process.exit(1); }
console.log(`redirects: ${Object.keys(MOVED).length} old addresses${check ? ', all in place' : `, ${written} written`}`);
