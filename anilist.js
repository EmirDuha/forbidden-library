// Character portraits from AniList (https://anilist.co), fetched while the page runs.
// Nothing is downloaded into the project: the pictures stay on AniList's servers.
//
// A member can be a plain name ('Emilia') or { name, anilist } with the character's
// AniList id, the number in its page address: anilist.co/character/88572/Emilia → 88572.
// Plain names are looked up by search, picking the most-favorited match, which is right
// for nearly every Re:Zero character; give an id for the few that come out wrong.

const API = 'https://graphql.anilist.co';
const CACHE_KEY = 'library-anilist-v1';
const CACHE_DAYS = 7;

const memberName = (member) => (typeof member === 'string' ? member : member.name);
const memberId = (member) => (typeof member === 'string' ? null : member.anilist ?? null);
const keyOf = (member) => (memberId(member) ? `id:${memberId(member)}` : `name:${memberName(member).toLowerCase()}`);

// ---------- Remembered answers (so AniList isn't asked again on every visit) ----------
function readCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (saved && Date.now() - saved.time < CACHE_DAYS * 864e5) return saved.portraits;
  } catch {
    // nothing saved, or storage unavailable
  }
  return {};
}

function writeCache(portraits) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), portraits }));
  } catch {
    // not saved; it's fetched again next visit
  }
}

const portraits = readCache();
let pending = null;

// ---------- One request for everyone who isn't known yet ----------
async function fetchMissing(members) {
  const missing = members.filter((member) => !(keyOf(member) in portraits));
  if (missing.length === 0) return;

  const fields = 'id name { full } image { large } siteUrl';
  const parts = missing.map((member, i) =>
    memberId(member)
      ? `c${i}: Character(id: ${Number(memberId(member))}) { ${fields} }`
      : `c${i}: Page(perPage: 1) { characters(search: ${JSON.stringify(memberName(member))}, sort: FAVOURITES_DESC) { ${fields} } }`
  );

  const response = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query: `{ ${parts.join('\n')} }` }),
  });
  const { data } = await response.json();
  if (!data) return;

  missing.forEach((member, i) => {
    const found = data[`c${i}`]?.characters?.[0] ?? data[`c${i}`];
    if (!found?.image) return;
    portraits[keyOf(member)] = found.image.large;
    // Handy for checking the search picked the right person (F12 → Console).
    console.info(`AniList: "${memberName(member)}" → ${found.name.full} (${found.siteUrl})`);
  });
  writeCache(portraits);
}

// Start fetching every member once; later calls share the same request.
export function loadPortraits(members) {
  pending ??= fetchMissing(members).catch((error) => {
    console.warn('AniList portraits could not be loaded:', error);
  });
  return pending;
}

// The portrait address for one member, once it's known (null if AniList had none).
export async function portraitOf(member) {
  if (keyOf(member) in portraits) return portraits[keyOf(member)];
  await pending;
  return portraits[keyOf(member)] ?? null;
}

export { memberName };