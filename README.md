# INVITÉ Studio website

The website of INVITÉ Studio, in English only: a homepage, a page for each of the three services (invitations, campaigns, websites), three project pages (Casa Gelso, Jetour, NEXORA), privacy and legal notices, and a 404 page. Start with `CLAUDE.md` and `docs/brand/`.

There is no framework and no build step to publish it: plain HTML, CSS and JavaScript (native ES modules). GSAP is kept in `vendor/` and the fonts are self-hosted, so the pages ask no outside service for anything, except Google Analytics after a visitor has said yes.

## Run it locally

```bash
python3 -m http.server 8000
```

Run it in the project folder and open http://localhost:8000. `npx http-server -p 8000 -c-1` works too.

A page can also be opened with a double click. Browsers block modules and web fonts there, so it loads a copy instead: `js/offline.js` and `css/fonts-offline.css`. After a change in `js/` or in the fonts, refresh the copy with `node tools/build-offline.mjs`. The live site never loads it.

## Structure

```
index.html              homepage
invitations/ campaigns/ websites/    the three services
work/casa-gelso/ jetour/ nexora/     project pages, black and white
privacy/  legal/        notices (DRAFTS, see below)
404.html                self-contained, assumes the site is at the domain root
work/ and its other folders, ka/     only send old links on; written by tools/build-redirects.mjs
christmas-tale/         an invitation demo with its own design
dev/design-system/      the preview of the design system
CNAME                   the custom domain (invitee.ge): keep it in the root of the published branch

css/brand/              every style of the site
  tokens fonts base components motion     the design system
  site                  what every page has: footer, questions, consent bar, WhatsApp button
  header                header and phone menu
  hero services home    homepage
  websites pricing      the service pages and the prices
  invitations campaigns legal case        one kind of page each
css/fonts-offline.css   GENERATED

js/main.js              entry point; each module starts on its own
js/config.js            contacts, form, sound, analytics
js/nav js/home js/invitations js/campaigns js/work js/contact js/analytics js/audio js/core js/i18n js/brand
js/offline.js           GENERATED

data/navigation.json    menu and footer
data/prices.json        every price
_data/projects.json     every project and whether it is public
tools/                  the scripts that write parts of the pages
server/                 the form's Apps Script, and an optional Cloudflare Worker
assets/                 pictures, video, fonts and their licences
docs/brand/             the brand, the design system, the roadmap
docs/OWNER-CHECKLIST.md what needs the owner's confirmation
_archive/               what left the site: the old design, the website concepts, the Georgian version, the prices in lari
```

## Building the pages

Some parts of the pages are written by scripts: header, phone menu and footer, projects, prices. After a change, in this order:

```bash
node tools/build-nav.mjs && node tools/build-projects.mjs && node tools/build-redirects.mjs && node tools/apply-prices.mjs && node tools/build-sitemap.mjs && node tools/build-offline.mjs
```

`node tools/stamp.mjs` comes last and only before a launch: it gives every changed file a new address. The first four take `--check`, which writes nothing.

Share pictures are made by `node tools/og.mjs` while the local server runs.

## Before going live: required

1. **Test the contact form once, end to end** (see "Contact form: Google Apps Script" below). `studio.email` and `studio.whatsapp` in `js/config.js` are shown in the contact section and footer, and offered if a message cannot be sent; the WhatsApp fallback carries the visitor's message already written. Leave either empty to hide it.
2. **Legal pages.** `privacy/index.html` and `legal/index.html` are drafts. Fill in every highlighted `<mark class="todo">` item (business name and form, address, ID number, privacy email, form provider, retention period). Then delete the `<meta name="robots" content="noindex">` line in each and add both URLs to `sitemap.xml`. Have someone qualified review them; they are not legal advice.
3. **Facts to confirm.** Jetour is labelled "Client project" with JETOUR Georgia as the client. Confirm you may show both clients' imagery and film. Confirm the illustration and photo credits for Casa Gelso. The wedding invitations in the collection show the couples’ names, the wedding dates and the venues that appear on their screens, so confirm both couples agree to their invitation being shown in your portfolio, and whether you would rather hide any screen that carries a venue.

## Publishing on GitHub Pages

A push to `main` publishes the site. Only with the owner's yes.

1. Keep the **`CNAME`** file. It keeps the custom domain attached to the site.
2. `404.html` assumes the site is served at the domain root, which is the case on `invitee.ge`.
3. After publishing, open the site in a private window, then the three service pages and `/work/casa-gelso/`, `/work/jetour/`, `/work/nexora/`, and send one real test through the contact form.

