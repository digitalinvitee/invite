# Design system

Preview: `/dev/design-system/` (noindex, linked from nowhere).

## Files, in loading order

```html
<link rel="stylesheet" href="/css/brand/tokens.css">
<link rel="stylesheet" href="/css/brand/fonts.css">
<link rel="stylesheet" href="/css/brand/base.css">
<link rel="stylesheet" href="/css/brand/components.css">
<link rel="stylesheet" href="/css/brand/motion.css">
<!-- the page's own layout, inside @layer iv.page -->

<script src="/vendor/gsap.min.js"></script>
<script type="module">
  import { initFilters, initForms, initInvites } from '/js/brand/ui.js';
  import { popOnSight } from '/js/brand/motion.js';
  initFilters(); initForms(); initInvites(); popOnSight();
</script>
```

The CSS uses cascade layers: `iv.tokens, iv.base, iv.components, iv.motion, iv.page`. A page rule wins over a component without `!important`. Do not load `base.css`, `components.css` or `motion.css` next to the live site's CSS: unlayered rules beat layered ones. The live pages load only `tokens.css`, `fonts.css` and `header.css`, the homepage also `components.css`, `hero.css` and `services.css`. `header.css`, `hero.css` and `services.css` are written without a layer for this reason.

Every class starts with `iv-`. Every value is a token in `css/brand/tokens.css`; a colour or duration typed anywhere else is a mistake.

## Colour

| Token | Hex | Job |
|---|---|---|
| `--iv-butter` | #FFF2A6 | Invitations, default bright ground |
| `--iv-cherry` | #ED2828 | Where something happens: buttons, logo, marks |
| `--iv-blue` | #142B92 | Text on colour, shadows, footer |
| `--iv-pink` | #FFA9D0 | Campaigns |
| `--iv-mint` | #BDF2D0 | Websites |
| `--iv-cream` | #FFF9ED | Portfolio, paper |
| `--iv-ink` | #19171B | Text on cream |
| `--iv-orange` | #FF8A30 | TÉ, and small painted details. Never text |

Darker versions for text: `cherry-700` `cherry-800` `cherry-900`, `pink-700` #BE1363 (5.3 on butter, 5.8 on cream), `green-800` #0B6B43 (5.8, 6.3), `orange-800` #A84A00 (5.1, 5.5).

One ground, one text colour and a little cherry per screen.

### Contrast

Text needs 4.5; text from 24 px, or bold from 18.66 px, needs 3.

| Text | Butter | Pink | Mint | Cream |
|---|---|---|---|---|
| Blue | 10.3 | 6.6 | 9.4 | 11.2 |
| Cherry | 3.8 large only | 2.4 decoration only | 3.4 large only | 4.1 large only |
| Accessible red | 5.5 `cherry-800` | 4.8 `cherry-900` | 5.0 `cherry-800` | 4.9 `cherry-700` |

Use `var(--accent-text)` for red text. The theme picks the right red. Orange text is `--iv-orange-800` on cream. Cream on cherry is 4.1, so small buttons switch to `cherry-700`.

### Themes

`data-theme` on a section sets `--bg --fg --accent --accent-text --link --line --shadow --focus --field`. Components read only those.

`invitations` `campaigns` `websites` `portfolio` `footer`

Add `iv-paper` to the same element for the printed texture.

## Type

| Role | Family | Why |
|---|---|---|
| Display | Caprasimo | Warmest of the three tested, soft terminals, 20 KB. Fraunces Black reads as a magazine, Lilita One as a mobile game |
| Text | DM Sans | Quiet next to a fat heading. Nunito Sans looked paler at small sizes |

| Class | Size |
|---|---|
| `.iv-hero` | 48 to 148 px |
| `.iv-h2` | 36 to 88 px |
| `.iv-h3` | 24 to 36 px |
| body | 17 to 19 px |

## Components

