// Small helpers for Spotify links, shared by the music player and the Music book.

// Accepts a full Spotify link (https://open.spotify.com/track/…?si=…) or a bare track id.
export function trackId(link) {
  const text = link ?? '';
  const match = text.match(/track[/:]([A-Za-z0-9]+)/);
  if (match) return match[1];
  return /^[A-Za-z0-9]{22}$/.test(text) ? text : null;
}

// The album cover for a track, asked from Spotify's public oEmbed service and
// remembered in the browser. Resolves to null if it can't be found.
const COVERS_KEY = 'library-spotify-covers';
let covers = {};
try {
  covers = JSON.parse(localStorage.getItem(COVERS_KEY)) ?? {};
} catch {
  covers = {};
}

export async function coverOf(link) {
  const id = trackId(link);
  if (!id) return null;
  if (covers[id]) return covers[id];
  try {
    const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${id}`)}`);
    const { thumbnail_url: url } = await response.json();
    if (!url) return null;
    covers[id] = url;
    try {
      localStorage.setItem(COVERS_KEY, JSON.stringify(covers));
    } catch {
      // not remembered; asked again next visit
    }
    return url;
  } catch {
    return null;
  }
}