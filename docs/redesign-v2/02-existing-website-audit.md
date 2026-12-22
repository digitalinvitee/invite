# 02. Existing website audit

Based on commit `c86b6ce`, which is the version GitHub Pages last deployed. The address `invitee.ge` itself could not be
opened from the audit environment (its network blocks the domain), so pages were run from the repository on a local server.
Anything marked "not verified" depends on the live domain or an external account.

## 1. Repository structure

578 tracked files, about 40 MB. No build step, no `package.json`.

| Path | What it is | State |
|---|---|---|
| `index.html`, `websites/`, `campaigns/`, `invitations/` | English homepage and three service pages | In use |
| `work/casa-gelso/`, `work/jetour/`, `work/nexora/` | Case studies | In use |
| `ka/` | Georgian copy of every page, generated from the English pages by `tools/build-ka.mjs` | In use, never edited by hand |
| `i18n/ka/*.json` | Georgian dictionaries (English text → Georgian) | In use, by the generator |
| `privacy/`, `legal/` | Notices, marked as drafts | In use, incomplete |
| `christmas-tale/` | A complete standalone invitation | In use, linked from the collection |
| `404.html` | Bilingual, self-contained | In use |
| `work/index.html`, `work/kai/`, `work/savane/`, `work/solea-house/`, `seo/` (and the same in `ka/`) | Redirects for old addresses | In use, small |
| `css/` | 28 stylesheets, 2 of them generated offline copies | Mixed, see section 4 |
| `js/` | ES modules, entry point `js/main.js` | Mixed, see section 4 |
| `vendor/` | GSAP 3.12.5 and ScrollTrigger, minified | In use |
| `assets/` | Fonts, images, icons, video | Mixed, see `05-asset-inventory.md` |
| `data/prices.json` | The one source of all prices | In use, by `tools/apply-prices.mjs` |
| `server/` | Google Apps Script receiver, and an optional Cloudflare Worker | Script is a reference copy; the Worker is not used |
| `tools/` | Node and Python scripts: prices, Georgian build, offline copy, sitemap, share images, cache stamp, Blender scenes | Mostly in use |
| `docs/` | Seven earlier documents | Partly out of date |
| `h new INVITÉ Studio website` | Terminal output saved as a file by accident | Obsolete |

## 2. Pages

| Page | English | Georgian | Purpose |
|---|---|---|---|
| Home | `/` | `/ka/` | Three services, studio, prices, 5 steps, FAQ, contact form |
| Websites | `/websites/` | `/ka/websites/` | KAI, SAVANE, SOLÉA HOUSE, three plans, FAQ |
| Campaigns | `/campaigns/` | `/ka/campaigns/` | Jetour, Casa Gelso, three packages, FAQ |
| Invitations | `/invitations/` | `/ka/invitations/` | Four packages, collection of 11, FAQ |
| Case studies | `/work/{casa-gelso,jetour,nexora}/` | `/ka/work/…` | Two client projects, one concept |
| Privacy, Legal | `/privacy/`, `/legal/` | `/ka/…` | `noindex`, drafts |

These addresses are public and indexed. They must keep working, or redirect, after the rebuild.

## 3. Integrations

| Integration | Detail | State |
|---|---|---|
| Contact form | Two forms ("Start a project", "Just write to us") send to a Google Apps Script web app set in `js/config.js`; it writes to a Google Sheet ("Inquiries") and sends an email | Connected in code. A real submission was not sent, so delivery is not verified |
| WhatsApp | `wa.me/995599298912`; most buttons open a chat with a prepared message | In use |
| Analytics | Google Analytics 4, `G-6V51F034NB`. Loads only after consent and only on invitee.ge. Events: `whatsapp_click`, `generate_lead`, `cta_click`, `price_tab`, `project_open` | In use |
| Spam protection | Hidden field and minimum fill time. Cloudflare Turnstile is prepared but switched off | In use |
| Social | Instagram `@invitee.ge` | In use |
| Language choice | A first visit from the Tbilisi time zone to an English page opens the Georgian one; the choice is remembered | In use |
| Formspree, Web3Forms, custom endpoint | Alternative form providers in code | Not used |
| Sound | A synthesised music and sound system in `js/audio/` | Partly loaded; the full soundscape is not started by any page |

