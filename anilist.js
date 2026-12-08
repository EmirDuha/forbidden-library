// Character portraits from AniList (https://anilist.co), fetched while the page runs.
// Nothing is downloaded into the project: the pictures stay on AniList's servers.
//
// A member can be a plain name ('Emilia') or { name, anilist } with the character's
// AniList id, the number in its page address: anilist.co/character/88572/Emilia → 88572.
// Plain names are looked up by search: among the matches, the most-favorited character
// who appears in Re:Zero is chosen, so a "Rom" or "Felt" from another series is skipped.
// Give an id for any that still come out wrong.

const API = 'https://graphql.anilist.co';
const CACHE_KEY = 'library-anilist-v3';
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

// ---------- Asking AniList ----------
// Members given by id are fetched together in one small request. Members given only by
// name are looked up a few at a time (searching costs more, and AniList limits how big
// one request may be).
const BASIC = 'id name { full } image { large } siteUrl';
const SEARCH = `${BASIC} media(perPage: 3) { nodes { title { romaji english } } }`;
const BATCH = 4;

async function ask(query) {
  const response = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query }),
  });
  const { data, errors } = await response.json();
  if (errors) console.warn('AniList:', errors.map((error) => error.message).join('; '));
  return data;
}

function keep(member, found) {
  if (!found?.image) {
    console.warn(`AniList: no Re:Zero character found for "${memberName(member)}". Check the spelling or give its id.`);
    return;
  }
  portraits[keyOf(member)] = found.image.large;
  // Handy for checking the right person came back (F12 → Console).
  console.info(`AniList: "${memberName(member)}" → ${found.name.full} (${found.siteUrl})`);
}

async function fetchById(members) {
  const ids = [...new Set(members.map((member) => Number(memberId(member))))];
  const data = await ask(`{ Page(perPage: 50) { characters(id_in: [${ids.join(',')}]) { ${BASIC} } } }`);
  const byId = new Map((data?.Page?.characters ?? []).map((character) => [character.id, character]));
  members.forEach((member) => keep(member, byId.get(Number(memberId(member)))));
}

async function fetchByName(batch) {
  const parts = batch.map(
    (member, i) => `c${i}: Page(perPage: 6) { characters(search: ${JSON.stringify(memberName(member))}, sort: FAVOURITES_DESC) { ${SEARCH} } }`
  );
  const data = await ask(`{ ${parts.join('\n')} }`);
  if (!data) return;
  batch.forEach((member, i) => keep(member, data[`c${i}`]?.characters?.find(inReZero)));
}

async function fetchMissing(members) {
  const missing = members.filter((member) => !(keyOf(member) in portraits));
  const withId = missing.filter(memberId);
  const byName = missing.filter((member) => !memberId(member));
  if (withId.length) await fetchById(withId);
  for (let i = 0; i < byName.length; i += BATCH) await fetchByName(byName.slice(i, i + BATCH));
  writeCache(portraits);
}

// Does this character appear in any Re:Zero anime, novel or manga?
const REZERO = /re\s*:?\s*zero/i;
const inReZero = (character) =>
  character.media?.nodes?.some((media) => REZERO.test(media.title?.romaji ?? '') || REZERO.test(media.title?.english ?? ''));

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