// How a sticker moves, turns and grows (14-sticker-scenes.feature). Plain
// functions with no DOM. A sticker is { badge, x, y, size, turn }: its middle
// in the scene's units, how many times its usual size, and degrees clockwise.
// Nothing changes a sticker: each function gives a new one.

import { SCENE } from './sticker-scenes.js';

/** A sticker's width and height at size 1, in the scene's units. */
export const USUAL = 260;
/** Never too small to grab, never the whole scene. */
export const SIZES = Object.freeze({ least: 0.5, most: 2 });

/** How much of a sticker's picture a finger has to hit: most are about this round. */
const HIT = 0.44;
/** Stickers tapped in land at least this far apart. */
const APART = 130;

const clamp = (v, least, most) => Math.min(most, Math.max(least, v));
const rounded = (v, to) => Math.round(v * to) / to;

/** A sticker that is allowed: its middle in the scene, its size in range, its turn from 0 to 360. */
export const settle = (s) => ({
  ...s,
  x: rounded(clamp(s.x, 0, SCENE.w), 10),
  y: rounded(clamp(s.y, 0, SCENE.h), 10),
  size: rounded(clamp(s.size, SIZES.least, SIZES.most), 1000),
  turn: rounded(((s.turn % 360) + 360) % 360, 10) % 360,
});

export const moveBy = (s, right, down) => settle({ ...s, x: s.x + right, y: s.y + down });

/** How far apart two points are, and the angle from a to b in degrees. */
const span = (a, b) => ({ far: Math.hypot(b.x - a.x, b.y - a.y), angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI });

/** How two points turned and spread. Points on top of each other have no angle, so nothing turns or grows. */
function change(s, from, to) {
  const a = span(...from);
  const b = span(...to);
  if (a.far < 1 || b.far < 1) return { grow: 1, turn: 0 };
  return { grow: clamp((s.size * b.far) / a.far, SIZES.least, SIZES.most) / s.size, turn: b.angle - a.angle };
}

/** Two fingers that went from two points to two others: the sticker stays under them. */
export function pinch(s, from, to) {
  const { grow, turn } = change(s, from, to);
  const mid = ([a, b]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const before = mid(from);
  const after = mid(to);
  const t = (turn * Math.PI) / 180;
  const dx = (s.x - before.x) * grow;
  const dy = (s.y - before.y) * grow;
  return settle({ ...s, x: after.x + dx * Math.cos(t) - dy * Math.sin(t), y: after.y + dx * Math.sin(t) + dy * Math.cos(t), size: s.size * grow, turn: s.turn + turn });
}

/** One finger on the corner handle: the sticker turns and grows round its own middle. */
export function swing(s, from, to) {
  const middle = { x: s.x, y: s.y };
  const { grow, turn } = change(s, [middle, from], [middle, to]);
  return settle({ ...s, size: s.size * grow, turn: s.turn + turn });
}

const KEYS = {
  ArrowLeft: (s) => moveBy(s, -20, 0),
  ArrowRight: (s) => moveBy(s, 20, 0),
  ArrowUp: (s) => moveBy(s, 0, -20),
  ArrowDown: (s) => moveBy(s, 0, 20),
  '+': (s) => settle({ ...s, size: s.size * 1.1 }),
  '=': (s) => settle({ ...s, size: s.size * 1.1 }), // the + key without Shift
  '-': (s) => settle({ ...s, size: s.size / 1.1 }),
  '.': (s) => settle({ ...s, turn: s.turn + 15 }),
  ',': (s) => settle({ ...s, turn: s.turn - 15 }),
  Delete: () => null,
  Backspace: () => null,
};

/** What a key does to a sticker: a new one, null to take it off, or undefined for a key that isn't ours. */
export const keyStep = (s, key) => (Object.hasOwn(KEYS, key) ? KEYS[key](s) : undefined);

/**
 * The sticker in front at a point, or -1. least: how near, in the scene's
 * units, always counts, so a small one on a small screen is easy to hit.
 */
export const stickerAt = (stickers, x, y, least = 0) => stickers.findLastIndex((s) => Math.hypot(s.x - x, s.y - y) <= Math.max(HIT * USUAL * s.size, least));

/**
 * The sticker one or two fingers mean, or -1. Two fingers mean the one under
 * both; or the one between them, as a small one can't be under both; or the
 * one under either.
 */
export function stickerFor(stickers, fingers, least = 0) {
  const under = fingers.map(({ x, y }) => stickerAt(stickers, x, y, least));
  if (fingers.length === 1 || under[0] === under[1]) return under[0] !== -1 || fingers.length === 1 ? under[0] : between();
  const middle = between();
  return middle !== -1 ? middle : under.find((i) => i !== -1);

  function between() {
    const [a, b] = fingers;
    return stickerAt(stickers, (a.x + b.x) / 2, (a.y + b.y) / 2, least);
  }
}

// The middle of the scene, then rings round it.
const SPOTS = [[0, 1], [150, 6], [290, 10], [400, 14]].flatMap(([far, count]) => Array.from({ length: count }, (_, i) => {
  const a = (i / count) * 2 * Math.PI - Math.PI / 2;
  return { x: Math.round(SCENE.w / 2 + far * 1.3 * Math.cos(a)), y: Math.round(SCENE.h / 2 + far * Math.sin(a)) };
}));

/** Where a tapped badge goes: the spot nearest the middle with room, or the roomiest when it is crowded. */
export function freeSpot(stickers) {
  const room = ({ x, y }) => Math.min(Infinity, ...stickers.map((s) => Math.hypot(s.x - x, s.y - y)));
  return SPOTS.find((spot) => room(spot) >= APART) ?? SPOTS.reduce((best, spot) => (room(spot) > room(best) ? spot : best));
}

/**
 * Where the chosen sticker's turn-and-grow handle and its bin go, in pixels
 * from the scene's corner: on its corners where they fit, always whole on the
 * scene, never touching each other, and never over the sticker's middle, where
 * a finger picks it up. k: pixels to a unit. button: their size.
 */
export function controlSpots(s, k, button) {
  const far = Math.max(0.5 * USUAL * s.size * k * 1.25, button * 1.15);
  const at = (angle, reach = far) => {
    const a = ((s.turn + angle) * Math.PI) / 180;
    return {
      x: clamp(s.x * k + reach * Math.cos(a), button / 2, SCENE.w * k - button / 2),
      y: clamp(s.y * k + reach * Math.sin(a), button / 2, SCENE.h * k - button / 2),
    };
  };
  const reach = (p) => Math.hypot(p.x - s.x * k, p.y - s.y * k);
  // The bottom right corner, unless the scene's edge pushes it in and another has more room.
  const corners = [45, 135, 315, 225];
  const corner = corners.find((angle) => reach(at(angle)) >= far * 0.95) ?? corners.reduce((best, angle) => (reach(at(angle)) > reach(at(best)) ? angle : best));
  const handle = at(corner);
  for (let more = 1; ; more += 0.3) {
    for (const angle of [180, 90, 270, 135, 225, 45, 315]) {
      const bin = at(corner + angle, far * more);
      if (Math.hypot(bin.x - handle.x, bin.y - handle.y) >= button + 6 && reach(bin) >= button) return { handle, bin };
    }
  }
}
