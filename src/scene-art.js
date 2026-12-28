// The time-of-day scenes behind the clock screen (05-time-of-day-scene.feature,
// 10-looks.feature). The time picks the scene (sunrise, day, sunset or night,
// from scene() in time.js); the look paints it: its sky colours, its land,
// and the things that only come out by day or light up at night.
//
// The land, clouds, sun and moon are cut-paper pictures (design/looks). The
// markup is written once for each look, and every value that changes with the
// scene is a CSS variable, --sc-<name>. So the scene changes only by setting
// those variables, and every change is a CSS transition of opacity, colour,
// filter or transform (styles.css).

import { LIGHTS } from './look-pictures.js';

export const SCENE_NAMES = Object.freeze(['sunrise', 'day', 'sunset', 'night']);

// What is in the sky in each scene, from 0 (gone) to 1. sun: the high yellow
// sun. low: the orange sun near the ground. moon and stars. cloud: the clouds.
// bands: the pale sheets of paper that make the sky look layered.
export const SKY = {
  sunrise: { sun: 0, low: 1, moon: 0, stars: 0, cloud: 0.7, bands: 0.9 },
  day: { sun: 1, low: 0, moon: 0, stars: 0, cloud: 1, bands: 1 },
  sunset: { sun: 0, low: 1, moon: 0, stars: 0.25, cloud: 0.4, bands: 0.7 },
  night: { sun: 0, low: 0, moon: 1, stars: 1, cloud: 0, bands: 0.55 },
};

/** The moon's paper (design/looks/world.py draws it in this colour). */
export const MOON = '#FFF1C4';

// Each look's sky colours in each scene: the top and bottom of the sky.
// Every look keeps the same reading: a light sky with a high sun is day,
// a dark sky with a moon is night.
export const PAINT = {
  sky: {
    sunrise: { top: '#FF9E8A', bot: '#FFE1B0' },
    day: { top: '#4FAEF5', bot: '#CDEBFF' },
    sunset: { top: '#5B3A8E', bot: '#FF9254' },
    night: { top: '#0B1035', bot: '#27306E' },
  },
  blossom: {
    sunrise: { top: '#FF9EB5', bot: '#FFE3C9' },
    day: { top: '#7CC8FF', bot: '#FFE4F0' },
    sunset: { top: '#7A2E6E', bot: '#FF8FA3' },
    night: { top: '#1E0F33', bot: '#4A1F4F' },
  },
  unicorn: {
    sunrise: { top: '#F9A8D4', bot: '#FDE68A' },
    day: { top: '#8FB8FF', bot: '#F5D0FE' },
    sunset: { top: '#6D28D9', bot: '#F472B6' },
    night: { top: '#1E1046', bot: '#4C1D95' },
  },
  hero: {
    sunrise: { top: '#FF8A3D', bot: '#FFE08A' },
    day: { top: '#1E9BF0', bot: '#BDE8FF' },
    sunset: { top: '#B3263A', bot: '#FF9F43' },
    night: { top: '#0A1230', bot: '#1F3A75' },
  },
  dino: {
    sunrise: { top: '#FF8F5A', bot: '#FFE0A3' },
    day: { top: '#5FBBD0', bot: '#F3EFC0' },
    sunset: { top: '#8A2E2E', bot: '#FFA552' },
    night: { top: '#0E2222', bot: '#1F4A45' },
  },
  space: {
    sunrise: { top: '#5B2A86', bot: '#FF9B71' },
    day: { top: '#2F55D4', bot: '#A8BEFF' },
    sunset: { top: '#2E1A6B', bot: '#FF7A59' },
    night: { top: '#03041A', bot: '#1A1446' },
  },
  candy: {
    sunrise: { top: '#FF9F9A', bot: '#FFF0BF' },
    day: { top: '#6FCFE3', bot: '#FFE6F1' },
    sunset: { top: '#8E2F6B', bot: '#FFB066' },
    night: { top: '#26101A', bot: '#5E2A3C' },
  },
};

