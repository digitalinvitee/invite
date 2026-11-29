/* ==========================================================================
   Project catalog — the one list of projects behind every "See Project Catalog".

   A project is written once, here. It names the services it belongs to, and it
   appears in the catalog of each of them (a project can belong to several), as a
   compact row, so the same work is not shown in full under every service. Nothing
   else needs editing: the rows, their order and the filters are all built from this list.

   Projects appear in the order of this list. To reorder, move the object.
   To remove a project from the site, delete the object (or take one service
   out of its `services`). A service with no project shows a short honest note
   and the "Start a project" button instead of a catalog.

   Add a project by copying the template at the bottom of this file.

   Fields
     id            short and stable, lower case; used for the card's anchor
     name          the project's name
     industry      Automotive, Fashion, Logistics, Wine, Insurance, Hospitality…
                   (a sector, not a service: it feeds the filter of the first three services)
     eventType     only for projects that are events, invitations or RSVP experiences: 'Weddings',
                   'Corporate' or 'Private Celebrations'. It feeds the filter of 004 You're Invited.
     services      ids from js/solutions/solutions.js:
                   'get-noticed' | 'build-anticipation' | 'make-an-impression' | 'youre-invited'
                   Assign a project only to a service its finished work demonstrates.
     status        'live'            a working experience exists online
                   'in-development'  being built
                   'concept'         an INVITÉ idea, not a commissioned project (it may still be a working website)
     projectType   what kind of project it is, e.g. 'Client project', 'Concept'
     year          optional, e.g. '2026'
     description   one or two sentences, true to what was actually made
     deliverables  optional short list of what the project contains
     coverImage    a real image of the project, a path inside the site (no leading slash,
                   so it also works from a GitHub Pages sub-folder). No cover, no card.
     coverSrcset   optional srcset for that image
     coverSize     optional [width, height] of coverImage, so the page can reserve its space
     coverPosition optional CSS object-position for the card crop, e.g. '60% 30%'
     coverAlt      what the image shows, in one sentence
     language      optional, e.g. 'Georgian': the language the experience is written in
     screens       optional, for catalogs set as spreads (004 You're Invited): up to three real screens of the live
                   experience, in the order a visitor meets them. Each is
                   { image, srcset?, size?: [width, height], alt, label? }. Without screens, the cover is shown alone.
     previewTone   optional, a colour (#rrggbb) taken from the experience itself, set behind its screens
     hint          optional, one short line on how to try it, e.g. 'Made for phones. Tap the envelope to begin.'
     caseStudyUrl  internal route of the case study ('work/jetour/'); no route, no button
     liveUrl       a verified, working https address of the live experience; opens in a new tab.
                   Leave it out unless it really works: no URL, no "Explore Live Experience".
                   It is also ignored unless the status is 'live' or 'concept' (a concept can be a working demo).
   ========================================================================== */

