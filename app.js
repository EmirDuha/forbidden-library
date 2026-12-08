import './gate.js';
import { takeBook, shelveBook, pageTurn } from './sfx.js';
import { books, shelfPlan, tracks } from './data.js';
import { loadPortraits, portraitOf, memberName } from './anilist.js';
import { trackId, coverOf } from './spotify.js';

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

// Where the gilded books stand on each shelf (0 = left end, 1 = right end). Each shelf
// gets different spots, so the books don't line up in a column from shelf to shelf.
const SPOTS = [
  [0.12, 0.58],
  [0.36, 0.86],
  [0.24, 0.5, 0.76],
];

function spotsFor(shelfIndex, count) {
  const spots = SPOTS[shelfIndex];
  if (spots?.length === count) return spots;
  // any other number of books: spread evenly, nudged a little per shelf
  const nudge = [0, 0.08, -0.06][shelfIndex % 3];
  return Array.from({ length: count }, (_, i) => Math.min(0.92, Math.max(0.06, (i + 0.5) / count + nudge)));
}

function fillShelf(shelf, bookIds, leanSide, shelfIndex) {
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
  const shelfBooks = bookIds.map((id) => books.find((b) => b.id === id)).filter(Boolean);
  const positions = spotsFor(shelfIndex, shelfBooks.length);
  const items = [...decor];
  shelfBooks.forEach((book, i) => {
    items.splice(Math.round(decor.length * positions[i]) + i, 0, makeGildedBook(book));
  });

  shelf.append(...items);
}

