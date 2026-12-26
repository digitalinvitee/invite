# INVI and TÉ

Status: **one illustration of each cat arrived on 26 December 2026.** They are the reference for every later picture. Do not draw the cats in code, do not repaint them and do not change their proportions. A place whose picture is missing has no picture: use good typography, or a labelled `.iv-slot` on a working page.

| File in `assets/brand/characters/` | What | Used |
|---|---|---|
| `invi/poses/invi-envelope-sly-800.webp` | INVI, whole figure, holding an envelope with a heart | not yet |
| `invi/poses/invi-envelope-sly-waist-800.webp` | the same, to the thigh | homepage hero, in the cake |
| `invi/poses/invi-envelope-sly-bust-440.webp` | the same, to the hip | list under Invitations |
| `te/poses/te-wishing-happy-640.webp` | TÉ, whole figure, paws together, looking up, icing on the nose | homepage hero, beside the cake |
| `te/poses/te-wishing-happy-peek-560.webp` | the same, to the paws | menu on phones, at the bottom edge |

### Still needed for the header

| Where | Picture |
|---|---|
| List under Campaigns | TÉ tangled in a ceremonial ribbon |
| List under Websites | INVI working at a computer |

Both to the waist or the hip, at least 880 px wide, transparent. Add the file and its size to `character` in `data/navigation.json`; the list makes room by itself.

### What the arrived pictures settle

- Texture: wax crayon or dry gouache with visible grain, and an uneven black line around paws, eyes and the envelope. Later pictures follow this.
- INVI's hat ends in a red flower, and INVI's chest is a narrow cream drop.
- TÉ has a cream muzzle and belly, dark orange stripes and a striped tail.
- Their red, orange and blue are more saturated than our tokens. That is fine for a character and is not a reason to change the palette.

| | INVI | TÉ |
|---|---|---|
| Body | Black cat, tall and slim | Orange tabby, short and round |
| Markings | Cream chest, white paws | Cream belly |
| Wears | Red bow tie, red and cream striped party hat | Blue neckerchief |
| Character | Organised, slightly sarcastic | Curious, easily distracted |
| Moves | Little, precisely | A lot, a beat too late |
| Side by side | About one and a half times TÉ's height | About as wide as tall |

INVI + TÉ = INVITÉ. When both stand together INVI is on the left, so the names read in order.

## How they behave

They work here. They carry an envelope, push a button, sit on a browser window, knock something over. They do not wave at the visitor on every screen.

- One scene per section at most, and most sections have none.
- They never cover text, prices, a form or client work.
- They never explain prices or terms. INVI may comment in one short line.
- Real clients are never shown next to a cat.

## What the illustrator delivers

First, one approved turnaround of each cat, then:

1. **Poses.** Each cat: standing, sitting, walking, pushing a button, holding an envelope, looking up from the bottom edge. Together: hero scene, footer scene.
2. **Expressions.** Each cat: calm, happy, surprised, mischievous, confused.
3. **Layers** for each pose that moves. Transparent PNG, every layer on the same full-size canvas, with the hidden parts painted under the overlaps:

   `body` `head` `eyes-open` `eyes-closed` `mouth` `arm-left` `arm-right` `tail` `accessory`

| | INVI | TÉ |
|---|---|---|
| Canvas height | 2000 px | 1400 px |
| Colour | sRGB, colours from the palette, black as #19171B | sRGB, orange as #FF8A30 |
| Background | transparent, no paper texture, no cast shadow | the same |

Also: the working file (PSD, Procreate or AI) and written transfer of the rights to use the characters on the web, in print and in animation.

### Layers for the hero

Both pictures are flat: one layer each. Until layers exist the cats only move and lean as a whole. No blinking, no waving, no bending of the picture.

| | Layers, in the pose already on the page |
|---|---|
| INVI | `body` to the thigh, `head` without the hat, `hat`, `eyes-open` without pupils, `pupils`, `eyes-closed`, `mouth-smirk`, `mouth-open`, `arm-left` (on the hip), `arm-right`, `envelope`, `tail` |
| TÉ | `body`, `head`, `eyes-open` without pupils, `pupils`, `eyes-closed`, `mouth-open`, `mouth-closed`, `arm-left`, `arm-right`, `tail`, `neckerchief` |

One canvas per cat, everything painted on under the overlaps. In code they go inside `[data-invi]` and `[data-te]` instead of the one `<img>`, and the new movements into `act.invi` and `act.te` in `js/home/Party.js`.

File names are in `ASSETS.md`.

### Poses for the three service scenes

Until these arrive the scenes use the two supplied poses, with props in front of and behind them. So INVI has no scissors in the paw and no glasses, and TÉ stands or looks out but does not climb.

| Scene | INVI | TÉ |
|---|---|---|
| Invitations | walking up, envelope held out | coming out of a mailbox, paws on the lip |
| Campaigns | holding oversized blue scissors with both paws | tangled in a red ceremonial ribbon, surprised |
| Websites | round blue glasses, at the keyboard, seen from the side | climbing over a monitor, one paw reaching down |

Layers: as for the hero, plus `glasses`, `paw-reach`, `tail` in every pose. In code they go inside `[data-invi]` and `[data-te]` of the scene, the new movements into its story in `js/home/Stories.js`.
