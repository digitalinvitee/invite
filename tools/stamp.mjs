/* Cache stamp: gives every stylesheet and script a version in its address (?v=…), so a new upload
   is never mixed with old files a browser still holds. The live server (Cloudflare in front of GitHub Pages)
   tells browsers to keep CSS and JS for hours; without a stamp, a returning visitor gets the new HTML
   with the old design and scripts.

   Run it LAST before uploading, after build-ka and build-offline:
     node tools/build-ka.mjs && node tools/build-offline.mjs && node tools/stamp.mjs

   It rewrites, in every page (English and Georgian):  href="…css/x.css"  and  src="…js/main.js"
   and in every module under js/ (not offline.js):     import … from './x.js'  and  import('./x.js')
   Running it again replaces the old stamp. node tools/stamp.mjs --check only reports pages without one. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const STAMP = `${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}`;

const SKIP_DIRS = new Set(['.git', '.claude', 'node_modules', 'assets', 'vendor', 'tools', 'docs', 'server', 'data', 'i18n']);
function walk(dir, ext, out = [], top = true) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!(top && SKIP_DIRS.has(e.name))) walk(path.join(dir, e.name), ext, out, false); }   // skipped only at the top level (js/i18n is needed)
    else if (e.name.endsWith(ext)) out.push(path.join(dir, e.name));
  }
  return out;
}

const CSS_LINK = /(href=")((?:\.\.\/)*css\/[\w.-]+\.css)(?:\?v=[\w-]*)?(")/g;
const MAIN_JS = /(src=")((?:\.\.\/)*js\/main\.js)(?:\?v=[\w-]*)?(")/g;
const IMPORTS = /((?:\bfrom\s+|\bimport\s*\(\s*|^\s*import\s+)(['"]))(\.{1,2}\/[^'"?]+?\.js)(?:\?v=[\w-]*)?(\2)/gm;

let pages = 0, modules = 0, missing = [];
for (const file of walk(ROOT, '.html')) {
  const src = fs.readFileSync(file, 'utf8');
  if (check) { if (/css\/[\w.-]+\.css"/.test(src) || /js\/main\.js"/.test(src)) missing.push(path.relative(ROOT, file)); continue; }
  const out = src.replace(CSS_LINK, `$1$2?v=${STAMP}$3`).replace(MAIN_JS, `$1$2?v=${STAMP}$3`);
  if (out !== src) { fs.writeFileSync(file, out); pages++; }
}
if (check) {
  if (missing.length) { console.log(`pages without a cache stamp:\n  ${missing.join('\n  ')}\nRun: node tools/stamp.mjs`); process.exit(1); }
  console.log('stamp: every page has one');
  process.exit(0);
}
for (const file of walk(path.join(ROOT, 'js'), '.js', [], false)) {
  if (file.endsWith(`${path.sep}offline.js`)) continue;
  const src = fs.readFileSync(file, 'utf8');
  const out = src.replace(IMPORTS, `$1$3?v=${STAMP}$4`);
  if (out !== src) { fs.writeFileSync(file, out); modules++; }
}
console.log(`stamp ${STAMP}: ${pages} pages, ${modules} modules`);
