import { books, shelfPlan } from './data.js';

// ---------- Settings ----------
const SHELF_WIDTH = 1076; // usable width of one shelf, in px
const GAP = 3; // space between books
const GILDED_WIDTH = 52;
const GILDED_HEIGHT = 178;
const LEATHER = ['#5b1f2b', '#2f3d2a', '#23304a', '#4a2c5e', '#6b4a2a', '#3a2a22', '#1f2a33', '#5e3a4f', '#41302a'];
const GOLD = '#b8913f';
// Which end of each shelf (top to bottom) has a book leaning against its neighbour.
const LEAN_SIDE = ['right', 'left', 'right'];

// Shading that makes a flat spine look rounded.
const SHADE =
  'linear-gradient(90deg, rgba(0,0,0,.42), rgba(0,0,0,0) 28%, rgba(255,255,255,.08) 50%, rgba(0,0,0,0) 72%, rgba(0,0,0,.35))';

// ---------- Seeded randomness ----------
// Same seed, same numbers: the bookcase looks the same on every visit.
function mulberry32(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const random = mulberry32(7);
const between = (min, max) => min + Math.floor(random() * (max - min + 1));

// Two thin gold bands across a spine, at a% and b% of its height.
function goldBands(a, b) {
  const band = (at) => `rgba(0,0,0,0) ${at}%, ${GOLD} ${at}%, ${GOLD} ${at + 2}%, rgba(0,0,0,0) ${at + 2}%`;
  return `linear-gradient(180deg, ${band(a)}, ${band(b)})`;
}

// ---------- Building the bookcase ----------
function makeDecorBook() {
  const spine = document.createElement('div');
  spine.className = 'spine';
  spine.setAttribute('aria-hidden', 'true');

  const width = between(16, 33);
  const color = LEATHER[between(0, LEATHER.length - 1)];
  const layers = [SHADE];
  if (random() < 0.45) layers.push(goldBands(between(8, 11), between(84, 87)));
  layers.push(color);

  spine.style.width = `${width}px`;
  spine.style.height = `${between(128, 174)}px`;
  spine.style.background = layers.join(', ');
  return { element: spine, width };
}

function makeGildedBook(book) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'spine spine--gilded';
  button.style.width = `${GILDED_WIDTH}px`;
  button.style.height = `${GILDED_HEIGHT}px`;
  button.style.background = [SHADE, goldBands(7, 89), book.cover].join(', ');
  button.setAttribute('aria-label', `Open the ${book.title} book`);

  const label = document.createElement('span');
  label.className = 'spine__title';
  label.textContent = book.title;
  button.append(label);

  button.addEventListener('click', () => openBook(book, button));
  return button;
}

function fillShelf(shelf, bookIds, leanSide) {
  const decor = [];
  let used = bookIds.length * (GILDED_WIDTH + GAP);

  // Add decor books until the shelf is nearly full.
  while (true) {
    const next = makeDecorBook();
    if (used + next.width + GAP > SHELF_WIDTH - 40) break;
    decor.push(next.element);
    used += next.width + GAP;
  }

  // One book at the end of the shelf leans against its neighbour.
  if (leanSide === 'left') decor[0]?.classList.add('spine--leaning-left');
  else decor.at(-1)?.classList.add('spine--leaning');

  // Slot the gilded books in among the decor ones.
  const positions = bookIds.length === 1 ? [0.45] : [0.22, 0.68];
  const items = [...decor];
  bookIds.forEach((id, i) => {
    const book = books.find((b) => b.id === id);
    if (!book) return;
    items.splice(Math.round(decor.length * positions[i]) + i, 0, makeGildedBook(book));
  });

  shelf.append(...items);
}

const shelves = document.querySelectorAll('.shelf');
shelfPlan.forEach((ids, i) => {
  if (shelves[i]) fillShelf(shelves[i], ids, LEAN_SIDE[i]);
});

// ---------- Dust in the candlelight ----------
// Its own random sequence, so the dust never changes how the shelves look.
const dustRandom = mulberry32(11);
const dust = document.getElementById('dust');
for (let i = 0; i < 26; i++) {
  const speck = document.createElement('span');
  speck.className = 'dust__speck';
  speck.style.left = `${(dustRandom() * 100).toFixed(1)}%`;
  speck.style.top = `${(15 + dustRandom() * 70).toFixed(1)}%`;
  speck.style.setProperty('--size', `${(1.5 + dustRandom() * 2.5).toFixed(1)}px`);
  speck.style.setProperty('--drift', `${Math.round(-40 + dustRandom() * 80)}px`);
  speck.style.animationDuration = `${Math.round(16 + dustRandom() * 18)}s`;
  speck.style.animationDelay = `${(-dustRandom() * 30).toFixed(1)}s`;
  dust.append(speck);
}