export const projects = [
  {
    id: 'casa-gelso',
    name: 'Casa Gelso',
    industry: 'Fashion',
    eventType: 'Corporate',
    services: ['build-anticipation'],
    status: 'live',
    projectType: 'Client project',
    year: '2026',
    description: 'A luxury fashion house opening in Tbilisi, introduced in three acts and three languages: an illustrated teaser, a brand reveal and a private invitation with RSVP.',
    deliverables: ['Teaser film', 'Brand reveal', 'Invitation and RSVP', 'English, Georgian, Italian'],
    coverImage: 'assets/img/work/casa-gelso/casa-cover-800.webp',
    coverSrcset: 'assets/img/work/casa-gelso/casa-cover-480.webp 480w, assets/img/work/casa-gelso/casa-cover-800.webp 800w, assets/img/work/casa-gelso/casa-cover-1179.webp 1179w',
    coverSize: [1179, 1475],
    coverPosition: '50% 22%',
    coverAlt: 'Watercolour fashion illustration from the Casa Gelso teaser: a woman in a long black gown printed with gold hearts, beside a vintage microphone.',
    caseStudyUrl: 'work/casa-gelso/',
    liveUrl: 'https://digitalinvitee.github.io/casa-gelso/'
  },
  {
    id: 'jetour',
    name: 'JETOUR',
    industry: 'Automotive',
    eventType: 'Corporate',
    services: ['build-anticipation'],
    status: 'live',
    projectType: 'Client project',
    year: '2026',
    description: 'A private drive from Tbilisi to Orbeti, announced by a bilingual invitation that behaves like the car\'s own display: a timed intro film, a live countdown, the agenda and a two-path RSVP.',
    deliverables: ['Intro film', 'Live countdown', 'Agenda', 'RSVP', 'Georgian, English'],
    coverImage: 'assets/img/work/jetour/jetour-cover-800.webp',
    coverSrcset: 'assets/img/work/jetour/jetour-cover-800.webp 800w, assets/img/work/jetour/jetour-cover-1280.webp 1280w, assets/img/work/jetour/jetour-cover-1704.webp 1704w',
    coverSize: [1704, 923],
    coverPosition: '62% 40%',
    coverAlt: 'A driver leaning on a red Jetour under studio light, from the campaign imagery used in the invitation.',
    caseStudyUrl: 'work/jetour/',
    liveUrl: 'https://digitalinvitee.github.io/JETOUR/'
  },

  /* 002 Make an impression. Two finished websites made by the studio as its own concepts. The screens are real: KAI's
     were captured from its own code (1600 × 1000 desktop, 390 × 844 phone), SOLÉA HOUSE's from screenshots of the live site. */
  {
    id: 'kai',
    name: 'KAI',
    industry: 'Hospitality',
    services: ['make-an-impression'],
    status: 'live',
    projectType: 'Concept',
    year: '2026',
    description: 'An immersive restaurant website combining refined Japanese-inspired aesthetics, interactive menus and a thoughtful reservation experience.',
    deliverables: ['Restaurant website', 'Interactive menu', 'Reservation flow', 'English, German'],
    coverImage: 'assets/img/work/kai/kai-shot-hero-960.webp',
    coverSrcset: 'assets/img/work/kai/kai-shot-hero-960.webp 960w, assets/img/work/kai/kai-shot-hero-1600.webp 1600w',
    coverSize: [1600, 1000],
    coverAlt: 'The first screen of the KAI website: a chef at a hinoki counter in low light, the word KAI in large letters and a button to reserve a table.',
    liveUrl: 'https://digitalinvitee.github.io/KAI/'
  },
  {
    id: 'solea-house',
    name: 'SOLÉA HOUSE',
    industry: 'Hospitality',
    services: ['make-an-impression'],
    status: 'live',
    projectType: 'Concept',
    year: '2026',
    description: 'A Mediterranean-inspired boutique hotel website combining editorial design, immersive imagery and an elegant guest experience.',
    coverImage: 'assets/img/work/solea-house/solea-shot-hero-960.webp',
    coverSrcset: 'assets/img/work/solea-house/solea-shot-hero-960.webp 960w, assets/img/work/solea-house/solea-shot-hero-1600.webp 1600w',
    coverSize: [1600, 789],
    coverAlt: 'The first screen of the SOLÉA HOUSE website: a pool terrace with two loungers among trees, and the line Not just a stay. A feeling.',
    liveUrl: 'https://digitalinvitee.github.io/solea-house/'
  },
  /* A residential website concept. SAVANE is a fictional development made by the studio for its portfolio: the
     apartments, prices, availability and contact details on the site are demo data, and the site says so. Its status is
     'concept' (not client work); it is a working website, so its live address is shown. The screens are real, captured
     from the live site (1600 × 1000 desktop, 390 × 844 phone). The 360° tour on the site is a labelled placeholder. */
  {
    id: 'savane',
    name: 'SAVANE Residences',
    industry: 'Real Estate',
    services: ['make-an-impression'],
    status: 'concept',
    projectType: 'Residential Website Concept',
    language: 'English, Georgian',
    year: '2026',
    description: 'A residential website concept for a fictional development in Tbilisi: architecture and lifestyle told as one story, three residence types with floor plans, a 3D building explorer and an apartment search, built on clearly labelled demo data.',
    deliverables: ['3D building explorer', 'Apartment search and filters', 'Floor plans and residence details', 'Interiors and amenities', 'Consultation requests', 'English, Georgian'],
    coverImage: 'assets/img/work/savane/savane-shot-hero-960.webp',
    coverSrcset: 'assets/img/work/savane/savane-shot-hero-960.webp 960w, assets/img/work/savane/savane-shot-hero-1600.webp 1600w',
    coverSize: [1600, 1000],
    coverAlt: 'The first screen of the SAVANE Residences website: the line A quieter kind of luxury beside a stone residential building with planted terraces at golden hour.',
    caseStudyUrl: 'work/savane/',
    liveUrl: 'https://digitalinvitee.github.io/savane/'
  },

  /* 004 You're Invited. Two finished wedding invitations, both live. Their screens are real: captured from the
     invitations themselves at phone size (390 × 844, shown at 1× and 2×). Nothing here is a mock-up.
     Both are written in Georgian. Add the next invitation below these two, in the same shape. */
  {
    id: 'oto-da-tako',
    name: 'Oto & Tako',
    eventType: 'Weddings',
    services: ['youre-invited'],
    status: 'live',
    projectType: 'Wedding invitation',
    language: 'Georgian',
    year: '2026',
    description: 'A wedding invitation in deep green and cream, written in Georgian. A tap opens the sealed envelope onto a lace card with the couple\'s names, a polaroid collage and the day\'s schedule, with music and a reply form for guests.',
    deliverables: ['Envelope opening', 'Photo collage', 'Schedule with map links', 'Music', 'RSVP form'],
    hint: 'Made for phones. Tap the envelope to begin, and keep the sound on.',
    previewTone: '#1d2918',
    screens: [
      {
        image: 'assets/img/work/oto-da-tako/oto-m-opening-780.webp',
        srcset: 'assets/img/work/oto-da-tako/oto-m-opening-390.webp 390w, assets/img/work/oto-da-tako/oto-m-opening-780.webp 780w',
        size: [390, 844],
        label: 'Sealed envelope',
        alt: 'The first screen of the Oto & Tako invitation: a closed green envelope wrapped in a lace band and sealed with wax, with two butterflies, on dark green.'
      },
      {
        image: 'assets/img/work/oto-da-tako/oto-m-invitation-780.webp',
        srcset: 'assets/img/work/oto-da-tako/oto-m-invitation-390.webp 390w, assets/img/work/oto-da-tako/oto-m-invitation-780.webp 780w',
        size: [390, 844],
        label: 'Invitation',
        alt: 'The opened invitation: a Save the Date card in a green envelope with white lilies, a lace frame holding the couple\'s names, a gramophone and a tag for the wedding schedule.'
      },
      {
        image: 'assets/img/work/oto-da-tako/oto-m-program-780.webp',
        srcset: 'assets/img/work/oto-da-tako/oto-m-program-390.webp 390w, assets/img/work/oto-da-tako/oto-m-program-780.webp 780w',
        size: [390, 844],
        label: 'Schedule',
        alt: 'The wedding schedule, opened as a torn-edge paper card hanging from a clip, listing four timed events.'
      }
    ],
    coverImage: 'assets/img/work/oto-da-tako/oto-m-invitation-780.webp',
    coverSrcset: 'assets/img/work/oto-da-tako/oto-m-invitation-390.webp 390w, assets/img/work/oto-da-tako/oto-m-invitation-780.webp 780w',
    coverSize: [780, 1688],
    coverPosition: '50% 8%',
    coverAlt: 'The opened Oto & Tako invitation: a Save the Date card in a green envelope with white lilies, a lace frame holding the couple\'s names, a gramophone and a tag for the wedding schedule.',
    liveUrl: 'https://digitalinvitee.github.io/oto-da-tako/'
  },
  {
    id: 'giorgi-da-mariami',
    name: 'Giorgi & Mariami',
    eventType: 'Weddings',
    services: ['youre-invited'],
    status: 'live',
    projectType: 'Wedding invitation',
    language: 'Georgian',
    year: '2026',
    description: 'A wedding invitation in parchment and espresso, written in Georgian. A tap opens the sealed envelope; scrolling leads through the schedule with map links, an animated illustration, the dress code and a reply form, with music alongside.',
    deliverables: ['Envelope opening', 'Animated illustration', 'Schedule with map links', 'Dress code', 'Music', 'RSVP form'],
    hint: 'Made for phones. Tap the envelope to begin, and keep the sound on.',
    previewTone: '#3b2620',
    screens: [
      {
        image: 'assets/img/work/giorgi-da-mariami/gm-m-sealed-780.webp',
        srcset: 'assets/img/work/giorgi-da-mariami/gm-m-sealed-390.webp 390w, assets/img/work/giorgi-da-mariami/gm-m-sealed-780.webp 780w',
        size: [390, 844],
        label: 'Sealed envelope',
        alt: 'The first screen of the Giorgi & Mariami invitation: a closed brown envelope with an olive wax seal bearing the couple\'s monogram, on parchment.'
      },
      {
        image: 'assets/img/work/giorgi-da-mariami/gm-m-opened-780.webp',
        srcset: 'assets/img/work/giorgi-da-mariami/gm-m-opened-390.webp 390w, assets/img/work/giorgi-da-mariami/gm-m-opened-780.webp 780w',
        size: [390, 844],
        label: 'Opened',
        alt: 'The envelope opened, with the invitation card showing the couple\'s names and the date, and a ring tucked in at the bottom of the card.'
      },
      {
        image: 'assets/img/work/giorgi-da-mariami/gm-m-scene-780.webp',
        srcset: 'assets/img/work/giorgi-da-mariami/gm-m-scene-390.webp 390w, assets/img/work/giorgi-da-mariami/gm-m-scene-780.webp 780w',
        size: [390, 844],
        label: 'Animated scene',
        alt: 'Further down the invitation: an illustrated wedding couple in a dining room with a cupid above, between the schedule and the dress code.'
      }
    ],
    coverImage: 'assets/img/work/giorgi-da-mariami/gm-m-opened-780.webp',
    coverSrcset: 'assets/img/work/giorgi-da-mariami/gm-m-opened-390.webp 390w, assets/img/work/giorgi-da-mariami/gm-m-opened-780.webp 780w',
    coverSize: [780, 1688],
    coverPosition: '50% 30%',
    coverAlt: 'The Giorgi & Mariami envelope opened, with the invitation card showing the couple\'s names and the date, and a ring tucked in at the bottom of the card.',
    liveUrl: 'https://digitalinvitee.github.io/giorgi-da-mariami/'
  },
  {
    id: 'davit-da-keto',
    name: 'Davit & Keto',
    eventType: 'Weddings',
    services: ['youre-invited'],
    status: 'live',
    projectType: 'Wedding invitation',
    language: 'Georgian, Russian',
    year: '2026',
    description: 'A wedding invitation in deep wine and ivory, in Georgian and Russian. A tap opens the lace envelope; the invitation holds the day’s programme with a map link, a countdown, music and a reply form for guests.',
    deliverables: ['Envelope opening', 'Programme with map link', 'Countdown', 'Music', 'RSVP form', 'Georgian, Russian'],
    hint: 'Made for phones. Tap the envelope to begin, and keep the sound on.',
    previewTone: '#4a0f17',
    screens: [
      {
        image: 'assets/img/work/davit-da-keto/dk-m-sealed-780.webp',
        srcset: 'assets/img/work/davit-da-keto/dk-m-sealed-390.webp 390w, assets/img/work/davit-da-keto/dk-m-sealed-780.webp 780w',
        size: [390, 844],
        label: 'Sealed envelope',
        alt: 'The first screen of the Davit & Keto invitation: the couple’s names in script above an ivory lace envelope with their initials, on deep wine.'
      },
      {
        image: 'assets/img/work/davit-da-keto/dk-m-details-780.webp',
        srcset: 'assets/img/work/davit-da-keto/dk-m-details-390.webp 390w, assets/img/work/davit-da-keto/dk-m-details-780.webp 780w',
        size: [390, 844],
        label: 'Programme',
        alt: 'The wedding programme in Georgian: the date, three times from 18:00 to 19:00, the restaurant and a button to open the location.'
      },
      {
        image: 'assets/img/work/davit-da-keto/dk-m-countdown-780.webp',
        srcset: 'assets/img/work/davit-da-keto/dk-m-countdown-390.webp 390w, assets/img/work/davit-da-keto/dk-m-countdown-780.webp 780w',
        size: [390, 844],
        label: 'Countdown',
        alt: 'The countdown to the wedding in Georgian, signed with the couple’s names.'
      }
    ],
    coverImage: 'assets/img/work/davit-da-keto/dk-m-sealed-780.webp',
    coverSrcset: 'assets/img/work/davit-da-keto/dk-m-sealed-390.webp 390w, assets/img/work/davit-da-keto/dk-m-sealed-780.webp 780w',
    coverSize: [780, 1688],
    coverPosition: '50% 25%',
    coverAlt: 'The Davit & Keto invitation: the couple’s names above a lace envelope sealed with their initials, on deep wine.',
    liveUrl: 'https://digitalinvitee.github.io/davitidaketo/'
  },
  /* A birthday invitation, live, written in Georgian. Screens captured from the invitation at phone size (390 × 844,
     at 1× and 2×). It carries the guest of honour's first name, the date and the venue: confirm she agrees to it being shown. */
  {
    id: 'ana-birthday',
    name: 'Ana’s 37th',
    eventType: 'Private Celebrations',
    services: ['youre-invited'],
    status: 'live',
    projectType: 'Birthday invitation',
    language: 'Georgian',
    year: '2026',
    description: 'A birthday invitation in cream and rose, written in Georgian. A sealed envelope opens onto an illustrated cover, then the evening’s programme, the dress code and notes for the night, and a reply form, with music alongside.',
    deliverables: ['Envelope opening', 'Illustrated cover', 'Programme', 'Dress code and notes', 'Music', 'RSVP form', 'Map link'],
    hint: 'Made for phones. Tap the envelope to begin, and keep the sound on.',
    previewTone: '#7a3b46',
    screens: [
      {
        image: 'assets/img/work/ana-birthday/ana-m-cover-780.webp',
        srcset: 'assets/img/work/ana-birthday/ana-m-cover-390.webp 390w, assets/img/work/ana-birthday/ana-m-cover-780.webp 780w',
        size: [390, 844],
        label: 'Cover',
        alt: 'The cover of the birthday invitation: Ana’s 37th Birthday Party and the date in rose script, over an illustration of a woman in a pink gown at an evening party with string lights.'
      },
      {
        image: 'assets/img/work/ana-birthday/ana-m-program-780.webp',
        srcset: 'assets/img/work/ana-birthday/ana-m-program-390.webp 390w, assets/img/work/ana-birthday/ana-m-program-780.webp 780w',
        size: [390, 844],
        label: 'Programme',
        alt: 'The evening programme in Georgian on cream, six times from 20:00, each with one line about that moment.'
      },
      {
        image: 'assets/img/work/ana-birthday/ana-m-rsvp-780.webp',
        srcset: 'assets/img/work/ana-birthday/ana-m-rsvp-390.webp 390w, assets/img/work/ana-birthday/ana-m-rsvp-780.webp 780w',
        size: [390, 844],
        label: 'RSVP',
        alt: 'The reply card in Georgian: a name field, two attendance choices, a confirm button and the venue with a map link.'
      }
    ],
    coverImage: 'assets/img/work/ana-birthday/ana-m-cover-780.webp',
    coverSrcset: 'assets/img/work/ana-birthday/ana-m-cover-390.webp 390w, assets/img/work/ana-birthday/ana-m-cover-780.webp 780w',
    coverSize: [780, 1688],
    coverPosition: '50% 20%',
    coverAlt: 'The cover of Ana’s birthday invitation: her name, the age and the date in rose script over an illustrated evening party.',
    liveUrl: 'https://digitalinvitee.github.io/ANAS-BIRTHDAY/'
  },
  /* A birthday invitation template in English. Its address is a placeholder and its reply form shows a thank-you
     without saving the answer, so it is labelled as a template, not a client invitation. */
  {
    id: 'mary-21',
    name: 'Mary’s 21st',
    eventType: 'Private Celebrations',
    services: ['youre-invited'],
    status: 'live',
    projectType: 'Birthday invitation template',
    language: 'English',
    year: '2026',
    description: 'A birthday invitation template styled as a newspaper front page: “Breaking News”, the date, time and dress code, a photo page, a song, a reply form and a countdown.',
    deliverables: ['Newspaper-style cover', 'Details and dress code', 'Photo page', 'Music', 'Reply form', 'Countdown'],
    previewTone: '#2a2522',
    screens: [
      {
        image: 'assets/img/work/mary-21/mary-m-cover-780.webp',
        srcset: 'assets/img/work/mary-21/mary-m-cover-390.webp 390w, assets/img/work/mary-21/mary-m-cover-780.webp 780w',
        size: [390, 844],
        label: 'Cover',
        alt: 'The cover of the birthday invitation: Breaking News in blackletter, Mary is turning 21, on cream newsprint.'
      },
      {
        image: 'assets/img/work/mary-21/mary-m-details-780.webp',
        srcset: 'assets/img/work/mary-21/mary-m-details-390.webp 390w, assets/img/work/mary-21/mary-m-details-780.webp 780w',
        size: [390, 844],
        label: 'Details',
        alt: 'The details page: the date, the time and the venue in framed newspaper columns.'
      },
      {
        image: 'assets/img/work/mary-21/mary-m-rsvp-780.webp',
        srcset: 'assets/img/work/mary-21/mary-m-rsvp-390.webp 390w, assets/img/work/mary-21/mary-m-rsvp-780.webp 780w',
        size: [390, 844],
        label: 'Reply',
        alt: 'The reply form: a name field, two attendance choices, a message and a submit button.'
      }
    ],
    coverImage: 'assets/img/work/mary-21/mary-m-cover-780.webp',
    coverSrcset: 'assets/img/work/mary-21/mary-m-cover-390.webp 390w, assets/img/work/mary-21/mary-m-cover-780.webp 780w',
    coverSize: [780, 1688],
    coverAlt: 'The cover of Mary’s 21st birthday invitation, laid out like a newspaper front page with the headline Breaking News.',
    liveUrl: 'https://digitalinvitee.github.io/mary-s-21-birthday-/'
  },
  /* A corporate event invitation. NEXORA and its summit are fictional (the site's own footer says so): a studio
     concept that works end to end, except that its RSVP runs in presentation mode and stores nothing. Its screens are
     real, captured from the live site at phone size (390 × 844, at 1× and 2×) and on desktop (1600 × 1000). */
  {
    id: 'nexora',
    name: 'NEXORA — Partner Summit 2026',
    industry: 'Corporate',
    eventType: 'Corporate',
    services: ['youre-invited'],
    status: 'live',
    projectType: 'Corporate Event Experience · Studio concept',
    language: 'Georgian, English',
    year: '2026',
    description: 'A dedicated website for a corporate partner summit, in Georgian and English. Guests find the date, venue, dress code and evening programme in one place, then answer in four short steps and receive a guest pass and a calendar file.',
    deliverables: ['Event presentation', 'Venue with map and calendar links', 'Programme and countdown', 'Four-step RSVP', 'Guest pass', 'Georgian, English'],
    hint: 'Works on any screen. Try the RSVP: it runs in presentation mode and stores nothing.',
    previewTone: '#111b2a',
    screens: [
      {
        image: 'assets/img/work/nexora/nexora-m-hero-780.webp',
        srcset: 'assets/img/work/nexora/nexora-m-hero-390.webp 390w, assets/img/work/nexora/nexora-m-hero-780.webp 780w',
        size: [390, 844],
        label: 'Invitation',
        alt: 'The first screen of the NEXORA invitation on a phone: Annual Partner Summit 2026 over a lit glass building at dusk, with the date, time, venue and a Confirm attendance button.'
      },
      {
        image: 'assets/img/work/nexora/nexora-m-program-780.webp',
        srcset: 'assets/img/work/nexora/nexora-m-program-390.webp 390w, assets/img/work/nexora/nexora-m-program-780.webp 780w',
        size: [390, 844],
        label: 'Programme',
        alt: 'The evening programme on a phone: The evening ahead, with timed steps from guest arrival at 17:00 to the partner summit.'
      },
      {
        image: 'assets/img/work/nexora/nexora-m-pass-780.webp',
        srcset: 'assets/img/work/nexora/nexora-m-pass-390.webp 390w, assets/img/work/nexora/nexora-m-pass-780.webp 780w',
        size: [390, 844],
        label: 'Guest pass',
        alt: 'After the RSVP: You are on the guest list, a note that this demo did not send the reply, and a dark guest pass with the guest name, company, date and time.'
      }
    ],
    coverImage: 'assets/img/work/nexora/nexora-shot-hero-960.webp',
    coverSrcset: 'assets/img/work/nexora/nexora-shot-hero-960.webp 960w, assets/img/work/nexora/nexora-shot-hero-1600.webp 1600w',
    coverSize: [1600, 1000],
    coverAlt: 'The first screen of the NEXORA website: Annual Partner Summit 2026 in a light serif over a glass building at dusk, with the date, time, venue and a Confirm attendance button.',
    caseStudyUrl: 'work/nexora/',
    liveUrl: 'https://digitalinvitee.github.io/nexora/'
  }

  /* ── Template: copy, fill in, and paste above (keep a comma after the previous project) ──
  ,{
    id: 'your-project',
    name: 'Project name',
    industry: 'Automotive',
    // eventType: 'Corporate',           // only for event or invitation projects (feeds the filter of 004)
    services: ['get-noticed'],
    status: 'in-development',            // 'live' | 'in-development' | 'concept'
    projectType: 'Concept',              // e.g. 'Client project', 'Concept'
    year: '2026',
    description: 'One or two sentences about what was actually made.',
    deliverables: ['Animated HTML5 banners', 'Social creatives'],
    coverImage: 'assets/img/work/your-project/cover-800.webp',
    coverAlt: 'What the cover image shows.',
    caseStudyUrl: 'work/your-project/'    // only once that page exists
    // liveUrl: 'https://…'              // only once the live experience really works
  }
  ── Next wedding or event invitation (004 You're Invited): copy Oto & Tako above, change the id, name, text,
     screens (up to three real screens of the live invitation, 390 × 844 at 1× and 2×) and liveUrl. Use a real
     screen, never a stock photo or a mock-up.
  ── Not published yet (each needs real material first; do not mark any of them as client work):
     · Ideas still to be made: Automotive Campaign · Logistics Advertising Campaign · Wine Product Campaign ·
       Insurance Campaign (status 'concept', and only with a real cover image)
  */
];

export const STATUS_LABEL = { live: 'Live', 'in-development': 'In development', concept: 'Concept' };

/* A project is shown only if it has what a card needs: a name, a cover image with a description,
   and a known status. Anything else is quietly left out rather than shown half-finished. */
export const isShowable = (p) => !!(p && p.name && p.coverImage && p.coverAlt && STATUS_LABEL[p.status]);

/* The projects of one service, in list order. */
export const projectsFor = (serviceId) => projects.filter((p) => isShowable(p) && Array.isArray(p.services) && p.services.includes(serviceId));