| Component | Markup | Notes |
|---|---|---|
| Button | `.iv-btn` + `--second` `--pink` `--mint` `--butter` `--blue` `--small` | Printed sticker. States: hover, focus, down, `disabled`, `is-busy` |
| Big button | `.iv-push > span` | One per page at most |
| Link | `.iv-link`, alone: `.iv-link--alone` | The second one has a 44 px target |
| Header, lists, phone menu | written by `tools/build-nav.mjs` | See below |
| Filter | `.iv-filter[data-filter="#list"] button[data-show]` | Filters `[data-kind]`; the count goes to the `[aria-live]` beside it |
| Section heading | `.iv-heading`, `.iv-underlined` | One underlined word per page |
| Dividers | `.iv-rule`, `--line`, `--scribble` | Colour with `color` |
| Image | `.iv-cut` | Scissor-cut edge, `--shape` sets the ratio |
| Portfolio | `.iv-work`, `.iv-tag` | The tag marks a concept or a sample |
| Invitation | `button.iv-invite[aria-expanded]` | `--from` chooses which part of the page shows. No ring or glow around the seal |
| Prices | `.iv-menucard > .iv-dish` | One menu, not three equal cards |
| Form | `.iv-form .iv-field .iv-input`, `.iv-error#ID-error[data-text]`, `.iv-choice` | Labels always visible, errors say what to do |
| FAQ | `.iv-faq details > summary` | Works without scripts |
| Loading | `.iv-loading`, `.iv-drawing` | Stand still under reduced motion |
| Placeholder | `.iv-slot` | Dashed, always says what is missing |
| Painted mark | `i.iv-mark` + `--arrow --tick --cross --loop --double --swatch` | Decorative; takes the text colour |

## Header

| What | Where |
|---|---|
| Labels, addresses, order, characters, look of each page | `data/navigation.json` |
| Markup | `tools/build-nav.mjs`, between `nav:start` and `nav:end` in each page |
| Look | `css/brand/header.css` |
| Behaviour | `js/nav/Navigation.js` |
| Painted lines, arrow, menu strokes, header edge, list card | `navigation()` in `tools/brand/draw.py` |

```bash
node tools/build-nav.mjs
```

`--check` writes nothing. The script refuses an address that does not exist.

**Looks.** `butter` on our own pages, `paper` and `night` on project pages. A later phase can colour the header per section through `--head-bg --head-fg --head-cta --head-cta-fg`. Change them between pages or sections, not while someone scrolls.

**Sizes.** 84 px at the top and 66 after scrolling; 70 and 60 on phones. `--header-h` is always the full height, so the page never jumps and an anchor never hides under the header.

**Links or menu button.** The links show from 1120 px. Below that the menu button and Let's Talk stay; under 576 px Let's Talk moves into the menu.

**Lists.** The word is a link and the arrow beside it is a button. A mouse opens the list after 130 ms of rest and closes it 320 ms after leaving. Click, Enter, Space, arrow keys, Escape, touch and a press outside all work.

**Adding an entry.** Put it into `menu` with `"ready": false` while its content does not exist. It stays out of the pages until that line is removed.

## Homepage hero

| What | Where |
|---|---|
| Words and layers | `index.html`, `.iv-party` |
| Look | `css/brand/hero.css` |
| Movement and answers | `js/home/Party.js` |
| Files and their places | `ASSETS.md` |

One variable, `--board`, sets the size of the scene, and `--title` the headline. There are three compositions: side by side, portrait (words, scene, buttons on the cloth) and a phone on its side. The handwritten "We did." is drawn lines for the eye and a real sentence for a screen reader. A new wording needs new lines.

## Three services

| What | Where |
|---|---|
| Words and layers | `index.html`, `.iv-serve#services` |
| Look | `css/brand/services.css` |
| Movement and answers | `js/home/Stories.js` |
| Files and their places | `ASSETS.md` |

Three posters edge to edge, no cards and no gaps. Each takes its colours from `data-theme`. From 961 px they stand side by side and share rows, so titles, scenes and buttons line up. From 641 to 960 px each lies on its side, words and scene in turn. Up to 640 px each is a column with the scene as wide as the screen. Red text and red buttons use the darker cherry, because #ED2828 is too light on pink and butter for small text.

`.iv-curtain[data-curtain]` closes the section. It has two halves, ready for the next phase.

## Accessibility floor