const count = books.length;
document.getElementById('book-count').textContent =
  `${count} ${count === 1 ? 'book' : 'books'} worth opening`;

// ---------- Opening and closing a book ----------
const overlay = document.getElementById('overlay');
const stage = document.getElementById('book-stage');
const bookEl = document.getElementById('book');
const leaf = bookEl.querySelector('.leaf');
const ink = bookEl.querySelector('.ink');
const pages = bookEl.querySelectorAll('.page'); // hidden while the book is shut, so no page edge peeks out
const closeButton = document.getElementById('close-book');

const BOOK_W = 940;
const BOOK_H = 580;
const EASE_OUT = 'cubic-bezier(0.2, 0.75, 0.25, 1)';
const EASE_PAGE = 'cubic-bezier(0.6, 0, 0.25, 1)';
const EASE_IN = 'cubic-bezier(0.5, 0, 0.75, 0.2)';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen = window.matchMedia('(max-width: 700px)');

let openSpine = null; // the shelf button of the book that is open
let fit = 1; // how much the book is scaled down to fit the window
let closing = false;

const shouldAnimate = () => !reducedMotion.matches && !smallScreen.matches;

// ---------- Pages ----------
const leftPage = document.getElementById('page-left');
const rightPage = document.getElementById('page-right');
const prevPageButton = document.getElementById('page-prev');
const nextPageButton = document.getElementById('page-next');
const leftNumber = document.getElementById('page-number-left');
const rightNumber = document.getElementById('page-number-right');
const pageStatus = document.getElementById('page-status');
const turner = document.getElementById('turner');
const turnerFront = turner.querySelector('.turner__front');
const turnerBack = turner.querySelector('.turner__back');

let openBookData = null; // the book that is open
let spread = 0; // which favorite is showing: 0 is number one
let turning = false;

