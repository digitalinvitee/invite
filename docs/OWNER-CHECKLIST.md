# Before you publish: what only you can confirm

Everything below needs real information or your permission. Nothing here was invented to fill a gap: where a fact is
missing, the site either leaves it out or shows an honest placeholder.

## Must do before going live

1. **Legal and privacy notices are drafts.** `privacy/index.html` and `legal/index.html` still show highlighted
   placeholders for: registered name and legal form, registered address, identification number, VAT number (if
   registered), the studio and privacy email, the hosting provider (GitHub Pages is assumed), the Google entity and email
   provider behind the contact form, and how long enquiries are kept. Fill them in, have someone qualified review them,
   then delete the `<meta name="robots" content="noindex">` line in each and add both pages to `sitemap.xml`.
   Run `node tools/build-ka.mjs` afterwards so the Georgian notices match.
2. **Send one real message through the live contact form** and check that the row appears in the Inquiries sheet and
   the email arrives (steps in `README.md`). It has only been tested against a mock. The project-type chips now read
   Advertising / Launch campaign / Website / Invitation or event / Something else / Not sure yet, but the values your
   sheet receives are unchanged ("Digital Advertising", "Creative Website" and so on).
3. **Permissions to show the work.** Casa Gelso and JETOUR Georgia (imagery and the intro film), and both couples
   (Oto & Tako, Giorgi & Mariami: their names, dates and venues appear on the screens). Confirm each agrees.
4. **Credits.** The Casa Gelso illustration and photography credits, and the JETOUR film and vehicle imagery, are
   described on the case studies as "not created by INVITÉ". Confirm the wording is how the owners want it.

## Statements on the page that must be true

5. **"Design and code in one hand: the person who designs your project also builds it."** True only if you do both
   yourself on every project. If collaborators are involved, change it in `index.html` (Why INVITÉ, item 01).
6. **"Founded in Europe."** The site config and structured data name Tbilisi, Georgia as the studio's city, and the
   footer says "Working worldwide". Confirm both, or tell me which is right.
7. **KAI and SOLÉA HOUSE are labelled "Studio concept".** The work gallery already said so. If either was made for a
   real client, change the label and add the client's name only with permission.
8. **Advertising work.** Section 001 lists ad videos, banners and social ads among the things you create, but no
   advertising campaign is shown yet. When you have one you may show, add it to section 001 and the work gallery.
9. **Workflow promises.** "A short call is usually enough", "a working version you can open on your own phone",
   "anything extra is agreed with you first", and "a personal reply, not an automated sequence". Change any that do
   not match how you work.
10. **"Most people will open your link on a phone."** A general statement, not a measured figure from your projects.

## NEXORA and SAVANE (added November 2026)

13. **NEXORA is labelled "Studio concept".** Its own footer says the company and the summit are fictional, and its RSVP
    stores nothing. If it was in fact made for a client, change the labels and add the client's name only with permission.
    The case study also says that the Jetour replies were written to Google Sheets (as the Jetour case study states).
14. **SAVANE is labelled "Concept project".** The case study says the development is fictional, the data is a demo, the
    forms send nothing and the 360° tour is a placeholder. Keep these lines while the live site works that way.
15. **Photography on both sites** is described as illustrative / concept visuals and is not credited to INVITÉ. Confirm
    the sources allow use in your portfolio.

16. **Ana's birthday invitation** (added to Birthdays) shows her first name, her age, the date and the venue (restaurant
    "Adre", 27 Kote Abkhazi St.). Confirm she agrees to it being shown in your portfolio.

17. **Davit & Keto** (added to Weddings) shows the couple's names, the date and the restaurant ("Lisi Mere"). Confirm both
    agree to it being shown. Its own site loads about 18 MB of PNG images (several are 2-2.5 MB each), so it opens slowly on
    mobile data; compressing them to WebP would make it several times lighter.
18. **Mary's 21st** (added to Birthdays) is labelled "Invitation template": its address is a placeholder ("123 Anywhere
    St.") and its reply form does not save answers. If it was made for a real client, change the label. Its photos are
    files named after Pinterest and Instagram, and its music is a commercial song (Harry Styles): confirm you may use
    them before promoting it. The portfolio shows only its cover, details and reply screens, not the photo page.

19. **Price calculator: confirm the names and prices.** The calculator is step 1 of the project brief (contact section).
    Prices come from `data/prices.json`, set by the studio (see `docs/REFRESH.md`). Options:
    one-page / business website, basic / extended care (monthly), birthday invitation, ready / custom design, private
    evening invitation, corporate event invitation, reply list, custom illustration, social media visuals, animated banners, ad video, Coming
    Soon page, new product launch website, extra visual, extra format, extra language (100 ₾, invitations 50 ₾). No admin panel is
    offered. Correct any name that means something else, and say what `brand.campaign` (2 990 ₾) includes if it should
    appear.

## Small things on other sites

11. The Giorgi & Mariami invitation (its own repository) still counts down to 03.10.2026, a date that has passed.
12. The KAI and SOLÉA HOUSE demos and both wedding invitations live on `digitalinvitee.github.io`; they were not
    opened from this environment. Open each once from the live site.

## Not tested here

Real phones (iPhone Safari, a low-end Android), Firefox, screen readers (VoiceOver, TalkBack, NVDA), the page opened by
double-clicking `index.html` (the offline copy was rebuilt and parses, but was not run from disk), the MP4 version of the
JETOUR film, audible sound, and Lighthouse. Please run Lighthouse in Chrome DevTools on the live site once published.
