/* ==========================================================================
   INVITÉ Studio — entry point.
   Each module starts independently: if one fails, the rest of the page still works.
   ========================================================================== */

import { initNavigation } from './nav/Navigation.js?v=2612151138';
import { initSignalReveal } from './core/reveal.js?v=2612151138';

const page = document.body.dataset.page;

function safe(name, fn) {
  try { const r = fn(); if (r && typeof r.catch === 'function') r.catch((e) => console.error(`[INVITÉ] ${name}`, e)); }
  catch (e) { console.error(`[INVITÉ] ${name}`, e); }
}

function start() {
  safe('navigation', () => initNavigation());

  if (page === 'home') {
    // The intro module is imported first so it can take over from the inline fallback quickly.
    safe('intro', () => import('./intro/IntroExperience.js?v=2612151138').then((m) => m.initIntro()));
    safe('home-motion', () => import('./home/HomeMotion.js?v=2612151138').then((m) => m.initHomeMotion()));
    safe('contact', () => import('./contact/ContactForm.js?v=2612151138').then((m) => m.initContactForm()));
    safe('prices', () => import('./home/PriceCalculator.js?v=2612151138').then((m) => m.initPriceCalculator()));
    safe('screens', () => import('./screens/Screens.js?v=2612151138').then((m) => m.initScreens()));
    safe('front', () => import('./home/Front.js?v=2612151138').then((m) => m.initFront()));
  }

  if (page === 'gallery') {
    safe('gallery', () => import('./work/Gallery.js?v=2612151138').then((m) => m.initGallery()));
  }

  if (page === 'service') {
    safe('screens', () => import('./screens/Screens.js?v=2612151138').then((m) => m.initScreens()));
    if (document.querySelector('.inv-play')) safe('envelopes', () => import('./play/EnvelopeGame.js?v=2612151138').then((m) => m.initEnvelopeGame()));
    if (document.querySelector('.inv-page')) safe('invite-page', () => import('./play/InvitePage.js?v=2612151138').then((m) => m.initInvitePage()));
    if (document.querySelector('.cam-page')) safe('campaign-page', () => import('./campaigns/CampaignPage.js?v=2612151138').then((m) => m.initCampaignPage()));
  }

  if (page === 'case') {
    safe('case', () => import('./work/CaseStudy.js?v=2612151138').then((m) => m.initCaseStudy()));
  }

  safe('whatsapp', () => import('./contact/WhatsAppLinks.js?v=2612151138').then((m) => { m.initWhatsAppLinks(); m.initWhatsAppFloat(); }));
  safe('footer', () => import('./footer/Footer.js?v=2612151138').then((m) => m.initFooter()));
  safe('analytics', () => import('./analytics/Analytics.js?v=2612151138').then((m) => m.initAnalytics()));
  safe('reveal', () => initSignalReveal());
  safe('motion', () => import('./motion/Motion.js?v=2612151138').then((m) => m.initMotion()));
}

// The site can start from these modules or, for pages opened straight from a folder, from the
// single-file copy in js/offline.js. Whichever runs first starts it; the other stands down.
if (!window.__inviteStarted) {
  window.__inviteStarted = true;
  start();
}
