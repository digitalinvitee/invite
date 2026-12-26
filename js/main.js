/* ==========================================================================
   INVITÉ Studio — entry point.
   Each module starts independently: if one fails, the rest of the page still works.
   ========================================================================== */

import { initNavigation } from './nav/Navigation.js?v=2612221821';

const page = document.body.dataset.page;

function safe(name, fn) {
  try { const r = fn(); if (r && typeof r.catch === 'function') r.catch((e) => console.error(`[INVITÉ] ${name}`, e)); }
  catch (e) { console.error(`[INVITÉ] ${name}`, e); }
}

function start() {
  safe('navigation', () => initNavigation());

  if (page === 'home') {
    safe('party', () => import('./home/Party.js?v=2612221821').then((m) => m.initParty()));
    safe('stories', () => import('./home/Stories.js?v=2612221821').then((m) => m.initStories()));
    safe('home-motion', () => import('./home/HomeMotion.js?v=2612221821').then((m) => m.initHomeMotion()));
    safe('contact', () => import('./contact/ContactForm.js?v=2612221821').then((m) => m.initContactForm()));
    safe('screens', () => import('./screens/Screens.js?v=2612221821').then((m) => m.initScreens()));
    safe('prices', () => import('./home/Prices.js?v=2612221821').then((m) => m.initPrices()));
    safe('scenes', () => import('./home/Scenes.js?v=2612221821').then((m) => m.initScenes()));
  }

  if (page === 'gallery') {
    safe('gallery', () => import('./work/Gallery.js?v=2612221821').then((m) => m.initGallery()));
  }

  if (page === 'service') {
    safe('screens', () => import('./screens/Screens.js?v=2612221821').then((m) => m.initScreens()));
    if (document.querySelector('.inv-shop')) {
      safe('catalogue', () => import('./invitations/Catalogue.js?v=2612221821').then((m) => m.initCatalogue()));
      safe('demo', () => import('./invitations/Demo.js?v=2612221821').then((m) => m.initDemo()));
      safe('invitation-extras', () => import('./invitations/Extras.js?v=2612221821').then((m) => m.initExtras()));
    }
    if (document.querySelector('.cam-page')) safe('campaign-page', () => import('./campaigns/CampaignPage.js?v=2612221821').then((m) => m.initCampaignPage()));
    if (document.querySelector('[data-story]')) safe('stories', () => import('./home/Stories.js?v=2612221821').then((m) => m.initStories()));
  }

  if (page === 'case') {
    safe('case', () => import('./work/CaseStudy.js?v=2612221821').then((m) => m.initCaseStudy()));
  }

  safe('whatsapp', () => import('./contact/WhatsAppLinks.js?v=2612221821').then((m) => { m.initWhatsAppLinks(); m.initWhatsAppFloat(); }));
  safe('analytics', () => import('./analytics/Analytics.js?v=2612221821').then((m) => m.initAnalytics()));
  safe('motion', () => import('./motion/Motion.js?v=2612221821').then((m) => m.initMotion()));
}

// The site can start from these modules or, for pages opened straight from a folder, from the
// single-file copy in js/offline.js. Whichever runs first starts it; the other stands down.
if (!window.__inviteStarted) {
  window.__inviteStarted = true;
  start();
}
