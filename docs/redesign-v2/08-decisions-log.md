# 08. Decisions log

Maintained through the whole redesign. Confirmed decisions, recommendations and open questions are never mixed.
A recommendation becomes a decision only when Mariam approves it; it then moves to section 1 with the date.

## 1. Confirmed decisions

Source: Mariam's Phase 01 brief, 22 December 2026, unless another source is given.

| № | Decision |
|---|---|
| D1 | invitee.ge is rebuilt from scratch |
| D2 | Three core services: Websites; Digital Campaigns; Interactive Invitations & Events. Sold separately or together |
| D3 | Work goes in separate phases; the next starts only on explicit instruction |
| D4 | The production site stays untouched. No push, deploy or domain change without instruction |
| D5 | Work happens on the branch `redesign-v2` |
| D6 | Current prices and commercial conditions are preserved |
| D7 | JETOUR and CASA GELSO are real client projects; their implementations are not modified |
| D8 | No invented results, testimonials, statistics or business information |
| D9 | No existing file is deleted |
| D10 | The new site is bilingual, Georgian and English |
| D11 | Font, colour, animation and design choices are not part of Phase 01 |
| D12 | The branch `redesign-v2` is pushed to GitHub as a backup. It is not merged or published. Approved by Mariam on 22 December 2026 (was P1) |

## 2. Recommendations, not approved

| № | Recommendation | Details |
|---|---|---|
| R1 | Replace the architecture with Vite, multi-page, plain JavaScript, static output | `06`, sections 3 and 4 |
| R2 | Keep GitHub Pages; publish only the generated folder through GitHub Actions, switched at launch | `06`, section 5 |
| R3 | Keep all current addresses | `06`, section 5 |
| R4 | One data file for prices and one for projects, with a visible status for each project | `06`, section 4 |
| R5 | Use Three.js only for a scene that cannot be made otherwise | `06`, section 4 |
| R6 | Keep the Google Apps Script form connection | `06`, section 4 |
| R7 | Do not show other repositories with known brand names until their status is confirmed | `04`, section 6 |

## 3. Pending decisions

| № | Question | Needed for |
|---|---|---|
| P2 | Is R1 (Vite) approved? | Technical phase |
| P3 | Where and what is AURELIA? | Projects |
| P4 | Which weddings and birthdays are real commissions, and who has agreed to be shown? | Projects |
| P5 | Status of `porsche`, `rhode-*`, `kfc-`, `gpi-holding`, `fitpass-games` and other unlisted projects | Projects |
| P6 | NEXORA: present the new "Year-End Gala", or restore the "Partner Summit"? | Projects |
| P7 | Who made the Casa Gelso illustrations and photographs? One credit line is needed | Case study |
| P8 | JETOUR: is it presented as a campaign, an invitation, or both? | Structure |
| P9 | Older INVITÉ sites with old prices: close, redirect or keep? | Business consistency |
| P10 | Official Instagram account, and an email on the invitee.ge domain | Contacts |
| P11 | What do "from" 1 875 ₾ and "from" 690 ₾ depend on? | Prices |
| P12 | Missing terms: VAT, renewal, extra changes, urgent work, cancellation, how long an invitation stays online | Content |
| P13 | Will combined services have a package or price? | Offer |
| P14 | Business details for the legal pages | Launch |
| P15 | Is Russian a service language or also a site language? | Content |

## 4. History

| Date | Entry |
|---|---|
| 22 December 2026 | Phase 01: branch `redesign-v2` created locally from `c86b6ce`; eight documents written; no other file changed; nothing pushed or deployed |
| 22 December 2026 | P1 approved, now D12: `redesign-v2` pushed to GitHub as a backup. `main` and the live site unchanged |
