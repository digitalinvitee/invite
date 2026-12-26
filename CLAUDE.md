# INVITÉ STUDIO (invitee.ge)

Independent international creative digital studio, founded by Mariam Kajaia, working from Tbilisi. Digital Invitations, Creative Campaigns, Custom Websites. "We make the internet more fun." Portfolio idea: "One Studio. Many Worlds."

**The website is in English only** (the owner's decision, 26 December 2026), in every phase from now on: pages, buttons, forms, errors, alt text, metadata, characters' lines. Never add Georgian text, a language switch or hreflang. `/ka/` only redirects. Client projects, invitations and demos keep the language they were made in. The owner writes Georgian in chat: answer in Georgian, build in English.

The whole site is in the new identity. There is one system, and the old design is in `_archive/old-design/`: nothing loads it, and nothing from it comes back unless the owner asks.

| | Where |
|---|---|
| Styles | `css/brand/`. `site.css` is on every page (footer, questions, consent bar), then one file per kind of page: `home`, `invitations`, `campaigns`, `websites`, `pricing`, `legal`, `case` |
| Scripts | `js/`, entry point `js/main.js`; `js/brand/` belongs to the design system |
| Assets | `assets/brand/` and `assets/fonts/brand/` for the studio, `assets/img/` for client work |
| Docs | `docs/brand/` |
| Preview of the system | `/dev/design-system/` |

Project pages (`work/`) are quiet on purpose: black, white, DM Sans, no cats and no studio colours. The cake, the props of the three services and the workshop are temporary drawings (`docs/brand/ASSETS.md`).

| Written by a script, never by hand | Edit | Then run |
|---|---|---|
| Menu, footer | `data/navigation.json` | `node tools/build-nav.mjs` |
| Campaigns and six covers on the homepage, invitations collection | `_data/projects.json` | `node tools/build-projects.mjs` |
| Old addresses (`/ka/…`, `/work/…`) | `tools/build-redirects.mjs` | the same file |
| Prices, packages, extras, offers in the structured data | `data/prices.json` | `node tools/build-projects.mjs && node tools/apply-prices.mjs` |
| Sitemap, offline copy | nothing | `node tools/build-sitemap.mjs && node tools/build-offline.mjs` |

## Rules that never bend

- `main` is production. GitHub Pages publishes every push to it, and the repository is public. Work on a branch. Never push, merge or deploy without the owner's explicit yes.
- One phase at a time, started only by the owner's own prompt. See `docs/brand/ROADMAP.md`.
- Keep every existing page, address and client project. What leaves the site goes to `_archive/`, never to the bin. Do not touch the original Jetour and Casa Gelso implementations.
- No framework and no new dependency without a clear technical reason. Plain HTML, CSS, native ES modules, and GSAP from `vendor/`.
- **Euro only** (the owner's decision, 26 December 2026), in every phase from now on. No lari, no other currency, no conversions or "≈", no currency switch. Client projects and demos keep their own.
- Prices come only from `data/prices.json`. Never change one without instruction. They are whole and round: €30, €250, €1,000; never €29, €99 or €249. Written "€60", "From €120", "€40/month". Fixed and starting prices are told apart.
- Honest pricing: no fake discounts, crossed-out prices, urgency, scarcity or "most popular". Signature may be "Recommended". 50% to start, 50% on delivery. Advertising spend, payment provider fees and renewals are named as separate. No word about VAT until the owner confirms the studio's tax status.
- Never invent testimonials, results, numbers or clients. NEXORA is a concept and is labelled as one.
- Three services, always in this order: Digital Invitations, Creative Campaigns, Custom Websites. No website project is public now: KAI, SAVANE and SOLÉA HOUSE are archived and must not come back unless the owner asks. Show what the service can do; no empty grids, stock mockups or "Coming soon".
- The studio's characters, colours and playful type never go into client work or concepts. Pages about a project use the black and white header.
- Never draw INVI or TÉ in CSS or improvised SVG. Use the supplied illustrations as they are; where one is missing, use typography or `.iv-slot`.

## Run and check

```bash
python3 -m http.server 8000
```

Open http://localhost:8000/dev/design-system/. There is no build step for the design system. Before calling work finished, check 1440, 1024, 768, 390 and 375 px: no sideways scroll, no clipped words, axe WCAG A and AA clean, every control reachable by keyboard, reduced motion respected.

`build-nav`, `build-projects`, `build-redirects` and `apply-prices` take `--check`: all four must pass.

## Where to read what

| Question | File |
|---|---|
| Who we are, voice, logo, services | `docs/brand/BRAND.md` |
| Colours, type, components and how to use them | `docs/brand/DESIGN-SYSTEM.md` |
| How a picture or a layout should look | `docs/brand/ART-DIRECTION.md` |
| INVI and TÉ, and what the illustrator must deliver | `docs/brand/CHARACTERS.md` |
| When and how things move | `docs/brand/ANIMATIONS.md` |
| Projects: fields, how to add, hide or archive one | `docs/brand/PROJECTS.md` |
| Where files go and what they are called | `docs/brand/ASSETS.md` |
| What is done, what is next, what is undecided | `docs/brand/ROADMAP.md` |
