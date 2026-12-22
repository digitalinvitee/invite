# 05. Asset inventory

380 images including icons and film posters (18.9 MB), 9 film files (15.5 MB), 14 font files, 2 SVG drawings and one music track. Counted from commit `c86b6ce`.
Nothing was generated, changed or deleted.

## 1. Overview

| Folder | Images | In use | Contents |
|---|---|---|---|
| `assets/img/home` | 39 | 39 | Rendered 3D sets for the homepage, phone and desktop |
| `assets/img/websites` | 10 | 10 | Rendered sets for SAVANE, SOLÉA HOUSE and the three plans |
| `assets/img/campaigns` | 5 | 5 | Rendered sets for packages and visuals |
| `assets/img/play` | 45 | 21 | Envelopes, seals, long invitation pictures, cut-outs |
| `assets/img/work` | 225 | 131 | Real screens of the projects |
| `assets/img/og` | 14 | 14 | Share pictures, 1200 × 630 |
| `christmas-tale` | 33 | 33 | Layered illustrations of one invitation |

About 120 images in `assets/img` (6.4 MB) are not used by any published page. Unused does not mean useless: many are
the best real screens available.

## 2. Suitable for reuse

| Asset | Why |
|---|---|
| `work/casa-gelso/casa-frame-1…5-900`, `casa-photo-1…5-1280`, `casa-shot-*-1600` | Distinctive illustration and photography of a real client |
| `work/jetour/jetour-cover-1704`, `jetour-aerial-1600`, `jetour-satibe-1179`, `jetour-shot-*-1600` | Strong campaign imagery of a real client |
| `work/nexora/*-1600`, `*-780` | Good quality, **but show the earlier version of the site** |
| `work/kai/kai-room-2000`, `kai-shot-*-1600`, `kai-page-1400` | Full scene and real screens |
| `work/savane/savane-city-hero-*-1600`, `savane-city-evening-1670` | Clear and current |
| `work/*/*-780` phone screens | Sharp on modern phones |
| `christmas-tale/art/*`, `play/w/*`, seals and envelopes | Transparent cut-outs, ready to layer |
| Fonts with their OFL licences | Legally reusable. Whether they are used is a Phase 02+ decision |

The rendered sets (`home`, `websites`, `campaigns`, `play/pack-*`, `guests-*`, `envelope-880`, `ring-*`) are technically
fine, but belong to the present art direction. Whether they stay is a creative decision for a later phase.

## 3. Require optimisation

| Asset | Issue |
|---|---|
| `video/savane-city-ka.mp4`, `savane-city-en.mp4` (4.3 MB each), `solea.mp4` (3.3 MB), `home-ring.mp4` (1.2 MB) | One H.264 file each; no lighter phone version, except for the ring; no WebM or AV1 |
| `christmas-tale/carol.mp3` (1.1 MB), `house.webp` (0.45 MB) | Loaded at once, making the page 3 MB |
| `play/*-inside.webp` | Pictures up to 7 223 px tall, loaded whole |
| All photographs | WebP only; AVIF would be smaller. Only two sizes for most project screens |
| `fonts/firago-*.woff2` (4 × 84 KB) | Four static weights loaded for Latin and Georgian together |
| `icons/favicon.svg` (15 KB) | Large for an icon |

## 4. Low resolution

| Asset | Size | Limit |
|---|---|---|
| `video/jetour-intro-540` | 540 × 960 | Not enough for a large or full-screen presentation |
| `video/home-ring-720`, `kai-booking`, `envelope` | 720 × 576, 640 × 1386, 880 × 880 | Only for small areas |
| `play/*-inside.webp` | 585 px wide | Soft on dense phone screens |
| Seals in `play/` | 119 to 280 px | Only as small details |
| `casa-monogram-ivory-240`, `casa-lockup-wine-480` | 240, 480 px | Logos should be SVG |
| `savane-city-facade`, `flat`, `garden`, `homes` | 960 px | No large version |
| `play/pack-*`, `websites/plan-*`, `campaigns/pack-*` | 760 to 960 px | Not usable full width |

There is **no high-resolution master** for any image or film in the repository.

## 5. Require replacement

| Asset | Reason |
|---|---|
| `work/nexora/*` except `nexora-m-gala-*`; `play/pack-corporate-*`; `og/share-nexora*` | Show "Partner Summit"; the live site is now "Year-End Gala" |
| `jetour-shot-countdown`, `jetour-m-countdown`, `dk-m-countdown` | Captured after the event: every counter shows zero |
| `solea-shot-hero-*` | The only real screen of the project |
| Share pictures | Will need new versions with the new design |

## 6. Duplicates

- Exact copy: `casa-cover-480.webp` and `casa-frame-4-480.webp`.
- Same picture under two names: `casa-cover-*` and `casa-frame-4-*`.
- Size variants (390/780, 480/800/1179, 960/1600, 1600/2400, 720/900) are intended, not duplicates.
- `fonts/noto-sans-georgian-var.woff` is an older copy; pages use the `wdth-var.woff2` version.

## 7. Missing visual materials

1. INVITÉ logo as an SVG. The name is set as text today; there is no brand guide.
2. A portrait or working photograph of Mariam, or of the studio.
3. Original logo files of JETOUR and Casa Gelso, with permission.
4. High-resolution masters: JETOUR film, Casa Gelso opening film, photography.
5. Screen recordings of every invitation being opened.
6. Phone screens of SOLÉA HOUSE; more of KAI and SAVANE.
7. Inner screens of Sesili & Eduardi, Niko and Keti.
8. Current screens of NEXORA; any screens of Christmas Tale.
9. Real advertising visuals (post, story, banner, reel), which the Campaigns service sells.
10. Everything for AURELIA.
11. Credits and licences for photographs and illustrations in the concept projects.

## 8. Suitable for animation

| Asset | Possibility |
|---|---|
| `christmas-tale/art/*` (25 separate layers) | Already split into moving parts |
| `play/w/*` cut-outs, seals, envelopes, `keti-hands` | Transparent, can be layered |
| `casa-frame-1…5` | A sequence by design |
| `jetour-film-1…6` | Film moments with timed figures |
| `sesili-red-tower.svg`, `sesili-red-rose.svg` | Vector line drawings |
| `kai-booking`, `savane-city`, `solea` films | Real use of a website in motion |

## 9. Suitable for future 3D

| Asset | Possibility |
|---|---|
| Real screens at 1600 and 780 px | Textures for devices or panels |
| `tools/scenes/*.py` | Blender scenes written as code: rooms, devices, ring, envelope. They can be rendered again or used as a starting point for real-time models |
| Seals and envelopes | Textures or references; new models would be needed |
| `savane-city-evening-1670` | Background for a building scene |

There are **no 3D model files** (`.glb`, `.gltf`, `.blend`) in the repository.
