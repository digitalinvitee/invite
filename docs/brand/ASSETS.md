# Assets

```
assets/brand/
  characters/
    invi/  poses/ expressions/ layers/
    te/    poses/ expressions/ layers/
  decor/          stars, confetti, envelopes, hats, ribbons, arrows, masks
  invitations/    pictures for the invitations service
  campaigns/      pictures for campaigns
  websites/       pictures for websites
  scene/          the party on the first screen of the homepage
  backgrounds/    large painted scenes
  logo/           temporary wordmark
  texture/        paper
assets/fonts/brand/             fonts in use, with licences
assets/fonts/brand/candidates/  loaded by the preview page only
```

Client work stays in `assets/img/work/`. Do not copy or move it.

## Names

Lower case, Latin letters, hyphens: `character-pose-expression-width.webp`

```
invi-envelope-sly-800.webp
invi-envelope-sly-bust-440.webp      (a crop: bust, peek)
characters/invi/layers/standing/tail.webp
```

TÉ is `te` in file names. A placeholder ends in `-temp`. No spaces, dates or `final2`.

## Formats

| What | Format | Budget |
|---|---|---|
| Simple shapes, icons, dividers | SVG | 45 KB as a file, about 15 KB when the server compresses it |
| Painted characters and scenes | WebP with transparency, at most twice the shown width | 120 KB each, 200 KB for the hero scene |
| Layers of one character | WebP | 250 KB together |
| Masters (PSD, large PNG) | not in this repository. It is public and every file in it is downloadable | |

Give every image `width` and `height`. Decoration has `alt=""`; a picture that says something has a sentence.

## The hero scene

The scene is a board of 1000 x 1000 units. `index.html` stacks the layers from back to front, `css/brand/hero.css` places them.

| Layer | File in `scene/` | Box: x, y, width, height | Final? |
|---|---|---|---|
| Cloth | `gingham-640.webp`, `cloth-edge.svg`, `cloth-hem.svg` | full width of the page | yes, unless a painted one arrives |
| Ribbons, confetti | `streamer-*.webp`, `confetti.webp` (4 x 2 pictures) | loose | yes |
| Stand | `cake-stand-temp-*.webp` | 40, 830, 840, 160 | **temporary** |
| Back rim of the cake | `cake-rear-temp.webp` | 200, 420, 520, 120 | **temporary** |
| INVI | `characters/invi/poses/invi-envelope-sly-waist-800.webp` | 230, 66, 464, 632 | the supplied picture, cropped |
| Front of the cake | `cake-front-temp-*.webp` | 65, 400, 790, 530 | **temporary** |
| TÉ | `characters/te/poses/te-wishing-happy-640.webp` | 640, 454, 369, 531 | the supplied picture |
| Loose cherry | `cherry-temp.webp` | 50, 890, 66, 79 | **temporary** |

The temporary parts are painted by a script, so the scene could be built and judged. They are not the studio's artwork:

```bash
python3 -W ignore tools/brand/paint-scene.py
```

**To put the final cake in:** three transparent pictures on one canvas (stand, back rim with the hole, front with the near rim), front at least 1580 px wide. Save them without `-temp`, change `src`, `srcset`, `width` and `height` in `index.html`, remove `data-temp`, and adjust the four boxes in `hero.css` (`.at-stand`, `.at-cake-rear`, `.at-cake-front`, `.iv-hole`). The lower edge of `.iv-hole` must stay behind the front picture: it is what hides INVI's legs.

## The three service scenes

Each scene is a board of 1000 x 920 units. `index.html` stacks the layers from back to front; the place of each one is written on it as `--x --y --w`. The supplied pictures of INVI and TÉ are used as they are. **Every prop in `services/` is temporary** (`-temp` in the name, `data-temp` on the scene).

