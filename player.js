import { tracks } from './data.js';
import { trackId as idOfLink } from './spotify.js';

// The songs play through Spotify's own embedded player (its official iFrame API),
// so the site hosts no music files. Visitors logged in to Spotify in their browser
// hear the full song; everyone else hears Spotify's 30-second preview.

// ---------- Elements ----------
const player = document.getElementById('player');
const toggle = document.getElementById('player-toggle');
const cover = document.getElementById('player-cover');
const embedSpot = document.getElementById('player-embed');
const switcher = document.getElementById('player-switch');
const prevButton = document.getElementById('player-prev');
const nextButton = document.getElementById('player-next');
const count = document.getElementById('player-count');

const EMBED_WIDTH = 280;
const EMBED_HEIGHT = 80; // Spotify's compact player

let current = 0;
let controller = null; // set once Spotify's player is ready

const trackId = (track) => idOfLink(track.spotify);

const playable = tracks.filter(trackId);

// If the cover can't load, show the plain gold record label instead of a broken image.
cover.addEventListener('error', () => {
  cover.hidden = true;
});

// ---------- Opening and folding the player ----------
// It starts folded up as a record; clicking the record opens Spotify's player.
// When folded, the Spotify player is only tucked away (not removed), so the song keeps playing.
function setOpen(open) {
  player.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fold up the music player' : 'Open the music player');
}

toggle.addEventListener('click', () => setOpen(!player.classList.contains('is-open')));

// A click anywhere else on the page folds it up again.
// (Clicks inside Spotify's player happen in its own frame, so they never reach this.)
document.addEventListener('click', (event) => {
  if (!player.contains(event.target)) setOpen(false);
});

// Fold it up when a book opens, so it stays out of the book's way.
new MutationObserver(() => {
  if (document.body.classList.contains('is-reading')) setOpen(false);
}).observe(document.body, { attributes: true, attributeFilter: ['class'] });

// ---------- The record turns while a song plays ----------
function showPlaying(playing) {
  player.classList.toggle('is-playing', playing);
  // let the Music book know, so the record of the song that's playing can turn
  window.dispatchEvent(new CustomEvent('library:nowplaying', { detail: { id: nowPlaying, playing } }));
}

// ---------- Choosing a song ----------
function showTrack(track) {
  cover.hidden = !track.cover;
  if (track.cover) cover.src = track.cover;
  count.textContent = playable.includes(track) ? `${current + 1} / ${playable.length}` : '♪';
}

let nowPlaying = null; // the track id in Spotify's player right now

function load(track, { play = false } = {}) {
  nowPlaying = trackId(track);
  showTrack(track);
  showPlaying(false);
  if (controller) {
    controller.loadUri(`spotify:track:${nowPlaying}`);
    if (play) controller.play();
  } else if (embedSpot.querySelector('iframe')) {
    embedSpot.querySelector('iframe').src = plainEmbedUrl(track);
  }
}

function loadTrack(index) {
  if (playable.length === 0) return;
  current = (index + playable.length) % playable.length;
  load(playable[current]);
}

prevButton.addEventListener('click', () => loadTrack(current - 1));
nextButton.addEventListener('click', () => loadTrack(current + 1));

// ---------- Spotify's player ----------
let firstTrack = null; // what Spotify's player opens with

function startWithController(IFrameAPI) {
  const options = {
    uri: `spotify:track:${trackId(firstTrack)}`,
    width: EMBED_WIDTH,
    height: EMBED_HEIGHT,
    theme: 'dark', // Spotify's dark player instead of one tinted by the album cover
  };
  // The plain fallback player already took this spot; leave it be.
  if (embedSpot.querySelector('iframe')) return;
  // Spotify replaces the element it's given with its player, so give it a placeholder inside our box.
  const placeholder = document.createElement('div');
  embedSpot.replaceChildren(placeholder);
  IFrameAPI.createController(placeholder, options, (embed) => {
    controller = embed;
    clearTimeout(fallbackTimer);
    if (playWhenReady) embed.play();

    let ended = false;
    embed.addListener('playback_update', ({ data }) => {
      showPlaying(!data.isPaused && !data.isBuffering);

      // Spotify stops at the end of a song; start it again so it loops like before.
      const atEnd = data.duration > 0 && data.position >= data.duration - 400;
      if (data.isPaused && atEnd && !ended) {
        ended = true;
        embed.seek(0);
        embed.resume();
      } else if (!atEnd) {
        ended = false;
      }
    });
  });
}

// If Spotify's script is blocked (some ad blockers do this), fall back to a plain
// Spotify player. It still plays; only the turning record can't follow it.
function plainEmbedUrl(track) {
  return `https://open.spotify.com/embed/track/${trackId(track)}?utm_source=generator&theme=0`;
}

function startPlain() {
  if (controller || embedSpot.firstChild) return;
  const frame = document.createElement('iframe');
  frame.src = plainEmbedUrl(firstTrack);
  frame.width = EMBED_WIDTH;
  frame.height = EMBED_HEIGHT;
  frame.title = 'Spotify player';
  frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  frame.loading = 'lazy';
  embedSpot.replaceChildren(frame);
}

let fallbackTimer;

function loadSpotify() {
  window.onSpotifyIframeApiReady = startWithController;
  const script = document.createElement('script');
  script.src = 'https://open.spotify.com/embed/iframe-api/v1';
  script.async = true;
  script.addEventListener('error', startPlain);
  document.head.append(script);
  fallbackTimer = setTimeout(startPlain, 6000);
}

// ---------- Songs picked in the Music book ----------
// A record clicked in the book plays here: the player opens and Spotify starts the song.
let started = false;
let playWhenReady = false;

function start(track, { play = false } = {}) {
  started = true;
  player.hidden = false;
  firstTrack = track;
  nowPlaying = trackId(track);
  playWhenReady = play;
  showTrack(track);
  showPlaying(false);
  setOpen(false);
  loadSpotify();
}

window.addEventListener('library:play', ({ detail: song }) => {
  if (!trackId(song)) return;
  if (!started) start(song, { play: true });
  else load(song, { play: true });
  // open after this click has finished (a click outside the player folds it)
  setTimeout(() => setOpen(true));
});

// Lifting the spoiler warning is the visitor's first click: start the music then.
// (Spotify may still ask for a press on its own play button in some browsers.)
window.addEventListener('library:enter', () => {
  if (controller && playable.includes(firstTrack)) controller.play();
});

// ---------- Start ----------
switcher.hidden = playable.length < 2;
if (playable.length === 0) {
  // No songs of its own yet: stay hidden until a record in the Music book is played.
  player.hidden = true;
} else {
  start(playable[current]);
}