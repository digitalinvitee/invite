# INVITÉ Studio website

The INVITÉ Studio site: a homepage with the signal intro and, in order, the hero, What we make (the three kinds of work and who each is for), 001 Launch campaigns, 002 Websites, 003 Invitations, Why INVITÉ (with Fig. 01), How it works (four steps) and Start a project; four case studies (Casa Gelso, Jetour, NEXORA, SAVANE), privacy and legal notices, and a 404 page. In English and Georgian (`/ka/`).

The homepage sections added in the November 2026 refresh were styled in `css/sections.css` (what is still used is in `css/shared.css`) and are moved by `js/home/HomeMotion.js`; `docs/REFRESH.md` explains the decisions.

There is no build step. It is plain HTML, CSS and JavaScript (native ES modules). GSAP is kept in `vendor/`, and the fonts are self-hosted, so the site makes no requests to outside CDNs or font services.

## Run it locally

**Quickest:** double-click `index.html`. Browsers block ES modules and web fonts on pages opened straight from a folder, so in that case each page loads an offline copy instead: `js/offline.js` (all scripts in one file) and `css/fonts-offline.css` (fonts embedded). Everything works, including the intro.

**Closest to the live site:** serve the folder, which uses the real modules:

```
npx http-server -p 8000 -c-1
```

Run it in the project folder, then open http://localhost:8000. With Python installed, `python3 -m http.server 8000` works too, as does VS Code Live Server.

**If you change anything in `js/`** (including `config.js`) or the fonts, refresh the offline copy so double-clicking shows your change: `node tools/build-offline.mjs` (or `python3 tools/build-offline.py`; both write the same files). The live site never loads the offline copy, so this only affects opening files from disk.

Handy URL switches for testing:

| Switch | Effect |
|---|---|
| `?intro=full` | Play the full intro (about 2.8 s; about 2 s on a phone). This is what a first visit gets |
| `?intro=short` | Play the short intro (about 1.2 s). This is what returning visitors get, and a reload |
| `?intro=classic` | Play the earlier 5.7 s intro, kept so the two can be compared side by side |
| `?intro=off` | Skip the intro |
| `?quality=low` / `medium` / `high` | Force a graphics preset (`low` uses the static fallbacks) |

The intro never plays on a link to a section (`/#contact`), on the way back from another page of this site, or in a browser's back/forward. It has no Skip button (it is short); Escape, or on a touch screen a tap anywhere, still ends it early, and a sound switch (sound stays off until the visitor turns it on). With reduced motion it shows one still frame, and a failsafe in `index.html` and in `js/intro/IntroExperience.js` releases the page if anything goes wrong, so the intro can never keep the site hidden.

## Structure

```
index.html              homepage
CNAME                   the custom domain for GitHub Pages (invitee.ge): keep it in the root of the published branch
work/index.html         only sends old links to the homepage (the gallery was removed in December 2026); same in ka/work/
work/casa-gelso/        case study
work/jetour/            case study
work/nexora/            case study (studio concept: corporate event invitation, 003)
work/savane/            case study (concept project: residential website, 002)
privacy/  legal/        notices (DRAFTS, see below)
404.html                "No signal" page; self-contained, assumes the site is at the domain root
css/                    tokens.css (design tokens) → base → components → page styles
js/main.js              entry point; each module starts independently
js/offline.js           GENERATED single-file copy for opening pages from disk (see above)
css/fonts-offline.css   GENERATED embedded fonts for the same case
tools/build-offline.mjs  regenerates those files (Node; tools/build-offline.py is the same in Python)
js/config.js            THE file to edit before going live (email, WhatsApp, form, sound, socials)
js/core/                quality presets, GPU scheduler, motion, storage, signal reveal
js/intro/               the broken-TV intro (raw WebGL CRT)
js/hero/                the hero: headline reveal and Fig. 01, the connected experience (SVG)
js/solutions/           Creative Solutions: solutions.js (the four services), projects.js (the project catalog data), render.js, catalog.js, CreativeSolutions.js, CatalogSpreads.js, ConnectedLaunch.js
js/work/                Selected Work: ProjectShowcase.js (the Casa Gelso screen chips and the JETOUR film controller)
js/method/              StudioMethod.js (How we work: the four stages as tabs, one panel, the rolling stage number)
js/nav/                 header states, section tracking, the mobile menu (a native <dialog>)
css/solutions.css       the four service tiles and their Details panels
css/catalog.css         the "See Project Catalog" row, the catalog drawer, the compact project rows and the 004 spreads (nothing else uses these styles)
tools/render-solutions.mjs  writes the Creative Solutions tiles, details and project catalogs into index.html from solutions.js and projects.js
js/contact/             form logic (the four-step project brief, Just say hello) and delivery (FormService)
js/audio/               sound: AudioController (toggle, intro TV), Soundscape (music + interface sounds), SoundDesign (wiring)
js/i18n/en.js           UI strings used by scripts (a Georgian file can sit next to it)
server/                 optional Cloudflare Worker for the contact form
assets/                 fonts (+ licences), images, video, icons, share images
docs/                   AUDIT.md (what was found in the first site), ARCHITECTURE.md, DESIGN.md, REFINEMENT.md (what changed in this round, and what to decide)
```

