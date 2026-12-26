# Homepage refresh, November 2026

> Written before the redesign and kept as history. All prices and amounts in lari below are history: the site has been in euro only since 26 December 2026 (`data/prices.json`). Since 26 December 2026 the site is in English only and shows no website projects. What holds now: `CLAUDE.md` and `docs/brand/`.

A redesign of the homepage's message, composition and motion, built on the existing identity rather than replacing it.
Both languages were rewritten together. Nothing was deployed or pushed.

## Kept as it was

The broken-television intro and its hand-over, the palette (ivory, charcoal, terracotta), the type system (Archivo,
Bodoni Moda Italic, JetBrains Mono; Noto Sans and Serif Georgian), the real project imagery, the Casa Gelso screen
stepper, the Jetour film, the three phones of the invitations, Fig. 01, the four-step contact form and its Apps Script
delivery, the sound design, the case studies, the work gallery, the legal pages and the Georgian build pipeline.

## What changed, and why

| Area | Before | Now | Why |
|---|---|---|---|
| Hero headline | "Where ideas become unforgettable experiences." | "Websites, launches and invitations people *remember*." | Says what the studio makes in the first line. The old line could describe any agency. |
| Hero lead | A list of three nouns | Who it is for: brands launching something, businesses that need trust online, anyone planning an event | A visitor recognises themselves before scrolling. |
| Hero eyebrow | "Creative Digital Studio" | "Independent digital studio · Georgian & English" | The bilingual work is a real difference; it is now the first fact on the page. |
| What we make (new) | — | Three columns under the hero: name, who it is for in one sentence, a link to the work | The map of the page. Someone new to this kind of studio understands the offer in one glance. |
| Service heads | Full-width outline titles, two paragraphs and a ruled list, the same layout three times | The title in its own column, one plain paragraph, a "Made for" line and the deliverables as tags; 001 left, 002 mirrored, 003 centred | Each room keeps its character, the wall of text is gone, and the work starts a screen sooner. The outline line now fills with ink as it scrolls by. |
| Casa Gelso | A screen the full width of the page, copy below | Screens in seven columns, copy beside them | The project stands out without taking the whole screen. |
| Jetour | Copy under the window | Copy left, window right, film overlapping its edge | Mirrors Casa Gelso so the two launches read as a pair. |
| Studio concepts | KAI and SOLÉA HOUSE were labelled by industry only | "Studio concept, restaurant website" and "…boutique hotel website" | The work gallery already called them concepts; the homepage now says so too. |
| Admin panel and maintenance | Inside the 002 head, before any work | "Add when you need it", after the websites | Sold after the proof, where the question comes up. |
| Why INVITÉ (new) | A founder paragraph and three facts | The founder paragraph and four reasons: design and code in one hand, both languages done properly, phone first, a clear price before starting | Answers "why you and not someone else" in plain terms. The three old facts (worldwide, languages, pricing) live inside the reasons. |
| How it works (new section) | Four stage names in one line | Four steps with one sentence each, on a line of light that fills as you scroll | The next step is no longer a guess. |
| Contact headline | "Have an idea that deserves to become a real project?" | "Tell us what you're *planning*." | Shorter, and it is an invitation to act. |
| Page title and description | "Creative digital studio, from attention to action" | "Websites, launch campaigns and digital invitations" | Matches what people search for. |

## Motion

All of it is in `css/sections.css` and `js/home/HomeMotion.js`; nothing loops except the small pulse in the hero eyebrow.

- **Hero arrival.** Copy rises in sequence, the three screens are unmasked, a line is drawn under *remember*. Pure CSS,
  paused while the intro plays, so it needs no script to finish. Arriving from the intro, the headline keeps its signal reveal.
- **Split titles.** The studio, process and contact headlines rise word by word out of a mask.
- **Service titles.** The outline line fills with ink as the section passes; the solid line is measured at runtime so it
  fills its column in either language.
- **Process.** The line of light follows the scroll and each step lights as it is reached.
- **Header line.** A 2 px terracotta line under the header shows reading progress.
- **Cursor tag.** With a mouse, a small tag ("View case study →", "Open site ↗") follows the pointer over work that opens something.
- **Magnetic button.** The hero's primary button leans a few pixels towards a mouse pointer.

With reduced motion only the title measurement runs; every line is full and nothing moves. Without JavaScript all
content is visible.

## Georgian

