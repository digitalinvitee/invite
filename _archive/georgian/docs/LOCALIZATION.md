# Georgian version: how it works and how to change it

The English pages are the source. The Georgian pages under `/ka/` are generated from them, so the two
languages always have the same structure, links and features.

| What | Where |
| --- | --- |
| English pages (edit these) | `index.html`, `work/*/index.html`, `legal/`, `privacy/` |
| Georgian text, one file per page | `i18n/ka/*.json` (English text on the left, Georgian on the right) |
| Georgian text shown by scripts (form messages, timeline, sound, film button) | `js/i18n/ka.js` |
| Georgian typography (fonts, sizes, spacing, hero and header fit) | `css/georgian.css` |
| Generated Georgian pages (do not edit by hand) | `ka/` |

## Changing text

1. Edit the English page, or only the Georgian value in `i18n/ka/<page>.json`.
2. `node tools/build-ka.mjs --check` lists any English text that has no Georgian version yet. `node tools/build-ka.mjs --extract` adds them to the dictionaries with empty values to fill in. WhatsApp messages (`data-wa-text`) are translated the same way.
3. `node tools/build-ka.mjs` writes the pages in `ka/`.
4. After changing anything in `js/` or `css/georgian.css`, also run `python3 tools/build-offline.py`.

In a dictionary, `"="` means "same in Georgian" (brand names, technical terms). Inline tags in the Georgian
value must be the same tags, in the same order, as in the English key.

## What the generator adds to each Georgian page

`<html lang="ka">`, canonical and Open Graph URLs for `/ka/…`, `og:locale` `ka_GE`, `hreflang` links
(en, ka, x-default → English), Georgian JSON-LD with `inLanguage: "ka"`, the link back to the same page in
English, and `css/georgian.css` with its two fonts. Visitors are never redirected by browser language; the
switch is always a visible link.

## Glossary (keep these consistent)

No arrows, long dashes or middle dots in copy, in either language (see docs/REFRESH.md).

Write in Georgian, do not translate: keep the idea, the promise and the facts of the English line, in natural Georgian
sentence order. One term per idea, everywhere (homepage, gallery, case studies, buttons, script messages, WhatsApp text).

| English | Georgian | Note |
| --- | --- | --- |
| Launch campaign(s), brand launch | ბრენდის წარდგენა | the service; "launch" as an event: წარდგენა / ლანსირება |
| Digital campaigns (001 title) | ციფრული კამპანიები | the line above it says what is inside |
| Websites, creative websites | ვებსაიტები, კრეატიული ვებსაიტები | |
| Business websites (002 title) | ბიზნეს ვებსაიტები | |
| Digital invitations | ციფრული მოსაწვევები | |
| Interactive invitations (003 title) | ინტერაქტიული მოსაწვევები | |
| Digital advertising | ციფრული რეკლამა | only where the English says advertising |
| Corporate event(s) | კორპორატიული ღონისძიება | |
| experience (something lived) | განცდა; otherwise პროექტი | not გამოცდილება, which means know-how |
| The digital experience (case section) | საიტი მოქმედებაში | |
| case study / View case study | პროექტის მიმოხილვა | |
| live site / Explore live | მოქმედი საიტი; status: ონლაინ | not ცოცხალი |
| Studio concept / Concept project | სტუდიის კონცეფცია / საკონცეფციო პროექტი | INVITÉ's own work, never "client" |
| Design and build | დიზაინი და დეველოპმენტი | not აწყობა in client-facing copy |
| dress code | დრესკოდი | one word, no hyphen |
| brief | ბრიფი | |
| I want a similar website / invitation / launch / event website | მსგავსი ვებსაიტი / მოსაწვევი / წარდგენა / ღონისძიების ვებსაიტი მინდა | WhatsApp buttons |
| WhatsApp message opening | გამარჯობა, INVITÉ! თქვენს საიტზე ვნახე … | names the project and its category |
| reveal, countdown, launch | გამოცხადება, უკუთვლა, ლანსირება | |
| creators | ავტორები | |
| RSVP, UI/UX, GSAP | unchanged | |

## Typography decisions

- Noto Sans Georgian for text and Noto Serif Georgian in place of the Latin italic accent (Georgian has no
  italic). Both are self-hosted, OFL-licensed (`assets/fonts/OFL-NotoGeorgian.txt`). Latin letters and digits
  still come from Archivo, Bodoni Moda and JetBrains Mono, so names, numbers and prices match the English site.
- No tracking and no capitals on Georgian text; larger small sizes, slightly smaller display sizes, taller lines.
- The intro's on-screen words (NO SIGNAL, CH 01…) stay in Latin on purpose: they imitate a television display.