Touch targets 44 px or more. Focus is a visible ring in the theme's own colour. Meaning is never carried by colour alone. Everything on a page is readable without scripts.

## Websites service

| What | Where |
|---|---|
| Homepage section | `index.html`, `.iv-site#websites` |
| Page | `websites/index.html`: hero, `#approach`, `#interactive`, `#benefits`, closing call |
| Look | `css/brand/websites.css`; prices and steps: `css/brand/pricing.css`; questions: `css/brand/site.css` |
| Scene in the hero | the third story of the homepage (`.iv-solo` instead of a panel), moved by `js/home/Stories.js` |

The computer shows one greeting in three personalities, set in type: Elegant, Bold, Playful. It says what we can do without showing a website that does not exist.

`.iv-site` + `--mint --butter --blue` sets the ground. A section is a large headline and three short texts, no cards. "Let's build your website" leads to `/?service=website#contact`, where the form has Website chosen already; `service=invitation` and `service=campaign` work the same way.

## Prices

| What | Where |
|---|---|
| Numbers, packages, extras, terms | `data/prices.json`, nowhere else |
| Written into the pages by | `node tools/apply-prices.mjs`, between the `pricing:` comments and into every `data-price` |
| Homepage folder with three tabs | `index.html#prices`, tabs in `js/home/Prices.js`. A tab has its address: `#prices-campaigns` |
| Full lists | `#prices` on `invitations/`, `campaigns/` and `websites/` |
| Look | `css/brand/pricing.css` (`pr-` classes), on top of `.iv-site` |
| Choosing a package | Homepage: `data-package` fills the form and the WhatsApp button (`js/contact/ContactForm.js`). Campaigns and websites: the button opens WhatsApp. Invitations: the order window. By address: `/?service=website&package=business#contact` |

A package without a confirmed delivery time has `"time": null` and shows "Timeline in your offer". Red numbers use the darkest cherry its ground allows (`--hot`).

## The invitations page

| Part | Where |
|---|---|
| Page | `invitations/index.html`: first screen, `#collection`, `#demo`, `#included`, `#how`, `#prices`, `#steps`, `#custom`, `#faq` |
| Look | `css/brand/invitations.css` (`ct-` classes), on top of `.iv-site` |
| Collection, favourites, preview, order | `js/invitations/Catalogue.js` |
| Envelope demo | `js/invitations/Demo.js` |
| Features and the sample guest list | `js/invitations/Extras.js` |

The covers are the only pictures in the collection: no cats, no brand colour, no type on them. Filters live in the address (`?for=wedding&style=romantic`), a design has its own link (`?design=oto-da-tako`), and favourites are ids in `invite.favourites`. The order writes a message for WhatsApp, email or the contact form (`/?service=invitation&package=signature&design=…#contact`); nothing is sent by the page. The old page is in `_archive/invitations-page/`.

## The other pages

| Part | Where |
|---|---|
| Footer | Written by `tools/build-nav.mjs` into every page. Look: `.foot` in `css/brand/site.css`. Royal blue with the large wordmark; black and small on project pages (`data-look`) |
| Questions | `.iv-site.faq` with `.iv-faq` on all four pages: `css/brand/site.css` |
| Homepage: two campaigns | `.two`, written by `tools/build-projects.mjs`. The first picture is wide, the second nearly square |
| Homepage: wall of covers | `.wall`, the first six designs of the collection; each opens its own preview in `invitations/` |
| Homepage: studio | `.who`, INVI and TÉ on both sides of the text |
| Homepage: contact | `.tell`, the form as an airmail letter. Every id, name and data attribute is used by `js/contact/ContactForm.js` |
| `campaigns/` | `css/brand/campaigns.css`: `.parts` (a list and the chosen part), `.jet` (the wait for Jetour, dragged by a range input), `.film`. Behaviour: `js/campaigns/CampaignPage.js` |
| `privacy/`, `legal/` | `css/brand/legal.css` |
| `work/*/` | `css/brand/case.css`, on `body.case`. DM Sans only, black and white. No studio colours, no Caprasimo, no characters |

A rule for links and buttons that sits outside a layer wins over the components, which are inside one. General rules about `a` or `button` belong in `@layer iv.base`.
