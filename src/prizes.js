// The prize rules (13-badges.feature): five right answers win one random
// badge. Plain functions of a state, with no DOM:
//   { stars: 0-5, counts: { badgeId: how many }, repeats: repeats in a row }
// A full row of stars is a prize waiting to be opened.

import { BADGES, RARITIES } from './badges.js';
import { readStored, writeStored } from './storage.js';

export const STARS = 5;
/** After this many repeats in a row, the next badge is a new one. */
const MOST_REPEATS = 2;
/** Where the stars and badges are kept on the device. */
export const PRIZES_KEY = 'learning-clock:badges';

const whole = (v, least) => Number.isInteger(v) && v >= least;

/** The state kept on the device. Anything missing or damaged is left out. */
export function readPrizes(storage) {
  const stored = readStored(storage, PRIZES_KEY);
  const { stars, counts, repeats } = stored && typeof stored === 'object' ? stored : {};
  const kept = counts && typeof counts === 'object' ? counts : {};
  return {
    stars: whole(stars, 0) ? Math.min(stars, STARS) : 0,
    counts: Object.fromEntries(BADGES.filter((b) => Object.hasOwn(kept, b.id) && whole(kept[b.id], 1)).map((b) => [b.id, kept[b.id]])),
    repeats: whole(repeats, 0) ? repeats : 0,
  };
}

export const savePrizes = (storage, state) => writeStored(storage, PRIZES_KEY, state);

/** A right answer earns a star. A wrong one changes nothing. */
export const addAnswer = (state, right) => (right ? { ...state, stars: Math.min(state.stars + 1, STARS) } : state);

export const prizeWaiting = (state) => state.stars >= STARS;

/** One badge at random: each rarity shares its chance between its badges. */
function pick(badges, random) {
  const weights = badges.map((b) => RARITIES.find((r) => r.id === b.rarity).chance / BADGES.filter((x) => x.rarity === b.rarity).length);
  let left = random() * weights.reduce((sum, w) => sum + w, 0);
  const i = weights.findIndex((w) => (left -= w) < 0);
  return badges[i === -1 ? badges.length - 1 : i];
}

/** Opens the present: { state, badge, isNew, count }. The stars start again. */
export function openPrize(state, random = Math.random) {
  if (!prizeWaiting(state)) throw new Error(`No prize is waiting (${state.stars} stars)`);
  const missing = BADGES.filter((b) => !state.counts[b.id]);
  return addBadge(state, pick(state.repeats >= MOST_REPEATS && missing.length > 0 ? missing : BADGES, random));
}

/** Puts a badge in the collection: { state, badge, isNew, count }. The stars start again. */
export function addBadge(state, badge) {
  const isNew = !state.counts[badge.id];
  const count = (state.counts[badge.id] ?? 0) + 1;
  return {
    state: { stars: 0, counts: { ...state.counts, [badge.id]: count }, repeats: isNew ? 0 : state.repeats + 1 },
    badge,
    isNew,
    count,
  };
}

/** How many of a theme's badges are found: { found, total }. */
export function themeProgress(state, themeId) {
  const badges = BADGES.filter((b) => b.theme === themeId);
  return { found: badges.filter((b) => state.counts[b.id]).length, total: badges.length };
}
