/* Front: the homepage's questions block (css/front.css).

   Questions   a list of questions on the left and the chosen answer in a dark box on the right.
               On a narrow screen the box moves under the chosen question, so the answer is where you tapped.
               Without the script every answer shows in the box, one under another.
   The website and campaign strips move by CSS alone (they stop under the pointer, and on touch screens they scroll). */

export function initFront() {
  questions();
}

function questions() {
  const root = document.querySelector('[data-faq]');
  if (!root) return;
  const list = root.querySelector('[role="tablist"]');
  const box = root.querySelector('.x-faq__box');
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  const narrow = window.matchMedia('(max-width: 64em)');
  root.classList.add('has-js');

  const place = () => {
    const on = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    if (narrow.matches) on.after(box);
    else if (box.previousElementSibling !== list) list.after(box);
  };
  const select = (i, focus) => {
    tabs.forEach((t, n) => {
      const on = n === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[n].hidden = !on;
    });
    place();
    if (focus) tabs[i].focus();
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      select(e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + d + tabs.length) % tabs.length, true);
    });
  });
  narrow.addEventListener('change', place);
  select(0);
}