// How each scene lights the land and the characters.
// lum/sat: brightness and saturation of the land. lumP: brightness of the
// characters. dayO: things only out in daylight (bees, smoke). nightO: things
// only out at night (Hero's star signal). glow: lights that come on at night
// (windows, lava, fireflies). sleep: characters shut their eyes.
export const LIGHT = {
  sunrise: { lum: 0.94, sat: 0.95, lumP: 0.98, dayO: 0.9, nightO: 0, glow: 0.25, sleep: 0 },
  day: { lum: 1, sat: 1, lumP: 1, dayO: 1, nightO: 0, glow: 0, sleep: 0 },
  sunset: { lum: 0.78, sat: 0.95, lumP: 0.94, dayO: 0.6, nightO: 0, glow: 0.6, sleep: 0 },
  night: { lum: 0.5, sat: 0.85, lumP: 0.86, dayO: 0, nightO: 1, glow: 1, sleep: 1 },
};
// Sky's land is white clouds, which would turn grey at night without more colour.
const NIGHT_SAT = { sky: 1.7 };

/**
 * Each look's land. clouds: [centre %, middle %, width] on the screen, the
 * width in pixels at an 800 px short side. cloud: their picture. focus: which
 * part of the land shows where the screen is narrower than it, from 0 (left)
 * to 1 (right). dayArt and nightArt: pictures on the land only out by day or
 * lit at night. corner: a picture that hangs from the top right corner.
 * best: the part of the land (or of the corner picture) the characters keep
 * clear of where it shows, as [left, top, right, bottom] in its own units.
 */
export const LANDS = Object.freeze({
  sky: { focus: 0.5, clouds: [[6, 15, 170], [69, 23, 130], [97, 55, 170]] },
  blossom: { focus: 0.8, clouds: [[6, 15, 160], [97, 53, 150]], corner: 'branch', best: [1036, 36, 1280, 196] },
  unicorn: { focus: 0.8, clouds: [[6, 15, 160], [51, 18, 120], [97, 53, 150]] },
  hero: { focus: 0.7, clouds: [[6, 15, 160], [51, 16, 120], [67, 22, 120]] },
  dino: { focus: 1, clouds: [[6, 15, 160], [69, 23, 124]], dayArt: 'smoke', nightArt: 'lava', best: [1006, 8, 1150, 200] },
  space: { focus: 0.8, clouds: [], shootingStar: true },
  candy: { focus: 0.8, clouds: [[6, 15, 160], [69, 22, 130], [97, 55, 160]], cloud: 'cloud-pink' },
});

/** The land pictures' size, in their own units, and the space above it the smoke and lava share. */
const LAND_W = 1280;
const LAND_H = 800;

/** Every picture a look's scene uses (names in looks/). */
export function sceneFiles(lookId) {
  const { clouds, cloud = 'cloud', dayArt, nightArt, corner } = LANDS[lookId];
  return ['bands', 'sun', 'sun-low', 'moon', `ground-${lookId}`, clouds.length && cloud, dayArt, nightArt, corner].filter(Boolean);
}

/** The scene's values for a look, each for the CSS variable --sc-<name>. */
export function sceneValues(lookId, sceneName) {
  const values = { ...SKY[sceneName], ...PAINT[lookId][sceneName], ...LIGHT[sceneName] };
  if (sceneName === 'night') values.sat = NIGHT_SAT[lookId] ?? values.sat;
  return values;
}

/**
 * How fast the scene changes. The usual change takes about 2 seconds, with
 * night lights and stars coming one by one (stag). While a hand is dragged it
 * keeps up with the hands; with less motion it changes straight away.
 */
export function sceneTiming({ dragging = false, reducedMotion = false } = {}) {
  if (reducedMotion) return { dur: '0s', stag: 0 };
  if (dragging) return { dur: '0.4s', stag: 0 };
  return { dur: '2.5s', stag: 1 };
}

/**
 * How the land lies on a screen of this size: its scale, and how far its left
 * edge is moved. It fills the width and stands on the bottom. Where the screen
 * is narrower than the land, the look's own best part shows (focus).
 */
