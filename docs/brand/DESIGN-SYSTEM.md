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

The CSS uses cascade layers: `iv.tokens, iv.base, iv.components, iv.motion, iv.page`. A page rule wins over a component without `!important`. Do not load these files next to the live site's CSS: unlayered rules beat layered ones.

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
| Display, Latin | Caprasimo | Warmest of the three tested, soft terminals, 20 KB. Fraunces Black reads as a magazine, Lilita One as a mobile game |
| Text, Latin | DM Sans | Quiet next to a fat heading. Nunito Sans looked paler at small sizes |
| Display, Georgian | Noto Serif Georgian, weight 900, width 90% | Same fat stroke and round ends as Caprasimo. One cut, 20 KB |
| Text, Georgian | Noto Sans Georgian | Clearest in prices and forms |

Neither Latin font has the lari sign, so two 1 KB files supply only ₾.

| Class | Latin | Georgian |
|---|---|---|
| `.iv-hero` | 48 to 148 px | 38 to 104 px |
| `.iv-h2` | 36 to 88 px | 31 to 64 px |
| `.iv-h3` | 24 to 36 px | 21 to 30 px |
| body | 17 to 19 px | 17 to 19 px |

Georgian is smaller because its words are longer and its letters taller; its line height is looser and tracking is zero. No `text-transform: uppercase` and no positive letter-spacing on Georgian, ever.

Sizes follow the language: `<html lang="ka">`, and `lang="en"` on an English phrase inside a Georgian page.

## Components

| Component | Markup | Notes |
|---|---|---|
| Button | `.iv-btn` + `--second` `--butter` `--blue` `--small` | Printed sticker. States: hover, focus, down, `disabled`, `is-busy` |
| Big button | `.iv-push > span` | One per page at most |
| Link | `.iv-link`, alone: `.iv-link--alone` | The second one has a 44 px target |
| Navigation | `.iv-nav`, `.iv-navlink[aria-current]`, `.iv-nav__menu`, `.iv-menu` | Collapses to a menu button when the links do not fit |
| Language | `.iv-lang` | `aria-current="true"` on the current one |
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

## Accessibility floor

Touch targets 44 px or more. Focus is a visible ring in the theme's own colour. Meaning is never carried by colour alone. Everything on a page is readable without scripts.
