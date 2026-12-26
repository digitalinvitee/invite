# Roadmap

A phase starts only when the owner sends its prompt, and ends with a report and a stop.

| Phase | Content | State |
|---|---|---|
| 01 | Audit and plan | Approved 26 December 2026 |
| 02 | Visual identity and design system | Built 26 December 2026, waiting for the owner's review |
| Next | Characters, homepage, services and prices, work, checks, launch | Not started |

The content and order of the coming phases are the owner's decision.

## Waiting for the owner

1. The three original reference images. Phase 02 was made from the written brief alone.
2. Who paints INVI and TÉ. The specification is in `CHARACTERS.md`.
3. The Georgian tagline. Three candidates are in `BRAND.md`.
4. A final logo, or approval to finish the temporary one.
5. Permission to push the working branch to GitHub as a backup. The repository is public.

## How work moves

1. Work on a branch, never on `main`. A push to `main` is a deployment.
2. Look at the result in a browser at 1440, 1024, 768, 390 and 375 px before calling it done.
3. A new value goes into `tokens.css`, a new component into `components.css`, and both onto the preview page.
4. The document that describes the thing changes in the same commit.
5. Merge only after the owner has seen the page and said yes.

## Before launch

- Decide whether `/dev/` stays. It is noindex and unlinked, but anyone with the address could open it once merged.
- Remove `assets/fonts/brand/candidates/` when the preview page goes.
- Replace every `-temp` file and every `.iv-slot`.