All new copy was written in Georgian alongside the English (`i18n/ka/home.json`), keeping the established terms
(ბრენდის წარდგენა, ვებსაიტები, მოსაწვევები, კორპორატიული). The 003 title is now *ციფრული მოსაწვევები*, which fits the
centred layout. `css/georgian.css` sets smaller display sizes for the hero and the service titles (Georgian bold at the
Latin caps size read heavy) and fixes word spacing in mono labels. Retired entries are pruned (`node tools/build-ka.mjs --report --prune`).

## Tooling

`tools/build-offline.mjs` is a Node port of `tools/build-offline.py` (Python was not available here). Its output was
compared with the Python version's: the embedded fonts are byte-identical and `js/offline.js` differs only in the
modules that changed.

## Checked

Headless Chromium in the desktop app's browser pane: English and Georgian at 320, 375, 390, 414, 600, 768, 1024, 1280,
1440 and 1920 px with no horizontal overflow; no broken in-page links; no console errors; the full intro hands over to
the hero; the contact form's steps and tabs work; service titles fit their columns in both languages at 390, 1024 and 1440 px.

**Not checked:** real phones and Safari, the page opened from disk (`file://`), screen readers, and a real form
submission (the form code is unchanged).

## Final refinement (second round)

- **Section endings.** Each service section now ends with a direct start ("Plan your launch", "Start your website", "Plan your invitation") that opens the form with that project type already chosen, beside the link to all projects.
- **Form chips** speak the page's language: Advertising, Launch campaign, Website, Invitation or event, Something else, Not sure yet (sentence case, like the rest of the site). The values sent to the sheet did not change.
- **One idea per place.** The written proposal was promised four times; now Why INVITÉ promises the agreed price, How it works describes the proposal, What happens next lists it, and the contact lead says something new (write in Georgian or English).
- **The signal, arriving.** A line of light is drawn across the top edge of the two dark rooms (001 and contact) as they come into view, the same line the intro ends on and the footer closes with.
- **Performance.** `css/solutions.css` and `css/catalog.css` matched nothing on the current homepage (0 of 318 rules) and are no longer loaded there: two requests fewer on every visit, in both languages. The files stay for the catalog tooling.
- **Reviewed and left as they are:** the work gallery, both case studies, the legal pages and the 404 page. Their typography, compositions and copy were already consistent with the identity, honest about what is and is not INVITÉ's work, and free of layout problems at every width tested.

## For you to confirm

The full list is in `docs/OWNER-CHECKLIST.md`. In short:

- "Founded in Europe" in the studio paragraph is kept from the previous copy.
- "A short call is usually enough" (How it works, step 1) and "after a short call, a written proposal" (contact) describe
  a workflow; change them if you work differently.
- "Most people will open your link on a phone" is a general claim, not a measured figure.

## Conversion and Georgian round (late November 2026)

**Homepage, shorter.** About a quarter shorter and roughly 40% fewer words. The "What we make" strip and Fig. 01 were
removed (both retold the three services the hero already links to); How it works became four one-line steps in the
contact section, replacing "What happens next" (the same promise twice). Service headings keep their creative title,
one sentence, a "Made for" line and four tags; "Add when you need it" is one line. Section, project and case-study
spacing was tightened (`--section-y`, `.svc`, `.expo--*`, `.case-section`, `.scene-step`, footer).

**WhatsApp under every project.** Homepage, work gallery and all four case studies: "I want a similar website /
invitation / launch / event website", opening WhatsApp with a message that names the project and its category. One
component (`.wa-cta` in `css/components.css`), one script (`js/contact/WhatsAppLinks.js`) using the number already in
`js/config.js`. Without a number or without JavaScript the link falls back to the contact form. The hero and the
contact section have a direct "Message us on WhatsApp" as well.

**Case studies.** NEXORA and SAVANE: Overview and Business context merged, four business points instead of six,
fewer stepper scenes (SAVANE 11 → 8, NEXORA 7 → 6), SAVANE features 9 → 6. Casa Gelso and Jetour keep their content.