const shelves = document.querySelectorAll('.shelf');
shelfPlan.forEach((ids, i) => {
  if (shelves[i]) fillShelf(shelves[i], ids, LEAN_SIDE[i], i);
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

// ---------- "Open an issue" link in the credits ----------
// On GitHub Pages (name.github.io/repo/) the link is worked out from the address, so it
// always points at this repository's issues, even if the repository is renamed.
const issuesLink = document.querySelector('.credits__note a');
if (issuesLink && location.hostname.endsWith('.github.io')) {
  const owner = location.hostname.split('.')[0];
  const repo = location.pathname.split('/').filter(Boolean)[0];
  issuesLink.href = repo ? `https://github.com/${owner}/${repo}/issues` : `https://github.com/${owner}/${owner}.github.io/issues`;
}
issuesLink?.setAttribute('target', '_blank');
issuesLink?.setAttribute('rel', 'noopener');

// ---------- Singers in the credits ----------
// Everyone who sings or plays a song listed in the books (or in the record player)
// is credited at the bottom of the page, read straight from data.js, so a new song's
// artist shows up there by itself. "Emilia (Rie Takahashi)" is credited as Rie
// Takahashi, and "A feat. B" as both.
function songArtists() {
  const songs = [
    ...tracks,
    ...books.flatMap((book) => [...(book.openings ?? []), ...(book.endings ?? []), ...(book.lists ?? []).flatMap((list) => list.songs ?? [])]),
  ];
  const names = songs
    .flatMap((song) => (song.artist ?? '').split(/\s+feat\.\s+|,\s*/))
    .map((name) => name.replace(/^.*\((.+)\)$/, '$1').trim())
    .filter((name) => name && !name.startsWith('[') && name !== 'Kenichiro Suehiro');
  return [...new Set(names)];
}

const singers = songArtists();
if (singers.length) {
  const musicLine = document.querySelector('.credits p:nth-of-type(2)');
  const line = el('p', 'credits__songs', `Songs by ${singers.join(', ')}`);
  musicLine?.after(line);
}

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
  if (book.layout === 'themes') return [book]; // one spread: openings left, endings right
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

// "Fights" book: one fight per page, drawn with words only (no pictures, so nothing to
// license): two crossed swords, the two sides facing each other across a gold "vs",
// and the arc it happens in.
const isFights = () => openBookData.layout === 'fights';

const SWORD = `
    <path d="M50 4 L54.5 13 L54.5 64 L45.5 64 L45.5 13 Z" opacity="0.8"/>
    <path d="M50 14 L50 61" stroke="var(--paper)" stroke-width="1.2" opacity="0.6"/>
    <rect x="35" y="64" width="30" height="5.5" rx="2.5"/>
    <rect x="47.4" y="69.5" width="5.2" height="16" rx="1.5"/>
    <circle cx="50" cy="90" r="4.6"/>`;
const SWORDS_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor">
  <g transform="rotate(-42 50 50)">${SWORD}</g>
  <g transform="rotate(42 50 50)">${SWORD}</g>
</svg>`;

// ---------- Blood on the pages (Fights book) ----------
// Splatters drawn from scratch for each page: a heavy, darker centre made of several
// overlapping blots, streaks flung outward with a bead at the end, a few drips running
// down, and droplets scattered around. An SVG filter roughens the edges and gives the
// blood a grainy, soaked-in texture. The same page always gets the same stains.
let bloodId = 0;

function blob(rand, cx, cy, r, points = 16) {
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const d = r * (0.7 + rand() * 0.5);
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
  });
  const mid = (p, q) => `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  let d = `M${mid(pts[points - 1], pts[0])}`;
  pts.forEach((p, i) => (d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, pts[(i + 1) % points])}`));
  return `${d}Z`;
}

function splatter(rand, cx, cy, r) {
  const id = `blood-${++bloodId}`;
  const seed = Math.floor(rand() * 1000);
  const body = [];
  const loose = [];

  // the heavy middle: overlapping blots
  const blots = 5 + Math.floor(rand() * 4);
  for (let i = 0; i < blots; i++) {
    const a = rand() * Math.PI * 2, d = r * rand() * 0.55;
    body.push(`<path d="${blob(rand, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (0.35 + rand() * 0.45))}"/>`);
  }

  // streaks flung outward: tapered, slightly bent, with a bead at the end
  const streaks = 8 + Math.floor(rand() * 8);
  for (let i = 0; i < streaks; i++) {
    const a = rand() * Math.PI * 2;
    const len = r * (1.0 + rand() * 1.6);
    const w = r * (0.03 + rand() * 0.07);
    const bend = (rand() - 0.5) * 0.25;
    const x1 = cx + Math.cos(a) * r * 0.5, y1 = cy + Math.sin(a) * r * 0.5;
    const x2 = cx + Math.cos(a + bend) * len, y2 = cy + Math.sin(a + bend) * len;
    const mx = cx + Math.cos(a + bend / 2) * (len * 0.7), my = cy + Math.sin(a + bend / 2) * (len * 0.7);
    const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    body.push(`<path d="M${(x1 + nx).toFixed(1)} ${(y1 + ny).toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x1 - nx).toFixed(1)} ${(y1 - ny).toFixed(1)}Z"/>`);
    if (rand() < 0.7) body.push(`<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${(w * (1 + rand() * 1.4)).toFixed(1)}"/>`);
  }

  // drips running down from the bottom of the blot
  const drips = Math.floor(rand() * 4);
  for (let i = 0; i < drips; i++) {
    const x = cx + (rand() - 0.5) * r * 0.9, top = cy + r * 0.2;
    const w = r * (0.05 + rand() * 0.06), len = r * (0.8 + rand() * 1.6);
    body.push(`<path d="M${(x - w).toFixed(1)} ${top.toFixed(1)} C${(x - w * 0.5).toFixed(1)} ${(top + len * 0.6).toFixed(1)} ${(x - w * 0.4).toFixed(1)} ${(top + len * 0.8).toFixed(1)} ${(x - w * 0.7).toFixed(1)} ${(top + len).toFixed(1)} A${(w * 0.9).toFixed(1)} ${(w * 0.9).toFixed(1)} 0 1 0 ${(x + w * 0.7).toFixed(1)} ${(top + len).toFixed(1)} C${(x + w * 0.4).toFixed(1)} ${(top + len * 0.8).toFixed(1)} ${(x + w * 0.5).toFixed(1)} ${(top + len * 0.6).toFixed(1)} ${(x + w).toFixed(1)} ${top.toFixed(1)}Z"/>`);
  }

  // droplets: round ones and little teardrops pointing away from the centre
  const drops = 25 + Math.floor(rand() * 25);
  for (let i = 0; i < drops; i++) {
    const a = rand() * Math.PI * 2;
    const d = r * (1.1 + rand() * 1.5);
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    const size = 0.6 + rand() * r * (d < r * 1.8 ? 0.1 : 0.06);
    if (rand() < 0.35) {
      const deg = ((a * 180) / Math.PI).toFixed(0);
      loose.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(size * 1.8).toFixed(1)}" ry="${size.toFixed(1)}" transform="rotate(${deg} ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
    } else {
      loose.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size.toFixed(1)}"/>`);
    }
  }

  return `
    <defs>
      <radialGradient id="${id}-fill" gradientUnits="userSpaceOnUse" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 1.6).toFixed(1)}">
        <stop offset="0" stop-color="#4a0505"/>
        <stop offset="0.45" stop-color="#7e0b0b"/>
        <stop offset="1" stop-color="#b01a1a"/>
      </radialGradient>
      <filter id="${id}-rough" x="-30%" y="-30%" width="160%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="${seed}" result="warp"/>
        <feDisplacementMap in="SourceGraphic" in2="warp" scale="${(r * 0.35).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="4" seed="${seed + 7}" result="mottle"/>
        <feColorMatrix in="mottle" type="matrix" values="0 0 0 0 0.16  0 0 0 0 0  0 0 0 0 0  0 0 0 1.3 -0.55" result="dark"/>
        <feComposite in="dark" in2="rough" operator="in" result="patches"/>
        <feMerge><feMergeNode in="rough"/><feMergeNode in="patches"/></feMerge>
      </filter>
    </defs>
    <g fill="url(#${id}-fill)">
      <g filter="url(#${id}-rough)">${body.join('')}</g>
      ${loose.join('')}
    </g>`;
}

