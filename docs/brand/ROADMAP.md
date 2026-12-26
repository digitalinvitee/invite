# Roadmap

A phase starts only when the owner sends its prompt, and ends with a report and a stop.

| Phase | Content | State |
|---|---|---|
| 01 | Audit and plan | Approved 26 December 2026 |
| 02 | Visual identity and design system | Built 26 December 2026 |
| 03 | Header, navigation, brand positioning | Built 26 December 2026, waiting for the owner's review |
| 04 | Homepage hero: the cake, INVI and TÉ | Built 26 December 2026 with a temporary cake, waiting for the owner's review |
| 05 | Three services, three little stories | Built 26 December 2026 with temporary props, waiting for the owner's review |
| Change | English only; website projects off the site; `websites/` rebuilt around the service | Done 26 December 2026, waiting for the owner's review |
| 06 | One Studio. Many Worlds. (the curtain and the portfolio) | Paused by the owner. It shows campaigns and invitations; websites join when there are new ones |
| 07 | Digital Invitations: the interactive collection, favourites, preview, order by message | Built 26 December 2026 with temporary props, waiting for the owner's review |
| Change | Euro only, new packages and round prices on the whole site; the price section of the homepage and of the three service pages in the new look | Done 26 December 2026, waiting for the owner's review |
| Change | No old pages left: the rest of the homepage, `campaigns/`, the end of `websites/`, the three project pages, the notices and one footer for every page, all in the new look. Old styles, scripts and fonts are in `_archive/old-design/` | Done 26 December 2026, waiting for the owner's review |
| Next | work, checks, launch | Not started |

The content and order of the coming phases are the owner's decision.

## Waiting for the owner

1. The final cake for the hero, cut into parts, and the two references named in the Phase 04 prompt that did not arrive: the homepage design and the three services illustration. The Phase 05 prompt names the second one again, and three pictures: `invitations-scene`, `campaigns-scene`, `websites-scene`. Sizes are in `ASSETS.md`.
2. Two illustrations for the header: TÉ in a ceremonial ribbon, INVI at a computer.
3. The other poses and the layered files of INVI and TÉ. The specification is in `CHARACTERS.md`.
4. New website projects for the portfolio, and which invitations are client work: `status` is `unconfirmed` for eight of them in `_data/projects.json`.
5. A final logo, or approval to finish the temporary one.
6. For the invitations page: the drawings listed in `ASSETS.md`, how long an invitation stays online (left out of the questions until it is known), and a look at the package, styles and colours given to each design in `_data/projects.json`.
7. Prices, before publishing: the studio's VAT status and whether the prices include it (the site says nothing about tax until this is confirmed); delivery times for Custom Experience, Interactive and E-commerce; how fast Express delivery is; what Website maintenance covers each month; which designs in the collection have an animated opening and music; and with an accountant, whether prices for clients in Georgia must also be shown in lari.
8. Permission to push the working branch to GitHub as a backup. The repository is public.

## Temporary addresses in the menu

| Entry | Goes to now | Later |
|---|---|---|
| Work | `/#campaigns`, the real client projects | `/work/`, which only redirects home today |
| Pricing | `/#prices` | `/pricing/` |
| Campaigns: Brand Openings | `/campaigns/#casa-gelso` | a filter by kind |
| Campaigns: Product Launches | `/campaigns/#jetour` | a filter by kind |
| Campaigns: Selected Projects | `/#campaigns` | `/work/` |
| Websites: Business Websites | `/websites/#prices` | a section of its own |

Prepared but not shown, because there is no content for them: Private Events, Event Campaigns, Selected Projects under Websites.

Pages still without the new header: `404.html` and `christmas-tale/`. Both stand alone on purpose; `404.html` has the new look.

## What the hero replaced

The old first screen of the homepage (headline, "See prices", WhatsApp button and the 3D ring of projects) is in `_archive/old-design/`, with the rest of the old design.

The three services follow at the straight lower edge of the tablecloth. After their curtain come Campaigns, Invitations, Websites, Studio, prices with the five steps, questions and the letter form.

## How work moves

1. Work on a branch, never on `main`. A push to `main` is a deployment.
2. Look at the result in a browser at 1440, 1024, 768, 390 and 375 px before calling it done.
3. A new value goes into `tokens.css`, a new component into `components.css`, and both onto the preview page.
4. The document that describes the thing changes in the same commit.
5. Merge only after the owner has seen the page and said yes.

## Before launch

- Build in this order: `build-nav`, `build-projects`, `build-redirects`, `apply-prices`, `build-sitemap`, `build-offline`, `stamp`. The last one gives every changed file a new address, so returning visitors do not get old scripts.
- Decide whether `/dev/` stays. It is noindex and unlinked, but anyone with the address could open it once merged.
- Remove `assets/fonts/brand/candidates/` when the preview page goes.
- Replace every `-temp` file and every `.iv-slot`.
- Old addresses are small pages, because GitHub Pages cannot send a real 301. Check a few in Search Console after launch: `/ka/`, `/ka/websites/`, `/work/kai/`.
