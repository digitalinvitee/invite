/* WhatsApp actions under projects and in the contact section.

   Markup: <a class="wa-cta" href="#contact" data-wa-text="The message the chat opens with">…</a>
   The message is plain text in the page, so the Georgian build translates it like any other text.
   Here each link becomes a wa.me chat with the studio number from js/config.js (the same helper the
   footer and the contact form use). With no number set, the link keeps its href to the contact form. */

import { whatsappNumber, whatsappUrl } from '../core/whatsapp.js';

export function initWhatsAppLinks() {
  if (!whatsappNumber()) return;
  const newTab = document.documentElement.lang === 'ka' ? '(იხსნება WhatsApp-ში)' : '(opens WhatsApp)';
  document.querySelectorAll('a[data-wa-text]').forEach((link) => {
    if (!link.hasAttribute('data-calc-wa')) link.href = whatsappUrl(link.dataset.waText.trim());   // the calculator writes its own message
    link.target = '_blank';
    link.rel = 'noopener';
    if (!link.querySelector('.sr-only')) {
      const hint = document.createElement('span');
      hint.className = 'sr-only';
      hint.textContent = ` ${newTab}`;
      link.append(hint);
    }
  });
}