// A book's favorites, in order. Reads the "entries" list, or the older top + list format.
function entriesOf(book) {
  if (book.entries) return book.entries;
  const top = book.top ?? {};
  return [
    { name: top.name, quote: top.why, image: top.image, about: top.about },
    ...(book.list ?? []).map((name) => ({ name })),
  ];
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// One favorite per page: rank, picture, name and their line.
// An empty page (the last right page of an odd-numbered book) stays blank.
function entryContent(book, entry, index) {
  if (!entry) return [];

  const rank = el('p', index === 0 ? 'page__rank page__rank--first' : 'page__rank');
  rank.append(el('span', 'visually-hidden', 'Number '), String(index + 1));

  const media = el('div', 'medallion');
  if (entry.image) {
    media.classList.add('medallion--image');
    const img = el('img');
    img.src = entry.image;
    img.alt = entry.name ?? '';
    media.append(img);
  } else {
    media.textContent = book.media;
  }

  const nodes = [rank, media, el('p', 'page__name', entry.name ?? `[Your #${index + 1}]`)];
  if (entry.quote) nodes.push(el('p', 'page__why', entry.quote));
  return nodes;
}

// "Plates" books (like Moments) give each favorite a whole spread:
// the picture on the left page, and its rank, title and quote on the right.
const isPlates = () => openBookData.layout === 'plates';

function plateContent(entry) {
  const plate = el('div', 'plate');
  if (entry.image) {
    const img = el('img');
    img.src = entry.image;
    img.alt = entry.name ?? '';
    plate.append(img);
  } else {
    plate.append(el('div', 'medallion', openBookData.media));
  }
  return [plate];
}

function quoteContent(entry, index) {
  const rank = el('p', index === 0 ? 'page__rank page__rank--first' : 'page__rank');
  rank.append(el('span', 'visually-hidden', 'Number '), String(index + 1));

  const quote = el('blockquote', 'quote');
  quote.append(el('p', 'quote__text', entry.quote ?? '[The quote that goes with this moment]'));
  if (entry.by) quote.append(el('p', 'quote__by', entry.by));

  return [rank, el('p', 'page__name', entry.name ?? `[Moment #${index + 1}]`), quote];
}

// "Spread" books (like Arcs) print one wide illustration across both pages.
// Each page shows its half of the picture; a parchment strip along the bottom
// carries the rank and name on the left and the quote on the right.
const isSpread = () => openBookData.layout === 'spread';
const onePerSpread = () => isPlates() || isSpread();

function spreadContent(entry, index, side) {
  const art = el('div', `spread spread--${side}`);
  if (entry.image) {
    const img = el('img');
    img.src = entry.image;
    img.alt = side === 'left' ? entry.name ?? '' : '';
    art.append(img);
  }

  const caption = el('div', `spread__caption spread__caption--${side}`);
  if (side === 'left') {
    const rank = el('p', index === 0 ? 'page__rank page__rank--first' : 'page__rank');
    rank.append(el('span', 'visually-hidden', 'Number '), String(index + 1));
    caption.append(rank, el('p', 'page__name', entry.name ?? `[Arc #${index + 1}]`));
  } else if (entry.characters) {
    // the arc's favorite characters, ranked
    const cast = el('ol', 'cast');
    cast.setAttribute('aria-label', 'Favorite characters');
    entry.characters.forEach((name, i) => {
      const item = el('li', 'cast__item');
      item.append(el('span', 'cast__rank', String(i + 1)), el('span', 'cast__name', name));
      cast.append(item);
    });
    caption.append(cast);
  } else {
    const quote = el('blockquote', 'quote');
    quote.append(el('p', 'quote__text', entry.quote ?? '[The quote that goes with this arc]'));
    if (entry.by) quote.append(el('p', 'quote__by', entry.by));
    caption.append(quote);
  }
  return [art, caption];
}

// If a picture can't load (moved, renamed or taken down), hide it instead of
// showing a broken-image icon; the page keeps its text and parchment.
document.addEventListener('error', (event) => {
  if (event.target instanceof HTMLImageElement && event.target.closest('.book')) {
    event.target.hidden = true;
  }
}, true);

// Pages are numbered from 0: page 0 is the first left page, page 1 the first right page, …
function render(target, pageIndex) {
  const entries = entriesOf(openBookData);
  if (isSpread()) {
    const index = Math.floor(pageIndex / 2);
    const entry = entries[index];
    target.replaceChildren(...(!entry ? [] : spreadContent(entry, index, pageIndex % 2 === 0 ? 'left' : 'right')));
    return;
  }
  if (isPlates()) {
    const index = Math.floor(pageIndex / 2);
    const entry = entries[index];
    target.replaceChildren(...(!entry ? [] : pageIndex % 2 === 0 ? plateContent(entry) : quoteContent(entry, index)));
    return;
  }
  target.replaceChildren(...entryContent(openBookData, entries[pageIndex], pageIndex));
}

const spreadCount = () => {
  const total = entriesOf(openBookData).length;
  return onePerSpread() ? total : Math.ceil(total / 2);
};

function updateNavigation() {
  const entries = entriesOf(openBookData);
  const left = spread * 2;
  leftNumber.textContent = left + 1;
  rightNumber.textContent = onePerSpread() || entries[left + 1] ? left + 2 : '';
  prevPageButton.disabled = spread === 0;
  nextPageButton.disabled = spread >= spreadCount() - 1;
  if (onePerSpread()) {
    pageStatus.textContent = `${entries[spread]?.name ?? 'Untitled'}, ${spread + 1} of ${entries.length}`;
  } else {
    const names = [entries[left], entries[left + 1]].filter(Boolean).map((e) => e.name ?? 'Untitled');
    pageStatus.textContent = `${names.join(' and ')}, page ${left + 1} of ${entries.length}`;
  }
}

function showSpread(index) {
  spread = index;
  render(leftPage, index * 2);
  render(rightPage, index * 2 + 1);
  updateNavigation();
}

// Turn one leaf forward (+1) or back (-1): two favorites at a time.
function turnPage(step) {
  const target = spread + step;
  if (turning || target < 0 || target >= spreadCount()) return;

  if (!shouldAnimate()) {
    showSpread(target);
    return;
  }
  turning = true;

  // Going forward the right page lifts and lands on the left; going back, the reverse.
  const forward = step > 0;
  turner.className = `turner ${forward ? 'turner--forward' : 'turner--back'}`;
  turnerFront.className = `face turner__front page ${forward ? 'page--sheet-right' : 'page--sheet-left'}`;
  turnerBack.className = `face face--back turner__back page ${forward ? 'page--sheet-left' : 'page--sheet-right'}`;

  const frontInner = el('div', 'page__entry');
  const backInner = el('div', 'page__entry');
  // front: the page that lifts; back: the page it becomes once it lands on the other side
  render(frontInner, forward ? spread * 2 + 1 : spread * 2);
  render(backInner, forward ? target * 2 : target * 2 + 1);
  turnerFront.replaceChildren(frontInner);
  turnerBack.replaceChildren(backInner);

  // The page underneath already shows what comes next.
  if (forward) render(rightPage, target * 2 + 1);
  else render(leftPage, target * 2);
  turner.hidden = false;

  const swing = turner.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${forward ? -180 : 180}deg)` }], {
    duration: 750,
    easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
  });
  // A little shade passes over the page as it turns.
  turnerFront.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(0.82)' }], { duration: 375, easing: 'ease-in' });
  turnerBack.animate([{ filter: 'brightness(0.82)' }, { filter: 'brightness(1)' }], { duration: 375, delay: 375, easing: 'ease-out', fill: 'backwards' });

  swing.finished.then(
    () => {
      if (forward) render(leftPage, target * 2);
      else render(rightPage, target * 2 + 1);
      turner.hidden = true;
      spread = target;
      updateNavigation();
      turning = false;
    },
    () => {
      turner.hidden = true;
      turning = false;
    }
  );
}

prevPageButton.addEventListener('click', () => turnPage(-1));
nextPageButton.addEventListener('click', () => turnPage(1));

function fillBook(book) {
  openBookData = book;
  bookEl.style.setProperty('--cover', book.cover);
  bookEl.setAttribute('aria-label', `${book.title} book`);
  document.getElementById('spine-title').textContent = book.title;
  document.getElementById('cover-title').textContent = book.title;
  turner.hidden = true;
  turning = false;
  showSpread(0);
}

// Stop every running animation, so the next one starts from a clean state.
function resetAnimations() {
  [overlay, bookEl, leaf, ink, turner, ...pages].forEach((node) => node.getAnimations().forEach((a) => a.cancel()));
  leaf.style.transform = '';
}

// Scale the book down when the window is smaller than the book.
function fitBook() {
  fit = Math.min(1, (window.innerWidth - 48) / BOOK_W, (window.innerHeight - 120) / BOOK_H);
  stage.style.transform = smallScreen.matches ? '' : `scale(${fit})`;
}

// Where the book stands on the shelf, worked out from its spine button:
// how far to move it, how small to make it, and how thick its spine must be
// so the flying book matches the spine on the shelf exactly.
function shelfPosition(spine) {
  bookEl.style.transform = 'none';
  const from = spine.getBoundingClientRect();
  const to = bookEl.getBoundingClientRect(); // the book's resting place, in the middle
  bookEl.style.transform = '';

  const scale = from.height / (BOOK_H * fit);
  const thickness = from.width / (scale * fit);
  bookEl.style.setProperty('--thickness', `${thickness}px`);

  const spineX = from.left + from.width / 2;
  const spineY = from.top + from.height / 2;
  return {
    // The spine sits half its thickness off the book's centre line once turned, hence the extra half width.
    dx: (spineX + from.width / 2 - (to.left + to.width / 2)) / fit,
    dy: (spineY - (to.top + to.height / 2)) / fit,
    scale,
    // Look at the shelf straight on, so no side of the book shows.
    eye: `${spineX}px ${spineY}px`,
  };
}

// scale3d, not scale: plain scale() leaves depth untouched,
// which made the spine far too thick on the way back.
const onShelf = ({ dx, dy, scale }) =>
  `translate(${dx}px, ${dy}px) rotateY(90deg) scale3d(${scale}, ${scale}, ${scale})`;
const pulledOut = ({ dx, dy, scale }) =>
  `translate(${dx}px, ${dy - 12}px) translateZ(180px) rotateY(88deg) scale3d(${scale}, ${scale}, ${scale})`;
const middleOfScreen = () => `${window.innerWidth / 2}px ${window.innerHeight / 2}px`;

function openBook(book, spine) {
  if (closing) return;
  openSpine = spine;
  fillBook(book);
  resetAnimations();

  // Hiding the page's scrollbar would shift everything sideways; pad for it instead.
  const scrollbar = window.innerWidth - document.documentElement.clientWidth;
  document.body.style.paddingRight = scrollbar > 0 ? `${scrollbar}px` : '';
  overlay.hidden = false;
  document.body.classList.add('is-reading');
  fitBook();
  document.addEventListener('keydown', onKeydown);
  closeButton.focus();

  if (!shouldAnimate()) {
    if (!smallScreen.matches) leaf.style.transform = 'rotateY(-180deg)';
    return;
  }

  const pos = shelfPosition(spine);
  spine.style.visibility = 'hidden'; // the book has left the shelf

  overlay.animate(
    [{ backgroundColor: 'rgba(10, 6, 12, 0)' }, { backgroundColor: 'rgba(10, 6, 12, 0.84)' }],
    { duration: 500, fill: 'both' }
  );

  // 1. Pulled forward off the shelf, still spine-on.
  // 2. Turns to show its cover while flying to the middle.
  bookEl.animate([{ transform: onShelf(pos) }, { transform: pulledOut(pos), offset: 0.22 }, { transform: 'none' }], {
    duration: 1300,
    easing: EASE_OUT,
    fill: 'both',
  });
  overlay.animate(
    [{ perspectiveOrigin: pos.eye }, { perspectiveOrigin: pos.eye, offset: 0.22 }, { perspectiveOrigin: middleOfScreen() }],
    { duration: 1300, easing: EASE_OUT, fill: 'both' }
  );

  // The pages appear only once the cover starts to open.
  pages.forEach((page) => page.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1250 }));

  // 3. The cover swings open.
  leaf.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }], {
    duration: 1100,
    delay: 1250,
    easing: EASE_PAGE,
    fill: 'both',
  });

  // 4. The list appears like fresh ink.
  ink.animate(
    [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'none' },
    ],
    // 'backwards' lets go of the transform afterwards, so pictures can fill the whole right page
    { duration: 600, delay: 2100, fill: 'backwards' }
  );
}

function finishClosing() {
  overlay.hidden = true;
  resetAnimations();
  document.body.classList.remove('is-reading');
  document.body.style.paddingRight = '';
  if (openSpine) {
    openSpine.style.visibility = '';
    openSpine.focus();
  }
  openSpine = null;
  closing = false;
}

function closeBook() {
  if (overlay.hidden || closing) return;
  document.removeEventListener('keydown', onKeydown);

  if (!shouldAnimate() || !openSpine) {
    finishClosing();
    return;
  }
  closing = true;

  // The reverse trip: close the cover, then fly back into the gap on the shelf.
  ink.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'both' });
  leaf.animate([{ transform: 'rotateY(-180deg)' }, { transform: 'rotateY(0deg)' }], {
    duration: 650,
    easing: EASE_PAGE,
    fill: 'both',
  });

  // Measure the shelf position with the book at rest in the middle.
  bookEl.getAnimations().forEach((a) => a.cancel());
  overlay.getAnimations().forEach((a) => a.cancel());
  const pos = shelfPosition(openSpine);

  pages.forEach((page) => page.animate([{ opacity: 0 }, { opacity: 0 }], { delay: 600, duration: 1000, fill: 'forwards' }));

  const flight = bookEl.animate(
    [{ transform: 'none' }, { transform: pulledOut(pos), offset: 0.78 }, { transform: onShelf(pos) }],
    { duration: 900, delay: 600, easing: EASE_IN, fill: 'both' }
  );
  overlay.animate(
    [{ perspectiveOrigin: middleOfScreen() }, { perspectiveOrigin: pos.eye, offset: 0.78 }, { perspectiveOrigin: pos.eye }],
    { duration: 900, delay: 600, easing: EASE_IN, fill: 'both' }
  );
  overlay.animate(
    [{ backgroundColor: 'rgba(10, 6, 12, 0.84)' }, { backgroundColor: 'rgba(10, 6, 12, 0)' }],
    { duration: 600, delay: 900, fill: 'both' }
  );

  flight.finished.then(finishClosing, finishClosing);
}

function onKeydown(event) {
  if (event.key === 'Escape') closeBook();
  else if (event.key === 'ArrowRight') turnPage(1);
  else if (event.key === 'ArrowLeft') turnPage(-1);
}

closeButton.addEventListener('click', closeBook);

// A click on the dark background (not on the book) also closes it.
overlay.addEventListener('click', (event) => {
  if (event.target === overlay) closeBook();
});

window.addEventListener('resize', () => {
  if (!overlay.hidden) fitBook();
});