function bloodStains(index) {
  const rand = mulberry32(1009 + index * 7919);
  // One big splatter near a corner (partly off the page). The two pages that lie open
  // side by side get opposite corners (top-left with bottom-right, top-right with
  // bottom-left), so their stains never mirror each other.
  const corners = [[40, 60], [430, 70], [60, 520], [420, 500]];
  const spreadCorner = Math.floor(mulberry32(31 + Math.floor(index / 2) * 104729)() * 4);
  const corner = index % 2 === 0 ? spreadCorner : 3 - spreadCorner;
  const [bx, by] = corners[corner];
  const big = splatter(rand, bx + (rand() - 0.5) * 60, by + (rand() - 0.5) * 60, 34 + rand() * 18);
  // A small one in the side margin across from it, in the other half of the page,
  // so neither lands on the writing in the middle.
  const onLeft = corner % 2 === 1;
  const bigOnTop = corner < 2;
  const smallX = onLeft ? 22 + rand() * 30 : 418 + rand() * 30;
  const smallY = bigOnTop ? 330 + rand() * 130 : 150 + rand() * 130;
  const small = splatter(rand, smallX, smallY, 9 + rand() * 7);
  const layer = el('div', 'blood');
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `<svg viewBox="0 0 470 580" preserveAspectRatio="xMidYMid slice">${big}${small}</svg>`;
  return layer;
}

function fightSide(names, side) {
  const list = el('ul', `fight__side fight__side--${side}`);
  for (const name of [].concat(names ?? [])) list.append(el('li', 'fight__fighter', name));
  return list;
}

