# INVITÉ STUDIO (invitee.ge)

Digital studio of Mariam Kajaia in Tbilisi. Digital invitations, creative campaigns, interactive websites. English at `/`, Georgian at `/ka/`.

The site is being redesigned. Two systems live side by side:

| | Live site | New identity |
|---|---|---|
| Styles | `css/*.css` | `css/brand/` |
| Scripts | `js/` | `js/brand/` |
| Assets | `assets/` | `assets/brand/`, `assets/fonts/brand/` |
| Docs | `README.md`, `docs/*.md` | `docs/brand/` |
| See it | `/`, `/ka/` | `/dev/design-system/` |

Nothing on the live site loads the new files yet.

## Rules that never bend

- `main` is production. GitHub Pages publishes every push to it, and the repository is public. Work on a branch. Never push, merge or deploy without the owner's explicit yes.
- One phase at a time, started only by the owner's own prompt. See `docs/brand/ROADMAP.md`.
- Keep every existing page, address, translation and client project. Do not touch the original Jetour and Casa Gelso implementations.
- No framework and no new dependency without a clear technical reason. Plain HTML, CSS, native ES modules, and GSAP from `vendor/`.
- Prices come only from `data/prices.json`. Never change one without instruction.
- Never invent testimonials, results, numbers or clients. KAI, SAVANE, SOLÉA HOUSE and NEXORA are concepts and are labelled as concepts.
- Never draw INVI or TÉ in CSS or improvised SVG. Until the illustrations arrive, use `.iv-slot`.

## Run and check

```bash
python3 -m http.server 8000
```

Open http://localhost:8000/dev/design-system/. There is no build step for the design system. Before calling work finished, check 1440, 1024, 768, 390 and 375 px: no sideways scroll, no clipped words, axe WCAG A and AA clean, every control reachable by keyboard, reduced motion respected.

The live site has its own build scripts (Georgian pages, prices, offline copy); see `README.md`.

## Where to read what

| Question | File |
|---|---|
| Who we are, voice, logo, services | `docs/brand/BRAND.md` |
| Colours, type, components and how to use them | `docs/brand/DESIGN-SYSTEM.md` |
| How a picture or a layout should look | `docs/brand/ART-DIRECTION.md` |
| INVI and TÉ, and what the illustrator must deliver | `docs/brand/CHARACTERS.md` |
| When and how things move | `docs/brand/ANIMATIONS.md` |
| Where files go and what they are called | `docs/brand/ASSETS.md` |
| What is done, what is next, what is undecided | `docs/brand/ROADMAP.md` |