**Georgian, rewritten.** One term per idea (see the glossary in `docs/LOCALIZATION.md`): the three services were
called by three or four different names; now ბრენდის წარდგენა, ვებსაიტები, ციფრული მოსაწვევები everywhere. The
creative section titles are back in Georgian (შექმენით მოლოდინი / დატოვეთ შთაბეჭდილება / თქვენ გეპატიჟებით) and set
larger, so they carry the same weight as the English ones. The hero, service texts, Why INVITÉ, contact, gallery and
script messages were rewritten as Georgian copy rather than translation; lines whose meaning had drifted from the
English were corrected (the website service had gained "maintenance", the launch service "advertising"); wrong word
choices in the case studies were fixed (ხელსაწყოები for the car's instruments, "ჩაიცვით ღია ცის ქვეშ"); dress code is
დრესკოდი everywhere; the success message greets the visitor by name, as in English. Georgian typography: larger
service titles, contact tabs that fit a 320 px phone, WhatsApp labels that wrap inside their pill.

**Checked:** every English text has Georgian (`build-ka.mjs --check`); no English left in the Georgian interface apart
from brand and font names; all WhatsApp links resolve to wa.me with the message in the page's language; no horizontal
overflow at 320, 375, 768 and 1280 px and no console errors on the home, gallery and case-study pages in both languages.
**Not checked:** real phones and Safari, screen readers, and a native Georgian proofreader's final pass.

## Copy style: no decorative glyphs (late November 2026)

Arrows (→ ← ↗ ↑ ↺), long dashes (—) and middle-dot separators (·) were removed from all visible copy in both
languages, including buttons, titles, labels, share titles, structured data and script messages. Titles use a colon
("NEXORA: Corporate event invitation case study | INVITÉ Studio"), separators became commas, numbered labels keep only
the number ("01 Invitation"), and number ranges use a plain hyphen ("1-3 months"). Links that leave the site still say
so to screen readers ("opens in a new tab"); the large closing links of the case studies are underlined instead of
carrying an arrow. Left as they are on purpose: the form values your Google Sheet receives ("1–3 months"), and Jetour's
real reference format (JETOUR·XXXX·2026). Keep to this when adding copy.

## Plain-language copy (late November 2026)

Every homepage block now answers three questions in plain words: what you get, who it is for, what it does for you.
Agency jargon ("interactive experiences", "digital experiences", "ships", "hand-off") is gone. The hero names the three
services and what each one does (calls and bookings, people waiting for your opening, guests replying in one tap);
the service lines say what is inside (teasers, ads and launch websites; websites for businesses; digital invitations
and RSVP); Why INVITÉ says the founder line once and lists benefits to the client; the contact line says what you get
back (a clear plan and price). Georgian was written alongside, with the same meaning.

## Price calculator instead of Why INVITÉ (late November 2026)

The Why INVITÉ section (founder line and four reasons) was removed in both languages. In its place, `#prices`: a price
calculator. Step 1 chooses a website, an invitation or a campaign; step 2 shows only that service's options (type,
admin panel, care, add-ons, extra languages, visuals and formats); a dark estimate card shows the total, a breakdown
and any monthly cost, with "Send this estimate on WhatsApp" (the message lists the choices and the total) and "Or send a
short brief" (opens the form with the matching project type). On a phone the estimate sits under the choices and a small
sticky bar keeps the running total in view. The navigation item "Studio" became "Prices" on every page.

Every amount comes from `data/prices.json`: `node tools/apply-prices.mjs` writes the price and a plain `data-amount`
into each option, and `js/home/PriceCalculator.js` adds them up. Change a number in that file, run the tool, then
`node tools/build-ka.mjs`. The prices sit outside the translated text, so a price change never touches the Georgian
dictionaries. `brand.campaign` (2 990 ₾) is not shown: what that package contains is for the studio to say.

## Prices set from the Georgian market (late November 2026)

`data/prices.json` was revised from published Georgian prices (vendor price pages and guides, so asking prices rather
than averages). INVITÉ is placed in the upper middle of the agency range: custom design and code in two languages, above
template builders and freelancers, below the largest agencies.

