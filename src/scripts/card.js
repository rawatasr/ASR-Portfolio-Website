// Project cards: with a mouse, the pink "View" circle follows inside the cover.
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const follow = (x, y, target) => {
    const project = target?.closest('.project');
    if (!project) return;
    const box = project.querySelector('.project-cover').getBoundingClientRect();
    project.style.setProperty('--x', `${clamp(x - box.left, 0, box.width)}px`);
    project.style.setProperty('--y', `${clamp(y - box.top, 0, box.height)}px`);
  };
  let mouse = { clientX: -1, clientY: -1 };
  // "pointerover" also covers a card that appears under a mouse that isn't moving.
  for (const type of ['pointerover', 'pointermove']) {
    addEventListener(type, (event) => {
      mouse = event;
      follow(event.clientX, event.clientY, event.target);
    }, { passive: true });
  }

  // The row on the home page moves sideways while the page scrolls, so there the circle has to follow
  // a mouse that isn't moving too. The next frame comes after site.js has moved the cards.
  const row = document.querySelector('.port-grid');
  if (row) {
    addEventListener('scroll', () => requestAnimationFrame(() => {
      const target = document.elementFromPoint(mouse.clientX, mouse.clientY);
      if (row.contains(target)) follow(mouse.clientX, mouse.clientY, target);
    }), { passive: true });
  }
}
