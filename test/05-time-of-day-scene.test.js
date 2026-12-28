import { test } from 'node:test';
import assert from 'node:assert/strict';
import { examples, parseTime } from './support/gherkin-examples.js';
import { partOfDay, partOfDayPhrase, scene } from '../src/time.js';
import { clockView } from '../src/clock-view.js';
import { realClock } from '../src/set-clock.js';
import { LOOK_IDS } from '../src/colours.js';
import { ORB_MIN, SCENE_NAMES, landFit, orbSpot, quizSky, sceneMarkup, sceneTiming, sceneValues, skyBand } from '../src/scene-art.js';
import { CAST } from '../src/look-art.js';
import { FIGURE_MIN, placeCast } from '../src/cast-spots.js';
import { PICTURES } from '../src/look-pictures.js';
import { readFileSync } from 'node:fs';

// Turns the picture description in the feature file into a scene name.
function sceneName(description) {
  if (description.includes('sunrise')) return 'sunrise';
  if (description.includes('sunny day')) return 'day';
  if (description.includes('sunset')) return 'sunset';
  if (description.includes('night')) return 'night';
  throw new Error(`Unknown scene: ${description}`);
}

for (const row of examples('05-time-of-day-scene.feature', 'Showing the scene for the current time')) {
  test(`scene at ${row.time}`, () => {
    const { hours, minutes } = parseTime(row.time);
    assert.equal(scene(hours, minutes), sceneName(row.scene));
  });
}

for (const row of examples('05-time-of-day-scene.feature', 'Matching the scene to the part of the day')) {
  test(`scene and words agree at ${row.time}`, () => {
    const { hours, minutes } = parseTime(row.time);
    assert.equal(scene(hours, minutes), row.scene);
    assert.equal(partOfDayPhrase(partOfDay(hours, minutes)), row['part of day']);
  });
}

test('the scene and the words agree at every minute of the day', () => {
  const allowed = {
    sunrise: ['morning'],
    day: ['morning', 'afternoon'],
    sunset: ['evening'],
    night: ['night'],
  };
  for (let hours = 0; hours < 24; hours++) {
    for (let minutes = 0; minutes < 60; minutes++) {
      const s = scene(hours, minutes);
      const p = partOfDay(hours, minutes);
      assert.ok(allowed[s].includes(p), `${hours}:${minutes} shows ${s} but says ${p}`);
    }
  }
});

// --- The scene on the clock screen (src/clock-view.js, src/scene-art.js) ---

const NOW = new Date(2026, 10, 15, 14, 20);
const setTo = (time) => {
  const { hours, minutes } = parseTime(time);
  return { setByHand: true, wall: { year: 2026, month: 11, day: 15, hours, minutes } };
};
const seconds = (dur) => parseFloat(dur);

for (const row of examples('05-time-of-day-scene.feature', 'Showing the scene for the current time')) {
  test(`the clock screen shows the ${sceneName(row.scene)} scene at ${row.time}`, () => {
    assert.equal(clockView(setTo(row.time), NOW).scene, sceneName(row.scene));
  });
}

test('the scene follows the real time when nothing is set', () => {
  assert.equal(clockView(realClock(), new Date(2026, 10, 15, 21, 5)).scene, 'night');
  assert.equal(clockView(realClock(), new Date(2026, 10, 15, 6, 30)).scene, 'sunrise');
});

test('moving from one scene to the next fades slowly, with nothing jumping', () => {
  const { dur, stag } = sceneTiming();
  assert.ok(seconds(dur) >= 1.5 && seconds(dur) <= 3, `takes ${dur}`);
  assert.equal(stag, 1, 'night lights come one by one');
  // Every change is a CSS transition of a variable; nothing is swapped in.
  assert.ok(!SCENE_CSS.includes('@keyframes') && !SCENE_CSS.includes('animation'));
  assert.match(SCENE_CSS, /transition: opacity var\(--sc-dur, 0s\)/);
});

// The styles of the scene and the characters.
const CSS = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const SCENE_CSS = CSS.slice(CSS.indexOf("/* --- The scene and the look's pictures"), CSS.indexOf('/* --- The read-aloud button'));

