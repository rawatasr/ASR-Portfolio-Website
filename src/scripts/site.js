// Page interactions carried over from the original site.
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function whenVisible(elements, options, run) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      run(entry.target);
      observer.unobserve(entry.target);
    }
  }, options);
  elements.forEach((element) => observer.observe(element));
}

// Fade sections in, and load large backgrounds shortly before they are needed.
whenVisible($$('.reveal'), { threshold: 0.1 }, (el) => el.classList.add('visible'));
whenVisible($$('.lazy-bg'), { rootMargin: '150px 0px' }, (el) => el.classList.add('lazy-bg-loaded'));

// Home portfolio: the section stays in place while the page scrolls, and the cards move
// sideways until the last one is in view. On phones the cards are swiped instead.
const work = document.getElementById('work');
if (work) {
  const row = work.querySelector('.port-grid');
  const cards = [...row.children];
  const dots = $$('.port-dot', work);
  const pinned = matchMedia(`(min-height: 520px) and (prefers-reduced-motion: no-preference)
    and ((min-width: 769px) or (pointer: fine))`);
  const leftOf = (element) => element.getBoundingClientRect().left;
  const scrolled = () => -work.getBoundingClientRect().top;
  let distance = 0; // How far the cards have to move, in pixels.
  let starts = []; // Where each card starts in the row, in pixels.

  // On phones and in narrow windows, dots show which card is at the left edge.
  const markDot = (left) => {
    const gaps = starts.map((start) => Math.abs(start - left));
    const active = gaps.indexOf(Math.min(...gaps));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === active));
  };
  const move = () => {
    if (!distance) return;
    const left = Math.min(Math.max(scrolled(), 0), distance);
    row.style.translate = `${-left}px`;
    markDot(left);
  };
  const measure = () => {
    work.classList.toggle('pinned', pinned.matches);
    distance = pinned.matches ? row.scrollWidth - row.clientWidth : 0;
    starts = cards.map((card) => leftOf(card) - leftOf(row) + row.scrollLeft);
    work.style.setProperty('--distance', `${distance}px`);
    row.style.translate = '';
    move();
  };
  measure();
  pinned.addEventListener('change', measure);
  new ResizeObserver(measure).observe(row);
  addEventListener('scroll', move, { passive: true });
  row.addEventListener('scroll', () => markDot(row.scrollLeft), { passive: true });

  // Cards waiting off screen would otherwise load their image only as they slide in.
  whenVisible([work], { rootMargin: '100% 0px' }, () => {
    for (const image of $$('img', row)) image.loading = 'eager';
  });

  // A sideways swipe on a touchpad moves the cards too, and stops at the first and last one.
  work.addEventListener('wheel', (event) => {
    if (!distance || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    const from = scrolled();
    const to = event.deltaX > 0
      ? Math.max(from, Math.min(from + event.deltaX, distance))
      : Math.min(from, Math.max(from + event.deltaX, 0));
    if (to === from) return;
    if (event.cancelable) event.preventDefault();
    scrollBy({ top: to - from, behavior: 'instant' });
  }, { passive: false });

  // Moving through the links with the keyboard brings each card into view.
  row.addEventListener('focusin', (event) => {
    if (!distance || !event.target.matches(':focus-visible')) return;
    const start = starts[cards.indexOf(event.target.closest('.port-card'))];
    scrollBy({ top: Math.min(start, distance) - scrolled() });
  });
}

// Case study screens: arrows, and dragging with a mouse.
for (const slider of $$('[data-slider]')) {
  const grid = slider.querySelector('.port-grid');
  for (const button of $$('[data-dir]', slider)) {
    button.addEventListener('click', () => grid.scrollBy({ left: button.dataset.dir * 420 }));
  }

  let startX = null;
  let startLeft = 0;
  let dragged = false;
  grid.addEventListener('dragstart', (event) => event.preventDefault());
  grid.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    startX = event.clientX;
    startLeft = grid.scrollLeft;
    dragged = false;
  });
  addEventListener('pointermove', (event) => {
    if (startX === null) return;
    const distance = event.clientX - startX;
    if (Math.abs(distance) > 5) {
      dragged = true;
      grid.classList.add('dragging');
    }
    if (dragged) grid.scrollLeft = startLeft - distance;
  });
  const stop = () => {
    startX = null;
    grid.classList.remove('dragging');
  };
  addEventListener('pointerup', stop);
  addEventListener('pointercancel', stop);
  // Letting go after a drag must not open the project under the mouse.
  grid.addEventListener('click', (event) => {
    if (dragged) event.preventDefault();
    dragged = false;
  }, true);
}

// Hero: fit the name edge to edge, and move it slowly while scrolling.
const heroName = document.getElementById('heroBg');
if (heroName) {
  const hero = heroName.closest('.hero');
  const fit = () => {
    if (innerWidth <= 767 || innerWidth >= 1920) {
      heroName.style.removeProperty('--hero-name-fit-size');
      return;
    }
    // Measure right away. Waiting a frame lets two runs overlap, which leaves the name at 100px.
    heroName.style.setProperty('--hero-name-fit-size', '100px');
    const range = document.createRange();
    range.selectNodeContents(heroName);
    const width = range.getBoundingClientRect().width;
    if (width) heroName.style.setProperty('--hero-name-fit-size', `${(hero.clientWidth / width) * 100}px`);
  };
  fit();
  document.fonts.ready.then(fit);
  new ResizeObserver(fit).observe(hero);

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    addEventListener('scroll', () => {
      if (innerWidth <= 768) return;
      heroName.style.transform = `translate(-50%, calc(-50% + ${scrollY * 0.28}px))`;
    }, { passive: true });
  }
}

// Contact: on a computer, copy the email or phone number and show a short message.
const toast = document.getElementById('toast');
let timer;
for (const link of $$('[data-copy]')) {
  link.addEventListener('click', (event) => {
    if (innerWidth <= 1024 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) return;
    if (link.href.startsWith('tel:')) event.preventDefault();
    navigator.clipboard?.writeText(link.dataset.copy).then(() => {
      toast.textContent = link.dataset.message;
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('show'), 3000);
    }).catch(() => {});
  });
}