| Scene | Layers, back to front: box x, y, width, height |
|---|---|
| Invitations | INVI 500 wide at -10, 40; `mailbox-post` 560, 680, 260, 235; `mailbox-flag` 900, 350, 100, 260; `mailbox` 450, 320, 500, 385; TÉ in the opening, 345 wide at 508, 374; `mailbox-door` 485, 652, 390, 250, hinge on its upper edge; `mailbox-lip` 455, 640, 450, 60 |
| Campaigns | `shop` 205, 110, 530, 810; INVI in the doorway, 378 wide at 203, 232; `shop-door-left` 272, 176, 202, 708 and `shop-door-right` 466, 176; `shop-awning` 190, 40, 560, 190; `scissors-a` and `scissors-b` 40, 440, 260, 470, pivot 170, 690; `ribbon-left` -60, 580, 260, 90; `ribbon-right` 180, 600, 500, 260; `ribbon-fallen` -20, 770, 700, 150; `ribbon-behind`, TÉ 330 wide at 655, 435, `ribbon-front`, both ribbons 640, 430, 360, 480 |
| Websites | INVI 400 wide at -10, 217; preview 324, 374, 596, 360; TÉ 226 wide at 560, 6; `computer` with a real hole 258, 310, 740, 600; `cursor` 590, 470, 62, 76 |
| Curtain | `curtain`, one tile of 720 x 170 units that repeats sideways without a seam |

```bash
python3 -W ignore tools/brand/paint-stories.py
```

**To put the final artwork in:** one transparent canvas of 2000 x 1840 px per scene (`invitations-scene`, `campaigns-scene`, `websites-scene`), every part on its own layer and painted on under the overlaps, no words in the picture. Cut each layer to its box, save as WebP without `-temp`, change `src`, `width`, `height` and the three numbers in `index.html`, remove `data-temp`. The curtain: 1440 x 340 px for one tile, or two halves of 1920 x 1080 px if INVI and TÉ are to pull it open in the next phase.

The monitor shows type, not pictures: one greeting in three personalities (`.iv-shot--elegant`, `--bold`, `--playful`). When there are new websites, their real first screens can stand there instead.

## The invitations page

The invitations themselves are real captures: covers in `assets/img/work/<id>/`, long pictures in `assets/img/play/`, pieces for "More than a pretty invitation." in `assets/img/invitations/`. The props of the studio in `assets/brand/workshop/` are **temporary** (`tools/brand/paint-workshop.py`).

| Place | Now | What the illustrator should deliver |
|---|---|---|
| First screen, `data-temp="workshop"` | INVI with an envelope and TÉ behind a temporary table | INVI preparing an envelope and TÉ among stationery at one table, 2000 x 1320 px, transparent, INVI, TÉ and the table on separate layers |
| No favourites yet, `data-temp="heartbox"` | TÉ behind a temporary heart box | TÉ holding an empty heart-shaped box, 1000 x 960 px, transparent |
| "Have something else in mind?", `data-temp="paint"` | the supplied TÉ at the end of temporary paw prints | INVI as a designer at a drawing table, TÉ with paint on the paws, 1600 x 1500 px, transparent, paw prints on their own layer |
| Four steps | small drawings from `decor/` and temporary pencils | four small objects of 400 x 400 px |

## Archive

Pictures, films, fonts and texts that left the site are in `_archive/`, under the paths they had. See `_archive/README.md`.

## Generated drawings

Decor, wordmark and paper are painted by a script, so all of them have the same hand:

```bash
pip install svgpathtools shapely numpy pillow
```

```bash
python3 -W ignore tools/brand/draw.py
```

`nav-lines.json` holds the small strokes of the header, which are written into the pages. `header-line.svg` and `sheet.svg` are its edge and the card of the lists.

It overwrites `decor/`, `logo/` and `texture/`. Edit the script, not its output. Files named `mask-*` are single-colour shapes for CSS masks and take the text colour.

## Fonts

All are under the SIL Open Font Licence, with the licence text beside them or in `assets/fonts/`.
