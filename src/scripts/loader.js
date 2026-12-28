// Opening animation of the home page. A counter runs to 100 and slides away, then the hero name is
// decoded letter by letter. Everything is drawn on top of the finished page and removed at the end,
// so the page comes to rest as the original design. Loader.astro decides when it plays.
import { gsap } from 'gsap';

const services = [['MOBILE APPS', 'pink'], ['WEB APPS', 'blue'], ['UX DESIGN', 'purple'], ['BRANDING', 'blue']];
const COUNT = 1.3; // Seconds from 0 to 100.
const HOLD = COUNT * 0.86; // On a slow connection the counter waits here, at 96.
const GLITCHES = [0.28, 0.69, 1.04]; // When the counter glitches, in seconds.

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const write = (element, text) => { if (element.textContent !== text) element.textContent = text; };

// Looks random, but gives the same characters on every visit.
const symbols = 'ABDEHKNRSUXYZ0235689#%&';
const pick = (seed, from = symbols) => from[Math.floor(Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1 * from.length)];

const loader = $('#loader');
const name = $('#heroBg');
const portrait = $('.hero-portrait');
const playing = new AbortController(); // Removes the listeners below when the animation ends.

if (loader && !loader.hidden) open();

async function open() {
  // site.js fits the name to the screen first. That needs the real font, and so does the counter.
  await new Promise((resolve) => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  const fonts = document.fonts.ready;
  const ready = Promise.race([
    Promise.all([fonts, portrait.decode().catch(() => {})]),
    wait(4000 - performance.now()), // A failed download never locks the page.
  ]);
  await Promise.race([fonts, wait(1000)]);

  // A click, a key or scrolling finishes the animation at once.
  const skip = () => gsap.globalTimeline.timeScale(7);
  for (const type of ['pointerdown', 'keydown', 'scroll']) addEventListener(type, skip, { signal: playing.signal });

  // The counter stands on the same line as the name that follows it.
  const base = innerWidth <= 767 ? innerHeight * 0.46 : Math.min(name.getBoundingClientRect().bottom, innerHeight * 0.85);
  loader.style.setProperty('--base', `${Math.round(base)}px`);

  // On a slow connection the visitor has already waited, so the counter starts further on.
  const painted = performance.getEntriesByType('paint')[0]?.startTime ?? performance.now();
  const clock = { time: gsap.utils.clamp(0, COUNT / 2, (performance.now() - painted) / 1000 - 0.3) };
  drawCounter(clock.time);
  loader.classList.add('started');

  const countTo = (time) => gsap.to(clock, { time, duration: time - clock.time, ease: 'none', onUpdate: () => drawCounter(clock.time) });
  await countTo(HOLD);
  await ready;
  await countTo(COUNT);
  await reveal();

  playing.abort();
  gsap.globalTimeline.timeScale(1);
}

function drawCounter(time) {
  const count = loader.querySelector('.loader-count');
  const progress = Math.min(time / COUNT, 1);
  const value = Math.round((progress < 0.5 ? 2 * progress ** 2 : 1 - (2 - 2 * progress) ** 2 / 2) * 100);
  const digits = [...String(value).padStart(3, '0')];
  const glitch = GLITCHES.findIndex((start) => time >= start && time < start + 0.09);
  if (glitch >= 0) digits[glitch] = '#%/'[glitch];
  [...count.children].forEach((cell, i) => write(cell, digits[i]));
  count.classList.toggle('glitch', glitch >= 0);

  // Each kind of work is decoded from left to right, then stays long enough to read.
  const step = COUNT / services.length;
  const index = Math.min(Math.floor(time / step), services.length - 1);
  const since = time - index * step;
  const [service, color] = services[index];
  const word = loader.querySelector('.loader-word');
  word.style.color = `var(--${color})`;
  write(word, [...service].map((char, i) => {
    const settled = 0.05 + i * 0.012;
    return char === ' ' || since >= settled ? char : pick(index * 31 + i + (since > settled / 2 ? 7 : 0));
  }).join(''));
}

// The loader leaves to the right while the page comes in from the left. The name is decoded,
// the portrait rises in front of it, and the job title, buttons and icons follow.
async function reveal() {
  const main = $('main');
  const role = $('.hero-role');
  const pills = $$('.hero-social .pill-btn');
  const icons = $$('.hero .fi img'); // The boxes around these already float, so only the pictures grow.

  loader.classList.add('leaving');
  const { layer, letters } = copyName();
  const clock = { time: 0 };
  const length = 0.34 + 0.055 * letters.length;
  const drawName = () => letters.forEach((letter, i) => drawLetter(letter, i, clock.time - i * 0.055));
  drawName();

  const slide = { duration: 0.85, ease: 'expo.inOut' };
  // Opacity alone keeps the buttons reachable with the keyboard while they are still invisible.
  const rise = { y: 28, opacity: 0, duration: 0.6, ease: 'power3.out' };
  gsap.set(pills, { transition: 'none' });
  const timeline = gsap.timeline({ delay: 0.08 })
    .to(loader, { xPercent: 100, ...slide }, 0)
    .to(loader.firstElementChild, { xPercent: -45, ...slide }, 0)
    .from(main, { xPercent: -14, ...slide }, 0)
    .to(clock, { time: length, duration: length, ease: 'none', onUpdate: drawName }, 0.44)
    .from(portrait, { yPercent: 101, duration: 1, ease: 'expo.out' }, 0.89)
    .from(role, { ...rise }, 1.24)
    .from(pills, { ...rise, stagger: 0.08 }, 1.32)
    .from(icons, { scale: 0, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.09 }, 1.42);

  // The letters are placed for this screen width, so turning the phone ends the animation.
  const width = innerWidth;
  const turned = new Promise((resolve) => {
    addEventListener('resize', () => innerWidth !== width && resolve(), { signal: playing.signal });
  });
  await Promise.race([timeline, turned]);

  timeline.kill();
  loader.remove();
  layer.remove();
  name.style.opacity = '';
  gsap.set([main, portrait, role, ...pills, ...icons], { clearProps: 'all' });
}

// A copy of the name with one box per letter. Each letter sits exactly where the browser draws
// the real one, so nothing jumps when the copy is removed.
function copyName() {
  const box = name.getBoundingClientRect();
  const hero = name.offsetParent.getBoundingClientRect();
  const style = getComputedStyle(name);
  const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const layer = document.createElement('div');
  layer.className = 'name-copy';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = `left:${box.left - hero.left}px;top:${box.top - hero.top}px;width:${box.width}px;`
    + `height:${box.height}px;font:${font};letter-spacing:${style.letterSpacing}`;

  const range = document.createRange();
  const text = name.firstChild;
  const letters = [];
  [...text.data].forEach((char, i) => {
    if (char === ' ') return;
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const { left, top, width, height } = range.getBoundingClientRect();
    const glyph = document.createElement('span');
    glyph.style.cssText = `left:${left - box.left}px;top:${top - box.top}px;line-height:${height}px`;
    layer.append(glyph);
    letters.push({ char, glyph, width });
  });
  name.after(layer);
  name.style.opacity = 0;
  return { layer, letters };
}

// Nothing, two wrong characters, then the right letter. So few changes never make large type flicker.
function drawLetter({ char, glyph, width }, i, time) {
  const from = /i/i.test(char) ? '1!/' : symbols; // Only narrow characters fit the space of an "I".
  const shown = time < 0.03 ? '' : time < 0.14 ? pick(i + 3, from) : time < 0.27 ? pick(i + 17, from) : char;
  if (glyph.textContent === shown) return;
  glyph.textContent = shown;
  // A wrong character is centered on the space of the letter it stands for.
  glyph.style.translate = shown && shown !== char ? `${(width - glyph.offsetWidth) / 2}px` : '';
}