function fightContent(entry, index) {
  if (!entry) return [];

  const rank = el('p', index === 0 ? 'page__rank page__rank--first' : 'page__rank');
  rank.append(el('span', 'visually-hidden', 'Number '), String(index + 1));

  const swords = el('div', 'fight__swords');
  swords.innerHTML = SWORDS_SVG;

  const versus = el('div', 'fight__versus');
  versus.append(fightSide(entry.sideA, 'a'), el('span', 'fight__vs', 'vs'), fightSide(entry.sideB, 'b'));

  const nodes = [bloodStains(index), rank, swords, el('p', 'page__name', entry.name ?? `[Fight #${index + 1}]`), versus];
  if (entry.arc) nodes.push(el('p', 'fight__arc', entry.arc));
  if (entry.quote) nodes.push(el('p', 'page__why', entry.quote));
  return nodes;
}

// "Themes" book (OP & ED): a single spread, the openings ranked on the left page and
// the endings on the right.
const isThemes = () => openBookData.layout === 'themes';

// numbered: ranked with 1, 2, 3…; otherwise each song is labelled with where it's from.
function themeList(heading, songs, numbered = true) {
  const list = el('ol', numbered ? 'themes' : 'themes themes--labelled');
  songs.forEach((song, i) => {
    const item = el('li', numbered && i === 0 ? 'themes__song themes__song--first' : 'themes__song');
    const text = el('div', 'themes__text');
    text.append(el('span', 'themes__title', song.title));
    const about = numbered ? [song.artist, song.from].filter(Boolean).join(', ') : song.artist;
    if (about) text.append(el('span', 'themes__about', about));
    const lead = numbered ? el('span', 'themes__rank', String(i + 1)) : el('span', 'themes__from', song.from ?? '');
    item.append(lead, text);
    list.append(item);
  });
  return [el('h2', 'themes__heading', heading), list];
}

// Music book: every song is a record. Its label is the album cover (from Spotify);
// clicking it plays the song in the record player in the corner, and the record turns
// while its song is playing.
let nowPlaying = { id: null, playing: false };

function markPlaying(record) {
  record.classList.toggle('is-playing', nowPlaying.playing && record.dataset.track === nowPlaying.id);
}

window.addEventListener('library:nowplaying', ({ detail }) => {
  nowPlaying = detail;
  document.querySelectorAll('.record[data-track]').forEach(markPlaying);
});

function recordList(heading, songs) {
  // more than six records get a little smaller so a third row still fits the page
  const list = el('ul', songs.length > 6 ? 'records records--many' : 'records');
  for (const song of songs) {
    const id = trackId(song.spotify);
    const item = el('li', 'records__item');
    const record = el(id ? 'button' : 'div', 'record');
    if (id) {
      record.type = 'button';
      record.dataset.track = id;
      record.setAttribute('aria-label', `Play ${song.title}${song.artist ? ` by ${song.artist}` : ''}`);
      record.title = song.artist ? `${song.title} by ${song.artist}` : song.title;
      // the cover found for the label goes along, so the player's record shows it too
      record.addEventListener('click', () =>
        window.dispatchEvent(new CustomEvent('library:play', { detail: { ...song, cover: song.cover ?? record.dataset.cover } }))
      );
      markPlaying(record);
    } else {
      record.classList.add('record--silent'); // no Spotify link yet
    }

    const disc = el('span', 'record__disc');
    const label = el('span', 'record__label');
    const cover = song.cover ? Promise.resolve(song.cover) : coverOf(song.spotify);
    cover.then((url) => {
      if (!url) return;
      record.dataset.cover = url;
      const img = el('img');
      img.alt = '';
      img.addEventListener('load', () => label.classList.add('has-cover'));
      img.src = url;
      label.append(img);
    });
    disc.append(label);
    record.append(disc);

    item.append(record, el('span', 'records__title', song.title));
    if (song.from) item.append(el('span', 'records__from', song.from));
    list.append(item);
  }
  return [el('h2', 'themes__heading', heading), list];
}

// The two lists of a themes book: "lists" if given, otherwise openings and endings.
function themePages(book) {
  if (book.lists) return book.lists;
  return [
    { heading: 'Openings', songs: book.openings ?? [] },
    { heading: 'Endings', songs: book.endings ?? [] },
  ];
}

