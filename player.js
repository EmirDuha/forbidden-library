import { tracks } from './data.js';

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

// Accepts a full Spotify link (https://open.spotify.com/track/…?si=…) or a bare track id.
function trackId(track) {
  const link = track.spotify ?? '';
  const match = link.match(/track[/:]([A-Za-z0-9]+)/);
  if (match) return match[1];
  return /^[A-Za-z0-9]{22}$/.test(link) ? link : null;
}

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
}

// ---------- Choosing a song ----------
function showTrack(track) {
  cover.hidden = !track.cover;
  if (track.cover) cover.src = track.cover;
  count.textContent = `${current + 1} / ${playable.length}`;
}

function loadTrack(index) {
  current = (index + playable.length) % playable.length;
  const track = playable[current];
  showTrack(track);
  showPlaying(false);
  if (controller) {
    controller.loadUri(`spotify:track:${trackId(track)}`);
  } else if (embedSpot.querySelector('iframe')) {
    embedSpot.querySelector('iframe').src = plainEmbedUrl(track);
  }
}

prevButton.addEventListener('click', () => loadTrack(current - 1));
nextButton.addEventListener('click', () => loadTrack(current + 1));

// ---------- Spotify's player ----------
function startWithController(IFrameAPI) {
  const options = {
    uri: `spotify:track:${trackId(playable[current])}`,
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
  frame.src = plainEmbedUrl(playable[current]);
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

// ---------- Start ----------
if (playable.length === 0) {
  // No Spotify links in data.js yet: keep the page tidy and hide the player.
  player.hidden = true;
} else {
  switcher.hidden = playable.length < 2;
  showTrack(playable[current]);
  showPlaying(false);
  setOpen(false);
  loadSpotify();
}