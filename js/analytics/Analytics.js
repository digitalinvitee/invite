/* Google Analytics 4, only with the visitor's consent.

   Nothing loads and nothing is shown until config.analytics.ga4 holds a Measurement ID (G-XXXXXXXXXX).
   With an ID, and only on invitee.ge, a small bar asks once; the answer is kept in this browser as invite.analytics ("yes" or "no").
   Google's script is fetched only after "Allow". A link in the footer ("Analytics settings") asks again.

   What is counted (GA4 events), so the studio can see which pages and buttons bring enquiries:
     whatsapp_click   a WhatsApp link or button          { where: the section or page part }
     generate_lead    the contact form was sent           { method: 'form', category }
     cta_click        "Order", "Plan", "Fill in the form" { label, where }
     price_tab        a tab in the prices section          { service }
     project_open     a project card or link               { project }
   No names, phone numbers or message text are ever sent. */

import { config } from '../config.js?v=2612221821';
import { store } from '../core/store.js?v=2612221821';
import { t } from '../i18n/index.js?v=2612221821';

const KEY = 'analytics';
let id = '';
let loaded = false;

export function initAnalytics() {
  id = (config.analytics && config.analytics.ga4 || '').trim();
  if (!/^G-[A-Z0-9]+$/i.test(id)) return;
  /* only on the live site, so local previews and copies elsewhere never add to the statistics
     (add ?analytics=test to the address to try it on localhost) */
  const live = /^(www\.)?invitee\.ge$/.test(location.hostname);
  if (!live && !/[?&]analytics=test\b/.test(location.search)) return;
  const choice = store.get(KEY, '');
  if (choice === 'yes') load();
  else if (choice !== 'no') ask();
  settingsLink();
  listen();
}

/* the event helper other modules can call (it does nothing without consent) */
export function track(name, params = {}) {
  if (!loaded || typeof window.gtag !== 'function') return;
  window.gtag('event', name, params);
}

function load() {
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { cookie_flags: 'SameSite=Lax;Secure' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.append(s);
}

function ask() {
  if (document.querySelector('.consent')) return;
  const root = document.documentElement;
  const privacy = document.querySelector('a[href$="privacy/"]');
  const bar = document.createElement('div');
  bar.className = 'consent';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', t('consent.label'));
  bar.innerHTML = `<p class="consent__text"></p><div class="consent__actions"><button class="btn btn--primary btn--sm" type="button" data-consent="yes"></button><button class="consent__no" type="button" data-consent="no"></button></div>`;
  const text = bar.querySelector('.consent__text');
  text.textContent = `${t('consent.text')} `;
  if (privacy) {
    const a = document.createElement('a');
    a.href = privacy.getAttribute('href') + '#storage';
    a.textContent = t('consent.more');
    text.append(a);
  }
  bar.querySelector('[data-consent="yes"]').textContent = t('consent.allow');
  bar.querySelector('[data-consent="no"]').textContent = t('consent.decline');
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-consent]');
    if (!b) return;
    store.set(KEY, b.dataset.consent);
    if (b.dataset.consent === 'yes') load();
    bar.classList.remove('is-shown');
    root.classList.remove('has-consent');
    setTimeout(() => bar.remove(), 400);
  });
  document.body.append(bar);
  /* the WhatsApp button moves up by the bar's real height (it changes with the language and the screen) */
  const fit = () => { if (bar.isConnected) root.style.setProperty('--consent-h', `${bar.offsetHeight + 12}px`); };
  window.addEventListener('resize', fit, { passive: true });
  /* On a small screen the bar would lie over the first screen's buttons: it then waits until they have been scrolled past. */
  const inTheWay = () => {
    const top = innerHeight - bar.offsetHeight - 20, left = bar.offsetLeft;
    return Array.from(document.querySelectorAll('.iv-party__go a, .iv-world__foot a, .iv-keys button, .x-hero__actions a, .btn--wa, .cp-hero a, .wx-hero a')).some((a) => { const r = a.getBoundingClientRect(); return r.width && r.bottom > top && r.top < innerHeight && r.right > left; });
  };
  const show = () => {
    if (!bar.isConnected || inTheWay()) return;
    window.removeEventListener('scroll', show);
    fit(); bar.classList.add('is-shown'); root.classList.add('has-consent');
  };
  window.addEventListener('scroll', show, { passive: true });
  requestAnimationFrame(show);
}

/* "Analytics settings" in the footer, next to the privacy notice */
function settingsLink() {
  const privacy = document.querySelector('.foot a[href$="privacy/"]');
  if (!privacy || document.querySelector('[data-consent-open]')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'footer__consent';
  b.dataset.consentOpen = '';
  b.textContent = t('consent.settings');
  b.addEventListener('click', () => { store.remove(KEY); ask(); });
  privacy.parentElement.append(b);
}

/* what is counted: clicks are read in one place, so the rest of the site needs no changes */
function listen() {
  const where = (el) => {
    const s = el.closest('section[id], header, footer, #menu, .wa-float');
    if (!s) return document.body.dataset.page || 'page';
    if (s.classList.contains('wa-float')) return 'floating-button';
    return s.id || s.tagName.toLowerCase();
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a, button');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (/wa\.me\//.test(a.href || '')) { track('whatsapp_click', { where: where(a) }); return; }
    if (a.matches('.pr-tabs [role="tab"]')) { track('price_tab', { service: (a.getAttribute('aria-controls') || '').replace('prices-', '') }); return; }
    const card = a.closest('.wcard, .scene__work a, .gal__item');
    if (card) { track('project_open', { project: (a.querySelector('.wcard__name') || a).textContent.trim().slice(0, 40) }); return; }
    if (a.matches('[data-start-project], .btn--primary, .btn--line') && /#contact|#panel-project|contact/.test(href + (a.dataset.category || ''))) {
      track('cta_click', { label: a.textContent.trim().slice(0, 40), where: where(a) });
    }
  });
  window.addEventListener('invite:lead', (e) => track('generate_lead', { method: 'form', category: (e.detail && e.detail.category) || '' }));
}