## Contact form: Google Apps Script

The form sends both "Start a project" and "Just say hello" to your Google Apps Script web app (`forms.appsScriptUrl` in `js/config.js`). The script saves each enquiry as a row in the **Inquiries** tab (Full Name, Email Address, Company or Brand, Project Type, Project Description, Estimated Budget, Project Timeline, Additional Notes, Submission Date & Time) and emails you. A "Just say hello" message is saved as Project Type **General Inquiry** with the message as its description.

The project types are Invitation, Campaign and Website. An optional list under them holds the packages of `data/prices.json` with their euro prices; the chosen one is sent as **Estimated Budget**, for example "Signature, €60". A "Choose …" button in the price section and an address such as `/?service=invitation&package=signature#contact` choose it in advance.

The sending code is `js/contact/FormService.js`, the page side `js/contact/ContactForm.js`. One guard in it is easy to miss: pressing Send used to make the field you were in show its error message first, which moved the button out from under the pointer, so the press was lost. A small guard in `setupForm` now lets that press do its own check.

**How the page talks to Google.** The page sends the fields as JSON in a plain-text request. That kind of request goes straight through; a request marked as JSON would make the browser ask Google for permission first (a CORS "preflight"), which Apps Script cannot answer, so it would be blocked before reaching the script. That was why sending failed. Google answers with a redirect to `script.googleusercontent.com`, which returns `{"success":true,"emailSent":true}` or `{"success":false,"error":"…"}` with headers that let the page read it. The page shows success **only** when it reads `"success": true`. A timeout, a network problem, a Google sign-in page or `"success": false` is shown as an error, with the visitor's answers kept. No server of your own is needed, so the Cloudflare Worker is not used.

**Deployment settings that must be right** (Apps Script → Deploy → Manage deployments → the web app):

- Execute as: **Me**
- Who has access: **Anyone** (not "Anyone with a Google account"; otherwise Google shows a sign-in page instead of answering, and the form reports an error)
- After changing the script, edit the existing deployment and choose **Version: New version**, so the `/exec` URL stays the same. A brand-new deployment gets a new URL, which you would then have to put in `js/config.js`.

**Test it once, with a real submission:**

1. Open the `/exec` URL in a private browser window. You should see a short message from the script (or "Script function not found: doGet"). If you see a Google sign-in page, fix "Who has access" first.
2. Serve the site (`npx http-server -p 8000 -c-1`, then http://localhost:8000) or use the live site. Open the browser's developer tools on the Network tab.
3. Send one "Just say hello" with your own email and the message "TEST, please delete". You should see "Received. Thank you…". In the Network tab, the request to `script.google.com` should be a POST, followed by a GET to `script.googleusercontent.com` whose response is `{"success":true,…}`.
4. Check the **Inquiries** sheet for the new row (Project Type: General Inquiry) and your inbox for the notification.
5. Send one short "Start a project" test the same way and check that every column is in the right place.
6. Delete the test rows.

If step 3 shows an error, the message under the form says what happened. "It was not accepted (…)" means the script answered with `success: false` and its reason. "We could not reach the studio inbox" usually means the deployment is not public, or the URL in `js/config.js` is wrong.

**If your script does not read the fields** (the test fails with a reason such as "Name is required" although you filled it in), replace its code with `server/google-apps-script/Code.gs`. That file is a complete version, checked here against simulated Google services (it has not been run inside your Apps Script project): it reads the website's request and normal form posts, validates, writes the nine columns in order (and stops formula injection in cells), and emails the address you put in **Project Settings → Script Properties → `NOTIFY_EMAIL`**. Paste it into the same project, save, and redeploy as a new version of the existing deployment (see above).

**Other providers.** `forms.provider` can also be `'formspree'` (`formspreeId`), `'web3forms'` (`web3formsKey`) or `'custom'` (your own endpoint, such as `server/contact-worker.js`, a Cloudflare Worker that sends mail through Resend; see the comments in that file). Name whichever provider you use in the privacy notice.

## Privacy by design

No cookies and no analytics without the visitor's consent. What the site keeps in the browser is listed in the privacy notice (`privacy/index.html#storage`). If tracking or storage changes, the notice changes with it.

## Known limitations

- Testing was automated in headless Chromium. Check on real devices before launch, especially iOS Safari and a low-end Android phone.
