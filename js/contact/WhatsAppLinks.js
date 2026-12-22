/* WhatsApp actions under projects and in the contact section.

   Markup: <a class="wa-cta" href="#contact" data-wa-text="The message the chat opens with">…</a>
   The message is plain text in the page, so the Georgian build translates it like any other text.
   Here each link becomes a wa.me chat with the studio number from js/config.js (the same helper the
   footer and the contact form use). With no number set, the link keeps its href to the contact form. */

import { whatsappNumber, whatsappUrl } from '../core/whatsapp.js?v=2612221737';

export function initWhatsAppLinks() {
  if (!whatsappNumber()) return;
  const newTab = document.documentElement.lang === 'ka' ? '(იხსნება WhatsApp-ში)' : '(opens WhatsApp)';
  document.querySelectorAll('a[data-wa-text]').forEach((link) => {
    link.href = whatsappUrl(link.dataset.waText.trim());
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

/* On a phone or tablet a round WhatsApp button stays in the corner (css/screens.css, .wa-float). It appears once the
   visitor has scrolled past the first screen and steps aside while the contact section or the footer is on screen,
   where the same buttons are already in view, while a price, a link or a button is behind it, and while the visitor
   scrolls down to read: it never sits on the text being read, and a small scroll up brings it back. */
const WA_ICON = '<svg class="wa-cta__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.7-1.2A9.4 9.4 0 1 0 12 2.6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.7 7.4c.3-.3.8-.3 1 .1l.9 1.6c.2.3.1.7-.1.9l-.5.5a6.3 6.3 0 0 0 3 3l.5-.5c.2-.2.6-.3.9-.1l1.6.9c.4.2.4.7.1 1l-.7.7c-.5.5-1.3.7-2 .4a9.6 9.6 0 0 1-5-5c-.3-.7-.1-1.5.4-2z" fill="currentColor"/></svg>';

export function initWhatsAppFloat() {
  if (!whatsappNumber() || document.querySelector('.wa-float')) return;
  const ka = document.documentElement.lang === 'ka';
  const a = document.createElement('a');
  a.className = 'wa-float';
  a.href = whatsappUrl(ka ? 'გამარჯობა INVITÉ! კითხვა მაქვს.' : 'Hello INVITÉ! I have a question.');
  a.target = '_blank';
  a.rel = 'noopener';
  a.setAttribute('aria-label', ka ? 'მოგვწერეთ WhatsApp-ზე (იხსნება WhatsApp-ში)' : 'Message us on WhatsApp (opens WhatsApp)');
  a.innerHTML = WA_ICON;
  document.body.append(a);

  let past = false, covered = false, blocked = false, up = false, lastY = window.scrollY, queued = false;
  const update = () => a.classList.toggle('is-shown', past && up && !covered && !blocked);
  const keep = Array.from(document.querySelectorAll('.price, [data-eur], .ca-plan__n, main a, main button, main input, main summary'));
  const overSomething = () => {
    const size = a.offsetWidth, gap = 10;
    if (!size) return false;
    const left = a.offsetLeft - gap, top = a.offsetTop - gap, end = a.offsetTop + size + gap;
    return keep.some((p) => { const r = p.getBoundingClientRect(); return r.width && r.right > left && r.bottom > top && r.top < end; });
  };
  const check = () => {
    queued = false;
    const y = Math.max(0, window.scrollY);
    if (Math.abs(y - lastY) > 8) { up = y < lastY; lastY = y; }
    past = window.scrollY > window.innerHeight * .6; blocked = past && up && overSomething(); update();
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      covered = seen.size > 0; update();
    });
    document.querySelectorAll('#contact, .foot').forEach((el) => io.observe(el));
  }
}