export function landFit(lookId, width, height) {
  const scale = Math.max(width / LAND_W, Math.min(width, height) / LAND_H);
  return { scale, left: Math.round((width - LAND_W * scale) * LANDS[lookId].focus) };
}

/** Where the best part of a look's land is on the screen, or null if it has none. */
export function bestPart(lookId, width, height) {
  const { best, corner } = LANDS[lookId];
  if (!best) return null;
  const [left, top, right, bottom] = best;
  const unit = Math.min(width, height) / 800;
  const { scale, left: x0 } = landFit(lookId, width, height);
  const k = corner ? unit : scale;
  const x = corner ? width - LAND_W * unit : x0;
  const y = corner ? 0 : height - LAND_H * scale;
  return { left: x + left * k, top: y + top * k, right: x + right * k, bottom: y + bottom * k };
}

// --- Where the sun and moon go on the clock screen ---------------------------
// SKY puts them at fixed points, which the design canvas uses. On a real
// screen those points are often behind the cards or the clock, so the app
// puts them in the open sky above the cards instead (above the clock when
// the clock is on top), clear of the top corner picture.

/**
 * The open sky above the cards: from the top of the screen down to the top
 * of the cards (or of the clock, when it sits above them), across the cards
 * and stopping short of the top corner picture. It starts after a button at
 * the left of the sky (the badge book's), if that leaves room for the sun.
 * Rects are { left, top, right, bottom } in screen pixels.
 */
export function skyBand({ clock, cards, corner, button }) {
  let left = Math.min(...cards.map((c) => c.left));
  const right = Math.min(Math.max(...cards.map((c) => c.right)), corner.left - 4);
  let bottom = Math.min(...cards.map((c) => c.top));
  const clockAbove = clock.left < right && clock.right > left && clock.top < bottom;
  if (clockAbove) bottom = Math.min(bottom, clock.top);
  if (button && button.top < bottom && button.right + 4 + 2 * ORB_MIN <= right) left = Math.max(left, button.right + 4);
  return { left, top: 0, right: Math.max(right, left), bottom: Math.max(bottom, 0) };
}

/**
 * The open sky in the quiz: above the question (between the stars and the
 * close button), or to the right of it and above the tray, whichever has
 * more room for the sun. beside: the Hear it button's right edge, if it shows.
 */
export function quizSky({ question, beside = 0, stars, close, tray, short }) {
  const above = { left: stars && stars.top < question.top ? stars.right + 8 : 8, top: 0, right: close.left - 8, bottom: question.top };
  const left = Math.max(question.right, beside) + 8;
  // Beside the question it leaves room for a character next to it.
  const right = { left, top: 0, right: Math.min(close.left - 8, left + short * 0.22), bottom: tray.top };
  const room = (band) => Math.min((band.right - band.left) * 0.7, (band.bottom - band.top) * 0.66);
  const band = room(right) >= room(above) ? right : above;
  return { ...band, right: Math.max(band.right, band.left), bottom: Math.max(band.bottom, 0) };
}

/** Smallest sun or moon, in pixels, so it always reads as one. */
export const ORB_MIN = 44;

/**
 * Where the sun or moon goes in the open sky, in screen pixels:
 * { x, y, size } (centre and diameter). By day it is high in the middle of
 * the band, and at night the moon is too. At sunrise it is low on the left
 * and at sunset low on the right, peeking over the cards.
 * short: the screen's short side, which caps the size.
 */