The header, menu and footer markup is repeated in every page (there is no templating). If you change navigation, update `index.html`, every `work/*/index.html`, `privacy/`, `legal/` and `404.html`.

## Two languages: English and Georgian

English pages are the source; the Georgian pages under `/ka/` are generated from them with
`node tools/build-ka.mjs` (text in `i18n/ka/*.json` and `js/i18n/ka.js`, typography in `css/georgian.css`).
After editing any English page, run `node tools/build-ka.mjs --check` and then `node tools/build-ka.mjs`.
Details and the glossary: [docs/LOCALIZATION.md](docs/LOCALIZATION.md).

## Creative Solutions: four services and their project catalogs

> `node tools/render-solutions.mjs --check` checks `projects.js` (images, case-study pages, services, addresses) and writes nothing; it works with the current homepage.
>
> **Not on the current homepage.** The homepage now presents the work as three sections (001 Launch campaigns, 002 Websites, 003 Invitations; see `docs/REFRESH.md`), so `index.html` no longer has the `<!-- solutions:… -->` markers. `node tools/render-solutions.mjs` stops with "Marker … not found" and writes nothing. The data files and this description are kept in case the catalogs return.

**From attention to action.** The section presents four services, written from one data file, `js/solutions/solutions.js`:

| № | Service | The contact form preselects |
|---|---|---|
| 001 | Get noticed: Digital Advertising & Motion Campaigns | Digital Advertising |
| 002 | Build anticipation: Launch & Interactive Experiences | Launch & Interactive Experience |
| 003 | Make an impression: Creative Websites & Digital Experiences | Creative Website |
| 004 | You’re invited: Digital Invitations & Event Experiences | Private or Corporate Event |

Each tile shows its number, title, category and a short `summary`. "Details" opens a headline (`headline`) and three blocks that answer one question each: **What it is** (`about`), **Why it works** (`why`) and **What we can include** (`include`, with an optional `includeNote` under the list), with "Start a project like this" (it opens the contact form with that service already chosen). The list is always "can include": possible features, not a promise that every project has all of them. At the foot of every Details panel, **See Project Catalog →** opens that service's catalog in place, under the details. Escape closes the catalog first and the panel on the next press.

To change any text of the services, edit `js/solutions/solutions.js` and run `node tools/render-solutions.mjs`. The ids (`get-noticed`, `build-anticipation`, `make-an-impression`, `youre-invited`) are stable: links, the catalog data, the hero's stage diagram and the connected-launch button use them. The section header, "The connected launch" and the closing lines are plain HTML in `index.html`; the five launch stages' texts are in `js/i18n/en.js` (`journey`). A link to `#solution-<id>` opens that service's details, and `#solution-<id>-catalog` opens its catalog too. Old links to the two retired services still land somewhere sensible: `#solution-make-it-interactive` opens "Build anticipation" and `#solution-bring-people-together` opens "You’re invited" (the table `LEGACY_IDS` in `js/solutions/CreativeSolutions.js`).

Each tile plays its own small effect (its title is the artwork) when it is hovered, focused, opened, or, on a touch screen, when it is the tile in the middle of the screen. With reduced motion the tiles still change on hover, focus and open, but instantly and without animation, and the "tile in the middle of the screen" effect on touch screens is switched off.

### The project catalog: adding, editing, reordering and removing a project

Every project comes from one list, `projects` in `js/solutions/projects.js`. A project is written once and names the services it belongs to (`services: ['build-anticipation', 'make-an-impression']`); it then appears in each of those catalogs without being copied. In the 002 and 003 catalogs it is one compact row (a small cover, the name, a line about it, the buttons), so the same work is not shown in full under every service; its full presentation is the case study and the Selected Work section. The file begins with a description of every field and ends with a commented template.

