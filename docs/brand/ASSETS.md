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
invi-standing-calm-800.webp
te-sitting-confused-800.webp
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

## Generated drawings

Decor, wordmark and paper are painted by a script, so all of them have the same hand:

```bash
pip install svgpathtools shapely numpy pillow
```

```bash
python3 -W ignore tools/brand/draw.py
```

It overwrites `decor/`, `logo/` and `texture/`. Edit the script, not its output. Files named `mask-*` are single-colour shapes for CSS masks and take the text colour.

## Fonts

All are under the SIL Open Font Licence, with the licence text beside them or in `assets/fonts/`. `noto-serif-georgian-900.woff2` is one cut of the variable file in `candidates/`:

```bash
fonttools varLib.instancer assets/fonts/brand/candidates/noto-serif-georgian-var.woff2 wght=900 wdth=90
```
