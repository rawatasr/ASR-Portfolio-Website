// Work page: the filter and the "More" button. The cards themselves are in card.js.
const list = document.querySelector('.work-list');
const projects = [...list.children];
const filters = [...document.querySelectorAll('[data-filter]')];
const more = document.querySelector('.work-more');
const status = document.querySelector('.work [role="status"]');

// What the visitor chose. The browser tab remembers it, so coming back from a case study shows the same projects.
let state = { filter: 'all', all: false };

const show = () => {
  for (const project of projects) project.hidden = state.filter !== 'all' && project.dataset.type !== state.filter;
  const folded = state.filter === 'all' && !state.all; // A filter shows all of its projects at once.
  list.classList.toggle('folded', folded);
  more.hidden = !folded;
  for (const filter of filters) filter.ariaPressed = filter.dataset.filter === state.filter;
};

const change = (next) => {
  state = { ...state, ...next };
  sessionStorage.setItem('work', JSON.stringify(state));
  // The filter is part of the address, so a link can open the page with only the web apps, for example.
  const address = new URL(location.href);
  if (state.filter === 'all') address.searchParams.delete('type');
  else address.searchParams.set('type', state.filter);
  history.replaceState(null, '', address);
};

const animate = (update) => {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) update();
  else document.startViewTransition(update);
};

const announce = () => {
  status.textContent = `Showing ${projects.filter((project) => project.checkVisibility()).length} projects`;
};

for (const filter of filters) {
  filter.addEventListener('click', () => {
    change({ filter: filter.dataset.filter });
    animate(() => { show(); announce(); }); // The count is only right after the change.
  });
}
more.addEventListener('click', () => {
  const added = projects.filter((project) => project.classList.contains('later'));
  added.forEach((project, i) => {
    project.classList.add('added');
    project.style.setProperty('--turn', i);
  });
  change({ all: true });
  show();
  announce();
  // The button is gone, so the keyboard continues at the first new project.
  added[0].querySelector('a').focus({ preventScroll: true });
});

// Opening the page: a filter in the address wins. After a case study, the list is as the visitor left it.
const read = document.referrer.match(/\/work\/([\w-]+)\/?$/)?.[1];
const type = new URLSearchParams(location.search).get('type');
const visit = performance.getEntriesByType('navigation')[0]?.type;
if (read || visit === 'back_forward' || visit === 'reload') state = { ...state, ...JSON.parse(sessionStorage.getItem('work') ?? '{}') };
if (type) state.filter = filters.some((filter) => filter.dataset.filter === type) ? type : 'all';
const last = read && visit === 'navigate' && projects.find((project) => project.querySelector('a').pathname.endsWith(`/work/${read}/`));
if (last?.classList.contains('later')) state.all = true;
show();
if (last && !last.hidden) last.scrollIntoView({ block: 'center', behavior: 'instant' });

// The covers behind "More" load when the visitor gets near the button, so they are there at once.
new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  projects.forEach((project, i) => { project.querySelector(i % 2 ? '.wide' : '.square').loading = 'eager'; });
  observer.disconnect();
}, { rootMargin: '100% 0px' }).observe(more);
