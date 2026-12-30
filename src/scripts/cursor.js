// The arrow with the name tag that replaces the mouse pointer. The arrow follows the mouse on a spring,
// and the name follows the arrow a little later.
const cursor = document.getElementById('cursor');
const arrow = cursor.querySelector('.cursor-arrow');
const name = cursor.querySelector('.cursor-name');
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');

const ARROW = { stiffness: 380, damping: 32, mass: 0.6 };
const NAME = { stiffness: 220, damping: 26, mass: 0.7 };
const LEASH = 14; // How far the name can fall behind, in pixels.
const OVERLAP = 4; // How far the name can move towards the arrow, in pixels.
const STEP = 1 / 240; // Small fixed steps, so it moves the same on every screen.

const mouse = { x: 0, y: 0 };
const a = { x: 0, y: 0, vx: 0, vy: 0 };
const n = { x: 0, y: 0, vx: 0, vy: 0 };
let shown = false;
let frame = 0;
let last = 0;
let flipX = false;
let flipY = false;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const pull = (body, to, { stiffness, damping, mass }) => {
  body.vx += ((stiffness * (to.x - body.x) - damping * body.vx) / mass) * STEP;
  body.vy += ((stiffness * (to.y - body.y) - damping * body.vy) / mass) * STEP;
  body.x += body.vx * STEP;
  body.y += body.vy * STEP;
};
const resting = (body, to) => Math.hypot(to.x - body.x, to.y - body.y) < 0.05 && Math.hypot(body.vx, body.vy) < 2;
const jump = () => {
  for (const body of [a, n]) Object.assign(body, { x: mouse.x, y: mouse.y, vx: 0, vy: 0 });
};

function draw() {
  // On a fast move the name stays near the arrow, but never slides over it.
  const x = a.x + clamp(n.x - a.x, flipX ? -LEASH : -OVERLAP, flipX ? OVERLAP : LEASH);
  const y = a.y + clamp(n.y - a.y, flipY ? -LEASH : -OVERLAP, flipY ? OVERLAP : LEASH);
  arrow.style.translate = `${a.x}px ${a.y}px`;
  name.style.translate = `${x}px ${y}px`;
}

function tick(now) {
  let time = Math.min((now - last) / 1000, 0.05);
  last = now;
  for (; time > 0; time -= STEP) {
    pull(a, mouse, ARROW);
    pull(n, a, NAME);
  }
  const done = resting(a, mouse) && resting(n, a);
  if (done) jump();
  draw();
  frame = done ? 0 : requestAnimationFrame(tick);
}

function hide() {
  shown = false;
  root.classList.remove('has-cursor');
  cursor.classList.remove('pressed');
  cancelAnimationFrame(frame);
  frame = 0;
}

function follow(event) {
  // The video player keeps the normal pointer: the page can't see the mouse in it, and in full screen
  // the arrow would be behind it.
  if (event.pointerType !== 'mouse' || event.target.closest?.('iframe, .plyr')) {
    if (shown) hide();
    return;
  }
  mouse.x = event.clientX;
  mouse.y = event.clientY;
  flipX = mouse.x + 28 + name.offsetWidth > root.clientWidth;
  flipY = mouse.y + 28 + name.offsetHeight > innerHeight;
  cursor.classList.toggle('flip-x', flipX);
  cursor.classList.toggle('flip-y', flipY);
  cursor.classList.toggle('on-card', Boolean(event.target.closest?.('.project')));
  cursor.classList.toggle('on-link', Boolean(event.target.closest?.('a, button, [role="button"], label, summary, .video-thumbnail')));

  if (!shown || still.matches) {
    jump();
    draw();
    shown = true;
    root.classList.add('has-cursor');
  } else if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

// "pointerover" also covers a page that scrolls or opens under a mouse that isn't moving.
for (const type of ['pointerover', 'pointermove']) addEventListener(type, follow, { passive: true });
addEventListener('pointerdown', (event) => cursor.classList.toggle('pressed', event.pointerType === 'mouse'));
addEventListener('pointerup', () => cursor.classList.remove('pressed'));
root.addEventListener('pointerleave', hide);
// Dragging a link or picture out of the page, and leaving for another page.
for (const type of ['pointercancel', 'dragstart', 'pagehide']) addEventListener(type, hide);