A catalog is set in one of three layouts, chosen per service with `catalogLayout` in `solutions.js`: `rows` (the default; 001 to 003), `cards` (a grid with one large picture each, for a service whose projects are not shown anywhere else) and `spread` (004, one large spread per invitation). Any number of projects works in each; more are simply more rows, cards or spreads.

To add a project:

1. Put a real cover image in `assets/img/work/<project>/` (`.webp` or `.jpg`; smaller versions are optional, for `coverSrcset`). **No image, no project.** Never use a stand-in picture for a project.
2. In `js/solutions/projects.js`, copy the template at the bottom, fill it in and paste it into the list. Give it a `status` that is true: `'live'` (a working experience exists online), `'in-development'`, or `'concept'` (an INVITÉ idea, not client work; say so in `projectType`). Add `caseStudyUrl` only when that page exists in this site, and `liveUrl` only for a working `https://` address (it is used for a `'live'` project, and for a `'concept'` that is a working demo, like SAVANE).
3. Run `node tools/render-solutions.mjs` in the project folder. It checks the list (image files that do not exist, a case-study page that does not exist, an unknown service id, a duplicate id, a live address that is not `https://`) and **stops without touching `index.html`** if anything is wrong, saying what to fix. Otherwise it rewrites the tiles, details and catalogs in `index.html`.
4. If you open pages straight from the folder (double-click) after changing anything in `js/`, also run `python3 tools/build-offline.py`. Editing only `projects.js` and running step 3 needs no offline step, because the catalog markup is written into `index.html`.

To reorder projects, move the object in the list. To remove one, delete the object, or take one service out of its `services`. To show an existing project under another service, add that service's id to its `services` and run step 3. For example, if you decide the advertising pieces inside Casa Gelso demonstrate "Get noticed", add `'get-noticed'` to its `services`.

A service with no project does not show a "See Project Catalog" button or an empty drawer. At the foot of its Details it shows a short, honest note and a "Start a project" button (`catalog-note` in `catalog.js`). "Get noticed" is in that state today: neither finished project is listed as an advertising campaign, so nothing appears there until one exists; the moment a project names `get-noticed` in its `services` and the render script is run, the note is replaced by the catalog. Rows show only what the data says: a "View Case Study" button only with a valid internal `caseStudyUrl`, and "Explore Live Experience ↗" (new tab) only for a live project with an `https://` `liveUrl`.

**Filters** appear on their own once a catalog has at least 4 projects in at least 2 groups (`FILTER_MIN_PROJECTS` and `FILTER_MIN_GROUPS` at the top of `js/solutions/catalog.js`). Services 001–003 group their projects by `industry`; 004 You're Invited groups them by `eventType` (Weddings, Corporate, Private Celebrations), set with `filterBy: 'eventType'` in `solutions.js`. There is one button per group that has a project, so a filter can never lead to an empty list. Below that size no filter is drawn.

**The 004 catalog: invitations shown as spreads.** 004 You’re Invited lists two finished wedding invitations, both live: Oto & Tako (`https://digitalinvitee.github.io/oto-da-tako/`) and Giorgi & Mariami (`https://digitalinvitee.github.io/giorgi-da-mariami/`). Because an invitation is best seen as a guest sees it, on a phone, this catalog is set as `catalogLayout: 'spread'` in `solutions.js`: one large spread per project instead of a card. Each spread is a plate in the invitation’s own colour carrying up to three real screens, with the name, a short description, what it contains, the facts (format, language, year), a lavender "Open the live invitation ↗" button (new tab), the address in plain text and a line on how to try it. The spreads alternate sides on a wide screen and stack on a narrow one, where two screens are shown instead of three. `catalogIntro` and `catalogEnd` in `solutions.js` hold the line under the catalog title and the closing call to action.

The screens are real: each was captured from the live invitation at phone size (390 × 844, saved at 1× and 2×) and sits in `assets/img/work/<project>/`. Nothing is a mock-up or a stock picture. To add the next invitation:

1. Capture up to three real screens of it, in the order a visitor meets them (for example the sealed envelope, the opened invitation, a later screen), at 390 × 844 and 780 × 1688, as `.webp`, into `assets/img/work/<project>/`.
2. Copy the Oto & Tako entry in `projects.js` and change its `id`, `name`, `description`, `deliverables`, `screens` (each with `image`, `srcset`, `size`, `label` and an `alt` that says what the screen shows), `previewTone` (a colour taken from the invitation itself, for the plate), `language`, `year` and `liveUrl`. Keep `services: ['youre-invited']`, `eventType: 'Weddings'` (or `'Private Celebrations'`, `'Corporate'`) and `status: 'live'`.
3. Run `node tools/render-solutions.mjs`. It checks every screen file, the `alt`, the colour and the `https://` address, and stops with a message if something is wrong. The new spread appears after the last one; the order is the order of the list.

**Selected Work shows the invitations too, from the same list.** The third block of Selected Work (*Wedding invitations*) is written by the same command: the first two live projects of 004 appear there as one real screen each (the project's cover), with the name and *Open live ↗*, and one button into the catalog. Nothing is typed twice. Step 3 rewrites that block between the `<!-- solutions:invites -->` markers in `index.html`, so edit the project list, not the block. How many are shown is `INVITES_MAX` in `js/solutions/catalog.js`, and the two lines that frame the screens (the sentence under the title and *Our part*) are the constants just above it, because what the studio did on a project is for you to confirm. A project with no live address stays in the catalog but is left out of this block, and with no live invitation the block is not written at all. The two big case blocks above it (Casa Gelso and JETOUR) are written by hand in `index.html`, since they hold the screen tabs and the film.

Filters stay out of the way: they appear by themselves once the catalog has at least 4 projects in at least 2 of Weddings, Corporate and Private Celebrations. A project with no `screens` falls back to its cover image. No live address, no button; and no real screen, no spread.

Casa Gelso and JETOUR are shown under 002 and 003, where their launch and website work belongs. They are no longer listed under 004, which now shows only the two wedding invitations. To show one of them under 004 again, add `'youre-invited'` to its `services` in `projects.js` (it will appear as a spread with its cover image alone) and run the render script.

Ideas that are not projects yet (an automotive campaign, a logistics advertising campaign, a wine product campaign, an insurance campaign) are listed as a comment at the bottom of `projects.js`. Add one only when it has a real cover image, and then with `status: 'concept'`.

The catalog data (`projects.js`) and its markup builder (`catalog.js`) are used only by the build step, so visitors never download them. The page script only opens and closes the catalogs that are already in the HTML, and `CatalogSpreads.js` moves the 004 spreads (a reveal when each scrolls into view, a small pointer drift on the screens for a mouse). With reduced motion, or without JavaScript, every service's details and catalog are simply visible and still.

### Optional: a demonstration link inside a service's Details

Each service in `solutions.js` also has `projectStatus`, `projectUrl`, `previewImage` and `previewAlt`, all empty, so nothing is shown. They were the original way to link one demonstration from a service. With the catalog in place you normally leave them empty. If you set `projectStatus: 'live'` and `projectUrl: 'https://…'` (and run `node tools/render-solutions.mjs`), the Details also show that preview and an "Explore Experience ↗" link.

## How it works: the four steps

The four steps are a plain numbered list in `index.html` (`#process`): a number, a name and one sentence each. Change the words there (and the Georgian in `i18n/ka/home.json`, then `node tools/build-ka.mjs`). The line of light that fills as the section scrolls by, and the step numbers that light in turn, come from `js/home/HomeMotion.js` and `css/sections.css`; across on a wide screen, down the left edge on a phone. Without JavaScript or with reduced motion the line is full and nothing moves. Any number of steps works; the grid has four columns, so change `.process__steps` in `css/sections.css` for a different count.

## Before going live: required

The complete list of what needs your confirmation or real information is in `docs/OWNER-CHECKLIST.md`.

1. **Test the contact form once, end to end** (see "Contact form: Google Apps Script" below). `studio.email` and `studio.whatsapp` in `js/config.js` are shown in the contact section and footer, and offered if a message cannot be sent; the WhatsApp fallback carries the visitor's message already written. Leave either empty to hide it.
2. **Legal pages.** `privacy/index.html` and `legal/index.html` are drafts. Fill in every highlighted `<mark class="todo">` item (business name and form, address, ID number, privacy email, form provider, retention period). Then delete the `<meta name="robots" content="noindex">` line in each and add both URLs to `sitemap.xml`. Have someone qualified review them; they are not legal advice.
3. **Facts to confirm.** Jetour is labelled "Client project" with JETOUR Georgia as the client. Confirm you may show both clients' imagery and film. Confirm the illustration and photo credits for Casa Gelso. The two wedding invitations in 004 show the couples’ names, the wedding dates and the venues that appear on their screens, so confirm both couples agree to their invitation being shown in your portfolio, and whether you would rather hide any screen that carries a venue.

## Publishing on GitHub Pages

The files in the ZIP sit at its root (`index.html`, `CNAME`, `css/`, `js/`, `assets/` and so on), so the whole archive can replace the contents of the repository's published branch. There is nothing to build.

1. Keep the **`CNAME`** file. It contains one line, `invitee.ge`, and it is what keeps the custom domain attached to the site; a publish without it can drop the domain setting.
2. `404.html` assumes the site is served at the domain root, which is the case on `invitee.ge`.
3. After publishing, open https://invitee.ge/ in a private window (a first visit plays the intro), then `/work/casa-gelso/`, `/work/jetour/`, `/work/nexora/` and `/work/savane/`, and send one real test through the contact form (see below).

## Contact form: Google Apps Script

The form sends both "Start a project" and "Just say hello" to your Google Apps Script web app (`forms.appsScriptUrl` in `js/config.js`). The script saves each enquiry as a row in the **Inquiries** tab (Full Name, Email Address, Company or Brand, Project Type, Project Description, Estimated Budget, Project Timeline, Additional Notes, Submission Date & Time) and emails you. A "Just say hello" message is saved as Project Type **General Inquiry** with the message as its description.

The project-type choices are the four cards of step 1, which is also the price calculator: Creative Website, Private or Corporate Event, Launch & Interactive Experience and Something Else. These are the values the sheet receives; visitors see shorter names (Website, Invitation, Campaign, Something else). The calculator estimate is sent as **Estimated Budget**. The "Plan your launch", "Start your website" and "Plan your invitation" buttons at the end of each homepage section preselect the matching value. "Start a project like this" (in each Details panel) and the "Start a project" button of each catalog preselect the matching one, and that text is what lands in **Project Type**. Rows saved before the service update keep their earlier values (for example "Interactive Experience"). The Apps Script does not check the value, so nothing has to change there; the optional `server/contact-worker.js` accepts both the new and the earlier choices.

The form code (`js/contact/FormService.js` and `js/config.js`) is exactly as it was before this round, so the Apps Script keeps working without a change. The only edit in `js/contact/ContactForm.js` is on the page side: pressing Continue, Back or Send used to make the field you were in show its error message first, which moved the button out from under the pointer, so the press was lost. A small guard in `setupForm` now lets that press do its own check.

**How the page talks to Google.** The page sends the fields as JSON in a plain-text request. That kind of request goes straight through; a request marked as JSON would make the browser ask Google for permission first (a CORS "preflight"), which Apps Script cannot answer, so it would be blocked before reaching the script. That was why sending failed. Google answers with a redirect to `script.googleusercontent.com`, which returns `{"success":true,"emailSent":true}` or `{"success":false,"error":"…"}` with headers that let the page read it. The page shows success **only** when it reads `"success": true`. A timeout, a network problem, a Google sign-in page or `"success": false` is shown as an error, with the visitor's answers kept. No server of your own is needed, so the Cloudflare Worker is not used.

**Deployment settings that must be right** (Apps Script → Deploy → Manage deployments → the web app):

- Execute as: **Me**
- Who has access: **Anyone** (not "Anyone with a Google account"; otherwise Google shows a sign-in page instead of answering, and the form reports an error)
- After changing the script, edit the existing deployment and choose **Version: New version**, so the `/exec` URL stays the same. A brand-new deployment gets a new URL, which you would then have to put in `js/config.js`.

**Test it once, with a real submission:**

1. Open the `/exec` URL in a private browser window. You should see a short message from the script (or "Script function not found: doGet"). If you see a Google sign-in page, fix "Who has access" first.
2. Serve the site (`npx http-server -p 8000 -c-1`, then http://localhost:8000) or use the live site. Open the browser's developer tools on the Network tab.
3. Send one "Just say hello" with your own email and the message "TEST, please delete". You should see "Received. Thank you…". In the Network tab, the request to `script.google.com` should be a POST, followed by a GET to `script.googleusercontent.com` whose response is `{"success":true,…}`.
4. Check the **Inquiries** sheet for the new row (Project Type: General Inquiry) and your inbox for the notification.
5. Send one short "Start a project" test the same way and check that every column is in the right place.
6. Delete the test rows.

If step 3 shows an error, the message under the form says what happened. "It was not accepted (…)" means the script answered with `success: false` and its reason. "We could not reach the studio inbox" usually means the deployment is not public, or the URL in `js/config.js` is wrong.

**If your script does not read the fields** (the test fails with a reason such as "Name is required" although you filled it in), replace its code with `server/google-apps-script/Code.gs`. That file is a complete version, checked here against simulated Google services (it has not been run inside your Apps Script project): it reads the website's request and normal form posts, validates, writes the nine columns in order (and stops formula injection in cells), and emails the address you put in **Project Settings → Script Properties → `NOTIFY_EMAIL`**. Paste it into the same project, save, and redeploy as a new version of the existing deployment (see above).

**Other providers.** `forms.provider` can also be `'formspree'` (`formspreeId`), `'web3forms'` (`web3formsKey`) or `'custom'` (your own endpoint, such as `server/contact-worker.js`, a Cloudflare Worker that sends mail through Resend; see the comments in that file). Name whichever provider you use in the privacy notice.

## Deploy

**GitHub Pages:** put the contents of this folder at the root of a repository. Go to Settings → Pages → Deploy from a branch → `main` / root. For the custom domain, enter `invitee.ge` under Settings → Pages → Custom domain; GitHub then creates a `CNAME` file. If you deploy into the repository that currently serves invitee.ge, keep its existing DNS and CNAME setup.

**Any other static host** (Netlify, Cloudflare Pages, Vercel) works as-is: no build command, publish directory `/`. Point their "not found" page at `404.html`.

If the site will **not** live at the domain root (for example `user.github.io/repo/`), update the absolute links and font paths in `404.html`. The canonical URLs, Open Graph URLs, `sitemap.xml` and `robots.txt` use `https://invitee.ge`; search for `invitee.ge` if the domain changes.

## Privacy by design

There are no cookies, no analytics and no third-party requests (apart from the form provider when someone sends a message, and Turnstile if you enable it). Two small settings are kept in the visitor's browser: `invite.intro.seen` and `invite.sound`. They are described in the privacy notice.

## Known limitations

- Georgian is prepared but not translated. UI strings live in `js/i18n/en.js` and page copy is in the HTML. Archivo has no Georgian glyphs, so a Georgian version needs a Georgian-capable typeface (for example Noto Sans Georgian or FiraGO).
- Testing was automated in headless Chromium with software WebGL (SwiftShader). Check on real devices before launch, especially iOS Safari and a low-end Android phone.

## Birthdays: Ana's 37th

The Birthdays group now shows a real invitation instead of the "designed on request" note: Ana's 37th
(`https://digitalinvitee.github.io/ANAS-BIRTHDAY/`, in Georgian), with four real phone screens in
`assets/img/work/ana-birthday/`. It is in `projects.js` (`eventType: 'Private Celebrations'`), the third phone of the
homepage invitations, the *Open a live invitation* line, and the gallery's Birthdays group with its WhatsApp action.

## November 2026: NEXORA and SAVANE

Two projects were added to the portfolio, in both languages, without changing the structure of the site.

| | NEXORA — Partner Summit 2026 | SAVANE Residences |
|---|---|---|
| Service | 003 / `youre-invited` (digital invitations and events) | 002 / `make-an-impression` (websites) |
| Label | Studio concept, live (the site's own footer says NEXORA is fictional; its RSVP runs in presentation mode) | Concept project (a fictional development on labelled demo data; `status: 'concept'`) |
| Homepage | Project block after the three phones in 003 (window and phone, Jetour's axis), plus a link in *Open a live invitation* | Third website in 002 (two windows, KAI's composition) |
| Work gallery | *Corporate events* (phone) | *Make an impression* (wide window) |
| Case study | `work/nexora/`, `ka/work/nexora/` | `work/savane/`, `ka/work/savane/` |
| Images | `assets/img/work/nexora/` | `assets/img/work/savane/` |

Every image is a real capture of the live site (desktop 1600 × 1000 and 960 × 600, phone 390 × 844 at 1× and 2×, WebP),
taken in headless Chrome in November 2026; the share images `assets/img/og/og-nexora.jpg` and `og-savane.jpg` are built
from those captures in the studio's type. Both projects are also in `js/solutions/projects.js`, which
`render-solutions.mjs --check` validates. The case-study order is Casa Gelso → Jetour → NEXORA → SAVANE → Casa Gelso,
and the footers of every page list all four. Georgian text is in `i18n/ka/nexora.json` and `savane.json`; where a case
study quotes a site, it uses that site's own Georgian wording.