| What | Market (GEL) | Before | Now |
|---|---|---|---|
| One-page website | agencies about 650-2,090; one 2026 guide 1,500 | 1,900 | 1,490 |
| Business website | 1,990 (8 pages) to 4,590; guides 2,000-5,000 | 3,900 | 2,990 |
| Custom website | online stores 2,990-6,590; complex platforms 10,000+ | 6,900-12,000 | 4,900-9,900 |
| Admin panel, texts and photos / products and prices | no public figure; store vs. business site gap about 1,000-2,000 | 990 / 2,100 | 690 / 1,490 |
| Care, monthly | 150 (two firms), 350, 400 | 150 / 350 | 150 / 350 |
| Extra language (website, campaign) | no public figure | 450 | 390 |
| Invitation, ready / custom design | platforms free to about 50 (template, 3 languages, reply list) | 299 / 399 | 149 / 349 |
| Invitation website / corporate event website | landing pages about 650-2,090 | 890 / 1,900 | 690 / 1,490 |
| Invitation extras: language / reply list / illustration | languages and reply list included at one platform | 90 / 120 / 300 | 50 / 69 / 290 |
| Social media visuals | content packages from 500 (shoot included) | 490 | 390 |
| Animated banners | motion work from 200-250 (freelance), 800 (studio) | 690 | 490 |
| Ad video | 2D animated 30-60 s about 900-1,600 | 1,290 | 1,190 |
| Coming Soon page / launch website | below a landing page / a custom launch site | 1,090 / 4,500 | 790 / 3,490 |
| Extra visual / extra format | no public figure | 120 / 90 | 90 / 60 |

Invitations are priced well above the free and 50 GEL platforms on purpose: those are templates; INVITÉ's are designed
for the event and built by hand. `brand.campaign` is unchanged and not shown.

Sources: weblier.com/pricing, itlover.tech/en/web-design-tbilisi-price, idea4.ge (2026 guide), tsintsa.com,
tbilisiexperts.ge, servisebi.ge, blh.ge, infinity.ge, imc.ge, ibn.ge (price calculator), bukalabs.com, spark.ge,
goweb.ge, digitalcamp.ge, wedy.ge, brideinvitation.com/pricing, studio.ge (social content, motion), mediahub.ge,
mediaweb.ge, boomerang.ge, mytask.ge.

## Calculator merged into the brief; prices at the market average (late November 2026)

The price calculator is now step 1 of the project brief in the contact section, so planning and pricing are one flow.
The four cards (Website, Invitation, Campaign, Something else) are the brief's project type; the options of the chosen
service open under them, and the estimate card leads the aside (on a phone, a small bar keeps the total in view). The
estimate goes into the hidden `budget` field and lands in the sheet's **Estimated Budget** column; it can also go
straight to WhatsApp. Step 3 now asks only for timing. Nav "Prices" and every `#prices` link land on step 1.

- **No admin panel.** It is not offered anywhere (calculator, websites section, catalog). Care after launch stays as a
  monthly plan.
- **Extra languages cost at most 100 ₾** (websites and campaigns 100 ₾, invitations 50 ₾).
- **Prices are set just under the Georgian market average**, so they read as accessible without looking cheap. This table
  supersedes the one in the section above.

| What | Market average (GEL) | Now |
|---|---|---|
| One-page website | about 1,030 | 890 |
| Business website | about 3,000 | 2,490 |
| Custom website or store | about 3,900 (stores) | 3,490-6,990 |
| Care, basic / extended (monthly) | about 150 / 375 | 120 / 290 |
| Extra language, website or campaign | no public figure | 100 |
| Invitation, ready / custom design | platforms free to about 50 | 149 / 299 |
| Invitation website / corporate event website | landing pages about 1,030 | 549 / 1,190 |
| Invitation extras: language / reply list / illustration | | 50 / 49 / 249 |
| Social media visuals | packages from 500 | 290 |
| Animated banners | about 510 | 390 |
| Ad video | about 1,140 | 990 |
| Coming Soon page / launch website | | 590 / 2,490 |
| Extra visual / extra format | | 60 / 40 |

The averages come from the sources listed above. Change any price in `data/prices.json` and run
`node tools/apply-prices.mjs`; the calculator reads the amounts from the page.

## Owner prices and a fixed estimate card (late November 2026)

Prices set by the studio (they replace the table above):

| What | Now |
|---|---|
| One-page website | 570 |
| Business website | 1,400 |
| Care, basic / extended (monthly) | 120 / 290 |
| Birthday invitation | 90 |
| Invitation, ready / custom design | 149 / 299 |
| Private evening invitation | 500 |
| Corporate event invitation | 1,100 |
| Custom illustration | 149 |
| New product launch website | 990 |

The custom-website tier and the invitation website option were removed. Anything more complex goes through "Something
else", priced after a call.

The estimate card now has the right column of the contact section to itself, so it stays in view while the brief
scrolls. "How it works" and the direct contacts moved under the form. Below 67.5em the card sits after the form and the
small total bar keeps the price in view.

## Black and white backgrounds (late November 2026)