test('every value the scene needs is set for every look and scene', () => {
  const placed = ['ox', 'oy', 'os', 'land-x', 'land-w', 'unit']; // measured from the layout (placePictures in app.js)
  const used = new Set([...SCENE_CSS.matchAll(/var\(--sc-([\w-]+)/g)].map((m) => m[1]));
  assert.ok(used.size > 15);
  for (const look of LOOK_IDS) {
    assert.ok(sceneMarkup(look).includes(`ground-${look}`));
    for (const name of SCENE_NAMES) {
      const values = { ...sceneValues(look, name), ...sceneTiming() };
      for (const key of used) assert.ok(placed.includes(key) || values[key] !== undefined, `${look} ${name} has no ${key}`);
      for (const key of Object.keys(values)) assert.ok(used.has(key), `nothing uses ${key}`);
    }
  }
});

test('the land fills the width of every screen and stands on the bottom', () => {
  for (const [w, h] of [[1280, 800], [800, 1280], [412, 915], [915, 412], [1000, 900], [470, 470], [1920, 1080], [2560, 1080]]) {
    for (const look of LOOK_IDS) {
      const { scale, left } = landFit(look, w, h);
      assert.ok(left <= 0 && left + 1280 * scale >= w - 1, `${look} leaves a gap at ${w} × ${h}`);
    }
  }
});

test('the night lights are on at night and off by day', () => {
  assert.equal(sceneValues('sky', 'night').glow, 1);
  assert.equal(sceneValues('sky', 'day').glow, 0);
  assert.equal(sceneValues('sky', 'night').dayO, 0, 'things seen only by day have gone');
  assert.equal(sceneValues('sky', 'day').dayO, 1);
});

// --- The sun and moon in the open sky above the cards ---
// Rects measured in the browser on the Clock Hub screen: [left, top, right, bottom].
const SCREENS = {
  'tablet landscape 1280 × 800': { size: [1280, 800], clock: [32, 32, 682, 768], cards: [[726, 197, 1248, 345], [726, 446, 976, 583], [998, 446, 1248, 583]], corner: [1100, 4, 1276, 180] },
  'window 1024 × 768': { size: [1024, 768], clock: [31, 31, 492, 737], cards: [[534, 193, 993, 336], [534, 434, 753, 558], [774, 434, 993, 558]], corner: [852, 3, 1021, 172] },
  'tablet portrait 800 × 1280': { size: [800, 1280], clock: [32, 118, 768, 839], cards: [[32, 861, 768, 962], [32, 984, 389, 1142], [411, 984, 768, 1142]], corner: [620, 4, 796, 180] },
  'phone portrait 412 × 915': { size: [412, 915], clock: [24, 80, 388, 665], cards: [[24, 677, 388, 732], [24, 744, 200, 835], [212, 744, 388, 835]], corner: [303, 2, 410, 109] },
  'phone landscape 915 × 412': { size: [915, 412], clock: [24, 16, 344, 396], cards: [[368, 111, 891, 166], [368, 209, 624, 301], [636, 209, 891, 301]], corner: [806, 2, 913, 109] },
  'narrow window 1000 × 900': { size: [1000, 900], clock: [36, 36, 614, 744], cards: [[664, 439, 964, 712], [664, 68, 964, 228], [664, 253, 964, 414]], corner: [798, 4, 996, 202] },
  'small square window 470 × 470': { size: [470, 470], clock: [24, 19, 260, 386], cards: [[286, 231, 446, 374], [286, 31, 446, 118], [286, 131, 446, 218]], corner: [346, 2, 468, 124] },
};
const rect = ([left, top, right, bottom]) => ({ left, top, right, bottom });
const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const orbRect = ({ x, y, size }) => ({ left: x - size / 2, top: y - size / 2, right: x + size / 2, bottom: y + size / 2 });
// How much of the orb's height is above a line (the top of whatever hides it).
const shownAbove = (o, line) => Math.min(1, Math.max(0, (line - (o.y - o.size / 2)) / o.size));

for (const [name, s] of Object.entries(SCREENS)) {
  test(`the sun and moon show in the open sky: ${name}`, () => {
    const [width, height] = s.size;
    const parts = { clock: rect(s.clock), cards: s.cards.map(rect), corner: rect(s.corner) };
    const band = skyBand(parts);
    const short = Math.min(width, height);
    const spot = Object.fromEntries(SCENE_NAMES.map((n) => [n, orbSpot(band, n, short)]));
    for (const n of SCENE_NAMES) {
      const o = spot[n];
      const r = orbRect(o);
      assert.ok(o.size >= ORB_MIN, `${n} is too small`);
      assert.ok(r.left >= 0 && r.right <= width && r.top >= -2, `${n} is off the screen`);
      assert.ok(!overlaps(r, parts.corner), `${n} is behind the corner picture`);
      // It never sits on the clock face.
      assert.ok(!overlaps({ ...r, bottom: band.bottom }, parts.clock) || band.bottom <= parts.clock.top, `${n} is on the clock`);
    }
    // High by day and at night: (nearly) all of it shows above the cards.
    assert.ok(shownAbove(spot.day, band.bottom) >= 0.7, 'the sun is hidden by day');
    assert.ok(shownAbove(spot.night, band.bottom) >= 0.7, 'the moon is hidden');
    // Low at sunrise and sunset, peeking over the cards: on the left, then on the right.
    for (const n of ['sunrise', 'sunset']) {
      assert.ok(spot[n].y > spot.day.y, `${n} is not lower than day`);
      assert.ok(shownAbove(spot[n], band.bottom) >= 0.5, `${n} is hidden`);
    }
    assert.ok(spot.sunrise.x <= spot.sunset.x);
  });
}

test('the sun starts after the badge book button, where that leaves room', () => {
  const rect = ([left, top, right, bottom]) => ({ left, top, right, bottom });
  const phone = { clock: rect([24, 80, 388, 665]), cards: [rect([24, 677, 388, 732])], corner: rect([303, 2, 410, 109]) };
  assert.equal(skyBand({ ...phone, button: rect([24, 16, 174, 68]) }).left, 178);
  assert.equal(skyBand({ ...phone, button: rect([24, 16, 260, 68]) }).left, 24, 'no room beside it');
  assert.equal(skyBand({ ...phone, button: rect([300, 850, 352, 902]) }).left, 24, 'a button at the bottom of the screen');
});

// --- The characters (src/cast-spots.js) ---

const inside = (r, [w, h]) => r.left >= -1 && r.top >= -1 && r.right <= w + 1 && r.bottom <= h + 1;
/** Where a placed character is drawn, awake. */
const figureRect = ({ name }, { left, top, scale }) => ({ left, top, right: left + PICTURES[name].box[0] * scale, bottom: top + PICTURES[name].box[1] * scale });

/** A clock screen's boxes for placeCast: the clock on top of its AM/PM switch, and the cards. */
function room({ size: [width, height], clock, cards }) {
  const [left, top, right] = clock;
  const r = (right - left) / 2;
  const boxes = [...cards.map(rect), { left: left + r * 0.5, right: right - r * 0.5, top: clock[3] - 64, bottom: clock[3] }];
  return { width, height, boxes, circles: [{ x: left + r, y: top + r, r: r * 1.1 }], floors: cards.map(rect) };
}

for (const [name, s] of Object.entries(SCREENS)) {
  test(`the characters are in the open spots, with the main one in full view: ${name}`, () => {
    const space = room(s);
    for (const look of LOOK_IDS) {
      const places = placeCast(CAST[look], space);
      assert.equal(places.length, CAST[look].length);
      assert.ok(places[0], `${look}'s main character is out`);
      const rects = places.map((p, i) => p && figureRect(CAST[look][i], p));
      rects.forEach((r, i) => {
        if (!r) return;
        const who = CAST[look][i];
        assert.ok(inside(r, s.size), `${who.name} is off the screen`);
        assert.ok(Math.max(r.right - r.left, r.bottom - r.top) >= FIGURE_MIN - 1, `${who.name} is too small`);
        const feet = { ...r, bottom: r.bottom - 3 }; // the feet may touch the card they stand on
        for (const box of space.boxes) assert.ok(!overlaps(feet, box), `${who.name} covers something`);
        for (const other of rects.slice(0, i)) assert.ok(!other || !overlaps(r, other), `${who.name} is on somebody`);
        const { x, y, r: radius } = space.circles[0];
        assert.ok(Math.hypot((r.left + r.right) / 2 - x, (r.top + r.bottom) / 2 - y) > radius, `${who.name} is on the clock`);
        if (who.stands) {
          const floors = [s.size[1], ...space.floors.map((f) => f.top + 2)];
          assert.ok(floors.some((y) => Math.abs(y - r.bottom) < 1), `${who.name} stands on nothing`);
        }
      });
    }
  });
}

test('a character with no room stays out rather than cover anything', () => {
  const full = { width: 400, height: 400, boxes: [{ left: 0, top: 0, right: 400, bottom: 400 }] };
  assert.deepEqual(placeCast(CAST.sky, full), CAST.sky.map(() => null));
});

test('in the quiz the sun goes above the question or beside it, whichever has more room', () => {
  const box = (left, top, right, bottom) => ({ left, top, right, bottom });
  const close = box(1184, 32, 1248, 96);
  const stars = box(30, 30, 306, 94);
  const beside = quizSky({ question: box(360, 32, 920, 186), stars, close, tray: box(0, 210, 1280, 800), short: 800 });
  assert.ok(beside.left > 920 && beside.right < close.left && beside.bottom === 210);
  const above = quizSky({ question: box(120, 324, 680, 480), stars, close: box(704, 32, 768, 96), tray: box(0, 794, 800, 1280), short: 800 });
  assert.ok(above.left > stars.right && above.right < 704 && above.bottom === 324);
  const hear = quizSky({ question: box(360, 32, 920, 186), beside: 1000, stars, close, tray: box(0, 210, 1280, 800), short: 800 });
  assert.ok(hear.left > 1000, 'clear of the Hear it button');
});