## 4. Used and obsolete code

Found by following every link, import and stylesheet from the published pages.

**Obsolete: 22 CSS and JS files, about 305 KB.** No published page loads them.

- CSS: `catalog`, `directions`, `luxe`, `screens`, `sections`, `solutions`
- JS: `audio/SoundDesign`, `core/fonts`, `core/gpu`, `core/quality`, `directions/Directions`, `hero/*`, `method/StudioMethod`, `solutions/*`, `work/ProjectShowcase`

`js/solutions/projects.js` is no longer loaded, but it is the best written source of project facts. It should be kept as reference.

**Still referenced but idle:** `js/work/Gallery.js` (no page uses it since the gallery was removed).

**Special case:** `js/offline.js`, `css/fonts-offline.css` and `css/georgian-offline.css` (about 620 KB) are generated only so that pages open by double-click. Visitors never download them.

**Broken tool:** `node tools/render-solutions.mjs --check` fails, because it still expects the former service names.

**Out-of-date documentation:** `README.md` describes an intro that no longer exists, says there are "no cookies, no analytics", and says Georgian is "not translated". `docs/REFRESH.md` contains several older price lists.

## 5. Measured behaviour

Chromium, local server, uncompressed files. The home film is downloaded once but reported twice by the browser, so it is counted once here.

| Page | Phone, first load | Desktop, first load |
|---|---|---|
| Home | about 1.5 MB | about 2.3 MB |
| Websites | 1.3 MB | 1.3 MB |
| Campaigns | 1.2 MB | 1.3 MB |
| Invitations | 0.9 MB | 1.3 MB |
| Case studies | 0.6 to 0.7 MB | 0.8 to 1.0 MB |
| Christmas Tale | 3.0 MB | 3.0 MB |

- 31 to 52 requests for each page: up to 13 separate stylesheets, and JavaScript modules that load one after another.
- Fonts are about 405 KB on most pages.
- All 20 pages (both languages, Christmas Tale and 404) were opened at 390 px and 1440 px: no JavaScript errors, no missing files, no sideways scrolling.
- Each shows one `h1`, and every image has an `alt` attribute. The 404 page holds two `h1` in its code, one for each language, and shows one.

Not done here: Lighthouse or Core Web Vitals on the live domain, Safari, Firefox, real phones, screen readers.

## 6. SEO

**Good:** unique titles and descriptions, canonical and `hreflang` links (en, ka, x-default), Open Graph images for each page and language, structured data (ProfessionalService, WebSite, Service, FAQPage, BreadcrumbList, CreativeWork), `sitemap.xml` with 14 addresses, `robots.txt`.

**To review:**

- "from" and "/ month" beside prices are drawn by CSS (`::before`, `::after`), so they are not in the HTML text.
- Structured data lists Russian as a studio language, but there is no Russian content, and the FAQ says remote work is in English.
- Live portfolio sites and three older INVITÉ sites sit on `digitalinvitee.github.io`, outside the brand domain (see `03`, section 9).
- Privacy and Legal are `noindex` because they are drafts.

## 7. Deployment

| | |
|---|---|
| Host | GitHub Pages, public repository |
| Method | GitHub's own `pages-build-deployment`; all 55 deployments on record are from `main`. There is no custom workflow |
| Domain | `CNAME` contains `invitee.ge` |
| Consequence | Every push to `main` publishes immediately. There is no staging site |
| Side effect | The whole repository is published, including `docs/`, `tools/`, `server/` and `data/`. The internal pricing research in `docs/REFRESH.md` can be opened by anyone |

The exact Pages settings could not be read with the available access. The table is based on the deployment records.

## 8. Git

| Branch | Where | Note |
|---|---|---|
| `main` | GitHub | Production, `c86b6ce`. The local copy of `main` in the audit workspace is older (`4b8d0e5`) and was left alone |
| `redesign-v2` | GitHub, as a backup | New, from `c86b6ce`. Not merged and not published |
| `claude/gifted-euler-36tugl` | GitHub | Merged; same commit as `main` |
| `master`, `backup-before-new-site-2026-11-29` | GitHub | Same commit `09b7e52`, November site |
| `backup-old-site`, `backup-before-2026-10-26-update` | GitHub | Earlier versions |

All six pull requests are closed. No open work was found.
