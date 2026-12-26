# Projects

Every project of the studio is one record in `_data/projects.json`. The pages, the menu and the sitemap follow from it.

```bash
node tools/build-projects.mjs
```

It writes the campaigns on the homepage and the collection on the invitations page. `--check` writes nothing and fails when a record is incomplete, a page is out of date, or a hidden or archived project can still be seen anywhere on the public site.

## Fields

| Field | What it is |
|---|---|
| `id` | short name in Latin letters, never changes |
| `category` | `invitation`, `campaign` or `website` |
| `kind` | one of the kinds listed for that category under `kinds` in the same file |
| `title` | the name as the client writes it |
| `description.en` | one sentence. English is the language of the site |
| `visualStyle` | the look in a few words |
| `industry` | the client's field |
| `desktopPreview`, `mobilePreview`, `videoPreview` | real captures of the project, or `null` |
| `liveUrl`, `caseStudyUrl` | a working address, or `null` |
| `featured` | `true` puts it on the homepage |
| `visibility` | `public`, `hidden` (not ready) or `archived` (taken off, files kept) |
| `status` | `client`, `concept` or `unconfirmed`. Only the owner can say that something is client work |
| `order` | the smaller number stands first |
| `home`, `catalogue` | what the homepage stage and the invitations collection need besides |

## The `catalogue` block of an invitation

Styles and colours were chosen by looking at the designs, features by opening every live invitation (26 December 2026). A feature that is not in the live invitation is not listed.

| Field | What it is |
|---|---|
| `order` | place in the collection |
| `name`, `occasion` | what stands under the picture |
| `for`, `style`, `color`, `features` | filters. Allowed values and their labels are in the `catalogue` block at the top of the file |
| `languages` | how many languages a guest can switch between |
| `package` | `signature` or `corporate`, an id from `data/prices.json`. The price and the time come from `data/prices.json` and the price list on the page, never from here |
| `availability` | `design` (can be ordered with new details) or `made-for-one` (made for one company; the button says "Ask for one like this") |
| `cover`, `opened` | path without the size: `-360.webp` and `-720.webp` must exist, 9:16 |
| `inside` | the long picture of the opened invitation, 585 px wide, with its size |
| `video` | a short film, or `null` |

**A new invitation:** make the pictures, add the record with this block, run `node tools/build-projects.mjs`. The card, the filters, the preview and the order message follow. A filter without any design does not appear.

## What is public (26 December 2026)

- Campaigns: JETOUR, CASA GELSO. Both are client work and stay exactly as they are.
- Invitations: the eight wedding, birthday and Christmas ones, NEXORA (a concept), and the invitations of JETOUR and CASA GELSO.
- Websites: none. KAI, SAVANE and SOLÉA HOUSE left the site by the owner's decision. They are `archived`; pictures, films and old pages are in `_archive/websites/`. Their own repositories and demos on GitHub were not touched.

Until a new website is ready, the service is shown by what it can do: the scene with INVI and TÉ, `#websites` on the homepage and the page `websites/`. No empty grid, no invented project, no stock mockup, no "Coming soon".

## Adding a project

1. Put the real pictures into `assets/img/work/<id>/`.
2. Add the record. Keep `visibility: "hidden"` until the owner has seen it.
3. Set it to `public` and run the build order in `ROADMAP.md`.

An invitation with a `catalogue` block appears in the collection. A featured campaign with a `home` block appears on the homepage.

**The first website.** There is no list for websites yet, on purpose: it gets its design together with the first project (the portfolio phase, "One Studio. Many Worlds."). Then set `"ready": true` for "Selected Projects" under Websites in `data/navigation.json`.

## Taking a project off

Set `visibility` to `hidden` or `archived`, build, run `--check` and remove what it names. Move its files to `_archive/` with the same path they had. If it had a page, add the old address to `MOVED` in `tools/build-redirects.mjs`. Never delete the originals.

## Room for what comes next

The kinds are already in the file, without projects. Campaigns: animated, character-driven, illustrated launches, interactive advertising, product reveals, seasonal, experimental, corporate events. Websites: playful, character-driven, illustrated ecommerce, creative restaurants, interactive hospitality, elegant, experimental, high-end editorial. Do not invent projects to fill them.
