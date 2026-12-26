/* Work gallery: the four links at the top show one direction or all of them. The address keeps the choice
   (work/#weddings opens the invitations and scrolls to the weddings), so links from the home page land in the right place.
   Without this script every group is simply visible. */

const SUB = { corporate: 'youre-invited', weddings: 'youre-invited', birthdays: 'youre-invited' };

export function initGallery() {
  const groups = Array.from(document.querySelectorAll('[data-gal-group]'));
  const links = Array.from(document.querySelectorAll('[data-gal-filter]'));
  if (!groups.length) return;

  const show = (hash, scroll) => {
    const id = (hash || '').replace('#', '');
    const wanted = SUB[id] || (groups.some((g) => g.dataset.galGroup === id) ? id : '*');
    groups.forEach((g) => { g.hidden = wanted !== '*' && g.dataset.galGroup !== wanted; });
    links.forEach((a) => { if (a.dataset.galFilter === wanted) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const target = id && document.getElementById(id);
    if (scroll && target && SUB[id]) target.scrollIntoView({ block: 'start' });
  };

  links.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const hash = a.dataset.galFilter === '*' ? '' : '#' + a.dataset.galFilter;
    history.replaceState(null, '', hash || location.pathname + location.search);
    show(hash, false);
  }));
  window.addEventListener('hashchange', () => show(location.hash, true));
  show(location.hash, true);
}