// "Camps" books: one royal-selection camp per page, ranked, with its members'
// portraits fetched from AniList (see anilist.js).
const isCamps = () => openBookData.layout === 'camps';

// Shown until (or instead of) the portrait: first letters of the first and last name.
const initials = (name) => {
  const words = name.trim().split(/\s+/);
  return (words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase();
};

function campContent(entry, index) {
  if (!entry) return [];

  const rank = el('p', index === 0 ? 'page__rank page__rank--first' : 'page__rank');
  rank.append(el('span', 'visually-hidden', 'Number '), String(index + 1));

  const members = entry.members ?? [];
  // Bigger camps get smaller portraits so everyone fits on one page.
  const size = members.length <= 6 ? 'few' : members.length <= 8 ? 'many' : members.length <= 12 ? 'lots' : 'crowd';
  const grid = el('ul', `camp camp--${size}`);
  // How many portraits per row: 3 members make an upside-down triangle (two above, one
  // centred below), 4 make a 2 × 2 square; otherwise the rows fill up and a shorter last
  // row sits in the middle.
  const columns = members.length <= 2 ? members.length : members.length <= 4 ? 2 : members.length <= 6 ? 3 : members.length <= 12 ? 4 : 5;
  grid.style.setProperty('--columns', columns);
  grid.setAttribute('aria-label', 'Members');
  for (const member of members) {
    const name = memberName(member);
    const item = el('li', 'camp__member');
    const portrait = el('div', 'camp__portrait', initials(name));
    const img = el('img');
    img.alt = '';
    img.hidden = true;
    img.addEventListener('load', () => {
      img.hidden = false;
      portrait.classList.add('has-image');
    });
    portrait.append(img);
    portraitOf(member).then((url) => {
      if (url) img.src = url;
    });
    item.append(portrait, el('span', 'camp__name', name));
    grid.append(item);
  }

  const nodes = [rank, el('p', 'page__name', entry.name ?? `[Camp #${index + 1}]`), grid];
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
const onePerSpread = () => isPlates() || isSpread() || isThemes();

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
  if (isThemes()) {
    const page = themePages(openBookData)[pageIndex];
    if (!page) target.replaceChildren();
    else if (page.display === 'records') target.replaceChildren(...recordList(page.heading, page.songs ?? []));
    else target.replaceChildren(...themeList(page.heading, page.songs ?? [], page.numbered !== false));
    return;
  }
  if (isCamps()) {
    target.replaceChildren(...campContent(entries[pageIndex], pageIndex));
    return;
  }
  if (isFights()) {
    target.replaceChildren(...fightContent(entries[pageIndex], pageIndex));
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
  pageTurn();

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
  // The Fights book has old, stained paper (see .book--aged in style.css).
  bookEl.classList.toggle('book--aged', book.layout === 'fights');
  bookEl.setAttribute('aria-label', `${book.title} book`);
  document.getElementById('spine-title').textContent = book.title;
  document.getElementById('cover-title').textContent = book.title;
  turner.hidden = true;
  turning = false;
  // Camps books ask AniList for every member's portrait at once, as the book opens.
  if (book.layout === 'camps') loadPortraits(entriesOf(book).flatMap((entry) => entry.members ?? []));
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
  if (shouldAnimate()) takeBook();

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
  // The page fades in as a whole; the little upward drift goes on each piece inside it.
  // (A transform on the page itself would shrink full-page pictures, like the Arcs
  // illustrations, to the text area until the animation ended.)
  const inkTiming = { duration: 600, delay: 2100, fill: 'backwards' };
  ink.animate([{ opacity: 0 }, { opacity: 1 }], inkTiming);
  for (const piece of ink.children) {
    piece.animate([{ transform: 'translateY(6px)' }, { transform: 'none' }], inkTiming);
  }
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
  shelveBook();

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