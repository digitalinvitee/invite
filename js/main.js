/* ==========================================================================
   INVITÉ Studio — entry point.
   Each module starts independently: if one fails, the rest of the page still works.
   ========================================================================== */

import { initNavigation } from './nav/Navigation.js?v=2612211112';

const page = document.body.dataset.page;

function safe(name, fn) {
  try { const r = fn(); if (r && typeof r.catch === 'function') r.catch((e) => console.error(`[INVITÉ] ${name}`, e)); }
  catch (e) { console.error(`[INVITÉ] ${name}`, e); }
}

function start() {
  safe('navigation', () => initNavigation());

  if (page === 'home') {
    safe('home-motion', () => import('./home/HomeMotion.js?v=2612211112').then((m) => m.initHomeMotion()));
    safe('contact', () => import('./contact/ContactForm.js?v=2612211112').then((m) => m.initContactForm()));
    safe('screens', () => import('./screens/Screens.js?v=2612211112').then((m) => m.initScreens()));
    safe('front', () => import('./home/Front.js?v=2612211112').then((m) => m.initFront()));
    safe('orbit', () => import('./home/Orbit.js?v=2612211112').then((m) => m.initOrbit()));
    safe('showcase', () => import('./home/Showcase.js?v=2612211112').then((m) => m.initShowcase()));
  }

  if (page === 'gallery') {
    safe('gallery', () => import('./work/Gallery.js?v=2612211112').then((m) => m.initGallery()));
  }

  if (page === 'service') {
    safe('screens', () => import('./screens/Screens.js?v=2612211112').then((m) => m.initScreens()));
    if (document.querySelector('.inv-play')) safe('envelopes', () => import('./play/EnvelopeGame.js?v=2612211112').then((m) => m.initEnvelopeGame()));
    if (document.querySelector('.inv-page')) safe('invite-page', () => import('./play/InvitePage.js?v=2612211112').then((m) => m.initInvitePage()));
    if (document.querySelector('.cam-page')) safe('campaign-page', () => import('./campaigns/CampaignPage.js?v=2612211112').then((m) => m.initCampaignPage()));
    if (document.querySelector('.web-page')) safe('website-page', () => import('./websites/WebsitePage.js?v=2612211112').then((m) => m.initWebsitePage()));
  }

  if (page === 'case') {
    safe('case', () => import('./work/CaseStudy.js?v=2612211112').then((m) => m.initCaseStudy()));
  }

  safe('whatsapp', () => import('./contact/WhatsAppLinks.js?v=2612211112').then((m) => { m.initWhatsAppLinks(); m.initWhatsAppFloat(); }));
  safe('analytics', () => import('./analytics/Analytics.js?v=2612211112').then((m) => m.initAnalytics()));
  safe('motion', () => import('./motion/Motion.js?v=2612211112').then((m) => m.initMotion()));
}

// The site can start from these modules or, for pages opened straight from a folder, from the
// single-file copy in js/offline.js. Whichever runs first starts it; the other stands down.
if (!window.__inviteStarted) {
  window.__inviteStarted = true;
  start();
}