The warm ivory and charcoal surfaces became neutral white (`#FAFAFA`, raised `#F0F0F0`) and black (`#0B0B0B`, raised
`#151515`), with neutral greys for quiet text (all at least 4.5:1). The terracotta accent (`--signal`, `--signal-deep`) is
unchanged and is now the only colour in the interface: rules, numbers, focus, active states and the hero's accent word.
Project colours inside case studies (Casa Gelso wine, SAVANE forest, JETOUR carrot) are kept, since they belong to those
projects. Browser bar colours (`theme-color`, `site.webmanifest`) follow the new surfaces.

## Audit fixes (22 December 2026)

- **KAI film.** `assets/video/kai-booking.mp4` replaces `kai-phone.mp4`: the same recording without the two moments where the page had not painted yet. The times in `js/websites/WebsitePage.js` match the new cut.
- **Envelope.** One tap breaks the seal (it took three). The picture in the page becomes the envelope's own, so it is not drawn twice.
- **WhatsApp button on phones.** Hidden while scrolling down, back on a small scroll up, never over a price, link, button or field.
- **Process.** The websites page tells the same five steps as the homepage.
- **Contrast.** `--x-or-l` is the orange for large titles on light grounds; `--x-mid` is darker.
- **Speed.** `css/shared.css` holds the few rules still used from `sections.css`, `screens.css` and `luxe.css`, which the four main pages no longer load (about 100 KB less each). The four display fonts of the invitations page are WOFF2.
- **Concept websites.** KAI, SAVANE and SOLÉA HOUSE have no case pages any more: their covers and films open the live sites in a new tab. The old addresses only redirect. SAVANE opens in the language of the page (`data-ka-href`, read by `tools/build-ka.mjs`).

## One style on every page (December 2026)

Buttons, cards, colours and type are now the same everywhere. The home page set the language; the other pages follow it.

- **Where it lives.** Values in `css/tokens.css` (the `--s-*` names), shared pieces in `css/system.css`. Page files hold only layout. `--x-*` in `css/front.css` only points to the tokens.
- **Type.** Archivo for English headings and all prices and numbers; FiraGO for text and for every Georgian heading. Three heading sizes: `.s-h1`, `.s-h2`, `.s-h3`; `.s-lead`, `.s-price`.
- **Colour.** Paper `#F7F7F5`, band `#E8E8E6`, ink `#101010`, one orange `#D9774F` (`#C9623A` for large words on light).
- **Pieces.** One pill button of 56 px (`.x-btn`, and `.btn`, `.wa-cta` drawn the same), `.x-link`, `.s-card` (radius 20 px), `.s-tag`, `.s-head`, `.s-list`, `.s-rows`, `.s-faq` (`<details>`, no script), `.s-end`.
- **Invitations** keep a little colour: five soft tones (`--c-*` at the top of `css/invitations.css`), always with ink text.
- **Projects** show their own fonts and colours in their pictures and films, not in the interface around them.
- Removed: the decorative and per-project fonts and `js/home/Front.js` (the old question tabs).

## Rendered 3D sets (22 December 2026)

- Every large picture is now a 3D set made in Blender from the real screens; the scenes and how to render them again are
  in `tools/scenes/` (start with its README).
- Homepage: the orange ring on the first screen (`js/home/Scenes.js`, `css/home-3d.css`) plays a film of one turn and
  falls back to three stills. The illustrations behind the invitations are gone. `home-v2.css`, `Orbit.js` and
  `Showcase.js` were removed.
- Websites: the SAVANE and SOLÉA HOUSE films play on a screen inside their sets.
- Campaigns: the Casa Gelso visuals, the invitation and the three packages.
- Invitations: the envelope is a rendered film; without it the invitation simply comes to the front.
  The guests are four phones whose envelopes open when touched, and the four packages have their own sets
  (`tools/scenes/invitations.py`).

## Audit of the live site (22 December 2026)

- Share pictures are now `assets/img/og/share-*.jpg`, made by `tools/og.mjs` from the same 3D scenes as the pages.
- `404.html` is in Georgian, and in English for addresses outside `/ka/`.
- The Georgian NEXORA page shows the Georgian first screen; its link to SAVANE no longer leads to a missing page.
- Phones get a lighter ring film (`home-ring-720.mp4`); the smallest labels are 13 px.
- Still open: the owner's legal details, highlighted in `legal/` and `privacy/`.