export function orbSpot(band, sceneName, short) {
  const w = band.right - band.left;
  const h = band.bottom - band.top;
  const base = Math.min(h * 0.66, w * 0.7, short * 0.15);
  const size = Math.round(Math.max(ORB_MIN, base * { sunrise: 1.1, day: 1, sunset: 1.25, night: 0.9 }[sceneName]));
  if (sceneName === 'sunrise' || sceneName === 'sunset') {
    const at = sceneName === 'sunrise' ? 0.25 : 0.75;
    const x = band.left + Math.min(Math.max(w * at, size / 2), w - size / 2);
    return { x: Math.round(x), y: Math.round(band.bottom - size * 0.1), size };
  }
  // High: in the middle of the band, kept on screen, and mostly above the cards when the band is short.
  const y = Math.min(band.top + Math.max(h / 2, size / 2 + 6), band.bottom - size * 0.2);
  return { x: Math.round(band.left + w / 2), y: Math.round(y), size };
}

// --- The markup --------------------------------------------------------------

// A repeatable "random" number from 0 to 1.
const wob = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const r1 = (v) => Math.round(v * 10) / 10;

/** A small star with uneven points, as if cut by hand. */
function star(x, y, r, points, i) {
  let d = '';
  for (let k = 0; k < points * 2; k++) {
    const a = (Math.PI * k) / points - Math.PI / 2 + 0.2 * wob(i, 5);
    const reach = k % 2 ? r * 0.45 : r * (0.9 + 0.2 * wob(i + k, 6));
    d += `${k ? 'L' : 'M'}${r1(x + reach * Math.cos(a))} ${r1(y + reach * Math.sin(a))}`;
  }
  return `<path d="${d}z"/>`;
}

const STARS = 30;
/** The stars, coming out one by one (and going one by one in the morning). */
function starsMarkup(shootingStar) {
  let out = '';
  for (let i = 0; i < STARS; i++) {
    // Spread evenly over the sky: a 6 by 5 grid, each star a little off its place.
    const x = (i % 6) * 167 + 20 + 125 * wob(i, 1);
    const y = Math.floor(i / 6) * 150 + 20 + 110 * wob(i, 2);
    const r = 4 + 5 * wob(i, 3);
    out += `<g class="late" style="--late:${(0.2 + 2.2 * wob(i, 4)).toFixed(2)}">${star(x, y, r, r > 6.5 ? 5 : 4, i)}</g>`;
  }
  if (shootingStar) out += `<g class="late" style="--late:2.4"><path d="M706 722 L812 682 L818 692 L709 727z" opacity=".45"/>${star(816, 685, 13, 5, 99)}</g>`;
  return `<svg class="stars" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMax slice" fill="#FFF3B8">${out}</svg>`;
}

/** A look's whole scene, back to front. Styles.css lays it out and fades it. */
export function sceneMarkup(lookId) {
  const { clouds, cloud = 'cloud', dayArt, nightArt, corner, shootingStar } = LANDS[lookId];
  const img = (name, cls, style = '') => `<img class="${cls}" src="looks/${name}.webp" alt=""${style && ` style="${style}"`}>`;
  const lights = (LIGHTS[lookId] ?? []).map((group, i, all) => `<g class="late" style="--late:${(0.3 + (2.6 * i) / all.length).toFixed(2)}">${group}</g>`).join('');
  return `<svg class="sky" viewBox="0 0 1 1" preserveAspectRatio="none"><defs><linearGradient id="sky-paint" x1="0" y1="0" x2="0" y2="1"><stop class="sky-top" offset="0.05"></stop><stop class="sky-bottom" offset="0.78"></stop></linearGradient></defs><rect width="1" height="1" fill="url(#sky-paint)"></rect></svg>
${img('bands', 'bands')}${starsMarkup(shootingStar)}
${clouds.map(([x, y, w]) => img(cloud, 'cloud', `left:${x}%;top:${y}%;--w:${w}`)).join('')}
<div class="orb">${img('sun', 'sun')}${img('sun-low', 'sun-low')}${img('moon', 'moon')}</div>
<div class="land">${dayArt ? img(dayArt, 'day-art') : ''}${img(`ground-${lookId}`, 'ground')}${nightArt ? img(nightArt, 'night-art') : ''}${lights ? `<svg class="lights" viewBox="0 0 ${LAND_W} ${LAND_H}">${lights}</svg>` : ''}</div>${corner ? img(corner, 'corner') : ''}`;
}
