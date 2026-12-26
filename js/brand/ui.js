/* Behaviour of the design-system components. Each works on any page that has the markup. */
import { bounce, popIn } from './motion.js';

/* buttons with data-show filter the elements with data-kind inside data-filter="#list" */
export function initFilters(root = document) {
  root.querySelectorAll('.iv-filter').forEach((bar) => {
    const list = root.querySelector(bar.dataset.filter), said = bar.parentElement.querySelector('[aria-live]');
    if (!list) return;
    const items = [...list.querySelectorAll('[data-kind]')];
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      bar.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const kind = b.dataset.show;
      items.forEach((el) => { el.hidden = Boolean(kind) && el.dataset.kind !== kind; });
      list.classList.toggle('is-filtered', Boolean(kind));
      if (said) said.textContent = said.dataset.text.replace('#', items.filter((el) => !el.hidden).length);
    });
  });
}

export function initInvites(root = document) {
  root.querySelectorAll('.iv-invite').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    if (open) popIn(b.querySelector('[data-seal]')); else bounce(b.querySelector('[data-seal]'), 6);
  }));
}

/* required fields: the message appears when the visitor leaves the field or sends the form */
export function initForms(root = document) {
  root.querySelectorAll('.iv-form').forEach((form) => {
    const check = (input) => {
      const error = form.querySelector(`#${input.id}-error`), bad = !input.value.trim();
      input.setAttribute('aria-invalid', String(bad));
      if (error) error.textContent = bad ? error.dataset.text : '';
      return !bad;
    };
    const fields = [...form.querySelectorAll('.iv-input[required]')];
    fields.forEach((i) => {
      i.addEventListener('blur', () => { if (i.value || i.hasAttribute('aria-invalid')) check(i); });
      i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') === 'true') check(i); });
    });
    form.addEventListener('submit', (e) => {
      const bad = fields.filter((i) => !check(i));
      if (bad.length) { e.preventDefault(); e.stopImmediatePropagation(); bad[0].focus(); }
    });
  });
}
